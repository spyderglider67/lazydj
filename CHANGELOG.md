# Changelog

All notable changes to LazyDJ. Newest first. Stable versions are tagged on `main` (`git tag`) and listed under
[Releases](https://github.com/spyderglider67/lazydj/releases). Deutsche Fassung: [docs/CHANGELOG.md](docs/CHANGELOG.md).

## 0.24.0 – in progress (branches `feature/cue`, `feature/phones-diag`) · CUE like a CDJ, headphone diagnostics
- **Headphone diagnostics:** if the device reports only 2 channels (common on Mac with a “Stereo” speaker configuration), Setup shows the fix (Audio MIDI Setup → Quadraphonic, or Windows sound → Quadraphonic); “Headphone test tone” says so instead of staying silent; new button **Test channels 1–4**; routing re-checked after a device change
- **Cue point visible:** orange triangle with line in the large and small waveform
- **Hold CUE = preview:** at the cue point the song plays while CUE is held; release = back to the cue; ▶ as well = keep playing (only then it counts as played). While playing, CUE jumps back and stops as before; stopped elsewhere, CUE sets a new cue
- Controller: CUE reports press and release (preview on the DDJ-ERGO too)

## 0.23.0 – 2026-12-01 · Suggestions for manual mixing, era slider
- **📅 ERA slider** next to the genres: decades from–to with two handles; drag = prefer (3 out of 4 songs), button: preferred → 🔒 only → all, right-click clears; ends taken from the library; saved
- Genre and era work together (prefer: 3 out of 4 satisfy both; “only” as a hard filter); with an era chosen, the core era from the birth year steps back; suggestions use both as a bonus
- Fix suggestions: the song just faded out on the other deck was wrongly treated as “next”
- Suggestions refresh immediately when era or genre change
- README screenshot updated (era slider, browse tree); user guide and release notes for 0.23
- **💡 Suggestions** in the library: the list gets narrower, “Fits next” appears on the right – based on the playing song (or the next one already loaded), rated like the automix (`rankNext`): mood/party time, birth year, tempo, key, energy, popularity, genre choice, playlist pool; no randomness
- Dance-floor sensor (when running): empty floor → safe hits, full floor → keep direction and energy +1, learned genres/decades move up
- Double-click/▶ = onto the free deck, 🎧 = pre-listen 30 s from the chorus on headphones (own player on the cue bus, 4-channel mode only)
- Internals: `pickNext` now uses `rankNext` (automix unchanged)

## 0.22.2 – 2026-12-01 · English changelog & release notes
- English changelog in the repository root (German version stays in `docs/CHANGELOG.md`)
- Copy-ready texts for GitHub releases: [docs/RELEASE-NOTES.md](docs/RELEASE-NOTES.md)
- User guide: hot cues are triggered from the controller (the on-screen pads have been hidden since 0.15)

## 0.22.1 – 2026-12-01 · README: requests & remote
- README (EN/DE): new section “Guest requests & DJ remote” with two phone screenshots (rendered from the pages' real CSS and texts: `docs/screenshots/make-phones.js`)

## 0.22.0 – 2026-12-01 · Browse, edit songs, user guide
- **📖 User guide** (`docs/en/USER-GUIDE.md`, German `docs/BEDIENUNGSANLEITUNG.md`): every feature, mouse/keyboard, party checklist, troubleshooting; linked from the README
- **📁 Browse tree** in the sidebar: folders as imported (common prefix like /Users/…/Music collapsed), 📅 decade → year, 🎼 genre → decade, 🎤 artists A–Z, 💿 albums A–Z, ✨ recently added, ⭐ favourites, 🆕 never played – each with a count. Click filters the library (click again or ✕ = everything), search applies on top; drag a node onto a playlist or right-click → “Create playlist”
- **✏️ Edit title, artist, year, genre:** right-click in the library or **F2**; with several songs selected, set shared fields at once
- Saved in the LazyDJ library only – the music file stays unchanged; re-import and “Re-read tags & genre” keep manual edits
- After changing title/artist, popularity, Deezer genre and cover are looked up again (only artist + title, if Deezer covers are allowed)
- **Fix genre “prefer”:** instead of the promised ~3 out of 4, small or less popular genres got only 40–55 % (the popularity threshold filtered them out first and the bonus was too weak). Now a fixed pattern: 3 songs from the genre, then one deliberate exception
- Fix: browse tree stayed empty when the library was shown before `browse.js` had loaded

## 0.21.4 – 2026-12-01 · Mac install hint
- README: macOS “Privacy & Security → Open Anyway” (since macOS 15, right-click → Open no longer helps); real clone URL

## 0.21.3 – 2026-11-30 · Download instructions
- Install instructions fixed (README, Windows guides): where the ZIP comes from (GitHub “Code → Download ZIP”, releases/tags or `git clone`); the unzipped folder is called e.g. `lazydj-main`

## 0.21.2 – 2026-11-30 · App icon
- **App icon** instead of the Electron logo: sloth on a dark rounded square (`build/icon.png` for macOS, `build/icon.ico` for Windows, made with `build/make-icon.py`); also in the Dock/taskbar when started from the project folder

## 0.21.1 – 2026-11-30 · README screenshots
- **README screenshots** (EN/DE): main window mid-transition and automix view with mood – rendered from the real HTML/CSS with sample data (`docs/screenshots/make.js`)
- Fix: the “LAZY·DJ” wordmark was entirely orange (only the “·” should be)

## 0.21.0 – 2026-11-30 · Logo & splash screen
- **Mascot logo** in cartoon style: relaxed sloth with headphones in front of a record (own design)
- **Splash screen** for about 2 s: spinning grooves, bobbing mascot, “Lazy DJ – plays while you party”; click skips
- Logo top left, in the automix view and in the README

## 0.20.0 – 2026-11-30 · Dance-floor sensor (experimental, off by default)
- **Webcam measures the dance floor** (⚙ Setup → 🕺 Dance-floor sensor): 160×90 greyscale frame differencing with the lighting rig's brightness removed and strobe frames dropped → activity + occupancy (8×5 cells) → score 0–100; calibration on an empty floor; preview with moving cells marked green
- **Mood messages** instead of a number: 6 levels from “😴 Dance floor empty – everyone's at the buffet” to “🔥 The house is on fire!” (3–4 variants each), trend arrow, smoothed over ~40 s with hysteresis
- **Automix view shows the mood** large at the top: emoji, message, mood bar and an emoji burst on every level change
- Score per song in 🕘 History and the set log
- **Automix reacts (optional):** learns per genre family and decade what works tonight and prefers it; mixes out earlier when the floor clearly empties (at most every 10 min)
- Privacy: local only, no images stored or sent, no face/person recognition

## 0.17.0 – 2026-11-30 · Playlists, copy fixed, architecture in the README
- **Playlists** in the sidebar: add songs via right-click or drag & drop (also several selected songs)
- Playlist view: rename, reorder, remove, double-click to load, total duration
- **▶ Add to automix list** (in playlist order) and **🎯 Automix only from this playlist** (chip at the top, click to clear; when it runs out the whole library is used again)
- Fix (0.16.1): “Copy list” and “Copy link” failed – the clipboard now goes through the main process

## 0.16.0 – 2026-11-30 · Automix view, covers, removing songs, polish (includes 0.14 and 0.15)
- **Automix view** (🖼 next to AUTOMIX, Esc = back, ⛶ full screen for a projector): cover band with played, current (large) and upcoming songs that slides along with the transition; title, progress, next transition, guest QR code
- **Album covers** from MP3 (ID3), M4A and FLAC; if missing, optionally looked up via the Deezer search (only artist + title sent), cached at 320 px; also in the library and on the decks
- **Mixer-style faders**; library columns reordered, genre and popularity sortable; tidier deck header with large remaining time
- **Placeholder tags** like “Track 01”, “artist”, “Various” detected → artist/title from the file name; existing library repaired once in the background
- **Library backups** hourly (last 5) with restore of titles/artists
- **Remove songs** (Delete/Backspace or right-click), skipped on re-import; restore removed songs; remove entries whose file is gone
- **Setup tidied** into cards: Audio & language, Automix, Library & online data, DJ controller

## 0.15.0 (part of 0.16.0) – Import with progress
- Folder import no longer freezes the window; progress bar with cancel; only new or changed files are read; report “new · updated · unchanged”
- **iCloud:** cloud-only files are detected and skipped instead of being downloaded one by one; tags are read in a separate thread with a time limit
- On-screen hot-cue pads hidden (controller HOT CUE still works, markers stay in the waveform)

## 0.14.0 (part of 0.16.0) – LazyDJ: new name, English, ready to share
- **New name “LazyDJ”**; existing library and settings from the old `abi-dj` data folder are kept
- **German/English switchable** (starts in the system language); song titles are never translated
- Guest page follows the phone's language, free **occasion** text; DJ remote follows the app language
- English README, `docs/en/`, bilingual start scripts

## 0.13.0 – 2026-11-29 · Visible automix (includes 0.12)
- **Crossfader, EQ and filter move on screen** during a transition (green = automix); channel meters show real levels
- **Touch = take over at the current position:** no volume jump, automix switches off
- **Soft takeover** on the controller (no motor faders): a control only grabs once it reaches the shown position
- Plan-ahead adjustable: 6, 10 or 15 songs; filters moved to the centre of the mixer

## 0.12.0 (part of 0.13.0) – Genres, original versions, layout
- **Genre detection** from tags of all formats and from Deezer, unified into **12 genre families**
- **Genre chips** in the app and on the remote: tap = prefer, hold/right-click = only this genre
- Big genre jump → echo-out or cut instead of a long blend
- **Original versions only** in automix (remix, extended, live, acoustic … skipped; ⭐ and requests still play)
- Waveforms side by side; controls moved into the top bar

## 0.11.0 – 2026-11-29 · Feedback from the Windows test
- **No versions of the same song** (remix, remaster, live, re-recording) in automix, list, requests and suggestions
- **Mix out earlier:** play-time windows per phase, also without structure analysis
- **Variety:** new **riser** and **drop mix** transitions, blend 8/16/32, never the same type three times in a row

## 0.10 – Mix points like a pro
- Per-bar structure analysis: bass, vocals, repetition → bass entry, vocal start, choruses
- Mix out in the play-time window at a phrase boundary, preferably after a chorus; mix in so the new bass lands on the bass swap; no vocals over vocals

## 0.9 – Song selection like a pro
- Popularity via the Deezer search (free, non-commercial, only artist + title)
- Peak time only well-known hits, warm-up saves the biggest bangers; exclusions by keyword and length
- ⭐ party hit and ⛔ never automatically; **set log** with automatic backup and CSV export

## 0.8 – DJ remote
- Phone remote via a protected DJ link (secret key, lock-out after failed attempts), live status via server-sent events
- Choose the next song, mix now, transition style (incl. new **cut**), crossfader, filter, bass kill, echo-out, play, master, automix

## 0.7 – Automix dramaturgy
- Blocks by era/language, breathers (~every 35 min), sing-along moments (~every 20 min)
- Audience birth year → core era preferred
- Repertoire of ~190 party hits with matching and a shopping list of missing core hits

## 0.6 – Project structure & pro-DJ skill
- Folders `src/`, `test/`, `docs/`, `scripts/`; `npm test`
- Faster keylock player, click-free loops

## 0.5 – Controller
- Pioneer DDJ-ERGO (mapping, LEDs, soft takeover, jog bend/scratch), MIDI learn & monitor
- Headphone pre-listening (4-channel), gain, echo FX, drag the waveform, Windows start

## 0.4 – Pro features
- DJ-software layout, phrase-accurate transitions (blend/filter/echo), autonomous automix with request planning
- Keylock (time-stretch), loops, 8 hot cues, quantize, guest suggestions, import report

## 0.1–0.3
- First Electron app, analysis, automix, request system with QR code
