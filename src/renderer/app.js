/* ===== LazyDJ: Oberfläche, Bibliothek, Automix, Wünsche ===== */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = s => { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); };
const hhmm = t => new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
function toast(m) { const e = $('#toast'); e.textContent = tx(m); e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = 'none', 3200); }
const API = window.api || {};
async function copyText(t) {             // erst über den Hauptprozess (zuverlässig in Electron), sonst Browser-Zwischenablage
  if (API.copyText) { await API.copyText(t); return true; }
  await navigator.clipboard.writeText(t); return true;
}

let nextStyle = 'auto';               // vom DJ (Fernbedienung) gewählter Stil für den nächsten Übergang
let lib = [], nid = 0, queue = [], wishes = [], history = [], auto = false, autoT0 = 0, nextPlan = null, masterAn = null, masterV = .8;
const libMap = new Map(), pathMap = new Map(), wishOf = new Map();
let sortBy = { k: 'artist', dir: 1 };
const byId = id => libMap.get(id);
const label = t => t ? (t.artist ? `${t.artist} – ${t.title}` : t.title) : '–';

/* ---------- Decks & Kanalzüge aufbauen ---------- */
function deckHTML(n) {
  return `<div class="dmain">
  <div class="dhead"><div class="dnum">${n}</div><div class="dcov" id="cov${n}"></div><div class="dtitle"><b id="t${n}">Kein Track</b><span id="a${n}">Song aus der Bibliothek laden</span></div>
    <div class="dtime" id="tm${n}" title="Restspielzeit">-0:00</div><div class="dbpm"><b id="bpm${n}">—</b><span id="pv${n}">±0.0 %</span></div></div>
  <div class="dinfo" hidden><span class="badge key" id="k${n}">—</span><span class="badge" id="e${n}">E –</span><span class="badge" id="c${n}" title="Beat-Zuverlässigkeit">♩ –</span></div>
  <canvas class="over" id="o${n}"></canvas>
  <div class="trans"><button class="rbtn cue" data-cue="${n}" title="CUE: läuft → zurück zum Cue · steht → Cue setzen · am Cue gedrückt halten = vorhören (▶ dazu = weiterspielen)">CUE</button><button class="rbtn play" data-play="${n}">▶</button><button class="sbtn" data-sync="${n}">SYNC</button>
    <div class="jump"><button data-jmp="${n}:-16">◀ 4T</button><button data-jmp="${n}:-4">◀ 1T</button><button data-jmp="${n}:4">1T ▶</button><button data-jmp="${n}:16">4T ▶</button></div></div>
  <div class="loops"><span class="lbl">LOOP</span><button data-lin="${n}" title="Loop-Start setzen">IN</button><button data-lout="${n}" title="Loop-Ende setzen – Loop startet">OUT</button>
    <button data-lrel="${n}" id="lrel${n}" title="Loop verlassen / letzten Loop wieder aktivieren">RELOOP</button>
    <span class="lgrp"><button data-lhalf="${n}" title="Loop halbieren">½</button><button data-lauto="${n}" id="lauto${n}" class="lauto" title="Auto-Loop ein/aus">4</button><button data-ldbl="${n}" title="Loop verdoppeln">×2</button></span>
    <button data-lmv="${n}:-1" title="Loop um eine Länge zurück">◀</button><button data-lmv="${n}:1" title="Loop um eine Länge vor">▶</button><button data-fx="${n}" id="fx${n}" class="fxb" title="Beat-synchrones Echo (am Pult: FX ON, Regler für Anteil/Zeit/Feedback)">ECHO</button></div>
  <div class="pads">${[0,1,2,3,4,5,6,7].map(i => `<button class="pad" data-hc="${n}:${i}" id="hc${n}${i}" title="Klick: setzen bzw. anspringen · Shift-Klick oder Rechtsklick: löschen">${i + 1}</button>`).join('')}</div>
  <div class="dstat" id="st${n}"></div></div>
  <div class="pitch"><button class="kbtn on" data-key="${n}" id="key${n}" title="Master Tempo / Keylock: Tempo ändern ohne Tonhöhe"><svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>KEY</button><label>PITCH</label><input type="range" class="vfader pf" id="p${n}" min="-800" max="800" value="0"><span id="pp${n}">0.0</span></div>`;
}
function stripHTML(n) {
  const k = (key, l, cls = '') => `<div class="kn ${cls}"><div class="knob" data-k="${key}" data-d="${n}"></div><label>${l}</label></div>`;
  return `<div class="kcol">${k('gain', 'GAIN', 'flt')}${k('hi', 'HIGH')}${k('mid', 'MID')}${k('lo', 'LOW')}</div>
  <div class="fcol"><div class="fwrap"><div class="vu"><i id="vu${n}"></i></div><input type="range" class="vfader" id="f${n}" min="0" max="1000" value="1000"></div>
  <button class="pfl" data-pfl="${n}" id="pfl${n}" title="Vorhören auf Kopfhörer (CUE/PFL)">🎧 CUE</button></div>`;
}
for (const n of ['A', 'B']) { $('#deck' + n).innerHTML = deckHTML(n); $(`.strip[data-d=${n}]`).innerHTML = stripHTML(n); }
$('#cfilt').innerHTML = ['A', 'B'].map(n => `<div class="kn flt"><div class="knob" data-k="flt" data-d="${n}" title="Filter ${n}: links Tiefpass, rechts Hochpass, Doppelklick = Mitte"></div><label>FILTER ${n}</label></div>`).join('');   // Filter beider Decks oben in der Mitte

/* ---------- Drehregler ---------- */
function setupKnob(el, get, set, def = .5) {
  const upd = () => el.style.setProperty('--v', get()); upd(); el._upd = upd;
  el.addEventListener('pointerdown', e => {
    el.setPointerCapture(e.pointerId); let y = e.clientY;
    const mv = ev => { set(clamp(get() + (y - ev.clientY) / 160, 0, 1)); y = ev.clientY; upd(); };
    const up = () => { el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); };
    el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
  });
  el.addEventListener('dblclick', () => { set(def); upd(); });
  el.addEventListener('wheel', e => { e.preventDefault(); set(clamp(get() - e.deltaY / 1200, 0, 1)); upd(); }, { passive: false });
}
$$('.mixer .knob[data-d]').forEach(el => {
  const d = D[el.dataset.d], k = el.dataset.k;
  setupKnob(el, () => shownK(d, k), v => { manualTouch(); d.k[k] = v; d.applyKnobs(); });
});
setupKnob($('.mknob .knob'), () => masterV, v => { masterV = v; if (master) master.gain.setTargetAtTime((v / .8) ** 2, ctx.currentTime, .02); }, .8);

/* ---------- Manuelles Eingreifen ---------- */
function setAuto(v, msg) {
  auto = v; $('#autoBtn').classList.toggle('on', v); if (msg) toast(msg);
  if (v) { initAudio(); for (const d of [D.A, D.B]) if (d.loop) d.setLoop(null); if (!autoT0) autoT0 = djNow();
    xf = D.A.playing && !D.B.playing ? 0 : D.B.playing && !D.A.playing ? 1 : .5; $('#xf').value = Math.round(xf * 1000); applyXf(); refill(); }   // Crossfader auf die laufende Seite
  else nextPlan = null;
  renderQueue();
}
function manualTouch() { if (mix) { takeOverMix(); syncMixerUi(); setAuto(false, 'Übernommen ab aktueller Stellung – Automix aus'); } }
/* ---------- Automix sichtbar: Regler und Crossfader zeigen, was der Automix gerade tut ---------- */
function shownK(d, k) {                   // angezeigte Reglerstellung: während eines Übergangs die Automation, sonst die eigene
  if (!mix || k === 'gain' || (mix.from !== d.n && mix.to !== d.n)) return d.k[k];
  const w = deckView(d); return w && w[k] != null ? w[k] : d.k[k];
}
function syncMixerUi() {                  // nach Übernahme/Änderung: Fader, Regler und Crossfader auf den echten Stand
  for (const n of ['A', 'B']) { const f = $('#f' + n); if (f) f.value = Math.round(D[n].fader * 1000); $$(`.mixer .knob[data-d=${n}]`).forEach(el => el._upd && el._upd()); }
  const x = $('#xf'); if (x) x.value = Math.round(xf * 1000);
}
let mixUiOn = false;
function drawAutomation() {               // pro Bild: bewegte Regler mit Leuchtrand, Crossfader läuft mit, Echo-Knopf blinkt
  const on = !!mix; if (!on && !mixUiOn) return; mixUiOn = on;
  for (const n of ['A', 'B']) {
    const d = D[n], w = on ? deckView(d) : null;
    $$(`.mixer .knob[data-d=${n}]`).forEach(el => { const k = el.dataset.k; if (!el._upd) return; el._upd();
      el.classList.toggle('auto', !!(on && k !== 'gain' && Math.abs(shownK(d, k) - d.k[k]) > .02)); });
    const fx = $('#fx' + n); if (fx) fx.classList.toggle('auto', !!(w && w.echo > .05));
    const vf = $('#f' + n); if (vf) vf.classList.toggle('auto', !!(w && (mix.from === n || mix.to === n) && d.playing && w.vol < .98));
  }
  const x = $('#xf'); if (x) { x.value = Math.round(xfView() * 1000); x.parentElement && x.parentElement.classList.toggle('auto', on); }
}
function manualTransport(d) { manualTouch(); if (auto && (d.playing || curDeck())) setAuto(false, 'Manuelle Steuerung – Automix aus'); }

$('#autoBtn').onclick = () => setAuto(!auto, !auto ? 'Automix an – die App übernimmt' : 'Automix aus');
$('#xf').addEventListener('input', e => { manualTouch(); xf = e.target.value / 1000; applyXf(); });
for (const n of ['A', 'B']) {
  $('#f' + n).addEventListener('input', e => { manualTouch(); D[n].fader = e.target.value / 1000; D[n].applyKnobs(); });
  $('#p' + n).addEventListener('input', e => { const d = D[n]; manualTransport(d); d.setRate(1 + e.target.value / 10000); d.baseRate = d.rate; d.rateTarget = null; });
  $('#o' + n).addEventListener('click', e => { const d = D[n]; if (!d.buf) return; manualTransport(d); const r = e.currentTarget.getBoundingClientRect(); d.seek((e.clientX - r.left) / r.width * d.dur()); });
}
/* CUE wie am Pioneer-Player: läuft → zurück zum Cue und Stopp · steht woanders → Cue hier setzen ·
   steht am Cue → gedrückt halten = vorhören, loslassen = zurück zum Cue (währenddessen ▶ = weiterspielen) */
function cueDown(n) {
  const d = D[n]; if (!d.buf || !d.item) return; manualTransport(d); const c = d.cue ?? d.item.firstBeat ?? 0;
  if (d.playing) { d.pause(); d.seek(c); return 'back'; }
  if (Math.abs(d.pos() - c) > .05) { d.cue = d.item.bpm ? d.timeAtBeat(Math.round(d.beatAt(d.pos()))) : d.pos(); d.seek(d.cue); toast('Cue gesetzt'); return 'set'; }
  initAudio(); d.resetAuto(); d.play(); d._cueHold = { c }; return 'preview';
}
function cueUp(n) {
  const d = D[n], h = d && d._cueHold; if (!h) return; d._cueHold = null;
  if (!h.keep) { d.pause(); d.seek(h.c); }
}
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('[data-cue]'); if (!b || e.button > 0) return; e.preventDefault(); cueDown(b.dataset.cue);
  const up = () => { cueUp(b.dataset.cue); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); };
  document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const ds = b.dataset;
  if (ds.play) { const d = D[ds.play]; if (!d.buf) return; initAudio(); manualTransport(d);
    if (d._cueHold) { d._cueHold.keep = true; onTrackStarted(d.item); return; }   // CUE gehalten + ▶ = weiterspielen
    if (d.playing) d.pause(); else { d.resetAuto(); d.play(); onTrackStarted(d.item); } }
  if (ds.sync) { const d = D[ds.sync], o = D[other(ds.sync)]; if (!syncDeck(d, o)) toast('Sync nicht möglich (Tempo zu verschieden oder Deck leer)'); else releaseTempo(ds.sync); }
  if (ds.pfl) { togglePfl(ds.pfl); }
  if (ds.fx) { const d = D[ds.fx]; d.fx.on = !d.fx.on; d.applyFx(); }
  if (ds.learn) { startLearn(ds.learn); }
  if (ds.unlearn) { delete MIDI.custom[ds.unlearn]; saveCustom(); buildMap(); renderMidiTable(); }
  if (ds.key) { const d = D[ds.key]; if (!WL) { toast('Keylock nicht verfügbar (Audio-Worklet konnte nicht geladen werden)'); return; } d.setKeylock(!d.keylock); }
  if (ds.lin || ds.lout || ds.lrel || ds.lhalf || ds.ldbl || ds.lauto || ds.lmv) {
    const n = ds.lin || ds.lout || ds.lrel || ds.lhalf || ds.ldbl || ds.lauto || (ds.lmv || '').split(':')[0], d = D[n];
    if (!d.buf || !d.item.bpm) return;
    if (!ds.lhalf && !ds.ldbl || d.loop) manualTransport(d);
    if (ds.lin) d.doLoopIn(); else if (ds.lout) d.doLoopOut(); else if (ds.lrel) d.exitOrReloop();
    else if (ds.lhalf) d.resizeLoop(.5); else if (ds.ldbl) d.resizeLoop(2); else if (ds.lauto) d.autoLoop(d.autoSize);
    else if (ds.lmv) d.moveLoop(+ds.lmv.split(':')[1]);
  }
  if (ds.hc) { const [n, i] = ds.hc.split(':'), d = D[n]; if (!d.buf) return; const c = d.cues();
    if (e.shiftKey) { d.delHotCue(+i); scheduleSave(); }
    else if (c[+i] == null) { d.setHotCue(+i); scheduleSave(); toast(`Hot Cue ${+i + 1} gesetzt`); }
    else { manualTransport(d); d.jumpHotCue(+i); } }
  if (b.id === 'qBtn') { quantize = !quantize; b.classList.toggle('on', quantize); toast('Quantize ' + (quantize ? 'an – Loops und Cues rasten auf den Beat' : 'aus')); }
  if (ds.jmp) { const [n, bt] = ds.jmp.split(':'), d = D[n]; if (!d.buf) return; manualTransport(d); d.seek(d.pos() + (+bt) * d.beatLen()); }
  if (ds.ld) { const [n, id] = ds.ld.split(':'); loadDeck(n, byId(+id)); }
  if (ds.qa) { const it = byId(+ds.qa); if (it && !queue.includes(it)) { queue.push(it); renderQueue(); toast('In Automix-Warteschlange: ' + it.title); } }
  if (ds.fav || ds.ban) { const it = byId(+(ds.fav || ds.ban)); if (it) { if (ds.fav) { it.fav = !it.fav; if (it.fav) it.ban = false; } else { it.ban = !it.ban; if (it.ban) { it.fav = false; queue = queue.filter(q => q !== it); refill(); renderQueue(); } }
    toast(ds.fav ? (it.fav ? '⭐ Party-Hit: ' : 'Kein Favorit mehr: ') + it.title : (it.ban ? '⛔ Wird nie automatisch gespielt: ' : 'Sperre aufgehoben: ') + it.title); scheduleSave(); renderLibSoon(); renderHist(); } }
  if (ds.qban) queueBan(+ds.qban);
  if (ds.qx) queueDel(+ds.qx);
  if (ds.qu) queueUp(+ds.qu);
  if (ds.wok) wishOk(+ds.wok);
  if (ds.wnx) wishNext(+ds.wnx);
  if (ds.wno) wishNo(+ds.wno);
});
document.addEventListener('contextmenu', e => { const b = e.target.closest('[data-hc]'); if (!b) return; e.preventDefault(); const [n, i] = b.dataset.hc.split(':'); D[n].delHotCue(+i); scheduleSave(); });
function queueDel(i) { const it = queue[i]; if (!it) return; queue.splice(i, 1); const w = wishOf.get(it.id); if (w) { w.state = 'verworfen'; w.note = 'vom DJ gestrichen'; wishOf.delete(it.id); renderWishes(); } refill(); renderQueue(); }
function queueBan(i) { const it = queue[i]; if (!it) return; it.ban = true; it.fav = false; toast('⛔ Wird nie automatisch gespielt: ' + it.title); queueDel(i); scheduleSave(); renderLibSoon(); }
function queueUp(i) { if (i > 0 && i < queue.length) { [queue[i - 1], queue[i]] = [queue[i], queue[i - 1]]; renderQueue(); } }
function wishOk(i) { const w = wishes[i]; if (!w) return; planWish(w, true); renderWishes(); renderQueue(); }
function wishNext(i) { const w = wishes[i], it = w && byId(w.id); if (!it) return; queue = queue.filter(q => q !== it); queue.unshift(it); wishOf.set(it.id, w); w.state = 'geplant'; w.note = 'als Nächstes (DJ)'; renderWishes(); renderQueue(); }
function wishNo(i) { const w = wishes[i]; if (!w) return; const it = byId(w.id); w.state = 'verworfen'; w.note = 'vom DJ verworfen'; if (it) { queue = queue.filter(q => q !== it); wishOf.delete(it.id); } renderWishes(); renderQueue(); }
$('#mixNow').onclick = () => {
  initAudio(); const cur = curDeck(); if (!cur || mix) return; const idle = D[other(cur.n)];
  if (!idle.buf) { toast('Erst einen Song auf das andere Deck laden'); return; }
  if (auto && queue[0] === idle.item) queue.shift();
  const p = planTransition(cur, idle, true, nextStyle, { base: targetEn(), bKnown: known(idle.item) ?? 50, recent: recentMixTypes(), genreJump: genreJump(cur.item, idle.item) }); nextStyle = 'auto'; commitMix(p); releaseTempo(idle.n); if (typeof releasePicks === 'function') releasePicks(); onTrackStarted(idle.item); renderQueue();
};
async function loadDeck(n, it) {
  const d = D[n]; if (!it) return; if (d.playing) { toast(`Deck ${n} spielt gerade – erst stoppen`); return; }
  if (auto) setAuto(false, 'Deck manuell geladen – Automix aus');
  try { await d.load(it); d.cue = null; renderDeck(n); renderLibSoon(); } catch (e) { toast('Datei nicht lesbar: ' + it.title); renderLibSoon(); }
}
function renderDeck(n) {
  const d = D[n], t = d.item;
  for (const k of ['#t', '#a']) $(k + n).setAttribute('translate', t ? 'no' : 'yes');   // Songtitel nie übersetzen
  $('#t' + n).textContent = t ? t.title : 'Kein Track'; $('#a' + n).textContent = t ? (t.artist || '') + (t.year ? ` · ${t.year}` : '') : 'Song aus der Bibliothek laden';
  $('#k' + n).textContent = t && t.key ? t.key : '—'; $('#e' + n).textContent = t && t.en ? 'E ' + t.en : 'E –';
  $('#c' + n).textContent = t && t.conf ? (t.conf >= 3 ? '♩ sicher' : '♩ unsicher') : '♩ –';
  if (typeof deckCover === 'function') deckCover(n);
}

/* ---------- Bibliothek: Laden, Speichern, Import ---------- */
const SAVE_KEYS = ['id', 'path', 'size', 'mtime', 'title', 'artist', 'year', 'genre', 'status', 'bpm', 'firstBeat', 'down', 'phr', 'nBars', 'introBars', 'outroBar', 'conf', 'key', 'en', 'dur', 'plays', 'last', 'cues', 'pop', 'popAt', 'fav', 'ban', 'av', 'bass', 'voc', 'rpt', 'bassIn', 'vocIn', 'chorus', 'dzg', 'tagV', 'album', 'dzc', 'edit'];
let saveT = 0;
function scheduleSave() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { if (!API.libSave) return; API.libSave(lib.map(it => { const o = {}; for (const k of SAVE_KEYS) if (it[k] !== undefined) o[k] = it[k]; if (o.status === 'analysiere') o.status = 'neu'; return o; })).catch(() => {}); }, 1500);
}
function addItem(o) { lib.push(o); libMap.set(o.id, o); pathMap.set(o.path, o); nid = Math.max(nid, o.id); }
const TAG_JUNK = { title: /^(track|titel|title|audio ?track|untitled|unbenannt|unknown|unbekannt(er)?( titel)?)\s*\d*$/i,
  artist: /^(artist|interpret|künstler|unknown( artist)?|unbekannte[rn]?( künstler| interpret)?|various( artists?)?|va|v\.a\.|n\/a|-)$/i,
  album: /^(title|album|unknown( album)?|unbekannt(es)?( album)?)$/i, genre: /^genre$/i };
const tagJunk = (k, v) => !v || !!(TAG_JUNK[k] && TAG_JUNK[k].test(String(v).trim()));
function mergeInfos(infos, st = { neu: 0, upd: 0, same: 0, cloud: 0, err: 0 }) {   // in die Bibliothek übernehmen, zählt neu/aktualisiert/unverändert
  for (const f of infos) {
    if (!f || !f.path) continue;
    if (f.cloud) { st.cloud = (st.cloud || 0) + 1; continue; }                 // nur in iCloud – erst laden lassen
    if (f.error) { st.err = (st.err || 0) + 1; continue; }                     // hing beim Lesen (Zeitlimit)
    if (REMOVED.has(f.path)) { st.removed = (st.removed || 0) + 1; continue; } // vom Nutzer entfernt
    const ex = pathMap.get(f.path), { nameOnly, ...g } = f;
    if (ex) { if (ex.size !== f.size || ex.mtime !== f.mtime) {
        for (const k of ['title', 'artist', 'year', 'genre', 'album']) if (!tagJunk(k, ex[k]) && (nameOnly || !g[k])) delete g[k];   // gute vorhandene Angaben nicht durch Dateinamen/leere Tags ersetzen
        if (ex.edit) for (const k in ex.edit) delete g[k];                     // ✏️ von Hand geändert – bleibt
        Object.assign(ex, g, { status: 'neu' }); st.upd++; } else st.same++; continue; }
    addItem({ ...g, id: nid + 1, status: 'neu', plays: 0 }); st.neu++;
  }
  return st;
}
function addInfos(infos) {
  const st = mergeInfos(infos), n = st.neu + st.upd;
  annotateAll(); toast(n ? `${n} Songs hinzugefügt – Analyse läuft im Hintergrund` : 'Keine neuen Songs gefunden');
  scheduleSave(); renderLibSoon(); kickAnalysis();
}
/* ---------- Ordner-Import mit Fortschritt: durchsuchen → nur neue/geänderte Dateien lesen → Bericht ---------- */
let IMP = null;                          // laufender Import { phase, stop }
const IMP_BATCH = 8;                     // kleine Pakete = flüssiger Fortschritt
function impShow(txt, frac) {
  const b = $('#impBox'); if (!b) return; b.hidden = !txt; $('#impTxt').textContent = txt || '';
  $('#impBar').style.width = frac == null ? '100%' : Math.round(frac * 100) + '%'; $('#impBar').classList.toggle('busy', frac == null);
  $('#impStop').hidden = !IMP;
}
if (API.onImportProgress) API.onImportProgress(p => { if (IMP && IMP.phase === 'scan' && !IMP.stop) impShow(`Ordner wird durchsucht … ${p.files || 0} Audiodateien in ${p.folders || 0} Ordnern`, null); });
async function importFolder() {
  if (!API.pickFolder || IMP) return;
  IMP = { phase: 'scan', stop: false };
  let r = null; try { r = await API.pickFolder(); } catch (e) { toast('Import fehlgeschlagen: ' + (e.message || e)); }
  if (!r || !r.report) { IMP = null; impShow(''); return; }                     // Dialog abgebrochen
  const files = Array.isArray(r) ? r : r.files, st = { neu: 0, upd: 0, same: 0, cloud: 0, err: 0 }, todo = [];
  for (const f of files) { const ex = pathMap.get(f.path);
    if (REMOVED.has(f.path)) st.removed = (st.removed || 0) + 1;              // vom Nutzer entfernt – nicht wieder aufnehmen
    else if (ex && ex.size === f.size && ex.mtime === f.mtime) st.same++;       // Unverändertes nicht neu lesen
    else if (f.cloud) st.cloud++;                                               // nur in iCloud: Lesen würde den Download erzwingen
    else todo.push(f); }
  IMP.phase = 'tags'; const t0 = Date.now();
  for (let i = 0; i < todo.length && !IMP.stop && !r.report.cancelled; i += IMP_BATCH) {
    const el = (Date.now() - t0) / 1000, eta = i > 16 && el > 5 ? ` · noch ca. ${Math.max(1, Math.ceil(el / i * (todo.length - i) / 60))} Min` : '';
    impShow(`Neue und geänderte Songs einlesen … ${i} von ${todo.length}` + eta + (st.same ? ` · ${st.same} unverändert` : '') + (st.cloud ? ` · ${st.cloud} nur in iCloud` : ''), todo.length ? i / todo.length : 1);
    const paths = todo.slice(i, i + IMP_BATCH).map(f => f.path);
    const infos = API.readInfos ? await API.readInfos(paths) : await Promise.all(paths.map(p => API.fileInfo(p)));
    mergeInfos(infos, st); if (i % (IMP_BATCH * 10) === 0) renderLibSoon();
  }
  const stopped = IMP.stop || r.report.cancelled; IMP = null;
  annotateAll(); scheduleSave(); renderLibSoon(); kickAnalysis();
  const sum = `${st.neu} neu · ${st.upd} aktualisiert · ${st.same} unverändert` + (st.cloud ? ` · ${st.cloud} nur in iCloud` : '') + (st.err ? ` · ${st.err} nicht lesbar` : '') + (st.removed ? ` · ${st.removed} entfernt (übersprungen)` : '');
  impShow((stopped ? 'Import abgebrochen: ' : 'Import fertig: ') + sum + (st.neu + st.upd ? ' – Analyse läuft im Hintergrund' : ''), 1);
  setTimeout(() => { if (!IMP) impShow(''); }, 12000);
  if (!stopped) importReport(r.report, st.neu + st.upd, st);
}
$('#impStop').onclick = () => { if (!IMP) return; IMP.stop = true; if (API.importCancel) API.importCancel(); impShow('Import wird abgebrochen …', null); };
$('#addFiles').onclick = async () => { if (!API.pickFiles) return; const f = await API.pickFiles(); addInfos(f);
  if (f.drm) importReport({ drm: f.drm, byExt: { m4p: f.drm }, folders: 0, other: 0, unreadableCount: 0 }, f.length); };
$('#addFolder').onclick = importFolder;
function importReport(rep, n, st) {
  const ext = Object.entries(rep.byExt || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v}× .${k}`).join(', ');
  let msg = `Import-Bericht\n\n${n} Audiodateien übernommen` + (rep.folders ? ` aus ${rep.folders} Ordnern (inkl. Unterordnern).` : '.')
    + (st ? `\n${st.neu} neu · ${st.upd} aktualisiert · ${st.same} unverändert` : '') + (ext ? `\nGefunden: ${ext}` : '');
  if (st && st.cloud) msg += `\n\n☁ ${st.cloud} Dateien liegen nur in iCloud (nicht auf diesem Rechner) und wurden übersprungen.\nAbhilfe: im Finder den Musikordner rechtsklicken → „Jetzt laden“ (oder in den iCloud-Einstellungen „Mac-Speicher optimieren“ ausschalten), warten bis alles geladen ist, dann erneut importieren – Unverändertes wird übersprungen.`;
  if (st && st.err) msg += `\n\n⚠ ${st.err} Dateien reagierten nicht (Zeitlimit) und wurden übersprungen.`;
  if (rep.drm) msg += `\n\n⚠ ${rep.drm} Dateien im Format .m4p übersprungen: Das sind kopiergeschützte Apple-Music-Dateien (DRM). Sie lassen sich nur in der Musik-App abspielen – keine DJ-Software kann sie analysieren oder mixen.\n\nNutzbar sind DRM-freie Dateien: im iTunes Store gekaufte Songs (.m4a), MP3s (z. B. Amazon, Beatport, Bandcamp) oder eigene CDs.`;
  if (rep.unreadableCount) msg += `\n\n⚠ ${rep.unreadableCount} Ordner nicht lesbar (fehlende Berechtigung), z. B.:\n${(rep.unreadable || []).join('\n')}\n\nAbhilfe: Systemeinstellungen → Datenschutz & Sicherheit → Dateien und Ordner (bzw. Festplattenvollzugriff) → „Terminal“ erlauben.`;
  if (rep.other && !rep.drm && !n) msg += `\n\nKeine unterstützten Audiodateien gefunden (MP3, M4A, AAC, WAV, FLAC, OGG, AIFF).`;
  alert(tx(msg));
}
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', async e => {
  e.preventDefault(); if (!API.pathFor || !API.fileInfo) return;
  const infos = []; for (const f of e.dataTransfer.files) { const p = API.pathFor(f); if (p) infos.push(await API.fileInfo(p)); }
  addInfos(infos);
});

/* ---------- Hintergrund-Analyse (2 Web Worker) ---------- */
const AN_PAR = 2, workers = [], wJobs = new Map(); let wSeq = 0, useWorker = true, anBusy = 0, anT0 = 0, anDone0 = 0, anReady = false;
function getWorker(i) {
  if (workers[i] === undefined) {
    try { const w = new Worker('analyzer.js'); w.onmessage = e => { const j = wJobs.get(e.data.id); if (j) { wJobs.delete(e.data.id); clearTimeout(j.to); e.data.ok ? j.res(e.data.res) : j.rej(e.data.err); } };
      w.onerror = ev => { ev.preventDefault && ev.preventDefault(); useWorker = false; for (const [id, j] of wJobs) { wJobs.delete(id); clearTimeout(j.to); j.fallback(); } }; workers[i] = w; }
    catch (e) { workers[i] = null; }
  }
  return workers[i];
}
function runAnalysis(mono, sr, slot) {
  const w = useWorker ? getWorker(slot) : null;
  if (!w) return new Promise(r => setTimeout(() => r(analyze(mono, sr)), 0));
  return new Promise((res, rej) => {
    const id = ++wSeq, fallback = () => { try { res(analyze(mono, sr)); } catch (e) { rej(e); } };
    const to = setTimeout(() => { if (wJobs.has(id)) { wJobs.delete(id); useWorker = false; fallback(); } }, 90000);
    wJobs.set(id, { res, rej, to, fallback }); w.postMessage({ id, data: mono, sr });
  });
}
async function testWorker() {
  const x = new Float32Array(12000 * 3); for (let i = 0; i < x.length; i++) x[i] = Math.sin(i / 7) * ((i % 6000) < 300 ? 1 : .1);
  try { await Promise.race([runAnalysis(x, 12000, 0), new Promise((_, rej) => setTimeout(() => rej('timeout'), 5000))]); }
  catch (e) { useWorker = false; console.warn('Worker nicht verfügbar – Analyse im Hauptprozess', e); }
}
function monoDown(buf, f) {
  const c0 = buf.getChannelData(0), c1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : c0, n = Math.floor(c0.length / f), x = new Float32Array(n);
  for (let i = 0, k = 0; i < n; i++) { let s = 0; for (let j = 0; j < f; j++, k++) s += c0[k] + c1[k]; x[i] = s / (2 * f); }
  return x;
}
const ANALYSIS_VERSION = 2;                 // 2 = mit Struktur (Bass, Gesang, Refrain) für Mix-Punkte
async function analyzeItem(it, slot, upgrade) {
  try {
    const buf = await ctx.decodeAudioData(await API.readFile(it.path));
    const f = Math.max(1, Math.round(buf.sampleRate / 11025));
    const res = await runAnalysis(monoDown(buf, f), buf.sampleRate / f, slot);
    if (upgrade && (D.A.item === it || D.B.item === it)) return;           // läuft gerade: Beatgrid nicht während des Spielens ändern
    Object.assign(it, res, { status: 'ok' });
  } catch (e) { if (upgrade) { it.av = ANALYSIS_VERSION; it.err = String(e && e.message || e); return; } it.status = 'fehler'; it.err = String(e && e.message || e); console.warn('Analyse fehlgeschlagen', it.path, e); }
  finally { it._busy = false; }
}
function kickAnalysis() {
  initAudio(); if (!anReady) return;
  while (anBusy < AN_PAR) {
    if (mix) { setTimeout(kickAnalysis, 3000); break; }                         // während eines Übergangs keine Last
    let it = lib.find(x => x.status === 'neu'), upgrade = false;
    if (!it) { it = lib.find(x => x.status === 'ok' && (x.av || 1) < ANALYSIS_VERSION && !x._busy && D.A.item !== x && D.B.item !== x && queue[0] !== x); upgrade = true; }   // Nachanalyse (Struktur)
    if (!it) break;
    if (!anT0) { anT0 = Date.now(); anDone0 = lib.filter(x => x.status === 'ok' && (x.av || 1) >= ANALYSIS_VERSION).length; }
    if (upgrade) it._busy = true; else it.status = 'analysiere'; const slot = (anBusy++) % AN_PAR;
    analyzeItem(it, slot, upgrade).finally(() => { anBusy--; updAnal(); scheduleSave(); renderLibSoon(); kickAnalysis(); });
  }
  updAnal();
}
function updAnal() {
  const tot = lib.length, ok = lib.filter(x => x.status === 'ok').length, upg = lib.filter(x => x.status === 'ok' && (x.av || 1) < ANALYSIS_VERSION).length;
  const todo = lib.filter(x => x.status === 'neu' || x.status === 'analysiere').length + upg;
  $('#analBar').style.width = tot ? (100 * (tot - todo) / tot) + '%' : '0';
  let txt = tot ? `${ok} / ${tot} analysiert` + (upg ? ` · Struktur-Analyse: ${upg} offen` : '') : 'Bibliothek leer';
  if (todo && anT0) { const done = lib.filter(x => x.status === 'ok' && (x.av || 1) >= ANALYSIS_VERSION).length - anDone0, el = (Date.now() - anT0) / 1000; if (done > 2) txt += ` · noch ca. ${Math.ceil(todo * el / done / 60)} Min`; }
  if (!todo) anT0 = 0;
  const bad = lib.filter(x => x.status === 'fehler' || x.status === 'fehlt');
  if (tot && !todo) txt = `✓ ${ok} Songs` + (bad.length ? ` · ${bad.length} nicht analysierbar` : '');   // fertig: Balken weg, nur kurze Info
  const at = $('#analTxt'); at.textContent = txt; $('#anal').classList.toggle('done', !!tot && !todo); $('#anal').classList.toggle('bad', !todo && bad.length > 0);
  at.title = bad.length ? tx('Klicken: nicht analysierbare Songs in der Bibliothek oben anzeigen') + '\n' + bad.slice(0, 8).map(t => `• ${t.title}${t.err ? ' – ' + t.err : ''}`).join('\n') : '';
}
$('#analTxt').addEventListener('click', () => {            // nicht analysierbare Songs nach oben sortieren
  if (!$('#anal').classList.contains('bad')) return; sortBy = { k: 'status', dir: 1 }; $('#q').value = ''; $('.side>button[data-v=lib]').click(); renderLib();
});

/* ---------- Tabellen ---------- */
let libT = 0;
function renderLibSoon() { if (libT) return; libT = setTimeout(() => { libT = 0; renderLib(); pushLibGuests(); renderRep(); renderGenres(); }, 600); }
function statusChip(t) {
  if (t.status === 'ok') { if (history.some(h => h.id === t.id)) return '<span class="chip mu">gespielt</span>'; return t.conf < 3 ? '<span class="chip wa" title="Kein klarer Beat – Übergang per Echo-Out">Beat unsicher</span>' : '<span class="chip ok">✓</span>'; }
  return { neu: '<span class="chip mu">wartet</span>', analysiere: '<span class="chip wa">analysiere…</span>', fehler: `<span class="chip er" title="${esc(t.err || '')}">Fehler</span>`, fehlt: '<span class="chip er">Datei fehlt</span>' }[t.status] || '';
}
const th = (k, l) => `<th data-sort="${k}">${l}${sortBy.k === k ? (sortBy.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`;
function renderLib() {
  const w = $('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean), bf = typeof brFilter === 'function' ? brFilter() : null;   // 📁 Baum links filtert zusätzlich
  const L = lib.filter(t => (!bf || bf(t)) && (!w.length || w.every(x => `${t.title} ${t.artist || ''} ${t.bpm ? Math.round(t.bpm) : ''} ${t.key || ''} ${t.genre || ''} ${t.year || ''}`.toLowerCase().includes(x))));
  const k = sortBy.k, dir = sortBy.dir, val = (t, k) => k === 'gfam' ? (genreFamily(t) === 'other' ? '' : GENRE_LABEL[genreFamily(t)]) : k === 'pop' ? known(t) : t[k];
  L.sort((a, b) => { const x = val(a, k) ?? '', y = val(b, k) ?? ''; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'de')) * dir; });
  libView = L.slice(0, 4000).map(t => t.id);
  // Spalten in der gewünschten Reihenfolge: Titel, Interpret, BPM, Länge, Genre, Jahr, Energie, Bekanntheit, Key, ⭐/⛔, Status
  const COLS = [
    [null, '', t => `<td class="cov"><div class="lcov" data-cid="${t.id}"></div></td>`],
    ['title', 'Titel', t => `<td><span translate="no">${esc(t.title)}</span>${versionOf(t) ? ` <span class="chip mu" title="Keine Originalversion – Automix spielt sie nur mit ⭐ oder als Wunsch">${esc(versionOf(t))}</span>` : ''}</td>`],
    ['artist', 'Interpret', t => `<td><span translate="no">${esc(t.artist || '')}</span></td>`],
    ['bpm', 'BPM', t => `<td class="num">${t.bpm ? t.bpm.toFixed(1) : ''}</td>`],
    ['dur', 'Länge', t => `<td class="num">${t.dur ? fmt(t.dur) : ''}</td>`],
    ['gfam', 'Genre', t => `<td title="${esc([t.genre, t.dzg].filter(Boolean).join(' · '))}">${genreFamily(t) === 'other' ? '<span class="hint">–</span>' : GENRE_LABEL[genreFamily(t)]}</td>`],
    ['year', 'Jahr', t => `<td class="num">${t.year || ''}</td>`],
    ['en', 'Energie', t => `<td>${t.en ? `<span class="en"><i style="width:${t.en * 10}%"></i></span>` : ''}</td>`],
    ['pop', 'Bekanntheit', t => `<td>${popCell(t)}</td>`],
    ['key', 'Key', t => `<td>${t.key || ''}</td>`],
    [null, '', t => `<td class="act"><button data-fav="${t.id}" class="mk${t.fav ? ' on' : ''}" title="⭐ Party-Hit: bevorzugt spielen">⭐</button><button data-ban="${t.id}" class="mk${t.ban ? ' on' : ''}" title="⛔ nie automatisch spielen">⛔</button></td>`],
    ['status', 'Status', t => `<td>${statusChip(t)}</td>`]];
  const rows = L.slice(0, 4000).map(t => `<tr draggable="true" data-id="${t.id}" class="${D.A.item === t ? 'playA' : D.B.item === t ? 'playB' : ''}${t.status !== 'ok' ? ' dim' : ''}${selSet.has(t.id) || t.id === selId ? ' sel' : ''}">
    <td class="act">${t.status === 'ok' ? `<button data-ld="A:${t.id}">A</button> <button data-ld="B:${t.id}">B</button> <button data-qa="${t.id}">＋</button>` : ''}</td>${COLS.map(c => c[2](t)).join('')}</tr>`).join('');
  $('#libTbl').innerHTML = `<table><thead><tr><th style="width:96px"></th>${COLS.map(c => c[0] ? th(c[0], c[1]) : '<th></th>').join('')}</tr></thead><tbody>${rows}</tbody></table>`
    + (lib.length ? '' : '<div class="hint" style="padding:20px">Noch keine Songs – „＋ Ordner“ wählen oder Dateien hierher ziehen. Die Analyse (BPM, Beatgrid, Tonart, Intro/Outro) läuft automatisch im Hintergrund.</div>');
  $('#nLib').textContent = lib.length;
  if (typeof libCovers === 'function') libCovers();
  if (typeof brRender === 'function') brRender();
}
$('#q').addEventListener('input', renderLibSoon);
$('#libTbl').addEventListener('click', e => { const h = e.target.closest('th[data-sort]'); if (!h) return; const k = h.dataset.sort; sortBy = { k, dir: sortBy.k === k ? -sortBy.dir : 1 }; renderLib(); });
let selId = null, libView = [], selAnchor = null;
const selSet = new Set();                 // Mehrfachauswahl in der Bibliothek (Cmd/Strg-Klick, Shift-Klick)
function selItem() { return selId != null ? byId(selId) : null; }
function moveSel(n) {
  if (!$('#v-lib').classList.contains('act')) $('.side>button[data-v=lib]').click();
  if (!libView.length) return; let i = libView.indexOf(selId); i = clamp((i < 0 ? -1 : i) + n, 0, libView.length - 1); selId = libView[i]; selSet.clear(); selSet.add(selId); selAnchor = selId;
  $$('#libTbl tr.sel').forEach(r => r.classList.remove('sel')); const tr = $(`#libTbl tr[data-id="${selId}"]`); if (tr) { tr.classList.add('sel'); tr.scrollIntoView({ block: 'nearest' }); }
}
function libSelect(id, e) {               // Klick = eins, Cmd/Strg = dazu/weg, Shift = Bereich
  if (e && (e.metaKey || e.ctrlKey)) { selSet.has(id) ? selSet.delete(id) : selSet.add(id); selAnchor = id; }
  else if (e && e.shiftKey && selAnchor != null) { const a = libView.indexOf(selAnchor), b = libView.indexOf(id); if (a >= 0 && b >= 0) { selSet.clear(); for (let i = Math.min(a, b); i <= Math.max(a, b); i++) selSet.add(libView[i]); } }
  else { selSet.clear(); selSet.add(id); selAnchor = id; }
  selId = id; $$('#libTbl tr[data-id]').forEach(r => r.classList.toggle('sel', selSet.has(+r.dataset.id)));
}
$('#libTbl').addEventListener('click', e => { const tr = e.target.closest('tr[data-id]'); if (!tr || e.target.closest('button')) return; libSelect(+tr.dataset.id, e); });
/* ---------- Songs aus der Bibliothek entfernen (Datei bleibt auf der Festplatte) ---------- */
const REMOVED = new Map();               // Pfad → gespeicherter Eintrag (für „wiederherstellen“; erneuter Import überspringt ihn)
try { for (const o of JSON.parse(localStorage.getItem('abidj-removed') || '[]')) if (o && o.path) REMOVED.set(o.path, o); } catch (e) {}
function saveRemoved() { try { localStorage.setItem('abidj-removed', JSON.stringify([...REMOVED.values()])); } catch (e) {} renderRemovedInfo(); }
function renderRemovedInfo() { const b = $('#restoreBtn'); if (b) { b.disabled = !REMOVED.size; b.textContent = tx(`Entfernte Songs wiederherstellen (${REMOVED.size})`); } }
function dropItems(items, remember) {    // aus Bibliothek, Warteschlange und Wünschen nehmen
  const ids = new Set(items.map(t => t.id));
  for (const t of items) { if (remember) { const o = {}; for (const k of SAVE_KEYS) if (t[k] !== undefined) o[k] = t[k]; REMOVED.set(t.path, o); } libMap.delete(t.id); pathMap.delete(t.path); selSet.delete(t.id); }
  lib = lib.filter(t => !ids.has(t.id)); queue = queue.filter(t => !ids.has(t.id));
  for (const w of wishes) if (ids.has(w.id) && w.state !== 'gespielt') { w.state = 'verworfen'; w.note = 'aus der Bibliothek entfernt'; wishOf.delete(w.id); }
  if (selId != null && ids.has(selId)) selId = null;
  if (remember) saveRemoved();
  if (auto) refill(); scheduleSave(); renderLib(); renderQueue(); renderWishes(); renderGenres(); renderRep(); pushLibGuests(); pushNow();
}
function removeSongs(ids) {
  const items = [...new Set(ids)].map(byId).filter(Boolean), busy = items.filter(t => D.A.item === t || D.B.item === t), del = items.filter(t => !busy.includes(t));
  if (busy.length) toast(`${busy.length} Song(s) liegen auf einem Deck und bleiben in der Bibliothek`);
  if (!del.length) return 0;
  const what = del.length === 1 ? `„${del[0].title}“` : `${del.length} Songs`;
  if (!confirm(tx(`${what} aus der Bibliothek entfernen?`) + '\n\n' + tx('Die Dateien bleiben auf der Festplatte. Beim nächsten Import werden sie übersprungen; unter ⚙ Setup lassen sie sich wiederherstellen.'))) return 0;
  dropItems(del, true); toast(`${del.length} Song(s) aus der Bibliothek entfernt`); return del.length;
}
function restoreRemoved() {
  if (!REMOVED.size) return; let n = 0;
  for (const o of REMOVED.values()) if (!pathMap.has(o.path)) { addItem({ ...o, id: nid + 1 }); n++; }
  REMOVED.clear(); saveRemoved(); annotateAll(); scheduleSave(); renderLibSoon(); kickAnalysis(); toast(`${n} Song(s) wiederhergestellt`);
}
async function cleanMissing() {          // Einträge, deren Datei nicht mehr existiert
  if (!API.fileExists) return; const b = $('#cleanBtn'); if (b) b.disabled = true; const gone = [];
  for (let i = 0; i < lib.length; i++) { const t = lib[i]; if (D.A.item === t || D.B.item === t) continue; if (!(await API.fileExists(t.path))) gone.push(t);
    if (i % 200 === 0) { toast(`Prüfe Dateien … ${i} von ${lib.length}`); await new Promise(r => setTimeout(r, 0)); } }
  if (b) b.disabled = false;
  if (!gone.length) { toast('Alle Dateien vorhanden – nichts aufzuräumen'); return 0; }
  if (!confirm(tx(`${gone.length} Einträge ohne Datei gefunden (gelöscht oder verschoben). Aus der Bibliothek entfernen?`))) return 0;
  dropItems(gone, false); toast(`${gone.length} Einträge ohne Datei entfernt`); return gone.length;
}
document.addEventListener('keydown', e => {
  if ((e.key !== 'Delete' && e.key !== 'Backspace') || !$('#v-lib').classList.contains('act') || !selSet.size) return;
  const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  e.preventDefault(); removeSongs([...selSet]);
});
/* ---------- ✏️ Titel, Interpret, Jahr, Genre bearbeiten – nur in der LazyDJ-Bibliothek, die Musikdatei bleibt unverändert ---------- */
const EDIT_KEYS = ['title', 'artist', 'year', 'genre'];
function editSongs(items, ch) {          // ch: Feld → neuer Wert; fehlt = unverändert, '' = löschen (Titel nie leer). Gibt die geänderten Songs zurück
  const out = [];
  for (const t of items) { if (!t) continue; let any = false, who = false;
    for (const k of EDIT_KEYS) { if (ch[k] === undefined || ch[k] === null) continue; let v = String(ch[k]).replace(/\s+/g, ' ').trim().slice(0, 200);
      if (k === 'title' && !v) continue;
      if (k === 'year') { if (v && !/^(19|20)\d\d$/.test(v)) continue; v = v ? +v : ''; }
      if (String(t[k] ?? '') === String(v)) continue;
      if (v === '') delete t[k]; else t[k] = v;
      t.edit = { ...(t.edit || {}), [k]: 1 }; any = true; if (k === 'title' || k === 'artist') who = true; }
    if (!any) continue; t._wk = null; t._vo = null; t._gf = null;
    if (who) { t.pop = null; delete t.popAt; delete t.dzg; delete t.dzc; t._recheck = 1; }   // Bekanntheit, Deezer-Genre und Cover neu suchen
    out.push(t);
  }
  if (out.length) { annotateAll(); scheduleSave(); renderLibSoon(); renderQueue(); for (const n of ['A', 'B']) if (D[n].item && out.includes(D[n].item)) renderDeck(n);
    if (typeof renderPlaylistView === 'function') renderPlaylistView(); if (typeof amvRetitle === 'function') amvRetitle(out); }
  return out;
}
async function editRecheck(items) {      // nach Titel-/Interpret-Änderung: Deezer neu fragen (nur Interpret + Titel) und Cover neu laden
  for (const t of items) { if (!t._recheck) continue; delete t._recheck;
    if (API.coverDrop) await API.coverDrop(t.path).catch(() => {});
    if (typeof COVERS !== 'undefined') COVERS.delete(t.id);
    if (API.popLookup && (typeof dzCoverOn !== 'function' || dzCoverOn())) { const r = await API.popLookup(t.artist || '', t.title).catch(() => null);
      if (r && r.found) { t.pop = r.pop; t.dzg = r.dzGenre || ''; t.dzc = r.cover || ''; t._gf = null; }
      else if (r && !r.error) { t.dzg = ''; t.dzc = ''; }
      if (r && !r.error) t.popAt = Date.now(); }
    for (const n of ['A', 'B']) if (D[n].item === t) renderDeck(n);
    if (typeof amvRetitle === 'function') amvRetitle([t]);
  }
  scheduleSave(); renderLibSoon();
}
function editDialog(items) {
  items = (items || []).filter(Boolean); if (!items.length || $('.edlg')) return;
  const one = items.length === 1, same = k => { const v = String(items[0][k] ?? ''); return items.every(t => String(t[k] ?? '') === v) ? v : null; };
  const bg = document.createElement('div'); bg.className = 'edlg';
  const box = document.createElement('form'); box.className = 'edbox';
  const h = document.createElement('h3'); h.textContent = tx(one ? '✏️ Song bearbeiten' : `✏️ ${items.length} Songs bearbeiten`); box.append(h);
  if (one) { const p = document.createElement('div'); p.className = 'hint edpath'; p.setAttribute('translate', 'no'); p.textContent = String(items[0].path || '').split(/[\\/]/).pop(); p.title = items[0].path || ''; box.append(p); }
  const F = {};
  for (const [k, label] of [['title', 'Titel'], ['artist', 'Interpret'], ['year', 'Jahr'], ['genre', 'Genre']]) {
    if (k === 'title' && !one) continue;
    const l = document.createElement('label'), s = document.createElement('span'), i = document.createElement('input');
    s.textContent = tx(label); i.setAttribute('translate', 'no'); i.name = k; const v = same(k); i.value = v ?? '';
    if (v === null) i.placeholder = tx('unterschiedlich – bleibt so'); if (k === 'year') { i.inputMode = 'numeric'; i.maxLength = 4; i.placeholder = i.placeholder || '1986'; }
    F[k] = { i, orig: i.value }; l.append(s, i); box.append(l);
  }
  const note = document.createElement('div'); note.className = 'hint'; note.textContent = tx('Wird nur in LazyDJ gespeichert – die Musikdatei bleibt unverändert. „Tags & Genre neu einlesen“ überschreibt deine Änderung nicht.'); box.append(note);
  const bar = document.createElement('div'); bar.className = 'edbar';
  const no = document.createElement('button'); no.type = 'button'; no.textContent = tx('Abbrechen');
  const ok = document.createElement('button'); ok.type = 'submit'; ok.className = 'pri'; ok.textContent = tx('Speichern'); bar.append(no, ok); box.append(bar);
  const close = () => { bg.remove(); document.removeEventListener('keydown', esc, true); };
  const esc = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
  no.onclick = close; bg.addEventListener('mousedown', e => { if (e.target === bg) close(); }); document.addEventListener('keydown', esc, true);
  box.onsubmit = e => { e.preventDefault(); const ch = {};
    for (const k in F) if (F[k].i.value.trim() !== F[k].orig.trim()) ch[k] = F[k].i.value;
    if (ch.year && !/^(19|20)\d\d$/.test(ch.year.trim())) { toast('Jahr bitte vierstellig, z. B. 1986'); F.year.i.focus(); return; }
    if (one && ch.title !== undefined && !ch.title.trim()) { toast('Der Titel darf nicht leer sein'); F.title.i.focus(); return; }
    close(); const done = editSongs(items, ch);
    toast(done.length ? `${done.length} Song(s) geändert` : 'Nichts geändert'); if (done.length) editRecheck(done); };
  bg.append(box); document.body.append(bg); const f0 = F.title || F.artist; f0.i.focus(); if (f0.i.select) f0.i.select();
}
document.addEventListener('keydown', e => {   // F2 = Auswahl bearbeiten
  if (e.key !== 'F2' || !$('#v-lib').classList.contains('act') || !selSet.size) return;
  const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  e.preventDefault(); editDialog([...selSet].map(byId));
});
let libMenu = null;
$('#libTbl').addEventListener('contextmenu', e => {
  const tr = e.target.closest('tr[data-id]'); if (!tr) return; e.preventDefault(); const id = +tr.dataset.id; if (!selSet.has(id)) libSelect(id);
  if (!libMenu) { libMenu = document.createElement('div'); libMenu.className = 'ctxmenu'; document.body.append(libMenu); document.addEventListener('click', () => { libMenu.hidden = true; }); }
  libMenu.textContent = ''; const n = selSet.size;
  const item = (label, fn) => { const b = document.createElement('button'); b.textContent = tx(label); b.onclick = ev => { ev.stopPropagation(); libMenu.hidden = true; fn(); }; libMenu.append(b); };
  const one = byId(id);
  if (n === 1 && one && one.status === 'ok') { item('Auf Deck A laden', () => loadDeck('A', one)); item('Auf Deck B laden', () => loadDeck('B', one)); item('In die Automix-Liste', () => { if (!queue.includes(one)) { queue.push(one); renderQueue(); } }); }
  if (typeof PLS !== 'undefined') { const songs = () => [...selSet].map(byId).filter(Boolean);
    for (const p of PLS.lists) item(`📋 Zu „${p.name}“ hinzufügen`, () => plAdd(p.id, songs()));
    item('📋 Neue Playlist mit Auswahl', () => { const p = plCreate('', songs().map(t => t.path)); plOpen(p.id); toast(`Playlist „${p.name}“ angelegt`); }); }
  item(n > 1 ? `✏️ ${n} Songs bearbeiten …` : '✏️ Titel/Interpret bearbeiten …', () => editDialog([...selSet].map(byId)));
  item(n > 1 ? `🗑 ${n} Songs aus Bibliothek entfernen` : '🗑 Aus Bibliothek entfernen', () => removeSongs([...selSet]));
  libMenu.style.left = Math.min(e.clientX, innerWidth - 240) + 'px'; libMenu.style.top = Math.min(e.clientY, innerHeight - 40 - libMenu.children.length * 32) + 'px'; libMenu.hidden = false;
});
$('#libTbl').addEventListener('dblclick', e => { const tr = e.target.closest('tr[data-id]'); if (!tr) return; const it = byId(+tr.dataset.id); if (!it || it.status !== 'ok') return;
  loadDeck(!D.A.playing && (D.B.playing || !D.A.item) ? 'A' : !D.B.playing ? 'B' : 'A', it); });

function renderQueue() {
  const cur = curDeck(); let prev = cur && cur.item, h = '';
  queue.forEach((t, i) => {
    const tt = prev ? chooseTransition(prev, t, prev.bpm, { base: targetEn(), bKnown: known(t) ?? 50 }).label : '', w = wishOf.get(t.id);
    const tags = `<span class="chip mu" title="${esc(t.genre || t.dzg || '')}">${GENRE_LABEL[genreFamily(t)]}</span> ${t._breather ? '<span class="chip wa" title="Atempause">☕</span> ' : ''}${t.rep && t.rep.mitsingen ? '<span class="chip ok" title="Mitsing-Song">🎤</span> ' : ''}${songGroup(t) ? `<span class="chip mu">${groupLabel(songGroup(t))}</span>` : ''}`;
    h += `<tr><td class="num">${i + 1}</td><td><span translate="no">${esc(t.title)}</span> ${tags}</td><td><span translate="no">${esc(t.artist || '')}</span></td><td class="num">${t.bpm ? t.bpm.toFixed(1) : ''}</td><td>${t.key || ''}</td>
      <td><span class="en"><i style="width:${(t.en || 0) * 10}%"></i></span></td><td class="tnote">${esc(tt)}</td><td>${w ? '📱 ' + esc(w.names.slice(0, 2).join(', ')) : ''}</td>
      <td class="act"><button data-qu="${i}" title="nach oben">↑</button> <button data-qx="${i}" title="nur diesmal streichen">✕</button> <button data-qban="${i}" title="⛔ nie wieder automatisch">⛔</button></td></tr>`;
    prev = t;
  });
  $('#qTbl').innerHTML = `<table><thead><tr><th>#</th><th>Titel</th><th>Interpret</th><th>BPM</th><th>Key</th><th>Energie</th><th>Übergang</th><th>Wunsch</th><th></th></tr></thead><tbody>${h}</tbody></table>`
    + (queue.length ? '' : `<div class="hint" style="padding:16px">${auto ? 'Keine analysierten Songs verfügbar.' : 'AUTOMIX einschalten – die App plant die Songs selbst. Mit ＋ in der Bibliothek kannst du Songs vormerken.'}</div>`);
  $('#nQ').textContent = queue.length;
  const pts = queue.map((t, i) => `${queue.length > 1 ? i / (queue.length - 1) * 590 + 5 : 300},${56 - (t.en || 5) * 5}`).join(' ');
  const tg = 56 - targetEn() * 5;
  $('#curve').innerHTML = `<line x1="0" x2="600" y1="${tg}" y2="${tg}" stroke="#3ddc84" stroke-dasharray="4 4" opacity=".5"/>` + (pts ? `<polyline points="${pts}" fill="none" stroke="#ff8a1f" stroke-width="2"/>` : '');
  pushNow();
}
$('#refill').onclick = () => { queue = queue.filter(q => wishOf.has(q.id)); const a = auto; auto = true; refill(); auto = a; renderQueue(); };
$('#qClear').onclick = () => { queue = []; renderQueue(); };
$('#birth').onchange = () => { try { localStorage.setItem('abidj-birth', $('#birth').value); } catch (e) {} if (auto) { queue = queue.filter(q => wishOf.has(q.id)); refill(); } renderQueue(); renderRep(); };
/* ---------- 🎯 Repertoire: was fehlt noch? ---------- */
function repRows() {
  const have = new Set(lib.filter(t => t.rep).map(t => matchRep(t))), [k0, k1] = kernRange(), f = $('#repFilter').value;
  return REP.map(r => ({ r, ok: have.has(r), kern: r.jahr >= k0 && r.jahr <= k1 }))
    .filter(x => f === 'all' || (f === 'have' ? x.ok : !x.ok && (f === 'miss' || x.kern)))
    .sort((a, b) => (b.kern - a.kern) || (a.r.jahr - b.r.jahr));
}
function renderRep() {
  if (!$('#repTbl')) return;
  const L = repRows(), [k0, k1] = kernRange(), miss = REP.filter(r => r.jahr >= k0 && r.jahr <= k1 && !lib.some(t => t.rep && matchRep(t) === r)).length;
  $('#nRep').textContent = miss; $('#repInfo').textContent = REP.length ? `${REP.length} Songs im Repertoire · Kern-Ära ${k0}–${k1} · davon fehlen ${miss}` : 'Repertoire nicht geladen';
  const RL = { empfang: 'Empfang', warmup: 'Warm-up', floorfiller: 'Floorfiller', peak: 'Peak', hymne: 'Hymne', pause: 'Atempause', abschluss: 'Abschluss' };
  $('#repTbl').innerHTML = `<table><thead><tr><th>Jahr</th><th>Interpret</th><th>Titel</th><th>Rolle</th><th>Energie</th><th>🎤</th><th>Status</th></tr></thead><tbody>${L.map(({ r, ok, kern }) =>
    `<tr class="${ok ? '' : 'dim'}"><td class="num">${r.jahr || ''}</td><td><span translate="no">${esc(r.interpret)}</span></td><td><span translate="no">${esc(r.titel)}</span></td><td>${RL[r.rolle] || esc(r.rolle)}</td><td><span class="en"><i style="width:${(r.energie || 0) * 10}%"></i></span></td><td>${r.mitsingen ? '🎤' : ''}</td>
     <td>${ok ? '<span class="chip ok">vorhanden</span>' : `<span class="chip ${kern ? 'wa' : 'mu'}">fehlt${kern ? ' · Kern-Ära' : ''}</span>`}</td></tr>`).join('')}</tbody></table>`;
}
$('#repFilter').onchange = renderRep;
$('#repCopy').onclick = async () => { const txt = repRows().filter(x => !x.ok).map(x => `${x.r.interpret} – ${x.r.titel} (${x.r.jahr})`).join('\n'); try { await copyText(txt); toast('Einkaufsliste kopiert (' + txt.split('\n').filter(Boolean).length + ' Songs)'); } catch (e) { toast('Kopieren nicht möglich'); } };
$('#mood').onchange = () => { if (auto) { queue = queue.filter(q => wishOf.has(q.id)); refill(); } renderQueue(); };

function renderHist() {
  $('#hTbl').innerHTML = `<div class="tools"><button id="logExport">📄 Set-Protokoll exportieren</button><button id="logOpen">📂 Gespeicherte Protokolle</button><span class="hint">wird bei jedem Songwechsel automatisch gesichert</span></div>
    <table><thead><tr><th>Zeit</th><th>Titel</th><th>Interpret</th><th>Gespielt</th><th title="Tanzflächen-Wert (Webcam, experimentell)">🕺</th><th>Übergang</th><th>Bekanntheit</th><th>Wunsch</th><th></th></tr></thead><tbody>${history.map((h, i) => ({ h, i })).reverse().map(({ h, i }) => { const t = byId(h.id) || {};
    return `<tr><td class="num">${hhmm(h.t)}</td><td><span translate="no">${esc(t.title)}</span></td><td><span translate="no">${esc(t.artist || '')}</span></td><td class="num">${h.played ? fmt(h.played) : '…'}</td><td class="num">${h.floor != null ? h.floor : ''}</td><td class="hint">${esc(h.mix || '')}</td><td>${popCell(t)}</td><td>${h.wish ? '📱' : ''}</td>
      <td class="act"><button data-ban="${t.id}" class="mk${t.ban ? ' on' : ''}" title="⛔ nie wieder automatisch">⛔</button></td></tr>`; }).join('')}</tbody></table>`;
  $('#logExport').onclick = exportLog; $('#logOpen').onclick = () => API.openLogs && API.openLogs();
  $('#nH').textContent = history.length;
}
$$('.side>button').forEach(b => b.onclick = () => { $$('.plitem.act').forEach(x => x.classList.remove('act')); $$('.side>button').forEach(x => x.classList.toggle('act', x === b)); $$('.view').forEach(v => v.classList.toggle('act', v.id === 'v-' + b.dataset.v)); });

/* ---------- Automix (autonomer DJ) ---------- */
let epoch = 0;
const djNow = () => ctx ? epoch + ctx.currentTime * 1000 : Date.now();     // Uhr der Dramaturgie (= Audio-Uhr)
const MOODS = { evening: h => 4 + 5 * Math.min(1, h / 2.5), party: () => 8, peak: () => 9, chill: () => 4 };
function targetEn(at) { const n = at ?? djNow(); return MOODS[$('#mood').value]((n - (autoT0 || n)) / 3.6e6); }
function curDeck() { if (mix) return D[mix.to]; const a = D.A.playing, b = D.B.playing; if (a && !b) return D.A; if (b && !a) return D.B; if (a && b) return xf <= .5 ? D.A : D.B; return null; }
const playedIds = () => new Set(history.map(h => h.id));
/* ---------- Werk-Erkennung: Remix, Maxi, Remaster, Live … gelten als derselbe Song ---------- */
const VERSION_WORDS = /\b(remix|rmx|mix|edit|re edit|version|versions|remaster|remastered|maxi|extended|single|radio|club|dub|instrumental|live|unplugged|acoustic|akustik|demo|reprise|rework|reworked|reloaded|recall|anniversary|deluxe|bonus|mono|stereo|original|clean|explicit|vip|bootleg|mashup|neuaufnahme|neuauflage|neu|new|2k\d\d|mtv|from|soundtrack)\b/g;
function workKey(t) {
  if (t._wk != null && t._wkT === t.title) return t._wk;
  const base = String(t.title || '').split(/\s[-–—]\s/)[0];                 // „Titel – 2015 Remaster“ → „Titel“
  const k = normTitle(base).replace(VERSION_WORDS, ' ').replace(/\s+/g, ' ').trim();
  t._wk = k || normTitle(t.title); t._wkT = t.title; return t._wk;
}
function sameWork(a, b) {
  if (a === b) return true; const ka = workKey(a); if (!ka || ka !== workKey(b)) return false;
  if (ka.length >= 12 || ka.split(' ').length >= 3) return true;              // langer Titel: auch Cover/andere Interpreten = derselbe Song
  const A = artTokens(a.artist), B = artTokens(b.artist); if (!A.size || !B.size) return true;
  for (const w of A) if (B.has(w)) return true; return false;                  // kurzer Titel („Hello“): nur bei gleichem Interpreten
}
/* ---------- Originalversion? „Remix“, „Extended“, „Live“ … ≠ Original; „Radio Edit“, „Remastered“, „feat.“ = Original ---------- */
const ORIGINAL_OK = /\b(radio|single|album|original|short|7"?|7 inch)\s+(edit|mix|version|cut)\b|\bremaster(ed)?\b|\b(feat|ft|featuring|with)\b/gi;
const VERSION_TAGS = [
  ['Remix', /\b(remix(es|ed)?|rmx|re-?mix|rework(ed)?|bootleg|flip|vip mix)\b/i], ['Mashup', /\b(mash-?up|megamix|medley)\b/i],
  ['Extended', /\b(extended|maxi|12 ?inch|long version|full length)\b|\b12"/i], ['Club-Mix', /\b(club|dub|dance|disco|house|techno|trance|edm|tech)\s+(mix|version|edit)\b/i],
  ['Mix', /\b[a-z0-9.'&]+(\s[a-z0-9.'&]+)?\s(mix|edit|version)\b/i],
  ['Live', /\b(live|unplugged|in concert|mtv)\b/i], ['Akustik', /\b(acoustic|akustik|stripped|piano version|orchestral|symphonic)\b/i],
  ['Instrumental', /\b(instrumental|karaoke|a ?cappella|acapella)\b/i], ['Neuaufnahme', /\b(re-?recorded|neuaufnahme|recall|reloaded|2\.0|2k\d\d|taylor'?s version|sped up|slowed)\b/i],
  ['Demo', /\b(demo|reprise|rehearsal|outtake)\b/i]];
function versionOf(t) {                  // '' = Original, sonst Art der Version (aus Titel-Zusatz, Album oder „A vs. B“)
  if (t._vo != null && t._voK === t.title + '|' + t.album + '|' + t.artist) return t._vo;
  const title = String(t.title || ''), m = title.match(/[([{].*?[)\]}]|\s[-–—]\s.*$/g) || [];   // nur Zusätze in Klammern oder nach „ - “
  const extra = m.join(' ').replace(ORIGINAL_OK, ' '), album = String(t.album || '').replace(ORIGINAL_OK, ' ');
  let v = '';
  for (const [name, re] of VERSION_TAGS) if (re.test(extra)) { v = name; break; }
  if (!v && !/greatest|best of|hits|collection|essential/i.test(album)) {               // Album verrät Live-/Remix-/Akustik-Alben
    if (/^live$|\blive (at|in|aus|from|on|im|vom)\b|[([]live[)\]]|\bunplugged\b|\bin concert\b/i.test(album)) v = 'Live';
    else for (const [name, re] of VERSION_TAGS) if (['Remix', 'Mashup', 'Extended', 'Akustik', 'Instrumental'].includes(name) && re.test(album)) { v = name; break; }
  }
  if (!v && /\s(vs\.?|versus)\s/i.test(String(t.artist || ''))) v = 'Remix';
  t._vo = v; t._voK = t.title + '|' + t.album + '|' + t.artist; return v;
}
const ORIG = { only: true };              // ⚙ Setup: „Automix spielt nur Originalversionen“ (⭐ und Wünsche bleiben erlaubt)
function workIndex(items) { const m = new Map(); for (const t of items) { if (!t) continue; const k = workKey(t); if (!m.has(k)) m.set(k, []); m.get(k).push(t); } return m; }
const workUsed = (t, idx) => { const a = idx.get(workKey(t)); return !!(a && a.some(u => sameWork(u, t))); };
function usedWorks() { return workIndex([...history.map(h => byId(h.id)), ...queue, D.A.item, D.B.item]); }
/* ---------- Dramaturgie (Regeln aus .claude/skills/profi-dj/references/songauswahl.md) ---------- */
const DJ = {
  wEnergy: 1.2,          // Abstand zur Ziel-Energie
  jumpMax: 2, jumpPenalty: 2,   // Energiesprung > 2 vermeiden
  blockMax: 4,           // Songs gleicher Ära/Sprache am Stück
  blockKeep: .3,         // Bonus, einen kurzen Block fortzusetzen
  blockAbrupt: .8,       // Strafe für Wechsel, bevor ein Block steht (< 2 Songs)
  blockLong: .6,         // Strafe ab dem 5. Song im selben Block
  blockHard: 2.5,        // deutliche Strafe ab dem 6. Song
  singEvery: 20, singBonus: .8, singBonusLate: 1.2,   // Mitsing-Moment alle ~20 Min.
  breatherEvery: 35, breatherEn: 5, breatherFrom: 6.5, breatherTooHot: 2.5,   // Atempause alle ~35 Min. ab Party-Phase; zu energiereiche Kandidaten bestrafen
  kernBonus: .5, foreignPeak: .5,                     // Kern-Ära des Publikums bevorzugen
  roleClose: 3, roleCalmAtPeak: 1.5, breatherFit: .5, // Rollen aus dem Repertoire
  artistLock: 2.5, artistWindow: 3, rand: .8
};
const songYear = t => t.year || (t.rep && t.rep.jahr) || null;
function songGroup(t) { const y = songYear(t); if (!y) return null; return Math.floor(y / 10) * 10 + ((t.rep && t.rep.sprache === 'de') || /schlager|ndw|deutsch/i.test(t.genre || '') ? '-de' : ''); }
const groupLabel = g => g ? (String(g).slice(2, 4) + 'er' + (String(g).endsWith('-de') ? ' · DE' : '')) : '';
function kernRange() { const b = +($('#birth') && $('#birth').value) || 1967; return [b + 12, b + 25]; }
function seqContext() {             // gespielte + geplante Songs mit (voraussichtlicher) Startzeit
  const seq = history.map(h => ({ it: byId(h.id), t: h.t })).filter(x => x.it);
  const c = curDeck(); let t = djNow() + Math.min(600, c && c.buf ? c.remaining() : 0) * 1000;
  for (const q of queue) { seq.push({ it: q, t }); t += (q.dur || 210) * 1000; }
  return { seq, tNext: t };
}
function djState() {
  const { seq, tNext } = seqContext(), last = seq.length ? seq[seq.length - 1].it : null;
  let g = last ? songGroup(last) : null, len = 0; for (let i = seq.length - 1; i >= 0 && songGroup(seq[i].it) === g && g; i--) len++;
  const lastSing = [...seq].reverse().find(x => x.it.rep && x.it.rep.mitsingen), since = x => (tNext - (x ? x.t : (autoT0 || tNext))) / 60000;
  const base = targetEn(tNext), partyStart = (autoT0 || tNext) + 30 * 60000;
  const lastCalm = [...seq].reverse().find(x => (x.it.en || 5) <= DJ.breatherEn && x.t >= partyStart);
  const breather = $('#mood').value !== 'chill' && base >= DJ.breatherFrom && tNext > partyStart + DJ.breatherEvery * 60000 && since(lastCalm || { t: partyStart }) >= DJ.breatherEvery;
  const arts = seq.slice(-DJ.artistWindow).map(x => x.it.artist).filter(Boolean);
  return { prev: last, tgt: breather ? DJ.breatherEn : base, base, breather, block: { g, len }, sing: since(lastSing), arts, kern: kernRange() };
}
/* Spielzeit-Fenster: wie lange ein Song läuft, bevor der Übergang beginnt (Sekunden ab Einstieg) */
const PLAYWIN = { peak: [135, 195], party: [150, 225], calm: [180, 270], hymn: [200, 320], wish: [170, 280] };   // Sekunden ab Einstieg
function recentMixTypes() { return history.slice(-4).map(h => h.mixType).filter(Boolean).reverse(); }
function playWindow(t, base) {
  if (!t || !t.bpm) return null;
  const r = t.rep && t.rep.rolle;
  if (r === 'pause' || r === 'abschluss' || (t.en || 5) <= 3) return null;      // Atempausen-Balladen und Rauswerfer: ganz
  if (r === 'hymne') return PLAYWIN.hymn;                                      // Hymnen: etwas länger, Refrain ausspielen
  if (wishOf.has(t.id)) return PLAYWIN.wish;                                   // Wünsche: der Gast soll seinen Song erkennen
  return base >= 7 ? PLAYWIN.peak : base >= 5 ? PLAYWIN.party : PLAYWIN.calm;
}
function djScore(t, st) {
  const prev = st.prev, y = songYear(t), g = songGroup(t), r = t.rep || {};
  let s = Math.abs((t.en || 5) - st.tgt) * DJ.wEnergy + transitionCost(prev, t) + (st.noRand ? 0 : Math.random() * DJ.rand);
  if (prev && !st.breather && (prev.en || 5) > DJ.breatherEn && Math.abs((t.en || 5) - (prev.en || 5)) > DJ.jumpMax) s += DJ.jumpPenalty;
  if (g && st.block.g) { if (g === st.block.g) s += st.block.len > DJ.blockMax ? DJ.blockHard : st.block.len >= DJ.blockMax ? DJ.blockLong : st.block.len < 2 ? -DJ.blockKeep : 0; else if (st.block.len < 2) s += DJ.blockAbrupt; }
  if (r.mitsingen && st.sing >= DJ.singEvery) s -= st.sing >= 30 ? DJ.singBonusLate : DJ.singBonus;
  if (y && !ERA.mode) { if (y >= st.kern[0] && y <= st.kern[1]) s -= DJ.kernBonus;   // Ära vom DJ gewählt → Kern-Ära des Publikums tritt zurück
    else if (st.base >= 8 && (y < st.kern[0] - 5 || y > st.kern[1] + 5)) s += DJ.foreignPeak; }
  if (r.rolle === 'abschluss') s += DJ.roleClose;
  else if ((r.rolle === 'empfang' || r.rolle === 'pause') && st.tgt >= 7) s += DJ.roleCalmAtPeak;
  if (st.breather) { if (r.rolle === 'hymne' || r.rolle === 'pause' || r.mitsingen) s -= DJ.breatherFit; if ((t.en || 5) > DJ.breatherEn) s += DJ.breatherTooHot; }
  if (t.artist && st.arts.includes(t.artist)) s += DJ.artistLock;
  return s;
}
/* ---------- 🎼 Genres: Familien, bevorzugen, nur ---------- */
// Reihenfolge = Priorität der Zuordnung (spezifisch vor allgemein)
const GENRE_FAMILIES = [
  ['schlager', 'Schlager & Party', /schlager|volksmusik|volkst|discofox|ballermann|apr[eè]s|oktoberfest|stimmungs|\bfox\b/i],
  ['ndw', 'Deutsch & NDW', /\bndw\b|neue deutsche|deutsch|german|liedermacher|krautrock/i],
  ['metal', 'Metal', /metal|thrash|doom|grindcore/i],
  ['pop', 'Pop', /dance.?pop|pop.?dance|europop|electro.?pop|synth.?pop|new wave|teen pop|k.?pop/i],
  ['techno', 'Techno & Trance', /techno|minimal|hard.?style|industrial|acid|rave|trance|psy/i],
  ['house', 'Dance & House', /house|edm|euro.?dance|dance|electro|electronic|elektro|club|big room|garage|dubstep|drum.?(&|and|n).?bass|dnb|jungle|breakbeat|eurobeat/i],
  ['disco', 'Disco & Italo', /disco|italo|hi.?nrg|boogie/i],
  ['hiphop', 'Hip-Hop & Rap', /hip.?hop|\brap\b|trap|gangsta|grime/i],
  ['rnb', 'Soul, Funk & R&B', /r ?& ?b|r ?n ?b|rnb|soul|funk|motown|gospel/i],
  ['latin', 'Latin & Reggae', /latin|reggae|reggaeton|salsa|samba|bossa|dancehall|\bska\b|tango|afro|cumbia|kizomba|bachata/i],
  ['rock', 'Rock', /rock|punk|grunge|alternative|indie|brit|emo|rockabilly|guitar/i],
  ['calm', 'Ruhig: Jazz, Folk & Lounge', /ballad|easy|lounge|chill|ambient|jazz|blues|classical|klassik|swing|chanson|acoustic|singer.?songwriter|folk|country|soundtrack|film|musical|new age|instrumental|bluegrass|opera/i],
  ['pop', 'Pop', /pop|top ?40|chart|vocal|adult contemporary|oldies/i]
];
const GENRE_LABEL = Object.fromEntries([...GENRE_FAMILIES.map(([id, l]) => [id, l]), ['other', 'Sonstige']]);
const GENRE_IDS = [...new Set(GENRE_FAMILIES.map(f => f[0])), 'other'];
const GENRE = { share: .75, window: 4 };  // „deutlich, mit Ausnahmen“: 3 Songs aus dem Genre, dann bewusst einer aus einem anderen → 3 von 4
function familyOf(g) {                 // „Pop, Dance“ (Deezer-Liste): das zuerst genannte Genre zählt
  g = String(g || ''); if (!g.trim()) return null;
  for (const part of g.split(/\s*[,;]\s*/)) for (const [id, , re] of GENRE_FAMILIES) if (part && re.test(part)) return id;
  return null;
}
function genreFamily(t) {
  const k = `${t.genre}|${t.dzg}|${t.rep && t.rep.genre}`;
  if (t._gf && t._gfK === k) return t._gf;
  const f = familyOf(t.genre) || familyOf(t.rep && t.rep.genre) || familyOf(t.dzg) || 'other';
  t._gf = f; t._gfK = k; return f;
}
const NEAR = new Set(['pop|rock', 'pop|disco', 'pop|house', 'pop|ndw', 'pop|rnb', 'pop|latin', 'pop|schlager', 'pop|hiphop', 'pop|calm', 'house|techno', 'house|disco', 'house|latin',
  'disco|rnb', 'disco|schlager', 'rnb|hiphop', 'ndw|schlager', 'ndw|rock', 'rock|metal', 'rock|calm', 'calm|rnb']);
function genreJump(a, b) { if (!a || !b) return false; const x = genreFamily(a), y = genreFamily(b); if (x === y || x === 'other' || y === 'other') return false; return !NEAR.has(`${x}|${y}`) && !NEAR.has(`${y}|${x}`); }
const GP = { mode: null, set: new Set(), warned: false };              // Genre-Wahl im Automix
function genreExceptionDue() {                                          // bevorzugt: nach 3 passenden Songs am Stück darf eine Ausnahme kommen → 3 von 4
  const n = Math.round(GENRE.window * GENRE.share) || 1, seq = [...history.map(h => byId(h.id)), ...queue].filter(Boolean).slice(-n);
  return seq.length === n && seq.every(prefOk);
}
/* ---------- 📅 Ära (Jahrzehnte von–bis): bevorzugen / nur – wirkt zusammen mit dem Genre („Rock aus den 80ern“) ---------- */
const ERA = { mode: null, lo: 1980, hi: 1990, min: 1960, max: 2020 };
const decOf = t => { const y = songYear(t); return y ? Math.floor(y / 10) * 10 : null; };
const decLabel = d => String(d).slice(2) + 'er';
function eraIn(t) { const d = decOf(t); return d != null && d >= ERA.lo && d <= ERA.hi; }
function eraBounds() {                   // Schieber-Ende = ältestes/neuestes Jahrzehnt der Bibliothek
  let lo = 1e9, hi = 0; for (const t of lib) { if (t.status !== 'ok') continue; const d = decOf(t); if (d && d >= 1900) { if (d < lo) lo = d; if (d > hi) hi = d; } }
  if (hi) { ERA.min = Math.max(1940, lo); ERA.max = hi; if (ERA.max - ERA.min < 10) ERA.min = ERA.max - 10; }
}
const hasPref = () => (GP.mode === 'prefer' && GP.set.size > 0) || ERA.mode === 'prefer';
function prefOk(t) { return (!(GP.mode === 'prefer' && GP.set.size) || GP.set.has(genreFamily(t))) && (ERA.mode !== 'prefer' || eraIn(t)); }
function hardOk(t) { return (!(GP.mode === 'only' && GP.set.size) || GP.set.has(genreFamily(t))) && (ERA.mode !== 'only' || eraIn(t)); }
const eraRange = () => ERA.lo === ERA.hi ? decLabel(ERA.lo) : `${decLabel(ERA.lo)}–${decLabel(ERA.hi)}`;
function setEra(lo, hi, mode) {
  lo = Math.round(+lo / 10) * 10; hi = Math.round(+hi / 10) * 10; if (lo > hi) [lo, hi] = [hi, lo];
  ERA.lo = clamp(lo, ERA.min, ERA.max); ERA.hi = clamp(hi, ERA.min, ERA.max);
  ERA.mode = mode === 'only' || mode === 'prefer' ? mode : null;
  if (ERA.mode && ERA.lo <= ERA.min && ERA.hi >= ERA.max) ERA.mode = null;     // ganzer Bereich = keine Einschränkung
  GP.warned = false;
  try { localStorage.setItem('abidj-era', JSON.stringify({ mode: ERA.mode, lo: ERA.lo, hi: ERA.hi })); } catch (e) {}
  renderEra();
  if (typeof sgRefresh === 'function') sgRefresh();
  toast(ERA.mode === 'only' ? `📅 Nur noch: ${eraRange()}` : ERA.mode === 'prefer' ? `📅 Bevorzugt: ${eraRange()}` : '📅 Alle Jahrzehnte');
  if (auto) { queue = queue.filter(q => wishOf.has(q.id)); refill(); renderQueue(); }
  if (API.setDjState) API.setDjState(djSnapshot());
}
function renderEra() {
  const lo = $('#eraLo'), hi = $('#eraHi'), b = $('#eraBtn'), f = $('#eraFill'); if (!lo || !hi) return;
  for (const r of [lo, hi]) { r.min = ERA.min; r.max = ERA.max; r.step = 10; }
  const on = !!ERA.mode; lo.value = on ? ERA.lo : ERA.min; hi.value = on ? ERA.hi : ERA.max;
  eraPaint();
  if (b) { b.className = 'gchip' + (ERA.mode === 'prefer' ? ' on' : ERA.mode === 'only' ? ' only' : '');
    b.textContent = ERA.mode === 'only' ? '🔒 ' + eraRange() : ERA.mode === 'prefer' ? eraRange() : tx('alle Jahre'); b.setAttribute('translate', 'yes'); }
}
function eraPaint() {                    // Füllung zwischen den Griffen (auch während des Ziehens)
  const lo = $('#eraLo'), hi = $('#eraHi'), f = $('#eraFill'); if (!lo || !hi || !f || !f.style) return;
  const span = (ERA.max - ERA.min) || 10, a = Math.min(+lo.value, +hi.value), z = Math.max(+lo.value, +hi.value);
  f.style.left = ((a - ERA.min) / span * 100) + '%'; f.style.right = ((ERA.max - z) / span * 100) + '%';
  f.className = ERA.mode === 'only' ? 'only' : ERA.mode === 'prefer' ? 'on' : '';
  if (lo.style) lo.style.zIndex = +lo.value >= ERA.max - 5 ? 3 : '';   // beide Griffe ganz rechts: der linke bleibt greifbar
  const b = $('#eraBtn'); if (b && document.activeElement && (document.activeElement === lo || document.activeElement === hi)) b.textContent = a === z ? decLabel(a) : `${decLabel(a)}–${decLabel(z)}`;
}
(function eraUi() {
  const lo = $('#eraLo'), hi = $('#eraHi'), b = $('#eraBtn'); if (!lo || !lo.addEventListener) return;
  for (const r of [lo, hi]) { r.addEventListener('input', eraPaint); r.addEventListener('change', () => setEra(lo.value, hi.value, ERA.mode || 'prefer')); }
  if (b) { b.onclick = () => { if (!ERA.mode) { toast('Erst am Schieber einen Bereich wählen'); return; } setEra(ERA.lo, ERA.hi, ERA.mode === 'prefer' ? 'only' : null); };   // bevorzugt → nur → alle
    b.addEventListener('contextmenu', e => { e.preventDefault(); if (ERA.mode) setEra(ERA.lo, ERA.hi, null); }); }
})();
function genreCounts() { const c = Object.fromEntries(GENRE_IDS.map(id => [id, 0])); for (const t of lib) if (t.status === 'ok' && !t.ban) c[genreFamily(t)]++; return GENRE_IDS.map(id => ({ id, label: GENRE_LABEL[id], n: c[id] })); }
function setGenre(g, only) {
  if (g === 'all' || !GENRE_IDS.includes(g)) { GP.mode = null; GP.set = new Set(); }
  else if (only) { if (GP.mode === 'only' && GP.set.size === 1 && GP.set.has(g)) { GP.mode = null; GP.set = new Set(); } else { GP.mode = 'only'; GP.set = new Set([g]); } }
  else { if (GP.mode === 'only') GP.set = new Set(); GP.set.has(g) ? GP.set.delete(g) : GP.set.add(g); GP.mode = GP.set.size ? 'prefer' : null; }
  GP.warned = false;
  try { localStorage.setItem('abidj-genre', JSON.stringify({ mode: GP.mode, set: [...GP.set] })); } catch (e) {}
  renderGenres();
  const names = [...GP.set].map(id => GENRE_LABEL[id]).join(' + ');
  if (typeof sgRefresh === 'function') sgRefresh();
  toast(GP.mode === 'only' ? `🎼 Nur noch: ${names}` : GP.mode === 'prefer' ? `🎼 Bevorzugt: ${names}` : '🎼 Alle Genres gemischt');
  if (auto) { queue = queue.filter(q => wishOf.has(q.id)); refill(); renderQueue(); }
  if (API.setDjState) API.setDjState(djSnapshot());
}
function renderGenres() {
  eraBounds(); renderEra();
  const box = $('#gChips'); if (!box) return;
  const list = genreCounts().filter(g => g.n > 0);
  box.innerHTML = `<button class="gchip${!GP.mode ? ' on' : ''}" data-genre="all">Alle</button>` + list.map(g => {
    const on = GP.set.has(g.id), only = on && GP.mode === 'only';
    return `<button class="gchip${on ? ' on' : ''}${only ? ' only' : ''}" data-genre="${g.id}" title="Tippen: bevorzugen (ca. 3 von 4 Songs) · Gedrückt halten oder Rechtsklick: nur dieses Genre">${only ? '🔒 ' : ''}${esc(g.label)} <em>${g.n}</em></button>`;
  }).join('');
}
(function genreUi() {
  const box = $('#gChips'); if (!box || !box.addEventListener) return; let timer = null, longDone = false;
  const target = e => e.target && e.target.closest ? e.target.closest('[data-genre]') : null;
  box.addEventListener('pointerdown', e => { const b = target(e); if (!b) return; longDone = false; timer = setTimeout(() => { longDone = true; setGenre(b.dataset.genre, true); }, 550); });
  const stop = () => clearTimeout(timer); box.addEventListener('pointerup', stop); box.addEventListener('pointerleave', stop);
  box.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { box.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });   // Mausrad blättert durch die Genres
  box.addEventListener('click', e => { const b = target(e); if (!b || longDone) return; setGenre(b.dataset.genre, false); });
  box.addEventListener('contextmenu', e => { const b = target(e); if (!b) return; e.preventDefault(); setGenre(b.dataset.genre, true); });
})();

/* ---------- Tags bestehender Songs nachlesen (Genre auch aus M4A/FLAC/WAV …) ---------- */
let retagRunning = false;
async function retagLibrary(force) {     // force = Knopf „Tags & Genre neu einlesen“: alle Songs, Genre aus der Datei überschreibt
  if (retagRunning || !API.fileInfo) return; retagRunning = true; let n = 0, withG = 0, missing = 0;
  if (force) { for (const t of lib) t.tagV = 0; const b = $('#retagBtn'); if (b) b.disabled = true; }
  let fixed = 0;
  for (const t of lib) {
    const junk = ['title', 'artist', 'album', 'genre'].filter(k => t[k] && tagJunk(k, t[k]) && !(t.edit && t.edit[k]));
    const keep = t.edit ? Object.keys(t.edit).map(k => [k, t[k]]) : null;   // ✏️ von Hand geändert – Datei-Tags überschreiben das nicht
    if ((t.tagV || 0) >= 3 || !t.path || ((t.tagV || 0) >= 2 && !junk.length)) { t.tagV = 3; continue; }   // v3: Platzhalter-Tags („Track 01“, „artist“) reparieren
    try { const f = await API.fileInfo(t.path);
      if (!f) missing++;
      if (f) { if (f.genre) withG++; if (f.genre && (force || !t.genre)) t.genre = f.genre; if (f.year && !t.year) t.year = f.year; if (f.album && !t.album) t.album = f.album; if (f.artist && !t.artist) t.artist = f.artist;
        if ((junk.includes('artist') || junk.includes('title')) && f.artist && !tagJunk('artist', f.artist)) { t.artist = f.artist; if (f.title && !tagJunk('title', f.title)) t.title = f.title; }
        for (const k of junk) { if (f[k] && !tagJunk(k, f[k])) t[k] = f[k]; else if (k !== 'title' && tagJunk(k, t[k])) delete t[k]; }   // Platzhalter durch Dateiname/echte Tags ersetzen
        if (junk.length) { fixed++; t._wk = null; t._vo = null; }
        t._gf = null; } } catch (e) {}
    if (keep) for (const [k, v] of keep) { if (v === undefined) delete t[k]; else t[k] = v; }
    t.tagV = 3;
    if (++n % 200 === 0) { scheduleSave(); renderGenres(); if (force) toast(`Tags lesen … ${n} von ${lib.length}`); await new Promise(r => setTimeout(r, 20)); }
  }
  retagRunning = false; if (n || fixed) { scheduleSave(); renderGenres(); renderLibSoon(); annotateAll(); }
  if (fixed && !force) toast(`${fixed} Songs mit Platzhalter-Tags („Track 01“, „artist“) aus dem Dateinamen korrigiert`);
  if (force) { const b = $('#retagBtn'); if (b) b.disabled = false;
    const noG = lib.filter(t => t.status === 'ok' && genreFamily(t) === 'other').length;
    toast(`Tags neu gelesen: ${withG} von ${n} Dateien haben ein Genre-Tag` + (missing ? ` · ${missing} Dateien nicht gefunden` : '') + (noG ? ` · ${noG} Songs ohne Genre → „Bekanntheit & Genre abrufen (Deezer)“` : '')); }
  return { n, withG, missing, fixed };
}

/* Bekanntheit 0–100: ⭐ = 100, Repertoire-Hit ≥ 80, sonst Deezer-Wert; unbekannt = null */
function known(t) { if (t.fav) return 100; const r = t.rep ? 80 : 0; return t.pop != null ? Math.max(t.pop, r) : (t.rep ? 80 : null); }
const POP = { peak: 60, warm: 35, unknownAs: 40, minPool: 40, weight: 1.5, favBonus: .8, maxDur: 540, minDur: 90,
  saveTop: 85, saveTopPenalty: 1.6 };   // Warm-up: die allergrößten Hits für die Hauptzeit aufheben
let exclRe = null;
function exclusionRe() {
  const words = (($('#exclWords') && $('#exclWords').value) || DEFAULT_EXCL).split(',').map(w => w.trim()).filter(Boolean).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return words.length ? new RegExp(words.join('|'), 'i') : null;
}
const DEFAULT_EXCL = 'Weihnacht, Christmas, Xmas, Advent, Kinderlied, Kinder, Hörbuch, Hoerbuch, Audiobook, Comedy, Kabarett, Klassik, Classical, Meditation, Entspannung, Spoken, Karaoke, Instrumental, Interview, Hörspiel';
function excluded(t) {                  // nie automatisch: gesperrt, falsches Genre/Stichwort, zu lang/kurz
  if (t.ban) return 'gesperrt';
  if (t.dur && (t.dur > POP.maxDur || t.dur < POP.minDur)) return 'Länge';
  if (ORIG.only && !t.fav && versionOf(t)) return 'Version: ' + versionOf(t);
  if (!exclRe) exclRe = exclusionRe();
  if (exclRe && exclRe.test(`${t.genre || ''} ${t.dzg || ''} ${t.title || ''} ${t.album || ''}`)) return 'Stichwort/Genre';
  return '';
}
/* Kandidaten bewerten (kleiner = besser). opts.suggest = Vorschläge für manuelles Mixen:
   ohne Zufall, ohne Meldungen, Genre „bevorzugen“ als Bonus statt festem 3-von-4-Muster, Tanzflächen-Sensor wirkt, sobald er läuft */
const SUG = { keyBonus: .8, genreBonus: 3, floorEmptyLvl: 1, floorFullLvl: 4, safeHitWeight: 1.5, keepBlock: .5 };
function rankNext(prev, exclude, opts = {}) {
  const sug = !!opts.suggest, played = playedIds(), st = djState(); if (prev) st.prev = prev; if (sug) st.noRand = true;
  const used = workIndex([...history.map(h => byId(h.id)), ...queue, D.A.item, D.B.item, ...[...exclude].map(byId)]);
  const poolP = typeof plPoolPaths === 'function' ? plPoolPaths() : null;           // 🎯 Automix nur aus einer Playlist
  let cands = lib.filter(t => t.status === 'ok' && !played.has(t.id) && !exclude.has(t.id) && !excluded(t) && !workUsed(t, used));
  if (poolP) { const c = cands.filter(t => poolP.has(t.path)); if (c.length) cands = c; else if (!sug && !PLS.poolWarned) { PLS.poolWarned = true; toast('Playlist ist durchgespielt – Automix spielt jetzt aus der ganzen Bibliothek'); } }
  let src = cands, narrow = false;
  if ((GP.mode === 'only' && GP.set.size) || ERA.mode === 'only') {            // „nur“: Genre und/oder Ära als harter Filter
    const h = cands.filter(hardOk); if (h.length) { src = h; narrow = true; }
    else if (!sug && !GP.warned) { GP.warned = true; toast('Keine passenden Songs mehr in Genre/Ära – spiele gemischt'); }
  }
  const soft = sug && hasPref();                                               // Vorschläge: „bevorzugt“ als Bonus
  if (hasPref() && !soft) {                                                     // Automix: 3 passende Songs, dann eine bewusste Ausnahme
    if (!genreExceptionDue()) { const p = src.filter(prefOk); if (p.length) { src = p; narrow = true; } }
    else { const o = src.filter(t => !prefOk(t)); if (o.length) src = o; }
  }
  // Tanzfläche (Vorschläge: sobald der Sensor läuft; Automix: nur mit „Automix reagiert“)
  const fl = typeof FLOOR !== 'undefined' && FLOOR.on ? FLOOR : null, useFloor = fl && (sug || fl.react), lvl = fl && fl.mood ? fl.mood.lvl : null;
  const floorEmpty = sug && lvl != null && lvl <= SUG.floorEmptyLvl && st.base >= 5, floorFull = sug && lvl != null && lvl >= SUG.floorFullLvl;
  if (floorFull) st.tgt = Math.min(10, st.tgt + 1);                  // Treffer: Richtung halten, Energie +1
  let thr = st.base >= 7 || floorEmpty ? POP.peak : POP.warm, pool;  // Hauptzeit bzw. leere Fläche: nur bekannte Songs
  const minPool = narrow ? 8 : POP.minPool;                          // im Genre: Bekanntheits-Schwelle eigens senken, sonst fallen kleine Genres heraus
  for (;;) { pool = src.filter(t => t.fav || (known(t) ?? POP.unknownAs) >= thr); if (pool.length >= minPool || thr <= 0) break; thr -= 10; }
  const out = [], g0 = st.prev ? songGroup(st.prev) : null;
  for (const t of pool) {
    let s = djScore(t, st); const k = known(t) ?? POP.unknownAs;
    if (st.base >= 7) s -= (k - 50) / 50 * POP.weight;                        // Hauptzeit: je bekannter, desto besser
    else s += Math.abs(k - 55) / 50 * POP.weight * .6 + (k >= POP.saveTop && !t.fav ? POP.saveTopPenalty : 0);   // Warm-up: bekannt, aber Knaller aufheben
    if (t.fav) s -= POP.favBonus;
    if (useFloor) s += floorBonus(fl.learn, t);                               // was heute gut ankommt
    if (floorEmpty) s -= (k - 50) / 50 * SUG.safeHitWeight;                   // Fläche leer: sicherer Floorfiller retten
    if (floorFull && g0 && songGroup(t) === g0) s -= SUG.keepBlock;           // Fläche voll: ähnlichen Block halten
    if (soft && prefOk(t)) s -= SUG.genreBonus;                               // bevorzugtes Genre/Ära nach oben
    if (sug && st.prev && st.prev.key && t.key && keyOk(st.prev.key, t.key)) s -= SUG.keyBonus;   // manuell gemischt wird meist lang geblendet: harmonisch bevorzugen
    out.push({ t, s });
  }
  out.sort((a, b) => a.s - b.s);
  return { list: out, st };
}
function pickNext(prev, exclude) {
  const { list, st } = rankNext(prev, exclude), best = list.length ? list[0].t : null;
  if (best) best._breather = st.breather;
  return best;
}
function popCell(t) { const k = known(t); if (k == null) return '<span class="hint">–</span>'; return `<span class="en" title="Bekanntheit ${k}${t.pop != null ? ' (Deezer)' : ''}${t.rep ? ' · Repertoire' : ''}"><i style="width:${k}%;background:linear-gradient(90deg,#ffc94a,#3ddc84)"></i></span>`; }

/* ---------- 🌐 Bekanntheit über Deezer abrufen ---------- */
let popJob = null;
async function popFetchAll(force) {
  if (!API.popLookup) { toast('Nur in der Desktop-App verfügbar'); return; }
  if (popJob) { popJob.stop = true; return; }
  const todo = lib.filter(t => t.status === 'ok' && t.title && (force || t.pop == null || t.dzg === undefined) && !(t.popAt && t.dzg !== undefined && !force && Date.now() - t.popAt < 30 * 864e5));
  if (!todo.length) { toast('Alle Songs haben schon Bekanntheit und Genre'); return; }
  popJob = { stop: false, done: 0, found: 0, total: todo.length };
  $('#popBtn').textContent = '⏹ Abruf stoppen'; let errs = 0;
  for (const t of todo) {
    if (popJob.stop) break;
    const r = await API.popLookup(t.artist || '', t.title);
    popJob.done++;
    if (r && r.found) { t.pop = r.pop; t.dzg = r.dzGenre || ''; t.dzc = r.cover || ''; t._gf = null; popJob.found++; }
    else if (r && !r.error) t.dzg = ''; else if (r && r.error) { errs++; if (errs >= 5) { toast('Deezer antwortet nicht: ' + r.error); break; } } else t.pop = t.pop ?? null;
    if (!(r && r.error)) t.popAt = Date.now();
    if (popJob.done % 25 === 0) { $('#popInfo').textContent = `${popJob.done} / ${popJob.total} abgefragt · ${popJob.found} gefunden`; scheduleSave(); renderLibSoon(); }
  }
  $('#popInfo').textContent = `Fertig: ${popJob.done} abgefragt · ${popJob.found} gefunden` + (popJob.stop ? ' (gestoppt)' : '');
  popJob = null; $('#popBtn').textContent = '🌐 Bekanntheit & Genre abrufen (Deezer)'; scheduleSave(); renderLib(); if (auto) { queue = queue.filter(q => wishOf.has(q.id)); refill(); renderQueue(); }
}
async function popTest() {
  if (!API.popLookup) return; const it = selItem() || lib.find(t => t.status === 'ok' && t.artist) || { artist: 'a-ha', title: 'Take On Me' };
  const r = await API.popLookup(it.artist || '', it.title);
  $('#popInfo').textContent = r && r.found ? `Test „${it.title}“: gefunden als „${r.dzArtist} – ${r.dzTitle}“, Bekanntheit ${r.pop}` : `Test „${it.title}“: ${r && r.error ? 'Fehler – ' + r.error : 'nicht gefunden'}`;
}

/* ---------- 📄 Set-Protokoll ---------- */
const csvCell = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
function logCsv() {
  const head = ['Nr', 'Startzeit', 'Gespielt (mm:ss)', 'Titel', 'Interpret', 'Jahr', 'Genre', 'BPM', 'Key', 'Energie', 'Bekanntheit', 'Rolle (Repertoire)', 'Mitsingen', 'Übergang rein', 'Einstieg im Song (s)', 'Ausstieg im Song (s)', 'Wunsch', 'Automix', 'Phase-Ziel-Energie', '⭐', '⛔', 'Tanzfläche'].map(tx);   // Spaltenköpfe in der App-Sprache
  const rows = history.map((h, i) => { const t = byId(h.id) || {}; return [i + 1, new Date(h.t).toLocaleTimeString('de-DE'), h.played ? fmt(h.played) : '', t.title, t.artist, t.year || (t.rep && t.rep.jahr) || '', t.genre || '', t.bpm ? t.bpm.toFixed(1) : '', t.key || '', t.en || '', known(t) ?? '', t.rep ? t.rep.rolle : '', t.rep && t.rep.mitsingen ? 'j' : '', h.mix || '', h.inOff != null ? h.inOff.toFixed(1) : '', h.outAt != null ? h.outAt.toFixed(1) : '', h.wish ? 'j' : '', h.auto ? 'j' : '', h.tgt != null ? h.tgt.toFixed(1) : '', t.fav ? 'j' : '', t.ban ? 'j' : '', h.floor ?? '']; });
  return [head, ...rows].map(r => r.map(csvCell).join(';')).join('\r\n');
}
const logName = () => 'Set-' + new Date(history[0] ? history[0].t : Date.now()).toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.csv';
let logT = 0;
function saveLogSoon() { if (!API.setLog || !history.length) return; clearTimeout(logT); logT = setTimeout(() => API.setLog(logName(), logCsv()).catch(() => {}), 1500); }
async function exportLog() { if (!history.length) { toast('Noch keine Songs gespielt'); return; } if (API.saveText) { const f = await API.saveText(logName(), logCsv()); if (f) toast('Gespeichert: ' + f); } }

/* ---------- Repertoire-Abgleich (Rolle, Mitsingen, Ära) ---------- */
let REP = [];
function normTitle(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss')
    .replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\b(feat|ft|featuring)\b.*$/, ' ')
    .replace(/\b(radio|single|extended|original|club|maxi|remaster(ed)?|edit|mix|version|remix|live)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').replace(/\b(19|20)\d\d\b/g, ' ').replace(/\s+/g, ' ').trim();
}
const artTokens = s => new Set(normTitle(String(s || '').replace(/&|\band\b|\bund\b|\bthe\b/gi, ' ')).split(' ').filter(w => w.length >= 3));
function parseRep(txt) {
  const lines = String(txt || '').split(/\r?\n/).filter(l => l.trim()); if (!lines.length) return [];
  const h = lines[0].split(';');
  return lines.slice(1).map(l => { const v = l.split(';'), o = {}; h.forEach((k, i) => o[k] = v[i] ?? ''); o.jahr = +o.jahr || null; o.energie = +o.energie || null; o.mitsingen = o.mitsingen === 'j'; o.nt = normTitle(o.titel); o.at = artTokens(o.interpret); return o; });
}
function matchRep(t) {
  if (!REP.length || !t.title) return null;
  const nt = normTitle(t.title), at = artTokens(t.artist), cands = REP.filter(r => r.nt === nt || (nt.length > 6 && (nt.startsWith(r.nt) || r.nt.startsWith(nt))));
  if (!cands.length) return null;
  const hit = cands.find(r => [...r.at].some(w => at.has(w))); if (hit) return hit;
  return !at.size && cands.length === 1 ? cands[0] : null;
}
function annotateAll() { for (const t of lib) { const r = matchRep(t); t.rep = r ? { rolle: r.rolle, mitsingen: r.mitsingen, abi86: r.abi86, jahr: r.jahr, sprache: r.sprache, genre: r.genre } : null; if (r && !t.genre) t.genre = r.genre; } }
const QPLAN = { n: 6 };                  // ⚙ Setup: so viele Songs plant der Automix voraus (6 / 10 / 15)
function refill(min = QPLAN.n) {
  if (!auto) return;
  const ex = new Set([...queue.map(q => q.id), D.A.item && D.A.item.id, D.B.item && D.B.item.id]);
  let prev = queue.length ? queue[queue.length - 1] : (curDeck() && curDeck().item);
  while (queue.length < min) { const n = pickNext(prev, ex); if (!n) break; queue.push(n); ex.add(n.id); prev = n; }
}
function trimQueue() { while (queue.length > QPLAN.n + 3) { let i = queue.length - 1; while (i >= 0 && wishOf.has(queue[i].id)) i--; if (i < 1) break; queue.splice(i, 1); } }
function onTrackStarted(it) {
  if (!it) return; if (history.length && history[history.length - 1].id === it.id) return;
  const w = wishOf.get(it.id);
  const now = djNow(), prevH = history[history.length - 1]; if (prevH && !prevH.played) prevH.played = Math.round((now - prevH.t) / 1000);
  if (prevH && typeof floorTrackEnded === 'function') floorTrackEnded(prevH);   // Tanzflächen-Wert des letzten Songs
  if (prevH && mix && D[mix.from] && D[mix.from].item && D[mix.from].item.id === prevH.id && D[mix.from].item.bpm) prevH.outAt = D[mix.from].timeAtBeat(D[mix.from].item.down + mix.startBar * 4);
  history.push({ id: it.id, t: now, wish: !!w, mixType: mix ? mix.type : null, mix: mix ? mix.label : 'manuell gestartet', inOff: mix ? mix.inOff : null, auto, tgt: targetEn() }); it.plays = (it.plays || 0) + 1; it.last = Date.now();
  if (w) { w.state = 'gespielt'; w.note = 'gespielt um ' + hhmm(djNow()); wishOf.delete(it.id); }
  for (const x of wishes) if (x.state === 'zurück') { x.age++; if (auto && $('#autoWish').checked) planWish(x); }
  refill(); renderQueue(); renderWishes(); renderHist(); renderLibSoon(); scheduleSave(); saveLogSoon();
}
function autoTick() {
  if (!ctx) return; const now = ctx.currentTime;
  if (mix && now >= mix.tEnd) { finishMix(); renderLibSoon(); kickAnalysis(); }
  if (!auto) { nextPlan = null; return; }
  const cur = curDeck();
  if (!cur) {                                                       // nichts läuft → nächsten Song starten
    if (!queue.length) refill(); const it = queue[0]; if (!it) return;
    const d = D.A.item === it && D.A.buf ? D.A : D.B.item === it && D.B.buf ? D.B : null;
    if (d) { queue.shift(); d.resetAuto(); d.off = it.firstBeat || 0; d.play(); onTrackStarted(it); renderDeck(d.n); }
    else if (!D.A.loading && !D.B.loading) D.A.load(it).then(() => renderDeck('A')).catch(() => { toast('Nicht lesbar: ' + it.title); queue.shift(); renderQueue(); });
    return;
  }
  if (mix) return;
  const idle = D[other(cur.n)];
  if (!queue.length) { refill(); renderQueue(); }
  if (!queue.length) { nextPlan = null; return; }
  if (idle.item !== queue[0]) {
    if (!idle.loading && !idle.playing) { const it = queue[0]; idle.load(it).then(() => { renderDeck(idle.n); renderLibSoon(); }).catch(() => { toast('Nicht lesbar: ' + it.title); queue = queue.filter(q => q !== it); renderQueue(); }); }
    nextPlan = null; return;
  }
  if (!idle.buf) return;
  nextPlan = planTransition(cur, idle, false, nextStyle, { playWin: playWindow(cur.item, targetEn()), startOff: cur.startOff, base: targetEn(), bKnown: known(idle.item) ?? 50, recent: recentMixTypes(), genreJump: genreJump(cur.item, idle.item) });
  if (nextPlan.t0 - now < 1.5) { queue.shift(); nextStyle = 'auto'; commitMix(nextPlan); releaseTempo(idle.n); if (typeof releasePicks === 'function') releasePicks(); const it = idle.item; nextPlan = null; onTrackStarted(it); }
}
setInterval(autoTick, 200);

/* ---------- Wünsche: automatisch einplanen mit Veto ---------- */
function planWish(w, force) {
  const it = byId(w.id);
  if (!it || it.status !== 'ok') { w.state = 'zurück'; w.note = 'Song noch nicht analysiert'; return; }
  if (playedIds().has(it.id) && !force) { w.state = 'gespielt'; w.note = 'lief heute schon'; return; }
  { const ph = workIndex(history.map(h => byId(h.id))); if (!force && workUsed(it, ph)) { w.state = 'gespielt'; w.note = 'lief heute schon (andere Version)'; return; }
    const qv = queue.find(q => q !== it && sameWork(q, it)); if (qv) { w.state = 'geplant'; w.note = 'andere Version schon eingeplant'; wishOf.set(qv.id, w); return; } }
  if (queue.includes(it)) { w.state = 'geplant'; w.note = 'war schon eingeplant'; wishOf.set(it.id, w); return; }
  const cur = curDeck(), soon = nextPlan && ctx && nextPlan.t0 - ctx.currentTime < 25;
  let best = Math.min(queue.length, 1), bc = 1e9;
  for (let i = 0; i <= Math.min(queue.length, 4); i++) {
    if (i === 0 && (mix || soon)) continue;
    const a = i === 0 ? (cur && cur.item) : queue[i - 1], b = queue[i];
    const c = transitionCost(a, it) + (b ? transitionCost(it, b) - transitionCost(a, b) : 0) + i * .5 - Math.min(3, w.votes - 1) * .4 + Math.abs((it.en || 5) - targetEn()) * .35;
    if (c < bc) { bc = c; best = i; }
  }
  const thr = 3.2 + w.age;
  if (force || bc <= thr || w.age >= 4) {
    queue.splice(best, 0, it); wishOf.set(it.id, w); w.state = 'geplant';
    w.note = force ? 'vom DJ eingeplant' : bc <= thr ? `passt – Position ${best + 1}` : 'eingeplant (wartet schon länger)'; trimQueue();
  } else { w.state = 'zurück'; w.note = bc > 6 ? 'passt gerade nicht (Tempo/Stimmung)' : 'wartet auf passenden Moment'; }
}
function onGuestRequest(d) {
  const it = byId(d.id); if (!it) return;
  let w = wishes.find(x => x.id === d.id && x.state !== 'gespielt');
  if (w) { w.votes++; if (!w.names.includes(d.name)) w.names.push(d.name); }
  else { w = { id: d.id, names: [d.name], votes: 1, t: Date.now(), state: 'neu', age: 0, note: '' }; wishes.push(w); }
  if (w.state !== 'verworfen' && w.state !== 'geplant') {
    if (auto && $('#autoWish').checked) planWish(w);
    else { w.state = 'vorschlag'; const c = curDeck(); w.note = c && c.item ? (transitionCost(c.item, it) < 2 ? 'passt gut zum aktuellen Song' : 'Übergang eher schwierig') : ''; }
  }
  toast(`🎤 Wunsch: ${label(it)} (${d.name})`); renderWishes(); renderQueue();
}
function renderWishes() {
  const order = { neu: 0, vorschlag: 0, zurück: 1, geplant: 2, gespielt: 3, verworfen: 4 };
  const chip = { vorschlag: 'wa', zurück: 'wa', geplant: 'ok', gespielt: 'mu', verworfen: 'er', neu: 'mu' };
  const L = wishes.map((w, i) => ({ w, i })).sort((a, b) => (order[a.w.state] - order[b.w.state]) || (b.w.votes - a.w.votes));
  $('#wTbl').innerHTML = `<table><thead><tr><th>Song</th><th>Interpret</th><th>👍</th><th>Von</th><th>Status</th><th>Hinweis</th><th></th></tr></thead><tbody>${L.map(({ w, i }) => { const t = byId(w.id) || {};
    const acts = w.state === 'gespielt' ? '' : `<button data-wok="${i}" title="einplanen">✓</button> <button data-wnx="${i}" title="als Nächstes">⏭</button> <button data-wno="${i}" title="verwerfen (Veto)">✕</button>`;
    return `<tr><td><span translate="no">${esc(t.title)}</span></td><td><span translate="no">${esc(t.artist || '')}</span></td><td class="num">${w.votes}</td><td>${esc(w.names.slice(0, 3).join(', '))}</td>
      <td><span class="chip ${chip[w.state]}">${w.state}</span></td><td class="hint">${esc(w.note)}</td><td class="act">${acts}</td></tr>`; }).join('')}</tbody></table>`
    + (wishes.length ? '' : '<div class="hint" style="padding:16px">Noch keine Wünsche. Wunschsystem starten und den QR-Code zeigen.</div>');
  $('#nW').textContent = wishes.filter(w => w.state === 'vorschlag' || w.state === 'zurück' || w.state === 'neu').length;
}
let guestOn = false;
function pushLibGuests() { if (API.setLibrary) API.setLibrary(lib.filter(t => t.status === 'ok').map(t => ({ id: t.id, title: t.title, artist: t.artist || '' }))); }
/* Vorschläge für Gäste: passend zu Tempo/Tonart (Übergang), Stimmung (Energie), Genre und Jahrzehnt */
let sugCache = { key: '', t: 0, list: [] };
function suggestions(n = 8) {
  const c = curDeck(), cur = c && c.item, key = (cur ? cur.id : 0) + ':' + $('#mood').value + ':' + queue.length;
  if (sugCache.key === key && Date.now() - sugCache.t < 60000) return sugCache.list;
  const played = playedIds(), inQ = new Set(queue.map(q => q.id)), pend = new Set(wishes.filter(w => w.state !== 'gespielt' && w.state !== 'verworfen').map(w => w.id)), usedW = usedWorks();
  const tgt = targetEn(), ref = cur || queue[0];
  const L = [];
  for (const t of lib) {
    if (t.status !== 'ok' || played.has(t.id) || inQ.has(t.id) || pend.has(t.id) || t === cur || workUsed(t, usedW) || (ORIG.only && !t.fav && versionOf(t))) continue;
    let s = transitionCost(ref, t) + Math.abs((t.en || 5) - tgt) * .8 + Math.random() * .4;
    if (ref && ref.genre && t.genre) s += ref.genre.toLowerCase() === t.genre.toLowerCase() ? -.6 : .6;
    if (ref && ref.year && t.year) s += Math.min(1.5, Math.abs(ref.year - t.year) / 8);
    L.push([s, t]);
  }
  L.sort((a, b) => a[0] - b[0]);
  const out = [], arts = new Set();
  for (const [, t] of L) { if (t.artist && arts.has(t.artist)) continue; arts.add(t.artist); out.push(t); if (out.length >= n) break; }
  sugCache = { key, t: Date.now(), list: out }; return out;
}
function pushNow() {
  if (!API.setNow) return; const c = curDeck();
  API.setNow({ event: ($('#eventName') && $('#eventName').value) || '', now: c && c.item ? label(c.item) : '', next: queue.slice(0, 3).map(t => t.title),
    sug: suggestions().map(t => ({ id: t.id, title: t.title, artist: t.artist || '', year: t.year })) });
}
setInterval(pushNow, 20000);
if (API.onGuestRequest) API.onGuestRequest(onGuestRequest);
/* ---------- 🎛 DJ-Fernbedienung (Handy) ---------- */
let djLink = '';
function djSnapshot() {
  const now = ctx ? ctx.currentTime : 0;
  const deck = n => { const d = D[n], t = d.item; return t ? { title: t.title, artist: t.artist || '', bpm: d.bpm(), pos: d.pos(), dur: d.dur(), playing: d.playing, loop: !!d.loop, flt: d.k.flt, lowKill: d.k.lo < .05 } : { flt: d.k.flt }; };
  let next = null;
  if (!mix && nextPlan && D[nextPlan.to].item) next = { title: D[nextPlan.to].item.title, in: Math.max(0, nextPlan.t0 - now), label: tx(nextPlan.label) };
  else if (!mix && queue[0]) next = { title: queue[0].title, label: nextStyle !== 'auto' ? tx(STYLE_LABEL[nextStyle]) : '' };
  return { lang: I18N.lang, genres: genreCounts().filter(g => g.n > 0).map(g => ({ id: g.id, label: tx(g.label), n: g.n })), gp: { mode: GP.mode, set: [...GP.set] }, auto, style: nextStyle, xf: Math.round(xfView() * 1000) / 1000, master: masterV, mix: mix ? { label: tx(mix.label), rem: Math.max(0, mix.tEnd - now) } : null, next,
    decks: { A: deck('A'), B: deck('B') },
    queue: queue.slice(0, 15).map(t => ({ id: t.id, title: t.title, artist: t.artist || '', bpm: t.bpm || 0, key: t.key || '', sing: !!(t.rep && t.rep.mitsingen), brk: !!t._breather, wish: wishOf.has(t.id) ? wishOf.get(t.id).names.slice(0, 2).join(', ') : '' })),
    wishes: wishes.map((w, i) => { const t = byId(w.id) || {}; return { i, title: t.title || '', artist: t.artist || '', votes: w.votes, names: w.names.slice(0, 3).join(', '), state: w.state, stateText: tx(w.state), note: tx(w.note) }; }) };
}
function knobUpd(n, k) { const el = $(`.mixer .knob[data-d=${n}][data-k=${k}]`); el && el._upd && el._upd(); }
function djCommand(m) {
  try {
    switch (m.c) {
      case 'auto': if (m.on !== auto) setAuto(m.on, 'Fernbedienung: Automix ' + (m.on ? 'an' : 'aus')); break;
      case 'mixNow': $('#mixNow').onclick(); break;
      case 'style': nextStyle = m.v; toast('Fernbedienung: nächster Übergang – ' + STYLE_LABEL[m.v]); break;
      case 'qNext': case 'qEnd': { const it = byId(m.id); if (!it || it.status !== 'ok' || ((D.A.item === it && D.A.playing) || (D.B.item === it && D.B.playing))) break;
        queue = queue.filter(q => q !== it); if (m.c === 'qNext') queue.unshift(it); else queue.push(it); renderQueue(); toast(`Fernbedienung: ${it.title} ${m.c === 'qNext' ? 'als Nächstes' : 'ans Ende'}`); break; }
      case 'qUp': queueUp(m.i); break;
      case 'qDel': queueDel(m.i); break;
      case 'wOk': wishOk(m.i); break;
      case 'wNext': wishNext(m.i); break;
      case 'wNo': wishNo(m.i); break;
      case 'xf': manualTouch(); xf = m.v; applyXf(); $('#xf').value = Math.round(xf * 1000); break;
      case 'master': masterV = m.v; if (master) master.gain.setTargetAtTime((m.v / .8) ** 2, ctx.currentTime, .02); { const k = $('.mknob .knob'); k && k._upd && k._upd(); } break;
      case 'filter': manualTouch(); D[m.d].k.flt = m.v; D[m.d].applyKnobs(); knobUpd(m.d, 'flt'); break;
      case 'lowKill': manualTouch(); D[m.d].k.lo = m.on ? 0 : .5; D[m.d].applyKnobs(); knobUpd(m.d, 'lo'); break;
      case 'play': { const b = $(`[data-play=${m.d}]`); if (b) b.dispatchEvent(new MouseEvent('click', { bubbles: true })); break; }
      case 'qBan': queueBan(m.i); break;
      case 'ban': { const it = D[m.d] && D[m.d].item; if (it) { it.ban = true; it.fav = false; scheduleSave(); renderLibSoon(); toast('⛔ Fernbedienung: nie wieder automatisch – ' + it.title); } break; }
      case 'genre': setGenre(m.g, !!m.only); break;
      case 'echoOut': manualTouch(); if (!echoOutNow(m.d)) toast('Echo-Out: Deck ' + m.d + ' spielt nicht'); break;
    }
  } catch (e) { console.warn('Fernbedienung', m, e); }
  if (API.setDjState) API.setDjState(djSnapshot());
}
if (API.onDjCommand) API.onDjCommand(djCommand);
setInterval(() => { if (guestOn && API.setDjState) API.setDjState(djSnapshot()); }, 300);
$('#gStart').onclick = async () => {
  if (!API.startGuests) return;
  if (guestOn) { await API.stopGuests(); guestOn = false; $('#gStart').textContent = 'Wunschsystem starten'; $('#gBig').hidden = $('#gImg').hidden = $('#gDj').hidden = true; $('#gUrl').textContent = ''; $('#gstat').textContent = '📱 Wünsche aus'; $('#gstat').classList.remove('on'); return; }
  try {
    const g = await API.startGuests(); guestOn = true; pushLibGuests(); pushNow();
    djLink = g.djUrl || ''; if (g.djQr) $('#djImg').src = g.djQr; $('#djUrl').textContent = djLink; $('#gDj').hidden = !djLink;
    $('#gStart').textContent = 'Wunschsystem stoppen'; $('#gBig').hidden = false; $('#gUrl').textContent = 'Gäste im selben WLAN: ' + g.url;
    $('#gstat').textContent = '📱 ' + g.url; $('#gstat').classList.add('on');
    if (g.qr) { $('#gImg').src = g.qr; $('#bigImg').src = g.qr; $('#gImg').hidden = false; } $('#bigUrl').textContent = g.url;
  } catch (e) { toast('Wunsch-Server konnte nicht starten'); }
};
$('#gDj').onclick = () => $('#djqr').hidden = false; $('#djqr').onclick = e => { if (!e.target.closest('button')) $('#djqr').hidden = true; };
$('#djCopy').onclick = async () => { try { await copyText(djLink); toast('DJ-Link kopiert'); } catch (e) { toast('Kopieren nicht möglich'); } };
$('#gBig').onclick = () => $('#bigqr').hidden = false; $('#bigqr').onclick = () => $('#bigqr').hidden = true;

/* ---------- Zeichnen: Wellenformen, Übersicht, Anzeigen ---------- */
let zoomSec = 6, dpr = window.devicePixelRatio || 1;
$('#zin').onclick = () => zoomSec = Math.max(3, zoomSec / 1.4); $('#zout').onclick = () => zoomSec = Math.min(30, zoomSec * 1.4);
function sizeCanvases() { dpr = window.devicePixelRatio || 1; for (const c of $$('canvas')) { c.width = Math.max(10, c.clientWidth * dpr); c.height = Math.max(10, c.clientHeight * dpr); } }
window.addEventListener('resize', sizeCanvases);
/* Wellenform mit der Maus ziehen: im Stand positionieren, beim Abspielen scratchen; Mausrad = Pitch-Bend */
for (const n of ['A', 'B']) {
  const c = $('#z' + n); let drag = null;
  c.addEventListener('pointerdown', e => {
    const d = D[n]; if (!d.buf) return; c.setPointerCapture(e.pointerId); manualTransport(d);
    drag = { x: e.clientX }; if (d.playing && d.node) d.jogTouch(true); c.classList.add('grabbing');
  });
  c.addEventListener('pointermove', e => {
    if (!drag) return; const d = D[n], dx = e.clientX - drag.x; drag.x = e.clientX;
    const dt = -dx / c.clientWidth * zoomSec * Math.max(.05, Math.abs(d.baseRate));      // nach rechts ziehen = zurück
    if (d.scr) d.scr.acc += dt * 2430 / 1.8; else d.seek(d.pos() + dt);
  });
  const up = () => { if (!drag) return; drag = null; c.classList.remove('grabbing'); if (D[n].scr) D[n].jogTouch(false); };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => { const d = D[n]; if (!d.buf) return; e.preventDefault(); manualTransport(d);
    if (d.playing) d.jogBend(-e.deltaY * .6); else d.seek(d.pos() + e.deltaY / 1000 * zoomSec * .1); }, { passive: false });
  c.title = 'Ziehen: im Stand positionieren, beim Abspielen scratchen · Mausrad: Pitch-Bend (Tempo kurz anschieben/bremsen)';
}
function mixRegion(n) {   // geplanter/aktiver Übergang in Track-Sekunden dieses Decks
  const p = mix || nextPlan; if (!p) return null; const d = D[n]; if (!d.item) return null;
  if (p.from === n) { const a = d.timeAtBeat(d.item.down + p.startBar * 4); return [a, a + (p.type === 'echo' ? 2 : p.L * 4) * d.beatLen()]; }
  if (p.to === n) { const a = p.inOff; return [a, a + (p.type === 'echo' ? 0 : p.L * 4 * d.beatLen())]; }
  return null;
}
function waveColor(l, m, h, a) { const s = l + m + h + 1e-6; return `rgba(${Math.round(60 + 195 * l / s * 1.2)},${Math.round(50 + 205 * m / s)},${Math.round(70 + 185 * h / s * 1.4)},${a})`; }
function drawZoom(n) {
  const c = $('#z' + n), g = c.getContext('2d'), W = c.width, H = c.height, d = D[n], col = n === 'A' ? '#2f9bff' : '#ff8a1f';
  g.fillStyle = '#07080a'; g.fillRect(0, 0, W, H);
  if (!d.wave) { g.fillStyle = '#39404d'; g.font = `${12 * dpr}px sans-serif`; g.fillText(tx(d.loading ? `Deck ${n}: lädt …` : `Deck ${n} leer`), 12 * dpr, H / 2 + 4 * dpr); g.fillStyle = col; g.fillRect(W / 2 - dpr, 0, 2 * dpr, H); return; }
  const p = d.pos(), span = zoomSec * d.rate, t0 = p - span / 2, R = d.wave.R, mid = H / 2, it = d.item;
  const reg = mixRegion(n);
  if (reg) { const x0 = (reg[0] - t0) / span * W, x1 = (reg[1] - t0) / span * W; g.fillStyle = 'rgba(255,201,74,.10)'; g.fillRect(x0, 0, Math.max(2, x1 - x0), H); }
  const step = Math.max(1, Math.round(dpr));
  for (let x = 0; x < W; x += step) {
    const i = Math.floor((t0 + x / W * span) * R); if (i < 0 || i >= d.wave.lo.length) continue;
    const l = d.wave.lo[i], m = d.wave.mi[i], h = d.wave.hi[i], hh = Math.min(1, (l + m + h) * 1.25) * H * .46;
    g.fillStyle = waveColor(l, m, h, x < W / 2 ? .55 : 1); g.fillRect(x, mid - hh, step, hh * 2);
  }
  if (it.bpm) {   // Beatgrid
    const b0 = Math.ceil(d.beatAt(t0)), b1 = d.beatAt(t0 + span);
    for (let b = b0; b <= b1; b++) {
      const x = (d.timeAtBeat(b) - t0) / span * W, rel = b - it.down, bar = rel / 4;
      if (rel % 4 === 0 && ((bar - it.phr) % 8 + 8) % 8 === 0) { g.fillStyle = col; g.fillRect(x - dpr, 0, 2 * dpr, H); }
      else if (rel % 4 === 0) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, 0, dpr, H); }
      else { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, 0, dpr, 7 * dpr); g.fillRect(x, H - 7 * dpr, dpr, 7 * dpr); }
    }
    const mark = (bar, c2, txt) => { const x = (d.timeAtBeat(it.down + bar * 4) - t0) / span * W; if (x < 0 || x > W) return; g.fillStyle = c2; g.fillRect(x - dpr, 0, 2 * dpr, H); g.font = `bold ${10 * dpr}px sans-serif`; g.fillText(tx(txt), x + 3 * dpr, 11 * dpr); };
    if (it.introBars) mark(it.introBars, '#3ddc84', 'INTRO-ENDE'); if (it.outroBar < it.nBars) mark(it.outroBar, '#ff5a5a', 'OUTRO');
  }
  const X = t => (t - t0) / span * W;
  if (d.loop || d.loopIn != null) { const a = d.loop ? d.loop[0] : d.loopIn, b = d.loop ? d.loop[1] : a;
    g.fillStyle = d.loop ? 'rgba(61,220,132,.16)' : 'rgba(61,220,132,0)'; g.fillRect(X(a), 0, Math.max(0, X(b) - X(a)), H);
    g.fillStyle = '#3ddc84'; g.fillRect(X(a) - dpr, 0, 2 * dpr, H); if (d.loop) g.fillRect(X(b) - dpr, 0, 2 * dpr, H); }
  d.cues().forEach((t, i) => { if (t == null) return; const x = X(t); if (x < -20 || x > W + 20) return; g.fillStyle = CUECOL[i]; g.fillRect(x - dpr, 0, 2 * dpr, H);
    g.fillRect(x, H - 15 * dpr, 13 * dpr, 15 * dpr); g.fillStyle = '#000'; g.font = `bold ${10 * dpr}px sans-serif`; g.fillText(i + 1, x + 3 * dpr, H - 4 * dpr); });
  if (d.cue != null) { const x = X(d.cue); if (x > -20 && x < W + 20) cueMark(g, x, H, 9 * dpr); }   // CUE-Punkt
  g.fillStyle = '#fff'; g.fillRect(W / 2 - dpr, 0, 2 * dpr, H);
  g.fillStyle = col; g.font = `bold ${11 * dpr}px sans-serif`; g.fillText(n + (d.keylock && WL ? '  🔒 Keylock' : ''), 6 * dpr, 13 * dpr);
}
function drawOver(n) {
  const c = $('#o' + n), g = c.getContext('2d'), W = c.width, H = c.height, d = D[n];
  g.fillStyle = '#07080a'; g.fillRect(0, 0, W, H); if (!d.over) return;
  const O = d.over.length / 3, p = d.pos() / d.dur(), reg = mixRegion(n);
  if (reg) { g.fillStyle = 'rgba(255,201,74,.18)'; g.fillRect(reg[0] / d.dur() * W, 0, Math.max(2, (reg[1] - reg[0]) / d.dur() * W), H); }
  for (let x = 0; x < W; x++) { const o = Math.floor(x / W * O) * 3, l = d.over[o], m = d.over[o + 1], h = d.over[o + 2], hh = Math.min(1, (l + m + h) * 1.1) * H * .48;
    g.fillStyle = waveColor(l, m, h, x / W < p ? .35 : .95); g.fillRect(x, H / 2 - hh, 1, hh * 2); }
  const it = d.item; if (it.bpm && it.voc) { const bx = bar => d.timeAtBeat(it.down + bar * 4) / d.dur() * W, bw = Math.max(1, bx(1) - bx(0));
    for (let k = 0; k < it.voc.length; k++) { const v = +it.voc[k] / 9; if (v > .5) { g.fillStyle = `rgba(120,170,255,${(v - .4).toFixed(2)})`; g.fillRect(bx(k), 0, bw, 3 * dpr); } }
    g.fillStyle = 'rgba(255,138,31,.8)'; for (const c of it.chorus || []) g.fillRect(bx(c), H - 3 * dpr, bx(c + 8) - bx(c), 3 * dpr);
    if (it.bassIn) { g.fillStyle = '#ffd60a'; g.fillRect(bx(it.bassIn) - dpr / 2, 0, dpr, H); } }
  if (it.bpm) { const bx = bar => d.timeAtBeat(it.down + bar * 4) / d.dur() * W;
    if (it.introBars) { g.fillStyle = '#3ddc84'; g.fillRect(bx(it.introBars), 0, dpr, H); } if (it.outroBar < it.nBars) { g.fillStyle = '#ff5a5a'; g.fillRect(bx(it.outroBar), 0, dpr, H); } }
  if (d.loop) { g.fillStyle = 'rgba(61,220,132,.5)'; g.fillRect(d.loop[0] / d.dur() * W, 0, Math.max(2 * dpr, (d.loop[1] - d.loop[0]) / d.dur() * W), H); }
  d.cues().forEach((t, i) => { if (t == null) return; g.fillStyle = CUECOL[i]; g.fillRect(t / d.dur() * W - dpr, 0, 2 * dpr, H * .45); });
  if (d.cue != null) cueMark(g, d.cue / d.dur() * W, H, 5 * dpr);
  g.fillStyle = '#fff'; g.fillRect(p * W - dpr, 0, 2 * dpr, H);
}
const CUE_COL = '#ff9f1c';
function cueMark(g, x, H, s) {           // CUE: orange Linie mit Dreieck oben und unten (wie am CDJ)
  g.fillStyle = CUE_COL; g.fillRect(x - dpr / 2, 0, dpr, H);
  g.beginPath(); g.moveTo(x - s, 0); g.lineTo(x + s, 0); g.lineTo(x, s * 1.1); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(x - s, H); g.lineTo(x + s, H); g.lineTo(x, H - s * 1.1); g.closePath(); g.fill();
}
const CUECOL = ['#ff3b30', '#ff9500', '#ffd60a', '#34c759', '#00c7be', '#0a84ff', '#bf5af2', '#ff375f'];
const fmtBeats = b => b >= 1 ? String(Math.round(b * 100) / 100) : '1/' + Math.round(1 / b);
const vuLvl = { A: 0, B: 0, M: 0 }, tbuf = new Float32Array(512);
function peak(an) { if (!an) return 0; an.getFloatTimeDomainData(tbuf); let m = 0; for (let i = 0; i < tbuf.length; i++) m = Math.max(m, Math.abs(tbuf[i])); return m; }
function setVu(k, el, v) { vuLvl[k] = Math.max(v, vuLvl[k] * .9); el.style.height = Math.min(100, vuLvl[k] * 110) + '%'; }
let frame = 0;
function loop() {
  engineTick(); frame++;
  for (const n of ['A', 'B']) {
    const d = D[n]; drawZoom(n); if (frame % 3 === 0) drawOver(n);
    $(`[data-play=${n}]`).classList.toggle('on', d.playing); $(`[data-play=${n}]`).textContent = d.playing ? '❚❚' : '▶';
    if (d.item && d.item.bpm) { $('#bpm' + n).textContent = d.bpm().toFixed(1); const pc = (d.rate - 1) * 100; $('#pv' + n).textContent = (pc >= 0 ? '+' : '') + pc.toFixed(2) + ' %'; $('#pp' + n).textContent = pc.toFixed(1);
      if (document.activeElement !== $('#p' + n)) $('#p' + n).value = Math.round(pc * 100); }
    $('#pfl' + n).classList.toggle('on', d.pfl); $('#fx' + n).classList.toggle('on', d.fx.on);
    const lb = d.loop ? d.loopBeats() : d.autoSize; $('#lauto' + n).textContent = fmtBeats(lb); $('#lauto' + n).classList.toggle('on', !!d.loop);
    $('#lrel' + n).textContent = d.loop ? 'EXIT' : 'RELOOP'; $('#key' + n).classList.toggle('on', d.keylock && WL);
    if (frame % 6 === 0) { const c = d.cues(); for (let i = 0; i < 8; i++) { const el = $('#hc' + n + i), set = c[i] != null; el.classList.toggle('set', set); el.style.setProperty('--cc', CUECOL[i]); } }
    const rem = d.remaining(); $('#tm' + n).textContent = d.buf ? (d.loop ? '⟳ LOOP' : '-' + fmt(rem)) : '-0:00'; $('#tm' + n).classList.toggle('warn', d.playing && rem < 30);
    const o = D[other(n)]; $(`[data-sync=${n}]`).classList.toggle('on', !!(d.item && o.item && d.playing && o.playing && Math.abs(d.bpm() - o.bpm()) < .05));
    if (ctx) setVu(n, $('#vu' + n), d.playing ? peak(d.an) : 0);
  }
  if (ctx && masterAn) setVu('M', $('#vuM'), peak(masterAn));
  drawAutomation();
  if (frame % 10 === 0) updStatus();
  requestAnimationFrame(loop);
}
function updStatus() {
  const now = ctx ? ctx.currentTime : 0, info = $('#mixInfo');
  for (const n of ['A', 'B']) { $('#st' + n).textContent = ''; $('#st' + n).classList.toggle('live', !!mix && (mix.from === n || mix.to === n)); }   // nur während des Übergangs farbig
  if (mix) {
    info.innerHTML = `<b>ÜBERGANG LÄUFT</b>${esc(mix.label)}<br>noch ${fmt(mix.tEnd - now)}`;
    $('#st' + mix.from).textContent = '⤵ blendet aus · ' + mix.label; $('#st' + mix.to).textContent = '⤴ blendet ein';
  } else if (auto && nextPlan) {
    const tin = nextPlan.t0 - now, nx = D[nextPlan.to].item;
    info.innerHTML = `<b>AUTOMIX</b>Nächster: ${esc(nx ? nx.title : '')}<br>in ${fmt(tin)} · ${esc(nextPlan.label)}`;
    $('#st' + nextPlan.from).textContent = `Übergang in ${fmt(tin)} bei Takt ${nextPlan.startBar + 1}${D[nextPlan.from].item.outroBar < D[nextPlan.from].item.nBars ? ' (Outro)' : ''}`;
    $('#st' + nextPlan.to).textContent = `Als Nächstes · Tempo ${((nextPlan.r - 1) * 100).toFixed(1)} % · startet auf dem Downbeat`;
    $('#autoHint').textContent = `Nächster Übergang in ${fmt(tin)} · ${nextPlan.label} · Ziel-Energie ${targetEn().toFixed(1)}`;
  } else { info.innerHTML = auto ? '<b>AUTOMIX</b>bereitet vor …' : 'Automix aus<br><span class="hint">Manuell mixen oder AUTOMIX drücken</span>'; $('#autoHint').textContent = auto ? '' : 'Automix ist aus.'; }
  $('#clock').textContent = new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

/* ---------- ⚙ Setup: Audio-Ausgang & Controller ---------- */
function audioCfg() { try { return JSON.parse(localStorage.getItem('abidj-audio') || '{}'); } catch (e) { return {}; } }
function saveAudioCfg() { try { localStorage.setItem('abidj-audio', JSON.stringify({ dev: $('#outDev').value, four: outMode.four, phonesCh: outMode.phonesCh })); } catch (e) {} }
function phonesHelp() {                  // 4-Kanal gewünscht, aber das System meldet nur 2 Kanäle → so schaltet man sie frei
  const mac = /Mac/i.test(navigator.platform || navigator.userAgent || '');
  return mac ? '⚠ Das Pult liefert der App nur 2 Kanäle – deshalb bleibt der Kopfhörer stumm. Abhilfe (einmalig): Programm „Audio-MIDI-Setup“ öffnen → links das Pult (z. B. DDJ-ERGO) wählen → „Lautsprecher konfigurieren …“ → „Quadrophonie“ (bzw. 4 Kanäle) → „Übernehmen“ → LazyDJ neu starten.'
    : '⚠ Das Pult liefert der App nur 2 Kanäle – deshalb bleibt der Kopfhörer stumm. Abhilfe (einmalig): Windows-Sound-Einstellungen → Wiedergabe → Pult wählen → „Konfigurieren“ → „Quadrophonie“ → LazyDJ neu starten. Falls nicht angeboten: Pioneer-Treiber installieren.';
}
function chanTest() {                    // Kanäle 1–4 nacheinander anpiepen (steigende Tonhöhe) – zeigt, wo Master und Kopfhörer liegen
  initAudio(); const mc = ctx.destination.maxChannelCount;
  if (mc < 4) { toast(tx('Das Gerät meldet nur 2 Kanäle') + ' – ' + tx('Kopfhörer-Ausgang nicht verfügbar (Hinweis im Setup)')); updOutInfo(); return false; }
  const m = ctx.createChannelMerger(4), t0 = ctx.currentTime + .05; m.connect(ctx.destination);
  for (let i = 0; i < 4; i++) { const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + i * .7; o.frequency.value = 440 * Math.pow(1.26, i);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .02); g.gain.setTargetAtTime(0, t + .4, .05); o.connect(g); g.connect(m, 0, i); o.start(t); o.stop(t + .6);
    setTimeout(() => toast(`Testton auf Kanal ${i + 1}`), (t - ctx.currentTime) * 1000); }
  setTimeout(() => { try { m.disconnect(); } catch (e) {} }, 3200); return true;
}
function updOutInfo() {
  if (!ctx) return; const mc = ctx.destination.maxChannelCount, four = outMode.four && mc >= 4;
  $('#outInfo').innerHTML = `Gerät hat ${mc} Ausgangskanäle · ${four ? `<b style="color:var(--ok)">4-Kanal aktiv</b>: Master auf ${outMode.phonesCh === 2 ? '1/2' : '3/4'}, Kopfhörer auf ${outMode.phonesCh === 2 ? '3/4' : '1/2'}` : 'Stereo: alles auf 1/2 (kein Vorhören)'}`
    + (outMode.four && mc < 4 ? `<div class="warnbox">${phonesHelp()}</div>` : '');
}
async function listOutputs(auto) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
  const ds = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput'), cfg = audioCfg(), sel = $('#outDev');
  sel.innerHTML = ds.map(d => `<option value="${esc(d.deviceId)}">${esc(d.label || ('Audiogerät ' + d.deviceId.slice(0, 6)))}</option>`).join('');
  let pick = cfg.dev && ds.some(d => d.deviceId === cfg.dev) ? cfg.dev : null;
  const ergo = ds.find(d => /ergo|ddj|pioneer/i.test(d.label));
  if (!pick && auto && ergo) { pick = ergo.deviceId; outMode.four = true; toast('Pioneer-Soundkarte erkannt – Master 1/2, Kopfhörer 3/4'); }
  if (pick) { sel.value = pick; try { await setOutputDevice(pick); } catch (e) { console.warn(e); } }
  $('#four').checked = outMode.four; $('#phCh').value = outMode.phonesCh; routeOutput(); updOutInfo(); saveAudioCfg();
}
function setupSelUi() {
  try { const w = localStorage.getItem('abidj-excl'); $('#exclWords').value = w != null ? w : DEFAULT_EXCL; } catch (e) { $('#exclWords').value = DEFAULT_EXCL; }
  try { const q = +localStorage.getItem('abidj-qlen'); if ([6, 10, 15].includes(q)) QPLAN.n = q; } catch (e) {}
  if ($('#qLen')) { $('#qLen').value = String(QPLAN.n); $('#qLen').onchange = () => { QPLAN.n = +$('#qLen').value || 6; try { localStorage.setItem('abidj-qlen', String(QPLAN.n)); } catch (e) {}
    if (auto) { trimQueue(); refill(); renderQueue(); } toast(`Automix plant ${QPLAN.n} Songs voraus`); }; }
  try { ORIG.only = localStorage.getItem('abidj-orig') !== '0'; } catch (e) {}
  if ($('#origOnly')) { $('#origOnly').checked = ORIG.only; $('#origOnly').onchange = () => { ORIG.only = $('#origOnly').checked; try { localStorage.setItem('abidj-orig', ORIG.only ? '1' : '0'); } catch (e) {}
    sugCache.key = ''; if (auto) { queue = queue.filter(q => wishOf.has(q.id)); refill(); renderQueue(); } toast(ORIG.only ? 'Automix: nur Originalversionen' : 'Automix: auch Remixe & Versionen'); }; }
  $('#exclWords').onchange = () => { try { localStorage.setItem('abidj-excl', $('#exclWords').value); } catch (e) {} exclRe = null; if (auto) { queue = queue.filter(q => wishOf.has(q.id)); refill(); renderQueue(); } };
  if ($('#retagBtn')) $('#retagBtn').onclick = () => retagLibrary(true);
  $('#popBtn').onclick = () => popFetchAll(false); $('#popTest').onclick = popTest;
  const n = lib.filter(t => t.pop != null).length; $('#popInfo').textContent = `${n} von ${lib.length} Songs mit Bekanntheitswert`;
}
function setupAudioUi() {
  const c = audioCfg(); outMode.four = !!c.four; outMode.phonesCh = c.phonesCh ?? 2;
  $('#outDev').onchange = async () => { try { await setOutputDevice($('#outDev').value); } catch (e) { toast('Ausgabegerät nicht verfügbar'); } updOutInfo(); saveAudioCfg(); };
  $('#four').onchange = () => { outMode.four = $('#four').checked; const ok = routeOutput(); if (outMode.four && !ok) toast('Dieses Gerät hat weniger als 4 Kanäle'); updOutInfo(); saveAudioCfg(); };
  $('#phCh').onchange = () => { outMode.phonesCh = +$('#phCh').value; routeOutput(); updOutInfo(); saveAudioCfg(); };
  $('#outRefresh').onclick = () => listOutputs(false);
  if ($('#chanTest')) $('#chanTest').onclick = chanTest;
  if (ctx && ctx.addEventListener) ctx.addEventListener('sinkchange', () => { routeOutput(); updOutInfo(); setTimeout(() => { routeOutput(); updOutInfo(); }, 400); });   // Kanalzahl kommt manchmal verzögert
  $('#cueTest').onclick = () => { initAudio(); if (!(outMode.four && ctx.destination.maxChannelCount >= 4)) { toast(outMode.four ? 'Kein Kopfhörer-Ausgang: das Gerät meldet nur 2 Kanäle – Hinweis im Setup' : 'Erst den 4-Kanal-Modus einschalten'); updOutInfo(); return; }
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.2, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .6); o.connect(g); g.connect(cueBus); o.start(); o.stop(ctx.currentTime + .6); };
  $('#midiPreset').onchange = () => { MIDI.preset = $('#midiPreset').value || null; saveCustom(); buildMap(); renderMidiTable(); };
  $('#midiReset').onclick = () => { if (confirm(tx('Alle eigenen MIDI-Zuordnungen löschen?'))) { MIDI.custom = {}; saveCustom(); buildMap(); renderMidiTable(); } };
  MIDI.onLog = m => { const e = $('#midiLog'); if (e) e.textContent = 'MIDI-Monitor (neueste oben):\n' + m; };
  if (navigator.mediaDevices) navigator.mediaDevices.addEventListener('devicechange', () => listOutputs(true));
  listOutputs(true);
}
function renderMidiStatus(err) {
  const el = $('#midiStat'); if (!el) return;
  el.textContent = err || (MIDI.inputs.length ? 'Verbunden: ' + MIDI.inputs.map(i => i.name).join(', ') : 'Kein Controller gefunden – Pult per USB anschließen und einschalten');
  $('#ctlStat').textContent = MIDI.inputs.length ? '🎛 ' + MIDI.inputs[0].name : '🎛 kein Pult'; $('#ctlStat').classList.toggle('on', !!MIDI.inputs.length);
  $('#midiPreset').value = MIDI.preset || ''; renderMidiTable();
}
function renderMidiTable() {
  const el = $('#midiTbl'); if (!el) return;
  el.innerHTML = `<table><thead><tr><th>Funktion</th><th>Zuordnung</th><th></th></tr></thead><tbody>${Object.values(MF).map(F => `<tr class="${MIDI.learn === F.id ? 'playA' : ''}"><td>${esc(F.label)}</td><td class="hint">${esc(bindingLabel(F.id))}</td>
    <td class="act"><button data-learn="${F.id}">${MIDI.learn === F.id ? '… Pult bewegen' : 'Lernen'}</button>${MIDI.custom[F.id] ? ` <button data-unlearn="${F.id}" title="eigene Zuordnung entfernen">↺</button>` : ''}</td></tr>`).join('')}</tbody></table>`;
}

/* ---------- Start ---------- */
function onLangChange() { renderGenres(); updStatus(); if (API.setDjState) API.setDjState(djSnapshot()); pushNow(); }
$('#langBtn').onclick = () => setLang(I18N.lang === 'en' ? 'de' : 'en');
$('#langSel').onchange = () => setLang($('#langSel').value);
function hideSplash() { const s = $('#splash'); if (!s || s.classList.contains('out')) return; s.classList.add('out'); setTimeout(() => { s.hidden = true; }, 600); }
if ($('#splash') && $('#splash').addEventListener) { $('#splash').addEventListener('click', hideSplash); setTimeout(hideSplash, 2200); }   // Startbild ~2 s, Klick überspringt
(async function start() {
  initLang();
  if (API.libBackups) { const fill = async () => { const L = await API.libBackups(), s = $('#bakSel'); s.textContent = '';
      const o0 = document.createElement('option'); o0.value = ''; o0.textContent = tx(L.length ? 'Sicherung wählen …' : 'Noch keine Sicherung'); s.append(o0);
      for (const b of L) { const o = document.createElement('option'); o.value = b.i; o.textContent = new Date(b.t).toLocaleString(I18N.lang === 'en' ? 'en-GB' : 'de-DE', { dateStyle: 'short', timeStyle: 'short' }); s.append(o); } };
    $('#bakSel').onfocus = fill; fill();
    $('#bakRestore').onclick = async () => { const i = $('#bakSel').value; if (!i) { toast('Erst eine Sicherung wählen'); return; }
      const old = await API.libBackupLoad(i); if (!Array.isArray(old)) { toast('Sicherung nicht lesbar'); return; }
      const byPath = new Map(old.map(o => [o.path, o])); let n = 0;
      for (const t of lib) { const o = byPath.get(t.path); if (!o) continue; let ch = false;
        for (const k of ['title', 'artist', 'year', 'album', 'genre']) if (o[k] && o[k] !== t[k]) { t[k] = o[k]; ch = true; }
        if (ch) { t._gf = null; t._wk = null; t._vo = null; n++; } }
      if (!n) { toast('Keine Unterschiede zur Sicherung'); return; }
      annotateAll(); scheduleSave(); renderLib(); toast(`${n} Songs aus der Sicherung korrigiert`); }; }
  $('#cleanBtn').onclick = cleanMissing; $('#restoreBtn').onclick = restoreRemoved; renderRemovedInfo();
  try { $('#eventName').value = localStorage.getItem('abidj-event') || ''; } catch (e) {}
  $('#eventName').onchange = () => { try { localStorage.setItem('abidj-event', $('#eventName').value); } catch (e) {} pushNow(); };
  initAudio(); epoch = Date.now() - ctx.currentTime * 1000; masterAn = ctx.createAnalyser(); masterAn.fftSize = 512; master.connect(masterAn);
  master.gain.value = 1; sizeCanvases();
  if (API.libLoad) { try { for (const o of await API.libLoad()) addItem(o); } catch (e) {} }
  if (API.repertoire) { try { REP = parseRep(await API.repertoire()); } catch (e) {} }
  try { const b = localStorage.getItem('abidj-birth'); if (b) $('#birth').value = b; } catch (e) {}
  annotateAll();
  try { const g = JSON.parse(localStorage.getItem('abidj-genre') || 'null'); if (g && g.set) { GP.mode = g.mode; GP.set = new Set(g.set.filter(x => GENRE_IDS.includes(x))); if (!GP.set.size) GP.mode = null; } } catch (e) {}
  eraBounds(); try { const e = JSON.parse(localStorage.getItem('abidj-era') || 'null'); if (e && e.lo && e.hi) { ERA.lo = clamp(+e.lo, ERA.min, ERA.max); ERA.hi = clamp(+e.hi, ERA.min, ERA.max); ERA.mode = e.mode === 'only' || e.mode === 'prefer' ? e.mode : null; } } catch (e) {}
  renderGenres(); setTimeout(retagLibrary, 3000);
  renderLib(); renderQueue(); renderWishes(); renderHist(); renderRep(); updAnal(); updStatus(); pushLibGuests();
  requestAnimationFrame(loop);
  await new Promise(r => setTimeout(r, 0));          // midi.js ist dann sicher geladen
  try { setupSelUi(); if (typeof midiInit === 'function') midiInit(); setupAudioUi(); } catch (e) { console.warn('Controller/Audio-Setup', e); }
  await testWorker(); anReady = true; for (const x of lib) if (x.status === 'analysiere') x.status = 'neu'; kickAnalysis();
})();
