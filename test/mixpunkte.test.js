// Mix-Punkte wie ein Profi: raus nach 2:30–3:30 nach einem Refrain, rein am Bass-Einsatz, kein Gesang über Gesang
const { check, done, loadEngine, makeEnv, settle } = require('./helpers');
const sections = spec => { let s = ''; for (const [bars, v] of spec) s += String(v).repeat(bars); return s; };   // Gesang je Takt als Ziffern
// Song A (124 BPM, 110 Takte): Intro 8 · Strophe 16 · Refrain 16 · Strophe 16 · Refrain 16 (endet Takt 80) · Bridge 8 instrumental · Refrain 16 · Outro 6
const A = { title: 'A', bpm: 124, firstBeat: .2, down: 0, phr: 0, nBars: 110, introBars: 8, outroBar: 104, conf: 9, key: '8A', en: 7, av: 2,
  voc: sections([[8, 0], [16, 7], [16, 9], [16, 7], [16, 9], [8, 0], [16, 9], [14, 0]]), chorus: [24, 32, 56, 64, 72, 88], bassIn: 8, vocIn: 8 };
A.chorus = [24, 32, 56, 64, 88, 96]; A.voc = sections([[8, 0], [16, 7], [16, 9], [16, 7], [8, 7], [8, 9], [8, 0], [16, 9], [14, 0]]);   // Refrain 64–79 → Bridge 80–87
A.chorus = [24, 32, 64, 72, 88]; 
const B = { title: 'B', bpm: 125, firstBeat: .1, down: 0, phr: 0, nBars: 100, introBars: 16, outroBar: 92, conf: 9, key: '8A', en: 7, av: 2, voc: sections([[16, 0], [84, 8]]), chorus: [40, 48], bassIn: 16, vocIn: 16 };
(async () => {
  console.log('Mix-Punkte');
  const E = loadEngine({ worklet: false }).sb.E; E.initAudio(); const { D } = E, bar = (it, k) => it.firstBeat + (it.down + 4 * k) * 60 / it.bpm;
  const fake = (d, item) => { d.item = item; d.buf = { duration: bar(item, item.nBars) + 1, sampleRate: 44100 }; d.rate = d.baseRate = 1; d.off = item.firstBeat; d.startOff = item.firstBeat; };
  fake(D.A, A); fake(D.B, B); D.A.play(0);
  const opts = { playWin: [150, 210], startOff: A.firstBeat };
  const p = E.planTransition(D.A, D.B, false, 'auto', opts), tOut = bar(A, p.startBar) - A.firstBeat;
  check('Ausstieg im Fenster 2:30–3:30', tOut >= 150 && tOut <= 210, `(Takt ${p.startBar} = ${Math.floor(tOut / 60)}:${String(Math.round(tOut % 60)).padStart(2, '0')})`);
  check('Ausstieg direkt nach einem Refrain', A.chorus.includes(p.startBar - 8) && /nach dem Refrain/.test(p.label), `(${p.label})`);
  check('Ausstieg auf einer Phrasengrenze', p.startBar % 8 === 0);
  check('Einstieg so, dass der Bass-Einsatz auf den Bass-Swap fällt', p.inBar + Math.round(p.L * p.swapF) === B.bassIn, `(Einstieg Takt ${p.inBar}, Swap nach ${Math.round(p.L * p.swapF)} Takten)`);
  check('Einstiegszeit passt zum Beatgrid', Math.abs(p.inOff - bar(B, p.inBar)) < 1e-9);
  const p0 = E.planTransition(D.A, D.B, false, 'auto', null);
  check('Ohne Spielzeit-Fenster: Übergang endet im Outro', p0.startBar + p0.L >= A.outroBar && p0.startBar + p0.L <= A.nBars, `(Takt ${p0.startBar}, ${p0.L} Takte)`);
  // Langes Intro wird übersprungen
  const B2 = { ...B, voc: sections([[48, 0], [52, 8]]), bassIn: 40, introBars: 40, vocIn: 48 }; fake(D.B, B2);
  const p2 = E.planTransition(D.A, D.B, false, 'auto', opts);
  check('Langes Intro (40 Takte) wird übersprungen', p2.inBar >= 24 && p2.inBar + Math.round(p2.L * p2.swapF) === 40, `(Einstieg Takt ${p2.inBar})`);
  // Gesang trifft Gesang → kurz oder Cut
  const A3 = { ...A, voc: '9'.repeat(110), chorus: [] }, B3 = { ...B, voc: '9'.repeat(100), bassIn: 0, introBars: 0, vocIn: 0 }; fake(D.A, A3); fake(D.B, B3); D.A.play(0);
  const p3 = E.planTransition(D.A, D.B, false, 'auto', opts);
  check('Gesang über Gesang: keine lange Überblendung (Cut/Drop/Riser oder ≤ 8 Takte)', ['cut', 'drop', 'riser'].includes(p3.type) || p3.L <= 8, `(${p3.label})`);
  const B4 = { ...B3, voc: sections([[4, 0], [96, 9]]) }; fake(D.B, B4);
  const p4 = E.planTransition(D.A, D.B, false, 'auto', opts);
  check('Teilweise Gesang: Übergang verkürzt', p4.type === 'cut' || p4.L <= 8, `(${p4.label})`);
  check('Vom DJ gewählter Blend bleibt Blend', E.planTransition(D.A, D.B, false, 'blend16', opts).type === 'blend');
  // Automix: Spielzeiten zur Hauptzeit
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 214 }) } }), ctx = env.ctx;
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={lib:()=>lib,history:()=>history,setAuto,autoTick,addInfos,byId};').T;
  await new Promise(r => setTimeout(r, 30)); const songs = []; for (let i = 0; i < 120; i++) songs.push({ path: '/m/' + i, size: 1, mtime: 1, title: 'T' + i, artist: 'A' + (i % 31) });
  T.addInfos(songs); await settle(T.lib);
  T.lib().forEach((t, i) => Object.assign(t, { ...A, voc: '0'.repeat(24) + A.voc.slice(24), bassIn: 24, introBars: 24, title: 'T' + i, artist: 'A' + (i % 31), bpm: 122 + (i % 5), key: ['8A', '9A', '8B'][i % 3], en: 6 + (i % 3), status: 'ok', dur: 214, pop: 70 + (i % 25), year: 1980 + (i % 9) }));
  T.setAuto(true);
  for (let step = 0; step < 36000; step++) { ctx.currentTime += .2; T.autoTick(); if (step % 4 === 0) await new Promise(r => setImmediate(r)); }
  const h = T.history(), t0 = h[0].t, peak = h.filter((x, i) => (x.t - t0) / 6e4 > 80 && i < h.length - 1 && x.played);
  const inWin = peak.filter(x => x.played >= 130 && x.played <= 230).length;
  check('Hauptzeit: Songs laufen ca. 2:30–3:30 statt ganz', peak.length > 5 && inWin / peak.length >= .8, `(${inWin}/${peak.length}, Ø ${Math.round(peak.reduce((s, x) => s + x.played, 0) / peak.length)} s; ganzer Song ${Math.round(bar(A, 110))} s)`);
  check('Langes Intro: Einstieg kurz vor dem Bass-Einsatz statt am Anfang', h.slice(1).filter(x => x.inOff > 10).length >= (h.length - 1) * .8, `(${h.slice(1).filter(x => x.inOff > 10).length}/${h.length - 1})`);
  check('Ausstieg im Protokoll vermerkt', h.slice(1, -1).every(x => x.outAt > 0));
  done();
})();
