/* ===== LazyDJ Audio-Engine: Decks, Mixer, automatische Übergänge ===== */
let ctx = null, master = null, mix = null, xf = .5, limiter = null, cueBus = null, phonesMixG = null, phonesMstG = null, phonesOut = null, outMode = { four: false, phonesCh: 2 }, phonesMix = .25, phonesVol = .8;
const D = {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const knobDb = v => v < .5 ? -26 * (1 - v / .5) : 12 * (v - .5);      // 0 = Kill, .5 = 0 dB, 1 = +6 dB
function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' });
  master = ctx.createGain(); const lim = limiter = ctx.createDynamicsCompressor();
  lim.threshold.value = -3; lim.knee.value = 2; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .15;
  master.connect(lim);
  cueBus = ctx.createGain(); phonesMixG = ctx.createGain(); phonesMstG = ctx.createGain(); phonesOut = ctx.createGain();
  cueBus.connect(phonesMixG); lim.connect(phonesMstG); phonesMixG.connect(phonesOut); phonesMstG.connect(phonesOut);
  applyPhones(); routeOutput();
  D.A.init(); D.B.init(); applyXf();
  if (ctx.audioWorklet) ctx.audioWorklet.addModule('deck-worklet.js')
    .then(() => { WL = true; D.A.attachWorklet(); D.B.attachWorklet(); })
    .catch(e => { WL = false; console.warn('Keylock-Player nicht verfügbar – Standard-Wiedergabe', e); });
}
let WL = false, quantize = true;           // WL = AudioWorklet-Player (Keylock) verfügbar
/* ----- Ausgang: Stereo oder 4 Kanäle (Master 1/2, Kopfhörer 3/4) ----- */
let merger = null, mSplit = null, pSplit = null;
function routeOutput() {
  if (!ctx) return;
  try { limiter.disconnect(); } catch (e) {} try { phonesOut.disconnect(); } catch (e) {}
  limiter.connect(phonesMstG);
  const dst = ctx.destination, four = outMode.four && dst.maxChannelCount >= 4;
  if (four) {
    dst.channelCount = 4; dst.channelCountMode = 'explicit'; dst.channelInterpretation = 'discrete';
    merger = ctx.createChannelMerger(4); mSplit = ctx.createChannelSplitter(2); pSplit = ctx.createChannelSplitter(2);
    const m = outMode.phonesCh === 2 ? [0, 1, 2, 3] : [2, 3, 0, 1];
    limiter.connect(mSplit); mSplit.connect(merger, 0, m[0]); mSplit.connect(merger, 1, m[1]);
    phonesOut.connect(pSplit); pSplit.connect(merger, 0, m[2]); pSplit.connect(merger, 1, m[3]);
    merger.connect(dst);
  } else {
    try { dst.channelCount = 2; dst.channelInterpretation = 'speakers'; } catch (e) {}
    limiter.connect(dst);
  }
  return four;
}
async function setOutputDevice(id) { if (!ctx || !ctx.setSinkId) return false; await ctx.setSinkId(id || ''); return routeOutput(); }
function applyPhones() { if (!ctx) return; const t = ctx.currentTime, v = phonesVol * phonesVol * 1.4;
  phonesMixG.gain.setTargetAtTime(v * Math.cos(phonesMix * Math.PI / 2), t, .02); phonesMstG.gain.setTargetAtTime(v * Math.sin(phonesMix * Math.PI / 2), t, .02); }
/* ----- Automationsspur: merkt sich alle AudioParam-Zeitpläne, damit die Oberfläche den Automix live zeigen kann ----- */
function trackParam(p) {
  if (!p || p._ev) return p; p._ev = []; p._base = p.value;
  const wrap = (name, rec) => { const orig = p[name]; if (typeof orig !== 'function') return; p[name] = function (...a) { rec(...a); return orig.apply(p, a); }; };
  const add = e => { const ev = p._ev; let i = ev.length; while (i > 0 && ev[i - 1].t > e.t) i--; ev.splice(i, 0, e); };
  wrap('setValueAtTime', (v, t) => add({ k: 'set', v, t }));
  wrap('linearRampToValueAtTime', (v, t) => add({ k: 'lin', v, t }));
  wrap('exponentialRampToValueAtTime', (v, t) => add({ k: 'exp', v, t }));
  wrap('setTargetAtTime', (v, t, tc) => add({ k: 'tgt', v, t, tc: Math.max(1e-4, tc || 0) }));
  wrap('cancelScheduledValues', t => { p._ev = p._ev.filter(e => e.t < t); });
  const hold = p.cancelAndHoldAtTime; if (typeof hold === 'function') p.cancelAndHoldAtTime = function (t) { const v = paramAt(p, t); p._ev = p._ev.filter(e => e.t < t); add({ k: 'set', v, t }); return hold.call(p, t); };
  return p;
}
function paramAt(p, t) {                  // Wert eines AudioParams zur Zeit t (Web-Audio-Regeln: set, linear, exponentiell, Ziel)
  if (!p || !p._ev) return p ? p.value : 0;
  let v = p._base, vt = 0, tg = null;
  const at = time => tg ? tg.v + (v - tg.v) * Math.exp(-(time - tg.t) / tg.tc) : v;
  for (const e of p._ev) {
    if (e.t > t) {
      if (e.k === 'lin' || e.k === 'exp') { const v0 = at(vt), f = (t - vt) / Math.max(1e-9, e.t - vt);
        return e.k === 'lin' ? v0 + (e.v - v0) * f : (v0 > 0 && e.v > 0 ? v0 * Math.pow(e.v / v0, f) : v0); }
      return at(t);
    }
    if (e.k === 'tgt') { v = at(e.t); vt = e.t; tg = e; continue; }
    if (e.k === 'lin' || e.k === 'exp') { v = e.v; vt = e.t; tg = null; continue; }
    v = e.v; vt = e.t; tg = null;
  }
  return at(t);
}
function compactParam(p, t) {             // alte Einträge zusammenfassen (Speicher), Verlauf ab t bleibt exakt
  if (!p || !p._ev || p._ev.length < 24) return; const old = p._ev.filter(e => e.t <= t); if (old.length < 8) return;
  const v = paramAt(p, t), last = old[old.length - 1], keep = p._ev.filter(e => e.t > t);
  p._ev = [{ k: 'set', v, t }].concat(last.k === 'tgt' ? [{ ...last, t }] : [], keep); p._base = v;
}
const dbKnob = db => db < 0 ? clamp(.5 * (1 + db / 26), 0, .5) : clamp(.5 + db / 12, .5, 1);   // Umkehrung von knobDb
function deckView(d, t) {                 // was der Automix gerade „am Regler dreht“ – in Reglerstellungen 0…1
  if (!d.lo || !ctx) return null; t = t ?? ctx.currentTime;
  const hp = paramAt(d.hp.frequency, t), lp = paramAt(d.lp.frequency, t);
  const flt = hp > 20.5 ? clamp(.5 + .5 * Math.log(hp / 20) / Math.log(300), .5, 1) : lp < 19900 ? clamp(.5 - .5 * Math.log(20000 / lp) / Math.log(80), 0, .5) : .5;   // Umkehrung von applyKnobs
  const started = d.playing && t >= d.t0 - .01;
  return { lo: dbKnob(paramAt(d.lo.gain, t)), mid: dbKnob(paramAt(d.mid.gain, t)), hi: dbKnob(paramAt(d.hi.gain, t)), flt: Math.abs(flt - .5) < .025 ? .5 : flt,
    vol: clamp(paramAt(d.auto.gain, t), 0, 1), echo: clamp(paramAt(d.send.gain, t), 0, 1), audible: started ? clamp(paramAt(d.auto.gain, t), 0, 1) : 0 };
}
function xfView(t) {                      // virtueller Crossfader: läuft während des Übergangs von der alten zur neuen Seite
  if (!mix || !ctx) return xf;
  const a = deckView(D.A, t), b = deckView(D.B, t); if (!a || !b) return xf;
  return clamp(.5 + .5 * (b.audible - a.audible), 0, 1);
}
function takeOverMix() {                  // Anfassen während des Übergangs: Stand übernehmen – Klang bleibt gleich, Regler stehen wie gezeigt
  if (!mix || !ctx) return false;
  const t = ctx.currentTime, v = xfView(t), xg = xfGains(v);
  [D.A, D.B].forEach((d, i) => { const w = deckView(d, t); if (!w) return;
    d.k.lo = w.lo; d.k.mid = w.mid; d.k.hi = w.hi; d.k.flt = w.flt;
    const g = d.playing && t >= d.t0 - .01 ? w.vol : (w.vol > 0 ? 1 : 0);    // noch nicht gestartet: Lautstärke wie geplant
    if (xg[i] > .001) d.fader = d.fader * Math.sqrt(clamp(g / xg[i], 0, 1));   // Lautstärke = Fader² × Crossfader – so bleibt der Pegel exakt
    d.resetAuto(); });
  xf = v; applyXf(); mix = null; return true;
}
class Deck {
  constructor(n) { this.n = n; this.item = null; this.buf = null; this.src = null; this.node = null; this.playing = false; this.off = 0; this.t0 = 0; this.rate = 1; this.baseRate = 1;
    this.k = { hi: .5, mid: .5, lo: .5, flt: .5 }; this.fader = 1; this.wave = null; this.over = null; this.rateTarget = null; this.loading = false;
    this.keylock = true; this.loop = null; this.lastLoop = null; this.loopIn = null; this.autoSize = 4;
    this.k.gain = .5; this.pfl = false; this.range = 8; this.fx = { on: false, amt: .5, beats: .75, fb: .45 }; this.scr = null; this.bend = 0; }
  init() {
    const c = ctx;
    this.lo = c.createBiquadFilter(); this.lo.type = 'lowshelf'; this.lo.frequency.value = 220;
    this.mid = c.createBiquadFilter(); this.mid.type = 'peaking'; this.mid.frequency.value = 1000; this.mid.Q.value = .7;
    this.hi = c.createBiquadFilter(); this.hi.type = 'highshelf'; this.hi.frequency.value = 4000;
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 22000; this.lp.Q.value = .8;
    this.hp = c.createBiquadFilter(); this.hp.type = 'highpass'; this.hp.frequency.value = 10; this.hp.Q.value = .8;
    this.auto = c.createGain(); this.fad = c.createGain(); this.xfg = c.createGain();
    this.send = c.createGain(); this.send.gain.value = 0; this.dl = c.createDelay(4); this.fb = c.createGain(); this.fb.gain.value = .55;
    this.an = c.createAnalyser(); this.an.fftSize = 512;
    this.trim = c.createGain(); this.pflG = c.createGain(); this.pflG.gain.value = 0;
    this.trim.connect(this.lo); this.hp.connect(this.pflG); this.pflG.connect(cueBus);
    this.lo.connect(this.mid); this.mid.connect(this.hi); this.hi.connect(this.lp); this.lp.connect(this.hp);
    this.hp.connect(this.auto); this.auto.connect(this.fad); this.fad.connect(this.xfg); this.xfg.connect(master); this.fad.connect(this.an);
    this.hp.connect(this.send); this.send.connect(this.dl); this.dl.connect(this.fb); this.fb.connect(this.dl); this.dl.connect(this.fad);
    for (const p of this.params()) trackParam(p);
    this.applyKnobs(true);
  }
  attachWorklet() {
    if (this.node || this.playing) return;
    this.node = new AudioWorkletNode(ctx, 'deck-player', { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
    this.node.connect(this.trim); if (this.buf) this.sendBuf(); this.post(true);
  }
  sendBuf() { const b = this.buf, L = b.getChannelData(0).slice(), R = b.numberOfChannels > 1 ? b.getChannelData(1).slice() : null;
    this.node.port.postMessage({ type: 'buf', L, R }, R ? [L.buffer, R.buffer] : [L.buffer]); }
  post(jump) { if (this.node) this.node.port.postMessage({ type: 'state', jump: !!jump, st: { playing: this.playing, t0: this.t0, off: this.off, rate: this.rate, loop: this.loop, keylock: this.keylock && !this.scr } }); }
  params() { return [this.lo.gain, this.mid.gain, this.hi.gain, this.lp.frequency, this.hp.frequency, this.auto.gain, this.send.gain]; }
  applyKnobs(hard) {
    if (!this.lo) return; const t = ctx.currentTime, set = (p, v) => hard ? p.setValueAtTime(v, t) : p.setTargetAtTime(v, t, .012);
    set(this.lo.gain, knobDb(this.k.lo)); set(this.mid.gain, knobDb(this.k.mid)); set(this.hi.gain, knobDb(this.k.hi));
    const f = this.k.flt;
    set(this.lp.frequency, f < .48 ? 20000 * Math.pow(250 / 20000, (.5 - f) / .5) : 22000);
    set(this.hp.frequency, f > .52 ? 20 * Math.pow(6000 / 20, (f - .5) / .5) : 10);
    set(this.fad.gain, this.fader * this.fader);
    set(this.trim.gain, Math.pow(10, (this.k.gain - .5) * 24 / 20));   // GAIN ±12 dB
    set(this.pflG.gain, this.pfl ? 1 : 0);
    this.applyFx(hard);
  }
  applyFx(hard) {
    if (!this.lo || (mix && (mix.from === this.n || mix.to === this.n) && mix.type === 'echo')) return;
    const t = ctx.currentTime, f = this.fx, bl = this.item && this.item.bpm ? this.beatLen() / Math.max(.05, Math.abs(this.rate)) : .5;
    this.send.gain.setTargetAtTime(f.on ? f.amt : 0, t, hard ? .001 : .02);
    this.dl.delayTime.setTargetAtTime(clamp(f.beats * bl, .02, 3.9), t, .05); this.fb.gain.setTargetAtTime(f.on ? f.fb : .55, t, .02);
  }
  resetAuto() { if (!this.lo) return; const t = ctx.currentTime; for (const p of this.params()) p.cancelScheduledValues(0); this.auto.gain.setValueAtTime(1, t); this.send.gain.setValueAtTime(0, t); this.applyKnobs(true); }
  holdAuto() { if (!this.lo) return; const t = ctx.currentTime; for (const p of this.params()) { if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { const v = p.value; p.cancelScheduledValues(0); p.setValueAtTime(v, t); } } }
  async load(item) {
    initAudio(); this.stop(); this.resetAuto(); this.item = item; this.buf = null; this.wave = null; this.loading = true; this.rate = this.baseRate = 1; this.rateTarget = null;
    this.loop = this.lastLoop = this.loopIn = null; if (this.node) this.node.port.postMessage({ type: 'clear' });
    try {
      const buf = await ctx.decodeAudioData(await window.api.readFile(item.path));
      if (this.item !== item) return false;
      this.buf = buf; this.off = item.firstBeat || 0; this.startOff = this.off; this.computeWave(); if (this.node) { this.sendBuf(); this.post(true); } return true;
    } catch (e) { if (this.item === item) { this.item = null; } item.status = 'fehlt'; throw e; }
    finally { if (this.item === item || !this.item) this.loading = false; }
  }
  computeWave() {
    const b = this.buf, sr = b.sampleRate, c0 = b.getChannelData(0), c1 = b.numberOfChannels > 1 ? b.getChannelData(1) : c0;
    const R = 150, win = Math.max(1, Math.floor(sr / R)), N = Math.floor(c0.length / win);
    const lo = new Float32Array(N), mi = new Float32Array(N), hi = new Float32Array(N);
    const aL = 1 - Math.exp(-2 * Math.PI * 200 / sr), aH = 1 - Math.exp(-2 * Math.PI * 2500 / sr);
    let l = 0, m = 0, k = 0, mx = 1e-9;
    for (let i = 0; i < N; i++) { let sl = 0, sm = 0, sh = 0;
      for (let j = 0; j < win; j += 2, k += 2) { const v = (c0[k] + c1[k]) * .5; l += aL * (v - l); m += aH * (v - m); const h = v - m, md = m - l; sl += l * l; sm += md * md; sh += h * h; }
      lo[i] = Math.sqrt(sl / win * 2); mi[i] = Math.sqrt(sm / win * 2); hi[i] = Math.sqrt(sh / win * 2); mx = Math.max(mx, lo[i] + mi[i] + hi[i]); }
    for (let i = 0; i < N; i++) { lo[i] /= mx; mi[i] /= mx; hi[i] /= mx; }
    const O = 900, over = new Float32Array(O * 3), step = N / O;
    for (let o = 0; o < O; o++) { let a = 0, bb = 0, c = 0; for (let i = Math.floor(o * step); i < Math.floor((o + 1) * step); i++) { a = Math.max(a, lo[i]); bb = Math.max(bb, mi[i]); c = Math.max(c, hi[i]); } over[o * 3] = a; over[o * 3 + 1] = bb; over[o * 3 + 2] = c; }
    this.wave = { R, lo, mi, hi }; this.over = over;
  }
  dur() { return this.buf ? this.buf.duration : 0; }
  pos() {
    if (!this.buf) return 0; if (!this.playing) return this.off;
    let p = this.off + Math.max(0, ctx.currentTime - this.t0) * this.rate;
    if (this.loop) { const [a, b] = this.loop, L = b - a; if (L > 0 && p >= b) p = a + ((p - a) % L); }
    return clamp(p, 0, this.buf.duration);
  }
  anchor() { if (this.playing && ctx.currentTime >= this.t0) { this.off = this.pos(); this.t0 = ctx.currentTime; } }
  _start(when, off) {
    this.t0 = when; this.off = Math.max(0, off); this.playing = true;
    if (this.node) { this.post(true); return; }
    if (this.src) { this.src.onended = null; try { this.src.stop(); } catch (e) {} }
    const s = ctx.createBufferSource(); s.buffer = this.buf; s.playbackRate.value = Math.max(0, this.rate); s.connect(this.trim);
    if (this.loop) { s.loop = true; s.loopStart = this.loop[0]; s.loopEnd = this.loop[1]; }
    s.start(when, this.off); this.src = s;
    s.onended = () => { if (this.src === s) { this.playing = false; this.off = this.buf.duration; } };
  }
  play(when) { if (!this.buf) return; initAudio(); if (this.off >= this.buf.duration - .1) this.off = this.item.firstBeat || 0; this._start(when ?? ctx.currentTime, this.off); }
  pause() { if (!this.playing) return; this.off = this.pos(); this.playing = false;
    if (this.node) this.post(false); else if (this.src) { this.src.onended = null; try { this.src.stop(); } catch (e) {} } }
  stop() { this.pause(); this.off = 0; }
  seek(t) { if (!this.buf) return; t = clamp(t, 0, this.buf.duration - .1); if (this.playing) this._start(ctx.currentTime, t); else { this.off = t; this.post(true); } }
  setRate(r) { if (!this.buf) { this.rate = r; return; } this.anchor(); this.rate = r;
    if (this.node) this.post(false); else if (this.src) this.src.playbackRate.setValueAtTime(Math.max(0, r), ctx.currentTime); }
  setKeylock(v) { this.anchor(); this.keylock = v; this.post(false); }
  /* ----- Loops ----- */
  snap(t) { if (!quantize || !this.item || !this.item.bpm) return t; return this.timeAtBeat(Math.round(this.beatAt(t))); }
  setLoop(l) {
    this.anchor();
    if (l) { const bl = this.item && this.item.bpm ? this.beatLen() : .5; l = [Math.max(0, l[0]), Math.min(this.dur(), Math.max(l[0] + bl / 8, l[1]))]; this.lastLoop = l; }
    this.loop = l;
    if (this.node) this.post(false);
    else if (this.src) { this.src.loop = !!l; if (l) { this.src.loopStart = l[0]; this.src.loopEnd = l[1]; } }
  }
  loopBeats() { return this.loop && this.item && this.item.bpm ? (this.loop[1] - this.loop[0]) / this.beatLen() : 0; }
  doLoopIn() { const a = this.snap(this.pos()); this.loopIn = a; if (this.loop && a < this.loop[1]) this.setLoop([a, this.loop[1]]); }
  doLoopOut() { const p = this.pos(), a = this.loopIn ?? (this.loop ? this.loop[0] : this.snap(p) - this.beatLen() * 4); let b = this.snap(p); if (b <= a + .02) b = a + this.beatLen(); this.setLoop([a, b]); this.loopIn = null; }
  autoLoop(beats) {
    if (this.loop && Math.abs(this.loopBeats() - beats) < .01) { this.setLoop(null); return; }
    const p = this.pos(), a = quantize && this.item.bpm ? this.timeAtBeat(Math.floor(this.beatAt(p) + 1e-6)) : p; this.setLoop([a, a + beats * this.beatLen()]);
  }
  resizeLoop(f) {
    if (!this.loop) { this.autoSize = clamp(this.autoSize * f, 1 / 8, 32); return; }
    const nb = clamp(this.loopBeats() * f, 1 / 8, 64); this.autoSize = clamp(nb, 1 / 8, 32); this.setLoop([this.loop[0], this.loop[0] + nb * this.beatLen()]);
  }
  moveLoop(dir) { if (!this.loop) return; const L = this.loop[1] - this.loop[0], p = this.pos(); this.setLoop([this.loop[0] + dir * L, this.loop[1] + dir * L]); this.seek(p + dir * L); }
  exitOrReloop() { if (this.loop) this.setLoop(null); else if (this.lastLoop) { const l = this.lastLoop; this.setLoop(l); this.seek(l[0]); } }
  /* ----- Jogwheel ----- */
  jogTouch(on) {
    if (!this.buf) return;
    if (on) { this.scr = { wasPlaying: this.playing, acc: 0, rate: 0, t: performance.now() }; if (!this.node) { this.scr = null; return; } if (!this.playing) { this._start(ctx.currentTime, this.off); } this.setRate(0); }
    else if (this.scr) { const w = this.scr.wasPlaying; this.scr = null; if (w) this.setRate(this.baseRate); else { this.setRate(this.baseRate); this.pause(); } }
  }
  jogScratch(delta) { if (this.scr) this.scr.acc += delta; else this.jogBend(delta); }
  jogBend(delta) {                                   // Pitch-Bend beim Abspielen, Positionieren im Stand
    if (!this.buf) return;
    if (this.playing) this.bend = clamp(this.bend + delta * .0006, -.25, .25);
    else this.seek(this.pos() + delta / 2430 * 1.8);
  }
  jogSearch(delta) { if (this.buf) this.seek(this.pos() + delta / 2430 * 8); }
  jogTick(dt) {                                      // ~60× pro Sekunde
    if (this.scr) { const v = this.scr.acc / 2430 * 1.8 / Math.max(.004, dt); this.scr.acc = 0; this.scr.rate += (v - this.scr.rate) * .5; if (Math.abs(this.scr.rate - this.rate) > .002) this.setRate(this.scr.rate); return; }
    if (this.bend) { this.bend *= .82; if (Math.abs(this.bend) < .0008) this.bend = 0; this.setRate(this.baseRate * (1 + this.bend)); }
  }
  /* ----- Hot Cues ----- */
  cues() { if (!this.item) return []; if (!Array.isArray(this.item.cues)) this.item.cues = Array(8).fill(null); return this.item.cues; }
  setHotCue(i) { const c = this.cues(); c[i] = Math.round(this.snap(this.pos()) * 1000) / 1000; }
  jumpHotCue(i) { const t = this.cues()[i]; if (t == null) return;
    if (this.playing && quantize && this.item.bpm) this.seek(t + this.frac(this.pos()) * this.beatLen()); else this.seek(t); }   // phasentreu springen
  delHotCue(i) { this.cues()[i] = null; }
  bpm() { return this.item && this.item.bpm ? this.item.bpm * this.rate : 0; }
  beatLen() { return 60 / this.item.bpm; }                       // Track-Sekunden pro Beat
  beatAt(t) { return (t - this.item.firstBeat) / this.beatLen(); }
  timeAtBeat(b) { return this.item.firstBeat + b * this.beatLen(); }
  barAt(t) { return Math.floor((this.beatAt(t) - this.item.down) / 4); }
  frac(t) { const x = this.beatAt(t) % 1; return x < 0 ? x + 1 : x; }
  remaining() { return this.buf ? (this.loop ? Infinity : (this.buf.duration - this.pos()) / this.rate) : 0; }
}
D.A = new Deck('A'); D.B = new Deck('B');
const other = n => n === 'A' ? 'B' : 'A';
function xfGains(x) { return [x <= .5 ? 1 : Math.cos((x - .5) * Math.PI), x >= .5 ? 1 : Math.cos((.5 - x) * Math.PI)]; }
function applyXf() { if (!ctx) return; const [a, b] = xfGains(xf), t = ctx.currentTime; D.A.xfg.gain.setTargetAtTime(a, t, .01); D.B.xfg.gain.setTargetAtTime(b, t, .01); }

/* ----- Harmonik & Tempo ----- */
function keyOk(a, b) { if (!a || !b) return true; const n = k => [+k.slice(0, -1), k.slice(-1)], [x, l] = n(a), [y, m] = n(b);
  if (x === y) return true; const d = Math.min((x - y + 12) % 12, (y - x + 12) % 12); return d === 1 && l === m; }
function tempoRatio(curBpm, nb) { if (!curBpm || !nb) return null; let r = curBpm / nb; if (r > 1.45) r /= 2; if (r < .69) r *= 2; return Math.abs(r - 1) <= .08 ? r : null; }
function transitionType(a, b, curBpm) {
  const r = tempoRatio(curBpm || a.bpm, b.bpm), beat = (a.conf || 0) >= 3 && (b.conf || 0) >= 3;
  if (!r || !beat) return { type: 'echo', label: r ? 'Echo-Out + Drop (unsicherer Beat)' : 'Echo-Out + Drop (Tempo zu verschieden)' };
  if (!keyOk(a.key, b.key)) return { type: 'filter', label: 'Filter-Blend 8 Takte (Key-Clash)' };
  const long = (a.nBars - a.outroBar >= 16 || a.outroBar >= a.nBars) && (b.introBars >= 16);
  return { type: 'blend', L: long ? 32 : 16, label: `Beatmatch-Blend ${long ? 32 : 16} Takte + Bass-Swap` };
}
/* Abwechslungsreiche Übergangswahl wie ein Profi: Eignung je Typ + Strafe für Wiederholung (deterministisch, damit die Planung stabil bleibt) */
const TRANS = { repeat1: 1.0, repeat2: 2.2, recentUse: .55 };   // Abwechslung: Wiederholung direkt + Häufigkeit in den letzten 4 Übergängen
const TT_LABEL = { blend32: 'Beatmatch-Blend 32 Takte + Bass-Swap', blend16: 'Beatmatch-Blend 16 Takte + Bass-Swap', blend8: 'Kurzer Blend 8 Takte + Bass-Swap',
  filter: 'Filter-Blend 8 Takte', riser: 'Riser: Filter-Sweep 8 Takte + Drop', drop: 'Drop-Mix: direkt in den Refrain', cut: 'Cut auf die Eins', echo: 'Echo-Out + Drop' };
function chooseTransition(a, b, curBpm, o) {
  o = o || {}; const base = transitionType(a, b, curBpm), sync = base.type !== 'echo', keyOkAB = keyOk(a.key, b.key), peak = (o.base ?? 6) >= 7;
  const up = (b.en || 5) - (a.en || 5), longIn = (b.introBars || 0) >= 16 || (b.bassIn || 0) >= 16, longOut = (a.nBars - (a.outroBar ?? a.nBars)) >= 16;
  const hasChorus = b.chorus && b.chorus.length > 0, C = {};
  if (sync) {
    C.blend32 = keyOkAB ? (longIn && longOut ? 2.2 : 1.0) + (peak ? -.4 : .4) : -9;
    C.blend16 = keyOkAB ? 1.4 : -9;
    C.blend8 = keyOkAB ? 1.1 : .2;
    C.filter = keyOkAB ? .7 : 1.9;
    C.riser = (peak ? 1.4 : .3) + (up >= 1 ? .6 : 0) + ((o.bKnown ?? 0) >= 85 ? .5 : 0);
    C.drop = hasChorus ? (peak ? 1.35 : .2) + (up >= 1 ? .4 : 0) : -9;
    C.cut = .6 + ((b.introBars || 0) === 0 && !longIn ? .9 : 0) + (peak ? .3 : 0);
    C.echo = .3 + (up <= -2 ? 1.3 : 0);
  } else {
    C.echo = 1.6 + (up <= -2 ? .6 : 0); C.riser = peak ? 1.4 : .6; C.cut = 1.0; C.drop = hasChorus && peak ? 1.1 : -9;
  }
  if (o.genreJump) { C.echo = (C.echo ?? 0) + 1.2; C.cut = (C.cut ?? 0) + .6; if (C.blend32 > -9) C.blend32 -= 1; if (C.blend16 > -9) C.blend16 -= .6; }   // Stilbruch: lieber Echo-Out/Cut
  const rec = o.recent || [], h = ((a.id || 1) * 31 + (b.id || 7) * 17) % 97;
  let best = 'blend16', bs = -1e9, i = 0;
  for (const [k, v] of Object.entries(C)) {
    const fam = k.startsWith('blend') ? 'blend' : k;
    let sc = v - (rec[0] === fam ? TRANS.repeat1 : 0) - (rec[0] === fam && rec[1] === fam ? TRANS.repeat2 : 0) - TRANS.recentUse * rec.slice(0, 4).filter(x => x === fam).length + ((h + 37 * i++) % 10) / 100;
    if (sc > bs) { bs = sc; best = k; }
  }
  const type = best.startsWith('blend') ? 'blend' : best, L = best === 'blend32' ? 32 : best === 'blend8' ? 8 : best === 'blend16' ? 16 : undefined;
  return { type, L, label: TT_LABEL[best] + (!sync && best === 'echo' ? ` (${base.label.replace(/^Echo-Out \+ Drop /, '')})` : '') };
}
function transitionCost(a, b) {
  if (!a || !b) return 0; const r = tempoRatio(a.bpm, b.bpm);
  return (r ? Math.abs(r - 1) * 25 : 3) + (keyOk(a.key, b.key) ? 0 : 1.2) + Math.abs((a.en || 5) - (b.en || 5)) * .3 + (((a.conf || 0) < 3 || (b.conf || 0) < 3) ? .5 : 0);
}

/* ----- Übergang planen ----- */
const STYLE_LABEL = { auto: 'Automatisch', blend16: 'Blend 16 Takte', blend32: 'Blend 32 Takte', filter: 'Filter-Blend', echo: 'Echo-Out', cut: 'Cut', riser: 'Riser', drop: 'Drop-Mix' };
function styledType(style, cur, B, tt) {             // vom DJ gewählter Übergangsstil (Fernbedienung)
  if (!style || style === 'auto') return tt;
  if (style === 'echo') return { type: 'echo', label: 'Echo-Out + Drop (DJ-Wahl)' };
  if (style === 'cut') return { type: 'cut', label: 'Cut auf die Eins (DJ-Wahl)' };
  if (style === 'riser') return { type: 'riser', label: 'Riser: Filter-Sweep + Drop (DJ-Wahl)' };
  if (style === 'drop') return { type: 'drop', label: 'Drop-Mix: direkt in den Refrain (DJ-Wahl)' };
  if (!tempoRatio(cur.bpm(), B.bpm)) return { type: 'echo', label: 'Echo-Out (gewählter Blend nicht möglich: Tempo zu verschieden)' };
  if (style === 'filter') return { type: 'filter', label: 'Filter-Blend 8 Takte (DJ-Wahl)' };
  const L = style === 'blend32' ? 32 : 16; return { type: 'blend', L, label: `Beatmatch-Blend ${L} Takte (DJ-Wahl)` };
}
/* ----- Mix-Punkte (Struktur-Analyse v2): wo raus, wo rein ----- */
const MIXPT = { clashShort: .25, clashCut: .5, afterChorus: 2, intoChorus: 1.5, vocOverlap: 2, center: 1 / 60, maxSkipIntro: 16 };
const digitsAt = (str, k) => str && k >= 0 && k < str.length ? (+str[k]) / 9 : 0;
const avgDigits = (str, a, b) => { if (!str) return 0; let s = 0, c = 0; for (let k = Math.max(0, a); k < Math.min(str.length, b); k++) { s += +str[k]; c++; } return c ? s / c / 9 : 0; };
function pickOutBar(cur, A, L, curBar, opts) {           // Ausstieg: Phrasengrenze im Spielzeit-Fenster, bevorzugt nach einem Refrain
  if (!opts || !opts.playWin) return null;                 // ohne Struktur-Daten: nur Phrasengrenzen (Gesang/Refrain unbekannt)
  const [w0, w1] = opts.playWin, s0 = opts.startOff ?? A.firstBeat, mid = (w0 + w1) / 2, ch = new Set(A.chorus || []);
  let best = null, bs = -1e9;
  for (let k = ((A.phr % 8) + 8) % 8; k + L <= A.nBars; k += 8) {
    if (k <= curBar + 1) continue;
    const t = cur.timeAtBeat(A.down + 4 * k) - s0; if (t < w0 || t > w1) continue;
    const sc = (ch.has(k - 8) ? MIXPT.afterChorus : 0) - (ch.has(k) ? MIXPT.intoChorus : 0) - MIXPT.vocOverlap * avgDigits(A.voc, k, k + L) - Math.abs(t - mid) * MIXPT.center;
    if (sc > bs) { bs = sc; best = k; }
  }
  if (best == null) {                                       // nichts im Fenster: die erste Phrasengrenze danach – nicht bis zum Outro warten
    for (let k = ((A.phr % 8) + 8) % 8; k + L <= A.nBars; k += 8) { if (k <= curBar + 1) continue; if (cur.timeAtBeat(A.down + 4 * k) - s0 > w1) { best = k; break; } }
  }
  return best;
}
function pickInBar(B, L, type) {                          // Einstieg: so, dass der Bass-Einsatz auf den Bass-Swap fällt
  if (!B.voc || B.bassIn == null) return { bar: type === 'drop' || type === 'riser' ? (B.introBars || 0) : 0, swapF: B.introBars > 0 ? clamp(B.introBars / L, .25, .75) : .5 };
  const g = B.bassIn;
  if (type === 'drop' && B.chorus && B.chorus.length) return { bar: B.chorus[0], swapF: .5 };     // Drop-Mix: direkt in den ersten Refrain
  if (type === 'cut' || type === 'echo' || type === 'riser' || type === 'drop') return { bar: g <= 1 ? 0 : g, swapF: .5 };   // rein, wo der Groove beginnt
  const sw = Math.round(L * .5); let bar = Math.max(0, g - sw);
  if (g - bar > MIXPT.maxSkipIntro) bar = g - MIXPT.maxSkipIntro;
  return { bar, swapF: clamp((g - bar) / L || .5, .25, .75) };
}
function planTransition(cur, nx, force, style, opts) {
  const A0 = cur.item, B = nx.item, styled = style && style !== 'auto', bl = 60 / cur.bpm();
  let tt = styledType(style, cur, B, chooseTransition(A0, B, cur.bpm(), opts));
  const barsFit = Math.floor(((cur.dur() - A0.firstBeat) / cur.beatLen() - A0.down) / 4);   // Schutz: nie über das Songende planen
  const A = { ...A0, nBars: Math.max(1, Math.min(A0.nBars || barsFit, barsFit)), outroBar: Math.min(A0.outroBar ?? barsFit, barsFit) };
  const curBar = cur.barAt(cur.pos());
  let L = tt.type === 'blend' ? (tt.L || 16) : tt.type === 'filter' || tt.type === 'riser' ? 8 : 1, startBar, why = '';
  const short = () => tt.type === 'echo' || tt.type === 'cut' || tt.type === 'drop';
  if (force) { startBar = curBar + 1; if (!short() && !styled) L = Math.min(L, 16); }
  else {
    let out = null;                                         // passt der lange Blend nicht ins Fenster: kürzen statt später aussteigen
    for (const l of short() ? [2] : tt.type === 'blend' ? [...new Set([L, 16, 8])].filter(v => v <= L) : [L]) { out = pickOutBar(cur, A, l, curBar, opts); if (out != null) { if (!short()) L = l; break; } }
    if (out != null) { startBar = out; why = (A.chorus || []).includes(out - 8) ? 'nach dem Refrain' : 'an Phrasengrenze'; }
    else {
      const hasOutro = A.outroBar < A.nBars;
      if (short()) startBar = hasOutro ? A.outroBar - 1 : A.nBars - 2;
      else { startBar = hasOutro ? A.outroBar : A.nBars - L; if (A.nBars - startBar < L) { if (hasOutro && A.nBars - startBar >= 8) L = A.nBars - startBar; else startBar = A.nBars - L; } }
      startBar = Math.max(startBar, curBar + 1);
    }
  }
  if (!short()) L = Math.max(4, Math.min(L, A.nBars - startBar));
  let inn = pickInBar(B, L, tt.type);
  // Kein Gesang über Gesang: Überlappung prüfen und ggf. kürzen bzw. schneiden
  if (!short() && tt.type !== 'riser' && A.voc && B.voc) {
    const clash = (len, ib) => { let c = 0; for (let k = 0; k < len; k++) if (digitsAt(A.voc, startBar + k) >= .5 && digitsAt(B.voc, ib + k) >= .5) c++; return c / len; };   // Anteil Takte mit Gesang auf beiden Decks
    if (clash(L, inn.bar) > MIXPT.clashShort && L > 8) { L = 8; inn = pickInBar(B, L, tt.type); why += (why ? ', ' : '') + 'kurz wegen Gesang'; }
    if (!styled && clash(L, inn.bar) > MIXPT.clashCut) { tt = { type: 'cut', label: 'Cut auf die Eins (Gesang trifft Gesang)' }; L = 1; inn = pickInBar(B, L, 'cut'); }
  }
  const startBeat = A.down + startBar * 4, t0 = ctx.currentTime + (cur.timeAtBeat(startBeat) - cur.pos()) / cur.rate;
  const r = tt.type === 'echo' ? 1 : (tempoRatio(cur.bpm(), B.bpm) || 1);   // Cut: angleichen, wenn möglich
  const inOff = Math.max(0, B.firstBeat + (B.down + 4 * inn.bar) * (60 / B.bpm));
  const label = tt.label + (tt.type === 'blend' && tt.L && L !== tt.L ? ` → ${L} Takte` : '') + (why ? ` · ${why}` : '') + (inn.bar > 0 ? ` · Einstieg Takt ${inn.bar + 1}` : '');
  return { ...tt, label, L, r, t0, D: L * 4 * bl, bl, startBar, swapF: inn.swapF, inBar: inn.bar, inOff, from: cur.n, to: nx.n };
}
function commitMix(p) {
  const cur = D[p.from], nx = D[p.to], t0 = p.t0, Dd = p.D, bl = p.bl, now = ctx.currentTime;
  nx.resetAuto(); nx.rate = nx.baseRate = p.r; nx.rateTarget = null;
  xf = .5; applyXf();                               // Mitte: die laufende Seite bleibt gleich laut, die neue regelt der Automix (sichtbar über xfView)
  const loDb = knobDb(cur.k.lo), nLo = knobDb(nx.k.lo), nHi = knobDb(nx.k.hi);
  if (p.type === 'riser') {                         // Filter-Sweep + Echo-Anstieg auf A, dann Drop von B auf die Eins
    const tDrop = t0 + Dd; nx.auto.gain.setValueAtTime(1, now); nx.off = p.inOff; nx.startOff = p.inOff; nx.play(tDrop);
    const f0 = Math.max(20, cur.hp.frequency.value || 10); cur.hp.frequency.setValueAtTime(f0, t0); cur.hp.frequency.exponentialRampToValueAtTime(1800, tDrop);
    cur.dl.delayTime.setValueAtTime(bl * .75, now); cur.fb.gain.setValueAtTime(.5, now);
    cur.send.gain.setValueAtTime(0, t0 + Dd * .5); cur.send.gain.linearRampToValueAtTime(.8, tDrop); cur.send.gain.setValueAtTime(0, tDrop + .01);
    cur.auto.gain.setValueAtTime(1, tDrop - .01); cur.auto.gain.linearRampToValueAtTime(0, tDrop + .02);
    mix = { ...p, tEnd: tDrop + bl * 6 }; return;
  }
  if (p.type === 'cut' || p.type === 'drop') {      // harter Schnitt genau auf die Eins (Drop-Mix: B startet im Refrain)
    nx.auto.gain.setValueAtTime(1, now); nx.off = p.inOff; nx.startOff = p.inOff; nx.play(t0);
    cur.auto.gain.setValueAtTime(1, now); cur.auto.gain.setValueAtTime(0, t0);
    mix = { ...p, tEnd: t0 + bl }; return;
  }
  if (p.type === 'echo') {
    const tIn = t0 + bl * 2; nx.auto.gain.setValueAtTime(1, now); nx.off = p.inOff; nx.startOff = p.inOff; nx.play(tIn);
    cur.dl.delayTime.setValueAtTime(bl * .75, now); cur.send.gain.setValueAtTime(0, now); cur.send.gain.setValueAtTime(1, t0); cur.send.gain.setValueAtTime(0, t0 + bl);
    cur.auto.gain.setValueAtTime(1, t0 + bl * .9); cur.auto.gain.linearRampToValueAtTime(0, t0 + bl * 1.05);
    mix = { ...p, tEnd: tIn + bl * 8 };
  } else {
    nx.auto.gain.setValueAtTime(0, now); nx.off = p.inOff; nx.startOff = p.inOff; nx.play(t0);
    const sf = p.swapF || .5, mid = t0 + Dd * sf, fadeA = t0 + Dd * (sf + (1 - sf) * .25);
    nx.auto.gain.setValueAtTime(0, t0); nx.auto.gain.linearRampToValueAtTime(1, mid);
    nx.lo.gain.setValueAtTime(-26, now); nx.lo.gain.setValueAtTime(-26, mid); nx.lo.gain.linearRampToValueAtTime(nLo, mid + bl);
    cur.lo.gain.setValueAtTime(loDb, mid); cur.lo.gain.linearRampToValueAtTime(-26, mid + bl);
    if (p.type === 'blend') {
      nx.hi.gain.setValueAtTime(nHi - 8, now); nx.hi.gain.setValueAtTime(nHi - 8, t0); nx.hi.gain.linearRampToValueAtTime(nHi, mid);
      cur.auto.gain.setValueAtTime(1, fadeA); cur.auto.gain.linearRampToValueAtTime(0, t0 + Dd);
    } else {
      const f0 = cur.hp.frequency.value || 10; cur.hp.frequency.setValueAtTime(Math.max(20, f0), t0); cur.hp.frequency.exponentialRampToValueAtTime(1400, t0 + Dd);
      cur.auto.gain.setValueAtTime(1, mid); cur.auto.gain.linearRampToValueAtTime(0, t0 + Dd);
    }
    mix = { ...p, tEnd: t0 + Dd + bl * .5, lastCorr: 0 };
  }
}
function finishMix() {
  const cur = D[mix.from], nx = D[mix.to];
  cur.pause(); cur.resetAuto(); nx.resetAuto();
  if (Math.abs(nx.rate - 1) > .0005) nx.rateTarget = 1;
  xf = nx.n === 'A' ? 0 : 1; applyXf();               // Crossfader bleibt sichtbar auf der neuen Seite (alte Seite ist gestoppt)
  const done = mix; mix = null; return done;
}
function cancelMix() { if (!mix) return; D.A.holdAuto(); D.B.holdAuto(); mix = null; }
let lastJog = 0, lastFx = 0;
function engineTick() {
  if (!ctx) return;
  const now = ctx.currentTime, pn = performance.now(), dt = lastJog ? (pn - lastJog) / 1000 : .016; lastJog = pn;
  D.A.jogTick(dt); D.B.jogTick(dt);
  if (now - lastFx > .5) { for (const d of [D.A, D.B]) if (d.lo) for (const p of d.params()) compactParam(p, now - 2);
    lastFx = now; D.A.fx.on && D.A.applyFx(); D.B.fx.on && D.B.applyFx(); }
  for (const d of [D.A, D.B]) if (d.node && d.playing && !d.loop && d.buf && d.pos() >= d.buf.duration - .005) { d.playing = false; d.off = d.buf.duration; d.post(false); }
  if (mix && (mix.type === 'blend' || mix.type === 'filter') && now > mix.t0 + .2 && now < mix.tEnd - .2 && now - mix.lastCorr > .25) {   // Phasenkorrektur
    mix.lastCorr = now; const a = D[mix.from], b = D[mix.to];
    let d = a.frac(a.pos()) - b.frac(b.pos()); d -= Math.round(d);
    b.setRate(b.baseRate * (1 + clamp(d * .06, -.006, .006)));
  }
  for (const d of [D.A, D.B]) if (!mix && d.playing && d.rateTarget != null && !d.scr && !d.bend) {              // Tempo sanft zurückführen
    const step = .00004; if (Math.abs(d.rate - d.rateTarget) <= step) { d.setRate(d.rateTarget); d.baseRate = d.rate; d.rateTarget = null; }
    else { d.setRate(d.rate + Math.sign(d.rateTarget - d.rate) * step); d.baseRate = d.rate; }
  }
}
function echoOutNow(n) {                           // Echo-Out auf dem nächsten Beat, danach stoppen (Fernbedienung)
  const d = D[n]; if (!ctx || !d.playing || !d.item || !d.item.bpm) return false;
  const now = ctx.currentTime, bl = 60 / d.bpm(), t0 = now + (1 - d.frac(d.pos())) * d.beatLen() / Math.max(.05, d.rate);
  d.holdAuto(); d.dl.delayTime.setValueAtTime(bl * .75, now); d.fb.gain.setValueAtTime(.55, now);
  d.send.gain.setValueAtTime(1, t0); d.send.gain.setValueAtTime(0, t0 + bl);
  d.auto.gain.setValueAtTime(1, t0 + bl * .9); d.auto.gain.linearRampToValueAtTime(0, t0 + bl * 1.05);
  setTimeout(() => { if (d.playing) d.pause(); d.resetAuto(); }, (t0 - now + bl * 8) * 1000);
  return true;
}
function syncDeck(me, ref) {
  if (!me.buf || !ref.buf) return false; const r = tempoRatio(ref.bpm(), me.item.bpm); if (!r) return false;
  me.setRate(r); me.baseRate = r; me.rateTarget = null;
  if (ref.playing) { let d = ref.frac(ref.pos()) - me.frac(me.pos()); d -= Math.round(d); me.seek(me.pos() + d * me.beatLen()); }
  return true;
}
