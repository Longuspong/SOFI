# Messungen

> Stand: 28.12.2026, Version 0.4.0 (20 Stufen, kleine Knoten, Schiffsteile). Aufstellungen, Taktiken, Teams, große Knoten einzeln und Grundwerte stammen noch von 0.3.0. Messungen der Web-Fassung: [`archiv/messungen-web.md`](archiv/messungen-web.md).
> Gemessen wird mit den echten Regeln und den echten Gegnern von Akt 1. Alle Werkzeuge laufen ohne Bild, die meisten brauchen etwa eine Minute.

## Womit

| Frage | Befehl |
|---|---|
| Wie schwer ist jeder Kampf in Akt 1? | `bash tools/fights.sh 10` (grob), `LIMIT=290 bash tools/fights.sh 40` (genau, 2 Minuten) |
| Welche Aufstellung schlägt welche? | `bash tools/matrix.sh forms 3` |
| Welche Taktik taugt wofür? | `bash tools/matrix.sh tactics 3` |
| Welche Teams kommen gegen die Rivalen durch? | `bash tools/teams.sh 120 "" -1` (eine Stufe schwächer als der Gegner) |
| Wie schnell steigt man auf? | `godot --headless --path . -s tools/levels.gd` (mit `-- lang` jeder Kampf einzeln) |
| Sind ARCs, Charger, Wesenszüge, Eigenarten fair? | `bash tools/balance.sh arcs` (auch `chargers`, `branches`, `quirks`, `length`; einzelne ARCs: `ARC=bloom bash tools/balance.sh branches`) |
| Sind die drei großen Knoten einer Etappe gleich viel wert? | `ROW=0 bash tools/balance.sh nodes 280` (Etappe 0 bis 3, je etwa 3 Minuten) |
| Was bringen die kleinen Knoten? | `bash tools/balance.sh small 90` |
| Kommt man durch Akt 1, ohne stecken zu bleiben? | `godot --headless --path . --fixed-fps 60 -s tools/bot.gd -- normal 1` |

## Tempo: Wie schnell steigt man auf?

Gerechnet mit den echten Gegnern, jeder Kampf gewonnen (`tools/levels.gd`). Stufe des Teams vor dem Rivalen:

| Vor | Gegner | Grenze des Schiffs | wer jedes Rudel einmal besiegt | wer nur der Geschichte folgt |
|---|---|---|---|---|
| Rusk | 8 | 8 | 7–8 | 6 |
| Nadir | 12 | 12 | 10–11 | 7–8 |
| Thessa | 15 | 15 | 13 | 10 |
| Alpha-Rudel | 18 | 18 | 18 | 15 |

- 43 Kämpfe für 17 Stufen, also **ein Aufstieg etwa alle zwei bis drei Kämpfe.** Rivalen geben eine bis knapp zwei Stufen, weil dort fünf Gegner stehen.
- In 0.3.1 war man nach etwa 30 der 43 Kämpfe auf der höchsten Stufe, jetzt erst beim letzten.

**Kommt man auch unter der Stufe durch?** Ja, mit einem guten Plan (60 Kämpfe je Feld, Rusk und Nadir 24):

| Kampf | Stufen darunter | klug | halb | stur |
|---|---|---|---|---|
| Rusk | 2 | 100 % | 45 % | 16 % |
| Nadir | 4 | 91 % | 54 % | 29 % |
| Thessa | 3 | 98 % | 50 % | 5 % |
| Alpha-Rudel | 2 | 86 % | 25 % | 3 % |

## Akt 1, Kampf für Kampf

„Klug“ = Konter-Aufstellung, passender Charger, alle Punkte vergeben. „Halb“ = nur ein Teil davon, halb so viele Punkte. „Stur“ = immer derselbe Plan, kein Punkt vergeben. Eigenes Team auf der Stufe des Gegners. Siegquote und Dauer, je 40 Kämpfe:

| Kampf | klug | halb | stur |
|---|---|---|---|
| Frachter, 6 Kämpfe | 100 %, 9–38 s | 100 % | 100 % |
| Absturzstelle, 4 Rudel | 100 %, 21–50 s | 100 % | 100 % |
| Absturzstelle, Reaktor (3 Wellen) | 100 %, 53 s | 100 % | 100 % |
| Außenposten, 4 Rudel | 97–100 %, 13–29 s | 57–100 % | 70–100 % |
| Außenposten, Tor (3 Wellen) | 100 %, 62 s | 92 % | 70 % |
| **Rusk**, 5 gegen 5 | 100 %, 26 s | 62 % | 17 % |
| Wurzelhain, 6 Rudel | 100 %, 20–29 s | 97–100 % | 67–100 % |
| Schlachtfeld, 5 Rudel | 100 %, 20–27 s | 75–100 % | 27–100 % |
| **Nadir**, 5 gegen 5 | 97 %, 26 s | 60 % | 30 % |
| Hegrakolios, 4 Rudel | 100 %, 13–25 s | 97–100 % | 75–100 % |
| **Thessa**, 5 gegen 5 | 97 %, 20 s | 70 % | 5 % |
| Altes Labor, 5 Rudel | 100 %, 11–27 s | 62–95 % | 2–100 % |
| Kristallhöhle, 3 Rudel | 100 %, 13–20 s | 27–95 % | 10–50 % |
| **Alpha-Rudel** | 92 %, 21 s | 37 % | 2 % |

Damit ist jeder Kampf ungefähr so schwer wie in 0.3.1. Nur wer gar keinen Punkt vergibt, hat es am Ende von Akt 1 schwerer, denn er verzichtet jetzt auf 17 Punkte statt auf vier.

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

Ein Team, in dem jeder denselben Charger trägt, gegen dasselbe Team ohne (3 gegen 3, je 640 Kämpfe). 50 % hieße: bringt nichts.

| Charger | im Schnitt |
|---|---|
| Feuer | 82 % |
| Blitz | 81 % |
| Chaos | 76 % |
| Erde | 75 % |

(Je 640 Kämpfe.) Alle vier lohnen sich ungefähr gleich. Gegen das passende Material liegen Feuer und Blitz bei 96 %, gegen das falsche bei 67 %. Erde und Chaos liegen immer zwischen 72 und 78 %.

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

Schneller angreifen lädt jetzt auch schneller: Ein Treffer lädt immer gleich viel, egal wie viel Angriffstempo dazukommt. Vorher hob sich das auf.

Vor 0.3.1 löste Kaliber mit jedem oder jedem zweiten Schuss aus, weil ein einzelner Treffer bis zu 108 von 100 lud.

## Skilltree-Knoten

**Große Knoten** (Stand 0.3.0, seitdem unverändert): ein ARC mit genau einem Knoten gegen denselben ARC ohne, sonst gleiche Teams, 120 bis 200 Kämpfe je Knoten.

| | Siegquote der Knoten | im Schnitt | Bester gegen schlechtesten einer Etappe |
|---|---|---|---|
| Etappe 1 bis 3 (126 Knoten) | 54–80 % | 65 % | im Schnitt 8 Punkte, höchstens 16 |
| Goldene Fähigkeiten (42) | 60–84 % | 72 % | im Schnitt 11 Punkte, höchstens 15 |

Ein einzelner Wert schwankt um etwa 7 bis 10 Punkte, ein Teil des Abstands ist also Zufall. Goldene Fähigkeiten sind mit Absicht stärker: Sie kosten einen Energiekern.

**Kleine Knoten:** ein ARC mit drei gleichen kleinen Knoten gegen denselben ARC ohne, je 720 Kämpfe.

| Dreimal | Siege |
|---|---|
| +4 % Integrität | 71 % |
| +5 % Schaden | 70 % |
| +5 % Kraft (Heilen, Schützen, Stärken) | 70 % |
| +6 % Angriffstempo | 63 % |
| +8 Panzerung | 62 % |

Drei kleine bringen also etwa so viel wie ein großer. Lauftempo, Schilderholung und „Charger lädt schneller“ habe ich auch gemessen: Als kleiner Knoten merkt man sie nicht, darum gibt es sie nicht.

## Wesenszüge

Ein ganzer Weg (alle zwölf Knoten) gegen denselben ARC ohne Knoten, je 240 Kämpfe: **78 bis 100 % Siege, im Schnitt 94 %.** Alle 42 Wege lohnen sich.

- **Am stärksten:** Bloom *Aufputscher* und *Wurzelfunk*, Flare *Gewitter*, Zenith *Abendrot* mit je 100 %.
- **Am schwächsten:** Tendril *Würger* 78 %, Kingx *Dauerläufer* 84 %, Chlora *Unkraut* 85 %, Trombus *Rammwagen* 87 %.

Gemessen ohne Charger. Wege, die von Bränden und Schwächungen leben (*Überspannung*, *Unkraut*), sind mit Charger besser als hier.

## Eigenarten

Ein ganzes Team mit derselben Eigenart gegen dasselbe Team ohne, beide mit demselben Charger, je 240 Kämpfe. Bei einem einzelnen ARC ist der Unterschied nur etwa ein Drittel so groß.

| Eigenart | Siege | Eigenart | Siege |
|---|---|---|---|
| Funkensprüher | 67 % | Nachtragend | 58 % |
| Hitzig | 65 % | Wuchtig | 55 % |
| Vorsichtig | 65 % | Ausgeglichen | 50 % |
| Zappelig | 62 % | Stur | 49 % |
| Wach | 59 % | Neugierig | 43 %, lernt dafür schneller |

*Wuchtig* trifft jetzt 20 % statt 14 % härter: Wer seltener zuschlägt, lädt auch seltener auf, vorher gewann es nur 34 %.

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
| normal (4 Läufe) | 18–21 min | 16–17 | 0–1 |
| neu (4 Läufe) | 20–31 min | 18–29 | 2–9 |

Alle acht Läufe kamen bis zum Ende von Akt 1, keiner blieb stecken. Am Ende sind 10 bis 12 ARCs in Trupp und Lager, die eigenen stehen auf Stufe 12 bis 18.

- **Verloren wurde gegen Nadir, Thessa und das Alpha-Rudel**, fast immer mit einem unpassenden Plan (Wall gegen Nadirs Zange, Keil gegen Thessas Fächer).
- **Aufgefallen:** Wer nur der Geschichte folgt, steht im Alten Labor auf Stufe 12 und fängt dort ARCs mit Stufe 15 bis 17 (Frage D10 in `design-diagnose.md`).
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
