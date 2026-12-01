/* ===== LazyDJ: 💡 Vorschläge für manuelles Mixen =====
   Knopf in der Bibliothek blendet rechts eine schmale Liste ein: Songs, die jetzt als Nächstes passen –
   gleiche Bewertung wie der Automix (rankNext): Party-Zeit/Stimmung, Publikum (Jahrgang), Tempo, Tonart, Energie,
   Genre-Wahl, Playlist-Pool und – wenn der Sensor läuft – die Tanzfläche.
   Bezug: der laufende Song; ist auf dem anderen Deck schon etwas geladen, der Song danach.
   Übernehmen: Doppelklick/▶ = auf das freie Deck · 🎧 = im Kopfhörer vorhören (nur 4-Kanal-Modus, nie im Saal). */
const SG = { on: false, n: 14, sig: '', t: 0, list: [], ref: null, pv: { id: null, src: null, g: null, timer: 0 } };
try { SG.on = localStorage.getItem('abidj-sugg') === '1'; } catch (e) {}

function sgRef() {                        // Bezugs-Song und was auf welchem Deck liegt
  const c = curDeck(), cur = c && c.item ? c : null;
  if (cur) { const o = D[cur === D.A ? 'B' : 'A'];
    return sgQueued(o) ? { item: o.item, deck: o.n, after: true } : { item: cur.item, deck: cur.n }; }
  for (const n of ['A', 'B']) if (D[n].item) return { item: D[n].item, deck: n, idle: true };
  return null;
}
function sgQueued(d) {                   // liegt auf dem Deck der NÄCHSTE Song bereit? Nicht, wenn es der eben ausgeblendete (schon gespielte) ist
  if (!d || !d.item || d.playing) return false;
  if (playedIds().has(d.item.id)) return false;
  const dur = typeof d.dur === 'function' ? d.dur() : 0, pos = typeof d.pos === 'function' ? d.pos() : 0;
  return !(dur && pos > dur * .5);
}
function sgCompute() {
  const r = sgRef(), ex = new Set([D.A.item && D.A.item.id, D.B.item && D.B.item.id].filter(Boolean));
  const { list } = rankNext(r ? r.item : null, ex, { suggest: true });
  SG.ref = r; SG.list = list.slice(0, SG.n).map(x => x.t); SG.t = Date.now(); return SG.list;
}
function sgSig() {
  const r = sgRef(), fl = typeof FLOOR !== 'undefined' && FLOOR.on && FLOOR.mood ? FLOOR.mood.lvl : '-';
  return [r && r.item.id, r && r.after, $('#mood') && $('#mood').value, $('#birth') && $('#birth').value, GP.mode, [...GP.set].join(), typeof ERA !== 'undefined' ? [ERA.mode, ERA.lo, ERA.hi].join('-') : '', fl,
    history.length, typeof PLS !== 'undefined' ? PLS.pool : '', lib.length].join('|');
}
function sgRefresh() { if (SG.on) sgRender(true); }   // sofort neu rechnen (Genre, Ära, Stimmung geändert)
function sgFreeDeck() {                   // wie Doppelklick in der Bibliothek: das Deck, das gerade nicht spielt
  if (!D.A.playing && (D.B.playing || !D.A.item)) return 'A';
  if (!D.B.playing) return 'B';
  return null;
}
function sgLoad(t) {
  const n = sgFreeDeck(); if (!n) { toast('Beide Decks spielen – erst eins stoppen'); return; }
  sgPreviewStop(); loadDeck(n, t);
}

/* ---------- Anzeige ---------- */
function sgRender(force) {
  const box = $('#sgList'); if (!box || !SG.on) return;
  const sig = sgSig(); if (!force && sig === SG.sig && Date.now() - SG.t < 60000) return;
  SG.sig = sig; sgCompute();
  const r = SG.ref, head = $('#sgRef');
  if (head) { head.textContent = ''; if (r) { head.append(tx(r.after ? `nach Deck ${r.deck}:` : r.idle ? `zu Deck ${r.deck}:` : `zu Deck ${r.deck} (läuft):`) + ' ');
      const b = document.createElement('b'); b.setAttribute('translate', 'no'); b.textContent = r.item.title || ''; head.append(b); }
    else head.append(tx('nach Party-Zeit, Publikum und Stimmung')); }
  const ref = r ? r.item : null;
  box.innerHTML = SG.list.map(t => {
    const dB = ref && ref.bpm && t.bpm ? (t.bpm / ref.bpm - 1) * 100 : null, kOk = ref && ref.key && t.key ? keyOk(ref.key, t.key) : null;
    return `<div class="sgi${SG.pv.id === t.id ? ' pv' : ''}" data-sid="${t.id}" draggable="true"><div class="lcov sgc" data-cid="${t.id}"></div>
      <div class="sgt"><span translate="no">${esc(t.title)}</span><small translate="no">${esc(t.artist || '')}</small></div>
      <div class="sgm"><span title="${dB != null ? (dB >= 0 ? '+' : '') + dB.toFixed(1) + ' %' : ''}">${t.bpm ? t.bpm.toFixed(0) : '–'}</span><span class="${kOk ? 'ok' : ''}" title="${kOk ? tx('Tonart passt (harmonisch)') : ''}">${esc(t.key || '–')}</span></div>
      <button class="small" data-sl="${t.id}" title="Auf das freie Deck laden">▶</button><button class="small${SG.pv.id === t.id ? ' on' : ''}" data-sp="${t.id}" title="Im Kopfhörer vorhören (4-Kanal-Modus)">🎧</button></div>`;
  }).join('') || `<div class="hint" style="padding:12px">${tx('Keine passenden Songs gefunden')}</div>`;
  if (typeof coverWant === 'function') for (const el of box.querySelectorAll ? box.querySelectorAll('.sgc') : []) { const id = +el.dataset.cid, t = byId(id);
    coverWant(t, u => { el.style.backgroundImage = `url("${u}")`; el.classList.add('has'); }); }
}
function sgShow(on) {
  SG.on = on; try { localStorage.setItem('abidj-sugg', on ? '1' : '0'); } catch (e) {}
  const p = $('#sgPanel'), w = $('#libWrap'), b = $('#sgBtn'); if (p) p.hidden = !on; if (w) w.classList.toggle('sgon', on); if (b) b.classList.toggle('on', on);
  if (!on) sgPreviewStop(); else sgRender(true);
}

/* ---------- 🎧 Vorhören: eigener kleiner Player direkt auf den Kopfhörer-Bus, belegt kein Deck ---------- */
function sgPreviewStop() {
  const p = SG.pv; clearTimeout(p.timer);
  if (p.src) { try { const now = ctx.currentTime; p.g.gain.setTargetAtTime(0, now, .03); p.src.stop(now + .15); } catch (e) {} }
  const had = p.id != null; p.id = null; p.src = null; p.g = null; if (had && SG.on) { SG.sig = ''; sgMark(); }
}
function sgMark() { const box = $('#sgList'); if (!box || !box.querySelectorAll) return;
  for (const el of box.querySelectorAll('.sgi')) { const on = +el.dataset.sid === SG.pv.id; el.classList.toggle('pv', on); const b = el.querySelector('[data-sp]'); if (b) b.classList.toggle('on', on); } }
function sgPreviewStart(t) {             // Startpunkt: erster Refrain, sonst gut ein Drittel des Songs
  if (!t || !t.dur) return 0;
  if (t.bpm && Array.isArray(t.chorus) && t.chorus.length) { const s = (t.firstBeat || 0) + ((t.down || 0) + 4 * t.chorus[0]) * 60 / t.bpm; if (s > 0 && s < t.dur - 20) return s; }
  return Math.min(t.dur * .35, Math.max(0, t.dur - 35));
}
async function sgPreview(t) {
  if (!t) return; if (SG.pv.id === t.id) { sgPreviewStop(); return; }
  sgPreviewStop(); initAudio();
  if (!(outMode.four && ctx.destination.maxChannelCount >= 4)) { toast('Vorhören braucht den 4-Kanal-Modus (⚙ Setup → Audio) – sonst wäre es im Saal zu hören'); return false; }
  SG.pv.id = t.id; sgMark();
  try {
    const buf = await ctx.decodeAudioData(await API.readFile(t.path)); if (SG.pv.id !== t.id) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), now = ctx.currentTime; src.buffer = buf;
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + .08); src.connect(g); g.connect(cueBus);
    src.start(now, sgPreviewStart(t), 30); SG.pv.src = src; SG.pv.g = g;
    src.onended = () => { if (SG.pv.src === src) sgPreviewStop(); };
    return true;
  } catch (e) { toast('Datei nicht lesbar: ' + t.title); sgPreviewStop(); return false; }
}

/* ---------- Bedienung ---------- */
(function sgUi() {
  const b = $('#sgBtn'); if (b) b.onclick = () => sgShow(!SG.on);
  const x = $('#sgClose'); if (x) x.onclick = () => sgShow(false);
  const box = $('#sgList'); if (!box || !box.addEventListener) return;
  box.addEventListener('click', e => { const l = e.target.closest('[data-sl]'), p = e.target.closest('[data-sp]');
    if (l) sgLoad(byId(+l.dataset.sl)); else if (p) sgPreview(byId(+p.dataset.sp)); });
  box.addEventListener('dblclick', e => { const r = e.target.closest('[data-sid]'); if (r && !e.target.closest('button')) sgLoad(byId(+r.dataset.sid)); });
  box.addEventListener('dragstart', e => { const r = e.target.closest('[data-sid]'); if (!r || !e.dataTransfer) return; const t = byId(+r.dataset.sid);
    if (t) { e.dataTransfer.setData('text/lazydj-paths', JSON.stringify([t.path])); e.dataTransfer.effectAllowed = 'copy'; } });
  setInterval(() => { if (SG.on && $('#v-lib').classList.contains('act')) sgRender(); }, 3000);   // neu, sobald sich Deck, Stimmung, Genre, Tanzfläche … ändern
  if (SG.on) setTimeout(() => sgShow(true), 0);
})();
