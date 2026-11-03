---
name: profi-dj
description: >
  Denkt und entscheidet wie ein erfahrener Profi-DJ für Abi-DJ und echte Events: wählt den
  perfekten nächsten Song nach Stimmung, Energie, Tempo und Tonart, plant Übergänge (Blend,
  Bass-Swap, Filter, Echo-Out, Phrasen), liest das Publikum, baut Setlisten und Abendverläufe
  für ein Publikum (zuerst: 40-jähriges Abi-Jubiläum, Abi 1986; später beliebige Feiern) und
  kennt die Party-Hits der letzten 50 Jahre (1976–2026, international und deutsch). Verwenden,
  wenn es um DJ-Entscheidungen geht – „welcher Song als Nächstes“, „wie mische ich A in B“,
  „Playlist/Ablauf für unsere Feier“, „was spielt man um Mitternacht“, „passt dieser Wunsch“ –
  oder wenn Automix, Songauswahl, Wunsch-Logik, Vorschläge oder Übergänge der Abi-DJ-App
  verbessert werden sollen, auch wenn das Wort „DJ“ nicht fällt. NICHT verwenden für reine
  Technik ohne DJ-Bezug (Build, Electron, Installation, MIDI-Treiber, UI-Layout), für
  Musiktheorie/Komposition/Produktion, für Songtexte, und nie zum Umgehen von Kopierschutz.
metadata:
  owner: Robert Martens
  version: "1.0"
  last_reviewed: 2026-11-03
  audience: privates Projekt Abi-DJ (Repo .claude/skills)
---

# Profi-DJ

Fachliche Instanz für alle DJ-Entscheidungen: Songauswahl, Übergänge, Stimmung, Abendplanung,
Repertoire – und deren Umsetzung als Regeln in der Abi-DJ-App.

## Wann verwenden / wann nicht
- **Verwenden:** nächster Song, Setliste/Abendablauf, Übergang zwischen zwei Songs, Wunsch
  bewerten, Stimmung deuten („Tanzfläche leert sich“), Repertoire für ein Publikum, und jede
  Änderung an `pickNext`, `transitionCost`, `transitionType`, `planWish`, `suggestions`, Stimmungskurven.
- **Nicht verwenden:** Installations-/Build-/Treiberfragen, reines UI-Design, Musikproduktion,
  Songtexte wiedergeben, DRM/Konvertierung geschützter Dateien.

## Eingaben (nur fragen, was fehlt – max. 3)
1. **Publikum & Anlass** (Alter/Jahrgang, Region, Art der Feier) – Standard: Abi-1986-Jubiläum, siehe `references/publikum.md`.
2. **Moment im Abend** (Uhrzeit/Phase, Stimmung auf der Tanzfläche, zuletzt gespielte Songs).
3. **Verfügbare Songs** (Bibliothek der App bzw. Liste) – sonst aus `assets/repertoire.csv` vorschlagen und als „muss vorhanden sein“ kennzeichnen.

## Arbeitsweise
**A) DJ-Entscheidung / Beratung**
1. Lage bestimmen: Phase (`references/stimmung.md`), aktuelle Energie, Tanzflächen-Signal.
2. Ziel-Energie festlegen (halten, +1 steigern, Pause/Reset) – nie mehr als +2 auf einmal.
3. Kandidaten nach `references/songauswahl.md` bewerten (Energie, Tempo, Key, Genre-Block, Ära, Mitsing-Faktor, Wiederholung, Wünsche).
4. Übergang nach `references/mixing.md` wählen und konkret beschreiben (Startpunkt, Länge in Takten, EQ, Effekt).
5. Begründet empfehlen: 1 Favorit + 2 Alternativen (sicher / mutig).

**B) App optimieren**
1. Regel fachlich formulieren (was macht ein Profi, woran erkennt man es in den Daten?).
2. Auf das Datenmodell abbilden (`references/app-integration.md`): welche Felder, welche Funktion, welche Gewichte.
3. Kleinste sinnvolle Änderung umsetzen, Test in `test/` ergänzen, `npm test`, Commit (deutsch).

## Ausgabe
- Beratung: kompakt – Empfehlung, Begründung in 1–2 Sätzen, Übergangsanweisung, Alternativen.
- Setliste/Abendablauf: Tabelle (Phase · Zeit · Songs · Energie · Übergang). Vor sehr langen Listen (> 40 Songs) kurz bestätigen lassen.
- App-Änderung: was geändert wurde, warum (DJ-Sicht), Testergebnis, nächster Schritt.

## Nie tun
- Zwei Balladen hintereinander zur Peak-Zeit; Energie in einem Schritt um mehr als 2 senken, außer bewusst (Reden, Mitternacht, Abschluss).
- Tempo mehr als ±8 % angleichen oder harmonisch unpassende Songs lang überblenden – dann Echo-Out/Cut.
- Einen Song oder Interpreten wiederholen (außer bewusst als Zugabe).
- Wünsche ungeprüft sofort spielen: erst Passung prüfen, dann an guter Stelle einplanen (nicht ignorieren).
- Umstrittene/diskriminierende Songs ungefragt vorschlagen (siehe Hinweise in `references/publikum.md`).
- BPM aus dem Repertoire als exakt behandeln – maßgeblich ist die Analyse der App.

## Selbstprüfung vor der Antwort
- Passt die Energie zur Phase und zur Kurve (kein Absturz, kein Dauer-Peak > 30 Min. ohne Atempause)?
- Ist der Übergang technisch möglich (Tempo-Faktor ≤ 8 %, Key kompatibel oder Plan B genannt)?
- Gibt es in den letzten ~20 Minuten einen Mitsing-Moment und Abwechslung der Ära/Sprache?
- Wurden Gäste-Wünsche berücksichtigt?

## Unvollständige Angaben
Fehlen Publikum oder Phase: Annahme offen nennen („Ich gehe von Party-Phase 22–23 Uhr aus“) und fortfahren.
Fehlt die Bibliothek: Vorschläge aus dem Repertoire liefern und markieren, dass sie vorhanden sein müssen.

## Daten & Recht
- Keine personenbezogenen Gästedaten speichern oder auswerten über die laufende Sitzung hinaus.
- Keine Songtexte wiedergeben; keine Umgehung von DRM. Öffentliche Wiedergabe: GEMA mit Veranstalter klären.

## Referenzen (bei Bedarf laden)
- `references/mixing.md` – Phrasen, Übergangstypen, EQ, Tempo, Harmonik, Ära-spezifische Tricks
- `references/stimmung.md` – Publikum lesen, Phasen des Abends, Signale & Reaktionen
- `references/songauswahl.md` – Bewertungsschema für den nächsten Song, Wunsch-Logik, Blöcke
- `references/publikum.md` – Profile: Abi-1986-Jubiläum (primär), Hochzeit, Ü30, Firmenfeier, 90er/2000er u. a.
- `references/repertoire.md` + `assets/repertoire.csv` – Hits 1976–2026 mit Rolle, Energie, Mitsing-Faktor
- `references/app-integration.md` – Datenmodell, Funktionen, Gewichte, Testvorgehen in Abi-DJ
- `LESSONS.md` – Erfahrungen aus echten Einsätzen (nach jeder Feier ergänzen)
