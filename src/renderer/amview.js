/* ===== LazyDJ: Automix-Ansicht – Albumcover der gespielten, laufenden und nächsten Songs =====
   Das Cover-Band wandert während eines Übergangs von rechts nach links (synchron zum Fortschritt des Mixes).
   Cover: Zwischenspeicher → eingebettetes Bild in der Datei → (optional) Deezer; sonst farbige Kachel mit Initialen. */
const AMV = { on: false, raf: 0, tiles: new Map(), loading: false, todo: [] };
const COVERS = new Map();                 // Song-ID → Bild-URL | 'none' | 'pending'
const AMV_PAST = 4, AMV_NEXT = 6;

function amvItems(now) {                  // Liste fürs Band + Mittelpunkt (kommazahlig während eines Übergangs)
  const hist = history.map(h => byId(h.id)).filter(Boolean);
  const cd = curDeck(), live = cd && cd.item;
  let list = hist.slice(-AMV_PAST - 1);
  if (live && list[list.length - 1] !== live && !(mix && D[mix.from].item === list[list.length - 1])) list = [...list, live].slice(-AMV_PAST - 1);
  let center = list.length - 1;
  if (mix && ctx && list.length > 1 && D[mix.to].item === list[list.length - 1]) {
    const p = clamp(((now ?? ctx.currentTime) - mix.t0) / Math.max(.1, mix.tEnd - mix.t0), 0, 1);
    center = list.length - 2 + p;                                    // alter Song in der Mitte → neuer rückt nach
  }
  const seen = new Set(list.map(t => t.id));
  for (const t of queue) { if (list.length - Math.ceil(center) > AMV_NEXT) break; if (!seen.has(t.id)) { list.push(t); seen.add(t.id); } }
  return { list, center: Math.max(0, center) };
}
const amvHue = s => { let h = 0; for (const c of String(s || '?')) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const amvInitials = t => String(t.artist || t.title || '?').split(/[\s&,-]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
function amvTile(t) {
  let el = AMV.tiles.get(t.id); if (el) return el;
  el = document.createElement('div'); el.className = 'amv-tile';
  const art = document.createElement('div'); art.className = 'amv-art'; const h = amvHue(t.artist + t.title);
  art.style.background = `linear-gradient(135deg,hsl(${h},55%,38%),hsl(${(h + 50) % 360},60%,18%))`;
  const ini = document.createElement('span'); ini.textContent = amvInitials(t); art.append(ini);
  const cap = document.createElement('div'); cap.className = 'amv-cap'; cap.setAttribute('translate', 'no');
  const b = document.createElement('b'); b.textContent = t.title || ''; const s = document.createElement('span'); s.textContent = t.artist || ''; cap.append(b, s);
  el.append(art, cap); $('#amvBand').append(el); AMV.tiles.set(t.id, el); amvWantCover(t); return el;
}
function amvSetArt(t) { const el = AMV.tiles.get(t.id), u = COVERS.get(t.id); if (!el || !u || u === 'none' || u === 'pending') return;
  const art = el.querySelector('.amv-art'); if (art.dataset.u === u) return; art.dataset.u = u; art.style.background = `center/cover no-repeat url("${u}")`; art.textContent = ''; }

/* ---------- Cover laden (nacheinander, damit nichts hängt) ---------- */
const COVER_CB = new Map();              // Song-ID → Rückrufe, sobald das Cover da ist (Bibliothek, Decks, Automix-Ansicht)
function coverWant(t, cb, urgent) {
  if (!t) return; const u = COVERS.get(t.id);
  if (u && u !== 'pending') { if (u !== 'none' && cb) cb(u); return; }
  if (cb) { if (!COVER_CB.has(t.id)) COVER_CB.set(t.id, []); COVER_CB.get(t.id).push(cb); }
  if (!u) { COVERS.set(t.id, 'pending'); urgent ? AMV.todo.unshift(t) : AMV.todo.push(t); amvPump(); }
  else if (urgent) { const i = AMV.todo.indexOf(t); if (i > 0) { AMV.todo.splice(i, 1); AMV.todo.unshift(t); } }
}
function amvWantCover(t) { coverWant(t, () => amvSetArt(t), true); }
async function amvPump() {
  if (AMV.loading) return; AMV.loading = true;
  while (AMV.todo.length) { const t = AMV.todo.shift(); try { COVERS.set(t.id, (await amvFetchCover(t)) || 'none'); } catch (e) { COVERS.set(t.id, 'none'); }
    const u = COVERS.get(t.id), cbs = COVER_CB.get(t.id) || []; COVER_CB.delete(t.id); if (u !== 'none') for (const f of cbs) try { f(u); } catch (e) {} }
  AMV.loading = false;
}
async function amvFetchCover(t) {
  if (!API.coverGet) return null;
  let r = await API.coverGet(t.path, t.dzc || '');
  if (!r && dzCoverOn() && t.dzc === undefined && API.popLookup && t.title) {       // fehlt: Cover-Adresse einmalig bei Deezer nachschlagen (nur Interpret + Titel)
    const q = await API.popLookup(t.artist || '', t.title); t.dzc = (q && q.cover) || '';
    if (q && q.found && t.pop == null) { t.pop = q.pop; t.dzg = q.dzGenre || ''; t._gf = null; }
    scheduleSave(); if (t.dzc) r = await API.coverGet(t.path, t.dzc);
  }
  if (!r) return null; if (r.url) return r.url;
  const src = `data:${r.mime};base64,${r.b64}`, small = await amvShrink(src);
  if (small && API.coverPut) API.coverPut(t.path, small);
  return small || src;
}
function amvShrink(src, size = 320) {     // auf 320×320 verkleinern (Speicher und Zwischenspeicher klein halten)
  return new Promise(res => { if (typeof Image === 'undefined') return res(null); const im = new Image();
    im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), s = Math.min(im.width, im.height);
      g.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, size, size); res(c.toDataURL('image/jpeg', .86)); } catch (e) { res(null); } };
    im.onerror = () => res(null); im.src = src; });
}
function dzCoverOn() { try { return localStorage.getItem('abidj-dzcover') !== '0'; } catch (e) { return true; } }

/* ---------- Zeichnen ---------- */
function amvTick() {
  if (!AMV.on) { AMV.raf = 0; return; }
  const now = ctx ? ctx.currentTime : 0, { list, center } = amvItems(now);
  const W = window.innerWidth || 1200, sp = Math.min(W * .17, 270), keep = new Set();
  list.forEach((t, i) => {
    const x = i - center, ax = Math.abs(x); if (ax > 4.2) return; keep.add(t.id);
    const el = amvTile(t), sc = 1 + .6 * Math.max(0, 1 - ax);
    el.style.transform = `translate(-50%,-50%) translateX(${x * sp + Math.sign(x) * Math.min(1, ax) * sp * .25}px) scale(${sc})`;
    el.style.opacity = String(Math.max(0, 1 - Math.max(0, ax - .6) * .28)); el.style.zIndex = String(100 - Math.round(ax * 10));
    el.classList.toggle('cur', ax < .5); el.classList.toggle('past', x < -.5);
  });
  for (const [id, el] of AMV.tiles) if (!keep.has(id)) { el.remove(); AMV.tiles.delete(id); }
  const c = list[Math.round(center)];
  $('#amvT').textContent = c ? c.title || '' : tx('Noch keine Songs gespielt'); $('#amvA').textContent = c ? [c.artist, c.year].filter(Boolean).join(' · ') : '';
  const d = c && (D.A.item === c ? D.A : D.B.item === c ? D.B : null);
  $('#amvP').style.width = d && d.dur() ? (100 * d.pos() / d.dur()) + '%' : '0';
  $('#amvEl').textContent = d && d.dur() ? fmt(d.pos()) : ''; $('#amvRem').textContent = d && d.dur() ? '-' + fmt(d.dur() - d.pos()) : '';
  const bg = c && COVERS.get(c.id); $('#amvBg').style.backgroundImage = bg && bg !== 'none' && bg !== 'pending' ? `url("${bg}")` : 'none';
  let nx = '';
  if (mix) nx = tx('Übergang läuft') + ' · ' + tx(mix.label);
  else if (auto && nextPlan && D[nextPlan.to].item) nx = `${tx('Als Nächstes')}: ${D[nextPlan.to].item.title} · ${tx('in ' + fmt(nextPlan.t0 - now))} · ${tx(nextPlan.label)}`;
  else if (queue[0]) nx = `${tx('Als Nächstes')}: ${queue[0].title}`;
  $('#amvNext').textContent = nx;
  $('#amvAuto').classList.toggle('on', auto);
  const qr = $('#gImg'); $('#amvQr').hidden = !(typeof guestOn !== 'undefined' && guestOn && qr && qr.src); if (!$('#amvQr').hidden) $('#amvQrImg').src = qr.src;
  AMV.raf = requestAnimationFrame(amvTick);
}
function amvShow(on) {
  AMV.on = !!on; $('#amView').hidden = !AMV.on; document.body.classList.toggle('amv-open', AMV.on); $('#amvBtn').classList.toggle('on', AMV.on);
  if (AMV.on && !AMV.raf) AMV.raf = requestAnimationFrame(amvTick);
  if (!AMV.on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
}
$('#amvBtn').onclick = () => amvShow(!AMV.on);
$('#amvClose').onclick = () => amvShow(false);
$('#amvFull').onclick = () => { const de = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (de.requestFullscreen) de.requestFullscreen().catch(() => {}); };
$('#amvAuto').onclick = () => $('#autoBtn').click();
$('#amvMix').onclick = () => $('#mixNow').click();
document.addEventListener('keydown', e => { if (e.key === 'Escape' && AMV.on && !document.fullscreenElement) amvShow(false); });
/* Cover auch in Bibliothek (nur sichtbare Zeilen) und Decks */
let libCoverObs = null;
function libCovers() {
  const box = $('#libTbl'); if (!box || !box.querySelectorAll || typeof IntersectionObserver === 'undefined') return;
  if (libCoverObs) libCoverObs.disconnect();
  libCoverObs = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const el = e.target; libCoverObs.unobserve(el);
    coverWant(byId(+el.dataset.cid), u => { el.style.backgroundImage = `url("${u}")`; el.classList.add('has'); }); } }, { root: box, rootMargin: '200px 0px' });
  box.querySelectorAll('.lcov[data-cid]').forEach(el => libCoverObs.observe(el));
}
function deckCover(n) { const el = $('#cov' + n), t = D[n].item; if (!el) return; el.style.backgroundImage = ''; el.classList.remove('has');
  if (t) coverWant(t, u => { if (D[n].item === t) { el.style.backgroundImage = `url("${u}")`; el.classList.add('has'); } }, true); }
if ($('#dzCover')) { $('#dzCover').checked = dzCoverOn(); $('#dzCover').onchange = () => { try { localStorage.setItem('abidj-dzcover', $('#dzCover').checked ? '1' : '0'); } catch (e) {} }; }
