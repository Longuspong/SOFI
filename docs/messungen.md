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

### 12.12.2026 – Konzept-Simulator, Schadensniveau getestet
> **Nur Tests.** Alle getesteten Wertänderungen sind zurückgenommen; gültig bleibt der Stand vom 11.12.2026 (Faktor ×1,2). Balancing erst nach der Umsetzung im Code (entscheidungen.md 12.12.2026).

Neuer, vereinfachter **Konzept-Simulator** (`python3 tools/konzept_test.py <excel> [faktor] [teams]`): rechnet nach dem Konzeptstand (alle 28 Waffen mit ihren Fähigkeiten, Typ- und ARC-Passiven), Werte aus dem Excel. Vereinfacht: freie Fläche 9 × 10 Felder, Angriffe schlagen sofort ein (kein Vorlauf, keine Flugzeit), kein Ausweichen. Er rechnet deshalb **schneller als der Spiel-Code** (5.12.2026: Spiel 5 gegen 5 Median 59–61 s, Konzept-Simulator mit Faktor 1,2 Ø 49 s). Zahlen sind für **Vergleiche** gedacht, nicht als absolute Kampfdauer.
- Testreihen: (1) DPS gegen DPS 1 gegen 1, (2) 10 feste Teams jeder gegen jeden (beide Seiten, 3 Seeds, 270 Kämpfe), (3) 400 Zufallsteams (1–2 Frontliner, 1–2 DPS, 1–2 Supports, zufällige Waffe; 2400 Kämpfe).
- **Kampfdauer:** Faktor 1,2 → 2,4: DPS-Duell 12,5 → 7,7 s (Maßstab ca. 20 s), feste Teams 53,6 → 30,6 s, Zufallsteams 48,6 → 26,4 s; Kernschmelze 0–2 %.
- **Siegquote Zufallsteams nach Anpassung (Faktor 2,4):** Kaliber 81 % · Bloom 58 % · Rotor 57 % · Molok 55 % · Baobab 50 % · Tendril 48 % · Chlora 48 % · Zenith 47 % · Kingx 46 % · Distolio 45 % · Saboto 43 % · Hysterio 41 % · Trombus 39 % · Flare 38 %. Schwächste Waffen: Erdungsstab 32 %, Plasmabrenner 34 %, Photonenpistole 38 %.
- **Feste Teams:** „Gemischt Fern“ (Tendril, Kaliber, Flare/Erdungsstab, Trombus, Bloom) 98 %, „Suppressor-Squad“ 87 %, „F10 Standard“ 81 % – alle mit Kaliber. Ohne Kaliber: „Glaskanonen“ 67 %, „Heiler-Burg“ und „Doppel-Frontline“ 6 %.
- **Kaliber strukturell:** Seine Siegquote bleibt bei 72–85 %, auch mit Heckenschütze ganz aus, Reichweite 5, Zielwahl „nächster Gegner“ oder **−50 % Waffenschaden**. Ursache: Er steht hinten, schießt von Beginn an (Reichweite 7 deckt fast die ganze Arena), wird von niemandem gezielt angegriffen (Zielwahl „nächster Gegner“) und nimmt zuerst die Supports heraus. → Rückfrage an den Nutzer (Identität/Konter), nicht über Zahlen lösbar.
- **Kampfdauer je Faktor** (200 Kämpfe Zufallsteams, Konzept-Simulator, Median): 1,8 → 28 s · 1,2 → 41 s · 1,0 → 49 s · 0,9 → 54 s · 0,8 → 61 s · 0,7 → 68 s · 0,6 → 80 s. Der Spiel-Code (alter Stand) ergab bei 1,2 ca. 60 s; der Simulator ist also deutlich schneller. Ziel 60–90 s im Spiel prüfen.
- **Test Faktor 1,8 auf die ursprüngliche Liste** (Nutzer: nur flache Schadenswerte +50 %, sonst keine Änderung; Lauf mit Excel 2026-12-12): DPS-Duell 9,5 s, feste Teams 37,2 s, Zufallsteams 31,4 s, Kernschmelze 0–3 %. Siegquoten: Kaliber 81 % · Bloom 58 % · Rotor 57 % · Molok 56 % · Baobab 50 % · Chlora 48 % · Tendril 48 % · Zenith 46 % · Distolio 46 % · Kingx 46 % · Saboto 42 % · Hysterio 42 % · Trombus 39 % · Flare 37 %. Waffen: Bolzengewehr 85 %, Repetiergewehr 77 %, Knollenmörser 62 % … Plasmabrenner 36 %, Erdungsstab 31 %. Rangfolge wie bei 2,4: Der Faktor ändert die Dauer, kaum die Rangfolge. (Die Siegquoten weiter oben bei 2,4 enthalten noch zwischenzeitliche, inzwischen zurückgenommene Senkungen.)
- Heilung: Trombus heilt mit der Feldversorgung fast nur noch (Schild fehlt fast immer ≥ 15) und macht kaum Schaden; Sustainer verlieren durch den höheren Schaden relativ an Wirkung (Heilung skaliert nicht mit dem Faktor).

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
