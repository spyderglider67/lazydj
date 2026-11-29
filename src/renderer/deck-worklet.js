/* LazyDJ Deck-Player (AudioWorklet)
   Position ist eine reine Funktion der Zeit: p(t) = off + (t - t0) * rate, gefaltet in den Loop.
   Keylock aus: Resampling (Tonhöhe ändert sich mit dem Tempo).
   Keylock an:  WSOLA-Time-Stretch (Tempo ändert sich, Tonhöhe bleibt). */
const G = 2048, HA = G / 2, TOL = 384;
const WIN = new Float32Array(G); for (let i = 0; i < G; i++) WIN[i] = .5 - .5 * Math.cos(2 * Math.PI * i / G);
class DeckProc extends AudioWorkletProcessor {
  constructor() {
    super();
    this.L = null; this.R = null; this.len = 0;
    this.st = { playing: false, t0: 0, off: 0, rate: 1, loop: null, keylock: true };
    this.acc = [new Float32Array(G), new Float32Array(G)]; this.q = [new Float32Array(HA), new Float32Array(HA)]; this.qi = HA;
    this.prev = -1; this.gen = 0; this.wgen = -1; this.mixv = 0; this.amp = 0; this.sr = sampleRate; this.XF = Math.round(sampleRate * .005);
    this.la = 0; this.lb = 0; this.lL = 0;
    this.port.onmessage = e => { const m = e.data;
      if (m.type === 'buf') { this.L = m.L; this.R = m.R || m.L; this.len = this.L.length; this.gen++; }
      else if (m.type === 'clear') { this.L = this.R = null; this.len = 0; }
      else if (m.type === 'state') { const wasPlaying = this.st.playing; this.st = m.st; if (!wasPlaying || m.jump) this.gen++; this.cacheLoop(); } };
  }
  cacheLoop() { const l = this.st.loop; if (l && l[1] > l[0]) { this.la = l[0] * this.sr; this.lb = l[1] * this.sr; this.lL = this.lb - this.la; } else this.lL = 0;
  }
  pos(t) { const s = this.st; let p = s.off + (t - s.t0) * s.rate;
    if (s.loop) { const a = s.loop[0], b = s.loop[1], L = b - a; if (L > 0 && p >= b) p = a + ((p - a) % L); } return p; }
  idx(i) { return this.lL > 1 && i >= this.lb ? this.la + ((i - this.la) % this.lL) : i; }
  rd(ch, i) { if (this.lL > 1 && i >= this.lb) i = this.la + ((i - this.la) % this.lL); i = i | 0; return i >= 0 && i < this.len ? ch[i] : 0; }
  rdx(ch, i) {                                   // wie rd, aber mit 5-ms-Überblendung an der Loop-Grenze
    i = i | 0; if (this.lL > 1 && i >= this.lb) { const x = (this.la + ((i - this.la) % this.lL)) | 0, d = x - this.la;
      if (d < this.XF) { const w = d / this.XF, y = (this.lb + d) | 0; return (x < this.len ? ch[x] : 0) * w + (y < this.len ? ch[y] : 0) * (1 - w); } i = x; }
    return i >= 0 && i < this.len ? ch[i] : 0; }
  cubic(ch, x, raw) { if (!raw) x = this.idx(x); const i = Math.floor(x), f = x - i;
    const g = k => (k >= 0 && k < this.len ? ch[k] : 0), y0 = g(i - 1), y1 = g(i), y2 = g(i + 1), y3 = g(i + 2);
    const c1 = .5 * (y2 - y0), c2 = y0 - 2.5 * y1 + 2 * y2 - .5 * y3, c3 = .5 * (y3 - y0) + 1.5 * (y1 - y2);
    return ((c3 * f + c2) * f + c1) * f + y1; }
  grain(t) {                                   // nächstes WSOLA-Korn für Ausgabezeit t erzeugen
    const nom = Math.round(this.pos(t) * sampleRate);
    let best = nom;
    if (this.prev >= 0) {                      // beste Ausrichtung zur natürlichen Fortsetzung suchen
      const tpl = this.prev + HA, L = this.L; let bc = -1e30;
      const score = c => { let s = 0; for (let j = 0; j < HA; j += 4) s += this.rd(L, tpl + j) * this.rd(L, c + j); return s; };
      let coarse = nom; for (let d = -TOL; d <= TOL; d += 8) { const s = score(nom + d); if (s > bc) { bc = s; coarse = nom + d; } }
      best = coarse;
      for (let d = -7; d <= 7; d++) { const s = score(coarse + d); if (s > bc) { bc = s; best = coarse + d; } }
      if (bc <= -1e30) best = nom;
    }
    const a0 = this.acc[0], a1 = this.acc[1];
    for (let j = 0; j < G; j++) { const w = WIN[j]; a0[j] += w * this.rdx(this.L, best + j); a1[j] += w * this.rdx(this.R, best + j); }
    this.q[0].set(a0.subarray(0, HA)); this.q[1].set(a1.subarray(0, HA));
    a0.copyWithin(0, HA); a1.copyWithin(0, HA); a0.fill(0, HA); a1.fill(0, HA);
    this.qi = 0; this.prev = best;
  }
  resetW(t) { this.acc[0].fill(0); this.acc[1].fill(0); this.prev = -1; this.grain(t - HA / sampleRate); this.qi = HA; this.wgen = this.gen; }
  process(_in, outputs) {
    const o = outputs[0], oL = o[0], oR = o[1] || o[0], N = oL.length, s = this.st;
    if (!this.L) { oL.fill(0); if (oR !== oL) oR.fill(0); return true; }
    const useW = s.keylock && Math.abs(s.rate - 1) > .0005;
    for (let i = 0; i < N; i++) {
      const t = currentTime + i / sampleRate, on = s.playing && t >= s.t0;
      this.amp += ((on ? 1 : 0) - this.amp) * (on && this.amp === 0 ? 1 : .02);   // weiches Stoppen, harter Start auf dem Beat
      if (this.amp < 1e-4 && !on) { this.amp = 0; oL[i] = oR[i] = 0; continue; }
      const tgt = useW ? 1 : 0; if (this.mixv !== tgt) this.mixv = Math.abs(this.mixv - tgt) < 1 / 512 ? tgt : this.mixv + (tgt > this.mixv ? 1 : -1) / 512;
      let l = 0, r = 0;
      if (this.mixv < 1) {
        const raw = (s.off + (t - s.t0) * s.rate) * this.sr, dm = 1 - this.mixv;
        if (this.lL > 1 && raw >= this.lb) {                       // im Loop: 5 ms nach jedem Rücksprung weich überblenden
          const x = this.la + ((raw - this.la) % this.lL), d = x - this.la;
          if (d < this.XF) { const w = d / this.XF, y = this.lb + d; l = (this.cubic(this.L, x, 1) * w + this.cubic(this.L, y, 1) * (1 - w)) * dm; r = (this.cubic(this.R, x, 1) * w + this.cubic(this.R, y, 1) * (1 - w)) * dm; }
          else { l = this.cubic(this.L, x, 1) * dm; r = this.cubic(this.R, x, 1) * dm; }
        } else { l = this.cubic(this.L, raw, 1) * dm; r = this.cubic(this.R, raw, 1) * dm; }
      }
      if (this.mixv > 0) {
        if (this.wgen !== this.gen) this.resetW(t);
        if (this.qi >= HA) this.grain(t);
        l += this.q[0][this.qi] * this.mixv; r += this.q[1][this.qi] * this.mixv; this.qi++;
      } else this.wgen = -1;
      oL[i] = l * this.amp; oR[i] = r * this.amp;
    }
    return true;
  }
}
registerProcessor('deck-player', DeckProc);
