// ✏️ Titel/Interpret/Jahr/Genre von Hand ändern: nur in der Bibliothek, geschützt vor Import und „Tags neu einlesen“, Deezer neu fragen
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('Bearbeiten');
  const asked = [], dropped = [];
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }),
    popLookup: async (a, t) => { asked.push(a + ' – ' + t); return { found: true, pop: 77, dzGenre: 'Pop', cover: 'https://e-cdns-images.dzcdn.net/x.jpg' }; },
    coverDrop: async p => { dropped.push(p); return true; },
    fileInfo: async p => ({ path: p, title: 'Track 1', artist: 'artist', year: 1999, genre: 'Rock' }) } });
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={addItem,lib:()=>lib,byId,editSongs,editRecheck,mergeInfos,retagLibrary,SAVE_KEYS,tx,setLang}').T;
  await new Promise(r => setTimeout(r, 30));
  T.addItem({ id: 1, path: '/m/1.mp3', size: 1, mtime: 1, title: 'Track 1', artist: 'artist', status: 'ok', pop: 12, popAt: 5, dzg: 'Rock', dzc: '' });
  T.addItem({ id: 2, path: '/m/2.mp3', size: 1, mtime: 1, title: 'Song B', artist: 'X', year: 1980, status: 'ok' });
  T.addItem({ id: 3, path: '/m/3.mp3', size: 1, mtime: 1, title: 'Song C', artist: 'Y', year: 1981, status: 'ok' });
  const a = T.byId(1);
  let out = T.editSongs([a], { title: '  Take  On Me ', artist: 'a-ha', year: '1985' });
  check('Titel, Interpret, Jahr übernommen (Leerzeichen bereinigt, Jahr als Zahl)', out.length === 1 && a.title === 'Take On Me' && a.artist === 'a-ha' && a.year === 1985);
  check('Geänderte Felder werden gemerkt und gespeichert', a.edit.title && a.edit.artist && a.edit.year && !a.edit.genre && T.SAVE_KEYS.includes('edit'));
  check('Bekanntheit/Deezer-Daten zurückgesetzt', a.pop === null && a.popAt === undefined && a.dzg === undefined && a.dzc === undefined);
  await T.editRecheck(out);
  check('Deezer wird mit neuem Interpret + Titel gefragt, Cover-Cache verworfen', asked.join() === 'a-ha – Take On Me' && dropped.join() === '/m/1.mp3' && a.pop === 77 && a.dzg === 'Pop' && /dzcdn/.test(a.dzc));
  check('Ungültiges Jahr und leerer Titel werden ignoriert', !T.editSongs([a], { year: '85', title: ' ' }).length && a.year === 1985 && a.title === 'Take On Me');
  check('Unveränderte Werte zählen nicht als Änderung', !T.editSongs([a], { title: 'Take On Me' }).length);
  out = T.editSongs([T.byId(2), T.byId(3)], { artist: 'Various Hits', genre: 'Pop' });
  check('Mehrere Songs auf einmal: gemeinsame Felder gesetzt, Titel bleiben', out.length === 2 && T.byId(2).artist === 'Various Hits' && T.byId(3).genre === 'Pop' && T.byId(2).title === 'Song B' && T.byId(3).year === 1981);
  T.editSongs([T.byId(2)], { year: '' }); check('Leeres Feld löscht den Wert (außer Titel)', T.byId(2).year === undefined && T.byId(2).edit.year);
  T.mergeInfos([{ path: '/m/1.mp3', size: 2, mtime: 2, title: 'Track 1', artist: 'artist', year: 1999, genre: 'Dance' }]);
  check('Geänderte Datei beim Import: Handänderungen bleiben, Rest wird aktualisiert', a.title === 'Take On Me' && a.artist === 'a-ha' && a.year === 1985 && a.genre === 'Dance');
  for (const t of T.lib()) t.tagV = 0;
  await T.retagLibrary(true);
  check('„Tags & Genre neu einlesen“ überschreibt Handänderungen nicht', a.title === 'Take On Me' && a.artist === 'a-ha' && a.year === 1985 && T.byId(3).genre === 'Pop' && T.byId(2).year === undefined);
  T.setLang('en');
  check('Englisch: Menü, Dialog und Meldungen übersetzt', T.tx('✏️ 3 Songs bearbeiten …') === '✏️ Edit 3 songs …' && T.tx('2 Song(s) geändert') === '2 song(s) changed' && T.tx('✏️ Song bearbeiten') === '✏️ Edit song');
  done();
})();
