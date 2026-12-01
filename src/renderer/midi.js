/* ===== LazyDJ: DJ-Controller per MIDI (fertige Belegung Pioneer DDJ-ERGO + MIDI-Learn) ===== */
const MIDI = { hist: [], lsbPend: {}, jog7: {}, logT: 0, access: null, inputs: [], outputs: [], preset: null, custom: {}, learn: null, last: '', msb: {}, leds: {}, ledTimer: 0, onLog: null };

/* ---------- Funktionen, die ein Controller auslösen kann ---------- */
// typ: btn (Taste), abs (Regler 0..1), rel (Endlos-Encoder ±n), jog (Jogwheel ±Zählwerte)
const MF = {};
function defFn(id, label, type, fn, both) { MF[id] = { id, label, type, fn, both: !!both }; }
const deckFns = n => {
  const d = () => D[n], ok = () => d().buf && d().item && d().item.bpm;
  defFn(`${n}.play`, `Deck ${n}: Play/Pause`, 'btn', () => clickBtn(`[data-play=${n}]`));
  defFn(`${n}.cue`, `Deck ${n}: CUE (halten = vorhören)`, 'btn', v => v ? cueDown(n) : cueUp(n), true);
  defFn(`${n}.cueStart`, `Deck ${n}: Zum Anfang (erster Beat)`, 'btn', () => { if (d().buf) { manualTransport(d()); d().seek(d().item.firstBeat || 0); } });
  defFn(`${n}.sync`, `Deck ${n}: SYNC`, 'btn', () => clickBtn(`[data-sync=${n}]`));
  defFn(`${n}.tempoReset`, `Deck ${n}: Tempo auf 0 %`, 'btn', () => { const x = d(); if (!x.buf) return; manualTransport(x); x.setRate(1); x.baseRate = 1; x.rateTarget = null; });
  defFn(`${n}.keylock`, `Deck ${n}: Keylock`, 'btn', () => clickBtn(`[data-key=${n}]`));
  defFn(`${n}.range`, `Deck ${n}: Tempobereich wechseln (±6/10/16 %)`, 'btn', () => { const x = d(), R = [6, 10, 16]; x.range = R[(R.indexOf(x.range) + 1) % R.length] || 8; setPitchRange(n); toast(`Deck ${n}: Tempobereich ±${x.range} %`); });
  defFn(`${n}.tempo`, `Deck ${n}: Tempo-Fader`, 'abs', v => hwTempo(n, v));
  defFn(`${n}.loopIn`, `Deck ${n}: Loop IN`, 'btn', () => clickBtn(`[data-lin=${n}]`));
  defFn(`${n}.loopOut`, `Deck ${n}: Loop OUT`, 'btn', () => clickBtn(`[data-lout=${n}]`));
  defFn(`${n}.reloop`, `Deck ${n}: Reloop/Exit`, 'btn', () => clickBtn(`[data-lrel=${n}]`));
  defFn(`${n}.loopAuto`, `Deck ${n}: Auto-Loop an/aus`, 'btn', () => clickBtn(`[data-lauto=${n}]`));
  defFn(`${n}.loopHalf`, `Deck ${n}: Loop ½`, 'btn', () => clickBtn(`[data-lhalf=${n}]`));
  defFn(`${n}.loopDouble`, `Deck ${n}: Loop ×2`, 'btn', () => clickBtn(`[data-ldbl=${n}]`));
  defFn(`${n}.loopSize`, `Deck ${n}: Loop-Länge (Drehregler)`, 'rel', s => clickBtn(s > 0 ? `[data-ldbl=${n}]` : `[data-lhalf=${n}]`));
  defFn(`${n}.loopMove`, `Deck ${n}: Loop verschieben (Drehregler)`, 'rel', s => { if (ok() && d().loop) { manualTransport(d()); d().moveLoop(s > 0 ? 1 : -1); } });
  defFn(`${n}.beatJump`, `Deck ${n}: Beat-Jump (Drehregler, 1 Takt)`, 'rel', s => { if (ok()) { manualTransport(d()); d().seek(d().pos() + Math.sign(s) * 4 * d().beatLen()); } });
  for (let i = 0; i < 8; i++) {
    defFn(`${n}.hc${i + 1}`, `Deck ${n}: Hot Cue ${i + 1}`, 'btn', () => clickBtn(`#hc${n}${i}`));
    defFn(`${n}.hcDel${i + 1}`, `Deck ${n}: Hot Cue ${i + 1} löschen`, 'btn', () => { d().delHotCue(i); scheduleSave(); });
  }
  defFn(`${n}.vinyl`, `Deck ${n}: VINYL (Scratch-Modus)`, 'btn', () => { const x = d(); x.vinyl = !x.vinyl; toast(`Deck ${n}: Vinyl-Modus ${x.vinyl ? 'an – Jog oben = Scratch' : 'aus – Jog = Pitch-Bend'}`); });
  defFn(`${n}.jogTouch`, `Deck ${n}: Jog berührt (oben)`, 'btn', (v) => { const x = d(); if (!x.buf) return; if (v && x.vinyl) { manualTransport(x); x.jogTouch(true); } else if (!v && x.scr) x.jogTouch(false); }, true);
  defFn(`${n}.jogTop`, `Deck ${n}: Jog oben (Scratch/Bend)`, 'jog', dl => { const x = d(); if (!x.buf) return; if (x.scr) x.jogScratch(dl); else { if (!x.playing) manualTransport(x); x.jogBend(dl); } });
  defFn(`${n}.jogOuter`, `Deck ${n}: Jog außen (Pitch-Bend)`, 'jog', dl => { const x = d(); if (!x.buf) return; if (!x.playing) manualTransport(x); x.jogBend(dl); });
  defFn(`${n}.jogSearch`, `Deck ${n}: Jog mit SHIFT (Schnellsuche)`, 'jog', dl => { const x = d(); if (!x.buf) return; manualTransport(x); x.jogSearch(dl); });
  defFn(`${n}.eqHi`, `Kanal ${n}: EQ HIGH`, 'abs', v => setKnob(n, 'hi', v));
  defFn(`${n}.eqMid`, `Kanal ${n}: EQ MID`, 'abs', v => setKnob(n, 'mid', v));
  defFn(`${n}.eqLo`, `Kanal ${n}: EQ LOW`, 'abs', v => setKnob(n, 'lo', v));
  defFn(`${n}.filter`, `Kanal ${n}: FILTER`, 'abs', v => setKnob(n, 'flt', v));
  defFn(`${n}.gain`, `Kanal ${n}: GAIN`, 'abs', v => setKnob(n, 'gain', v));
  defFn(`${n}.fader`, `Kanal ${n}: Kanalfader`, 'abs', v => { if (!hwPick(n + '.fader', v, D[n].fader, `Kanalfader ${n}`)) return; manualTouch(); D[n].fader = v; D[n].applyKnobs(); $('#f' + n).value = Math.round(v * 1000); });
  defFn(`${n}.pfl`, `Kanal ${n}: Kopfhörer-CUE (Vorhören)`, 'btn', () => togglePfl(n));
  defFn(`${n}.load`, `Deck ${n}: Ausgewählten Song laden`, 'btn', () => { const it = selItem(); if (it) loadDeck(n, it); });
  defFn(`${n}.fxOn`, `Deck ${n}: Echo an/aus`, 'btn', () => clickBtn(`[data-fx=${n}]`));
  defFn(`${n}.fxAmt`, `Deck ${n}: Echo-Anteil`, 'abs', v => { d().fx.amt = v; d().applyFx(); });
  defFn(`${n}.fxTime`, `Deck ${n}: Echo-Zeit (1/4 – 2 Beats)`, 'abs', v => { const T = [.25, .5, .75, 1, 1.5, 2]; d().fx.beats = T[Math.min(T.length - 1, Math.floor(v * T.length))]; d().applyFx(); });
  defFn(`${n}.fxFb`, `Deck ${n}: Echo-Feedback`, 'abs', v => { d().fx.fb = v * .85; d().applyFx(); });
  defFn(`${n}.fxBeats`, `Deck ${n}: Echo-Zeit weiterschalten`, 'btn', () => { const T = [.25, .5, .75, 1, 2], f = d().fx; f.beats = T[(T.indexOf(f.beats) + 1) % T.length] || .75; d().applyFx(); toast(`Deck ${n}: Echo ${fmtBeats(f.beats)} Beat`); });
};
deckFns('A'); deckFns('B');
defFn('xfader', 'Crossfader', 'abs', v => { if (!hwPick('xf', v, xfView(), 'Crossfader')) return; manualTouch(); xf = v; applyXf(); $('#xf').value = Math.round(v * 1000); });
defFn('master', 'Master-Lautstärke', 'abs', v => { masterV = v; if (master) master.gain.setTargetAtTime((v / .8) ** 2, ctx.currentTime, .02); const k = $('.mknob .knob'); k && k._upd && k._upd(); });
defFn('phonesMix', 'Kopfhörer: Mix Cue ↔ Master', 'abs', v => { phonesMix = v; applyPhones(); });
defFn('phonesVol', 'Kopfhörer: Lautstärke', 'abs', v => { phonesVol = v; applyPhones(); });
defFn('browse', 'Browser: Auswahl bewegen', 'rel', s => moveSel(s));
defFn('browseFast', 'Browser: seitenweise blättern', 'rel', s => moveSel(s * 10));
defFn('browsePress', 'Browser: Auswahl in Automix-Liste', 'btn', () => { const it = selItem(); if (it && !queue.includes(it)) { queue.push(it); renderQueue(); toast('In Automix-Liste: ' + it.title); } });
defFn('browseView', 'Browser: Ansicht wechseln', 'btn', () => { const b = $$('.side>button'), i = b.findIndex(x => x.classList.contains('act')); b[(i + 1) % b.length].click(); });
defFn('automix', 'AUTOMIX an/aus', 'btn', () => $('#autoBtn').click());
defFn('mixNow', 'Übergang jetzt', 'btn', () => $('#mixNow').click());
defFn('quantize', 'Quantize an/aus', 'btn', () => $('#qBtn').click());

function clickBtn(sel) { const b = $(sel); if (b) b.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
function setKnob(n, k, v) { if (k !== 'gain' && !hwPick(n + '.' + k, v, shownK(D[n], k), `${{ hi: 'HIGH', mid: 'MID', lo: 'LOW', flt: 'FILTER' }[k]} ${n}`)) return; manualTouch(); D[n].k[k] = v; D[n].applyKnobs(); const el = $(`.mixer .knob[data-d=${n}][data-k=${k}]`); el && el._upd && el._upd(); }
function togglePfl(n) { const d = D[n]; d.pfl = !d.pfl; d.applyKnobs(); if (!outMode.four && d.pfl) toast('Vorhören braucht den 4-Kanal-Ausgang des Pults – siehe ⚙ Setup'); }
function setPitchRange(n) { const r = D[n].range * 100, el = $('#p' + n); if (el) { el.min = -r; el.max = r; } }
/* Soft-Takeover für Crossfader, Kanalfader, EQ, Filter: Der Automix bewegt die Regler nur auf dem Bildschirm (DDJ-ERGO hat keine
   Motor-Fader). Danach übernimmt ein Pult-Regler erst, wenn er die angezeigte Stellung erreicht oder kreuzt – kein Lautstärkesprung. */
const hwPicks = {}; let pickHint = 0;
function hwPick(key, v, cur, label) {
  const p = hwPicks[key]; if (!p) return true;                  // nie vom Automix bewegt → direkt
  if (Math.abs(v - cur) < .04 || (p.last != null && (p.last - cur) * (v - cur) <= 0)) { delete hwPicks[key]; return true; }
  p.last = v; const now = Date.now();
  if (now - pickHint > 2500) { pickHint = now; toast(`${label} am Pult abholen: ${v < cur ? 'nach oben/rechts' : 'nach unten/links'} bis zur angezeigten Stellung bewegen`); }
  return false;
}
function releasePicks() {                 // Automix übernimmt einen Übergang: alle Pult-Regler müssen neu abgeholt werden
  hwPicks.xf = { last: null }; for (const n of ['A', 'B']) for (const k of ['hi', 'mid', 'lo', 'flt', 'fader']) hwPicks[n + '.' + k] = { last: null };
}
const tempoPick = { A: false, B: false };
function hwTempo(n, v) {                      // Soft-Takeover: erst übernehmen, wenn der Fader die aktuelle Position kreuzt
  const d = D[n]; if (!d.buf) return;
  const r = 1 + (v * 2 - 1) * d.range / 100;
  if (!tempoPick[n]) { const cur = d.baseRate; if (tempoPick[n + 'last'] != null && (tempoPick[n + 'last'] - cur) * (r - cur) <= 0 || Math.abs(r - cur) < .003) tempoPick[n] = true; tempoPick[n + 'last'] = r; if (!tempoPick[n]) return; }
  manualTransport(d); d.setRate(r); d.baseRate = r; d.rateTarget = null;
}
function releaseTempo(n) { tempoPick[n] = false; tempoPick[n + 'last'] = null; }   // nach Sync/Automix wieder Takeover verlangen

/* ---------- Pioneer DDJ-ERGO (-V/-K): Belegung laut „List of MIDI Messages“ im Handbuch ---------- */
// [Status-Typ, MIDI-Kanal (0-15), Nummer, Funktion, 14-bit-LSB?]
function ergoPreset() {
  const P = [], note = (ch, d1, f) => P.push(['n', ch, d1, f]), cc = (ch, d1, f, lsb) => P.push(['c', ch, d1, f, lsb]);
  for (const [ch, n] of [[0, 'A'], [1, 'B'], [2, 'A'], [3, 'B']]) {   // Deck C/D (DECK-Taste) auf A/B gespiegelt
    note(ch, 11, `${n}.play`); note(ch, 71, `${n}.cueStart`); note(ch, 12, `${n}.cue`); note(ch, 72, `${n}.cueStart`);
    note(ch, 16, `${n}.loopIn`); note(ch, 76, `${n}.loopHalf`); note(ch, 17, `${n}.loopOut`); note(ch, 77, `${n}.reloop`);
    cc(ch, 19, `${n}.loopSize`); cc(ch, 79, `${n}.loopMove`); note(ch, 20, `${n}.loopAuto`); note(ch, 80, `${n}.reloop`);
    [46, 47, 48, 49].forEach((d1, i) => note(ch, d1, `${n}.hc${i + 1}`)); [95, 96, 97, 98].forEach((d1, i) => note(ch, d1, `${n}.hcDel${i + 1}`));
    note(ch, 26, `${n}.keylock`); [27, 28, 29, 30].forEach(d1 => note(ch, d1, `${n}.range`));
    note(ch, 21, `${n}.vinyl`); cc(ch, 0, `${n}.tempo`, 32); cc(ch, 5, `${n}.tempo`, 37);
    note(ch, 88, `${n}.sync`); note(ch, 92, `${n}.tempoReset`);
    cc(ch, 1, `${n}.jogOuter`, 33); cc(ch, 6, `${n}.jogSearch`, 38); cc(ch, 2, `${n}.jogTop`, 34); cc(ch, 3, `${n}.jogTop`, 35); cc(ch, 39, `${n}.jogSearch`, 7);
    note(ch, 54, `${n}.jogTouch`); note(ch, 55, `${n}.jogTouch`);
  }
  const g = 6;                                                            // Browser/Mixer: Kanal 7
  cc(g, 64, 'browse'); cc(g, 100, 'browseFast'); note(g, 65, 'browsePress'); note(g, 66, 'browseView');
  note(g, 70, 'A.load'); note(g, 71, 'B.load'); note(g, 72, 'A.load'); note(g, 73, 'B.load');
  cc(g, 0, 'master', 32); cc(g, 1, 'phonesMix', 33); cc(g, 2, 'phonesVol', 34);
  cc(g, 3, 'A.gain', 35); cc(g, 4, 'B.gain', 36); cc(g, 5, 'A.gain', 37); cc(g, 6, 'B.gain', 38);
  cc(g, 7, 'A.eqHi', 39); cc(g, 8, 'B.eqHi', 40); cc(g, 9, 'A.eqHi', 41); cc(g, 10, 'B.eqHi', 42);
  cc(g, 11, 'A.eqMid', 43); cc(g, 12, 'B.eqMid', 44); cc(g, 13, 'A.eqMid', 45); cc(g, 14, 'B.eqMid', 46);
  cc(g, 15, 'A.eqLo', 47); cc(g, 16, 'B.eqLo', 48); cc(g, 17, 'A.eqLo', 49); cc(g, 18, 'B.eqLo', 50);
  cc(g, 19, 'A.fader', 51); cc(g, 21, 'B.fader', 53); cc(g, 23, 'A.fader', 55); cc(g, 25, 'B.fader', 57);
  cc(g, 31, 'xfader', 63); cc(g, 27, 'A.filter', 59); cc(g, 28, 'B.filter', 60); cc(g, 29, 'A.filter', 61); cc(g, 30, 'B.filter', 62);
  note(g, 84, 'A.pfl'); note(g, 85, 'B.pfl'); note(g, 86, 'A.pfl'); note(g, 87, 'B.pfl');
  note(g, 101, 'automix'); note(g, 102, 'mixNow');
  for (const [ch, n] of [[4, 'A'], [5, 'B']]) {                           // Effekt-Sektion: Kanal 5/6
    cc(ch, 0, `${n}.fxAmt`, 32); cc(ch, 2, `${n}.fxTime`, 34); cc(ch, 4, `${n}.fxFb`, 36);
    note(ch, 67, `${n}.fxOn`); note(ch, 71, `${n}.fxBeats`);
  }
  return P;
}
// LEDs (Computer → Pult): gleiche Note/Kanal wie die Taste
const ERGO_LEDS = n => { const ch = n === 'A' ? 0 : 1, d = D[n];
  const set = c => !!(d.item && d.item.cues && d.item.cues[c] != null);
  return [[ch, 11, d.playing], [ch, 12, !!d.buf && !d.playing], [ch, 16, !!d.loop || d.loopIn != null], [ch, 17, !!d.loop], [ch, 26, d.keylock && WL], [ch, 21, !!d.vinyl],
    [ch, 88, !!(d.playing && D[other(n)].playing && Math.abs(d.bpm() - D[other(n)].bpm()) < .05)], [ch, 46, set(0)], [ch, 47, set(1)], [ch, 48, set(2)], [ch, 49, set(3)],
    [6, n === 'A' ? 84 : 85, d.pfl]]; };

/* ---------- Belegungstabelle ---------- */
const keyOf = (t, ch, d1) => `${t}:${ch}:${d1}`;
let MAP = new Map();
function buildMap() {
  MAP = new Map(); const lsbs = new Map();
  if (MIDI.preset === 'ergo') for (const [t, ch, d1, f, lsb] of ergoPreset()) { MAP.set(keyOf(t, ch, d1), { f, lsb }); if (lsb != null) lsbs.set(keyOf('c', ch, lsb), keyOf(t, ch, d1)); }
  for (const [f, b] of Object.entries(MIDI.custom)) {                     // eigene Zuordnungen haben Vorrang
    for (const [k, v] of [...MAP]) if (v.f === f) MAP.delete(k);
    if (b) { MAP.set(b.key, { f, lsb: b.lsb }); if (b.lsb != null) lsbs.set(keyOf('c', +b.key.split(':')[1], b.lsb), b.key); }
  }
  MIDI.lsbs = lsbs;
}
function saveCustom() { try { localStorage.setItem('abidj-midi', JSON.stringify({ preset: MIDI.preset, custom: MIDI.custom })); } catch (e) {} }
function loadCustom() { try { const o = JSON.parse(localStorage.getItem('abidj-midi') || '{}'); MIDI.custom = o.custom || {}; MIDI.preset = o.preset ?? null; } catch (e) {} }

/* ---------- Nachrichten verarbeiten ---------- */
function relVal(v) { return v === 0 ? 0 : v < 64 ? v : v - 128; }                  // 1..63 = +, 65..127 = −
function rel64(v) { return v >= 34 && v <= 94 ? v - 64 : relVal(v); }              // Jog-Einzelnachricht: 64 = Stillstand, 65 = +1, 63 = −1
function midiMessage(data) {
  const st = data[0] & 0xF0, ch = data[0] & 0x0F, d1 = data[1], d2 = data[2] ?? 0;
  const t = st === 0x90 || st === 0x80 ? 'n' : st === 0xB0 ? 'c' : null;
  const k = t ? keyOf(t, ch, d1) : '', lsbOf = t === 'c' && MIDI.lsbs && MIDI.lsbs.has(k) && !MAP.has(k) ? MIDI.lsbs.get(k) : null;
  const bf = MAP.get(lsbOf || k);
  logMidi(data, bf ? bf.f + (lsbOf ? ' (fein/LSB)' : MAP.get(k).lsb != null ? ' (grob/MSB)' : '') : '–');
  if (!t) return;
  const on = st === 0x90 && d2 > 0, now = performance.now();
  if (MIDI.learn) { if ((t === 'c' && !lsbOf) || on) learnBind(t, ch, d1); return; }
  if (lsbOf) {                                                                      // feiner Teil (LSB) eines 14-bit-Wertes
    const b = MAP.get(lsbOf); if (!b) return; const F = MF[b.f], m = MIDI.msb[lsbOf];
    if (F.type === 'jog') {                                                         // Reihenfolge MSB/LSB egal
      if (m && !m.used && now - m.t < 20) { m.used = true; MIDI.jog7[lsbOf] = false; run(b.f, (m.v << 7) | d2, true); return; }
      if (MIDI.jog7[lsbOf]) { run(b.f, d2, false); return; }                    // Pult sendet Einzelnachrichten (64 ± n): sofort auswerten
      const old = MIDI.lsbPend[lsbOf];
      if (old) { delete MIDI.lsbPend[lsbOf]; MIDI.jog7[lsbOf] = true; run(b.f, old.v, false); run(b.f, d2, false); return; }
      const pend = MIDI.lsbPend[lsbOf] = { v: d2, t: now };                     // auf groben Wert warten, sonst Einzelnachricht
      setTimeout(() => { if (MIDI.lsbPend[lsbOf] === pend) { delete MIDI.lsbPend[lsbOf]; MIDI.jog7[lsbOf] = true; run(b.f, pend.v, false); } }, 20);
      return;
    }
    if (m) run(b.f, (m.v << 7) | d2, true); return;
  }
  const b = MAP.get(k); if (!b) return;
  const F = MF[b.f]; if (!F) return;
  if (F.type === 'btn') { const press = t === 'c' ? d2 > 0 : on; if (press) run(b.f, 1); else if (F.both) run(b.f, 0); return; }
  if (b.lsb != null) {
    if (F.type === 'jog') {
      const p = MIDI.lsbPend[k];
      MIDI.jog7[k] = false;
      if (p && now - p.t < 20) { delete MIDI.lsbPend[k]; MIDI.msb[k] = { v: d2, t: now, used: true }; run(b.f, (d2 << 7) | p.v, true); return; }
      const m = MIDI.msb[k] = { v: d2, t: now, used: false };
      setTimeout(() => { if (!m.used) { m.used = true; run(b.f, m.v, false); } }, 25);   // Gerät sendet doch nur 7 bit
      return;
    }
    MIDI.msb[k] = { v: d2, t: now, used: false }; if (F.type === 'abs') run(b.f, d2 << 7, true); return;   // grob sofort, fein mit LSB
  }
  run(b.f, d2, false);
}
function logMidi(data, f) {
  const hex = [...data].map(x => x.toString(16).toUpperCase().padStart(2, '0')).join(' ');
  const st = data[0] & 0xF0, kind = st === 0x90 ? 'Note an' : st === 0x80 ? 'Note aus' : st === 0xB0 ? 'CC' : 'Sonst.';
  MIDI.hist.unshift(`${hex.padEnd(9)} ${kind} ${data[1]} · Kanal ${(data[0] & 15) + 1} · Wert ${data[2] ?? ''} → ${f}`);
  MIDI.hist.length = Math.min(MIDI.hist.length, 16); MIDI.last = MIDI.hist[0];
  if (MIDI.onLog && !MIDI.logT) MIDI.logT = setTimeout(() => { MIDI.logT = 0; MIDI.onLog(MIDI.hist.join('\n')); }, 80);
}
function run(f, raw, is14) {
  const F = MF[f]; if (!F) return;
  try {
    if (F.type === 'btn') F.fn(raw);
    else if (F.type === 'abs') F.fn(is14 ? raw / 16383 : raw / 127);
    else if (F.type === 'rel') { const s = relVal(raw); if (s) F.fn(s); }
    else if (F.type === 'jog') { const dl = is14 ? (raw >= 8192 ? raw - 16384 : raw) : rel64(raw) * 3; if (dl) F.fn(dl); }
  } catch (e) { console.warn('MIDI-Funktion', f, e); }
}

/* ---------- MIDI-Learn ---------- */
function startLearn(f) { MIDI.learn = f; renderMidiTable(); toast(`MIDI-Learn: jetzt Taste/Regler am Pult für „${MF[f].label}“ bewegen`); }
function learnBind(t, ch, d1) {
  const f = MIDI.learn; MIDI.learn = null;
  const F = MF[f], lsb = t === 'c' && d1 < 32 && (F.type === 'abs' || F.type === 'jog') ? d1 + 32 : null;
  MIDI.custom[f] = { key: keyOf(t, ch, d1), lsb, label: `${t === 'n' ? 'Note' : 'CC'} ${d1} · Kanal ${ch + 1}${lsb != null ? ' (14-bit)' : ''}` };
  saveCustom(); buildMap(); renderMidiTable(); toast(`Zugeordnet: ${F.label}`);
}
function bindingLabel(f) {
  if (MIDI.custom[f]) return MIDI.custom[f] ? '✎ ' + MIDI.custom[f].label : '–';
  for (const [k, v] of MAP) if (v.f === f) { const [t, ch, d1] = k.split(':'); return `${t === 'n' ? 'Note' : 'CC'} ${d1} · Kanal ${+ch + 1}${v.lsb != null ? ' (14-bit)' : ''}`; }
  return '–';
}

/* ---------- LEDs ---------- */
function updLeds() {
  if (MIDI.preset !== 'ergo' || !MIDI.outputs.length) return;
  const list = [...ERGO_LEDS('A'), ...ERGO_LEDS('B'), [6, 101, auto]];
  for (const [ch, note, on] of list) { const k = ch + ':' + note, v = on ? 127 : 0; if (MIDI.leds[k] === v) continue; MIDI.leds[k] = v; for (const o of MIDI.outputs) try { o.send([0x90 | ch, note, v]); } catch (e) {} }
}

/* ---------- Geräte ---------- */
function scanMidi() {
  const a = MIDI.access; if (!a) return;
  for (const i of MIDI.inputs) i.onmidimessage = null;
  MIDI.inputs = [...a.inputs.values()].filter(i => i.state !== 'disconnected');
  MIDI.outputs = [...a.outputs.values()].filter(o => o.state !== 'disconnected' && (!MIDI.inputs.length || MIDI.inputs.some(i => i.name === o.name || /ergo|ddj/i.test(o.name))));
  for (const i of MIDI.inputs) i.onmidimessage = e => midiMessage(e.data);
  const ergo = MIDI.inputs.some(i => /ergo/i.test(i.name));
  if (ergo && MIDI.preset == null) { MIDI.preset = 'ergo'; saveCustom(); }
  MIDI.leds = {}; buildMap(); renderMidiStatus();
}
async function midiInit() {
  loadCustom(); buildMap();
  if (!navigator.requestMIDIAccess) { renderMidiStatus('Web MIDI nicht verfügbar'); return; }
  try { MIDI.access = await navigator.requestMIDIAccess({ sysex: false }); MIDI.access.onstatechange = () => scanMidi(); scanMidi(); }
  catch (e) { renderMidiStatus('MIDI-Zugriff verweigert'); }
  setInterval(updLeds, 80);
}
