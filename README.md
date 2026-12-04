<p align="center"><img src="src/renderer/img/mascot.svg" width="170" alt="LazyDJ mascot – a relaxed sloth with headphones on a vinyl record"></p>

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
| **Genre & era** | genre chips plus an ERA slider (decades from–to): prefer (3 out of 4 songs) or “only”, combinable – e.g. 80s rock |
| **Manual mixing help** | 💡 suggestions next to the library: what fits next to the playing song – rated like the automix (party time, audience, tempo, key, genre, dance floor); load with a double-click, pre-listen on headphones |
| **Decks** | keylock, loops, hot cues (via controller), quantize, sync, headphone pre-listening (4-channel controllers), real mixer-style faders |
| **Analysis** | BPM, beat grid, key (Camelot), energy, intro/outro, chorus and vocals – runs in the background |
| **Automix view** | full-screen cover flow (🖼 next to AUTOMIX): played, current and upcoming album covers – the band slides from right to left during each transition; great on a projector |
| **Library** | fast import with progress (iCloud-aware), album covers (embedded or Deezer), placeholder tags like “Track 01” repaired from file names, browse tree (folders as imported, decade → year, genre → decade, artists, albums, recently added, never played), edit title/artist/year/genre (right-click or F2, file stays untouched), remove/restore songs, hourly backups |
| **Playlists** | own playlists in the sidebar (right-click or drag & drop); add them to the automix list in order, or let the automix pick only from one playlist |
| **Dance-floor sensor** | optional webcam (experimental): measures how full and active the dance floor is, shows witty mood messages with a trend (“Tumbleweed…” → “The house is on fire! 🔥”), big and animated in the automix view; can let the automix favour what works tonight and mix out earlier when the floor empties |
| **Languages** | English and German, follows the system language, switch any time (button next to the logo) |

Runs on **Windows 10/11** and **macOS**. No subscription, no cloud: your music stays on your computer.

## Screenshots
**Mixer in the middle of an automix transition** – crossfader and EQs move on their own (green), covers in the library, genre chips and the dance-floor mood at the top:

![LazyDJ main window during an automix transition](docs/screenshots/main-en.svg)

**Automix view** (🖼 next to AUTOMIX) – the cover band slides from right to left during the transition; the dance-floor sensor reports “The house is on fire!”:

![LazyDJ automix view with cover flow and dance-floor mood](docs/screenshots/automix-en.svg)

<sub>Rendered from the app's real HTML/CSS with sample data (`node docs/screenshots/make.js`).</sub>

## Guest requests & DJ remote
Two small web pages that LazyDJ serves in your **local Wi-Fi** – no app to install, no cloud, no account. Guests and you just scan a QR code.

<p align="center">
  <img src="docs/screenshots/guest-en.svg" width="320" alt="Guest page on a phone: now playing, songs that fit right now, search and request">
  &nbsp;&nbsp;
  <img src="docs/screenshots/remote-en.svg" width="320" alt="DJ remote on a phone: next song, mix now, transition style, genre, both decks">
</p>
<p align="center"><sub><b>Left:</b> guest page · <b>Right:</b> DJ remote (rendered from the pages' real CSS and texts, <code>node docs/screenshots/make-phones.js</code>)</sub></p>

**📱 Guest requests** – *📱 Requests → Start request system → Show QR large*
- Guests see **what's playing and what's next**, a list **“🔥 Fits right now”** (songs from your library that fit the current song and mood) and can **search your whole library**.
- One tap on **Request** sends the wish – optionally with a name. If several guests request the same song, its votes add up and it moves forward.
- With **“Plan requests automatically”** the automix places each request at a spot where tempo, key and energy fit – not as a hard jump. Without it, you decide in the request list (✓ plan · ⏭ next · ✕ reject).
- An **occasion** you enter (e.g. *“Class of ’86 – 40th reunion”*) is shown as the page heading. The page follows the phone's language (German/English).
- Fair and safe: max. **3 requests per device in 15 minutes**, every input is validated, names are only kept for the running session.

**🎛 DJ remote** – *📱 Requests → 🎛 DJ remote*, scan with **your own** phone and bookmark it
- **🎛 Now:** both decks live (title, progress, BPM, time left), next transition with countdown, big **⏭ Mix now**, **style of the next transition** (Auto, Blend 16/32, Filter, Riser, Drop, Echo-Out, Cut), **genre** (tap = prefer, hold = only), play/pause, echo-out, bass kill, filter per deck, crossfader and master, automix on/off.
- **🔁 Queue:** move songs up, strike them, or ⛔ never play again automatically. **🔎 Search:** whole library → ⏭ up next or ＋ to the end. **📱 Requests:** accept, prioritise or reject wishes (badge shows open ones).
- Grabbing a live control takes over the running transition smoothly at its current position.
- The link contains a **secret key** – don't show this QR code to guests. After 20 wrong attempts a device is locked for 10 minutes. More: [docs/en/REMOTE.md](docs/en/REMOTE.md).

---

## Quick start

### Download
- **Latest version as ZIP:** on this page click the green **Code** button → **Download ZIP**,
  or open **[Releases](../../releases)** / **[Tags](../../tags)** and download *Source code (zip)* of the newest version.
- **Or with Git:** `git clone https://github.com/spyderglider67/lazydj.git`

The ZIP contains the folder `lazydj-main` (or `lazydj-0.21.2` etc.) – the name does not matter.

### Windows
1. Install **Node.js LTS** from <https://nodejs.org> (once).
2. Unzip the downloaded ZIP (right-click → *Extract All*) – do not start it from inside the ZIP.
3. In the extracted folder double-click **`start.bat`**. The first start downloads Electron (1–3 minutes).

Step-by-step guide with troubleshooting: [docs/en/INSTALL-WINDOWS.txt](docs/en/INSTALL-WINDOWS.txt)

### macOS
1. Install **Node.js LTS** from <https://nodejs.org> (once).
2. Unzip the downloaded ZIP (double-click in Finder).
3. In the extracted folder double-click **`start.command`**. The first start downloads Electron (1–3 minutes).
4. If macOS says the file "cannot be opened" (it comes from the internet and is not signed):
   **System Settings → Privacy & Security** → scroll down → **Open Anyway** next to `start.command`
   (on older macOS: right-click → *Open*). Only needed once.
   Alternatively in Terminal: `cd` into the folder, then `npm install && npm start`.
5. **DJ controller with headphones (e.g. DDJ-ERGO):** if Setup shows “Device has 2 output channels”, open *Audio MIDI Setup* → select the controller → *Configure Speakers …* → *Quadraphonic* → restart LazyDJ. Otherwise pre-listening on headphones stays silent.

### From source (developers)
```bash
git clone https://github.com/spyderglider67/lazydj.git lazydj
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

📖 **[User guide](docs/en/USER-GUIDE.md)** – every feature, shortcuts, party checklist, troubleshooting.

More: [Changelog](CHANGELOG.md) · [How it works](docs/en/HOW-IT-WORKS.md) · [DJ remote](docs/en/REMOTE.md) · [Pioneer DDJ-ERGO mapping](docs/en/MIDI-DDJ-ERGO.md)

---

## How it works – architecture for the curious

LazyDJ is a plain **Electron** app: no framework, no bundler, no runtime npm packages. Two processes talk over a narrow, whitelisted IPC bridge.

```mermaid
flowchart LR
  subgraph MAIN["Main process · Node.js (src/main)"]
    direction TB
    M[main.js<br/>window, dialogs, IPC whitelist,<br/>library.json + hourly backups]
    IMP[importer.js<br/>async folder scan,<br/>tag reader thread]
    TAG[tags.js · cover.js<br/>ID3 · MP4 · FLAC · Vorbis · RIFF]
    POP[popularity.js<br/>Deezer search · throttled]
    GS[guest-server.js · dj-remote.js<br/>HTTP + SSE, local Wi-Fi only]
    QR[qr.js]
  end
  subgraph REN["Renderer · Chromium (src/renderer)"]
    direction TB
    APP[app.js<br/>library · automix brain ·<br/>requests · set log]
    ENG[engine.js<br/>2 decks · mixer · FX ·<br/>transition scheduler]
    WL[deck-worklet.js<br/>AudioWorklet · WSOLA keylock]
    AN[analyzer.js<br/>Web Worker · BPM · key · structure]
    MIDI[midi.js<br/>Web MIDI · mappings · soft takeover]
    UI[i18n.js · amview.js · playlists.js · browse.js · suggest.js · floor.js]
  end
  PHONE1([Guest phones]) -- QR / HTTP --> GS
  PHONE2([DJ phone]) -- secret link / SSE --> GS
  CTRL([DJ controller]) -- MIDI --> MIDI
  CAM([Webcam · optional]) -- 160×90 greyscale, local --> UI
  DZ[(Deezer API)] -. artist + title only .- POP
  M <-->|preload.js · contextBridge| APP
  APP --> ENG --> WL --> OUT([Audio out · 2 or 4 channels])
  APP <--> AN
  MIDI --> ENG
```

| Module | Responsibility |
|---|---|
| `main.js` | window, file dialogs, the only place with disk access; persists `library.json` (+ hourly backups) and set logs |
| `preload.js` | `contextBridge` → `window.api`: a fixed list of commands, nothing else reaches Node |
| `importer.js` | non-blocking folder scan with progress/cancel; tags read in a `worker_thread` with a per-file timeout (iCloud-safe) |
| `tags.js`, `cover.js` | own parsers for ID3v1/v2.2–2.4, MP4/M4A atoms, FLAC/OGG Vorbis comments, WAV/AIFF; embedded covers; placeholder-tag repair |
| `popularity.js` | optional Deezer search (popularity, album genre, cover URL), throttled and cached |
| `guest-server.js`, `dj-remote*.js` | tiny HTTP server for the guest request page and the DJ remote (token, rate limit, lockout, SSE status) |
| `analyzer.js` | Web Worker: decode → mono 11 kHz → onset envelope → comb-filter BPM, beat grid, downbeat, phrases; FFT chroma → Krumhansl key → Camelot; per-bar bass/vocal/repetition |
| `engine.js` | Web Audio graph per deck (gain → 3-band EQ → filter → automix gain → fader → crossfader → master → limiter), echo send, PFL bus; plans transitions as **AudioParam automation** and records it (`trackParam`) so the UI can show it |
| `deck-worklet.js` | the player: AudioWorklet with WSOLA time stretching; position is a pure function of time `p(t) = off + (t − t0) · rate`, folded into loops |
| `app.js` | library, sorting/search, **automix brain** (`djScore`, `pickNext`, mix points, play windows), requests with veto, set log, setup |
| `midi.js` | Web MIDI, DDJ-ERGO preset, MIDI learn, LEDs, soft takeover after automix moves |
| `i18n.js` | German source texts, English via dictionary + patterns, live DOM translation (MutationObserver) |
| `amview.js`, `playlists.js` | full-screen cover flow, cover cache; playlists and “automix only from playlist” |
| `suggest.js` | 💡 suggestions panel: `rankNext(…, { suggest: true })` from app.js (same scoring as the automix, no randomness, floor-aware), headphone pre-listen on the cue bus |
| `browse.js` | browse tree: folders (common prefix collapsed), decade/year, genre/decade, artists/albums A–Z, smart lists; node id → filter for the library |
| `floor.js` | dance-floor sensor: frame differencing on 160×90 greyscale (global brightness removed, strobe frames dropped) → activity + 8×5 occupancy → score 0–100; slow mood levels with hysteresis; per-song score; optional learning per genre/decade and early mix-out |

**A transition, step by step:** `autoTick()` (≈5×/s) → `pickNext()` scores candidates (popularity, target energy of the evening phase,
tempo/key distance, era, genre, playlist, variety; excludes played works and other versions) → `planTransition()` picks the exit bar
(phrase boundary inside the play window, after a chorus) and entry bar (bass entry hits the bass swap) and the type (blend 8/16/32, filter,
riser, drop, echo, cut) → `commitMix()` schedules every fader/EQ/filter move sample-accurately → a phase correction keeps both decks locked
→ `finishMix()` stops the old deck. Nothing in this path uses timers for audio.

**Data:** everything lives in the app data folder – `library.json` (analysis, tags, popularity, flags), `covers/` (320 px JPEGs),
`set-protokolle/` (CSV per evening), `dj-token`; UI settings in `localStorage`. Music files are only read, never modified.

**Tests:** `npm test` runs 20+ Node-only simulations with a mocked Web Audio/DOM: analysis accuracy on synthetic songs, keylock pitch,
transition automation, loops, whole automix evenings in seconds, MIDI, servers, i18n coverage, import, covers.

Plain-language version: [docs/en/HOW-IT-WORKS.md](docs/en/HOW-IT-WORKS.md)

## Status & roadmap
**Current stable version:** see the latest tag (`git tag`) and [CHANGELOG.md](CHANGELOG.md) · [Releases](https://github.com/spyderglider67/lazydj/releases).
The app has been used with a 10,000-song library on macOS and Windows; first real event: a class reunion in 2026.

| Next up | |
|---|---|
| **Beat grid correction** | fix half/double tempo or a shifted downbeat by hand (½, ×2, nudge grid, “downbeat here”) – the most important gap |
| **Effects row** | echo, reverb, flanger, bitcrusher, trans gate, brake – under the loop row, with a mix knob |
| **Other controllers** | export/import mappings, a short controller wizard, ready-made mappings for common models (today: MIDI learn works with any MIDI controller) |

**Ideas:** club profile for house/techno (long blends, BPM blocks), time-based event planner (reception, dinner, speeches, party),
thumbs up/down from guests and on the remote, microphone ducking, set recording, keyboard shortcuts, filling in missing titles of untagged
compilation CDs via Deezer track lists, merging duplicate files.

**Recently added:** dance-floor sensor (experimental – please test at a real party: camera angle, party lights, calibration).

**To be tested on real hardware:** DDJ-ERGO jog wheels/LEDs/pre-listening, request system with many phones on venue Wi-Fi (client
isolation → own router/hotspot), DJ remote on a real phone, long automix runs with set-log review.

Full German to-do list: [docs/OFFENE-PUNKTE.md](docs/OFFENE-PUNKTE.md) · project status: [docs/PROJEKTSTAND.md](docs/PROJEKTSTAND.md)

---

## Privacy & network
- Everything runs locally. The request server only listens in your local Wi-Fi and only while you start it.
- Guest names are kept in memory for the running session only.
- The optional dance-floor camera only runs after you switch it on (red dot in the top bar); it analyses 160×90 greyscale frames locally, stores and sends no images and recognises no faces or persons. Please tell your guests (e.g. a small sign).
- The optional popularity/genre lookup sends **only artist and title** to the public Deezer search API
  (free, non-commercial use – check Deezer's terms before using LazyDJ commercially).
- Playing music in public may require a licence (e.g. GEMA in Germany) – check with the venue or organiser.

## Project structure
```
src/main/        Electron main process: window, files, tags, request server, DJ remote, QR codes, Deezer lookup
src/renderer/    UI & audio: i18n.js, engine.js (decks, mixer, transitions), deck-worklet.js (keylock player),
                 analyzer.js (BPM/key/structure), app.js (library, automix, requests), midi.js (controller),
                 amview.js (automix view & covers), playlists.js (playlists), browse.js (browse tree), floor.js (dance-floor sensor)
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
