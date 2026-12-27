# Messungen

> Stand: 27.12.2026, Version 0.3.0 (neuer Skilltree, mehr Abstand, Pause zwischen Fähigkeiten). Messungen der Web-Fassung: [`archiv/messungen-web.md`](archiv/messungen-web.md).
> Gemessen wird mit den echten Regeln und den echten Gegnern von Akt 1. Alle Werkzeuge laufen ohne Bild, die meisten brauchen etwa eine Minute.

## Womit

| Frage | Befehl |
|---|---|
| Wie schwer ist jeder Kampf in Akt 1? | `bash tools/fights.sh 10` (grob), `LIMIT=290 bash tools/fights.sh 40` (genau, 2 Minuten) |
| Welche Aufstellung schlägt welche? | `bash tools/matrix.sh forms 3` |
| Welche Taktik taugt wofür? | `bash tools/matrix.sh tactics 3` |
| Welche Teams kommen gegen die Rivalen durch? | `bash tools/teams.sh 120 "" -1` (eine Stufe schwächer als der Gegner) |
| Sind ARCs, Charger, Wesenszüge, Eigenarten fair? | `bash tools/balance.sh arcs` (auch `chargers`, `branches`, `quirks`, `length`; einzelne ARCs: `ARC=bloom bash tools/balance.sh branches`) |
| Sind die drei Knoten einer Reihe gleich viel wert? | `ROW=0 bash tools/balance.sh nodes 280` (Reihe 0 bis 3, je etwa 3 Minuten) |
| Kommt man durch Akt 1, ohne stecken zu bleiben? | `godot --headless --path . --fixed-fps 60 -s tools/bot.gd -- normal 1` |

## Akt 1, Kampf für Kampf

„Klug“ = Konter-Aufstellung, passender Charger, gepflegtes Team. „Halb“ = nur ein Teil davon. „Stur“ = immer derselbe Plan. Siegquote und Dauer, je 40 Kämpfe:

| Kampf | klug | halb | stur |
|---|---|---|---|
| Frachter, 6 Kämpfe | 100 %, 9–39 s | 100 % | 100 % |
| Absturzstelle, 4 Rudel | 100 %, 21–52 s | 100 % | 100 % |
| Absturzstelle, Reaktor (3 Wellen) | 100 %, 54 s | 100 % | 100 % |
| Außenposten, 4 Rudel | 92–100 %, 13–29 s | 52–100 % | 62–100 % |
| Außenposten, Tor (3 Wellen) | 97 %, 68 s | 82 % | 75 % |
| **Rusk**, 5 gegen 5 | 100 %, 27 s | 55 % | 40 % |
| Wurzelhain, 6 Rudel | 100 %, 20–31 s | 95–100 % | 72–100 % |
| Schlachtfeld, 5 Rudel | 100 %, 21–26 s | 70–100 % | 27–100 % |
| **Nadir**, 5 gegen 5 | 97 %, 28 s | 70 % | 35 % |
| Hegrakolios, 4 Rudel | 100 %, 16–30 s | 92–100 % | 75–100 % |
| **Thessa**, 5 gegen 5 | 95 %, 31 s | 52 % | 5 % |
| Altes Labor, 5 Rudel | 97–100 %, 16–35 s | 52–95 % | 10–100 % |
| Kristallhöhle, 3 Rudel | 92–100 %, 20–27 s | 30–92 % | 10–55 % |
| **Alpha-Rudel** | 80 %, 30 s | 50 % | 25 % |

Bei je 40 Kämpfen schwankt ein einzelner Wert um etwa 5 bis 8 Punkte. **Bei nur 10 Kämpfen sind es bis zu 25:** Thessa stand einmal bei 70 % für „klug“, mit 60 Kämpfen waren es 96 %. Bevor ein Kampf geändert wird, also erst mit mehr Kämpfen nachmessen: `bash tools/fights.sh 60 sun/thessa`.

## Aufstellungen

Siegquote der eigenen Aufstellung (Spalte) gegen die gegnerische (Zeile), in Kämpfen, die sonst ausgeglichen wären:

| 3 gegen 3 | Wall | Keil | Zange | Fächer |
|---|---|---|---|---|
| gegen Wall | 48 | 33 | 48 | **70** |
| gegen Keil | **63** | 38 | 17 | 50 |
| gegen Zange | 47 | **60** | 42 | 25 |
| gegen Fächer | 37 | 52 | **60** | 57 |
| **im Schnitt** | 49 | 46 | 42 | 50 |

| 5 gegen 5 | Wall | Keil | Zange | Fächer |
|---|---|---|---|---|
| gegen Wall | 59 | 33 | 56 | **70** |
| gegen Keil | **81** | 67 | 7 | 56 |
| gegen Zange | 48 | **81** | 48 | 26 |
| gegen Fächer | 37 | 44 | **78** | 67 |
| **im Schnitt** | 56 | 56 | 47 | 55 |

**Ergebnis:** Der empfohlene Konter ist immer die beste Wahl. Im Schnitt liegen die vier nah beieinander, die Zange etwas darunter: Gegen den Keil verliert sie fast immer, gegen den Fächer ist sie dafür klar vorn.

## Taktiken

Im Schnitt über alle Gegner: 3 gegen 3 Instinkt 42, Fokus 49, Jagd 45, Leibwache 49, Salve 45 %. 5 gegen 5: 51, 46, 44, 50, 48 %. Sie liegen nah beieinander. Der Unterschied entsteht durch das Team, nicht durch die Taktik allein.

## Teams

Zufällige Teams gegen die drei Rivalen, mit Absicht eine Stufe schwächer als der Gegner (`bash tools/teams.sh 120 "" -1`):

| Schadens-ARCs im Team | Rusk | Nadir | Thessa |
|---|---|---|---|
| 0 | 80 % | **14 %** | 85 % |
| 1 | 100 % | 78 % | 94 % |
| 2 | 97 % | 100 % | 83 % |

Ein Schadens-ARC gehört also ins Team, gegen Nadir besser zwei. Deshalb zeigt das Spiel einen Hinweis, wenn Schaden fehlt. Gleiche Stufe wie der Gegner: 90 bis 100 % ab einem Schadens-ARC.

## Charger

Ein Team, in dem jeder denselben Charger trägt, gegen dasselbe Team ohne (3 gegen 3, je 600 Kämpfe). 50 % hieße: bringt nichts.

| Charger | gegen Stahl | gegen Holz | im Schnitt |
|---|---|---|---|
| Feuer | 67 % | **97 %** | 82 % |
| Blitz | **99 %** | 70 % | 84 % |
| Erde | 77 % | 78 % | 78 % |
| Chaos | 79 % | 79 % | 79 % |

Alle vier lohnen sich insgesamt gleich. Feuer und Blitz muss man passend einsetzen, Erde und Chaos passen immer. Vor 0.3.0 löste der Erde-Charger bei einem einzelnen ARC praktisch nie aus.

## Skilltree-Knoten

Aus jeder Reihe lernt ein ARC genau einen von drei Knoten. Das ist nur dann eine echte Wahl, wenn alle drei ungefähr gleich viel bringen. Gemessen: ein ARC mit genau einem Knoten gegen denselben ARC ohne, sonst gleiche Teams, 120 bis 200 Kämpfe je Knoten.

| | Siegquote der Knoten | im Schnitt | Bester gegen schlechtesten einer Reihe |
|---|---|---|---|
| Reihe 1 bis 3 (126 Knoten) | 54–80 % | 65 % | im Schnitt 8 Punkte, höchstens 16 |
| Schlüsselknoten (42) | 60–84 % | 72 % | im Schnitt 11 Punkte, höchstens 15 |

Ein einzelner Wert schwankt um etwa 7 bis 10 Punkte, ein Teil des Abstands ist also Zufall. Vor dem Angleichen lagen manche Reihen bis zu 35 Punkte auseinander, und einige Knoten brachten gar nichts. Schlüsselknoten sind mit Absicht stärker: Sie kosten einen Energiekern.

## Wesenszüge

Ein ganzer Wesenszug (alle vier Knoten einer Spalte) gegen denselben ARC ohne Knoten, je 120 Kämpfe: **75 bis 98 % Siege, im Schnitt 87 %.** Vor 0.3.0 waren es 50 bis 100 %.

- **Am stärksten:** Rotor *Standfest* 98 %, Kingx *Dauerläufer* 97 %, Bloom *Aufputscher* 97 %, Bloom *Wurzelfunk* 96 %, Molok *Vorarbeiter* 96 %.
- **Am schwächsten:** Hysterio *Reihenmacher* 75 %, Trombus *Rammwagen* 75 %, Chlora *Unkraut*, Tendril *Würger*, Kingx *Wüterich* und Flare *Überspannung* je 78 %.

Gemessen ohne Charger. Wesenszüge, die von Bränden und Schwächungen leben (*Überspannung*, *Unkraut*), sind mit Charger besser als hier.

## Eigenarten

Ein ganzes Team mit derselben Eigenart gegen dasselbe Team ohne, je 240 Kämpfe. Bei einem einzelnen ARC ist der Unterschied nur etwa ein Drittel so groß.

| Eigenart | Siege | Eigenart | Siege |
|---|---|---|---|
| Nachtragend | 68 % | Stur | 56 % |
| Hitzig | 66 % | Ausgeglichen | 48 % |
| Zappelig | 65 % | Funkensprüher | 44 % |
| Vorsichtig | 62 % | Wuchtig | 43 % |
| Wach | 61 % | Neugierig | 35 %, lernt dafür schneller |

## Grundwerte der ARCs (nicht geändert, zur Kenntnis)

Siegquote, wenn der ARC in einem sonst gleichen Team steht (ohne Knoten und Charger, je 900 bis 1400 Kämpfe):

| ARC | Siege | |
|---|---|---|
| **Kaliber** | 80 % | deutlich zu stark |
| Molok | 57 % | |
| Trombus, Bloom, Baobab | 53–54 % | in Ordnung |
| Distolio, Zenith | 50–51 % | in Ordnung |
| Kingx, Hysterio, Rotor, Saboto, Chlora | 47–48 % | in Ordnung |
| **Tendril** | 42 % | etwas zu schwach |
| **Flare** | 22 % | deutlich zu schwach |

Das sind deine Werte aus den Werteblättern. Ich habe sie nicht angefasst. Anpassen kann man sie in `src/data/arc_data.gd`.

## Ganzer Akt 1, automatisch gespielt

Der Automat läuft, kämpft, fängt, skillt und löst Rätsel wie ein Spieler, liest aber nichts und schaut sich nicht um. „neu“ macht typische Anfängerfehler.

| Spieler | Spielzeit | Kämpfe | verloren |
|---|---|---|---|
| normal (6 Läufe) | 17–22 min | 16–18 | 0 |
| neu (6 Läufe) | 18–26 min | 18–21 | 0–4 |

Alle zwölf Läufe kamen bis zum Ende von Akt 1, keiner blieb stecken. Am Ende sind 8 bis 11 ARCs in der Sammlung. Ein Kampf dauert im Mittel 19 bis 43 s.

- **Verloren wurde nur gegen Nadir und Thessa**, immer mit einem unpassenden Plan (Wall gegen Nadirs Zange, Wall oder Keil gegen Thessas Fächer). Mit einer anderen Aufstellung hat dasselbe Team gewonnen.
- Der Automat prüft in Kampf und Welt auch, ob alles zu sehen ist, was da ist (Zeile „UNSICHTBAR“). Anlass war die unsichtbare zweite Welle am Nordtor. Kein Fund.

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

**Vom echten Handy** (Bildschirmfoto des Nutzers, 27.12.2026, 1080 × 2412): Im Kampf 5 gegen 5 am Nordtor **59 Bilder je Sekunde**, schlechtester Moment **30**. Das Ziel (≥ 30) ist dort erreicht. **[OFFEN]** ist noch die Bildrate in der Welt. Selbst messen: Einstellungen (Zahnrad) → „Bildrate anzeigen“. Links steht der Schnitt der letzten Sekunde, rechts der schlechteste Moment der letzten fünf Sekunden.
