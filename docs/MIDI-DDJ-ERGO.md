# Pioneer DDJ-ERGO – Belegung in Abi-DJ

Quelle: „List of MIDI Messages“ im DDJ-ERGO-V-Handbuch (S. 24–27). Deck A = Kanal 1, Deck B = Kanal 2,
Effekte A/B = Kanal 5/6, Browser/Mixer = Kanal 7. Deck C/D (DECK-Taste) wird auf A/B gespiegelt.

| Element | Nachricht | Funktion | mit SHIFT |
|---|---|---|---|
| PLAY | Note 11 | Play/Pause | Zum Anfang |
| CUE | Note 12 | CUE | Zum Anfang |
| IN / OUT | Note 16 / 17 | Loop In / Out | Loop ½ / Exit |
| AUTO LOOP drehen | CC 19 (relativ) | Loop ½ / ×2 | Loop verschieben |
| AUTO LOOP drücken | Note 20 | Auto-Loop an/aus | Reloop |
| HOT CUE 1–4 | Note 46–49 | setzen / anspringen | löschen (95–98) |
| KEYLOCK | Note 26 | Keylock | Tempobereich ±6/10/16 % |
| VINYL | Note 21 | Scratch-Modus | – |
| TEMPO | CC 0/32 (14-bit) | Tempo (Soft-Takeover) | – |
| SYNC | Note 88 | Sync | Tempo 0 % |
| Jog außen | CC 1/33 | Pitch-Bend / Positionieren | Schnellsuche |
| Jog oben | CC 2/34 bzw. 3/35, Touch Note 54/55 | Scratch (VINYL) / Bend | Schnellsuche |
| Browser | CC 64 / Note 65 | Auswahl / in Automix-Liste | blättern / Ansicht |
| LOAD A/B | Note 70/71 (Kanal 7) | Song laden | – |
| EQ HI/MID/LOW | CC 7/8, 11/12, 15/16 (Kanal 7) | EQ A/B (Soft-Takeover nach Automix-Übergang) | – |
| FILTER | CC 27/28 | Filter A/B | – |
| GAIN | CC 3/4 | Gain A/B | – |
| Kanalfader / Crossfader | CC 19/21, CC 31 | Fader (Soft-Takeover nach Automix-Übergang) | – |
| Kopfhörer CUE | Note 84/85 | Vorhören A/B | – |
| HEADPHONES MIX/VOL | CC 1/2 (Kanal 7) | Kopfhörer | – |
| FUNCTION | Note 101 | AUTOMIX | Übergang jetzt |
| FX ON / CONTROL / Param 1 / 2 | Note 67, CC 0, CC 2, CC 4 (Kanal 5/6) | Echo an, Anteil, Zeit, Feedback | – |

**Jogwheels in der Praxis:** Das getestete Gerät sendet statt 14-bit-Paaren Einzelnachrichten auf CC 33
(64 = Stillstand, 63 = −1, 65 = +1). Beide Formate werden automatisch erkannt.
Eigene Zuordnungen: ⚙ Setup → „Lernen“. Der MIDI-Monitor zeigt alle eingehenden Nachrichten.
