// DJ-Fernbedienung: Zugriffsschutz, Echtzeit-Status, Befehle in der App, wählbarer Übergangsstil
const { check, done, makeEnv, loadEngine, M } = require('./helpers');
const path = require('path'), http = require('http'), { createGuestServer } = require(path.join(M, 'guest-server.js'));
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  console.log('DJ-Fernbedienung');
  /* --- Server --- */
  const cmds = [], TOK = 'testtoken-1234567890', g = createGuestServer(() => {}, { onDjCommand: c => cmds.push(c), djToken: TOK });
  g.setLibrary([{ id: 1, title: 'Take On Me', artist: 'a-ha' }, { id: 2, title: 'Billie Jean', artist: 'Michael Jackson' }]);
  const r = await g.start(18900), base = 'http://127.0.0.1:' + r.port;
  check('Start liefert DJ-Link mit Schlüssel', r.djUrl.endsWith('/dj?k=' + TOK));
  check('Ohne Schlüssel: kein Zugriff', (await fetch(base + '/dj')).status === 401 && (await fetch(base + '/dj/search?q=take')).status === 401);
  const page = await (await fetch(base + '/dj?k=' + TOK)).text(); check('Mit Schlüssel: Fernbedienung wird ausgeliefert', page.includes('Übergang jetzt'));
  let ok = true; try { new Function(page.match(/<script>([\s\S]*)<\/script>/)[1]); } catch (e) { ok = false; } check('Skript der Fernbedienung fehlerfrei', ok);
  check('Gäste-Seite unverändert erreichbar', (await (await fetch(base + '/')).text()).includes('Wünsch dir was'));
  // Server-Sent Events
  const got = await new Promise(res => { const out = []; const rq = http.get(base + '/dj/events?k=' + TOK, rs => { rs.setEncoding('utf8'); rs.on('data', d => { out.push(d); if (out.join('').split('data:').length > 2) { rq.destroy(); res(out.join('')); } }); }); setTimeout(() => g.setDjState({ auto: true, x: 1 }), 100); setTimeout(() => { rq.destroy(); res(out.join('')); }, 1500); });
  check('Status kommt in Echtzeit aufs Handy (SSE)', got.includes('"auto":true'));
  const post = (b, k = TOK) => fetch(base + '/dj/cmd?k=' + k, { method: 'POST', body: JSON.stringify(b) }).then(x => x.status);
  check('Gültiger Befehl wird weitergereicht', await post({ c: 'qNext', id: 2 }) === 200 && cmds.at(-1).c === 'qNext' && cmds.at(-1).id === 2);
  check('Unbekannter Befehl abgelehnt', await post({ c: 'rm -rf' }) === 400);
  check('Ungültige Parameter abgelehnt', await post({ c: 'qNext', id: -1 }) === 400 && await post({ c: 'style', v: 'boom' }) === 400 && await post({ c: 'filter', d: 'C', v: .5 }) === 400);
  await post({ c: 'xf', v: 7 }); check('Regler-Werte auf 0–1 begrenzt', cmds.at(-1).v === 1);
  check('Fremde Felder werden entfernt', await post({ c: 'mixNow', evil: '<script>' }) === 200 && Object.keys(cmds.at(-1)).join() === 'c');
  check('Suche über die Fernbedienung', (await (await fetch(base + '/dj/search?k=' + TOK + '&q=jackson')).json()).length === 1);
  for (let i = 0; i < 20; i++) await post({ c: 'mixNow' }, 'falsch-falsch-falsch!');
  check('Nach 20 Fehlversuchen gesperrt – auch mit richtigem Schlüssel', await post({ c: 'mixNow' }) === 429);
  g.stop();
  /* --- App --- */
  let djCb = null, last = null;
  const env = makeEnv({ quiet: true, api: { onDjCommand: cb => { djCb = cb; }, setDjState: s => { last = s; } } }), ctx = env.ctx;
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={D,addItem,queue:()=>queue,xf:()=>xf,auto:()=>auto,mix:()=>mix,style:()=>nextStyle,wishes:()=>wishes,snap:djSnapshot};').T;
  await wait(30);
  for (let i = 1; i <= 6; i++) T.addItem({ id: i, path: '/x' + i, title: 'Song ' + i, artist: 'Band ' + i, status: 'ok', bpm: 122, firstBeat: .1, down: 0, phr: 0, nBars: 110, introBars: 16, outroBar: 94, conf: 9, key: '8A', en: 6, dur: 220 });
  check('App empfängt Befehle der Fernbedienung', typeof djCb === 'function');
  djCb({ c: 'qEnd', id: 3 }); djCb({ c: 'qNext', id: 5 }); check('„Als Nächstes“ und „Ans Ende“', T.queue()[0].id === 5 && T.queue()[1].id === 3);
  djCb({ c: 'qDel', i: 1 }); check('Aus der Liste streichen', T.queue().length === 1);
  await T.D.A.load(T.queue()[0] === undefined ? null : { id: 9, path: '/a', title: 'Läuft', status: 'ok', bpm: 122, firstBeat: .1, down: 0, phr: 0, nBars: 110, introBars: 16, outroBar: 94, conf: 9, key: '8A', en: 6, dur: 220 });
  T.D.A.play(0); await T.D.B.load(T.queue()[0]);
  djCb({ c: 'style', v: 'cut' }); check('Übergangsstil wählbar', T.style() === 'cut');
  ctx.currentTime = 5; djCb({ c: 'mixNow' }); check('„Übergang jetzt“ mit gewähltem Stil (Cut)', T.mix() && T.mix().type === 'cut' && T.style() === 'auto');
  djCb({ c: 'xf', v: .2 }); check('Crossfader', Math.abs(T.xf() - .2) < 1e-9);
  djCb({ c: 'filter', d: 'B', v: .8 }); djCb({ c: 'lowKill', d: 'A', on: true }); check('Filter und Bass-Kill', T.D.B.k.flt === .8 && T.D.A.k.lo === 0);
  djCb({ c: 'auto', on: true }); check('Automix per Handy', T.auto());
  env.sb.__guest({ id: 4, name: 'Anja' }); const wi = T.wishes().findIndex(w => w.id === 4); djCb({ c: 'wNext', i: wi }); check('Wunsch als Nächstes', T.queue()[0].id === 4);
  const s = T.snap(); check('Status enthält Decks, Liste, Wünsche, Stil', s.decks.A.title === 'Läuft' && Array.isArray(s.queue) && s.wishes.length === 1 && s.style === 'auto' && typeof s.xf === 'number');
  check('Status wird nach jedem Befehl gesendet', last && last.decks);
  /* --- Engine: Stile --- */
  const E = loadEngine({ worklet: false }).sb.E; E.initAudio(); const { D } = E;
  const it = bpm => ({ bpm, firstBeat: .1, down: 0, phr: 0, nBars: 100, introBars: 16, outroBar: 84, conf: 9, key: '8A', en: 6 });
  const fake = (d, item) => { d.item = item; d.buf = { duration: 200, sampleRate: 44100 }; d.rate = d.baseRate = 1; d.off = .1; };
  fake(D.A, it(124)); fake(D.B, it(125)); D.A.play(0);
  check('Stil Blend 32 auch bei „jetzt“', E.planTransition(D.A, D.B, true, 'blend32').L === 32);
  check('Stil Filter', E.planTransition(D.A, D.B, false, 'filter').type === 'filter');
  fake(D.B, it(96)); check('Blend bei 124→96 BPM unmöglich → Echo-Out', E.planTransition(D.A, D.B, false, 'blend16').type === 'echo');
  fake(D.B, it(125)); const p = E.planTransition(D.A, D.B, false, 'cut'); E.commitMix(p);
  check('Cut: alter Song genau auf der Eins aus, neuer voll da', D.A.auto.gain.at(p.t0 - .001) === 1 && D.A.auto.gain.at(p.t0) === 0 && D.B.auto.gain.at(p.t0) === 1);
  done();
})();
