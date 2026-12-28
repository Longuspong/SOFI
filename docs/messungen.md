# Messungen

> Stand: 28.12.2026, Version 0.3.1 (alle rücken vor, Charger lädt höchstens 42 je Treffer, Ladung bleibt). Knoten, Wesenszüge, Eigenarten, Taktiken, Teams und Grundwerte stammen noch von 0.3.0. Messungen der Web-Fassung: [`archiv/messungen-web.md`](archiv/messungen-web.md).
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
| Absturzstelle, Reaktor (3 Wellen) | 100 %, 53 s | 100 % | 100 % |
| Außenposten, 4 Rudel | 95–100 %, 13–29 s | 55–100 % | 67–100 % |
| Außenposten, Tor (3 Wellen) | 100 %, 68 s | 87 % | 75 % |
| **Rusk**, 5 gegen 5 | 100 %, 27 s | 57 % | 40 % |
| Wurzelhain, 6 Rudel | 100 %, 20–32 s | 95–100 % | 75–100 % |
| Schlachtfeld, 5 Rudel | 100 %, 22–26 s | 75–100 % | 20–100 % |
| **Nadir**, 5 gegen 5 | 100 %, 27 s | 60 % | 40 % |
| Hegrakolios, 4 Rudel | 97–100 %, 16–30 s | 95–100 % | 85–100 % |
| **Thessa**, 5 gegen 5 | 95 %, 29 s | 42 % | 7 % |
| Altes Labor, 5 Rudel | 100 %, 15–37 s | 55–90 % | 7–100 % |
| Kristallhöhle, 3 Rudel | 82–100 %, 19–29 s | 22–82 % | 7–57 % |
| **Alpha-Rudel** | 82 %, 30 s | 35 % | 27 % |

Bei je 40 Kämpfen schwankt ein einzelner Wert um etwa 5 bis 8 Punkte. **Bei nur 10 Kämpfen sind es bis zu 25:** Thessa stand einmal bei 70 % für „klug“, mit 60 Kämpfen waren es 96 %. Bevor ein Kampf geändert wird, also erst mit mehr Kämpfen nachmessen: `bash tools/fights.sh 60 sun/thessa`.

## Aufstellungen

Siegquote der eigenen Aufstellung (Spalte) gegen die gegnerische (Zeile), in Kämpfen, die sonst ausgeglichen wären:

| 3 gegen 3 | Wall | Keil | Zange | Fächer |
|---|---|---|---|---|
| gegen Wall | 55 | 40 | 48 | **82** |
| gegen Keil | **62** | 45 | 20 | 45 |
| gegen Zange | 40 | **70** | 42 | 25 |
| gegen Fächer | 38 | 50 | **80** | 60 |
| **im Schnitt** | 49 | 51 | 48 | 53 |

| 5 gegen 5 | Wall | Keil | Zange | Fächer |
|---|---|---|---|---|
| gegen Wall | 44 | 22 | 50 | **56** |
| gegen Keil | **67** | 44 | 11 | 28 |
| gegen Zange | 33 | **67** | 33 | 11 |
| gegen Fächer | 33 | 33 | **78** | 33 |
| **im Schnitt** | 44 | 42 | 43 | 32 |

**Ergebnis:** Der empfohlene Konter ist immer die beste Wahl. 3 gegen 3 liegen alle vier im Schnitt gleichauf. 5 gegen 5 fällt der Fächer etwas ab (nur 18 Kämpfe je Feld, also grob).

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

| Charger | im Schnitt |
|---|---|
| Feuer | 80 % |
| Blitz | 80 % |
| Erde | 77 % |
| Chaos | 74 % |

(Je 240 Kämpfe, Version 0.3.1.) Alle vier lohnen sich ungefähr gleich. Feuer und Blitz muss man passend einsetzen, Erde und Chaos passen immer.

**Treffer, bis das Sechseck voll ist** (aus der Werkstatt, ohne Knoten):

| ARC | normal | anfälliges Material | zähes Material |
|---|---|---|---|
| Molok, Kaliber, Baobab, Tendril | 3 | 2 | 4 |
| Kingx | 3 | 3 | 5 |
| Hysterio | 3 | 2 | 3 |
| Flare | 3 | 2 | 4 |
| Bloom | 3 | 2 | 5 |
| Rotor | 4 | 3 | 6 |
| Saboto | 5 | 4 | 6 |
| Trombus, Distolio, Chlora | 5 | 4 | 8 |
| Zenith | 7 | 5 | 12 |

Vor 0.3.1 löste Kaliber mit jedem oder jedem zweiten Schuss aus, weil ein einzelner Treffer bis zu 108 von 100 lud.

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
| normal (4 Läufe) | 17–21 min | 16–17 | 0 |
| neu (4 Läufe) | 18–33 min | 17–33 | 2–11 |

Alle acht Läufe kamen bis zum Ende von Akt 1, keiner blieb stecken. Am Ende sind 8 bis 12 ARCs in der Sammlung. Ein Kampf dauert im Mittel 19 bis 34 s.

- **Verloren wurde nur gegen Nadir und Thessa**, fast immer mit einem unpassenden Plan (Wall gegen Nadirs Zange, Wall oder Keil gegen Thessas Fächer). Ein Lauf verlor neunmal gegen Thessa: Blitz-Charger gegen ihr Holz, eine Stufe schwächer als sie und nur zweimal mit der empfohlenen Aufstellung.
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
