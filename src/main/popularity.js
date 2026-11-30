// Bekanntheit eines Songs über die öffentliche Deezer-Suche (kostenlos, nicht-kommerziell; nur Interpret + Titel werden gesendet)
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss')
  .replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\b(feat|ft|featuring)\b.*$/, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const clean = s => String(s || '').replace(/\(.*?\)|\[.*?\]/g, ' ').replace(/\s+(feat\.?|ft\.?|featuring)\s.*$/i, '').replace(/["]/g, '').replace(/\s+/g, ' ').trim();   // für die Suchanfrage: Original behalten, nur Zusätze weg
const toks = s => new Set(norm(s).split(' ').filter(w => w.length >= 2 && !['the', 'and', 'und', 'de'].includes(w)));
function overlap(a, b) { const A = toks(a), B = toks(b); if (!A.size || !B.size) return 0; let n = 0; for (const w of A) if (B.has(w)) n++; return n / Math.max(A.size, B.size); }

// Bester Treffer: Titel und Interpret müssen passen; bei mehreren der beliebteste
function pickBest(list, artist, title) {
  let best = null, bs = 0;
  for (const t of list || []) {
    const ti = Math.max(overlap(title, t.title), overlap(title, t.title_short)), ar = overlap(artist, t.artist && t.artist.name);
    const s = ti * 2 + ar * (artist ? 1.5 : 0) + (t.rank || 0) / 4e6;
    if (ti >= .5 && (!artist || ar >= .34) && s > bs) { bs = s; best = t; }
  }
  return best;
}

function createPopularity(fetchFn = globalThis.fetch, opts = {}) {
  const gap = opts.gapMs ?? 125;                 // ~8 Anfragen/s (Deezer erlaubt ca. 50 pro 5 s)
  let last = 0, chain = Promise.resolve();
  const slot = () => (chain = chain.then(async () => { const w = last + gap - Date.now(); if (w > 0) await new Promise(r => setTimeout(r, w)); last = Date.now(); }));
  async function getJson(url) {
    for (let attempt = 0; attempt < 4; attempt++) {
      await slot();
      const res = await fetchFn(url, { headers: { 'Accept': 'application/json' } });
      const j = await res.json();
      if (j && j.error) { if (j.error.code === 4 || /quota/i.test(j.error.message || '')) { await new Promise(r => setTimeout(r, (opts.backoffMs ?? 2500) * (attempt + 1))); continue; } throw new Error('Deezer: ' + (j.error.message || 'Fehler')); }
      return j || {};
    }
    throw new Error('Deezer: Anfrage-Limit erreicht');
  }
  const query = async q => (await getJson('https://api.deezer.com/search?limit=10&q=' + encodeURIComponent(q))).data || [];
  const albums = new Map();                                     // Album-Genres zwischenspeichern (viele Songs teilen sich ein Album)
  async function albumGenre(id) {
    if (!Number.isInteger(id) || id <= 0) return '';
    if (!albums.has(id)) albums.set(id, getJson('https://api.deezer.com/album/' + id).then(j => ((j.genres && j.genres.data) || []).map(g => String(g.name || '')).filter(Boolean).join(', ')).catch(() => ''));
    return albums.get(id);
  }
  async function lookup(artist, title) {
    artist = String(artist || '').slice(0, 120); title = String(title || '').slice(0, 160);
    if (!title) return { found: false };
    const a = clean(artist), t = clean(title);
    let best = a ? pickBest(await query(`artist:"${a}" track:"${t}"`), artist, title) : null;
    if (!best) best = pickBest(await query(`${a} ${t}`.trim()), artist, title);
    if (!best) return { found: false };
    const dzGenre = opts.genre === false ? '' : await albumGenre(best.album && best.album.id);
    return { found: true, dzGenre, rank: best.rank || 0, pop: Math.max(0, Math.min(100, Math.round((best.rank || 0) / 10000))),
      dzTitle: best.title, dzArtist: best.artist && best.artist.name, dzId: best.id, duration: best.duration,
      cover: (best.album && (best.album.cover_medium || best.album.cover)) || '' };   // Cover-Adresse (Bild wird erst bei Bedarf geladen)
  }
  return { lookup };
}
module.exports = { createPopularity, pickBest, norm };
