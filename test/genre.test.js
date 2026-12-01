// Genres: Familien-Zuordnung, Deezer-Genre, bevorzugen (~3 von 4), nur, Stilbrüche, Fernbedienung
const { check, done, makeEnv, loadEngine, M } = require('./helpers');
const path = require('path'), { createPopularity } = require(path.join(M, 'popularity.js')), { validate } = require(path.join(M, 'dj-remote.js'));
function app() {
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }) } });
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={lib:()=>lib,history:()=>history,queue:()=>queue,setAuto,autoTick,addItem,byId,familyOf,genreFamily,setGenre,GP,genreCounts,djSnapshot,pickNext,setQ:v=>{queue=v}};').T;
  return { env, T, ctx: env.ctx };
}
const song = (i, genre, x) => ({ id: i + 1, path: '/m/' + i, size: 1, mtime: 1, av: 2, status: 'ok', title: 'Song ' + i, artist: 'Artist ' + i, genre, bpm: 120 + (i % 6), firstBeat: .1, down: 0, phr: 0,
  nBars: 110, introBars: 16, outroBar: 94, conf: 9, key: ['8A', '9A', '8B'][i % 3], en: 6 + (i % 3), dur: 230, pop: 70 + (i % 25), year: 1980 + (i % 9), ...x });
async function run(T, ctx, minutes) { for (let s = 0; s < minutes * 300; s++) { ctx.currentTime += .2; T.autoTick(); if (s % 4 === 0) await new Promise(r => setImmediate(r)); } }
(async () => {
  console.log('Genres');
  let { T } = app(); await new Promise(r => setTimeout(r, 30));
  const cases = [['Deep House', 'house'], ['Tech House', 'house'], ['Eurodance', 'house'], ['Dance', 'house'], ['Techno', 'techno'], ['Trance', 'techno'], ['Hard Rock', 'rock'],
    ['Classic Rock', 'rock'], ['Alternative', 'rock'], ['Punk', 'rock'], ['Heavy Metal', 'metal'], ['Pop', 'pop'], ['Dance-Pop', 'pop'], ['Synthpop', 'pop'], ['New Wave', 'pop'],
    ['Schlager', 'schlager'], ['Discofox', 'schlager'], ['Volksmusik', 'schlager'], ['NDW', 'ndw'], ['Deutschrock', 'ndw'], ['Deutsch-Pop', 'ndw'], ['Disco', 'disco'], ['Italo Disco', 'disco'],
    ['Hip-Hop', 'hiphop'], ['Rap/Hip Hop', 'hiphop'], ['R&B', 'rnb'], ['Soul & Funk', 'rnb'], ['Reggae', 'latin'], ['Latin Music', 'latin'], ['Jazz', 'calm'], ['Country', 'calm'],
    ['Easy Listening', 'calm'], ['Electro', 'house'], ['Top 40', 'pop'], ['Pop, Dance', 'pop'], ['Dance, Pop', 'house'], ['Hip-Hop/Rap', 'hiphop'], ['R&B/Soul', 'rnb'], ['Electronic', 'house']];
  const wrong = cases.filter(([g, f]) => T.familyOf(g) !== f);
  check(`Genre-Familien: ${cases.length} typische Schreibweisen richtig zugeordnet`, !wrong.length, wrong.map(([g, f]) => `${g}→${T.familyOf(g)} (soll ${f})`).join(', '));
  check('Priorität: Tag vor Repertoire vor Deezer, sonst „Sonstige“', T.genreFamily({ genre: 'Rock', dzg: 'Pop' }) === 'rock' && T.genreFamily({ genre: '', dzg: 'Dance' }) === 'house' && T.genreFamily({ genre: '', rep: { genre: 'NDW' }, dzg: 'Pop' }) === 'ndw' && T.genreFamily({}) === 'other');
  /* Knopf „Tags & Genre neu einlesen“ */
  { const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }), fileInfo: async p => p === '/m/weg' ? null : ({ path: p, genre: p === '/m/0' ? 'Hard Rock' : '' }) } });
    const R = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.R={addItem,lib:()=>lib,retagLibrary,genreFamily}').R; await new Promise(r => setTimeout(r, 30));
    R.addItem(song(0, 'Pop', { tagV: 2 })); R.addItem(song(1, '', { tagV: 2 })); R.addItem(song(2, '', { path: '/m/weg', tagV: 2 }));
    const res = await R.retagLibrary(true), L = R.lib();
    check('Neu einlesen: alle Songs, Genre aus der Datei überschreibt', res.n === 3 && res.withG === 1 && res.missing === 1 && R.genreFamily(L[0]) === 'rock' && L.every(t => t.tagV === 3), JSON.stringify(res)); }
  /* Deezer liefert das Album-Genre (mit Zwischenspeicher) */
  const calls = [];
  const fake = async url => { calls.push(url); if (/\/album\//.test(url)) return { json: async () => ({ genres: { data: [{ name: 'Dance' }, { name: 'Electro' }] } }) };
    return { json: async () => ({ data: [{ id: 1, title: 'Levels', title_short: 'Levels', rank: 800000, artist: { name: 'Avicii' }, album: { id: 77 } }] }) }; };
  const P = createPopularity(fake, { gapMs: 1 }), r1 = await P.lookup('Avicii', 'Levels'), r2 = await P.lookup('Avicii', 'Levels');
  check('Deezer: Album-Genre wird mitgeliefert', r1.dzGenre === 'Dance, Electro' && r1.pop === 80, JSON.stringify(r1));
  check('Deezer: Album wird nur einmal abgefragt', calls.filter(u => /album\/77/.test(u)).length === 1 && r2.dzGenre === 'Dance, Electro');
  /* Automix: bevorzugen ≈ 3 von 4 */
  let a = app(); await new Promise(r => setTimeout(r, 30));
  const G = ['Rock', 'Pop', 'Deep House'];
  for (let i = 0; i < 150; i++) a.T.addItem(song(i, G[i % 3]));
  const cnt = a.T.genreCounts().filter(g => g.n); check('Zähler je Genre', cnt.length === 3 && cnt.every(g => g.n === 50), JSON.stringify(cnt.map(g => g.label + ':' + g.n)));
  a.T.setAuto(true); await run(a.T, a.ctx, 20); const n0 = a.T.history().length;
  a.T.setGenre('rock', false); check('Tippen = bevorzugen', a.T.GP.mode === 'prefer' && a.T.GP.set.has('rock'));
  await run(a.T, a.ctx, 120);
  const after = a.T.history().slice(n0 + 1).map(h => a.T.byId(h.id)), share = after.filter(t => a.T.genreFamily(t) === 'rock').length / after.length;
  check('Bevorzugt: ca. 3 von 4 Songs aus dem Genre (60–90 %)', share >= .6 && share <= .9, `(${Math.round(share * 100)} % von ${after.length})`);
  check('… mit Ausnahmen aus anderen Genres', after.some(t => a.T.genreFamily(t) !== 'rock'));
  /* Realistische Bibliothek: kleines Genre (8 %), weniger bekannte Songs, gemischte Energie/Tonart – früher nur ca. 40–50 % */
  { const b = app(); await new Promise(r => setTimeout(r, 30)); let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const GG = ['Pop', 'Pop', 'Pop', 'Rock', 'Rock', 'Dance', 'Dance', 'Schlager', 'Hip-Hop', 'R&B', 'Disco', 'NDW'];
    for (let i = 0; i < 600; i++) { const g = GG[Math.floor(rnd() * GG.length)];
      b.T.addItem(song(i, g, { artist: 'A' + Math.floor(rnd() * 300), bpm: 90 + rnd() * 50, key: (1 + Math.floor(rnd() * 12)) + (rnd() < .5 ? 'A' : 'B'), en: 2 + Math.floor(rnd() * 8),
        pop: g === 'Disco' ? Math.floor(rnd() * 55) : Math.floor(rnd() * 100), year: 1970 + Math.floor(rnd() * 50) })); }
    b.T.setGenre('disco', false); const res = [];
    for (let r = 0; r < 4; r++) { b.T.setQ([]); let prev = null; const ex = new Set();
      for (let k = 0; k < 12; k++) { const n = b.T.pickNext(prev, ex); if (!n) break; b.T.queue().push(n); ex.add(n.id); prev = n; } res.push(...b.T.queue()); }
    const sh = res.filter(t => b.T.genreFamily(t) === 'disco').length / res.length;
    check('Bevorzugt auch bei kleinem, wenig bekanntem Genre: 3 von 4 (70–80 %)', sh >= .7 && sh <= .8, `(${Math.round(sh * 100)} % von ${res.length})`);
    const seqOk = res.slice(0, 12).map(t => b.T.genreFamily(t) === 'disco' ? 'G' : 'x').join('');
    check('Muster: 3 Genre-Songs, dann eine Ausnahme', /^GGGxGGGxGGGx$/.test(seqOk), seqOk); }
  /* nur dieses Genre */
  const n1 = a.T.history().length; a.T.setGenre('house', true);
  check('Halten = nur dieses Genre', a.T.GP.mode === 'only' && a.T.GP.set.size === 1 && a.T.GP.set.has('house'));
  check('Warteschlange sofort neu geplant (nur House)', a.T.queue().every(t => a.T.genreFamily(t) === 'house'));
  await run(a.T, a.ctx, 60);
  const only = a.T.history().slice(n1 + 1).map(h => a.T.byId(h.id));
  check('Nur: 100 % aus dem Genre', only.length > 5 && only.every(t => a.T.genreFamily(t) === 'house'), `(${only.length} Songs)`);
  a.T.setGenre('all'); check('„Alle“ hebt die Wahl auf', !a.T.GP.mode && !a.T.GP.set.size);
  const snap = a.T.djSnapshot(); check('Fernbedienung bekommt Genres und Auswahl', snap.genres.length === 3 && snap.gp && 'mode' in snap.gp);
  /* Stilbruch → Echo/Cut */
  const E = loadEngine({ worklet: false }).sb.E, base = { firstBeat: .1, down: 0, phr: 0, nBars: 100, introBars: 16, outroBar: 84, conf: 9, key: '8A', en: 7 };
  const types = new Set(); for (let i = 0; i < 20; i++) types.add(E.chooseTransition({ ...base, id: i + 1, bpm: 124 }, { ...base, id: i + 50, bpm: 125 }, 124, { base: 8, genreJump: true }).type);
  check('Großer Genre-Sprung (z. B. Rock → House): Echo-Out oder Cut statt langem Blend', [...types].every(t => t === 'echo' || t === 'cut'), [...types].join(','));
  /* Fernbedienung: Befehl wird geprüft */
  check('Fernbedienung: gültige Genre-Befehle', !!validate({ c: 'genre', g: 'rock', only: true }) && !!validate({ c: 'genre', g: 'all' }));
  check('Fernbedienung: unbekanntes Genre abgelehnt', validate({ c: 'genre', g: '<script>' }) === null);
  done();
})();
