# Offene Punkte (Stand v0.7.0, 03.11.2026)

## 0c. Kopfhörer am Pult stumm (Zweig `feature/phones-diag`)
- [ ] Setup-Zeile „Gerät hat N Ausgangskanäle“ mit DDJ-ERGO prüfen; bei 2: Audio-MIDI-Setup → Quadrophonie, dann Kanäle 1–4 testen

## 0b. CUE (Zweig `feature/cue`)
- [ ] In der echten App und am DDJ-ERGO testen: Marker, halten = vorhören, ▶ dazu = weiterspielen

## 0a. 💡 Vorschläge & 📅 Ära (v0.23.0)
- [x] Vorschläge in der echten App getestet (Bezug nach Übergang korrigiert)
- [ ] 🎧 Vorhören im 4-Kanal-Modus am Pult testen
- [ ] Idee: Tanzflächen-Reaktion (leer → sichere Hits) auch für den Automix übernehmen
- [ ] ÄRA-Schieber in der echten App testen (Ziehen, Knopf bevorzugt → nur → alle)
- [ ] Ära auch auf der DJ-Fernbedienung wählbar machen

## 0. Songs bearbeiten & Durchsuchen (v0.22.0)
- [x] Durchsuchen-Baum in der echten App getestet (nach Fix der Ladereihenfolge)
- [ ] Bearbeiten-Dialog (Rechtsklick/F2) in der echten App testen: Speichern, Cover/Bekanntheit werden neu gesucht
- [ ] Bedienungsanleitung mit Screenshots ergänzen (optional)
- [ ] Stufe 2 (optional): Änderungen auch in die Musikdatei schreiben (ID3/MP4/FLAC) – riskanter, erst nach Rückfrage

## 1. Test mit echter Hardware (bisher nur simuliert)
- [ ] Probelauf 1–2 h Automix mit eigener Musik – Anteil „Beat unsicher“ bei 80ern mit Live-Drums prüfen
- [ ] DDJ-ERGO: Jog-Empfindlichkeit, Scratch (VINYL), LEDs, Kopfhörer-Vorhören (4 Kanäle unter ⚙ Setup?)
- [ ] Wunschsystem mit mehreren Handys im WLAN der Location (Client-Isolation → eigener Router/Hotspot)
- [ ] Windows-Version erstmals starten
- [ ] Wellenform per Maus ziehen (Positionieren/Scratch)
- [ ] DJ-Fernbedienung mit echtem Handy: Verzögerung der Regler, Verbindung nach Display-Sperre, Bedienung auf der Tanzfläche

## 1b. Ergebnis Windows-Test (04.11.2026)
- [x] Läuft flüssig auf 8 Jahre altem Windows-Laptop, ~10.000 Songs analysiert
- [x] Übergänge meist im Takt
- [x] Kritik „exotische Songs zur Hauptzeit“ → v0.9 Bekanntheit/Hit-Pool/Ausschlüsse/⭐⛔ (erneut testen!)
- [ ] Kritik „Songs laufen zu lange, Einstieg immer am Anfang“ → **Stufe 2** (unten)
- [ ] Bekanntheit für die 10.000 Songs abrufen (⚙ Setup, ca. 20–30 Min.) und 2 h Automix wiederholen; Set-Protokoll an Claude schicken

## 1c. Stufe 2: Mix-Punkte wie ein Profi (nächster großer Schritt)
- [x] Struktur-Analyse pro Takt: Bass, Gesang, Refrain (v0.10) – **Treffsicherheit mit echter Musik prüfen** (Heuristik)
- [x] Raus nach 2:30–3:30 zur Hauptzeit an Phrasengrenze, bevorzugt nach Refrain (v0.10)
- [x] Rein am Bass-Einsatz, lange Intros übersprungen (v0.10)
- [x] Kein Gesang über Gesang: kürzen bzw. Cut (v0.10)
- [x] Windows-Test 2: Versionen hintereinander, zu lange Spielzeit, wenig Abwechslung → v0.11
- [ ] Windows-Test 3 mit v0.11 – diesmal **Set-Protokoll exportieren** (🕘 Verlauf → 📄) und an Claude
- [ ] Nach Windows-Test: Spielzeit-Fenster und Gewichte anhand des Set-Protokolls feinjustieren
- [ ] Danach Bewertung von Übergängen 👍/👎 auf der Fernbedienung

## 2. Fehlende Funktionen für den Einsatz
- [ ] **Beatgrid/BPM manuell korrigieren** (halbes/doppeltes Tempo, erster Beat verschoben) – wichtigste Lücke
- [x] Songs aus der Bibliothek entfernen (v0.16), eigene Playlists (v0.17-beta)
- [ ] Mikrofon/Ansagen mit automatischem Absenken der Musik (Ducking)
- [ ] Set-Aufnahme als Datei
- [ ] Tastaturkürzel als Fallback ohne Pult

## 3. Ausbau aus DJ-Sicht (Skill profi-dj, references/app-integration.md)
- [ ] Wünsche und Gäste-Vorschläge ebenfalls über `djScore` bewerten
- [ ] Phasen-Planer mit Uhrzeiten (Empfang, Essen, Reden, Party, Abschluss)
- [ ] Tanzflächen-Feedback (Regler / Daumen auf Gäste-Seite)
- [ ] Tempo-Brücken über Zwischen-Songs
- [ ] Wellen innerhalb der Peak-Phase

## 3b. Ideen (nach Windows-Test entscheiden)
- [ ] **Party-Profil** „Generationen-Party“ vs. „Club House/Techno“ (keine Atempausen/Mitsing-Logik, Stil-/BPM-Blöcke, Set-Tempo mit langsamer Steigerung, Blends 32–64 Takte) + Auswahl nur aus Ordner/Playlist
- [x] **Webcam-Tanzflächen-Sensor** (umgesetzt v0.20): Bewegungsanalyse (Füllgrad/Intensität) lokal in niedriger Auflösung, Score pro Song → Automix reagiert und lernt; keine Bildspeicherung, keine Gesichts-/Emotionserkennung, Anzeige „Kamera aktiv“ + Aus-Schalter; Gäste informieren (DSGVO)
- [ ] Universelle Wunsch-Suche über iTunes Search API (Deezer als Reserve) – zurückgestellt, erst eigene Bibliothek

## 3d. Als Nächstes (nach LazyDJ-Freigabe)
- [ ] **Effekt-Reihe** unter den Loops: Echo, Reverb, Flanger, Bitcrusher, Trans-Gate, Brake (+ MIX-Regler) – vom Nutzer gewünscht, noch nicht begonnen
- [ ] **Andere Pulte** (zurückgestellt 30.11.2026, Pult des Kollegen unbekannt): Belegung exportieren/importieren, Pult-Assistent, fertige Belegungen (DDJ-FLX4/400/FLX6/SB3, Numark Mixtrack, Hercules Inpulse, Traktor S2/S4 MIDI-Modus); heute geht MIDI-Learn mit jedem MIDI-Pult
- [ ] Fehlende Titel der „Track NN“-Sampler (Fetenhits) über Deezer-Album-Titelliste ergänzen (Ordnername + CD/Track-Nummer) – angeboten
- [x] **Webcam-Tanzflächen-Sensor** in v0.20.0 (experimentell, standardmäßig aus) – offen: Party-Test (Licht, Kamerawinkel, Kalibrierung, greift „früher wechseln“ sinnvoll?), danach Gewichte anhand des Set-Protokolls nachstellen
- [x] GitHub-Repo angelegt und hochgeladen (30.11.2026): https://github.com/spyderglider67/lazydj

## 3c. Wunschliste (vom Nutzer gemerkt – bei passender Gelegenheit daran erinnern)
- [x] **Automix sichtbar machen** (gewünscht 29.11.2026) – umgesetzt, in **v0.13.0**: Crossfader läuft während des Übergangs mit, EQ-/Filter-Regler zeigen
  Bass-Swap/Riser live, Kanal-Pegel echt; Anfassen = Übernahme ab aktueller Stellung; Fernbedienung zeigt Crossfader mit;
  DDJ-ERGO (keine Motor-Fader): Pult-Regler erst übernehmen, wenn sie die aktuelle Stellung kreuzen (Soft-Takeover wie Tempo)
- [x] **Genre erkennen + bevorzugtes Genre im Automix** (gewünscht 29.11.2026) – umgesetzt, in **v0.13.0**:
  - Grundlage: Tags aus allen Formaten (M4A, FLAC, WAV – nicht nur MP3), Genre zusätzlich von Deezer (Album-Genre beim Bekanntheits-Abruf),
    Vereinheitlichung auf ca. 12 Genre-Familien (Subgenres wie „Deep House“ → Dance/House)
  - Bedienung: Genre-Chips mit Anzahl im Automix-Bereich und auf der Fernbedienung; Tipp = bevorzugen (mehrere kombinierbar),
    Gedrückthalten/Rechtsklick = „nur dieses Genre“; wirkt sofort, Warteschlange neu planen, Wünsche bleiben
  - Stärke (Nutzerwahl): **deutlich mit Ausnahmen** – ca. 3 von 4 Songs aus dem Genre, gelegentlich ein passender Hit außerhalb
  - Bei Genre-Wechsel eher Echo-Out/Cut statt langem Blend; Grundlage auch für Party-Profil House/Techno
- [x] Import-Bericht „neu / unverändert / aktualisiert“ + Fortschritt/Abbrechen (v0.15.0-beta)
- [x] Songs aus der Bibliothek entfernen + Einträge ohne Datei aufräumen (v0.16-beta, Zweig `feature/entfernen`)
- [ ] Vorgeschlagen: doppelte Dateien an mehreren Orten zusammenführen

## 4. Zurückgestellt
- [ ] Apple-Music-Songs über Music.app abspielen (Prototyp existierte, nicht übernommen)

## 5. Technik & Aufräumen
- [x] Wackeliger Dramaturgie-Test: Simulationen laufen jetzt mit festem Zufalls-Startwert (test/helpers.js, `opts.seed`)
- [ ] `_backup_*`-Ordner löschen (Git versioniert jetzt)
- [x] Remote-Repository als externe Sicherung (GitHub, `origin`)
- [ ] Mac-App bauen und testen (`npm run dist`) – App-Symbol ist da (`build/icon.png`/`.ico`, v0.21.2)

## 6. Organisatorisch
- [ ] GEMA/Lizenz mit Veranstalter bzw. Location klären
- [ ] Abi-Song/Motto-Song des Jahrgangs erfragen
- [ ] Fehlende Kern-Hits besorgen (🎯 Repertoire → „Liste kopieren“)
- [ ] Technik-Check vor Ort: Strom, WLAN, Anschluss an die Anlage
