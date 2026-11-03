# Changelog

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
