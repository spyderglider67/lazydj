// Erzeugt die README-Screenshots der Handy-Seiten (Gäste-Wünsche und DJ-Fernbedienung) als SVG:
// echtes CSS und echte Texte der Seiten (guest-server.js, dj-remote-page.js) + Beispieldaten, im Handy-Rahmen.
// Aufruf: node docs/screenshots/make-phones.js  → docs/screenshots/{guest,remote}-{en,de}.svg
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..'), OUT = __dirname;
const guestSrc = fs.readFileSync(path.join(ROOT, 'src', 'main', 'guest-server.js'), 'utf8');
const GUEST = guestSrc.slice(guestSrc.indexOf('const GUEST_HTML = `') + 20, guestSrc.indexOf('</html>`') + 7);
const { DJ_HTML } = require(path.join(ROOT, 'src', 'main', 'dj-remote-page.js'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cssOf = h => h.match(/<style>([\s\S]*?)<\/style>/)[1];
// Wörterbücher direkt aus den Seiten (damit die Bilder dieselben Texte zeigen wie die echten Seiten)
const TXT = vm.runInNewContext('(' + GUEST.match(/const TXT=(\{[\s\S]*?\}\});/)[1] + ')');
const EN = vm.runInNewContext('(' + DJ_HTML.match(/const EN=(\{[\s\S]*?\});/)[1] + ')');
// Genre-Namen wie in der App (Deutsch → Englisch über i18n.js)
const sb = { localStorage: { getItem: () => null, setItem() {} }, navigator: { language: 'en' }, console }; vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'src', 'renderer', 'i18n.js'), 'utf8') + ';this.tx=tx;setLang("en")', sb);

const W = 390, H = 800;
function phone(css, body, extra) {
  css = css.replace(/html,body\{/g, '.ph{').replace(/(^|\}|\s)body\{/g, '$1.ph{');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W + 28}" height="${H + 28}" viewBox="0 0 ${W + 28} ${H + 28}">
<rect x="1" y="1" width="${W + 26}" height="${H + 26}" rx="46" fill="#000" stroke="#3a3f4b" stroke-width="2"/>
<foreignObject x="14" y="14" width="${W}" height="${H}"><div xmlns="http://www.w3.org/1999/xhtml" class="ph" style="width:${W}px;height:${H}px;overflow:hidden;position:relative;border-radius:34px;box-sizing:border-box">
<style><![CDATA[${css} ${extra || ''}]]></style>${body}</div></foreignObject>
<rect x="${(W + 28) / 2 - 55}" y="22" width="110" height="26" rx="13" fill="#000"/></svg>`;
}
const xhtml = s => s.replace(/<(input)([^>]*?)\s*\/?>/g, '<$1$2/>').replace(/ (disabled|hidden)(?=[\s>\/])/g, ' $1="$1"');

/* ---------- Gäste-Seite ---------- */
function guest(L) {
  const T = TXT[L], ev = L === 'de' ? '40 Jahre Abi – Jahrgang 1986' : 'Class of ’86 – 40th reunion';
  const row = (t, a, y, b, dis) => `<div class="row"><span translate="no">${esc(t)}<small>${esc(a)} · ${y}</small></span><button${dis ? ' disabled' : ''}>${esc(b || T.wish)}</button></div>`;
  const body = `<button id="lang">${T.other}</button>
<h1>${esc(T.h1)}</h1><p id="event">${esc(ev)}</p>
<div class="now"><div>${esc(T.playing)}<b translate="no">Gala – Freed From Desire</b></div><small translate="no">${esc(T.soon)}Take On Me · Rhythm Is a Dancer · Mr. Vain</small></div>
<div id="sugbox"><h2>${esc(T.sugH)}</h2><p class="sub">${esc(T.sugP)}</p><div id="sug">
${row('Rhythm Is a Dancer', 'Snap!', 1992)}${row('Major Tom (völlig losgelöst)', 'Peter Schilling', 1983)}${row('Sweet Dreams (Are Made of This)', 'Eurythmics', 1983)}</div></div>
<h2>${esc(T.searchH)}</h2>
<input id="n" value="Sabine" placeholder="${esc(T.name)}"><input id="q" value="dancing" placeholder="${esc(T.search)}">
<div id="msg">${esc(T.thanks('Dancing Queen'))}</div><div id="r">
${row('Dancing Queen', 'ABBA', 1976, null, true)}${row('Dancing with Tears in My Eyes', 'Ultravox', 1984)}${row('Dancing in the Dark', 'Bruce Springsteen', 1984)}${row('Dancing On the Ceiling', 'Lionel Richie', 1986)}</div>`;
  return phone(cssOf(GUEST), body, `.ph{padding:52px 16px 16px;max-width:none;margin:0} #lang{top:56px;right:16px} input{display:block}`);
}

/* ---------- DJ-Fernbedienung ---------- */
function remote(L) {
  const tr = s => L === 'en' && EN[s] != null ? EN[s] : s, g = s => L === 'en' ? sb.tx(s) : s;
  const styles = [['Auto', 1], ['Blend 16'], ['Blend 32'], ['Filter'], ['Riser'], ['Drop'], ['Echo-Out'], ['Cut']].map(([l, on]) => `<button${on ? ' class="on"' : ''}>${l}</button>`).join('');
  const genres = `<button>${tr('Alle')}</button>` + [['Pop', 812, 1], ['Dance & House', 640, 1], ['Rock', 530], ['Deutsch & NDW', 214], ['Schlager & Party', 95], ['Disco & Italo', 88]]
    .map(([l, n, on]) => `<button${on ? ' class="on"' : ''}>${esc(g(l))} (${n})</button>`).join('');
  const deck = (n, t, a, pct, bpm, rem, live) => `<div class="card deck ${n}${live ? ' live' : ''}"><div class="dt" translate="no">${n} · ${esc(t)}</div><div class="da" translate="no">${esc(a)}</div>
<div class="bar"><i style="width:${pct}%"></i></div><div class="meta"><span>${bpm} BPM</span><span>-${rem}</span></div>
<div class="row"><button class="pl${live ? ' on' : ''}">${tr(live ? '❚❚ Pause' : '▶ Play')}</button><button class="eo sm">Echo-Out</button><button class="lk sm warn">${tr('Bass weg')}</button><button class="bn sm" style="flex:none">⛔</button></div>
<label class="l">FILTER ${n}${tr(' (links Tiefpass · rechts Hochpass)')}</label><input type="range" class="fl" min="0" max="1000" value="500"></div>`;
  const nav = [['🎛 Jetzt', 1], ['🔁 Liste'], ['🔎 Suchen'], ['📱 Wünsche', 0, 2]].map(([l, a, b]) => `<button${a ? ' class="act"' : ''}>${tr(l)}${b ? `<span><span class="badge">${b}</span></span>` : ''}</button>`).join('');
  const body = `<header><b>LAZY<span>·</span>DJ</b><span class="dot on"></span><span class="sp"></span><button class="sm on">AUTOMIX</button></header>
<main><section class="v act"><div class="card"><div class="next">${tr('Als Nächstes: ')}<b translate="no">Take On Me</b>${tr(' · in ')}1:12 · ${esc(g('Blend 16 Takte + Bass-Swap'))}</div>
<button class="big">${tr('⏭ Übergang jetzt')}</button><div class="chips">${styles}</div>
<label class="l">${tr('GENRE · tippen: bevorzugen · halten: nur')}</label><div class="chips">${genres}</div></div>
${deck('A', 'Freed From Desire', 'Gala', 64, '129.0', '1:31', true)}${deck('B', 'Take On Me', 'a-ha', 0, '84.4', '3:48', false)}
<div class="card"><label class="l">CROSSFADER A ◄ ► B</label><input type="range" min="0" max="1000" value="80"><label class="l">MASTER</label><input type="range" min="0" max="1000" value="800"></div>
</section></main><nav>${nav}</nav>`;
  return phone(cssOf(DJ_HTML), body, `.ph{padding-top:40px;background:#121418} .ph main{background:#0b0c10;height:100%} .ph nav{position:absolute;padding-bottom:14px} .ph nav button{white-space:nowrap} .ph header{position:relative}`);
}

for (const L of ['de', 'en']) {
  fs.writeFileSync(path.join(OUT, `guest-${L}.svg`), xhtml(guest(L)));
  fs.writeFileSync(path.join(OUT, `remote-${L}.svg`), xhtml(remote(L)));
}
console.log('Handy-Screenshots geschrieben:', fs.readdirSync(OUT).filter(f => /^(guest|remote)-/.test(f)).join(', '));
