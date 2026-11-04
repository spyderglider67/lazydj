// Automix über ~66 Minuten: Übergänge, keine Wiederholungen, Wünsche werden eingeplant und gespielt
const { settle, check, done, makeEnv } = require('./helpers');
const BPMS = [96, 118, 120, 122, 124, 125, 126, 128, 100, 84], KEYS = ['8A', '9A', '8B', '5A', '10A', '6A', '7A', '8A', '12B', '3A'];
const songs = [], dur = i => 200 + (i % 5) * 20, bpm = i => BPMS[i % 10] + (i % 3) * .5;
for (let i = 0; i < 40; i++) songs.push({ path: '/m/' + i + '.mp3', size: 1, mtime: 1, title: 'Song ' + i, artist: 'Artist ' + (i % 13) });
const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async p => ({ dur: dur(+p.match(/\d+/)[0]) }) } });
const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={lib:()=>lib,queue:()=>queue,wishes:()=>wishes,history:()=>history,setAuto,autoTick,addInfos,D,mix:()=>mix};').T, ctx = env.ctx;
(async () => {
  await new Promise(r => setTimeout(r, 50)); T.addInfos(songs); await settle(T.lib);
  T.lib().forEach((t, i) => { const nb = Math.floor((dur(i) - .1) / (4 * 60 / bpm(i))); Object.assign(t, { status: 'ok', bpm: bpm(i), firstBeat: .1, down: 0, phr: 0, nBars: nb, introBars: i % 2 ? 16 : 0, outroBar: nb - (i % 4 ? 16 : 0), conf: i % 7 ? 8 : 2, key: KEYS[i % 10], en: 1 + (i * 7) % 10, dur: dur(i) }); });
  console.log('Automix (66 Minuten Simulation)');
  T.setAuto(true); let mixes = 0; const types = {};
  for (let step = 0; step < 20000; step++) {
    ctx.currentTime += .2; T.autoTick(); await new Promise(r => setImmediate(r));
    const m = T.mix(); if (m && !m._seen) { m._seen = 1; mixes++; types[m.type] = (types[m.type] || 0) + 1; }
    if (step === 300) { env.sb.__guest({ id: 5, name: 'Anja' }); env.sb.__guest({ id: 5, name: 'Jörg' }); env.sb.__guest({ id: 10, name: 'Birgit' }); env.sb.__guest({ id: 9, name: 'Uwe' }); }
  }
  const h = T.history(), ids = h.map(x => x.id);
  check('Mindestens 15 Übergänge', mixes >= 15, `(${mixes})`);
  check('Alle drei Übergangsarten kommen vor', types.blend && types.filter && types.echo, JSON.stringify(types));
  check('Kein Song doppelt', ids.length === new Set(ids).size, `(${ids.length} gespielt)`);
  const w = T.wishes(); check('Alle Wünsche erfasst (Doppelwunsch gezählt)', w.length === 3 && w.find(x => x.id === 5).votes === 2);
  check('Alle Wünsche gespielt', w.every(x => x.state === 'gespielt'), w.map(x => x.state).join(','));
  check('Gäste-Seite kennt „Läuft gerade“ und Vorschläge', !!(env.sb.__now && env.sb.__now.now && env.sb.__now.sug && env.sb.__now.sug.length >= 5));
  done();
})();
