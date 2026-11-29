// Automix-Liste: Vorausplanung einstellbar (6 / 10 / 15 Songs)
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('Vorausplanung');
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }) } }), ctx = env.ctx;
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={addItem,setAuto,autoTick,queue:()=>queue,QPLAN,refill,trimQueue}').T;
  await new Promise(r => setTimeout(r, 30));
  for (let i = 0; i < 80; i++) T.addItem({ id: i + 1, path: '/m/' + i, size: 1, mtime: 1, av: 2, status: 'ok', title: 'Song ' + i, artist: 'Artist ' + i, bpm: 120 + (i % 6), firstBeat: .1, down: 0, phr: 0,
    nBars: 110, introBars: 16, outroBar: 94, conf: 9, key: ['8A', '9A'][i % 2], en: 6 + (i % 3), dur: 230, pop: 70 + (i % 25), year: 1985 });
  T.setAuto(true); for (let s = 0; s < 20; s++) { ctx.currentTime += .2; T.autoTick(); await new Promise(r => setImmediate(r)); }
  check('Standard: 6 Songs vorausgeplant', T.queue().length === 6, `(${T.queue().length})`);
  T.QPLAN.n = 15; T.refill(); check('Einstellung 15: Liste füllt sich auf 15', T.queue().length === 15, `(${T.queue().length})`);
  for (let s = 0; s < 1500; s++) { ctx.currentTime += .2; T.autoTick(); if (s % 4 === 0) await new Promise(r => setImmediate(r)); }
  check('… und bleibt beim Abspielen bei 15', T.queue().length === 15, `(${T.queue().length})`);
  T.QPLAN.n = 6; T.trimQueue(); check('Zurück auf 6: Liste wird gekürzt (max. 6 + 3 Puffer)', T.queue().length <= 9);
  done();
})();
