> **Archiv, gilt nicht mehr.** Stand der Web-Fassung vom 17.12.2026, unverändert aufgehoben. Aktuell: [`docs/glossar.md`](../glossar.md).
> Verweise in diesem Text zeigen auf Dateien der Web-Fassung (Commit `b594fae`).

---

# Glossar

> Jeder Begriff hat genau eine Bedeutung und eine Stelle in den Regeln.
> **[FEST]** = definiert · **[OFFEN]** = Definition steht noch aus.
> Das Spiel ist auf **Englisch** [FEST]; Docs bleiben deutsch. Spalte **EN** = Spielbegriff (alle entschieden).

## Einheiten und Aufbau

| Begriff | EN | Definition | Status |
|---|---|---|---|
| **ARC** | **ARC** (Battle ARC) | Autonomous Robotic Combatant (früher „BACK“). Kampfroboter, der vom Mutterschiff in die Arena gelauncht wird. Ein ARC hat eine feste Identität (Typ, Passiven, Waffen); seit 13.12.2026 kann er in mehreren Fraktionen vorkommen (Fraktion = Material/Farbe und Trait des Exemplars; Fang in Fraktions-Arealen, 14.12.2026). | FEST |
| **Klasse** | **Class** | Grobe Rolle zur Orientierung des Spielers: **Frontliner, DPS, Support, Specialist**. Liefert eine Vorschlagsschablone für Grundwerte (Vergleichswert fürs Balancing), nicht die festen Werte. Optik hängt am Typ. Typnamen (Bastion, Warden …) sind Arbeitsnamen bis zur Namensrunde. | FEST |
| **Typ** | Type | Taktische Identität innerhalb einer Klasse, definiert durch genau eine Passive und einen Verhaltensmodifikator. Hat eigene feste Werte (je ARC; Battleframes verworfen) und bestimmt Körperbau und Optik. | FEST |
| **Fraktion** | Faction | Herkunft eines ARCs. Bestimmt Signaturwaffe, Optik und Fraktions-Trait. Zugleich Gegnerpartei auf der Sternkarte. | FEST |
| **Signaturwaffe** | **Signature Weapon** | Die feste Waffe eines ARCs (abhängig von Fraktion und Typ). | FEST |
| **Waffenvariante** | **Weapon Variant** | Verworfen (13.12.2026): jeder ARC trägt **eine feste Waffe** (`waffenwahl.md`). Die verworfene Waffe bleibt im Werteblatt als Material für Keynodes. | VERWORFEN |
| **Wrack** | **Wreck** | Verworfen (11.12.2026): Ergebnis eines Fangs ist jetzt ein Bauplan. | VERWORFEN |
| **Fangchance** | **Catch Chance** | Chance des Kapsel-Fangs (14.12.2026): 20 % + 50 % × fehlendes Leben unter 30 % + 30 % × Kampfstatus; am Knopf angezeigt. Bisher: 6 % + Pity je Kampf. | FEST (Werte PH) |
| **Kapsel-Fang** | **Capsule Catch** | Fang per Rebond-Impuls (einmal je Kampf): Jeder wilde ARC unter 30 % Integrität kommt in eine Kapsel, die dreimal ruckelt (je ein Wurf). Gelingt es, fliegt sie weg (Bauplan, auch bei Niederlage); sonst platzt sie auf und der ARC kämpft weiter. Chance aus fehlendem Leben und Kampfstatus. | FEST (Werte PH) |
| **Bauplan** | **Blueprint** | Ergebnis eines Fangs: Bauplan eines ARCs, den man noch nicht gebaut hat. Mit Ressourcen wird daraus der ARC gebaut. Ein Bauplan eines bereits gebauten ARCs wird direkt beim Fang in Ressourcen aufgeteilt. | FEST |
| **Bauen** | **Build** | Aus Bauplan + Ressourcen einen ARC herstellen; erst danach ist er einsetzbar und upgradebar. Jeden ARC besitzt man nur einmal. | FEST |
| **Recyceln** | **Recycle** | Der Bauplan eines bereits gebauten ARCs wird direkt beim Fang (Animation) in Ressourcen aufgeteilt; sie dienen dem Upgrade-System (Freischaltung der Waffenvariante entfällt, 13.12.2026). | FEST |
| **Waffen-Upgrade** | **Weapon Upgrade** | Upgrade, das an einer Waffe sitzt und beim Waffenwechsel an ihr bleibt. Freigeschaltet in Akt 2 (Factory 10). | FEST (Details OFFEN) |
| **Charger** | **Charger** | Die Elementar-Anpassung: sitzt direkt am ARC (nicht an der Waffe), bleibt beim Waffenwechsel und passt das Element an. Freigeschaltet in Akt 3 bei Ferronova. Anzahl und Herkunft OFFEN. | FEST (Details OFFEN) |
| **Umbau** | **Rebuild** | Verworfen (11.12.2026). Waffenvarianten werden mit Ressourcen freigeschaltet; Battleframes entfallen. | VERWORFEN |
| **Pity-System** | **Pity** | *Entfällt mit dem Kapsel-Fang (13.12.2026).* Bisher: steigende Fangchance je Kampf ohne Fang. | VERWORFEN |
| **Ascension** | Ascension | Aufwertung eines oft gespielten ARCs. | OFFEN |
| **Chassis** | – | Verworfen (früher austauschbares Teil mit Material). Als Idee für später vorgemerkt (Ausrüstungsteil, Skill-Tree). | VERWORFEN |
| **Battleframe** | **Battleframe** | Verworfen (10.12.2026). Früher Heavy / Balanced / Assault je ARC. Jetzt hat jeder ARC eigene, passende Werte; Anpassung über das Upgrade-System. | VERWORFEN |
| **Material** | – | Immer das der Fraktion: Factory 10 Fabrikstahl, Solaris Holz/Pflanze (Chlorophyll-Grün), Ferronova schwarzer Obsidian, Iskaria Diamantstahl; nur Optik/Lore, kein Spielwert. | FEST |
| **Resonanzbonus** | **Resonance Bonus** | Verworfen (11.12.2026). | VERWORFEN |
| **Mutterschiff** | **Mothership** | Schiff des Spielers. Schaltet Operator-Fähigkeiten frei; ab Akt 2 je Akt ein Modul der besuchten Fraktion (14.12.2026). | FEST |
| **Hangar-Plätze** | **Hangar Slots** | Anzahl ARCs, die in einen Einsatz mitfliegen (Einsatz-Aufgebot), **fest 5** (14.12.2026; bisher 5 → 10). Nicht die Kampfgröße. | FEST |
| **Einsatz-Aufgebot** | **Deployment Roster** | Die ARCs des aktiven Squads, die in einen Einsatz mitfliegen (höchstens Hangar-Plätze). Aus ihnen wählt man vor jedem Kampf die Kämpfer. | FEST |
| **Kampfgröße** | **Fight Size** | ARCs je Seite in einem Kampf: höchstens 5. Gegen Rudel so viele wie das Rudel groß ist; gewählt in der Aufstellung. | FEST |
| **Squad** | Squad | Gespeicherte Gruppe von ARCs mit Formation; der aktive Squad ist das Einsatz-Aufgebot. | FEST |
| **Schrott-Stapel** | **Scrap Pile** | Ressourcenfund in einem Areal, wird aufgesammelt. | FEST |
| **Erz** | **Ore** | Ressource, die das Mutterschiff in Arealen abbaut. | FEST |
| **Schrott** | **Scrap** | Allgemeine Ressource: aus Schrott-Stapeln, Rudel-Beute und Recyceln. MVP-Platzhalter. | FEST |
| **Fraktionsressource** | **Faction Resource** | Eine Ressource je Fraktion für deren ARCs und Aufrüstungen. MVP: Factory 10 **Bauteile** (EN: Parts), Solaris **Lichtkristalle** (EN: Light Crystals). Namen sind Platzhalter. | FEST |
| **Loot-Cache** | **Loot Cache** | Behälter je Fraktion; droppt alle für die Fraktion relevanten Ressourcen. Stufen Normal, Groß, Deluxe. Fund im Areal, Drop von Rudeln, garantiert nach Sieg gegen ein Schiff. Geöffnet im Lager der Basis. | FEST |
| **Lager** | **Storage** | Bereich der Basis; hier werden Loot-Caches geöffnet. | FEST |
| **Wildes Rudel** | **Wild Pack** | Gruppe von ARCs ohne Verbindung zum Mutterschiff; streift umher, sammelt Ressourcen. Monotyp oder 2–3 Typen, verschiedene ARCs möglich; Terrain bestimmt das Vorkommen. Seine gesammelten Ressourcen droppen nach einem gewonnenen Kampf. Kein Trait, keine Operator-Fähigkeit, Verschleiß. Sein Revier sperrt den Weg nicht; wer es berührt, muss kämpfen (7.12.2026). | FEST |
| **Verschleiß** | **Wear** | Wilde ARCs haben **−x % maximale Integrität und −x % Schaden** (13.12.2026; bisher: „starten mit weniger Leben“). x hängt von der Mission bzw. der Nähe zum Energiekern ab: höchstens 30 % am Rand, am Kern mindestens 5 %. Drohnen haben keinen eigenen Verschleiß. | FEST (Werte PH) |
| **Drohne** | **Drone** | Kleinere Begleit-Einheit eines wilden ARCs (Nahkampf, Fernkampf, Schützer, Reparatur), zusammengebastelt und fraktionsgebunden, nicht fangbar. Werte = 35 % des begleitenden ARCs. Rudel = 1 ARC + Drohnen. | FEST (Werte PH) |
| **Kern-Rudel** | **Core Pack** | Rudel im Kern eines Areals, volle Stärke. Sieg = Energiekern frei. | ENTWURF |
| **Energiekern** | **Energy Core** | Energiequelle im Kern jedes Areals; lockt die ARCs an. Schwebt sichtbar über dem Kernstück (Baumkrone, Wrack …); nach der Kern-Herausforderung holt ihn der Traktorstrahl. **Ressource** (gebraucht ab Akt 2, Upgrade-System). Exploration: jeder Durchgang einer; Story-Areal: nur der erste, danach ein großer Loot-Cache. Der erste befreit das Areal (14.12.2026). | FEST |
| **Wellenrudel** | **Wave Pack** | Kern-Herausforderung: drei Wellen aus Drohnen und ARCs direkt hintereinander, jede von einer anderen Seite, auf dem echten Terrain (z. B. am Frachterwrack der Absturzstelle). Zwischen den Wellen eine **Wellenpause**, in der der Kampf steht (auch der Timepuls). Kein Kapsel-Fang. | FEST |
| **Upgrade-Chip** | **Upgrade Chip** | Belohnung für das Upgrade-System. Akt 1: selten aus Loot-Caches; ab Akt 2 regelmäßig aus Caches, selten von Rudeln, öfter aus Schiffskämpfen. | FEST |
| **Kern-Herausforderung** | **Core Challenge** | Aufgabe vor dem Energiekern, je Kern unterschiedlich: Rätsel, Wellenkampf, Schiffskampf oder Taktik-Kampf (Kern-Rudel). Bestanden = Energiekern frei. | ENTWURF |
| **Leitungs-Rätsel** | **Conduit Puzzle** | Rätsel im 2D-Overlay: Kacheln drehen und Lücken füllen, bis Strom (Factory 10) bzw. Kühlflüssigkeit (Solaris) alle Ziele erreicht, mit großzügiger Zeitbegrenzung (Züge frei). **Sechseck** = Kern-Herausforderung (an einer **Konsole** vor dem Kernstück), **Quadrat** = **verschlüsselter Cache** (bzw. später Türöffner). Twist: F10 **Zahnrad-Ketten**, Solaris **Samen** (15.12.2026). | FEST (Zahlen PH) |
| **Einsatz** | **Expedition** | Ein Flug in ein Areal. Leben bleibt zwischen den Kämpfen beschädigt (Schild lädt voll), Ausgefallene fehlen bis zum Ende; repariert wird erst im Hangar. | FEST |
| **Zone** | **Zone** | Ring im runden Areal: Rand, Mitte, Tiefe, Kern (von außen nach innen). Tiefer = frischere, größere Rudel, mehr Beute. | FEST (Werte PH) |
| **Abschnitt** | **Sector** | Stück eines Rings im Exploration-Areal mit eigenem Gelände (z. B. Lichtung, Flussaue, Felsgarten); nie zwei gleiche nebeneinander. | FEST (Namen Arbeitstitel) |
| **Freier Flug** | **Free Flight** | Bewegung im Areal: Ziel antippen, das Schiff sucht den Weg um Barrieren und Reviere herum. Ersetzt das frühere Wegpunkt-Netz. | FEST |
| **Barriere** | **Barrier** | Natürliches Hindernis im Areal: Bergkamm, Felswand, Fluss. Lenkt den Weg, kann nicht durchflogen werden. | ENTWURF |
| **Pass** | **Pass** | Lücke in einem Bergring; einziger Weg in die nächste Zone, oft von einem Rudel bewacht. 3 / 2 / 1 Pässe von außen nach innen. | FEST |
| **Engstelle** | **Choke Point** | Schmaler Durchgang (z. B. zwischen Fluss und Bergwand), den ein Rudel Rücken an Rücken versperrt: kämpfen oder woanders hin. | ENTWURF |
| **Revier** | **Territory** | Bereich um ein unbesiegtes Rudel (≈ 3 Felder), durch den das Schiff nicht fliegt. | ENTWURF |
| **Sichtweite** | **Sight Range** | Abstand (≈ 11,25 Felder, seit 15.12.2026; vorher 7,5), ab dem ein Rudel das Schiff bemerkt („!“ und Sichtkreis) und an der Leine heranrückt. Erreicht es das Schiff: sofort Kampf. | ENTWURF |
| **Schiffskampf** | **Ship Battle** | Kampf gegen ein gegnerisches Mutterschiff: 5 gegen 5 ARCs, abwechselnd sichtbar setzen (Gegner beginnt), Kernschmelze an, Traits auf beiden Seiten, kein Fang. In Akt 1: Patrouille (Schrottkutter) in der Tiefe, Kern-Herausforderung Sonnenfeld (Harpunier). | FEST (Werte Platzhalter) |
| **Abdrehen** | **Break Off** | Einem gegnerischen Schiff ausweichen, statt zu kämpfen. Nur bei Schiffskämpfen; bei wilden Rudeln gibt es kein Abdrehen (7.12.2026). Abfrage vor dem Kontakt mit einer Patrouille, kostet 10 % des Naniten-Vorrats (PH, 14.12.2026). | FEST |
| **Anführer** | **Pack Leader** | Ein ARC je Rudel, auf der Areal-Karte größer dargestellt (Lesbarkeit). | ENTWURF |
| **Größenprofil** | **Size Profile** | Vorkommen der Rudelgrößen 1–5 in einem Areal; steht im Areal-Menü. | ENTWURF |
| **Nebenweg** | **Side Path** | Optionaler Teil eines Areals abseits des Hauptwegs mit Belohnung (Flusstasche, Seitental, später Rätsel). | ENTWURF |
| **Traktorstrahl** | **Tractor Beam** | Holt Schrott und Caches an Bord, sobald das Schiff nah genug ist. | ENTWURF |
| **Bergbaulaser** | **Mining Laser** | Baut Erz ab, sobald das Schiff nah genug ist. | ENTWURF |
| **Schiff-Menü** | **Ship Menu** | Menü im Areal: ARCs des Einsatzes mit Leben, Weiterfliegen oder zum Hangar. | ENTWURF |
| **Riegel** | **Gate** | Veraltet (Wegpunkt-Netz). Heute: Pass oder Engstelle mit Wächter-Rudel. | – |

## Kampf

| Begriff | EN | Definition | Status |
|---|---|---|---|
| **Angriff** | **Attack** | Eine Angriffsaktion. Eine Salve oder ein Flächenschuss ist **ein** Angriff. Pulse zählen Angriffe. | FEST |
| **Treffer** | **Hit** | Jedes Mal, wenn ein Gegner getroffen wird (auch wenn ein Schild ihn aufnimmt). Drei Stiche = 3 Treffer; Flächenschuss auf 4 Gegner = 4 Treffer. | FEST |
| **Treffereffekt** | **On-Hit Effect** | Effekt, der je Treffer auslöst (On-Hit), z. B. Ripper, Elemente. | FEST |
| **Normaler Angriff** | **Basic Attack** | Ein Angriff, der eine Aktion der Waffe ist. Eine Fähigkeit zählt nur als normaler Angriff, wenn sie selbst einen normalen Angriff auslöst. | FEST |
| **Verstärkung** | **Boost** | Erhöht den Rohschaden um einen Prozentwert. Bezieht sich auf Treffer, auf Angriffe (alle Treffer eines normalen Angriffs) oder auf den gesamten Schaden einer Einheit. Passiv (Bedingung, z. B. Debuff am Ziel) oder aktiv (der Angreifer setzt etwas ein). Alle Verstärkungen (auch allgemeine Schadensbuffs) addieren sich in einem Topf; vorerst ohne Deckel. | FEST |
| **Volltreffer** | **Perfect Hit** | Verstärkung um +100 % – je nach auslösender Regel für einen ganzen normalen Angriff (alle seine Treffer) oder für einen einzelnen Treffer. Skaliert keinen Statusschaden. Immer durch eine feste Regel ausgelöst, nie durch Zufall; es gibt keine Krit-Chance. Zwei Volltreffer auf einem Angriff = +200 %. | FEST |
| **Waffenfähigkeit** | **Weapon Ability** | Fähigkeit der Waffe, ausgelöst durch den Puls. | FEST |
| **Puls** | **Pulse** | Auslösemechanik der Waffenfähigkeit. Hat nichts mit Energieschaden zu tun. | FEST |
| **Attackpuls** | **Attack Pulse** | Auslösen nach N Angriffen, die mindestens ein Ziel treffen. Anzeige: weiße Segmente, füllen sich von links nach rechts. Während der Fähigkeits-Animation zählt nichts. (Früher „Hitpuls“.) | FEST |
| **Fähigkeits-Animation** | **Ability Animation** | Zeit, in der ein ARC seine Fähigkeit ausführt (`animMs`, je Fähigkeit verschieden). Währenddessen kein Angriff, keine Bewegung, kein Attack- oder Combatpuls; ein verstärkter Angriff folgt erst danach. | FEST |
| **Timepuls** | **Time Pulse** | Cooldown; laufender Angriff wird beendet, dann folgt die Fähigkeit. Anzeige: Leiste füllt sich von rechts nach links. | FEST |
| **Combatpuls** | **Combat Pulse** | Eigener Treffer gibt x, erlittener Treffer gibt y, Auslösen bei z. Anzeige: Leiste füllt sich weiß von links nach rechts; während der Fähigkeits-Animation wird nichts gesammelt (siehe Fähigkeits-Animation). | FEST |
| **Passive** | **Passive** | Identitätsmechanik des Typs. | FEST |
| **ARC-Passive** | **ARC Passive** | Zweite Passive, die nur ein bestimmter ARC hat, mit jeder seiner Waffen; zusätzlich zur Typ-Passive (z. B. Kingx: Anspringen). | FEST (Begriff ENTWURF) |
| **Waffenmerkmal** | **Weapon Trait** | Zweite, passive Identitätsmechanik, an die Waffe bzw. ihre Fähigkeit gebunden; zusätzlich zur Typ-Passive, erlaubt Synergien (früher Kingx: Anspringen, Trombus: Schild nach Bedarf; beide jetzt ARC-Passiven). | ENTWURF |
| **Anspringen** | **Pounce** | ARC-Passive von Kingx: springt auf einen Gegner in der Nähe, der gezogen oder gestoßen wurde. | ENTWURF |
| **Verschieben** | **Displace** | Gezieltes Versetzen eines ARCs durch einen Effekt (Ziehen, Stoßen, Sprung, Teleport). Löst Neubewertung des Ziels und Anspringen aus. | FEST |
| **Verdrängen** | – | Wegdrücken durch die Kollision mit einem anderen ARC (z. B. wenn ein gezogener ARC auf ihm landet). **Kein Verschieben:** löst nichts aus. | FEST |
| **Schild nach Bedarf** | **Shield by Need** | ARC-Passive von Trombus: Seine Schildgaben werden stärker, wenn die Integrität des Ziels unter 50 % liegt. | FEST (Werte Platzhalter) |
| **Dreiblatt** | **Trefoil** | ARC-Passive von Chlora: Jeder dritte Einsatz ihrer Fähigkeit wirkt doppelt. | FEST (Begriff ENTWURF) |
| **Operator-Fähigkeit** | **Operator Ability** | Vom Spieler zeitlich ausgelöste Fähigkeit des Mutterschiffs. Einziger mechanischer Skill im Kampf. | FEST (Details offen) |
| **Rebond-Impuls** | **Rebond Pulse** | Operator-Fähigkeit: einmal je Kampf, nur wenn ein wilder ARC unter 30 % Integrität ist; packt alle solchen ARCs in Kapseln (Kapsel-Fang). Abklingzeit 7 Kämpfe nur nach gelungenem Fang, ein Schiffskampf zählt doppelt; kein Fang in Schiffskämpfen. | FEST (Werte Platzhalter) |
| **Abgeschaltet** | **Shut Down** | Zustand eines wilden ARCs, dessen Kapsel weggeflogen ist: gilt im Kampf als ausgeschaltet und ist gefangen. | FEST |
| **Trait** | Trait | Fraktionsbonus des eigenen Squads (nie bei wilden Rudeln); wirkt in Stufen nach Zahl verschiedener ARCs der Fraktion: ab 2, stärker ab 3 (4 wie 3), höchste Stufe ab 5 mit zusätzlichem Verhalten (14.12.2026). | FEST |
| **Betäubung** | **Stun** | Ziel handelt nicht; alle Pulse pausieren. Danach 5 s Immunität gegen Betäubung. | FEST (Dauer offen) |
| **Provokation** | **Taunt** | Ziel muss den Provokateur angreifen. | ENTWURF |

## Schaden und Verteidigung

| Begriff | EN | Definition | Status |
|---|---|---|---|
| **Kinetischer Schaden** | **Kinetic Damage** | Waffen-Schadensart. Auf Leben × (1 − Rüstung), auf Schild ×0,8. | FEST |
| **Energieschaden** | **Energy Damage** | Waffen-Schadensart. Auf Schild × (1 − Shieldgate), auf Leben ×0,8. | FEST |
| **Statusschaden** | **Status Damage** | Schaden, den ein Statuseffekt selbst verursacht. Faktor 1,0 auf Schild und Leben, keine Reduktion, **kein Treffer**. Elementare Stati: feste innere Skalierung. Einzige Ausnahme Leitungsschaden: skaliert mit dem auslösenden Treffer (mit Verstärkungen, ohne Volltreffer). | FEST |
| **Schaden** | **Damage** | Alles, was einem Gegner Leben oder Schild abzieht. | FEST |
| **Power** | **Power** | Ein Wert für die gesamte Ausgabe eines ARCs (Faktor, Standard ×1,0, je ARC). Skaliert alles, was der ARC anderen gibt oder antut (Schaden, Reparatur, Schildgabe, Buffs, Debuffs inkl. Prozentwerten; aus Waffe, Fähigkeit oder Passive); nicht Werte nur für sich selbst, Dauern, Reichweiten, Statusschaden, Elementarbelastung.  | FEST (Werte Platzhalter) |
| **Rohschaden** | **Raw Damage** | Waffenschaden × Power × (1 + Summe der Verstärkungen), vor allen Reduktionen. Läuft bei Schildbruch auf das Leben über. | FEST |
| **Schadensreduktion** | **Damage Reduction** | Allgemeine Reduktion auf allen Schaden (z. B. Bulwark), eigene Stufe mit eigenem Deckel. | FEST (Deckel offen) |
| **Durchdringung** | **Penetration** | Eigenschaft kinetischer Waffen: zieht Prozentpunkte von der Rüstung ab, minimal bis 0. Überschuss verfällt. Nur schwere, langsame Waffen bekommen Durchdringung. | FEST |
| **Schildbrecher** | **Shieldbreaker** | Eigenschaft von Energiewaffen: zieht Prozentpunkte vom Shieldgate ab, minimal bis 0. Überschuss verfällt. | FEST |
| **Leben (HP)** | **HP** | Primäre Lebensleiste; durch Rüstung geschützt; wird durch Reparatur aufgefüllt. | FEST |
| **Rüstung** | **Armor** | Ganzzahliger Wert, reduziert nur kinetischen Schaden auf Leben (Rüstung 20 = 20 % Reduktion). Deckel 50. | FEST |
| **Schild (SP)** | **Shield (SP)** | Shieldpoints. Zweite Lebensleiste, wird zuerst getroffen; durch Shieldgate geschützt; wird durch Schildgabe und Regeneration aufgefüllt. | FEST |
| **Shieldgate** | Shieldgate | Direkter Prozentwert, reduziert nur Energieschaden auf Schild. Deckel 50 %. Kein Grundwert (alle starten bei 0 %): kommt nur aus Passiven, Fähigkeiten und Buffs, vor allem von Shieldern/Buffern. | FEST |
| **Reparatur** | **Repair** | Füllt nur Leben auf (früher „Heilung“). | FEST |
| **Omnireparatur** | **Omnirepair** | Repariert Leben und Schild zugleich, aber nur bereits entstandenen Schaden: füllt keinen Overshield und erzeugt keinen Überschuss. | FEST |
| **Schildgabe** | **Shield Recharge** | Füllt nur Schild auf; Überschuss wird Overshield. | FEST |
| **Overshield** | Overshield | Schild über dem Maximum: bis +50 % der max. SP (keine Kopplung an das Leben). Technisch normaler Schild, regeneriert nicht. | FEST |
| **Schildregeneration** | **Shield Recovery** | Wert **Recovery** (ganze Zahl, Richtwert 100): Verzögerung = 800 ÷ Recovery s, Rate = 3 % der max. SP × Recovery ÷ 100 je s. Kommt vom Battleframe (Heavy 65, Balanced 100, Assault 200). Jeder Schaden setzt die Verzögerung zurück. | FEST (Konstanten Platzhalter) |
| **Element** | **Element** | Zusatz an einer kinetischen oder Energiewaffe, der über die Elementarbelastung einen Statuseffekt auslöst. Keine Schadensart. Feuer (Burnout), Kälte (Frost), Elektro (Overload), Erde (Terra, Burst: Beben bei 3 Stapeln), Gift (Virus), Wasser (Flooded). | FEST |
| **Elementarwert** | **Element Power** | Wie viel Elementarbelastung eine Waffe je Treffer anlegt. | FEST |
| **Elementarbelastung** | **Buildup** | Verborgenes Konto je Element und Ziel, gemeinsam für alle Angreifer. Bei 100 wird der Status ausgelöst, der Überschuss bleibt. | FEST |
| **Statuseffekt** | **Status Effect** | Zeitlich begrenzter Zustand am Ziel, elementar (über Elementarbelastung) oder nicht elementar (über Passiven, Fähigkeiten, Waffeneigenschaften). | FEST (Liste ENTWURF) |
| **Positiver Status** | **Buff** | Status für Verbündete, z. B. aus Fähigkeiten oder Passiven. | FEST |
| **Negativer Status** | **Debuff** | Status für Gegner; wird von Cleanse entfernt. | FEST |
| **Korrosion** | **Corrosion** | −5 Rüstung je Stapel, bis 10 Stapel. Rüstung aufgebraucht → Gebrochen. | FEST (Werte Platzhalter) |
| **Gebrochen** | **Broken** | Rüstung 0 für 4 s, Rüstungs-Buffs wirken nicht. Entsteht auch, wenn ein ARC gegen den Zaun oder auf einen anderen ARC verschoben wird. Verbraucht am Ende die Korrosion, aus der es entstanden ist. | FEST (Werte Platzhalter) |
| **Kill-Beteiligung** | **Kill Assist** | Beteiligt an einem Kill: Treffer oder Status in den letzten 3 s vor dem Tod des Ziels, oder mind. 25 % seiner max. Integrität an Schaden. Wer den Kill hat, ist immer beteiligt. | ENTWURF |
| **Sustainer** | **Sustainer** | Erhaltender Support-Typ (Medic und Shielder zusammengefasst). Typ-Passive Feldversorgung. | FEST |
| **Feldversorgung** | **Field Care** | Typ-Passive der Sustainer: Angriffe können statt Gegnern Verbündete um die Hälfte des Rohschadens versorgen: kinetische Waffe → Reparatur, Energiewaffe → Schildgabe. | FEST (Werte Platzhalter) |
| **Enhancer** | **Enhancer** | Verstärkender Support-Typ (Tempo und Pulsar zusammengefasst). Typ-Passive Teamgeist. | FEST |
| **Teamgeist** | **Team Spirit** | Typ-Passive der Enhancer: Buffs, die er anderen gibt, erhält er zu 50 % auch selbst (einmal, nicht je Verbündetem); gibt er sich den Buff ohnehin, stapelt sich der Anteil. | FEST (Werte Platzhalter) |
| **Suppressor** | **Suppressor** | Schwächender Support-Typ (Saboto, Distolio), Gegenstück zum Enhancer. Typ-Passive Nachwirkung. Früherer Arbeitsname „Debuffer“. | FEST |
| **Nachwirkung** | **Aftereffect** | Typ-Passive der Suppressoren: Stirbt ein Gegner mit ihrem Debuff, springt dieser mit halber Restdauer auf den nächsten Gegner. Es springen nur Debuffs, die ein Suppressor angelegt hat, diese aber alle. | FEST (Werte Platzhalter) |
| **Buffs entfernen** | **Purge** | Entfernt einmalig alle zeitlich begrenzten Buffs der getroffenen Gegner. Auren, Passiven und Schild bleiben. Bisher nur Distolio (Mehltau). | FEST |
| **Distelknospe** | **Thistle Bud** | ARC-Passive von Distolio: Läuft ein Debuff von ihm aus oder springt weiter, bleibt eine Knospe am Boden, die nach 1,5 s in Radius 1 aufplatzt (Schaden + 40 Terra-Belastung). | FEST (Werte Platzhalter) |
| **Verwundbar** | **Vulnerable** | +10 % erlittener Schaden je Stapel (jeder Schaden, auch Kernschmelze), additiv; stapelt bis 5 (= +50 %). | FEST (Werte Platzhalter) |
| **Leitungsschaden** | **Leakage** | Blutung: 50 % des Rohschadens des Treffers (mit Verstärkungen, ohne Volltreffer) über 3 s, gemeinsamer Vorrat am Ziel. | FEST (Werte Platzhalter) |
| **Instabil** | **Unstable** | Je Stapel 1 % max. HP reserviert; Stapel ≥ Leben in Prozent → Zerfall, unabhängig vom Schild. Stapel halten 5 s, dann alle 3 s einer weniger. | FEST (Werte Platzhalter) |
| **EMP** | **EMP** | Sofort −50 % max. SP (mindestens 50), danach 7 s kein Schild-Nachschub (Regeneration, Schildgabe, Omnireparatur auf Schild). Kein Schaden. | FEST (Werte Platzhalter) |
| **Reparaturblockade** | **Repair Lock** | Blockiert Reparatur, Schildgabe und Omnireparatur für 4 s, nicht die Schildregeneration. | FEST (Werte Platzhalter) |
| **Erschütterung** | **Stagger** | Bricht alles ab, was gerade läuft (Ausholen, Strahl, Fähigkeits-Animation, Sprung); der Angriffsfortschritt fällt zurück. Teil des Terra-Bebens. | FEST |
| **Beben** | **Quake** | Terra-Ereignis bei 3 Stapeln: 8 % des max. Lebens direkt aufs Leben (am Schild vorbei) plus Erschütterung; verbraucht die Stapel, danach 5 s immun. | FEST (Werte Platzhalter) |
| **Cleanse** | **Cleanse** | Entfernt negative Statuseffekte; Konter gegen jeden negativen Status. | ENTWURF |
| **Stapeln** | **Stacking** | Regeln, ob und wie gleiche Effekte sich addieren. Fünf Stapelarten (Stapeln bis Deckel, nur der stärkste wirkt, Erneuern, Verlängern mit Deckel, Verbrauchen), optional Schwellen-Ereignis; siehe game-design 5.5. | FEST |

## Spielfeld und Ablauf

| Begriff | EN | Definition | Status |
|---|---|---|---|
| **Feld** | **Tile** | Längeneinheit: Breite eines Hexfelds der Aufstellung. Reichweite, Radien und Tempo werden in Feldern angegeben. | FEST |
| **Aufstellung** | **Formation** | Platzierung der ARCs auf dem Hexraster vor dem Kampf. | FEST |
| **Kollisionskreis** | – (intern) | Platz, den ein ARC im Kampf belegt; ARCs überlappen nie. Radius kommt vom Typ (Körperbau), seit 7.12.2026 passend zur vollen Modellgröße. Wirkradien (Flächen, Auren, Schutzwall) zählen ab dem Körperrand des Verursachers (7.12.2026). | FEST |
| **Schritt (Tick)** | – (intern) | Ein Rechenschritt der Simulation (20 pro Sekunde). | FEST |
| **Angriffsprofil** | – (intern) | Vorlauf, Zustellart und Tempo bzw. Aufbauzeit eines Angriffs. | FEST |
| **Vorlauf** | **Windup** | Zeit des Ausholens vor dem Auslösen. | FEST |
| **Zustellart** | – (intern) | Wie ein Angriff ankommt: Bolzen, Kugel, Laser, Mörser/Pfeil, Stich, Schlag, Drehung … | ENTWURF |
| **Einschlag** | **Impact** | Moment, in dem der Schaden entsteht. | FEST |
| **Salve** | **Volley** | Ein Angriff aus mehreren Treffern. | FEST |
| **Attackspeed** | **Attack Speed** | Angriffe pro 100 Sekunden (100 = ein Angriff pro Sekunde), ganze Zahl, höher = schneller, Obergrenze 300. Buffs fest oder prozentual: `(Grundwert + fest) × (1 + Prozent)`. | FEST |
| **Elektrozaun** | **Fence** | Grenze der Arena gegen wilde Rudel (Sechseck oder Kreis), vom Mutterschiff abgesteckt; nur Begrenzung, kein Schaden. Wer dagegen verschoben wird, ist Gebrochen. | FEST |
| **Begegnungsart** | **Encounter** | Bestimmt die Aufstellungszonen: Frontal, Überfall, Zange, Hinterhalt, Gemenge. | ENTWURF |
| **Hindernis** | **Obstacle** | Felsen in der Arena; blockiert Bewegung und die Sichtlinie von Fernkampf. | ENTWURF |
| **Kampfsimulator** | **Battle Simulator** | Testkämpfe im Tab Optionen mit frei wählbaren Teams, Arenen und Begegnungsarten; ohne Belohnung. | FEST |
| **Kernschmelze** | **Meltdown** | Früher „Virusschaden“. Ab 120 s steigender absoluter Schaden auf SP und Leben gleichzeitig (je in % des eigenen Maximums); beendet jeden Schiffskampf. Seit 14.12.2026 **nur im Schiffskampf**; Rudel- und Wellenkämpfe enden stattdessen per Zeitlimit mit **Rückzug des Rudels**. | FEST (Kurve, Lore offen) |
| **Rückzug des Rudels** | **Pack Retreat** | Ende eines Rudel- oder Wellenkampfs ohne Kernschmelze nach dem Zeitlimit (240 s, PH): kein Sieg, keine Niederlage, keine Beute; das Rudel bleibt auf der Karte. | FEST (Zeit PH) |

## Story

| Begriff | EN | Definition | Status |
|---|---|---|---|
| **Akt** | **Act** | Story-Kapitel; jeder Akt schaltet genau eine neue Mechanik frei (story.md 1). | FEST |
| **Solaria** | Solaria | Gebiet der Fraktion Solaris, Schauplatz von Akt 1. | ENTWURF |
| **Urbauplan** | – | Verworfen 7.12.2026 (Idee: der Spieler als Original-ARC). Vorgemerkt in ideen.md. | VERWORFEN |
| **Reparaturkanister** | **Repair Canister** | Eine Reparatur je Einsatz. Nutzer 13.12.2026: **Reparatur-Naniten**: Vorrat für einmal die volle Integrität des Aufgebots je Einsatz; reparieren **nach jedem Kampf automatisch** verletzte ARCs, bis der Vorrat leer ist (ausgefallene ARCs erst im Hangar). | ENTWURF |
| **Alpha-ARC** | **Alpha** | ARC in einem wilden Rudel mit voller Integrität, ggf. angepasst oder aufgestiegen; das Rudel agiert um ihn herum. Verhältnis zum **Anführer** offen (story.md K9). | ENTWURF |
| **Rogue** | **Rogue** | Piraten und Söldner mit eigenen, geflickten Mutterschiffen; fangen wilde ARCs mit Netzen. Gegner in Schiffskämpfen. | ENTWURF |
| **Syndikat** | **Syndicate** | Elite aus verschiedenen Fraktionen, die wilde ARCs für sich nutzt; nicht der Urheber der Verwilderung. | ENTWURF |
| **Allianz** | **Alliance** | Bündnis gegen das Syndikat, angeführt von Ferronova. | ENTWURF |
| **Autonomiesystem** | **Autonomy** | Endgame-Mechanik (Akt 5): mehr Autonomie macht ARCs stärker, aber unberechenbarer. | OFFEN |
| **Monarc** | **Monarc** | Aufgestiegener Super-ARC, der selbst ein Mutterschiff steuert und Einheiten delegiert; die Spielfigur. | ENTWURF |
| **Clean-Code-Rebound** | **Clean Code Rebound** | Lore des Rebond-Impulses: Neuverbindung eines ARCs mit einem neuen Mainframe, ursprünglich ein Exploit zum Abschalten. | ENTWURF |
| **Story-Areal** | **Story Area** | Areal einer Mission mit linearen Wegen; wird nacheinander freigeschaltet. | ENTWURF |
| **Frachter** | **Freighter** | Factory-10-Frachtschiff, Tutorial-Areal (linear, nur einmal spielbar); stürzt über Solaria ab, danach Knoten **Absturzstelle**. | ENTWURF |
| **Übernehmen** | **Take Over** | Wahl der Start-ARCs im Tutorial: an einer Station zwei Kapseln, eine wird bestätigt. Kein Fangen. | ENTWURF |
| **Security-Drohne** | **Security Drone** | Drohne des Frachters im Tutorial; Rolle passend zur Wahl, Werte nach einem gedachten F10-Durchschnitts-ARC (Mittel aller F10-ARCs, davon PH 50 %); begleitet keinen ARC. | ENTWURF |
| **Exploration-Areal** | **Exploration Area** | Optionales, prozedurales Areal zum freien Erkunden, Fangen und Sammeln. | ENTWURF |
| **Elementar-Anpassung** | **Element Tuning** | Waffen und ihr Element anpassen und modifizieren; ab Ferronova (Akt 3). | ENTWURF |
