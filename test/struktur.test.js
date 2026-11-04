// Struktur-Analyse: Bass-Einsatz, Gesang, Refrains (synthetischer Pop-Song: Intro, Strophe, Refrain, Strophe, Refrain, Outro)
const { check, done, loadAnalyzer } = require('./helpers');
const analyze = loadAnalyzer();
function popSong(bpm = 120, sr = 11025) {
  const bl = 60 / bpm, plan = ['intro', 'intro', 'verse', 'verse', 'chorus', 'chorus', 'verse', 'verse', 'chorus', 'chorus', 'outro', 'outro'];   // je 8 Takte
  const bars = plan.length * 8, off = .2, n = Math.floor((off + bars * 4 * bl + 1) * sr), x = new Float32Array(n); let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
  const chords = { verse: [220, 261.6, 329.6], chorus: [196, 246.9, 293.7], intro: [220, 261.6, 329.6], outro: [220, 261.6, 329.6] };
  for (let b = 0; b < bars * 4; b++) {
    const sec = plan[Math.floor(b / 32)], s = Math.floor((off + b * bl) * sr), e = Math.min(n, Math.floor((off + (b + 1) * bl) * sr));
    const drums = sec !== 'intro' && sec !== 'outro', bass = sec !== 'intro' && !(sec === 'outro' && b % 32 >= 8), vocal = sec === 'verse' || sec === 'chorus', loud = sec === 'chorus' ? 1.4 : 1;
    if (drums) { for (let i = 0; i < 3000 && s + i < n; i++) x[s + i] += Math.exp(-i / 400) * Math.sin(2 * Math.PI * (55 + 50 * Math.exp(-i / 150)) * i / sr) * .7;
      if (b % 2) for (let i = 0; i < 2500 && s + i < n; i++) x[s + i] += Math.exp(-i / 500) * rnd() * .45; }
    const h = Math.floor((off + (b + .5) * bl) * sr); for (let i = 0; i < 900 && h + i < n; i++) x[h + i] += Math.exp(-i / 120) * rnd() * .2;
    for (let i = s; i < e; i++) { const t = i / sr;
      for (const f of chords[sec]) x[i] += .03 * loud * Math.sin(2 * Math.PI * f * t);                                           // Pad
      if (bass) x[i] += .22 * Math.sin(2 * Math.PI * (sec === 'chorus' ? 49 : 55) * t);                                          // Bass
      if (vocal) { const am = Math.max(0, Math.sin(2 * Math.PI * 4.7 * t)) ** 2, f0 = (sec === 'chorus' ? 330 : 294) * (1 + .03 * Math.sin(2 * Math.PI * .5 * t));   // „Gesang“: Silben (4,7 Hz), Vibrato
        x[i] += .12 * loud * am * (Math.sin(2 * Math.PI * f0 * t) + .5 * Math.sin(4 * Math.PI * f0 * t) + .3 * Math.sin(6 * Math.PI * f0 * t)); } }
  }
  return { x, sr };
}
console.log('Struktur-Analyse');
for (const bpm of [100, 124]) {
  const s = popSong(bpm), r = analyze(s.x, s.sr), voc = r.voc.split('').map(Number), bass = r.bass.split('').map(Number);
  const avg = (a, f, t) => a.slice(f, t).reduce((u, v) => u + v, 0) / (t - f);
  check(`${bpm} BPM: Analyse-Version 2 mit Struktur`, r.av === 2 && r.voc.length === r.nBars, `(${r.nBars} Takte)`);
  check(`${bpm} BPM: kein Namenskonflikt mit App-Feldern (rep = Repertoire!)`, !('rep' in r) && !('pop' in r) && !('fav' in r) && !('ban' in r) && !('cues' in r));
  check(`${bpm} BPM: Bass-Einsatz bei Takt 16`, Math.abs(r.bassIn - 16) <= 1, `(${r.bassIn})`);
  check(`${bpm} BPM: Gesangsbeginn bei Takt 16`, r.vocIn != null && Math.abs(r.vocIn - 16) <= 2, `(${r.vocIn})`);
  check(`${bpm} BPM: Gesang in Strophe/Refrain, nicht im Intro/Outro`, avg(voc, 18, 78) >= 5 && avg(voc, 0, 14) <= 3 && avg(voc, 82, 96) <= 3, `(Intro ${avg(voc, 0, 14).toFixed(1)} · Mitte ${avg(voc, 18, 78).toFixed(1)} · Outro ${avg(voc, 82, 96).toFixed(1)})`);
  check(`${bpm} BPM: kein Bass im Intro, Bass in der Mitte`, avg(bass, 0, 15) <= 2 && avg(bass, 17, 80) >= 5);
  check(`${bpm} BPM: Refrains erkannt (Takt 32–47 und 64–79)`, r.chorus.some(c => c >= 32 && c < 48) && r.chorus.some(c => c >= 64 && c < 80) && !r.chorus.some(c => c < 16 || c >= 80), `(${r.chorus.join(',')})`);
}
done();
