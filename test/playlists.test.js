// Eigene Playlists: anlegen, hinzufügen (ohne Doppelte), Reihenfolge, in Automix-Liste, Automix nur aus Playlist, Speichern
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('Playlists');
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }) } }), ctx = env.ctx;
  env.sb.confirm = () => true;
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js', 'amview.js', 'playlists.js'],
    'this.T={addItem,byId,lib:()=>lib,q:()=>queue,hist:()=>history,PLS,plCreate,plAdd,plMove,plRemoveAt,plToQueue,plSetPool,plDelete,plLoad,setAuto,autoTick}').T;
  await new Promise(r => setTimeout(r, 30));
  for (let i = 1; i <= 60; i++) T.addItem({ id: i, path: `/m/${i}.mp3`, size: 1, mtime: 1, av: 2, status: 'ok', title: 'Song ' + i, artist: 'Artist ' + i, bpm: 120 + (i % 5), firstBeat: .1, down: 0, phr: 0,
    nBars: 110, introBars: 16, outroBar: 94, conf: 9, key: ['8A', '9A'][i % 2], en: 6 + (i % 3), dur: 230, pop: 75, year: 1985 });
  const p = T.plCreate('Dinner'); T.plAdd(p.id, [3, 7, 9, 12, 15, 18, 21, 24].map(T.byId)); T.plAdd(p.id, [T.byId(7)]);
  check('Anlegen und Hinzufügen, keine Doppelten', p.paths.length === 8 && p.name === 'Dinner');
  T.plMove(p.id, 0, 1); check('Reihenfolge ändern', p.paths[0] === '/m/7.mp3' && p.paths[1] === '/m/3.mp3');
  T.plRemoveAt(p.id, 7); check('Aus der Playlist nehmen (Song bleibt in der Bibliothek)', p.paths.length === 7 && T.lib().length === 60);
  T.plToQueue(p.id); check('In die Automix-Liste in Playlist-Reihenfolge', T.q().slice(0, 7).map(t => t.id).join() === '7,3,9,12,15,18,21');
  const saved = JSON.parse(env.sb.localStorage.getItem('abidj-playlists')); check('Wird gespeichert (Pfade)', saved.lists[0].paths[0] === '/m/7.mp3');
  T.q().length = 0; T.plSetPool(p.id); T.setAuto(true);
  for (let s = 0; s < 300 * 40; s++) { ctx.currentTime += .2; T.autoTick(); if (s % 4 === 0) await new Promise(r => setImmediate(r)); }
  const ids = T.hist().map(h => h.id), inPl = ids.filter(id => p.paths.includes(`/m/${id}.mp3`));
  check('Automix nur aus der Playlist – bis sie durchgespielt ist', ids.length > 7 && ids.slice(0, 7).every(id => p.paths.includes(`/m/${id}.mp3`)) && inPl.length === 7, `(${ids.length} Songs, ${inPl.length} aus der Playlist)`);
  check('Danach ganze Bibliothek (mit Hinweis)', ids.slice(7).some(id => !p.paths.includes(`/m/${id}.mp3`)) && T.PLS.poolWarned);
  T.plDelete(p.id); check('Playlist löschen hebt den Pool auf', !T.PLS.lists.length && T.PLS.pool === null && T.lib().length === 60);
  done();
})();
