// Gemeinsame Test-Helfer: Mini-WebAudio, Mini-DOM, Laden der Renderer-Skripte, synthetische Songs
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..', 'src', 'renderer'), M = path.join(__dirname, '..', 'src', 'main');
const src = f => fs.readFileSync(path.join(R, f), 'utf8');

let failed = 0, total = 0;
function check(label, ok, extra = '') { total++; if (!ok) failed++; console.log(`${ok ? '  ✓' : '  ✗'} ${label}${extra ? '  ' + extra : ''}`); }
function done() { console.log(`  → ${total - failed}/${total} bestanden`); process.exit(failed ? 1 : 0); }

/* AudioParam mit Automations-Auswertung */
class P {
  constructor(v) { this.value = v; this.ev = []; }
  setValueAtTime(v, t) { this.ev.push(['set', v, t]); this.value = v; return this; }
  linearRampToValueAtTime(v, t) { this.ev.push(['lin', v, t]); return this; }
  exponentialRampToValueAtTime(v, t) { if (v <= 0) throw new Error('exponentialRamp auf 0'); this.ev.push(['exp', v, t]); return this; }
  setTargetAtTime(v, t) { this.ev.push(['set', v, t]); this.value = v; return this; }
  cancelScheduledValues(t) { this.ev = this.ev.filter(e => e[2] < t); return this; }
  cancelAndHoldAtTime(t) { return this.cancelScheduledValues(t); }
  at(t) { let v = null, last = null; for (const e of this.ev) { if (e[2] <= t) { v = e[1]; last = e; } else { if (e[0] === 'lin' && last) return v + (e[1] - v) * (t - last[2]) / (e[2] - last[2]); break; } } return v === null ? this.value : v; }
}
class N { start() {} stop() {} constructor() { for (const k of ['gain', 'frequency', 'Q', 'delayTime', 'threshold', 'knee', 'ratio', 'attack', 'release']) this[k] = new P(1); } connect() {} disconnect() {} getFloatTimeDomainData(a) { a.fill(0); } getByteTimeDomainData(a) { a.fill(128); } }

/* AudioWorklet-Prozessor (Keylock-Player) laden */
function loadWorklet() {
  let Proc; const sb = { sampleRate: 48000, currentTime: 0, AudioWorkletProcessor: class { constructor() { this.port = {}; } }, registerProcessor: (n, c) => { Proc = c; }, Math, Float32Array };
  vm.createContext(sb); vm.runInContext(src('deck-worklet.js'), sb); return { Proc, sb };
}

/* Mini-Browser für app.js / midi.js */
function makeEnv(opts = {}) {
  const W = loadWorklet();
  const ctx = { currentTime: 0, state: 'running', sampleRate: 48000, destination: { maxChannelCount: opts.channels || 2, channelCount: 2 },
    createGain: () => new N(), createBiquadFilter: () => new N(), createDelay: () => new N(), createAnalyser: () => { const n = new N(); n.fftSize = 512; return n; },
    createDynamicsCompressor: () => new N(), createChannelMerger: () => new N(), createChannelSplitter: () => new N(), createOscillator: () => new N(),
    createBufferSource() { const s = new N(); s.playbackRate = new P(1); s.start = (w, o) => { s.when = w; s.offs = o; (ctx.sources = ctx.sources || []).push(s); }; s.stop = () => {}; return s; },
    audioWorklet: opts.worklet === false ? undefined : { addModule: async () => {} }, resume() {}, setSinkId: async () => {},
    async decodeAudioData(ab) { const d = ab && ab.dur || 240; return { duration: d, sampleRate: 48000, numberOfChannels: 1, getChannelData: () => new Float32Array(Math.floor(d * 2000)) }; } };
  const g2d = new Proxy({}, { get: () => () => {}, set: () => true });
  const clickH = [];
  class El {
    constructor(sel) { this.sel = sel; this.id = sel.replace(/^#/, ''); this.textContent = ''; this.innerHTML = ''; this.value = this.id === 'mood' ? 'evening' : this.id === 'q' ? '' : '0'; this.checked = true; this.hidden = false;
      this.style = { setProperty() {} }; const set = new Set(); this.classList = { toggle: (c, v) => (v ?? !set.has(c)) ? set.add(c) : set.delete(c), add: c => set.add(c), remove: c => set.delete(c), contains: c => set.has(c) };
      this.dataset = {}; const m = sel.match(/^\[data-(\w+)=([^\]]+)\]$/); if (m) this.dataset[m[1]] = m[2]; const h = sel.match(/^#hc([AB])(\d)$/); if (h) this.dataset.hc = h[1] + ':' + h[2];
      this.width = 800; this.height = 90; this.clientWidth = 800; this.clientHeight = 90; }
    addEventListener() {} click() { this.onclick && this.onclick({ target: this }); } getContext() { return g2d; } getBoundingClientRect() { return { left: 0, width: 800 }; }
    append(...c) { (this.children = this.children || []).push(...c); } remove() {} focus() {} select() {}
    setAttribute(k, v) { (this.attrs = this.attrs || {})[k] = String(v); } getAttribute(k) { return this.attrs && k in this.attrs ? this.attrs[k] : null; } hasAttribute(k) { return !!(this.attrs && k in this.attrs); }
    closest(s) { return s === 'button' ? this : null; } setPointerCapture() {} scrollIntoView() {} dispatchEvent(e) { e.target = this; for (const h of clickH) h(e); return true; }
  }
  const els = {}, $ = s => els[s] || (els[s] = new El(s));
  const sb = { performance: { now: () => ctx.currentTime * 1000 }, console: opts.quiet ? { log() {}, warn() {}, error() {} } : console, Math, Date, Float32Array, Uint8Array, Set, Map, JSON, String, Number, Array, Object, Promise, Error,
    setTimeout: (f, t) => setTimeout(f, Math.min(t || 0, 5)), clearTimeout, setInterval: () => 0, requestAnimationFrame: () => 0,
    localStorage: { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = v; } }, confirm: () => true, alert() {}, navigator: {},
    MouseEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o); } },
    document: { querySelector: $, querySelectorAll: () => [], createElement: t => new El(t), body: new El('body'), addEventListener: (t, h) => { if (t === 'click') clickH.push(h); }, activeElement: null },
    Worker: function () { throw new Error('kein Worker im Test'); } };
  sb.window = sb; sb.devicePixelRatio = 1; sb.addEventListener = () => {}; sb.AudioContext = function () { return ctx; };
  if (opts.worklet !== false) sb.AudioWorkletNode = function () { const p = new W.Proc(); return { connect() {}, port: { postMessage: m => p.port.onmessage({ data: m }) }, proc: p }; };
  sb.api = Object.assign({ libLoad: async () => [], libSave: async () => true, readFile: async () => ({}), setLibrary() {}, setNow(i) { sb.__now = i; }, onGuestRequest(cb) { sb.__guest = cb; }, fileInfo: async () => null }, opts.api || {});
  vm.createContext(sb); vm.runInContext(`{ let s = ${opts.seed ?? 1986}; Math.random = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); }`, sb);   // fester Zufall: reproduzierbare Simulationen
  return { sb, ctx, $, W, load(files, expose) { if (files.includes('app.js') && !files.includes('i18n.js')) files = ['i18n.js', ...files]; vm.runInContext(files.map(src).join('\n;\n') + ';' + (expose || ''), sb); return sb; } };
}

/* Engine allein (ohne DOM) */
function loadEngine(opts = {}) {
  const env = makeEnv(opts);
  env.load(['engine.js'], 'this.E={D,initAudio,planTransition,commitMix,finishMix,engineTick,transitionType,chooseTransition,trackParam,paramAt,deckView,xfView,takeOverMix,xfGains,getXf:()=>xf,getMix:()=>mix,getWL:()=>WL,setQ:v=>quantize=v};');
  return env;
}

/* Synthetischer Song: Intro/Outro ohne Kick, Hauptteil mit Kick, Snare, Hihat und A-Moll-Akkord */
function song(bpm, bars, introB, outroB, off, sr = 11025) {
  const bl = 60 / bpm, n = Math.floor((off + bars * 4 * bl + 1) * sr), x = new Float32Array(n); let seed = 3;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - .5;
  for (let b = 0; b < bars * 4; b++) {
    const bar = Math.floor(b / 4), main = bar >= introB && bar < bars - outroB, s = Math.floor((off + b * bl) * sr);
    if (main) { for (let i = 0; i < 4000 && s + i < n; i++) x[s + i] += Math.exp(-i / 500) * Math.sin(2 * Math.PI * (50 + 60 * Math.exp(-i / 200)) * i / sr) * .9;
      if (b % 4 === 1 || b % 4 === 3) for (let i = 0; i < 3000 && s + i < n; i++) x[s + i] += Math.exp(-i / 600) * rnd() * .6; }
    const h = Math.floor((off + (b + .5) * bl) * sr); for (let i = 0; i < 1200 && h + i < n; i++) x[h + i] += Math.exp(-i / 150) * rnd() * (main ? .3 : .12);
    if (main) for (let i = s; i < Math.min(n, s + bl * sr); i++) { const t = i / sr; x[i] += .06 * (Math.sin(2 * Math.PI * 220 * t) + Math.sin(2 * Math.PI * 261.63 * t) + Math.sin(2 * Math.PI * 329.63 * t)); }
  }
  return { x, sr, n, dur: n / sr };
}
function loadAnalyzer() { const sb = { Math, Float32Array, Float64Array, Array }; vm.createContext(sb); vm.runInContext(src('analyzer.js') + ';this.analyze=analyze;', sb); return sb.analyze; }

/* Nach addInfos: warten, bis die Hintergrund-Analyse der Test-Attrappen durch ist (sonst überschreibt sie vorgegebene Werte) */
async function settle(lib) { for (let i = 0; i < 6000 && lib().some(t => t.status === 'neu' || t.status === 'analysiere'); i++) await new Promise(r => setTimeout(r, 10)); }
module.exports = { settle, check, done, P, N, makeEnv, loadEngine, loadWorklet, song, loadAnalyzer, R, M, src };
