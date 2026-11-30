/* ===== LazyDJ (experimentell): Tanzflächen-Sensor per Webcam =====
   Datenschutz: Kamera nur nach Einschalten, Auswertung nur lokal in 160×90 Graustufen, kein Bild wird gespeichert oder verschickt,
   keine Personen-, Gesichts- oder Emotionserkennung. Gemessen wird nur „wie viel bewegt sich wo“.
   Ablauf: Bild → Graustufen → Differenz zum Vorbild (Helligkeitsschwankungen der Lichtanlage herausgerechnet, Strobo-Bilder verworfen)
   → Aktivität (Anteil bewegter Pixel) + Füllgrad (Anteil belegter Felder im 8×5-Raster) → Tanzflächen-Wert 0–100 (über Ruhe-Kalibrierung).
   Optional reagiert der Automix: bevorzugt Genres/Jahrzehnte, die an diesem Abend gut ankommen, und steigt früher aus, wenn die Fläche leer läuft. */
const FLOOR = { on: false, react: false, stream: null, video: null, cv: null, g: null, prev: null, prevMean: 0, timer: 0,
  ema: 0, score: 0, base: 0.004, span: 0.06, cells: null, hist: [], cal: null, learn: { fam: {}, dec: {} }, lastEarly: 0, W: 160, H: 90 };

/* ---------- reine Rechenfunktionen (testbar) ---------- */
function floorFrame(cur, prev, W, H, prevMean, thr = 22) {  // cur/prev: Graustufen 0–255 (Uint8Array W*H); thr = Pixel-Schwelle (Empfindlichkeit)
  let sum = 0, sq = 0; for (let i = 0; i < cur.length; i++) { sum += cur[i]; sq += cur[i] * cur[i]; } const mean = sum / cur.length, sd = Math.sqrt(Math.max(0, sq / cur.length - mean * mean));
  thr = Math.max(4, thr * Math.min(1, (sd + 4) / 40));                                    // flaues/dunkles Bild: Schwelle mit dem Kontrast absenken
  if (!prev) return { mean, sd, act: 0, cells: new Float32Array(40), strobe: false };
  if (Math.abs(mean - prevMean) > 28) return { mean, sd, act: null, cells: null, strobe: true };   // Blitz/Strobo: Bild verwerfen
  const shift = mean - prevMean, cells = new Float32Array(40), cw = W / 8, ch = H / 5; let moved = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, d = Math.abs(cur[i] - prev[i] - shift);                         // Helligkeitsänderung des ganzen Bildes abziehen
    if (d > thr) { moved++; cells[Math.min(4, (y / ch) | 0) * 8 + Math.min(7, (x / cw) | 0)]++; }
  }
  const per = cw * ch; for (let k = 0; k < 40; k++) cells[k] /= per;
  return { mean, sd, act: moved / cur.length, cells, strobe: false };
}
function floorScore(act, cellsHot, base, span) {          // 0–100: Aktivität über Ruhepegel, gewichtet mit Füllgrad
  const a = Math.max(0, Math.min(1, (act - base) / Math.max(1e-4, span))), fill = Math.max(0, Math.min(1, cellsHot / 40));
  return Math.round(100 * (0.65 * a + 0.35 * fill * Math.min(1, a * 3)));
}
function floorSongAvg(samples, t0, t1) {                  // Durchschnitt im Mittelteil des Songs (30 s nach Start bis Ausstieg)
  const S = samples.filter(s => s.t >= t0 + 30000 && s.t <= t1); if (S.length < 5) return null;
  return Math.round(S.reduce((a, s) => a + s.v, 0) / S.length);
}
function floorLearn(learn, t, v, evenMean) {             // je Genre-Familie und Jahrzehnt: gleitender Vorsprung gegenüber dem Abend-Mittel
  if (v == null || !t) return; const d = v - evenMean, up = (m, k) => { const o = m[k] || { d: 0, n: 0 }; o.d = o.n ? o.d * 0.7 + d * 0.3 : d; o.n++; m[k] = o; };
  up(learn.fam, genreFamily(t)); const y = songYear(t); if (y) up(learn.dec, Math.floor(y / 10) * 10);
}
function floorBonus(learn, t) {                           // für pickNext: negativ = besser (wie djScore)
  const f = learn.fam[genreFamily(t)], y = songYear(t), e = y ? learn.dec[Math.floor(y / 10) * 10] : null;
  const k = o => o && o.n >= 2 ? Math.max(-1, Math.min(1, o.d / 30)) : 0;
  return -(k(f) * 1.2 + k(e) * 0.8);
}
function floorEmpties(hist, now, songStart) {             // Fläche läuft leer? (deutlich unter dem Wert vom Song-Anfang, 30 s lang)
  const early = hist.filter(s => s.t >= songStart + 20000 && s.t < songStart + 50000), last = hist.filter(s => s.t > now - 30000);
  if (early.length < 5 || last.length < 10 || now - songStart < 75000) return false;
  const a = early.reduce((x, s) => x + s.v, 0) / early.length, b = last.reduce((x, s) => x + s.v, 0) / last.length;
  return a >= 25 && b < a * 0.5;
}

/* ---------- Stimmungs-Meldungen: langsame Tendenz statt Zappeln ---------- */
const FLOOR_MOODS = [          // [Schwelle ab, Emoji, Meldungen …] – pro Stufe wird bei jedem Wechsel zufällig eine gewählt
  [0, '😴', 'Tanzfläche leer – alle am Buffet', 'Gähnende Leere', 'Nix los … noch', 'Die Tanzfläche wartet'],
  [10, '🙂', 'Ein paar Mutige trauen sich', 'Die ersten Füße wippen', 'Vorsichtiges Antanzen'],
  [24, '🕺', 'Es wird voller', 'Die Hüften lockern sich', 'Es kommt Bewegung rein'],
  [40, '💃', 'Jetzt geht’s los!', 'Die Stimmung steigt', 'Die Fläche füllt sich'],
  [58, '🎉', 'Party läuft!', 'Alle auf der Fläche', 'Das rockt!'],
  [76, '🔥', 'Die Hütte brennt!', 'Ausnahmezustand!', 'Dach fliegt gleich weg!']];
function floorMoodStep(m, score, now) {   // m = Zustand; gibt m zurück (rein, testbar). Glättung ~40 s, Stufenwechsel erst nach Bestätigung
  if (!m.t) { m.t = now; m.slow = score; m.lvl = 0; m.since = now - 60000; m.cand = null; m.trend = 0; m.hist = []; }
  const dt = Math.min(5, (now - m.t) / 1000); m.t = now;
  m.slow += (score - m.slow) * (1 - Math.exp(-dt / 40));                                   // langsamer gleitender Mittelwert
  m.hist.push({ t: now, v: m.slow }); while (m.hist.length && m.hist[0].t < now - 120000) m.hist.shift();
  const old = m.hist.find(h => h.t >= now - 60000); m.trend = old ? m.slow - old.v : 0;     // Veränderung in der letzten Minute
  let want = 0; for (let i = 0; i < FLOOR_MOODS.length; i++) if (m.slow >= FLOOR_MOODS[i][0]) want = i;
  const lo = FLOOR_MOODS[m.lvl][0] - 4, hi = m.lvl + 1 < FLOOR_MOODS.length ? FLOOR_MOODS[m.lvl + 1][0] + 3 : 999;   // Hysterese
  if (want !== m.lvl && (m.slow < lo || m.slow > hi)) {
    if (m.cand !== want) { m.cand = want; m.candSince = now; }
    const need = want > m.lvl ? 15000 : 30000;                                               // hoch nach 15 s, runter erst nach 30 s
    if (now - m.candSince >= need && now - m.since >= 30000) { m.lvl = want; m.since = now; m.cand = null; m.pick = null; }
  } else m.cand = null;
  if (m.pick == null) m.pick = 2 + Math.floor(Math.random() * (FLOOR_MOODS[m.lvl].length - 2));
  return m;
}
function floorMoodText(m) {
  const row = FLOOR_MOODS[m.lvl || 0], arrow = m.trend > 6 ? ' ↗' : m.trend < -6 ? ' ↘' : '';
  return { emoji: row[1], text: tx(row[m.pick || 2]), arrow };
}

/* ---------- Kamera ---------- */
async function floorStart() {
  if (FLOOR.on) return true;
  try {
    const dev = $('#flCam') && $('#flCam').value;
    FLOOR.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 180, frameRate: 10, ...(dev ? { deviceId: { exact: dev } } : {}) }, audio: false });
  } catch (e) { toast('Kamera nicht verfügbar: ' + (e && e.name === 'NotAllowedError' ? 'Zugriff verweigert (Systemeinstellungen → Datenschutz → Kamera)' : (e && e.message || e))); return false; }
  // Bildquelle: ImageCapture.grabFrame() liefert auch dann Bilder, wenn kein Video sichtbar ist. Ein <video> außerhalb des Dokuments
  // pausiert Chromium (stummes, unsichtbares Video) – deshalb hängt das Ersatz-Video winzig, aber „sichtbar“ im Dokument.
  const track = FLOOR.stream.getVideoTracks()[0];
  FLOOR.cap = typeof ImageCapture !== 'undefined' && track ? new ImageCapture(track) : null;
  FLOOR.video = document.createElement('video'); FLOOR.video.muted = true; FLOOR.video.autoplay = true; FLOOR.video.playsInline = true; FLOOR.video.srcObject = FLOOR.stream;
  FLOOR.video.className = 'flvid'; document.body.append(FLOOR.video); await FLOOR.video.play().catch(() => {});
  const live = $('#flLive'); if (live) { live.srcObject = FLOOR.stream; live.play && live.play().catch(() => {}); }
  FLOOR.frames = 0; FLOOR.still = 0; FLOOR.busy = false;
  FLOOR.cv = document.createElement('canvas'); FLOOR.cv.width = FLOOR.W; FLOOR.cv.height = FLOOR.H; FLOOR.g = FLOOR.cv.getContext('2d', { willReadFrequently: true });
  FLOOR.on = true; FLOOR.prev = null; FLOOR.timer = setInterval(floorTick, 200);
  try { localStorage.setItem('abidj-floor', '1'); } catch (e) {}
  floorUi(); floorCams(); return true;
}
function floorStop() {
  clearInterval(FLOOR.timer); FLOOR.timer = 0; if (FLOOR.stream) FLOOR.stream.getTracks().forEach(t => t.stop()); if (FLOOR.video && FLOOR.video.remove) FLOOR.video.remove(); FLOOR.cap = null; const live = $('#flLive'); if (live) live.srcObject = null;
  FLOOR.stream = null; FLOOR.video = null; FLOOR.on = false; FLOOR.prev = null; FLOOR.score = 0;
  try { localStorage.setItem('abidj-floor', '0'); } catch (e) {} floorUi();
}
async function floorCams() {
  const s = $('#flCam'); if (!s || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
  const cur = s.value, L = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); s.textContent = '';
  for (const d of L) { const o = document.createElement('option'); o.value = d.deviceId; o.textContent = d.label || ('Kamera ' + (s.length + 1)); s.append(o); }
  if (cur) s.value = cur;
}
async function floorGrab() {             // ein Bild als 160×90 auf die Arbeitsfläche
  const W = FLOOR.W, H = FLOOR.H;
  if (FLOOR.cap && FLOOR.cap.track && FLOOR.cap.track.readyState === 'live') {
    try { const bm = await FLOOR.cap.grabFrame(); FLOOR.g.drawImage(bm, 0, 0, W, H); bm.close && bm.close(); return true; } catch (e) { FLOOR.capFail = (FLOOR.capFail || 0) + 1; if (FLOOR.capFail > 20) FLOOR.cap = null; }
  }
  if (FLOOR.video && FLOOR.video.readyState >= 2) { FLOOR.g.drawImage(FLOOR.video, 0, 0, W, H); return true; }
  return false;
}
async function floorTick() {
  if (!FLOOR.on || FLOOR.busy) return; FLOOR.busy = true;
  try { if (!(await floorGrab())) return; floorAnalyse(); } finally { FLOOR.busy = false; }
}
function floorSens() { const v = +(($('#flSens') && $('#flSens').value) || 50) / 100; return { thr: Math.round(34 - 22 * v), span: 0.14 - 0.12 * v }; }   // 0 = grob, 1 = sehr empfindlich
function floorAnalyse() {
  const W = FLOOR.W, H = FLOOR.H; FLOOR.frames++;
  const px = FLOOR.g.getImageData(0, 0, W, H).data, cur = new Uint8Array(W * H);
  for (let i = 0, j = 0; i < cur.length; i++, j += 4) cur[i] = (px[j] * 77 + px[j + 1] * 150 + px[j + 2] * 29) >> 8;
  const sv = floorSens(), r = floorFrame(cur, FLOOR.prev, W, H, FLOOR.prevMean, sv.thr); FLOOR.span = sv.span;
  FLOOR.still = r.act === 0 && Math.abs(r.mean - FLOOR.prevMean) < 0.01 ? FLOOR.still + 1 : 0;      // exakt gleiche Bilder = kein Live-Bild
  FLOOR.prev = cur; FLOOR.prevMean = r.mean; FLOOR.raw = r.act; FLOOR.sd = r.sd; FLOOR.mean = r.mean;
  floorPreview(cur);
  if (r.strobe || r.act == null) return;
  FLOOR.ema = FLOOR.ema * 0.85 + r.act * 0.15;
  FLOOR.cells = FLOOR.cells ? FLOOR.cells.map((c, k) => c * 0.9 + r.cells[k] * 0.1) : r.cells;
  if (FLOOR.cal) { FLOOR.cal.push(r.act); return; }
  const hot = FLOOR.cells.filter(c => c > 0.02).length;
  FLOOR.score = floorScore(FLOOR.ema, hot, FLOOR.base, FLOOR.span);
  const now = Date.now(); FLOOR.hist.push({ t: now, v: FLOOR.score }); if (FLOOR.hist.length > 9000) FLOOR.hist.splice(0, 1000);   // ca. 30 Min. im Speicher
  FLOOR.mood = floorMoodStep(FLOOR.mood || {}, FLOOR.score, now);
  floorReact(now);
}
async function floorCalibrate() {                         // 6 s Ruhe/leere Fläche messen → Ruhepegel
  if (!FLOOR.on && !(await floorStart())) return;
  FLOOR.cal = []; toast('Kalibrieren: 6 Sekunden still halten bzw. leere Tanzfläche …');
  setTimeout(() => { const a = (FLOOR.cal || []).sort((x, y) => x - y); FLOOR.cal = null;
    if (a.length < 10) { toast('Kalibrieren fehlgeschlagen – Kamera liefert kein Bild'); return; }
    FLOOR.base = a[Math.floor(a.length * 0.9)] + 0.002; try { localStorage.setItem('abidj-floor-base', String(FLOOR.base)); } catch (e) {}
    toast('Kalibriert'); }, 6000);
}
/* ---------- Abend: Wert pro Song, Lernen, früher aussteigen ---------- */
function floorTrackEnded(h) {                             // vom Verlauf aufgerufen, wenn der nächste Song startet
  if (!h || !FLOOR.hist.length) return; const v = floorSongAvg(FLOOR.hist, h.t, Date.now()); if (v == null) return;
  h.floor = v; const done = history.filter(x => x.floor != null), mean = done.reduce((a, x) => a + x.floor, 0) / Math.max(1, done.length);
  floorLearn(FLOOR.learn, byId(h.id), v, mean);
}
function floorReact(now) {
  if (!FLOOR.react || !auto || mix || !history.length || now - FLOOR.lastEarly < 10 * 60000) return;
  const h = history[history.length - 1]; if (!floorEmpties(FLOOR.hist, now, h.t)) return;
  FLOOR.lastEarly = now; toast('🕺 Tanzfläche wird leer – Automix wechselt früher'); $('#mixNow').onclick();
}
/* ---------- Anzeige ---------- */
function floorPreview(cur) {                // Vorschau = echtes Kamerabild (Video-Element) + darüber nur die grünen Bewegungsfelder
  const c = $('#flPrev'); if (!c || !c.getContext || c.offsetParent === null) return; const g = c.getContext('2d'), W = FLOOR.W, H = FLOOR.H;
  g.clearRect(0, 0, W, H); if (!FLOOR.cells) return; const cw = W / 8, ch = H / 5;
  for (let k = 0; k < 40; k++) { const a = Math.min(.6, FLOOR.cells[k] * 6); if (a > .03) { g.fillStyle = `rgba(61,220,132,${a})`; g.fillRect((k % 8) * cw, ((k / 8) | 0) * ch, cw, ch); } }
}
function floorUi() {
  const b = $('#flBadge'); if (b) { b.hidden = !FLOOR.on; b.title = tx('Kamera aktiv – Tanzflächen-Sensor (nur Bewegung, nichts wird gespeichert)'); }
  if ($('#flOn')) $('#flOn').checked = FLOOR.on; if ($('#flReact')) $('#flReact').checked = FLOOR.react;
}
setInterval(() => { const v = $('#flVal'); if (v) { const mt = FLOOR.on && FLOOR.mood ? floorMoodText(FLOOR.mood) : null;
    v.textContent = mt ? `${mt.emoji} ${mt.text}${mt.arrow}` : '';
    const b = $('#flBadge'); if (b && mt) { b.dataset.lvl = FLOOR.mood.lvl; b.title = tx('Kamera aktiv – Tanzflächen-Sensor (nur Bewegung, nichts wird gespeichert)') + ` · ${tx('Tanzfläche')} ${Math.round(FLOOR.mood.slow)}/100`; } }
  const m = $('#flMeter'); if (m) m.style.width = (FLOOR.on ? FLOOR.score : 0) + '%';
  const s = $('#flInfo'); if (s && s.offsetParent !== null) { const top = Object.entries(FLOOR.learn.fam).filter(([, o]) => o.n >= 2).sort((a, b) => b[1].d - a[1].d).slice(0, 3).map(([k, o]) => `${GENRE_LABEL[k] || k} ${o.d > 0 ? '+' : ''}${Math.round(o.d)}`);
    s.textContent = !FLOOR.on ? tx('Kamera aus') : FLOOR.still > 25 ? tx('Kamera liefert kein Live-Bild – andere Kamera wählen oder Kamera-Zugriff prüfen')
      : tx(`Tanzfläche ${FLOOR.score}/100`) + ' · ' + tx(`Bewegung ${((FLOOR.raw || 0) * 100).toFixed(1)} %`) + ' · ' + tx(`Bild: Helligkeit ${Math.round(FLOOR.mean || 0)}, Kontrast ${Math.round(FLOOR.sd || 0)}`) + (FLOOR.sd < 6 ? ' – ' + tx('sehr flaues Bild (abgedeckt? zu dunkel?)') : '') + (top.length ? ' · ' + tx('kommt gut an') + ': ' + top.map(tx).join(', ') : ''); } }, 500);
if ($('#flOn')) $('#flOn').onchange = () => $('#flOn').checked ? floorStart() : floorStop();
if ($('#flReact')) $('#flReact').onchange = () => { FLOOR.react = $('#flReact').checked; try { localStorage.setItem('abidj-floor-react', FLOOR.react ? '1' : '0'); } catch (e) {} };
if ($('#flCal')) $('#flCal').onclick = floorCalibrate;
if ($('#flSens')) { try { $('#flSens').value = localStorage.getItem('abidj-floor-sens') || 50; } catch (e) {} $('#flSens').oninput = () => { try { localStorage.setItem('abidj-floor-sens', $('#flSens').value); } catch (e) {} }; }
if ($('#flCam')) $('#flCam').onchange = async () => { if (FLOOR.on) { floorStop(); await floorStart(); } };
if ($('#flBadge')) $('#flBadge').onclick = () => { $('.side>button[data-v=setup]').click(); };
try { FLOOR.base = +localStorage.getItem('abidj-floor-base') || FLOOR.base; FLOOR.react = localStorage.getItem('abidj-floor-react') === '1'; } catch (e) {}
floorUi();
