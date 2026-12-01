// 💡 Vorschläge für manuelles Mixen: Bezug laufender Song, Bewertung wie Automix (Party-Zeit, Publikum, Tempo/Tonart, Genre, Tanzfläche), Vorhören nur im Kopfhörer
const { check, done, makeEnv } = require('./helpers');
function app(channels) {
  const env = makeEnv({ quiet: true, worklet: false, channels, api: { readFile: async () => ({ dur: 230 }) } });
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js', 'amview.js', 'playlists.js', 'browse.js', 'suggest.js', 'floor.js'],
    'this.T={addItem,lib:()=>lib,byId,D,SG,sgCompute,sgRef,sgFreeDeck,sgPreview,sgPreviewStop,keyOk,setGenre,genreFamily,FLOOR,outMode,initAudio,$,pickNext,history:()=>history,toastMsg:()=>$("#toast").textContent}').T;
  return { env, T };
}
let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const G = ['Pop', 'Pop', 'Rock', 'Dance', 'Disco', 'Schlager', 'Hip-Hop'];
function fill(T) {
  sd = 11;
  for (let i = 0; i < 400; i++) { const g = G[Math.floor(rnd() * G.length)];
    T.addItem({ id: i + 1, path: '/m/' + i + '.mp3', size: 1, mtime: 1, av: 2, status: 'ok', title: 'Song ' + i, artist: 'A' + i, genre: g, bpm: 95 + Math.floor(rnd() * 45), firstBeat: .1, down: 0, phr: 0,
      nBars: 110, introBars: 16, outroBar: 94, conf: 9, key: (1 + Math.floor(rnd() * 12)) + (rnd() < .5 ? 'A' : 'B'), en: 3 + Math.floor(rnd() * 7), dur: 230, pop: Math.floor(rnd() * 100), year: 1965 + Math.floor(rnd() * 58) }); }
}
const avg = (L, f) => L.reduce((s, t) => s + f(t), 0) / L.length;
(async () => {
  console.log('Vorschläge');
  let { T } = app(); await new Promise(r => setTimeout(r, 30)); fill(T);
  check('Ohne Song auf den Decks: Vorschläge nach Party-Zeit/Publikum', T.sgCompute().length === T.SG.n && T.SG.ref === null);
  const cur = T.byId(1); cur.bpm = 120; cur.key = '8A'; cur.en = 7; T.D.A.item = cur; T.D.A.playing = true;
  const L = T.sgCompute(), L2 = T.sgCompute();
  check('Bezug: laufender Song auf Deck A, dieser nicht vorgeschlagen', T.SG.ref.item === cur && !T.SG.ref.after && !L.includes(cur));
  check('Ohne Zufall: zweimal dieselbe Liste', L.map(t => t.id).join() === L2.map(t => t.id).join());
  const near = avg(L.slice(0, 5), t => Math.abs(t.bpm - 120)), all = avg(T.lib().filter(t => t !== cur), t => Math.abs(t.bpm - 120));
  check('Passendes Tempo vorn', near < all / 2, `(Top 5 Ø ${near.toFixed(1)} BPM Abstand, Bibliothek Ø ${all.toFixed(1)})`);
  const kf = L.slice(0, 5).filter(t => T.keyOk('8A', t.key)).length; check('Meist harmonische Tonart vorn', kf >= 3, `(${kf}/5)`);
  const nxt = T.byId(2); T.D.B.item = nxt; T.D.B.playing = false;
  const L3 = T.sgCompute(); check('Anderes Deck schon geladen → Vorschläge für den Song danach', T.SG.ref.item === nxt && T.SG.ref.after && !L3.includes(nxt) && !L3.includes(cur));
  /* Nach dem Übergang: alter Song bleibt gestoppt auf dem anderen Deck liegen → Bezug ist der neue laufende Song */
  T.history().push({ id: cur.id, t: Date.now() - 200000 }, { id: nxt.id, t: Date.now() });
  T.D.A.playing = false; T.D.B.playing = true;
  const L4 = T.sgCompute(); check('Nach dem Übergang: Vorschläge für den neuen laufenden Song, nicht für den alten', T.SG.ref.item === nxt && !T.SG.ref.after && !L4.includes(cur) && !L4.includes(nxt));
  T.history().length = 0; T.D.A.playing = true; T.D.B.playing = false;
  check('Freies Deck = das nicht laufende', T.sgFreeDeck() === 'B'); T.D.B.playing = true; check('Beide spielen → kein freies Deck', T.sgFreeDeck() === null); T.D.B.playing = false; T.D.B.item = null;
  /* Publikum: Jahrgang verschiebt die Ära */
  T.$('#birth').value = '1955'; const yOld = avg(T.sgCompute(), t => t.year); T.$('#birth').value = '1995'; const yYoung = avg(T.sgCompute(), t => t.year);
  check('Jahrgang des Publikums verschiebt die Ära', yYoung - yOld >= 8, `(Ø ${yOld.toFixed(0)} → ${yYoung.toFixed(0)})`); T.$('#birth').value = '0';
  /* Genre */
  T.setGenre('rock', false); const pr = T.sgCompute(), share = pr.filter(t => T.genreFamily(t) === 'rock').length / pr.length;
  check('Genre bevorzugt: Rock deutlich vorn, aber gemischt', share >= .5 && share < 1, `(${Math.round(share * 100)} %)`);
  T.setGenre('rock', true); check('Nur dieses Genre: alle aus dem Genre', T.sgCompute().every(t => T.genreFamily(t) === 'rock')); T.setGenre('all');
  /* Tanzfläche */
  T.$('#mood').value = 'party'; const p0 = avg(T.sgCompute(), t => t.pop);
  T.FLOOR.on = true; T.FLOOR.mood = { lvl: 0 }; const pEmpty = avg(T.sgCompute(), t => t.pop);
  check('Tanzfläche leer → sichere, bekannte Hits', pEmpty > p0 + 3, `(Ø Bekanntheit ${p0.toFixed(0)} → ${pEmpty.toFixed(0)})`);
  T.FLOOR.mood = { lvl: 3 }; T.FLOOR.learn = { fam: { schlager: { d: 40, n: 4 } }, dec: {} }; const sch = T.sgCompute().filter(t => T.genreFamily(t) === 'schlager').length;
  T.FLOOR.learn = { fam: {}, dec: {} }; const sch0 = T.sgCompute().filter(t => T.genreFamily(t) === 'schlager').length;
  check('Was heute ankommt (gelernt) rückt nach vorn – auch ohne „Automix reagiert“', sch > sch0, `(${sch0} → ${sch} Schlager)`);
  T.FLOOR.on = false;
  /* Vorhören */
  T.initAudio(); const r1 = await T.sgPreview(L[0]);
  check('Vorhören ohne 4-Kanal-Modus: abgelehnt (nie im Saal)', r1 === false && /4-Kanal/.test(T.toastMsg()) && T.SG.pv.id === null);
  ({ T } = app(4)); await new Promise(r => setTimeout(r, 30)); fill(T); T.initAudio(); T.outMode.four = true;
  const t0 = T.byId(5); t0.chorus = [20]; t0.bpm = 120; const r2 = await T.sgPreview(t0);
  const src = T.SG.pv.src; check('Vorhören mit 4-Kanal-Modus: startet am Refrain, kein Deck belegt', r2 === true && T.SG.pv.id === 5 && src && Math.abs(src.offs - (.1 + 80 * .5)) < .01 && !T.D.A.item && !T.D.B.item);
  await T.sgPreview(t0); check('Nochmal 🎧 = stoppen', T.SG.pv.id === null);
  done();
})();
