# LazyDJ – Bedienungsanleitung

*Stand: v0.23 · English version: [docs/en/USER-GUIDE.md](en/USER-GUIDE.md)*

LazyDJ legt auf, während du feierst: Die App analysiert deine Musik, wählt passende Songs und mischt sie wie ein DJ.
Du kannst jederzeit eingreifen, und deine Gäste können per Handy Wünsche schicken.

**Inhalt**
1. [Der Bildschirm auf einen Blick](#1-der-bildschirm-auf-einen-blick)
2. [In 5 Minuten zur Party](#2-in-5-minuten-zur-party)
3. [Bibliothek](#3-bibliothek)
4. [Automix](#4-automix)
5. [Selbst auflegen: Decks und Mixer](#5-selbst-auflegen-decks-und-mixer)
6. [Playlists](#6-playlists)
7. [Gäste-Wünsche und DJ-Fernbedienung](#7-gäste-wünsche-und-dj-fernbedienung)
8. [Repertoire, Verlauf und Set-Protokoll](#8-repertoire-verlauf-und-set-protokoll)
9. [Tanzflächen-Sensor (experimentell)](#9-tanzflächen-sensor-experimentell)
10. [DJ-Controller (MIDI)](#10-dj-controller-midi)
11. [Setup – alle Einstellungen](#11-setup--alle-einstellungen)
12. [Maus und Tastatur – Kurzübersicht](#12-maus-und-tastatur--kurzübersicht)
13. [Checkliste für den Party-Abend](#13-checkliste-für-den-party-abend)
14. [Probleme und Lösungen](#14-probleme-und-lösungen)

---

## 1. Der Bildschirm auf einen Blick

```
┌ Kopfleiste: Logo · Analyse-Fortschritt · 🎚 Stimmung · GENRE-Chips · ÄRA · 📱 Wünsche · Uhr · MASTER · AUTOMIX · DE/EN ┐
├ Wellenformen Deck A │ Deck B (nebeneinander, Zoom ＋/−)                                                    ┤
├ Deck A                 │ Mixer: Filter A/B · EQ · Fader · Crossfader │                 Deck B               ┤
├ Seitenleiste           │ Hauptbereich (je nach Ansicht)                                                      ┤
│  🎵 Bibliothek          │  Bibliothek: Suche, ＋ Dateien, ＋ Ordner, Songliste mit Covern                     │
│  🔁 Automix             │  Automix: geplante Songs mit Übergang                                              │
│  📱 Wünsche             │  Wünsche: Wunschsystem, QR-Codes, Jahrgang                                         │
│  🕘 Verlauf             │  Verlauf: gespielte Songs, Set-Protokoll                                           │
│  🎯 Repertoire          │  Repertoire: welche Party-Hits fehlen noch?                                        │
│  ⚙ Setup                │  Setup: Audio, Automix, Bibliothek, Sensor, Controller                             │
│  DURCHSUCHEN (Baum)     │                                                                                    │
│  PLAYLISTS              │                                                                                    │
└────────────────────────┴────────────────────────────────────────────────────────────────────────────────────┘
```

- **Grün leuchtende Regler** zeigen, was der Automix gerade bewegt. Fasst du einen Regler an, übernimmst du ihn
  an genau dieser Stellung – der Klang springt nicht.
- Fast jedes Bedienelement hat einen **Tooltip**: Maus kurz darüber halten.
- **Sprache:** Knopf **EN/DE** oben rechts (startet in der Systemsprache).

---

## 2. In 5 Minuten zur Party

1. **Musik importieren:** *🎵 Bibliothek* → **＋ Ordner**. Unterordner werden mitgenommen; die Analyse (Tempo, Beatgrid,
   Tonart, Energie, Intro/Outro, Refrains) läuft im Hintergrund – Fortschritt oben in der Leiste.
2. **Audio-Ausgang:** *⚙ Setup → Audio & Sprache* → Ausgabegerät wählen.
3. **Bekanntheit & Genre holen** (einmalig, Internet nötig): *⚙ Setup → Bibliothek & Online-Daten* →
   **🌐 Bekanntheit & Genre abrufen (Deezer)**. Dauert bei 10.000 Songs ca. 20–30 Minuten.
4. **Publikum einstellen:** unter *📱 Wünsche* den **Jahrgang** (Geburtsjahr) eintragen, oben die **🎚 Stimmung** wählen.
5. **AUTOMIX** drücken – fertig.

---

## 3. Bibliothek

### Importieren
- **＋ Ordner** liest einen Ordner samt Unterordnern ein, **＋ Dateien** einzelne Dateien; Dateien kannst du auch ins Fenster ziehen.
- Ein erneuter Import desselben Ordners liest nur **neue oder geänderte** Dateien – schnell auch bei großen Sammlungen.
- **iCloud:** Dateien, die nur in der Cloud liegen, werden erkannt und gemeldet. Im Finder „Jetzt laden“ wählen und erneut importieren.
- Formate: MP3, M4A/AAC, WAV, FLAC, OGG, AIFF. Kopiergeschützte Apple-Music-Dateien (.m4p) werden übersprungen.

### Durchsuchen (Baum in der Seitenleiste)
Zum Stöbern, wenn du keinen bestimmten Titel suchst:

| Zweig | Inhalt |
|---|---|
| 📁 Ordner | deine Ordnerstruktur wie importiert |
| 📅 Jahrzehnte | 1980er → 1985 … (+ „ohne Jahr“) |
| 🎼 Genres | Genre-Familie → Jahrzehnt |
| 🎤 Interpreten / 💿 Alben | nach Anfangsbuchstaben A–Z („The Beatles“ steht unter B) |
| ✨ Zuletzt hinzugefügt · ⭐ Favoriten · 🆕 Nie gespielt | intelligente Listen |

- **Klick** auf einen Eintrag filtert die Liste rechts; über der Liste steht z. B. „📂 1980er › 1985 ✕“.
  Nochmal klicken, **✕** oder *🎵 Bibliothek* zeigt wieder alles.
- Die **Suche** wirkt zusätzlich: Ordner „80er“ + Suche „128“ = alle 80er-Songs mit 128 BPM.
- Einen Eintrag **auf eine Playlist ziehen** oder **Rechtsklick → Als Playlist anlegen** übernimmt alle seine Songs.

### Suchen, sortieren, auswählen
- **Suchfeld:** Titel, Interpret, BPM, Tonart, Genre oder Jahr – mehrere Wörter = alle müssen passen.
- **Spaltenkopf** klicken = sortieren (nochmal = umgekehrt).
- **Klick** wählt aus, **Shift-Klick** einen Bereich, **Cmd/Strg-Klick** einzelne dazu.
- **Doppelklick** lädt auf das freie Deck; Knöpfe **A**/**B** auf ein bestimmtes Deck; **＋** setzt in die Automix-Liste.

### Spalten und Markierungen
- **Genre** ist auf 12 Familien vereinheitlicht (Tooltip zeigt das Original-Genre). Quelle: Datei-Tag, sonst Repertoire, sonst Deezer.
- **Bekanntheit** (Balken): von Deezer, Repertoire-Hits mindestens 80.
- **⭐ Party-Hit:** wird bevorzugt gespielt (auch wenn es ein Remix ist). **⛔** = nie automatisch spielen.
- **Status:** ✓ analysiert · *wartet* · *analysiere…* · *Beat unsicher* (Übergang dann per Echo-Out) · *Fehler* · *Datei fehlt* · *gespielt*.

### Songs bearbeiten ✏️
Falsche oder fehlende Angaben („Track 1“, „artist“) korrigieren:
- **Rechtsklick → ✏️ Titel/Interpret bearbeiten …** oder Song markieren und **F2**.
- Bei mehreren markierten Songs setzt du gemeinsame Felder (z. B. denselben Interpreten) auf einmal.
- Gespeichert wird **nur in LazyDJ** – die Musikdatei bleibt unverändert. Neu-Import und „Tags & Genre neu einlesen“
  überschreiben deine Korrektur nicht.
- Nach einer Titel-/Interpret-Änderung sucht LazyDJ Bekanntheit, Genre und Cover neu.

### Entfernen und wiederherstellen
- **Entf**/**Backspace** oder **Rechtsklick → 🗑 Aus Bibliothek entfernen** (Dateien bleiben auf der Festplatte).
  Entfernte Songs kommen auch beim nächsten Import nicht zurück.
- *⚙ Setup → Bibliothek & Online-Daten:* **Entfernte Songs wiederherstellen**, **🧹 Einträge ohne Datei entfernen**
  (für gelöschte/verschobene Dateien) und **Sicherungen** (stündlich, die letzten 5) für Titel und Interpreten.

### Cover
Cover kommen aus der Datei oder – wenn erlaubt – von Deezer (gesendet werden nur Interpret und Titel) und werden gespeichert.
Auf der Party ist dafür kein Internet nötig.

---

## 4. Automix

### Starten und steuern
- **AUTOMIX** (oben) schaltet ein/aus. Die App lädt, mischt und plant selbstständig.
- **Übergang jetzt** startet den nächsten Übergang sofort.
- **🎚 Stimmung:** *Abendverlauf* (ruhiger Start → Peak → Ausklang), *Party durchgehend*, *Peak-Time*, *Entspannt / Dinner*.
- **Jahrgang** (*📱 Wünsche*): Geburtsjahr des Hauptpublikums; die „Kern-Ära“ (Jahrgang +12 bis +25) bekommt Vorrang.

### Genre wählen (GENRE-Chips oben)
- **Antippen = bevorzugen:** 3 Songs aus dem Genre, dann eine Ausnahme (3 von 4). Mehrere Genres kombinierbar.
- **Gedrückt halten oder Rechtsklick = nur dieses Genre** (🔒). Ist das Genre durchgespielt, mischt der Automix wieder und meldet es.
- **Alle** hebt die Wahl auf.

### Ära wählen (ÄRA-Schieber oben, rechts neben den Genres)
- **Griffe ziehen** = Jahrzehnte von–bis **bevorzugen** (3 von 4 Songs), z. B. 80er–90er. Der Knopf daneben zeigt den Bereich.
- **Knopf** klicken: bevorzugt → **🔒 nur** diese Jahrzehnte → alle Jahre. **Rechtsklick** hebt auf.
- Wirkt **zusammen mit dem Genre**: Pop bevorzugt + 80er bevorzugt = meist Pop aus den 80ern; Rock „nur“ + 80er „nur“ = ausschließlich Rock aus den 80ern.
- Solange eine Ära gewählt ist, tritt die Kern-Ära aus dem Jahrgang zurück – deine Wahl hat Vorrang. Auch die 💡 Vorschläge berücksichtigen sie.
- Gäste-Wünsche laufen unabhängig vom Genre.

### Was der Automix beachtet
Bekanntheit (zur Hauptzeit nur bekannte Songs, die größten Hits für die Peak-Zeit), Energie-Verlauf, Tempo und Tonart,
Blöcke nach Ära, Mitsing-Momente, Atempausen, Abwechslung bei Interpreten, keine zweite Version eines bereits gespielten
Songs, keine Weihnachtslieder. Übergänge: Blend über 8/16/32 Takte mit Bass-Swap, Filter-Blend, Riser, Drop-Mix,
Cut oder Echo-Out – an Phrasengrenzen, gern nach dem Refrain, ohne Gesang über Gesang.

### Automix-Liste (*🔁 Automix*)
- Zeigt die geplanten Songs mit Übergang, Tonart, Genre und Hinweisen (☕ Atempause, 🎤 Mitsing-Song).
- **Neu planen** wählt die Liste neu, **Leeren** leert sie. Mit **＋** oder per Ziehen fügst du selbst Songs ein.
- Wie weit vorausgeplant wird (6/10/15 Songs): *⚙ Setup → Automix*.

### Eingreifen
Jeden Regler, Fader oder Knopf kannst du jederzeit bedienen. Deck manuell laden schaltet den Automix aus.

### Automix-Ansicht (Vollbild für den Beamer)
Knopf mit dem Cover-Symbol oben: großes Cover-Band mit laufendem und nächsten Songs, Restzeit, „Als Nächstes … in 0:45“
und – mit Tanzflächen-Sensor – animierte Stimmung. **⛶ Vollbild**, **Esc** oder **✕** zurück.

---

## 5. Selbst auflegen: Decks und Mixer

### 💡 Vorschläge beim manuellen Mixen
In der Bibliothek **💡 Vorschläge** drücken: Die Liste wird schmaler, rechts erscheint **„Passt als Nächstes“**.
- Bezug ist der **laufende Song**. Liegt auf dem anderen Deck schon ein Song bereit, gelten die Vorschläge für den Song danach.
  Ohne Song auf den Decks wird nach Party-Zeit, Publikum und Stimmung vorgeschlagen.
- Bewertet wie beim Automix: **🎚 Stimmung/Party-Zeit**, **Jahrgang** des Publikums, Tempo, Tonart (grün = harmonisch), Energie,
  Bekanntheit, Abwechslung, **Genre-Wahl** (bevorzugtes Genre steht weiter oben, „nur“ filtert) und **🎯 Playlist-Pool**.
- **Tanzflächen-Sensor** an: leere Fläche → sichere, bekannte Hits; volle Fläche → Richtung halten, Energie +1;
  was heute ankommt (Genre/Jahrzehnt) rückt nach vorn.
- **Doppelklick** oder **▶** lädt auf das freie Deck, **🎧** hört 30 Sekunden ab dem Refrain im Kopfhörer vor
  (nur im 4-Kanal-Modus – sonst wäre es im Saal zu hören; nochmal 🎧 = stopp). Songs lassen sich auch auf eine Playlist ziehen.
- Die Liste aktualisiert sich selbst, sobald sich Deck, Stimmung, Genre oder Tanzfläche ändern.

**Deck (A links, B rechts)**
- **▶** Play/Pause, **SYNC** (Tempo und Takt angleichen).
- **CUE** wie am Pioneer-Player – der Cue-Punkt ist als **oranges Dreieck** in beiden Wellenformen markiert:
  - Song **läuft** → CUE springt zurück zum Cue und stoppt.
  - Song **steht woanders** → CUE setzt dort einen neuen Cue (auf den Beat gerastet).
  - Song **steht am Cue** → CUE **gedrückt halten** = vorhören, loslassen = zurück zum Cue; **▶ dazu drücken** = weiterspielen.
  - Am Pult (DDJ-ERGO) genauso.
- **PITCH**-Fader ändert das Tempo; **KEY** = Keylock (Tonhöhe bleibt gleich).
- **Beatjump** ◀ 4T / ◀ 1T / 1T ▶ / 4T ▶ springt um Takte.
- **LOOP** mit 4 Takten, **IN/OUT** eigene Loops, **RELOOP**, **½** und **×2** halbieren/verdoppeln.
- **ECHO** und **◀ ▶** (Echo-Länge).
- **Hot Cues 1–8:** über die HOT-CUE-Tasten am Pult setzen und anspringen; die Marker erscheinen in der Wellenform.
- **Q** (Kopfleiste) = Quantize: Loops und Cues rasten auf den Beat ein.
- **Wellenform ziehen:** im Stand positionieren, beim Abspielen scratchen; **Mausrad** = Pitch-Bend (kurz schneller/langsamer); **＋/−** zoomt.

**Mixer**
- **GAIN, HIGH, MID, LOW** je Kanal (Doppelklick = Mitte), **FILTER A/B** oben in der Mitte (links Tiefpass, rechts Hochpass).
- **Kanalfader** und **Crossfader**, **🎧 CUE** = Vorhören auf dem Kopfhörer (4-Kanal-Modus nötig), **MASTER** oben.

---

## 6. Playlists

- **＋** neben *PLAYLISTS* legt eine an; Name im Kopf der Playlist überschreiben = umbenennen.
- Songs hinzufügen: aus der Bibliothek **auf die Playlist ziehen**, **Rechtsklick → 📋 Zu „…“ hinzufügen** oder
  **📋 Neue Playlist mit Auswahl**; ganze Ordner/Jahrzehnte aus dem *DURCHSUCHEN*-Baum ziehen.
- In der Playlist: Reihenfolge ändern, Songs entfernen, **▶ In die Automix-Liste** (in dieser Reihenfolge) oder
  **🎯 Automix nur aus dieser Playlist** – dann wählt der Automix nur noch aus der Playlist (Chip 🎯 oben; Klick hebt auf).
- **🗑** löscht die Playlist; die Songs bleiben in der Bibliothek.

---

## 7. Gäste-Wünsche und DJ-Fernbedienung

**Wunschsystem** (*📱 Wünsche*)
- **Wunschsystem starten** → **QR groß anzeigen**. Gäste müssen im **selben WLAN** sein; die Seite folgt der Handysprache.
- Gäste suchen in deiner Bibliothek, sehen „Passt gerade“-Vorschläge und wünschen sich Songs (max. 3 pro Gerät in 15 Minuten).
- **Wünsche automatisch einplanen:** der Automix setzt Wünsche an eine passende Stelle; ohne Haken entscheidest du (Veto).
- **Anlass** (z. B. „40 Jahre Abi“) erscheint als Überschrift auf der Gäste-Seite.
- Gästenamen werden nur während der laufenden Sitzung gespeichert.

**🎛 DJ-Fernbedienung** – nur für dich
- Nach dem Start des Wunschsystems **🎛 DJ-Fernbedienung** öffnen und den QR-Code mit dem **eigenen** Handy scannen
  (am besten als Lesezeichen speichern). Wer den Code hat, kann die Musik steuern – nicht an Gäste zeigen.
- Kann: Status und nächster Song, Übergang jetzt, Übergangsstil, Genre, Crossfader, Filter, Echo-Out, Wünsche verwalten.
- Details: [FERNBEDIENUNG.md](FERNBEDIENUNG.md).

---

## 8. Repertoire, Verlauf und Set-Protokoll

- **🎯 Repertoire:** Abgleich mit ca. 190 Party-Hits (Schwerpunkt 70er–2020er). Zeigt fehlende Kern-Hits;
  **Liste kopieren** ergibt eine Einkaufsliste.
- **🕘 Verlauf:** alle gespielten Songs mit Startzeit, Übergang und (mit Sensor) 🕺-Wert.
- **Set-Protokoll:** wird automatisch gesichert und lässt sich unter *🕘 Verlauf* mit **📄 Set-Protokoll exportieren** als **CSV** (Excel) speichern; **📂 Gespeicherte Protokolle** öffnet den Ordner –
  praktisch z. B. für eine GEMA-Meldung.

---

## 9. Tanzflächen-Sensor (experimentell)

*⚙ Setup → 🕺 Tanzflächen-Sensor*
1. **Kamera einschalten**, Kamera wählen, auf die Tanzfläche richten.
2. Bei leerer Fläche **Kalibrieren** (6 Sekunden).
3. **Empfindlichkeit** anpassen, bis die Anzeige zur Stimmung passt.
4. Optional **Automix reagiert auf die Tanzfläche:** bevorzugt Genres/Jahrzehnte, die heute ankommen, und wechselt früher,
   wenn sich die Fläche deutlich leert.

Die Stimmung erscheint oben als Abzeichen und groß in der Automix-Ansicht. Nur lokal, 160×90 Graustufen, **kein Bild wird
gespeichert oder gesendet**, keine Gesichts- oder Personenerkennung. Gäste bitte informieren (z. B. per Schild).

---

## 10. DJ-Controller (MIDI)

- Controller per USB anschließen; *⚙ Setup → 🎛 DJ-Controller* zeigt ihn an.
- Belegung **Pioneer DDJ-ERGO** ist fertig eingerichtet ([MIDI-DDJ-ERGO.md](MIDI-DDJ-ERGO.md)); LEDs werden mitgesteuert.
- **MIDI-Learn:** *Zuordnungen, MIDI-Learn & Monitor* → bei einer Funktion **Lernen** klicken, dann am Pult die Taste
  drücken bzw. den Regler bewegen. Der Monitor zeigt die letzte Nachricht.
- **Soft-Takeover:** Hat der Automix einen Regler bewegt, „holst“ du ihn am Pult ab, indem du ihn bis zur angezeigten
  Stellung bewegst – dann übernimmt er.

---

## 11. Setup – alle Einstellungen

| Karte | Einstellung |
|---|---|
| 🔊 Audio & Sprache | Ausgabegerät · 4-Kanal-Modus (Master + Kopfhörer getrennt) · Kanal-Zuordnung · Testton Kopfhörer · Sprache |
| 🔁 Automix | Vorausplanung 6/10/15 Songs · nur Originalversionen · „Nie automatisch spielen“ (Wörter in Genre/Titel, z. B. *weihnacht, kinder*) |
| 🎵 Bibliothek & Online-Daten | Bekanntheit & Genre (Deezer) · fehlende Cover von Deezer · Einträge ohne Datei entfernen · entfernte Songs wiederherstellen · Tags & Genre neu einlesen · Diagnose (Test-Abfrage, Cover-Test) · Sicherungen |
| 🕺 Tanzflächen-Sensor | Kamera · Empfindlichkeit · Kalibrieren · Automix reagiert |
| 🎛 DJ-Controller | Gerät · Belegung · MIDI-Learn & Monitor · eigene Zuordnungen löschen |

---

## 12. Maus und Tastatur – Kurzübersicht

| Aktion | Bedienung |
|---|---|
| Song auf freies Deck | Doppelklick in der Bibliothek |
| Mehrere auswählen | Shift-Klick (Bereich) · Cmd/Strg-Klick (einzeln) |
| Song bearbeiten | F2 oder Rechtsklick → ✏️ |
| Aus Bibliothek entfernen | Entf / Backspace oder Rechtsklick → 🗑 |
| Zur Playlist | Song oder Baum-Eintrag auf die Playlist ziehen |
| Nur dieses Genre | Genre-Chip gedrückt halten oder Rechtsklick |
| Scratchen / Pitch-Bend | Wellenform ziehen / Mausrad über der Wellenform |
| Regler auf Mitte | Doppelklick auf den Drehregler |
| Dialog / Automix-Ansicht schließen | Esc |
| Fenster neu laden (nach Update) | Cmd+R / Strg+R |

---

## 13. Checkliste für den Party-Abend

**Vorher (zu Hause, mit Internet)**
- [ ] Musik importiert, Analyse fertig (oben keine Warnung mehr)
- [ ] Bekanntheit & Genre abgerufen, fehlende Cover geladen
- [ ] *🎯 Repertoire* geprüft, fehlende Kern-Hits besorgt
- [ ] Jahrgang, Stimmung und ggf. Anlass eingetragen; „Nie automatisch spielen“ gepflegt
- [ ] Eigene Playlists (Empfang, Dinner, Abschluss) angelegt
- [ ] Probelauf 30 Minuten mit Automix

**Vor Ort**
- [ ] Audio-Ausgang und Pegel prüfen (Testton), ggf. 4-Kanal-Modus für den Kopfhörer
- [ ] WLAN für Gäste-Wünsche: Laptop und Gäste im selben Netz; Wunschsystem starten, QR-Code aufhängen
- [ ] DJ-Fernbedienung aufs eigene Handy
- [ ] Optional: Kamera ausrichten, bei leerer Fläche kalibrieren, Schild aufstellen
- [ ] Laptop am Strom, Ruhezustand/Bildschirmsperre aus

---

## 14. Probleme und Lösungen

| Problem | Lösung |
|---|---|
| App startet nicht (Mac: „kann nicht geöffnet werden“) | *Systemeinstellungen → Datenschutz & Sicherheit → Dennoch öffnen*; siehe README |
| Songs heißen „Track 1“ o. Ä. | Platzhalter in der Datei – LazyDJ repariert sie aus dem Dateinamen; sonst mit ✏️ / F2 korrigieren |
| Genre leer oder falsch | *Tags & Genre neu einlesen* bzw. *Bekanntheit & Genre abrufen*; einzelne Songs mit ✏️ korrigieren |
| Keine Cover | „Fehlende Albumcover von Deezer laden“ einschalten; *Diagnose → Cover-Test* zeigt, woran es liegt |
| Import hängt bei iCloud-Dateien | Im Finder „Jetzt laden“, dann erneut importieren |
| Analyse meldet Fehler | in der Bibliothek nach *Status* sortieren; defekte Dateien ersetzen oder entfernen |
| Gäste erreichen die Wunsch-Seite nicht | selbes WLAN? Gäste-WLANs trennen Geräte oft – ggf. eigenen Router/Hotspot nutzen |
| Kopfhörer bleibt stumm | 4-Kanal-Modus einschalten; im Setup steht „Gerät hat N Ausgangskanäle“. Bei **2** gibt das System nur 2 Kanäle frei: **Mac:** *Audio-MIDI-Setup* → Pult wählen → *Lautsprecher konfigurieren …* → *Quadrophonie* → LazyDJ neu starten · **Windows:** Sound-Einstellungen → Pult → *Konfigurieren* → *Quadrophonie*. Mit **Kanäle 1–4 testen** hörst du, wo Master und Kopfhörer liegen; ggf. Kanal-Zuordnung umstellen |
| Genre-Wahl wirkt nicht | Wünsche laufen immer; Genre-Zuordnung in der Genre-Spalte prüfen; „nur“ = Chip gedrückt halten |
| Etwas sieht nach einem Update komisch aus | Fenster mit Cmd+R / Strg+R neu laden |
| Roter Fehlerbalken oben | Screenshot machen und dem Entwickler schicken (Klick schließt den Balken) |
