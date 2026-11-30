# LazyDJ

**A desktop DJ app that plays the party for you – and lets you take over at any time.**
Two decks, a smart automix that picks the next song like a real DJ, phrase-accurate beat-matched transitions,
song requests from guests via QR code, a phone remote for the DJ and support for the Pioneer DDJ-ERGO controller.

🇩🇪 [Deutsche Anleitung → README.de.md](README.de.md)

| | |
|---|---|
| **Automix** | chooses songs by mood, evening arc (warm-up → peak), popularity, tempo, key, era and genre; never plays two versions of the same song; plays original versions only |
| **Transitions** | beat-matched blends (8/16/32 bars) with bass swap, filter blend, riser, drop mix, echo out, cut – chosen per situation, mixed out after the chorus and in where the bass starts |
| **Visible automix** | crossfader, EQ and filter move on screen while the automix mixes; touch anything to take over smoothly |
| **Guests** | scan a QR code, search your library, request songs – planned in automatically, with your veto |
| **DJ remote** | control everything from your phone (next song, mix now, transition style, genre, crossfader, filter) |
| **Decks** | keylock, loops, hot cues (via controller), quantize, sync, headphone pre-listening (4-channel controllers), real mixer-style faders |
| **Analysis** | BPM, beat grid, key (Camelot), energy, intro/outro, chorus and vocals – runs in the background |
| **Automix view** | full-screen cover flow (🖼 next to AUTOMIX): played, current and upcoming album covers – the band slides from right to left during each transition; great on a projector |
| **Library** | fast import with progress (iCloud-aware), album covers (embedded or Deezer), placeholder tags like “Track 01” repaired from file names, remove/restore songs, hourly backups |
| **Playlists** | own playlists in the sidebar (right-click or drag & drop); add them to the automix list in order, or let the automix pick only from one playlist |
| **Languages** | English and German, follows the system language, switch any time (button next to the logo) |

Runs on **Windows 10/11** and **macOS**. No subscription, no cloud: your music stays on your computer.

---

## Quick start

### Windows
1. Install **Node.js LTS** from <https://nodejs.org> (once).
2. Unzip the LazyDJ folder (right-click → *Extract All*) – do not start it from inside the ZIP.
3. Double-click **`start.bat`**. The first start downloads Electron (1–3 minutes).

Step-by-step guide with troubleshooting: [docs/en/INSTALL-WINDOWS.txt](docs/en/INSTALL-WINDOWS.txt)

### macOS
1. Install **Node.js LTS** from <https://nodejs.org> (once).
2. In Finder, double-click **`start.command`** (if macOS blocks it: right-click → *Open*).
   Or in Terminal: `npm install && npm start`.

### From source (developers)
```bash
git clone <repository-url> lazydj
cd lazydj
npm install
npm start        # run the app
npm test         # run all simulations (no audio hardware needed)
npm run dist     # build a macOS .dmg   ·   npm run dist:win → Windows installer
```

---

## First steps
1. **📚 Import music:** *🎵 Library* → **＋ Folder**. Subfolders are included. Analysis runs in the background (progress at the top).
   Only DRM-free files work (MP3, M4A, WAV, FLAC, OGG, AIFF). Apple Music downloads (.m4p) are copy-protected and skipped.
2. **🔊 Audio:** *⚙ Setup* → choose the output device. With a 4-channel controller (e.g. DDJ-ERGO) enable *4-channel mode* for headphone pre-listening.
3. **🌐 Popularity & genre (optional, recommended):** *⚙ Setup → Library & online data* → *Fetch popularity & genre (Deezer)*.
   Takes about 20–30 minutes for 10,000 songs, needs internet once. Afterwards the automix plays well-known hits at peak time.
4. **🎚 Set the mood** in the top bar: evening arc, party all night, peak time or relaxed; enter the audience's typical **birth year** under *📱 Requests* – the automix favours their hits.
5. Press **AUTOMIX**. Tap a **genre chip** to prefer a genre (about 3 of 4 songs), hold it (or right-click) to play only that genre.
6. **📱 Requests:** *📱 Requests → Start request system*, show the QR code. Guests must be on the same Wi-Fi.
   Optional: enter an occasion (e.g. “Class of ’86 reunion”) – it appears as heading on the guest page.
7. **🎛 DJ remote:** after starting the request system, open *🎛 DJ remote* and scan that QR code with **your own** phone only.

Taking over: move the crossfader, a fader or a knob at any time – LazyDJ hands over exactly at the current position and switches the automix off.

More: [How it works](docs/en/HOW-IT-WORKS.md) · [DJ remote](docs/en/REMOTE.md) · [Pioneer DDJ-ERGO mapping](docs/en/MIDI-DDJ-ERGO.md)

---

## How it works (in short)
1. **Analysis** – every song is decoded and analysed in a background worker: tempo and beat grid (onset comb filter), downbeat and
   8-bar phrases, key (FFT → pitch-class profile → Camelot code), energy, intro/outro, and per bar: bass, vocals and repeated parts (choruses).
   Tags and covers are read from the files; popularity and album genre can be fetched once from Deezer.
2. **Song choice** – about five times per second the automix scores every candidate: popularity (only hits at peak time, the biggest
   saved for later), target energy of the evening phase, tempo and key match, era blocks, sing-along moments, breathers, variety and the chosen
   genre/playlist. Already played songs and other versions of them (remix, maxi, live …) are excluded.
3. **Mix points** – out inside a play window (peak time ≈ 2:15–3:15) at a phrase boundary, ideally after a chorus; in so that the new
   song's bass enters exactly at the bass swap. Vocals over vocals are avoided.
4. **Transition** – blend 8/16/32 bars, filter blend, riser, drop mix, cut or echo out, varied and never three times the same in a row.
   All fader/EQ/filter moves are sample-accurate Web Audio automation; the app records them and shows them on screen.
5. **Playback** – an AudioWorklet player with WSOLA time stretching (keylock). The position is a pure function of time, so engine,
   player, loops and hot cues always agree.

Details: [docs/en/HOW-IT-WORKS.md](docs/en/HOW-IT-WORKS.md)

## Status & roadmap
**Current stable version:** see the latest tag (`git tag`) and [docs/CHANGELOG.md](docs/CHANGELOG.md) (German).
The app has been used with a 10,000-song library on macOS and Windows; first real event: a class reunion in 2026.

| Next up | |
|---|---|
| **Beat grid correction** | fix half/double tempo or a shifted downbeat by hand (½, ×2, nudge grid, “downbeat here”) – the most important gap |
| **Effects row** | echo, reverb, flanger, bitcrusher, trans gate, brake – under the loop row, with a mix knob |
| **Other controllers** | export/import mappings, a short controller wizard, ready-made mappings for common models (today: MIDI learn works with any MIDI controller) |
| **Dance-floor sensor** | optional webcam measuring how full and active the dance floor is (locally, no images stored) – the automix reacts and learns |

**Ideas:** club profile for house/techno (long blends, BPM blocks), time-based event planner (reception, dinner, speeches, party),
thumbs up/down from guests and on the remote, microphone ducking, set recording, keyboard shortcuts, filling in missing titles of untagged
compilation CDs via Deezer track lists, merging duplicate files.

**To be tested on real hardware:** DDJ-ERGO jog wheels/LEDs/pre-listening, request system with many phones on venue Wi-Fi (client
isolation → own router/hotspot), DJ remote on a real phone, long automix runs with set-log review.

Full German to-do list: [docs/OFFENE-PUNKTE.md](docs/OFFENE-PUNKTE.md) · project status: [docs/PROJEKTSTAND.md](docs/PROJEKTSTAND.md)

---

## Privacy & network
- Everything runs locally. The request server only listens in your local Wi-Fi and only while you start it.
- Guest names are kept in memory for the running session only.
- The optional popularity/genre lookup sends **only artist and title** to the public Deezer search API
  (free, non-commercial use – check Deezer's terms before using LazyDJ commercially).
- Playing music in public may require a licence (e.g. GEMA in Germany) – check with the venue or organiser.

## Project structure
```
src/main/        Electron main process: window, files, tags, request server, DJ remote, QR codes, Deezer lookup
src/renderer/    UI & audio: i18n.js, engine.js (decks, mixer, transitions), deck-worklet.js (keylock player),
                 analyzer.js (BPM/key/structure), app.js (library, automix, requests), midi.js (controller),
                 amview.js (automix view & covers), playlists.js (playlists)
src/data/        repertoire.csv – curated party hits 1976–2026 (role, energy, sing-along)
test/            simulations without audio hardware (npm test)
docs/            documentation (English in docs/en, German in docs/)
scripts/         macOS start script (Windows: start.bat in the root folder)
.claude/skills/  profi-dj – professional DJ knowledge used for development with Claude
```
No runtime dependencies: everything (FFT, BPM/key detection, time stretching, QR codes, tag reader) is written from scratch.
Only `electron` and `electron-builder` are used as development dependencies.

## Contributing
Run `npm test` before every commit. Source code comments, internal docs and commit messages are in German;
UI texts are German in the source and translated in `src/renderer/i18n.js` – add new UI texts there
(the test `test/sprache.test.js` fails if a German UI text has no English translation).
