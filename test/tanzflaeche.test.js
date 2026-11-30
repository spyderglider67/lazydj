// Experimentell: Tanzflächen-Sensor – Bewegungsmessung, Licht-/Strobo-Robustheit, Wert pro Song, Lernen, früher aussteigen
const { check, done, makeEnv } = require('./helpers');
(async () => {
  console.log('Tanzflächen-Sensor (experimentell)');
  const env = makeEnv({ quiet: true, worklet: false, api: { readFile: async () => ({ dur: 230 }) } });
  const T = env.load(['analyzer.js', 'engine.js', 'app.js', 'midi.js', 'amview.js', 'playlists.js', 'floor.js'],
    'this.T={floorMoodStep,floorMoodText,FLOOR_MOODS,floorFrame,floorScore,floorSongAvg,floorLearn,floorBonus,floorEmpties,floorReact,FLOOR,addItem,byId,pickNext,genreFamily,hist:()=>history,setAuto,setMixNow:f=>{$("#mixNow").onclick=f}}').T;
  await new Promise(r => setTimeout(r, 30));
  const W = 160, H = 90, frame = (bg, box) => { const a = new Uint8Array(W * H).fill(bg); if (box) for (let y = box.y; y < box.y + 20; y++) for (let x = box.x; x < box.x + 20; x++) a[y * W + x] = 230; return a; };
  const f0 = frame(60), f1 = frame(60);
  check('Stillstand → keine Bewegung', T.floorFrame(f1, f0, W, H, 60).act === 0);
  check('Lichtanlage wird heller (ganzes Bild +15) → zählt nicht als Bewegung', T.floorFrame(frame(75), f0, W, H, 60).act < 0.01);
  check('Strobo-Blitz (+60) → Bild wird verworfen', T.floorFrame(frame(120), f0, W, H, 60).strobe === true);
  const r = T.floorFrame(frame(60, { x: 120, y: 60 }), frame(60, { x: 10, y: 10 }), W, H, 60);
  check('Bewegung wird erkannt und dem richtigen Feld zugeordnet', r.act > 0.03 && r.cells[0] > 0.1 && r.cells[3 * 8 + 6] > 0.1 && r.cells[2 * 8 + 3] === 0);
  check('Wert 0–100: Ruhe 0, viel Bewegung über volle Fläche hoch', T.floorScore(0.003, 0, 0.004, 0.06) === 0 && T.floorScore(0.07, 36, 0.004, 0.06) >= 90 && T.floorScore(0.03, 10, 0.004, 0.06) > 20);
  const S = []; for (let s = 0; s < 200; s++) S.push({ t: s * 1000, v: s < 30 ? 0 : 60 });
  check('Wert pro Song: erste 30 s zählen nicht', T.floorSongAvg(S, 0, 200000) === 60);
  /* Lernen: Rock kommt heute gut an */
  for (let i = 0; i < 40; i++) T.addItem({ id: i + 1, path: '/m/' + i, size: 1, mtime: 1, av: 2, status: 'ok', title: 'S' + i, artist: 'A' + i, genre: i % 2 ? 'Rock' : 'Pop', bpm: 124, firstBeat: .1, down: 0, phr: 0,
    nBars: 110, introBars: 16, outroBar: 94, conf: 9, key: '8A', en: 7, dur: 230, pop: 80, year: 1985 });
  const L = { fam: {}, dec: {} };
  for (let k = 0; k < 4; k++) { T.floorLearn(L, T.byId(2), 80, 50); T.floorLearn(L, T.byId(1), 20, 50); }
  check('Lernen: Genre mit voller Fläche bekommt Vorteil', T.floorBonus(L, T.byId(4)) < -0.5 && T.floorBonus(L, T.byId(3)) > 0.5, `(Rock ${T.floorBonus(L, T.byId(4)).toFixed(2)}, Pop ${T.floorBonus(L, T.byId(3)).toFixed(2)})`);
  const pick = (react) => { T.FLOOR.on = react; T.FLOOR.react = react; T.FLOOR.learn = L; const ex = new Set(); let rock = 0; for (let i = 0; i < 16; i++) { const t = T.pickNext(null, ex); if (!t) break; ex.add(t.id); if (T.genreFamily(t) === 'rock') rock++; } return rock; };
  const r0 = pick(false), r1 = pick(true);
  check('Automix reagiert: mehr vom Genre, das gerade ankommt', r1 > r0 && r1 >= 10, `(Rock ohne: ${r0}/16, mit: ${r1}/16)`);
  /* früher aussteigen */
  const hst = []; const t0 = 1e6; for (let s = 0; s < 150; s++) hst.push({ t: t0 + s * 1000, v: s < 90 ? 70 : 15 });
  check('Fläche läuft leer → erkannt', T.floorEmpties(hst, t0 + 149000, t0) === true);
  check('Gleichbleibend voll → nicht ausgelöst', T.floorEmpties(hst.map(s => ({ ...s, v: 70 })), t0 + 149000, t0) === false);
  check('Ruhiger Song von Anfang an (z. B. Ballade) → nicht ausgelöst', T.floorEmpties(hst.map(s => ({ ...s, v: 12 })), t0 + 149000, t0) === false);
  /* Stimmungs-Meldungen: Tendenz statt Zappeln */
  let m = {}, t = 0; const run = (score, sec) => { for (let i = 0; i < sec * 5; i++) { t += 200; m = T.floorMoodStep(m, typeof score === 'function' ? score(i) : score, t); } };
  run(0, 60); check('Leere Fläche → „leer“-Stufe', m.lvl === 0);
  run(i => (i % 10 < 5 ? 90 : 0), 30); check('Kurzes Zappeln (an/aus alle 2 s) wechselt nicht hektisch', m.lvl <= 3);
  run(85, 240); check('Volle Fläche über Minuten → „Die Hütte brennt“-Stufe', m.lvl === 5, `(Stufe ${m.lvl}, geglättet ${Math.round(m.slow)})`);
  const lvl = m.lvl; run(0, 10); check('Kurzer Einbruch (10 s) ändert die Meldung nicht sofort', m.lvl === lvl);
  run(30, 60); check('Trend wird angezeigt (↘ beim Leeren)', T.floorMoodText(m).arrow === ' ↘' || m.lvl < lvl);
  check('Jede Stufe hat Emoji und mindestens 3 Meldungen', T.FLOOR_MOODS.every(r => r.length >= 5 && r[1]));
  done();
})();
