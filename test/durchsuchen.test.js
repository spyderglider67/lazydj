// 📁 Bibliothek durchsuchen: Ordnerbaum wie importiert + Kategorien (Jahrzehnt/Jahr, Genre, Interpret, Album, neu, nie gespielt) filtern die Liste
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('Durchsuchen');
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }) } });
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js', 'amview.js', 'playlists.js', 'browse.js'],
    'this.T={addItem,lib:()=>lib,libView:()=>libView,renderLib,BR,brModel,brTest,brSelect,brClick,brLabelOf,brSongs,brFolders,plCreate,PLS,tx,setLang}').T;
  await new Promise(r => setTimeout(r, 30));
  const S = [['/Users/rob/Music/80er/Disco/a.mp3', 'Take On Me', 'a-ha', 1985, 'Synthpop', 'Hunting High and Low'],
    ['/Users/rob/Music/80er/Disco/b.mp3', 'Billie Jean', 'Michael Jackson', 1982, 'Pop', 'Thriller'],
    ['/Users/rob/Music/80er/Rock/c.mp3', 'Jump', 'Van Halen', 1984, 'Hard Rock', '1984'],
    ['/Users/rob/Music/90er/d.mp3', 'Wonderwall', 'Oasis', 1995, 'Britpop'],
    ['/Users/rob/Music/90er/e.mp3', 'Smells Like Teen Spirit', 'Nirvana', 1991, 'Grunge'],
    ['/Users/rob/Music/f.mp3', 'Ohne Jahr', 'The Unknowns', null, '']];
  S.forEach(([path, title, artist, year, genre, album], i) => T.addItem({ id: i + 1, path, size: 1, mtime: 1, title, artist, year: year || undefined, genre, album, status: 'ok', plays: i === 1 ? 3 : 0 }));
  const top = T.brFolders(T.lib());
  check('Ordner: gemeinsamer Anfang /Users/rob/Music zusammengezogen', top.length === 1 && top[0].full === '/Users/rob/Music' && top[0].n === 6 && top[0].kids.size === 2);
  const m = T.brModel(), root = id => m.roots.find(r => r.id === id);
  const dec = root('cat:dec').kids();
  check('Jahrzehnte mit Zählern + „ohne Jahr“', dec.map(d => d.label + ':' + d.n).join() === '1980er:3,1990er:2,ohne Jahr:1');
  check('Jahrzehnt → Jahre', dec[0].kids().map(y => y.label).join() === '1982,1984,1985');
  const gen = root('cat:gen').kids();
  check('Genres nach Familie (Synthpop/Pop → Pop, Grunge/Hard Rock/Britpop → Rock)', gen.find(g => g.id === 'gen:pop').n === 2 && gen.find(g => g.id === 'gen:rock').n === 3);
  check('Genre → Jahrzehnt', gen.find(g => g.id === 'gen:rock').kids().map(d => d.label + ':' + d.n).join() === '1980er:1,1990er:2');
  const arts = root('cat:art').kids();
  check('Interpreten A–Z, „The“ wird beim Buchstaben übergangen', arts.map(a => a.label).join() === 'A,M,N,O,U,V' && arts.find(a => a.label === 'U').kids()[0].label === 'The Unknowns');
  check('Alben vorhanden (Zahlen-Album unter #)', root('cat:alb').kids().some(a => a.label === '#'));
  T.brSelect('dir:/Users/rob/Music/80er');
  check('Ordner wählen filtert die Bibliothek (inkl. Unterordner)', T.libView().length === 3 && T.BR.sel === 'dir:/Users/rob/Music/80er');
  check('Anzeige über der Liste: Pfad im Baum', T.brLabelOf('dir:/Users/rob/Music/80er').join(' › ') === 'Music › 80er');
  T.brSelect('yr:1984'); check('Jahr wählen', T.libView().length === 1 && T.lib()[T.libView()[0] - 1].title === 'Jump');
  check('Pfad „1980er › 1984“', T.brLabelOf('yr:1984').join(' › ') === '1980er › 1984');
  T.brSelect('gdec:rock|1990'); check('Genre + Jahrzehnt', T.libView().length === 2);
  T.brSelect('art:michael jackson'); check('Interpret (Groß/Klein egal)', T.libView().length === 1);
  T.brSelect('dec:none'); check('Ohne Jahr', T.libView().length === 1);
  T.brSelect('never'); check('Nie gespielt', T.libView().length === 5);
  T.brSelect('new'); check('Zuletzt hinzugefügt', T.libView().length === 6);
  T.brClick('art:michael jackson'); T.brClick('art:michael jackson'); check('Nochmal klicken hebt den Filter auf', T.BR.sel === null && T.libView().length === 6);
  T.brClick('cat:dec'); check('Überschrift klappt nur auf, filtert nicht', T.BR.sel === null && T.BR.open.has('cat:dec'));
  const p = T.plCreate('80er', T.brSongs('dec:1980').map(t => t.path)); check('Als Playlist anlegen: alle Songs des Knotens', p.paths.length === 3);
  const win = T.brFolders([{ path: 'C:\\Musik\\Party\\x.mp3' }, { path: 'C:\\Musik\\Party\\Sub\\y.mp3' }, { path: 'C:\\Musik\\Ruhig\\z.mp3' }]);
  check('Windows-Pfade', win.length === 1 && win[0].full === 'C:\\Musik' && win[0].n === 3 && T.brTest('dir:C:\\Musik\\Party')({ path: 'C:\\Musik\\Party\\Sub\\y.mp3' }));
  /* Ladereihenfolge wie in Electron: Bibliothek schon angezeigt, bevor browse.js geladen ist → Baum muss trotzdem erscheinen */
  { const e2 = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }), libLoad: async () => S.map(([path, title, artist, year], i) => ({ id: i + 1, path, size: 1, mtime: 1, title, artist, year, status: 'ok' })) } });
    e2.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js', 'amview.js', 'playlists.js']); await new Promise(r => setTimeout(r, 50));
    const B = e2.load(['browse.js'], 'this.B={BR,lib:()=>lib}').B; await new Promise(r => setTimeout(r, 10));
    check('Baum erscheint auch, wenn browse.js nach dem ersten Anzeigen der Bibliothek lädt', B.lib().length === 6 && /data-br="cat:dir"/.test(B.BR.html) && /cat:dec/.test(B.BR.html)); }
  T.setLang('en'); check('Englisch', T.tx('📅 Jahrzehnte') === '📅 Decades' && T.tx('1980er') === '1980s' && T.tx('📋 Als Playlist anlegen (3)') === '📋 Create playlist (3)');
  done();
})();
