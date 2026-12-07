# Messungen

> Performance- und Balancing-Messungen mit Datum. Die Regeln stehen in der Spezifikation; hier nur Zahlen. (Ältere Balancing-Messungen stehen noch in tech-and-style.md 4 und ziehen mit Review C2 hierher um.)

## Performance

Messung mit der Mess-Anzeige (`?debug`, siehe README).

| Datum | Gerät | Szene | fps | Zeichenaufrufe | Dreiecke | Bemerkung |
|---|---|---|---|---|---|---|
| 7.12.2026 | Container (Software-Grafik, fps nicht aussagekräftig) | Kampf 5 gegen 5, Simulator, 412 × 915 @1 | – | **1 472** | 122 k | Ausgangswert vor B2/B3 |
| 7.12.2026 | Container | Kampf 5 gegen 5, Simulator, 412 × 915 @1 | – | **316** | 122 k | nach B3 (starres Skinning: Körper, Umriss, Linien, Leuchten je ARC zusammengefasst; Schatten aus) |
| 7.12.2026 | Container (Software-Grafik) | Areal Lichtung, Start | – | **1 492** | 155 k | Ausgangswert vor B2 |
| 7.12.2026 | Container (Software-Grafik) | Areal Lichtung, Start, **nach B2** | – | **194** | 183 k | wilde ARCs je Material zusammengefügt; Vergleich alt/neu mit 12 ARCs: 1 177 → 95 Aufrufe, 0,02 % der Pixel abweichend (Reihenfolge von Umrisslinien) |
| | Nothing Phone 2a | Kampf 5 gegen 5 | | | | **noch messen** |
| | Nothing Phone 2a | Areal | | | | **noch messen** |

Budget (Tech-Doc 6): unter 100 Zeichenaufrufe, Dreiecke im Kampf unter 200 k.
