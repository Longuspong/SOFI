# ARCs, Charger, Skilltrees und Pläne

> **Erzeugt aus den Spieldaten** (`godot --headless --path . -s tools/handbook.gd`). Nicht von Hand ändern, sondern `src/data/` anpassen und neu erzeugen.
> Grundwerte und Fähigkeiten der ARCs stammen vom Nutzer. Skilltrees, Charger-Wirkungen, Eigenarten und Pläne sind **[ENTWURF, Vorschlag Claude]**, alle Zahlen darin Platzhalter (PH).

**Inhalt:** [Übersicht](#übersicht) · [Charger und Material](#charger-und-material) · [Aufstellungen und Taktiken](#aufstellungen-und-taktiken) · [Eigenarten](#eigenarten) · [Verbund](#verbund) · [ARCs einzeln](#arcs-einzeln)

## Übersicht

| ARC | Fraktion | Klasse | Typ | In einem Satz | Drei Wesenszüge |
|---|---|---|---|---|---|
| **Molok** | Factory 10 | Frontliner | Bulwark | Eine Wand aus Stahl. Lenkt Angriffe auf sich und wird dabei härter. | Mauer · Abrisskommando · Vorarbeiter |
| **Kingx** | Factory 10 | Frontliner | Berserker | Springt mitten hinein und wird mit jedem Schlag schneller. | Wüterich · Dauerläufer · Quälgeist |
| **Kaliber** | Factory 10 | DPS | Sniper | Schießt langsam, weit und hart. Steht gern still und hinten. | Scharfschütze · Dauerfeuer · Einzelgänger |
| **Hysterio** | Factory 10 | DPS | Lancer | Sucht den Platz, von dem aus sein Strahl durch möglichst viele schneidet. | Schneidbrenner · Reihenmacher · Panzerskorpion |
| **Trombus** | Factory 10 | Support | Sustainer | Gibt dem Schwächsten im Team einen dicken Schild. | Schildmacher · Sanitäter · Rammwagen |
| **Rotor** | Factory 10 | Support | Enhancer | Macht alle in seiner Nähe schneller. | Taktgeber · Klingentänzer · Standfest |
| **Saboto** | Factory 10 | Support | Suppressor | Sucht sich Unterstützer und sperrt ihre Reparatur. | Störenfried · Kopfjäger · Fluchtkünstler |
| **Baobab** | Solaris | Frontliner | Bastion | Zieht Angriffe auf sich und gibt den Schaden zurück. | Alter Baum · Dornenkrone · Schattenspender |
| **Tendril** | Solaris | Frontliner | Warden | Zieht Gegner aus der hinteren Reihe nach vorn. | Fallensteller · Würger · Beschützer |
| **Zenith** | Solaris | DPS | Heliostat | Sein Strahl wird heißer, je länger er auf dasselbe Ziel hält. | Brennglas · Dauerglut · Abendrot |
| **Flare** | Solaris | DPS | Conduit | Sein Blitz springt von Gegner zu Gegner. | Gewitter · Überspannung · Irrlicht |
| **Chlora** | Solaris | Support | Sustainer | Repariert alle, die in ihrem Beet stehen. | Gärtner · Pfleger · Unkraut |
| **Bloom** | Solaris | Support | Enhancer | Lädt die Fähigkeiten der anderen schneller auf. | Aufputscher · Wurzelfunk · Giftblüte |
| **Distolio** | Solaris | Support | Suppressor | Frisst Schilde und hinterlässt Dornenknospen. | Schildfresser · Knospenmeister · Stachelpelz |

## Charger und Material

Ein Charger steckt in einem ARC. **Jeder Treffer füllt das Sechseck am Gegner. Ist es voll, passiert etwas.** Das gilt für alle vier gleich.

| Charger | Wenn es voll ist | Gut wofür |
|---|---|---|
| **Feuer-Charger** | **Brand:** Der Gegner brennt 4 Sekunden lang. Solange erholt sich sein Schild nicht. | Gut gegen Gegner mit viel Schild. |
| **Erde-Charger** | **Beben:** Ein Beben trifft den Gegner am Schild vorbei, stößt ihn weg und bricht ab, was er gerade tut. | Gut gegen dicke Gegner und lange Angriffe. |
| **Blitz-Charger** | **Überladung:** Ein Blitz schlägt ein und springt auf bis zu drei weitere Gegner, die nah dabeistehen. | Gut gegen enge Aufstellungen. |
| **Chaos-Charger** | **Schwäche:** Der Gegner bekommt eine Schwäche, jedes Mal eine andere: verwundbar, weicher Panzer, keine Reparatur, Fähigkeit blockiert. | Gut, wenn andere im Team den Schaden machen. |

| Material | Fraktion | anfällig für | zäh gegen |
|---|---|---|---|
| **Stahl** | Factory 10 | Blitz | Feuer |
| **Holz** | Solaris | Feuer | Blitz |
| **Obsidian** | Ferronova (ab Akt 2/3, schon in den Daten) | Erde | Feuer |
| **Eisstahl** | Iskaria (ab Akt 2/3, schon in den Daten) | Feuer | Erde |

Anfällig: Ladung und Elementschaden je ×1,35, zäh: je ×0,6. Hysterio und Zenith laden von Natur aus Feuer, Flare Blitz. Passt der Charger dazu, lädt er ×1,4 so schnell, ein anderer ersetzt das eigene Element.

**So viele Treffer braucht es bis zur ersten Wirkung** (Stufe 1, ein Ziel, gerechnet auf dem Prüfstand der Werkstatt; „–“ = länger als 18 Sekunden):

| ARC | Feuer gegen Stahl | Feuer gegen Holz | Blitz gegen Stahl | Blitz gegen Holz | Erde, Chaos (alle) |
|---|---|---|---|---|---|
| Molok | 4 | 2 | 2 | 4 | 3 |
| Kingx | 5 | 3 | 3 | 5 | 3 |
| Kaliber | 4 | 2 | 2 | 4 | 3 |
| Hysterio | 3 | 2 | 2 | 3 | 3 |
| Trombus | 8 | 4 | 4 | 8 | 5 |
| Rotor | 6 | 3 | 3 | 6 | 4 |
| Saboto | 6 | 4 | 4 | 6 | 4 |
| Baobab | 4 | 2 | 2 | 4 | 3 |
| Tendril | 4 | 2 | 2 | 4 | 3 |
| Zenith | 8 | 4 | 5 | 10 | 7 |
| Flare | 4 | 3 | 2 | 4 | 4 |
| Chlora | 8 | 4 | 4 | 8 | 5 |
| Bloom | 5 | 2 | 2 | 5 | 3 |
| Distolio | 8 | 4 | 4 | 8 | 5 |

## Aufstellungen und Taktiken

| Aufstellung | Ziel | Was passiert | Schlägt | Warum | Vorteil 3 gegen 3 | Vorteil 5 gegen 5 |
|---|---|---|---|---|---|---|
| **Wall** | Aushalten | Die Front rückt als geschlossene Linie langsam vor. Dahinter wird geschossen. | Keil | Ein Keil läuft sich an der Linie fest. | +15 % Schaden, 20 % Schutz | +19 % Schaden, 18 % Schutz |
| **Keil** | Durchbrechen | Alle stürmen schnell durch die Mitte und stürzen sich auf die hintere Reihe. | Zange | Eine Zange ist in der Mitte dünn, dort bricht der Keil durch. | +35 % Schaden, 10 % Schutz | +52 % Schaden, 20 % Schutz |
| **Zange** | Umgehen | Zwei laufen außen herum und fallen dem Gegner in den Rücken. Die Mitte rückt langsam nach. | Fächer | Ein weiter Fächer kann seine Schützen nicht schützen. | +35 % Schaden, 15 % Schutz | +42 % Schaden, 20 % Schutz |
| **Fächer** | Abstand halten | Weit auseinander. Schützen weichen zurück, wenn ihnen jemand zu nahe kommt. | Wall | Ein Wall ist langsam und lässt sich aus der Ferne zerlegen. | +20 % Schaden, 10 % Schutz | +25 % Schaden, 10 % Schutz |

| Taktik | Was passiert | Wofür |
|---|---|---|
| **Instinkt** | Jeder ARC kämpft, wie es seinem Typ liegt. | Gut, wenn deine ARCs verschiedene Ziele brauchen. |
| **Fokus** | Alle auf einen: das schwächste Ziel in Reichweite, bis es fällt. | Gut gegen Heiler und dicke Panzer. |
| **Jagd** | Erst die Unterstützer, dann die Schützen: mehr Schaden an ihnen, aber offene Deckung. | Gut mit schnellen ARCs oder großer Reichweite. |
| **Leibwache** | Alle schützen euren zerbrechlichsten ARC und schlagen, wer ihn angreift. | Gut, wenn ein ARC den ganzen Schaden macht. |
| **Salve** | Fähigkeiten werden aufgespart und dann alle zusammen verstärkt gezündet. | Gut mit starken Fähigkeiten, schlecht in kurzen Kämpfen. |

## Eigenarten

Jeder wilde ARC hat genau eine. Sie ist schon vor dem Fang zu sehen und bleibt für immer.

| Eigenart | Was sie tut | Genau |
|---|---|---|
| **Hitzig** | Schlägt schneller zu, hält weniger aus. | +13 % Angriffstempo. −7 % Integrität. |
| **Stur** | Hält viel aus, lässt sich Zeit. | +8 % Integrität. −8 % Angriffstempo. |
| **Wuchtig** | Trifft härter, aber seltener. | +20 % Schaden. −12 % Angriffstempo. |
| **Zappelig** | Trifft öfter, aber leichter. Gut mit einem Charger, der Schwächen anlegt. | +15 % Angriffstempo. −10 % Schaden. |
| **Wach** | Startet mit halb geladener Fähigkeit, hat dünnere Platten. | Die Fähigkeit ist zu Kampfbeginn schon zu 50 % geladen. −5 Panzerung. −3 % Integrität. |
| **Vorsichtig** | Startet mit Extraschild, trifft etwas schwächer. | Startet mit 9 % Extraschild. −6 % Schaden. |
| **Neugierig** | Lernt schneller und läuft schneller, hält etwas weniger aus. | +15 % Lauftempo. −2 % Integrität. +25 % Erfahrung. |
| **Funkensprüher** | Lädt Gegner schneller auf, macht weniger direkten Schaden. | Sein Charger lädt Gegner 30 % schneller auf. −3,5 % Schaden. |
| **Nachtragend** | Gibt Nahkämpfern etwas zurück, läuft langsamer. | Nahkämpfer bekommen 10 % ihres Schadens zurück. −12 % Lauftempo. |
| **Ausgeglichen** | Keine Überraschungen. | – |

## Verbund

Bonus für verschiedene ARCs einer Fraktion im Team.

| Fraktion | Name | ab 2 | ab 3 | ab 5 |
|---|---|---|---|---|
| Factory 10 | **Serienfertigung** | F10-ARCs +5 % Integrität und Schaden | F10-ARCs +10 % Integrität und Schaden | F10-ARCs +15 % Integrität und Schaden; fällt einer aus, reparieren sich die anderen |
| Solaris | **Solaris Unite** | der schwächste Solaris-ARC startet mit 15 % Extraschild | der schwächste Solaris-ARC startet mit 25 % Extraschild | die zwei schwächsten Solaris-ARCs starten mit 25 % Extraschild |

## ARCs einzeln

**So liest man die Skilltrees:** Jede Zeile ist ein Weg, gelernt wird von links nach rechts. *Kursiv* stehen die zwei kleinen Knoten, **fett** der große danach. Jeder Knoten kostet einen Punkt, jede Stufe gibt einen. Auf der höchsten Stufe 20 sind das 19 Punkte für 36 Knoten: Alles lernen geht nie. Die **goldene Fähigkeit** am Ende braucht zusätzlich einen Energiekern. Zurücksetzen kostet 15 Schrott.

### Factory 10 (Stahl)

#### Molok

<img src="../assets/portraits/molok.png" width="110" align="right" alt="Molok">

*Eine Presse auf Beinen. Steht, schlägt, schiebt.*

- **Klasse / Typ:** Frontliner / Bulwark
- **Werte:** Integrität 3200 · Schild 640 (20 %) · Panzerung 45 · Lauftempo 90
- **Typ-Passive Verhärtung:** Jeder Treffer macht ihn zäher: bis zu 45 % weniger Schaden. Verfällt nach 2,5 s Ruhe.
- **ARC-Passive Lastverteilung:** Je härter er wird, desto stärker schlagen er und sein Nachbar zu (bis +25 % kinetisch).
- **Waffe Stanzhammer:** Schaden 30 · Angriffstempo 40 · Reichweite 1,0 Felder
- **Fähigkeit Stanzschlag:** Schwerer Schlag, der das Ziel wegstößt. Danach greifen es und alle in Moloks Nähe nur noch ihn an.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Mauer**<br>*Steht, wenn alle anderen liegen.* | *+4 % Integrität · +8 Panzerung*<br>**Dicke Platten**<br>+10 % Integrität. | *+8 Panzerung · +4 % Integrität*<br>**Eingerastet**<br>Seine Verhärtung hält ohne neue Treffer 4,2 s statt 2,5 s. | *+4 % Integrität · +8 Panzerung*<br>**Nachgießen**<br>Repariert sich um 0,3 % je Sekunde. | *+4 % Integrität · +8 Panzerung*<br>**Letzte Schicht**<br>Fällt er zum ersten Mal, steht er mit 11 % Leben wieder auf. |
| **Abrisskommando**<br>*Macht Platz, notfalls mit dem ganzen Körper.* | *+5 % Schaden · +4 % Integrität*<br>**Schwerer Kopf**<br>+22 % Schaden. | *+5 % Schaden · +6 % Angriffstempo*<br>**Volle Presse**<br>Stanzschlag: +50 % Schaden. | *+5 % Schaden · +8 Panzerung*<br>**Dellen**<br>Jeder Treffer zersetzt 10 Panzerung. | *+5 % Schaden · +6 % Angriffstempo*<br>**Dampframme**<br>Stanzschlag trifft auch alle direkt neben dem Ziel und stößt sie weg. Stanzschlag: +30 % Schaden. |
| **Vorarbeiter**<br>*Gibt den Takt vor, die anderen schlagen zu.* | *+6 % Angriffstempo · +4 % Integrität*<br>**Werksschutz**<br>+8 Panzerung. Startet mit 6 % Extraschild. | *+8 Panzerung · +6 % Angriffstempo*<br>**Taktgeber**<br>Stanzschlag gibt allen Verbündeten 4 s lang +20 % Angriffstempo. | *+4 % Integrität · +6 % Angriffstempo*<br>**Alle Mann**<br>Stanzschlag gibt allen Verbündeten 70 Schild. | *+8 Panzerung · +6 % Angriffstempo*<br>**Schichtwechsel**<br>Stanzschlag macht alle Verbündeten 4 s lang 35 % stärker. |

#### Kingx

<img src="../assets/portraits/kingx.png" width="110" align="right" alt="Kingx">

*Springt hinein und hört nicht mehr auf.*

- **Klasse / Typ:** Frontliner / Berserker
- **Werte:** Integrität 2650 · Schild 662 (25 %) · Panzerung 30 · Lauftempo 110
- **Typ-Passive Blutrausch:** Je weniger Leben, desto mehr Schaden und Angriffstempo (bis zusammen +60 %).
- **ARC-Passive Anspringen:** Wird ein Gegner verschoben, springt Kingx ihn sofort an.
- **Waffe Trennschleifer:** Schaden 38 · Angriffstempo 75 · Reichweite 1,0 Felder
- **Fähigkeit Drehangriff:** Rundumschlag. Jeder weitere auf dasselbe Ziel wird 15 % stärker.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Wüterich**<br>*Ein Feuerkämpfer, der nur nach vorn kennt.* | *+5 % Schaden · +6 % Angriffstempo*<br>**Scharfe Kante**<br>+12 % Schaden, auch mit Drehangriff. | *+5 % Schaden · +4 % Integrität*<br>**Im Rausch**<br>Blutrausch wirkt 40 % stärker. | *+6 % Angriffstempo · +5 % Schaden*<br>**Nachsetzen**<br>+30 % Schaden gegen Ziele unter 35 % Integrität. | *+5 % Schaden · +6 % Angriffstempo*<br>**Kettenreaktion**<br>Drehangriff: +50 % Schaden. Fällt einer seiner Gegner, ist Drehangriff sofort bereit und er selbst 5 s lang 40 % schneller. |
| **Dauerläufer**<br>*Repariert sich an dem, was er zerlegt.* | *+4 % Integrität · +8 Panzerung*<br>**Dickes Fell**<br>+12 % Integrität. | *+4 % Integrität · +6 % Angriffstempo*<br>**Funkenflug**<br>Repariert sich um 9 % des angerichteten Schadens. | *+8 Panzerung · +4 % Integrität*<br>**Nachglühen**<br>Fällt einer seiner Gegner, repariert er sich um 15 %. | *+4 % Integrität · +5 % Schaden*<br>**Zweiter Atem**<br>Fällt er zum ersten Mal, steht er mit 13 % Leben wieder auf. |
| **Quälgeist**<br>*Macht andere mürbe, bis sie von allein fallen.* | *+6 % Angriffstempo · +4 % Integrität*<br>**Raue Scheibe**<br>Jeder 3. Treffer macht verwundbar: +10 % Schaden von allen, 4 s lang. | *+6 % Angriffstempo · +5 % Schaden*<br>**Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | *+8 Panzerung · +6 % Angriffstempo*<br>**Salz in die Wunde**<br>+20 % Schaden gegen Ziele, die brennen oder geschwächt sind. | *+4 % Integrität · +5 % Schaden*<br>**Offene Wunden**<br>Drehangriff macht verwundbar: +10 % Schaden von allen, 4 s lang. Repariert sich um 20 % des Schadens an Zielen, die brennen oder geschwächt sind. |

#### Kaliber

<img src="../assets/portraits/kaliber.png" width="110" align="right" alt="Kaliber">

*Ein Schuss, ein Ziel. Braucht Ruhe.*

- **Klasse / Typ:** DPS / Sniper
- **Werte:** Integrität 800 · Schild 240 (30 %) · Panzerung 15 · Lauftempo 110
- **Typ-Passive Zielerfassung:** Der erste Schuss auf jedes neue Ziel ist ein Volltreffer (doppelter Schaden).
- **ARC-Passive Heckenschütze:** Alle 2 s ohne Bewegung: mehr Schaden und Tempo, bis dreimal.
- **Waffe Bolzengewehr:** Schaden 162 · Angriffstempo 30 · Reichweite 7,0 Felder
- **Fähigkeit Präzisionsschuss:** Der nächste Schuss ist ein Volltreffer (doppelter Schaden).

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Scharfschütze**<br>*Atmet aus, wartet, trifft.* | *+5 % Schaden · +4 % Integrität*<br>**Ruhige Hand**<br>Steht er still, wird er alle 1,4 s statt 2 s stärker. | *+5 % Schaden · +8 Panzerung*<br>**Erstschlag**<br>+35 % Schaden, solange das Ziel über 80 % Integrität hat. | *+5 % Schaden · +4 % Integrität*<br>**Durchschlag**<br>Ignoriert 70 statt 20 Panzerung. | *+5 % Schaden · +6 % Angriffstempo*<br>**Ein Schuss, ein Ziel**<br>Jeder 4. Schuss ist ein Volltreffer. |
| **Dauerfeuer**<br>*Lieber zehnmal treffen als einmal zielen.* | *+5 % Schaden · +4 % Integrität*<br>**Schneller Verschluss**<br>+20 % Angriffstempo. | *+6 % Angriffstempo · +5 % Schaden*<br>**Splitter**<br>Treffer streuen: Gegner daneben bekommen 45 % des Schadens. | *+5 % Schaden · +4 % Integrität*<br>**Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | *+6 % Angriffstempo · +5 % Schaden*<br>**Doppellader**<br>Nach jedem 3. Schuss schießt er sofort noch einmal. |
| **Einzelgänger**<br>*Kommt auch allein wieder nach Hause.* | *+4 % Integrität · +8 Panzerung*<br>**Gepanzerter Rücken**<br>+20 % Integrität. | *+5 % Schaden · +4 % Integrität*<br>**Fester Stand**<br>Nach Präzisionsschuss 4 s lang +30 % Angriffstempo. | *+8 Panzerung · +4 % Integrität*<br>**Notschild**<br>Präzisionsschuss gibt ihm selbst 12 % Schild. | *+5 % Schaden · +4 % Integrität*<br>**Kopfgeld**<br>Fällt einer seiner Gegner, repariert er sich um 25 % und Präzisionsschuss ist sofort bereit. |

#### Hysterio

<img src="../assets/portraits/hysterio.png" width="110" align="right" alt="Hysterio">

*Schneidskorpion. Liebt Gegner in einer Reihe.*

- **Klasse / Typ:** DPS / Lancer
- **Werte:** Integrität 1000 · Schild 350 (35 %) · Panzerung 15 · Lauftempo 115
- **Typ-Passive Bündelung:** Trifft in einer Linie: +10 % Schaden je weiterem getroffenen Gegner.
- **ARC-Passive Aufschneiden:** Jeder Schnitt der Fähigkeit zersetzt die Panzerung.
- **Waffe Schneidlaser:** Schaden 43 · Angriffstempo 50 · Reichweite 5,0 Felder
- **Fähigkeit Dauerschnitt:** 3 s lang ein Strahl durch alle Gegner in der Linie.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Schneidbrenner**<br>*Hält drauf, bis es durch ist.* | *+5 % Schaden · +6 % Angriffstempo*<br>**Heller Strahl**<br>+12 % Schaden, auch mit Dauerschnitt. | *+5 % Schaden · +4 % Integrität*<br>**Aufreißen**<br>Jeder Schnitt zersetzt doppelt so viel Panzerung. +15 % Schaden gegen Ziele, die brennen oder geschwächt sind. | *+5 % Schaden · +6 % Angriffstempo*<br>**Länger dran**<br>Dauerschnitt wirkt 4 s statt 3 s lang. | *+5 % Schaden · +6 % Angriffstempo*<br>**Weißglut**<br>Dauerschnitt macht mit jedem Schnitt 11 % mehr Schaden. |
| **Reihenmacher**<br>*Freut sich über jeden, der sich hinten anstellt.* | *+5 % Schaden · +4 % Integrität*<br>**Breiter Strahl**<br>Der Strahl ist 2,5-mal so breit. | *+6 % Angriffstempo · +5 % Schaden*<br>**Enge Bündel**<br>+22 % statt +10 % Schaden für jeden weiteren Gegner im Strahl. | *+4 % Integrität · +6 % Angriffstempo*<br>**Blendwerk**<br>Wen er trifft, der schlägt und läuft 2 s lang 15 % langsamer. | *+5 % Schaden · +6 % Angriffstempo*<br>**Nachbrennen**<br>Dauerschnitt wirkt jedes zweite Mal gleich noch einmal. |
| **Panzerskorpion**<br>*Weniger Hitze, mehr Hülle.* | *+4 % Integrität · +8 Panzerung*<br>**Schuppen**<br>+12 % Integrität. | *+4 % Integrität · +5 % Schaden*<br>**Wärmetauscher**<br>Repariert sich um 7 % des angerichteten Schadens. | *+8 Panzerung · +4 % Integrität*<br>**Geduckt**<br>Unter 40 % Integrität nimmt er 20 % weniger Schaden. | *+4 % Integrität · +5 % Schaden*<br>**Häutung**<br>Fällt er zum ersten Mal, steht er mit 17 % Leben wieder auf. |

#### Trombus

<img src="../assets/portraits/trombus.png" width="110" align="right" alt="Trombus">

*Schildwagen. Dichtet ab, was leckt.*

- **Klasse / Typ:** Support / Sustainer
- **Werte:** Integrität 1800 · Schild 900 (50 %) · Panzerung 20 · Lauftempo 110
- **Typ-Passive Feldversorgung:** Schießt auf verletzte Verbündete statt auf Gegner und versorgt sie mit dem halben Schaden der Waffe.
- **ARC-Passive Schild nach Bedarf:** Je schlechter es dem Verbündeten geht, desto größer der Schild (bis +50 %).
- **Waffe Photonenpistole:** Schaden 36 · Angriffstempo 100 · Reichweite 3,0 Felder
- **Fähigkeit Abdichten:** Großer Schild für den schwächsten Verbündeten.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Schildmacher**<br>*Erst abdichten, dann reden.* | *+5 % Kraft · +4 % Integrität*<br>**Dicke Dichtung**<br>Abdichten gibt 25 % mehr Schild. | *+5 % Kraft · +6 % Angriffstempo*<br>**Bedarfsgerecht**<br>Je schlechter es dem Verbündeten geht, desto größer der Schild: bis +120 % statt +50 %. | *+5 % Kraft · +4 % Integrität*<br>**Frühschicht**<br>Abdichten ist zu Kampfbeginn schon zu 50 % geladen. | *+5 % Kraft · +8 Panzerung*<br>**Zweite Naht**<br>Abdichten schützt auch den Zweitschwächsten, mit 60 % der Wirkung. |
| **Sanitäter**<br>*Ist immer genau da, wo es knirscht.* | *+6 % Angriffstempo · +5 % Kraft*<br>**Schnelle Hände**<br>+15 % Angriffstempo. | *+5 % Kraft · +4 % Integrität*<br>**Volle Ladung**<br>Versorgt Verbündete mit 80 % statt 50 % seines Waffenschadens. | *+6 % Angriffstempo · +5 % Kraft*<br>**Erste Hilfe**<br>Abdichten repariert alle Verbündeten um 5 %. | *+5 % Kraft · +4 % Integrität*<br>**Doppelt genäht**<br>Abdichten wirkt jedes zweite Mal gleich noch einmal. Abdichten ist zu Kampfbeginn schon zu 50 % geladen. |
| **Rammwagen**<br>*Ein Helfer, der auch austeilt.* | *+5 % Schaden · +4 % Integrität*<br>**Blei im Lauf**<br>+25 % Schaden. | *+6 % Angriffstempo · +8 Panzerung*<br>**Breite Reifen**<br>+10 % Integrität. | *+5 % Schaden · +4 % Integrität*<br>**Überspannt**<br>Sein Charger lädt Gegner 50 % schneller auf. | *+5 % Schaden · +6 % Angriffstempo*<br>**Angriffsbefehl**<br>Abdichten macht alle Verbündeten 4 s lang 30 % stärker und gibt ihnen 4 s lang +20 % Angriffstempo. |

#### Rotor

<img src="../assets/portraits/rotor.png" width="110" align="right" alt="Rotor">

*Kreisel. Wer neben ihm steht, wird schneller.*

- **Klasse / Typ:** Support / Enhancer
- **Werte:** Integrität 2100 · Schild 735 (35 %) · Panzerung 25 · Lauftempo 130
- **Typ-Passive Teamgeist:** Verstärkt er andere, bekommt er selbst die Hälfte davon.
- **ARC-Passive Schwungaura:** Verbündete in der Nähe greifen 22 % schneller an.
- **Waffe Schwungrad:** Schaden 30 · Angriffstempo 80 · Reichweite 1,0 Felder
- **Fähigkeit Zentrifugalschlag:** Schwerer Schlag, macht das Ziel verwundbar.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Taktgeber**<br>*Alle drehen mit.* | *+5 % Kraft · +4 % Integrität*<br>**Großer Kreis**<br>Seine Schwungaura reicht 4,2 statt 3 Felder weit. Verbündete in der Nähe greifen 27,9 % statt 22 % schneller an. | *+5 % Kraft · +8 Panzerung*<br>**Mehr Schwung**<br>Verbündete in der Nähe greifen 35,2 % statt 22 % schneller an. | *+6 % Angriffstempo · +4 % Integrität*<br>**Mitreißen**<br>Zentrifugalschlag gibt allen Verbündeten 4 s lang +22 % Angriffstempo. | *+5 % Kraft · +8 Panzerung*<br>**Volle Drehzahl**<br>Zentrifugalschlag macht alle Verbündeten 4 s lang 50 % stärker. |
| **Klingentänzer**<br>*Wer zu nahe kommt, verliert Öl.* | *+5 % Schaden · +6 % Angriffstempo*<br>**Geschliffen**<br>+15 % Schaden. | *+6 % Angriffstempo · +4 % Integrität*<br>**Blutspur**<br>Jeder 5. Treffer macht verwundbar: +10 % Schaden von allen, 4 s lang. | *+5 % Schaden · +6 % Angriffstempo*<br>**Kreiselkraft**<br>Nach Zentrifugalschlag 4 s lang +30 % Angriffstempo. | *+6 % Angriffstempo · +5 % Schaden*<br>**Ölspur**<br>Jeder 3. Treffer schlitzt auf: Das Ziel verliert 3 s lang Öl, noch einmal der halbe Schaden. |
| **Standfest**<br>*Kippt nie um.* | *+4 % Integrität · +8 Panzerung*<br>**Schwungmasse**<br>+10 % Integrität. | *+8 Panzerung · +4 % Integrität*<br>**Ablenken**<br>+12 Panzerung. | *+4 % Integrität · +6 % Angriffstempo*<br>**Aufziehen**<br>Zentrifugalschlag repariert ihn selbst um 5 %. | *+4 % Integrität · +8 Panzerung*<br>**Stehaufkreisel**<br>Fällt er zum ersten Mal, steht er mit 12 % Leben wieder auf. |

#### Saboto

<img src="../assets/portraits/saboto.png" width="110" align="right" alt="Saboto">

*Einrad-Saboteur. Schaltet Heiler ab.*

- **Klasse / Typ:** Support / Suppressor
- **Werte:** Integrität 1750 · Schild 525 (30 %) · Panzerung 25 · Lauftempo 110
- **Typ-Passive Nachwirkung:** Fällt ein Gegner, springen seine Schwächungen mit halber Restzeit auf den nächsten.
- **ARC-Passive Kurzschluss:** Gegner mit Reparatursperre laden ihre Fähigkeit 30 % langsamer. Wer dafür Schläge zählt, greift 15 % langsamer an.
- **Waffe Sperrnieter:** Schaden 34 · Angriffstempo 100 · Reichweite 3,0 Felder
- **Fähigkeit Lockout:** Sperrt Reparatur und Schild des Ziels, macht es verwundbar.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Störenfried**<br>*Nichts funktioniert, wenn er in der Nähe ist.* | *+6 % Angriffstempo · +4 % Integrität*<br>**Festgefressen**<br>Lockout sperrt die Reparatur 7,5 s statt 5 s lang. Lockout macht noch verwundbarer: +30 % Schaden von allen statt +20 %. | *+6 % Angriffstempo · +8 Panzerung*<br>**Wackelkontakt**<br>Wen er trifft, der kann sich 2 s lang nicht reparieren. Wessen Reparatur gesperrt ist, der lädt seine Fähigkeit 60 % statt 30 % langsamer. | *+4 % Integrität · +6 % Angriffstempo*<br>**Sand im Getriebe**<br>Wen er trifft, der schlägt und läuft 2 s lang 20 % langsamer. | *+6 % Angriffstempo · +5 % Schaden*<br>**Dominoeffekt**<br>Lockout springt auf die 2 nächsten Gegner über, mit halbem Schaden. |
| **Kopfjäger**<br>*Sucht sich immer den Wichtigsten.* | *+5 % Schaden · +6 % Angriffstempo*<br>**Spitze Nieten**<br>+15 % Schaden. | *+5 % Schaden · +4 % Integrität*<br>**Jagdtrieb**<br>+25 % Schaden gegen Schützen und Unterstützer. | *+6 % Angriffstempo · +5 % Schaden*<br>**Wunder Punkt**<br>+20 % Schaden gegen Ziele, die brennen oder geschwächt sind. | *+5 % Schaden · +6 % Angriffstempo*<br>**Vollstrecker**<br>+40 % Schaden gegen Ziele unter 35 % Integrität. Fällt einer seiner Gegner, ist Lockout sofort bereit. |
| **Fluchtkünstler**<br>*War nie hier.* | *+6 % Angriffstempo · +4 % Integrität*<br>**Leichtlauf**<br>+15 % Lauftempo. +12 % Angriffstempo. | *+4 % Integrität · +8 Panzerung*<br>**Verkleidung**<br>+8 % Integrität. | *+8 Panzerung · +6 % Angriffstempo*<br>**Nebelwand**<br>Lockout gibt ihm selbst 2,5 % Schild. | *+4 % Integrität · +8 Panzerung*<br>**Doppelter Boden**<br>Fällt er zum ersten Mal, steht er mit 8 % Leben wieder auf. |

### Solaris (Holz)

#### Baobab

<img src="../assets/portraits/baobab.png" width="110" align="right" alt="Baobab">

*Wandernder Baum. Alles prallt an ihm ab.*

- **Klasse / Typ:** Frontliner / Bastion
- **Werte:** Integrität 2700 · Schild 1350 (50 %) · Panzerung 30 · Lauftempo 90
- **Typ-Passive Schutzwall:** Übernimmt 30 % des Schadens von Verbündeten in der Nähe.
- **ARC-Passive Wurzelnetz:** Während seiner Fähigkeit zieht er alle Angriffe auf Verbündete in der Nähe auf sich.
- **Waffe Dornenschild:** Schaden 30 · Angriffstempo 40 · Reichweite 1,0 Felder
- **Fähigkeit Dornenschild:** Verwurzelt sich, provoziert und gibt 50 % des Schadens zurück.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Alter Baum**<br>*Hat schon Schlimmeres überlebt.* | *+4 % Integrität · +8 Panzerung*<br>**Dicke Rinde**<br>+8 % Integrität. | *+8 Panzerung · +4 % Integrität*<br>**Tiefe Wurzeln**<br>Dornenschild wirkt 4,5 s statt 4 s lang. Dornenschild gibt ihm selbst 5 % Schild. | *+4 % Integrität · +8 Panzerung*<br>**Saftfluss**<br>Repariert sich um 0,5 % je Sekunde. | *+8 Panzerung · +4 % Integrität*<br>**Jahresringe**<br>Jedes Mal, wenn er Dornenschild einsetzt, wird seine Rinde härter: 8 % weniger Schaden, bis viermal. |
| **Dornenkrone**<br>*Wer ihn schlägt, schlägt sich selbst.* | *+8 Panzerung · +5 % Schaden*<br>**Dornen**<br>Nahkämpfer bekommen 22 % ihres Schadens zurück. | *+4 % Integrität · +8 Panzerung*<br>**Harte Spitzen**<br>Dornenschild gibt 75 % statt 50 % des Schadens zurück. | *+5 % Schaden · +4 % Integrität*<br>**Astschlag**<br>+30 % Schaden. | *+8 Panzerung · +5 % Schaden*<br>**Dornenwald**<br>Nahkämpfer bekommen 20 % ihres Schadens zurück. Dornenschild provoziert 4 statt 2 Felder weit. |
| **Schattenspender**<br>*Unter seiner Krone ist Platz für alle.* | *+4 % Integrität · +5 % Kraft*<br>**Breite Krone**<br>Schützt Verbündete 3,8 statt 2,5 Felder weit. +10 Panzerung. | *+8 Panzerung · +4 % Integrität*<br>**Tragende Äste**<br>Übernimmt 36 % statt 30 % des Schadens von Verbündeten in der Nähe. +6 % Integrität. | *+5 % Kraft · +4 % Integrität*<br>**Blätterdach**<br>Dornenschild gibt allen Verbündeten 80 Schild. | *+8 Panzerung · +5 % Kraft*<br>**Urwald**<br>Dornenschild repariert alle Verbündeten um 10 % und macht sie 4 s lang 30 % stärker. |

#### Tendril

<img src="../assets/portraits/tendril.png" width="110" align="right" alt="Tendril">

*Rankenjäger. Holt sich, was sich versteckt.*

- **Klasse / Typ:** Frontliner / Warden
- **Werte:** Integrität 2600 · Schild 1040 (40 %) · Panzerung 25 · Lauftempo 115
- **Typ-Passive Bindung:** Der Partner neben ihm macht +20 % Schaden an allem, was ihn angreift.
- **ARC-Passive Festhalten:** Von der Fähigkeit getroffene Gegner können 4 s lang ihre Fähigkeit nicht einsetzen.
- **Waffe Rankenhaken:** Schaden 31 · Angriffstempo 50 · Reichweite 2,0 Felder
- **Fähigkeit Einholen:** Zieht den gefährlichsten Gegner aus der hinteren Reihe heran und provoziert ihn.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Fallensteller**<br>*Wer hinten steht, steht nicht sicher.* | *+6 % Angriffstempo · +4 % Integrität*<br>**Lange Ranken**<br>Einholen zieht 4,5 statt 3 Felder weit. Nach Einholen 4 s lang +40 % Angriffstempo. | *+8 Panzerung · +6 % Angriffstempo*<br>**Fester Griff**<br>Wen Einholen trifft, der kann 6,8 s statt 4 s lang seine Fähigkeit nicht einsetzen. Einholen gibt ihm selbst 4 % Schild. | *+5 % Schaden · +4 % Integrität*<br>**Widerhaken**<br>Einholen macht verwundbar: +20 % Schaden von allen, 4 s lang. | *+6 % Angriffstempo · +8 Panzerung*<br>**Schleppnetz**<br>Einholen zieht 2 Gegner auf einmal heran. |
| **Würger**<br>*Lässt nicht los.* | *+5 % Schaden · +6 % Angriffstempo*<br>**Scharfe Dornen**<br>+45 % Schaden. | *+5 % Schaden · +4 % Integrität*<br>**Zuziehen**<br>Wen er trifft, der schlägt und läuft 2 s lang 20 % langsamer. | *+6 % Angriffstempo · +5 % Schaden*<br>**Rindenbrecher**<br>Jeder Treffer zersetzt 10 Panzerung. | *+5 % Schaden · +6 % Angriffstempo*<br>**Doppelschlinge**<br>Einholen wirkt jedes Mal gleich noch einmal. Einholen macht verwundbar: +10 % Schaden von allen, 4 s lang. Wen Einholen trifft, der kann 6 s statt 4 s lang seine Fähigkeit nicht einsetzen. |
| **Beschützer**<br>*Sucht sich einen Freund und bleibt.* | *+4 % Integrität · +8 Panzerung*<br>**Zähe Fasern**<br>+10 % Integrität. | *+5 % Kraft · +4 % Integrität*<br>**Enges Band**<br>Sein Partner macht +35 % statt +20 % Schaden gegen alle, die ihn angreifen. | *+8 Panzerung · +4 % Integrität*<br>**Nachwachsen**<br>Einholen repariert ihn selbst um 8 %. | *+4 % Integrität · +8 Panzerung*<br>**Rankenpanzer**<br>Unter 40 % Integrität nimmt er 18 % weniger Schaden. Nahkämpfer bekommen 10 % ihres Schadens zurück. |

#### Zenith

<img src="../assets/portraits/zenith.png" width="110" align="right" alt="Zenith">

*Laufgeschütz. Brennt sich durch die Dicken.*

- **Klasse / Typ:** DPS / Heliostat
- **Werte:** Integrität 1000 · Schild 500 (50 %) · Panzerung 10 · Lauftempo 120
- **Typ-Passive Aufheizen:** Bleibt er auf einem Ziel, steigt der Schaden: +7 % je Sekunde, bis +40 %.
- **ARC-Passive Glutkern:** Voll aufgeheizt lädt er sein Element doppelt so schnell auf.
- **Waffe Sonnenstrahl:** Schaden 37 · Angriffstempo 150 · Reichweite 5,0 Felder
- **Fähigkeit Brennpunkt:** Sofort voll aufgeheizt und 3 s lang +50 % Angriffstempo.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Brennglas**<br>*Sammelt alles für einen Moment.* | *+5 % Schaden · +4 % Integrität*<br>**Klare Linse**<br>+10 % Schaden. | *+5 % Schaden · +6 % Angriffstempo*<br>**Vorgeglüht**<br>Heizt doppelt so schnell auf. | *+5 % Schaden · +4 % Integrität*<br>**Brandmal**<br>+20 % Schaden gegen Ziele, die brennen oder geschwächt sind. | *+5 % Schaden · +6 % Angriffstempo*<br>**Sonnenstich**<br>Voll aufgeheizt ist jeder 3. Treffer ein Volltreffer. |
| **Dauerglut**<br>*Wird heißer, je länger man wartet.* | *+6 % Angriffstempo · +5 % Schaden*<br>**Mehr Hitze**<br>Heizt bis +60 % statt +40 % Schaden auf. | *+6 % Angriffstempo · +4 % Integrität*<br>**Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | *+5 % Schaden · +6 % Angriffstempo*<br>**Lange Mittagsstunde**<br>Brennpunkt wirkt 5 s statt 3 s lang. | *+6 % Angriffstempo · +5 % Schaden*<br>**Streulicht**<br>Treffer streuen: Gegner daneben bekommen 40 % des Schadens. |
| **Abendrot**<br>*Lebt von dem Licht, das er abgibt.* | *+4 % Integrität · +8 Panzerung*<br>**Holzrahmen**<br>+12 % Integrität. | *+4 % Integrität · +5 % Schaden*<br>**Sonnensegel**<br>Startet mit 8 % Extraschild. | *+8 Panzerung · +4 % Integrität*<br>**Lichtschirm**<br>Brennpunkt gibt ihm selbst 5,5 % Schild. | *+4 % Integrität · +5 % Schaden*<br>**Sonnenfresser**<br>Repariert sich um 15 % des angerichteten Schadens. |

#### Flare

<img src="../assets/portraits/flare.png" width="110" align="right" alt="Flare">

*Blitzblume. Je enger der Gegner steht, desto besser.*

- **Klasse / Typ:** DPS / Conduit
- **Werte:** Integrität 1050 · Schild 577 (55 %) · Panzerung 5 · Lauftempo 125
- **Typ-Passive Leitung:** Seine Ketten springen für jeden geschwächten Gegner einmal weiter (bis +3).
- **ARC-Passive Aufladung:** Jeder Kettentreffer lädt das Element zusätzlich auf.
- **Waffe Lichtbogenwerfer:** Schaden 50 · Angriffstempo 75 · Reichweite 5,0 Felder
- **Fähigkeit Sonnenkette:** Ein Blitz, der auf nahe Gegner überspringt.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Gewitter**<br>*Ein Blitz kommt selten allein.* | *+5 % Schaden · +6 % Angriffstempo*<br>**Mehr Funken**<br>Sonnenkette springt auf 3 statt 2 weitere Gegner. Sonnenkette: +30 % Schaden. | *+5 % Schaden · +4 % Integrität*<br>**Weite Sprünge**<br>Sonnenkette springt 2,8 statt 2 Felder weit. | *+6 % Angriffstempo · +5 % Schaden*<br>**Aufgeladen**<br>Sonnenkette ist zu Kampfbeginn schon zu 90 % geladen. | *+5 % Schaden · +6 % Angriffstempo*<br>**Kettensturm**<br>Sonnenkette wirkt jedes zweite Mal gleich noch einmal. |
| **Überspannung**<br>*Macht aus jedem Kratzer ein Problem.* | *+6 % Angriffstempo · +5 % Schaden*<br>**Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | *+6 % Angriffstempo · +4 % Integrität*<br>**Nachhall**<br>Brand, Beben und Blitz machen 30 % mehr Schaden. | *+5 % Schaden · +6 % Angriffstempo*<br>**Reizleitung**<br>+30 % Schaden gegen Ziele, die brennen oder geschwächt sind. | *+6 % Angriffstempo · +5 % Schaden*<br>**Dauerentladung**<br>Treffer streuen: Gegner daneben bekommen 60 % des Schadens. |
| **Irrlicht**<br>*Schwer zu fassen, schwer zu löschen.* | *+4 % Integrität · +6 % Angriffstempo*<br>**Leichtfüßig**<br>+15 % Lauftempo. +12 % Angriffstempo. | *+4 % Integrität · +8 Panzerung*<br>**Blütenhülle**<br>+12 % Integrität. | *+6 % Angriffstempo · +4 % Integrität*<br>**Funkenschild**<br>Sonnenkette gibt ihm selbst 4,5 % Schild. | *+5 % Schaden · +4 % Integrität*<br>**Geistesblitz**<br>Fällt einer seiner Gegner, repariert er sich um 35 % und Sonnenkette ist sofort bereit. |

#### Chlora

<img src="../assets/portraits/chlora.png" width="110" align="right" alt="Chlora">

*Fächerkopf. Sät Heilung aus.*

- **Klasse / Typ:** Support / Sustainer
- **Werte:** Integrität 1750 · Schild 875 (50 %) · Panzerung 15 · Lauftempo 115
- **Typ-Passive Feldversorgung:** Schießt auf verletzte Verbündete statt auf Gegner und versorgt sie mit dem halben Schaden der Waffe.
- **ARC-Passive Dreiblatt:** Jede dritte Fähigkeit wirkt doppelt.
- **Waffe Samenschleuder:** Schaden 30 · Angriffstempo 100 · Reichweite 2,0 Felder
- **Fähigkeit Aussaat:** Heilende Fläche unter dem schwächsten Verbündeten.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Gärtner**<br>*Wo gesät wird, wächst alles wieder.* | *+5 % Kraft · +4 % Integrität*<br>**Guter Boden**<br>Aussaat repariert 25 % mehr. | *+5 % Kraft · +4 % Integrität*<br>**Glücksklee**<br>Jedes zweite Mal wirkt Aussaat doppelt statt jedes dritte. | *+6 % Angriffstempo · +5 % Kraft*<br>**Weites Beet**<br>Aussaat wirkt 2,6 statt 2 Felder weit. | *+5 % Kraft · +4 % Integrität*<br>**Immergrün**<br>Wer im Beet steht, nimmt 20 % weniger Schaden. |
| **Pfleger**<br>*Hat für jeden einen Samen übrig.* | *+6 % Angriffstempo · +5 % Kraft*<br>**Flinke Samen**<br>+15 % Angriffstempo. | *+5 % Kraft · +4 % Integrität*<br>**Volle Hand**<br>Versorgt Verbündete mit 75 % statt 50 % seines Waffenschadens. | *+6 % Angriffstempo · +4 % Integrität*<br>**Blätterschutz**<br>Aussaat gibt allen Verbündeten 20 Schild. | *+5 % Kraft · +6 % Angriffstempo*<br>**Blütezeit**<br>Aussaat macht alle Verbündeten 4 s lang 20 % stärker. |
| **Unkraut**<br>*Überwuchert auch Gegner.* | *+5 % Schaden · +6 % Angriffstempo*<br>**Harte Kerne**<br>+25 % Schaden. | *+5 % Schaden · +4 % Integrität*<br>**Klettfrucht**<br>Wen er trifft, der schlägt und läuft 2 s lang 15 % langsamer. | *+6 % Angriffstempo · +5 % Schaden*<br>**Überspannt**<br>Sein Charger lädt Gegner 50 % schneller auf. | *+5 % Schaden · +4 % Integrität*<br>**Schmarotzer**<br>Repariert sich um 25 % des angerichteten Schadens. Wen er trifft, der kann sich 1,5 s lang nicht reparieren. |

#### Bloom

<img src="../assets/portraits/bloom.png" width="110" align="right" alt="Bloom">

*Blütenknolle. Bringt andere zum Aufblühen.*

- **Klasse / Typ:** Support / Enhancer
- **Werte:** Integrität 1700 · Schild 935 (55 %) · Panzerung 15 · Lauftempo 115
- **Typ-Passive Teamgeist:** Verstärkt er andere, bekommt er selbst die Hälfte davon.
- **ARC-Passive Puls-Ladung:** Alle 6 s laden die Fähigkeiten der Verbündeten ein Stück auf.
- **Waffe Knollenmörser:** Schaden 42 · Angriffstempo 60 · Reichweite 3,0 Felder
- **Fähigkeit Pulsieren:** Verbündete: Fähigkeit halb geladen und 5 s lang 50 % stärker.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Aufputscher**<br>*Eine Nase voll und alle wollen los.* | *+5 % Kraft · +4 % Integrität*<br>**Kräftiger Duft**<br>Pulsieren macht Verbündete 60 % statt 50 % stärker. | *+5 % Kraft · +6 % Angriffstempo*<br>**Frühblüher**<br>Pulsieren ist zu Kampfbeginn schon zu 75 % geladen. | *+5 % Kraft · +4 % Integrität*<br>**Lange Blüte**<br>Pulsieren wirkt 6 s statt 5 s lang. | *+5 % Kraft · +6 % Angriffstempo*<br>**Zweite Blüte**<br>Pulsieren wirkt jedes 3. Mal gleich noch einmal. Pulsieren macht Verbündete 60 % statt 50 % stärker. |
| **Wurzelfunk**<br>*Hält alle Fähigkeiten im Fluss.* | *+4 % Integrität · +5 % Kraft*<br>**Schnelle Wurzeln**<br>Puls-Ladung wirkt alle 4,2 s statt alle 6 s. | *+6 % Angriffstempo · +5 % Kraft*<br>**Tiefes Netz**<br>Puls-Ladung lädt doppelt so viel auf. Pulsieren repariert alle Verbündeten um 3 %. | *+4 % Integrität · +5 % Kraft*<br>**Mitwachsen**<br>Pulsieren gibt allen Verbündeten 4 s lang +20 % Angriffstempo. | *+5 % Kraft · +4 % Integrität*<br>**Gleichklang**<br>Zündet ein Verbündeter seine Fähigkeit, lädt sich Pulsieren um 30 % auf. Pulsieren gibt allen Verbündeten 30 Schild. |
| **Giftblüte**<br>*Hübsch anzusehen, ungesund zu berühren.* | *+5 % Schaden · +4 % Integrität*<br>**Schwere Knollen**<br>+25 % Schaden. | *+6 % Angriffstempo · +5 % Schaden*<br>**Klebriger Pollen**<br>Wen er trifft, der schlägt und läuft 2 s lang 15 % langsamer. | *+5 % Schaden · +4 % Integrität*<br>**Überspannt**<br>Sein Charger lädt Gegner 50 % schneller auf. | *+5 % Schaden · +6 % Angriffstempo*<br>**Sporenregen**<br>Einschläge treffen 1,7 statt 1 Felder weit. Jeder 2. Treffer macht verwundbar: +10 % Schaden von allen, 4 s lang. |

#### Distolio

<img src="../assets/portraits/distolio.png" width="110" align="right" alt="Distolio">

*Distelkugel. Saugt Schilde leer.*

- **Klasse / Typ:** Support / Suppressor
- **Werte:** Integrität 1650 · Schild 825 (50 %) · Panzerung 15 · Lauftempo 115
- **Typ-Passive Nachwirkung:** Fällt ein Gegner, springen seine Schwächungen mit halber Restzeit auf den nächsten.
- **ARC-Passive Distelknospe:** Endet eine seiner Schwächungen, platzt dort eine Knospe (Schaden + Erde).
- **Waffe Saugdorn:** Schaden 30 · Angriffstempo 100 · Reichweite 3,0 Felder
- **Fähigkeit Befall:** Reißt den Schild des Ziels herunter und sperrt ihn 7 s.

| Weg | Zuerst | Dann | Danach | Goldene Fähigkeit |
|---|---|---|---|---|
| **Schildfresser**<br>*Schilde schmecken ihm am besten.* | *+5 % Schaden · +6 % Angriffstempo*<br>**Tiefe Stacheln**<br>Ignoriert 30 Schildabwehr. +18 % Schaden. | *+5 % Schaden · +4 % Integrität*<br>**Saugkraft**<br>Repariert sich um 15 % des angerichteten Schadens. | *+6 % Angriffstempo · +5 % Schaden*<br>**Klette**<br>Wen er trifft, der schlägt und läuft 2 s lang 20 % langsamer. | *+5 % Schaden · +6 % Angriffstempo*<br>**Festmahl**<br>60 % des Schilds, den Befall herunterreißt, bekommt der schwächste Verbündete. |
| **Knospenmeister**<br>*Lässt überall kleine Überraschungen liegen.* | *+5 % Schaden · +4 % Integrität*<br>**Dicke Knospe**<br>Seine Knospen machen +70 % Schaden. | *+6 % Angriffstempo · +4 % Integrität*<br>**Weite Splitter**<br>Seine Knospen treffen 1,7 statt 1 Felder weit. | *+5 % Schaden · +6 % Angriffstempo*<br>**Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | *+6 % Angriffstempo · +5 % Schaden*<br>**Distelfeld**<br>Befall wirkt jedes zweite Mal gleich noch einmal. Seine Knospen machen +25 % Schaden. |
| **Stachelpelz**<br>*Rollt sich ein und lacht.* | *+4 % Integrität · +8 Panzerung*<br>**Dickes Kleid**<br>+10 % Integrität. | *+8 Panzerung · +4 % Integrität*<br>**Stacheln**<br>Nahkämpfer bekommen 25 % ihres Schadens zurück. +10 Panzerung. | *+4 % Integrität · +8 Panzerung*<br>**Einrollen**<br>Unter 40 % Integrität nimmt er 15 % weniger Schaden. | *+8 Panzerung · +4 % Integrität*<br>**Neu austreiben**<br>Fällt er zum ersten Mal, steht er mit 13 % Leben wieder auf. |
