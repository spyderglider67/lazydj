// Import: Ordner asynchron durchsuchen, nur Neues/Geändertes lesen, Fortschritt, Abbrechen, Bericht
const { check, done, makeEnv, M } = require('./helpers');
const fs = require('fs'), os = require('os'), path = require('path');
const { scanFolder, readInfos } = require(path.join(M, 'importer.js'));
(async () => {
  console.log('Import');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lazydj-'));
  for (const d of ['A', 'A/B', 'C', '.versteckt']) fs.mkdirSync(path.join(root, d), { recursive: true });
  const mk = (f, b = 'x') => fs.writeFileSync(path.join(root, f), b);
  mk('A/Artist - Song 1.mp3'); mk('A/B/Song 2.flac'); mk('C/Song 3.m4a'); mk('C/geschuetzt.m4p'); mk('C/cover.jpg'); mk('.versteckt/x.mp3');
  const prog = []; const r = await scanFolder(root, { onProgress: p => prog.push(p) });
  check('Durchsucht alle Unterordner (versteckte nicht)', r.files.length === 3 && r.report.folders === 4, `(${r.files.length} Dateien, ${r.report.folders} Ordner)`);
  check('Zählt DRM-Dateien und Sonstiges', r.report.drm === 1 && r.report.other === 1);
  check('Meldet Fortschritt (Ordner/Dateien) und Ende', prog.length >= 1 && prog[prog.length - 1].done && prog[prog.length - 1].files === 3);
  check('Liefert Größe und Datum, aber noch keine Tags (schnell)', r.files.every(f => f.size === 1 && f.mtime > 0 && !('title' in f)));
  let calls = 0; const rc = await scanFolder(root, { cancelled: () => ++calls > 1 });
  check('Abbrechen beim Durchsuchen', rc.report.cancelled === true && rc.files.length < 3);
  const infos = await readInfos([path.join(root, 'A/Artist - Song 1.mp3'), path.join(root, 'fehlt.mp3')]);
  check('Tags nur für die angefragten Dateien; fehlende → null', infos[0] && infos[0].artist === 'Artist' && infos[0].title === 'Song 1' && infos[1] === null);
  /* iCloud: Datei nur in der Cloud (Größe bekannt, keine Blöcke auf der Platte) → nicht lesen */
  const cf = path.join(root, 'C/Cloud-Song.mp3'); fs.writeFileSync(cf, ''); fs.truncateSync(cf, 5 * 1024 * 1024);
  const r2 = await scanFolder(root), cs = r2.files.find(f => f.path === cf);
  if (fs.statSync(cf).blocks === 0) {
    check('Nur-iCloud-Datei erkannt und gezählt', cs && cs.cloud === true && r2.report.cloud === 1);
    check('… und beim Lesen nicht angefasst', (await readInfos([cf]))[0].cloud === true);
  } else check('(Dateisystem ohne Sparse-Dateien – iCloud-Test übersprungen)', true);
  fs.unlinkSync(cf);
  /* Hängende Datei (z. B. Download aus der Cloud): Zeitlimit, danach geht es weiter */
  const fifo = path.join(root, 'haengt.mp3'); let fifoOk = false;
  try { require('child_process').execFileSync('mkfifo', [fifo]); fifoOk = true; } catch (e) {}
  if (fifoOk) {
    const t0 = Date.now(), rr = await readInfos([fifo, path.join(root, 'A/Artist - Song 1.mp3')], { timeoutMs: 400 });
    check('Hängende Datei: Zeitlimit statt Stillstand, nächste Datei wird gelesen', rr[0].error === 'timeout' && rr[1] && rr[1].title === 'Song 1' && Date.now() - t0 < 5000, `(${Date.now() - t0} ms)`);
    try { fs.closeSync(fs.openSync(fifo, fs.constants.O_WRONLY | fs.constants.O_NONBLOCK)); } catch (e) {}   // hängenden Thread wieder freigeben
    fs.unlinkSync(fifo);
  }
  /* Oberfläche: nur neue/geänderte Dateien lesen, Bericht */
  const read = [], files = [{ path: '/m/alt.mp3', size: 10, mtime: 5 }, { path: '/m/geaendert.mp3', size: 20, mtime: 9 }, { path: '/m/neu1.mp3', size: 1, mtime: 1 }, { path: '/m/neu2.mp3', size: 1, mtime: 1 }, { path: '/m/wolke.mp3', size: 9e6, mtime: 1, cloud: true }];
  let alerted = '';
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }), pickFolder: async () => ({ files, report: { folders: 2, byExt: { mp3: 4 }, drm: 0, other: 0, unreadableCount: 0 } }),
    readInfos: async ps => { read.push(...ps); return ps.map(p => p === '/m/geaendert.mp3' ? { ...files.find(f => f.path === p), title: 'Track 1', nameOnly: true } : ({ ...files.find(f => f.path === p), title: path.basename(p), artist: 'X' })); } } });
  env.sb.alert = m => { alerted = m; };
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={addItem,lib:()=>lib,importFolder,imp:()=>IMP}').T;
  await new Promise(r => setTimeout(r, 30));
  T.addItem({ id: 1, path: '/m/alt.mp3', size: 10, mtime: 5, title: 'Alt', status: 'ok', av: 2 }); T.addItem({ id: 2, path: '/m/geaendert.mp3', size: 20, mtime: 1, title: 'Geändert', artist: 'Band', status: 'ok', av: 2 });
  await T.importFolder();
  check('Unveränderte Dateien werden nicht neu gelesen', !read.includes('/m/alt.mp3') && read.length === 3, `(${read.length} gelesen)`);
  check('Neue Songs übernommen, geänderte neu analysiert', T.lib().length === 4 && (t => t.mtime === 9 && t.status !== 'ok')(T.lib().find(t => t.path === '/m/geaendert.mp3')));
  check('Fortschritt sichtbar, danach Zusammenfassung', /2 neu · 1 aktualisiert · 1 unverändert/.test(env.$('#impTxt').textContent) && !env.$('#impBox').hidden, env.$('#impTxt').textContent);
  check('Bericht nennt neu/aktualisiert/unverändert', /2 neu · 1 aktualisiert · 1 unverändert/.test(alerted));
  check('Nur-iCloud-Datei: nicht gelesen, nicht übernommen, im Bericht mit Abhilfe', !read.includes('/m/wolke.mp3') && !T.lib().some(t => t.path === '/m/wolke.mp3') && /1 Dateien liegen nur in iCloud/.test(alerted) && /Jetzt laden/.test(alerted));
  check('Import ist danach beendet', T.imp() === null);
  const g = T.lib().find(t => t.path === '/m/geaendert.mp3'); check('Geänderte Datei ohne Tags: Titel/Interpret bleiben erhalten (kein „Track 1“)', g.title === 'Geändert' && g.artist === 'Band' && !('nameOnly' in g));
  fs.rmSync(root, { recursive: true, force: true });
  done();
})();
