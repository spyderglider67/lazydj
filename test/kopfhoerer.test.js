// Kopfhörer-Diagnose: 4-Kanal nur, wenn das Gerät 4 Kanäle meldet; sonst klarer Hinweis statt Stille; Kanaltest 1–4
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('Kopfhörer');
  for (const ch of [2, 4]) {
    const env = makeEnv({ quiet: true, worklet: false, channels: ch, api: { readFile: async () => ({ dur: 230 }) } });
    const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={chanTest,routeOutput,updOutInfo,outMode,initAudio,$,phonesHelp}').T;
    await new Promise(r => setTimeout(r, 20)); T.initAudio(); T.outMode.four = true; const four = T.routeOutput(); T.updOutInfo();
    if (ch === 2) {
      check('2 Kanäle: 4-Kanal-Routing nicht aktiv', !four);
      check('… Hinweis mit Abhilfe im Setup (Audio-MIDI-Setup / Quadrophonie)', /Quadrophonie/.test(T.$('#outInfo').innerHTML));
      check('… Kanaltest meldet das statt still zu bleiben', T.chanTest() === false && /2 Kanäle/.test(T.$('#toast').textContent));
    } else {
      check('4 Kanäle: 4-Kanal-Routing aktiv, kein Warnhinweis', four === true && !/warnbox/.test(T.$('#outInfo').innerHTML));
      check('… Kanaltest piept auf 1–4', T.chanTest() === true);
    }
  }
  done();
})();
