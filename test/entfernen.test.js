// Songs aus der Bibliothek entfernen: Mehrfachauswahl, Deck-Schutz, Import überspringt, Wiederherstellen, Aufräumen
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('Entfernen');
  const exist = new Set(['/m/1.mp3', '/m/2.mp3', '/m/3.mp3', '/m/4.mp3']);
  let confirms = 0; const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }), fileExists: async p => exist.has(p),
    pickFolder: async () => ({ files: [1, 2, 3, 4, 5].map(i => ({ path: `/m/${i}.mp3`, size: 1, mtime: 1 })), report: { folders: 1, byExt: {} } }),
    readInfos: async ps => ps.map(p => ({ path: p, size: 1, mtime: 1, title: p })) } });
  env.sb.confirm = () => { confirms++; return true; };
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={addItem,lib:()=>lib,byId,q:()=>queue,setQ:v=>{queue=v},D,libSelect,removeSongs,restoreRemoved,cleanMissing,importFolder,REMOVED,selSet,setView:v=>{libView=v}}').T;
  await new Promise(r => setTimeout(r, 30));
  for (let i = 1; i <= 5; i++) T.addItem({ id: i, path: `/m/${i}.mp3`, size: 1, mtime: 1, title: 'Song ' + i, artist: 'A', status: 'ok', av: 2 });
  T.setView([1, 2, 3, 4, 5]); T.libSelect(2); T.libSelect(4, { shiftKey: true });
  check('Shift-Klick wählt einen Bereich', [...T.selSet].join() === '2,3,4');
  T.libSelect(5, { metaKey: true }); check('Cmd/Strg-Klick fügt hinzu', T.selSet.has(5) && T.selSet.size === 4);
  T.setQ([T.byId(3)]); T.D.A.item = T.byId(4);
  const n = T.removeSongs([...T.selSet]);
  check('Entfernt nach Rückfrage; Deck-Song bleibt', n === 3 && confirms === 1 && T.lib().map(t => t.id).join() === '1,4');
  check('Auch aus der Automix-Liste genommen, gemerkt für den Import', !T.q().length && T.REMOVED.size === 3);
  T.D.A.item = null; await T.importFolder();
  check('Erneuter Import übernimmt entfernte Songs nicht', T.lib().length === 2 && !T.lib().some(t => t.path === '/m/2.mp3'));
  T.restoreRemoved(); check('Wiederherstellen holt sie zurück (mit Daten)', T.lib().length === 5 && T.lib().find(t => t.path === '/m/3.mp3').title === 'Song 3' && !T.REMOVED.size);
  const m = await T.cleanMissing(); check('Aufräumen entfernt nur Einträge ohne Datei', m === 1 && !T.lib().some(t => t.path === '/m/5.mp3') && T.lib().length === 4 && !T.REMOVED.size);
  done();
})();
