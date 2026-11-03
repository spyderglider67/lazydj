// Song-Analyse: Tempo, Beatgrid, Intro/Outro, Tonart
const { check, done, song, loadAnalyzer } = require('./helpers');
const analyze = loadAnalyzer();
console.log('Analyse');
for (const [bpm, ib, ob] of [[124, 16, 16], [100, 8, 0], [128, 0, 16], [95, 0, 0], [140, 16, 8]]) {
  const off = .21, s = song(bpm, 96, ib, ob, off), r = analyze(s.x, s.sr), bl = 60 / bpm;
  const fbErr = Math.abs(((r.firstBeat - off % bl) + bl / 2) % bl - bl / 2);
  check(`${bpm} BPM erkannt`, Math.abs(r.bpm - bpm) < .1, `(${r.bpm})`);
  check(`${bpm} BPM: erster Beat auf ±30 ms`, fbErr < .03, `(${(fbErr * 1000).toFixed(0)} ms)`);
  check(`${bpm} BPM: Intro ${ib} Takte`, r.introBars === ib, `(${r.introBars})`);
  check(`${bpm} BPM: Outro ab Takt ${96 - ob}`, r.outroBar === 96 - ob, `(${r.outroBar})`);
  check(`${bpm} BPM: Tonart A-Moll = 8A`, r.key === '8A', `(${r.key})`);
  check(`${bpm} BPM: Beat sicher erkannt`, r.conf >= 3, `(conf ${r.conf})`);
}
done();
