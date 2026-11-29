// Automix sichtbar: Automationsspur, Crossfader läuft mit, Regler zeigen Bass-Swap/Filter, Übernahme ohne Pegelsprung, Soft-Takeover am Pult
const { check, done, loadEngine, song, loadAnalyzer, makeEnv } = require('./helpers');
const near = (a, b, e = .02) => Math.abs(a - b) <= e;
(async () => {
  console.log('Automix sichtbar');
  const analyze = loadAnalyzer(), env = loadEngine({ worklet: false }), E = env.sb.E, ctx = env.ctx;
  /* 1. Automationsspur rechnet wie Web Audio */
  const P = E.trackParam(ctx.createGain().gain);
  P.setValueAtTime(0, 1); P.linearRampToValueAtTime(1, 3); P.setValueAtTime(1, 5); P.exponentialRampToValueAtTime(100, 7);
  check('Spur: set / linear / exponentiell', near(E.paramAt(P, 2), .5) && E.paramAt(P, 4) === 1 && near(E.paramAt(P, 6), 10, .01) && near(E.paramAt(P, 8), 100), [2, 4, 6, 8].map(t => E.paramAt(P, t).toFixed(2)).join('/'));
  P.cancelScheduledValues(4); check('Spur: Abbrechen löscht künftige Schritte', E.paramAt(P, 6) === 1);
  const Q = E.trackParam(ctx.createGain().gain); Q.setValueAtTime(0, 0); Q.setTargetAtTime(1, 1, .5);
  check('Spur: Ziel-Annäherung (setTarget)', near(E.paramAt(Q, 1.5), 1 - Math.exp(-1), .01) && E.paramAt(Q, .5) === 0);
  /* 2. Blend: Crossfader und Regler laufen sichtbar mit */
  const S1 = song(124, 64, 16, 16, .31), S2 = song(125, 64, 16, 16, .12);
  const I1 = { title: 'S1', ...analyze(S1.x, S1.sr) }, I2 = { title: 'S2', ...analyze(S2.x, S2.sr) };
  E.initAudio(); const { D } = E;
  const fake = (d, item, dur) => { d.item = item; d.buf = { duration: dur, sampleRate: 44100 }; d.rate = d.baseRate = 1; d.off = item.firstBeat; };
  fake(D.A, I1, S1.dur); fake(D.B, I2, S2.dur); D.A.play(0);
  let p = E.planTransition(D.A, D.B, false, 'blend32'); ctx.currentTime = p.t0 - 1.4; E.commitMix(p);
  const at = f => p.t0 + p.D * f, sf = p.swapF;
  check('Crossfader-Anzeige: Start auf A, Mitte beim Bass-Swap, Ende auf B', near(E.xfView(at(-.01)), 0) && near(E.xfView(at(sf)), .5, .05) && near(E.xfView(at(1)), 1), [-.01, sf, 1].map(f => E.xfView(at(f)).toFixed(2)).join(' → '));
  check('Echter Crossfader bleibt während des Blends in der Mitte (Klang unverändert)', E.getXf() === .5);
  check('LOW-Regler zeigt den Bass-Swap (B erst zu, danach A zu)', E.deckView(D.B, at(sf * .5)).lo < .05 && E.deckView(D.A, at(sf * .5)).lo > .45 && E.deckView(D.B, at(Math.min(1, sf + .15))).lo > .45 && E.deckView(D.A, at(Math.min(1, sf + .15))).lo < .05);
  ctx.currentTime = E.getMix().tEnd + .1; const xEnd = E.xfView(); E.finishMix();
  check('Nach dem Übergang: Crossfader steht auf B – ohne Sprung', E.getXf() === 1 && near(xEnd, 1));
  /* 3. Anfassen mitten im Blend: Stand übernehmen, Pegel bleibt gleich */
  fake(D.A, { ...I1 }, S1.dur); D.A.playing = false; D.A.resetAuto();
  p = E.planTransition(D.B, D.A, false, 'blend32'); ctx.currentTime = p.t0 - 1.4; E.commitMix(p);
  ctx.currentTime = p.t0 + p.D * p.swapF * .6;
  const t = ctx.currentTime, gain = d => E.paramAt(d.auto.gain, t) * d.fader * d.fader, xg0 = E.xfGains(E.getXf());
  const before = [gain(D.A) * xg0[0], gain(D.B) * xg0[1]], view = E.xfView(), loA = E.deckView(D.A).lo;
  E.takeOverMix(); const xg1 = E.xfGains(E.getXf()), after = [gain(D.A) * xg1[0], gain(D.B) * xg1[1]];
  check('Übernahme: Crossfader springt auf die gezeigte Stellung', near(E.getXf(), view, .001) && !E.getMix(), `(${view.toFixed(2)})`);
  check('Übernahme: Lautstärke beider Decks unverändert', near(before[0], after[0], .01) && near(before[1], after[1], .01), `(${before.map(v => v.toFixed(2))} → ${after.map(v => v.toFixed(2))})`);
  check('Übernahme: Regler stehen wie angezeigt (LOW des neuen Songs zu)', near(D.A.k.lo, loA) && loA < .05 && near(E.paramAt(D.A.lo.gain, t + .5), -26, .5));
  /* 4. App: Fernbedienung zeigt Crossfader, Pult-Regler mit Soft-Takeover */
  const a = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }) } });
  const T = a.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={D,midiMessage,MIDI,buildMap,releasePicks,xf:()=>xf,setXf:v=>{xf=v},djSnapshot,auto:()=>auto};').T;
  await new Promise(r => setTimeout(r, 30)); T.MIDI.preset = 'ergo'; T.buildMap();
  const m = (...b) => T.midiMessage(b), xfHw = v => { const n = Math.round(v * 16383); m(0xB6, 31, n >> 7); m(0xB6, 63, n & 127); };
  T.setXf(1); check('Fernbedienung bekommt die Crossfader-Stellung', T.djSnapshot().xf === 1);
  T.releasePicks(); xfHw(.5); check('Pult-Crossfader in der Mitte übernimmt nicht (Anzeige steht auf B)', T.xf() === 1);
  xfHw(.9); check('… auch nicht beim Annähern', T.xf() === 1);
  xfHw(1); check('… erst beim Erreichen der Stellung – dann folgt er dem Pult', T.xf() > .99);
  xfHw(.7); check('Danach normal steuerbar', near(T.xf(), .7, .01));
  T.releasePicks(); m(0xB6, 21, 0); m(0xB6, 53, 0); check('Kanalfader: Soft-Takeover nach dem Automix', T.D.B.fader === 1);
  done();
})();
