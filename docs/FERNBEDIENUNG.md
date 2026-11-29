# DJ-Fernbedienung (Handy)

Steuert LazyDJ vom Handy aus – z. B. von der Tanzfläche oder der Bar. Läuft über den Wunsch-Server im lokalen WLAN.

## Einrichten
1. In der App: **📱 Wünsche → Wunschsystem starten**
2. **🎛 DJ-Fernbedienung** öffnen → QR-Code mit dem eigenen Handy scannen (gleiches WLAN)
3. Seite als Lesezeichen/Home-Bildschirm speichern – der Link bleibt auch nach einem Neustart der App gültig.

**Wichtig:** Der DJ-Link enthält einen geheimen Schlüssel. Nicht an Gäste weitergeben (Gäste nutzen den normalen Wunsch-QR).
Nach 20 Fehlversuchen von einem Gerät wird dieses für 10 Minuten gesperrt.
Neuen Schlüssel erzwingen: Datei `dj-token` im App-Datenordner löschen (macOS: `~/Library/Application Support/LazyDJ/`, Windows: `%APPDATA%\LazyDJ\`; bestehende Installationen nutzen weiter den Ordner `abi-dj`). Die Fernbedienung zeigt die Sprache der App.

## Funktionen
| Ansicht | Funktionen |
|---|---|
| 🎛 Jetzt | beide Decks live (Titel, Fortschritt, BPM, Restzeit), nächster Übergang mit Countdown, **⏭ Übergang jetzt**, **Stil des nächsten Übergangs** (Auto, Blend 16, Blend 32, Filter, Riser, Drop, Echo-Out, Cut), Play/Pause, **Echo-Out**, **Bass weg**, Filter, Crossfader, Master, Automix an/aus, **Genre** (Tippen = bevorzugen, Halten = nur dieses, „Alle“ = aufheben) |
| 🔁 Liste | Automix-Warteschlange: nach oben, streichen (Veto) |
| 🔎 Suchen | ganze Bibliothek durchsuchen → **⏭ als Nächstes** oder **＋ ans Ende** |
| 📱 Wünsche | Gäste-Wünsche annehmen, vorziehen, verwerfen |

## Verhalten
- Der Crossfader zeigt live, wo der Automix gerade steht. Live-Regler (Crossfader, Filter, Bass weg, Echo-Out) zählen als manuelles Mixen: ein laufender Automix-Übergang wird **ab der aktuellen Stellung übernommen** (ohne Pegelsprung), der Automix geht aus.
- „Übergang jetzt“ und der gewählte Stil funktionieren mit und ohne Automix; der Stil gilt für genau einen Übergang.
- Ist ein gewählter Blend technisch nicht möglich (Tempo > 8 % auseinander), nimmt die App automatisch Echo-Out.
- Echo-Out auf dem spielenden Deck bei aktivem Automix: danach startet der nächste Song der Liste.
