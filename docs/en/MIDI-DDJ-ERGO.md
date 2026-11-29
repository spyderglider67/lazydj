# Pioneer DDJ-ERGO – mapping in LazyDJ

Source: “List of MIDI Messages” in the DDJ-ERGO-V manual (p. 24–27). Deck A = channel 1, deck B = channel 2,
effects A/B = channel 5/6, browser/mixer = channel 7. Decks C/D (DECK button) are mirrored to A/B.

| Control | Message | Function | with SHIFT |
|---|---|---|---|
| PLAY | Note 11 | play/pause | to start |
| CUE | Note 12 | CUE | to start |
| IN / OUT | Note 16 / 17 | loop in / out | loop ½ / exit |
| AUTO LOOP turn | CC 19 (relative) | loop ½ / ×2 | move loop |
| AUTO LOOP press | Note 20 | auto loop on/off | reloop |
| HOT CUE 1–4 | Note 46–49 | set / jump | delete (95–98) |
| KEYLOCK | Note 26 | keylock | tempo range ±6/10/16 % |
| VINYL | Note 21 | scratch mode | – |
| TEMPO | CC 0/32 (14-bit) | tempo (soft takeover) | – |
| SYNC | Note 88 | sync | tempo 0 % |
| Jog outer | CC 1/33 | pitch bend / positioning | fast search |
| Jog top | CC 2/34 or 3/35, touch note 54/55 | scratch (VINYL) / bend | fast search |
| Browser | CC 64 / Note 65 | select / add to automix list | page / switch view |
| LOAD A/B | Note 70/71 (channel 7) | load song | – |
| EQ HI/MID/LOW | CC 7/8, 11/12, 15/16 (channel 7) | EQ A/B (soft takeover after an automix transition) | – |
| FILTER | CC 27/28 | filter A/B | – |
| GAIN | CC 3/4 | gain A/B | – |
| Channel fader / crossfader | CC 19/21, CC 31 | fader (soft takeover after an automix transition) | – |
| Headphone CUE | Note 84/85 | pre-listen A/B | – |
| HEADPHONES MIX/VOL | CC 1/2 (channel 7) | headphones | – |
| FUNCTION | Note 101 | AUTOMIX | mix now |
| FX ON / CONTROL / Param 1 / 2 | Note 67, CC 0, CC 2, CC 4 (channel 5/6) | echo on, amount, time, feedback | – |

**Soft takeover:** the DDJ-ERGO has no motorised faders. After the automix has moved crossfader, faders or EQs on screen,
a hardware control only takes effect once you move it to (or across) the position shown in the app – a hint tells you the direction.

**Jog wheels in practice:** the tested unit sends single messages on CC 33 instead of 14-bit pairs
(64 = standstill, 63 = −1, 65 = +1). Both formats are detected automatically.
Own mappings: ⚙ Setup → “Learn”. The MIDI monitor shows all incoming messages.

**Windows:** install the Pioneer driver first (search “DDJ-ERGO driver”), close other DJ software (only one program can use the controller),
connect and switch on the controller, *then* start LazyDJ.
