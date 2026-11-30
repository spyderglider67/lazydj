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
| **Decks** | Keylock, Loops, Hot Cues (über das Pult), Quantize, Sync, Vorhören auf Kopfhörer (4-Kanal-Pulte), Fader wie am Mischpult |
| **Bibliothek** | schneller Import mit Fortschritt (iCloud-sicher), Albumcover (aus Datei oder Deezer), Platzhalter-Tags wie „Track 01“ aus dem Dateinamen repariert, Songs entfernen/wiederherstellen, stündliche Sicherung |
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
3. **Bekanntheit & Genre (optional, empfohlen):** *⚙ Setup → Bibliothek & Online-Daten* → *Bekanntheit & Genre abrufen (Deezer)*.
   Ca. 20–30 Minuten für 10.000 Songs, einmalig Internet nötig. Danach spielt der Automix zur Hauptzeit bekannte Hits.
4. **Stimmung** oben einstellen (Abendverlauf, Party durchgehend, Peak-Time, Entspannt) und unter *📱 Wünsche* den typischen **Jahrgang** des Publikums eintragen.
5. **AUTOMIX** drücken. **Genre-Chip** antippen = bevorzugen (ca. 3 von 4 Songs), gedrückt halten/Rechtsklick = nur dieses Genre.
6. **📱 Wünsche:** *Wunschsystem starten*, QR-Code zeigen; Gäste im selben WLAN. Optional einen Anlass eintragen (z. B. „40 Jahre Abi“) – er erscheint als Überschrift auf der Gäste-Seite.
7. **🎛 DJ-Fernbedienung:** nach dem Start des Wunschsystems öffnen und den QR-Code nur mit dem **eigenen** Handy scannen.

Mehr: [So funktioniert es](docs/SO-FUNKTIONIERT-ES.md) · [Fernbedienung](docs/FERNBEDIENUNG.md) · [DDJ-ERGO-Belegung](docs/MIDI-DDJ-ERGO.md) ·
[Architektur](docs/ARCHITEKTUR.md) · [Änderungen](docs/CHANGELOG.md) · [Versionierung](docs/VERSIONIERUNG.md)

---

## So funktioniert es (kurz)
1. **Analyse** – jeder Song wird im Hintergrund dekodiert und untersucht: Tempo und Beatgrid (Onset-Kammfilter), Downbeat und
   8-Takt-Phrasen, Tonart (FFT → Tonstufen-Profil → Camelot-Code), Energie, Intro/Outro und pro Takt Bass, Gesang und Wiederholungen (Refrains).
   Tags und Cover kommen aus den Dateien; Bekanntheit und Album-Genre auf Wunsch einmalig von Deezer.
2. **Songauswahl** – etwa fünfmal pro Sekunde bewertet der Automix alle Kandidaten: Bekanntheit (zur Hauptzeit nur Hits, die größten
   Knaller aufheben), Ziel-Energie der Abendphase, Tempo- und Tonart-Passung, Blöcke nach Ära, Mitsing-Momente, Atempausen, Abwechslung und
   gewähltes Genre bzw. Playlist. Bereits gespielte Songs und andere Versionen davon (Remix, Maxi, Live …) sind ausgeschlossen.
3. **Mix-Punkte** – Ausstieg im Spielzeit-Fenster (Hauptzeit ca. 2:15–3:15) an einer Phrasengrenze, gern nach dem Refrain; Einstieg so,
   dass der Bass des neuen Songs genau beim Bass-Swap einsetzt. Gesang über Gesang wird vermieden.
4. **Übergang** – Blend 8/16/32 Takte, Filter-Blend, Riser, Drop-Mix, Cut oder Echo-Out, abwechslungsreich (nie dreimal dasselbe).
   Alle Fader-, EQ- und Filterbewegungen sind sample-genaue Web-Audio-Zeitpläne; die App zeichnet sie auf und zeigt sie live an.
5. **Wiedergabe** – AudioWorklet-Player mit WSOLA-Time-Stretching (Keylock). Die Position ist eine reine Funktion der Zeit – Engine,
   Player, Loops und Hot Cues sind dadurch immer synchron.

Ausführlich: [docs/SO-FUNKTIONIERT-ES.md](docs/SO-FUNKTIONIERT-ES.md)

## Stand & nächste Schritte
**Aktuelle stabile Version:** siehe neuester Tag (`git tag`) und [docs/CHANGELOG.md](docs/CHANGELOG.md).
Im Einsatz mit einer Bibliothek von rund 10.000 Songs auf macOS und Windows; erster echter Einsatz: ein Abi-Jubiläum 2026.

| Als Nächstes | |
|---|---|
| **Beatgrid-Korrektur** | halbes/doppeltes Tempo und verschobene „Eins“ von Hand korrigieren (½, ×2, Raster schieben, „Eins hier“) – wichtigste Lücke |
| **Effekt-Reihe** | Echo, Reverb, Flanger, Bitcrusher, Trans-Gate, Brake – unter der Loop-Reihe, mit MIX-Regler |
| **Andere Pulte** | Belegung exportieren/importieren, kurzer Pult-Assistent, fertige Belegungen für verbreitete Modelle (heute: MIDI-Learn mit jedem MIDI-Pult) |
| **Tanzflächen-Sensor** | optionale Webcam misst, wie voll und aktiv die Tanzfläche ist (lokal, keine Bilder gespeichert) – der Automix reagiert und lernt |

**Ideen:** Club-Profil für House/Techno (lange Blends, BPM-Blöcke), Phasen-Planer mit Uhrzeiten (Empfang, Essen, Reden, Party),
Daumen hoch/runter von Gästen und auf der Fernbedienung, Mikrofon-Ducking, Set-Aufnahme, Tastaturkürzel, fehlende Titel von
Sampler-CDs ohne Tags über Deezer-Titellisten ergänzen, doppelte Dateien zusammenführen.

**Noch am echten Gerät zu testen:** DDJ-ERGO (Jogwheels, LEDs, Vorhören), Wunschsystem mit vielen Handys im WLAN der Location
(Client-Isolation → eigener Router/Hotspot), DJ-Fernbedienung auf dem Handy, lange Automix-Läufe mit Auswertung des Set-Protokolls.

Vollständige Liste: [docs/OFFENE-PUNKTE.md](docs/OFFENE-PUNKTE.md) · Projektstand: [docs/PROJEKTSTAND.md](docs/PROJEKTSTAND.md)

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
