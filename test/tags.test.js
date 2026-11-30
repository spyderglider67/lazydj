// Tags aus allen Formaten: MP3 (ID3v2/v1), M4A, FLAC, OGG, WAV, AIFF – mit synthetischen Dateien
const { check, done, M } = require('./helpers');
const fs = require('fs'), os = require('os'), path = require('path'), { readTags, cleanGenre } = require(path.join(M, 'tags.js'));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'abidj-tags-')), W = (n, b) => { const f = path.join(dir, n); fs.writeFileSync(f, b); return f; };
const be32 = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; }, le32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
const atom = (type, ...kids) => { const body = Buffer.concat(kids); return Buffer.concat([be32(8 + body.length), Buffer.from(type, 'latin1'), body]); };
const dataAtom = (txt, type = 1) => atom('data', be32(type), be32(0), Buffer.isBuffer(txt) ? txt : Buffer.from(txt, 'utf8'));
const vorbis = kv => { const v = Buffer.from('test'); const items = kv.map(s => Buffer.concat([le32(Buffer.byteLength(s)), Buffer.from(s, 'utf8')])); return Buffer.concat([le32(v.length), v, le32(items.length), ...items]); };
const id3frame = (id, txt) => { const body = Buffer.concat([Buffer.from([3]), Buffer.from(txt, 'utf8')]); const h = Buffer.alloc(10); h.write(id, 0, 'latin1'); h.writeUInt32BE(body.length, 4); return Buffer.concat([h, body]); };
const id3 = frames => { const f = Buffer.concat(frames), n = f.length; return Buffer.concat([Buffer.from([0x49, 0x44, 0x33, 3, 0, 0, (n >> 21) & 127, (n >> 14) & 127, (n >> 7) & 127, n & 127]), f]); };
console.log('Tags aller Formate');
// MP3 ID3v2 mit Genre-Nummer
let t = readTags(W('a.mp3', Buffer.concat([id3([id3frame('TIT2', 'Über den Wolken'), id3frame('TPE1', 'Reinhard Mey'), id3frame('TCON', '(17)'), id3frame('TYER', '1974')]), Buffer.alloc(200)])));
check('MP3 ID3v2: Titel, Interpret, Jahr, Genre-Nummer → „Rock“', t.title === 'Über den Wolken' && t.artist === 'Reinhard Mey' && t.year === 1974 && t.genre === 'Rock', JSON.stringify(t));
// MP3 nur ID3v1
const v1 = Buffer.alloc(128); v1.write('TAG', 0, 'latin1'); v1.write('Take On Me', 3, 'latin1'); v1.write('a-ha', 33, 'latin1'); v1.write('1985', 93, 'latin1'); v1[127] = 13;
t = readTags(W('b.mp3', Buffer.concat([Buffer.alloc(500), v1])));
check('MP3 ID3v1: Genre 13 → „Pop“', t.title === 'Take On Me' && t.artist === 'a-ha' && t.year === 1985 && t.genre === 'Pop', JSON.stringify(t));
// M4A (Full-Box meta)
const ilst = atom('ilst', atom('©nam', dataAtom('Levels')), atom('©ART', dataAtom('Avicii')), atom('©day', dataAtom('2011-10-28')), atom('©gen', dataAtom('Deep House')));
const moov = atom('moov', atom('mvhd', Buffer.alloc(20)), atom('udta', atom('meta', Buffer.alloc(4), atom('hdlr', Buffer.alloc(25)), ilst)));
t = readTags(W('c.m4a', Buffer.concat([atom('ftyp', Buffer.from('M4A \u0000\u0000\u0000\u0000', 'latin1')), atom('mdat', Buffer.alloc(300)), moov])));
check('M4A: iTunes-Atome (moov am Dateiende)', t.title === 'Levels' && t.artist === 'Avicii' && t.year === 2011 && t.genre === 'Deep House', JSON.stringify(t));
// M4A mit gnre-Nummer
const ilst2 = atom('ilst', atom('©nam', dataAtom('Song')), atom('gnre', dataAtom(Buffer.from([0, 36]), 0)));
t = readTags(W('d.m4a', Buffer.concat([atom('ftyp', Buffer.from('M4A ', 'latin1')), atom('moov', atom('udta', atom('meta', Buffer.alloc(4), atom('hdlr', Buffer.alloc(25)), ilst2)))])));
check('M4A: Genre als Nummer (gnre 36 → „House“)', t.genre === 'House', JSON.stringify(t));
// FLAC
const vc = vorbis(['TITLE=Atemlos durch die Nacht', 'ARTIST=Helene Fischer', 'DATE=2013', 'GENRE=Schlager']);
const flac = Buffer.concat([Buffer.from('fLaC'), Buffer.from([0x00, 0, 0, 34]), Buffer.alloc(34), Buffer.from([0x84, (vc.length >> 16) & 255, (vc.length >> 8) & 255, vc.length & 255]), vc, Buffer.alloc(100)]);
t = readTags(W('e.flac', flac));
check('FLAC: Vorbis-Kommentare', t.title === 'Atemlos durch die Nacht' && t.artist === 'Helene Fischer' && t.year === 2013 && t.genre === 'Schlager', JSON.stringify(t));
// OGG
t = readTags(W('f.ogg', Buffer.concat([Buffer.from('OggS'), Buffer.alloc(40), Buffer.from('\u0003vorbis', 'latin1'), vorbis(['TITLE=Blue', 'ARTIST=Eiffel 65', 'GENRE=Eurodance'])])));
check('OGG: Vorbis-Kommentare', t.title === 'Blue' && t.genre === 'Eurodance', JSON.stringify(t));
// WAV mit LIST/INFO
const sub = (id, v) => { let b = Buffer.from(v + '\u0000', 'latin1'); if (b.length & 1) b = Buffer.concat([b, Buffer.alloc(1)]); return Buffer.concat([Buffer.from(id), le32(Buffer.byteLength(v) + 1), b]); };
const info = Buffer.concat([Buffer.from('INFO'), sub('INAM', 'Le Freak'), sub('IART', 'Chic'), sub('IGNR', 'Disco'), sub('ICRD', '1978')]);
const wav = Buffer.concat([Buffer.from('RIFF'), le32(4 + 8 + 16 + 8 + info.length), Buffer.from('WAVE'), Buffer.from('fmt '), le32(16), Buffer.alloc(16), Buffer.from('LIST'), le32(info.length), info]);
t = readTags(W('g.wav', wav));
check('WAV: RIFF-INFO', t.title === 'Le Freak' && t.artist === 'Chic' && t.genre === 'Disco' && t.year === 1978, JSON.stringify(t));
// AIFF mit ID3-Chunk
const id3b = id3([id3frame('TIT2', 'Jump'), id3frame('TPE1', 'Van Halen'), id3frame('TCON', 'Hard Rock')]);
const aiff = Buffer.concat([Buffer.from('FORM'), be32(4 + 8 + id3b.length), Buffer.from('AIFF'), Buffer.from('ID3 '), be32(id3b.length), id3b]);
t = readTags(W('h.aiff', aiff));
check('AIFF: ID3-Chunk', t.title === 'Jump' && t.artist === 'Van Halen' && t.genre === 'Hard Rock', JSON.stringify(t));
// Fallback & Robustheit
t = readTags(W('03 - Nena - 99 Luftballons.mp3', Buffer.alloc(300)));
check('Ohne Tags: Dateiname „Interpret - Titel“', t.artist === 'Nena' && t.title === '99 Luftballons' && !t.genre);
check('Kaputte Datei stürzt nicht ab', !!readTags(W('kaputt.m4a', Buffer.from('xxxxftypM4A ÿÿÿÿ', 'latin1'))));
check('Genre-Nummern-Varianten', cleanGenre('(13)') === 'Pop' && cleanGenre('(17)Rock') === 'Rock' && cleanGenre('35') === 'House' && cleanGenre('Deep House') === 'Deep House');
// Platzhalter-Tags („Track 01“, „artist“, „VA“) → Dateiname
const junk = id3([id3frame('TIT2', 'Track 01'), id3frame('TPE1', 'artist'), id3frame('TALB', 'title'), id3frame('TCON', 'genre')]);
t = readTags(W('Stefan Raab - Flasche Bier.mp3', Buffer.concat([junk, Buffer.alloc(200)])));
check('Platzhalter-Tags werden ignoriert, Dateiname „Interpret - Titel“ zählt', t.title === 'Flasche Bier' && t.artist === 'Stefan Raab' && !t.album && !t.genre, JSON.stringify(t));
t = readTags(W('107-dj_tom-bitter_sweet_symphony_(club_mix).mp3', Buffer.concat([id3([id3frame('TIT2', 'dj tom-bitter sweet symphony (club mix)'), id3frame('TPE1', 'VA')]), Buffer.alloc(200)])));
check('Sampler „VA“ im Szene-Stil: Interpret und Titel aus dem Dateinamen', t.artist === 'Dj Tom' && t.title === 'Bitter Sweet Symphony (Club Mix)', JSON.stringify(t));
t = readTags(W('Seeed - 05 - Pressure.mp3', Buffer.alloc(300)));
check('Tracknummer im Dateinamen wird übersprungen', t.artist === 'Seeed' && t.title === 'Pressure', JSON.stringify(t));
fs.rmSync(dir, { recursive: true, force: true });
done();
