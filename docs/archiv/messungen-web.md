> **Archiv, gilt nicht mehr.** Stand der Web-Fassung vom 17.12.2026, unverändert aufgehoben. Aktuell: [`docs/messungen.md`](../messungen.md).
> Verweise in diesem Text zeigen auf Dateien der Web-Fassung (Commit `b594fae`).

---

# Messungen

> Performance- und Balancing-Messungen mit Datum. Die Regeln stehen in der Spezifikation; hier nur Zahlen.

## Performance

Messung mit der Mess-Anzeige (`?debug`, siehe README).

| Datum | Gerät | Szene | fps | Zeichenaufrufe | Dreiecke | Bemerkung |
|---|---|---|---|---|---|---|
| 7.12.2026 | Container (Software-Grafik, fps nicht aussagekräftig) | Kampf 5 gegen 5, Simulator, 412 × 915 @1 | – | **1 472** | 122 k | Ausgangswert vor B2/B3 |
| 7.12.2026 | Container | Kampf 5 gegen 5, Simulator, 412 × 915 @1 | – | **316** | 122 k | nach B3 (starres Skinning: Körper, Umriss, Linien, Leuchten je ARC zusammengefasst; Schatten aus) |
| 7.12.2026 | Container (Software-Grafik) | Areal Lichtung, Start | – | **1 492** | 155 k | Ausgangswert vor B2 |
| 7.12.2026 | Container (Software-Grafik) | Areal Lichtung, Start, **nach B2** | – | **194** | 183 k | wilde ARCs je Material zusammengefügt; Vergleich alt/neu mit 12 ARCs: 1 177 → 95 Aufrufe, 0,02 % der Pixel abweichend (Reihenfolge von Umrisslinien) |
| 7.12.2026 | Nothing Phone 2a (Chrome) | Kampf und Areal (Lichtung) | „läuft flüssig“ | | | Eindruck des Nutzers nach B2/B3, Zahlen nicht notiert |

Budget (Tech-Doc 6): unter 100 Zeichenaufrufe, Dreiecke im Kampf unter 200 k.

## Balancing und Kampfdauer

Werkzeuge: `npm run balance`, `npm run deaths` (Tech-Doc 4). Siegquoten sind Anteile gewonnener Szenarien innerhalb der eigenen Klasse.

### 7.12.2026 – ARCs in voller Größe
Kollision ×1,5, Aufstellungsfelder 1,5 Felder, Wirkradien ab Körperrand des Verursachers (3840 Kämpfe):
- Kampfdauer Median 75 → 80 s, Kernschmelze beendet 9 → 11 % (neuer Befund, Grenze 10 %).
- Siegquoten: Kaliber 84 → 85 %, Flare 32 → 37 %, Molok 95 → 94 %, Baobab 87 → 80 %, Tendril 84 → 75 %, Kingx 70 → 70 %; Supports ±4.
- Neuer Befund: Molok ist in allen 128 Szenarien mindestens so gut wie Kingx (Dominanz).

### 6.12.2026
- **Balance über die Waffen** (nach den neuen Reichweiten): Ausreißer **Kaliber 84 %** Siegquote (Ø DPS 56 %) und **Flare 32 %**. Kingx in allen Battleframes ca. 30 %, Molok 95 %.
- **Waffenmerkmale** (Anspringen, Schild nach Bedarf): keine neuen Ausreißer (Trombus 56 → 60 %, Kingx unverändert 70 %).

### 5.12.2026
- **Erste Beobachtung (vor allen Änderungen):** (6 F10 gegen 6 F10, alle Balanced; F10 gewinnt auch gegen Solaris, ca. 90–100 s). Erste volle Balancing-Prüfung: keine Dominanz; Ausreißer Kingx (64 % gegen Ø 81 % der Frontliner); Kaliber und Chlora am oberen Rand ihrer Klasse: Der Kampf dauert ca. 100 s und läuft in die Kernschmelze, Kaliber macht mit Abstand den meisten Schaden, die Frontliner wenig. Das passt noch nicht zum Maßstab (Kap. 6) und ist der erste Balancing-Punkt.
- **Areale:** Start-Squad (5 ARCs) gewinnt headless Lichtung 100 %, Wurzelhain 90 %, Sonnenfeld 69 % (nach Vergrößerung der Rudel; vorher 3–4 und 4–5 ARCs mit 100 % / 94 %).
- **Messung (5.12.2026):** Kernschmelze ab 120 s → Median 90 s, 26 % der Kämpfe enden in der Kernschmelze. Ab 240 s → Median 90 s, 90 % der Kämpfe nach 176 s vorbei, nur noch 5 % durch die Kernschmelze. Die Kämpfe enden also von selbst, dauern aber deutlich länger als der Maßstab (Kap. 6: DPS gegen DPS ca. 20 s).
- **Todes-Analyse (`npm run deaths`, 600 Kämpfe ohne Kernschmelze, 5.12.2026):** Median 74 s, erster Tod nach 28 s. Frontliner sterben zuerst (82 % der ersten Tode, Median 45 s); danach dauert der Kampf noch Ø 34 % der Gesamtdauer. 1-gegen-1-Enden sind selten (4 %, ca. 6 s). **Befund:** Der Schaden ist über den ganzen Kampf zu niedrig. Die Klassen-Schablonen ergeben für 6 gegen 6 rechnerisch ca. 60–80 s (Integrität ≈ 10 500 gegen ≈ 130–180 Schaden/s). Dazu kommen Patt-Kämpfe (11 von 600 ohne Ende nach 600 s, mit 9–12 lebenden ARCs): Chlora (in allen 11), Trombus und Molok halten ein fokussiertes Ziel dauerhaft oben (Verhärtung bis 45 % + Reparatur + Schildgabe). **5 gegen 5** (1000 Kämpfe): Median 75 s, erster Tod 31 s, Frontliner sterben zuerst (79 %, Median 46 s); **31 Patt-Kämpfe (3 %)**, in allen hat jede Seite Chlora oder Trombus, in 29 ist Molok dabei. **Ohne Supports** (1000 Kämpfe, `--no-support`): 5 gegen 5 Median 65 s, 6 gegen 6 Median 68 s; erster Tod nach 19 s (jetzt meist ein DPS, Median 34–38 s), Frontliner Median 45–47 s; nach dem Verlust der Frontlinie nur noch Ø 13–14 % der Dauer. Patt fast weg (1–2 von 1000). Restliche Patts: langsame Waffen (Molok alle 2,5 s, Kaliber alle 3,3 s) gegen Assault-Schilde: Recovery 200 = 2 s Verzögerung, der Schild ist zwischen zwei Treffern wieder voll (Sorge aus 9.14 bestätigt).
- **Nach Änderung (5.12.2026: Regeneration 800 ÷ Recovery und 3 %/s, Schaden ×1,2):** 5 gegen 5 Median 61 s (vorher 75), erster Tod 25 s, Patt 7 von 1000 (vorher 31). Ohne Supports 56 s, kein Patt. 6 gegen 6 Median 60 s. Balancing: Ausreißer Kaliber (85 % gegen Ø 66 % der DPS) und Kingx (66 % gegen Ø 81 % der Frontliner).
- **Support-Durchsatz (5.12.2026):** Chlora stellte je Sekunde ~68 Leben/Schild her, Trombus ~57 Schild – mehr als der stärkste DPS-ARC Schaden machte (Kaliber ~74/s). → Chlora Reparatur 100 → 60, Photosynthese ×2 → ×1,5; Trombus Schildgabe 120 → 70, Abdichten 300 → 180. Kingx Schaden 20 → 25 (Integrität unverändert, Wunsch Nutzer).
- **Danach:** 5 gegen 5 Median 59 s, 1 Patt von 1000; Kernschmelze beendet 3 % der Kämpfe (vorher 10 %). Supports 45–55 % Siegquote. Kingx-Schaden ändert seine Siegquote kaum (66 %): er stirbt früh (Median 35 s), und mehr Schaden macht ihn für Warden-Zielwahl (gefährlichster Nahkämpfer) attraktiver.
- **Bewusst offen (Nutzer will es im Spiel sehen):** Kaliber 87 % und Flare 41 % (Dominanzbefund Kaliber ≥ Flare in allen Szenarien); Molok 95 % an der Grenze.
- **Struktureller Befund:** Mit Supports stirbt in 72 % der Kämpfe zuerst ein Frontliner, und der Kampf läuft nach dem letzten Frontliner einer Seite noch Ø 39 % weiter (ohne Supports: 17 % bzw. 13 %). Vermutete Ursache: Aufstellung (Supports vor den DPS) und Zielwahl, nicht die Zahlen.
- **Seitenvorteil behoben (5.12.2026):** Im Spiegelkampf gewann vorher Seite B 12 von 15 (Seite A bewegte sich zuerst, B reagierte auf die neuen Positionen; Kollisionen und Einholen in fester Reihenfolge). Danach bleiben 300 von 300 zufälligen Spiegelkämpfen exakt symmetrisch; sie enden mit gleichzeitigem Fall beider Seiten (zählt laut game-design.md, Kampfende, gegen den Spieler) oder ohne Ende. Messwerte danach: 5 gegen 5 Median 59 s (1 Patt), ohne Supports 55 s, 6 gegen 6 58 s; Spiegelkämpfe der besten Squads 55–87 s, einer 186 s (Molok, Kaliber, Trombus, Rotor, Chlora, Bloom). Balancing unverändert: Kaliber 87 %, Flare 38 %, Molok 97 %, Kingx 66 %.
