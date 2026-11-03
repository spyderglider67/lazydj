// Wunsch-Server (Gäste-Handy) und QR-Code
const { check, done, M } = require('./helpers');
const path = require('path'), { createGuestServer } = require(path.join(M, 'guest-server.js')), { qrMatrix, qrSvgDataUrl } = require(path.join(M, 'qr.js'));
(async () => {
  console.log('Wunsch-Server & QR');
  const got = [], g = createGuestServer(d => got.push(d));
  g.setLibrary([{ id: 1, title: 'Take On Me', artist: 'a-ha' }, { id: 2, title: 'Billie Jean', artist: 'Michael Jackson' }]);
  g.setNow({ now: 'a-ha – Take On Me', next: ['x'], sug: [{ id: 2, title: 'Billie Jean', artist: 'Michael Jackson', year: 1982 }, { id: 99, title: 'fremd' }] });
  const r = await g.start(18787), base = 'http://127.0.0.1:' + r.port;
  const page = await (await fetch(base + '/')).text(); check('Gäste-Seite wird ausgeliefert', page.includes('Wünsch dir was') && page.includes('Passt gerade'));
  const sc = page.match(/<script>([\s\S]*)<\/script>/)[1]; let ok = true; try { new Function(sc); } catch (e) { ok = false; } check('Skript der Gäste-Seite fehlerfrei', ok);
  const now = await (await fetch(base + '/api/now')).json(); check('Vorschläge nur aus der Bibliothek', now.sug.length === 1 && now.sug[0].id === 2);
  check('Suche nach Interpret', (await (await fetch(base + '/api/search?q=jackson')).json()).length === 1);
  const post = b => fetch(base + '/api/request', { method: 'POST', body: JSON.stringify(b) }).then(x => x.status);
  check('Wunsch angenommen', await post({ id: 1, name: '<b>Anja</b>' }) === 200);
  check('Unbekannter Song abgelehnt', await post({ id: 99 }) === 400);
  await post({ id: 2 }); await post({ id: 2 }); check('Max. 3 Wünsche pro 15 Minuten', await post({ id: 2 }) === 429);
  check('Name ohne HTML-Zeichen', got[0].name === 'bAnja/b');
  g.stop(); check('Server stoppt', !g.running());
  for (const t of ['http://192.168.178.23:8787', 'http://10.0.0.5:8788/?x=' + 'y'.repeat(120)]) { const mtx = qrMatrix(t), N = mtx.length;
    check(`QR ${N}×${N}: Größe gültig und Suchmuster vorhanden`, (N - 17) % 4 === 0 && [[0, 0], [N - 7, 0], [0, N - 7]].every(([x, y]) => mtx[y][x] && mtx[y + 6][x + 6] && !mtx[y + 1][x + 1] && mtx[y + 3][x + 3])); }
  check('QR als Bild (SVG)', qrSvgDataUrl('http://x').startsWith('data:image/svg+xml;base64,'));
  done();
})();
