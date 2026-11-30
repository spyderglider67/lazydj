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
| **Decks** | keylock, loops, 8 hot cues, quantize, sync, headphone pre-listening (4-channel controllers) |
| **Analysis** | BPM, beat grid, key (Camelot), energy, intro/outro, chorus and vocals – runs in the background |
| **Automix view** | full-screen cover flow (🖼 next to AUTOMIX): played, current and upcoming album covers – the band slides from right to left during each transition; great on a projector |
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
3. **🌐 Popularity & genre (optional, recommended):** *⚙ Setup → Song selection* → *Fetch popularity & genre (Deezer)*.
   Takes about 20–30 minutes for 10,000 songs, needs internet once. Afterwards the automix plays well-known hits at peak time.
4. **🎚 Set the mood** in the top bar: evening arc, party all night, peak time or relaxed; enter the audience's typical **birth year** under *📱 Requests* – the automix favours their hits.
5. Press **AUTOMIX**. Tap a **genre chip** to prefer a genre (about 3 of 4 songs), hold it (or right-click) to play only that genre.
6. **📱 Requests:** *📱 Requests → Start request system*, show the QR code. Guests must be on the same Wi-Fi.
   Optional: enter an occasion (e.g. “Class of ’86 reunion”) – it appears as heading on the guest page.
7. **🎛 DJ remote:** after starting the request system, open *🎛 DJ remote* and scan that QR code with **your own** phone only.

Taking over: move the crossfader, a fader or a knob at any time – LazyDJ hands over exactly at the current position and switches the automix off.

More: [How it works](docs/en/HOW-IT-WORKS.md) · [DJ remote](docs/en/REMOTE.md) · [Pioneer DDJ-ERGO mapping](docs/en/MIDI-DDJ-ERGO.md)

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
                 analyzer.js (BPM/key/structure), app.js (library, automix, requests), midi.js (controller)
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
