# How LazyDJ works

A plain-language overview of what happens inside the app. German version with more detail: [../SO-FUNKTIONIERT-ES.md](../SO-FUNKTIONIERT-ES.md).

## Two parts
LazyDJ is an **Electron app**: a built-in Chromium browser (user interface and audio) plus Node.js (files and network).
For security the interface cannot touch the disk or network directly – it asks the main process, which only runs a fixed set of allowed commands.

```
Main process (Node.js) – src/main        Interface (Chromium) – src/renderer
  main.js        window, dialogs, library     i18n.js         German/English
  tags.js        read tags (all formats)      analyzer.js     song analysis (background worker)
  popularity.js  Deezer lookup (optional)     deck-worklet.js playback with keylock (audio thread)
  guest-server   request page in local Wi-Fi  engine.js       decks, mixer, effects, transitions
  dj-remote      phone remote (secret link)   app.js          library, automix, requests
  qr.js          QR codes                     midi.js         DJ controller, LEDs, MIDI learn
                                              amview.js       automix view, covers
                                              playlists.js    playlists
                                              floor.js        dance-floor sensor (optional)
```

## 1. Import and analysis
Each song is decoded, reduced to mono at ~11 kHz and analysed in a background worker:
- **Tempo & beat grid** from onsets (comb filter) → BPM, first beat, downbeat, 8-bar phrases
- **Key**: FFT → strength of the 12 pitch classes → compared with major/minor profiles → Camelot code (e.g. `8A` = A minor)
- **Energy, intro and outro** from loudness per bar
- **Structure per bar**: bass, vocals and repetition (choruses) → bass entry, vocal start, chorus phrases
- **Tags** (title, artist, year, genre) from MP3, M4A, FLAC, OGG, WAV and AIFF; optionally popularity and album genre from Deezer

Results are stored in `library.json` in the app data folder.

## 2. Playback
Each deck is a chain of Web Audio nodes: player → gain → EQ low/mid/high → filter → automix volume → channel fader → crossfader → master → limiter.
The player runs in the audio thread. With **keylock** it uses WSOLA time stretching (tempo changes, pitch stays).
The playback position is always a pure function of time, so engine and player agree exactly – also with loops, hot cues and scratching.

## 3. Automix – the “DJ in the head”
About five times per second the app checks:
1. **What next?** Each candidate gets points for popularity (only hits at peak time, the biggest ones saved for later), the target energy of the
   evening phase, tempo and key match, era blocks, sing-along moments, breathers, variety and – if chosen – **genre**
   (preferred ≈ 3 of 4 songs, or only one genre). Excluded: songs already played **and other versions of them**, remixes/extended/live versions,
   ⛔ songs, Christmas songs etc.
2. **Where out, where in?** Exit inside the play window (peak time 2:15–3:15) at a phrase boundary, ideally after a chorus.
   Entry so that the new song's bass starts exactly at the bass swap. Vocals over vocals are avoided.
3. **How?** Blend 8/16/32, filter blend, riser, drop mix, cut or echo out – never three times the same type in a row;
   big genre jumps prefer echo out or cut.

All fader, EQ and filter movements are scheduled sample-accurately as AudioParam automation. LazyDJ records these schedules and
shows them on screen (green glowing controls). If you touch a control during a transition, the app takes over exactly the current state.

Every played song is written to the **set log** (play time, transition, entry/exit, popularity) – saved automatically, exportable as CSV.

## 4. Guest requests and remote
A small web server in the **local Wi-Fi** serves two pages: the **guest page** (QR code; search, request, “fits right now” suggestions;
max. 3 requests per device per 15 minutes; follows the phone's language) and the **DJ remote** (separate QR code with secret key).
All input is validated; guest texts are only displayed as plain text. Guest names are not stored permanently.

## 5. Dance-floor sensor (optional, experimental)
A webcam pointed at the dance floor delivers 160×90 greyscale frames (5 per second, via `ImageCapture`). Each frame is compared with the previous one;
the change in overall brightness (party lights) is subtracted first and flash/strobe frames are dropped. What remains is the share of moving pixels
(activity) and how many of 40 floor cells are busy (occupancy) → a score 0–100 relative to a calibration on the empty floor.
A slow average (≈ 40 s) with hysteresis drives six mood levels with witty messages and a trend arrow – in the top bar and, big and animated,
in the automix view. Every song gets an average score (shown in history and set log). Optionally the automix learns which genres and decades
work tonight and mixes out earlier if the floor clearly empties. Nothing is stored or sent; no faces or persons are recognised.

## 6. Controller
Via **Web MIDI** the app receives the messages of the Pioneer DDJ-ERGO, maps them to app functions and sends LED states back.
Every function can be re-mapped with **MIDI learn**; a MIDI monitor shows all incoming messages.

## Libraries
No runtime libraries. FFT, BPM/key detection, structure analysis, WSOLA keylock, tag reader, QR generator and CSV export are written from scratch.
Development only: `electron`, `electron-builder`. External service (on request only): Deezer search – sends artist and title only.
