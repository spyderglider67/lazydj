# Architektur

```
┌──────────────── Electron-Hauptprozess (src/main) ─────────────────┐
│ main.js        Fenster, Rechte (MIDI/Audio), Dateidialoge, Bibliothek (userData/library.json)
│ preload.js     sichere Brücke → window.api
│ tags.js        Tags aller Formate / Dateiname → Titel, Interpret, Jahr, Genre, Album; Platzhalter-Erkennung
│ cover.js       eingebettete Cover (ID3/MP4/FLAC), Deezer-Bild-Download
│ importer.js    Ordner-Scan asynchron, Tag-Leser im worker_thread mit Zeitlimit
│ popularity.js  Deezer-Suche: Bekanntheit, Album-Genre, Cover-Adresse
│ guest-server.js Wunsch-Server im WLAN (Suche, Wünsche, „Läuft gerade“, Vorschläge)
│ dj-remote.js   DJ-Fernbedienung: Schlüssel, Befehls-Whitelist, Status per SSE (Seite: dj-remote-page.js)
│ qr.js          QR-Code-Generator (ohne Abhängigkeiten)
└───────────────────────────────────────────────────────────────────┘
┌──────────────── Renderer (src/renderer) ──────────────────────────┐
│ analyzer.js    Analyse (Web Worker): BPM, Beatgrid, Downbeat, Phrasen, Intro/Outro, Key, Energie
│ deck-worklet.js AudioWorklet-Player: Resampling oder WSOLA-Keylock, Loops mit Überblendung
│ engine.js      Decks, Mixer (EQ/Filter/Gain/Fader/Crossfader), Kopfhörer-Bus, Echo,
│                Übergangsplanung & -automation, Jog/Scratch
│ app.js         Oberfläche, Bibliothek, Automix-DJ, Wünsche, Vorschläge, Setup
│ midi.js        Web-MIDI: DDJ-ERGO-Belegung, Soft-Takeover, LEDs, MIDI-Learn, Monitor
│ amview.js      Automix-Ansicht (Cover-Band), Cover-Zwischenspeicher, Stimmungs-Pille
│ playlists.js   Playlists (Pfade), „Automix nur aus Playlist“ (Pool für pickNext)
│ suggest.js     💡 Vorschläge fürs manuelle Mixen (rankNext wie Automix), Vorhören im Kopfhörer
│ browse.js      Durchsuchen-Baum: Ordner, Jahrzehnt/Jahr, Genre, Interpreten, Alben, intelligente Listen → Filter
│ floor.js       Tanzflächen-Sensor: ImageCapture → 160×90 Graustufen → Bilddifferenz (Helligkeit/Strobo bereinigt) →
│                Wert 0–100, Stimmungsstufen mit Hysterese, Wert pro Song (history.floor), floorBonus für pickNext, früher Ausstieg
└───────────────────────────────────────────────────────────────────┘
```

## Datenmodell eines Songs (Bibliothek)
| Feld | Bedeutung |
|---|---|
| `bpm`, `firstBeat` | Tempo und Zeit des ersten Beats (s) – Beatgrid: `firstBeat + n·60/bpm` |
| `down`, `phr` | Beat-Index des ersten Downbeats; Takt-Versatz der 8-Takt-Phrasen |
| `nBars`, `introBars`, `outroBar` | Takte gesamt; Intro-Länge; Takt, ab dem das Outro beginnt |
| `key` | Camelot (z. B. `8A` = a-Moll) |
| `en` | Energie 1–10 (Tempo, Onset-Dichte, Lautheit) |
| `conf` | Beat-Zuverlässigkeit (≥ 3 = sicher; sonst Echo-Out statt Blend) |
| `cues` | 8 Hot Cues (s) |

## Übergänge (engine.js)
`transitionType()` wählt: **Blend** 16/32 Takte (Tempo ±8 %, Key passt, sicherer Beat),
**Filter-Blend** 8 Takte (Key-Clash), **Echo-Out** (Tempo zu verschieden/unsicher).
`planTransition()` legt Start auf einen Takt (Outro-Beginn), `commitMix()` plant Gain/EQ/Filter-Automation;
Bass-Swap dort, wo im neuen Song das Intro endet. Phasenkorrektur während des Blends, danach Tempo sanft zurück.

## Automix & Wünsche (app.js)
`pickNext()`/`djScore()` (Gewichte in `DJ`): Blöcke, Atempausen, Mitsing-Momente, Kern-Ära, Rollen aus `src/data/repertoire.csv`; dazu Ziel-Energie der Stimmungskurve, `transitionCost()` (Tempo, Key, Energiesprung, Beat-Sicherheit),
Abwechslung (Interpret-Sperre), keine Wiederholung. `planWish()`: beste Position in den nächsten 4 Plätzen,
Schwelle steigt mit Wartezeit (Fairness), Veto über ✕.
