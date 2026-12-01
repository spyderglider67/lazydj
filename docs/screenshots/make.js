// Erzeugt die README-Screenshots als SVG (HTML/CSS der echten App in <foreignObject>, mit Beispieldaten „mitten in der Party“).
// Aufruf: node docs/screenshots/make.js  → docs/screenshots/{main,automix}-{en,de}.svg
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..'), R = path.join(ROOT, 'src', 'renderer'), OUT = __dirname;
const read = f => fs.readFileSync(path.join(R, f), 'utf8');
const html = read('index.html'), css = read('style.css'), app = read('app.js'), mascot = read('img/mascot.svg');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const grab = n => { const i = app.indexOf('function ' + n + '('); let d = 0; for (let k = app.indexOf('{', i); k < app.length; k++) { if (app[k] === '{') d++; else if (app[k] === '}' && !--d) return app.slice(i, k + 1); } };
const { deckHTML, stripHTML } = new Function(grab('deckHTML') + grab('stripHTML') + 'return { deckHTML, stripHTML };')();
const mascotUri = 'data:image/svg+xml;base64,' + Buffer.from(mascot).toString('base64');
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ---------- Bausteine ---------- */
function wave(w, h, col, played, marks = []) {           // künstliche Wellenform als SVG
  let bars = ''; const n = Math.floor(w / 3);
  for (let i = 0; i < n; i++) { const x = i * 3, e = 0.35 + 0.65 * Math.abs(Math.sin(i / 23) * Math.cos(i / 7.3)) * (0.7 + rnd() * 0.3), v = e * h * 0.46;
    const lo = Math.round(60 + 120 * (1 - e)), hi = Math.round(150 + 100 * e); bars += `<rect x="${x}" y="${(h / 2 - v).toFixed(1)}" width="2" height="${(2 * v).toFixed(1)}" fill="rgb(${lo},${hi},${Math.round(200 - 80 * e)})" opacity="${x < played * w ? .55 : 1}"/>`; }
  for (let b = 0; b < w; b += 34) bars += `<rect x="${b}" y="0" width="1" height="${h}" fill="#fff" opacity="${b % 136 ? .12 : .35}"/>`;
  for (const [x, c] of marks) bars += `<rect x="${x * w - 1}" y="0" width="2" height="${h}" fill="${c}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="display:block;background:#07080a;border-radius:4px;border-bottom:2px solid ${col}">${bars}<rect x="${w / 2 - 1}" y="0" width="2" height="${h}" fill="#fff"/></svg>`;
}
const cover = (t, i) => { const h = (i * 67 + 20) % 360; return `background:linear-gradient(135deg,hsl(${h},60%,45%),hsl(${(h + 60) % 360},65%,22%))`; };
const SONGS = [['Freed From Desire', 'Gala', 129, '4:13', 'Dance & House', 1997, 7, 92, '7A'], ['No Limit', '2 Unlimited', 139.8, '3:29', 'Dance & House', 1993, 8, 88, '3A'],
  ['Rhythm Is a Dancer', 'Snap!', 124.9, '3:42', 'Dance & House', 1992, 8, 90, '8A'], ['Take On Me', 'a-ha', 84.4, '3:48', 'Pop', 1985, 7, 95, '2B'],
  ['Sweet Dreams (Are Made of This)', 'Eurythmics', 126, '3:36', 'Pop', 1983, 6, 91, '10A'], ['Major Tom (völlig losgelöst)', 'Peter Schilling', 141, '4:06', 'Deutsch & NDW', 1983, 7, 84, '5A'],
  ['Don’t You (Forget About Me)', 'Simple Minds', 112, '4:20', 'Rock', 1985, 6, 89, '9B'], ['Billie Jean', 'Michael Jackson', 117, '4:54', 'Pop', 1982, 7, 97, '4A'],
  ['Mr. Vain', 'Culture Beat', 133, '4:17', 'Dance & House', 1993, 8, 85, '6A'], ['Westerland', 'Die Ärzte', 140, '3:41', 'Rock', 1988, 8, 87, '11B'],
  ['Atemlos durch die Nacht', 'Helene Fischer', 128, '3:40', 'Schlager & Party', 2013, 8, 93, '8B'], ['Wonderwall', 'Oasis', 87, '4:18', 'Rock', 1995, 5, 90, '7B']];
function libTable() {
  const rows = SONGS.map((s, i) => `<tr class="${i === 0 ? 'playA' : i === 1 ? 'playB' : ''}"><td class="act"><button>A</button> <button>B</button> <button>＋</button></td>
    <td class="cov"><div class="lcov has" style="${cover(s, i)}"></div></td><td><span translate="no">${esc(s[0])}</span></td><td><span translate="no">${esc(s[1])}</span></td>
    <td class="num">${s[2].toFixed(1)}</td><td class="num">${s[3]}</td><td>${esc(s[4])}</td><td class="num">${s[5]}</td><td><span class="en"><i style="width:${s[6] * 10}%"></i></span></td>
    <td><span class="pop"><i style="width:${s[7]}%"></i></span></td><td>${s[8]}</td><td class="act"><button class="mk${i === 3 ? ' on' : ''}">⭐</button><button class="mk">⛔</button></td><td>${i < 2 ? '<span class="chip mu">gespielt</span>' : '<span class="chip ok">✓</span>'}</td></tr>`).join('');
  return `<table><thead><tr><th style="width:96px"></th><th></th><th>Titel</th><th>Interpret</th><th>BPM</th><th>Länge</th><th>Genre</th><th>Jahr</th><th>Energie</th><th>Bekanntheit</th><th>Key</th><th></th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>`;
}
function setKnobs(s, n, vals, autoKeys = []) { for (const [k, v] of Object.entries(vals)) s = s.replace(new RegExp(`<div class="knob" data-k="${k}" data-d="${n}"></div>`), `<div class="knob${autoKeys.includes(k) ? ' auto' : ''}" data-k="${k}" data-d="${n}" style="--v:${v}"></div>`); return s; }

/* ---------- Hauptansicht: Übergang A → B läuft ---------- */
function mainView() {
  let body = html.match(/<body>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, '').replace(/<div id="splash"[\s\S]*?<\/div><\/div><\/div>/, '');
  body = body.replace(/<div id="(bigqr|djqr|amView)"[\s\S]*?(?=<div id="|<div id="toast")/g, '');
  const deck = (n, t, a, bpm, tm, pv) => deckHTML(n).replace('Kein Track', esc(t)).replace('Song aus der Bibliothek laden', esc(a)).replace(`<b id="bpm${n}">—</b>`, `<b id="bpm${n}">${bpm}</b>`)
    .replace(`id="tm${n}" title="Restspielzeit">-0:00`, `id="tm${n}" title="Restspielzeit">${tm}`).replace(`id="pv${n}">±0.0 %`, `id="pv${n}">${pv}`)
    .replace(`<div class="dcov" id="cov${n}"></div>`, `<div class="dcov has" id="cov${n}" style="${cover(null, n === 'A' ? 0 : 1)}"></div>`)
    .replace(`<canvas class="over" id="o${n}"></canvas>`, wave(560, 32, n === 'A' ? '#2f9bff' : '#ff8a1f', n === 'A' ? .82 : .06, [[.1, '#3ddc84'], [.86, '#ff5a5a']]))
    .replace(`<div class="dstat" id="st${n}"></div>`, `<div class="dstat live" id="st${n}">${n === 'A' ? '⤵ blendet aus · Beatmatch-Blend 16 Takte + Bass-Swap' : '⤴ blendet ein'}</div>`)
    .replace(/<button class="rbtn play" data-play="\w">▶<\/button>/, `<button class="rbtn play on" data-play="${n}">❚❚</button>`);
  body = body.replace('<div class="deck A" id="deckA"></div>', `<div class="deck A" id="deckA">${deck('A', 'Freed From Desire', 'Gala · 1997', '129.0', '-0:41', '+0.00 %')}</div>`)
    .replace('<div class="deck B" id="deckB"></div>', `<div class="deck B" id="deckB">${deck('B', 'No Limit', '2 Unlimited · 1993', '129.0', '-3:12', '−7.73 %')}</div>`);
  body = body.replace('<div class="strip" data-d="A"></div>', `<div class="strip" data-d="A">${setKnobs(stripHTML('A'), 'A', { gain: .5, hi: .5, mid: .5, lo: .08 }, ['lo'])}</div>`)
    .replace('<div class="strip" data-d="B"></div>', `<div class="strip" data-d="B">${setKnobs(stripHTML('B'), 'B', { gain: .55, hi: .46, mid: .5, lo: .5 }, ['hi'])}</div>`)
    .replace('<div class="cfilt" id="cfilt"></div>', `<div class="cfilt" id="cfilt">${['A', 'B'].map(n => `<div class="kn flt"><div class="knob" data-k="flt" data-d="${n}" style="--v:.5"></div><label>FILTER ${n}</label></div>`).join('')}</div>`)
    .replace('<div class="automix-info" id="mixInfo">Automix aus</div>', '<div class="automix-info" id="mixInfo"><b>ÜBERGANG LÄUFT</b>Beatmatch-Blend 16 Takte + Bass-Swap<br>noch 0:24</div>')
    .replace('<div class="xfader"><span>A</span><input type="range" id="xf" min="0" max="1000" value="500">', '<div class="xfader auto"><span>A</span><input type="range" id="xf" min="0" max="1000" value="620">')
    .replace(/<i id="vuA"><\/i>/, '<i id="vuA" style="height:62%"></i>').replace(/<i id="vuB"><\/i>/, '<i id="vuB" style="height:78%"></i>').replace('<i id="vuM"></i>', '<i id="vuM" style="height:80%"></i>')
    .replace('<button id="autoBtn" class="automix">', '<button id="autoBtn" class="automix on">').replace('id="clock">--:--', 'id="clock">23:14')
    .replace('<span class="flbadge" id="flBadge" hidden><i class="fldot"></i><b id="flVal"></b></span>', '<span class="flbadge" id="flBadge" data-lvl="4"><i class="fldot"></i><b id="flVal">🎉 <span>Party läuft!</span> ↗</b></span>')
    .replace('<span id="analTxt">Bibliothek leer</span>', '<span id="analTxt">✓ 9974 Songs</span>').replace('<div class="anal" id="anal">', '<div class="anal done" id="anal">')
    .replace('<div class="gchips" id="gChips"></div>', `<div class="gchips" id="gChips"><button class="gchip">Alle</button>${[['Pop', 4277], ['Dance & House', 2116, 1], ['Rock', 759], ['Schlager & Party', 72], ['Deutsch & NDW', 77], ['Disco & Italo', 182], ['Hip-Hop & Rap', 193], ['Soul, Funk & R&B', 152], ['Techno & Trance', 312]].map(([l, n, on]) => `<button class="gchip${on ? ' on' : ''}">${esc(l)} <em>${n}</em></button>`).join('')}</div>`)
    .replace('<div class="tbl" id="libTbl"></div>', `<div class="tbl" id="libTbl">${libTable()}</div>`)
    .replace('<div class="brtree" id="brTree"></div>', '<div class="brtree" id="brTree">' + [['cat:dir', '▸', '📁 Ordner', 9974, 0], ['cat:dec', '▾', '📅 Jahrzehnte', 9620, 0], ['dec:1970', '▸', '1970er', 1180, 1], ['dec:1980', '▸', '1980er', 3410, 1], ['dec:1990', '▸', '1990er', 2890, 1], ['dec:2000', '▸', '2000er', 1420, 1], ['cat:gen', '▸', '🎼 Genres', 9974, 0], ['cat:art', '▸', '🎤 Interpreten', 3120, 0], ['new', '', '✨ Zuletzt hinzugefügt', 200, 0]]
      .map(([id, c, l, n, d]) => `<div class="brn${id.startsWith('cat:') ? ' cat' : ''}" style="padding-left:${4 + d * 11}px"><i class="brc">${c}</i><span>${l}</span><em>${n}</em></div>`).join('') + '</div>')
    .replace('<input type="range" id="eraLo" aria-label="Ära von">', '<input type="range" id="eraLo" min="1960" max="2020" step="10" value="1980"/>').replace('<input type="range" id="eraHi" aria-label="Ära bis">', '<input type="range" id="eraHi" min="1960" max="2020" step="10" value="1990"/>')
    .replace('<i id="eraFill"></i>', '<i id="eraFill" class="on" style="left:33.3%;right:50%"></i>').replace('<button class="gchip" id="eraBtn">alle Jahre</button>', '<button class="gchip on" id="eraBtn">80er–90er</button>')
    .replace('<div class="plist" id="plList"></div>', '<div class="plist" id="plList"><button class="plitem"><span>📋 Dinner</span><em>24</em></button><button class="plitem pool"><span>🎯 Abi-Kracher</span><em>58</em></button><button class="plitem"><span>📋 Slow Songs</span><em>12</em></button></div>')
    .replace('<em id="nLib">0</em>', '<em id="nLib">9974</em>').replace('<em id="nQ">0</em>', '<em id="nQ">6</em>').replace('<em id="nW">0</em>', '<em id="nW">3</em>').replace('<em id="nH">0</em>', '<em id="nH">41</em>')
    .replace('<span class="plpool" id="plPool" hidden', '<span class="plpool" id="plPool"').replace('🎯 <span translate="no"></span> ✕', '🎯 <span translate="no">Abi-Kracher</span> ✕')
    .replace(/src="img\/mascot\.svg"/g, `src="${mascotUri}"`).replace(/<canvas id="z(A|B)" class="zoom (A|B)"><\/canvas>/g, (m, n) => wave(720, 96, n === 'A' ? '#2f9bff' : '#ff8a1f', .5, [[.62, '#3ddc84']]).replace('style="', 'class="zoom ' + n + '" style="'));
  return { body, w: 1500, h: 940, extra: '.view{display:none}.view.act{display:flex} .pop{display:inline-block;width:60px;height:6px;border-radius:3px;background:#0a0b0e;overflow:hidden}.pop i{display:block;height:100%;background:linear-gradient(90deg,#ffc94a,#3ddc84)}' };
}

/* ---------- Automix-Ansicht: Band mitten im Übergang, Stimmung „Die Hütte brennt“ ---------- */
function autoView() {
  let v = html.match(/<div id="amView"[\s\S]*?\n<\/div>/)[0].replace(' hidden>', '>').replace(/src="img\/mascot\.svg"/g, `src="${mascotUri}"`);
  const list = [SONGS[3], SONGS[7], SONGS[0], SONGS[1], SONGS[2], SONGS[8], SONGS[4]], center = 2.45, sp = 255;
  const tiles = list.map((s, i) => { const x = i - center, ax = Math.abs(x), sc = 1 + .6 * Math.max(0, 1 - ax), tx = x * sp + Math.sign(x) * Math.min(1, ax) * sp * .25;
    return `<div class="amv-tile${ax < .5 ? ' cur' : ''}${x < -.5 ? ' past' : ''}" style="transform:translate(-50%,-50%) translateX(${tx}px) scale(${sc});opacity:${Math.max(0, 1 - Math.max(0, ax - .6) * .28)};z-index:${100 - Math.round(ax * 10)}">
      <div class="amv-art" style="${cover(s, SONGS.indexOf(s))}"><span>${s[1].split(/[\s&-]+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()}</span></div><div class="amv-cap" translate="no"><b>${esc(s[0])}</b><span>${esc(s[1])}</span></div></div>`; }).join('');
  v = v.replace('<div class="amv-band" id="amvBand"></div>', `<div class="amv-band" id="amvBand">${tiles}</div>`)
    .replace('<div class="amv-mood" id="amvMood" hidden>', '<div class="amv-mood" id="amvMood" data-lvl="5">').replace('<span class="em" id="amvMoodEm"></span>', '<span class="em" id="amvMoodEm">🔥</span>')
    .replace('<b id="amvMoodTx"></b>', '<b id="amvMoodTx"><span>Die Hütte brennt!</span> ↗</b>').replace('<i id="amvMoodBar"></i>', '<i id="amvMoodBar" style="width:88%"></i>')
    .replace('<div class="amv-t" id="amvT" translate="no"></div>', '<div class="amv-t" id="amvT" translate="no">Freed From Desire</div>').replace('<div class="amv-a" id="amvA" translate="no"></div>', '<div class="amv-a" id="amvA" translate="no">Gala · 1997</div>')
    .replace('<i id="amvP"></i>', '<i id="amvP" style="width:83%"></i>').replace('<span id="amvEl"></span><span id="amvRem"></span>', '<span id="amvEl">3:32</span><span id="amvRem">-0:41</span>')
    .replace('<div class="amv-next" id="amvNext"></div>', '<div class="amv-next live" id="amvNext">Übergang läuft · Beatmatch-Blend 16 Takte + Bass-Swap</div>')
    .replace('<button id="amvAuto" class="automix">', '<button id="amvAuto" class="automix on">')
    .replace('<div class="amv-bg" id="amvBg"></div>', `<div class="amv-bg" id="amvBg" style="background:radial-gradient(circle at 50% 40%,hsl(20,60%,30%),#06070a 70%)"></div>`);
  const fx = ['🔥', '🎉', '💥', '🙌', '✨', '🔥', '💃'].map((e, i) => `<span style="position:absolute;left:${560 + i * 55}px;top:${30 + (i % 3) * 30}px;font-size:${22 + (i % 2) * 8}px;opacity:${.85 - i * .08};transform:rotate(${i * 13 - 30}deg)">${e}</span>`).join('');
  v = v.replace('</div>\n</div>', `</div>${fx}\n</div>`);
  return { body: v, w: 1500, h: 860, extra: '.amv{position:absolute}' };
}

/* ---------- Übersetzen + als SVG schreiben ---------- */
const sb = { localStorage: { getItem: () => null, setItem() {} }, navigator: { language: 'en' } }; vm.createContext(sb);
vm.runInContext(read('i18n.js') + ';this.X={tx,setLang}', sb); sb.X.setLang('en');
function toEn(h) {
  let skip = 0;
  return h.replace(/(<[^>]+>)([^<]*)/g, (m, tag, text) => {
    if (/translate="no"/.test(tag)) { skip = 1; return m; } if (skip) { skip = 0; return m; }
    const t = text.replace(/&amp;/g, '&'); const r = t.trim() ? sb.X.tx(t) : t; return tag.replace(/(title|placeholder)="([^"]*)"/g, (q, a, v) => `${a}="${esc(sb.X.tx(v.replace(/&quot;/g, '"')))}"`) + esc(r).replace(/&quot;/g, '"');
  });
}
function svg({ body, w, h, extra }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><foreignObject x="0" y="0" width="${w}" height="${h}">
<div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;overflow:hidden;position:relative;background:#0b0c10;display:flex;flex-direction:column;color:#e6e8ee;font:12px/1.35 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif">
<style><![CDATA[${css.replace(/body\{[^}]*\}/, '')} ${extra}]]></style>${body}</div></foreignObject></svg>`;
}
const xhtml = s => s.replace(/&(?!#?\w+;)/g, '&amp;').replace(/<(input|img|br|meta|link)([^>]*?)\s*\/?>/g, '<$1$2/>').replace(/&nbsp;/g, '&#160;').replace(/ (checked|hidden|muted|playsinline|autoplay|disabled)(?=[\s>\/])/g, ' $1="$1"');
for (const [name, fn] of [['main', mainView], ['automix', autoView]]) {
  const v = fn();
  fs.writeFileSync(path.join(OUT, `${name}-de.svg`), svg({ ...v, body: xhtml(v.body) }));
  fs.writeFileSync(path.join(OUT, `${name}-en.svg`), svg({ ...v, body: xhtml(toEn(v.body)) }));
}
console.log('Screenshots geschrieben:', fs.readdirSync(OUT).filter(f => f.endsWith('.svg')).join(', '));
