# Repertoire 1976–2026

Die Datei `assets/repertoire.csv` (Trennzeichen `;`) enthält Party-relevante Hits mit:
`jahr;interpret;titel;genre;bpm_ca;energie;rolle;mitsingen;sprache;abi86`

- **bpm_ca**: Richtwert, leer wenn unsicher – **maßgeblich ist die Analyse der App**.
- **energie**: 1–10 (Gefühl auf der Tanzfläche, nicht nur Tempo).
- **rolle**: `empfang` · `warmup` · `floorfiller` · `peak` · `hymne` (Mitsing-Höhepunkt) · `pause` (langsam/emotional) · `abschluss`.
- **mitsingen**: `j` = Refrain wird erfahrungsgemäß mitgesungen.
- **abi86**: `k` = Kern-Ära (Schulzeit), `j` = gut geeignet, leer = eher für andere Publika.

Verwendung:
- Setlisten/Abendpläne: nach `rolle` und `energie` filtern, für Abi 86 `abi86` ∈ {k, j} bevorzugen.
- Lücken in der Bibliothek finden: Kern-Hits ohne vorhandene Datei als Einkaufsliste melden.
- Liste ist kuratiert, nicht vollständig – neue Erfahrungen in `LESSONS.md` notieren und CSV ergänzen.
- Keine Songtexte zitieren; Titel und Interpret genügen.
