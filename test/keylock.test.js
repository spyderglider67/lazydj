// Keylock-Player: Tonhöhe bleibt bei Tempoänderung, Position folgt der Zeit
const { check, done, loadWorklet } = require('./helpers');
const { Proc, sb } = loadWorklet(), SR = 48000, n = SR * 30, IN = new Float32Array(n); let seed = 5;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
for (let i = 0; i < n; i++) { const t = i / SR; IN[i] = .15 * Math.sin(2 * Math.PI * 440 * t) + .12 * Math.sin(2 * Math.PI * 554.37 * t) + .1 * Math.sin(2 * Math.PI * 659.25 * t) + .15 * Math.sin(2 * Math.PI * 110 * t) + ((i % 24000) < 2400 ? .4 * Math.exp(-(i % 24000) / 600) * Math.sin(2 * Math.PI * 55 * t) : 0) + .02 * rnd(); }
function run(rate, kl, secs, loop) {
  const p = new Proc(); p.port.onmessage({ data: { type: 'buf', L: IN, R: IN } }); p.port.onmessage({ data: { type: 'state', st: { playing: true, t0: 0, off: 2, rate, loop: loop || null, keylock: kl } } });
  const out = new Float32Array(secs * SR), o = [[new Float32Array(128), new Float32Array(128)]];
  for (let b = 0; b < Math.floor(secs * SR / 128); b++) { sb.currentTime = b * 128 / SR; p.process([], o); out.set(o[0][0], b * 128); } return out;
}
function peak(x, a, len, f0, f1) { let best = 0, bf = 0; for (let f = f0; f <= f1; f += .25) { let re = 0, im = 0; for (let i = 0; i < len; i++) { const w = .5 - .5 * Math.cos(2 * Math.PI * i / len); re += x[a + i] * w * Math.cos(2 * Math.PI * f * i / SR); im += x[a + i] * w * Math.sin(2 * Math.PI * f * i / SR); } if (re * re + im * im > best) { best = re * re + im * im; bf = f; } } return bf; }
function lag(out, T, rate) { const W = 4096, o0 = Math.floor(T * SR), ex = Math.floor((2 + T * rate) * SR); let best = -1e9, bd = 0;
  for (let d = -3000; d <= 3000; d += 2) { let s = 0, e1 = 0, e2 = 0; for (let j = 0; j < W; j += 2) { const a = out[o0 + j], b = IN[ex + d + j]; s += a * b; e1 += a * a; e2 += b * b; } const c = s / Math.sqrt(e1 * e2 + 1e-12); if (c > best) { best = c; bd = d; } } return [bd / 48, best]; }
console.log('Keylock-Player');
for (const [rate, kl] of [[1.08, false], [1.08, true], [.92, true], [1.03, true]]) {
  const x = run(rate, kl, 6), f = peak(x, SR * 3, SR, 420, 480), want = kl ? 440 : 440 * rate;
  check(`Tempo ${rate} Keylock ${kl ? 'an' : 'aus'}: Grundton ${want.toFixed(0)} Hz`, Math.abs(f - want) < 1.5, `(${f.toFixed(1)} Hz)`);
  if (kl) { const l = [2, 4, 5.5].map(T => lag(x, T, rate)); check(`Tempo ${rate}: Position ±10 ms, Signal unverändert`, l.every(([ms, c]) => Math.abs(ms) < 10 && c > .95), l.map(([ms, c]) => `${ms.toFixed(1)}ms/${c.toFixed(2)}`).join(' ')); }
}
const jump = x => { let m = 0; for (let i = 1; i < x.length; i++) m = Math.max(m, Math.abs(x[i] - x[i - 1])); return m; };
const base = jump(run(1, false, 2.2)), baseK = jump(run(1.04, true, 2.2)), xl = jump(run(1, false, 2.2, [3.0003, 3.5])), xk = jump(run(1.04, true, 2.2, [3.0003, 3.5]));   // Grenze bewusst nicht im Nulldurchgang
check('Loop ohne Knackser (normal)', xl <= base * 1.5, `(Sprung ${xl.toFixed(3)} vs. ohne Loop ${base.toFixed(3)})`);
check('Loop ohne Knackser (Keylock)', xk <= baseK * 1.5, `(Sprung ${xk.toFixed(3)} vs. ohne Loop ${baseK.toFixed(3)})`);
const t0 = Date.now(); run(1.05, true, 10); const ms = Date.now() - t0; check('Rechenzeit < 10 % Echtzeit', ms < 1000, `(${ms} ms für 10 s)`);
done();
