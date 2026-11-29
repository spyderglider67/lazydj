// Originalversionen: Remix, Extended, Club-Mix, Live … erkennen; Radio Edit, Remastered, feat. = Original
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('Originalversionen');
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }) } });
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={versionOf,excluded,addItem,suggestions,ORIG,lib:()=>lib}').T;
  await new Promise(r => setTimeout(r, 30));
  const titles = [['Take On Me', ''], ['Take On Me (Remix)', 'Remix'], ['Take On Me - 2015 Remaster', ''], ['Take On Me (2015 Remastered Version)', ''],
    ['Blue (Da Ba Dee) (Gabry Ponte Ice Pop Mix)', 'Mix'], ['Blue (Da Ba Dee)', ''], ['Levels (Radio Edit)', ''], ['Levels (Original Mix)', ''], ['Levels (Skrillex Remix)', 'Remix'],
    ['One More Time (Extended Version)', 'Extended'], ['Billie Jean (Single Version)', ''], ['Billie Jean (12" Version)', 'Extended'], ['Hotel California (Live)', 'Live'],
    ['Layla (Unplugged)', 'Live'], ['Wonderwall (Acoustic)', 'Akustik'], ['Empire State of Mind (feat. Alicia Keys)', ''], ['Get Lucky (feat. Pharrell Williams) [Radio Edit]', ''],
    ['Rhythm Is a Dancer (Club Mix)', 'Club-Mix'], ['Rhythm Is a Dancer (7" Version)', ''], ['Tage wie diese (Live in Düsseldorf)', 'Live'], ['Live Is Life', ''], ['Live and Let Die', ''],
    ['Mix It Up', ''], ['Dancing Queen (Instrumental)', 'Instrumental'], ['Atemlos durch die Nacht (Remix 2014)', 'Remix'], ['Thriller (Album Version)', ''], ['Hey Jude (Remastered 2015)', ''],
    ['Song 2 - Extended Mix', 'Extended']];
  const wrong = titles.filter(([t, v]) => T.versionOf({ title: t }) !== v);
  check(`Titel: ${titles.length} Schreibweisen richtig erkannt (Remix, Extended, Live … vs. Radio Edit, Remaster, feat.)`, !wrong.length, wrong.map(([t, v]) => `${t} → „${T.versionOf({ title: t })}“ (soll „${v}“)`).join('; '));
  const albums = [[{ title: 'Hello', album: 'MTV Unplugged' }, 'Live'], [{ title: 'Hello', album: 'Live at Wembley' }, 'Live'], [{ title: 'Hello', album: 'The Remixes' }, 'Remix'],
    [{ title: 'Hello', album: 'Greatest Hits' }, ''], [{ title: 'Hello', album: 'Live Is Life' }, ''], [{ title: 'X', artist: 'Stardust vs. Daft Punk' }, 'Remix']];
  check('Album und „A vs. B“ verraten Live-/Remix-Versionen', albums.every(([o, v]) => T.versionOf(o) === v), albums.map(([o]) => T.versionOf(o)).join(','));
  const mk = (id, title, x) => ({ id, path: '/m/' + id, size: 1, mtime: 1, av: 2, status: 'ok', title, artist: 'A' + id, bpm: 124, en: 7, dur: 230, key: '8A', nBars: 110, introBars: 16, outroBar: 94, conf: 9, firstBeat: .1, down: 0, phr: 0, ...x });
  T.addItem(mk(1, 'Song (Club Mix)')); T.addItem(mk(2, 'Hit (Remix)', { fav: true })); T.addItem(mk(3, 'Normal'));
  const [a, b, c] = T.lib();
  check('Version ist für den Automix gesperrt', /Version/.test(T.excluded(a)) && !T.excluded(c));
  check('⭐ markierte Version darf laufen', !T.excluded(b));
  check('Gäste-Vorschläge ohne Versionen', !T.suggestions(8).some(t => t === a));
  T.ORIG.only = false; check('Schalter aus: Versionen wieder erlaubt', !T.excluded(a));
  done();
})();
