# Umsetzung in Abi-DJ

## Wo die DJ-Logik im Code liegt
| Thema | Datei · Funktion | Heute umgesetzt |
|---|---|---|
| Übergangsart | `src/renderer/engine.js` · `transitionType()` | Blend 16/32 (Tempo ±8 %, Key ok, `conf ≥ 3`), Filter 8 (Key-Clash), Echo-Out |
| Startpunkt & Länge | `engine.js` · `planTransition()` | Start am Outro-Takt bzw. so, dass der Blend vor Songende fertig ist; Bass-Swap bei `introBars` von B |
| Automation | `engine.js` · `commitMix()` | Gain/EQ/Filter/Echo als AudioParam-Zeitplan; Phasenkorrektur; Tempo-Rückführung |
| Übergangskosten | `engine.js` · `transitionCost()` | `25·|r−1|` (3 wenn unmöglich) + 1,2 Key-Clash + 0,3·|ΔEnergie| + 0,5 unsicherer Beat |
| Nächster Song | `src/renderer/app.js` · `pickNext()` | 1,2·|en−Ziel| + `transitionCost` + Zufall 0–0,8 + 2,5 Interpret-Sperre (letzte 3); keine Wiederholung |
| Stimmungskurven | `app.js` · `MOODS`, `targetEn()` | Abendverlauf 4→9 in 2,5 h, Party 8, Peak 9, Entspannt 4 |
| Wünsche | `app.js` · `planWish()` | beste Position in den nächsten 4; Schwelle 3,2 + Wartezeit; nach 4 Songs trotzdem; Veto ✕ |
| Gäste-Vorschläge | `app.js` · `suggestions()` | `transitionCost` + Energie, Genre/Jahrzehnt-Nähe, ein Song pro Interpret |

## Felder pro Song
`bpm, firstBeat, down, phr, nBars, introBars, outroBar, key (Camelot), en (1–10), conf, genre, year, artist, title, cues`.
Fehlende Fachinfos (Rolle, Mitsing-Faktor, Ära-Bezug) können aus `assets/repertoire.csv` über
Titel+Interpret (normalisiert, Groß/Klein & Sonderzeichen ignorieren) zugeordnet werden.

## Ausbau-Backlog aus DJ-Sicht (priorisiert)
1. **Blöcke & Dramaturgie** in `pickNext`: Genre/Ära-Block 2–4 Songs, Wellenform der Energie, Atempause alle 30–45 Min.
2. **Mitsing-Momente**: Repertoire-Flag `mitsingen` importieren, alle ~20 Min. bevorzugen.
3. **Publikumsprofil** als Einstellung (Kern-Ära aus Geburtsjahr) statt nur Stimmung; Bonus für Kern-Ära.
4. **Tanzflächen-Feedback**: Regler 1–5 bzw. Daumen auf Gäste-Seite → Ziel-Energie und Gewichte anpassen.
5. **Tempo-Brücken** planen, wenn Ziel-Song > 8 % entfernt ist (Zwischensongs suchen).
6. **Phasen-Planer**: Uhrzeiten für Empfang/Essen/Reden/Party/Abschluss → automatische Kurve.
7. **Repertoire-Abgleich**: fehlende Kern-Hits als Einkaufsliste anzeigen.

## Vorgehen bei Änderungen
1. Regel aus den Referenzen ableiten und in einem Satz notieren (Commit-Text).
2. Gewichte als benannte Konstanten, nicht als Magie-Zahlen verstreuen.
3. Test in `test/automix.test.js` o. ä.: Szenario bauen (z. B. 40 Songs, Wünsche), messbares Kriterium prüfen
   (z. B. „max. 4 Songs gleicher Ära am Stück“, „Mitsing-Song mindestens alle 25 Min.“).
4. `npm test` muss grün sein; dann Commit.
