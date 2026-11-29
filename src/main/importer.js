// Import: Ordner asynchron durchsuchen (Oberfläche bleibt bedienbar), Fortschritt melden, abbrechbar.
// Tags werden erst danach – nur für neue oder geänderte Dateien – in Paketen gelesen (readInfos).
const fs = require('fs');
const path = require('path');
const { readTags } = require('./tags');

const AUDIO = /\.(mp3|m4a|aac|wav|flac|ogg|aif|aiff)$/i;
const tick = () => new Promise(r => setImmediate(r));

// Liefert { files: [{ path, size, mtime }], report } – ohne Tags (schnell)
async function scanFolder(root, { onProgress = () => {}, cancelled = () => false } = {}) {
  const files = [], rep = { folders: 0, unreadable: [], drm: 0, other: 0, byExt: {}, root, cancelled: false };
  const stack = [root]; let last = 0, n = 0;
  while (stack.length) {
    if (cancelled()) { rep.cancelled = true; break; }
    const dir = stack.pop(); let entries;
    try { entries = await fs.promises.readdir(dir, { withFileTypes: true }); rep.folders++; } catch { rep.unreadable.push(dir); continue; }
    for (const e of entries) {
      if (e.name.startsWith('.')) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { stack.push(p); continue; }
      const ext = (path.extname(e.name).slice(1) || '?').toLowerCase(); rep.byExt[ext] = (rep.byExt[ext] || 0) + 1;
      if (AUDIO.test(e.name)) {
        try { const st = await fs.promises.stat(p); files.push({ path: p, size: st.size, mtime: Math.round(st.mtimeMs) }); } catch { rep.unreadable.push(p); }
      } else if (ext === 'm4p') rep.drm++; else rep.other++;
      if (++n % 200 === 0) await tick();
    }
    const now = Date.now();
    if (now - last > 150) { last = now; onProgress({ phase: 'scan', folders: rep.folders, files: files.length, dir }); await tick(); }
  }
  onProgress({ phase: 'scan', folders: rep.folders, files: files.length, done: true });
  return { files, report: { ...rep, unreadableCount: rep.unreadable.length, unreadable: rep.unreadable.slice(0, 5) } };
}

// Tags für eine Liste von Pfaden (ein Paket); fehlende Dateien → null
async function readInfos(paths) {
  const out = [];
  for (const p of (paths || []).slice(0, 500)) {
    if (typeof p !== 'string' || !AUDIO.test(p)) { out.push(null); continue; }
    try { const st = await fs.promises.stat(p); out.push({ path: p, size: st.size, mtime: Math.round(st.mtimeMs), ...readTags(p) }); } catch { out.push(null); }
    await tick();
  }
  return out;
}
module.exports = { scanFolder, readInfos, AUDIO };
