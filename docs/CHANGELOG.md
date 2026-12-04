# Changelog

*English: [CHANGELOG.md](../CHANGELOG.md)*

## 0.24.0 – in Arbeit (Zweige `feature/cue`, `feature/phones-diag`) · CUE wie am CDJ, Kopfhörer-Diagnose
- **Kopfhörer-Diagnose:** meldet das Gerät nur 2 Kanäle (häufig auf dem Mac, Lautsprecher-Konfiguration „Stereo“), zeigt das Setup die Abhilfe (Audio-MIDI-Setup → Quadrophonie bzw. Windows-Sound → Quadrophonie); „Testton Kopfhörer“ meldet das statt stumm zu bleiben; neuer Knopf **Kanäle 1–4 testen**; Routing wird nach Gerätewechsel erneut geprüft
- **CUE-Punkt sichtbar:** oranges Dreieck mit Linie in großer und kleiner Wellenform
- **CUE gedrückt halten = vorhören:** am Cue-Punkt spielt der Song, solange CUE gehalten wird; loslassen = zurück zum Cue; ▶ dazu = weiterspielen (zählt erst dann als gespielt). Läuft der Song, springt CUE wie bisher zurück und stoppt; im Stand woanders setzt CUE einen neuen Cue
- Pult: CUE meldet Drücken und Loslassen (Vorhören auch am DDJ-ERGO)

## 0.23.0 – stabile Version (01.12.2026) · Vorschläge beim manuellen Mixen, Ära-Schieber
- **📅 ÄRA-Schieber** oben neben den Genres: Jahrzehnte von–bis mit zwei Griffen; ziehen = bevorzugen (3 von 4 Songs), Knopf: bevorzugt → 🔒 nur → alle, Rechtsklick hebt auf; Enden aus der Bibliothek; gespeichert
- Genre und Ära wirken zusammen (bevorzugt: 3 von 4 erfüllen beides; „nur“ als harter Filter); bei gewählter Ära tritt die Kern-Ära des Jahrgangs zurück; Vorschläge nutzen beides als Bonus
- Fix Vorschläge: der eben ausgeblendete Song auf dem anderen Deck galt fälschlich als „nächster“
- Vorschläge rechnen bei Ära- oder Genre-Änderung sofort neu
- README-Screenshot aktualisiert (Ära-Schieber, Durchsuchen-Baum); Bedienungsanleitung und Release-Texte für 0.23
- **💡 Vorschläge** in der Bibliothek: Liste wird schmaler, rechts „Passt als Nächstes“ – Bezug laufender Song (bzw. der schon geladene nächste), bewertet wie der Automix (`rankNext`): Stimmung/Party-Zeit, Jahrgang, Tempo, Tonart, Energie, Bekanntheit, Genre-Wahl, Playlist-Pool; ohne Zufall
- Tanzflächen-Sensor (sobald er läuft): leere Fläche → sichere Hits, volle Fläche → Richtung halten und Energie +1, Gelerntes (Genre/Jahrzehnt) nach vorn
- Doppelklick/▶ = auf das freie Deck, 🎧 = 30 s ab dem Refrain im Kopfhörer vorhören (eigener Player auf dem Kopfhörer-Bus, nur im 4-Kanal-Modus)
- Technik: `pickNext` nutzt jetzt `rankNext` (Automix unverändert)

## 0.22.2 – stabile Version (01.12.2026) · Englisches Changelog & Release-Texte
- Englisches Changelog im Hauptordner (`CHANGELOG.md`), deutsches bleibt hier
- Fertige Texte für GitHub-Releases: [RELEASE-NOTES.md](RELEASE-NOTES.md)
- Bedienungsanleitung: Hot Cues laufen über das Pult (die Pads auf dem Bildschirm sind seit 0.15 ausgeblendet)

## 0.22.1 – stabile Version (01.12.2026) · README: Wünsche & Fernbedienung
- README (EN/DE): eigener Abschnitt „Gäste-Wünsche & DJ-Fernbedienung“ mit zwei Handy-Screenshots (aus echtem CSS und Texten der Seiten erzeugt: `docs/screenshots/make-phones.js`)

## 0.22.0 – stabile Version (01.12.2026) · Durchsuchen, Songs bearbeiten, Bedienungsanleitung
- **📖 Bedienungsanleitung** (`docs/BEDIENUNGSANLEITUNG.md`, englisch `docs/en/USER-GUIDE.md`): alle Funktionen, Maus/Tastatur, Party-Checkliste, Problemlösungen; verlinkt im README
- **📁 Durchsuchen-Baum** in der Seitenleiste (`browse.js`): Ordner wie importiert (gemeinsamer Anfang wie /Users/…/Music zusammengezogen), 📅 Jahrzehnt → Jahr, 🎼 Genre → Jahrzehnt, 🎤 Interpreten A–Z, 💿 Alben A–Z, ✨ zuletzt hinzugefügt, ⭐ Favoriten, 🆕 nie gespielt – jeweils mit Anzahl. Klick filtert die Bibliothek (nochmal klicken oder ✕ = alles), die Suche wirkt zusätzlich; Knoten auf eine Playlist ziehen oder Rechtsklick → „Als Playlist anlegen“
- **✏️ Titel, Interpret, Jahr, Genre bearbeiten:** Rechtsklick in der Bibliothek → „Titel/Interpret bearbeiten …“ oder **F2**; bei mehreren markierten Songs gemeinsame Felder (z. B. Interpret) auf einmal
- Gespeichert nur in der LazyDJ-Bibliothek (Feld `edit` merkt die Handänderungen) – die Musikdatei bleibt unverändert; Import geänderter Dateien und „Tags & Genre neu einlesen“ überschreiben Handänderungen nicht
- Nach Titel-/Interpret-Änderung: Bekanntheit, Deezer-Genre und Cover werden neu gesucht (nur Interpret + Titel, wenn Deezer-Cover erlaubt); zwischengespeichertes Cover wird verworfen
- **Fix Genre „bevorzugen“:** statt der versprochenen ca. 3 von 4 kamen bei kleinen oder weniger bekannten Genres nur 40–55 % – die Bekanntheits-Schwelle filterte die Genre-Songs vorab heraus und der Bonus war zu schwach. Jetzt fest: 3 Songs aus dem Genre, dann eine bewusste Ausnahme aus einem anderen Genre (Bekanntheits-Schwelle innerhalb des Genres eigens abgesenkt)

## 0.21.4 – stabile Version (01.12.2026) · Mac-Hinweis
- README: macOS-Hinweis „Datenschutz & Sicherheit → Dennoch öffnen“ (ab macOS 15 hilft Rechtsklick → Öffnen nicht mehr); echte Clone-Adresse

## 0.21.3 – stabile Version (30.11.2026) · Download-Anleitung
- **Installationsanleitung korrigiert** (README EN/DE, Windows-Anleitungen): woher die ZIP kommt (GitHub „Code → Download ZIP“, Releases/Tags oder `git clone`); entpackter Ordner heißt z. B. `lazydj-main`

## 0.21.2 – stabile Version (30.11.2026) · App-Symbol
- **App-Symbol** statt Electron-Logo: Faultier auf dunklem, abgerundetem Quadrat (`build/icon.png` 1024 px für macOS, `build/icon.ico` für Windows; erzeugt mit `build/make-icon.py`); auch beim Start aus dem Projektordner im Dock bzw. in der Taskleiste

## 0.21.1 – stabile Version (30.11.2026) · README-Screenshots
- **README mit Screenshots** (EN/DE): Hauptfenster mitten im Übergang und Automix-Ansicht mit Stimmung – automatisch aus dem echten HTML/CSS mit Beispieldaten erzeugt (`docs/screenshots/make.js`)
- Fix: Schriftzug „LAZY·DJ“ oben links war komplett orange (nur „·“ soll orange sein)

## 0.21.0 – stabile Version (30.11.2026) · Logo & Startbild
- **Maskottchen-Logo** im Cartoon-Stil: entspanntes Faultier mit Kopfhörern vor einer Schallplatte, Zz und Note (`src/renderer/img/mascot.svg`, eigener Entwurf)
- **Startbild:** beim Start ca. 2 s groß mit sich drehenden Rillen, wippendem Maskottchen, Schriftzug „Lazy DJ“ und „Legt auf, während du feierst.“; Klick überspringt
- **Logo oben links** und in der Automix-Ansicht; Logo in der README

## 0.20.0 – stabile Version (30.11.2026) · Tanzflächen-Sensor (experimentelle Funktion, standardmäßig aus)
- **Webcam misst die Tanzfläche** (⚙ Setup → „🕺 Tanzflächen-Sensor“, nur nach Einschalten): 160×90 Graustufen, Bilddifferenz mit herausgerechneter Helligkeit der Lichtanlage, Strobo-Bilder verworfen → Aktivität + Füllgrad (8×5 Felder) → Wert 0–100; Kalibrieren auf leere Fläche; Vorschau mit grün markierten Bewegungsfeldern
- **Anzeige:** rotes „● 🕺 62“ oben, solange die Kamera läuft; Wert pro Song im 🕘 Verlauf und im Set-Protokoll (Spalte „Tanzfläche“, Mittelteil des Songs)
- **Automix reagiert (abschaltbar, Standard aus):** lernt je Genre-Familie und Jahrzehnt, was heute ankommt, und bevorzugt es; läuft die Fläche während eines Songs deutlich leer, wird früher gewechselt (höchstens alle 10 Min.)
- Datenschutz: nur lokal, keine Bilder gespeichert/gesendet, keine Gesichts-/Personenerkennung; Hinweis an Gäste empfohlen
- Tests: Bewegung, Licht/Strobo, Wert pro Song, Lernen, früher aussteigen
- **Automix-Ansicht zeigt die Stimmung** groß oben in der Mitte: Emoji (schnarcht bei leerer Fläche, tanzt immer wilder), Spruch, Stimmungsbalken; bei jedem Stufenwechsel eine Emoji-Fontäne (hoch: 🎉✨💃 bzw. 🔥💥🙌, runter: 😴💤); „Die Hütte brennt“ glüht
- **Stimmungs-Meldungen** oben statt Zahl: 6 Stufen von „😴 Tanzfläche leer – alle am Buffet“ bis „🔥 Die Hütte brennt!“ (je 3–4 Varianten, Farbe wird wärmer), Trendpfeil ↗/↘; geglättet über ~40 s mit Hysterese – hoch frühestens nach 15 s, runter nach 30 s, mindestens 30 s je Meldung
- Fix: Vorschau blieb grau/stehend (Chromium pausiert unsichtbare stumme Videos) → Bilder über `ImageCapture.grabFrame()`, Ersatz-Video im Dokument; Hinweis „kein Live-Bild“; Regler **Empfindlichkeit**; Anzeige der Roh-Bewegung in %; Vorschau heller

## 0.17.0 – stabile Version (30.11.2026) · eigene Playlists, Kopieren repariert, README mit Architektur
- **Playlists** in der Seitenleiste (＋ = neue Playlist): Songs per Rechtsklick „📋 Zu „…“ hinzufügen“ / „Neue Playlist mit Auswahl“ oder per **Drag & Drop** (auch mehrere markierte) auf die Playlist ziehen
- **Playlist-Ansicht:** umbenennen, Reihenfolge ↑/↓, ✕ entfernen, Doppelklick = auf Deck laden, Gesamtdauer
- **▶ In die Automix-Liste:** Songs in Playlist-Reihenfolge ans Ende der Automix-Liste
- **🎯 Automix nur aus dieser Playlist:** der Automix wählt nur noch daraus (Reihenfolge nach Stimmung/Tempo/Tonart); Hinweis-Chip oben, Klick hebt auf; ist sie durchgespielt, geht es mit der ganzen Bibliothek weiter
- Gespeichert werden Dateipfade (überstehen Entfernen/Wiederherstellen)
- Tests: Playlists

## 0.16.1 (Teil von v0.17.0) – Fehlerbehebung
- **Kopieren repariert:** „Liste kopieren“ (🎯 Repertoire) und „Link kopieren“ (DJ-Fernbedienung) meldeten „Kopieren nicht möglich“ – die Zwischenablage läuft jetzt über den Hauptprozess
- Test: Kopieren

## 0.16.0 – stabile Version (30.11.2026) · Automix-Ansicht, Cover, Entfernen, Feinschliff (enthält 0.14 LazyDJ/Englisch und 0.15 Import)
- **Automix-Ansicht** (🖼 neben AUTOMIX, Esc = zurück, ⛶ Vollbild für Beamer/zweiten Bildschirm): Cover-Band mit gespielten (links), laufendem (Mitte, groß) und nächsten Songs (rechts); beim Übergang wandert das Band synchron zum Mix von rechts nach links; großer Titel, Fortschritt, nächster Übergang, AUTOMIX/Übergang jetzt, Gäste-QR-Code, unscharfes Cover als Hintergrund
- **Albumcover:** eingebettete Bilder aus MP3 (ID3 APIC/PIC), M4A (covr) und FLAC (PICTURE); fehlt eins, wird (abschaltbar, ⚙ Setup) die Cover-Adresse über die Deezer-Suche nachgeschlagen – gesendet nur Interpret + Titel, Bild nur von Deezer-Bildservern; verkleinert (320 px) im Datenordner `covers/` zwischengespeichert; sonst farbige Kachel mit Initialen
- Bekanntheits-Abruf speichert die Cover-Adresse gleich mit (`dzc`)
- **Cover auch in der Bibliothek** (kleines Bild vor dem Titel, nur sichtbare Zeilen werden geladen) und **im Deck** neben dem Titel
- **Fader wie am Mischpult:** Kanalfader, Pitch und Crossfader mit schmaler Schiene und rechteckiger Kappe mit Mittelstrich (Pitch: gelber Strich) statt runder Punkte
- **Bibliothek:** Spalten neu geordnet – Titel, Interpret, BPM, Länge, Genre, Jahr, Energie, Bekanntheit, Key, ⭐/⛔, Status; Genre und Bekanntheit sind jetzt sortierbar
- **Deck-Kopf aufgeräumt:** Restspielzeit groß neben BPM (blinkt rot in den letzten 30 s); Tonart/Energie/Beat-Plaketten ausgeblendet (Werte stehen weiter in der Bibliothek); dezenter KEY-Knopf mit Schloss-Symbol; Automix-Ansicht-Knopf als schlichtes Symbol statt Emoji
- **Platzhalter-Tags erkannt:** „Track 01“, „artist“, „Unbekannter Künstler“, „VA/Various“, Album „title“, Genre „genre“ gelten als fehlend → Interpret/Titel aus dem Dateinamen (auch „Interpret - 05 - Titel“ und Szene-Stil „107-dj_tom-titel_(mix)“); vorhandene Bibliothek wird einmalig im Hintergrund repariert (tagV 3)
- **Import schützt gute Angaben:** geänderte Dateien ohne brauchbare Tags überschreiben vorhandene Titel/Interpreten nicht mehr
- **Sicherung der Bibliothek:** stündlich, die letzten 5 (`library-sicherung-1…5.json`); ⚙ Setup → Diagnose: „Titel & Interpreten aus Sicherung“
- **Analyse-Anzeige:** nach Abschluss verschwindet der Balken; es bleibt nur „✓ 9974 Songs“ bzw. „· 1 nicht analysierbar“ (Klick zeigt diese Songs oben in der Bibliothek, Tooltip nennt sie)
- **Songs entfernen:** in der Bibliothek auswählen (Klick, Cmd/Strg-Klick, Shift-Klick) → Entf/Backspace oder Rechtsklick → „Aus Bibliothek entfernen“; Datei bleibt auf der Festplatte, Rückfrage, Songs auf einem Deck bleiben; erneuter Import überspringt sie; ⚙ Setup: „Entfernte Songs wiederherstellen“ und „🧹 Einträge ohne Datei entfernen“; Rechtsklick-Menü auch mit „Auf Deck A/B laden“, „In die Automix-Liste“
- **Setup aufgeräumt:** vier Karten – Audio & Sprache, Automix, Bibliothek & Online-Daten, DJ-Controller; Test-Abfrage, Cover-Test/-Zähler sowie Zuordnungen, MIDI-Learn und Monitor in aufklappbaren „Diagnose“-Bereichen
- **Cover von Deezer:** Bild wird notfalls direkt im App-Fenster geladen (Chromium-Netz), wenn der Hintergrund-Download scheitert; Fehlergrund im Cover-Test
- **Kopfleiste entlastet:** „Jahrgang“ und „Wünsche automatisch einplanen“ sitzen jetzt im Bereich 📱 Wünsche neben „Wunschsystem starten“
- Tests: Cover aus allen Formaten, Deezer-Adresse/Download-Prüfung, Band-Bewegung beim Übergang

## 0.15.0 (Teil von v0.16.0) – Import mit Fortschritt
- **Ordner-Import hängt nicht mehr:** Durchsuchen läuft asynchron im Hintergrund (vorher blockierte das Einlesen aller Tags das Fenster – Sanduhr)
- **Fortschritt in der Bibliotheks-Leiste:** „Ordner wird durchsucht … N Audiodateien in M Ordnern“, dann „Neue und geänderte Songs einlesen … x von y“ mit Balken und **✕ Abbrechen** (bereits eingelesene Songs bleiben)
- **Nur Neues lesen:** unveränderte Dateien (gleicher Pfad, Größe, Datum) werden übersprungen – erneutes Importieren eines großen Ordners geht schnell
- **Bericht:** „x neu · y aktualisiert · z unverändert“ in der Leiste und im Import-Bericht
- **iCloud:** Dateien, die nur in iCloud liegen („Mac-Speicher optimieren“), werden erkannt und übersprungen statt einzeln heruntergeladen (das machte den Import extrem langsam); Bericht mit Abhilfe „Jetzt laden“
- **Kein Hängen mehr:** Tags werden in einem eigenen Thread mit Zeitlimit (15 s pro Datei) gelesen; Restzeit-Schätzung in der Anzeige
- **Decks:** Hot-Cue-Pads 1–8 ausgeblendet (HOT CUE am Pult funktioniert weiter, Marker in der Wellenform bleiben); Loop-Tasten größer über die volle Breite
- Tests: Import (Durchsuchen, Abbrechen, nur Neues lesen, Bericht)
- Tests: Simulationen mit festem Zufalls-Startwert (reproduzierbar)

## 0.14.0 (Teil von v0.16.0) – LazyDJ: neuer Name, Englisch, zum Weitergeben
- **Neuer Name „LazyDJ“** (Fenster, Logo, Paket, Gäste-Seite, Fernbedienung, Startskripte); bestehende Bibliothek, Einstellungen und Set-Protokolle werden aus dem alten Datenordner `abi-dj` weiterverwendet
- **Deutsch/Englisch umschaltbar:** Start in der Systemsprache, Knopf neben dem Logo und ⚙ Setup; Übersetzung über `i18n.js` (Wörterbuch + Muster, auch Meldungen, Übergangs-Beschreibungen, MIDI-Funktionen, CSV-Kopf); Songtitel werden nie übersetzt
- **Gäste-Seite** folgt der Handysprache (umschaltbar), **Anlass** frei eintragbar (statt fest „40 Jahre Abi“); **DJ-Fernbedienung** folgt der App-Sprache
- **Doku für andere:** englische README (Startseite) + README.de, `docs/en/` (Windows-Installation, Funktionsweise, Fernbedienung, DDJ-ERGO), Startskripte zweisprachig, persönliche Hinweise entfernt
- Tests: Sprache (Beispiele, Vollständigkeit aller deutschen Anzeigetexte, Gäste-Seite, Fernbedienung)

## 0.13.0 – stabile Version (29.11.2026) · Automix sichtbar (enthält 0.12 Genres)
- **Crossfader läuft mit:** während eines Übergangs wandert er sichtbar von der alten zur neuen Seite und bleibt danach dort stehen (grün = Automix bewegt)
- **Regler zeigen die Automation:** LOW-Regler beim Bass-Swap, HIGH beim Einblenden, FILTER beim Filter-Blend/Riser, Echo-Knopf beim Echo-Out – bewegte Regler leuchten grün; Kanal-Pegel (VU) zeigen den echten Pegel
- **Anfassen = Übernahme ab aktueller Stellung:** Crossfader, Fader, Regler (Maus, Pult oder Handy) übernehmen den Übergang genau so, wie er gerade klingt – kein Lautstärkesprung, kein Abbruch mit Ruck; Automix geht aus
- **Pult (DDJ-ERGO, keine Motor-Fader):** Soft-Takeover für Crossfader, Kanalfader, EQ und Filter – ein Pult-Regler greift erst, wenn er die angezeigte Stellung erreicht/kreuzt (Hinweis „abholen“)
- **Fernbedienung** zeigt den Crossfader live mit
- **Vorausplanung einstellbar** (⚙ Setup → Songauswahl): Automix-Liste 6, 10 oder 15 Songs (ca. 20/30/45 Min)
- **Mixer aufgeräumt:** FILTER A/B oben in der Mixer-Mitte (farbig je Deck), Automix-Status im Rahmen darunter – die Kanalzüge werden um einen Regler kürzer
- Technik: Automationsspur je AudioParam (`trackParam`/`paramAt`) – die Anzeige liest exakt die geplanten Zeitpläne
- Tests: 16 Prüfungen (Spur, Crossfader-Weg, Bass-Swap-Anzeige, Übernahme ohne Pegelsprung, Soft-Takeover)

## 0.12.0 (Teil von v0.13.0) – Genres, Originalversionen, Oberfläche
- **Genre-Erkennung:** Tags aus allen Formaten (MP3 ID3v1/v2 inkl. Genre-Nummern, M4A/AAC, FLAC, OGG/Opus, WAV, AIFF); vorhandene Bibliothek wird im Hintergrund nachgelesen
- **Genre von Deezer:** beim Abruf „Bekanntheit & Genre“ kommt das Album-Genre mit (zwischengespeichert, weiterhin nur Interpret+Titel übertragen)
- **12 Genre-Familien:** Pop, Rock, Metal, Dance & House, Techno/Trance, Disco, Hip-Hop, R&B/Soul, Schlager, NDW/Deutsch, Latin/Reggae, Ruhig – plus Sonstige
- **Genre-Chips** im Automix-Bereich und auf der Fernbedienung: Tippen = bevorzugen (ca. 3 von 4 Songs, mehrere kombinierbar), Halten/Rechtsklick = nur dieses Genre; wirkt sofort, Wünsche bleiben
- Großer Genre-Sprung → eher Echo-Out oder Cut statt langem Blend
- **Kopfleiste:** Stimmung, Publikum (Jahrgang), „Wünsche auto“ und die Genre-Chips sitzen jetzt oben statt eingequetscht unter dem Bibliotheks-Menü; bei Fensterbreite < 1600 px bekommen die Genres eine eigene Zeile (Mausrad blättert)
- **Wellenformen nebeneinander** (links Deck A, rechts Deck B, Zoom-Knöpfe in der Mitte) – spart ca. 90 px Höhe für Bibliothek und Suche
- Knopf „🏷 Tags & Genre neu einlesen“ (⚙ Setup) mit Ergebnis-Meldung
- **Nur Originalversionen im Automix:** Remix, Extended/Maxi/12", Club-Mix, Live/Unplugged, Akustik, Instrumental, Mashup, Neuaufnahme werden übersprungen (erkannt an Titel-Zusatz, Album, „A vs. B“); Radio Edit, Single/Album Version, Remastered und „feat.“ gelten als Original. ⭐ und Wünsche laufen trotzdem; Schalter unter ⚙ Setup; Versions-Chip in der Bibliothek
- Genre-Spalte in der Bibliothek, Genre-Chip in der Automix-Liste
- Tests: Tags aller Formate (11), Genres (16)

## 0.11.0 – stabile Version (29.11.2026) · Feedback aus dem Windows-Test
- **Keine Versionen desselben Songs:** Remix, Maxi, Remaster, Live, Unplugged, Neuauflage („Recall“) und Cover mit gleichem Titel gelten als ein Song – im Automix, in der Liste, bei Wünschen („lief schon – andere Version“) und Vorschlägen
- **Früher aussteigen:** Fenster Hauptzeit 2:15–3:15, Party 2:30–3:45, ruhig 3:00–4:30, Hymnen 3:20–5:20, Wünsche 2:50–4:40 – jetzt auch ohne Struktur-Analyse; passt ein langer Blend nicht ins Fenster, wird er gekürzt statt später auszusteigen
- **Abwechslung:** neue Übergänge **Riser** (Filter-Sweep + Echo, dann Drop am Bass-Einsatz) und **Drop-Mix** (direkt in den Refrain); Blend 8/16/32 je nach Situation; Wiederholungs-Strafe (nie 3× dieselbe Art) – auch auf der Fernbedienung wählbar
- Tests: Versionen, Spielzeiten ohne Struktur, Abwechslung (≥ 4 Arten, keine > 55 %), Riser/Drop-Automation

## 0.10 (Zweig `dj-auswahl`) – Mix-Punkte wie ein Profi (Stufe 2)
- Struktur-Analyse pro Takt: Bass, Gesang (Silben-Modulation im Mittenband ohne Schlagzeug), Wiederholung → Bass-Einsatz, Gesangsbeginn, Refrains
- Bestehende Songs werden im Hintergrund nachanalysiert (Analyse-Version 2), laufende Songs bleiben unangetastet
- Ausstieg im Spielzeit-Fenster (Hauptzeit 2:30–3:30, Party 3:00–4:30, ruhig 4:00–7:00) an Phrasengrenze, bevorzugt nach einem Refrain; Hymnen, Balladen und Wünsche laufen (fast) ganz
- Einstieg so, dass der Bass-Einsatz des neuen Songs auf den Bass-Swap fällt; lange Intros werden übersprungen
- Kein Gesang über Gesang: Übergang wird gekürzt bzw. zum Cut
- Übersicht zeigt Gesang (blau), Refrains (orange) und Bass-Einsatz (gelb); Set-Protokoll mit Ausstiegspunkt
- Fix: Namenskonflikt Struktur-Feld/Repertoire-Treffer (hieß beides `rep`) – sonst hätte jeder Song als Hit gegolten

## 0.9 (Zweig `dj-auswahl`) – Songauswahl wie ein Profi
- Bekanntheit jedes Songs über die Deezer-Suche (kostenlos, nicht-kommerziell, nur Interpret+Titel), gedrosselt, einmalig abrufbar unter ⚙ Setup
- Hauptzeit nur bekannte Hits (Schwelle 60, weicht nur bei zu kleinem Pool auf); Warm-up spielt Bekanntes, hebt die größten Knaller auf
- Ausschlüsse: Genre/Titel-Stichwörter (Weihnachten, Kinder, Hörbuch, Karaoke …, editierbar), Länge < 1:30 oder > 9:00
- ⭐ Party-Hit und ⛔ nie automatisch: in Bibliothek, Automix-Liste, Verlauf und auf der Fernbedienung
- Set-Protokoll: Spieldauer, Übergang, Einstieg, Bekanntheit pro Song; automatische Sicherung je Abend + CSV-Export
- Tests: Auswahl-Simulation (Hit-Anteil, keine Exoten, Knaller aufheben), Deezer-Abfrage simuliert

## 0.8 (Zweig `fernbedienung`) – DJ-Fernbedienung
- Handy-Fernbedienung über geschützten DJ-Link (Schlüssel, Sperre bei Fehlversuchen), Echtzeit-Status per Server-Sent Events
- Nächsten Song bestimmen (Suche, Liste, Wünsche), Übergang auslösen, Übergangsstil wählen (inkl. neuem **Cut**)
- Live: Crossfader, Filter, Bass weg, Echo-Out, Play, Master, Automix
- Tests: 28 Prüfungen (Zugriffsschutz, Befehle, Stile)

## 0.7 – Automix-Dramaturgie
- Automix spielt in Blöcken (Ära/Sprache, max. 4–5 Songs), plant Atempausen (~alle 35 Min.) und Mitsing-Momente (~alle 20 Min.)
- Publikums-Jahrgang als Einstellung → Kern-Ära wird bevorzugt (Abi 86: 1979–1992)
- Repertoire (192 Songs) in der App: automatischer Abgleich mit der Bibliothek, Ansicht 🎯 mit fehlenden Kern-Hits als Einkaufsliste
- Automix-Liste zeigt ☕ Atempause, 🎤 Mitsing-Song und Ära; Wünsche jetzt mit 📱 markiert
- Test: 3,5-Stunden-Abend mit 11 DJ-Kriterien

## 0.6 – Projektstruktur & Profi-DJ-Skill
- Ordnerstruktur `src/`, `test/`, `docs/`, `scripts/`, `.claude/skills/`; `npm test` mit 115 Prüfungen
- Keylock-Player: Lesezugriff optimiert (≈19× schneller), Loops mit 5-ms-Überblendung (kein Knacksen)
- Skill `profi-dj` mit Mix-Regeln, Stimmungs-Lesen, Songauswahl, Publikumsprofilen und Repertoire

## 0.5 – Controller
- Pioneer DDJ-ERGO (Belegung, LEDs, Soft-Takeover, Jog: Bend/Scratch), MIDI-Learn & Monitor
- Kopfhörer-Vorhören (4-Kanal), Gain, Echo-FX, Wellenform per Maus ziehen, Windows-Start

## 0.4 – Profi-Funktionen
- VirtualDJ-Oberfläche, phrasengenaue Übergänge (Blend/Filter/Echo), autonomer Automix mit Wunsch-Planung
- Keylock (Time-Stretch), Loops, 8 Hot Cues, Quantize, Gäste-Vorschläge, Import-Bericht

## 0.1–0.3
- Erste Electron-App, Analyse, Automix, Wunschsystem mit QR-Code
