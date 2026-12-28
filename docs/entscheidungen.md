# Entscheidungen

> Datiertes Log: was entschieden wurde und warum. Die Regeln selbst stehen in der Spezifikation (game-design.md, tech-and-style.md, glossar.md, story.md).

## 6.12.2026 – Externes Review (Code und Docs)

| Punkt | Entscheidung | Warum |
|---|---|---|
| Teil 1: A1–A5, B1–B3, B6, B7, C1, C6 | Ohne Rückfrage umsetzen | reine Verbesserungen (Datensicherheit, Performance, Werkzeuge), keine Änderung an Optik oder Spielgefühl |
| **B4** Blob-Schatten | Silhouetten-Schatten bleibt Standard; **einfacher Schatten als Grafikoption** (7.12.2026). **Nachtrag 7.12.:** Die Kampfschatten waren nie sichtbar (Boden übermalte sie); sie bleiben **vorerst aus**, später Grafikoption Silhouette / Ellipse / aus | Der Silhouetten-Schatten gehört zum abgenommenen Look, ist aber ein großer Kostenpunkt; so kann man auf schwachen Geräten wählen |
| **B5** Auflösung | **Ja, nach der Messung (B1)**: Option „Grafik: Hoch / Ausgewogen / Akku“, automatisches Absenken nur, wenn nötig | Schärfe gegen Bildrate erst mit echten Zahlen abwägen |
| **C2** Docs aufteilen | **Ja**: Spezifikation, `entscheidungen.md`, `messungen.md` | weniger veralteter Text in den verbindlichen Docs |
| **C3** Feature-Freeze | **Ja**: keine neuen Systeme bis zum Vertical Slice; neue Ideen in `ideen.md` | Scope Creep vermeiden |
| **C3** Vertical Slice | **Tutorial bis Ende von Akt 1 (Solaria)**, spielbar auf dem Nothing Phone 2a mit ≥ 30 fps | erstes komplett fertiges Stück Spiel; alles, was Akt 1 braucht, ist erlaubt |
| **C4** Simulator | **Hindernisse kommen ins Spiel** (Flucht: siehe 7.12.2026, verworfen); Begegnungsarten und Kreisarena werden „Experimentell“ und nicht weiterentwickelt | Hindernisse machen Areale unterschiedlich, Flucht passt zum Fangen |
| **C5** Modellcode | **Eine Quelle**; Stilfassung 1 wird **gelöscht** (in Git wiederherstellbar) | keine Handarbeit, keine Abweichung zwischen Galerie und Spiel |
| **D1** Passiver Spieler | **Geändert 7.12.2026:** nur 2× Tempo (gewähltes Tempo wird gemerkt). **Kein „Ergebnis sofort“**: das Zuschauen ist der Kern des Autobattlers. Kampfdauer und Schaden regelt der Nutzer selbst beim Balancing-Durchgang. Aufstellung wichtiger machen nach dem Slice | Entscheidung des Nutzers |
| **D2** Start-Squad | **Geändert 7.12.2026:** Claude ändert **keine** Balancing-Werte. Der Nutzer geht später jeden ARC durch (Passive, Werte, Waffe, Fähigkeit) und passt den Schaden selbst an | Entscheidung des Nutzers |
| **E2** Dialoge | **Ink** (`inkjs`) | Verzweigungen für spätere Akte; Texte ohne Code lesbar |
| **E3** Porträts | **Menschen** (teils Cyborgs, Helme) bzw. Roboter (Factory 10), siehe story.md 5.1. Erzeugt mit einem **Büsten-Generator** wie bei den ARC-Modellen, mit kleinen Varianten je Gefühl und ggf. offenem Mund/Visier zum Sprechen | gleicher Stil wie die Modelle; Look wird wie bei Molok abgenommen |

## 7.12.2026 – Story-Klärung

| Punkt | Entscheidung |
|---|---|
| Twist | Ursprungs-ARC verworfen; der Spieler ist ein **Monarc**, der nächste Meilenstein |
| Start | Tutorial: je Rolle einer von zwei F10-ARCs zur Wahl, Kampf gegen den anderen (mit Verschleiß). **Geändert 15.12.2026:** Kämpfe gegen Security-Drohnen, siehe „15.12.2026 – Tutorial-Ablauf“ |
| Elemente | gibt es schon vor Akt 3; Ferronova schaltet die **Elementar-Anpassung** frei |
| Name | **Ferronova** bleibt |
| Schiff | Der Frachter trug mehrere Mutterschiffe, eines gehört dem Monarc; Reparatur im Außenposten |
| Begegnungen | nur Schiffskämpfe sind ein eigener Kampftyp; sonst eigene Karten mit linearen Wegen; Ruinen im Slice nur angedeutet; Armee = mehrere Kämpfe hintereinander |
| Areale | Story-Areale linear, die drei bestehenden Areale werden optionale Exploration |
| Flucht wilder ARCs | **Komplett aus dem Konzept gestrichen** (Spiel, Simulator, Code). Wilde ARCs kämpfen bis zum Ende |
| Akt-Karte (K19) | Vorschlag angenommen: Karte je Planet/Akt mit Missionsknoten, Story-Areale linear, die drei bestehenden Areale als optionale Exploration, freier Flug nach der Schiffsreparatur im Außenposten |

## 5.12.2026 – Balancing nach Messung

Zahlen dazu in `messungen.md`. Die aktuellen Werte stehen in den Werteblättern und in game-design.md.

| Änderung | Warum |
|---|---|
| Schild-Regeneration: Verzögerung 400 → **800 ÷ Recovery** s, Rate 6 % → **3 %** der max. SP × Recovery ÷ 100 je s | Assault-Schilde waren zwischen zwei Treffern langsamer Waffen wieder voll (Patt-Kämpfe) |
| Schadensfaktor **×1,2** für alle Waffen und Fähigkeiten | Kämpfe dauerten deutlich länger als der Maßstab |
| Chlora: Reparatur 100 → **60**, Photosynthese ×2 → **×1,5** | Supports stellten mehr her, als der stärkste DPS Schaden machte |
| Trombus: Schildgabe 120 → **70**, Abdichten 300 → **180** | wie oben |
| Kingx: Schaden 20 → **25** (Integrität unverändert) | Wunsch des Nutzers |
| Kaliber, Flare, Molok bewusst nicht angepasst | Nutzer will es im Spiel sehen (Stand 7.12.: Balancing macht der Nutzer selbst) |
| Seitengleichheit der Simulation (Tech-Doc 3) | Im Spiegelkampf gewann Seite B 12 von 15 |

## 7.12.2026 – Docs aufgeteilt (Review C2)

Spezifikation (game-design.md, tech-and-style.md, Werteblätter, glossar.md, story.md) enthält nur den aktuellen Stand; Messprotokolle stehen in `messungen.md`, datierte Änderungen mit Begründung hier. Die größtenteils entschiedene Klärungsliste zu Treffern und Stapeln liegt in `archiv/` (offen dort nur Terra und Upgrade-System, beide auch in game-design.md vermerkt).

## 7.12.2026 – Areal nach dem Handy-Test

| Punkt | Entscheidung | Warum |
|---|---|---|
| Wege im Areal | Reviere sperren den Weg nicht mehr; überall hin tippen, mit Tempo zwischen Rudeln durchschlängeln | Manche Stellen waren nicht antippbar; Geschick soll sich lohnen |
| Kontakt mit Rudel | Sofort Kampf, kein Abdrehen (nur bei Schiffen), kein Zwischenmenü | Rudel sollen eine echte Gefahr sein |
| Kampfgröße | = Rudelgröße (höchstens 5); Kämpfer werden in der Aufstellung aus dem Aufgebot gestellt (Ziehen oder Antippen) | ein Schritt statt zwei, Auswahl direkt auf dem Feld |
| Performance | läuft auf dem Nothing Phone 2a flüssig (Kampf und Areal) | Messung des Nutzers |

## 7.12.2026 – Lebensleiste nach Skizze (ENTWURF)

| Entscheidung | Begründung |
|---|---|
| Eine Integritätsleiste mit fester Länge: HP links (Spieler blau, Gegner rot), Schild rechts (immer hellblau), Anteile im Verhältnis von HP zu SP | Schild und Leben auf einen Blick vergleichbar; die Zuordnung zum Team reicht über die HP-Farbe |
| HP-Striche zeigen die absolute Lebensmenge | Leiste ist für alle ARCs gleich lang, die Striche unterscheiden Tank und DPS |
| Overshield als sich füllender Rahmen um die Schild-Leiste; bei leerem Schild verschwindet der Rahmen | Overshield klar vom normalen Schild getrennt, ohne die Leiste zu verlängern |
| Status-Symbole oben auf der HP-Leiste, „!“ für alle Kontrolleffekte, Elemente nebeneinander | eine feste Stelle für alle Zustände |

## 7.12.2026 – ARCs in voller Größe

| Entscheidung | Begründung |
|---|---|
| ARCs im Kampf in voller Größe (vorher ×0,72), Kollision ×1,5 | ARCs waren auf dem Handy nicht zu erkennen (Kingx, Backline); Kollision etwas größer als das Modell, damit sich Schulterplatten nicht überschneiden (Nutzer) |
| Aufstellungsfeld 1,5 Felder statt 1; „1 Feld“ bleibt die Längeneinheit | Reichweiten und Tempo bleiben unverändert (keine Balancing-Werte geändert); nur die Aufstellung braucht mehr Platz |
| Wirkradien (Stanzschlag, Auren, Turbo, Puls-Ladung, Schutzwall) zählen ab dem Körperrand des Verursachers | sonst hätten größere Körper die Flächen faktisch verkleinert (Stanzschlag traf den Nahkampfgegner nicht mehr) – vom Nutzer bestätigt |
| Arena für Rudelkämpfe 13 Felder (Simulator 12/13/14/16) | Platz für die größeren Aufstellungsfelder |
| Kamera: im Kampf enger (0,9 Rand, mind. 4,5 Felder), in der Aufstellung beide Aufstellungsbereiche statt der ganzen Arena | ARCs gut erkennbar |
| Lebensleiste nach Skizze im Spiel, 1 Strich je 250 HP (erst 25, Nutzer meinte 250), Gegner-HP rot | Wunsch des Nutzers |
| Aufstellung 5/4/5 Felder statt 7/6/7; Spielstand-Version 2 mit Migration (Spalten rücken nach innen) | es stehen höchstens 5 ARCs; schmalere Zone = Kamera näher in der Aufstellung |

## 7.12.2026 – Terra

| Entscheidung | Begründung |
|---|---|
| Terra wird das Burst-Element: Stapel, bei 3 Stapeln Beben (% vom max. Leben) plus Erschütterung (bricht den Angriff ab); Kombo-Fähigkeiten legen alle Stapel auf einmal an | Kontrolle gehört schon Frost; ein Burst-Schaden fehlt bisher, die Erschütterung gibt Pseudo-Kontrolle (Nutzer) |
| Erschütterung ist kein eigener Status mehr, sondern Teil des Bebens | ein Werkzeug, eine Stelle |
| Verworfen: Verankern (Position festhalten), Geröll (Bodenzone) | Verankern ist zu nah an Frost; Geröll braucht ein neues System (Feature-Freeze) |
| Werte: 3 Stapel, 8 % max. Leben immer direkt aufs Leben, Erschütterung bricht alles ab (Schlag, Strahl, Fähigkeit, Sprung), danach 5 s immun | Nutzer |
| Terra wird **jetzt schon** in der Simulation umgesetzt (Ausnahme vom Feature-Freeze, Wunsch des Nutzers); noch kein ARC trägt Terra | Element ist fertig, wenn die Fähigkeiten überarbeitet werden |

## 7.12.2026 – Verschieben und Verdrängen

| Entscheidung | Begründung |
|---|---|
| Verdrängen (Kollision) ist kein Verschieben: kein Anspringen, keine Neubewertung, kein Abbruch | nur gezielte Effekte (Ziehen, Stoßen) sollen Synergien wie Kingx auslösen (Nutzer) |
| Elektrozaun macht **keinen Schaden** mehr, er ist nur Begrenzung | Zaunschaden war unerwartet und nicht lesbar (Nutzer) |
| Wird ein ARC **gegen den Zaun** oder **auf einen anderen ARC** verschoben, ist er **Gebrochen** (Rüstung 0, 4 s, beide Seiten) | belohnt gezieltes Verschieben statt passiven Randschadens (Nutzer). Umgesetzt nur Rüstung 0 + Erneuern; Korrosion gibt es im Code noch nicht |

## 8.12.2026 – Reihenfolge: Identitäten vor Werten vor Upgrade-System

| Entscheidung | Begründung |
|---|---|
| Erst jeden ARC **einzeln** auf seine Identität durchgehen, dann die Excel-Werte füllen, erst danach das Upgrade-System | Die Werte sollen zur Identität passen (z. B. Sniper: langsam, harter Treffer, dafür unbeweglich und zerbrechlich); die Identitäten bestimmen, wohin ein Upgrade-System einen ARC weiter spezialisieren kann (Nutzer) |
| Kingx wird **Follow-up-Frontliner**: springt auf vom eigenen Team verschobene Gegner, dort Schaden (mit Selbstschaden und Sustain) **oder** Verwundbarkeit (mit weniger Schaden) [ENTWURF] | eigene Rolle statt reiner Blutrausch-Nahkämpfer; nie beides voll, weil das schwer einzuschätzen wäre (Nutzer) |

## 8.12.2026 – Kingx: Waffen, Anspringen, Stoßen

| Entscheidung | Begründung |
|---|---|
| Kingx wählt über die **Waffe**: Trennschleifer (Schaden) oder Poliermaschine (Verwundbar, erste Variante, früh erreichbar, schon bei Factory 10) | klare Builds; Waffenvarianten gibt es schon, kein neues System (Nutzer) |
| Beide Waffen **Attackpuls 3**; Trennschleifer: Drehangriff (stärker bei Serie auf dasselbe Ziel); Poliermaschine: Rundumschlag mit Verwundbar | belohnt: Gegner in die Backline stoßen, Kingx springt hinterher, trifft mehrere (Nutzer) |
| Selbstschaden **einmal je Anspringen**; Überdrehen und sein Selbstschaden entfallen | einfach zu lesen und zu balancen |
| Moloks Stanzschlag **stößt das Hauptziel 1 Feld** nach hinten | Tendril allein reicht als Quelle nicht und zieht eher heran; Molok + Kingx als Frontline (Nutzer) |
| Leitlinie: Alle Kombinationen sollen funktionieren, manche passen bewusst besser (Stoßen > Ziehen für Kingx); Fraktionen dürfen begünstigen, die Wahl bleibt frei | Nutzer |
| Vorschlag [ENTWURF]: Kill-Beteiligung = Treffer/Status in den letzten 3 s oder ≥ 25 % max. Integrität | belohnt auch, wer weggestoßen wurde und das Ziel wechseln musste (Nutzer: Zeit + Schadensschwelle) |
| Idee [ENTWURF]: Terra-Erschütterung stößt ½ Feld vom Auslöser weg | weitere Stoß-Quelle (Nutzer) |
| **[OFFEN]** weitere Quellen für Ziehen und Stoßen | mehr Quellen gewünscht, wer sie bekommt, ist noch offen |
| Blutrausch bleibt; Drehangriff-Serie **je Ziel**; Selbstschaden hängt am Anspringen (beide Waffen); Poliermaschine: Reparatur je getroffenem Gegner beim Rundumschlag | Selbstschaden je Sprung treibt in den Blutrausch; Serie je Ziel passt zum ständigen Zielwechsel; jede Variante hat ihren eigenen Sustain (Nutzer) |

## 9.12.2026 – ARC-Passive; Molok: Stoßen oder Provozieren

| Entscheidung | Begründung |
|---|---|
| Jeder ARC hat **Typ-Passive + eigene ARC-Passive + zwei Waffen mit je eigener aktiver Fähigkeit** | Typ-Passive gilt für alle Fraktionen; die persönliche Identität soll am ARC hängen, nicht an einer Waffe (Nutzer) |
| Kingx' Anspringen (samt Selbstschaden) ist seine **ARC-Passive**, kein Waffenmerkmal | Nutzer |
| Drehangriff-Serie: nur Drehangriffe bauen sie auf | Nutzer |
| Tutorial vorerst weiter Molok **oder** Kingx | später neu ansehen (Nutzer) |
| Molok: Stanzschlag = Einzelschlag mit Stoß 1–1,5 Felder, ohne Fläche und Provokation; Variante: Rundum-Schaden + Provokation; Verhärtung bleibt | klare Wahl Stoßen ↔ Provozieren statt beides in einer Fähigkeit; löst den Konflikt „gestoßenes Ziel läuft provoziert zurück“ (Nutzer) |
| Lastverteilung: je Verhärtungs-Stapel mehr kinetischer Schaden für Molok und den nächsten Verbündeten (≤ 3 Felder), max. +25 %, für Angriffe und Fähigkeiten; Weitergabe des abgefangenen Schadens verworfen | aggressiver als reine Schutzwirkung (Nutzer) |
| Moloks Waffenvariante: **Abrissbirne** (Rüttelplatte verworfen) | klingt nach Waffe (Nutzer) |
| **Factory 10 baut auf kinetischen Schaden** | Fraktionsidentität, Synergie mit Lastverteilung (Nutzer); Konflikt mit Hysterio (Energie) offen |
| Hysterio bleibt Energie (Ausnahme in Factory 10) | Lancer macht Schaden über die Fähigkeit, das ist nach 4.1 ein Energie-Bild; ein Laser liest sich immer als Energie; F10 behält eine Antwort auf hohe Rüstung (Nutzer) |
| Tendril: ARC-Passive **Festhalten** (mit einer Fähigkeit getroffene Gegner sammeln 3 s keinen Puls); Variante **Dornenpeitsche** (alle Gegner in 3 Feldern, Verwundbar) | Tendril bekommt eine Antwort auf Fernkampf-/Fähigkeiten-Squads; Peitsche passt zum Tentakel-Look (Nutzer) |
| Tendril: Dornenpeitsche ohne Provokation | Rankenhaken bindet, Peitsche markiert (Nutzer) |
| Baobab: Waffe heißt **Blattschild** (statt Schildstoß); ARC-Passive **Wurzelnetz** (Normalangriffe auf Verbündete im Radius gehen auf ihn); Wurzeln schlagen: Provokation 1,5, Blockhaltung, 50 % Schaden speichern → Omnireparatur; Timepuls 10 s, startet erst nach der Animation; Variante **Dornenschild** wirft gespeicherten Schaden zurück | „Schildstoß“ klang nach Stoßen; Baobab soll der ultimative Backline-Schützer sein (Nutzer) |
| **Timepuls** beginnt bei allen ARCs erst **nach dem Ende der Fähigkeit** (vorher lief er während der Animation weiter) | Nutzer |
| Wurzelnetz nur **während der Waffenfähigkeit**, Radius 3 Felder, gegen Baobabs Abwehr; Wurzeln schlagen ohne die alten Werte, Provokation für die ganze Dauer; Dornenschild: 50 % zurück an jeden Angreifer, auch umgeleitete, mit Blockhaltung | Nutzer |
| Baobab: Schutzwall bleibt | Nutzer |
| Kaliber: ARC-Passive **Heckenschütze** (je 2 s Stillstand ein Stapel, max. 3, je +10 % kinetischer Schaden und +10 Attackspeed); Bolzengewehr behält Präzisionsschuss; Variante **Repetiergewehr** (kinetisch, mehr Attackspeed, Attackpuls 6, je ein Schuss auf jedes Ziel in Reichweite) ersetzt den Blaster | Sniper soll stehen bleiben wollen; Aufstellung bekommt Sinn; Factory 10 bleibt kinetisch (Nutzer) |
| Kaliber: Bewegung (auch Verschieben durch Gegner) löscht alle Heckenschütze-Stapel; Streufeuer: Zielerfassung je Salvenschuss | Nutzer |
| Hysterio: ARC-Passive **Aufschneiden** (Korrosion je Fähigkeits-Tick); Dauerschnitt geht durch alle bis zum Arenarand; Variante **Plasmabrenner** (Kegel, begrenzte Reichweite, Brennfächer) | Energie-ARC öffnet Rüstung für das kinetische F10-Squad; Korrosion ist an keinen Typ gebunden (Nutzer) |
| Zenith: ARC-Passive **Glutkern** (voll aufgeheizt = doppelte Feuer-Belastung) | Solaris-Teamwork mit Flare (Nutzer) |
| Zenith: Variante **Brennglas** (Aufheizen bleibt beim Zielwechsel, Sonnenschlag entlädt es auf das schwächste Ziel) | Burst-Gegenstück zum Dauerfeuer (Nutzer) |
| Flare: ARC-Passive +40 Elementarbelastung je Fähigkeitstreffer; Lichtbogenwerfer mit **Elektro** (100 Belastung), Variante mit **Terra** (100 Belastung); beide Attackpuls 4 | Fähigkeit frisst sich durch die Reihen und erzeugt Status, die die Leitung verlängern (Nutzer) |
| Flare: 100 Belastung nur auf dem ersten Ziel; Namen Aufladung und Erdungsstab | Nutzer |
| Supports auf zwei Typen zusammenfassen: erhaltend (eine Typ-Passive) und verstärkend (eine Typ-Passive); Recycler und Breaker vorerst außen vor | weniger Typen, Unterschiede über ARC-Passive und Waffen (Nutzer) |
| Typ-Passive der Sustainer soll allgemein sein; Triage/Überschuss/Nachsorge sind Ideen für ARC-Passiven | Typ-Passiven zu speziell sonst; eine periodische Heilung würde die Heil-Fähigkeiten nur verdoppeln (Nutzer) |
| Typ **Sustainer**, Passive **Feldversorgung** (Angriffe heilen Verbündete um 50 % des Rohschadens, mit den Regeln in game-design 6) | allgemein, lesbar, Sustainer sind zwischen den Fähigkeiten nie untätig (Nutzer) |

## 10.12.2026 – Trombus: Energie, Schild nach Bedarf

| Entscheidung | Begründung |
|---|---|
| Feldversorgung: **Schadensart der Waffe entscheidet**, kinetisch → Reparatur (Leben), Energie → Schildgabe | keine Sonderregel je ARC nötig (Nutzer) |
| Trombus bekommt eine **Energiewaffe** (zweite Ausnahme in Factory 10 neben Hysterio) | damit seine Heilschüsse Schild geben (Nutzer) |
| Trombus: Signaturwaffe-Fähigkeit = großer Schild auf ein Ziel; Variante = kleiner Schild auf alle um ihn herum + 4 s mehr Lauftempo; Plattennieter (Rüstung) verworfen | Nutzer |
| Trombus: ARC-Passive **Schild nach Bedarf** neu: Schildgaben stärker bei Zielen unter 50 % Integrität (bis +50 % bei 0 %, Platzhalter) | Nutzer |
| Integrität = Leben + Schild zusammen in %; Abdichten behält +20 Shieldgate und wählt die geringste Integrität | Nutzer |
| Trombus' Waffen: **Photonenpistole** (Einzelziel-Schild) und **Phasenschweißer** (Flächen-Schild, Fähigkeit **Funkenschirm**) | Nutzer |
| Chlora bekommt eine **kinetische Waffe** (repariert Leben); Details beim Durchgang von Chlora | sonst repariert kein Sustainer Leben (Nutzer) |

## 10.12.2026 – Chlora: kinetische Blütenwaffen

| Entscheidung | Begründung |
|---|---|
| Chlora: ARC-Passive **Dreiblatt** (jede dritte Heilung wirkt doppelt) | Nutzer |
| Beide Waffen kinetisch (Heilschüsse = Leben), Reichweite 2, Blütenwaffen | Nutzer |
| Signaturwaffe: Fähigkeit Regeneration in der Fläche (viel Reparatur über Zeit); Variante: Burst-Heilung in der Fläche (relativ etwas weniger) | Wahl stetig ↔ sofort (Nutzer) |
| Namen: **Samenschleuder** (Aussaat) und **Kapselwerfer** (Aufplatzen) | kinetisch klingende Blütenwaffen (Nutzer) |
| ARC-Passive zählt **nur Fähigkeiten** (jede dritte wirkt doppelt, bei Flächen auf alle); Puls **Timepuls 5 s**; Reichweite 2 mit Schwäche Flächenschaden | Nutzer |

## 10.12.2026 – Typ Enhancer, Teamgeist

| Entscheidung | Begründung |
|---|---|
| Verstärkender Support-Typ heißt **Enhancer** (Rotor, Bloom) | Nutzer |
| Typ-Passive **Teamgeist:** Buffs an andere erhält er zu 50 % selbst; bei Buffs, die er sich ohnehin gibt, stapelt sich der Anteil (30 % → 45 %) | allgemein, gilt für Attackspeed wie Puls (Nutzer) |
| Rotor und Bloom: bisherige Typ-Passiven werden ihre **ARC-Passiven** (Aura +Attackspeed; Puls-Ladung) | Nutzer |
| **Verwundbar stapelt:** +10 % erlittener Schaden je Stapel, max. 5; gilt für alle Quellen | mehrere Verwundbar-Quellen ergänzen sich (Nutzer) |
| Rotor: **Schwungrad** (Nahkampf, kinetisch, Einzelschlag + 1 Stapel Verwundbar) und **Klingenrad** (Nahkampf, kinetisch, Rundumdrehung mit Leakage); Schnellnagler und Turbo ersetzt | Nutzer |
| Teamgeist: 50 % **einmal**, nicht je gebufftem Verbündeten | sonst sofort am Deckel (Nutzer) |
| Rotor: Attackpuls 6 für beide Waffen; Fähigkeiten **Zentrifugalschlag** und **Verwundumschlag** | Nutzer |
| Bloom: Pollenwerfer bleibt, Timepuls 10 s, Fähigkeit **Verwelken** (Schaden + 50 % Puls weg, aufgerundet); Variante **Knollenmörser**, Timepuls 10 s, **Pulsieren** (Team +50 % Puls, 5 s +50 % Power) | Nutzer |

## 10.12.2026 – Battleframes verworfen

| Entscheidung | Begründung |
|---|---|
| **Keine Battleframes** mehr: jeder ARC bekommt die Werte, die zu ihm passen | Nutzer |
| Material ist immer das der Fraktion (Factory 10 Legierung/Stahl, Solaris Holz/Pflanze) | Nutzer |
| Individuelle Anpassung kommt über das **Upgrade-System** | Nutzer |
| Offen: Baupläne/Recyceln, mehrfacher Besitz, Resonanzbonus, Morpher-Idee, Code (`frames.ts`), Galerie, Simulator | Folgen des Wegfalls |

## 11.12.2026 – Bloom, Rotor, Folgen ohne Battleframes

| Entscheidung | Begründung |
|---|---|
| Pulsieren: Radius 5 Felder, nicht auf Bloom selbst (er erhält nur den Teamgeist-Anteil); +50 % Power additiv zum Power-Faktor | Nutzer |
| Rotor bekommt Frontliner-Support-Verhalten | Nahkampfwaffen (Nutzer) |
| **Fang liefert Baupläne** für noch nicht gebaute ARCs; Rebond erhöht die Chance für den abgeschalteten ARC; **bauen** macht den ARC einsetzbar und upgradebar; **jeden ARC nur einmal besitzen**; Wrack, Reparieren und Umbau entfallen | ohne Battleframes kein Grund für Mehrfachbesitz (Nutzer) |
| Recyceln liefert Ressourcen für Upgrade-System und Freischaltung der Waffenvariante | Nutzer |
| Material und Farbe je Fraktion: F10 Fabrikstahl + schwarz-gelbe Absperrbanner; Solaris Chlorophyll-Grün + Blumen; Ferronova schwarzer Obsidian + Rot; Iskaria Diamantstahl hellblau–weiß + dunkelblauer Saphir | Nutzer |
| Resonanzbonus verworfen; Morpher (Specialist) wechselt die Spielweise über die Waffenvariante | Nutzer |
| Code-Anpassungen erst, wenn alles konzeptionell besprochen ist; dann Schritt für Schritt | Nutzer |
| Doppelter Fang: Bauplan wird direkt beim Fang in einer Animation in Ressourcen aufgeteilt | kein Item-Ballast, jeder Fang bringt etwas (Nutzer) |
| Waffen frei wechselbar; Upgrades bleiben an der Waffe, der Charger sitzt am ARC | Nutzer |
| Story-Freischaltung: Akt 1 Fangen (inkl. Bauen), Akt 2 Waffen-Upgrades, Akt 3 Charger | löst Konflikt K5 (Nutzer) |
| **Charger = Elementar-Anpassung** (am ARC, Ferronova); **Ascension** bei Iskaria; vorerst keine Upgrades direkt am ARC | Nutzer |
| **Exploration-Areal Absturzstelle:** mit dem Story-Knoten Absturzstelle freigeschaltet; die übrigen F10-ARCs des Frachters laufen dort wild herum und sind fangbar | Molok-Kingx-Kombi u. Ä. schon in Akt 1 möglich, nicht erst bei Factory 10 (Nutzer) |
| Exploration Absturzstelle öffnet erst nach dem Außenposten (Hinweis der Solaris); eigener Exploration-Knoten neben dem Story-Knoten; alle F10-ARCs inkl. Rotor | Nutzer |
| **Grundwerte je ARC** (Integrität, Schild-Anteil, Rüstung, Recovery, Tempo, Power) festgelegt; F10 eher Leben/Rüstung, Solaris eher Schild; Supports etwa halb und halb; Tabellen in den Werteblättern, Excel-Blatt „ARCs je ARC“ | ersetzt die Battleframes (Nutzer) |
| Debuffer (jetzt Suppressor): beides kombinieren, bestehende ARCs bekommen Blockade-Werkzeuge und es kommen höchstens 2 neue ARCs dazu (Feature-Freeze) | Sustainer sollen das Balancing nicht dominieren (Nutzer) |
| Bloom: Verwelken legt zusätzlich 4 s Reparaturblockade an | Debuff-Werkzeug ohne neuen ARC (Nutzer) |
| Neuer Support-Typ **Debuffer** (Arbeitsname), Typ-Passive **Nachwirkung** (Debuff springt nur beim **Tod** des Ziels mit halber Restdauer weiter) | Nutzer |
| Zwei neue ARCs: **Saboto** (F10; Sperrnieter/Lockout, Störsender) und **Distolio** (Solaris; Saugdorn/Befall, Sporenwolke); Factory 10 und Solaris je 7 ARCs | höchstens 2 neue ARCs wegen Feature-Freeze (Nutzer) |
| Distolio: ARC-Passive **Distelknospe** (läuft ein Debuff aus oder springt weiter, platzt kurz danach eine Knospe: Schaden + 40 Terra-Belastung) | Dornen-Richtung, Synergie mit Nachwirkung und Flare/Terra (Nutzer) |
| Nachwirkung: Es springen **alle Debuffs, die ein Suppressor angelegt hat**, aber keine Debuffs von ARCs anderer Typen | Nutzer |
| Typ-Name **Suppressor** (statt Arbeitsname „Debuffer“) | Gegenstück zum Enhancer, passt zu beiden Fraktionen (Nutzer) |
| Saboto: Lockout Attackpuls 5, Störsender Timepuls 8 s mit Fähigkeit **Funkstille**, Kurzschluss −30 % Ladetempo, Grundwerte 1600/30 %/25/90/110/×1,00, Verhalten: hintere Reihe, Ziel bevorzugt der zuletzt reparierte Gegner; Modell Techniker-Bot mit Antenne | Vorschläge abgenommen (Nutzer) |
| Distolio: Befall Attackpuls 5, Sporenwolke Timepuls 8 s mit Fähigkeit **Mehltau** (Radius 2, Buffs entfernen), Distelknospe bleibt am Boden, platzt nach 1,5 s in Radius 1; Grundwerte 1550/50 %/15/150/115/×1,00; Verhalten: hintere Reihe, Ziel bevorzugt der Gegner mit dem meisten Schild; Modell Distel-Bot mit violetten Blüten | Vorschläge abgenommen (Nutzer) |
| Neue Mechanik **Buffs entfernen:** einmalig alle zeitlich begrenzten Buffs; Auren, Passiven und Schild bleiben | Vorschlag abgenommen (Nutzer) |
| R8: Regel **Kill-Beteiligung** bestätigt (letzte 3 s getroffen oder Status angelegt, oder ≥ 25 % max. Integrität Schaden; Werte Platzhalter) | (a) belohnt Kingx im Getümmel, (b) hilft in langen Duellen (Nutzer) |
| S9: Festhalten reicht als Abgrenzung zum Disruptor; vier Puls-Effekte (Festhalten, Kurzschluss, Verwelken, Puls-Störung) mit Zusammenspiel-Regel (Stillstand schlägt Verlangsamen, Verwelken immer sofort); Dornenpeitsche bleibt bei 3 s, im Simulator prüfen | Nutzer |

## 11.12.2026 – Art-Form Akt 1: Mutterschiffe, Exploration, Akt-Karte

| Entscheidung | Begründung |
|---|---|
| Exploration-Areale sind **runde, schwebende Inseln**: Einstieg am äußeren Ring, nach innen schwerer (ersetzt Zonen von unten nach oben, game-design 3.1) | Wunsch des Nutzers; Spirale durch die Pässe gibt echte Wegwahl |
| Pässe **3 / 2 / 1** von außen nach innen | Rand offen, Kern ein einziger Zugang |
| **Abschnitte** je Ringstück aus vorhandenen Bausteinen, nie zwei gleiche nebeneinander; Kern-Typ je Areal; freie Plätze für spätere Events, Strukturen, Freundschafts-/Rogue-Kämpfe und Rätsel | jede Exploration anders, ohne neues System (Feature-Freeze) |
| Weiche Übergänge, Insel groß gegen das Schiff, spitze Berge im Boden | Rückmeldung des Nutzers zu den 3D-Entwürfen |
| Mutterschiff des Monarc („Kiel“), drei Solaris- und drei Rogue-Mutterschiffe als parametrische 3D-Modelle aus dem ARC-Baukasten (`src/render/ships`) | Stil wie die ARCs; Entwürfe im Design-Canvas abgenommen |
| Rogue in Akt 1: **Harpunier** = Schiffskampf auf dem Weg nach Hegrakolios, **Söldnerträger** = nur gesehen, Hinweis auf das Syndikat, **Schrottkutter** = Kulisse | passt zur Skizze (Akt 1, Punkte 5 und 6) |
| Akt-Karte Solaria von unten (Absturz) nach oben (Höhle), Exploration-Zugänge seitlich, offen ab dem Außenposten | Lage der Zugänge vom Nutzer bestätigt |
| Alle Namen (Schiffe, Abschnitte, Orte) sind **Arbeitstitel**; Spieltexte englisch | Nutzer |
| Der Spielcode nutzt vorerst weiter die alten Areal-Karten und Modelle; die neuen liegen als Generatoren und Viewer bereit | Umsetzung im Spiel später (Nutzer) |

## 12.12.2026 – Umsetzung im Code: neuer ARC-Aufbau, Bauplan statt Wrack

Auftrag des Nutzers: „Setze bitte alles neue erstmal um. Anpassungen nehme ich dann später vor. Balancing und Upgrade-System kommen auch danach erst.“ Der Code entspricht jetzt dem Konzeptstand vom 11.12.2026. **Alle Zahlen, die die Werteblätter offen lassen, sind Platzhalter (PH)** und im Code mit „PH“ markiert; das Balancing macht der Nutzer (Excel, siehe unten).

**Umgesetzt**

| Bereich | Stand im Code |
|---|---|
| ARC-Aufbau | Typ-Passive + ARC-Passive + Signaturwaffe und Waffenvariante mit je eigener Fähigkeit (`src/sim/defs.ts`, `src/data/factory10.ts`, `src/data/solaris.ts`); Grundwerte je ARC (`stats`), **Battleframes entfernt** |
| ARCs | alle 14 (je Fraktion 7), inkl. **Saboto** und **Distolio**; Typen Sustainer, Enhancer, Suppressor |
| Mechaniken | Feldversorgung, Teamgeist, Nachwirkung; Verwundbar stapelt; Korrosion → Gebrochen; Leakage; EMP; Reparaturblockade; Overload; Erschütterung (½ Feld Stoß); Buffs entfernen; Festhalten; Kurzschluss; Verwelken; Kill-Beteiligung; Wurzelnetz; Distelknospe; Aussaat-Flächen; einheitliches Puls-Modell |
| Meta | Fang liefert **Bauplan**; **Bauen** (Sammlung); jeden ARC nur einmal; doppelter Bauplan wird **direkt recycelt** (Ressourcen); Waffenvariante mit Ressourcen **freischalten**, danach frei wählen (Sammlung → Details) |
| Spielstand | Version 3; Migration: je ARC bleibt der erste Eintrag (Signaturwaffe), Doppelte verlassen Squads/Einsatz, Wracks und Baupläne noch nicht gebauter ARCs werden zu Bauplänen, der Rest verfällt |
| Werkzeuge | Kampfsimulator: Schalter **Waffe** (Signatur/Variante/Gemischt) statt Battleframe; Galerie ohne Battleframe-Schalter; `npm run balance` prüft Waffen statt Battleframes; Excel neu aufgebaut (`docs/balancing/arc-werte-2026-12-12.xlsx`: ein Blatt je ARC-Grundwerte, Typ- und ARC-Passive, beide Waffen, beide Fähigkeiten mit allen Parametern) |
| Modelle | Saboto und Distolio haben **Platzhalter-Modelle** (Körper von Trombus bzw. Chlora), eigene Modelle aus dem Designsystem folgen (erledigt 14.12.2026, siehe unten) |

**Auslegungen bei der Umsetzung** (wo die Docs nichts sagen; jederzeit änderbar, bitte prüfen)

| Auslegung | Grund |
|---|---|
| Heilschüsse (Feldversorgung) gehen nie auf den Sustainer selbst; Ziel: Verbündeter in Waffenreichweite, dem mindestens die Heilmenge fehlt, bei mehreren der mit der geringsten Integrität in %; sonst normaler Angriff | „Feldversorgung“ = andere versorgen; kein Verschwenden |
| Phasenschweißer greift normal mit kleiner Fläche an (Radius 1 Feld) | Werteblatt: „Flächen-Schildwaffe“ |
| Funkenschirm schließt Trombus selbst ein | Werteblatt fragt „Trombus selbst eingeschlossen?“; einfacher lesbar |
| Dornenschild-Rückschaden zählt als Statusschaden („reflect“), nicht als Treffer | löst so keine Treffereffekte aus (keine Endlosschleifen) |
| Treffer der Distelknospe zählen als Treffer | sie ist ein Angriff mit Schaden + Terra |
| Streufeuer-Schüsse laden keinen Puls | sonst lädt die Fähigkeit sich selbst nach |
| Kurzschluss wirkt auf jede Reparaturblockade am Ziel, solange ein gegnerischer Saboto lebt | Blockaden von Bloom und Saboto wirken zusammen |
| Flares Normalangriffe tragen keine Elementarbelastung (nur die Fähigkeit) | Werteblatt nennt nur die Fähigkeit |
| Wilde Rudel tragen immer die Signaturwaffe | game-design 3.2: „ob wilde Rudel mit Waffenvariante auftreten“ ist [OFFEN] |
| Normaler Fangwurf zieht zufällig aus dem Rudel; ist der ARC schon gebaut oder sein Bauplan schon da, wird er direkt recycelt | jeder Fang bringt etwas (3.2) |
| Kosten PH: Bauen 30 Schrott + 10 Erz + 10 Fraktionsressource; Recyceln bringt 16 Schrott + 6 Fraktionsressource; Variante freischalten 20 Schrott + 8 Fraktionsressource | Kosten [OFFEN]; Variante „früh und günstig“ (Glossar) |
| Verschieben (Stoß, Zug, Erschütterung) wird erst ausgewertet, wenn alle Verschiebungen eines Kampfschritts feststehen: dann Gebrochen und Anspringen (auf den nächsten verschobenen Gegner in Reichweite) | sonst hätte eine Seite einen Reihenfolge-Vorteil (Spiegelkampf-Test) |

**Befunde der Balance-Prüfung** (`npm run balance -- --quick`, nur zur Info, nichts geändert): Kaliber 78 % Siegquote (Ø DPS 46 %), Flare 17 %; Molok dominiert Kingx und Tendril; Bloom-Variante (Knollenmörser) dominiert die Signaturwaffe. Erdungsstab (Terra) erreicht allein kaum ein Beben (1 Stapel je Fähigkeit, Stapel halten 4 s). Das sind Werte-Fragen für den Excel-Durchgang.

## 13.12.2026 – Mutterschiffe im Spiel

| Entscheidung | Begründung |
|---|---|
| Terrain: das Schiff des Spielers ist jetzt das **Kiel**-Modell (Kartenstufe), Seitenring auf dem Boden statt Schatten | Modelle aus dem Design-Canvas ins Spiel (Nutzer: „setze beides um, zuerst die Mutterschiffe“) |
| Kiel im Spiel im Zustand **geflickt** (nach dem Außenposten); die Zustände angedockt/Bruchlandung kommen mit den Story-Szenen | das Spiel spielt zurzeit im freien Flug nach dem Außenposten |
| Kulisse im Terrain: **Samenschoter** kreuzt in jedem Areal, **Schrottkutter** in etwa jedem zweiten (aus dem Seed); keine Wechselwirkung | game-design 4.2: Samenschoter kreuzt in Exploration-Arealen, Schrottkutter im Slice nur Kulisse |
| Schiff-Tab: Standbild des Kiel (Hangar-Detailstufe), gerendert über den gemeinsamen Renderer, kein zweiter Grafikkontext | Review B7 |
| Kampf gegen ein Mutterschiff (Simulator „Mutterschiff“): der **Harpunier** schwebt hinter der Gegnerseite | einziger Schiffskampf in Akt 1 |
| Lichtsegler, Wurzelarche und Söldnerträger erscheinen noch nirgends im Spiel | gehören zu Story-Orten (Außenposten, Hegrakolios), die es im Spiel noch nicht gibt |

## 13.12.2026 – Insel-Areale im Spiel

Die runden Insel-Areale (game-design 3.1, 11.12.2026) ersetzen im Spiel das Rechteck 56 × 112. Alle Zahlen sind Platzhalter (PH).

| Entscheidung | Begründung |
|---|---|
| Der **Plan der Insel** (Umriss, Bergringe, Pässe 3 / 2 / 1, Abschnitte, Fluss, Einstieg, Kern-Typ) liegt jetzt in `src/meta/island.ts`, rein aus dem Seed; Darstellung (`src/render/areal3d/areal.js`) und Spiel (`src/meta/world.ts`) nutzen denselben Plan | eine Quelle für Bild und Wegsuche; Meta bleibt ohne Darstellung |
| Areal ↔ Insel-Bauplan: Lichtung → Kern **Baumkrone**, Wurzelhain → **Wrackfeld**, Sonnenfeld → **Kristallsenke** (Feld `layout` am Areal) | game-design 3.1 |
| Inselradius 100 Welt-Einheiten; das Kiel ist im Terrain gut 5 lang (Maßstab 0,55 wie in der Insel-Vorschau, vorher 0,38) | „Insel groß gegen Schiff und ARCs“ |
| **Pässe überall gleich breit: 12 Einheiten** (als Winkel je Ring verschieden; vorher in der Vorschau außen ~20 breit) | ein Wächter-Rudel deckt den Pass mit Sicht und Leine (5 + 2,2) ganz ab: „ohne Kontakt kommt man nicht vorbei“ |
| Pässe benachbarter Ringe mindestens 0,4 rad versetzt; ein Pass des ersten Rings rückt aus dem Fluss | „nie übereinander“, Spirale; ein Pass im Fluss wäre gesperrt |
| Unpassierbar: Klippenrand (3 Einheiten Saum), Bergringe außerhalb der Pässe (halbe Dicke 5,5), der Fluss (halbe Breite 2,7), das Kernstück (Radius 5) | game-design 3.1: Bergringe, Fluss [ENTWURF] nicht passierbar |
| Belegung je Areal: in jedem Pass ein **Wächter** (6), **umherstreifende** Rudel 4 / 3 / 3 (Rand / Mitte / Tiefe), **Kern-Rudel** zwischen Kern-Pass und Kernstück = 17 Rudel; Wächter zählen zur äußeren Zone des Rings | Pass-Wächter wie bisher; Zahl der Streifer aus der Insel-Vorschau |
| Funde: je Zone 4 (in Mitte und Tiefe der erste ein großer Cache) + **ein freier Platz** mit normalem Fund (gestrichelter Kreis), im Kern 2 | game-design 3.1: freie Plätze im Slice leer oder mit normalem Fund |
| **Abschnitte** bestimmen bisher Bild (Boden, Bewuchs) und die **Art der Funde** (Schrottsenke viel Schrott, Felsgarten viel Erz, Wurzelgeflecht/Sonnenfeld mehr Caches) | Bausteine wie Wurzelwände als Gassen, Fluss je Flussaue und die Nebenwege Flusstasche/Seitental sind **noch nicht** als Hindernisse umgesetzt (nur Deko); bitte entscheiden, ob das für den Slice nötig ist |
| Schiff fliegt **12** statt 9 Einheiten/s | die Insel ist rund fünfmal so groß wie das Rechteck |
| Kamera höher (42 / 20 statt 34 / 16) und je Areal vom Einstieg zur Inselmitte gedreht (Inneres oben im Bild) | Überblick auf der großen Insel; Einstieg kann an jedem Winkel liegen |
| ~~Insel im Spiel in Detailstufe 1~~ → **volle Detailstufe 0** (Nutzer: „sonst sieht man die coolen Modelle nicht“): die Insel wird **einmal je Areal gebaut und behalten** (auch über Kämpfe hinweg) und liegt in **Kacheln von 25 Einheiten**; gezeichnet wird nur, was im Bild ist. Auch die Kantenlinien der Rudel-ARCs werden außerhalb des Bildes ausgeblendet. Gemessen (Hochformat, Einstieg): etwa 100 000 Dreiecke und 130 Zeichenaufrufe im Bild statt etwa 300 000 für die ganze Insel; Bau beim Betreten etwa 1 s | Ziel Nothing Phone 2a ≥ 30 fps; auf dem Gerät mit `?debug` prüfen |
| Lichtsäule des Kerns steht über dem Kern-Rudel und erlischt, wenn es besiegt ist (ersetzt den alten Leuchtstab) | game-design 3.1 |
| **Spielstand v4:** besiegte Rudel und eingesammelte Funde je Areal werden zurückgesetzt (gehörten zum alten Gelände); befreite Kerne, Durchläufe und ein laufender Einsatz bleiben, das Schiff startet am Einstieg | Knoten-IDs passen nicht mehr zum neuen Gelände |
| Nebenbei behoben: Terrain-Kamera mit Nahebene 8 statt 0,1, sonst scheinen die Kantenlinien des Baukastens durch Felsen; Inselboden am Rand auf die Klippe gezogen (glatter Rand auch bei Stufe 1) | Darstellung |
| Insel-Vorschau (Design-Canvas): Beispiel-Rudel ohne Battleframes, Distolio im Vorrat | Battleframes verworfen (10.12.2026) |

## 13.12.2026 – Begegnungen mit wilden Rudeln als Daten

Nutzer: Begegnungen sollen später anpassbar sein, z. B. „Rotor findet man immer in der Nähe von Schrotthaufen, weil er Motoren liebt“, oder „an der Absturzstelle hauptsächlich F10-ARCs“.

| Entscheidung | Begründung |
|---|---|
| **Begegnungstabelle je Areal** in `src/data/encounters.ts` (Feld `encounters` am Areal): **Grundgewichte** je ARC plus **Ortsregeln** | Inhalte ohne Code ändern |
| Eine Regel hat `where` (Zonen, Abschnitte, Rolle Wächter/Streifer/Kern, **Nähe** zu Schrott, Erz, Cache, freiem Platz, Fluss, Pass, Kern, Einstieg mit Abstand), `weights` je ARC und `mode`: `add` (häufiger, Standard) oder `replace` (dort nur diese ARCs); passende Regeln wirken nacheinander | deckt beide Beispiele ab: Rotor bei Schrott (`near scrap`), Absturzstelle F10 (Grundgewichte des Areals) |
| Jede Regel trägt eine **Begründung in der Welt** (`note`) | „Alles muss unmissverständlich dokumentiert sein“ |
| Rudel bekommen ihre ARCs erst, wenn alle Funde liegen; Ziehung der Typen gewichtet ohne Zurücklegen, sonst wie bisher (1–3 Typen, etwa ein Drittel Monotyp, Größe aus dem Profil) | Regeln „in der Nähe von …“ brauchen die Umgebung |
| Stand: die drei Solaris-Areale mit ihren bisherigen Vorräten (alle Gewicht 1), **noch keine Regeln** | welche ARCs wo leben, ist Inhalt [ENTWURF] und wird vom Nutzer festgelegt |

## 13.12.2026 – Akt-Karte im Spiel, Exploration Absturzstelle

| Entscheidung | Begründung |
|---|---|
| Sternkarte → Solaris öffnet jetzt die **Akt-Karte Solaria** (3D, volle Detailstufe, Ziehen verschiebt, Knoten antippen); die bisherige Areal-Liste der Fraktion entfällt. Der Knopf **„Areale“** zeigt alle Exploration-Areale als Liste | story.md 7b (Akt-Karte, angenommen 7.12.2026); Liste für schnellen Zugriff |
| Antippen eines **Exploration-Zugangs**: Areal-Karte mit Stand, Rudelgrößen, vorkommenden ARCs und Einsatz/Fortsetzen; Antippen eines **Story-Knotens**: Name, Beschreibung, Stand | Exploration ist spielbar, Story-Missionen gibt es noch nicht |
| **Story-Stand vorerst fest „Außenposten erreicht“** (`STORY_PROGRESS` in `src/meta/act.ts`, PH), nicht im Spielstand | das Spiel spielt im freien Flug nach dem Außenposten (Schiff repariert, Fangen frei); kommt mit den Story-Missionen in den Spielstand |
| Aus einem Areal zurück geht es auf die **Akt-Karte** (dort lag der Zugang) | kürzester Weg zum nächsten Areal |
| Exploration-Zugang zeigt **gesperrt / offen / befreit** (befreit: leuchtender Ring) | Fortschritt auf der Karte ablesbar |
| **Exploration Absturzstelle** (`f10-crash`) im Spiel: offen ab dem Außenposten (`unlock: 'outpost'`), Fraktion Factory 10 (Beute, Caches), Insel-Bauplan `absturzstelle` mit viel Schrottsenke, Kern vorerst **Wrackfeld**; Größen 1–3 (Kern 3), Verschleiß wie Lichtung [alles PH] | story.md 7b [FEST: Prinzip]: übrige F10-ARCs des Frachters, alle inkl. Rotor, fangbar |
| Begegnungen Absturzstelle [PH]: alle sieben F10-ARCs (Gewicht 3, Rotor 1), dazu Tendril und Chlora (Gewicht 1) = „hauptsächlich F10“; **Rotor liebt Motoren**: +12 in bis 14 Einheiten um Schrott, +4 in der Schrottsenke. Gemessen über 100 Inseln: Rotor in 91 % der Inseln, etwa 2 Rotor-Rudel je Insel | Beispiele des Nutzers (13.12.2026) |
| **Ortsregeln sind Neigungen, keine Gesetze** (Nutzer, 13.12.2026): Rotor steht *häufiger* bei Schrott, darf aber überall vorkommen; nicht jeder Schrotthaufen hat einen Rotor. Darum Modus `add` (Gewicht erhöhen) statt fester Platzierung; `replace` nur, wo ein Ort wirklich nur bestimmte ARCs haben soll | Überraschung beim Erkunden bleibt, Orte haben trotzdem Charakter |
| Die Absturzstelle zählt nicht zur Kette der Solaris-Areale (Kern befreien schaltet dort nichts frei; +1 Hangar beim ersten Befreien gilt auch hier) | eigener Nebenknoten an der Absturzstelle |

## 13.12.2026 – Akt 1 komplett und erfüllend (Nutzer)

Nutzer: Der aktuelle Spielstart ist nicht erfüllend; Akt 1 soll fertig werden. Game Design ist eine Richtung, Änderungen des Nutzers gelten, auch gegen [FEST].

| Entscheidung | Begründung |
|---|---|
| **Feature-Freeze aufgehoben für Akt 1:** alles, was Akt 1 braucht, wird gebaut, auch drei neue Module (Leitungs-Rätsel, Wellenkampf, Schiffskampf als Kern-Herausforderung); Akt-2-und-später-Inhalte warten | Akt 1 soll erfüllend sein (Nutzer: „ja, es ist viel Aufwand, ich will es trotzdem“) |
| **Energiekern** im Kern jedes Areals lockt die ARCs an; davor eine **Kern-Herausforderung** je Kern (Baumkrone: Leitungs-Rätsel in Cyber-Baum-Optik; Wrack: Wellenkampf mit Drohnen und ARCs; dazu Schiffskampf, Wellenrudel, Taktik-Kampf); in Explorationen jedes Mal eine andere | individuelle Herausforderung statt immer Kern-Rudel |
| Absturzstelle: Kern = **Frachterwrack**, beim Anflug kommt das **Wellenrudel** | Nutzer |
| Jeder **Story-Abschnitt** hat einen Energiekern; erneutes Spielen gibt **Loot-Caches** (höchstens Upgrade-Chips und Ressourcen) | Wiederspielwert ohne doppelten Kern |
| **ARCs nicht an eine Fraktion gebunden** [ENTWURF]: z. B. Molok in Pflanzenoptik mit Solaris-Trait; Fraktion = Optik und Trait | mehr Squad-Taktik |
| **Trait-Stufen** [ENTWURF]: ab 2 Mitgliedern, mehr bei 3, Maximum bei 5 | Taktik bei der Aufstellung für Schiffskämpfe |

## 12./13.12.2026 – Richtung: Grundgedanken statt Gesetze, KI, Drohnen, Skilltree

| Entscheidung | Begründung |
|---|---|
| Leitwerte und [FEST]-Punkte sind **Richtung, kein Gesetz**. Vorschläge dürfen ihnen widersprechen; Claude weist höchstens darauf hin. | Nutzer will sich nicht von eigenen Probiergedanken einschränken lassen |
| **Power-Creep** heißt: eine frühe Einheit wird später durch eine bessere ersetzt. Investition und Grind in einen ARC (auch Zahlenwachstum) sind kein Power-Creep. | Nutzer; ersetzt die strenge Lesart von „Asymmetrie statt Level“ |
| **Squad je Einsatz**: Man nimmt ein Aufgebot in ein Areal/eine Mission mit, weil man weiß, was dort wartet; nicht Kampf für Kampf. | Tamer-Gefühl liegt beim Packen (Nutzer) |
| **Eine KI für alle ARCs**: ein ARC wird nicht wegen seines Verhaltens eingesetzt. Nächstes Ziel, Ziel halten, Notwehr, Fernkämpfer kiten vor Nahkämpfern; Frontliner im Duell bleiben dran; kein Vorbeilaufen an Tanks, Zielwechsel zur Backline nur über Fähigkeiten. Wo ein ARC trifft, entscheidet die **Aufstellung**. | Natürliches Verhalten statt „geht immer zum schwächsten Ziel“ (Nutzer); Prototyp im Simulator (`docs/ideen.md`) |
| **Konzept aufgenommen, Umsetzung ab Akt 2**: wilde ARCs mit **Drohnen**, Fang per **Kapsel**, **Skilltree statt Waffenvarianten** (Details `docs/ideen.md`) | Nutzer, 13.12.2026 |
| **Geändert: Drohnen gelten schon in Akt 1** (Begleiter wilder ARCs und Wellenkampf der Kern-Herausforderung) | Nutzer, 13.12.2026 |
| **Geändert: Kapsel-Fang schon in Akt 1**: im Tutorial wird nicht gefangen, sondern **übernommen** (Start-ARCs wählen); nach Ausbruch im Frachter, Absturz und Weg zum Außenposten lernt man dort den **Kapsel-Fang**. Skilltree bleibt ab Akt 2 | Nutzer, 13.12.2026 |
| Ohne Waffenvarianten fällt die Vorgabe „sichtbare Waffe am Modell“ als Lesbarkeitsträger weg: **Modelle dürfen animalischer oder abstrakter werden** (bisher game-design 2: immer Roboterform mit sichtbarer Waffe, keine Tierformen). Gelesen wird der ARC, nicht die Waffe. | mehr optische Unterscheidung (Nutzer) |
| Mit Drohnen evtl. **weniger verschiedene ARCs**, damit es nicht zu viel wird | Lesbarkeit, Dichte von Akt 1 (Nutzer, Richtung) |
| **Waffen:** Vorhandene Waffen werden nicht gelöscht, ARCs sind aber nicht mehr auf eine Waffe angewiesen (Freiheit für Körperformen). Je ARC wird **eine** Waffe festgelegt, die besser ins Gesamtkonzept passt (wird Signaturwaffe); die andere fliegt raus. Danach klären, ob ein ARC überhaupt ein eigenes Waffendesign braucht. | Nutzer, 13.12.2026 |
| **Nächste Schritte:** 1. ARCs prüfen, die in Akt 1 in Schiffs- oder Rudelkämpfen auftauchen können; 2. je ARC die passendere Waffe wählen; 3. Drohnen designen | Nutzer, 13.12.2026 |

## 13.12.2026 – Tutorial, Fang und Kern-Herausforderungen in Akt 1 (Nutzer)

| Entscheidung | Begründung |
|---|---|
| Tutorial: Start-ARCs werden **übernommen**, nicht gefangen; danach Ausbruch des Monarc im Frachter → Absturz → Weg zum Außenposten | Story-Ablauf (story.md Akt 1) |
| **Kapsel-Fang** lernt man am **Außenposten** (erster Solaris-Stützpunkt), also in Akt 1; Akt 2 bleibt Factory 10 (eine Verschiebung von Akt 2 auf Solaris hatte der Nutzer rückgängig gemacht) | Fangen ist die Mechanik von Akt 1 |
| **Wellenkampf:** drei Wellen, direkt hintereinander, jede von einer anderen Seite, **auf dem echten Terrain** (kein Sechseck-Zaun) | Nutzer |
| **Exploration-Kerne, Platzhalter:** normaler Kampf ARCs + Drohnen; Vielfalt später | erst Tutorial + Akt 1 als Konzept fertig und umgesetzt |
| **Upgrade-Chips:** Akt 1 selten aus Caches; ab Akt 2 regelmäßig aus Caches, selten von Rudeln, öfter aus Schiffskämpfen | Nutzer |

## 13.12.2026 – Verschleiß, ARC-Auswahl, Traits, Kampfformen, Rätsel (Nutzer)

| Entscheidung | Begründung |
|---|---|
| **Verschleiß** = −x % maximale Integrität **und** −x % Schaden (x je Mission / Nähe zum Energiekern), statt „startet vorbeschädigt“ | „vorbeschädigt“ lässt sich schlecht lesen |
| Pflicht-ARCs Factory 10: **Molok, Kingx** (Wahl Frontliner), **Kaliber, Hysterio** (Wahl DPS), **Trombus, Rotor** (Wahl Support) = mindestens 6 mit Herkunft F10 | Tutorial-Wahl (story.md K1) |
| **Solaris-Molok** bestätigt: gleiche Waffe, Pflanzen-/Holzoptik, Solaris-Trait | ARCs nicht an eine Fraktion gebunden |
| **Trait-Stufen** 2 / 3 / 5 fest | Taktik in Schiffskämpfen |
| Rudelkampf 3 gegen (1–2 ARCs + 3–5 Drohnen verschiedener Art); Schiffskampf voraussichtlich 5 gegen 5 symmetrisch | Drohnen-Konzept |
| **Leitungs-Rätsel:** Sechseck- oder Quadratraster, Kacheln drehen oder fehlendes Stück einsetzen, bis Strom bzw. Kühlflüssigkeit fließt | Nutzer |
| **Eine Waffe je ARC:** Vorschlag mit Pro/Contra in `docs/waffenwahl.md`, wartet auf Zustimmung | Waffe kommt erst nach Zustimmung fest an den ARC |
| **Nächstes Modul:** Drohnen | Nutzer |

## 13.12.2026 – Waffenwahl fest, Arena 16, freies Setzen (Nutzer)

| Entscheidung | Begründung |
|---|---|
| **Eine feste Waffe je ARC** nach `docs/waffenwahl.md`; alle Empfehlungen angenommen außer **Molok: Stanzhammer** | Zurückdrängen = „bedrängender Molok“ (Nutzer) |
| Flare ohne Terra ist kein Verlust | wird anders geregelt (Nutzer) |
| **Dauerschnitt** (Hysterio): Länge **16 Felder** statt „bis zum Arenarand“ | echtes Terrain hat keinen Rand |
| Verworfene Waffen bleiben im Werteblatt und im Code (`weapons.variant`) als **Material für Keynodes** | Nutzer: steht bei den Keynodes zur Debatte |
| Code: Waffenwahl/Freischalten entfernt, Spielstand **v5** (ARCs nur noch uid + arcId), Baobab/Bloom-Waffen getauscht | Umsetzung |
| **Rudelkampf:** Arena 16 Felder, eigene ARCs **überall** setzbar, nichts vorplatziert, gesetzt = fest; Rudel mal verteilt, mal in einer Ecke, mal rundum. **Freies Setzen** mit Platzreservierung (entschieden 13.12.2026) | „wo setze ich wen?“ |
| **Schiffskampf:** eigene Arena folgt; keine Seiten, vermutlich abwechselnd setzen | Nutzer |

## 13.12.2026 – Drohnen (Nutzer)

| Entscheidung | Begründung |
|---|---|
| Rudel-Normalfall **1 ARC + Drohnen**; 2 ARCs erst später / tiefer im Ring | Lesbarkeit, Steigerung |
| Vier Drohnen-Arten: Nahkampf, Fernkampf, Schützer, Reparatur (Solaris: Schild, F10: Hülle) | Rollen füllen, Fraktion lesbar |
| Normalangriff + Timepuls-Sonderaktion (schwerer Angriff, Eigenschild/kurzer Stun, Reparaturschub); kein Trait, keine Passive | einfach lesbar, trotzdem Rhythmus |
| Optik zusammengebastelt, fraktionsgebunden, als Drohne erkennbar | Lore: wilde ARCs basteln aus Schrott |
| Fester Kern + gewürfelte Plätze je ARC | Abwechslung bei gleicher Stufe |
| Werte ≈ 50 % Integrität / 50 % Schaden eines ARCs, Schützer ≈ 70 % Integrität (PH) | Rudel müssen fordern; Einsatz hat Reparatur-Naniten für 1× volle Integrität und 20–30 Kämpfe |
| **Kein Verschleiß** für Drohnen | Lore |
| Drohnen normale Gegner (Anspringen, Kill-Beteiligung, Nachwirkung), nicht fangbar, droppen Schrott | Nutzer |
| **Geändert: Werte = 35 % des ARCs, den sie begleiten** (nach dessen Verschleiß; ersetzt „≈ 50 %“). Schützer mehr Integrität, weniger Schaden | je frischer der ARC, desto stärker seine Drohnen (Nutzer) |

## 13.12.2026 – Rudelkampf neu im Spiel (Umsetzung)

Vom Nutzer freigegebenes Paket. Alle Zahlen sind Platzhalter (PH), das Balancing macht der Nutzer.

| Umsetzung | Wo / Auslegung |
|---|---|
| **Drohnen als Einheiten:** vier Arten, je Fraktion; Integrität und Schaden pro Sekunde = **35 %** des begleitenden ARCs **nach seinem Verschleiß**. Faktoren je Art (Integrität / Schaden): Nahkampf 100/100 %, Fernkampf 85/100 %, Schützer 140/60 %, Reparatur 90/50 % | `src/data/drones.ts` (`makeDrone`) |
| Sonderaktion per **Timepuls 8 s**: Nahkampf/Fernkampf schwerer Angriff (3× Schaden); Schützer Solaris **Eigenschild** (15 % Integrität), F10 **Betäubungsschlag** (2× Schaden, 1 s Stun); Reparatur Solaris **Schild-Flicken** (30 %), F10 **Hüllen-Reparatur** in der Fläche (25 %) | neue Fähigkeiten `stunStrike`, `selfShield` in der Simulation |
| **Betäubt** (Stun): kein Angriff, keine Bewegung, kein Puls | `Unit.stunUntilMs` |
| **Rebond** schaltet keine Drohnen ab (nicht fangbar) | `battle.ts` |
| **Verschleiß neu:** `wearPm` senkt maximale Integrität **und** Schaden (höchstens 90 %); gilt auch im Simulator | ersetzt „startet mit weniger Leben“ |
| **Rudel = 1 ARC + Drohnen.** Zweiter ARC nur mit Chance je Zone und Areal: Lichtung nie, Wurzelhain im Kern 50 %, Sonnenfeld in der Tiefe 20 % / im Kern immer, Absturzstelle nie. Drohnen je Zone: Rand 3, Mitte 3–4, Tiefe 4–5, Kern 5 | `ArealDef.pack` in `src/meta/world.ts` (ersetzt Größenprofil und Kern-Größe) |
| **2-ARC-Rudel (Vorschlag Claude, umgesetzt):** **jeder ARC bringt seinen festen Drohnen-Kern mit** (Standard Nahkampf + Schützer), die Werte kommen jeweils von **seinem** ARC; die gewürfelten Plätze werden auf beide verteilt. Bei 2 ARCs also mindestens 4 Drohnen | `rollDrones`; eigener Kern je ARC über `DRONE_CORE` in `src/data/drones.ts` |
| **Feste Drohnen-Kerne je ARC** (Vorschlag Claude, vom Nutzer angenommen 13.12.2026): Drohnen füllen die Rollen, die dem ARC fehlen. Molok, Kingx, Tendril, Baobab: Fernkampf + Reparatur. Kaliber, Hysterio, Zenith, Flare: Nahkampf + Schützer. Trombus, Chlora: Nahkampf + Schützer. Rotor, Bloom: Nahkampf + Fernkampf. Saboto, Distolio: Schützer + Fernkampf | `DRONE_CORE` in `src/data/drones.ts` |
| Gewürfelte Plätze: die Arten, die im Kern des ARCs **fehlen**, in gewürfelter Reihenfolge (bei 2 ARCs abwechselnd verteilt) | `rollDrones` |
| Beute: je Drohne **2 Schrott** (≈ ⅓ eines ARCs) | `PACK_LOOT_PER_DRONE` |
| **Arena 16** (Sechseck, 16 Felder zwischen den flachen Kanten), **3 eigene ARCs** gegen das Rudel | `src/meta/pack-fight.ts` |
| **Rudel-Aufstellungen:** quer übers Feld verteilt / zusammen in einer Ecke / rundherum am Rand (je Rudel fest gewürfelt) | `packPlacements` |
| **Freies Setzen:** nichts vorplatziert; ARC auf der Leiste antippen, dann aufs Feld tippen (oder ziehen). Reservierter Platz: Kollisionskreis + 0,15 Felder; **mindestens 3 Felder Abstand zu Gegnern** (seit 14.12.2026: nur Kollisionsplatz); nicht auf Hindernissen. Gesetzt = endgültig (kein Verschieben, kein Zurücknehmen). Kamera zeigt beim Setzen die ganze Arena | `battle-screen.ts` (`free`), `canPlaceAt` |
| **Reparatur-Naniten:** Vorrat je Einsatz = Summe der Integrität des Aufgebots (einmal voll). **Nach jedem Kampf** reparieren sie automatisch die verletzten, einsatzbereiten ARCs (in Aufgebots-Reihenfolge), bis der Vorrat leer ist. Ausgefallene ARCs repariert weiter erst der Hangar. Der Schild lädt ohnehin voll | `repairWithNanites` in `src/meta/mission.ts`; ältere Spielstände bekommen den Vorrat beim ersten Zugriff voll |
| **Anzeige** nach dem Kampf oben rechts: Kopf des ARCs, daneben seine Integritätsleiste (füllt sich), darunter die Leiste des Naniten-Vorrats (leert sich); blendet nach ca. 4 s aus. Restvorrat auch im Schiff-Menü | `showNanites` in `terrain-screen.ts`, Kopfbild `src/render/arc-portrait.ts` |
| **Platzhalter-Modelle** der Drohnen: Körper bestehender ARCs derselben Fraktion, in der Arena auf 62 % verkleinert (F10: Kingx, Kaliber, Molok, Trombus; Solaris: Tendril, Zenith, Baobab, Chlora). Eigene Modelle in einer Claude-Design-Sitzung (Nutzer) | `src/render/arcs/defs/drones.js`, `ArcDef.modelScale` |
| **Verschleiß-Grenzen (Nutzer):** höchstens **30 %**, am **Kern mindestens 5 %**. Umgesetzt für alle Areale gleich: Rand 30 %, Mitte 20 %, Tiefe 10 %, Kern 5 % (Zwischenstufen PH; bisher Rand bis 50 %, Kern 0 %) | `WEAR` in `src/meta/world.ts` |
| **Hinweis:** Das Squad-Aufstellungsraster gilt nur noch für Schiffskämpfe und das Tutorial | Balancing durch den Nutzer |

## 13.12.2026 – Kapsel-Fang im Spiel (Nutzer)

Reihenfolge der Akt-1-Module (Vorschlag Claude, Nutzer startet mit Kapsel-Fang): Kapsel-Fang → Wellenrudel → Energiekern/Caches → Trait-Stufen + fraktionsfreie ARCs → Schiffskampf → Leitungs-Rätsel (im Spiel 15.12.2026) → Tutorial.

| Entscheidung | Begründung / Umsetzung |
|---|---|
| **Fang ist sicher**, sobald die Kapsel startet (auch bei Niederlage gegen die Drohnen) | Nutzer; `resolveCatch` in `src/meta/catch.ts` |
| **Kein Zufallsfang mehr** ohne Kapsel; Fangchance und Pity entfallen | Nutzer: Fangen nur per Kapsel, klar und lesbar |
| **Abklingzeit 7 Kämpfe** (bisher 10); ein **Schiffskampf zählt doppelt**; in Schiffskämpfen **kein Fang** | Nutzer; `REBOND_COOLDOWN_FIGHTS`, `SHIP_FIGHT_WEIGHT` |
| Rebond-Impuls nur auslösbar, wenn mindestens ein wilder ARC **unter 30 %** ist (sonst würde er verschwendet) | Auslegung Claude; `canRebond` / `catchable` |
| Lesbarkeit: **gelbe Marke bei 30 %** an der Leiste wilder ARCs (pulsiert, sobald fangbar), fangbare ARCs blinken gelb, Knopf heißt **„Kapsel“** und pulsiert | Wunsch „Schwelle lesbarer“ (ideen.md) |
| **Kapsel-Animation** (Platzhalter): Kapsel schließt sich um den ARC, ruckelt, fliegt mit Flamme nach oben weg | `spawnCapsule` in `arena-view.ts` |
| Alte Spielstände: Fangchance wird verworfen, Abklingzeit auf höchstens 7 gekürzt | `loadSave` |

## 14.12.2026 – Kapsel-Fang mit Ruckeln (Nutzer)

| Entscheidung | Begründung / Umsetzung |
|---|---|
| **Geändert:** Kapsel ist **kein sicherer Fang** mehr: sie **ruckelt dreimal**, jeder Ruckler ist ein Wurf; alle bestanden → Kapsel fliegt weg (gefangen), sonst platzt sie auf | Nutzer: das Ruckeln soll wirklich etwas tun |
| **Fangchance** aus **fehlendem Leben** (bei 30 % Integrität wenig, bei 10 % viel) und **Kampfstatus** (wie wahrscheinlich man gewinnt). Formel (Vorschlag Claude, angenommen): P = 20 % + 50 % × L + 30 % × K; L = (30 % − Integrität) / 30 %, K = eigene verbleibende Integrität / beider Seiten inkl. Drohnen | `catchChancePm` in `battle.ts`; Werte PH (`CAPSULE_*_PM`) |
| Jeder Ruckler würfelt **∛P**, damit die angezeigte Chance die echte Gesamtchance ist | Vorschlag Claude, angenommen |
| **Chance am Knopf** („Kapsel 62 %“, bestes Ziel) | Lesbarkeit; Vorschlag angenommen |
| **Einmal je Kampf** werfen; **Abklingzeit 7 Kämpfe nur nach gelungenem Fang** | Nutzer: gegen Frust, trotzdem begrenzt |
| Aufgeplatzt: ARC kämpft nach **kurzer Befreiung** (0,7 s betäubt, PH) mit seinem restlichen Leben weiter | Nutzer |
| Mehrere ARCs unter 30 %: je eine eigene Kapsel, jede würfelt einzeln | Vorschlag angenommen |
| Zeitablauf (PH): Kapsel schließt sich in 0,3 s, Ruckler alle 0,6 s; Ergebnis nach dem entscheidenden Ruckler. Während des Ruckelns ist der ARC vom Feld; ein ruckelnder ARC zählt für das Kampfende noch als Gegner | `CAPSULE_SHAKE_MS`, `resolveCapsules` |
| Ergebnisanzeige nennt aufgeplatzte Kapseln mit Chance („Impuls bleibt geladen“) | `terrain-screen.ts` |

## 14.12.2026 – Wellenrudel im Spiel (Nutzer)

Kern-Herausforderung der Absturzstelle: Nähert man sich dem Frachterwrack, kommt das Kern-Rudel in **drei Wellen**.

| Entscheidung | Begründung / Umsetzung |
|---|---|
| **Arena aus dem Gelände** rund ums Wrack (Kreis, 16 Felder Durchmesser), **kein Zaun**: gesperrte Stellen der Insel (Fels, Fluss, Wrack) werden zu Hindernissen | Nutzer; `waveArena` in `src/meta/wave-fight.ts` (Probe je Feld, PH) |
| **Pause zwischen den Wellen**, in der die **Simulation steht**: Zeit, Timepuls, Abläufe und Kernschmelze laufen nicht | Nutzer: „Timepuls läuft in der Pause nicht“; `pauseLeftMs` in `battle.ts`, Pause 4 s (PH, `WAVE_BREAK_MS`) |
| Wellen (PH): **1.** drei Drohnen des Kern-ARCs A · **2.** ARC A (Verschleiß der Tiefe, 10 %) mit Drohnen-Kern + 1 · **3.** ein **zweiter, weniger verschlissener ARC** B (Verschleiß des Kerns, 5 %) mit Drohnen-Kern + 2 | Nutzer: Alphas sind noch nicht konzipiert (story.md K9 offen), daher „ein weniger verschlissener ARC“; B wird an derselben Stelle nach den Begegnungsregeln gezogen, anders als A |
| Jede Welle kommt von einer **anderen Seite** (120° versetzt), steht dort zusammen am Rand; spätere Wellen **fallen von oben ins Feld** (Platzhalter-Animation) | Nutzer (13.12.2026); `wavePlacements` |
| **Kein Kapsel-Fang** im Wellenkampf (Knopf ausgeblendet) | Nutzer |
| **Naniten reparieren nur außerhalb eines Kampfes**, also erst nach dem ganzen Wellenkampf | Nutzer |
| Freies Setzen: Abstand nur zu Gegnern, die schon im Feld stehen (die späteren Wellen sind noch nicht da) | Auslegung Claude |
| Die **Kernschmelze** beginnt mit jeder Welle neu (sonst stünde Welle 3 sofort in der Kernschmelze) | Auslegung Claude |
| Sieg erst, wenn alle Wellen geschlagen sind; Beute zählt ARC A, ARC B und alle Drohnen | `terrain-screen.ts` |
| Anzeige oben: „Wellenrudel · Welle 2/3“, in der Pause „Welle 1/3 geschlagen · nächste in 3 s“ | `battle-screen.ts` |
| Welches Areal welche Kern-Herausforderung hat: `ArealDef.coreChallenge` (bisher nur `'waves'` für die Absturzstelle; sonst Kern-Rudel) | `src/meta/world.ts` |

## 14.12.2026 – Kernschmelze nur im Schiffskampf (Nutzer)

| Entscheidung | Begründung / Umsetzung |
|---|---|
| **Kernschmelze nur noch im Schiffskampf**; Rudel- und Wellenkämpfe ohne | Nutzer; `BattleSetup.meltdown: false` in `terrain-screen.ts` |
| Notbremse gegen festgefahrene Kämpfe (Heilung > Schaden, unerreichbare Drohne): **Zeitlimit 240 s** (PH), im Wellenkampf je Welle neu | Vorschlag Claude, angenommen; `PACK_TIME_LIMIT_MS` in `battle.ts` |
| Ende nach dem Zeitlimit: **„Das Rudel zieht sich zurück“** (Kampfausgang `retreat`): kein Sieg, keine Niederlage, keine Beute; das Schiff fliegt nicht weg, das Rudel bleibt auf der Karte (kurz ignoriert, damit es nicht sofort wieder angreift); Verschleiß der eigenen ARCs und ein gelungener Kapsel-Fang bleiben | Vorschlag Claude, angenommen |
| Die letzten 30 s zeigt die Uhr „Rückzug in N s“ | Lesbarkeit |
| Balancing-Werkzeug und Simulator bleiben mit Kernschmelze (Standard); das Werkzeug meldet weiterhin, wenn Kämpfe zu oft erst durch Kernschmelze bzw. Zeitlimit enden | `tools/balance.ts` unverändert |

## 14.12.2026 – Energiekern und Caches (Nutzer)

| Entscheidung | Begründung / Umsetzung |
|---|---|
| **Hangar-Plätze fest 5** von Anfang an; kein +1 mehr je befreitem Kern. Das Schiff wird stattdessen je Akt mit einem **Modul der Fraktion** aufgerüstet (mehr Naniten, schneller fliegen, Rudel verscheuchen …), ab Akt 2 | Nutzer; `HANGAR` in `src/meta/state.ts`, Idee in `docs/ideen.md` |
| Der **Energiekern ist eine Ressource** (`resources.cores`, Lager „Energiekerne“); man erhält ihn **nach der geschafften Kern-Herausforderung**. Gebraucht wird er erst ab Akt 2 im Upgrade-System | Nutzer |
| **Holen per Traktorstrahl:** Der Energiekern schwebt sichtbar über dem Kernstück (Lichtsäule darüber). Vor der Kern-Herausforderung ist er geschützt (Antippen → Hinweis), danach fliegt man hin und der Traktorstrahl holt ihn | Nutzer (empfohlene Variante); Knoten `energyCore` in `src/meta/world.ts` (3 Einheiten neben der Mitte des Kernstücks, Richtung Kern-Rudel, PH), Darstellung `terrain-view.ts` (Kristall mit zwei Ringen, PH) |
| **Exploration:** bei **jedem Durchgang** (Neu erkunden) ein Energiekern | Nutzer; `ArealDef.kind: 'exploration'` |
| **Story-Areal:** nur beim **ersten Mal** ein Energiekern; beim erneuten Spielen kommt die **Kern-Herausforderung wieder**, am Kern liegt dann **ein großer Loot-Cache** | Nutzer; `ArealDef.kind: 'story'`, `takeEnergyCore` in `src/meta/energy-core.ts`. Story-Areale gibt es im Code noch nicht, die Regel ist getestet |
| **Befreit** ist ein Areal mit dem **ersten Energiekern**; erst dann öffnet sich das nächste Areal der Kette (bisher beim Sieg über das Kern-Rudel) | Auslegung Claude, vom Nutzer bestätigt (14.12.2026) |
| Alle vier Areale im Spiel (Lichtung, Wurzelhain, Sonnenfeld, Absturzstelle) sind **Explorationen** (story.md 7b) | daher dort immer ein Energiekern |
| Das Kern-Rudel droppt weiterhin **garantiert einen großen Loot-Cache** (unverändert) | vom Nutzer bestätigt (14.12.2026) |
| Spielstand **v6**: Energiekerne 0, Hangar 5, Squads mit mehr als 5 ARCs behalten die ersten fünf; befreite Areale bleiben befreit (Kerne nicht nachträglich) | Migration `5` in `src/meta/state.ts` |
| Titelzeile im Areal: „Energiekern frei“ nach der Herausforderung, „Energiekern geholt“ danach; Areal-Karte: „Energiekern bei jedem Durchgang“ bzw. „am Kern: großer Cache“ | Lesbarkeit |

## 14.12.2026 – Trait-Stufen und fraktionsfreie ARCs (Nutzer)

| Entscheidung | Begründung |
|---|---|
| Traits hat der **eigene Squad in jedem Kampf** (Rudel-, Wellen-, Schiffskampf); wilde Rudel nie | Traits schon in Akt 1 an Rudeln erlebbar |
| Stufen 2 / 3 / 5, **4 = wie 3**; je Stufe mehr Zahl, höhere Stufen zusätzlich Verhalten | Nutzer: „beides“ |
| **Solaris Unite:** St. 2 Schild für den schwächsten Solaris-ARC, St. 3 größer, St. 5 an die zwei schwächsten; Gleichstand: weiter hinten, dann kleinere ID | Vorschlag Claude, angenommen |
| **F10 Serienfertigung:** St. 2 +X %, St. 3 +2X %, St. 5 +3X % Grundwerte und kurze Reparatur der übrigen F10-ARCs, wenn einer ausfällt; **Adapter:** ½ Mitglied für den stärksten anderen Trait, abgerundet | Vorschlag Claude, angenommen |
| Fremde Exemplare per **Fang**: F10-ARCs in Solaris-Optik selten in den Solaris-Arealen (tiefer häufiger); Absturzstelle rein F10; Exemplare je Fraktion getrennt besessen | Vorschlag Claude, angenommen |
| Optik: **Material und Farbe** der Fraktion, gleiche Form | schnell für alle 14 ARCs, lesbar |
| Alle Zahlen PH, Werte legt der Nutzer beim Balancing fest | CLAUDE.md: Balancing macht der Nutzer |

## 14.12.2026 – Trait-Stufen und fraktionsfreie ARCs im Spiel (Umsetzung)

| Was | Wo / Auslegung |
|---|---|
| Traits in der Simulation: Stufe aus Zahl verschiedener ARCs je Fraktion (Drohnen zählen nicht), Adapter ½ je F10-ARC für den stärksten anderen Trait (abgerundet; stärkster = meiste Mitglieder, Gleichstand nach Fraktionsname) | `src/sim/traits.ts`, `BattleSetup.traits` |
| Traits nur, wo eingeschaltet: im Spiel eigener Squad ja, wilde Rudel nein; **Simulator und Balancing-Werkzeuge ohne Traits** (vergleichen ARCs) | Auslegung Claude |
| Im Rudelkampf zählen nur die ARCs **auf dem Feld** (3), nicht das ganze Aufgebot | Auslegung Claude |
| Solaris Unite (PH): Schild 15 % (Stufe 1) / 25 % (Stufe 2) / 25 % an zwei ARCs (Stufe 3) der maximalen Integrität, darf als Overshield über das Maximum gehen; „wenigstes Leben“ = Leben zu Kampfbeginn (absolut) | `SOLARIS_UNITE_*` |
| Serienfertigung (PH): +5 / +10 / +15 % Integrität und Schaden (auch nach Verschleiß), Stufe 3: Ausfall eines F10-ARCs repariert die übrigen F10-ARCs um 10 % ihres max. Lebens | `SERIES_*` |
| Exemplare: Schlüssel `arcId` (eigene Fraktion) bzw. `arcId@fraktion` (fremd) für Baupläne und Besitz; `OwnedArc.faction` nur bei fremden. Alte Spielstände bleiben gültig, daher **keine neue Spielstand-Version** | `src/meta/exemplar.ts` |
| Bauen eines fremden Exemplars kostet die Ressource **seiner** Fraktion (Molok (Solaris): Lichtkristalle) | Auslegung Claude |
| Squad: jedes Exemplar einmal; Molok (F10) und Molok (Solaris) zusammen erlaubt (7.3) | `toggleSquadMember` |
| Vorkommen (PH): erster ARC eines Rudels in Lichtung/Wurzelhain/Sonnenfeld ist mit 3 / 6 / 10 / 15 % (Rand/Mitte/Tiefe/Kern) ein F10-ARC in Solaris-Optik; eigener Zufall, die übrigen Würfe bleiben gleich; Drohnen in Solaris-Optik | `ArealDef.foreign`, `generateAreal` |
| Optik: Modell der eigenen Fraktion mit Material und Farbe der Exemplar-Fraktion (Solaris: Holz, grüne Akzente) | `src/render/arc-variant.ts` |
| Anzeige: Squad-Tab „Traits“ (Stufe, Mitglieder, Adapter, Wirkung), Aufstellung im Kampf eine Trait-Zeile über der Leiste; Namen „Molok (Solaris)“ überall | `menus.ts`, `battle-screen.ts` |

Alle Auslegungen dieses Abschnitts vom Nutzer bestätigt (14.12.2026: „passt alles“).

## 14.12.2026 – Abstand zu Gegnern beim Setzen (Nutzer, im Spiel)

| Entscheidung | Begründung / Wo |
|---|---|
| Beim freien Setzen reservieren auch Gegner **nur ihren Kollisionsplatz** (Kollisionskreis + 0,15 Felder), bisher 3 Felder Abstand | Nutzer: „Ich will meinen Kingx auch mal neben eine Drohne stellen können“; `canPlaceAt`, `ENEMY_KEEP_OUT` entfernt |

## 14.12.2026 – Schiffskampf (Nutzer, Konzept)

| Entscheidung | Begründung |
|---|---|
| Schiffskampf als **Kern-Herausforderung Sonnenfeld** (Harpunier) **und** als **Patrouille** (Schrottkutter) in der Tiefe von Wurzelhain und Sonnenfeld | Nutzer: „beides“ |
| Vor dem Kontakt mit einer Patrouille **Abfrage**: Kampf (zeigt die 5 gegnerischen ARCs) oder Abdrehen für 10 % des Naniten-Vorrats (PH); danach kurz Ruhe | Nutzer: „Abfrage vor dem Kampf“ |
| **5 gegen 5, abwechselnd sichtbar setzen**, Gegner beginnt; Arena 16 Felder rund wie im Rudelkampf; gegnerische KI setzt nach einfacher Regel | Nutzer; Beginn und Regel Vorschlag Claude |
| Gegner **gemischt F10 + Solaris**, volle Stärke, Traits auf beiden Seiten, Aufgebot fest aus dem Seed; Harpunier stärker | Nutzer; Details Vorschlag Claude |
| **Keine gegnerische Operator-Fähigkeit** (vorerst) | Nutzer |
| **Kernschmelze an** | 14.12.2026: Kernschmelze nur im Schiffskampf |
| Sieg: viel Beute + Chance Deluxe-Cache (+ Energiekern beim Harpunier); Niederlage: zurück, Verschleiß bleibt, Gegner bleibt; kein Fang, zählt doppelt für die Rebond-Abklingzeit | Nutzer: „Sieg: Beute + Kern, Niederlage: zurück“ |

## 14.12.2026 – Schiffskampf im Spiel (Umsetzung)

| Was | Wo / Auslegung |
|---|---|
| Mutterschiff = Rudel-Knoten mit `ship` ('schrottkutter' / 'harpunier'), 5 ARCs, keine Drohnen; kommt wie ein Rudel näher (Sichtweite, Leine), Modell schwebt über dem Boden | `world.ts` (`TerrainNode.ship`), `terrain-view.ts` |
| Sonnenfeld: `coreChallenge: 'ship'` – das Kern-Rudel ist der Harpunier; Wurzelhain und Sonnenfeld: `patrols: 1` – das erste streifende Rudel der Tiefe wird ein Schrottkutter. Eigener Zufall, die übrigen Rudel bleiben gleich | Auslegung Claude (Zahl der Patrouillen PH) |
| Aufgebot (PH): verschiedene ARCs, Signaturwaffe, eigene Fraktions-Optik; Harpunier fest 3 Solaris + 2 F10 (stärker durch Solaris Unite Stufe 2), Schrottkutter 1–4 Solaris, Rest F10 | `shipFleet` |
| Abfrage beim Kontakt: Liste der 5 ARCs mit Klasse und Fraktion, gegnerische Traits; „Abdrehen“ kostet 10 % des **maximalen** Naniten-Vorrats (höchstens den Rest), danach 6 s Ruhe; beim Harpunier heißt der Knopf „Später“ und kostet nichts | Auslegung Claude |
| Abwechselnd setzen: Gegner setzt zuerst einen ARC, dann nach jedem eigenen ARC einen; setzt der Spieler nichts mehr (5 gesetzt, keiner mehr bereit oder „Start“), setzt der Gegner den Rest. Kein Zurück | `BattleRequest.enemyTurn`, `battle-screen.ts` |
| Setz-Regel der KI (PH): Reihenfolge Frontliner → Spezialist → DPS → Support; Frontliner dicht vor den nächsten eigenen ARC, die übrigen etwa 85 % ihrer Reichweite (mind. 2,5 Felder) Abstand, nah bei der eigenen Gruppe; erster ARC auf eine Seite der Arena | `enemyPlacePoint` |
| Arena wie im Rudelkampf (Sechseck 16, Hindernisse nach Gelände) | Auslegung Claude („16 rund wie im Rudelkampf“) |
| Beute (PH): je gegnerischem ARC 6 Schrott + 3 Bauteile, mal Zonen-Faktor, mal 2; Deluxe-Cache mit 25 %, sonst beim Harpunier ein großer Cache (wie Kern-Rudel) | `SHIP_LOOT_PER_ARC`, `SHIP_LOOT_PM`, `SHIP_DELUXE_PM` |
| Niederlage: das eigene Schiff dreht ab (aus der Sichtweite), Verschleiß bleibt, Naniten reparieren wie nach jedem Kampf; alle ausgefallen → Hangar | wie Rudelkampf |

## 14.12.2026 – Kampfoptik der ARCs und eigene Drohnen-Modelle (Nutzer, im Spiel)

Anlass: Im Kampf wirkten die ARCs zu dunkel, weil jedes Bauteil einen schwarzen Umriss hatte. Mehrere Runden Vorschläge im Design-Canvas „ARC-Modelle Kampfansicht – Vorschläge“ (Runde 1–2: neue, vereinfachte Modelle mit Hauptfarben, abgelehnt: „erkennt man kaum wieder“, „Farben furchtbar“). Abgenommen wurde **Runde 3** („So hätte ich mir das gedacht. Setze das so für alle ARCs um.“).

| Entscheidung | Wo / Auslegung |
|---|---|
| **Schlanke Kampfstufe** für alle ARCs: die Originalmodelle in Originalfarben, aber Bauteile kleiner als **0,09 Feld** (größte Kantenlänge) fallen weg; Leuchten (Puls-LEDs, Glühteile) bleiben immer | `kit.js`: `buildArcModel(def, frame, lod, { slim })`, `SLIM_MIN`; `ArcRig` Option `slim` |
| **Keine Umrisse je Bauteil und keine Plattenlinien** mehr im Kampf, stattdessen **ein Umriss nur um die ganze Silhouette** (Tinte, ≈ 1,6 px, mit der Feldgröße skaliert) | `src/render/silhouette.ts`: Maske der ARCs (Ebene 1) → normales Bild → Vollbild-Pass mit verbreiterter Maske |
| ARCs im Kampf **kleiner: Faktor 0,66** (Molok ≈ 85 px breit). Kollision und Aufstellungsfelder bleiben unverändert (nur Darstellung) | `arena-view.ts` `SLIM_SCALE` |
| **Drohnen mit eigener Optik** statt ARC-Körpern (Nutzer: „nicht ARC-Replikate“): Geräte statt Läufer. Factory 10: **Sägekrabbler** (Nahkampf), **Rotorschütze** (Fernkampf), **Rammbock** (Schützer), **Schweißhelfer** (Reparatur). Solaris: **Dornkäfer**, **Samenkapsel**, **Borkenpanzer**, **Pollenknolle** | `src/render/arcs/defs/drones.js` (eigene Waffenmodule, einfache Fähigkeits-Effekte); Entwurf Claude, Namen der Modelle Vorschlag |
| Drohnen sind schon in Drohnengröße gebaut: `modelScale` 0,62 → **1** (nur Darstellung, keine Spielwerte) | `src/data/drones.ts` |
| Noch nicht umgestellt: ARCs auf der Areal-Karte (wilde Rudel), Hangar und Galerie zeigen weiter die volle Detailstufe | `terrain-view.ts`, `galerie.ts` |

## 14.12.2026 – Erkennbarkeit im Kampf: Erkennungsteile statt Leuchtfarben (Nutzer)

| Entscheidung | Wo / Auslegung |
|---|---|
| In Kampfgröße (≈ 30–45 px) sind die mittelgroßen ARCs je Fraktion schwer zu unterscheiden. Lösung: je ARC ein **Erkennungsteil**, also ein vorhandenes Teil deutlich vergrößert | Nutzer: „Erkennungsteil reicht“ |
| **Keine eigenen Leuchtfarben je ARC** (Kennlicht) | Nutzer: „die Leuchten sind too much“ |
| Vorschlag (Vorschau im Design-Canvas, Runde 6, noch nicht im Spiel): Kingx Trennschleifer ×1,8; Trombus großer gelber Schirm auf hohem Mast statt kleiner Projektorschale; Kaliber Bolzengewehr länger ×1,9 / dicker ×1,35; Hysterio Laserkopf ×2,1; Rotor Schwungrad ×1,6; Flare Spulenkranz ×1,35; Chlora Blattfächer ×1,7; Bloom Blütenkelch ×1,7. Molok, Baobab, Tendril, Zenith bleiben. Saboto und Distolio brauchen zuerst eigene Modelle | Entwurf Claude, vom Nutzer abgenommen („Passt“), **im Spiel** (nur Kampfstufe): `def.slim.scale` bzw. `def.slim.build` (Trombus) |

## 14.12.2026 – Eigene Modelle für Saboto und Distolio (Nutzer, im Spiel)

| Entscheidung | Wo / Auslegung |
|---|---|
| **Saboto** (F10): schlanker Fabrik-Techniker, Kappe mit gelbem Schirm, Werkzeuggürtel, Absperrband-Schärpe (Gelb/Tinte) quer über die Brust; **Erkennungsteil: hoher Störsender-Mast** auf dem Rücken (drei Querstreben, blinkende rote Spitze). Waffe **Sperrnieter** mit Schloss-Magazin; Lockout = große Sperrniete, roter Ring am Ziel | `defs/saboto.js`; Modell-Entwurf aus Werteblatt (Techniker-Bot, Antenne, Absperrband), Ausführung Claude |
| **Distolio** (Solaris): schlanker Distel-Bot, Dornen an den Flanken, drei Sporensäcke auf dem Rücken (leuchten mit dem Puls); **Erkennungsteil: großer Distelkopf** (stachelige grüne Kugel, violetter Blütenschopf). Waffe **Saugdorn** (langer Dorn, violette Saugkammer); Befall = violetter Blitz, Welle und Hülle am Ziel | `defs/distolio.js`; Distelviolett `#8f5bc4` als Modellfarbe (kein Token im Designsystem) |
| Beide sind keine Platzhalter mehr; große Detailstufe (Hangar) und schlanke Kampfstufe aus demselben Modell | Vorschau Design-Canvas Runde 7 |

## 14.12.2026 – Hysterio und Saboto weniger humanoid (Nutzer)

| Entscheidung | Begründung |
|---|---|
| **Hysterio = Schneidskorpion**: flacher Panzerleib auf sechs Beinen, Schwanz über dem Rücken trägt den Laserkopf (zielt), Kühlrippen auf den Schwanzgliedern glühen beim Feuern. Waffe eingebaut, Schuss und Dauerschnitt unverändert | Nutzer: Kaliber, Hysterio und Saboto zu humanoid; „mehr Identität, weniger humanoid, nicht jeder braucht eine Waffe“ (Regel vom 12./13.12.2026). Aus Runde 8 (Design-Leinwand) Variante B gewählt („spitze“) |
| **Saboto = Einrad-Saboteur**: Schaltschrank auf großem Rad, Zyklopen-Visier, Absperrband-Gurt, Störsender-Mast hinten, Nietdüse unter dem Visier (zielt); lehnt sich beim Fahren vor | wie oben, Variante B |
| **Kaliber bleibt humanoid** | Nutzer: „dass Kaliber humanoid ist, ist klar“ |
| Verworfen: Hysterio als schwebender Prisma-Pylon (A), Saboto als Funkschnecke mit Kabeltrommel (A) | Nutzer wählte B |
| Technik: Waffen `schneidlaser`/`sperrnieter` bauen keine eigenen Teile mehr (`build() {}`), Zielsegment `laserYoke` bzw. `riveter` gehört zum Körper (`aim: 'shoulder'`). Erkennungsteil Kampf Hysterio: Laserkopf ×1,8 | Regel „Waffe nie in den Körper eingebaut“ (tech-and-style) für diese beiden aufgehoben |

## 15.12.2026 – Chlora und Zenith nach Konzeptbildern des Nutzers (Nutzer)

- **Anlass:** Der Nutzer hat mit Bild-Prompts eigene Konzeptbilder erzeugt; daraus wurden Vorschläge in der Galerie (Design-Leinwand, Runde 10) gebaut und vom Nutzer abgenommen („Ja, übernimm beide ins Spiel“).
- **Chlora = „Fächerkopf“:** kleiner Läufer mit Kugelkopf (ein Auge), großer Blattfächer hinter dem Kopf (bleibt Erkennungszeichen, Nutzer 14.12.2026), auf Wunsch **knubbelige Beine** (kurz, rund, große Füße), Samenkanone im rechten Unterarm. Bleibt bewusst leicht humanoid (Bild des Nutzers).
- **Zenith = „Laufgeschütz“ (zweites Bild):** kein Humanoid; Topf auf vier Spinnenbeinen, auf Wunsch **chunky Unterbau** (kurze, dicke Beine, große Gelenke und Panzerplatten), Blätter aus dem Topf, Gelenkhals mit Sonnenscheibe als Waffe. Die erste Fassung „Sonnenscheibe“ (humanoid, Zenith C) bleibt nur Vorschlag.
- **Auslegung bei der Umsetzung:** Spiellogik unverändert (Reparatur, Photosynthese, Aufheizen, Brennpunkt mit Dauerstrahl). Zenith: 8 Glühblätter zeigen das Aufheizen (je 5 %), 10 Randsegmente den Timepuls. Chloras Samenkanone steht optisch für beide Waffen (Samenschleuder, Kapselwerfer). Die Photonenpistole als Modellwaffe entfällt (Trombus nutzt seine eigene Nietpistole).
- **Farben:** feste Farben je Modell (Creme, Gold, Blattgrün, Graphit) wie in den Konzeptbildern, nicht die Fraktions-Rumpffarbe des Baukastens.
- **Distolio = „Distelkugel“ (Nutzer: „Übernimm die Distelkugel ins Spiel“):** Vorschlag aus Runde 9 ersetzt den humanoiden Distel-Bot. Spiellogik unverändert; der Saugdorn sitzt jetzt im Schopf (kein Arm mehr), die Sporensäcke zeigen Attackpuls und Schuss.
- **Fliegende Drohnen chunkier (15.12.2026, Nutzer):** Rotorschütze, Schweißhelfer, Samenkapsel und Pollenknolle haben dickere Rümpfe, breitere Rotoren und Blätter und kräftigere Waffen bzw. Leuchtteile (`src/render/arcs/defs/drones.js`); Form und Animation unverändert.
- **Rotor = „Kreisel“, Trombus = „Schildwagen“ (15.12.2026, Nutzer: „setz die neuen Modelle um“):** die beiden letzten Vorschläge aus Runde 9 (Design-Leinwand) sind im Spiel. Rotor: Scheibe mit gelbem Rand auf einer Spitze, Kuppel mit Sehschlitz und Antenne; dreht schneller mit dem Attackpuls (+ im Fähigkeitsmoment), Treffer und Zentrifugalschlag als Rammstoß; Aura-Ring wie bisher. Trombus: Kettenwanne, Photonen-Turm vorn (zielt), Mast mit großer gelber Projektorschale (Schildgabe-Strahl startet dort), drei Tank-Segmente für den 5-s-Takt. Spiellogik unverändert.
- **Auslegung bei der Umsetzung:** Waffen im Körper (`schwungrad` ohne Teile, `photonenpistole` zielt mit dem Turm `gunT`); Schnellnagler und Nietpistole als Modellwaffen entfallen. Erkennungsteil Kampf Trombus: Schale ×1,15; Rotor braucht keins (die Scheibe ist der Körper). Die Untergrenze im Modelltest sinkt für ARCs von 800 auf 500 Dreiecke (Kreisel: 634 in der Kampfstufe), sie fängt nur leere Modelle ab.

## 15.12.2026 – Leitungs-Rätsel geklärt (Nutzer, Rückfrage-Dialog)

| Entscheidung | Begründung |
|---|---|
| **Zwei Stufen:** Sechseck = schwere Kern-Herausforderung in Explorations-Arealen, vereinzelt in Story-Missionen; Quadrat = leichtes Rätsel zwischendurch (verschlüsselter Cache, Türöffner zu Ressourcen) | Nutzer: „die schwereren Hexagon-Rätsel nur Kernherausforderungen … die einfacheren mit Quadraten zwischendurch“ |
| **Prozedural** je Durchgang (Seed), feste Bausteine möglich | Nutzer: „jedes Mal neu … bestimmte Features fest einbauen“ |
| **Drehen + fehlende Stücke** in einem Rätsel | Nutzerwahl |
| **Maximale Zugzahl** als Druck. Kern: Scheitern kostet Naniten, sofort neues Rätsel. Quadrat: keine Strafe, kein zweiter Versuch, Cache/Tür bleibt für den Durchgang zu | Nutzer |
| Medium je Fraktion (Solaris Kühlflüssigkeit, F10 Strom), nur Optik; reines Rätsel ohne Kampf; 2D-Overlay | Nutzerwahl (Overlay war Empfehlung Claude: Lesbarkeit im Hochformat) |
| **Twist je Fraktion:** Factory 10 = Zahnrad-Ketten, Solaris = Samen wachsen nach (statt Ablage) | Nutzer wünschte einen spielerischen Unterschied je Fraktion; aus je drei Vorschlägen gewählt (verworfen: Kurzschluss, Schaltkreise / Lebende Triebe, Verwurzeln). Zahnrad-Ketten werden aus dem gelösten Zustand mit Kettenzügen verdreht, damit jedes Rätsel lösbar bleibt |
| Prototyp **ohne Zugbegrenzung** (Nutzer: „sonst krieg ich nicht raus, wie das gemeint ist“); Zugzahl bleibt für das Spiel geplant | Prototyp `docs/prototypen/leitungsraetsel.html` |

## 15.12.2026 – Leitungs-Rätsel im Spiel (Nutzer: „bau das Leitungs-Rätsel ins Spiel ein“)

| Entscheidung | Begründung |
|---|---|
| Kern-Rätsel (Sechseck) an der **Lichtung** (`sol-1`, `coreChallenge: 'conduit'`): **Konsole** statt Kern-Rudel an derselben Stelle, gleiche Knoten-ID (Fortschritt und Würfe des Areals bleiben gleich). Gelöst = Kern-Herausforderung geschafft, der Traktorstrahl holt danach den Energiekern | Lichtung hat die Baumkrone (game-design 3.1); Absturzstelle und Sonnenfeld haben schon Wellenrudel bzw. Schiffskampf |
| **Verschlüsselte Caches** (Quadrat) in allen Arealen: 40 % der normalen Caches (PH, eigener Zufall), Schloss über der Kiste. Hinfliegen öffnet das Rätsel; gelöst = Traktorstrahl holt den Cache, gescheitert = für diesen Durchgang zu. Inhalt vorerst ein normaler Cache ([OFFEN]) | Auslegung Claude; Türöffner warten, bis es Türen im Areal gibt |
| Medium und Twist nach der **Fraktion des Areals** (Solaris-Areale: Samen, Absturzstelle: Zahnrad-Ketten und Ablage) | game-design 3.1 |
| Zuggrenze = kürzeste Lösung (vom Generator gerechnet) + 6 (Sechseck) bzw. + 4 (Quadrat), PH. Kern-Scheitern −15 % des Naniten-Vorrats (PH); ein Versuch braucht so viel im Vorrat, sonst erst zurück zum Hangar (sonst wären Versuche bei leerem Vorrat kostenlos). **Aufgeben zählt als Scheitern** (sonst könnte man vor der Grenze abbrechen und dasselbe Rätsel neu beginnen) | Auslegung Claude, Zahlen aus dem Prototyp |
| Jedes Kern-Rätsel hat einen eigenen Seed aus Areal-Seed, Knoten und Versuchszahl (`conduitTries` im Areal-Fortschritt); neuer Durchgang = neue Rätsel. Spielstand bleibt v6 (nur optionale Felder `opened`, `sealed`, `conduitTries`) | deterministisch, kein Umbau des Spielstands nötig |
| Kürzeste Lösung: der Generator rechnet auch die beste Zuordnung der Ablage-Stücke zu den Lücken (der Köder kann zufällig passen). Test: 480 Rätsel (40 je Fraktion und Größe) werden mit genau dieser Zugzahl gelöst | im Prototyp war die Zahl manchmal zu hoch |
| **Zeitbegrenzung statt Zugzahl** (Nutzer: „Diese Zugbegrenzung bestraft Ausprobieren … man soll ausprobieren können“; „relativ hoch ansetzen, es soll nur ein Side-Feature sein“): Sechseck 5:00 min, Quadrat 2:30 min (PH), Züge frei. Die Uhr läuft im Overlay; je Bild zählen höchstens 250 ms, Zeit im Hintergrund zählt also nicht. Ablauf = Scheitern (Kern: Naniten, neues Rätsel; Cache: für den Durchgang zu). Bisher: Zuggrenze = kürzeste Lösung + 6 bzw. + 4 | Nutzer |
| **Abfrage vor dem Rätsel** (Nutzer: „die Auswahl, ob man es jetzt öffnen oder weiterfliegen will … sonst ist die Loot Cache weg“): am verschlüsselten Cache und an der Kern-Konsole erst „Rätsel starten“ oder „Weiterfliegen“ (mit Zeit und Folgen des Scheiterns). Weiterfliegen kostet nichts, der Cache bleibt verschlüsselt liegen und fragt beim nächsten Antippen erneut. Nach einem gescheiterten Kern-Rätsel startet das neue Rätsel direkt per Knopf. Überfliegen löst nie ein Rätsel aus (nur gezieltes Anfliegen) | Nutzer; Kern-Konsole gleich behandelt (Auslegung Claude) |

## 15.12.2026 – Tutorial-Ablauf (Nutzer)

| Entscheidung | Begründung |
|---|---|
| Nach jeder Wahl kämpft man gegen **Drohnen der passenden Rolle**, nicht gegen den nicht gewählten ARC | symmetrische Kämpfe (Molok gegen Kingx usw.) ergeben keinen Sinn |
| Reihenfolge **Frontliner → Support → DPS** (*später am Tag geändert: DPS → Frontliner → Support, siehe unten*); Kampfgröße wächst 1 → 2 → 3 eigene ARCs, danach normale Bodenkämpfe (z. B. Kaliber + 2 Drohnen) | Nutzer; bisher „erst ein DPS, dann drei“ |
| **Frachter = spielbares, lineares Story-Areal**, mit dem Kiel normal beflogen; am Ende Kampf gegen **Saboto + Drohnen** (siehe unten), danach ist der Energiekern des Frachters beschädigt → Absturz | Nutzer |
| Einstieg: **Schiffs-Check** des Kiel durch den Monarc (Naniten, Squad-Plätze), dann meldet der Frachter-Computer ungewöhnliche Aktivität und schickt eine Security-Einheit in den Sektor → Beginn des Missverständnisses | Nutzer |
| Nickname **vor** dem Schiffs-Check | Nutzer |
| Endgegner des Frachters: **Saboto + Drohnen** | Nutzer |
| Security-Drohnen der **gewählten Rolle**; Werte nach einem **gedachten Durchschnitts-ARC von Factory 10** | Drohnen begleiten hier keinen ARC (35-%-Regel greift nicht) |
| **Übernehmen:** Station mit zwei Kapseln, antippen öffnet und zeigt Details, bestätigen oder andere Kapsel antippen | Nutzer |
| **Naniten im Tutorial unbegrenzt** (Frachter versorgt) | Nutzer |
| **Frachter nur einmal spielbar**, danach wird der Knoten zur Absturzstelle | Nutzer; Ausnahme von „Story-Areale wiederholbar“ |
| Drohnen-Zuordnung: Frontliner → Schützer, Support → Reparatur, DPS → Nahkampf (Hysterio) / Fernkampf (Kaliber); Gegner spiegeln die eigene Aufstellung (1 → 2 → 3 Drohnen) | Vorschlag Claude, Nutzer: „passt so“ |
| **Missverstandener Befehl:** letzte Durchsage nach Saboto „Intruder at core sector. Cut its power supply.“ → der Monarc kappt die Kernleitung selbst → Energiekern beschädigt → Absturz | Vorschlag Claude, Nutzer: „passt so“; erfüllt „durch den eigenen Befehl besiegt“ (story.md Akt 1, Schritt 2) |

## 15.12.2026 – Tutorial: Skript-Gerüst angenommen, Schritt 1 im Spiel (Nutzer)

| Entscheidung | Begründung / Wo |
|---|---|
| Alle Vorschläge aus `docs/tutorial-frachter.md` angenommen: kein Energiekern im Frachter (F1), Niederlage = sofort wiederholen, voll repariert (F2), Bodenkämpfe gegen die nicht gewählten ARCs (F3), **freies Setzen** wie im Rudelkampf, Arena mit Frachtkisten (F4), Kiel startet angedockt (F5), Rebond-Antenne offline bis zum Außenposten (F6), ein optionaler verschlüsselter Cache (F7), Schrott als Beute (F8), Karte als Schlauch aus Decks (F9), Durchsagen als Arbeitsfassung (F10) | Nutzer: „Passt alles so, fang mit Schritt 1 an“ |
| *Bisher (13.12.2026):* „Das Squad-Aufstellungsraster gilt nur noch für Schiffskämpfe und das Tutorial“. Jetzt setzt man auch im Tutorial frei (F4) | F4 |
| **Schritt 1 im Spiel:** Frachter als festes Deck (`src/meta/freighter.ts`, `src/render/deck3d.ts`), nicht prozedural | lineares Tutorial: Ablauf und Lernziele sind fest geplant |
| Gänge 9 Einheiten breit, Sperre in der Mitte: ohne Kontakt kommt man nicht vorbei (wie Pass-Wächter, getestet) | Auslegung Claude |
| Karten sind jetzt **Insel oder Deck** (`IslandMap` / `DeckMap`); der Frachter steht in `STORY_AREALS`, nicht in `AREALS` (Insel-Areale der Akt-Karte bleiben unverändert) | Auslegung Claude |
| Zugang vorerst über den Story-Knoten **Frachter** auf der Akt-Karte, mit dem jetzigen Aufgebot; Stationen und Sperren sind Platzhalter, bis Übernehmen (Schritt 2) und Kämpfe (Schritt 3, 6) da sind | zum Ausprobieren auf dem Handy |

## 15.12.2026 – Tutorial Schritt 2: Übernehmen (im Spiel)

| Umsetzung | Wo / Auslegung |
|---|---|
| Station: zwei Kapseln nebeneinander, antippen öffnet und zeigt Details, bestätigen mit „*Name* übernehmen“; die Wahl ist endgültig, die gewählte Kapsel steht danach offen und leer | Nutzer (15.12.2026); `stationPrompt` in `terrain-screen.ts` |
| Details = dieselben Angaben wie in der Sammlung (keine neuen Beschreibungstexte) | Auslegung Claude |
| Übernommene ARCs bilden ein eigenes **Tutorial-Team** (`ArealProgress.picks`), nicht das Aufgebot; die Tutorial-Kämpfe nutzen nur dieses Team | Auslegung Claude: funktioniert unabhängig vom Spielstand; Übergabe in den Hangar mit Schritt 7 |
| Sperren erst mit genug ARCs (1 → 2 → 3), sonst dreht das Schiff ab | Auslegung Claude: Kampfgröße wächst mit jeder Station |
| Porträt in Ganzkörper-Ansicht für die Kapseln (`arcPortrait(…, full)`) | Lesbarkeit |

## 15.12.2026 – Schranken im Frachter, Sichtweite, Warnzeichen (Nutzer, Playtest)

| Entscheidung | Wo / Auslegung |
|---|---|
| **Schranken:** Die Wege zu den Security-Drohnen öffnen sich erst nach der Kapselwahl. Je eine Schranke vor Sperre 1–3, zu bis Frontliner / Support / DPS übernommen ist; zu = blockiert den Flug, Drohnen dahinter bemerken das Schiff nicht; nach der Wahl fährt der Schlagbaum sichtbar hoch | Nutzer; `freighter.ts` (`DeckGate`), `deck3d.ts` (`buildGate`), `terrain-view.ts` |
| *Bisher (Schritt 2):* Man konnte bis an die Drohnen fliegen und bekam erst dort den Hinweis, dass ARCs fehlen | bleibt nur als Rückfallebene |
| **Sichtweite wilder Rudel +50 %:** 7,5 → 11,25 Felder (`SIGHT`). Das Verteilen der Rudel und Funde rechnet weiter mit dem alten Maß (`PLACE_SIGHT` = 7,5), damit die Inseln gleich bleiben; dadurch überlappen sich Sichtkreise öfter, Durchschlängeln wird schwerer | Nutzer; Auslegung Claude für die Verteilung |
| **Warnzeichen „!“ kleiner:** 60 % der bisherigen Größe (`SIGN_SCALE`) | Nutzer |

## 15.12.2026 – Tutorial Schritt 3: Security-Drohnen und die drei ersten Kämpfe (im Spiel)

| Umsetzung | Wo / Auslegung |
|---|---|
| Security-Drohne = F10-Drohne der Art, Werte aus dem **gedachten F10-Durchschnitts-ARC** (Mittel aus Integrität, Rüstung, Schaden je Sekunde aller F10-ARCs) × `SECURITY_SHARE_PM`; Art-Abweichungen wie bei allen Drohnen | Nutzer („Durchschnitts-ARC“); Auslegung Claude: Mittelwert über alle sieben F10-ARCs |
| `SECURITY_SHARE_PM` = **50 % (PH)** | Auslegung Claude nach Simulation (siehe unten); **Balancing beim Nutzer** |
| Kampf nur mit dem Tutorial-Team, immer voll repariert; freies Setzen, Arena 16 mit 3 Frachtkisten; kein Fang, keine Kernschmelze | F2, F4, F6 |
| Zeitlimit (240 s) im Tutorial = Drohnen ziehen sich zurück, Weg frei, keine Beute | Auslegung Claude: das Tutorial darf nicht festhängen |
| Niederlage: „Nochmal“ (voll repariert) oder „Zurück“ | F2 |
| `makeDrone` hat einen optionalen Anteil (`sharePm`, Standard 35 %); Rudel-Drohnen unverändert | Code |

**Simulation (15.12.2026, je 8 Kämpfe, einfache Aufstellung: Frontliner vorn, Rest dahinter; Sieg / Ø Dauer; „Patt“ = Zeitlimit 240 s):**

| Anteil | Sperre 1 Molok | Sperre 1 Kingx | Sperre 2 (4 Kombinationen) | Sperre 3 (8 Kombinationen) |
|---|---|---|---|---|
| 100 % | 0/8 (Patt) | 8/8, 125 s | Kingx+Rotor 0/8, alle anderen 0/8 (Patt) | 6–8/8, 48–128 s |
| 70 % | 8/8, 206 s | 8/8, 100 s | nur Kingx+Rotor 8/8, sonst 0–1/8 (Patt) | 6–8/8, 44–87 s |
| **50 % (gewählt)** | 8/8, 146 s | 8/8, 75 s | 6–8/8, 67–135 s (Molok+Rotor 2× Patt) | 6–8/8, 28–76 s (Molok+Rotor+Kaliber 2× Patt) |
| 35 % (wie Rudel-Drohnen) | 8/8, 105 s | 8/8, 53 s | 6–8/8, 40–97 s (Molok+Rotor 2× Patt) | 6–8/8, 20–71 s |

Befund für den Balancing-Durchgang: Verluste gibt es kaum; das Problem sind **Patts**, weil die Reparatur-Drohne den Schützer schneller heilt, als schwache Teams (Molok, Molok + Rotor) Schaden machen. Molok allein braucht gegen eine Schützer-Drohne über 2 Minuten.

## 15.12.2026 – Tutorial: Reihenfolge DPS → Frontliner → Support (Nutzer)

| Entscheidung | Wo / Auslegung |
|---|---|
| Stationen in der Reihenfolge **DPS (Kaliber/Hysterio) → Frontliner (Molok/Kingx) → Support (Trombus/Rotor)**; *bisher Frontliner → Support → DPS* | Nutzer; `FREIGHTER_STATIONS`, Schranken folgen der Station davor |
| Security-Drohnen spiegeln weiter die eigene Aufstellung: Sperre 1 Schadens-Drohne, Sperre 2 + Schützer, Sperre 3 + Reparatur; die Schadens-Drohne richtet sich nach dem gewählten DPS | Auslegung Claude (Zuordnung Rolle → Drohne wie angenommen) |
| Bodenkämpfe im Frachtraum unverändert (nicht gewählter DPS, dann nicht gewählter Frontliner) | unverändert |

**Simulation mit der neuen Reihenfolge (50 % PH, je 8 Kämpfe, Frontliner vorn):** alle Kombinationen 8/8 Siege, keine Patts. Sperre 1: Kaliber 9 s, Hysterio 20 s; Sperre 2: 28–39 s; Sperre 3: 21–38 s. Die Patts der alten Reihenfolge (Molok allein gegen Schützer, Molok + Rotor gegen Schützer + Reparatur) fallen weg, weil jetzt immer ein DPS dabei ist und die Reparatur-Drohne erst kommt, wenn das Team vollständig ist.

## 15.12.2026 – Tutorial Schritt 4: Durchsagen als Textboxen (im Spiel)

| Umsetzung | Wo / Auslegung |
|---|---|
| Funkbox unten mit Sprecher und einlaufendem Text, Antippen = weiter; Karte ruht, solange sie offen ist | `src/ui/comm.ts`; Auslegung Claude |
| Texte in Englisch wie im Skript-Gerüst (Arbeitsfassung, F10) | F10 |
| Skript datengetrieben (`FREIGHTER_SCRIPT`: Auslöser → Sätze), jede Durchsage einmal je Durchgang (`ArealProgress.seen`, optional, Spielstand bleibt v6) | Auslegung Claude |
| Zeitpunkte: Durchsage 2–4 direkt nach dem Übernehmen, 5 nach Sperre 3, „… or not.“ beim Kontakt mit dem ersten Fracht-ARC, 6 nach dem zweiten Bodenkampf, „Recalibrating.“ bei Niederlage | Auslegung Claude nach Skript-Gerüst |

## 15.12.2026 – Tutorial Schritt 5: Nickname und Schiffs-Check (im Spiel)

| Umsetzung | Wo / Auslegung |
|---|---|
| Intro: Kurzschluss (Flackern) → Satz des Monarc → Nickname → Schiffs-Check → „No ARCs …“ → Durchsage 1 → Abdocken | Skript A0; `freighterIntro` |
| Nickname höchstens 16 Zeichen (PH), Fenster lässt sich nicht wegtippen; gespeichert als `GameState.nickname` (optional, v6), in der Funkbox als „*Name* · Monarc“ | Auslegung Claude |
| Schiffs-Check als Fenster (Punkte erscheinen nacheinander), nicht im Schiff-Menü selbst | Auslegung Claude: das Schiff-Menü gibt es im Terrain noch nicht als eigenen Bildschirm |
| Angedockt: Kiel tief zwischen den Klammern, fliegt nicht; Abdocken = Klammern fahren auseinander, Kiel steigt auf (keine eigene Kamerafahrt) | F5; Auslegung Claude |
| Wird das Intro unterbrochen, beginnt es beim nächsten Betreten von vorn (nur Durchsage 1 kommt nicht doppelt) | Auslegung Claude |
| Fenster, die man nicht überspringen darf: `openLockedModal` (Tippen daneben schließt nicht) | Code |

## 15.12.2026 – Tutorial Schritt 6: Frachtraum und Saboto (im Spiel) und Bereinigung

| Umsetzung | Wo / Auslegung |
|---|---|
| Ein gemeinsamer Tutorial-Kampf für alle sechs Kämpfe (Sperren, Frachtraum, Kernsektor) | `tutorialFight`; Auslegung Claude |
| Frachtraum: nicht gewählter DPS (Kampf 4) bzw. Frontliner (Kampf 5) + 2 Drohnen nach Drohnen-Kern, Verschleiß 0 | F3; Skript A4 |
| Saboto + Drohnen-Kern (Schützer, Fernkampf), Verschleiß 0; danach Satz des Monarc, dann Hinweis auf Schritt 7 | Skript A5 |
| Zeitlimit im Frachter für alle Kämpfe: Gegner zieht sich zurück, Weg frei, keine Beute | wie Schritt 3 |
| Schiff-Knopf und Schiff-Menü zeigen im Frachter das Tutorial-Team statt des Aufgebots, „Frachter verlassen“ statt „Zum Hangar“ | Bereinigung (Nutzer: „alle Ungereimtheiten beseitigen“) |
| Akt-Karte: Text zum Frachter auf den jetzigen Stand gebracht; Skript-Gerüst Abschnitt 3 korrigiert (Team ≠ Aufgebot) | Bereinigung |

Simulation: siehe `docs/tutorial-frachter.md` 5 (Schritt 6). Befund für den Balancing-Durchgang: Saboto als Endgegner ist mit 26–42 s nicht schwerer als die Bodenkämpfe; der Frachtraum gegen Molok dauert am längsten.

## 15.12.2026 – Tutorial Schritt 7: Kernleitung, Absturz, Übergabe (im Spiel)

| Umsetzung | Wo / Auslegung |
|---|---|
| Neues Spiel beginnt im Frachter mit leerem Hangar; Story-Stand im Spielstand (`GameState.story`, optional, v6 bleibt) | story.md Akt 1 (Start-ARCs werden übernommen); Auslegung Claude |
| „Neues Spiel ohne Tutorial“ in den Optionen: Testaufstellung (fünf F10-ARCs) im freien Flug | zum Testen und Playtesten; Vorschlag Claude |
| Kernleitung = Verteilerkasten vorn links am Reaktor, erst nach Saboto; Kappen per Abfrage | Skript A5 („Der Spieler tippt die Kernleitung an“) |
| Absturz: Alarm, „Core failure. Emergency descent.“, Wackeln, Abblende, Meldung „Bruchlandung auf Solaria“ auf der Akt-Karte | Skript A5 |
| Übergabe: Tutorial-Team in den Hangar und alle leeren Squads; jeden ARC nur einmal, Bauplan desselben ARCs entfällt | 3.2 (jeder ARC nur einmal) |
| Frachter danach erledigt (einmalig, `tutorialDone`) | story.md 7b |
| Story-Stand springt nach dem Absturz auf den Außenposten [PH] | Absturzstelle/Außenposten sind noch keine Missionen; sonst wäre alles gesperrt |
| Kiel-Zustand „beschädigt“ noch nicht sichtbar | game-design 4.2: Zustand vorerst „repariert“ |
| Ältere Spielstände: gelten als Außenposten erreicht; Frachter einmal spielbar, Übergabe nur fehlender ARCs | Spielstand-Verträglichkeit |
| Behoben beim Testen: Bedienhinweis lag im Intro unter der Funkbox (jetzt erst nach dem Abdocken); „Frachter verlassen“ meldete „Zurück im Hangar“ | Bereinigung |

Offen für später: Story-Missionen Absturzstelle und Außenposten (dort lernt man das Fangen); Kiel-Zustände sichtbar machen.

**Fehler-Durchsicht nach Schritt 7 (behoben):**
- Während des Absturzes (0,9 s bis zur Durchsage) ließ sich die Kernleitung ein zweites Mal kappen bzw. das Schiff-Menü öffnen → Übergabe und Meldung doppelt. Jetzt sperrt der Absturz alle Eingaben im Frachter.
- Übergabe: ein ARC in Solaris-Optik zählte als der übernommene F10-ARC (dann fehlte der F10-ARC). Jetzt zählt nur dasselbe Exemplar.
- Akt-Karte: bei älteren Spielständen stand am Frachter „erledigt“ und zugleich „Frachter betreten“. Jetzt „noch nicht gespielt“ bzw. „begonnen“, nach dem Absturz „erledigt“.
- Leitungs-Rätsel: die Abfrage „Rätsel starten“ blieb unter dem Rätsel offen. Jetzt schließt sie vorher.
- Security-Drohnen: das Grundgerüst des Durchschnitts-ARCs ist jetzt ausdrücklich Molok (`AVERAGE_F10_BASE`), statt vom ersten F10-ARC in den Daten abzuhängen (Werte unverändert).

## 15.12.2026 – Startbildschirm mit drei Spielständen (im Spiel)

Nutzer: „3 Spielstände. Erster ist ein frischer, gemockt frisch. Zweiter ist ggf. der, den man immer übernimmt, falls man vorher gespielt hat. Dritter ist auch gemockt, bereits beim Außenposten und hat jeden ARC einmal. Die Spielstände zeigen jeweils den Namen des Monarc, den aktuellen Squad als Profilbilder der ARCs, die gesamte Spielzeit und den neuesten Story-Knoten.“

| Umsetzung | Wo / Auslegung |
|---|---|
| Startbildschirm vor allem anderen, jedes Mal | `src/ui/start-screen.ts`, `main.ts` |
| Platz 1 „Frisch · Test“: neues Spiel mit Tutorial; wird beim ersten Start angelegt, Fortschritt darin wird gespeichert, „Zurücksetzen“ stellt den frischen Stand wieder her | `src/meta/mock-saves.ts` `freshSave`; Auslegung Claude (gemockt = Vorlage, die man zurücksetzen kann) |
| Platz 2 „Eigener Spielstand“: derselbe Speicherschlüssel wie bisher, ein vorhandener Spielstand ist also automatisch hier; leer = „Neues Spiel“ (Tutorial); „Löschen“ leert ihn | `src/ui/store.ts` |
| Platz 3 „Außenposten · Test“: Story beim Außenposten, Frachter erledigt, jeder der 14 ARCs einmal; Squad A = Molok, Kaliber, Trombus, Baobab, Zenith, Squad B/C = die übrigen; Nickname „Testpilot“ (PH) | `outpostSave` |
| Karte je Platz: Name des Monarc (sonst „Noch ohne Namen“), aktueller Squad als Porträts (im Tutorial das übernommene Team), Story-Knoten (Name wie auf der Akt-Karte), Spielzeit; „zuletzt“ markiert den zuletzt gespielten Platz | Porträts gibt es für alle 14 ARCs (aus den Modellen gerendert) |
| Spielzeit `GameState.playMs` (optional, v6 bleibt): zählt nur bei sichtbarer Seite nach der Wahl, wird alle 30 s gesichert | `main.ts` |
| Optionen: „Spielstand wechseln“ (speichert und zeigt den Startbildschirm) | `menus.ts` |
| Nicht lesbarer Platz: wird wie bisher vor dem Überschreiben gesichert | `chooseSlot` |

## 15.12.2026 – ARC-Profilbilder aus dem Hangar-Modell (Nutzer: „Profilbilder mit dem Gesicht der ARCs … vom großen 3D-Modell ausgehend“)

| Entscheidung | Begründung |
|---|---|
| Profilbilder (`src/render/arc-portrait.ts`) werden aus dem **Hangar-Modell (LOD0)** gerendert, nicht mehr aus der Kampfstufe (LOD1) und nicht mehr aus dem „oberen Drittel“ der Umgebungsbox. `buildStaticArc` kann dafür `lod: 0` und `focus` (Segmente, Leuchten oder Anbaupunkte; nur deren eigene Teile) | Nutzer; die Kampfstufe ist für Erkennbarkeit auf Distanz gebaut, das Porträt soll Details zeigen |
| **Bildausschnitt je ARC** (Tabelle `FRAMING`): Kopf-ARCs zeigen den Kopf mit etwas Schulter (Molok, Kingx, Kaliber, Chlora); Solaris-Kuppelköpfe (Baobab, Tendril, Flare, Bloom) weiter gefasst, damit Kopfschmuck und Schultern sie unterscheiden; ohne Kopf das Erkennungsteil: Hysterio Körper + Laserkopf (schräg von oben), Trombus Schüssel + Photonenpistole, Rotor Kuppel, Saboto Gehäuse mit Sehschlitz, Zenith Sonnenscheibe, Distolio Distelkugel | Auslegung Claude („gut erkennen, welcher ARC welcher ist“); nach Bildern auf der Prüfseite eingestellt |
| Profilbilder jetzt auch in den **ARC-Karten** (Squad, Sammlung, Baupläne, „Noch nicht gefunden“ als dunkle Silhouette) und groß in den **Details**; weiter in der Naniten-Anzeige | Nutzer: „und auch an anderen Stellen“; Silhouette für nicht gefundene ARCs = Auslegung Claude |
| Kleine Bilder (< 96 Pixel) werden doppelt so groß gerendert und verkleinert (Hangar-Details flimmern sonst); je ARC und Größe einmal, danach aus dem Zwischenspeicher | Leistung auf dem Zielgerät |
| Prüfseite **`/portraets.html`** (alle 14 Profilbilder groß und in HUD-Größe; `?size=` für die Größe), nicht Teil des Spiels | zum Nachjustieren |
| Exemplare in fremder Optik (`arcId@fraktion`) zeigen vorerst das Profilbild in der eigenen Fraktionsoptik | Auslegung Claude, einfach nachrüstbar |
| Zusammengeführt mit dem Startbildschirm/Tutorial-Stand: `arcPortrait(…, full)` (Ganzkörper für die Kapseln) bleibt, rendert jetzt ebenfalls aus dem Hangar-Modell | Zusammenführung 16.12.2026 |
| **Regel (Nutzer, 16.12.2026): jedes ARC-Modell hat Detailversion (LOD0), Kampfversion (LOD1) und Profilbild.** Profilbild = Eintrag in `FRAMING` (jetzt eigene Datei `src/render/arc-portrait-framing.ts`) + PNG `docs/profilbilder/<arc-id>.png`; `npm run profilbilder` erzeugt die PNGs und `uebersicht.png`, `docs/profilbilder/README.md` zeigt sie im Repo; `tests/arc-models.test.ts` prüft alle drei Fassungen je ARC | Nutzer: „im Repo direkt erkenntlich … auch als Regel hinterlegen“ |

## 16.12.2026 – Lesbare Animationen für alle Fähigkeiten (Nutzer: „alle Fähigkeiten brauchen eine gut lesbare Animation“)

Nutzer: Rotors Angriff soll wie ein Kampfkreisel nach vorn und wieder zurück gehen, Kingx braucht bei aufeinanderfolgenden Angriffen eine bessere Animation, seine Fähigkeit sah man nicht; alle Animationen überarbeiten.

**Befund:** Die Simulation meldete zwar, *welche* Fähigkeit ausgelöst wurde (`ability`-Ereignis mit `kind`), die Modelle bekamen das aber nicht. Jedes Modell zeigte deshalb für beide Waffen dieselbe, oft veraltete Animation aus dem Designsystem (Kingx z. B. „Überdrehen“ = nur schneller drehende Scheiben). Radien waren Schätzwerte, Betroffene wurden nicht gezeigt, die Aussaat-Fläche gar nicht.

| Umsetzung | Wo / Auslegung |
|---|---|
| Modell erfährt Art und Werte der Fähigkeit sowie die **tatsächlich Betroffenen** (Treffer, Schild, Reparatur, Zug, Bereinigen aus den Ereignissen desselben Schritts), Mittelpunkt einer Aussaat, Ziele eines Streufeuers | `ArcRig.ability(kind, info)`, `ArenaView.abilityInfo` |
| **Gemeinsame Lesbarkeits-Ebene** je Art über der Modell-Animation: Ansage (ARC leuchtet auf, Ring in der Wirkungsfarbe), Flächen im **echten Radius** (Welle bzw. Ring für die Wirkdauer), jedes getroffene Ziel aufblitzen lassen, Provokation als rote Linie zum Verursacher, Zielmarke (schrumpfender Ring) bei Einzelziel-Fähigkeiten bis zum Treffer, Strahl-Wirkbereich am Boden (Linie bzw. Fächer) | `src/render/arcs/ability-fx.js` |
| Wirkungsfarben: Schaden/Debuff rot, Verwundbar rot, Schild blau, Reparatur grün, Buff gelb, Puls violett, Virus/Befall Virusfarbe, F10-Störung F10-Farbe | `COL` in `ability-fx.js` (Auslegung Claude) |
| **Name der Fähigkeit** steigt beim Auslösen kurz über dem ARC auf (1,4 s, weißes Schild mit Farbstreifen der Wirkung) | `src/render/ability-label.ts` |
| Rundum-Fähigkeiten (Rundumschwung, Drehangriff, Rundumschlag, Verwundumschlag): der ganze ARC dreht sich (2–3 Umdrehungen), Funkenkreis im Radius | `SPIN` in `ability-fx.js` |
| Aussaat-Flächen der Simulation werden jetzt gezeichnet (Ring im Radius, aufsteigende Funken, solange sie wirken) | `ArenaView.drawZones` |
| **Rotor**: Normalangriff = Kreisel dreht hoch, schießt bis zur Berührung zum Ziel vor, prallt ab und fährt zurück (0,5 s), Schleifspur; Zentrifugalschlag = größerer Vorstoß mit rotem Aufprall; Verwundumschlag = Wirbel an Ort und Stelle | `defs/rotor.js` |
| **Kingx**: Schlagfolge abwechselnd links/rechts; der nächste Arm holt während des Ausholens der Simulation aus (`windup`, neu im Modell-Eingang), schlägt beim Treffer nieder und federt zurück, mit Ausfallschritt; beide Arme folgen weich (keine Sprünge bei schnellen Folgen). Drehangriff/Rundumschlag: Arme weit auseinander, zwei Umdrehungen | `defs/kingx.js`, `ArcRigInput.windup` |
| **Molok** Rundumschwung: Arm zur Seite, zwei Umdrehungen, Staub | `defs/molok.js` |
| **Hysterio** Dauerschnitt: Strahl über das Ziel hinaus in der Länge der Simulation, Linie am Boden; Brennfächer: Strahl schwenkt im Fächer (Winkel, Reichweite aus der Simulation), Fächer am Boden | `defs/hysterio.js` |
| **Zenith** Sonnenschlag: ein kurzer, dicker Einschlag statt 3-s-Dauerstrahl (der bleibt beim Brennpunkt), Ziel aus der Simulation | `defs/zenith.js` |
| **Tendril** Dornenpeitsche: die Ranke fegt einmal im Kreis (Radius der Fähigkeit) | `defs/tendril.js` |
| **Baobab** Dornenschild rot, Wurzeln schlagen grün; Provokationsradius bleibt für die Wirkdauer sichtbar | `defs/baobab.js`, `ability-fx.js` |
| **Trombus** Funkenschirm: Schildhülle an jedem Verbündeten im Radius | `defs/trombus.js` |
| **Chlora** Aussaat: Samen fliegen in die Fläche; Aufplatzen: Heilstoß auf alle Reparierten | `defs/chlora.js`, `ability-fx.js` |
| **Bloom** Verwelken: Pollenstoß aufs Ziel, Puls fließt sichtbar ab (bisher dieselbe Animation wie Pulsieren) | `defs/bloom.js` |
| **Saboto** Funkstille: Störsender sendet rundum, Blitze auf alle Getroffenen (bisher Einzelschuss wie Lockout) | `defs/saboto.js` |
| **Distolio** Mehltau: Sporenballen fliegt in die Fläche, Sporenwolke im Radius (bisher Einzelblitz wie Befall) | `defs/distolio.js` |
| Prüfseite **`/animationen.html`**: ARC oder Drohne mit Waffe nach Wahl im echten Kampf, Fähigkeit alle 4 s oder auf Knopfdruck, Zeitlupe; `?manual` für Prüfläufe mit fester Zeit (`window.advanceMs`) | `src/animationen.ts`, nicht Teil des Spiels |

Nur Darstellung: Simulation, Werte und Balancing unverändert.

## 17.12.2026 – monARC-Porträt: KI-Bild statt 3D-Büste, nur Mundbewegung (Nutzer)

Ziel war eine Büste des monARC für die Funkbox (story.md 7a), mit Sprechen und Gefühlen als Animation. Arbeitsstand in der Galerie „monARC – Köpfe-Galerie“ (Design-Canvas, https://claude.ai/artifact/Sx5Tm5xEfZj7vtXmuPBv6A).

| Schritt | Ergebnis |
|---|---|
| 10 Büsten-Vorschläge als 3D-Code (Low-Poly, Toon, Umriss), Gefühle + Sprechen | Nutzer: zu clownig, dann „zu Schrottplatz“, nicht „hochentwickelte neue Form der Super-Roboter“ |
| monARC nach dem Referenzbild des Nutzers (Gemini) in 3D nachgebaut | kommt nicht an die Referenz heran |
| Vier Ansätze ohne 3D: A Ebenen-Porträt (Referenzbild, Teile ausgeschnitten), B Hologramm, C Vektor (nachgezeichnet), D Signal (nur Visierband und Wellenform) | **A und B sehen am besten aus**; C und D verworfen |
| Gefühle über schräge oder hochgezogene Brauenplatten und Visierform | Nutzer: „sieht komisch aus, dann lieber nur Mundbewegung“ |

**Entscheidung:** Funkbox-Porträts sind **KI-Bilder**, die der Nutzer erzeugt. Im Spiel bewegt sich **nur der Mund**: Die Kinnplatte ist ausgeschnitten und fährt im Silbentakt herab, dahinter leuchtet ein Sprechlicht. Keine Gefühle. Ausnahme vom Grundsatz „alle Assets als Code“ (tech-and-style 7).

**Offen:** Darstellung A · Ebenen oder B · Hologramm. Weitere Porträts entstehen nach `docs/portraet-prompts.md`.

**Im Repo:** `docs/portraet-prompts.md` (Regeln + Prompt-Vorlage), Prototyp `docs/prototypen/funkbox-portraet/` (`index.html`, `portraits.js`, `monarc.png` = Referenz des Nutzers, freigestellt). Die Modi `vektor` und `signal` sowie die Gefühls-Rigs stehen nur noch zum Vergleich im Prototyp. Noch nicht im Spiel eingebaut.


## 17.12.2026 – Pause vor dem Auslösen der Fähigkeit (Nutzer: „füllt sich die Pulsanzeige, wird erst die jeweilige Angriffs- oder Bewegungsanimation ausgeführt, dann kurz gewartet und erst dann die Fähigkeit ausgelöst“)

Rückfrage: gemeint ist die **laufende** Angriffs- bzw. Bewegungsanimation (nicht ein neuer Ansatz der Fähigkeit selbst).

| Auslegung | Umsetzung |
|---|---|
| Laufender Angriff endet | Wie bisher: ein begonnenes Ausholen löst noch aus; mit vollem Puls beginnt danach kein neuer Angriff mehr | `phaseAttacks` |
| Kurze Pause | `ABILITY_PAUSE_MS` = 400 ms (PH): keine Bewegung, kein Angriff, kein Puls; danach erst die Fähigkeit (`Unit.abilityPauseUntilMs`). In der Pause klingt die Angriffsanimation (Rückstoß, Nachschwung) aus und das Laufen blendet aus | `src/sim/battle.ts` |
| Nur wenn die Fähigkeit wirken kann | `canCastAbility` prüft dieselben Bedingungen wie das Auslösen (Ziel in Reichweite, Gegner im Radius …), ohne etwas zu verändern. Sonst kein Stillstand: der ARC läuft und kämpft weiter, bis es passt | `canCastAbility` |
| Ziel stirbt in der Pause | Fähigkeit löst nicht aus, Puls bleibt voll, ARC macht normal weiter |  |
| Abbruch | Erschütterung (Terra-Beben) und Verwelken (Puls genommen) beenden die Pause |  |
| Für alle | Simulation, gilt für jeden ARC und jede Drohne; Darstellung unverändert (die Fähigkeitsanimation startet weiterhin mit dem Auslösen) |  |

**Folge fürs Balancing:** Jede Fähigkeit kommt 0,4 s später, in dieser Zeit greift der ARC nicht an. Wert ist ein Platzhalter für den Nutzer.

## 17.12.2026 – Arena 13 für alle Rudelkämpfe, Kamera ohne Zoom (Nutzer, Screenshot aus dem Simulator)

| Entscheidung | Umsetzung |
|---|---|
| **Arena 13** (Sechseck) für alle Rudelkämpfe, bisher 16 (Grund damals: Hysterio-Strahl Länge 16) | `PACK_ARENA_SIZE` = 13 000 (`src/meta/pack-fight.ts`); damit auch Schiffskampf und Frachter-Tutorial. Wellenkampf: Kreis 13 (`WAVE_ARENA_SIZE`, Auslegung Claude: „alle Rudelkämpfe“). Folge: Das Wrack der Absturzstelle liegt nicht mehr in der Wellen-Arena, sie hat dort keine Gelände-Hindernisse mehr |
| **Kamera bleibt im Abstand der Aufstellung**, kein Zoom, nur leichter Schwenk nach links/rechts | `follow` in `src/render/arena-view.ts`: Abstand und Höhe aus dem frontalen Aufstellungsbereich (auch beim freien Setzen), im Kampf seitlicher Schwenk auf die Mitte der lebenden Einheiten, höchstens bis 0,4 Felder über den Arenarand (`CAM_PAN_EDGE`, PH); während der Aufstellung kein Schwenk |

## 27.12.2026 – Umbau auf Godot, Optik, neues Spieldesign

**Auftrag des Nutzers (27.12.2026), drei Teile:** 1. komplett auf Godot umbauen, 2. die Optik glattziehen, 3. die Fehler im Spieldesign korrigieren und erklären.

### Vom Nutzer entschieden

| Punkt | Entscheidung | Bisher |
|---|---|---|
| Technik | **Godot**, vollständig. „Die Web-Variante reicht einfach nicht für ein richtiges Spiel aus.“ | TypeScript, Three.js, PWA |
| Grundgefühl | **Autobattler verschmilzt mit Monster-Fänger**: wilde ARCs fangen, Teams bauen, ARCs stark individualisieren | zu nah an Botworld Adventure (Einschätzung des Nutzers) |
| Charger | verändert die **Elementbelastung** | geplant ab Akt 3 |
| Skilltree | verändert den **Charakter** (Beispiel: Feuer-Kingx mit Schaden ↔ Kingx mit Sustain und Schwächen, Chaos-Charger) | geplant ab Akt 2 |
| Kampfgrößen | wilde ARCs: **3 eigene**, andere Protagonisten: **5 gegen 5** | 3 gegen Rudel, 5 gegen 5 im Schiffskampf |
| Plan | **Aufstellungen mit einem Ziel** und **verschiedene Taktiken** | freies Setzen |
| Spielwert | Taktiken ausprobieren, Welt und Geschichte entdecken, ARCs verbessern | – |
| Optik | Was **groß** gezeigt wird, ist **detailliert**. Was **klein** gezeigt wird, bleibt **eindeutig erkennbar**. Gilt für ARCs, Schiffe, Fähigkeiten, Umgebung | ein Modell, für klein nur ausgedünnt |

### Vorschläge von Claude, so umgesetzt [ENTWURF]

Begründung je Punkt: `design-diagnose.md`. Alle neuen Zahlen sind PH.

| Punkt | Umsetzung | Ersetzt |
|---|---|---|
| Drei Säulen **Fangen · Formen · Planen**, alle ab Akt 1; spätere Akte vertiefen sie | game-design 1, 10 | „jeder Akt schaltet genau eine Mechanik frei“ |
| Vier Aufstellungen im Kreis: **Wall → Keil → Zange → Fächer → Wall** | `src/data/plan_data.gd` | freies Setzen, runde Arena |
| Fünf Taktiken: **Instinkt, Fokus, Jagd, Leibwache, Salve**; im Kampf wechselbar | `plan_data.gd`, `battle.gd` | Zielregel je Typ (ist jetzt *Instinkt*) |
| **Material zählt:** Holz brennt, Stahl leitet; Erde und Chaos wirken überall gleich | `src/data/element_data.gd` | Material nur Optik |
| **Chaos** ist ein eigenes Element: reihum verwundbar, zersetzt, Reparatur gesperrt, Fähigkeit blockiert | `element_data.gd` | – (Idee „Chaos-Charger“: Nutzer) |
| **Skilltree:** drei Wesenszüge mit je vier Knoten, der vierte ist ein Schlüsselknoten (ein Energiekern, nur einer aktiv), sonst kostenlos umlernbar. *Überholt am selben Abend: siehe nächster Abschnitt* | `src/data/skill_data.gd` | Upgrades 1–5 mit Chips |
| Fang ist **sofort dein ARC**, mit Namen und **Eigenart**; mehrere vom selben Typ erlaubt; mehrere Kapseln je Kampf, solange welche da sind | `src/data/quirk_data.gd`, `src/meta/game.gd` | Bauplan, jeder ARC einmal, sieben Kämpfe Pause |
| **Stufen 1–8** aus Erfahrung, +3 % je Stufe | `src/sim/build.gd` | – |
| **Volle Reparatur** nach jedem Kampf, bei Niederlage kein Verlust, „Noch mal“ mit Tipp | `battle_screen.gd` | Verschleiß, Naniten |
| **Feste, begehbare Welt** mit acht Gegenden; der Monarc läuft, drei ARCs folgen; der Kiel ist Schnellreise | `src/world/` | gewürfelte Inseln, Flug mit dem Schiff |
| **Rivalen** Rusk, Nadir, Thessa (Namen PH) bringen einem ihre Taktik bei | `src/world/zone_data.gd`, `src/meta/story.gd` | Schiffskämpfe |
| Höchstens zwei Drohnen je Rudel, später reine ARC-Rudel | `zone_data.gd` | 1 ARC + 2 bis 5 Drohnen |
| Kleineres rechteckiges Feld, 25 % mehr Schaden für alle, **Überhitzung** ab 40 s | `PlanData.RULES` | Arena 13 rund, Kernschmelze |
| Jeder ARC zählt genau für **eine** Fraktion | `src/sim/traits.gd` | fraktionsfreie Exemplare, Adapter ½ |
| Funkbox: der Monarc in Darstellung **A · Ebenen**, vorläufig; die anderen mit Bild ihres Modells | `src/ui/comm_portrait.gd` | A oder B bleibt **[OFFEN]** (Nutzer) |
| Texte zum Testen auf Deutsch, Ziel bleibt Englisch [FEST] | `src/meta/story.gd` | – |

### Unverändert übernommen

Alle 14 ARCs mit **Grundwerten, Passiven, Waffen und Fähigkeiten** des Nutzers, die Kampfregeln (Schritt für Schritt gegen die alte Simulation geprüft), Fraktionen und Materialien, die Regeln der Leitungs-Rätsel, Figuren und Geschichte, Teamfarben, Designsystem, Porträt-Regeln, „Musik entsteht in einer eigenen Sitzung mit BeepBox“.

### Was mit dem alten Stand passiert ist

- **Web-Code entfernt**, vollständig in Git: letzter Stand ist Commit `b594fae`. Zurückholen: `git checkout b594fae -- src index.html package.json …`
- **Docs der Web-Fassung** (game-design, tech-and-style, glossar, messungen, story) liegen in `docs/archiv/`, inhaltlich unverändert.
- **Alte Spielstände** passen nicht zur neuen Fassung.

### Beobachtungen zu den Werten des Nutzers (nicht geändert)

In sonst gleichen Teams gewinnt **Kaliber** 81 %, **Flare** 23 %, **Tendril** 38 %, Rotor 43 %, Zenith 45 %, alle anderen 48 bis 54 % (`messungen.md`).

### Offene Fragen an den Nutzer

D1 bis D7 in `design-diagnose.md`: Laufen oder Schiff · mehrere je Typ · Eingriffe im Kampf · Chaos-Schwächen · Kosten des Schlüsselknotens · gewürfelte Areale · Namen der Rivalen.

## 27.12.2026 – Rückmeldung nach dem ersten Spielen (Version 0.2.1 → 0.3.0)

> Nutzer: „In den Aufstellungen direkt auf dem Feld sollte man auch wechseln können. Im Kampf ist schlecht lesbar, wer was macht. ARCs gehen nicht rückwärts, sondern drehen immer um. Dass man jeden Knoten im Skilltree freischalten kann, ist zu beliebig. Waffenvarianten hatten wir verworfen. Es ist unklar, was Charger machen. **Der Vibe vom Game gefällt mir aber sehr, sehr gut.**“ Dazu: „In der App sollte man auch einen Aktualisieren-Button haben. Über Git Releases vielleicht.“

### Vom Nutzer entschieden

| Punkt | Entscheidung |
|---|---|
| Vibe | gefällt „sehr, sehr gut“. Bleibt die Richtung |
| Aufstellung | Wechseln direkt **auf dem Feld** |
| Rückzug | ARCs **gehen rückwärts**, statt sich umzudrehen |
| Skilltree | **Nicht alles freischaltbar**, es muss eine Entscheidung sein |
| Waffen | **Keine Waffenvarianten**, auch nicht als Knoten (bestätigt 13.12.2026) |
| Kampf | Es muss lesbar sein, **wer was macht** |
| Charger | Es muss klar sein, **was sie machen** |
| App | Knopf **„Aktualisieren“**, über GitHub-Veröffentlichungen |

### So umgesetzt [ENTWURF, Vorschlag Claude; alle Zahlen PH]

| Punkt | Umsetzung | Warum |
|---|---|---|
| **Skilltree** | Vier Reihen (Stufe 2, 3, 4, 5), aus jeder genau **einer von drei** Knoten. Schlüsselknoten: ein Energiekern und zwei Knoten desselben Wesenszugs. Umlernen 15 Schrott. Stufe 6 bis 8 nur noch Werte | Charakter entsteht durch Verzicht. Entspricht dem Konzept des Nutzers vom 13.12. („kleine Entscheidungen“) |
| **13 neue Schlüsselknoten** statt der verworfenen Waffen | `src/data/skill_data.gd` | Waffe und Fähigkeit bleiben fest, der Knoten verändert, wie man sie nutzt |
| **Alle 168 Knoten nachgemessen und angeglichen** | `tools/balance.sh nodes`, `messungen.md` | Eine Wahl zwischen einem guten und zwei schlechten Knoten ist keine. Entspricht dem Konzept vom 13.12. („ungefähr gleich viel wert“) |
| **Knotentexte nennen den Wert vorher und nachher** statt Fachwörter | `src/data/skill_text.gd` | „+30 % Anteil der Typ-Passive“ versteht niemand |
| Geschenke aus Knoten gelten für **alle Verbündeten**, nicht nur „in der Nähe“ | `battle.gd` | Die Reichweite war im Kampf nicht zu sehen |
| **Ansage** jeder Fähigkeit mit Gesicht und Namen, Kachel leuchtet mit | `unit_overlay.gd`, `battle_screen.gd` | Der Blick wird geführt, bevor etwas passiert |
| **0,7 s Pause** zwischen zwei Fähigkeiten eines Teams, 0,35 s zwischen den Teams. Ausnahme: Taktik *Salve* | `PlanData.RULES.cast_gap_ms` | Vorher lief ein Drittel übereinander |
| **Mehr Abstand** zwischen den Figuren, dafür schmaleres Feld | `space_pm`, `ARENA_3`, `ARENA_5` | Vorher standen 5 gegen 5 ständig zwei Paare ineinander. Schmaler, damit alles größer im Bild ist |
| Umriss, Bodenkreis, Schüsse, Flächen in **Teamfarbe** | `battle_view.gd` | Bei zwei gleichen ARCs erkannte man die Seite nicht. Weiter nur ein Umriss um die ganze Figur |
| Zahlen nur bei Fähigkeiten und Volltreffern | `battle_view.gd` | weniger Rauschen |
| **Grüner Pfeil** an der Lebensleiste, solange eine Fähigkeit den ARC stärkt. Legende aller Zeichen in der Hilfe | `unit_overlay.gd`, `help.gd` | Wen ein Unterstützer gerade stärkt, war gar nicht zu sehen, und die Zeichen waren nirgends erklärt |
| **Erde-Charger:** volle Ladung = Beben, wie bei allen anderen. Bisher brauchte es drei | `PlanData.RULES.quake_stacks` | löste praktisch nie aus |
| Erde und Chaos neu abgestimmt | `battle.gd` | alle vier Charger bringen jetzt gleich viel (`messungen.md`) |
| **Vorführung** in der Werkstatt mit echten Regeln, Trefferzahl je Material | `test_bench.gd`, `charger_demo.gd` | Zeigen statt beschreiben |
| Name nach dem Element: Feuer-, Erde-, Blitz-, Chaos-Charger | `element_data.gd` | „Glut“ und „Beben“ waren ein Wort zu viel |
| **Aktualisieren:** App fragt GitHub nach der neuesten Veröffentlichung, lädt die APK, prüft sie, öffnet den Android-Installer | `src/main/updater.gd`, `README.md` | Spielstände bleiben, solange der Schlüssel derselbe ist |

**Nicht geändert:** Grundwerte, Waffen, Fähigkeiten und Passiven der ARCs.

## 28.12.2026 – Neue Versionen veröffentlicht GitHub von selbst

> Frage Claude: „Soll ich das Veröffentlichen automatisch einrichten?“ Nutzer: „Den Keystore einfach als Var anlegen? Wie soll der Name der Var sein?“

| Punkt | Umsetzung | Warum |
|---|---|---|
| **Automatisch** [Vorschlag Claude, vom Nutzer aufgegriffen] | `.github/workflows/app.yml`: neue Versionsnummer → alle Tests → App bauen → veröffentlichen | Der Nutzer tippt nur noch in der App auf „Aktualisieren“, statt jede Version von Hand anzuhängen |
| Schlüssel als **Secret** `XARC_KEYSTORE`, nicht als Variable | `tools/apk.sh` liest Name, Passwort und Datei aus einem einzigen Text | Variablen stehen im Klartext in öffentlichen Protokollen. Ein Text statt drei, weil der Nutzer ihn am Handy einträgt |
| Veröffentlicht wird nur, was alle Tests besteht und die **bisherige Unterschrift** trägt | `tests/run.sh`, Prüfung in `tools/apk.sh` | Es landet ohne weiteren Zwischenschritt auf dem Handy |
| Versionsnummer **zuletzt** erhöhen | Regel in `CLAUDE.md` und `README.md` | Sie löst die Veröffentlichung aus |

**Geprüft am 28.12.2026** mit einem Probelauf auf GitHub (Wegwerf-Schlüssel, nichts veröffentlicht): alle Tests und der Bau der App in knapp einer Minute. Das Secret hat der Nutzer am selben Tag angelegt, 0.3.0 ist die erste Version auf diesem Weg.

## 28.12.2026 – Rückmeldung zu 0.3.0 (Version 0.3.1)

> Nutzer: „Ich bräuchte irgendwo eine Gamedesign-Doku. Deine neuen Entscheidungen gefallen mir teilweise echt gut, aber für mich ist noch nicht ersichtlich, warum Kaliber mit jedem Schuss den Charger auslöst. Außerdem finde ich, dass wenn jeder ARC auf jeden Charger Zugriff hat, macht es das nicht ein kleines bisschen beliebig?“
> „Kingx und Rotor haben erst mal am Anfang rumgestanden. Die Sichtbarkeit der Schüsse und der Schläge sollen bitte nicht von zusätzlichen Anzeigen auf dem Boden kommen, sondern bei den Schüssen durch eine klare Animation plus sichtbares Projektil/Strahl/was auch immer und bei Nahkämpfern durch die Schlag-Animation. Bei Kingx wäre das: rechts Schlag, links Schlag, Schlag mit beiden Armen (normaler einfacher Schlag, KEIN doppelter Schaden), und dann ist der Attack-Puls aufgeladen und ein Drehangriff kommt.“
> „Verschobene Ansicht bei Wechsel auf Jagd.“

### Vom Nutzer entschieden

| Punkt | Entscheidung |
|---|---|
| Schläge und Schüsse | sichtbar durch **Animation und Geschoss**, nicht durch Anzeigen auf dem Boden |
| Kingx | rechts, links, beide Arme (einfacher Schaden), dann Drehangriff |
| Kampfstart | niemand soll herumstehen |
| Charger | es muss ersichtlich sein, warum er auslöst |
| Doku | eine Game-Design-Doku zum Lesen |

### So umgesetzt [ENTWURF, Vorschlag Claude; alle Zahlen PH]

| Punkt | Umsetzung | Warum |
|---|---|---|
| **Schlag als Bewegung** | Ausholen, durchziehen, kurz stehen bleiben, zurück. Die Waffe kommt genau beim Treffer an und zieht eine Spur (`rig_state.gd`, `fx.gd`) | Vorher sprang die Haltung in einem einzigen Bild vom Ausholen in den Treffer. Es gab also gar keinen Schlag zu sehen |
| **Schuss als Geschoss** | Rückstoß, Mündungsfeuer, Geschoss oder Strahl in Teamfarbe, Einschlag. Volltreffer golden | Man folgt dem Schuss vom Lauf bis zum Ziel |
| **Bodenzeichen weg** | Ringe, Kegel und Bahnen sind entfernt. Es bleibt der Teamkreis und Chloras Beet | Wunsch des Nutzers |
| **Puls unter der Lebensleiste** statt am Boden, bei Schlagzählern in Feldern | `unit_overlay.gd` | Bei Kingx sieht man so: noch zwei Schläge bis zum Drehangriff |
| **Alle rücken vor** | Wall geht als Linie vor, die Mitte der Zange und die Vorhut des Fächers gehen langsam | Der Wall wartete vorher bis zu zehn Sekunden auf den Gegner |
| **Um Mitstreiter herum** | Wer im Weg steht, wird auf einer Seite umgangen | Kingx drückte gegen den Rücken eines Verbündeten und kam nicht vorwärts |
| **Ein Treffer lädt höchstens 42 von 100**, Ladung bleibt den ganzen Kampf | `ElementData.HIT_CHARGE_MAX`, `PlanData.RULES.charge_hold_ms` | Kaliber lud 80 bis 108 je Schuss. Und bei nur 3 s Haltezeit verloren langsame Schützen ihre Ladung sofort wieder |
| Werkstatt sagt, warum es bei diesem ARC schnell oder langsam geht | `ElementData.pace` | „Kaliber greift selten an, dafür lädt jeder Treffer viel.“ |
| **Lange Ansagen brechen um** | `UI.fitted`, `tests/test_layout.gd` | Der lange Text der Taktik „Jagd“ zog den ganzen Bildschirm breiter |
| **Effekte vorbereiten** | `Fx.warm()` zeichnet jeden Effekt beim Planen einmal unsichtbar | Der erste Einsatz hielt das Bild kurz an |

**[OFFEN] Charger je ARC:** Vorschlag Claude an den Nutzer: Jeder ARC verträgt nur **zwei der vier** Charger, passend zu seinem Wesen. Noch keine Antwort, darum nicht eingebaut. Tabelle: `game-design.md` 12.

**Nicht geändert:** Grundwerte, Waffen, Fähigkeiten und Passiven der ARCs.

## 28.12.2026 – Langsamer aufsteigen, Schiffsausbau, Lager, Reiter (Version 0.4.0)

> Nutzer: „Das Aufleveln fühlt sich auch noch, geht zu schnell sozusagen. Und es ist auch zu wenig. Ich glaube, wir bräuchten diese Knotenpunkte, die jetzt da sind, die könnte man durchaus mit kleineren Stat-Nodes noch ergänzen. Und da würde ich sagen, müssen wir wahrscheinlich irgendwie auch so eine Art Erweiterung wie in Pokémon durch die Arenas einführen, so dass nach der ersten Arena kann man ja, glaube ich, bis Level 12, 13 oder so Pokémon trainieren. Und sowas in die Richtung, wahrscheinlich irgendwie mit Schiffs-Upgrades, müssten wir dann auch irgendwie mit einbauen. Ansonsten werden die verschiedenen Akte sehr beliebig. Und (…) die Tabs müssen noch irgendwie intuitiver werden oder irgendwie übersichtlicher. Ich glaube auch, dass es nicht zielführend ist, dass die gefangenen ARCs alle in einer Übersicht drinstecken. (…) dass man dort diesen Bills PC hat, wo man sozusagen welche einlagern kann. Ich glaube, sowas würde diesem Spiel auch ganz gut tun (…). Und die Progression wahrscheinlich ein bisschen verlangsamen. Wie gesagt, Grind ist generell jetzt nichts Schlimmes, nur sinnloser, endloser Grind ist definitiv schwierig. Ansonsten gefällt mir, wie gesagt, die Richtung ganz gut.“
> Zum alten Skilltree (Bild der Werkstatt): „Das hier macht auch kein so riiiichtigen Sinn für mich.“

### Vom Nutzer entschieden

| Punkt | Entscheidung |
|---|---|
| Aufsteigen | langsamer, und jede Stufe soll mehr bringen |
| Skilltree | **kleine Werte-Knoten** zwischen den bisherigen |
| Stufengrenze | steigt je Abschnitt des Spiels, wie durch die Arenen in Pokémon, wahrscheinlich über **Ausbauten am Schiff** |
| Lager | gefangene ARCs nicht alle in einer Übersicht, sondern einlagern können |
| Reiter | verständlicher und übersichtlicher |
| Grind | in Ordnung, aber nie sinnlos und endlos |

### So umgesetzt [ENTWURF, Vorschlag Claude; alle Zahlen PH]

| Punkt | Umsetzung | Warum |
|---|---|---|
| **Stufen 1 bis 20** in Akt 1 statt 1 bis 8 | Je Stufe +1,2 % statt +3 %, also am Ende gleich viel | Mehr Schritte, jeder kleiner. Die Gesamtstärke bleibt, wie sie war |
| **Tempo** | Ein Aufstieg etwa alle zwei bis drei Kämpfe, wenn man jedes Rudel einmal besiegt. Rivalen geben keinen Zuschlag mehr. Das Ende der Stufen kommt erst mit dem Alpha-Rudel statt nach zwei Dritteln von Akt 1 | „geht zu schnell“. Gemessen mit `tools/levels.gd` |
| **Ein Punkt je Stufe** | Jeder Knoten kostet genau einen Punkt | Jeder Aufstieg gibt etwas zum Aussuchen. Vorher war auf Stufe 5 Schluss |
| **„Zwei kleine, dann ein großer“** | Jeder Wesenszug ist ein Weg aus vier Etappen: zwei kleine Werte-Knoten, dann ein großer. Der letzte große ist die goldene Fähigkeit | Eine einzige Regel. Man sieht von Anfang an, wohin der Weg führt, und es gibt keine Sackgasse mehr. Die alte Bedingung („zwei Knoten derselben Spalte“) war nicht zu verstehen |
| **Nie alles** | 36 Knoten, auf Stufe 20 hat man 19 Punkte: ein ganzer Weg (12) und ein gutes Stück eines zweiten | Entscheidung des Nutzers vom 27.12.2026 |
| **Zurücksetzen** für 15 Schrott, alles auf einmal | ersetzt das Umlernen einzelner Knoten. Eingebaute Energiekerne bleiben | In einem Baum hängt jeder Knoten an einem anderen |
| **Der Kiel begrenzt die Stufe** | Grenze 8 am Anfang. Jeder Rivale bringt ein Teil, das man einbaut: Rusk 12, Nadir 15, Thessa 18, Rahrion am Ende von Akt 1 20. Jedes Teil kann noch etwas anderes | Rivalen sind unsere „Arenen“. Der Einbau kostet nichts, damit niemand dafür Schrott sammeln muss |
| **An der Grenze** sammelt ein ARC noch Erfahrung für genau eine Stufe | `Game.give_xp` | Kein Kampf ist umsonst, aber mehr Kämpfe bringen auch nichts: kein endloser Grind |
| **Trupp (8) und Lager** | Im Trupp ist, wer mitläuft: 3 für wilde Kämpfe, 5 für Rivalen, der Rest zum Wechseln. Alle anderen warten im Lager und lernen dort nichts | Acht passen am Handy in eine Reihe, ohne zu wischen. Das Lager ist überall erreichbar: Zurücklaufen wäre sinnloser Weg |
| **Zwei Ebenen statt fünf Reiter** | Unten: *Trupp · Lager · Schiff*. Tippt man einen ARC an, öffnet sich seine Seite mit *Skilltree · Charger · Werte* | Vorher standen Seiten für das ganze Team und Seiten für einen einzelnen ARC gleichberechtigt nebeneinander. Man wusste nie, für wen eine Seite gilt |
| Reiter „Bauen“ aufgelöst | Charger baut man auf der Charger-Seite, Kapseln auf der Seite *Schiff* | Man baut dort, wo man es braucht |
| **Gegner** | haben die neuen Stufen (1 bis 18) und selbst kleine Knoten. Die Rivalen haben weniger Punkte, als du haben kannst | So bleibt jeder Kampf etwa so schwer wie in 0.3.1 (`messungen.md`) |
| Alte Spielstände | Stufen werden umgerechnet (5 → 12, 8 → 20, höchstens bis zur Grenze), Knoten übernommen, einmal kostenlos zurücksetzen | Niemand fängt von vorn an |

**Nicht geändert:** Grundwerte, Waffen, Fähigkeiten und Passiven der ARCs. Die großen und die goldenen Knoten sind die alten.

### Aufgefallen beim Messen (nichts davon ist geändert)

- **Wer nur der Geschichte folgt, fängt im Alten Labor ARCs, die zwei bis vier Stufen über dem eigenen Team stehen.** Sie rücken dann leicht an die Stelle der ersten Begleiter. **[OFFEN]** Vorschlag Claude: erst beim Spielen anschauen. Falls es stört, könnte ein Fang höchstens so hoch sein wie dein bester ARC.
- **Für spätere Akte** muss der Skilltree mit den Stufen wachsen, sonst kann man irgendwann doch alles lernen (`ideen.md`).

---

## 28.12.2026 – Trupp mit fünf, Lager am Kiel, Balancing, Puls (Version 0.4.1)

> Nutzer: „mach mal nur 5 arcs im trupp und die anderen im Lager. gefangene kommen ins lager und dieses ist an jedem stützpunkt über den kiel zu erreichen.“
> „Balancing bitte so: Kaliber etwas weniger schaden und etwas fragieler, die anderen je nach aufgabe EFFEKTIVER machen, also beim hysterio (DD) eher etwas merh schaden oder besseres positioning und beim Molok mehr Tanking epp“
> „mach mal bitte einen bugfix bei den arcs, die puls anzeigen und der puls generell von Kinx ist total buggy, er schlägt zu aber bekommt keinen attackpuls gutgeschrieben, oder lag das an was anderem? habe gegen tendril distolio gekämpft“

### Vom Nutzer entschieden

| Punkt | Entscheidung |
|---|---|
| Trupp | **fünf** ARCs statt acht |
| Gefangene | kommen **ins Lager** |
| Lager | nur **am Kiel**, und zwar an **jedem Stützpunkt** (vorher überall erreichbar, das war ein Vorschlag von Claude) |
| Kaliber | etwas weniger Schaden, etwas zerbrechlicher |
| Alle anderen | wirksamer in dem, was ihre Aufgabe ist |
| Puls | Ein Schlag muss gutgeschrieben werden |

### So umgesetzt [ENTWURF, Vorschlag Claude; alle Zahlen PH]

| Punkt | Umsetzung | Warum |
|---|---|---|
| **Stützpunkt = Funkfeuer** | Der Kiel landet neben jedem Funkfeuer, das man einschaltet, schon vor dem Triebwerksventil. Reisen kann man mit ihm erst danach | Sonst gäbe es bis Nadir nur den Außenposten als Stützpunkt |
| **Gefangene immer ins Lager** | auch wenn im Trupp Platz ist | So steht es in der Vorgabe, und es gilt immer dieselbe Regel |
| **Lagerseite** | oben der Trupp, darunter das Lager. Bei vollem Trupp tippt man an, wer geht | Tauschen ohne Umweg über ein Fenster |
| **Alte Spielstände** | Wer im Team steht, bleibt im Trupp, der Rest geht ins Lager. Beim ersten Start sagt das Spiel es einmal | Niemand geht verloren |
| **Werte** | Tabelle in `messungen.md`. Kaliber gewinnt jetzt 57 statt 79 %, Flare 46 statt 24 %. Alle ARCs liegen zwischen 44 und 60 % (vorher 24 bis 79) | Gemessen in gleichen Teams, 3 gegen 3 und 5 gegen 5 |
| **Hysterio stellt sich auf** | Er geht dorthin, wo sein Strahl durch mehr Gegner geht, hält dabei Abstand | „besseres positioning“ |
| **Molok lenkt auf sich** | Nach dem Stanzschlag greifen alle in seiner Nähe 3 s lang ihn an | „mehr Tanking“. Mehr Integrität allein half nicht: Er stand schon 95 % der Kämpfe, aber die Gegner liefen an ihm vorbei |
| **Tendril greift nach hinten** | Er zieht zuerst Schützen und Unterstützer heran, nicht Nahkämpfer | So steht es seit jeher in seiner Beschreibung. Das allein brachte ihn von 42 auf 53 % |
| **Bloom unverändert** | | Er verstärkt andere. Werden sie besser, wird er es mit |
| **Nadir** hat weniger Punkte | 5 statt 9 je ARC | Vier seiner fünf ARCs sind stärker geworden, der Kampf wäre sonst kaum zu schaffen gewesen. So ist er etwa so schwer wie in 0.4.0 |

### Der Puls-Fehler

**Was los war:** Nachgestellt mit den Werten von 0.4.0. Gegen Tendril und Distolio ging etwa ein Drittel von Kingx' Schlägen ohne Gutschrift durch, gegen Nadirs Team fast die Hälfte. Vier Ursachen:

1. *Festhalten* (Tendril) und *Fähigkeit blockiert* (Chaos-Charger) ließen den Puls stehen, während der ARC weiter zuschlug.
2. Tendril zog fast immer Kingx heran, weil er Nahkämpfer vorzog. Kingx war darum bis zu 43 % der Zeit gesperrt.
3. Wurde ein ARC mitten im Ausholen provoziert, fiel der Schlag weg. Ebenso, wenn das Ziel gerade fiel oder weggezogen wurde.
4. Sabotos *Kurzschluss* schrieb nur einen Teil eines Schlags gut.

**Jetzt gilt [ENTWURF, Vorschlag Claude]:**

- **Ein Treffer füllt immer genau ein Feld.** Ein Test prüft das mit sieben ARCs gegen Nadirs Team (`test_every_strike_counts`).
- **Blockiert heißt: laden ja, einsetzen nein.** Die Fähigkeit kommt, sobald die Sperre vorbei ist. Auch eine schon angesagte Fähigkeit wird jetzt wirklich aufgehalten.
- **Provozieren bricht keinen Schlag mehr ab.** Trifft ein Schlag niemanden mehr, holt der ARC sofort neu aus.
- **Kurzschluss:** Wer Schläge zählt, greift 15 % langsamer an, statt Bruchteile zu bekommen. Wer über Zeit lädt, lädt wie bisher 30 % langsamer.
- **Anzeige:** Jedes neue Feld blitzt weiß auf. Ist die Fähigkeit blockiert, ist die Linie lila, und „Fähigkeit blockiert“ steht über dem ARC. Rechts und links wechseln sich immer ab, der letzte Schlag vor der Fähigkeit kommt mit beiden Armen.
