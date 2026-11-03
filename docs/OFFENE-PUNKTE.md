# Offene Punkte (Stand v0.7.0, 03.11.2026)

## 1. Test mit echter Hardware (bisher nur simuliert)
- [ ] Probelauf 1–2 h Automix mit eigener Musik – Anteil „Beat unsicher“ bei 80ern mit Live-Drums prüfen
- [ ] DDJ-ERGO: Jog-Empfindlichkeit, Scratch (VINYL), LEDs, Kopfhörer-Vorhören (4 Kanäle unter ⚙ Setup?)
- [ ] Wunschsystem mit mehreren Handys im WLAN der Location (Client-Isolation → eigener Router/Hotspot)
- [ ] Windows-Version erstmals starten
- [ ] Wellenform per Maus ziehen (Positionieren/Scratch)
- [ ] DJ-Fernbedienung mit echtem Handy: Verzögerung der Regler, Verbindung nach Display-Sperre, Bedienung auf der Tanzfläche

## 2. Fehlende Funktionen für den Einsatz
- [ ] **Beatgrid/BPM manuell korrigieren** (halbes/doppeltes Tempo, erster Beat verschoben) – wichtigste Lücke
- [ ] Songs aus der Bibliothek entfernen, eigene Playlists/Crates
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
- [ ] **Webcam-Tanzflächen-Sensor**: Bewegungsanalyse (Füllgrad/Intensität) lokal in niedriger Auflösung, Score pro Song → Automix reagiert und lernt; keine Bildspeicherung, keine Gesichts-/Emotionserkennung, Anzeige „Kamera aktiv“ + Aus-Schalter; Gäste informieren (DSGVO)
- [ ] Universelle Wunsch-Suche über iTunes Search API (Deezer als Reserve) – zurückgestellt, erst eigene Bibliothek

## 4. Zurückgestellt
- [ ] Apple-Music-Songs über Music.app abspielen (Prototyp existierte, nicht übernommen)

## 5. Technik & Aufräumen
- [ ] `_backup_*`-Ordner löschen (Git versioniert jetzt)
- [ ] Remote-Repository (GitHub/GitLab) als externe Sicherung
- [ ] Mac-App bauen und testen (`npm run dist`)

## 6. Organisatorisch
- [ ] GEMA/Lizenz mit Veranstalter bzw. Location klären
- [ ] Abi-Song/Motto-Song des Jahrgangs erfragen
- [ ] Fehlende Kern-Hits besorgen (🎯 Repertoire → „Liste kopieren“)
- [ ] Technik-Check vor Ort: Strom, WLAN, Anschluss an die Anlage
