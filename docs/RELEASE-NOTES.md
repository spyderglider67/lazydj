# Release notes for GitHub

Copy-ready texts for **GitHub → Releases → Draft a new release**. The full history is in [CHANGELOG.md](../CHANGELOG.md).

**How to publish a release**
1. Push first: `git push origin main --tags`
2. Open <https://github.com/spyderglider67/lazydj/releases/new>
3. **Choose a tag** → e.g. `v0.24.0` · **Release title** → the title below
4. Paste the text below the title into the description · keep **Set as the latest release** ticked · **Publish release**

GitHub automatically attaches *Source code (zip)* and *(tar.gz)*. A built app (`npm run dist` → `dist/`) can be dragged into the
“Attach binaries” area as an extra download.

For older tags a release is optional – usually only the newest version is published. The texts for the main milestones are
here in case you want to publish them too.

---

## Title: `LazyDJ 0.24.0 – CUE like a CDJ, headphone fix for controllers`

```markdown
## What's new
- **CUE like on a Pioneer player:** the cue point is shown as an orange marker in both waveforms; hold CUE at the cue to preview, release to jump back, press ▶ as well to keep playing – also on the DDJ-ERGO.
- **Headphones on DJ controllers:** if macOS/Windows only exposes 2 channels, Setup now explains the one-time fix (Audio MIDI Setup → Configure Speakers → Quadraphonic). New button **Test channels 1–4** shows where master and headphones are.

## Install
Download **Source code (zip)** below, unzip, start `start.command` (macOS) or `start.bat` (Windows). Node.js LTS required. Details: [README](https://github.com/spyderglider67/lazydj#readme)
```

---

## Title: `LazyDJ 0.23.0 – suggestions for manual mixing, era slider`

```markdown
LazyDJ plays while you party: it analyses your music, picks fitting songs and mixes them like a DJ – with guest requests from phones and a DJ remote.

## What's new
- **💡 Suggestions when you mix yourself:** one button next to the library search opens a slim “Fits next” list beside it – rated like the automix (party time, audience, tempo, key, energy, popularity, genre/era choice, playlist pool) and, with the sensor on, the dance floor (empty → safe hits, full → keep the direction). Double-click loads onto the free deck, 🎧 pre-listens 30 s from the chorus on headphones (4-channel mode).
- **📅 Era slider** next to the genre chips: drag two handles to prefer decades (3 out of 4 songs) or lock them (“only”). Combines with the genre – e.g. 80s rock.

## Install
1. Install **Node.js LTS** from https://nodejs.org (once).
2. Download **Source code (zip)** below and unzip it.
3. Windows: double-click `start.bat` · macOS: double-click `start.command` (if macOS blocks it: *System Settings → Privacy & Security → Open Anyway*).

Full details: [README](https://github.com/spyderglider67/lazydj#readme) · [User guide](https://github.com/spyderglider67/lazydj/blob/main/docs/en/USER-GUIDE.md) · [Changelog](https://github.com/spyderglider67/lazydj/blob/main/CHANGELOG.md)
```

---

## Title: `LazyDJ 0.22.2 – browse, edit songs, user guide`

```markdown
LazyDJ plays while you party: it analyses your music, picks fitting songs and mixes them like a DJ – with guest requests from phones and a DJ remote.

## What's new since 0.21
- **📁 Browse tree** in the sidebar: folders as imported, decade → year, genre → decade, artists and albums A–Z, recently added, favourites, never played. Click to filter, search on top, drag a node onto a playlist.
- **✏️ Edit songs:** fix title, artist, year and genre (right-click or F2), also for several songs at once. Saved in LazyDJ only – your music files stay untouched; popularity, genre and cover are looked up again.
- **Genre “prefer” fixed:** now really 3 songs out of 4 from the chosen genre, also for small or less popular genres.
- **📖 User guide** in English and German: every feature, shortcuts, party checklist, troubleshooting.
- README with phone screenshots of the guest page and the DJ remote; English changelog; clearer download and macOS install hints.

## Install
1. Install **Node.js LTS** from https://nodejs.org (once).
2. Download **Source code (zip)** below and unzip it.
3. Windows: double-click `start.bat` · macOS: double-click `start.command` (if macOS blocks it: *System Settings → Privacy & Security → Open Anyway*).
   The first start downloads Electron (1–3 minutes).

Full details: [README](https://github.com/spyderglider67/lazydj#readme) · [User guide](https://github.com/spyderglider67/lazydj/blob/main/docs/en/USER-GUIDE.md) · [Changelog](https://github.com/spyderglider67/lazydj/blob/main/CHANGELOG.md)
```

---

## Older milestones (optional)

**`v0.21.2` – LazyDJ 0.21 – logo, splash screen, app icon**
```markdown
- Cartoon sloth mascot as logo, splash screen and app icon (no more Electron icon on macOS/Windows)
- README screenshots rendered from the real app
- Download instructions for GitHub (Code → Download ZIP, releases, git clone)
```

**`v0.20.0` – LazyDJ 0.20 – dance-floor sensor (experimental)**
```markdown
- Optional webcam measures how full and active the dance floor is – local only, no images stored or sent, no face recognition
- Witty mood messages with trend, large and animated in the automix view
- Automix can favour what works tonight and mix out earlier when the floor empties
```

**`v0.17.0` – LazyDJ 0.17 – playlists**
```markdown
- Own playlists in the sidebar (right-click or drag & drop)
- Add a playlist to the automix list in order, or let the automix pick only from one playlist
```

**`v0.16.0` – LazyDJ 0.16 – automix view, covers, English**
```markdown
- New name LazyDJ, German/English user interface
- Full-screen automix view with album covers for a projector
- Album covers in library and decks (embedded or via Deezer), fast import with progress, iCloud-aware
- Remove/restore songs, placeholder tags (“Track 01”) repaired, hourly library backups
```

**`v0.13.0` – LazyDJ 0.13 – visible automix, genres**
```markdown
- Crossfader, EQ and filter move on screen while the automix mixes; touch anything to take over smoothly
- Genre detection (12 families), genre chips: tap = prefer, hold = only this genre
- Original versions only in automix (no remixes, extended, live …)
```

**`v0.11.0` – LazyDJ 0.11 – pro song selection and mix points**
```markdown
- Popularity via Deezer, hits at peak time, ⭐/⛔ marks, set log with CSV export
- Structure analysis (bass, vocals, chorus) for pro mix-in/out points; riser and drop-mix transitions
- DJ remote for your phone
```
