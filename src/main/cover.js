// Albumcover: eingebettetes Bild aus MP3 (ID3 APIC/PIC), M4A (covr) und FLAC (PICTURE) lesen – ohne fremde Bibliotheken.
// Optional: Cover-Bild von Deezer laden (nur https://*.dzcdn.net, Größe begrenzt).
const fs = require('fs');
const MAX = 8 * 1024 * 1024;

const mimeOf = (b, hint) => b[0] === 0x89 && b[1] === 0x50 ? 'image/png' : b[0] === 0xFF && b[1] === 0xD8 ? 'image/jpeg' : (/png/i.test(hint || '') ? 'image/png' : 'image/jpeg');
const ok = data => data && data.length > 64 ? data : null;

function id3Picture(buf) {                // Puffer beginnt mit „ID3“
  if (!buf || buf.length < 10 || buf.toString('latin1', 0, 3) !== 'ID3') return null;
  const ver = buf[3], size = (buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9], end = Math.min(buf.length, 10 + size);
  let i = 10, best = null;
  if (buf[5] & 0x40 && ver >= 3) i += ver === 4 ? ((buf[10] << 21) | (buf[11] << 14) | (buf[12] << 7) | buf[13]) : buf.readUInt32BE(10) + 4;
  const skipText = (b, p, enc) => { if (enc === 1 || enc === 2) { while (p + 1 < b.length && !(b[p] === 0 && b[p + 1] === 0)) p += 2; return p + 2; } while (p < b.length && b[p] !== 0) p++; return p + 1; };
  const hl = ver === 2 ? 6 : 10;
  while (i + hl < end) {
    const id = buf.toString('latin1', i, i + (ver === 2 ? 3 : 4)); if (!/^[A-Z0-9]{3,4}$/.test(id)) break;
    const n = ver === 2 ? (buf[i + 3] << 16) | (buf[i + 4] << 8) | buf[i + 5] : ver === 4 ? ((buf[i + 4] << 21) | (buf[i + 5] << 14) | (buf[i + 6] << 7) | buf[i + 7]) : buf.readUInt32BE(i + 4);
    if (n <= 0 || i + hl + n > end) break;
    const b = buf.subarray(i + hl, i + hl + n);
    if (id === 'APIC' || id === 'PIC') {
      const enc = b[0]; let p = 1, mime = '';
      if (id === 'PIC') { mime = b.toString('latin1', 1, 4); p = 4; } else { const z = b.indexOf(0, 1); mime = b.toString('latin1', 1, z); p = z + 1; }
      const type = b[p]; p = skipText(b, p + 1, enc);
      const data = ok(b.subarray(p));
      if (data && (!best || type === 3)) best = { mime: mimeOf(data, mime), data };   // 3 = Vorderseite bevorzugen
      if (best && type === 3) break;
    }
    i += hl + n;
  }
  return best;
}
function flacPicture(b) {                 // METADATA_BLOCK_PICTURE
  try { let p = 4; const ml = b.readUInt32BE(p); p += 4; const mime = b.toString('latin1', p, p + ml); p += ml;
    const dl = b.readUInt32BE(p); p += 4 + dl + 16; const n = b.readUInt32BE(p); p += 4; const data = ok(b.subarray(p, p + n));
    return data ? { mime: mimeOf(data, mime), data } : null; } catch { return null; }
}
function mp4Cover(fd, size) {
  let pos = 0;
  while (pos + 8 <= size) {
    const h = Buffer.alloc(16); fs.readSync(fd, h, 0, 16, pos);
    let n = h.readUInt32BE(0); const type = h.toString('latin1', 4, 8), hl = n === 1 ? 16 : 8;
    if (n === 1) n = Number(h.readBigUInt64BE(8)); else if (n === 0) n = size - pos;
    if (n < 8) break;
    if (type === 'moov') {
      const len = Math.min(n - hl, 48 * 1024 * 1024), b = Buffer.alloc(len); fs.readSync(fd, b, 0, len, pos + hl);
      let cur = b;
      for (const name of ['udta', 'meta', 'ilst', 'covr']) {
        let i = 0, found = null;
        while (i + 8 <= cur.length) { const m = cur.readUInt32BE(i); if (m < 8 || i + m > cur.length) break; if (cur.toString('latin1', i + 4, i + 8) === name) { found = cur.subarray(i + 8, i + m); break; } i += m; }
        if (!found) return null;
        if (name === 'meta') { const t4 = found.toString('latin1', 4, 8); if (t4 !== 'hdlr' && t4 !== 'ilst' && t4 !== 'keys') found = found.subarray(4); }
        cur = found;
      }
      if (cur.length >= 16 && cur.toString('latin1', 4, 8) === 'data') { const dn = cur.readUInt32BE(0), data = ok(cur.subarray(16, dn)); return data ? { mime: mimeOf(data, cur[11] === 14 ? 'png' : ''), data } : null; }
      return null;
    }
    pos += n;
  }
  return null;
}
function readCover(file) {
  let fd;
  try {
    fd = fs.openSync(file, 'r'); const size = fs.fstatSync(fd).size, head = Buffer.alloc(Math.min(size, 64)); fs.readSync(fd, head, 0, head.length, 0);
    const magic = head.toString('latin1', 0, 4);
    if (head.toString('latin1', 4, 8) === 'ftyp') return mp4Cover(fd, size);
    let pos = 0;
    if (magic.slice(0, 3) === 'ID3') {
      const n = (head[6] << 21) | (head[7] << 14) | (head[8] << 7) | head[9], b = Buffer.alloc(Math.min(size, 10 + n, MAX)); fs.readSync(fd, b, 0, b.length, 0);
      const pic = id3Picture(b); if (pic) return pic;
      pos = 10 + n;
    }
    const m4 = Buffer.alloc(4); fs.readSync(fd, m4, 0, 4, pos);
    if (m4.toString('latin1') === 'fLaC') {
      pos += 4; for (let k = 0; k < 64 && pos + 4 <= size; k++) { const h = Buffer.alloc(4); fs.readSync(fd, h, 0, 4, pos); const last = h[0] & 0x80, type = h[0] & 0x7f, n = (h[1] << 16) | (h[2] << 8) | h[3];
        if (type === 6) { const b = Buffer.alloc(Math.min(n, MAX)); fs.readSync(fd, b, 0, b.length, pos + 4); const p = flacPicture(b); if (p) return p; }
        pos += 4 + n; if (last) break; }
    }
    return null;
  } catch { return null; } finally { if (fd !== undefined) try { fs.closeSync(fd); } catch {} }
}

/* ---------- Deezer-Cover (nur erlaubte Bild-Server) ---------- */
function coverUrlOk(u) { try { const x = new URL(String(u)); return x.protocol === 'https:' && /(^|\.)dzcdn\.net$/i.test(x.hostname); } catch { return false; } }
// Lädt über dieselbe Netzwerk-Schnittstelle wie die Deezer-Suche (fetch: folgt Weiterleitungen, nutzt System-Proxy-Einstellungen)
async function downloadCover(u, { fetchFn = globalThis.fetch, limit = 2 * 1024 * 1024, timeoutMs = 10000, onFail = () => {} } = {}) {
  const fail = w => { onFail(w); return null; };
  if (!coverUrlOk(u) || typeof fetchFn !== 'function') return fail('Adresse/Netz nicht verfügbar');
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, to = setTimeout(() => ac && ac.abort(), timeoutMs);
  try {
    const r = await fetchFn(u, { redirect: 'follow', signal: ac ? ac.signal : undefined, headers: { 'Accept': 'image/*', 'User-Agent': 'LazyDJ' } });
    if (!r || !r.ok) return fail('HTTP ' + (r && r.status));
    if (r.url && !coverUrlOk(r.url)) return fail('Weiterleitung zu ' + new URL(r.url).hostname);   // nur Deezer-Bildserver
    const type = (r.headers && r.headers.get && r.headers.get('content-type')) || '';
    if (type && !/^image\//i.test(type)) return fail('kein Bild (' + type + ')');
    const len = +((r.headers && r.headers.get && r.headers.get('content-length')) || 0); if (len > limit) return fail('zu groß');
    const data = Buffer.from(await r.arrayBuffer()); if (data.length > limit) return fail('zu groß');
    return ok(data) ? { mime: mimeOf(data, type), data } : fail('leer');
  } catch (e) { return fail((e && (e.cause && e.cause.code || e.code || e.message)) || 'Netzwerkfehler'); } finally { clearTimeout(to); }
}
module.exports = { readCover, id3Picture, flacPicture, coverUrlOk, downloadCover };
