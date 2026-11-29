// Handy-Oberfläche der DJ-Fernbedienung (eine Datei, ohne externe Abhängigkeiten)
const DJ_HTML = `<!doctype html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<meta name="theme-color" content="#0b0c10"><title>LazyDJ Remote</title>
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html,body{margin:0;background:#0b0c10;color:#e6e8ee;font:15px/1.35 -apple-system,system-ui,sans-serif}
header{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;padding:10px 12px;background:#121418;border-bottom:1px solid #000}
header b{font-weight:800;letter-spacing:.1em}header b span{color:#ff8a1f}.dot{width:9px;height:9px;border-radius:50%;background:#ff5a5a}.dot.on{background:#3ddc84}
.sp{flex:1}button{font:inherit;color:#e6e8ee;background:linear-gradient(#2a2e38,#20232b);border:1px solid #343947;border-radius:10px;padding:10px 12px;touch-action:manipulation}
button:active{transform:scale(.97)}button.on{background:linear-gradient(#45f09a,#1fb866);color:#03200f;border-color:#45f09a;font-weight:700}
button.big{width:100%;padding:16px;font-size:18px;font-weight:800;background:linear-gradient(#ff9a3a,#e07510);color:#1a0d00;border-color:#ff9a3a}
button.sm{padding:6px 10px;font-size:13px}button.warn.on{background:linear-gradient(#ff7a7a,#c43c3c);color:#fff;border-color:#ff7a7a}
main{padding:10px 10px 84px}.v{display:none}.v.act{display:block}
.card{background:#16181d;border:1px solid #2a2e38;border-radius:14px;padding:12px;margin-bottom:10px}
.deck{border-left:4px solid #2f9bff}.deck.B{border-left-color:#ff8a1f}.deck.live{box-shadow:0 0 0 1px #3ddc8455 inset}
.dt{font-weight:700;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.da{color:#8a91a5;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row{display:flex;gap:8px;align-items:center;margin-top:8px}.row>*{flex:1}.meta{display:flex;justify-content:space-between;color:#8a91a5;font:13px ui-monospace,Menlo,monospace;margin-top:6px}
.bar{height:6px;background:#0a0b0e;border-radius:3px;overflow:hidden;margin-top:6px}.bar i{display:block;height:100%;background:#2f9bff}.B .bar i{background:#ff8a1f}
input[type=range]{width:100%;height:34px;accent-color:#d8dce6}label.l{font-size:12px;color:#8a91a5;display:block;margin-top:8px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.chips button{flex:none;padding:8px 11px;font-size:14px}
.next{font-size:14px;color:#ffc94a;margin-bottom:8px;min-height:20px}.next b{color:#e6e8ee}
.li{display:flex;gap:8px;align-items:center;padding:9px 2px;border-bottom:1px solid #22252d}.li .tx{flex:1;min-width:0}.li .tx div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.li small{color:#8a91a5}.tag{font-size:11px;border:1px solid #343947;border-radius:9px;padding:0 6px;margin-left:4px;color:#8a91a5}
input[type=search]{width:100%;padding:12px;border-radius:12px;border:1px solid #2a2e38;background:#16181d;color:#e6e8ee;font-size:16px}
nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:#121418;border-top:1px solid #000;padding-bottom:env(safe-area-inset-bottom)}
nav button{flex:1;border:0;border-radius:0;background:none;padding:12px 4px;font-size:13px;color:#8a91a5}nav button.act{color:#ff8a1f;font-weight:700}
.badge{background:#ff8a1f;color:#1a0d00;border-radius:9px;padding:0 6px;font-size:11px;margin-left:3px}
#toast{position:fixed;left:50%;bottom:76px;transform:translateX(-50%);background:#ffc94a;color:#221;padding:8px 14px;border-radius:10px;font-weight:700;display:none;z-index:9}
.empty{color:#8a91a5;padding:14px 4px}
</style></head><body>
<header><b>LAZY<span>·</span>DJ</b><span class="dot" id="dot"></span><span class="sp"></span><button id="auto" class="sm">AUTOMIX</button></header>
<main>
 <section class="v act" id="v-now">
  <div class="card"><div class="next" id="next">–</div><button class="big" id="mixNow">⏭ Übergang jetzt</button>
   <div class="chips" id="style"></div>
   <label class="l" id="genreL">GENRE · tippen: bevorzugen · halten: nur</label><div class="chips" id="genre"></div></div>
  <div id="decks"></div>
  <div class="card"><label class="l">CROSSFADER A ◄ ► B</label><input type="range" id="xf" min="0" max="1000">
   <label class="l">MASTER</label><input type="range" id="master" min="0" max="1000"></div>
 </section>
 <section class="v" id="v-q"><div class="card" id="q"></div></section>
 <section class="v" id="v-s"><input type="search" id="sq" placeholder="Song oder Interpret suchen…" autocomplete="off"><div class="card" id="sr" style="margin-top:10px"><div class="empty">Mind. 2 Buchstaben eingeben</div></div></section>
 <section class="v" id="v-w"><div class="card" id="w"></div></section>
</main>
<nav><button data-v="now" data-de="🎛 Jetzt" class="act">🎛 Jetzt</button><button data-v="q" data-de="🔁 Liste">🔁 Liste</button><button data-v="s" data-de="🔎 Suchen">🔎 Suchen</button><button data-v="w" data-de="📱 Wünsche">📱 Wünsche<span id="wb"></span></button></nav>
<div id="toast"></div>
<script>
// Sprache folgt der App (S.lang); Songtitel bleiben unverändert
const EN={"Fehler: ":"Error: ","Keine Verbindung":"No connection","Automix an":"Automix on","Automix aus":"Automix off","Übergang startet im nächsten Takt":"Transition starts at the next bar",
 "Nächster Übergang: ":"Next transition: ","Nur noch: ":"Only: ","Song ":"Song ",": nie wieder automatisch":": never again automatically","Echo-Out Deck ":"Echo out deck ","Übergang läuft · ":"Transition running · ",
 " · noch ":" · remaining ","Als Nächstes: ":"Up next: "," · in ":" · in ","Automix bereitet vor …":"Automix preparing …","Automix aus – Übergang jetzt mixt ins andere Deck":"Automix off – Mix now mixes into the other deck",
 "❚❚ Pause":"❚❚ Pause","▶ Play":"▶ Play","Warteschlange leer – Songs unter 🔎 Suchen einplanen":"Queue empty – add songs under 🔎 Search","Nie wieder automatisch":"Never again automatically",
 "Noch keine Wünsche":"No requests yet","Als Nächstes":"Up next","Mind. 2 Buchstaben eingeben":"Type at least 2 letters","Nichts gefunden":"Nothing found","Kommt als Nächstes: ":"Coming up next: ","Ans Ende: ":"To the end: ",
 "leer":"empty","Gestrichen":"Removed","Eingeplant":"Planned","Alle":"All","Bass weg":"Bass kill"," (links Tiefpass · rechts Hochpass)":" (left low-pass · right high-pass)",
 "⏭ Übergang jetzt":"⏭ Mix now","GENRE · tippen: bevorzugen · halten: nur":"GENRE · tap: prefer · hold: only","Song oder Interpret suchen…":"Search song or artist…",
 "🎛 Jetzt":"🎛 Now","🔁 Liste":"🔁 Queue","🔎 Suchen":"🔎 Search","📱 Wünsche":"📱 Requests"};
const tr=s=>S.lang==="en"&&EN[s]!=null?EN[s]:s;let langDone=null;
function applyStatic(){if(langDone===S.lang)return;langDone=S.lang;document.documentElement.lang=S.lang||"de";
  $("#mixNow").textContent=tr("⏭ Übergang jetzt");$("#genreL").textContent=tr("GENRE · tippen: bevorzugen · halten: nur");$("#sq").placeholder=tr("Song oder Interpret suchen…");
  document.querySelectorAll("nav button").forEach(b=>{const sp=b.querySelector("span");b.firstChild.textContent=tr(b.dataset.de)});
  $("#style").textContent="";["dkA","dkB"].forEach(id=>{const c=$("#"+id);if(c)c.remove()});render.g=null}
const K=new URLSearchParams(location.search).get("k")||"",$=s=>document.querySelector(s);let S={},drag=null,tt;
const STYLES=[["auto","Auto"],["blend16","Blend 16"],["blend32","Blend 32"],["filter","Filter"],["riser","Riser"],["drop","Drop"],["echo","Echo-Out"],["cut","Cut"]];
const fmt=s=>{s=Math.max(0,s||0);return Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0")};
function toast(m){const e=$("#toast");e.textContent=m;e.style.display="block";clearTimeout(tt);tt=setTimeout(()=>e.style.display="none",1800)}
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
async function send(c,p,msg){try{const r=await fetch("/dj/cmd?k="+encodeURIComponent(K),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({c,...(p||{})})});if(!r.ok)toast(tr("Fehler: ")+((await r.json()).error||r.status));else if(msg)toast(msg)}catch(e){toast(tr("Keine Verbindung"))}}
const thr={};function sendT(c,p){const k=c+(p.d||"");clearTimeout(thr[k]);if(!thr[k+"t"]||Date.now()-thr[k+"t"]>60){thr[k+"t"]=Date.now();send(c,p)}else thr[k]=setTimeout(()=>{thr[k+"t"]=Date.now();send(c,p)},60)}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("act",x===b));document.querySelectorAll(".v").forEach(v=>v.classList.toggle("act",v.id==="v-"+b.dataset.v))});
$("#auto").onclick=()=>send("auto",{on:!S.auto},!S.auto?tr("Automix an"):tr("Automix aus"));
$("#mixNow").onclick=()=>send("mixNow",{},tr("Übergang startet im nächsten Takt"));
for(const id of ["xf","master"]){const r=$("#"+id);r.addEventListener("pointerdown",()=>drag=id);r.addEventListener("pointerup",()=>drag=null);r.addEventListener("touchend",()=>drag=null);r.oninput=()=>sendT(id,{v:r.value/1000})}
function renderStyle(){const box=$("#style");if(!box.children.length)for(const [v,l] of STYLES){const b=el("button","",l);b.dataset.s=v;b.onclick=()=>send("style",{v},tr("Nächster Übergang: ")+l);box.append(b)}
  box.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.s===(S.style||"auto")))}
function renderGenre(){const box=$("#genre");box.textContent="";const gp=S.gp||{},all=el("button","",(!gp.mode?"✓ ":"")+tr("Alle"));all.classList.toggle("on",!gp.mode);all.onclick=()=>send("genre",{g:"all"});box.append(all);
  for(const g of S.genres||[]){const on=(gp.set||[]).includes(g.id),only=on&&gp.mode==="only",b=el("button","",(only?"🔒 ":"")+g.label+" ("+g.n+")");b.classList.toggle("on",on);if(only)b.style.background="linear-gradient(#ffad5a,#d06a10)";
    let t=null,long=false;b.addEventListener("pointerdown",()=>{long=false;t=setTimeout(()=>{long=true;send("genre",{g:g.id,only:true},tr("Nur noch: ")+g.label)},550)});
    b.addEventListener("pointerup",()=>clearTimeout(t));b.addEventListener("pointerleave",()=>clearTimeout(t));b.addEventListener("contextmenu",e=>e.preventDefault());
    b.onclick=()=>{if(!long)send("genre",{g:g.id,only:false})};box.append(b)}}
function deckCard(n){let c=$("#dk"+n);if(c)return c;c=el("div","card deck "+n);c.id="dk"+n;
  c.innerHTML='<div class="dt"></div><div class="da"></div><div class="bar"><i></i></div><div class="meta"><span class="bpm"></span><span class="rem"></span></div>'+
   '<div class="row"><button class="pl"></button><button class="eo sm">Echo-Out</button><button class="lk sm warn">'+tr("Bass weg")+'</button><button class="bn sm" style="flex:none">⛔</button></div><label class="l">FILTER '+n+tr(' (links Tiefpass · rechts Hochpass)')+'</label><input type="range" class="fl" min="0" max="1000">';
  c.querySelector(".pl").onclick=()=>send("play",{d:n});c.querySelector(".bn").onclick=()=>send("ban",{d:n},tr("Song ")+n+tr(": nie wieder automatisch"));c.querySelector(".eo").onclick=()=>send("echoOut",{d:n},tr("Echo-Out Deck ")+n);
  c.querySelector(".lk").onclick=()=>send("lowKill",{d:n,on:!(S.decks&&S.decks[n]&&S.decks[n].lowKill)});
  const f=c.querySelector(".fl");f.addEventListener("pointerdown",()=>drag="fl"+n);f.addEventListener("pointerup",()=>drag=null);f.addEventListener("touchend",()=>drag=null);f.oninput=()=>sendT("filter",{d:n,v:f.value/1000});
  f.addEventListener("dblclick",()=>{f.value=500;send("filter",{d:n,v:.5})});$("#decks").append(c);return c}
function render(){applyStatic();
  $("#auto").classList.toggle("on",!!S.auto);renderStyle();const gs=JSON.stringify([S.genres,S.gp]);if(gs!==render.g){render.g=gs;renderGenre()}
  const nx=$("#next");nx.textContent="";if(S.mix){nx.append(tr("Übergang läuft · ")+S.mix.label+tr(" · noch ")+fmt(S.mix.rem))}else if(S.next){nx.append(tr("Als Nächstes: "));nx.append(el("b","",S.next.title));nx.append((S.next.in!=null?tr(" · in ")+fmt(S.next.in):"")+(S.next.label?" · "+S.next.label:""))}else nx.append(S.auto?tr("Automix bereitet vor …"):tr("Automix aus – Übergang jetzt mixt ins andere Deck"));
  for(const n of ["A","B"]){const d=(S.decks||{})[n]||{},c=deckCard(n);c.classList.toggle("live",!!d.playing);c.querySelector(".dt").textContent=(n+" · ")+(d.title||tr("leer"));c.querySelector(".da").textContent=d.artist||"";
    c.querySelector(".bar i").style.width=(d.dur?100*d.pos/d.dur:0)+"%";c.querySelector(".bpm").textContent=d.bpm?d.bpm.toFixed(1)+" BPM":"";c.querySelector(".rem").textContent=d.loop?"⟳ LOOP":d.dur?"-"+fmt(d.dur-d.pos):"";
    const pl=c.querySelector(".pl");pl.textContent=d.playing?tr("❚❚ Pause"):tr("▶ Play");pl.classList.toggle("on",!!d.playing);c.querySelector(".lk").classList.toggle("on",!!d.lowKill);
    if(drag!=="fl"+n)c.querySelector(".fl").value=Math.round((d.flt??.5)*1000)}
  if(drag!=="xf")$("#xf").value=Math.round((S.xf??.5)*1000);if(drag!=="master")$("#master").value=Math.round((S.master??.8)*1000);
  const q=$("#q");q.textContent="";if(!(S.queue||[]).length)q.append(el("div","empty",tr("Warteschlange leer – Songs unter 🔎 Suchen einplanen")));
  (S.queue||[]).forEach((t,i)=>{const r=el("div","li"),tx=el("div","tx"),a=el("div","",(i+1)+". "+t.title);if(t.sing)a.append(el("span","tag","🎤"));if(t.brk)a.append(el("span","tag","☕"));if(t.wish)a.append(el("span","tag","📱 "+t.wish));
    tx.append(a,el("small","",[t.artist,t.bpm?t.bpm.toFixed(0)+" BPM":"",t.key].filter(Boolean).join(" · ")));const up=el("button","sm","↑");up.onclick=()=>send("qUp",{i});const x=el("button","sm","✕");x.onclick=()=>send("qDel",{i},tr("Gestrichen"));const bn=el("button","sm","⛔");bn.onclick=()=>send("qBan",{i},tr("Nie wieder automatisch"));
    r.append(tx);if(i>0)r.append(up);r.append(x,bn);q.append(r)});
  const w=$("#w");w.textContent="";const open=(S.wishes||[]).filter(x=>x.state!=="gespielt"&&x.state!=="verworfen");$("#wb").textContent="";if(open.length)$("#wb").append(el("span","badge",open.length));
  if(!(S.wishes||[]).length)w.append(el("div","empty",tr("Noch keine Wünsche")));
  for(const x of S.wishes||[]){const r=el("div","li"),tx=el("div","tx");tx.append(el("div","",x.title+" · 👍 "+x.votes),el("small","",[x.artist,x.names,x.stateText||x.state,x.note].filter(Boolean).join(" · ")));r.append(tx);
    if(x.state!=="gespielt"){const ok=el("button","sm","✓");ok.onclick=()=>send("wOk",{i:x.i},tr("Eingeplant"));const nx2=el("button","sm","⏭");nx2.onclick=()=>send("wNext",{i:x.i},tr("Als Nächstes"));const no=el("button","sm","✕");no.onclick=()=>send("wNo",{i:x.i},"Verworfen");r.append(ok,nx2,no)}w.append(r)}
}
let st;$("#sq").addEventListener("input",()=>{clearTimeout(st);st=setTimeout(search,250)});
async function search(){const q=$("#sq").value.trim(),box=$("#sr");if(q.length<2){box.textContent="";box.append(el("div","empty",tr("Mind. 2 Buchstaben eingeben")));return}
  try{const L=await (await fetch("/dj/search?k="+encodeURIComponent(K)+"&q="+encodeURIComponent(q))).json();box.textContent="";if(!L.length)box.append(el("div","empty",tr("Nichts gefunden")));
   for(const t of L){const r=el("div","li"),tx=el("div","tx");tx.append(el("div","",t.title),el("small","",t.artist||""));const n=el("button","sm","⏭");n.onclick=()=>send("qNext",{id:t.id},tr("Kommt als Nächstes: ")+t.title);const e=el("button","sm","＋");e.onclick=()=>send("qEnd",{id:t.id},tr("Ans Ende: ")+t.title);r.append(tx,n,e);box.append(r)}}catch(e){toast(tr("Keine Verbindung"))}}
function connect(){const es=new EventSource("/dj/events?k="+encodeURIComponent(K));es.onopen=()=>$("#dot").classList.add("on");
  es.onmessage=e=>{try{S=JSON.parse(e.data)||{};render()}catch(x){}};es.onerror=()=>{$("#dot").classList.remove("on");es.close();setTimeout(connect,2000)}}
connect();render();
</script></body></html>`;
module.exports = { DJ_HTML };
