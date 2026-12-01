// Sprache: Englisch-Übersetzung der Oberfläche (Wörterbuch + Muster) und Vollständigkeit
const { check, done } = require('./helpers');
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..', 'src', 'renderer'), src = f => fs.readFileSync(path.join(R, f), 'utf8');
const sb = { localStorage: { getItem: () => null, setItem() {} }, navigator: { language: 'en-US' }, console };
vm.createContext(sb); vm.runInContext(src('i18n.js') + ';this.X={tx,setLang,initLang,I18N};', sb);
const { tx, setLang, initLang, I18N } = sb.X;
console.log('Sprache (Deutsch/Englisch)');
initLang(); check('Systemsprache Englisch → App startet auf Englisch', I18N.lang === 'en');
sb.navigator.language = 'de-DE'; initLang(); check('Systemsprache Deutsch → App startet auf Deutsch', I18N.lang === 'de');
check('Deutsch: Texte bleiben unverändert', tx('Übergang jetzt') === 'Übergang jetzt');
setLang('en');
const cases = [['Übergang jetzt', 'Mix now'], ['🎵 Bibliothek', '🎵 Library'], ['Titel', 'Title'],
  ['Beatmatch-Blend 32 Takte + Bass-Swap → 8 Takte · nach dem Refrain, kurz wegen Gesang · Einstieg Takt 13', 'Beatmatch blend 32 bars + bass swap → 8 bars · after the chorus, short because of vocals · enter at bar 13'],
  ['Riser: Filter-Sweep 8 Takte + Drop', 'Riser: filter sweep 8 bars + Drop'], ['Drop-Mix: direkt in den Refrain (DJ-Wahl)', 'Drop mix: straight into the chorus (DJ choice)'],
  ['Übergang in 2:10 bei Takt 105 (Outro)', 'Transition in 2:10 at bar 105 (outro)'], ['Als Nächstes · Tempo 0.0 % · startet auf dem Downbeat', 'Up next · Tempo 0.0 % · starts on the downbeat'],
  ['⤵ blendet aus · Cut auf die Eins', '⤵ fading out · Cut on the one'], ['Deck A: Hot Cue 3 löschen', 'Deck A: Delete hot cue 3'], ['Kanal B: Kopfhörer-CUE (Vorhören)', 'Channel B: Headphone CUE (pre-listen)'],
  ['12 Songs hinzugefügt – Analyse läuft im Hintergrund', '12 songs added – analysis runs in the background'], ['3559 / 3859 analysiert · noch ca. 4 Min', '3559 / 3859 analysed · approx. 4 min left'],
  ['Ruhig: Jazz, Folk & Lounge', 'Chill: jazz, folk & lounge'], ['Crossfader am Pult abholen: nach oben/rechts bis zur angezeigten Stellung bewegen', 'Pick up Crossfader on the controller: move up/right to the shown position'],
  ['Test „Levels“: gefunden als „Avicii – Levels“, Bekanntheit 80', 'Test “Levels”: found as “Avicii – Levels”, popularity 80'], ['In Automix-Liste: Take On Me', 'In automix list: Take On Me']];
const bad = cases.filter(([d, e]) => tx(d) !== e);
check(`Beispiele korrekt übersetzt (${cases.length})`, !bad.length, bad.map(([d, e]) => `\n    „${d}“ → „${tx(d)}“ (soll „${e}“)`).join(''));
check('Leerzeichen am Rand bleiben erhalten', tx('  Titel ') === '  Title ');
check('Zahlen/Zeiten werden nicht angefasst', tx('120.0') === '120.0' && tx('-3:09') === '-3:09');
/* Vollständigkeit: alle deutschen Anzeigetexte aus den Quelltexten müssen übersetzt werden */
const SKIP = [/^Version:$/, /^Weihnacht, Christmas/, /^[a-zäöü|]+$/, /schlager\|volksmusik/, /^Remix|^Mashup|^Extended|^Club-Mix|^Live$|^Demo$|^Instrumental$|^Mix$/];
const GER = /[äöüßÄÖÜ]|\b(der|die|das|den|dem|und|oder|nicht|kein|keine|nur|mit|aus|auf|ein|eine|zu|für|bitte|Titel|Interpret|Jahr|Energie|Bekanntheit|Stimmung|Wunsch|Wunschsystem|starten|stoppen|Takte?|Ordner|Dateien|Datei|neu|fehlt|gespielt|wartet|Alle|Sonstige|Ruhig|Abend\w*|Rolle|Zeit|Hinweis|Von|Einstieg|Ausstieg|Lernen|Belegung|Funktion|Zuordnung|Kanal|Wert|Verbunden|Fertig|Leeren|Neu|planen|anzeigen|kopieren|Liste|Gerät|Sprache|Vorhandene|Fehlende|Empfang|Hymne|Abschluss|Atempause|Mitsingen|Startzeit|Gespielt|vorhanden|Version|Stichwort|Akustik|Neuaufnahme|Wert|Nachricht|Suche|Automatisch|Kurzer|direkt|Refrain|Gesang|Phrasengrenze|nach|Einkaufsliste|Sperre|aufgehoben|gesetzt|sicher|unsicher|blendet|bereitet|vor|Nächster|noch|Ziel|abgefragt|gefunden)\b/;
const pieces = new Set();
const add = t => { for (let p of t.split(/<[^>]+>/)) { p = p.trim(); if (p.length >= 2 && GER.test(p) && !/[{}();=]|=>|\$\{/.test(p.replace(/\{x\}/g, '')) && !SKIP.some(r => r.test(p))) pieces.add(p); }
  for (const m of t.matchAll(/(?:title|placeholder)="([^"]*)"/g)) if (GER.test(m[1]) && !/\$\{|\{x\}/.test(m[1])) pieces.add(m[1]); };
add(src('index.html').replace(/<script[\s\S]*?<\/script>/g, ''));
for (const f of ['app.js', 'midi.js', 'engine.js', 'errors.js', 'amview.js', 'playlists.js', 'browse.js', 'suggest.js', 'floor.js']) for (const m of src(f).matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) {
  const t = (m[1] ?? m[2] ?? '').replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, '{x}').replace(/\\n/g, '\n'); if (t && !t.startsWith('/')) add(t); }
const sample = p => p.replace(/\{x\}/g, '3');
const missing = [...pieces].filter(p => /\{x\}$|^\{x\}/.test(p) ? false : tx(sample(p)) === sample(p));
check(`Alle deutschen Anzeigetexte haben eine Übersetzung (${pieces.size} geprüft)`, !missing.length, missing.map(m => '\n    ' + m.slice(0, 110).replace(/\n/g, '⏎')).join(''));
/* Gäste-Seite und Fernbedienung */
(async () => {
  const { createGuestServer } = require(path.join(__dirname, '..', 'src', 'main', 'guest-server.js')), { DJ_HTML } = require(path.join(__dirname, '..', 'src', 'main', 'dj-remote-page.js'));
  const g = createGuestServer(() => {}, { djToken: 'x'.repeat(16) }); const { url } = await g.start(18990);
  g.setLibrary([{ id: 1, title: 'Song', artist: 'A' }]); g.setNow({ event: '40 Jahre Abi', now: 'A – Song', next: [] });
  const html = await (await fetch(url + '/')).text(), now = await (await fetch(url + '/api/now')).json();
  check('Gäste-Seite: Deutsch und Englisch enthalten, Handysprache entscheidet', /Request a song/.test(html) && /Wünsch dir was/.test(html) && /navigator\.language/.test(html) && !/40 Jahre Abi/.test(html));
  check('Gäste-Seite: Anlass kommt aus der App', now.event === '40 Jahre Abi');
  const r = await fetch(url + '/api/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: 99 }) }), j = await r.json();
  check('Fehlermeldungen mit Code (für die Übersetzung auf dem Handy)', j.code === 'unknown');
  check('Fernbedienung: Texte folgen der App-Sprache', /S\.lang==="en"/.test(DJ_HTML) && /Mix now/.test(DJ_HTML));
  g.stop(); done();
})();
