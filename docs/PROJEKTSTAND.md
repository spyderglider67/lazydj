# Projektstand LazyDJ (früher Abi-DJ) – Übergabe für neue Sitzungen

**Stand:** 01.12.2026 · **Eigentümer:** Robert Martens · **Aktueller Zweig:** `main` = stabile Version **v0.22.2** (Tag); in Arbeit: `feature/era` (auf `feature/suggestions`: 💡 Vorschläge + 📅 Ära-Schieber, v0.23.0) – neue Funktionen auf `feature/…`-Zweigen (siehe VERSIONIERUNG.md)
**Ziel:** KI-gestützte DJ-App für das 40-jährige Abi-Jubiläum (Abi 1986) in 2026, später für beliebige Partys.

## So geht es in einer neuen Sitzung weiter
1. Ordner `~/Desktop/abi-dj-app` verbinden.
2. Claude bitten: „Lies CLAUDE.md, docs/PROJEKTSTAND.md und docs/OFFENE-PUNKTE.md und mach weiter.“
3. Vor Änderungen: `git status`, `git log --oneline | head`, `npm test`.

## Versionen & Zweige
GitHub: **https://github.com/spyderglider67/lazydj** (Remote `origin`, Konto `spyderglider67`). Hochladen macht der Nutzer selbst: `git push --tags` (Claudes Umgebung kommt nicht zu GitHub durch).

| Ref | Inhalt |
|---|---|
| `v0.6.0` (Tag) | Projektstruktur, Test-Suite, Skill profi-dj |
| `v0.7.0` (Tag, = `main`) | Automix-Dramaturgie, Repertoire-Abgleich |
| `fernbedienung` (Zweig) | + DJ-Fernbedienung fürs Handy, Übergangsstil inkl. Cut, Windows-Paket v0.8.1 (Windows-Test positiv) |
| `dj-auswahl` (Zweig) | + Bekanntheit (Deezer), Hit-Pool, Ausschlüsse, ⭐/⛔, Set-Protokoll (v0.9) + Struktur-Analyse & Mix-Punkte (v0.10) + Versionen/kürzere Spielzeiten/Abwechslung (v0.11) – Paket v0.11 |
| `feature/entfernen` (Zweig, auf `feature/automix-ansicht`) | + Songs entfernen/wiederherstellen, Aufräumen, Platzhalter-Tags reparieren, Bibliotheks-Sicherung, Setup aufgeräumt, Cover in Bibliothek/Deck, Layout-Feinschliff – v0.16.0-beta; in `main` (v0.16.0) |
| `feature/automix-ansicht` (Zweig, auf `feature/import-status`) | + Automix-Ansicht mit Cover-Band, Albumcover (Datei/Deezer) – v0.16.0-beta |
| `feature/import-status` (Zweig, auf `feature/lazydj`) | + Ordner-Import asynchron mit Fortschritt, Abbrechen, nur Neues lesen – v0.15.0-beta |
| `feature/lazydj` (Zweig) | + Name LazyDJ, Deutsch/Englisch umschaltbar, Gäste-Seite/Fernbedienung zweisprachig, englische Doku – v0.14.0-beta, wartet auf Test/Freigabe; danach privates GitHub-Repo durch den Nutzer |
| ~~`feature/automix-sichtbar`~~ (in `main`) | + Crossfader/Regler zeigen den Automix live, Übernahme ohne Pegelsprung, Soft-Takeover am Pult – Paket v0.13.0-beta |
| ~~`feature/genres`~~ (in `main`) | + Genre-Erkennung (alle Formate + Deezer), 12 Familien, Genre-Chips (bevorzugen/nur), Genre-Sprung → Echo/Cut – Paket v0.12.0-beta |
Erledigt 30.11.2026: `feature/logo` nach `main`, Tag **`v0.21.0`** (Logo & Startbild).
Erledigt 30.11.2026: `experimental/tanzflaeche` nach `main` übernommen, Tag **`v0.20.0`** (Tanzflächen-Sensor, beim Nutzer getestet und für gut befunden; Party-Test steht noch aus).
Erledigt 30.11.2026: `feature/kopieren` + `feature/playlists` nach `main`, Tag **`v0.17.0`**.
Erledigt 30.11.2026: `feature/lazydj`, `feature/import-status`, `feature/automix-ansicht`, `feature/entfernen` nach `main` übernommen, Tag **`v0.16.0`** (Freigabe durch Nutzer).
Erledigt 29.11.2026: `feature/genres` + `feature/automix-sichtbar` nach `main` übernommen, Tag **`v0.13.0`** (Freigabe durch Nutzer).
Erledigt 29.11.2026: `dj-auswahl` (inkl. `fernbedienung`) nach `main` übernommen, Tag `v0.11.0`. Nebenzweige gelöscht (Inhalt in `main`).

## Was die App kann (Kurzfassung)
Zwei Decks mit Keylock (WSOLA), EQ/Filter/Gain/Echo, Loops & 8 Hot Cues, Quantize · Hintergrund-Analyse (BPM, Beatgrid, Downbeat,
Phrasen, Intro/Outro, Camelot-Key, Energie) · phrasengenauer Automix (Blend 16/32, Filter, Echo-Out, Cut) mit Dramaturgie (Blöcke,
Atempausen, Mitsing-Momente, Kern-Ära nach Jahrgang) · Repertoire 192 Songs + Einkaufsliste · Gäste-Wünsche per QR mit Vorschlägen ·
DJ-Fernbedienung (geschützter Link) · Pioneer DDJ-ERGO (Preset, LEDs, Jog-Formate, MIDI-Learn, Monitor) · 4-Kanal-Kopfhörer-Vorhören ·
macOS & Windows.

## Wichtige Entscheidungen
- Nur DRM-freie, eigene Dateien; keine DRM-Umgehung (.m4p), kein Streaming-Abspielen.
- Universelle Wunsch-Suche (iTunes/Deezer) möglich, aber **zurückgestellt** – erst eigene Bibliothek (~10.000 Songs).
- Deezer-Bekanntheitsabfrage vom Nutzer freigegeben (04.11.2026): kostenlos, nicht-kommerziell, nur Interpret+Titel; bei bezahlten Auftritten Bedingungen neu prüfen.
- Songlänge zur Hauptzeit: Nutzer fand v0.10 noch zu lang → v0.11 **2:15–3:15**. Nie zwei Versionen desselben Songs (Nutzerwunsch). Übergänge sollen abwechslungsreich sein.
- Firmen-Mac: keine USB-Datenträger erlaubt → **Einsatz und Tests auf dem privaten Windows-Laptop** (8 Jahre alt).
- Skill `profi-dj` (Repo `.claude/skills/profi-dj` + Claude-Konto) ist Grundlage aller DJ-Entscheidungen.
- Genre bevorzugen = „deutlich mit Ausnahmen“ (Nutzerwahl): ca. 3 von 4 Songs; „nur“ = 100 % (bei zu kleinem Pool gemischt mit Hinweis).
- Netzwerk nur lokales WLAN; externe Dienste nur nach Rückfrage.

## Umgebung & Stolpersteine
- Mac: Node v26 machte Probleme bei der Electron-Installation → `npx -y node@22 "$(which npm)" install --ignore-scripts=false` und
  `npx -y node@22 node_modules/electron/install.js` haben geholfen.
- Electron: `window.api` ist nicht überschreibbar (siehe CLAUDE.md); Kopfhörer-Knoten heißt `pflG`, `d.cue` ist der CUE-Punkt.
- Echter DDJ-ERGO sendet Jogwheels als Einzelnachrichten (CC 33, 64±n) statt 14-bit – wird automatisch erkannt.
- Windows: Batch-Dateien brauchen CRLF und keine Klammern in `echo` innerhalb von `if (…)`-Blöcken – `.gitattributes` erzwingt CRLF; einziger Starter ist `start.bat` im Hauptordner (Paket: `Abi-DJ-Windows-v0.8.1.zip`).
- Claude-Shell: jeder Befehl max. 180 s und eigener Prozess-Namensraum (Hintergrundprozesse sterben mit) – lange Tests mit `timeout -s KILL` und in Teilen laufen lassen.
- Test-Attrappen: Songs per `addItem` mit `status:'ok'` und `av:2` anlegen, sonst überschreibt die Hintergrund-Analyse die Testwerte.
- Claude-Shell kann Git nutzen, aber keine Programme auf dem Mac starten; Git-Sperrdateien ggf. nach Commit aufräumen.

## Erinnerungen für Claude
- Wunschliste 3c umgesetzt (Genres v0.12-beta, Automix sichtbar v0.13-beta) – offen nur noch der Vorschlag Import-Bericht/Aufräumen; beide Zweige sind in `main` (v0.13.0)
  (z. B. bei Arbeiten an Oberfläche, Mixer, Fernbedienung oder vor dem nächsten Windows-Paket).

## Nächster Schritt
Nutzer testet **v0.11** auf Windows (Versionen, kürzere Spielzeiten, Abwechslung) – bitte **Set-Protokoll exportieren** und schicken.
Danach: Feinjustierung nach Protokoll, 👍/👎 für Übergänge, Beatgrid-Korrektur, Party-Profil.
