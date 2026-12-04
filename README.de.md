<p align="center"><img src="src/renderer/img/mascot.svg" width="170" alt="LazyDJ-Maskottchen – ein entspanntes Faultier mit Kopfhörern auf einer Schallplatte"></p>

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
| **Genre & Ära** | Genre-Chips plus ÄRA-Schieber (Jahrzehnte von–bis): bevorzugen (3 von 4 Songs) oder „nur“, kombinierbar – z. B. Rock aus den 80ern |
| **Hilfe beim manuellen Mixen** | 💡 Vorschläge neben der Bibliothek: was zum laufenden Song passt – bewertet wie der Automix (Party-Zeit, Publikum, Tempo, Tonart, Genre, Tanzfläche); Doppelklick lädt, 🎧 hört im Kopfhörer vor |
| **Decks** | Keylock, Loops, Hot Cues (über das Pult), Quantize, Sync, Vorhören auf Kopfhörer (4-Kanal-Pulte), Fader wie am Mischpult |
| **Bibliothek** | schneller Import mit Fortschritt (iCloud-sicher), Albumcover (aus Datei oder Deezer), Platzhalter-Tags wie „Track 01“ aus dem Dateinamen repariert, Durchsuchen-Baum (Ordner wie importiert, Jahrzehnt → Jahr, Genre → Jahrzehnt, Interpreten, Alben, zuletzt hinzugefügt, nie gespielt), Titel/Interpret/Jahr/Genre bearbeiten (Rechtsklick oder F2, Datei bleibt unverändert), Songs entfernen/wiederherstellen, stündliche Sicherung |
| **Analyse** | BPM, Beatgrid, Tonart (Camelot), Energie, Intro/Outro, Refrain und Gesang – im Hintergrund |
| **Automix-Ansicht** | Cover-Band im Vollbild (🖼 neben AUTOMIX): gespielte, laufende und nächste Albumcover – das Band wandert bei jedem Übergang von rechts nach links; ideal für den Beamer |
| **Playlists** | eigene Playlists in der Seitenleiste (Rechtsklick oder Drag & Drop); in Reihenfolge in die Automix-Liste übernehmen oder den Automix nur daraus wählen lassen |
| **Tanzflächen-Sensor** | optionale Webcam (experimentell): misst, wie voll und aktiv die Tanzfläche ist, zeigt witzige Stimmungs-Meldungen mit Tendenz („Gähnende Leere“ … „Die Hütte brennt! 🔥“), groß und animiert in der Automix-Ansicht; kann den Automix bevorzugen lassen, was heute ankommt, und früher wechseln, wenn die Fläche leer läuft |
| **Sprachen** | Deutsch und Englisch, folgt der Systemsprache, jederzeit umschaltbar (Knopf neben dem Logo) |

Läuft unter **Windows 10/11** und **macOS**. Kein Abo, keine Cloud – die Musik bleibt auf deinem Rechner.

## Screenshots
**Mixer mitten in einem Automix-Übergang** – Crossfader und EQs bewegen sich von selbst (grün), Cover in der Bibliothek, Genre-Chips und oben die Tanzflächen-Stimmung:

![LazyDJ-Hauptfenster während eines Automix-Übergangs](docs/screenshots/main-de.svg)

**Automix-Ansicht** (🖼 neben AUTOMIX) – das Cover-Band wandert beim Übergang von rechts nach links; der Tanzflächen-Sensor meldet „Die Hütte brennt!“:

![LazyDJ-Automix-Ansicht mit Cover-Band und Tanzflächen-Stimmung](docs/screenshots/automix-de.svg)

<sub>Aus dem echten HTML/CSS der App mit Beispieldaten erzeugt (`node docs/screenshots/make.js`).</sub>

## Gäste-Wünsche & DJ-Fernbedienung
Zwei kleine Webseiten, die LazyDJ im **lokalen WLAN** bereitstellt – keine App-Installation, keine Cloud, kein Konto. Gäste und du scannen einfach einen QR-Code.

<p align="center">
  <img src="docs/screenshots/guest-de.svg" width="320" alt="Gäste-Seite auf dem Handy: läuft gerade, passt gerade, suchen und wünschen">
  &nbsp;&nbsp;
  <img src="docs/screenshots/remote-de.svg" width="320" alt="DJ-Fernbedienung auf dem Handy: nächster Song, Übergang jetzt, Übergangsstil, Genre, beide Decks">
</p>
<p align="center"><sub><b>Links:</b> Gäste-Seite · <b>Rechts:</b> DJ-Fernbedienung (aus dem echten CSS und den Texten der Seiten erzeugt, <code>node docs/screenshots/make-phones.js</code>)</sub></p>

**📱 Gäste-Wünsche** – *📱 Wünsche → Wunschsystem starten → QR groß anzeigen*
- Gäste sehen, **was gerade läuft und was als Nächstes kommt**, eine Liste **„🔥 Passt gerade“** (Songs aus deiner Bibliothek, die zum laufenden Song und zur Stimmung passen) und können **deine ganze Bibliothek durchsuchen**.
- Ein Tipp auf **Wünschen** schickt den Wunsch – auf Wunsch mit Namen. Wünschen sich mehrere denselben Song, zählen die Stimmen zusammen und er rückt nach vorn.
- Mit **„Wünsche automatisch einplanen“** setzt der Automix jeden Wunsch an eine Stelle, an der Tempo, Tonart und Energie passen – kein harter Bruch. Ohne Haken entscheidest du in der Wunschliste (✓ einplanen · ⏭ als Nächstes · ✕ verwerfen).
- Ein eingetragener **Anlass** (z. B. *„40 Jahre Abi – Jahrgang 1986“*) erscheint als Überschrift. Die Seite folgt der Handysprache (Deutsch/Englisch).
- Fair und sicher: höchstens **3 Wünsche pro Gerät in 15 Minuten**, alle Eingaben werden geprüft, Namen nur für die laufende Sitzung gespeichert.

**🎛 DJ-Fernbedienung** – *📱 Wünsche → 🎛 DJ-Fernbedienung*, mit dem **eigenen** Handy scannen und als Lesezeichen speichern
- **🎛 Jetzt:** beide Decks live (Titel, Fortschritt, BPM, Restzeit), nächster Übergang mit Countdown, großes **⏭ Übergang jetzt**, **Stil des nächsten Übergangs** (Auto, Blend 16/32, Filter, Riser, Drop, Echo-Out, Cut), **Genre** (tippen = bevorzugen, halten = nur), Play/Pause, Echo-Out, Bass weg, Filter je Deck, Crossfader und Master, Automix an/aus.
- **🔁 Liste:** Songs hochschieben, streichen oder ⛔ nie wieder automatisch. **🔎 Suchen:** ganze Bibliothek → ⏭ als Nächstes oder ＋ ans Ende. **📱 Wünsche:** annehmen, vorziehen oder verwerfen (Zahl zeigt offene Wünsche).
- Fasst du einen Live-Regler an, übernimmst du einen laufenden Übergang ohne Sprung an der aktuellen Stelle.
- Der Link enthält einen **geheimen Schlüssel** – diesen QR-Code nicht Gästen zeigen. Nach 20 Fehlversuchen wird ein Gerät 10 Minuten gesperrt. Mehr: [docs/FERNBEDIENUNG.md](docs/FERNBEDIENUNG.md).

---

## Schnellstart

### Herunterladen
- **Neueste Version als ZIP:** auf dieser Seite oben den grünen Knopf **Code** → **Download ZIP**,
  oder unter **[Releases](../../releases)** bzw. **[Tags](../../tags)** bei der neuesten Version *Source code (zip)* herunterladen.
- **Oder mit Git:** `git clone https://github.com/spyderglider67/lazydj.git`

In der ZIP steckt der Ordner `lazydj-main` (bzw. `lazydj-0.21.2` o. ä.) – der Name spielt keine Rolle.

### Windows
1. **Node.js LTS** von <https://nodejs.org> installieren (einmalig).
2. Die heruntergeladene ZIP entpacken (Rechtsklick → *Alle extrahieren*) – nicht direkt aus der ZIP starten.
3. Im entpackten Ordner **`start.bat`** doppelklicken. Beim ersten Start wird Electron geladen (1–3 Minuten).

Schritt für Schritt mit Problemlösungen: [docs/LIESMICH-WINDOWS.txt](docs/LIESMICH-WINDOWS.txt)

### macOS
1. **Node.js LTS** von <https://nodejs.org> installieren (einmalig).
2. Die heruntergeladene ZIP entpacken (Doppelklick im Finder).
3. Im entpackten Ordner **`start.command`** doppelklicken. Beim ersten Start wird Electron geladen (1–3 Minuten).
4. Meldet macOS, die Datei „kann nicht geöffnet werden“ (sie kommt aus dem Internet und ist nicht signiert):
   **Systemeinstellungen → Datenschutz & Sicherheit** → nach unten scrollen → **Dennoch öffnen** bei `start.command`
   (bei älterem macOS: Rechtsklick → *Öffnen*). Nur einmal nötig.
   Alternativ im Terminal: mit `cd` in den Ordner wechseln, dann `npm install && npm start`.
5. **DJ-Pult mit Kopfhörer (z. B. DDJ-ERGO):** zeigt das Setup „Gerät hat 2 Ausgangskanäle“, im Programm *Audio-MIDI-Setup* das Pult wählen → *Lautsprecher konfigurieren …* → *Quadrophonie* → LazyDJ neu starten. Sonst bleibt das Vorhören im Kopfhörer stumm.

### Aus dem Quellcode (Entwickler)
```bash
git clone https://github.com/spyderglider67/lazydj.git lazydj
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

📖 **[Bedienungsanleitung](docs/BEDIENUNGSANLEITUNG.md)** – alle Funktionen, Tastenkürzel, Party-Checkliste, Problemlösungen.

Mehr: [So funktioniert es](docs/SO-FUNKTIONIERT-ES.md) · [Fernbedienung](docs/FERNBEDIENUNG.md) · [DDJ-ERGO-Belegung](docs/MIDI-DDJ-ERGO.md) ·
[Architektur](docs/ARCHITEKTUR.md) · [Änderungen](docs/CHANGELOG.md) · [Versionierung](docs/VERSIONIERUNG.md)

---

## So funktioniert es – Architektur für Neugierige

LazyDJ ist eine schlichte **Electron**-App: kein Framework, kein Bundler, keine npm-Pakete zur Laufzeit. Zwei Prozesse sprechen über eine schmale, freigegebene IPC-Brücke.

```mermaid
flowchart LR
  subgraph MAIN["Hauptprozess · Node.js (src/main)"]
    direction TB
    M[main.js<br/>Fenster, Dialoge, IPC-Freigaben,<br/>library.json + stündliche Sicherung]
    IMP[importer.js<br/>Ordner-Scan asynchron,<br/>Tag-Leser im Thread]
    TAG[tags.js · cover.js<br/>ID3 · MP4 · FLAC · Vorbis · RIFF]
    POP[popularity.js<br/>Deezer-Suche · gedrosselt]
    GS[guest-server.js · dj-remote.js<br/>HTTP + SSE, nur lokales WLAN]
    QR[qr.js]
  end
  subgraph REN["Oberfläche · Chromium (src/renderer)"]
    direction TB
    APP[app.js<br/>Bibliothek · Automix-Gehirn ·<br/>Wünsche · Set-Protokoll]
    ENG[engine.js<br/>2 Decks · Mixer · FX ·<br/>Übergangs-Planer]
    WL[deck-worklet.js<br/>AudioWorklet · WSOLA-Keylock]
    AN[analyzer.js<br/>Web Worker · BPM · Tonart · Struktur]
    MIDI[midi.js<br/>Web MIDI · Belegung · Soft-Takeover]
    UI[i18n.js · amview.js · playlists.js · browse.js · suggest.js · floor.js]
  end
  PHONE1([Handys der Gäste]) -- QR / HTTP --> GS
  PHONE2([Handy des DJs]) -- geheimer Link / SSE --> GS
  CTRL([DJ-Pult]) -- MIDI --> MIDI
  CAM([Webcam · optional]) -- 160×90 Graustufen, lokal --> UI
  DZ[(Deezer-API)] -. nur Interpret + Titel .- POP
  M <-->|preload.js · contextBridge| APP
  APP --> ENG --> WL --> OUT([Audio-Ausgang · 2 oder 4 Kanäle])
  APP <--> AN
  MIDI --> ENG
```

| Modul | Aufgabe |
|---|---|
| `main.js` | Fenster, Dateidialoge, einziger Ort mit Festplattenzugriff; speichert `library.json` (+ stündliche Sicherung) und Set-Protokolle |
| `preload.js` | `contextBridge` → `window.api`: feste Befehlsliste, sonst erreicht nichts Node |
| `importer.js` | Ordner-Scan ohne Blockieren, mit Fortschritt/Abbrechen; Tags im `worker_thread` mit Zeitlimit pro Datei (iCloud-sicher) |
| `tags.js`, `cover.js` | eigene Leser für ID3v1/v2.2–2.4, MP4/M4A-Atome, FLAC/OGG-Vorbis, WAV/AIFF; eingebettete Cover; Platzhalter-Reparatur |
| `popularity.js` | optionale Deezer-Suche (Bekanntheit, Album-Genre, Cover-Adresse), gedrosselt und zwischengespeichert |
| `guest-server.js`, `dj-remote*.js` | kleiner HTTP-Server für Gäste-Wunschseite und DJ-Fernbedienung (Schlüssel, Limits, Sperre, SSE-Status) |
| `analyzer.js` | Web Worker: dekodieren → Mono 11 kHz → Onset-Hüllkurve → Kammfilter-BPM, Beatgrid, Downbeat, Phrasen; FFT-Chroma → Krumhansl-Tonart → Camelot; pro Takt Bass/Gesang/Wiederholung |
| `engine.js` | Web-Audio-Kette je Deck (Gain → 3-Band-EQ → Filter → Automix-Gain → Fader → Crossfader → Master → Limiter), Echo-Send, Kopfhörer-Bus; plant Übergänge als **AudioParam-Automation** und zeichnet sie auf (`trackParam`), damit die Oberfläche sie zeigen kann |
| `deck-worklet.js` | der Player: AudioWorklet mit WSOLA-Time-Stretching; Position ist eine reine Funktion der Zeit `p(t) = off + (t − t0) · rate`, gefaltet in Loops |
| `app.js` | Bibliothek, Sortieren/Suchen, **Automix-Gehirn** (`djScore`, `pickNext`, Mix-Punkte, Spielzeit-Fenster), Wünsche mit Veto, Set-Protokoll, Setup |
| `midi.js` | Web MIDI, DDJ-ERGO-Belegung, MIDI-Learn, LEDs, Soft-Takeover nach Automix-Bewegungen |
| `i18n.js` | deutsche Quelltexte, Englisch per Wörterbuch + Muster, Live-Übersetzung im DOM (MutationObserver) |
| `amview.js`, `playlists.js` | Cover-Band im Vollbild, Cover-Zwischenspeicher; Playlists und „Automix nur aus Playlist“ |
| `suggest.js` | 💡 Vorschläge: `rankNext(…, { suggest: true })` aus app.js (gleiche Bewertung wie der Automix, ohne Zufall, mit Tanzfläche), Vorhören über den Kopfhörer-Bus |
| `browse.js` | Durchsuchen-Baum: Ordner (gemeinsamer Anfang zusammengezogen), Jahrzehnt/Jahr, Genre/Jahrzehnt, Interpreten/Alben A–Z, intelligente Listen; Knoten-ID → Filter der Bibliothek |
| `floor.js` | Tanzflächen-Sensor: Bilddifferenz auf 160×90 Graustufen (Gesamthelligkeit herausgerechnet, Strobo-Bilder verworfen) → Aktivität + 8×5-Belegung → Wert 0–100; träge Stimmungsstufen mit Hysterese; Wert pro Song; optional Lernen je Genre/Jahrzehnt und früher Ausstieg |

**Ein Übergang, Schritt für Schritt:** `autoTick()` (≈5×/s) → `pickNext()` bewertet die Kandidaten (Bekanntheit, Ziel-Energie der
Abendphase, Tempo-/Tonart-Abstand, Ära, Genre, Playlist, Abwechslung; schließt Gespieltes und andere Versionen aus) → `planTransition()`
wählt Ausstiegstakt (Phrasengrenze im Spielzeit-Fenster, nach dem Refrain), Einstiegstakt (Bass-Einsatz trifft den Bass-Swap) und Art
(Blend 8/16/32, Filter, Riser, Drop, Echo, Cut) → `commitMix()` plant jede Fader-/EQ-/Filterbewegung sample-genau → eine Phasenkorrektur
hält beide Decks im Takt → `finishMix()` stoppt das alte Deck. Kein Timer steuert dabei den Ton.

**Daten:** alles im App-Datenordner – `library.json` (Analyse, Tags, Bekanntheit, Markierungen), `covers/` (JPEGs mit 320 px),
`set-protokolle/` (CSV je Abend), `dj-token`; Oberflächen-Einstellungen im `localStorage`. Musikdateien werden nur gelesen, nie verändert.

**Tests:** `npm test` startet über 20 reine Node-Simulationen mit nachgebautem Web Audio/DOM: Analyse-Genauigkeit an synthetischen Songs,
Keylock-Tonhöhe, Übergangs-Automation, Loops, ganze Automix-Abende in Sekunden, MIDI, Server, Übersetzungs-Abdeckung, Import, Cover.

Verständliche Fassung: [docs/SO-FUNKTIONIERT-ES.md](docs/SO-FUNKTIONIERT-ES.md) · Details: [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md)

## Stand & nächste Schritte
**Aktuelle stabile Version:** siehe neuester Tag (`git tag`) und [docs/CHANGELOG.md](docs/CHANGELOG.md) (englisch: [CHANGELOG.md](CHANGELOG.md)) · [Releases](https://github.com/spyderglider67/lazydj/releases).
Im Einsatz mit einer Bibliothek von rund 10.000 Songs auf macOS und Windows; erster echter Einsatz: ein Abi-Jubiläum 2026.

| Als Nächstes | |
|---|---|
| **Beatgrid-Korrektur** | halbes/doppeltes Tempo und verschobene „Eins“ von Hand korrigieren (½, ×2, Raster schieben, „Eins hier“) – wichtigste Lücke |
| **Effekt-Reihe** | Echo, Reverb, Flanger, Bitcrusher, Trans-Gate, Brake – unter der Loop-Reihe, mit MIX-Regler |
| **Andere Pulte** | Belegung exportieren/importieren, kurzer Pult-Assistent, fertige Belegungen für verbreitete Modelle (heute: MIDI-Learn mit jedem MIDI-Pult) |

**Ideen:** Club-Profil für House/Techno (lange Blends, BPM-Blöcke), Phasen-Planer mit Uhrzeiten (Empfang, Essen, Reden, Party),
Daumen hoch/runter von Gästen und auf der Fernbedienung, Mikrofon-Ducking, Set-Aufnahme, Tastaturkürzel, fehlende Titel von
Sampler-CDs ohne Tags über Deezer-Titellisten ergänzen, doppelte Dateien zusammenführen.

**Neu dazugekommen:** Tanzflächen-Sensor (experimentell – bitte auf einer echten Party testen: Kamerawinkel, Partylicht, Kalibrierung).

**Noch am echten Gerät zu testen:** DDJ-ERGO (Jogwheels, LEDs, Vorhören), Wunschsystem mit vielen Handys im WLAN der Location
(Client-Isolation → eigener Router/Hotspot), DJ-Fernbedienung auf dem Handy, lange Automix-Läufe mit Auswertung des Set-Protokolls.

Vollständige Liste: [docs/OFFENE-PUNKTE.md](docs/OFFENE-PUNKTE.md) · Projektstand: [docs/PROJEKTSTAND.md](docs/PROJEKTSTAND.md)

---

## Datenschutz & Netzwerk
- Alles läuft lokal. Der Wunsch-Server lauscht nur im lokalen WLAN und nur, wenn du ihn startest.
- Gästenamen bleiben nur im Speicher der laufenden Sitzung.
- Die optionale Tanzflächen-Kamera läuft nur nach Einschalten (roter Punkt oben); sie wertet 160×90 Graustufen lokal aus, speichert und sendet keine Bilder und erkennt keine Gesichter oder Personen. Gäste bitte informieren (z. B. kleines Schild).
- Die optionale Bekanntheits-/Genre-Abfrage sendet **nur Interpret und Titel** an die öffentliche Deezer-Suche
  (kostenlos, nicht-kommerziell – bei kommerzieller Nutzung die Bedingungen von Deezer prüfen).
- Öffentliches Abspielen von Musik kann GEMA-pflichtig sein – mit Veranstalter bzw. Location klären.

## Entwicklung
`npm test` vor jedem Commit. Kommentare, interne Doku und Commits sind deutsch; Oberflächentexte stehen deutsch im Code
und werden in `src/renderer/i18n.js` übersetzt (der Test `test/sprache.test.js` meldet fehlende Übersetzungen).
Regeln für die Weiterentwicklung mit Claude: [CLAUDE.md](CLAUDE.md). Projektstruktur: siehe [README.md](README.md#project-structure).
