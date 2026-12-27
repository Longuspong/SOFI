# ARCs, Charger, Skilltrees und Pläne

> **Erzeugt aus den Spieldaten** (`godot --headless --path . -s tools/handbook.gd`). Nicht von Hand ändern, sondern `src/data/` anpassen und neu erzeugen.
> Grundwerte und Fähigkeiten der ARCs stammen vom Nutzer. Skilltrees, Charger-Wirkungen, Eigenarten und Pläne sind **[ENTWURF, Vorschlag Claude]**, alle Zahlen darin Platzhalter (PH).

**Inhalt:** [Übersicht](#übersicht) · [Charger und Material](#charger-und-material) · [Aufstellungen und Taktiken](#aufstellungen-und-taktiken) · [Eigenarten](#eigenarten) · [Verbund](#verbund) · [ARCs einzeln](#arcs-einzeln)

## Übersicht

| ARC | Fraktion | Klasse | Typ | In einem Satz | Drei Wesenszüge |
|---|---|---|---|---|---|
| **Molok** | Factory 10 | Frontliner | Bulwark | Eine Wand aus Stahl. Wird mit jedem Treffer härter. | Mauer · Abrisskommando · Vorarbeiter |
| **Kingx** | Factory 10 | Frontliner | Berserker | Springt mitten hinein und wird mit jedem Schlag schneller. | Wüterich · Dauerläufer · Quälgeist |
| **Kaliber** | Factory 10 | DPS | Sniper | Schießt langsam, weit und hart. Steht gern still und hinten. | Scharfschütze · Dauerfeuer · Einzelgänger |
| **Hysterio** | Factory 10 | DPS | Lancer | Schneidet mit einem Strahl durch alle, die in einer Reihe stehen. | Schneidbrenner · Reihenmacher · Panzerskorpion |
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

Ein Charger lädt Gegner bei jedem Treffer auf. Bei 100 Ladung löst das Element aus.

| Charger | Auslösung | Wirkung |
|---|---|---|
| **Glut-Charger** (Feuer) | Brand | Brand: Schaden über Zeit, der Schild erholt sich nicht. Feuer trifft Brennende härter. |
| **Beben-Charger** (Erde) | Beben | Drei Auslösungen ergeben ein Beben: 13 % des Lebens, direkt am Schild vorbei, stößt weg und bricht Aktionen ab. |
| **Blitz-Charger** (Blitz) | Überladung | Überladung: Ein Blitz springt auf bis zu drei nahe Gegner über und kostet jeden einen Teil seines Lebens. |
| **Chaos-Charger** (Chaos) | Schwäche | Löst reihum Schwächen aus: verwundbar, Panzerung zersetzt, Reparatur gesperrt, Fähigkeit blockiert. |

| Material | Fraktion | anfällig für | zäh gegen |
|---|---|---|---|
| **Stahl** | Factory 10 | Blitz | Feuer |
| **Holz** | Solaris | Feuer | Blitz |
| **Obsidian** | Ferronova (ab Akt 2/3, schon in den Daten) | Erde | Feuer |
| **Eisstahl** | Iskaria (ab Akt 2/3, schon in den Daten) | Feuer | Erde |

Anfällig: Ladung und Elementschaden je ×1,35, zäh: je ×0,6. Passt der Charger zum eingebauten Element des ARCs, lädt er ×1,4 so schnell.

## Aufstellungen und Taktiken

| Aufstellung | Ziel | Was passiert | Schlägt | Warum | Vorteil 3 gegen 3 | Vorteil 5 gegen 5 |
|---|---|---|---|---|---|---|
| **Wall** | Aushalten | Die Front hält eine Linie und lässt den Gegner kommen. Dahinter wird geschossen. | Keil | Ein Keil läuft sich an der Linie fest. | +15 % Schaden, 20 % Schutz | +19 % Schaden, 18 % Schutz |
| **Keil** | Durchbrechen | Alle stürmen schnell durch die Mitte und stürzen sich auf die hintere Reihe. | Zange | Eine Zange ist in der Mitte dünn, dort bricht der Keil durch. | +35 % Schaden, 10 % Schutz | +52 % Schaden, 20 % Schutz |
| **Zange** | Umgehen | Zwei laufen außen herum und fallen dem Gegner in den Rücken. Die Mitte lockt. | Fächer | Ein weiter Fächer kann seine Schützen nicht schützen. | +35 % Schaden, 15 % Schutz | +42 % Schaden, 20 % Schutz |
| **Fächer** | Abstand halten | Weit auseinander. Schützen weichen zurück, wenn ihnen jemand zu nahe kommt. | Wall | Ein Wall steht still und lässt sich aus der Ferne zerlegen. | +20 % Schaden, 10 % Schutz | +25 % Schaden, 10 % Schutz |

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
| **Wuchtig** | Trifft härter, aber seltener. | +14 % Schaden. −12 % Angriffstempo. |
| **Zappelig** | Trifft öfter, aber leichter. Gut mit einem Charger, der Schwächen anlegt. | +15 % Angriffstempo. −10 % Schaden. |
| **Wach** | Startet mit halb geladener Fähigkeit, hat dünnere Platten. | Fähigkeit ist zu Kampfbeginn schon zu 50 % geladen. −5 Panzerung. −3 % Integrität. |
| **Vorsichtig** | Startet mit Extraschild, trifft etwas schwächer. | Startet mit 9 % Extraschild. −6 % Schaden. |
| **Neugierig** | Lernt schneller und läuft schneller, hält etwas weniger aus. | +15 % Lauftempo. −2 % Integrität. +25 % Erfahrung. |
| **Funkensprüher** | Lädt Gegner schneller auf, macht weniger direkten Schaden. | Sein Charger lädt Gegner 30 % schneller auf. −4 % Schaden. |
| **Nachtragend** | Gibt Nahkämpfern etwas zurück, läuft langsamer. | Nahkämpfer bekommen 10 % ihres Schadens zurück. −12 % Lauftempo. |
| **Ausgeglichen** | Keine Überraschungen. | – |

## Verbund

Bonus für verschiedene ARCs einer Fraktion im Team.

| Fraktion | Name | ab 2 | ab 3 | ab 5 |
|---|---|---|---|---|
| Factory 10 | **Serienfertigung** | F10-ARCs +5 % Integrität und Schaden | F10-ARCs +10 % Integrität und Schaden | F10-ARCs +15 % Integrität und Schaden; fällt einer aus, reparieren sich die anderen |
| Solaris | **Solaris Unite** | der schwächste Solaris-ARC startet mit 15 % Extraschild | der schwächste Solaris-ARC startet mit 25 % Extraschild | die zwei schwächsten Solaris-ARCs starten mit 25 % Extraschild |

## ARCs einzeln

### Factory 10 (Stahl)

#### Molok

<img src="../assets/portraits/molok.png" width="110" align="right" alt="Molok">

*Eine Presse auf Beinen. Steht, schlägt, schiebt.*

- **Klasse / Typ:** Frontliner / Bulwark
- **Werte:** Integrität 2800 · Schild 560 (20 %) · Panzerung 45 · Lauftempo 90
- **Typ-Passive Verhärtung:** Jeder Treffer macht ihn zäher: bis zu 45 % weniger Schaden. Verfällt nach 2 s Ruhe.
- **ARC-Passive Lastverteilung:** Je härter er wird, desto stärker schlagen er und sein Nachbar zu (bis +25 % kinetisch).
- **Waffe Stanzhammer:** Schaden 30 · Angriffstempo 40 · Reichweite 1,0 Felder
- **Fähigkeit Stanzschlag:** Schwerer Schlag, der das Ziel wegstößt.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Mauer**<br>*Steht, wenn alle anderen liegen.* | **Dicke Platten**<br>+10 % Integrität. | **Eingerastet**<br>+100 % Haltbarkeit der Verhärtung. | **Nachgießen**<br>Repariert 0,3 % Leben je Sekunde. | **Letzte Schicht**<br>Fällt er zum ersten Mal, steht er mit 25 % Leben wieder auf. |
| **Abrisskommando**<br>*Macht Platz, notfalls mit dem ganzen Körper.* | **Schwerer Kopf**<br>+15 % Schaden. | **Volle Presse**<br>+40 % Fähigkeitsschaden. | **Dellen**<br>Jeder Treffer zersetzt etwas Panzerung. | **Abrissbirne**<br>Neue Fähigkeit: Rundumschlag, der alle Getroffenen provoziert. |
| **Vorarbeiter**<br>*Gibt den Takt vor, die anderen schlagen zu.* | **Werksschutz**<br>+8 Panzerung. | **Taktgeber**<br>+60 % Lastverteilung. | **Alle Mann**<br>Die Fähigkeit gibt Verbündeten in der Nähe 90 Schild. | **Schichtwechsel**<br>Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +25 % Power. |

#### Kingx

<img src="../assets/portraits/kingx.png" width="110" align="right" alt="Kingx">

*Springt hinein und hört nicht mehr auf.*

- **Klasse / Typ:** Frontliner / Berserker
- **Werte:** Integrität 2200 · Schild 550 (25 %) · Panzerung 30 · Lauftempo 110
- **Typ-Passive Blutrausch:** Je weniger Leben, desto mehr Schaden und Angriffstempo (bis zusammen +60 %).
- **ARC-Passive Anspringen:** Wird ein Gegner verschoben, springt Kingx ihn sofort an.
- **Waffe Trennschleifer:** Schaden 30 · Angriffstempo 75 · Reichweite 1,0 Felder
- **Fähigkeit Drehangriff:** Rundumschlag. Jeder weitere auf dasselbe Ziel wird 15 % stärker.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Wüterich**<br>*Ein Feuerkämpfer, der nur nach vorn kennt.* | **Scharfe Kante**<br>+12 % Schaden. +12 % Fähigkeitsschaden. | **Im Rausch**<br>+40 % Blutrausch. | **Nachsetzen**<br>+30 % Schaden gegen Ziele unter 35 % Integrität. | **Kettenreaktion**<br>Fällt ein Gegner, ist seine Fähigkeit sofort bereit. Danach 5 s lang +30 % Tempo. |
| **Dauerläufer**<br>*Repariert sich an dem, was er zerlegt.* | **Dickes Fell**<br>+12 % Integrität. | **Funkenflug**<br>Repariert sich um 9 % des angerichteten Schadens. | **Nachglühen**<br>Fällt ein Gegner, repariert er sich um 15 %. | **Zweiter Atem**<br>Fällt er zum ersten Mal, steht er mit 25 % Leben wieder auf. |
| **Quälgeist**<br>*Macht andere mürbe, bis sie von allein fallen.* | **Raue Scheibe**<br>Jeder 3. Treffer macht verwundbar. | **Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | **Salz in die Wunde**<br>+20 % Schaden gegen geschwächte Ziele. | **Poliermaschine**<br>Neue Fähigkeit: Macht alle Getroffenen verwundbar und repariert Kingx je Treffer. |

#### Kaliber

<img src="../assets/portraits/kaliber.png" width="110" align="right" alt="Kaliber">

*Ein Schuss, ein Ziel. Braucht Ruhe.*

- **Klasse / Typ:** DPS / Sniper
- **Werte:** Integrität 950 · Schild 285 (30 %) · Panzerung 15 · Lauftempo 110
- **Typ-Passive Zielerfassung:** Der erste Schuss auf jedes neue Ziel ist ein Volltreffer (doppelter Schaden).
- **ARC-Passive Heckenschütze:** Alle 2 s ohne Bewegung: mehr Schaden und Tempo, bis dreimal.
- **Waffe Bolzengewehr:** Schaden 204 · Angriffstempo 30 · Reichweite 7,0 Felder
- **Fähigkeit Präzisionsschuss:** Der nächste Schuss ist ein Volltreffer (doppelter Schaden).

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Scharfschütze**<br>*Atmet aus, wartet, trifft.* | **Ruhige Hand**<br>Heckenschütze baut sich 43 % schneller auf. | **Erstschlag**<br>+20 % Schaden gegen Ziele über 80 % Integrität. | **Durchschlag**<br>+25 Durchschlag gegen Panzerung. | **Ein Schuss, ein Ziel**<br>Jeder 4. Schuss ist ein Volltreffer. |
| **Dauerfeuer**<br>*Lieber zehnmal treffen als einmal zielen.* | **Schneller Verschluss**<br>+12 % Angriffstempo. | **Splitter**<br>Treffer streuen mit 25 % auf Gegner direkt daneben. | **Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | **Repetiergewehr**<br>Neue Waffe: Repetiergewehr. Je ein Schuss auf jeden Gegner in Reichweite. +40 % Schaden. |
| **Einzelgänger**<br>*Kommt auch allein wieder nach Hause.* | **Gepanzerter Rücken**<br>+20 % Integrität. | **Leichte Beine**<br>+20 % Lauftempo. | **Notschild**<br>Die Fähigkeit gibt ihm selbst 12 % Schild. | **Kopfgeld**<br>Fällt ein Gegner, ist seine Fähigkeit sofort bereit. Fällt ein Gegner, repariert er sich um 25 %. |

#### Hysterio

<img src="../assets/portraits/hysterio.png" width="110" align="right" alt="Hysterio">

*Schneidskorpion. Liebt Gegner in einer Reihe.*

- **Klasse / Typ:** DPS / Lancer
- **Werte:** Integrität 1000 · Schild 350 (35 %) · Panzerung 15 · Lauftempo 115
- **Typ-Passive Bündelung:** Trifft in einer Linie: +10 % Schaden je weiterem getroffenen Gegner.
- **ARC-Passive Aufschneiden:** Jeder Schnitt der Fähigkeit zersetzt die Panzerung.
- **Waffe Schneidlaser:** Schaden 36 · Angriffstempo 50 · Reichweite 5,0 Felder
- **Fähigkeit Dauerschnitt:** 3 s lang ein Strahl durch alle Gegner in der Linie.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Schneidbrenner**<br>*Hält drauf, bis es durch ist.* | **Heller Strahl**<br>+12 % Schaden. +12 % Fähigkeitsschaden. | **Aufreißen**<br>Jeder Schnitt zersetzt doppelt so viel Panzerung. | **Länger dran**<br>+1 s Dauer der Fähigkeit. | **Brennfächer**<br>Neue Waffe: Plasmabrenner. 3 s lang ein breiter Flammenkegel. +30 % Schaden. +25 % Reichweite. +20 % Integrität. |
| **Reihenmacher**<br>*Freut sich über jeden, der sich hinten anstellt.* | **Breiter Strahl**<br>+80 % Strahlbreite. | **Enge Bündel**<br>+40 % Bündelung. +40 % Obergrenze der Typ-Passive. | **Blendwerk**<br>Treffer verlangsamen um 15 %. | **Nachbrennen**<br>Jede zweite Fähigkeit wirkt gleich noch einmal. |
| **Panzerskorpion**<br>*Weniger Hitze, mehr Hülle.* | **Schuppen**<br>+12 % Integrität. | **Wärmetauscher**<br>Repariert sich um 7 % des angerichteten Schadens. | **Geduckt**<br>Unter 40 % Integrität nimmt er 20 % weniger Schaden. | **Häutung**<br>Fällt er zum ersten Mal, steht er mit 25 % Leben wieder auf. |

#### Trombus

<img src="../assets/portraits/trombus.png" width="110" align="right" alt="Trombus">

*Schildwagen. Dichtet ab, was leckt.*

- **Klasse / Typ:** Support / Sustainer
- **Werte:** Integrität 1800 · Schild 900 (50 %) · Panzerung 20 · Lauftempo 110
- **Typ-Passive Feldversorgung:** Schießt auf verletzte Verbündete statt auf Gegner und versorgt sie mit dem halben Schaden der Waffe.
- **ARC-Passive Schild nach Bedarf:** Je schlechter es dem Verbündeten geht, desto größer der Schild (bis +50 %).
- **Waffe Photonenpistole:** Schaden 36 · Angriffstempo 100 · Reichweite 3,0 Felder
- **Fähigkeit Abdichten:** Großer Schild für den schwächsten Verbündeten.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Schildmacher**<br>*Erst abdichten, dann reden.* | **Dicke Dichtung**<br>+25 % Wirkung der Fähigkeit. | **Bedarfsgerecht**<br>+80 % Schild nach Bedarf. | **Frühschicht**<br>Fähigkeit ist zu Kampfbeginn schon zu 50 % geladen. | **Funkenschirm**<br>Neue Fähigkeit: Kleiner Schild und mehr Tempo für alle um ihn herum. +20 % Wirkung der Fähigkeit. |
| **Sanitäter**<br>*Ist immer genau da, wo es knirscht.* | **Schnelle Hände**<br>+15 % Angriffstempo. | **Volle Ladung**<br>+30 % Anteil der Typ-Passive. | **Erste Hilfe**<br>Die Fähigkeit repariert Verbündete in der Nähe um 6 %. | **Doppelt genäht**<br>Jede zweite Fähigkeit wirkt gleich noch einmal. |
| **Rammwagen**<br>*Ein Helfer, der auch austeilt.* | **Blei im Lauf**<br>+25 % Schaden. | **Breite Reifen**<br>+15 % Integrität. | **Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | **Angriffsbefehl**<br>Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +20 % Power. Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +10 % Angriffstempo. |

#### Rotor

<img src="../assets/portraits/rotor.png" width="110" align="right" alt="Rotor">

*Kreisel. Wer neben ihm steht, wird schneller.*

- **Klasse / Typ:** Support / Enhancer
- **Werte:** Integrität 1900 · Schild 665 (35 %) · Panzerung 25 · Lauftempo 130
- **Typ-Passive Teamgeist:** Verstärkt er andere, bekommt er selbst die Hälfte davon.
- **ARC-Passive Schwungaura:** Verbündete in der Nähe greifen 15 % schneller an.
- **Waffe Schwungrad:** Schaden 30 · Angriffstempo 80 · Reichweite 1,0 Felder
- **Fähigkeit Zentrifugalschlag:** Schwerer Schlag, macht das Ziel verwundbar.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Taktgeber**<br>*Alle drehen mit.* | **Großer Kreis**<br>+40 % Reichweite der ARC-Passive. | **Mehr Schwung**<br>+45 % Schwungaura. | **Mitreißen**<br>Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +15 % Angriffstempo. | **Volle Drehzahl**<br>Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +25 % Power. |
| **Klingentänzer**<br>*Wer zu nahe kommt, verliert Öl.* | **Geschliffen**<br>+15 % Schaden. | **Blutspur**<br>Jeder 4. Treffer macht verwundbar. | **Kreiselkraft**<br>Nach der Fähigkeit 4 s lang +30 % Angriffstempo. | **Klingenwirbel**<br>Neue Fähigkeit: Rundumschlag, alle Getroffenen lecken Öl (Schaden über Zeit). |
| **Standfest**<br>*Kippt nie um.* | **Schwungmasse**<br>+10 % Integrität. | **Ablenken**<br>+6 Panzerung. | **Aufziehen**<br>Die Fähigkeit repariert ihn um 5 %. | **Stehaufkreisel**<br>Fällt er zum ersten Mal, steht er mit 25 % Leben wieder auf. |

#### Saboto

<img src="../assets/portraits/saboto.png" width="110" align="right" alt="Saboto">

*Einrad-Saboteur. Schaltet Heiler ab.*

- **Klasse / Typ:** Support / Suppressor
- **Werte:** Integrität 1600 · Schild 480 (30 %) · Panzerung 25 · Lauftempo 110
- **Typ-Passive Nachwirkung:** Fällt ein Gegner, springen seine Schwächungen mit halber Restzeit auf den nächsten.
- **ARC-Passive Kurzschluss:** Gegner mit Reparatursperre laden ihre Fähigkeit 30 % langsamer.
- **Waffe Sperrnieter:** Schaden 30 · Angriffstempo 100 · Reichweite 3,0 Felder
- **Fähigkeit Lockout:** Sperrt Reparatur und Schild des Ziels, macht es verwundbar.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Störenfried**<br>*Nichts funktioniert, wenn er in der Nähe ist.* | **Festgefressen**<br>+50 % Dauer der Reparatursperre. | **Wackelkontakt**<br>+50 % Kurzschluss. | **Sand im Getriebe**<br>Treffer verlangsamen um 20 %. | **Funkstille**<br>Neue Fähigkeit: Reparatursperre für alle in einer Fläche. +100 % Fähigkeitsschaden. Die Fähigkeit macht verwundbar (2 Stapel). |
| **Kopfjäger**<br>*Sucht sich immer den Wichtigsten.* | **Spitze Nieten**<br>+15 % Schaden. | **Jagdtrieb**<br>+25 % Schaden gegen Schützen und Unterstützer. | **Wunder Punkt**<br>+20 % Schaden gegen geschwächte Ziele. | **Vollstrecker**<br>+30 % Schaden gegen Ziele unter 35 % Integrität. Fällt ein Gegner, ist seine Fähigkeit sofort bereit. |
| **Fluchtkünstler**<br>*War nie hier.* | **Leichtlauf**<br>+20 % Lauftempo. | **Verkleidung**<br>+10 % Integrität. | **Nebelwand**<br>Die Fähigkeit gibt ihm selbst 6 % Schild. | **Doppelter Boden**<br>Fällt er zum ersten Mal, steht er mit 25 % Leben wieder auf. |

### Solaris (Holz)

#### Baobab

<img src="../assets/portraits/baobab.png" width="110" align="right" alt="Baobab">

*Wandernder Baum. Alles prallt an ihm ab.*

- **Klasse / Typ:** Frontliner / Bastion
- **Werte:** Integrität 2700 · Schild 1350 (50 %) · Panzerung 30 · Lauftempo 90
- **Typ-Passive Schutzwall:** Übernimmt 25 % des Schadens von Verbündeten in der Nähe.
- **ARC-Passive Wurzelnetz:** Während seiner Fähigkeit zieht er alle Angriffe auf Verbündete in der Nähe auf sich.
- **Waffe Dornenschild:** Schaden 30 · Angriffstempo 40 · Reichweite 1,0 Felder
- **Fähigkeit Dornenschild:** Verwurzelt sich, provoziert und gibt 50 % des Schadens zurück.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Alter Baum**<br>*Hat schon Schlimmeres überlebt.* | **Dicke Rinde**<br>+12 % Integrität. | **Tiefe Wurzeln**<br>+1,5 s Dauer der Fähigkeit. | **Saftfluss**<br>Repariert 0,5 % Leben je Sekunde. | **Wurzeln schlagen**<br>Neue Fähigkeit: Verwurzelt sich, provoziert und repariert danach 50 % des erlittenen Schadens. +30 % Rückwirkung der Fähigkeit. |
| **Dornenkrone**<br>*Wer ihn schlägt, schlägt sich selbst.* | **Dornen**<br>Nahkämpfer bekommen 15 % ihres Schadens zurück. | **Harte Spitzen**<br>+50 % Rückwirkung der Fähigkeit. | **Astschlag**<br>+30 % Schaden. | **Dornenwald**<br>Nahkämpfer bekommen 20 % ihres Schadens zurück. +100 % Reichweite der Provokation. |
| **Schattenspender**<br>*Unter seiner Krone ist Platz für alle.* | **Breite Krone**<br>+50 % Reichweite der Typ-Passive. | **Tragende Äste**<br>+40 % Anteil der Typ-Passive. | **Blätterdach**<br>Die Fähigkeit gibt Verbündeten in der Nähe 110 Schild. | **Urwald**<br>Die Fähigkeit repariert Verbündete in der Nähe um 8 %. Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +15 % Power. |

#### Tendril

<img src="../assets/portraits/tendril.png" width="110" align="right" alt="Tendril">

*Rankenjäger. Holt sich, was sich versteckt.*

- **Klasse / Typ:** Frontliner / Warden
- **Werte:** Integrität 2300 · Schild 920 (40 %) · Panzerung 25 · Lauftempo 115
- **Typ-Passive Bindung:** Der Partner neben ihm macht +20 % Schaden an allem, was ihn angreift.
- **ARC-Passive Festhalten:** Von der Fähigkeit getroffene Gegner laden 3 s lang keine Fähigkeit.
- **Waffe Rankenhaken:** Schaden 24 · Angriffstempo 50 · Reichweite 2,0 Felder
- **Fähigkeit Einholen:** Zieht den gefährlichsten Gegner heran und provoziert ihn.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Fallensteller**<br>*Wer hinten steht, steht nicht sicher.* | **Lange Ranken**<br>+50 % Zugweite. +20 % Reichweite. | **Fester Griff**<br>+50 % Dauer von Festhalten. | **Widerhaken**<br>Die Fähigkeit macht verwundbar (2 Stapel). | **Dornenpeitsche**<br>Neue Fähigkeit: Trifft alle im weiten Umkreis und macht sie verwundbar. |
| **Würger**<br>*Lässt nicht los.* | **Scharfe Dornen**<br>+30 % Schaden. | **Zuziehen**<br>+30 % Schaden gegen geschwächte Ziele. | **Rindenbrecher**<br>Jeder Treffer zersetzt etwas Panzerung. | **Doppelschlinge**<br>Jede zweite Fähigkeit wirkt gleich noch einmal. |
| **Beschützer**<br>*Sucht sich einen Freund und bleibt.* | **Zähe Fasern**<br>+12 % Integrität. | **Enges Band**<br>+75 % Bindung. | **Nachwachsen**<br>Die Fähigkeit repariert ihn um 8 %. | **Rankenpanzer**<br>Unter 40 % Integrität nimmt er 30 % weniger Schaden. Nahkämpfer bekommen 15 % ihres Schadens zurück. |

#### Zenith

<img src="../assets/portraits/zenith.png" width="110" align="right" alt="Zenith">

*Laufgeschütz. Brennt sich durch die Dicken.*

- **Klasse / Typ:** DPS / Heliostat
- **Werte:** Integrität 1000 · Schild 500 (50 %) · Panzerung 10 · Lauftempo 120
- **Typ-Passive Aufheizen:** Bleibt er auf einem Ziel, steigt der Schaden: +5 % je Sekunde, bis +40 %.
- **ARC-Passive Glutkern:** Voll aufgeheizt lädt er sein Element doppelt so schnell auf.
- **Waffe Sonnenstrahl:** Schaden 30 · Angriffstempo 150 · Reichweite 5,0 Felder
- **Fähigkeit Brennpunkt:** Sofort voll aufgeheizt und 3 s lang +50 % Angriffstempo.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Brennglas**<br>*Sammelt alles für einen Moment.* | **Klare Linse**<br>+10 % Schaden. | **Vorgeglüht**<br>+60 % Tempo beim Aufheizen. | **Brandmal**<br>+20 % Schaden gegen geschwächte Ziele. | **Sonnenschlag**<br>Neue Waffe: Brennglas. Verbraucht die ganze Hitze für einen Schlag auf das schwächste Ziel. +20 % Schaden. |
| **Dauerglut**<br>*Wird heißer, je länger man wartet.* | **Mehr Hitze**<br>+50 % Obergrenze der Typ-Passive. | **Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | **Lange Mittagsstunde**<br>+2 s Dauer der Fähigkeit. | **Streulicht**<br>Treffer streuen mit 35 % auf Gegner direkt daneben. |
| **Abendrot**<br>*Lebt von dem Licht, das er abgibt.* | **Holzrahmen**<br>+12 % Integrität. | **Sonnensegel**<br>Startet mit 8 % Extraschild. | **Lichtschirm**<br>Die Fähigkeit gibt ihm selbst 8 % Schild. | **Sonnenfresser**<br>Repariert sich um 15 % des angerichteten Schadens. |

#### Flare

<img src="../assets/portraits/flare.png" width="110" align="right" alt="Flare">

*Blitzblume. Je enger der Gegner steht, desto besser.*

- **Klasse / Typ:** DPS / Conduit
- **Werte:** Integrität 850 · Schild 467 (55 %) · Panzerung 5 · Lauftempo 125
- **Typ-Passive Leitung:** Seine Ketten springen für jeden geschwächten Gegner einmal weiter (bis +3).
- **ARC-Passive Aufladung:** Jeder Kettentreffer lädt das Element zusätzlich auf.
- **Waffe Lichtbogenwerfer:** Schaden 36 · Angriffstempo 60 · Reichweite 5,0 Felder
- **Fähigkeit Sonnenkette:** Ein Blitz, der auf nahe Gegner überspringt.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Gewitter**<br>*Ein Blitz kommt selten allein.* | **Mehr Funken**<br>+1 Sprung der Kette. | **Weite Sprünge**<br>+40 % Sprungweite. | **Aufgeladen**<br>Fähigkeit ist zu Kampfbeginn schon zu 50 % geladen. | **Kettensturm**<br>Jede zweite Fähigkeit wirkt gleich noch einmal. |
| **Überspannung**<br>*Macht aus jedem Kratzer ein Problem.* | **Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | **Nachhall**<br>Brand, Beben und Blitz machen 30 % mehr Schaden. | **Reizleitung**<br>+20 % Schaden gegen geschwächte Ziele. | **Dauerentladung**<br>Treffer streuen mit 60 % auf Gegner direkt daneben. |
| **Irrlicht**<br>*Schwer zu fassen, schwer zu löschen.* | **Leichtfüßig**<br>+20 % Lauftempo. | **Blütenhülle**<br>+12 % Integrität. | **Funkenschild**<br>Die Fähigkeit gibt ihm selbst 8 % Schild. | **Geistesblitz**<br>Fällt ein Gegner, ist seine Fähigkeit sofort bereit. Fällt ein Gegner, repariert er sich um 25 %. |

#### Chlora

<img src="../assets/portraits/chlora.png" width="110" align="right" alt="Chlora">

*Fächerkopf. Sät Heilung aus.*

- **Klasse / Typ:** Support / Sustainer
- **Werte:** Integrität 1750 · Schild 875 (50 %) · Panzerung 15 · Lauftempo 115
- **Typ-Passive Feldversorgung:** Schießt auf verletzte Verbündete statt auf Gegner und versorgt sie mit dem halben Schaden der Waffe.
- **ARC-Passive Dreiblatt:** Jede dritte Fähigkeit wirkt doppelt.
- **Waffe Samenschleuder:** Schaden 30 · Angriffstempo 100 · Reichweite 2,0 Felder
- **Fähigkeit Aussaat:** Heilende Fläche unter dem schwächsten Verbündeten.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Gärtner**<br>*Wo gesät wird, wächst alles wieder.* | **Guter Boden**<br>+25 % Wirkung der Fähigkeit. | **Glücksklee**<br>Jede zweite Fähigkeit wirkt doppelt statt jeder dritten. | **Weites Beet**<br>+40 % Fläche der Fähigkeit. | **Aufplatzen**<br>Neue Fähigkeit: Sofortige Heilung für alle in der Fläche. |
| **Pfleger**<br>*Hat für jeden einen Samen übrig.* | **Flinke Samen**<br>+15 % Angriffstempo. | **Volle Hand**<br>+30 % Anteil der Typ-Passive. | **Blätterschutz**<br>Die Fähigkeit gibt Verbündeten in der Nähe 40 Schild. | **Blütezeit**<br>Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +20 % Power. |
| **Unkraut**<br>*Überwuchert auch Gegner.* | **Harte Kerne**<br>+25 % Schaden. | **Klettfrucht**<br>Treffer verlangsamen um 15 %. | **Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | **Schmarotzer**<br>Repariert sich um 25 % des angerichteten Schadens. Treffer sperren die Reparatur für 1,5 s. |

#### Bloom

<img src="../assets/portraits/bloom.png" width="110" align="right" alt="Bloom">

*Blütenknolle. Bringt andere zum Aufblühen.*

- **Klasse / Typ:** Support / Enhancer
- **Werte:** Integrität 1700 · Schild 935 (55 %) · Panzerung 15 · Lauftempo 115
- **Typ-Passive Teamgeist:** Verstärkt er andere, bekommt er selbst die Hälfte davon.
- **ARC-Passive Puls-Ladung:** Alle 6 s laden die Fähigkeiten der Verbündeten ein Stück auf.
- **Waffe Knollenmörser:** Schaden 42 · Angriffstempo 60 · Reichweite 3,0 Felder
- **Fähigkeit Pulsieren:** Verbündete: Fähigkeit halb geladen und 5 s lang +50 % Power.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Aufputscher**<br>*Eine Nase voll und alle wollen los.* | **Kräftiger Duft**<br>+30 % Power aus der Fähigkeit. | **Frühblüher**<br>Fähigkeit ist zu Kampfbeginn schon zu 50 % geladen. | **Lange Blüte**<br>+40 % Dauer der Fähigkeit. | **Zweite Blüte**<br>Jede zweite Fähigkeit wirkt gleich noch einmal. |
| **Wurzelfunk**<br>*Hält alle Fähigkeiten im Fluss.* | **Schnelle Wurzeln**<br>Puls-Ladung wirkt 33 % öfter. | **Tiefes Netz**<br>+60 % Puls-Ladung. +40 % Reichweite der ARC-Passive. | **Mitwachsen**<br>Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +12 % Angriffstempo. | **Verwelken**<br>Neue Fähigkeit: Nimmt dem Ziel die halbe Ladung und sperrt Reparatur. Die Fähigkeit macht verwundbar (2 Stapel). Die Fähigkeit gibt Verbündeten in der Nähe 4 s lang +40 % Power. |
| **Giftblüte**<br>*Hübsch anzusehen, ungesund zu berühren.* | **Schwere Knollen**<br>+20 % Schaden. | **Klebriger Pollen**<br>Treffer verlangsamen um 15 %. | **Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | **Sporenregen**<br>+70 % Einschlagfläche. Jeder 2. Treffer macht verwundbar. |

#### Distolio

<img src="../assets/portraits/distolio.png" width="110" align="right" alt="Distolio">

*Distelkugel. Saugt Schilde leer.*

- **Klasse / Typ:** Support / Suppressor
- **Werte:** Integrität 1550 · Schild 775 (50 %) · Panzerung 15 · Lauftempo 115
- **Typ-Passive Nachwirkung:** Fällt ein Gegner, springen seine Schwächungen mit halber Restzeit auf den nächsten.
- **ARC-Passive Distelknospe:** Endet eine seiner Schwächungen, platzt dort eine Knospe (Schaden + Erde).
- **Waffe Saugdorn:** Schaden 30 · Angriffstempo 100 · Reichweite 3,0 Felder
- **Fähigkeit Befall:** Reißt den Schild des Ziels herunter und sperrt ihn 7 s.

| Wesenszug | 1 | 2 | 3 | Schlüsselknoten |
|---|---|---|---|---|
| **Schildfresser**<br>*Schilde schmecken ihm am besten.* | **Tiefe Stacheln**<br>+30 Durchschlag gegen Schildabwehr. +8 % Schaden. | **Saugkraft**<br>Repariert sich um 15 % des angerichteten Schadens. | **Klette**<br>Treffer sperren die Reparatur für 1,2 s. | **Mehltau**<br>Neue Fähigkeit: Entfernt alle Verstärkungen in einer Fläche. Die Fähigkeit macht verwundbar (2 Stapel). |
| **Knospenmeister**<br>*Lässt überall kleine Überraschungen liegen.* | **Dicke Knospe**<br>+50 % Knospenschaden. | **Weite Splitter**<br>+70 % Reichweite der ARC-Passive. | **Überspannt**<br>Sein Charger lädt Gegner 30 % schneller auf. | **Distelfeld**<br>Jede zweite Fähigkeit wirkt gleich noch einmal. |
| **Stachelpelz**<br>*Rollt sich ein und lacht.* | **Dickes Kleid**<br>+18 % Integrität. | **Stacheln**<br>Nahkämpfer bekommen 20 % ihres Schadens zurück. | **Einrollen**<br>Unter 40 % Integrität nimmt er 25 % weniger Schaden. | **Neu austreiben**<br>Fällt er zum ersten Mal, steht er mit 25 % Leben wieder auf. |
