# Projektstand Abi-DJ – Übergabe für neue Sitzungen

**Stand:** 03.11.2026 · **Eigentümer:** Robert Martens · **Aktueller Zweig:** `fernbedienung` (0.8.0-beta)
**Ziel:** KI-gestützte DJ-App für das 40-jährige Abi-Jubiläum (Abi 1986) in 2026, später für beliebige Partys.

## So geht es in einer neuen Sitzung weiter
1. Ordner `~/Desktop/abi-dj-app` verbinden.
2. Claude bitten: „Lies CLAUDE.md, docs/PROJEKTSTAND.md und docs/OFFENE-PUNKTE.md und mach weiter.“
3. Vor Änderungen: `git status`, `git log --oneline | head`, `npm test`.

## Versionen & Zweige
| Ref | Inhalt |
|---|---|
| `v0.6.0` (Tag) | Projektstruktur, Test-Suite, Skill profi-dj |
| `v0.7.0` (Tag, = `main`) | Automix-Dramaturgie, Repertoire-Abgleich |
| `fernbedienung` (Zweig) | + DJ-Fernbedienung fürs Handy, Übergangsstil inkl. Cut, Windows-Paket v0.8 |
Nach erfolgreichem Test: `fernbedienung` nach `main` übernehmen und `v0.8.0` taggen.

## Was die App kann (Kurzfassung)
Zwei Decks mit Keylock (WSOLA), EQ/Filter/Gain/Echo, Loops & 8 Hot Cues, Quantize · Hintergrund-Analyse (BPM, Beatgrid, Downbeat,
Phrasen, Intro/Outro, Camelot-Key, Energie) · phrasengenauer Automix (Blend 16/32, Filter, Echo-Out, Cut) mit Dramaturgie (Blöcke,
Atempausen, Mitsing-Momente, Kern-Ära nach Jahrgang) · Repertoire 192 Songs + Einkaufsliste · Gäste-Wünsche per QR mit Vorschlägen ·
DJ-Fernbedienung (geschützter Link) · Pioneer DDJ-ERGO (Preset, LEDs, Jog-Formate, MIDI-Learn, Monitor) · 4-Kanal-Kopfhörer-Vorhören ·
macOS & Windows.

## Wichtige Entscheidungen
- Nur DRM-freie, eigene Dateien; keine DRM-Umgehung (.m4p), kein Streaming-Abspielen.
- Universelle Wunsch-Suche (iTunes/Deezer) möglich, aber **zurückgestellt** – erst eigene Bibliothek (~8000 Songs).
- Firmen-Mac: keine USB-Datenträger erlaubt → **Einsatz und Tests auf dem privaten Windows-Laptop** (8 Jahre alt).
- Skill `profi-dj` (Repo `.claude/skills/profi-dj` + Claude-Konto) ist Grundlage aller DJ-Entscheidungen.
- Netzwerk nur lokales WLAN; externe Dienste nur nach Rückfrage.

## Umgebung & Stolpersteine
- Mac: Node v26 machte Probleme bei der Electron-Installation → `npx -y node@22 "$(which npm)" install --ignore-scripts=false` und
  `npx -y node@22 node_modules/electron/install.js` haben geholfen.
- Electron: `window.api` ist nicht überschreibbar (siehe CLAUDE.md); Kopfhörer-Knoten heißt `pflG`, `d.cue` ist der CUE-Punkt.
- Echter DDJ-ERGO sendet Jogwheels als Einzelnachrichten (CC 33, 64±n) statt 14-bit – wird automatisch erkannt.
- Windows: Batch-Dateien brauchen CRLF und keine Klammern in `echo` innerhalb von `if (…)`-Blöcken – `.gitattributes` erzwingt CRLF; einziger Starter ist `start.bat` im Hauptordner (Paket: `Abi-DJ-Windows-v0.8.1.zip`).
- Claude-Shell kann Git nutzen, aber keine Programme auf dem Mac starten; Git-Sperrdateien ggf. nach Commit aufräumen.

## Nächster Schritt
**Windows-Test des Nutzers abwarten.** Gewünschte Rückmeldungen: Laptop-Eckdaten (CPU, RAM, Windows-Version, SSD), Kanalzahl unter
⚙ Setup, Anteil „Beat unsicher“, holpernde Blends (Songpaare), Reaktion der Fernbedienung, Task-Manager-Last.
Danach priorisieren: Beatgrid-Korrektur · Party-Profil/Ordnerauswahl · Webcam-Sensor (siehe OFFENE-PUNKTE.md).
