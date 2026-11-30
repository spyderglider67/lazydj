// Liest Titel, Interpret, Jahr, Genre aus den Tags aller gängigen Formate – ohne fremde Bibliotheken.
// MP3 (ID3v2 + ID3v1), M4A/AAC/MP4 (iTunes-Atome), FLAC/OGG/Opus (Vorbis-Kommentare), WAV (RIFF-INFO + ID3-Chunk), AIFF (ID3-Chunk).
// Fehlt etwas, wird der Dateiname „Interpret - Titel“ genutzt.
const fs = require('fs');
const path = require('path');

// ID3v1-Genre-Nummern (Standard 0–79 + Winamp-Erweiterungen)
const ID3_GENRES = ['Blues', 'Classic Rock', 'Country', 'Dance', 'Disco', 'Funk', 'Grunge', 'Hip-Hop', 'Jazz', 'Metal', 'New Age', 'Oldies', 'Other', 'Pop', 'R&B', 'Rap',
  'Reggae', 'Rock', 'Techno', 'Industrial', 'Alternative', 'Ska', 'Death Metal', 'Pranks', 'Soundtrack', 'Euro-Techno', 'Ambient', 'Trip-Hop', 'Vocal', 'Jazz+Funk', 'Fusion',
  'Trance', 'Classical', 'Instrumental', 'Acid', 'House', 'Game', 'Sound Clip', 'Gospel', 'Noise', 'Alternative Rock', 'Bass', 'Soul', 'Punk', 'Space', 'Meditative',
  'Instrumental Pop', 'Instrumental Rock', 'Ethnic', 'Gothic', 'Darkwave', 'Techno-Industrial', 'Electronic', 'Pop-Folk', 'Eurodance', 'Dream', 'Southern Rock', 'Comedy',
  'Cult', 'Gangsta', 'Top 40', 'Christian Rap', 'Pop/Funk', 'Jungle', 'Native American', 'Cabaret', 'New Wave', 'Psychedelic', 'Rave', 'Showtunes', 'Trailer', 'Lo-Fi',
  'Tribal', 'Acid Punk', 'Acid Jazz', 'Polka', 'Retro', 'Musical', 'Rock & Roll', 'Hard Rock', 'Folk', 'Folk-Rock', 'National Folk', 'Swing', 'Fast Fusion', 'Bebop',
  'Latin', 'Revival', 'Celtic', 'Bluegrass', 'Avantgarde', 'Gothic Rock', 'Progressive Rock', 'Psychedelic Rock', 'Symphonic Rock', 'Slow Rock', 'Big Band', 'Chorus',
  'Easy Listening', 'Acoustic', 'Humour', 'Speech', 'Chanson', 'Opera', 'Chamber Music', 'Sonata', 'Symphony', 'Booty Bass', 'Primus', 'Porn Groove', 'Satire', 'Slow Jam',
  'Club', 'Tango', 'Samba', 'Folklore', 'Ballad', 'Power Ballad', 'Rhythmic Soul', 'Freestyle', 'Duet', 'Punk Rock', 'Drum Solo', 'A capella', 'Euro-House', 'Dance Hall'];
const genreFromNumber = n => (Number.isInteger(n) && n >= 0 && n < ID3_GENRES.length ? ID3_GENRES[n] : '');
function cleanGenre(g) {                                       // „(17)“, „(17)Rock“, „17“ → Klartext
  g = String(g || '').replace(/\u0000/g, ' ').trim(); if (!g) return '';
  const m = g.match(/^\((\d+)\)\s*(.*)$/); if (m) return m[2].trim() || genreFromNumber(+m[1]);
  if (/^\d+$/.test(g)) return genreFromNumber(+g);
  return g;
}
const year = v => { const y = parseInt(String(v || ''), 10); return y > 1900 && y < 2100 ? y : undefined; };

/* ---------- ID3v2 (Puffer beginnt mit „ID3“) ---------- */
function decodeText(b) {
  const enc = b[0], d = b.subarray(1);
  let s;
  if (enc === 0) s = d.toString('latin1');
  else if (enc === 3) s = d.toString('utf8');
  else if (enc === 1) { if (d[0] === 0xFE && d[1] === 0xFF) s = Buffer.from(d.subarray(2)).swap16().toString('utf16le'); else s = d.subarray(d[0] === 0xFF ? 2 : 0).toString('utf16le'); }
  else if (enc === 2) s = Buffer.from(d.subarray(0, d.length & ~1)).swap16().toString('utf16le');
  else s = d.toString('latin1');
  return s.replace(/\u0000+$/g, '').split('\u0000')[0].trim();
}
function parseId3(buf) {
  const out = {};
  if (!buf || buf.length < 10 || buf.toString('latin1', 0, 3) !== 'ID3') return out;
  const ver = buf[3], size = (buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9], end = Math.min(buf.length, 10 + size);
  let i = 10;
  if (buf[5] & 0x40 && ver >= 3) i += ver === 4 ? ((buf[10] << 21) | (buf[11] << 14) | (buf[12] << 7) | buf[13]) : buf.readUInt32BE(10) + 4;
  if (ver === 2) {                                             // ID3v2.2: 3-Zeichen-Frames
    while (i + 6 < end) { const id = buf.toString('latin1', i, i + 3); if (!/^[A-Z0-9]{3}$/.test(id)) break; const n = (buf[i + 3] << 16) | (buf[i + 4] << 8) | buf[i + 5]; if (n <= 0 || i + 6 + n > end) break;
      const body = buf.subarray(i + 6, i + 6 + n);
      if (id === 'TT2') out.title = decodeText(body); else if (id === 'TP1') out.artist = decodeText(body); else if (id === 'TYE') out.year = year(decodeText(body)); else if (id === 'TCO') out.genre = cleanGenre(decodeText(body));
      i += 6 + n; }
    return out;
  }
  while (i + 10 < end) {
    const id = buf.toString('latin1', i, i + 4); if (!/^[A-Z0-9]{4}$/.test(id)) break;
    const n = ver === 4 ? ((buf[i + 4] << 21) | (buf[i + 5] << 14) | (buf[i + 6] << 7) | buf[i + 7]) : buf.readUInt32BE(i + 4);
    if (n <= 0 || i + 10 + n > end) break;
    const body = buf.subarray(i + 10, i + 10 + n);
    if (id === 'TIT2') out.title = decodeText(body);
    else if (id === 'TPE1') out.artist = decodeText(body);
    else if (id === 'TALB') out.album = decodeText(body);
    else if (id === 'TYER' || id === 'TDRC') out.year = year(decodeText(body));
    else if (id === 'TCON') out.genre = cleanGenre(decodeText(body));
    i += 10 + n;
  }
  return out;
}
function parseId3v1(t) {                                       // letzte 128 Bytes „TAG…“
  if (!t || t.length < 128 || t.toString('latin1', 0, 3) !== 'TAG') return {};
  const s = (a, b) => t.toString('latin1', a, b).replace(/\u0000.*$/, '').trim();
  return { title: s(3, 33) || undefined, artist: s(33, 63) || undefined, album: s(63, 93) || undefined, year: year(s(93, 97)), genre: t[127] !== 255 ? genreFromNumber(t[127]) || undefined : undefined };
}

/* ---------- Vorbis-Kommentare (FLAC, OGG, Opus) ---------- */
function parseVorbis(b, o) {
  const out = {}; try {
    const vl = b.readUInt32LE(o); o += 4 + vl; const n = b.readUInt32LE(o); o += 4;
    for (let k = 0; k < n && o + 4 <= b.length; k++) { const l = b.readUInt32LE(o); o += 4; const kv = b.toString('utf8', o, o + l); o += l;
      const p = kv.indexOf('='); if (p < 0) continue; const key = kv.slice(0, p).toUpperCase(), v = kv.slice(p + 1).trim();
      if (key === 'TITLE') out.title = out.title || v; else if (key === 'ARTIST') out.artist = out.artist || v; else if (key === 'ALBUM') out.album = out.album || v;
      else if (key === 'DATE' || key === 'YEAR') out.year = out.year || year(v); else if (key === 'GENRE') out.genre = out.genre || cleanGenre(v); }
  } catch {} return out;
}

/* ---------- MP4 / M4A (iTunes-Atome moov › udta › meta › ilst) ---------- */
function parseIlst(b) {
  const out = {}; let i = 0;
  while (i + 8 <= b.length) { const n = b.readUInt32BE(i), type = b.toString('latin1', i + 4, i + 8); if (n < 8 || i + n > b.length) break;
    const item = b.subarray(i + 8, i + n); let j = 0;
    while (j + 16 <= item.length) { const dn = item.readUInt32BE(j); if (dn < 16 || j + dn > item.length) break;
      if (item.toString('latin1', j + 4, j + 8) === 'data') { const val = item.subarray(j + 16, j + dn), txt = val.toString('utf8').trim();
        if (type === '©nam') out.title = txt; else if (type === '©ART') out.artist = txt; else if (type === '©alb') out.album = txt;
        else if (type === '©day') out.year = year(txt); else if (type === '©gen') out.genre = cleanGenre(txt);
        else if (type === 'gnre' && val.length >= 2 && !out.genre) out.genre = genreFromNumber(val.readUInt16BE(0) - 1); }
      j += dn; }
    i += n; }
  return out;
}
function findAtom(b, names) {                                  // Pfad wie ['udta','meta','ilst'] in einem moov-Puffer suchen
  let cur = b;
  for (const name of names) {
    let i = 0, found = null;
    while (i + 8 <= cur.length) { const n = cur.readUInt32BE(i); if (n < 8 || i + n > cur.length) break;
      if (cur.toString('latin1', i + 4, i + 8) === name) { found = cur.subarray(i + 8, i + n); break; } i += n; }
    if (!found) return null;
    if (name === 'meta') { const t4 = found.toString('latin1', 4, 8); if (t4 !== 'hdlr' && t4 !== 'ilst' && t4 !== 'keys') found = found.subarray(4); }   // „Full Box“: 4 Byte Version/Flags
    cur = found;
  }
  return cur;
}
function readMp4(fd, size) {
  let pos = 0;
  while (pos + 8 <= size) {
    const h = Buffer.alloc(16); fs.readSync(fd, h, 0, 16, pos);
    let n = h.readUInt32BE(0); const type = h.toString('latin1', 4, 8), hl = n === 1 ? 16 : 8;
    if (n === 1) n = Number(h.readBigUInt64BE(8)); else if (n === 0) n = size - pos;
    if (n < 8) break;
    if (type === 'moov') { const len = Math.min(n - hl, 32 * 1024 * 1024), b = Buffer.alloc(len); fs.readSync(fd, b, 0, len, pos + hl); const ilst = findAtom(b, ['udta', 'meta', 'ilst']); return ilst ? parseIlst(ilst) : {}; }
    pos += n;
  }
  return {};
}

/* ---------- RIFF/WAV und AIFF ---------- */
function readRiff(fd, size, aiff) {
  const out = {}; let pos = 12;
  while (pos + 8 <= size) {
    const h = Buffer.alloc(8); fs.readSync(fd, h, 0, 8, pos);
    const id = h.toString('latin1', 0, 4), n = aiff ? h.readUInt32BE(4) : h.readUInt32LE(4);
    if (n > 64 * 1024 * 1024) { pos += 8 + n + (n & 1); continue; }
    if (id === 'LIST' || /^id3 $/i.test(id)) {
      const b = Buffer.alloc(Math.min(n, 4 * 1024 * 1024)); fs.readSync(fd, b, 0, b.length, pos + 8);
      if (id === 'LIST' && b.toString('latin1', 0, 4) === 'INFO') {
        let i = 4; while (i + 8 <= b.length) { const sid = b.toString('latin1', i, i + 4), sn = b.readUInt32LE(i + 4), v = b.toString('latin1', i + 8, i + 8 + sn).replace(/\u0000.*$/, '').trim();
          if (sid === 'INAM') out.title = v; else if (sid === 'IART') out.artist = v; else if (sid === 'IGNR') out.genre = cleanGenre(v); else if (sid === 'ICRD') out.year = year(v);
          i += 8 + sn + (sn & 1); }
      } else Object.assign(out, Object.fromEntries(Object.entries(parseId3(b)).filter(([, v]) => v)));
    }
    pos += 8 + n + (n & 1);
  }
  return out;
}

function readFileTags(file) {
  let fd;
  try {
    fd = fs.openSync(file, 'r'); const size = fs.fstatSync(fd).size, head = Buffer.alloc(Math.min(size, 64)); fs.readSync(fd, head, 0, head.length, 0);
    const magic = head.toString('latin1', 0, 4), ext = path.extname(file).toLowerCase();
    const id3Head = () => { if (magic.slice(0, 3) !== 'ID3') return {}; const n = (head[6] << 21) | (head[7] << 14) | (head[8] << 7) | head[9], b = Buffer.alloc(Math.min(size, 10 + n, 1024 * 1024)); fs.readSync(fd, b, 0, b.length, 0); return parseId3(b); };
    if (magic === 'fLaC' || (magic.slice(0, 3) === 'ID3' && ext === '.flac')) {
      let pos = 0; if (magic.slice(0, 3) === 'ID3') pos = 10 + ((head[6] << 21) | (head[7] << 14) | (head[8] << 7) | head[9]);
      pos += 4; for (let k = 0; k < 64 && pos + 4 <= size; k++) { const h = Buffer.alloc(4); fs.readSync(fd, h, 0, 4, pos); const last = h[0] & 0x80, type = h[0] & 0x7f, n = (h[1] << 16) | (h[2] << 8) | h[3];
        if (type === 4) { const b = Buffer.alloc(Math.min(n, 1024 * 1024)); fs.readSync(fd, b, 0, b.length, pos + 4); return parseVorbis(b, 0); } pos += 4 + n; if (last) break; }
      return {};
    }
    if (magic === 'OggS') { const b = Buffer.alloc(Math.min(size, 256 * 1024)); fs.readSync(fd, b, 0, b.length, 0);
      let i = b.indexOf(Buffer.from('\u0003vorbis', 'latin1')); if (i >= 0) return parseVorbis(b, i + 7); i = b.indexOf(Buffer.from('OpusTags')); if (i >= 0) return parseVorbis(b, i + 8); return {}; }
    if (head.toString('latin1', 4, 8) === 'ftyp') return readMp4(fd, size);
    if (magic === 'RIFF' && head.toString('latin1', 8, 12) === 'WAVE') return readRiff(fd, size, false);
    if (magic === 'FORM' && /^AIF[FC]$/.test(head.toString('latin1', 8, 12))) return readRiff(fd, size, true);
    // MP3: ID3v2 vorn, ID3v1 hinten als Ergänzung
    const v2 = id3Head(); let v1 = {};
    if (size >= 128) { const t = Buffer.alloc(128); fs.readSync(fd, t, 0, 128, size - 128); v1 = parseId3v1(t); }
    const out = { ...v1 }; for (const [k, v] of Object.entries(v2)) if (v) out[k] = v;
    return out;
  } catch { return {}; } finally { if (fd !== undefined) try { fs.closeSync(fd); } catch {} }
}

// Platzhalter-Tags, wie sie manche Ripper schreiben („Track 01“, „artist“, „Unbekannter Künstler“, „VA“) – zählen als „fehlt“
const JUNK_TITLE = /^(track|titel|title|audio ?track|untitled|unbenannt|unknown|unbekannt(er)?( titel)?)\s*\d*$/i;
const JUNK_ARTIST = /^(artist|interpret|künstler|unknown( artist)?|unbekannte[rn]?( künstler| interpret)?|various( artists?)?|va|v\.a\.|n\/a|-)$/i;
const JUNK_ALBUM = /^(title|album|unknown( album)?|unbekannt(es)?( album)?)$/i;
const titleCase = s => s === s.toLowerCase() ? s.replace(/(^|[\s(\[-])([a-zäöü])/g, (m, a, b) => a + b.toUpperCase()) : s;
function fromFileName(file) {             // „Interpret - Titel“, „Interpret - 05 - Titel“, Szene-Stil „107-dj_tom-bitter_sweet_(club_mix)“
  const raw = path.basename(file).replace(/\.[^.]+$/, '');
  const scene = raw.match(/^\d{2,3}-([^-]+)-(.+)$/);
  if (scene && raw.includes('_')) return { artist: titleCase(scene[1].replace(/_/g, ' ').trim()), title: titleCase(scene[2].replace(/_/g, ' ').trim()) };
  const base = raw.replace(/^\d{1,3}[\s._-]+/, '').replace(/_/g, ' ');
  const parts = base.split(/\s+[-–]\s+/).filter(p => p && !/^\d{1,3}$/.test(p.trim()));
  while (parts.length > 2 && JUNK_ARTIST.test(parts[0].trim())) parts.shift();       // „Various Artists - Nick Straker - Titel“
  if (parts.length > 1 && !JUNK_ARTIST.test(parts[0].trim())) return { artist: parts[0].trim(), title: parts.slice(1).join(' - ').trim() };
  return { title: (parts.length > 1 ? parts.slice(1).join(' - ') : base).trim() };
}
function readTags(file) {
  const t = readFileTags(file);
  for (const k of Object.keys(t)) if (t[k] === undefined || t[k] === '') delete t[k];
  if (t.title && JUNK_TITLE.test(t.title.trim())) delete t.title;
  if (t.artist && JUNK_ARTIST.test(t.artist.trim())) delete t.artist;
  if (t.album && JUNK_ALBUM.test(t.album.trim())) delete t.album;
  if (t.genre && /^genre$/i.test(t.genre.trim())) delete t.genre;
  const f = fromFileName(file);
  if (!t.artist && t.title && / - /.test(t.title) && !f.artist) { const [a, ...r] = t.title.split(' - '); if (!JUNK_ARTIST.test(a.trim())) { t.artist = a.trim(); t.title = r.join(' - ').trim(); } }
  if (!t.title) { t.title = f.title; t.nameOnly = true; }                              // Titel nur aus dem Dateinamen (keine brauchbaren Tags)
  if (!t.artist && f.artist) { t.artist = f.artist;
    const lt = t.title.toLowerCase(), la = f.artist.toLowerCase(); if (lt.startsWith(la) && /^[\s-–]+/.test(t.title.slice(la.length))) t.title = f.title; }   // „dj tom-bitter sweet …“ → nur Titel
  return t;
}
module.exports = { readTags, fromFileName, JUNK_TITLE, JUNK_ARTIST, parseId3, parseId3v1, parseVorbis, parseIlst, cleanGenre, ID3_GENRES };
