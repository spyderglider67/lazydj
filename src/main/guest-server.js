// Wunsch-Server für Gäste (nur lokales WLAN, nur wenn der DJ ihn startet)
const http = require('http');
const os = require('os');
const { createDjRemote } = require('./dj-remote');

const GUEST_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>LazyDJ</title>
<style>
body{margin:0;font:16px system-ui,sans-serif;background:#0b0c10;color:#e8eaf0;padding:16px;max-width:520px;margin:auto}
h1{font-size:22px;margin:8px 0}p{color:#8a91a5;margin:0 0 14px}
.now{background:#16181f;border:1px solid #2a2e3a;border-radius:12px;padding:10px 12px;margin-bottom:14px}.now b{color:#ff8a1f}.now small{color:#8a91a5;display:block;margin-top:4px}
input{width:100%;padding:12px;margin-bottom:10px;border-radius:10px;border:1px solid #2a2e3a;background:#16181f;color:#e8eaf0;font-size:16px;box-sizing:border-box}
.row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid #2a2e3a}.row small{color:#8a91a5;display:block}
button{background:#ff8a1f;color:#1a0d00;border:0;border-radius:8px;padding:8px 12px;font-weight:700;font-size:15px}
button:disabled{opacity:.4}h2{font-size:17px;margin:16px 0 2px}.sub{font-size:13px;margin:0 0 4px}
#sug .row{background:#16181f;border:1px solid #2a2e3a;border-radius:10px;padding:10px 12px;margin-bottom:8px}#msg{margin:10px 0;min-height:22px;color:#4ade80}#msg.err{color:#f87171}
#lang{position:absolute;top:12px;right:12px;background:#16181f;color:#8a91a5;border:1px solid #2a2e3a;font-size:12px;padding:4px 8px}
</style></head><body>
<button id="lang"></button>
<h1 data-t="h1"></h1><p id="event"></p>
<div class="now" id="now">…</div>
<div id="sugbox" hidden><h2 data-t="sugH"></h2><p class="sub" data-t="sugP"></p><div id="sug"></div></div>
<h2 data-t="searchH"></h2>
<input id="n" data-ph="name" maxlength="30" autocomplete="off">
<input id="q" data-ph="search" autocomplete="off">
<div id="msg"></div><div id="r"></div>
<script>
// Sprache: Handysprache (Deutsch nur auf deutschen Geräten), umschaltbar; nur Texte per textContent
const TXT={de:{h1:"🎶 Wünsch dir was!",sub:"Welchen Song möchtest du hören?",sugH:"🔥 Passt gerade",sugP:"Songs, die gut zur aktuellen Stimmung passen – einfach antippen",searchH:"🔎 Selbst suchen",
  name:"Dein Name (optional)",search:"Song oder Interpret suchen…",playing:"Läuft gerade: ",soon:"Gleich: ",wish:"Wünschen",none:"Nichts gefunden – andere Schreibweise probieren.",
  net:"Verbindung fehlgeschlagen",thanks:t=>"Danke! „"+t+"“ ist beim DJ angekommen 🎉",err:"Fehler",unknown:"Unbekannter Song",limit:"Maximal 3 Wünsche pro 15 Minuten",bad:"Ungültige Anfrage",other:"English"},
 en:{h1:"🎶 Request a song!",sub:"Which song would you like to hear?",sugH:"🔥 Fits right now",sugP:"Songs that match the current mood – just tap",searchH:"🔎 Search yourself",
  name:"Your name (optional)",search:"Search song or artist…",playing:"Now playing: ",soon:"Coming up: ",wish:"Request",none:"Nothing found – try another spelling.",
  net:"Connection failed",thanks:t=>"Thanks! “"+t+"” has reached the DJ 🎉",err:"Error",unknown:"Unknown song",limit:"Max. 3 requests per 15 minutes",bad:"Invalid request",other:"Deutsch"}};
const $=s=>document.querySelector(s);let t,L,ev="";
function setL(l){L=TXT[l]?l:"en";try{localStorage.setItem("lang",L)}catch(e){}document.documentElement.lang=L;
  document.querySelectorAll("[data-t]").forEach(e=>e.textContent=TXT[L][e.dataset.t]);document.querySelectorAll("[data-ph]").forEach(e=>e.placeholder=TXT[L][e.dataset.ph]);
  $("#lang").textContent=TXT[L].other;$("#event").textContent=ev||TXT[L].sub;$("#now").dataset.sig="";now()}
$("#lang").onclick=()=>setL(L==="de"?"en":"de");
let l0=null;try{l0=localStorage.getItem("lang")}catch(e){}setL(l0||((navigator.language||"").toLowerCase().startsWith("de")?"de":"en"));
try{$("#n").value=localStorage.getItem("n")||""}catch(e){}
function say(m,e){const x=$("#msg");x.textContent=m;x.className=e?"err":""}
async function now(){try{const j=await (await fetch("/api/now")).json();const el=$("#now");el.textContent="";
  if(j.event!==undefined&&j.event!==ev){ev=j.event||"";$("#event").textContent=ev||TXT[L].sub}
  const a=document.createElement("div");a.textContent=TXT[L].playing;const b=document.createElement("b");b.textContent=j.now||"–";a.append(b);el.append(a);
  if(j.next&&j.next.length){const s=document.createElement("small");s.textContent=TXT[L].soon+j.next.join(" · ");el.append(s)}
  const box=$("#sug"),sig=L+JSON.stringify(j.sug||[]);if(sig!==box.dataset.sig){box.dataset.sig=sig;box.textContent="";
    for(const s of j.sug||[])box.append(row(s));$("#sugbox").hidden=!(j.sug&&j.sug.length)}}catch(e){}}
function row(s){const d=document.createElement("div");d.className="row";const sp=document.createElement("span");sp.textContent=s.title;
  const sm=document.createElement("small");sm.textContent=(s.artist||"")+(s.year?" · "+s.year:"");sp.append(sm);
  const b=document.createElement("button");b.textContent=TXT[L].wish;b.onclick=()=>send(s,b);d.append(sp,b);return d}
setInterval(now,10000);
$("#q").addEventListener("input",()=>{clearTimeout(t);t=setTimeout(search,250)});
async function search(){const q=$("#q").value.trim();const box=$("#r");box.textContent="";if(q.length<2)return;
  try{const list=await (await fetch("/api/search?q="+encodeURIComponent(q))).json();
    if(!list.length){box.textContent=TXT[L].none;return}
    for(const s of list)box.append(row(s));
  }catch(e){say(TXT[L].net,1)}}
async function send(s,b){b.disabled=true;try{localStorage.setItem("n",$("#n").value)}catch(e){}
  try{const r=await fetch("/api/request",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:s.id,name:$("#n").value})});
    const j=await r.json();if(r.ok)say(TXT[L].thanks(s.title));else{say(TXT[L][j.code]||j.error||TXT[L].err,1);b.disabled=false}}
  catch(e){say(TXT[L].net,1);b.disabled=false}}
</script></body></html>`;

function lanIp() {
  const n = os.networkInterfaces();
  const order = ['en0', ...Object.keys(n).filter(k => k !== 'en0')];
  for (const k of order) for (const a of (n[k] || []))
    if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254')) return a.address;
  return '127.0.0.1';
}

function createGuestServer(onRequest, opts = {}) {
  const dj = createDjRemote(opts.onDjCommand || (() => {}), opts.djToken);
  let server = null, port = 0, lib = [], nowInfo = { now: '', next: [] };
  const hits = new Map();
  const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  function handle(req, res) {
    const u = new URL(req.url, 'http://x');
    if (req.method === 'GET' && u.pathname === '/') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(GUEST_HTML); }
    if (req.method === 'GET' && u.pathname === '/api/now') return json(res, 200, nowInfo);
    if (req.method === 'GET' && u.pathname === '/api/search') {
      const q = (u.searchParams.get('q') || '').toLowerCase().trim();
      const words = q.split(/\s+/).filter(Boolean);
      return json(res, 200, q.length < 2 ? [] : lib.filter(t => { const h = (t.title + ' ' + t.artist).toLowerCase(); return words.every(w => h.includes(w)); }).slice(0, 25));
    }
    if (req.method === 'POST' && u.pathname === '/api/request') {
      let body = '';
      req.on('data', c => { body += c; if (body.length > 2000) req.destroy(); });
      req.on('end', () => {
        try {
          const d = JSON.parse(body), id = Number(d.id);
          if (!lib.some(x => x.id === id)) return json(res, 400, { error: 'Unbekannter Song', code: 'unknown' });
          const ip = req.socket.remoteAddress, now = Date.now();
          const arr = (hits.get(ip) || []).filter(x => now - x < 15 * 60 * 1000);
          if (arr.length >= 3) return json(res, 429, { error: 'Maximal 3 Wünsche pro 15 Minuten', code: 'limit' });
          arr.push(now); hits.set(ip, arr);
          const name = String(d.name || '').replace(/[<>&"']/g, '').trim().slice(0, 30) || 'Gast';
          onRequest({ id, name }); json(res, 200, { ok: true });
        } catch { json(res, 400, { error: 'Ungültige Anfrage', code: 'bad' }); }
      });
      return;
    }
    if (dj.handle(req, res, u, lib)) return;
    res.writeHead(404); res.end();
  }
  return {
    setLibrary(list) { lib = (list || []).filter(x => Number.isInteger(x.id)).map(x => ({ id: x.id, title: String(x.title || ''), artist: String(x.artist || '') })); },
    setNow(info) {
      const sug = (info.sug || []).filter(x => Number.isInteger(x.id) && lib.some(l => l.id === x.id)).slice(0, 10)
        .map(x => ({ id: x.id, title: String(x.title || ''), artist: String(x.artist || ''), year: Number.isInteger(x.year) ? x.year : undefined }));
      nowInfo = { now: String(info.now || ''), next: (info.next || []).slice(0, 3).map(String), sug, event: String(info.event || '').slice(0, 80) };   // event = Anlass (⚙ Setup)
    },
    async start(preferred = 8787) {
      if (server) { const url = `http://${lanIp()}:${port}`; return { port, url, djUrl: `${url}/dj?k=${dj.token()}` }; }
      for (let p = preferred; p < preferred + 10; p++) {
        try { await new Promise((ok, no) => { const s = http.createServer(handle); s.once('error', no); s.listen(p, '0.0.0.0', () => { server = s; port = p; ok(); }); }); break; }
        catch (e) { if (e.code !== 'EADDRINUSE') throw e; }
      }
      if (!server) throw new Error('Kein freier Port');
      const url = `http://${lanIp()}:${port}`; return { port, url, djUrl: `${url}/dj?k=${dj.token()}` };
    },
    setDjState(s) { dj.setState(s); },
    djClients: () => dj.clients(),
    stop() { dj.close(); if (server) { server.close(); server.closeAllConnections?.(); server = null; } hits.clear(); },
    running: () => !!server
  };
}
module.exports = { createGuestServer };
