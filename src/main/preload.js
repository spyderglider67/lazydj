const { contextBridge, ipcRenderer, webUtils } = require('electron');
const inv = (c, ...a) => ipcRenderer.invoke(c, ...a);
contextBridge.exposeInMainWorld('api', {
  pickFiles: () => inv('pick-files'),
  pickFolder: () => inv('pick-folder'),
  fileInfo: (p) => inv('file-info', p),
  readInfos: (paths) => inv('read-infos', paths),
  coverGet: (p, dz) => inv('cover-get', p, dz),
  coverPut: (p, d) => inv('cover-put', p, d),
  importCancel: () => inv('import-cancel'),
  onImportProgress: (cb) => ipcRenderer.on('import-progress', (_e, p) => cb(p)),
  readFile: (p) => inv('read-file', p),
  fileExists: (p) => inv('file-exists', p),
  libLoad: () => inv('lib-load'),
  repertoire: () => inv('repertoire'),
  popLookup: (a, t) => inv('pop-lookup', a, t),
  saveText: (n, t) => inv('save-text', n, t),
  setLog: (n, t) => inv('set-log', n, t),
  openLogs: () => inv('open-logs'),
  libSave: (d) => inv('lib-save', d),
  pathFor: (f) => { try { return webUtils.getPathForFile(f); } catch { return null; } },
  startGuests: () => inv('guest-start'),
  stopGuests: () => inv('guest-stop'),
  setLibrary: (l) => ipcRenderer.send('set-library', l),
  setNow: (i) => ipcRenderer.send('set-now', i),
  setDjState: (s) => ipcRenderer.send('set-dj-state', s),
  onDjCommand: (cb) => ipcRenderer.on('dj-command', (_e, c) => cb(c)),
  onGuestRequest: (cb) => ipcRenderer.on('guest-request', (_e, d) => cb(d))
});
