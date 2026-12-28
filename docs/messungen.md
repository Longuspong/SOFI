# Messungen

> Stand: 28.12.2026, Version 0.4.1 (neue Werte der ARCs, neuer Puls). Neu gemessen sind die Kämpfe von Akt 1, die Werte der ARCs, der Automat und die Treffer je Charger. **Noch mit den alten Werten** gemessen: Tempo, Aufstellungen, Taktiken, Teams, Charger, Knoten, Wesenszüge und Eigenarten. Messungen der Web-Fassung: [`archiv/messungen-web.md`](archiv/messungen-web.md).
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
| Erfüllt jeder ARC seine Aufgabe? | `LEVEL=8 bash tools/balance.sh roles 300 3`, danach `170 5` (je eine Minute): Siege, Schaden, Einstecken, Heilen, Schild |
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

**Kommt man auch unter der Stufe durch?** Ja, mit einem guten Plan (28 Kämpfe je Feld, 0.4.1):

| Kampf | Stufen darunter | klug | halb | stur |
|---|---|---|---|---|
| Rusk | 2 | 100 % | 39 % | 14 % |
| Nadir | 4 | 85 % | 32 % | 14 % |
| Thessa | 3 | 96 % | 39 % | 0 % |
| Alpha-Rudel | 2 | 96 % | 25 % | 0 % |

## Akt 1, Kampf für Kampf

„Klug“ = Konter-Aufstellung, passender Charger, alle Punkte vergeben. „Halb“ = nur ein Teil davon, halb so viele Punkte. „Stur“ = immer derselbe Plan, kein Punkt vergeben. Eigenes Team auf der Stufe des Gegners. Siegquote und Dauer, je 40 Kämpfe:

| Kampf | klug | halb | stur |
|---|---|---|---|
| Frachter, 6 Kämpfe | 100 %, 9–47 s | 100 % | 100 % |
| Absturzstelle, 4 Rudel | 100 %, 20–48 s | 100 % | 100 % |
| Absturzstelle, Reaktor (3 Wellen) | 100 %, 49 s | 100 % | 100 % |
| Außenposten, 4 Rudel | 100 %, 12–25 s | 90–100 % | 100 % |
| Außenposten, Tor (3 Wellen) | 100 %, 55 s | 100 % | 95 % |
| **Rusk**, 5 gegen 5 | 100 %, 25 s | 55 % | 20 % |
| Wurzelhain, 6 Rudel | 100 %, 18–23 s | 100 % | 95–100 % |
| Schlachtfeld, 5 Rudel | 100 %, 20–24 s | 95–100 % | 57–100 % |
| **Nadir**, 5 gegen 5 (60 Kämpfe) | 98 %, 23 s | 51 % | 11 % |
| Hegrakolios, 4 Rudel | 100 %, 12–24 s | 95–100 % | 40–100 % |
| **Thessa**, 5 gegen 5 | 100 %, 17 s | 60 % | 2 % |
| Altes Labor, 5 Rudel | 100 %, 10–23 s | 62–100 % | 2–100 % |
| Kristallhöhle, 3 Rudel | 100 %, 12–20 s | 20–100 % | 0–60 % |
| **Alpha-Rudel** | 97 %, 19 s | 42 % | 2 % |

Damit ist jeder Kampf ungefähr so schwer wie in 0.4.0. **Nadir** wäre mit den neuen Werten deutlich schwerer geworden, denn vier seiner fünf ARCs sind stärker (halb 30 %, stur 0 %). Er hat dafür jetzt 5 statt 9 Punkte je ARC. Die Wilden bis zum Schlachtfeld sind etwas leichter.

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
| Bloom | 3 | 2 | 5 |
| Flare | 4 | 2–3 | 4 |
| Saboto | 4 | 4 | 6 |
| Rotor | 4 | 3 | 6 |
| Trombus, Distolio, Chlora | 5 | 4 | 8 |
| Zenith | 7 | 4–5 | 8–10 |

Schneller angreifen lädt jetzt auch schneller: Ein Treffer lädt immer gleich viel, egal wie viel Angriffstempo dazukommt. Vorher hob sich das auf.

Vor 0.3.1 löste Kaliber mit jedem oder jedem zweiten Schuss aus, weil ein einzelner Treffer bis zu 108 von 100 lud.

## Skilltree-Knoten

**Große Knoten** (Stand 0.3.0, die Knoten sind seitdem gleich, die Werte der ARCs nicht): ein ARC mit genau einem Knoten gegen denselben ARC ohne, sonst gleiche Teams, 120 bis 200 Kämpfe je Knoten.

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

## Werte der ARCs: alt und neu (0.4.1)

Auftrag des Nutzers, 28.12.2026: „Kaliber etwas weniger schaden und etwas fragieler, die anderen je nach aufgabe EFFEKTIVER machen“. Die Richtung ist seine, die Zahlen sind ein Vorschlag von Claude und **PH**. Anpassen kann man sie in `src/data/arc_data.gd`, die alten stehen auch in `tests/test_parity.gd` (`WEB`).

| ARC | Aufgabe | alt → neu |
|---|---|---|
| **Kaliber** | Schaden | Integrität 950 → 800 · Schaden 204 → 162 |
| **Hysterio** | Schaden | Schaden 36 → 43 · Dauerschnitt 48 → 58 · sucht sich den Platz, von dem aus sein Strahl durch mehr Gegner geht |
| **Zenith** | Schaden | Schaden 30 → 37 · heizt je Sekunde 7 statt 5 % auf |
| **Flare** | Schaden | Integrität 850 → 1050 · Angriffstempo 60 → 75 · Schaden 36 → 50 · Sonnenkette 96 → 162 |
| **Molok** | Front | Integrität 2800 → 3200 · Verhärtung 3 → 4 % je Treffer, hält 2,5 statt 2 s · Puls je eingestecktem Treffer 5 → 8 · Stanzschlag lenkt das Ziel und alle in 2 Feldern Nähe 3 s auf ihn |
| **Kingx** | Front | Integrität 2200 → 2650 · Schaden 30 → 38 · Drehangriff 36 → 58 · Reparatur je Ausschaltung 120 → 200 |
| **Baobab** | Front | übernimmt 30 statt 25 % des Schadens, 2,5 statt 2 Felder weit · provoziert 2 statt 1,5 Felder weit |
| **Tendril** | Front | Integrität 2300 → 2600 · Schaden 24 → 31 · Fähigkeit nach 3 statt 4 Schlägen, zieht aus der hinteren Reihe · blockiert 4 statt 3 s |
| **Trombus** | Hilfe | Schild 180 → 200 |
| **Chlora** | Hilfe | Heilung je Takt 20 → 28 |
| **Rotor** | Hilfe | Integrität 1900 → 2100 · Aura 15 → 22 % Tempo, 3 statt 2,5 Felder weit |
| **Saboto** | Hilfe | Integrität 1600 → 1750 · Schaden 30 → 34 · Fähigkeit nach 4 statt 5 Schüssen · Reparatursperre 4 → 5 s · verwundbar 1 → 2 Stufen |
| **Distolio** | Hilfe | Integrität 1550 → 1650 · Dornenknospe 48 → 78 · Befall 36 → 54 |
| **Bloom** | Hilfe | unverändert |

**Siegquote**, wenn der ARC in einem sonst gleichen Team steht (Stufe 8, ohne Knoten und Charger). 50 % hieße: genau so gut wie der Schnitt.

| ARC | 0.4.0, 3 gegen 3 | 0.4.1, 3 gegen 3 | 0.4.1, 5 gegen 5 |
|---|---|---|---|
| Kaliber | **79** | 58 | 59 |
| Bloom | 52 | 57 | 57 |
| Molok | 58 | 54 | 51 |
| Baobab | 55 | 52 | 49 |
| Distolio | 49 | 50 | 45 |
| Saboto | 48 | 50 | 44 |
| Chlora | 49 | 49 | 46 |
| Hysterio | 48 | 48 | 55 |
| Zenith | 51 | 48 | 49 |
| Tendril | 43 | 48 | 46 |
| Trombus | 57 | 47 | 49 |
| Rotor | 47 | 47 | 45 |
| Kingx | 45 | 46 | 50 |
| Flare | **24** | 46 | 53 |

Je 400 bis 600 Kämpfe, ein Wert schwankt um etwa 4 Punkte. **Der Abstand zwischen dem Besten und dem Schlechtesten ist von 55 auf 12 Punkte geschrumpft.** Manche Quoten sinken, obwohl der ARC besser wurde (Trombus): Alle anderen sind es auch.

**In seiner Aufgabe** (3 gegen 3, je Sekunde):

| | 0.4.0 | 0.4.1 |
|---|---|---|
| Schaden Kaliber | 144 | 100 |
| Schaden Flare | 57 | 95 |
| Schaden Hysterio | 71 | 88 |
| Schaden Zenith | 75 | 87 |
| Schaden Kingx | 23 | 33 |
| Baobab steckt ein | 64 | 69 |
| Molok steckt ein | 53 | 60 |
| Chlora heilt | 18 | 26 |

Kaliber macht also immer noch den meisten Schaden, aber nicht mehr doppelt so viel wie die anderen.

## Puls: Welche Schläge zählen?

Kingx in je 40 Kämpfen, mit den Regeln von 0.4.0 und 0.4.1. Anlass: „er schlägt zu aber bekommt keinen attackpuls gutgeschrieben“ (Nutzer, 28.12.2026).

| Gegner | 0.4.0: Schläge ohne Gutschrift | 0.4.1 |
|---|---|---|
| Tendril + Distolio | rund ein Drittel | 0 |
| Nadirs Team | fast die Hälfte | 0 |

Ursachen und Regel: `entscheidungen.md`, Abschnitt „Der Puls-Fehler“. `tests/test_plan.gd` (`test_every_strike_counts`) prüft es bei jedem Testlauf mit sieben ARCs.

## Ganzer Akt 1, automatisch gespielt

Der Automat läuft, kämpft, fängt, skillt und löst Rätsel wie ein Spieler, liest aber nichts und schaut sich nicht um. „neu“ macht typische Anfängerfehler. Seinen Trupp wechselt er nur am Kiel.

| Spieler | Spielzeit | Kämpfe | verloren |
|---|---|---|---|
| normal (2 Läufe) | 21–23 min | 18–19 | 0 |
| neu (2 Läufe) | 19–22 min | 18–20 | 2–4 |

Alle vier Läufe kamen bis zum Ende von Akt 1, keiner blieb stecken. Am Ende sind 8 bis 12 ARCs in Trupp und Lager.

- **Verloren wurde nur gegen Rivalen**, fast immer mit einem unpassenden Plan (zum Beispiel Wall gegen Nadirs Zange oder gegen Thessas Fächer).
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
