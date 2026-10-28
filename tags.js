// Liest Titel/Interpret/Jahr aus ID3v2 (MP3); sonst aus dem Dateinamen „Interpret - Titel“
const fs = require('fs');
const path = require('path');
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
function readId3(file) {
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const head = Buffer.alloc(10); fs.readSync(fd, head, 0, 10, 0);
    if (head.toString('latin1', 0, 3) !== 'ID3') return {};
    const ver = head[3], size = (head[6] << 21) | (head[7] << 14) | (head[8] << 7) | head[9];
    const buf = Buffer.alloc(Math.min(size, 512 * 1024)); fs.readSync(fd, buf, 0, buf.length, 10);
    const out = {}; let i = 0;
    if (head[5] & 0x40 && ver >= 3) { const ext = ver === 4 ? ((buf[0] << 21) | (buf[1] << 14) | (buf[2] << 7) | buf[3]) : buf.readUInt32BE(0) + 4; i = ext; }
    while (i + 10 < buf.length) {
      const id = buf.toString('latin1', i, i + 4); if (!/^[A-Z0-9]{4}$/.test(id)) break;
      const fs4 = ver === 4 ? ((buf[i + 4] << 21) | (buf[i + 5] << 14) | (buf[i + 6] << 7) | buf[i + 7]) : buf.readUInt32BE(i + 4);
      if (fs4 <= 0 || i + 10 + fs4 > buf.length) break;
      const body = buf.subarray(i + 10, i + 10 + fs4);
      if (id === 'TIT2') out.title = decodeText(body);
      else if (id === 'TPE1') out.artist = decodeText(body);
      else if (id === 'TYER' || id === 'TDRC') { const y = parseInt(decodeText(body), 10); if (y > 1900) out.year = y; }
      else if (id === 'TCON') out.genre = decodeText(body).replace(/^\(\d+\)/, '');
      i += 10 + fs4;
    }
    return out;
  } catch { return {}; } finally { if (fd !== undefined) try { fs.closeSync(fd); } catch {} }
}
function readTags(file) {
  const t = readId3(file);
  const base = path.basename(file).replace(/\.[^.]+$/, '').replace(/^\d{1,3}[\s._-]+/, '').replace(/_/g, ' ');
  const m = base.split(/\s+[-–]\s+/);
  if (!t.title) t.title = m.length > 1 ? m.slice(1).join(' - ') : base;
  if (!t.artist && m.length > 1) t.artist = m[0];
  return t;
}
module.exports = { readTags };
