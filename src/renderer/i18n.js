/* ===== LazyDJ: Sprache Deutsch / Englisch =====
   Quelltexte bleiben deutsch. Ist Englisch gewählt, übersetzt dieses Modul alles, was angezeigt wird:
   - Texte und title/placeholder-Attribute im DOM (auch neu erzeugte – per MutationObserver),
   - Meldungen (toast), Dialoge (alert/confirm) und Canvas-Beschriftungen über tx().
   Übersetzt wird über ein Wörterbuch (exakt) und Muster (mit Zahlen/Namen). Zusammengesetzte Texte
   („A · B“, „A – B“, „A: B“) werden in ihre Teile zerlegt. Songtitel stehen in translate="no" und bleiben unberührt. */
const I18N = { lang: 'de', obs: null, missing: new Set() };

const EN = new Map(Object.entries({
  // Kopfleiste, Navigation
  'Bibliothek leer': 'Library empty', 'Abendverlauf': 'Evening arc', 'Party durchgehend': 'Party all night', 'Peak-Time': 'Peak time',
  'Entspannt / Dinner': 'Relaxed / dinner', '👥 Jg.': '👥 Born', 'Wünsche auto': 'Auto requests', '📱 Wünsche aus': '📱 Requests off',
  'Automix aus': 'Automix off', 'Übergang jetzt': 'Mix now', '🎵 Bibliothek': '🎵 Library', '🔁 Automix': '🔁 Automix', '📱 Wünsche': '📱 Requests',
  '🕘 Verlauf': '🕘 History', '🎯 Repertoire': '🎯 Repertoire', '⚙ Setup': '⚙ Setup', '＋ Dateien': '＋ Files', '＋ Ordner': '＋ Folder',
  'Doppelklick = auf freies Deck laden': 'Double-click = load to free deck', 'Neu planen': 'Re-plan', 'Leeren': 'Clear',
  'Wunschsystem starten': 'Start request system', 'Wunschsystem stoppen': 'Stop request system', 'QR groß anzeigen': 'Show QR large',
  '🎛 DJ-Fernbedienung': '🎛 DJ remote', 'Fehlende Kern-Hits': 'Missing core hits', 'Alle fehlenden': 'All missing', 'Vorhandene': 'In library',
  'Alle': 'All', 'Liste kopieren': 'Copy list', 'GENRE': 'GENRE',
  // Setup
  '🔊 Audio-Ausgang': '🔊 Audio output', 'Ausgabegerät': 'Output device', '4-Kanal-Modus (Master + Kopfhörer getrennt, z. B. DDJ-ERGO)': '4-channel mode (master + headphones separate, e.g. DDJ-ERGO)',
  'Kanäle': 'Channels', 'Master 1/2 · Kopfhörer 3/4': 'Master 1/2 · headphones 3/4', 'Master 3/4 · Kopfhörer 1/2': 'Master 3/4 · headphones 1/2',
  'Testton Kopfhörer': 'Headphone test tone', '🎯 Songauswahl': '🎯 Song selection', '🌐 Bekanntheit & Genre abrufen (Deezer)': '🌐 Fetch popularity & genre (Deezer)',
  'Test-Abfrage': 'Test query', '🏷 Tags & Genre neu einlesen': '🏷 Re-read tags & genre',
  'Kostenlos, nicht-kommerziell; gesendet werden nur Interpret und Titel. Ergebnis wird gespeichert – auf der Party ist kein Internet nötig.': 'Free, non-commercial; only artist and title are sent. Results are saved – no internet needed at the party.',
  'Automix plant voraus': 'Automix plans ahead', '6 Songs (ca. 20 Min)': '6 songs (approx. 20 min)', '10 Songs (ca. 30 Min)': '10 songs (approx. 30 min)', '15 Songs (ca. 45 Min)': '15 songs (approx. 45 min)',
  'Automix spielt nur Originalversionen (keine Remixe, Extended, Live …)': 'Automix plays original versions only (no remixes, extended, live …)',
  'Nie automatisch spielen (Genre/Titel enthält, Komma-getrennt):': 'Never play automatically (genre/title contains, comma-separated):',
  '🎛 DJ-Controller (MIDI)': '🎛 DJ controller (MIDI)', 'Suche Controller …': 'Looking for controller …', 'Belegung': 'Mapping',
  'Keine (nur eigene Zuordnungen)': 'None (own mappings only)', 'Eigene Zuordnungen löschen': 'Delete own mappings', 'Letzte Nachricht': 'Last message',
  'MIDI-Learn: „Lernen“ klicken, dann am Pult die gewünschte Taste drücken oder den Regler bewegen.': 'MIDI learn: click “Learn”, then press the button or move the control on the controller.',
  'Anlass für die Gäste-Seite, z. B. „40 Jahre Abi“': 'Occasion for the guest page, e.g. “Class of ’86 reunion”', 'Erscheint als Überschrift auf der Gäste-Seite (leer = allgemeiner Text)': 'Shown as heading on the guest page (empty = general text)',
  'Sprache': 'Language', 'Legt auf, während du feierst.': 'Plays the party for you.', 'Klicken zum Überspringen': 'Click to skip', 'Tanzfläche leer – alle am Buffet': 'Dance floor empty – everyone at the buffet', 'Gähnende Leere': 'Tumbleweed…', 'Nix los … noch': 'Nothing going on … yet', 'Die Tanzfläche wartet': 'The dance floor is waiting',
  'Ein paar Mutige trauen sich': 'A few brave ones dare', 'Die ersten Füße wippen': 'First feet are tapping', 'Vorsichtiges Antanzen': 'Careful first moves',
  'Es wird voller': 'Filling up', 'Die Hüften lockern sich': 'Hips are loosening up', 'Es kommt Bewegung rein': 'Things are moving',
  'Jetzt geht’s los!': 'Here we go!', 'Die Stimmung steigt': 'The mood is rising', 'Die Fläche füllt sich': 'The floor is filling',
  'Party läuft!': 'Party on!', 'Alle auf der Fläche': 'Everyone’s dancing', 'Das rockt!': 'This rocks!',
  'Die Hütte brennt!': 'The house is on fire!', 'Ausnahmezustand!': 'State of emergency!', 'Dach fliegt gleich weg!': 'Raise the roof!', 'sehr flaues Bild (abgedeckt? zu dunkel?)': 'very flat image (covered? too dark?)', 'Empfindlichkeit': 'Sensitivity', 'Wie stark eine Bewegung sein muss, um zu zählen – höher = feinfühliger': 'How strong a movement must be to count – higher = more sensitive', 'Kamera liefert kein Live-Bild – andere Kamera wählen oder Kamera-Zugriff prüfen': 'Camera delivers no live image – choose another camera or check camera access', '🕺 Tanzflächen-Sensor': '🕺 Dance-floor sensor', 'experimentell': 'experimental', 'Kamera einschalten': 'Switch camera on', 'Kamera': 'Camera', 'Kamera aus': 'Camera off',
  'Kalibrieren (leere Fläche)': 'Calibrate (empty floor)', 'Automix reagiert auf die Tanzfläche': 'Automix reacts to the dance floor', 'kommt gut an': 'works well', 'Kalibriert': 'Calibrated', 'Tanzfläche': 'Dance floor',
  '6 Sekunden bei leerer bzw. ruhiger Tanzfläche messen – danach ist 0 = niemand tanzt': 'Measure 6 seconds of an empty/quiet floor – afterwards 0 = nobody dancing',
  'Bevorzugt Genres und Jahrzehnte, die heute Abend gut ankommen, und wechselt früher, wenn sich die Tanzfläche leert (höchstens alle 10 Minuten)': 'Prefers genres and decades that work tonight and mixes out earlier when the floor empties (at most every 10 minutes)',
  'Nur lokal, 160×90 Graustufen, kein Bild wird gespeichert oder gesendet, keine Gesichts- oder Personenerkennung. Gäste bitte informieren (z. B. Schild „Kamera misst nur, wie voll die Tanzfläche ist“). Kamera erhöht und schräg auf die Fläche richten.': 'Local only, 160×90 greyscale, no image is stored or sent, no face or person recognition. Please inform guests (e.g. a sign “The camera only measures how full the dance floor is”). Mount the camera high, pointing down at the floor.',
  'Kamera aktiv – Tanzflächen-Sensor (nur Bewegung, nichts wird gespeichert)': 'Camera on – dance-floor sensor (motion only, nothing is stored)', 'Tanzflächen-Wert (Webcam, experimentell)': 'Dance-floor value (webcam, experimental)',
  'Kalibrieren: 6 Sekunden still halten bzw. leere Tanzfläche …': 'Calibrating: keep still / empty floor for 6 seconds …', 'Kalibrieren fehlgeschlagen – Kamera liefert kein Bild': 'Calibration failed – camera delivers no image',
  '🕺 Tanzfläche wird leer – Automix wechselt früher': '🕺 Dance floor emptying – automix mixes earlier', 'Zugriff verweigert (Systemeinstellungen → Datenschutz → Kamera)': 'access denied (System Settings → Privacy → Camera)', 'Playlist': 'Playlist', 'PLAYLISTS': 'PLAYLISTS', 'Neue Playlist anlegen': 'Create new playlist', '▶ In die Automix-Liste': '▶ Add to automix list',
  '🎯 Automix nur aus dieser Playlist': '🎯 Automix only from this playlist', '🎯 Automix nur aus dieser Playlist: AN': '🎯 Automix only from this playlist: ON', 'Die Songs bleiben in der Bibliothek.': 'The songs stay in the library.',
  'Name der Playlist (zum Umbenennen einfach überschreiben)': 'Playlist name (just type to rename)', 'Songs in dieser Reihenfolge ans Ende der Automix-Liste setzen': 'Append the songs in this order to the automix list',
  'Der Automix wählt seine Songs nur noch aus dieser Playlist (Reihenfolge entscheidet der Automix)': 'The automix picks its songs only from this playlist (the automix decides the order)',
  'Playlist löschen (Songs bleiben in der Bibliothek)': 'Delete playlist (songs stay in the library)', 'Automix spielt nur aus dieser Playlist – klicken zum Aufheben': 'Automix plays only from this playlist – click to cancel',
  'Klicken: öffnen · Songs hierher ziehen: hinzufügen': 'Click: open · drag songs here: add', 'nach unten': 'move down', 'aus der Playlist nehmen': 'remove from playlist', 'Schon in der Playlist': 'Already in the playlist',
  '– nicht in der Bibliothek': '– not in the library', '📋 Neue Playlist mit Auswahl': '📋 New playlist with selection', '🎯 Automix wieder aus der ganzen Bibliothek': '🎯 Automix from the whole library again',
  'Noch leer – Songs in der Bibliothek markieren und per Rechtsklick „Zu Playlist hinzufügen“ oder auf die Playlist links ziehen.': 'Still empty – select songs in the library and use right-click “Add to …” or drag them onto the playlist on the left.',
  'Keine spielbaren Songs in der Playlist (schon gespielt oder noch nicht analysiert)': 'No playable songs in the playlist (already played or not analysed yet)', 'Playlist ist durchgespielt – Automix spielt jetzt aus der ganzen Bibliothek': 'Playlist finished – automix now plays from the whole library', '1 Song': '1 song', 'Sicherungen …': 'Backups …', 'Sicherung wählen …': 'Choose backup …', 'Noch keine Sicherung': 'No backup yet', 'Erst eine Sicherung wählen': 'Choose a backup first', 'Sicherung nicht lesbar': 'Backup not readable', 'Keine Unterschiede zur Sicherung': 'No differences to the backup',
  '↺ Titel & Interpreten aus Sicherung': '↺ Titles & artists from backup', 'Automatische Sicherungen der Bibliothek (stündlich, die letzten 5)': 'Automatic library backups (hourly, last 5)',
  'Übernimmt Titel, Interpret, Jahr, Album und Genre aus der gewählten Sicherung – Analyse und Bekanntheit bleiben': 'Takes title, artist, year, album and genre from the chosen backup – analysis and popularity stay', 'Klicken: nicht analysierbare Songs in der Bibliothek oben anzeigen': 'Click: show songs that could not be analysed at the top of the library', 'Entf/Rechtsklick = entfernen': 'Del/right-click = remove', 'aus der Bibliothek entfernt': 'removed from library',
  'Die Dateien bleiben auf der Festplatte. Beim nächsten Import werden sie übersprungen; unter ⚙ Setup lassen sie sich wiederherstellen.': 'The files stay on disk. They are skipped on the next import; you can restore them under ⚙ Setup.',
  'Alle Dateien vorhanden – nichts aufzuräumen': 'All files present – nothing to clean up', 'Auf Deck A laden': 'Load to deck A', 'Auf Deck B laden': 'Load to deck B', 'In die Automix-Liste': 'Add to automix list',
  '🗑 Aus Bibliothek entfernen': '🗑 Remove from library', 'DURCHSUCHEN': 'BROWSE', '📁 Ordner': '📁 Folders', '📅 Jahrzehnte': '📅 Decades', '🎼 Genres': '🎼 Genres',
  '🎤 Interpreten': '🎤 Artists', '💿 Alben': '💿 Albums', '✨ Zuletzt hinzugefügt': '✨ Recently added', '⭐ Favoriten': '⭐ Favourites', '🆕 Nie gespielt': '🆕 Never played',
  'ohne Jahr': 'no year', 'Kanäle 1–4 testen': 'Test channels 1–4', 'Das Gerät meldet nur 2 Kanäle': 'The device reports only 2 channels',
  'Kopfhörer-Ausgang nicht verfügbar (Hinweis im Setup)': 'headphone output not available (see hint in Setup)', 'Erst den 4-Kanal-Modus einschalten': 'Switch on 4-channel mode first',
  'Kein Kopfhörer-Ausgang: das Gerät meldet nur 2 Kanäle – Hinweis im Setup': 'No headphone output: the device reports only 2 channels – see hint in Setup',
  'Piept nacheinander auf Kanal 1, 2, 3 und 4 (steigende Tonhöhe) – zeigt, wo Master und Kopfhörer liegen': 'Beeps on channel 1, 2, 3 and 4 in turn (rising pitch) – shows where master and headphones are',
  '⚠ Das Pult liefert der App nur 2 Kanäle – deshalb bleibt der Kopfhörer stumm. Abhilfe (einmalig): Programm „Audio-MIDI-Setup“ öffnen → links das Pult (z. B. DDJ-ERGO) wählen → „Lautsprecher konfigurieren …“ → „Quadrophonie“ (bzw. 4 Kanäle) → „Übernehmen“ → LazyDJ neu starten.': '⚠ The controller gives the app only 2 channels – that is why the headphones stay silent. Fix (once): open “Audio MIDI Setup” → select the controller (e.g. DDJ-ERGO) on the left → “Configure Speakers …” → “Quadraphonic” (or 4 channels) → “Apply” → restart LazyDJ.',
  '⚠ Das Pult liefert der App nur 2 Kanäle – deshalb bleibt der Kopfhörer stumm. Abhilfe (einmalig): Windows-Sound-Einstellungen → Wiedergabe → Pult wählen → „Konfigurieren“ → „Quadrophonie“ → LazyDJ neu starten. Falls nicht angeboten: Pioneer-Treiber installieren.': '⚠ The controller gives the app only 2 channels – that is why the headphones stay silent. Fix (once): Windows sound settings → Playback → select the controller → “Configure” → “Quadraphonic” → restart LazyDJ. If not offered: install the Pioneer driver.', 'CUE (halten = vorhören)': 'CUE (hold = preview)', 'CUE: läuft → zurück zum Cue · steht → Cue setzen · am Cue gedrückt halten = vorhören (▶ dazu = weiterspielen)': 'CUE: playing → back to cue · stopped → set cue · hold at the cue = preview (▶ as well = keep playing)', 'ÄRA': 'ERA', 'alle Jahre': 'all years', '📅 Alle Jahrzehnte': '📅 All decades', 'Erst am Schieber einen Bereich wählen': 'Choose a range on the slider first',
  'Keine passenden Songs mehr in Genre/Ära – spiele gemischt': 'No more fitting songs in genre/era – playing mixed', 'Ära von': 'Era from', 'Ära bis': 'Era to',
  'Ära: Jahrzehnte von–bis am Schieber wählen = bevorzugen (3 von 4 Songs) · Knopf: bevorzugt → 🔒 nur → alle · Rechtsklick: aufheben': 'Era: choose decades from–to on the slider = prefer (3 out of 4 songs) · button: preferred → 🔒 only → all · right-click: clear', '💡 Vorschläge': '💡 Suggestions', '💡 Passt als Nächstes': '💡 Fits next', 'Vorschläge ausblenden': 'Hide suggestions',
  'Vorschläge für den nächsten Song einblenden – wie der Automix wählen würde (Party-Zeit, Publikum, Tempo, Tonart, Tanzfläche)': 'Show suggestions for the next song – as the automix would choose (party time, audience, tempo, key, dance floor)',
  'Doppelklick/▶ = auf das freie Deck · 🎧 = vorhören': 'Double-click/▶ = onto the free deck · 🎧 = pre-listen', 'nach Party-Zeit, Publikum und Stimmung': 'based on party time, audience and mood',
  'Keine passenden Songs gefunden': 'No fitting songs found', 'Tonart passt (harmonisch)': 'Key fits (harmonic)', 'Auf das freie Deck laden': 'Load onto the free deck', 'Im Kopfhörer vorhören (4-Kanal-Modus)': 'Pre-listen on headphones (4-channel mode)',
  'Beide Decks spielen – erst eins stoppen': 'Both decks are playing – stop one first',
  'Vorhören braucht den 4-Kanal-Modus (⚙ Setup → Audio) – sonst wäre es im Saal zu hören': 'Pre-listening needs 4-channel mode (⚙ Setup → Audio) – otherwise the whole room would hear it', '🔎 Anzeigen': '🔎 Show', 'Filter aufheben – ganze Bibliothek zeigen': 'Clear filter – show the whole library', '✏️ Titel/Interpret bearbeiten …': '✏️ Edit title/artist …', '✏️ Song bearbeiten': '✏️ Edit song',
  'unterschiedlich – bleibt so': 'differs – stays as is', 'Speichern': 'Save', 'Abbrechen': 'Cancel', 'Nichts geändert': 'Nothing changed',
  'Wird nur in LazyDJ gespeichert – die Musikdatei bleibt unverändert. „Tags & Genre neu einlesen“ überschreibt deine Änderung nicht.': 'Saved in LazyDJ only – the music file stays unchanged. “Re-read tags & genre” will not overwrite your change.',
  'Jahr bitte vierstellig, z. B. 1986': 'Please enter a four-digit year, e.g. 1986', 'Der Titel darf nicht leer sein': 'The title must not be empty', '🧹 Einträge ohne Datei entfernen': '🧹 Remove entries without file',
  'Prüft alle Einträge und entfernt die, deren Datei gelöscht oder verschoben wurde': 'Checks all entries and removes those whose file was deleted or moved',
  'Holt Songs zurück, die du mit Entf/Rechtsklick aus der Bibliothek entfernt hast': 'Brings back songs you removed from the library with Del/right-click', '🔊 Audio & Sprache': '🔊 Audio & language', '🔁 Automix': '🔁 Automix', '🎵 Bibliothek & Online-Daten': '🎵 Library & online data', 'Diagnose': 'Diagnostics', 'Zuordnungen, MIDI-Learn & Monitor': 'Mappings, MIDI learn & monitor', 'Geräteliste neu laden': 'Reload device list', '→ lade direkt': '→ loading directly', '✓ direkt geladen': '✓ loaded directly', 'direkt: nicht ladbar': 'directly: not loadable', 'gefunden': 'found', 'Datei/Cache': 'file/cache', 'gefunden, aber ohne Cover': 'found, but without cover', 'Song nicht gefunden': 'song not found', 'Cover-Test': 'Cover test', '🖼 Cover-Test (ausgewählter Song)': '🖼 Cover test (selected song)', 'Prüft Schritt für Schritt, woher das Cover des ausgewählten Songs kommt': 'Checks step by step where the cover of the selected song comes from',
  'Erst einen Song in der Bibliothek anklicken': 'Click a song in the library first', '✓ Cover wird angezeigt': '✓ cover is shown', '✗ kein Cover': '✗ no cover', 'kein Cover in der Datei': 'no cover in the file', 'Datei nur in iCloud': 'file only in iCloud',
  'Deezer-Bild nicht ladbar': 'Deezer image could not be loaded', 'Deezer-Adresse ungültig': 'Deezer address invalid', 'Deezer-Bild geladen': 'Deezer image loaded', 'Deezer kennt kein Cover (gespeichert)': 'Deezer has no cover (saved)', 'Zeitüberschreitung': 'timeout', 'Restspielzeit': 'Time remaining', '👥 Jahrgang': '👥 Birth year', 'Wünsche automatisch einplanen': 'Plan requests automatically', '⛶ Vollbild': '⛶ Full screen', '✕ Zurück zum Mixer': '✕ Back to mixer', 'Wünsch dir einen Song!': 'Request a song!', 'Übergang läuft': 'Transition running',
  'Automix-Ansicht: Cover der laufenden und nächsten Songs (Esc = zurück)': 'Automix view: covers of the current and next songs (Esc = back)', 'Fehlende Albumcover von Deezer laden': 'Load missing album covers from Deezer',
  'Für Songs ohne eingebettetes Cover: Cover-Adresse über die Deezer-Suche nachschlagen (gesendet werden nur Interpret und Titel) und das Bild laden. Wird gespeichert.': 'For songs without an embedded cover: look up the cover via the Deezer search (only artist and title are sent) and load the image. Saved for later.', 'Gefunden': 'Found', 'Import fertig': 'Import done', 'Import abgebrochen': 'Import cancelled', 'Import wird abgebrochen …': 'Cancelling import …',
  '✕ Abbrechen': '✕ Cancel', 'Import abbrechen – bereits eingelesene Songs bleiben erhalten': 'Cancel import – songs already read are kept', 'Analyse läuft im Hintergrund': 'analysis runs in the background', 'Import fehlgeschlagen': 'Import failed', 'Sprache / Language': 'Language / Sprache', 'eigene Zuordnung entfernen': 'remove own mapping', 'gespielt um': 'played at', '⤵ blendet aus ·': '⤵ fading out ·',
  // QR-Overlays
  '🎶 Wünsch dir einen Song!': '🎶 Request a song!', 'Handy ins selbe WLAN · Code scannen · zum Schließen klicken': 'Phone on the same Wi-Fi · scan the code · click to close',
  'Nur für dich – nicht an Gäste zeigen! Wer diesen Code scannt, kann die Musik steuern.': 'For you only – do not show to guests! Anyone scanning this code can control the music.',
  'Link kopieren': 'Copy link', 'Handy im selben WLAN · Code scannen · Link als Lesezeichen speichern · zum Schließen klicken': 'Phone on the same Wi-Fi · scan the code · bookmark the link · click to close',
  // Tooltips
  'Automix-Einstellungen – wirken sofort': 'Automix settings – take effect immediately', 'Stimmung / Abendverlauf': 'Mood / evening arc',
  'Publikum: Geburtsjahr des Hauptpublikums – bestimmt die Kern-Ära (Jahrgang +12 bis +25)': 'Audience: birth year of most guests – sets the core era (birth year +12 to +25)',
  'Gäste-Wünsche automatisch an passender Stelle einplanen (mit Veto)': 'Plan guest requests automatically at a fitting moment (with veto)',
  'Genre – Tippen: bevorzugen (ca. 3 von 4 Songs) · Gedrückt halten oder Rechtsklick: nur dieses Genre': 'Genre – tap: prefer (about 3 of 4 songs) · hold or right-click: this genre only',
  'Tippen: bevorzugen (ca. 3 von 4 Songs) · Gedrückt halten oder Rechtsklick: nur dieses Genre': 'Tap: prefer (about 3 of 4 songs) · hold or right-click: this genre only',
  'Quantize: Loops und Cue-Punkte rasten auf den Beat ein': 'Quantize: loops and cue points snap to the beat', 'Repertoire-Abgleich: welche Hits fehlen noch?': 'Repertoire check: which hits are still missing?',
  'Suchen: Titel, Interpret, BPM, Key…': 'Search: title, artist, BPM, key…', 'Fernbedienung für dich als DJ – nicht an Gäste weitergeben': 'Remote control for you as DJ – do not share with guests',
  'Liest Titel, Interpret, Jahr und Genre aller Songs neu aus den Dateien (MP3, M4A, FLAC, WAV …)': 'Re-reads title, artist, year and genre of all songs from the files (MP3, M4A, FLAC, WAV …)',
  'Wie weit der Automix vorausplant. Kürzer = reagiert flexibler auf Stimmung, Wünsche und Genre-Wahl; länger = besserer Überblick, hintere Plätze werden öfter neu gewählt.': 'How far ahead the automix plans. Shorter = reacts more flexibly to mood, requests and genre; longer = better overview, later slots get re-chosen more often.',
  'Remix, Extended, Club-Mix, Live, Akustik, Instrumental … werden im Automix übersprungen. Radio Edit, Remastered und „feat.“ gelten als Original. Mit ⭐ markierte Songs und Gäste-Wünsche laufen trotzdem.': 'Remix, extended, club mix, live, acoustic, instrumental … are skipped by the automix. Radio edit, remastered and “feat.” count as original. ⭐ songs and guest requests still play.',
  'Master': 'Master', 'Zoom +': 'Zoom +', 'Zoom −': 'Zoom −', 'Beat-Zuverlässigkeit': 'Beat reliability', 'Loop-Start setzen': 'Set loop start',
  'Loop-Ende setzen – Loop startet': 'Set loop end – loop starts', 'Loop verlassen / letzten Loop wieder aktivieren': 'Exit loop / re-activate last loop',
  'Loop halbieren': 'Halve loop', 'Auto-Loop ein/aus': 'Auto loop on/off', 'Loop verdoppeln': 'Double loop', 'Loop um eine Länge zurück': 'Move loop back one length',
  'Loop um eine Länge vor': 'Move loop forward one length', 'Beat-synchrones Echo (am Pult: FX ON, Regler für Anteil/Zeit/Feedback)': 'Beat-synced echo (controller: FX ON, knobs for amount/time/feedback)',
  'Klick: setzen bzw. anspringen · Shift-Klick oder Rechtsklick: löschen': 'Click: set or jump · shift-click or right-click: delete',
  'Master Tempo / Keylock: Tempo ändern ohne Tonhöhe': 'Master tempo / keylock: change tempo without pitch', 'Vorhören auf Kopfhörer (CUE/PFL)': 'Pre-listen on headphones (CUE/PFL)',
  'Ziehen: im Stand positionieren, beim Abspielen scratchen · Mausrad: Pitch-Bend (Tempo kurz anschieben/bremsen)': 'Drag: position when stopped, scratch while playing · mouse wheel: pitch bend (nudge tempo)',
  '⭐ Party-Hit: bevorzugt spielen': '⭐ Party hit: play preferably', '⛔ nie automatisch spielen': '⛔ never play automatically', '⛔ nie wieder automatisch': '⛔ never again automatically',
  'nach oben': 'move up', 'nur diesmal streichen': 'remove this time only', 'einplanen': 'plan in', 'verwerfen (Veto)': 'reject (veto)', 'Atempause': 'Breather', 'Mitsing-Song': 'Sing-along song',
  'Kein klarer Beat – Übergang per Echo-Out': 'No clear beat – transition via echo out', 'Keine Originalversion – Automix spielt sie nur mit ⭐ oder als Wunsch': 'Not an original version – automix plays it only with ⭐ or as a request',
  'Filter A: links Tiefpass, rechts Hochpass, Doppelklick = Mitte': 'Filter A: left low-pass, right high-pass, double-click = center',
  'Filter B: links Tiefpass, rechts Hochpass, Doppelklick = Mitte': 'Filter B: left low-pass, right high-pass, double-click = center',
  'Quantize': 'Quantize',
  // Decks
  'Kein Track': 'No track', 'Song aus der Bibliothek laden': 'Load a song from the library', '♩ sicher': '♩ solid', '♩ unsicher': '♩ uncertain',
  'INTRO-ENDE': 'INTRO END', '⤴ blendet ein': '⤴ fading in', '⤵ blendet aus': '⤵ fading out', 'ÜBERGANG LÄUFT': 'TRANSITION RUNNING', 'bereitet vor …': 'preparing …',
  'Manuell mixen oder AUTOMIX drücken': 'Mix manually or press AUTOMIX', 'Automix ist aus.': 'Automix is off.', 'Als Nächstes': 'Up next', 'startet auf dem Downbeat': 'starts on the downbeat',
  '🔒 Keylock': '🔒 Keylock', 'Cue gesetzt': 'Cue set',
  // Tabellen
  'Titel': 'Title', 'Interpret': 'Artist', 'Energie': 'Energy', 'Länge': 'Length', 'Jahr': 'Year', 'Genre': 'Genre', 'Bekanntheit': 'Popularity', 'Status': 'Status',
  'Übergang': 'Transition', 'Wunsch': 'Request', 'Zeit': 'Time', 'Gespielt': 'Played', 'Song': 'Song', 'Von': 'From', 'Hinweis': 'Note', 'Rolle': 'Role',
  'Funktion': 'Function', 'Zuordnung': 'Mapping', 'Lernen': 'Learn', '… Pult bewegen': '… move controller', 'MIDI-Funktion': 'MIDI function',
  'gespielt': 'played', 'wartet': 'waiting', 'analysiere…': 'analysing…', 'Fehler': 'Error', 'Datei fehlt': 'File missing', 'Beat unsicher': 'Beat uncertain',
  'vorhanden': 'in library', 'fehlt': 'missing', 'Kern-Ära': 'core era', 'neu': 'new', 'geplant': 'planned', 'verworfen': 'rejected', 'zurück': 'on hold', 'vorschlag': 'suggestion',
  'Empfang': 'Reception', 'Warm-up': 'Warm-up', 'Floorfiller': 'Floorfiller', 'Peak': 'Peak', 'Hymne': 'Anthem', 'Abschluss': 'Closing',
  'Noch keine Songs – „＋ Ordner“ wählen oder Dateien hierher ziehen. Die Analyse (BPM, Beatgrid, Tonart, Intro/Outro) läuft automatisch im Hintergrund.': 'No songs yet – choose “＋ Folder” or drag files here. Analysis (BPM, beat grid, key, intro/outro) runs automatically in the background.',
  'Keine analysierten Songs verfügbar.': 'No analysed songs available.', 'AUTOMIX einschalten – die App plant die Songs selbst. Mit ＋ in der Bibliothek kannst du Songs vormerken.': 'Switch on AUTOMIX – the app plans the songs itself. Use ＋ in the library to queue songs.',
  'Noch keine Wünsche. Wunschsystem starten und den QR-Code zeigen.': 'No requests yet. Start the request system and show the QR code.', 'Repertoire nicht geladen': 'Repertoire not loaded',
  '📄 Set-Protokoll exportieren': '📄 Export set log', '📂 Gespeicherte Protokolle': '📂 Saved logs', 'wird bei jedem Songwechsel automatisch gesichert': 'saved automatically at every song change',
  'Noch keine Songs gespielt': 'No songs played yet', 'manuell gestartet': 'started manually',
  // Genres
  'Schlager & Party': 'Schlager & party', 'Deutsch & NDW': 'German & NDW', 'Ruhig: Jazz, Folk & Lounge': 'Chill: jazz, folk & lounge', 'Sonstige': 'Other',
  '🎼 Alle Genres gemischt': '🎼 All genres mixed', 'Keine passenden Songs mehr im gewählten Genre – spiele gemischt': 'No more matching songs in the chosen genre – playing mixed',
  // Versionen
  'Akustik': 'Acoustic', 'Neuaufnahme': 'Re-recording',
  // Meldungen
  'Übernommen ab aktueller Stellung – Automix aus': 'Taken over at current position – automix off', 'Manuelle Steuerung – Automix aus': 'Manual control – automix off',
  'Automix an – die App übernimmt': 'Automix on – the app takes over', 'Sync nicht möglich (Tempo zu verschieden oder Deck leer)': 'Sync not possible (tempo too different or deck empty)',
  'Keylock nicht verfügbar (Audio-Worklet konnte nicht geladen werden)': 'Keylock not available (audio worklet could not be loaded)', 'an – Loops und Cues rasten auf den Beat': 'on – loops and cues snap to the beat',
  'an': 'on', 'aus': 'off', 'In Automix-Warteschlange': 'In automix queue', 'In Automix-Liste': 'In automix list', '⭐ Party-Hit': '⭐ Party hit', 'Kein Favorit mehr': 'No longer a favourite',
  '⛔ Wird nie automatisch gespielt': '⛔ Will never be played automatically', 'Sperre aufgehoben': 'Block removed', 'als Nächstes (DJ)': 'up next (DJ)', 'als Nächstes': 'up next',
  'vom DJ gestrichen': 'removed by DJ', 'vom DJ verworfen': 'rejected by DJ', 'vom DJ eingeplant': 'planned by DJ', 'Erst einen Song auf das andere Deck laden': 'Load a song on the other deck first',
  'Deck manuell geladen – Automix aus': 'Deck loaded manually – automix off', 'Datei nicht lesbar': 'File not readable', 'Nicht lesbar': 'Not readable', 'Keine neuen Songs gefunden': 'No new songs found',
  'Ordner wird eingelesen …': 'Reading folder …', 'Worker nicht verfügbar – Analyse im Hauptprozess': 'Worker not available – analysing in main process', 'Analyse fehlgeschlagen': 'Analysis failed',
  'Kopieren nicht möglich': 'Copy not possible', 'Nur in der Desktop-App verfügbar': 'Only available in the desktop app', 'Alle Songs haben schon Bekanntheit und Genre': 'All songs already have popularity and genre',
  '⏹ Abruf stoppen': '⏹ Stop fetching', 'Deezer antwortet nicht': 'Deezer is not responding', 'nicht gefunden': 'not found', 'Gespeichert': 'Saved',
  'Song noch nicht analysiert': 'Song not analysed yet', 'lief heute schon': 'already played tonight', 'lief heute schon (andere Version)': 'already played tonight (other version)',
  'andere Version schon eingeplant': 'other version already planned', 'war schon eingeplant': 'was already planned', 'eingeplant (wartet schon länger)': 'planned (has been waiting a while)',
  'passt gerade nicht (Tempo/Stimmung)': 'does not fit right now (tempo/mood)', 'wartet auf passenden Moment': 'waiting for a fitting moment', 'passt gut zum aktuellen Song': 'fits the current song well',
  'Übergang eher schwierig': 'transition rather difficult', 'Fernbedienung': 'Remote', 'Fernbedienung: nächster Übergang': 'Remote: next transition', 'spielt nicht': 'is not playing',
  'Gäste im selben WLAN': 'Guests on the same Wi-Fi', 'Wunsch-Server konnte nicht starten': 'Request server could not start', 'DJ-Link kopiert': 'DJ link copied',
  'Pioneer-Soundkarte erkannt – Master 1/2, Kopfhörer 3/4': 'Pioneer sound card detected – master 1/2, headphones 3/4', 'Stereo: alles auf 1/2 (kein Vorhören)': 'Stereo: everything on 1/2 (no pre-listening)',
  'Automix: nur Originalversionen': 'Automix: original versions only', 'Automix: auch Remixe & Versionen': 'Automix: remixes & versions too',
  'Ausgabegerät nicht verfügbar': 'Output device not available', 'Dieses Gerät hat weniger als 4 Kanäle': 'This device has fewer than 4 channels',
  'Alle eigenen MIDI-Zuordnungen löschen?': 'Delete all own MIDI mappings?', 'Kein Controller gefunden – Pult per USB anschließen und einschalten': 'No controller found – connect it via USB and switch it on',
  '🎛 kein Pult': '🎛 no controller', 'Verbunden': 'Connected', 'Controller/Audio-Setup': 'Controller/audio setup', 'Web MIDI nicht verfügbar': 'Web MIDI not available', 'MIDI-Zugriff verweigert': 'MIDI access denied',
  'Vorhören braucht den 4-Kanal-Ausgang des Pults – siehe ⚙ Setup': 'Pre-listening needs the controller’s 4-channel output – see ⚙ Setup',
  'Keylock-Player nicht verfügbar – Standard-Wiedergabe': 'Keylock player not available – standard playback',
  'Klicken zum Schließen': 'Click to close', 'Fehler – bitte Screenshot an den Entwickler': 'Error – please send a screenshot to the developer',
  'Note an': 'Note on', 'Note aus': 'Note off', 'Sonst.': 'Other', 'Kanal': 'Channel',
  'Startzeit': 'Start time', 'Gespielt (mm:ss)': 'Played (mm:ss)', 'Übergang rein': 'Transition in', 'Einstieg im Song (s)': 'Entry in song (s)', 'Ausstieg im Song (s)': 'Exit in song (s)',
  'Mitsingen': 'Sing-along', 'Nr': 'No.', 'Rolle (Repertoire)': 'Role (repertoire)', 'Phase-Ziel-Energie': 'Phase target energy', 'Automix': 'Automix',
  // MIDI-Funktionen
  'Play/Pause': 'Play/pause', 'Zum Anfang (erster Beat)': 'To start (first beat)', 'Tempo auf 0 %': 'Tempo to 0 %', 'Tempobereich wechseln (±6/10/16 %)': 'Change tempo range (±6/10/16 %)',
  'Tempo-Fader': 'Tempo fader', 'Reloop/Exit': 'Reloop/exit', 'Auto-Loop an/aus': 'Auto loop on/off', 'Loop-Länge (Drehregler)': 'Loop length (encoder)', 'Loop verschieben (Drehregler)': 'Move loop (encoder)',
  'Beat-Jump (Drehregler, 1 Takt)': 'Beat jump (encoder, 1 bar)', 'VINYL (Scratch-Modus)': 'VINYL (scratch mode)', 'Jog berührt (oben)': 'Jog touched (top)', 'Jog oben (Scratch/Bend)': 'Jog top (scratch/bend)',
  'Jog außen (Pitch-Bend)': 'Jog outer (pitch bend)', 'Jog mit SHIFT (Schnellsuche)': 'Jog with SHIFT (fast search)', 'Kanalfader': 'Channel fader', 'Kopfhörer-CUE (Vorhören)': 'Headphone CUE (pre-listen)',
  'Ausgewählten Song laden': 'Load selected song', 'Echo an/aus': 'Echo on/off', 'Echo-Anteil': 'Echo amount', 'Echo-Zeit (1/4 – 2 Beats)': 'Echo time (1/4 – 2 beats)', 'Echo-Feedback': 'Echo feedback',
  'Echo-Zeit weiterschalten': 'Next echo time', 'Master-Lautstärke': 'Master volume', 'Kopfhörer: Mix Cue ↔ Master': 'Headphones: mix cue ↔ master', 'Kopfhörer: Lautstärke': 'Headphones: volume',
  'Browser: Auswahl bewegen': 'Browser: move selection', 'Browser: seitenweise blättern': 'Browser: page up/down', 'Browser: Auswahl in Automix-Liste': 'Browser: selection to automix list',
  'Browser: Ansicht wechseln': 'Browser: switch view', 'AUTOMIX an/aus': 'AUTOMIX on/off', 'Quantize an/aus': 'Quantize on/off', 'Crossfader': 'Crossfader',
  'an – Jog oben = Scratch': 'on – jog top = scratch', 'aus – Jog = Pitch-Bend': 'off – jog = pitch bend',
  // Übergänge
  'Echo-Out + Drop (Tempo zu verschieden)': 'Echo out + drop (tempo too different)', 'Filter-Blend 8 Takte (Key-Clash)': 'Filter blend 8 bars (key clash)', 'Bass-Swap': 'bass swap',
  'Drop-Mix': 'Drop mix', 'direkt in den Refrain': 'straight into the chorus', 'Cut auf die Eins': 'Cut on the one', 'Cut auf die Eins (Gesang trifft Gesang)': 'Cut on the one (vocals meet vocals)',
  'Echo-Out (gewählter Blend nicht möglich: Tempo zu verschieden)': 'Echo out (chosen blend not possible: tempo too different)', 'nach dem Refrain': 'after the chorus', 'an Phrasengrenze': 'at phrase boundary',
  'kurz wegen Gesang': 'short because of vocals', 'Automatisch': 'Automatic', 'Echo-Out': 'Echo out', 'Filter-Blend': 'Filter blend', 'Echo-Out + Drop': 'Echo out + drop', '(Outro)': '(outro)',
}));

const EN_PAT = [
  [/^Bild: Helligkeit (\d+), Kontrast (\d+)$/, 'image: brightness $1, contrast $2'],
  [/^Bewegung ([\d.]+) %$/, 'motion $1 %'],
  [/^Tanzfläche (\d+)\/100$/, 'Dance floor $1/100'], [/^Kamera nicht verfügbar$/, 'Camera not available'], [/^Kamera (\d+)$/, 'Camera $1'],
  [/^Playlist (\d+)$/, 'Playlist $1'], [/^(\d+) Song\(s\) zu „(.+)“ hinzugefügt$/, '$1 song(s) added to “$2”'], [/^Playlist „(.+)“ löschen\?$/, 'Delete playlist “$1”?'],
  [/^(\d+) Song\(s\) aus „(.+)“ in der Automix-Liste$/, '$1 song(s) from “$2” in the automix list'], [/^🎯 Automix spielt nur aus „(.+)“$/, '🎯 Automix plays only from “$1”'],
  [/^(\d+) nicht mehr in der Bibliothek$/, '$1 no longer in the library'], [/^📋 Zu „(.+)“ hinzufügen$/, '📋 Add to “$1”'], [/^Playlist „(.+)“ angelegt$/, 'Playlist “$1” created'], [/^(\d+) Songs$/, '$1 songs'],
  [/^(\d+) Songs mit Platzhalter-Tags \(„Track 01“, „artist“\) aus dem Dateinamen korrigiert$/, '$1 songs with placeholder tags (“Track 01”, “artist”) corrected from the file name'],
  [/^(\d+) Songs aus der Sicherung korrigiert$/, '$1 songs corrected from the backup'],
  [/^✓ (\d+) Songs$/, '✓ $1 songs'], [/^(\d+) nicht analysierbar$/, '$1 could not be analysed'],
  [/^Entfernte Songs wiederherstellen \((\d+)\)$/, 'Restore removed songs ($1)'], [/^(\d+) Song\(s\) liegen auf einem Deck und bleiben in der Bibliothek$/, '$1 song(s) are loaded on a deck and stay in the library'],
  [/^„(.+)“ aus der Bibliothek entfernen\?$/, 'Remove “$1” from the library?'], [/^(\d+) Songs aus der Bibliothek entfernen\?$/, 'Remove $1 songs from the library?'],
  [/^(\d+) Song\(s\) aus der Bibliothek entfernt$/, '$1 song(s) removed from the library'], [/^(\d+) Song\(s\) wiederhergestellt$/, '$1 song(s) restored'], [/^(\d+) Song\(s\) geändert$/, '$1 song(s) changed'], [/^(\d{4})er$/, '$1s'], [/^Testton auf Kanal (\d)$/, 'Test tone on channel $1'], [/^(🔒 )?(\d\d)er(?:–(\d\d)er)?$/, m => `${m[1] || ''}${m[2]}s${m[3] ? '–' + m[3] + 's' : ''}`], [/^📅 Nur noch: (.+)$/, m => `📅 Only: ${txPart(m[1])}`], [/^📅 Bevorzugt: (.+)$/, m => `📅 Preferred: ${txPart(m[1])}`], [/^nach Deck (\w+):$/, 'after deck $1:'], [/^zu Deck (\w+):$/, 'for deck $1:'], [/^zu Deck (\w+) \(läuft\):$/, 'for deck $1 (playing):'], [/^📋 Als Playlist anlegen \((\d+)\)$/, '📋 Create playlist ($1)'],
  [/^✏️ (\d+) Songs bearbeiten( …)?$/, (m) => `✏️ Edit ${m[1]} songs${m[2] || ''}`],
  [/^Prüfe Dateien … (\d+) von (\d+)$/, 'Checking files … $1 of $2'], [/^(\d+) Einträge ohne Datei gefunden \(gelöscht oder verschoben\)\. Aus der Bibliothek entfernen\?$/, '$1 entries without file found (deleted or moved). Remove from library?'],
  [/^(\d+) Einträge ohne Datei entfernt$/, '$1 entries without file removed'], [/^🗑 (\d+) Songs aus Bibliothek entfernen$/, '🗑 Remove $1 songs from library'], [/^(\d+) entfernt \(übersprungen\)$/, '$1 removed (skipped)'],
  [/^Hauptprozess: (.+) → lade direkt$/, 'main process: $1 → loading directly'],
  [/^Cover: (\d+) aus Dateien$/, 'Covers: $1 from files'], [/^(\d+) von Deezer$/, '$1 from Deezer'], [/^(\d+) gespeichert$/, '$1 cached'], [/^(\d+) ohne(.*)$/, m => `${m[1]} without${m[2]}`],
  [/^gefunden: (.+)$/, 'found: $1'], [/^Datei\/Cache: (.+)$/, m => `file/cache: ${txPart(m[1])}`], [/^Deezer-Adresse: (.+)$/, 'Deezer address: $1'], [/^Deezer: (.+)$/, 'Deezer: $1'],
  [/^(\d+) nur in iCloud$/, '$1 only in iCloud'], [/^(\d+) nicht lesbar$/, '$1 not readable'],
  [/^☁ (\d+) Dateien liegen nur in iCloud \(nicht auf diesem Rechner\) und wurden übersprungen\.$/, '☁ $1 files are only in iCloud (not on this computer) and were skipped.'],
  [/^Abhilfe: im Finder den Musikordner rechtsklicken/, 'Fix: in Finder right-click the music folder → “Download Now” (or turn off “Optimise Mac Storage” in the iCloud settings), wait until everything is downloaded, then import again – unchanged files are skipped.'],
  [/^⚠ (\d+) Dateien reagierten nicht \(Zeitlimit\) und wurden übersprungen\.$/, '⚠ $1 files did not respond (time limit) and were skipped.'],
  [/^Ordner wird durchsucht … (\d+) Audiodateien in (\d+) Ordnern$/, 'Searching folder … $1 audio files in $2 folders'],
  [/^Neue und geänderte Songs einlesen … (\d+) von (\d+)$/, 'Reading new and changed songs … $1 of $2'],
  [/^(\d+) neu$/, '$1 new'], [/^(\d+) aktualisiert$/, '$1 updated'], [/^(\d+) unverändert$/, '$1 unchanged'],
  [/^Test „(.+?)“: gefunden als „(.+)“, Bekanntheit (\d+)$/, 'Test “$1”: found as “$2”, popularity $3'], [/^Test „(.+?)“: nicht gefunden$/, 'Test “$1”: not found'],
  [/^Test „(.+?)“: Fehler – (.+)$/, 'Test “$1”: error – $2'],
  [/^Deck ([AB]): (.+)$/, m => `Deck ${m[1]}: ${txPart(m[2])}`],
  [/^Kanal (\w+)$/, 'Channel $1'], [/^Kanal ([AB]): (.+)$/, m => `Channel ${m[1]}: ${txPart(m[2])}`], [/^Wert (.+)$/, 'Value $1'],
  [/^Deck (\w+) leer$/, 'Deck $1 empty'], [/^Deck (\w+): lädt …$/, 'Deck $1: loading …'], [/^Deck (\w+) spielt gerade – erst stoppen$/, 'Deck $1 is playing – stop it first'],
  [/^Hot Cue (\w+) gesetzt$/, 'Hot cue $1 set'], [/^Hot Cue (\w+) gelöscht$/, 'Hot cue $1 deleted'],
  [/^Tempobereich ±(\d+) %$/, 'Tempo range ±$1 %'], [/^Hot Cue (\d+) löschen$/, 'Delete hot cue $1'], [/^Vinyl-Modus (.+)$/, m => `Vinyl mode ${txPart(m[1])}`], [/^Echo (.+) Beat$/, 'Echo $1 beat'],
  [/^(\d+) \/ (\d+) analysiert$/, '$1 / $2 analysed'], [/^Struktur-Analyse: (\d+) offen$/, 'structure analysis: $1 open'], [/^noch ca\. (\d+) Min$/, 'approx. $1 min left'],
  [/^(\d+) Songs hinzugefügt – Analyse läuft im Hintergrund$/, '$1 songs added – analysis runs in the background'],
  [/^(\d+) Songs im Repertoire$/, '$1 songs in repertoire'], [/^Kern-Ära (\d+)–(\d+)$/, 'core era $1–$2'], [/^davon fehlen (\d+)$/, '$1 of them missing'],
  [/^Einkaufsliste kopiert \((\d+) Songs\)$/, 'Shopping list copied ($1 songs)'],
  [/^🎼 Nur noch: (.+)$/, m => `🎼 Only: ${m[1].split(', ').map(txPart).join(', ')}`], [/^🎼 Bevorzugt: (.+)$/, m => `🎼 Preferred: ${m[1].split(', ').map(txPart).join(', ')}`],
  [/^Tags lesen … (\d+) von (\d+)$/, 'Reading tags … $1 of $2'], [/^Tags neu gelesen: (\d+) von (\d+) Dateien haben ein Genre-Tag$/, 'Tags re-read: $1 of $2 files have a genre tag'],
  [/^(\d+) Dateien nicht gefunden$/, '$1 files not found'], [/^(\d+) Songs ohne Genre → „Bekanntheit & Genre abrufen \(Deezer\)“$/, '$1 songs without genre → “Fetch popularity & genre (Deezer)”'],
  [/^Bekanntheit (.*)$/, m => `Popularity ${m[1]}`], [/^(\d+) \/ (\d+) abgefragt$/, '$1 / $2 queried'], [/^(\d+) gefunden$/, '$1 found'], [/^Fertig$/, 'Done'], [/^Fertig: (\d+) abgefragt$/, 'Done: $1 queried'],
  [/^(\d+) von (\d+) Songs mit Bekanntheitswert$/, '$1 of $2 songs with popularity value'], [/^Test „(.+)“$/, 'Test “$1”'], [/^gefunden als „(.+)“, Bekanntheit (\d+)$/, 'found as “$1”, popularity $2'],
  [/^gespielt um (.+)$/, 'played at $1'], [/^🎤 Wunsch$/, '🎤 Request'],
  [/^noch (.+)$/, 'remaining $1'], [/^Nächster$/, 'Next'], [/^in (\S+)$/, 'in $1'],
  [/^Übergang in (\S+) bei Takt (\d+)( \(Outro\))?$/, (m) => `Transition in ${m[1]} at bar ${m[2]}${m[3] ? ' (outro)' : ''}`], [/^Tempo (.+) %$/, 'Tempo $1 %'],
  [/^Nächster Übergang in (\S+)$/, 'Next transition in $1'], [/^Ziel-Energie (.+)$/, 'target energy $1'],
  [/^Gerät hat (\d+) Ausgangskanäle$/, 'Device has $1 output channels'], [/^Automix plant (\d+) Songs voraus$/, 'Automix plans $1 songs ahead'],
  [/^Audiogerät (.+)$/, 'Audio device $1'], [/^(.+) am Pult abholen$/, m => `Pick up ${txPart(m[1])} on the controller`],
  [/^nach oben\/rechts bis zur angezeigten Stellung bewegen$/, 'move up/right to the shown position'], [/^nach unten\/links bis zur angezeigten Stellung bewegen$/, 'move down/left to the shown position'],
  [/^MIDI-Learn: jetzt Taste\/Regler am Pult für „(.+)“ bewegen$/, m => `MIDI learn: now move the button/control for “${txPart(m[1])}”`],
  [/^Fernbedienung: (.+) (als Nächstes|ans Ende)$/, m => `Remote: ${m[1]} ${m[2] === 'als Nächstes' ? 'up next' : 'to the end'}`], [/^Fernbedienung: (.+)$/, m => `Remote: ${txPart(m[1])}`],
  [/^Echo-Out: Deck ([AB]) spielt nicht$/, 'Echo out: deck $1 is not playing'], [/^⛔ Fernbedienung: nie wieder automatisch$/, '⛔ Remote: never again automatically'],
  [/^Beatmatch-Blend (\d+) Takte$/, 'Beatmatch blend $1 bars'], [/^Kurzer Blend (\d+) Takte$/, 'Short blend $1 bars'], [/^Filter-Blend (\d+) Takte$/, 'Filter blend $1 bars'],
  [/^Blend (\d+) Takte$/, 'Blend $1 bars'], [/^(\d+) Takte$/, '$1 bars'], [/^Filter-Sweep (\d+) Takte$/, 'filter sweep $1 bars'], [/^Einstieg Takt (\d+)$/, 'enter at bar $1'],
  [/^(.+) \(DJ-Wahl\)$/, m => `${txPart(m[1])} (DJ choice)`],
  [/^Version: (.+)$/, m => `Version: ${txPart(m[1])}`], [/^Stichwort\/Genre$/, 'keyword/genre'],
  [/^Import-Bericht$/, 'Import report'], [/^(\d+) Audiodateien übernommen$/, '$1 audio files added'], [/^aus (\d+) Ordnern \(inkl\. Unterordnern\)\.$/, 'from $1 folders (incl. subfolders).'],
  [/^Keine unterstützten Audiodateien gefunden/, 'No supported audio files found (MP3, M4A, AAC, WAV, FLAC, OGG, AIFF).'],
  [/^⚠ (\d+) Dateien im Format \.m4p übersprungen/, m => `⚠ ${m[1]} .m4p files skipped: these are copy-protected Apple Music files (DRM). They only play in the Music app – no DJ software can analyse or mix them.`],
  [/^⚠ (\d+) Ordner nicht lesbar \(fehlende Berechtigung\), z\. B\.:$/, '⚠ $1 folders not readable (missing permission), e.g.:'],
  [/^Abhilfe: Systemeinstellungen/, 'Fix: System Settings → Privacy & Security → Files and Folders (or Full Disk Access) → allow “Terminal”.'],
];

function txPart(s) { const r = txCore(String(s).trim(), 1); return r == null ? s : r; }
function txCore(k, depth = 0) {
  if (!k) return null;
  if (EN.has(k)) return EN.get(k);
  for (const [re, f] of EN_PAT) { const m = k.match(re); if (m) return typeof f === 'string' ? k.replace(re, f) : f(m); }
  if (depth > 4) return null;
  for (const sep of ['\n', ' · ', ' – ', ': ', ' → ', ' + ', ', ']) {
    if (!k.includes(sep)) continue;
    let changed = false;
    const out = k.split(sep).map(p => { const t = p.trim(); if (!t) return p; const r = txCore(t, depth + 1); if (r != null && r !== t) { changed = true; return p.replace(t, r); } return p; });
    if (changed) return out.join(sep);
  }
  if (/[:…]$/.test(k)) { const r = txCore(k.slice(0, -1).trim(), depth + 1); if (r != null) return r + k.slice(-1); }
  const em = k.match(/^([^\wÄÖÜäöü„]*\s*)(.+?)(\s*[…:▲▼]*)$/);          // Emoji/Zeichen davor, Doppelpunkt danach
  if (em && (em[1] || em[3]) && em[2] !== k) { const r = txCore(em[2], depth + 1); if (r != null) return em[1] + r + em[3]; }
  return null;
}
const TXMEMO = new Map();
function tx(s) {                                   // Text für die Anzeige in der gewählten Sprache
  if (I18N.lang !== 'en' || s == null) return s;
  s = String(s); const k = s.trim(); if (!k || !/[A-Za-zÄÖÜäöü]{2}/.test(k)) return s;     // Zahlen, Zeiten, Symbole: nichts zu tun
  let r = TXMEMO.get(k);
  if (r === undefined) { r = txCore(k); if (TXMEMO.size > 5000) TXMEMO.clear(); TXMEMO.set(k, r); }
  if (r == null) { if (/[äöüßÄÖÜ]/.test(k) && I18N.missing.size < 500) I18N.missing.add(k); return s; }
  return s.replace(k, r);
}

/* ---------- DOM übersetzen ---------- */
const I18N_ATTRS = ['title', 'placeholder'];
const i18nSkip = el => !el || (el.closest && el.closest('[translate="no"],script,style,textarea'));
function i18nText(n) {
  if (n._en != null && n.nodeValue === n._en) return;                  // schon von uns übersetzt
  const p = n.parentElement; if (i18nSkip(p)) return;
  const src = n.nodeValue, t = tx(src);
  if (t !== src) { n._de = src; n._en = t; n.nodeValue = t; } else { n._de = null; n._en = null; }
}
function i18nAttr(el, a) {
  const v = el.getAttribute(a); if (v == null || i18nSkip(el)) return;
  el._enA = el._enA || {}; el._deA = el._deA || {};
  if (el._enA[a] === v) return;
  const t = tx(v); if (t !== v) { el._deA[a] = v; el._enA[a] = t; el.setAttribute(a, t); } else { delete el._deA[a]; delete el._enA[a]; }
}
function i18nTree(root) {
  if (!root) return;
  if (root.nodeType === 3) { i18nText(root); return; }
  if (root.nodeType !== 1 || i18nSkip(root)) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) i18nText(n);
  for (const a of I18N_ATTRS) { if (root.hasAttribute && root.hasAttribute(a)) i18nAttr(root, a); root.querySelectorAll(`[${a}]`).forEach(el => i18nAttr(el, a)); }
}
function i18nRestore(root) {                       // zurück auf Deutsch
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) if (n._en != null && n.nodeValue === n._en && n._de != null) { n.nodeValue = n._de; n._en = null; }
  root.querySelectorAll('*').forEach(el => { if (!el._enA) return; for (const a of Object.keys(el._enA)) if (el.getAttribute(a) === el._enA[a]) el.setAttribute(a, el._deA[a]); el._enA = {}; el._deA = {}; });
}
function setLang(l, quiet) {
  I18N.lang = l === 'en' ? 'en' : 'de';
  try { localStorage.setItem('abidj-lang', I18N.lang); } catch (e) {}
  if (typeof document === 'undefined' || !document.body || !document.createTreeWalker) return;   // Tests ohne echtes DOM
  if (document.documentElement) document.documentElement.lang = I18N.lang;
  if (I18N.obs) { I18N.obs.disconnect(); I18N.obs = null; }
  if (I18N.lang === 'en') {
    i18nTree(document.body);
    if (typeof MutationObserver !== 'undefined') {
      I18N.obs = new MutationObserver(list => { for (const m of list) {
        if (m.type === 'childList') m.addedNodes.forEach(i18nTree);
        else if (m.type === 'characterData') i18nText(m.target);
        else if (m.type === 'attributes') i18nAttr(m.target, m.attributeName);
      } });
      I18N.obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: I18N_ATTRS });
    }
  } else i18nRestore(document.body);
  const b = document.getElementById('langBtn'); if (b) { b.textContent = I18N.lang === 'en' ? 'DE' : 'EN'; b.title = I18N.lang === 'en' ? 'Auf Deutsch umschalten' : 'Switch to English'; }
  const s = document.getElementById('langSel'); if (s) s.value = I18N.lang;
  if (!quiet && typeof onLangChange === 'function') onLangChange();
}
function initLang() {                              // gespeicherte Wahl, sonst Systemsprache (Deutsch nur auf deutschen Systemen)
  let l = null; try { l = localStorage.getItem('abidj-lang'); } catch (e) {}
  if (l !== 'de' && l !== 'en') l = String((typeof navigator !== 'undefined' && navigator.language) || 'de').toLowerCase().startsWith('de') ? 'de' : 'en';
  setLang(l, true);
}
