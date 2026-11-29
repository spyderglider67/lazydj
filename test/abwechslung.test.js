// Feedback aus dem Windows-Test: keine Versionen desselben Songs, früher aussteigen (auch ohne Struktur), abwechslungsreiche Übergänge
const { check, done, makeEnv, loadEngine } = require('./helpers');
const fam = t => t && t.startsWith('blend') ? 'blend' : t;
async function automix(songs, setup, minutes) {
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }) } }), ctx = env.ctx;
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={lib:()=>lib,history:()=>history,setAuto,autoTick,addItem,byId,sameWork,versionOf,planWish,wishes:()=>wishes,onGuestRequest};').T;
  await new Promise(r => setTimeout(r, 30));
  songs.forEach((s, i) => T.addItem({ id: i + 1, path: '/m/' + i, size: 1, mtime: 1, ...setup(i, s), status: 'ok', title: s.title, artist: s.artist }));   // direkt „analysiert“
  T.setAuto(true);
  for (let step = 0; step < minutes * 300; step++) { ctx.currentTime += .2; T.autoTick(); if (step % 4 === 0) await new Promise(r => setImmediate(r)); }
  return { T, env, h: T.history().map(x => ({ ...x, it: T.byId(x.id) })) };
}
const base = (i, extra) => ({ av: 2, bpm: 120 + (i % 7), firstBeat: .1, down: 0, phr: 0, nBars: 110, introBars: 16, outroBar: 94, conf: 9, key: ['8A', '9A', '8B'][i % 3], en: 6 + (i % 4), dur: 230, pop: 70 + (i % 25), year: 1980 + (i % 9), ...extra });
(async () => {
  console.log('Abwechslung & Versionen');
  /* 1. Versionen */
  const songs = [];
  for (let g = 0; g < 40; g++) for (const v of ['', ' (Remix)', ' - 2015 Remaster', ' (Maxi Version)']) songs.push({ title: 'Hitsong ' + String.fromCharCode(65 + (g % 26)) + (g >= 26 ? 'x' : '') + v, artist: 'Band ' + g });
  const r1 = await automix(songs, i => base(i), 100);
  let dup = 0; for (let i = 0; i < r1.h.length; i++) for (let j = 0; j < i; j++) if (r1.T.sameWork(r1.h[i].it, r1.h[j].it)) dup++;
  check('Nie zwei Versionen desselben Songs an einem Abend', dup === 0, `(${r1.h.length} Songs, ${dup} Doppelte)`);
  const vers = r1.h.filter(x => r1.T.versionOf(x.it));
  check('Automix spielt nur Originalversionen (kein Remix/Maxi), Remaster zählt als Original', !vers.length && r1.h.length > 15, `(${vers.length} Versionen: ${vers.slice(0, 3).map(x => x.it.title).join(', ')})`);
  const played = r1.h[1].it, other = r1.T.lib().find(t => t !== played && r1.T.sameWork(t, played));
  r1.T.onGuestRequest({ id: other.id, name: 'Gast' }); const w = r1.T.wishes().find(x => x.id === other.id);
  check('Wunsch nach anderer Version: „lief schon“', w && w.state === 'gespielt' && /andere Version/.test(w.note), `(${w && w.note})`);
  /* 2. Früher aussteigen – ohne Struktur-Analyse */
  const plain = []; for (let i = 0; i < 100; i++) plain.push({ title: 'Song ' + i, artist: 'Artist ' + (i % 41) });
  const r2 = await automix(plain, i => base(i), 105);
  const t0 = r2.h[0].t, pk = r2.h.filter((x, i) => (x.t - t0) / 6e4 > 80 && i < r2.h.length - 1 && x.played);
  const avg = pk.reduce((s, x) => s + x.played, 0) / pk.length;
  check('Ohne Struktur-Analyse: Hauptzeit ca. 2:15–3:15 statt fast ganz (≈ 3:35)', pk.length > 4 && avg >= 120 && avg <= 205, `(Ø ${Math.round(avg)} s über ${pk.length} Songs)`);
  /* 3. Abwechslung der Übergänge (mit Struktur-Daten) */
  const voc = '0'.repeat(16) + '7'.repeat(16) + '9'.repeat(16) + '7'.repeat(16) + '9'.repeat(16) + '0'.repeat(8) + '9'.repeat(8) + '0'.repeat(14);
  const r3 = await automix(plain, i => base(i, { av: 2, voc, chorus: [32, 40, 64, 72], bassIn: 16, vocIn: 16 }), 140);
  const types = r3.h.slice(1).map(x => fam(x.mixType)).filter(Boolean), cnt = {}; types.forEach(t => cnt[t] = (cnt[t] || 0) + 1);
  let run = 1, maxRun = 1; for (let i = 1; i < types.length; i++) { run = types[i] === types[i - 1] ? run + 1 : 1; maxRun = Math.max(maxRun, run); }
  const maxShare = Math.max(...Object.values(cnt)) / types.length;
  check('Mindestens 4 verschiedene Übergangsarten', Object.keys(cnt).length >= 4, JSON.stringify(cnt));
  check('Keine Übergangsart über 55 %', maxShare <= .55, `(${Math.round(maxShare * 100)} %)`);
  check('Nie 3× dieselbe Übergangsart hintereinander', maxRun <= 2, `(max. ${maxRun})`);
  /* 4. Riser & Drop-Mix in der Engine */
  const E = loadEngine({ worklet: false }).sb.E; E.initAudio(); const { D } = E;
  const it = (bpm, x) => ({ id: bpm, bpm, firstBeat: .1, down: 0, phr: 0, nBars: 100, introBars: 16, outroBar: 84, conf: 9, key: '8A', en: 7, av: 2, voc, chorus: [32, 40], bassIn: 16, vocIn: 16, ...x });
  const fake = (d, item) => { d.item = item; d.buf = { duration: 200, sampleRate: 44100 }; d.rate = d.baseRate = 1; d.off = .1; d.startOff = .1; };
  fake(D.A, it(124)); fake(D.B, it(125)); D.A.play(0);
  const pr = E.planTransition(D.A, D.B, false, 'riser', { playWin: [135, 195], startOff: .1 }); E.commitMix(pr); const tDrop = pr.t0 + pr.D;
  check('Riser: Hochpass steigt über 8 Takte, alter Song auf der Drop-Eins weg', pr.L === 8 && D.A.hp.frequency.ev.some(e => e[0] === 'exp' && e[1] >= 1500) && D.A.auto.gain.at(tDrop + .05) === 0 && D.A.auto.gain.at(tDrop - .05) === 1);
  check('Riser: neuer Song droppt am Bass-Einsatz', Math.abs(pr.inOff - (.1 + 16 * 4 * 60 / 125)) < 1e-6);
  E.finishMix(); fake(D.A, it(124)); fake(D.B, it(125)); D.A.play(0);
  const pd = E.planTransition(D.A, D.B, false, 'drop', { playWin: [135, 195], startOff: .1 });
  check('Drop-Mix: neuer Song startet direkt im ersten Refrain', pd.inBar === 32 && pd.type === 'drop', `(Einstieg Takt ${pd.inBar + 1})`);
  done();
})();
