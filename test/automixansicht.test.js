// Automix-Ansicht: Albumcover (MP3/M4A/FLAC, Deezer), Cover-Band wandert beim Übergang
const { check, done, M, makeEnv } = require('./helpers');
const fs = require('fs'), os = require('os'), path = require('path');
const { readCover, coverUrlOk, downloadCover } = require(path.join(M, 'cover.js')), { createPopularity } = require(path.join(M, 'popularity.js'));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lazydj-cover-')), W = (n, b) => { const f = path.join(dir, n); fs.writeFileSync(f, b); return f; };
const be32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
const JPG = Buffer.concat([Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), Buffer.alloc(200, 7)]), PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4E, 0x47]), Buffer.alloc(200, 9)]);
(async () => {
  console.log('Automix-Ansicht & Cover');
  /* MP3: ID3v2.3 APIC (Vorderseite) */
  const apic = (type, img) => { const body = Buffer.concat([Buffer.from([0]), Buffer.from('image/jpeg\u0000', 'latin1'), Buffer.from([type]), Buffer.from('cover\u0000', 'latin1'), img]);
    const h = Buffer.alloc(10); h.write('APIC', 0, 'latin1'); h.writeUInt32BE(body.length, 4); return Buffer.concat([h, body]); };
  const frames = Buffer.concat([apic(4, PNG), apic(3, JPG)]), n = frames.length;
  const mp3 = Buffer.concat([Buffer.from([0x49, 0x44, 0x33, 3, 0, 0, (n >> 21) & 127, (n >> 14) & 127, (n >> 7) & 127, n & 127]), frames, Buffer.alloc(100)]);
  let c = readCover(W('a.mp3', mp3));
  check('MP3: eingebettetes Cover (Vorderseite bevorzugt)', c && c.mime === 'image/jpeg' && c.data.equals(JPG));
  /* M4A: covr */
  const atom = (t, ...k) => { const b = Buffer.concat(k); return Buffer.concat([be32(8 + b.length), Buffer.from(t, 'latin1'), b]); };
  const m4a = Buffer.concat([atom('ftyp', Buffer.from('M4A ', 'latin1')), atom('moov', atom('udta', atom('meta', Buffer.alloc(4), atom('hdlr', Buffer.alloc(25)), atom('ilst', atom('covr', atom('data', be32(14), be32(0), PNG))))))]);
  c = readCover(W('b.m4a', m4a)); check('M4A: Cover aus „covr“ (PNG)', c && c.mime === 'image/png' && c.data.equals(PNG));
  /* FLAC: PICTURE-Block */
  const mime = Buffer.from('image/jpeg'), pic = Buffer.concat([be32(3), be32(mime.length), mime, be32(0), be32(1), be32(1), be32(24), be32(0), be32(JPG.length), JPG]);
  const flac = Buffer.concat([Buffer.from('fLaC'), Buffer.from([0x00, 0, 0, 34]), Buffer.alloc(34), Buffer.from([0x86, (pic.length >> 16) & 255, (pic.length >> 8) & 255, pic.length & 255]), pic]);
  c = readCover(W('c.flac', flac)); check('FLAC: Cover aus dem PICTURE-Block', c && c.data.equals(JPG));
  check('Ohne Cover → nichts (keine Fehler)', readCover(W('d.mp3', Buffer.alloc(300))) === null && readCover(path.join(dir, 'fehlt.mp3')) === null);
  /* Deezer: Cover-Adresse kommt mit der Suche, Bild nur von erlaubten Servern */
  const P = createPopularity(async url => ({ json: async () => /\/album\//.test(url) ? { genres: { data: [] } } : { data: [{ id: 1, title: 'Levels', rank: 500000, artist: { name: 'Avicii' }, album: { id: 7, cover_medium: 'https://e-cdns-images.dzcdn.net/images/cover/abc/250x250.jpg' } }] } }), { gapMs: 1 });
  check('Deezer-Suche liefert die Cover-Adresse', (await P.lookup('Avicii', 'Levels')).cover === 'https://e-cdns-images.dzcdn.net/images/cover/abc/250x250.jpg');
  check('Cover nur von Deezer-Bildservern (https)', coverUrlOk('https://cdn-images.dzcdn.net/x.jpg') && !coverUrlOk('http://cdn-images.dzcdn.net/x.jpg') && !coverUrlOk('https://evil.example/x.jpg') && !coverUrlOk('https://dzcdn.net.evil.com/x.jpg'));
  const fakeFetch = (body, type = 'image/jpeg', url) => async u => ({ ok: true, url: url || u, headers: { get: k => k === 'content-type' ? type : null }, arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.length) });
  check('Download: Bild wird übernommen (auch nach Weiterleitung auf Deezer-Server)', (await downloadCover('https://e-cdns-images.dzcdn.net/a.jpg', { fetchFn: fakeFetch(JPG, 'image/jpeg', 'https://cdn-images.dzcdn.net/b.jpg') })).data.equals(JPG));
  check('Download: kein Bild / zu groß / fremder Server → nichts', await downloadCover('https://e-cdns-images.dzcdn.net/a.jpg', { fetchFn: fakeFetch(Buffer.from('<html>'), 'text/html') }) === null
    && await downloadCover('https://e-cdns-images.dzcdn.net/a.jpg', { fetchFn: fakeFetch(Buffer.alloc(3000)), limit: 1000 }) === null
    && await downloadCover('https://e-cdns-images.dzcdn.net/a.jpg', { fetchFn: fakeFetch(JPG, 'image/jpeg', 'https://evil.example/x.jpg') }) === null);
  /* Cover-Band: Mitte wandert während des Übergangs */
  const calls = [];
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }),
    coverGet: async (p, dz) => { calls.push([p, dz]); return dz ? { mime: 'image/jpeg', b64: JPG.toString('base64') } : null; },
    popLookup: async () => ({ found: true, pop: 70, dzGenre: 'Pop', cover: 'https://e-cdns-images.dzcdn.net/x.jpg' }) } });
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js', 'amview.js'],
    'this.T={addItem,byId,amvItems,amvFetchCover,coverWant,COVERS,D,initAudio,hist:()=>history,q:()=>queue,setQ:v=>{queue=v},setMix:m=>{mix=m}};').T;
  await new Promise(r => setTimeout(r, 30)); T.initAudio();
  for (let i = 1; i <= 8; i++) T.addItem({ id: i, path: '/m/' + i + '.mp3', title: 'Song ' + i, artist: 'A' + i, status: 'ok', av: 2, bpm: 124, dur: 230 });
  T.hist().push({ id: 1, t: 0 }, { id: 2, t: 1 }); T.setQ([3, 4, 5].map(T.byId));
  T.D.A.item = T.byId(2); T.D.A.playing = true;
  let r = T.amvItems(0); check('Ohne Übergang: laufender Song in der Mitte, Verlauf links, Warteschlange rechts', r.list.map(t => t.id).join() === '1,2,3,4,5' && r.center === 1);
  T.hist().push({ id: 3, t: 2 }); T.setQ([4, 5].map(T.byId)); T.D.B.item = T.byId(3); T.D.B.playing = true;
  T.setMix({ from: 'A', to: 'B', t0: 10, tEnd: 30, label: 'Blend 16 Takte' });
  const at = s => T.amvItems(s).center;
  check('Übergang: Band wandert gleichmäßig von rechts nach links', at(5) === 1 && Math.abs(at(20) - 1.5) < 1e-9 && at(30) === 2 && at(40) === 2, [at(5), at(20), at(30)].join(' → '));
  T.setMix(null); T.D.A.playing = false; check('Nach dem Übergang: neuer Song in der Mitte (ohne Sprung)', T.amvItems(40).center === 2);
  /* Cover holen: eingebettet fehlt → Deezer-Adresse nachschlagen → Bild */
  const s6 = T.byId(6), u = await T.amvFetchCover(s6);
  check('Fehlendes Cover: Adresse einmal bei Deezer nachgeschlagen und gespeichert', s6.dzc === 'https://e-cdns-images.dzcdn.net/x.jpg' && calls.length === 2 && /^data:image\/jpeg;base64,/.test(u));
  const got = []; T.coverWant(T.byId(7), u => got.push(u)); T.coverWant(T.byId(7), u => got.push(u)); await new Promise(r => setTimeout(r, 50));
  check('Cover für Bibliothek/Decks: einmal laden, alle Wartenden bekommen es', got.length === 2 && got[0] === got[1] && /^data:image/.test(got[0]));
  fs.rmSync(dir, { recursive: true, force: true });
  done();
})();
