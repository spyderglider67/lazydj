// DJ-Fernbedienung fürs Handy: geschützte Routen /dj… auf dem Wunsch-Server (nur lokales WLAN)
const crypto = require('crypto');
const { DJ_HTML } = require('./dj-remote-page');

// Erlaubte Befehle und ihre Parameter (alles andere wird abgelehnt)
const CMDS = {
  auto: { on: 'bool' }, mixNow: {}, style: { v: ['auto', 'blend16', 'blend32', 'filter', 'riser', 'drop', 'echo', 'cut'] },
  qNext: { id: 'int' }, qEnd: { id: 'int' }, qUp: { i: 'int' }, qDel: { i: 'int' },
  wOk: { i: 'int' }, wNext: { i: 'int' }, wNo: { i: 'int' },
  xf: { v: 'num' }, master: { v: 'num' }, filter: { d: ['A', 'B'], v: 'num' }, lowKill: { d: ['A', 'B'], on: 'bool' },
  play: { d: ['A', 'B'] }, echoOut: { d: ['A', 'B'] }, qBan: { i: 'int' }, ban: { d: ['A', 'B'] },
  genre: { g: ['all', 'pop', 'rock', 'metal', 'house', 'techno', 'disco', 'hiphop', 'rnb', 'schlager', 'ndw', 'latin', 'calm', 'other'], only: 'bool' }
};
function validate(m) {
  const spec = m && typeof m.c === 'string' && Object.prototype.hasOwnProperty.call(CMDS, m.c) ? CMDS[m.c] : null; if (!spec) return null;
  const out = { c: m.c };
  for (const [k, t] of Object.entries(spec)) {
    const v = m[k];
    if (Array.isArray(t)) { if (!t.includes(v)) return null; out[k] = v; }
    else if (t === 'bool') out[k] = !!v;
    else if (t === 'int') { if (!Number.isInteger(v) || v < 0 || v > 1e7) return null; out[k] = v; }
    else if (t === 'num') { const n = Number(v); if (!Number.isFinite(n)) return null; out[k] = Math.max(0, Math.min(1, n)); }
  }
  return out;
}

function createDjRemote(onCommand, token) {
  token = token || crypto.randomBytes(12).toString('base64url');
  const clients = new Set(), fails = new Map();
  let stateJson = '{}', ka = null;
  const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  function auth(req, u) {
    const ip = req.socket.remoteAddress, now = Date.now(), f = (fails.get(ip) || []).filter(x => now - x < 10 * 60 * 1000);
    if (f.length >= 20) return 'locked';
    const k = String(u.searchParams.get('k') || req.headers['x-dj-key'] || '');
    if (k.length === token.length && crypto.timingSafeEqual(Buffer.from(k), Buffer.from(token))) return 'ok';
    f.push(now); fails.set(ip, f); return 'no';
  }
  function handle(req, res, u, lib) {
    if (u.pathname !== '/dj' && !u.pathname.startsWith('/dj/')) return false;
    const a = auth(req, u);
    if (a !== 'ok') { if (u.pathname === '/dj') { res.writeHead(a === 'locked' ? 429 : 401, { 'Content-Type': 'text/html; charset=utf-8' }); res.end('<meta name="viewport" content="width=device-width"><h3 style="font-family:sans-serif">DJ-Link ungültig. Bitte den QR-Code „DJ-Fernbedienung“ in der App neu scannen.<br><br>Invalid DJ link. Please scan the “DJ remote” QR code in the app again.</h3>'); } else json(res, a === 'locked' ? 429 : 401, { error: a === 'locked' ? 'Zu viele Fehlversuche – 10 Min. gesperrt / Too many attempts – locked for 10 min' : 'Nicht berechtigt / Not authorized' }); return true; }
    if (req.method === 'GET' && u.pathname === '/dj') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(DJ_HTML); return true; }
    if (req.method === 'GET' && u.pathname === '/dj/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
      res.write(`data: ${stateJson}\n\n`); clients.add(res); req.on('close', () => clients.delete(res));
      if (!ka) ka = setInterval(() => { for (const c of clients) c.write(': ka\n\n'); }, 15000);
      return true;
    }
    if (req.method === 'GET' && u.pathname === '/dj/search') {
      const w = (u.searchParams.get('q') || '').toLowerCase().trim().split(/\s+/).filter(Boolean);
      json(res, 200, !w.length ? [] : lib.filter(t => { const h = (t.title + ' ' + t.artist).toLowerCase(); return w.every(x => h.includes(x)); }).slice(0, 40)); return true;
    }
    if (req.method === 'POST' && u.pathname === '/dj/cmd') {
      let body = ''; req.on('data', c => { body += c; if (body.length > 2000) req.destroy(); });
      req.on('end', () => { let m = null; try { m = validate(JSON.parse(body)); } catch {} if (!m) return json(res, 400, { error: 'Ungültiger Befehl' }); onCommand(m); json(res, 200, { ok: true }); });
      return true;
    }
    json(res, 404, { error: 'unbekannt' }); return true;
  }
  return {
    handle, token: () => token, clients: () => clients.size,
    setState(s) { stateJson = JSON.stringify(s || {}); for (const c of clients) c.write(`data: ${stateJson}\n\n`); },
    close() { for (const c of clients) try { c.end(); } catch {} clients.clear(); if (ka) { clearInterval(ka); ka = null; } }
  };
}
module.exports = { createDjRemote, validate };
