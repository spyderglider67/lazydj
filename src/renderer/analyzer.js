/* Abi-DJ Analyse – läuft als Web Worker (und in Node für Tests).
   Eingabe: Mono-Signal (Float32Array) + Samplerate (idealerweise ~11–12 kHz).
   Ausgabe: BPM, Beatgrid, Downbeat, Phrasen, Intro/Outro, Tonart (Camelot), Energie, Beat-Zuverlässigkeit. */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let l = 2; l <= n; l <<= 1) {
    const a = -2 * Math.PI / l, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += l) { let cr = 1, ci = 0;
      for (let k = 0; k < l / 2; k++) { const u = i + k, v = i + k + l / 2, tr = re[v] * cr - im[v] * ci, ti = re[v] * ci + im[v] * cr;
        re[v] = re[u] - tr; im[v] = im[u] - ti; re[u] += tr; im[u] += ti; const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr; } }
  }
}
const MAJ = [6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88], MIN = [6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
const CAM_MAJ = [8,3,10,5,12,7,2,9,4,11,6,1], CAM_MIN = [5,12,7,2,9,4,11,6,1,8,3,10];
function corr(a, b) { const n = a.length; let ma = 0, mb = 0; for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; } ma /= n; mb /= n;
  let s = 0, x = 0, y = 0; for (let i = 0; i < n; i++) { s += (a[i] - ma) * (b[i] - mb); x += (a[i] - ma) ** 2; y += (b[i] - mb) ** 2; } return s / Math.sqrt(x * y || 1); }
const aclamp = (v, a, b) => Math.max(a, Math.min(b, v));
const median = a => { const s = Array.from(a).sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };

function analyze(x, sr) {
  const n = x.length, dur = n / sr;
  // --- Onset-Hüllkurve (Fenster 512 @ ~11 kHz, Hop 128)
  const hop = Math.max(1, Math.round(128 * sr / 11025)), W = hop * 4, N = Math.floor(n / hop), env = new Float32Array(N);
  for (let i = 0; i < N; i++) { let s = 0, c = 0; for (let j = 0; j < W && i * hop + j < n; j++) { const v = x[i * hop + j]; s += v * v; c++; } env[i] = Math.sqrt(s / Math.max(1, c)); }
  const er = sr / hop, on = new Float32Array(N); for (let i = 1; i < N; i++) on[i] = Math.max(0, env[i] - env[i - 1]);
  const at = (a, t) => { const i = Math.floor(t); if (i < 0 || i + 1 >= a.length) return 0; const f = t - i; return a[i] * (1 - f) + a[i + 1] * f; };
  // --- Tempo: Kammfilter über 60 s aus dem Song-Inneren
  const s0 = Math.min(Math.floor(N * .15), Math.max(0, N - Math.floor(er * 60))), s1 = Math.min(N, s0 + Math.floor(er * 60));
  const o = on.subarray(s0, s1), M = o.length;
  const comb = (bpm, K) => { const p = er * 60 / bpm; let s = 0; for (let i = 0; i < M; i++) { const v = o[i]; if (v) { let q = 0; for (let k = 1; k <= K; k++) q += at(o, i + k * p) / Math.sqrt(k); s += v * q; } } return s; };
  let best = 120, bs = -1, sum = 0, cnt = 0;
  for (let bpm = 70; bpm <= 180; bpm += .1) { const s = comb(bpm, 8) * Math.exp(-.5 * (Math.log2(bpm / 120) / .6) ** 2); sum += s; cnt++; if (s > bs) { bs = s; best = bpm; } }
  const conf = cnt ? bs / (sum / cnt) : 0; // Spitze vs. Durchschnitt: >2.5 = klarer Beat
  { let b2 = best, s2 = -1; for (let bpm = best - .3; bpm <= best + .3; bpm += .01) { const v = comb(bpm, 16); if (v > s2) { s2 = v; b2 = bpm; } } best = Math.round(b2 * 100) / 100; }
  // --- Phase (erster Beat)
  const p = er * 60 / best; let bphi = 0, bp = -1;
  for (let phi = 0; phi < p; phi += .5) { let s = 0; for (let t = phi; t < M - 1; t += p) s += at(o, t); if (s > bp) { bp = s; bphi = phi; } }
  const beatLen = 60 / best, firstBeat = ((s0 + bphi) / er + .035) % beatLen;
  // --- Energie pro Beat und pro Takt
  const nBeats = Math.max(1, Math.floor((dur - firstBeat) / beatLen));
  const beatE = new Float32Array(nBeats);
  for (let b = 0; b < nBeats; b++) { const a = Math.floor((firstBeat + b * beatLen) * sr), e = Math.min(n, Math.floor((firstBeat + (b + 1) * beatLen) * sr)); let s = 0; for (let i = a; i < e; i += 2) s += x[i] * x[i]; beatE[b] = Math.sqrt(s / Math.max(1, (e - a) / 2)); }
  // Downbeat: Takt-Grenze mit den stärksten Energiewechseln
  let down = 0, ds = -1;
  for (let off = 0; off < 4; off++) { let s = 0; for (let b = off + 4; b < nBeats; b += 4) s += Math.abs(beatE[b] - beatE[b - 1]) + Math.abs(beatE[b] - beatE[b - 4]) * .5; if (s > ds) { ds = s; down = off; } }
  const nBars = Math.max(1, Math.floor((nBeats - down) / 4)), barE = new Float32Array(nBars);
  for (let k = 0; k < nBars; k++) { let s = 0; for (let j = 0; j < 4; j++) s += beatE[down + k * 4 + j] || 0; barE[k] = s / 4; }
  // Phrasen (8 Takte): Versatz mit den stärksten Wechseln
  let phr = 0, ps = -1;
  for (let off = 0; off < 8; off++) { let s = 0; for (let k = off + 8; k < nBars; k += 8) { const a = (barE[k] + (barE[k + 1] || barE[k])) / 2, b = (barE[k - 1] + barE[k - 2]) / 2; s += Math.abs(a - b); } if (s > ps) { ps = s; phr = off; } }
  // Intro/Outro: Takte mit < 60 % der typischen Energie am Anfang/Ende
  const med = median(barE) || 1e-9, loud = k => barE[k] >= .6 * med;
  let introEnd = 0; while (introEnd < nBars && !loud(introEnd)) introEnd++;
  let outroStart = nBars; while (outroStart > 0 && !loud(outroStart - 1)) outroStart--;
  const snap = k => { const r = Math.round((k - phr) / 8) * 8 + phr; return aclamp(r, 0, nBars); };
  if (introEnd > 0 && introEnd < nBars / 3) introEnd = snap(introEnd); else if (introEnd >= nBars / 3) introEnd = 0;
  if (outroStart < nBars && nBars - outroStart < nBars / 3) outroStart = snap(outroStart); else if (nBars - outroStart >= nBars / 3) outroStart = nBars;
  // --- Energie 1–10 (Tempo, Onset-Dichte, Lautheit)
  let onCnt = 0; const thr = median(on.filter(v => v > 0)) * 3; for (let i = 0; i < N; i++) if (on[i] > thr && on[i] >= (on[i - 1] || 0) && on[i] >= (on[i + 1] || 0)) onCnt++;
  const rate = onCnt / dur, rmsDb = 20 * Math.log10(med + 1e-9);
  const nz = (v, a, b) => aclamp((v - a) / (b - a), 0, 1);
  const en = aclamp(1 + Math.round(9 * (.45 * nz(best, 80, 140) + .35 * nz(rate, 1, 6) + .2 * nz(rmsDb, -26, -8))), 1, 10);
  // --- Tonart (Chroma + Krumhansl-Profile)
  const FS = 4096, re = new Float32Array(FS), im = new Float32Array(FS), chroma = new Float64Array(12);
  const fStart = Math.floor(n * .1), fEnd = Math.floor(n * .9), step = Math.max(FS, Math.floor((fEnd - fStart) / 80));
  for (let st = fStart; st + FS < fEnd; st += step) {
    for (let i = 0; i < FS; i++) { re[i] = x[st + i] * (.5 - .5 * Math.cos(2 * Math.PI * i / FS)); im[i] = 0; } fft(re, im);
    for (let k = Math.ceil(60 * FS / sr); k < Math.min(FS / 2, 2000 * FS / sr); k++) { const fq = k * sr / FS, m = Math.hypot(re[k], im[k]); chroma[((Math.round(12 * Math.log2(fq / 440) + 69)) % 12 + 12) % 12] += m; }
  }
  let bk = 0, bc = -2, minor = false;
  for (let t = 0; t < 12; t++) { const r = Array.from({ length: 12 }, (_, i) => chroma[(t + i) % 12]); const cM = corr(r, MAJ), cm = corr(r, MIN); if (cM > bc) { bc = cM; bk = t; minor = false; } if (cm > bc) { bc = cm; bk = t; minor = true; } }
  return { bpm: best, firstBeat, down, phr, nBars, introBars: introEnd, outroBar: outroStart, conf: Math.round(conf * 100) / 100,
    key: minor ? CAM_MIN[bk] + 'A' : CAM_MAJ[bk] + 'B', en, dur };
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = e => { const { id, data, sr } = e.data; try { self.postMessage({ id, ok: true, res: analyze(data, sr) }); } catch (err) { self.postMessage({ id, ok: false, err: String(err) }); } };
}
if (typeof module !== 'undefined') module.exports = { analyze };
