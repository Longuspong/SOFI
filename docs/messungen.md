# Messungen

> Stand: 27.12.2026, Godot-Fassung. Messungen der Web-Fassung: [`archiv/messungen-web.md`](archiv/messungen-web.md).
> Gemessen wird mit den echten Regeln und den echten Gegnern von Akt 1. Alle Werkzeuge laufen ohne Bild und brauchen höchstens etwa eine Minute.

## Womit

| Frage | Befehl |
|---|---|
| Wie schwer ist jeder Kampf in Akt 1? | `bash tools/fights.sh 10` |
| Welche Aufstellung schlägt welche? | `bash tools/matrix.sh forms 3` |
| Welche Taktik taugt wofür? | `bash tools/matrix.sh tactics 3` |
| Welche Teams kommen gegen die Rivalen durch? | `bash tools/teams.sh 60` |
| Sind ARCs, Charger, Wesenszüge, Eigenarten fair? | `bash tools/balance.sh arcs` (auch `chargers`, `branches`, `quirks`, `length`) |
| Kommt man durch Akt 1, ohne stecken zu bleiben? | `godot --headless --path . --fixed-fps 60 -s tools/bot.gd -- normal 1` |

## Akt 1, Kampf für Kampf

„Klug“ = Konter-Aufstellung, passender Charger, gepflegtes Team. „Halb“ = nur ein Teil davon. „Stur“ = immer derselbe Plan. Siegquote und Dauer, je 10 Kämpfe:

| Kampf | klug | halb | stur |
|---|---|---|---|
| Frachter, 6 Kämpfe | 100 %, 9–34 s | 100 % | 100 % |
| Absturzstelle, 4 Rudel | 100 %, 22–45 s | 100 % | 100 % |
| Absturzstelle, Reaktor (3 Wellen) | 100 %, 56 s | 100 % | 100 % |
| Außenposten, 4 Rudel | 90–100 %, 13–34 s | 80–100 % | 70–100 % |
| Außenposten, Tor (3 Wellen) | 100 %, 56 s | 80 % | 90 % |
| **Rusk**, 5 gegen 5 | 100 %, 19 s | 80 % | 60 % |
| Wurzelhain, 6 Rudel | 100 %, 21–30 s | 100 % | 70–100 % |
| Schlachtfeld, 5 Rudel | 100 %, 17–26 s | 40–100 % | 10–100 % |
| **Nadir**, 5 gegen 5 | 100 %, 28 s | 90 % | 70 % |
| Hegrakolios, 4 Rudel | 100 %, 16–32 s | 90–100 % | 80–100 % |
| **Thessa**, 5 gegen 5 | 90 %, 32 s | 40 % | 20 % |
| Altes Labor, 5 Rudel | 100 %, 14–41 s | 70–100 % | 10–100 % |
| Kristallhöhle, 3 Rudel | 70–100 %, 17–35 s | 30–90 % | 0–40 % |
| **Alpha-Rudel** | 100 %, 23 s | 80 % | 50 % |

Bei je 10 Kämpfen schwanken einzelne Werte um etwa 10 bis 15 Punkte. Im Ganzen bleibt die Reihenfolge klug, halb, stur stabil.

## Aufstellungen

Siegquote der eigenen Aufstellung (Spalte) gegen die gegnerische (Zeile), in Kämpfen, die sonst ausgeglichen wären:

| 3 gegen 3 | Wall | Keil | Zange | Fächer |
|---|---|---|---|---|
| gegen Wall | 55 | 40 | 45 | **70** |
| gegen Keil | **65** | 40 | 28 | 50 |
| gegen Zange | 45 | **62** | 42 | 35 |
| gegen Fächer | 32 | 52 | **82** | 55 |
| **im Schnitt** | 49 | 49 | 49 | 52 |

| 5 gegen 5 | Wall | Keil | Zange | Fächer |
|---|---|---|---|---|
| gegen Wall | 61 | 28 | 72 | **72** |
| gegen Keil | **72** | 61 | 17 | 44 |
| gegen Zange | 50 | **89** | 50 | 39 |
| gegen Fächer | 39 | 56 | **78** | 50 |
| **im Schnitt** | 56 | 58 | 54 | 51 |

**Ergebnis:** Der empfohlene Konter ist immer die beste Wahl oder gleichauf mit ihr. Keine Aufstellung ist insgesamt besser.

## Taktiken

Im Schnitt über alle Gegner: 3 gegen 3 Instinkt 43, Fokus 46, Jagd 42, Leibwache 48, Salve 42 %. 5 gegen 5: 47, 40, 38, 44, 48 %. Sie liegen nah beieinander. Der Unterschied entsteht durch das Team, nicht durch die Taktik allein.

## Teams

Entscheidend ist, dass genug Schaden im Team ist. Knappe Kämpfe 5 gegen 5, zufällige Teams:

| DPS-ARCs im Team | Siege |
|---|---|
| 0 | 10–28 % |
| 1 | 45–70 % |
| 2 | 50–86 % |

Deshalb zeigt das Spiel einen Hinweis, wenn Schaden fehlt.

## Charger

Gegen passendes Material rund 97 % Siege, neutral 71–76 %, gegen zähes Material 64–69 % (ohne Charger 50 %).

## Wesenszüge

Ein voller Wesenszug gegen denselben ARC ohne Knoten gewinnt meist 75–94 %.

- **Zu schwach:** Bloom *Wurzelfunk* 50 %, Hysterio *Schneidbrenner* 62 %, Tendril *Würger* 62 %.
- **Zu stark:** Molok *Mauer* 100 %, Rotor *Standfest* 100 %.

## Grundwerte der ARCs (nicht geändert, zur Kenntnis)

Siegquote, wenn der ARC in einem sonst gleichen Team steht:

| ARC | Siege | |
|---|---|---|
| **Kaliber** | 81 % | deutlich zu stark |
| Zenith | 45 % | |
| Rotor | 43 % | |
| **Tendril** | 38 % | zu schwach |
| **Flare** | 23 % | deutlich zu schwach |
| alle anderen | 48–54 % | in Ordnung |

Das sind deine Werte aus den Werteblättern. Ich habe sie nicht angefasst. Anpassen kann man sie in `src/data/arc_data.gd`.

## Ganzer Akt 1, automatisch gespielt

Der Automat läuft, kämpft, fängt, skillt und löst Rätsel wie ein Spieler, liest aber nichts und schaut sich nicht um. „neu“ macht typische Anfängerfehler.

| Spieler | Spielzeit | Kämpfe | verloren |
|---|---|---|---|
| normal (9 Läufe) | 16–23 min | 14–20 | 0–3 |
| neu (8 Läufe) | 16–32 min | 15–25 | 0–7 |
| normal, ohne Tutorial (1 Lauf) | 15 min | 12 | 0 |

Kein Lauf blieb stecken. Am Ende sind 8 bis 13 ARCs in der Sammlung.

Der schlechteste Lauf verlor siebenmal, davon fünfmal gegen **Thessa**: ein einziger Schadens-ARC im Fünfer-Team und stures Wiederholen. Durchgekommen ist er, als er einen zweiten mitnahm, genau wie es der Tipp nach der Niederlage rät. Thessa ist damit die härteste Stelle auf dem Pflichtweg.

## Leistung

Gemessen in dieser Umgebung (ohne Grafikkarte), **nicht auf dem Handy**:

| | Wert |
|---|---|
| Rechenzeit je Bild, 3 gegen 3 | 0,44 ms |
| Rechenzeit je Bild, 5 gegen 5 | 0,76 ms |
| Zeichenaufrufe je Figur | 3 (Körper, Umriss, Schatten) |
| Aufbau einer Gegend | 0,14–0,30 s |
| APK | 30 MB |
| Web, erster Aufruf | rund 36 MB (davon Godot selbst 32 MB; der Server packt es kleiner) |

**[OFFEN]** Bildrate auf dem Nothing Phone 2a (Ziel ≥ 30, besser 60). Das geht nur auf dem echten Handy: Einstellungen (Zahnrad) → „Bildrate anzeigen“. Links steht der Schnitt der letzten Sekunde, rechts der schlechteste Moment der letzten fünf Sekunden.

## Prototyp Kampfverhalten (27.12.2026)

Alle Kämpfe aus Akt 1, je 6 Kämpfe für klug, halb und stur, zusammen 774 je Seite. Schützen und Unterstützer beider Teams, ohne Drohnen:

| | vorher | Prototyp |
|---|---|---|
| Wege unter einem halben Feld | 11 712 | 1 226 |
| Kehrtwenden innerhalb von 2 s | 474 | 177 |
| Zeit in Bewegung | 11 159 s | 6 610 s |
| Schüsse | 45 284 | 45 046 |
| Nahkampfdrohnen, deren erstes Ziel kein Frontkämpfer ist | 55 % | 34 % |
| Siege klug / halb / stur (von 258) | 256 / 235 / 209 | 257 / 235 / 203 |

**Noch nicht gelöst:** Ohne den Aufstellungsbonus liegen im 3 gegen 3 weiterhin alle Paarungen eng beieinander (50 bis 68 %). Die Stellung allein entscheidet also noch wenig.

Die Tabelle „Akt 1, Kampf für Kampf“ oben stammt von vor dem Prototyp.
