// Songauswahl wie ein Profi: Bekanntheit (Deezer), Hit-Pool zur Hauptzeit, Ausschlüsse, ⭐/⛔, Set-Protokoll
const { settle, check, done, makeEnv, M } = require('./helpers');
const path = require('path'), { createPopularity, pickBest } = require(path.join(M, 'popularity.js'));
(async () => {
  console.log('Songauswahl & Bekanntheit');
  /* --- Deezer-Abfrage (simuliert) --- */
  const DB = [{ id: 1, title: 'Take On Me', title_short: 'Take On Me', rank: 912000, duration: 225, artist: { name: 'a-ha' } },
    { id: 2, title: 'Take On Me (MTV Unplugged)', title_short: 'Take On Me', rank: 410000, duration: 250, artist: { name: 'a-ha' } },
    { id: 3, title: 'Take On Me', title_short: 'Take On Me', rank: 150000, duration: 210, artist: { name: 'Karaoke Kings' } }];
  const calls = []; let quota = 1;
  const fake = async url => { calls.push({ url, t: Date.now() }); if (quota-- > 0) return { json: async () => ({ error: { type: 'Exception', message: 'Quota limit exceeded', code: 4 } }) };
    const q = decodeURIComponent(url.split('q=')[1]).toLowerCase(); return { json: async () => ({ data: /a-ha|aha/.test(q) && /take/.test(q) ? DB : [] }) }; };
  const P = createPopularity(fake, { gapMs: 30, backoffMs: 20 });
  const r = await P.lookup('A-HA', 'Take On Me (Radio Edit)');
  check('Richtiger Treffer (Original-Interpret, beliebteste Version)', r.found && r.dzId === 1 && r.pop === 91, JSON.stringify(r));
  check('Quota-Fehler: wartet und versucht erneut', calls.length >= 2);
  check('Cover/Karaoke eines anderen Interpreten wird nicht genommen', pickBest([DB[2]], 'a-ha', 'Take On Me') === null);
  check('Unbekannter Song → nicht gefunden', !(await P.lookup('Niemand', 'Gibtsnicht')).found);
  calls.length = 0; await Promise.all([1, 2, 3, 4].map(() => P.lookup('a-ha', 'take on me')));
  const gaps = calls.slice(1).map((c, i) => c.t - calls[i].t); check('Gedrosselt (Abstand zwischen Anfragen)', gaps.every(g => g >= 25), `(${gaps.join(',')} ms)`);
  check('Nur Interpret und Titel werden gesendet', calls.every(c => /^https:\/\/api\.deezer\.com\/search\?limit=10&q=/.test(c.url) && !/@|capgemini/i.test(c.url)));

  /* --- Auswahl in der App: 3 h Automix mit 60 Hits, 220 Unbekannten, Gesperrten, Weihnachtsliedern, Überlangen --- */
  const songs = [];
  for (let i = 0; i < 300; i++) {
    const kind = i < 120 ? 'hit' : i < 200 ? 'mid' : i < 280 ? 'obscure' : i < 288 ? 'xmas' : i < 294 ? 'long' : 'banned';
    songs.push({ kind, path: '/m/' + i, size: 1, mtime: 1, title: kind === 'xmas' ? 'Merry Christmas Song ' + i : 'Track ' + i, artist: 'Artist ' + (i % 37), genre: kind === 'xmas' ? 'Christmas' : 'Pop' });
  }
  let dj = null; const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }), setLog: async (n, t) => { env.sb.__log = { n, t }; return n; } } }), ctx = env.ctx;
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={lib:()=>lib,history:()=>history,setAuto,autoTick,addInfos,byId,known,excluded,logCsv,queue:()=>queue,queueBan,mix:()=>mix};').T;
  await new Promise(r => setTimeout(r, 50)); T.addInfos(songs); await settle(T.lib);
  T.lib().forEach((t, i) => { const s = songs[i]; Object.assign(t, { status: 'ok', bpm: 118 + (i % 12), firstBeat: .1, down: 0, phr: 0, nBars: 110, introBars: 16, outroBar: 94, conf: 8, key: ['8A', '9A', '8B'][i % 3], en: 5 + (i % 5), dur: s.kind === 'long' ? 720 : 230,
    pop: s.kind === 'hit' ? 65 + (i % 31) : s.kind === 'mid' ? 35 + (i % 26) : s.kind === 'obscure' ? (i % 30) : 50, fav: i === 7, ban: s.kind === 'banned', year: 1980 + (i % 10) }); });
  check('Ausschluss: Weihnachten, Überlänge, Gesperrt', T.excluded(T.byId(282)) && T.excluded(T.byId(290)) && T.excluded(T.byId(296)) === 'gesperrt' && !T.excluded(T.byId(3)));
  T.setAuto(true);
  for (let step = 0; step < 54000; step++) { ctx.currentTime += .2; T.autoTick(); if (step % 4 === 0) await new Promise(r => setImmediate(r)); }
  const h = T.history().map(x => ({ ...x, it: T.byId(x.id) })), t0 = h[0].t, peak = h.filter(x => (x.t - t0) / 6e4 > 80);
  const bad = h.filter(x => ['xmas', 'long', 'banned'].includes(songs[x.it.id - 1].kind));
  check('Nie: Gesperrte, Weihnachtslieder, Überlange', bad.length === 0, `(${h.length} Songs gespielt)`);
  const hitShare = peak.filter(x => songs[x.it.id - 1].kind === 'hit').length / peak.length;
  check('Hauptzeit: nur bekannte Hits', hitShare >= .9, `(${Math.round(hitShare * 100)} % von ${peak.length})`);
  check('Keine Exoten (Bekanntheit < 30) im ganzen Abend', !h.some(x => songs[x.it.id - 1].kind === 'obscure'));
  const warm = h.filter(x => (x.t - t0) / 6e4 < 60), top = x => (x.it.pop || 0) >= 85;
  check('Warm-up hebt die größten Knaller auf', warm.filter(top).length <= warm.length * .25 && peak.filter(top).length >= 3, `(Warm-up ${warm.filter(top).length}/${warm.length}, Hauptzeit ${peak.filter(top).length})`);
  check('⭐ Favorit wird gespielt', h.some(x => x.it.id === 8));
  const shortP = h.slice(0, -1).filter(x => !(x.played > 30)); if (shortP.length) console.log('    kurz:', JSON.stringify(shortP.map(x => ({ p: x.played, mix: x.mix, i: h.indexOf(x) }))), JSON.stringify(h.slice(0,6).map(x=>[x.played,x.mix])));
  check('Spieldauer pro Song protokolliert', shortP.length === 0, `(z. B. ${h[1] && h[1].played} s)`);
  const csv = T.logCsv(), lines = csv.split('\r\n');
  check('Set-Protokoll als CSV (Kopf + 1 Zeile pro Song)', lines.length === h.length + 1 && lines[0].startsWith('Nr;Startzeit;Gespielt') && /Beatmatch|Echo|Filter|Cut|manuell/.test(csv));
  check('Protokoll ohne Gäste-Namen', !/Anja|Jörg/.test(csv));
  check('Protokoll wird automatisch gesichert', env.sb.__log && /^Set-.*\.csv$/.test(env.sb.__log.n));
  const before = T.queue().length, it = T.queue()[0]; T.queueBan(0);
  check('⛔ aus der Liste: gesperrt und ersetzt', it.ban && T.queue().length >= before - 1 && !T.queue().includes(it));
  done();
})();
