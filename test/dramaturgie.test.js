// Automix-Dramaturgie nach dem Profi-DJ-Skill: Blöcke, Atempausen, Mitsing-Momente, Kern-Ära (3,5 h Simulation)
const { settle, check, done, makeEnv } = require('./helpers');
const fs = require('fs'), path = require('path');
const CSV = fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'repertoire.csv'), 'utf8');
const SKILL_CSV = fs.readFileSync(path.join(__dirname, '..', '.claude', 'skills', 'profi-dj', 'assets', 'repertoire.csv'), 'utf8');
const rows = CSV.trim().split(/\r?\n/).slice(1).map(l => l.split(';'));
const KEYS = ['8A', '9A', '8B', '7A', '9B', '8A'];
const env = makeEnv({ quiet: true, worklet: false, api: { repertoire: async () => CSV, readFile: async () => ({ dur: 220 }) } });
const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={lib:()=>lib,history:()=>history,setAuto,autoTick,addInfos,annotateAll,normTitle,byId,songGroup,mix:()=>mix};').T, ctx = env.ctx;
(async () => {
  await new Promise(r => setTimeout(r, 50));
  console.log('Dramaturgie (3,5 h Abi-86-Abend)');
  check('Repertoire in App und Skill identisch', CSV === SKILL_CSV);
  check('Titel-Normalisierung', T.normTitle('The Final Countdown (Radio Edit)') === T.normTitle('The Final Countdown') && T.normTitle('Über sieben Brücken musst du gehn') === 'uber sieben brucken musst du gehn' && T.normTitle('(I\'ve Had) The Time of My Life') === 'the time of my life');
  // Bibliothek aus dem Repertoire – mit realistischen Abweichungen in Titeln/Tags
  T.addInfos(rows.map(([jahr, artist, title], i) => ({ path: '/m/' + i, size: 1, mtime: 1,
    title: i % 5 === 0 ? title + ' (Radio Edit)' : i % 7 === 0 ? title.toUpperCase() : title, artist: i % 3 === 0 ? artist.toUpperCase() : artist, year: i % 2 ? +jahr : undefined })));
  await settle(T.lib);
  T.lib().forEach((t, i) => { const r = rows[i]; Object.assign(t, { status: 'ok', bpm: +r[4] || 100 + (i * 7) % 40, firstBeat: .1, down: 0, phr: 0, nBars: Math.floor(219 / (4 * 60 / (+r[4] || 100 + (i * 7) % 40))), introBars: 16, outroBar: 0, conf: 8, key: KEYS[i % KEYS.length], en: +r[5] || 6, dur: 220 }); t.outroBar = t.nBars - 16; });
  T.annotateAll();
  const matched = T.lib().filter(t => t.rep).length; check('Repertoire-Abgleich trotz Tag-Abweichungen', matched / T.lib().length >= .95, `(${matched}/${T.lib().length})`);
  T.setAuto(true);
  for (let step = 0; step < 63000; step++) { ctx.currentTime += .2; T.autoTick(); if (step % 4 === 0) await new Promise(r => setImmediate(r)); }
  const h = T.history().map(x => ({ it: T.byId(x.id), t: x.t })), t0 = h[0].t, min = x => (x.t - t0) / 60000;
  const ids = h.map(x => x.it.id); check('Kein Song doppelt', ids.length === new Set(ids).size, `(${h.length} Songs)`);
  let run = 1, maxRun = 1; for (let i = 1; i < h.length; i++) { const a = T.songGroup(h[i].it), b = T.songGroup(h[i - 1].it); run = a && a === b ? run + 1 : 1; maxRun = Math.max(maxRun, run); }
  check('Blöcke: max. 5 Songs gleicher Ära/Sprache am Stück', maxRun <= 5, `(längster Block ${maxRun})`);
  const sing = h.filter(x => x.it.rep && x.it.rep.mitsingen && min(x) >= 30).map(min); let gap = 0; for (let i = 1; i < sing.length; i++) gap = Math.max(gap, sing[i] - sing[i - 1]);
  check('Mitsing-Moment spätestens alle 30 Min.', sing.length > 3 && gap <= 30, `(größte Lücke ${gap.toFixed(0)} Min.)`);
  const calm = h.filter(x => (x.it.en || 5) <= 5 && min(x) >= 30).map(min), late = calm.filter(m => m >= 70); let cg = 0;
  const pts = [70, ...late, min(h[h.length - 1])]; for (let i = 1; i < pts.length; i++) cg = Math.max(cg, pts[i] - pts[i - 1]);
  check('Atempause in der Party-Phase spätestens alle 50 Min.', cg <= 50, `(größte Lücke ${cg.toFixed(0)} Min., ${late.length} Pausen)`);
  const kern = h.filter(x => { const y = x.it.year || (x.it.rep && x.it.rep.jahr); return y >= 1979 && y <= 1992; }).length;
  check('Schwerpunkt Kern-Ära 1979–1992 (Jahrgang 1967)', kern / h.length >= .6, `(${Math.round(100 * kern / h.length)} %)`);
  check('Kein Abschluss-Song mitten im Abend', !h.slice(0, -1).some(x => x.it.rep && x.it.rep.rolle === 'abschluss'));
  const en = h.map(x => x.it.en || 5); let jumps = 0; for (let i = 1; i < en.length; i++) if (en[i] - en[i - 1] < -3) jumps++;
  check('Keine Energie-Abstürze (> 3) außer Atempausen', jumps <= late.length + 1, `(${jumps})`);
  const early = h.filter(x => min(x) < 30).map(x => x.it.en || 5), peak = h.filter(x => min(x) > 150).map(x => x.it.en || 5), avg = a => a.reduce((s, v) => s + v, 0) / a.length;
  check('Abendverlauf: Energie steigt (Warm-up → Peak)', avg(peak) - avg(early) >= 1.5, `(${avg(early).toFixed(1)} → ${avg(peak).toFixed(1)})`);
  done();
})();
