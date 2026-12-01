// CUE wie am Pioneer-Player: zurück + Stopp beim Spielen, Setzen im Stand, gedrückt halten am Cue = vorhören, ▶ dazu = weiterspielen; MIDI mit Drücken/Loslassen
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('CUE');
  const env = makeEnv({ quiet: true, api: { readFile: async () => ({ dur: 230 }) } });
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={D,cueDown,cueUp,initAudio,history:()=>history,MF,ctx:()=>ctx}').T;
  await new Promise(r => setTimeout(r, 30)); T.initAudio();
  const d = T.D.A, it = { id: 1, path: '/m/1.mp3', title: 'Song', artist: 'A', bpm: 120, firstBeat: .1, down: 0, phr: 0, nBars: 100, conf: 9, dur: 230, status: 'ok' };
  await d.load(it); const ctx = T.ctx(), tick = s => { ctx.currentTime += s; };
  d.seek(30.3); check('Im Stand woanders: CUE setzt den Cue (auf den Beat gerastet)', T.cueDown('A') === 'set' && Math.abs(d.cue - 30.1) < .01 && !d.playing); T.cueUp('A');
  check('Am Cue gedrückt halten: spielt (Vorhören)', T.cueDown('A') === 'preview' && d.playing);
  tick(2); T.cueUp('A'); check('Loslassen: Stopp und zurück zum Cue', !d.playing && Math.abs(d.pos() - d.cue) < .01);
  check('Vorhören zählt nicht als gespielt', !T.history().length);
  T.cueDown('A'); tick(1); env.$('[data-play=A]').dispatchEvent({ type: 'click' });   // ▶ während CUE gehalten
  check('▶ während des Haltens zählt jetzt als gespielt', T.history().length === 1);
  tick(1); T.cueUp('A'); check('CUE halten + ▶: läuft nach dem Loslassen weiter', d.playing);
  tick(10); check('Läuft: CUE = zurück zum Cue und Stopp', T.cueDown('A') === 'back' && !d.playing && Math.abs(d.pos() - d.cue) < .01); T.cueUp('A');
  const F = T.MF['A.cue']; check('Pult: CUE meldet Drücken und Loslassen (für Vorhören)', F && F.both === true);
  F.fn(1); const p1 = d.playing; tick(1); F.fn(0); check('Pult: halten = vorhören, loslassen = zurück', p1 && !d.playing && Math.abs(d.pos() - d.cue) < .01);
  done();
})();
