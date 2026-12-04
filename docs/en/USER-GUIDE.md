# LazyDJ – User guide

*As of v0.23 · Deutsche Fassung: [docs/BEDIENUNGSANLEITUNG.md](../BEDIENUNGSANLEITUNG.md)*

LazyDJ plays while you party: the app analyses your music, picks fitting songs and mixes them like a DJ.
You can step in at any time, and your guests can send requests from their phones.

**Contents**
1. [The screen at a glance](#1-the-screen-at-a-glance)
2. [Party-ready in 5 minutes](#2-party-ready-in-5-minutes)
3. [Library](#3-library)
4. [Automix](#4-automix)
5. [DJing yourself: decks and mixer](#5-djing-yourself-decks-and-mixer)
6. [Playlists](#6-playlists)
7. [Guest requests and DJ remote](#7-guest-requests-and-dj-remote)
8. [Repertoire, history and set log](#8-repertoire-history-and-set-log)
9. [Dance-floor sensor (experimental)](#9-dance-floor-sensor-experimental)
10. [DJ controller (MIDI)](#10-dj-controller-midi)
11. [Setup – all settings](#11-setup--all-settings)
12. [Mouse and keyboard – cheat sheet](#12-mouse-and-keyboard--cheat-sheet)
13. [Party-night checklist](#13-party-night-checklist)
14. [Troubleshooting](#14-troubleshooting)

---

## 1. The screen at a glance

```
┌ Top bar: logo · analysis progress · 🎚 mood · GENRE chips · ERA · 📱 requests · clock · MASTER · AUTOMIX · DE/EN ┐
├ Waveforms deck A │ deck B (side by side, zoom ＋/−)                                                     ┤
├ Deck A                 │ Mixer: filter A/B · EQ · faders · crossfader │                 Deck B              ┤
├ Sidebar                │ Main area (depends on the view)                                                    ┤
│  🎵 Library             │  Library: search, ＋ Files, ＋ Folder, song list with covers                       │
│  🔁 Automix             │  Automix: planned songs with transitions                                          │
│  📱 Requests            │  Requests: request system, QR codes, birth year                                   │
│  🕘 History             │  History: played songs, set log                                                   │
│  🎯 Repertoire          │  Repertoire: which party hits are still missing?                                  │
│  ⚙ Setup                │  Setup: audio, automix, library, sensor, controller                               │
│  BROWSE (tree)          │                                                                                   │
│  PLAYLISTS              │                                                                                   │
└────────────────────────┴───────────────────────────────────────────────────────────────────────────────────┘
```

- **Controls glowing green** show what the automix is moving right now. Grab one and you take over at exactly that
  position – the sound does not jump.
- Almost every control has a **tooltip**: hover for a moment.
- **Language:** the **EN/DE** button top right (starts in the system language).

---

## 2. Party-ready in 5 minutes

1. **Import music:** *🎵 Library* → **＋ Folder**. Subfolders are included; analysis (tempo, beat grid, key, energy,
   intro/outro, choruses) runs in the background – progress in the top bar.
2. **Audio output:** *⚙ Setup → Audio & language* → choose the output device.
3. **Fetch popularity & genre** (once, needs internet): *⚙ Setup → Library & online data* →
   **🌐 Fetch popularity & genre (Deezer)**. About 20–30 minutes for 10,000 songs.
4. **Set the audience:** enter the **birth year** under *📱 Requests*, choose the **🎚 mood** at the top.
5. Press **AUTOMIX** – done.

---

## 3. Library

### Importing
- **＋ Folder** reads a folder including subfolders, **＋ Files** single files; you can also drag files into the window.
- Re-importing the same folder only reads **new or changed** files – fast even for big collections.
- **iCloud:** files that only exist in the cloud are detected and reported. Choose “Download Now” in Finder and import again.
- Formats: MP3, M4A/AAC, WAV, FLAC, OGG, AIFF. Copy-protected Apple Music files (.m4p) are skipped.

### Browse (tree in the sidebar)
For digging around when you don't have a specific title in mind:

| Branch | Contents |
|---|---|
| 📁 Folders | your folder structure as imported |
| 📅 Decades | 1980s → 1985 … (+ “no year”) |
| 🎼 Genres | genre family → decade |
| 🎤 Artists / 💿 Albums | by first letter A–Z (“The Beatles” is under B) |
| ✨ Recently added · ⭐ Favourites · 🆕 Never played | smart lists |

- **Click** an entry to filter the list on the right; above the list you see e.g. “📂 1980s › 1985 ✕”.
  Click again, **✕** or *🎵 Library* shows everything.
- The **search** applies on top: folder “80s” + search “128” = all 80s songs at 128 BPM.
- **Drag** an entry onto a playlist or **right-click → Create playlist** to take over all its songs.

### Search, sort, select
- **Search box:** title, artist, BPM, key, genre or year – several words = all must match.
- **Click a column header** to sort (again = reverse).
- **Click** selects, **Shift-click** a range, **Cmd/Ctrl-click** adds single songs.
- **Double-click** loads onto the free deck; buttons **A**/**B** onto a specific deck; **＋** adds to the automix list.

### Columns and marks
- **Genre** is unified into 12 families (tooltip shows the original genre). Source: file tag, else repertoire, else Deezer.
- **Popularity** (bar): from Deezer, repertoire hits at least 80.
- **⭐ party hit:** played preferentially (even if it is a remix). **⛔** = never play automatically.
- **Status:** ✓ analysed · *waiting* · *analysing…* · *beat uncertain* (transition by echo-out) · *error* · *file missing* · *played*.

### Editing songs ✏️
Fix wrong or missing info (“Track 1”, “artist”):
- **Right-click → ✏️ Edit title/artist …** or select the song and press **F2**.
- With several songs selected you set shared fields (e.g. the same artist) at once.
- Saved **in LazyDJ only** – the music file stays unchanged. Re-import and “Re-read tags & genre” will not overwrite your fix.
- After changing title/artist, LazyDJ looks up popularity, genre and cover again.

### Removing and restoring
- **Delete**/**Backspace** or **right-click → 🗑 Remove from library** (files stay on disk).
  Removed songs do not come back on the next import.
- *⚙ Setup → Library & online data:* **Restore removed songs**, **🧹 Remove entries without file**
  (for deleted/moved files) and **backups** (hourly, last 5) for titles and artists.

### Covers
Covers come from the file or – if allowed – from Deezer (only artist and title are sent) and are cached.
No internet is needed at the party.

---

## 4. Automix

### Start and steer
- **AUTOMIX** (top) switches it on/off. The app loads, mixes and plans by itself.
- **Mix now** starts the next transition immediately.
- **🎚 Mood:** *Evening arc* (calm start → peak → wind-down), *Party all night*, *Peak time*, *Relaxed / dinner*.
- **Birth year** (*📱 Requests*): of the main audience; the “core era” (birth year +12 to +25) gets priority.

### Choosing a genre (GENRE chips at the top)
- **Tap = prefer:** 3 songs from the genre, then one exception (3 out of 4). Several genres can be combined.
- **Hold or right-click = only this genre** (🔒). When the genre runs out, the automix mixes again and tells you.
- **All** clears the choice.

### Choosing an era (ERA slider at the top, right of the genres)
- **Drag the handles** = **prefer** decades from–to (3 out of 4 songs), e.g. 80s–90s. The button next to it shows the range.
- **Click the button:** preferred → **🔒 only** these decades → all years. **Right-click** clears.
- Works **together with the genre**: Pop preferred + 80s preferred = mostly 80s pop; Rock “only” + 80s “only” = 80s rock exclusively.
- While an era is chosen, the core era from the birth year steps back – your choice wins. The 💡 suggestions use it too.
- Guest requests play regardless of genre.

### What the automix takes into account
Popularity (only well-known songs at peak time, the biggest hits saved for the peak), energy curve, tempo and key,
blocks by era, sing-along moments, breathers, variety of artists, no second version of a song already played,
no Christmas songs. Transitions: blend over 8/16/32 bars with bass swap, filter blend, riser, drop mix, cut or echo-out –
on phrase boundaries, preferably after the chorus, without vocals over vocals.

### Automix list (*🔁 Automix*)
- Shows the planned songs with transition, key, genre and hints (☕ breather, 🎤 sing-along).
- **Re-plan** picks the list again, **Clear** empties it. Add songs yourself with **＋** or by dragging.
- How far ahead it plans (6/10/15 songs): *⚙ Setup → Automix*.

### Stepping in
You can use any knob, fader or button at any time. Loading a deck manually switches the automix off.

### Automix view (full screen for the projector)
Button with the cover icon at the top: large cover flow with the current and next songs, remaining time,
“Up next … in 0:45” and – with the dance-floor sensor – an animated mood. **⛶ Full screen**, **Esc** or **✕** to go back.

---

## 5. DJing yourself: decks and mixer

### 💡 Suggestions when mixing manually
Press **💡 Suggestions** in the library: the list gets narrower and **“Fits next”** appears on the right.
- It refers to the **playing song**. If a song is already waiting on the other deck, the suggestions are for the song after it.
  With nothing on the decks it suggests by party time, audience and mood.
- Rated like the automix: **🎚 mood/party time**, audience **birth year**, tempo, key (green = harmonic), energy, popularity,
  variety, **genre choice** (preferred genre ranks higher, “only” filters) and the **🎯 playlist pool**.
- **Dance-floor sensor** on: empty floor → safe, well-known hits; full floor → keep the direction, energy +1;
  what works tonight (genre/decade) moves up.
- **Double-click** or **▶** loads onto the free deck, **🎧** pre-listens 30 seconds from the chorus on headphones
  (4-channel mode only – otherwise the room would hear it; 🎧 again = stop). Songs can also be dragged onto a playlist.
- The list updates itself whenever deck, mood, genre or dance floor change.

**Deck (A left, B right)**
- **▶** play/pause, **SYNC** (match tempo and beat).
- **CUE** like on a Pioneer player – the cue point is marked with an **orange triangle** in both waveforms:
  - song **playing** → CUE jumps back to the cue and stops.
  - song **stopped elsewhere** → CUE sets a new cue there (snapped to the beat).
  - song **stopped at the cue** → **hold** CUE = preview, release = back to the cue; **press ▶ as well** = keep playing.
  - Same on the controller (DDJ-ERGO).
- **PITCH** fader changes tempo; **KEY** = keylock (pitch stays the same).
- **Beat jump** ◀ 4B / ◀ 1B / 1B ▶ / 4B ▶ jumps by bars.
- **LOOP** of 4 bars, **IN/OUT** for your own loops, **RELOOP**, **½** and **×2** halve/double.
- **ECHO** and **◀ ▶** (echo length).
- **Hot cues 1–8:** set and trigger them with the HOT CUE pads on the controller; markers appear in the waveform.
- **Q** (top bar) = quantize: loops and cues snap to the beat.
- **Drag the waveform:** position when stopped, scratch while playing; **mouse wheel** = pitch bend; **＋/−** zooms.

**Mixer**
- **GAIN, HIGH, MID, LOW** per channel (double-click = centre), **FILTER A/B** at the top centre (left low-pass, right high-pass).
- **Channel faders** and **crossfader**, **🎧 CUE** = pre-listen on headphones (needs 4-channel mode), **MASTER** at the top.

---

## 6. Playlists

- **＋** next to *PLAYLISTS* creates one; overwrite the name at the top of the playlist to rename it.
- Add songs: **drag** from the library onto the playlist, **right-click → 📋 Add to “…”** or
  **📋 New playlist with selection**; drag whole folders/decades from the *BROWSE* tree.
- In the playlist: reorder, remove songs, **▶ Add to automix list** (in this order) or
  **🎯 Automix only from this playlist** – the automix then only picks from the playlist (🎯 chip at the top; click to clear).
- **🗑** deletes the playlist; the songs stay in the library.

---

## 7. Guest requests and DJ remote

**Request system** (*📱 Requests*)
- **Start request system** → **Show QR large**. Guests must be on the **same Wi-Fi**; the page follows the phone's language.
- Guests search your library, see “fits right now” suggestions and request songs (max. 3 per device in 15 minutes).
- **Plan requests automatically:** the automix places requests at a fitting spot; without the tick you decide (veto).
- **Occasion** (e.g. “40 years since graduation”) appears as the heading on the guest page.
- Guest names are only kept for the running session.

**🎛 DJ remote** – for you only
- After starting the request system open **🎛 DJ remote** and scan the QR code with **your own** phone
  (best saved as a bookmark). Whoever has the code can control the music – do not show it to guests.
- It can: status and next song, mix now, transition style, genre, crossfader, filter, echo-out, manage requests.
- Details: [REMOTE.md](REMOTE.md).

---

## 8. Repertoire, history and set log

- **🎯 Repertoire:** comparison with about 190 party hits (focus 70s–2020s). Shows missing core hits;
  **Copy list** gives you a shopping list.
- **🕘 History:** all songs played with start time, transition and (with the sensor) 🕺 score.
- **Set log:** saved automatically; under *🕘 History* **📄 Export set log** saves it as **CSV** (Excel),
  **📂 Saved logs** opens the folder – handy e.g. for music-rights reporting.

---

## 9. Dance-floor sensor (experimental)

*⚙ Setup → 🕺 Dance-floor sensor*
1. **Switch camera on**, choose the camera, point it at the dance floor.
2. **Calibrate (empty floor)** (6 seconds).
3. Adjust **sensitivity** until the display matches the mood.
4. Optionally **Automix reacts to the dance floor:** prefers genres/decades that work tonight and mixes out earlier
   when the floor clearly empties.

The mood shows as a badge at the top and large in the automix view. Local only, 160×90 greyscale, **no image is stored
or sent**, no face or person recognition. Please inform your guests (e.g. with a sign).

---

## 10. DJ controller (MIDI)

- Connect the controller via USB; *⚙ Setup → 🎛 DJ controller* shows it.
- The **Pioneer DDJ-ERGO** mapping is ready to use ([MIDI-DDJ-ERGO.md](MIDI-DDJ-ERGO.md)); LEDs are driven too.
- **MIDI learn:** *Mappings, MIDI learn & monitor* → click **Learn** next to a function, then press the button or move
  the control on the controller. The monitor shows the last message.
- **Soft takeover:** if the automix moved a control, “pick it up” on the controller by moving it to the shown position –
  then it takes over.

---

## 11. Setup – all settings

| Card | Setting |
|---|---|
| 🔊 Audio & language | output device · 4-channel mode (master + headphones separate) · channel assignment · headphone test tone · language |
| 🔁 Automix | plan ahead 6/10/15 songs · original versions only · “Never play automatically” (words in genre/title, e.g. *christmas, kids*) |
| 🎵 Library & online data | popularity & genre (Deezer) · missing covers from Deezer · remove entries without file · restore removed songs · re-read tags & genre · diagnostics (test query, cover test) · backups |
| 🕺 Dance-floor sensor | camera · sensitivity · calibrate · automix reacts |
| 🎛 DJ controller | device · mapping · MIDI learn & monitor · delete own mappings |

---

## 12. Mouse and keyboard – cheat sheet

| Action | How |
|---|---|
| Song onto free deck | double-click in the library |
| Select several | Shift-click (range) · Cmd/Ctrl-click (single) |
| Edit song | F2 or right-click → ✏️ |
| Remove from library | Delete / Backspace or right-click → 🗑 |
| Add to playlist | drag a song or tree entry onto the playlist |
| Only this genre | hold the genre chip or right-click |
| Scratch / pitch bend | drag the waveform / mouse wheel over the waveform |
| Knob to centre | double-click the knob |
| Close dialog / automix view | Esc |
| Reload window (after an update) | Cmd+R / Ctrl+R |

---

## 13. Party-night checklist

**Before (at home, with internet)**
- [ ] Music imported, analysis finished (no warning in the top bar)
- [ ] Popularity & genre fetched, missing covers loaded
- [ ] *🎯 Repertoire* checked, missing core hits obtained
- [ ] Birth year, mood and occasion entered; “Never play automatically” maintained
- [ ] Own playlists (reception, dinner, closing) created
- [ ] 30-minute test run with automix

**On site**
- [ ] Check audio output and level (test tone), 4-channel mode for headphones if needed
- [ ] Wi-Fi for requests: laptop and guests on the same network; start request system, put up the QR code
- [ ] DJ remote on your own phone
- [ ] Optional: aim the camera, calibrate with an empty floor, put up a sign
- [ ] Laptop on mains power, sleep/screen lock off

---

## 14. Troubleshooting

| Problem | Solution |
|---|---|
| App does not start (Mac: “cannot be opened”) | *System Settings → Privacy & Security → Open Anyway*; see README |
| Songs are called “Track 1” etc. | placeholders in the file – LazyDJ repairs them from the file name; otherwise fix with ✏️ / F2 |
| Genre empty or wrong | *Re-read tags & genre* or *Fetch popularity & genre*; fix single songs with ✏️ |
| No covers | turn on “Load missing album covers from Deezer”; *Diagnostics → Cover test* shows why |
| Import stalls on iCloud files | “Download Now” in Finder, then import again |
| Analysis reports errors | sort the library by *Status*; replace or remove broken files |
| Guests can't reach the request page | same Wi-Fi? Guest Wi-Fis often isolate devices – use your own router/hotspot |
| Headphones silent | turn on 4-channel mode; Setup shows “Device has N output channels”. With **2**, the system only exposes 2 channels: **Mac:** *Audio MIDI Setup* → select the controller → *Configure Speakers …* → *Quadraphonic* → restart LazyDJ · **Windows:** sound settings → controller → *Configure* → *Quadraphonic*. **Test channels 1–4** shows where master and headphones are; swap the channel assignment if needed |
| Genre choice seems ignored | requests always play; check the genre column; “only” = hold the chip |
| Something looks odd after an update | reload the window with Cmd+R / Ctrl+R |
| Red error bar at the top | take a screenshot and send it to the developer (click closes the bar) |
