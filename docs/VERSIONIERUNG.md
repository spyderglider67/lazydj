# Versionierung

Abi-DJ wird lokal mit **Git** versioniert (Ordner `~/Desktop/abi-dj-app`). Jede funktionierende Version ist dauerhaft gesichert.

## Regeln
| Was | Wo |
|---|---|
| **Stabile, getestete Version** | Zweig `main` + Tag `vX.Y.Z` (z. B. `v0.11.0`) |
| **Neue Funktion / Experiment** | eigener Zweig `feature/<name>` (z. B. `feature/automix-sichtbar`) |
| **Übernahme nach `main`** | erst wenn `npm test` grün ist **und** der Nutzer die Version auf Windows getestet und freigegeben hat |
| **Windows-Paket** | wird aus einem Tag gebaut: `Abi-DJ-Windows-vX.Y.Z.zip` |

Versionsnummern: `0.MINOR.PATCH` – neue Funktionen erhöhen MINOR (0.12.0), reine Fehlerbehebungen PATCH (0.11.1).
Test-Versionen auf Feature-Zweigen tragen den Zusatz `-beta` (z. B. `0.12.0-beta`).

Commit-Nachrichten und Tag-Texte sind seit 30.11.2026 englisch (ältere wurden nachträglich übersetzt; deutsche Fassung im lokalen Zweig `backup-deutsch`).

## Stabile Versionen
| Tag | Datum | Inhalt |
|---|---|---|
| `v0.6.0` | 03.11.2026 | Projektstruktur, Test-Suite, Skill profi-dj |
| `v0.7.0` | 03.11.2026 | Automix-Dramaturgie, Repertoire-Abgleich |
| `v0.11.0` | 29.11.2026 | **Stand nach Windows-Tests:** Fernbedienung, Bekanntheit (Deezer), Hit-Pool, ⭐/⛔, Set-Protokoll, Struktur-Analyse, Mix-Punkte, keine Versionen-Wiederholung, Riser/Drop-Mix, Abwechslung |
| `v0.21.2` | 30.11.2026 | App-Symbol (Faultier) für Mac- und Windows-Builds sowie Dock/Taskleiste |
| `v0.21.3` | 30.11.2026 | Download-Anleitung für GitHub (ZIP, Releases, git clone) |
| `v0.21.4` | 01.12.2026 | macOS-Hinweis „Dennoch öffnen“, echte Clone-Adresse |
| `v0.22.0` | 01.12.2026 | Durchsuchen-Baum, Songs bearbeiten (F2), Genre-„bevorzugen“ repariert (3 von 4), Bedienungsanleitung |
| `v0.22.1` | 01.12.2026 | README: Abschnitt Gäste-Wünsche & DJ-Fernbedienung mit Handy-Screenshots |
| `v0.22.2` | 01.12.2026 | Englisches Changelog, Release-Texte für GitHub |
| `v0.23.0` | 01.12.2026 | 💡 Vorschläge beim manuellen Mixen (inkl. Vorhören), 📅 Ära-Schieber zusammen mit Genre |
| `v0.24.0` | 04.12.2026 | CUE wie am CDJ (Marker, halten = vorhören), Kopfhörer-Diagnose (Quadrophonie-Hinweis, Kanaltest 1–4) |
| `v0.21.1` | 30.11.2026 | README mit Screenshots (EN/DE), Logo-Schriftzug-Farbe korrigiert |
| `v0.21.0` | 30.11.2026 | Faultier-Maskottchen als Logo, Startbild beim App-Start, Logo oben links und in der Automix-Ansicht |
| `v0.20.0` | 30.11.2026 | Tanzflächen-Sensor per Webcam (experimentell, standardmäßig aus): Stimmungs-Meldungen mit Tendenz, große Anzeige mit Emoji-Fontäne in der Automix-Ansicht, Wert pro Song, optional Automix-Reaktion. Sprung von 0.17 auf 0.20 auf Wunsch des Nutzers |
| `v0.17.0` | 30.11.2026 | Eigene Playlists (Seitenleiste, Drag & Drop, Automix nur aus Playlist), Kopieren repariert, README mit Architektur und Stand |
| `v0.16.0` | 30.11.2026 | **LazyDJ:** neuer Name, Deutsch/Englisch, englische Doku, Import mit Fortschritt (iCloud-sicher), Automix-Ansicht mit Cover-Band, Albumcover (Datei/Deezer), Songs entfernen/wiederherstellen, Platzhalter-Tags reparieren, Bibliotheks-Sicherung, Mischpult-Fader, aufgeräumtes Setup |
| `v0.13.0` | 29.11.2026 | Genres (Tags aller Formate + Deezer, Genre-Chips), nur Originalversionen, Automix sichtbar (Crossfader/Regler live, Soft-Takeover), Vorausplanung 6/10/15, Kopfleiste & kompakteres Layout |

## Zurück zu einer stabilen Version (Notfall)
```
cd ~/Desktop/abi-dj-app
git switch main                 # stabile Version
git switch -c rettung v0.11.0   # oder: genau diese Version in einem neuen Zweig
npm start
```
Anschauen, was sich seit einer Version geändert hat: `git log --oneline v0.11.0..HEAD`

Bibliothek und Analyse liegen im App-Datenordner (nicht im Projekt) und bleiben beim Zurückspringen erhalten.
Achtung: Eine neuere Version kann zusätzliche Felder in der Bibliothek speichern – ältere Versionen ignorieren diese.
