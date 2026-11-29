# DJ remote (phone)

Control LazyDJ from your phone – e.g. from the dance floor or the bar. It runs via the request server in your local Wi-Fi.
The remote uses the language set in the app.

## Setup
1. In the app: **📱 Requests → Start request system**
2. Open **🎛 DJ remote** → scan the QR code with your own phone (same Wi-Fi)
3. Bookmark the page / add it to the home screen – the link stays valid after restarting the app.

**Important:** The DJ link contains a secret key. Never share it with guests (guests use the normal request QR code).
After 20 failed attempts a device is locked for 10 minutes.
To force a new key, delete the file `dj-token` in the app data folder
(macOS: `~/Library/Application Support/LazyDJ/`, Windows: `%APPDATA%\LazyDJ\`; existing installations keep using the folder `abi-dj`).

## Functions
| View | Functions |
|---|---|
| 🎛 Now | both decks live (title, progress, BPM, time left), next transition with countdown, **⏭ Mix now**, **style of the next transition** (auto, blend 16, blend 32, filter, riser, drop, echo out, cut), play/pause, **echo out**, **bass kill**, filter, crossfader, master, automix on/off, **genre** (tap = prefer, hold = only this one, “All” = reset) |
| 🔁 Queue | automix queue: move up, remove (veto) |
| 🔎 Search | search the whole library → **⏭ up next** or **＋ to the end** |
| 📱 Requests | accept, prioritise or reject guest requests |

## Behaviour
- The crossfader shows live where the automix currently is. Live controls (crossfader, filter, bass kill, echo out) count as manual mixing:
  a running automix transition is **taken over at the current position** (no jump in volume) and the automix switches off.
- “Mix now” and the chosen style work with and without automix; the style applies to exactly one transition.
- If a chosen blend is technically impossible (tempo more than 8 % apart), the app uses echo out.
- Echo out on the playing deck while the automix is on: afterwards the next song of the queue starts.
