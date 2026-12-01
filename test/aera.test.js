// 📅 Ära-Schieber: Jahrzehnte von–bis bevorzugen (3 von 4) oder „nur“, zusammen mit dem Genre; Vorschläge nutzen es als Bonus
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('Ära');
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }) } });
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js', 'amview.js', 'playlists.js', 'browse.js', 'suggest.js', 'floor.js'],
    'this.T={addItem,lib:()=>lib,ERA,setEra,eraBounds,eraIn,setGenre,genreFamily,pickNext,setQ:v=>{queue=v},queue:()=>queue,sgCompute,sgRender,sgSig,SG,D,ls:localStorage,$}').T;
  await new Promise(r => setTimeout(r, 30));
  let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, G = ['Pop', 'Pop', 'Rock', 'Dance', 'Disco', 'Schlager'];
  for (let i = 0; i < 500; i++) { const g = G[Math.floor(rnd() * G.length)];
    T.addItem({ id: i + 1, path: '/m/' + i, size: 1, mtime: 1, av: 2, status: 'ok', title: 'S' + i, artist: 'A' + Math.floor(rnd() * 250), genre: g, bpm: 95 + rnd() * 45, firstBeat: .1, down: 0, phr: 0,
      nBars: 110, introBars: 16, outroBar: 94, conf: 9, key: (1 + Math.floor(rnd() * 12)) + (rnd() < .5 ? 'A' : 'B'), en: 3 + Math.floor(rnd() * 7), dur: 230, pop: Math.floor(rnd() * 100), year: 1962 + Math.floor(rnd() * 62) }); }
  T.eraBounds(); check('Schieber-Enden aus der Bibliothek (60er bis 20er)', T.ERA.min === 1960 && T.ERA.max === 2020, `${T.ERA.min}–${T.ERA.max}`);
  const run = n => { const out = []; for (let r = 0; r < 4; r++) { T.setQ([]); let prev = null; const ex = new Set(); for (let k = 0; k < n; k++) { const t = T.pickNext(prev, ex); if (!t) break; T.queue().push(t); ex.add(t.id); prev = t; } out.push(...T.queue()); } return out; };
  T.setEra(1980, 1990, 'prefer'); let L = run(12), sh = L.filter(T.eraIn).length / L.length;
  check('Bevorzugt 80er–90er: 3 von 4 Songs aus der Ära', sh >= .7 && sh <= .8, `(${Math.round(sh * 100)} %)`);
  check('Gespeichert', JSON.parse(T.ls.getItem('abidj-era')).mode === 'prefer');
  T.setEra(1980, 1980, 'only'); L = run(10); check('Nur 80er: alle aus den 80ern', L.length > 20 && L.every(t => t.year >= 1980 && t.year < 1990));
  T.setGenre('rock', true); L = run(6); check('Nur Rock + nur 80er: Rock aus den 80ern', L.length > 5 && L.every(t => T.genreFamily(t) === 'rock' && t.year >= 1980 && t.year < 1990), `(${L.length})`);
  T.setGenre('all'); T.setGenre('pop', false); T.setEra(1990, 2000, 'prefer'); L = run(12);
  const both = L.filter(t => T.genreFamily(t) === 'pop' && T.eraIn(t)).length / L.length;
  check('Pop bevorzugt + 90er–00er bevorzugt: 3 von 4 erfüllen beides', both >= .7 && both <= .8, `(${Math.round(both * 100)} %)`);
  T.setGenre('all');
  T.setEra(1960, 2020, 'prefer'); check('Ganzer Bereich = keine Einschränkung', T.ERA.mode === null);
  T.setEra(1970, 1970, 'prefer'); T.D.A.item = T.lib()[0]; T.D.A.playing = true; const S = T.sgCompute();
  const s70 = S.filter(T.eraIn).length; check('Vorschläge: Ära als Bonus – meist 70er, aber nicht nur', s70 >= S.length / 2 && s70 < S.length, `(${s70}/${S.length})`);
  T.SG.on = true; T.sgRender(true); const before = T.SG.list.map(t => t.id).join(); T.setEra(2010, 2020, 'prefer');
  check('Vorschlagsliste rechnet bei Ära-Änderung sofort neu', T.SG.list.map(t => t.id).join() !== before && T.SG.list.filter(T.eraIn).length >= T.SG.list.length / 2);
  check('… und erkennt die Änderung auch im Takt-Abgleich', T.sgSig().includes('prefer-2010-2020'));
  T.SG.on = false;
  T.setEra(1970, 1970, null); check('Aufheben', T.ERA.mode === null);
  done();
})();
