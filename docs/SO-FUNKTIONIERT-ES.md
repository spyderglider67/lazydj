# So funktioniert LazyDJ

Verständliche Beschreibung von Aufbau, Arbeitsweise und verwendeten Bibliotheken (Stand v0.20).
Technische Details: [ARCHITEKTUR.md](ARCHITEKTUR.md) · Pult-Belegung: [MIDI-DDJ-ERGO.md](MIDI-DDJ-ERGO.md) · Fernbedienung: [FERNBEDIENUNG.md](FERNBEDIENUNG.md)

## Grundprinzip

LazyDJ ist eine **Electron-App**. Electron bündelt einen eingebauten Chromium-Browser (für Oberfläche und Audio) mit Node.js
(für Dateien und Netzwerk). Dadurch läuft dieselbe App auf macOS und Windows.

Die App besteht aus zwei getrennten Teilen, die über eine schmale, abgesicherte Schnittstelle miteinander sprechen:

```
┌─ Hauptprozess (Node.js) ─ src/main ─────────────────────────┐
│ main.js          Fenster, Dateidialoge, Bibliothek speichern │
│ preload.js       sichere Brücke → window.api                 │
│ tags.js          Tags lesen (MP3, M4A, FLAC, WAV …, Genre)   │
│ popularity.js    Bekanntheit über Deezer abfragen            │
│ guest-server.js  Mini-Webserver im WLAN (Gäste-Wünsche)      │
│ dj-remote*.js    DJ-Fernbedienung (geschützter Link)         │
│ qr.js            QR-Code-Erzeugung                           │
└──────────────────────────────────────────────────────────────┘
              ▲  IPC-Nachrichten (nur freigegebene Befehle)  ▼
┌─ Oberfläche (Chromium) ─ src/renderer ──────────────────────┐
│ i18n.js          Sprache Deutsch/Englisch                    │
│ analyzer.js      Song-Analyse (läuft im Hintergrund-Worker)  │
│ deck-worklet.js  Abspiel-Engine mit Keylock (Audio-Thread)   │
│ engine.js        Decks, Mixer, Effekte, Übergänge planen     │
│ app.js           Oberfläche, Bibliothek, Automix-DJ, Wünsche │
│ midi.js          DJ-Pult (DDJ-ERGO), LEDs, MIDI-Learn        │
│ amview.js        Automix-Ansicht, Cover                       │
│ playlists.js     eigene Playlists                             │
│ floor.js         Tanzflächen-Sensor (optional)                │
└──────────────────────────────────────────────────────────────┘
```

Die Oberfläche darf aus Sicherheitsgründen nicht direkt auf Festplatte oder Netzwerk zugreifen. Sie bittet den Hauptprozess
darum („lies diese Datei“, „frag Deezer“) – und der führt nur fest erlaubte Befehle aus.

Weitere Ordner: `src/data/` (Repertoire mit ca. 190 Party-Hits), `test/` (Simulationen), `docs/` (Dokumentation),
`scripts/` (Start-Skripte), `.claude/skills/profi-dj/` (DJ-Fachwissen für die Weiterentwicklung).

## So funktioniert sie – Schritt für Schritt

### 1. Import und Analyse

Du wählst einen Ordner. Der Hauptprozess listet die Dateien und liest die Tags. In der Oberfläche wird jeder Song dekodiert,
auf Mono und ca. 11 kHz verkleinert und in einem **Hintergrund-Worker** analysiert, damit die Oberfläche flüssig bleibt:

- **Tempo & Beatgrid:** aus den Lautstärke-Anstiegen (Onsets) per Kammfilter → BPM, erster Beat, Downbeat, 8-Takt-Phrasen
- **Tonart:** FFT → Stärke der 12 Tonstufen → Vergleich mit Dur-/Moll-Profilen → Camelot-Code (z. B. `8A` = a-Moll)
- **Energie, Intro und Outro** aus der Lautstärke pro Takt
- **Struktur pro Takt** (Analyse-Version 2): Bass, Gesang (an der Silben-Modulation im Mittenband erkannt) und
  Wiederholung (Refrains) → Bass-Einsatz, Gesangsbeginn, Refrain-Phrasen

Die Ergebnisse landen in `library.json` im App-Datenordner. Optional kommt die **Bekanntheit** jedes Songs von Deezer dazu.

### 2. Abspielen

Jedes Deck ist eine Kette von Audio-Bausteinen der Web-Audio-API:

```
Player (Worklet) → Gain → EQ Low/Mid/High → Filter → Automix-Lautstärke → Kanalfader → Crossfader → Master → Limiter → Lautsprecher
                                         └→ Echo-Send          └→ Kopfhörer-Bus (Vorhören, 4-Kanal-Ausgang)
```

Der Player läuft im **Audio-Thread** (AudioWorklet):

- **Ohne Keylock** rechnet er die Samples einfach schneller oder langsamer aus (Tonhöhe ändert sich mit).
- **Mit Keylock** nutzt er **WSOLA-Time-Stretching**: Er schneidet kurze Audio-Körner und legt sie passend überlappend
  aneinander – das Tempo ändert sich, die Tonhöhe nicht.
- Die Position ist immer eine reine Funktion der Zeit: `Position = Startpunkt + (Zeit − Startzeit) × Tempo`
  (gefaltet in Loops). Deshalb kennen Engine und Player in jedem Moment exakt dieselbe Stelle – auch bei Loops,
  Hot Cues und Scratch.

### 3. Automix – der „DJ im Kopf“

Etwa fünfmal pro Sekunde prüft die App:

1. **Was kommt als Nächstes?** Jeder Kandidat bekommt Punkte nach Bekanntheit (zur Hauptzeit nur Hits, die größten Knaller
   für die Peak-Zeit aufheben), Ziel-Energie der Abendphase, Tempo- und Tonart-Passung, Blöcken nach Ära, Mitsing-Momenten,
   Atempausen, Abwechslung und – falls gewählt – **Genre** (bevorzugt ≈ 3 von 4 Songs oder nur ein Genre;
   Tag-Genre, sonst Repertoire, sonst Deezer-Album-Genre, vereinheitlicht auf 12 Familien). Ausgeschlossen sind bereits gespielte Songs **und andere Versionen davon** (Remix, Maxi,
   Remaster …), ⛔-Songs, Weihnachtslieder usw.
2. **Wo raus, wo rein?** Ausstieg im Spielzeit-Fenster (Hauptzeit 2:15–3:15) an einer Phrasengrenze, gern nach dem Refrain.
   Einstieg so, dass der Bass des neuen Songs genau beim Bass-Swap einsetzt; lange Intros werden übersprungen.
   Gesang über Gesang wird vermieden (kürzer oder Cut).
3. **Wie?** Blend 8/16/32, Filter-Blend, Riser, Drop-Mix, Cut oder Echo-Out – mit Abwechslungsregel
   (nie dreimal dieselbe Art hintereinander).

Steht der Übergang fest, plant die Engine alle Fader-, EQ- und Filterbewegungen als **exakte Zeitpläne im Audio-System**
(AudioParam-Automation). Sie laufen sample-genau ab, nicht über ungenaue Timer. Während eines Blends hält eine
Phasenkorrektur beide Songs im Takt; danach kehrt das Tempo unmerklich zum Original zurück.

**Sichtbar:** Jeder Zeitplan wird mitprotokolliert (Automationsspur). Daraus zeigt die Oberfläche in jedem Bild, wo Crossfader,
EQ- und Filter-Regler gerade „stehen“ (grün leuchtend). Greifst du ein, übernimmt die App genau diesen Stand – der Klang springt nicht.
Pult-Regler ohne Motor holst du per Soft-Takeover ab.

Jeder gespielte Song wird im **Set-Protokoll** festgehalten (Spieldauer, Übergang, Ein-/Ausstieg, Bekanntheit) –
automatisch gesichert und als CSV exportierbar.

### 4. Gäste-Wünsche und Fernbedienung

Ein kleiner Webserver im **lokalen WLAN** liefert zwei Seiten aus:

- **Gäste-Seite** (QR-Code): Suche in deiner Bibliothek, Wünsche, „Passt gerade“-Vorschläge. Max. 3 Wünsche pro Gerät
  in 15 Minuten; Wünsche werden automatisch an passender Stelle eingeplant (mit Veto).
- **DJ-Fernbedienung** (eigener QR-Code, geheimer Schlüssel): Live-Status per Server-Sent Events, nächster Song,
  Übergang jetzt, Übergangsstil, Crossfader, Filter, Echo-Out, Wünsche verwalten. Nach 20 Fehlversuchen wird ein Gerät
  10 Minuten gesperrt.

Alle Eingaben werden geprüft; die Gäste-Seite stellt Texte nur als reinen Text dar. Gästenamen werden nicht dauerhaft
gespeichert.

### 5. Tanzflächen-Sensor (optional, experimentell)

Eine Webcam auf der Tanzfläche liefert 5 Bilder pro Sekunde in 160×90 Graustufen (über `ImageCapture`). Jedes Bild wird mit dem vorigen
verglichen; vorher wird die Helligkeitsänderung des ganzen Bildes (Lichtanlage) abgezogen, Blitz-/Strobo-Bilder werden verworfen. Übrig bleibt
der Anteil bewegter Pixel (Aktivität) und wie viele der 40 Felder belegt sind (Füllgrad) → Wert 0–100, bezogen auf eine Kalibrierung bei leerer Fläche.
Ein träger Mittelwert (ca. 40 s) mit Hysterese steuert sechs Stimmungsstufen mit witzigen Meldungen und Trendpfeil – oben in der Leiste und groß
und animiert in der Automix-Ansicht. Jeder Song bekommt einen Durchschnittswert (Verlauf, Set-Protokoll). Optional lernt der Automix, welche
Genres und Jahrzehnte heute ankommen, und wechselt früher, wenn sich die Fläche deutlich leert. Es wird nichts gespeichert oder gesendet,
es gibt keine Gesichts- oder Personenerkennung.

### 6. DJ-Pult

Über **Web-MIDI** empfängt die App die Nachrichten des Pioneer DDJ-ERGO (Belegung laut Handbuch, Jogwheels in beiden
Formaten), übersetzt sie in App-Funktionen und schickt die LED-Zustände zurück. Jede Funktion lässt sich per
**MIDI-Learn** neu belegen; ein MIDI-Monitor zeigt alle eingehenden Nachrichten.

## Verwendete Bibliotheken

**Zur Laufzeit keine externen Bibliotheken.** Das ist bewusst so: keine Abhängigkeiten, die veralten, Sicherheitslücken
mitbringen oder im Firmennetz nicht ladbar sind.

| Art | Was | Wofür |
|---|---|---|
| **npm-Pakete** (nur Entwicklung) | `electron` 33, `electron-builder` 25 | App-Rahmen bzw. Bauen der .dmg/.exe |
| **Eingebaute Browser-Schnittstellen** | Web Audio API (AudioContext, AudioWorklet, BiquadFilter, Delay, DynamicsCompressor, ChannelMerger/Splitter), Web Workers, Web MIDI, Canvas 2D, EventSource, fetch | Audio, Hintergrund-Analyse, Pult, Wellenformen, Fernbedienung |
| **Eingebaute Node-Module** | `http`, `fs`, `path`, `os`, `crypto` | Wunsch-Server, Dateien, WLAN-Adresse, Geheimschlüssel |
| **Selbst geschrieben** | FFT, BPM- und Tonart-Erkennung, Struktur-Analyse, WSOLA-Keylock, ID3-Tag-Leser, QR-Code-Generator, CSV-Export | statt fremder Bibliotheken |
| **Externer Dienst** (nur auf Knopfdruck) | Deezer-Suche | Bekanntheit der Songs – übertragen werden nur Interpret und Titel; kostenlos, nicht-kommerziell |

## Tests

`npm test` führt alle Simulationen aus – ebenfalls nur mit Node.js, ohne zusätzliche Pakete. Die Tests bilden Audio-System,
Oberfläche und Pult nach und spielen damit stundenlange Automix-Abende in Sekunden durch: Analyse-Genauigkeit,
Keylock-Tonhöhe, Übergänge, Loops und Positionen, Songauswahl, Dramaturgie, Mix-Punkte, Abwechslung, Controller,
Wunsch-Server und Fernbedienung.

## Wichtige Dateien auf einen Blick

| Datei | Inhalt |
|---|---|
| `README.md` | Starten, Testen, Struktur |
| `CLAUDE.md` | Regeln für die Weiterentwicklung mit Claude |
| `docs/PROJEKTSTAND.md` | Übergabe für neue Arbeitssitzungen |
| `docs/OFFENE-PUNKTE.md` | Aufgaben und Ideen |
| `docs/CHANGELOG.md` | Änderungen je Version |
| `docs/LIESMICH-WINDOWS.txt` | Installation unter Windows |
| `src/data/repertoire.csv` | kuratierte Party-Hits mit Rolle, Energie, Mitsing-Faktor |
