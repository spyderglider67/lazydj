const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { createGuestServer } = require('./guest-server');
const { qrSvgDataUrl } = require('./qr');
const { readTags } = require('./tags');
const { scanFolder, readInfos, cloudOnly } = require('./importer');
const { readCover, coverUrlOk, downloadCover } = require('./cover');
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
  importCancel = false; send('import-progress', { phase: 'scan', folders: 0, files: 0, root: r.filePaths[0] });
  return scanFolder(r.filePaths[0], { onProgress: p => send('import-progress', p), cancelled: () => importCancel });   // nur Pfad/Größe/Datum – Tags liest die Oberfläche gezielt nach
});
let importCancel = false;
ipcMain.handle('import-cancel', async () => { importCancel = true; return true; });
ipcMain.handle('read-infos', async (_e, paths) => readInfos(Array.isArray(paths) ? paths : []));
ipcMain.handle('file-info', async (_e, p) => fileInfo(p));
/* Albumcover: kleiner Zwischenspeicher im Datenordner (covers/), sonst eingebettetes Bild, sonst (falls erlaubt) Deezer */
const COVER_DIR = () => path.join(app.getPath('userData'), 'covers');
const coverKey = p => require('crypto').createHash('sha1').update(String(p)).digest('hex');
ipcMain.handle('cover-get', async (_e, p, dzUrl) => {
  if (typeof p !== 'string' || !AUDIO.test(p)) return { none: true, why: 'kein Audio-Pfad' };
  const f = path.join(COVER_DIR(), coverKey(p) + '.jpg'); let why = '';
  try { await fs.promises.access(f); return { url: require('url').pathToFileURL(f).href, src: 'cache' }; } catch {}
  try { const st = await fs.promises.stat(p); if (cloudOnly(st)) why = 'Datei nur in iCloud';
    else { const c = readCover(p); if (c) return { mime: c.mime, b64: c.data.toString('base64'), src: 'datei' }; why = 'kein Cover in der Datei'; } }
  catch (e) { why = 'Datei nicht lesbar: ' + (e.code || e.message); }
  if (dzUrl) { if (!coverUrlOk(dzUrl)) return { none: true, why: why + ' · Deezer-Adresse ungültig' };
    let fw = ''; const c = await downloadCover(dzUrl, { onFail: w => { fw = w; } }); if (c) return { mime: c.mime, b64: c.data.toString('base64'), src: 'deezer' };
    return { none: true, why: why + ' · Deezer-Bild nicht ladbar', detail: fw, web: dzUrl }; }
  return { none: true, why };
});
ipcMain.handle('cover-drop', async (_e, p) => {               // ✏️ Titel geändert: zwischengespeichertes Cover vergessen (wird neu gesucht)
  if (typeof p !== 'string' || !AUDIO.test(p)) return false;
  try { await fs.promises.unlink(path.join(COVER_DIR(), coverKey(p) + '.jpg')); return true; } catch { return false; }
});
ipcMain.handle('cover-put', async (_e, p, dataUrl) => {      // verkleinertes JPEG (von der Oberfläche) speichern
  const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ''));
  if (typeof p !== 'string' || !AUDIO.test(p) || !m || m[1].length > 600000) return false;
  await fs.promises.mkdir(COVER_DIR(), { recursive: true }); await fs.promises.writeFile(path.join(COVER_DIR(), coverKey(p) + '.jpg'), Buffer.from(m[1], 'base64')); return true;
});
ipcMain.handle('read-file', async (_e, p) => { const b = await fs.promises.readFile(p); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); });
ipcMain.handle('lib-load', async () => { try { return JSON.parse(await fs.promises.readFile(LIB_FILE(), 'utf8')); } catch { return []; } });
async function backupLibrary() {          // stündlich eine Sicherung, die letzten 5 bleiben (library-sicherung-1.json = neueste)
  const f = LIB_FILE(), b = i => path.join(path.dirname(f), `library-sicherung-${i}.json`);
  try { const st = await fs.promises.stat(b(1)); if (Date.now() - st.mtimeMs < 3600e3) return; } catch {}
  try { await fs.promises.access(f); } catch { return; }
  for (let i = 4; i >= 1; i--) { try { await fs.promises.rename(b(i), b(i + 1)); } catch {} }
  try { await fs.promises.copyFile(f, b(1)); } catch {}
}
ipcMain.handle('lib-save', async (_e, data) => { await backupLibrary(); const tmp = LIB_FILE() + '.tmp'; await fs.promises.writeFile(tmp, JSON.stringify(data)); await fs.promises.rename(tmp, LIB_FILE()); return true; });
ipcMain.handle('lib-backups', async () => { const d = path.dirname(LIB_FILE()), out = [];   // für „Bibliothek aus Sicherung wiederherstellen“
  for (let i = 1; i <= 5; i++) { const f = path.join(d, `library-sicherung-${i}.json`); try { const st = await fs.promises.stat(f); out.push({ i, t: st.mtimeMs, size: st.size }); } catch {} } return out; });
ipcMain.handle('lib-backup-load', async (_e, i) => { const n = parseInt(i, 10); if (!(n >= 1 && n <= 5)) return null;
  try { return JSON.parse(await fs.promises.readFile(path.join(path.dirname(LIB_FILE()), `library-sicherung-${n}.json`), 'utf8')); } catch { return null; } });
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
ipcMain.handle('copy-text', async (_e, t) => { const { clipboard } = require('electron'); clipboard.writeText(String(t || '').slice(0, 200000)); return true; });   // Zwischenablage über den Hauptprozess (im Fenster gesperrt)
ipcMain.handle('open-logs', async () => { const { shell } = require('electron'); const dir = path.join(app.getPath('userData'), 'set-protokolle'); await fs.promises.mkdir(dir, { recursive: true }); shell.openPath(dir); return dir; });
ipcMain.handle('file-exists', async (_e, p) => fs.existsSync(p));

ipcMain.handle('guest-start', async () => { const g = await guestServer().start(); let qr = null, djQr = null; try { qr = qrSvgDataUrl(g.url); djQr = qrSvgDataUrl(g.djUrl); } catch {} return { ...g, qr, djQr }; });
ipcMain.handle('guest-stop', async () => { guestServer().stop(); return true; });
ipcMain.on('set-library', (_e, list) => guestServer().setLibrary(list));
ipcMain.on('set-now', (_e, info) => guestServer().setNow(info || {}));
ipcMain.on('set-dj-state', (_e, s) => guestServer().setDjState(s));

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1500, height: 940, minWidth: 1180, minHeight: 760, backgroundColor: '#0b0c10', title: 'LazyDJ', icon: path.join(__dirname, '..', 'renderer', 'img', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  mainWin.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}
app.whenReady().then(() => {
  const { session } = require('electron');
  const ALLOW = ['midi', 'midiSysex', 'media', 'speaker-selection', 'audioCapture'];   // MIDI-Controller & Wahl des Audio-Ausgangs
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(ALLOW.includes(perm)));
  session.defaultSession.setPermissionCheckHandler((_wc, perm) => ALLOW.includes(perm));
  if (process.platform === 'darwin' && app.dock) try { app.dock.setIcon(path.join(__dirname, '..', 'renderer', 'img', 'icon.png')); } catch (e) {}   // Dock-Symbol auch beim Start aus dem Projektordner
  createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); }); });
app.on('before-quit', () => guests && guests.stop());
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
