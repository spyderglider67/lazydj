// Minimaler QR-Code-Generator (Byte-Modus, Fehlerkorrektur M, Version 1–10) – ohne Abhängigkeiten
const T = {1:[10,[[1,16]]],2:[16,[[1,28]]],3:[26,[[1,44]]],4:[18,[[2,32]]],5:[24,[[2,43]]],6:[16,[[4,27]]],
  7:[18,[[4,31]]],8:[22,[[2,38],[2,39]]],9:[22,[[3,36],[2,37]]],10:[26,[[4,43],[1,44]]]};
const AL = {2:[6,18],3:[6,22],4:[6,26],5:[6,30],6:[6,34],7:[6,22,38],8:[6,24,42],9:[6,26,46],10:[6,28,50]};
const EXP = new Array(512), LOG = new Array(256);
{ let x = 1; for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; } for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]; }
const mul = (a, b) => a && b ? EXP[LOG[a] + LOG[b]] : 0;

function qrMatrix(text, forceMask) {
  const data = [...Buffer.from(String(text), 'utf8')];
  let ver = 0;
  for (let v = 1; v <= 10; v++) { const cap = T[v][1].reduce((s, [n, k]) => s + n * k, 0); if (4 + (v < 10 ? 8 : 16) + 8 * data.length <= cap * 8) { ver = v; break; } }
  if (!ver) throw new Error('Text zu lang für QR');
  const [ecn, groups] = T[ver], dataCap = groups.reduce((s, [n, k]) => s + n * k, 0);
  const bb = [], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bb.push((v >>> i) & 1); };
  put(4, 4); put(data.length, ver < 10 ? 8 : 16); data.forEach(b => put(b, 8));
  put(0, Math.min(4, dataCap * 8 - bb.length)); while (bb.length % 8) bb.push(0);
  const cw = []; for (let i = 0; i < bb.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bb[i + j]; cw.push(b); }
  for (let p = 0; cw.length < dataCap; p ^= 1) cw.push(p ? 0x11 : 0xEC);
  let gen = [1];
  for (let i = 0; i < ecn; i++) { const g = new Array(gen.length + 1).fill(0); for (let j = 0; j < gen.length; j++) { g[j] ^= gen[j]; g[j + 1] ^= mul(gen[j], EXP[i]); } gen = g; }
  const rs = d => { const r = new Array(ecn).fill(0); for (const b of d) { const f = b ^ r.shift(); r.push(0); for (let j = 0; j < ecn; j++) r[j] ^= mul(gen[j + 1], f); } return r; };
  const blocks = []; let off = 0;
  for (const [n, k] of groups) for (let i = 0; i < n; i++) { const d = cw.slice(off, off + k); off += k; blocks.push({ d, e: rs(d) }); }
  const all = [], maxD = Math.max(...blocks.map(b => b.d.length));
  for (let i = 0; i < maxD; i++) for (const b of blocks) if (i < b.d.length) all.push(b.d[i]);
  for (let i = 0; i < ecn; i++) for (const b of blocks) all.push(b.e[i]);

  const N = 17 + 4 * ver, M = [...Array(N)].map(() => new Array(N).fill(0)), F = [...Array(N)].map(() => new Array(N).fill(false));
  const set = (x, y, d) => { M[y][x] = d ? 1 : 0; F[y][x] = true; };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]])
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= N || y >= N) continue; const d = Math.max(Math.abs(dx), Math.abs(dy)); set(x, y, d !== 2 && d !== 4); }
  const al = AL[ver] || [];
  for (let i = 0; i < al.length; i++) for (let j = 0; j < al.length; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(al[i] + dx, al[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  const drawFormat = mask => {
    const d = (0 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const bits = ((d << 10) | r) ^ 0x5412, b = i => (bits >>> i) & 1;
    for (let i = 0; i <= 5; i++) set(8, i, b(i));
    set(8, 7, b(6)); set(8, 8, b(7)); set(7, 8, b(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, b(i));
    for (let i = 0; i < 8; i++) set(N - 1 - i, 8, b(i));
    for (let i = 8; i < 15; i++) set(8, N - 15 + i, b(i));
    set(8, N - 8, 1);
  };
  drawFormat(0);
  if (ver >= 7) { let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const bits = (ver << 12) | r;
    for (let i = 0; i < 18; i++) { const bt = (bits >>> i) & 1, a = N - 11 + (i % 3), b = Math.floor(i / 3); set(a, b, bt); set(b, a, bt); } }
  let i = 0;
  for (let right = N - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < N; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, up = ((right + 1) & 2) === 0, y = up ? N - 1 - vert : vert;
      if (!F[y][x] && i < all.length * 8) { M[y][x] = (all[i >>> 3] >>> (7 - (i & 7))) & 1; i++; }
    }
  }
  const MF = [(x,y)=>(x+y)%2===0,(x,y)=>y%2===0,(x,y)=>x%3===0,(x,y)=>(x+y)%3===0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2===0,
    (x,y)=>x*y%2+x*y%3===0,(x,y)=>(x*y%2+x*y%3)%2===0,(x,y)=>((x+y)%2+x*y%3)%2===0];
  const apply = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && MF[m](x, y)) M[y][x] ^= 1; };
  const penalty = () => {
    let p = 0;
    const line = get => { for (let a = 0; a < N; a++) { let run = 1; for (let b = 1; b < N; b++) { if (get(a, b) === get(a, b - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } } };
    line((a, b) => M[a][b]); line((a, b) => M[b][a]);
    for (let y = 0; y < N - 1; y++) for (let x = 0; x < N - 1; x++) { const c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3; }
    const pats = ['10111010000', '00001011101'];
    for (let a = 0; a < N; a++) { const row = M[a].join(''), col = M.map(r => r[a]).join(''); for (const s of pats) for (const str of [row, col]) { let k = str.indexOf(s); while (k >= 0) { p += 40; k = str.indexOf(s, k + 1); } } }
    let dark = 0; M.forEach(r => r.forEach(v => dark += v)); p += 10 * Math.floor(Math.abs(dark * 100 / (N * N) - 50) / 5);
    return p;
  };
  let best = 0;
  if (forceMask === undefined) { let bp = Infinity; for (let m = 0; m < 8; m++) { apply(m); drawFormat(m); const p = penalty(); if (p < bp) { bp = p; best = m; } apply(m); } }
  else best = forceMask;
  apply(best); drawFormat(best);
  return M;
}

function qrSvgDataUrl(text, border = 4) {
  const M = qrMatrix(text), N = M.length, S = N + 2 * border;
  let path = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (M[y][x]) path += `M${x + border},${y + border}h1v1h-1z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
  return 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
}
module.exports = { qrMatrix, qrSvgDataUrl };
