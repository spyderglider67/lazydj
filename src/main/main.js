const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { createGuestServer } = require('./guest-server');
const { qrSvgDataUrl } = require('./qr');
const { readTags } = require('./tags');
const { createPopularity } = require('./popularity');
const popularity = createPopularity();

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.setName('LazyDJ');
{ // Datenordner: Wer schon „Abi-DJ“ benutzt hat, behält Bibliothek, Einstellungen und Set-Protokolle (alter Ordner wird weiterverwendet)
  const legacy = path.join(app.getPath('appData'), 'abi-dj');
  app.setPath('userData', fs.existsSync(path.join(legacy, 'library.json')) ? legacy : path.join(app.getPath('appData'), 'LazyDJ'));
}
const AUDIO = /\.(mp3|m4a|aac|wav|flac|ogg|aif|aiff)$/i;
let mainWin = null;
function djToken() {                     // bleibt über Neustarts gleich, damit der DJ-Link auf dem Handy gültig bleibt
  const f = path.join(app.getPath('userData'), 'dj-token');
  try { const t = fs.readFileSync(f, 'utf8').trim(); if (t.length >= 16) return t; } catch {}
  const t = require('crypto').randomBytes(12).toString('base64url'); try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); } catch {} return t;
}
const send = (ch, d) => { if (mainWin && !mainWin.isDestroyed()) mainWin.webContents.send(ch, d); };
let guests = null;
function guestServer() { return guests || (guests = createGuestServer(d => send('guest-request', d), { onDjCommand: c => send('dj-command', c), djToken: djToken() })); }
const LIB_FILE = () => path.join(app.getPath('userData'), 'library.json');

function scan(dir, out = [], rep = { folders: 0, unreadable: [], drm: 0, other: 0, byExt: {} }) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); rep.folders++; } catch { rep.unreadable.push(dir); return { out, rep }; }
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) scan(p, out, rep);
    else {
      const ext = (path.extname(e.name).slice(1) || '?').toLowerCase(); rep.byExt[ext] = (rep.byExt[ext] || 0) + 1;
      if (AUDIO.test(e.name)) out.push(p); else if (ext === 'm4p') rep.drm++; else rep.other++;
    }
  }
  return { out, rep };
}
function fileInfo(p) {
  try { const st = fs.statSync(p); return { path: p, size: st.size, mtime: Math.round(st.mtimeMs), ...readTags(p) }; } catch { return null; }
}

ipcMain.handle('pick-files', async () => {
  const r = await dialog.showOpenDialog({ properties: ['openFile', 'multiSelections'], filters: [{ name: 'Audio', extensions: ['mp3', 'm4a', 'aac', 'wav', 'flac', 'ogg', 'aif', 'aiff', 'm4p'] }] });
  if (r.canceled) return [];
  const drm = r.filePaths.filter(p => /\.m4p$/i.test(p)).length;
  return Object.assign(r.filePaths.filter(p => AUDIO.test(p)).map(fileInfo).filter(Boolean), { drm });
});
ipcMain.handle('pick-folder', async () => {
  const r = await dialog.showOpenDialog({ properties: ['openDirectory'] });
  if (r.canceled) return { files: [], report: null };
  const { out, rep } = scan(r.filePaths[0]);
  return { files: out.map(fileInfo).filter(Boolean), report: { ...rep, root: r.filePaths[0], unreadable: rep.unreadable.slice(0, 5), unreadableCount: rep.unreadable.length } };
});
ipcMain.handle('file-info', async (_e, p) => fileInfo(p));
ipcMain.handle('read-file', async (_e, p) => { const b = await fs.promises.readFile(p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); });
ipcMain.handle('lib-load', async () => { try { return JSON.parse(await fs.promises.readFile(LIB_FILE(), 'utf8')); } catch { return []; } });
ipcMain.handle('lib-save', async (_e, data) => { const tmp = LIB_FILE() + '.tmp'; await fs.promises.writeFile(tmp, JSON.stringify(data)); await fs.promises.rename(tmp, LIB_FILE()); return true; });
ipcMain.handle('repertoire', async () => { try { return await fs.promises.readFile(path.join(__dirname, '..', 'data', 'repertoire.csv'), 'utf8'); } catch { return ''; } });
ipcMain.handle('pop-lookup', async (_e, a, t) => { try { return await popularity.lookup(a, t); } catch (e) { return { found: false, error: String(e.message || e) }; } });
ipcMain.handle('save-text', async (_e, name, text) => {
  const r = await dialog.showSaveDialog(mainWin, { defaultPath: String(name || 'export.csv'), filters: [{ name: 'CSV', extensions: ['csv'] }] });
  if (r.canceled || !r.filePath) return false; await fs.promises.writeFile(r.filePath, '\ufeff' + String(text), 'utf8'); return r.filePath;
});
ipcMain.handle('set-log', async (_e, name, text) => {       // automatische Sicherung des Set-Protokolls je Abend
  const dir = path.join(app.getPath('userData'), 'set-protokolle'); await fs.promises.mkdir(dir, { recursive: true });
  const f = path.join(dir, String(name).replace(/[^\w.-]/g, '_')); await fs.promises.writeFile(f, '\ufeff' + String(text), 'utf8'); return f;
});
ipcMain.handle('open-logs', async () => { const { shell } = require('electron'); const dir = path.join(app.getPath('userData'), 'set-protokolle'); await fs.promises.mkdir(dir, { recursive: true }); shell.openPath(dir); return dir; });
ipcMain.handle('file-exists', async (_e, p) => fs.existsSync(p));

ipcMain.handle('guest-start', async () => { const g = await guestServer().start(); let qr = null, djQr = null; try { qr = qrSvgDataUrl(g.url); djQr = qrSvgDataUrl(g.djUrl); } catch {} return { ...g, qr, djQr }; });
ipcMain.handle('guest-stop', async () => { guestServer().stop(); return true; });
ipcMain.on('set-library', (_e, list) => guestServer().setLibrary(list));
ipcMain.on('set-now', (_e, info) => guestServer().setNow(info || {}));
ipcMain.on('set-dj-state', (_e, s) => guestServer().setDjState(s));

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1500, height: 940, minWidth: 1180, minHeight: 760, backgroundColor: '#0b0c10', title: 'LazyDJ',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  mainWin.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}
app.whenReady().then(() => {
  const { session } = require('electron');
  const ALLOW = ['midi', 'midiSysex', 'media', 'speaker-selection', 'audioCapture'];   // MIDI-Controller & Wahl des Audio-Ausgangs
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(ALLOW.includes(perm)));
  session.defaultSession.setPermissionCheckHandler((_wc, perm) => ALLOW.includes(perm));
  createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); }); });
app.on('before-quit', () => guests && guests.stop());
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
