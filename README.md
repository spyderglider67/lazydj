# Abi-DJ

KI-gestützte DJ-App (Electron) für Partys mit Publikum: zwei Decks, phrasengenauer Automix,
Gäste-Wünsche per QR-Code, Keylock, Loops & Hot Cues, Pioneer-DDJ-ERGO-Unterstützung.
Erster Einsatz: 40-jähriges Abi-Jubiläum (Abi 1986), 2026.

## Starten
| | macOS | Windows |
|---|---|---|
| Einmalig | Node.js LTS installieren | Node.js LTS installieren |
| Start | `./start.command` oder `npm install && npm start` | `start.bat` doppelklicken |
| App bauen | `npm run dist` (.dmg) | `npm run dist:win` (Setup.exe) |

Windows-Schritt-für-Schritt: [docs/LIESMICH-WINDOWS.txt](docs/LIESMICH-WINDOWS.txt)

## Testen
`npm test` – führt alle Simulationen aus (Analyse, Keylock, Übergänge, Loops, Automix, Controller, Wunsch-Server).
Vor jedem Commit ausführen.

## Struktur
```
src/main/        Electron-Hauptprozess: Fenster, Dateizugriff, Tags, Wunsch-Server, QR
src/renderer/    Oberfläche & Audio: engine.js, deck-worklet.js, analyzer.js, app.js, midi.js
src/data/        repertoire.csv – kuratierte Hits 1976–2026 (Rolle, Energie, Mitsingen)
test/            Simulationen ohne Audio-Hardware (npm test)
docs/            Architektur, MIDI-Belegung, Anleitungen, Changelog
scripts/         Start-Skript macOS (Windows: start.bat im Hauptordner)
.claude/skills/  profi-dj – Fachwissen eines Profi-DJs für Entwicklung und KI-Entscheidungen
```
So funktioniert es (verständlich): [docs/SO-FUNKTIONIERT-ES.md](docs/SO-FUNKTIONIERT-ES.md) · Handy-Fernbedienung: [docs/FERNBEDIENUNG.md](docs/FERNBEDIENUNG.md) · Details: [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md) · Controller: [docs/MIDI-DDJ-ERGO.md](docs/MIDI-DDJ-ERGO.md) · Änderungen: [docs/CHANGELOG.md](docs/CHANGELOG.md)

## Hinweise
Nur DRM-freie Dateien (MP3, M4A, WAV, FLAC, AIFF). Öffentliche Wiedergabe kann GEMA-pflichtig sein.
