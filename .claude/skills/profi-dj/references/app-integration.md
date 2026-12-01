# Umsetzung in Abi-DJ

## Wo die DJ-Logik im Code liegt
| Thema | Datei · Funktion | Heute umgesetzt |
|---|---|---|
| Übergangswahl | `engine.js` · `chooseTransition()`, `TRANS`, `TT_LABEL` | Eignung je Typ (Blend 8/16/32, Filter, Riser, Drop, Cut, Echo) nach Tempo/Key/Phase/Energie/Bekanntheit, Strafe für Wiederholung (direkt und Häufigkeit in den letzten 4), deterministisch |
| Werk-Erkennung | `app.js` · `workKey()`, `sameWork()`, `workIndex()` | Titel ohne Versionszusätze; lange Titel interpretenübergreifend, kurze nur bei gleichem Interpreten |
| Übergangsart (Basis) | `src/renderer/engine.js` · `transitionType()` | Blend 16/32 (Tempo ±8 %, Key ok, `conf ≥ 3`), Filter 8 (Key-Clash), Echo-Out |
| Startpunkt & Länge | `engine.js` · `planTransition()` | Start am Outro-Takt bzw. so, dass der Blend vor Songende fertig ist; Bass-Swap bei `introBars` von B |
| Automation | `engine.js` · `commitMix()` | Gain/EQ/Filter/Echo als AudioParam-Zeitplan; Phasenkorrektur; Tempo-Rückführung |
| Übergangskosten | `engine.js` · `transitionCost()` | `25·|r−1|` (3 wenn unmöglich) + 1,2 Key-Clash + 0,3·|ΔEnergie| + 0,5 unsicherer Beat |
| Nächster Song | `src/renderer/app.js` · `djScore()` / `pickNext()`, Gewichte in `DJ` | Energie-Ziel, `transitionCost`, Sprung > 2, **Blöcke** (Ära+Sprache, max. 4–5), **Mitsing-Moment** alle 20 Min., **Atempause** alle 35 Min. ab Party-Phase, **Kern-Ära** (Jahrgang +12…+25), Rollen (Abschluss/Empfang nicht zur Peak-Zeit), Interpret-Sperre, Zufall; Startzeiten werden vorausberechnet (`seqContext`) |
| Stimmungskurven | `app.js` · `MOODS`, `targetEn()` | Abendverlauf 4→9 in 2,5 h, Party 8, Peak 9, Entspannt 4 |
| Bekanntheit & Pool | `app.js` · `known()`, `POP`, `excluded()`; `src/main/popularity.js` (Deezer) | ⭐=100, Repertoire ≥80, sonst Deezer-Rank/10000; Hauptzeit-Pool ≥60 (weicht bei < 40 Kandidaten auf), Warm-up ≥35 und Knaller aufheben; ⛔/Genre/Länge ausgeschlossen |
| Mix-Punkte | `analyzer.js` · `structure()`; `engine.js` · `pickOutBar()`, `pickInBar()`, `MIXPT`; `app.js` · `playWindow()`, `PLAYWIN` | Struktur je Takt (`bass`, `voc`, `rpt` als Ziffern 0–9, `bassIn`, `vocIn`, `chorus`); Ausstieg im Fenster nach Refrain (+2), nicht in Refrain (−1,5), Gesang im Überlapp (−2), Fenstermitte; Einstieg: Bass-Einsatz = Bass-Swap, max. 16 Takte Intro; Gesangs-Kollision > 25 % → 8 Takte, > 50 % → Cut |
| Set-Protokoll | `app.js` · `logCsv()`, `saveLogSoon()` | pro Song: gespielt (s), Übergang, Einstieg, Bekanntheit, Rolle, Wunsch; Auto-Sicherung in userData/set-protokolle |
| Wünsche | `app.js` · `planWish()` | beste Position in den nächsten 4; Schwelle 3,2 + Wartezeit; nach 4 Songs trotzdem; Veto ✕ |
| Genre (v0.12) | `app.js` · `GENRE_FAMILIES`, `familyOf()`, `genreFamily()`, `GP`, `setGenre()`, `genreJump()`; `engine.js` · `chooseTransition` (`o.genreJump`) | Tag → Repertoire → Deezer-Album-Genre (`dzg`) → 12 Familien; bevorzugen: Bonus 2,2 bis 3 von 4 der letzten 4 Songs, danach Malus 1,2 (Ausnahme); nur: Kandidaten gefiltert (Pool < 8 → gemischt + Hinweis); Genre-Sprung → Echo +1,2, Cut +0,6, lange Blends abgewertet |
| Originalversionen | `app.js` · `versionOf()`, `VERSION_TAGS`, `ORIGINAL_OK`, `ORIG.only`, `excluded()` | Profi-Regel: auf Jubiläums-/Ü40-Partys immer die bekannte Originalversion; Remix/Extended/Live nur per ⭐ oder Wunsch. Radio Edit/Remaster/feat. = Original |
| Automix sichtbar (v0.13) | `engine.js` · `trackParam`, `paramAt`, `deckView`, `xfView`, `takeOverMix`; `app.js` · `shownK`, `drawAutomation`; `midi.js` · `hwPick`, `releasePicks` | Crossfader real in der Mitte während des Mixes, danach auf der neuen Seite; Anzeige = ausgewertete Zeitpläne; Übernahme: Pegel = Fader² × Crossfader exakt erhalten |
| 💡 Vorschläge (manuell, v0.23) | `suggest.js` · `sgCompute`, `sgRef`; `app.js` · `rankNext(prev, ex, { suggest: true })`, Gewichte in `SUG` | wie Automix ohne Zufall; Genre „bevorzugen“ als Bonus; Tonart-Bonus; Tanzfläche leer → sichere Hits, voll → Energie +1 und Block halten |
| Tanzflächen-Sensor (v0.20, experimentell) | `floor.js` · `floorFrame`, `floorScore`, `floorMoodStep`, `floorLearn`, `floorBonus`, `floorEmpties`, `floorReact`; `app.js` · `pickNext` (`floorBonus`), `onTrackStarted` (`floorTrackEnded`) | Wert 0–100 aus Bewegung + Füllgrad; Stimmungsstufen träge (~40 s, hoch nach 15 s, runter nach 30 s); Lernen je Genre/Jahrzehnt relativ zum Abend-Mittel (Bonus bis ±2); früher wechseln nur wenn Fläche < 50 % des Song-Anfangs und Song > 75 s, max. alle 10 Min.; Profi-Regel: Fläche lesen, aber nicht hektisch reagieren |
| Gäste-Vorschläge | `app.js` · `suggestions()` | `transitionCost` + Energie, Genre/Jahrzehnt-Nähe, ein Song pro Interpret |
| Repertoire | `src/data/repertoire.csv` (= `assets/repertoire.csv`), `app.js` · `matchRep()`, `annotateAll()` | Songs werden über Titel/Interpret zugeordnet → `t.rep` (Rolle, Mitsingen, Jahr, Sprache); Ansicht 🎯 zeigt fehlende Kern-Hits |

## Felder pro Song
`bpm, firstBeat, down, phr, nBars, introBars, outroBar, key (Camelot), en (1–10), conf, genre, year, artist, title, cues`.
Fehlende Fachinfos (Rolle, Mitsing-Faktor, Ära-Bezug) können aus `assets/repertoire.csv` über
Titel+Interpret (normalisiert, Groß/Klein & Sonderzeichen ignorieren) zugeordnet werden.

## Ausbau-Backlog aus DJ-Sicht (priorisiert)
1. ✅ Blöcke, Atempausen, Mitsing-Momente, Kern-Ära (v0.7) – Feinschliff: Wellen innerhalb der Peak-Phase.
2. ✅ Publikums-Jahrgang als Einstellung (v0.7).
3. Wünsche und Gäste-Vorschläge ebenfalls über `djScore` bewerten (gleiche Regeln überall).
4. **Tanzflächen-Feedback**: Regler 1–5 bzw. Daumen auf Gäste-Seite → Ziel-Energie und Gewichte anpassen.
5. **Tempo-Brücken** planen, wenn Ziel-Song > 8 % entfernt ist (Zwischensongs suchen).
6. **Phasen-Planer**: Uhrzeiten für Empfang/Essen/Reden/Party/Abschluss → automatische Kurve.
7. ✅ Repertoire-Abgleich mit Einkaufsliste (v0.7).
8. Pflege: Repertoire-CSV liegt doppelt (App + Skill) – Test `dramaturgie.test.js` prüft, dass beide identisch sind.

## Vorgehen bei Änderungen
1. Regel aus den Referenzen ableiten und in einem Satz notieren (Commit-Text).
2. Gewichte als benannte Konstanten, nicht als Magie-Zahlen verstreuen.
3. Test in `test/automix.test.js` o. ä.: Szenario bauen (z. B. 40 Songs, Wünsche), messbares Kriterium prüfen
   (z. B. „max. 4 Songs gleicher Ära am Stück“, „Mitsing-Song mindestens alle 25 Min.“).
4. `npm test` muss grün sein; dann Commit.
