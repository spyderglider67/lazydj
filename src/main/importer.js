// Import: Ordner asynchron durchsuchen (Oberfläche bleibt bedienbar), Fortschritt melden, abbrechbar.
// Tags werden erst danach – nur für neue oder geänderte Dateien – gelesen (readInfos), und zwar in einem
// eigenen Thread mit Zeitlimit: Eine hängende Datei (z. B. iCloud/OneDrive lädt erst herunter) blockiert nichts.
const fs = require('fs');
const path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const { readTags } = require('./tags');

const AUDIO = /\.(mp3|m4a|aac|wav|flac|ogg|aif|aiff)$/i;
const tick = () => new Promise(r => setImmediate(r));
// Datei liegt nur in der Cloud (iCloud „Mac-Speicher optimieren“): Größe bekannt, aber keine Daten auf der Platte
const cloudOnly = st => st.size > 4096 && st.blocks === 0;
const info = (p, st, extra) => ({ path: p, size: st.size, mtime: Math.round(st.mtimeMs), ...extra });

/* ---------- Hintergrund-Thread: liest Tags (synchron, darf dort ruhig blockieren) ---------- */
if (!isMainThread && workerData === 'lazydj-tags') {
  parentPort.on('message', p => { let r = null; try { const st = fs.statSync(p); r = info(p, st, readTags(p)); } catch (e) {} parentPort.postMessage(r); });
}

// Liefert { files: [{ path, size, mtime, cloud? }], report } – ohne Tags (schnell)
async function scanFolder(root, { onProgress = () => {}, cancelled = () => false } = {}) {
  const files = [], rep = { folders: 0, unreadable: [], drm: 0, other: 0, cloud: 0, byExt: {}, root, cancelled: false };
  const stack = [root]; let last = 0, n = 0;
  while (stack.length) {
    if (cancelled()) { rep.cancelled = true; break; }
    const dir = stack.pop(); let entries;
    try { entries = await fs.promises.readdir(dir, { withFileTypes: true }); rep.folders++; } catch { rep.unreadable.push(dir); continue; }
    for (const e of entries) {
      if (e.name.startsWith('.')) { if (/\.icloud$/i.test(e.name) && AUDIO.test(e.name.slice(1, -7))) rep.cloud++; continue; }   // alte iCloud-Platzhalter „.Song.mp3.icloud“
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { stack.push(p); continue; }
      const ext = (path.extname(e.name).slice(1) || '?').toLowerCase(); rep.byExt[ext] = (rep.byExt[ext] || 0) + 1;
      if (AUDIO.test(e.name)) {
        try { const st = await fs.promises.stat(p); const c = cloudOnly(st); if (c) rep.cloud++; files.push(info(p, st, c ? { cloud: true } : {})); } catch { rep.unreadable.push(p); }
      } else if (ext === 'm4p') rep.drm++; else rep.other++;
      if (++n % 200 === 0) await tick();
    }
    const now = Date.now();
    if (now - last > 150) { last = now; onProgress({ phase: 'scan', folders: rep.folders, files: files.length, cloud: rep.cloud, dir }); await tick(); }
  }
  onProgress({ phase: 'scan', folders: rep.folders, files: files.length, cloud: rep.cloud, done: true });
  return { files, report: { ...rep, unreadableCount: rep.unreadable.length, unreadable: rep.unreadable.slice(0, 5) } };
}

/* ---------- Tags lesen: pro Datei mit Zeitlimit im Hintergrund-Thread ---------- */
let worker = null;
function tagWorker() {
  if (!worker) { worker = new Worker(__filename, { workerData: 'lazydj-tags' }); worker.unref(); worker.on('error', () => { worker = null; }); }
  return worker;
}
function readOne(p, timeoutMs) {
  return new Promise(res => {
    let w; try { w = tagWorker(); } catch (e) { try { const st = fs.statSync(p); return res(info(p, st, readTags(p))); } catch { return res(null); } }
    const done = r => { clearTimeout(to); w.off('message', done); res(r); };
    const to = setTimeout(() => { w.off('message', done); w.terminate().catch(() => {}); worker = null; res({ path: p, error: 'timeout' }); }, timeoutMs);
    w.on('message', done); w.postMessage(p);
  });
}
// Tags für eine Liste von Pfaden (ein Paket); fehlend → null, nur in der Cloud → { cloud: true }, hängt → { error: 'timeout' }
async function readInfos(paths, { timeoutMs = 15000 } = {}) {
  const out = [];
  for (const p of (paths || []).slice(0, 500)) {
    if (typeof p !== 'string' || !AUDIO.test(p)) { out.push(null); continue; }
    let st; try { st = await fs.promises.stat(p); } catch { out.push(null); continue; }
    if (cloudOnly(st)) { out.push(info(p, st, { cloud: true })); continue; }      // nicht anfassen – würde den Download auslösen
    out.push(await readOne(p, timeoutMs));
  }
  return out;
}
module.exports = { scanFolder, readInfos, cloudOnly, AUDIO };
