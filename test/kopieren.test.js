// Zwischenablage: Repertoire-Einkaufsliste und DJ-Link über den Hauptprozess kopieren
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('Kopieren');
  const copied = [];
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }), copyText: async t => { copied.push(t); return true; },
    repertoire: async () => 'interpret;titel;jahr;rolle;energie;mitsingen;abi86;sprache;genre\nModern Talking;Brother Louie;1986;floorfiller;7;1;1;en;Pop\nScorpions;Wind of Change;1990;hymne;5;1;1;en;Rock' } });
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js'], 'this.T={}').T;
  await new Promise(r => setTimeout(r, 80));
  env.$('#repFilter').value = 'miss'; await env.$('#repCopy').onclick();
  check('Einkaufsliste wird über den Hauptprozess kopiert', copied.length === 1 && /Brother Louie/.test(copied[0]) && /Wind of Change/.test(copied[0]), JSON.stringify(copied));
  check('Meldung „kopiert“ statt Fehler', /kopiert/.test(env.$('#toast').textContent), env.$('#toast').textContent);
  done();
})();
