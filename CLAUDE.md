# Projekt-Anweisungen für Claude (LazyDJ, früher „Abi-DJ“)

## Arbeitsweise
- **Zu Beginn jeder Sitzung** `docs/PROJEKTSTAND.md` und `docs/OFFENE-PUNKTE.md` lesen; am Ende beide aktualisieren.
- Sprache: Kommentare und Antworten auf **Deutsch**; **Commit-Nachrichten und Tag-Texte auf Englisch** (GitHub-Ansicht). Oberflächentexte im Code deutsch; jede neue Anzeige braucht eine
  englische Übersetzung in `src/renderer/i18n.js` (Test `sprache.test.js`). Songtitel/Interpreten in `translate="no"` setzen.
  Gäste-Seite und Fernbedienung haben eigene kleine Wörterbücher. Englische Nutzer-Doku: `README.md`, `docs/en/`.
- **Vor jedem Commit `npm test` ausführen**; neue Funktionen bekommen Tests in `test/` (Helfer: `test/helpers.js`).
- Commits klein und beschreibend (englisch), z. B. “Automix: bass swap at intro end”.
- Fachliche Entscheidungen (Übergänge, Songauswahl, Stimmung, Repertoire) nach dem Skill
  **`.claude/skills/profi-dj`** treffen – dort stehen Regeln, Gewichte und das Datenmodell.

- **Versionierung** (`docs/VERSIONIERUNG.md`): neue Funktionen nur auf `feature/<name>`-Zweigen; `main` bleibt stabil;
  Übernahme nach `main` + Tag erst nach grünen Tests und Freigabe durch den Nutzer.
  Remote: GitHub `origin` (spyderglider67/lazydj) – nach neuen Versionen den Nutzer an `git push --tags` erinnern.

## Technik
- Electron, keine Build-Tools, keine npm-Abhängigkeiten zur Laufzeit (nur electron/electron-builder als devDependencies).
- Renderer-Skripte sind klassische `<script>`-Dateien mit **gemeinsamem globalem Scope**:
  Reihenfolge `i18n.js → errors.js → analyzer.js → engine.js → app.js → midi.js → amview.js → playlists.js → browse.js → suggest.js → floor.js` (Automix-Ansicht, Playlists, Durchsuchen-Baum, Vorschläge, Tanzflächen-Sensor).
  - Keine doppelten Top-Level-Namen zwischen den Dateien.
  - App-Name „LazyDJ“; Datenordner: bestehender `abi-dj` wird weiterverwendet, sonst `LazyDJ` (main.js). localStorage-Schlüssel heißen weiter `abidj-*`.
  - **Niemals `api` als Variable deklarieren** – Electron legt `window.api` (contextBridge) als
    nicht überschreibbares Global an; in app.js heißt der Zugriff `API`.
  - Eigenschaftsnamen am Deck prüfen: `d.cue` = CUE-Punkt (Zeit), Kopfhörer-Knoten heißt `pflG`.
  - Song-Felder nicht doppelt belegen: `t.rep` = Repertoire-Treffer (Objekt); Struktur-Wiederholung heißt `rpt`. Neue Analyse-Felder
    müssen in `SAVE_KEYS` (app.js) und dürfen nicht mit App-Feldern (`rep`, `pop`, `fav`, `ban`, `cues`) kollidieren.
- Audio: `deck-worklet.js` (AudioWorklet) ist die Wiedergabe; Position ist eine Funktion der Zeit
  `p(t) = off + (t − t0)·rate` (gefaltet in Loops) – Engine (`Deck.pos()`) und Worklet müssen identisch rechnen.
- Automationen (Übergänge) laufen über AudioParam-Zeitpläne, nicht über Timer.
- Gäste-Server: nur lokales WLAN, Eingaben validieren, Ausgaben auf der Gäste-Seite nur per `textContent`.

## Nicht tun
- Keinen DRM-Schutz umgehen (keine Konverter/Recorder für .m4p).
- Keine Netzwerkdienste außerhalb des lokalen Wunsch-Servers ohne Rückfrage.
- Keine personenbezogenen Gäste-Daten dauerhaft speichern (Namen nur im Speicher der laufenden Sitzung).
