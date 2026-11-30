# LazyDJ

**Eine DJ-App für den Rechner, die die Party für dich spielt – und die du jederzeit übernehmen kannst.**
Zwei Decks, ein Automix, der den nächsten Song wie ein echter DJ auswählt, phrasengenaue Beatmatch-Übergänge,
Gäste-Wünsche per QR-Code, Handy-Fernbedienung für den DJ und Unterstützung für den Pioneer DDJ-ERGO.

🇬🇧 [English → README.md](README.md)

| | |
|---|---|
| **Automix** | wählt Songs nach Stimmung, Abendverlauf (Warm-up → Peak), Bekanntheit, Tempo, Tonart, Ära und Genre; nie zwei Versionen desselben Songs; nur Originalversionen |
| **Übergänge** | Beatmatch-Blends (8/16/32 Takte) mit Bass-Swap, Filter-Blend, Riser, Drop-Mix, Echo-Out, Cut – je nach Situation; Ausstieg nach dem Refrain, Einstieg dort, wo der Bass einsetzt |
| **Sichtbarer Automix** | Crossfader, EQ und Filter bewegen sich mit; Anfassen übernimmt ohne Pegelsprung |
| **Gäste** | QR-Code scannen, Bibliothek durchsuchen, Songs wünschen – automatisch eingeplant, mit deinem Veto |
| **DJ-Fernbedienung** | alles vom Handy (nächster Song, Übergang jetzt, Übergangsstil, Genre, Crossfader, Filter) |
| **Decks** | Keylock, Loops, 8 Hot Cues, Quantize, Sync, Vorhören auf Kopfhörer (4-Kanal-Pulte) |
| **Analyse** | BPM, Beatgrid, Tonart (Camelot), Energie, Intro/Outro, Refrain und Gesang – im Hintergrund |
| **Automix-Ansicht** | Cover-Band im Vollbild (🖼 neben AUTOMIX): gespielte, laufende und nächste Albumcover – das Band wandert bei jedem Übergang von rechts nach links; ideal für den Beamer |
| **Playlists** | eigene Playlists in der Seitenleiste (Rechtsklick oder Drag & Drop); in Reihenfolge in die Automix-Liste übernehmen oder den Automix nur daraus wählen lassen |
| **Sprachen** | Deutsch und Englisch, folgt der Systemsprache, jederzeit umschaltbar (Knopf neben dem Logo) |

Läuft unter **Windows 10/11** und **macOS**. Kein Abo, keine Cloud – die Musik bleibt auf deinem Rechner.

---

## Schnellstart

### Windows
1. **Node.js LTS** von <https://nodejs.org> installieren (einmalig).
2. LazyDJ-Ordner entpacken (Rechtsklick → *Alle extrahieren*) – nicht direkt aus der ZIP starten.
3. **`start.bat`** doppelklicken. Beim ersten Start wird Electron geladen (1–3 Minuten).

Schritt für Schritt mit Problemlösungen: [docs/LIESMICH-WINDOWS.txt](docs/LIESMICH-WINDOWS.txt)

### macOS
1. **Node.js LTS** von <https://nodejs.org> installieren (einmalig).
2. Im Finder **`start.command`** doppelklicken (falls macOS blockiert: Rechtsklick → *Öffnen*).
   Oder im Terminal: `npm install && npm start`.

### Aus dem Quellcode (Entwickler)
```bash
git clone <repository-url> lazydj
cd lazydj
npm install
npm start        # App starten
npm test         # alle Simulationen (ohne Audio-Hardware)
npm run dist     # macOS-.dmg bauen   ·   npm run dist:win → Windows-Installer
```

---

## Erste Schritte
1. **Musik importieren:** *🎵 Bibliothek* → **＋ Ordner** (mit Unterordnern). Die Analyse läuft im Hintergrund (Fortschritt oben).
   Nur DRM-freie Dateien (MP3, M4A, WAV, FLAC, OGG, AIFF); Apple-Music-Dateien (.m4p) sind kopiergeschützt und werden übersprungen.
2. **Audio:** *⚙ Setup* → Ausgabegerät wählen; bei 4-Kanal-Pulten (z. B. DDJ-ERGO) *4-Kanal-Modus* für das Vorhören.
3. **Bekanntheit & Genre (optional, empfohlen):** *⚙ Setup → Songauswahl* → *Bekanntheit & Genre abrufen (Deezer)*.
   Ca. 20–30 Minuten für 10.000 Songs, einmalig Internet nötig. Danach spielt der Automix zur Hauptzeit bekannte Hits.
4. **Stimmung** oben einstellen (Abendverlauf, Party durchgehend, Peak-Time, Entspannt) und unter *📱 Wünsche* den typischen **Jahrgang** des Publikums eintragen.
5. **AUTOMIX** drücken. **Genre-Chip** antippen = bevorzugen (ca. 3 von 4 Songs), gedrückt halten/Rechtsklick = nur dieses Genre.
6. **📱 Wünsche:** *Wunschsystem starten*, QR-Code zeigen; Gäste im selben WLAN. Optional einen Anlass eintragen (z. B. „40 Jahre Abi“) – er erscheint als Überschrift auf der Gäste-Seite.
7. **🎛 DJ-Fernbedienung:** nach dem Start des Wunschsystems öffnen und den QR-Code nur mit dem **eigenen** Handy scannen.

Mehr: [So funktioniert es](docs/SO-FUNKTIONIERT-ES.md) · [Fernbedienung](docs/FERNBEDIENUNG.md) · [DDJ-ERGO-Belegung](docs/MIDI-DDJ-ERGO.md) ·
[Architektur](docs/ARCHITEKTUR.md) · [Änderungen](docs/CHANGELOG.md) · [Versionierung](docs/VERSIONIERUNG.md)

---

## Datenschutz & Netzwerk
- Alles läuft lokal. Der Wunsch-Server lauscht nur im lokalen WLAN und nur, wenn du ihn startest.
- Gästenamen bleiben nur im Speicher der laufenden Sitzung.
- Die optionale Bekanntheits-/Genre-Abfrage sendet **nur Interpret und Titel** an die öffentliche Deezer-Suche
  (kostenlos, nicht-kommerziell – bei kommerzieller Nutzung die Bedingungen von Deezer prüfen).
- Öffentliches Abspielen von Musik kann GEMA-pflichtig sein – mit Veranstalter bzw. Location klären.

## Entwicklung
`npm test` vor jedem Commit. Kommentare, interne Doku und Commits sind deutsch; Oberflächentexte stehen deutsch im Code
und werden in `src/renderer/i18n.js` übersetzt (der Test `test/sprache.test.js` meldet fehlende Übersetzungen).
Regeln für die Weiterentwicklung mit Claude: [CLAUDE.md](CLAUDE.md). Projektstruktur: siehe [README.md](README.md#project-structure).
