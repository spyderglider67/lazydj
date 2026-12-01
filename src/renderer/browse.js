/* ===== LazyDJ: Bibliothek durchstöbern =====
   Baum in der Seitenleiste: 📁 Ordner wie importiert + automatische Kategorien (Jahrzehnt → Jahr, Genre → Jahrzehnt,
   Interpret A–Z, Album A–Z, zuletzt hinzugefügt, Favoriten, nie gespielt). Klick filtert die Bibliothek; die Suche wirkt zusätzlich.
   Knoten-IDs: „typ:wert“ – daraus entsteht der Filter (brTest). Nur Anzeige/Filter, an den Songs wird nichts geändert. */
const BR = { sel: null, open: new Set(), html: '', model: null, NEW: 200 };
try { const o = JSON.parse(localStorage.getItem('abidj-browse') || '{}'); if (Array.isArray(o.open)) BR.open = new Set(o.open.slice(0, 300)); } catch (e) {}
const brSave = () => { try { localStorage.setItem('abidj-browse', JSON.stringify({ open: [...BR.open] })); } catch (e) {} };

const brDir = p => String(p || '').replace(/[\\/][^\\/]*$/, '');                     // Ordner einer Datei
const brBase = p => String(p || '').split(/[\\/]/).filter(Boolean).pop() || String(p || '') || '/';
const brSortName = s => String(s || '').trim().replace(/^(the|die|der|das)\s+/i, '');
const brLetter = s => { const c = brSortName(s).normalize('NFD').replace(/[̀-ͯ]/g, '').charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
const brCmp = (a, b) => String(a).localeCompare(String(b), 'de', { sensitivity: 'base', numeric: true });

/* ---------- Ordnerbaum: gemeinsame Anfänge (/Users/…/Music) zusammenziehen ---------- */
function brFolders(items) {
  const root = { full: '', n: 0, files: 0, kids: new Map() };
  for (const t of items) {
    const d = brDir(t.path), sep = d.includes('\\') && !d.includes('/') ? '\\' : '/', parts = d.split(/[\\/]/);
    let node = root, full = ''; root.n++;
    parts.forEach((seg, i) => { full = i ? full + sep + seg : seg; if (!i && !seg) return;   // führendes „/“
      let k = node.kids.get(seg); if (!k) { k = { full, n: 0, files: 0, kids: new Map() }; node.kids.set(seg, k); } k.n++; node = k; });
    node.files++;
  }
  const squash = n => { while (n.kids.size === 1 && !n.files) n = [...n.kids.values()][0]; return n; };
  const top = squash(root);
  return top === root || !top.full ? [...top.kids.values()].map(squash) : [top];
}
function brFolderNodes(list) {
  return list.sort((a, b) => brCmp(brBase(a.full), brBase(b.full))).map(f => ({ id: 'dir:' + f.full, label: brBase(f.full), n: f.n, raw: true, icon: '📁',
    kids: f.kids.size ? () => brFolderNodes([...f.kids.values()]) : null }));
}

/* ---------- Modell (wird bei jeder Bibliotheks-Anzeige neu gezählt – O(n)) ---------- */
function brModel() {
  const L = lib.filter(t => t.status !== 'fehlt'), dec = new Map(), gen = new Map(), art = new Map(), alb = new Map();
  const played = new Set(history.map(h => h.id)); let noYear = 0, fav = 0, never = 0;
  const bump = (m, k, sub, label) => { let o = m.get(k); if (!o) { o = { n: 0, sub: new Map(), label }; m.set(k, o); } o.n++; if (sub != null) o.sub.set(sub, (o.sub.get(sub) || 0) + 1); return o; };
  for (const t of L) {
    const y = songYear(t), d = y ? Math.floor(y / 10) * 10 : null;
    if (d) bump(dec, d, y); else noYear++;
    bump(gen, genreFamily(t), d);
    if (t.artist) bump(art, brLetter(t.artist), t.artist.trim());
    if (t.album) bump(alb, brLetter(t.album), t.album.trim());
    if (t.fav) fav++; if (!t.plays && !played.has(t.id)) never++;
  }
  const letters = (m, typ, icon) => [...m.keys()].sort(brCmp).map(L1 => ({ id: typ + 'L:' + L1, label: L1, n: m.get(L1).n,
    kids: () => [...m.get(L1).sub.entries()].sort((a, b) => brCmp(brSortName(a[0]), brSortName(b[0]))).map(([name, n]) => ({ id: typ + ':' + name, label: name, n, raw: true, icon })) }));
  const roots = [
    { id: 'cat:dir', label: '📁 Ordner', n: L.length, kids: () => brFolderNodes(brFolders(L)) },
    { id: 'cat:dec', label: '📅 Jahrzehnte', n: L.length - noYear, kids: () => [...[...dec.keys()].sort((a, b) => a - b).map(d => ({ id: 'dec:' + d, label: d + 'er', n: dec.get(d).n,
        kids: () => [...dec.get(d).sub.entries()].sort((a, b) => a[0] - b[0]).map(([y, n]) => ({ id: 'yr:' + y, label: String(y), n })) })),
      ...(noYear ? [{ id: 'dec:none', label: 'ohne Jahr', n: noYear }] : [])] },
    { id: 'cat:gen', label: '🎼 Genres', n: L.length, kids: () => GENRE_IDS.filter(g => gen.has(g)).map(g => ({ id: 'gen:' + g, label: GENRE_LABEL[g], n: gen.get(g).n,
        kids: [...gen.get(g).sub.keys()].some(d => d != null) ? () => [...gen.get(g).sub.entries()].filter(([d]) => d != null).sort((a, b) => a[0] - b[0])
          .map(([d, n]) => ({ id: `gdec:${g}|${d}`, label: d + 'er', n })) : null })) },
    { id: 'cat:art', label: '🎤 Interpreten', n: [...art.values()].reduce((s, o) => s + o.sub.size, 0), kids: () => letters(art, 'art', '🎤') },
    ...(alb.size ? [{ id: 'cat:alb', label: '💿 Alben', n: [...alb.values()].reduce((s, o) => s + o.sub.size, 0), kids: () => letters(alb, 'alb', '💿') }] : []),
    { id: 'new', label: '✨ Zuletzt hinzugefügt', n: Math.min(BR.NEW, L.length) },
    ...(fav ? [{ id: 'fav', label: '⭐ Favoriten', n: fav }] : []),
    { id: 'never', label: '🆕 Nie gespielt', n: never }
  ];
  return { roots, newIds: new Set(L.map(t => t.id).sort((a, b) => b - a).slice(0, BR.NEW)), played };
}

/* ---------- Filter aus der Knoten-ID ---------- */
function brTest(id, model) {
  if (!id) return null; const i = id.indexOf(':'), typ = i < 0 ? id : id.slice(0, i), v = i < 0 ? '' : id.slice(i + 1), lc = v.toLowerCase();
  const m = model || BR.model || brModel();
  switch (typ) {
    case 'dir': return t => { const d = brDir(t.path); return d === v || d.startsWith(v + '/') || d.startsWith(v + '\\'); };
    case 'dec': return v === 'none' ? t => !songYear(t) : t => { const y = songYear(t); return !!y && Math.floor(y / 10) * 10 === +v; };
    case 'yr': return t => songYear(t) === +v;
    case 'gen': return t => genreFamily(t) === v;
    case 'gdec': { const [g, d] = v.split('|'); return t => genreFamily(t) === g && Math.floor((songYear(t) || 0) / 10) * 10 === +d; }
    case 'artL': return t => !!t.artist && brLetter(t.artist) === v;
    case 'art': return t => String(t.artist || '').trim().toLowerCase() === lc;
    case 'albL': return t => !!t.album && brLetter(t.album) === v;
    case 'alb': return t => String(t.album || '').trim().toLowerCase() === lc;
    case 'new': return t => m.newIds.has(t.id);
    case 'fav': return t => !!t.fav;
    case 'never': return t => !t.plays && !m.played.has(t.id);
    default: return null;                 // Kategorie-Überschriften filtern nicht
  }
}
function brFilter() { return BR.sel ? brTest(BR.sel) : null; }     // für renderLib
function brSongs(id) { const f = brTest(id); return f ? lib.filter(t => t.status !== 'fehlt' && f(t)) : []; }
const BR_ROOT = { dir: 'cat:dir', dec: 'cat:dec', yr: 'cat:dec', gen: 'cat:gen', gdec: 'cat:gen', artL: 'cat:art', art: 'cat:art', albL: 'cat:alb', alb: 'cat:alb' };
function brLabelOf(id) {                  // Pfad zum Knoten, z. B. [„1980er“, „1986“] – für die Anzeige über der Liste
  const typ = id.split(':')[0], roots = (BR.model || brModel()).roots, r0 = roots.find(r => r.id === (BR_ROOT[typ] || id));
  const lab = n => n.raw ? n.label : tx(n.label);
  if (!r0) return [id.slice(id.indexOf(':') + 1)]; if (r0.id === id) return [lab(r0)];
  const walk = (nodes, trail) => { for (const n of nodes) { const tr = [...trail, n]; if (n.id === id) return tr;
      if (n.kids && (typ !== 'dir' || id.startsWith(n.id))) { const r = walk(n.kids(), tr); if (r) return r; } } return null; };
  const p = walk(r0.kids ? r0.kids() : [], []);
  return p ? p.map(lab) : [id.slice(id.indexOf(':') + 1)];
}
/* ---------- Anzeige ---------- */
function brRender() {
  const box = $('#brTree'); if (!box) return; BR.model = brModel();
  let h = '';
  const row = (n, depth) => {
    const open = BR.open.has(n.id), kids = n.kids ? n.kids() : null, has = kids && kids.length;
    h += `<div class="brn${BR.sel === n.id ? ' act' : ''}${n.id.startsWith('cat:') ? ' cat' : ''}" data-br="${esc(n.id)}" style="padding-left:${4 + depth * 11}px" draggable="${n.id.startsWith('cat:') ? 'false' : 'true'}">`
      + `<i class="brc" data-tog="${has ? 1 : 0}">${has ? (open ? '▾' : '▸') : ''}</i><span${n.raw ? ' translate="no"' : ''}>${n.raw && n.icon ? n.icon + ' ' : ''}${esc(n.label)}</span><em>${n.n}</em></div>`;
    if (has && open) for (const k of kids) row(k, depth + 1);
  };
  for (const r of BR.model.roots) row(r, 0);
  if (h !== BR.html) { BR.html = h; box.innerHTML = h; }
  brCrumb();
}
function brCrumb() {
  const c = $('#brCrumb'); if (!c) return; c.hidden = !BR.sel; if (!BR.sel) return;
  const sp = c.querySelector ? c.querySelector('span') : null; if (sp) { sp.textContent = brLabelOf(BR.sel).join(' › '); sp.setAttribute('translate', 'no'); }
}
function brSelect(id, keepView) {
  if (id && !keepView && !$('#v-lib').classList.contains('act')) { $('.side>button[data-v=lib]').click(); }
  BR.sel = id && brTest(id) ? id : null; BR.html = ''; renderLib();   // renderLib zeichnet auch den Baum neu
}
function brClick(id, hasKids) {           // Klick auf einen Knoten: Überschrift klappt nur, sonst filtern (nochmal = aufheben) und aufklappen
  if (id.startsWith('cat:')) { brToggle(id); return; }
  if (hasKids && !BR.open.has(id)) { BR.open.add(id); brSave(); }
  brSelect(BR.sel === id ? null : id);
}
function brToggle(id) { BR.open.has(id) ? BR.open.delete(id) : BR.open.add(id); brSave(); BR.html = ''; brRender(); }

/* ---------- Bedienung ---------- */
(function brUi() {
  const box = $('#brTree'); if (!box || !box.addEventListener) return;
  box.addEventListener('click', e => {
    const n = e.target.closest('[data-br]'); if (!n) return; const id = n.dataset.br, c = e.target.closest('.brc');
    if (c && c.dataset.tog === '1') { brToggle(id); return; }
    brClick(id, !!n.querySelector('.brc[data-tog="1"]'));
  });
  box.addEventListener('dragstart', e => { const n = e.target.closest('[data-br]'); if (!n || !e.dataTransfer) return;
    const paths = brSongs(n.dataset.br).map(t => t.path); if (!paths.length) { e.preventDefault(); return; }
    e.dataTransfer.setData('text/lazydj-paths', JSON.stringify(paths)); e.dataTransfer.effectAllowed = 'copy'; });
  let menu = null;
  box.addEventListener('contextmenu', e => {
    const n = e.target.closest('[data-br]'); if (!n || n.dataset.br.startsWith('cat:')) return; e.preventDefault();
    const id = n.dataset.br, songs = brSongs(id), name = brLabelOf(id).slice(-1)[0];
    if (!menu) { menu = document.createElement('div'); menu.className = 'ctxmenu'; document.body.append(menu); document.addEventListener('click', () => { menu.hidden = true; }); }
    menu.textContent = '';
    const item = (label, fn) => { const b = document.createElement('button'); b.textContent = tx(label); b.onclick = ev => { ev.stopPropagation(); menu.hidden = true; fn(); }; menu.append(b); };
    item('🔎 Anzeigen', () => brSelect(id));
    if (typeof plCreate === 'function') item(`📋 Als Playlist anlegen (${songs.length})`, () => { const p = plCreate(name, songs.map(t => t.path)); toast(`Playlist „${p.name}“ angelegt`); });
    menu.style.left = Math.min(e.clientX, innerWidth - 240) + 'px'; menu.style.top = Math.min(e.clientY, innerHeight - 80) + 'px'; menu.hidden = false;
  });
  const lb = $('.side>button[data-v=lib]'); if (lb && lb.addEventListener) lb.addEventListener('click', () => { if (BR.sel) brSelect(null, true); });   // „Bibliothek“ = alles zeigen
  const x = $('#brClear'); if (x) x.onclick = () => brSelect(null, true);
})();
// Baum sofort zeichnen: start() in app.js kann die Bibliothek schon angezeigt haben, bevor diese Datei geladen war
try { brRender(); } catch (e) { console.error('Durchsuchen:', e); }
setTimeout(() => { BR.html = ''; brRender(); }, 0);
