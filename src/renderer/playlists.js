/* ===== LazyDJ: eigene Playlists =====
   Gespeichert werden Dateipfade (bleiben gültig, auch wenn Songs entfernt/wiederhergestellt werden).
   Zwei Verwendungen: (1) Reihenfolge in die Automix-Liste übernehmen, (2) Automix sucht nur noch aus dieser Playlist aus („Pool“). */
const PLS = { lists: [], pool: null, open: null, seq: 0 };
function plLoad() {
  try { const o = JSON.parse(localStorage.getItem('abidj-playlists') || '{}'); PLS.lists = Array.isArray(o.lists) ? o.lists.filter(p => p && p.id && Array.isArray(p.paths)) : []; PLS.pool = o.pool || null; } catch (e) { PLS.lists = []; }
  PLS.seq = PLS.lists.reduce((m, p) => Math.max(m, +String(p.id).replace(/\D/g, '') || 0), 0);
  if (PLS.pool && !plGet(PLS.pool)) PLS.pool = null;
}
function plSave() { try { localStorage.setItem('abidj-playlists', JSON.stringify({ lists: PLS.lists, pool: PLS.pool })); } catch (e) {} }
const plGet = id => PLS.lists.find(p => p.id === id);
const plSongs = p => p ? p.paths.map(x => pathMap.get(x)).filter(Boolean) : [];
function plCreate(name, paths) {
  const p = { id: 'pl' + (++PLS.seq), name: String(name || '').trim().slice(0, 60) || `${tx('Playlist')} ${PLS.seq}`, paths: [...new Set(paths || [])] };
  PLS.lists.push(p); plSave(); renderPlaylists(); return p;
}
function plAdd(id, songs) {               // ohne Doppelte, Reihenfolge wie übergeben
  const p = plGet(id); if (!p) return 0; let n = 0;
  for (const t of songs) if (t && t.path && !p.paths.includes(t.path)) { p.paths.push(t.path); n++; }
  plSave(); renderPlaylists(); if (PLS.open === id) renderPlaylistView(); if (n) toast(`${n} Song(s) zu „${p.name}“ hinzugefügt`); else toast('Schon in der Playlist');
  return n;
}
function plRemoveAt(id, i) { const p = plGet(id); if (!p) return; p.paths.splice(i, 1); plSave(); renderPlaylists(); renderPlaylistView(); }
function plMove(id, i, d) { const p = plGet(id); if (!p) return; const j = i + d; if (j < 0 || j >= p.paths.length) return; [p.paths[i], p.paths[j]] = [p.paths[j], p.paths[i]]; plSave(); renderPlaylistView(); }
function plDelete(id) {
  const p = plGet(id); if (!p || !confirm(tx(`Playlist „${p.name}“ löschen?`) + '\n\n' + tx('Die Songs bleiben in der Bibliothek.'))) return false;
  PLS.lists = PLS.lists.filter(x => x !== p); if (PLS.pool === id) plSetPool(null); if (PLS.open === id) { PLS.open = null; $('.side>button[data-v=lib]').click(); }
  plSave(); renderPlaylists(); return true;
}
function plToQueue(id, replace) {         // Reihenfolge der Playlist in die Automix-Liste
  const p = plGet(id), played = playedIds(), cur = [D.A.item, D.B.item];
  const songs = plSongs(p).filter(t => t.status === 'ok' && !played.has(t.id) && !cur.includes(t));
  if (!songs.length) { toast('Keine spielbaren Songs in der Playlist (schon gespielt oder noch nicht analysiert)'); return 0; }
  if (replace) queue = queue.filter(q => wishOf.has(q.id));
  for (const t of songs) if (!queue.includes(t)) queue.push(t);
  renderQueue(); toast(`${songs.length} Song(s) aus „${p.name}“ in der Automix-Liste`); return songs.length;
}
function plSetPool(id) {                  // Automix nur aus dieser Playlist (null = ganze Bibliothek)
  PLS.pool = id && plGet(id) ? id : null; PLS.poolWarned = false; plSave(); renderPlaylists(); renderPlaylistView();
  if (typeof auto !== 'undefined' && auto) { queue = queue.filter(q => wishOf.has(q.id)); refill(); renderQueue(); }
  const p = plGet(PLS.pool); toast(p ? `🎯 Automix spielt nur aus „${p.name}“` : '🎯 Automix wieder aus der ganzen Bibliothek');
}
function plPoolPaths() { const p = plGet(PLS.pool); return p ? new Set(p.paths) : null; }   // für pickNext

/* ---------- Seitenleiste ---------- */
function renderPlaylists() {
  const box = $('#plList'); if (!box) return; box.textContent = '';
  for (const p of PLS.lists) {
    const b = document.createElement('button'); b.className = 'plitem' + (PLS.open === p.id ? ' act' : '') + (PLS.pool === p.id ? ' pool' : ''); b.dataset.pl = p.id; b.title = tx('Klicken: öffnen · Songs hierher ziehen: hinzufügen');
    const nm = document.createElement('span'); nm.textContent = (PLS.pool === p.id ? '🎯 ' : '📋 ') + p.name; nm.setAttribute('translate', 'no');
    const em = document.createElement('em'); em.textContent = plSongs(p).length; b.append(nm, em);
    b.onclick = () => plOpen(p.id);
    b.addEventListener('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('text/lazydj-paths')) { e.preventDefault(); b.classList.add('drop'); } });
    b.addEventListener('dragleave', () => b.classList.remove('drop'));
    b.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); b.classList.remove('drop'); plAdd(p.id, plDragged(e)); });
    box.append(b);
  }
  const chip = $('#plPool'); if (chip) { const p = plGet(PLS.pool); chip.hidden = !p; if (p && chip.querySelector) { const sp = chip.querySelector('span'); if (sp) sp.textContent = p.name; } }
}
function plDragged(e) { try { return JSON.parse(e.dataTransfer.getData('text/lazydj-paths') || '[]').map(p => pathMap.get(p)).filter(Boolean); } catch (x) { return []; } }
function plOpen(id) {
  PLS.open = id; $$('.side>button').forEach(x => x.classList.remove('act')); $$('.view').forEach(v => v.classList.toggle('act', v.id === 'v-pl'));
  renderPlaylists(); renderPlaylistView();
}
/* ---------- Playlist-Ansicht ---------- */
function renderPlaylistView() {
  const p = plGet(PLS.open), tb = $('#plTbl'); if (!tb) return;
  $('#plName').value = p ? p.name : ''; $('#plPoolBtn').classList.toggle('on', !!p && PLS.pool === p.id);
  $('#plPoolBtn').textContent = tx(p && PLS.pool === p.id ? '🎯 Automix nur aus dieser Playlist: AN' : '🎯 Automix nur aus dieser Playlist');
  if (!p) { tb.textContent = ''; return; }
  const songs = p.paths.map(x => pathMap.get(x)), dur = songs.reduce((s, t) => s + ((t && t.dur) || 0), 0);
  $('#plInfo').textContent = tx(`${songs.filter(Boolean).length} Songs · ${fmt(dur)}`) + (songs.some(t => !t) ? ' · ' + tx(`${songs.filter(t => !t).length} nicht mehr in der Bibliothek`) : '');
  tb.innerHTML = `<table><thead><tr><th>#</th><th></th><th>Titel</th><th>Interpret</th><th>BPM</th><th>Länge</th><th>Key</th><th>Genre</th><th></th></tr></thead><tbody>${p.paths.map((x, i) => { const t = pathMap.get(x);
    return t ? `<tr data-id="${t.id}" data-i="${i}"><td class="num">${i + 1}</td><td class="cov"><div class="lcov" data-cid="${t.id}"></div></td><td><span translate="no">${esc(t.title)}</span></td><td><span translate="no">${esc(t.artist || '')}</span></td>
      <td class="num">${t.bpm ? t.bpm.toFixed(1) : ''}</td><td class="num">${t.dur ? fmt(t.dur) : ''}</td><td>${t.key || ''}</td><td>${genreFamily(t) === 'other' ? '' : GENRE_LABEL[genreFamily(t)]}</td>
      <td class="act"><button data-plup="${i}" title="nach oben">↑</button> <button data-pldn="${i}" title="nach unten">↓</button> <button data-plx="${i}" title="aus der Playlist nehmen">✕</button></td></tr>`
      : `<tr class="dim" data-i="${i}"><td class="num">${i + 1}</td><td></td><td colspan="6"><span translate="no">${esc(x.split(/[\\/]/).pop())}</span> <span class="hint">– nicht in der Bibliothek</span></td><td class="act"><button data-plx="${i}" title="aus der Playlist nehmen">✕</button></td></tr>`; }).join('')}</tbody></table>`
    + (p.paths.length ? '' : `<div class="hint" style="padding:16px">${tx('Noch leer – Songs in der Bibliothek markieren und per Rechtsklick „Zu Playlist hinzufügen“ oder auf die Playlist links ziehen.')}</div>`);
  plCovers();
}
function plCovers() {
  if (typeof coverWant !== 'function') return;
  $$('#plTbl .lcov[data-cid]').forEach(el => coverWant(byId(+el.dataset.cid), u => { el.style.backgroundImage = `url("${u}")`; el.classList.add('has'); }));
}
/* ---------- Bedienung ---------- */
$('#plNew').onclick = () => { const p = plCreate(''); plOpen(p.id); const n = $('#plName'); n.focus(); n.select(); };
$('#plName').onchange = () => { const p = plGet(PLS.open); if (!p) return; p.name = $('#plName').value.trim().slice(0, 60) || p.name; plSave(); renderPlaylists(); };
$('#plQueue').onclick = () => PLS.open && plToQueue(PLS.open, false);
$('#plPoolBtn').onclick = () => { if (!PLS.open) return; plSetPool(PLS.pool === PLS.open ? null : PLS.open); };
$('#plDel').onclick = () => PLS.open && plDelete(PLS.open);
$('#plPool').onclick = () => plSetPool(null);
$('#plTbl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !PLS.open) return;
  if (b.dataset.plup) plMove(PLS.open, +b.dataset.plup, -1); else if (b.dataset.pldn) plMove(PLS.open, +b.dataset.pldn, 1); else if (b.dataset.plx) plRemoveAt(PLS.open, +b.dataset.plx); });
$('#plTbl').addEventListener('dblclick', e => { const tr = e.target.closest('tr[data-id]'); if (!tr) return; const it = byId(+tr.dataset.id); if (!it || it.status !== 'ok') return;
  loadDeck(!D.A.playing && (D.B.playing || !D.A.item) ? 'A' : !D.B.playing ? 'B' : 'A', it); });
// Ziehen aus der Bibliothek: markierte Songs (oder die gezogene Zeile)
$('#libTbl').addEventListener('dragstart', e => {
  const tr = e.target.closest && e.target.closest('tr[data-id]'); if (!tr) return; const id = +tr.dataset.id; if (!selSet.has(id)) libSelect(id);
  const paths = [...selSet].map(byId).filter(Boolean).map(t => t.path); e.dataTransfer.setData('text/lazydj-paths', JSON.stringify(paths)); e.dataTransfer.effectAllowed = 'copy';
  const g = document.createElement('div'); g.className = 'dragtag'; g.textContent = tx(paths.length === 1 ? '1 Song' : `${paths.length} Songs`); document.body.append(g); e.dataTransfer.setDragImage(g, 10, 10); setTimeout(() => g.remove(), 0);
});
plLoad(); renderPlaylists();
