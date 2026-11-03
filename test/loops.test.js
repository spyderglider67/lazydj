// Engine und Keylock-Player kennen jederzeit dieselbe Position (Tempo, Loops, Cues, Pause, Scratch)
const { check, done, loadEngine } = require('./helpers');
const env = loadEngine(), E = env.sb.E, ctx = env.ctx, W = env.W.sb;
(async () => {
  E.initAudio(); await new Promise(r => setTimeout(r, 10)); const { D } = E;
  console.log('Loops, Cues & Positionen');
  check('Keylock-Player aktiv', E.getWL() && !!D.A.node);
  const L = new Float32Array(48000 * 200), buf = { duration: 200, sampleRate: 48000, numberOfChannels: 1, getChannelData: () => L };
  D.A.item = { bpm: 120, firstBeat: .25, down: 0, nBars: 100, introBars: 0, outroBar: 100, conf: 9, cues: null }; D.A.buf = buf; D.A.sendBuf(); D.A.off = .25;
  const proc = D.A.node.proc; let bad = 0;
  const same = () => { W.currentTime = ctx.currentTime; const a = D.A.pos(), b = proc.pos(ctx.currentTime); if (D.A.playing && Math.abs(a - b) > 1e-6) bad++; return a; };
  D.A.play(0); ctx.currentTime = 10.1; same(); D.A.setRate(1.05); ctx.currentTime = 12; same();
  D.A.autoLoop(4); check('Auto-Loop 4 Beats beginnt auf dem Beat', Math.abs(((D.A.loop[0] - .25) / .5) % 1) < 1e-9 && Math.abs(D.A.loopBeats() - 4) < 1e-9);
  ctx.currentTime = 15.3; const p = same(); check('Position bleibt im Loop', p >= D.A.loop[0] && p < D.A.loop[1]);
  D.A.resizeLoop(.5); D.A.resizeLoop(.5); check('½ ½ → 1 Beat', Math.abs(D.A.loopBeats() - 1) < 1e-9); ctx.currentTime = 16; same();
  D.A.resizeLoop(2); D.A.resizeLoop(2); D.A.resizeLoop(2); check('×2 ×2 ×2 → 8 Beats', Math.abs(D.A.loopBeats() - 8) < 1e-9);
  const l0 = D.A.loop[0]; D.A.moveLoop(1); same(); check('Loop verschieben um eine Länge', Math.abs(D.A.loop[0] - l0 - 4) < 1e-9);
  ctx.currentTime = 20; D.A.exitOrReloop(); same(); ctx.currentTime = 22; same(); check('Exit: läuft linear weiter', !D.A.loop);
  D.A.exitOrReloop(); same(); check('Reloop springt an den Loop-Start', Math.abs(D.A.pos() - D.A.loop[0]) < 1e-6); D.A.exitOrReloop();
  ctx.currentTime = 30; D.A.setHotCue(0); const c = D.A.cues()[0]; check('Hot Cue rastet auf Beat ein', Math.abs(((c - .25) / .5) % 1) < 1e-6);
  ctx.currentTime = 40.37; const fr = D.A.frac(D.A.pos()); D.A.jumpHotCue(0); same(); check('Hot-Cue-Sprung bleibt im Takt', Math.abs(D.A.frac(D.A.pos()) - fr) < 1e-6);
  D.A.pause(); D.A.play(ctx.currentTime); ctx.currentTime += 2; same();
  D.A.jogTouch(true); check('Scratch: Platte steht', D.A.rate === 0); D.A.scr.acc = -300; D.A.jogTick(.016); same(); check('Scratch rückwärts', D.A.rate < 0);
  ctx.currentTime += .5; same(); D.A.jogTouch(false); check('Loslassen: normales Tempo', Math.abs(D.A.rate - D.A.baseRate) < 1e-9);
  D.A.seek(199.9); ctx.currentTime += .3; E.engineTick(); check('Songende erkannt', !D.A.playing);
  E.setQ(false); D.A.play(ctx.currentTime); D.A.seek(50.123); D.A.doLoopIn(); check('Quantize aus: Loop-In exakt', Math.abs(D.A.loopIn - 50.123) < 1e-6);
  check('Engine und Player immer synchron', bad === 0, `(${bad} Abweichungen)`);
  done();
})();
