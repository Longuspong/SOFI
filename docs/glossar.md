# Glossar

> Jeder Begriff hat genau eine Bedeutung und eine Stelle in den Regeln.
> **[FEST]** = definiert · **[OFFEN]** = Definition steht noch aus.

## Einheiten und Aufbau

| Begriff | Definition | Status |
|---|---|---|
| **BACK** | Battle Automated Cyber Killer. Kampfroboter, der vom Mutterschiff in die Arena gelauncht wird. Ein BACK = Fraktion × Typ. | FEST |
| **Klasse** | Grundrolle und Stat-Profil: Tank, Brawler, Ranged\*, Mage\*, Sustainer\*, Amplifier\*. | FEST (Namen\* offen) |
| **Typ** | Taktische Identität innerhalb einer Klasse, definiert durch genau eine Passive und einen Verhaltensmodifikator. | FEST |
| **Fraktion** | Herkunft eines BACKs. Bestimmt Signaturwaffe, Optik und Fraktions-Trait. Zugleich Gegnerpartei auf der Sternkarte. | FEST |
| **Signaturwaffe** | Die feste Waffe eines BACKs (abhängig von Fraktion und Typ). | FEST |
| **Waffenvariante** | Alternative zur Signaturwaffe mit anderer Spielweise, optisch ähnlich. Die erste Variante ist früh und günstig freischaltbar. | FEST |
| **Ascension** | Aufwertung eines oft gespielten BACKs. | OFFEN |
| **Chassis** | Vom Spieler gewählte Konfiguration aus Bauform und Material. | FEST |
| **Bauform** | Bollwerk / Standard / Sturm. Verschiebt Leben und Rüstung gegen Schaden per Faktor. | ENTWURF (Werte) |
| **Material** | Stahl / Legierung / Phase. Bestimmt Rüstung, Schildmenge (SP) und Schildregeneration. Kein Shieldgate. | FEST |
| **Resonanzbonus** | Bonus, wenn ein Material zur Fraktion passt. | OFFEN |
| **Mutterschiff** | Schiff des Spielers. Schaltet Operator-Fähigkeiten und Hangar-Plätze frei. | FEST |
| **Hangar-Plätze** | Anzahl BACKs im Squad (5 → 10). | FEST |
| **Squad** | Die Gruppe von BACKs, die in einen Kampf geht. | FEST |

## Kampf

| Begriff | Definition | Status |
|---|---|---|
| **Angriff** | Eine Angriffsaktion. Eine Salve oder ein Flächenschuss ist **ein** Angriff. Pulse zählen Angriffe. | FEST |
| **Treffer** | Jedes Mal, wenn ein Gegner getroffen wird (auch wenn ein Schild ihn aufnimmt). Drei Stiche = 3 Treffer; Flächenschuss auf 4 Gegner = 4 Treffer. | FEST |
| **Treffereffekt** | Effekt, der je Treffer auslöst (On-Hit), z. B. Ripper, Elemente. | FEST |
| **Normaler Angriff** | Ein Angriff, der eine Aktion der Waffe ist. Eine Fähigkeit zählt nur als normaler Angriff, wenn sie selbst einen normalen Angriff auslöst. | FEST |
| **Verstärkung** | Erhöht den Rohschaden um einen Prozentwert. Bezieht sich auf Treffer, auf Angriffe (alle Treffer eines normalen Angriffs) oder auf den gesamten Schaden einer Einheit. Passiv (Bedingung, z. B. Debuff am Ziel) oder aktiv (der Angreifer setzt etwas ein). Alle Verstärkungen (auch allgemeine Schadensbuffs) addieren sich in einem Topf; vorerst ohne Deckel. | FEST |
| **Volltreffer** | Verstärkung um +100 % – je nach auslösender Regel für einen ganzen normalen Angriff (alle seine Treffer) oder für einen einzelnen Treffer. Skaliert keinen Statusschaden. Immer durch eine feste Regel ausgelöst, nie durch Zufall; es gibt keine Krit-Chance. Zwei Volltreffer auf einem Angriff = +200 %. | FEST |
| **Waffenfähigkeit** | Fähigkeit der Waffe, ausgelöst durch den Puls. | FEST |
| **Puls** | Auslösemechanik der Waffenfähigkeit. Hat nichts mit Energieschaden zu tun. | FEST |
| **Attackpuls** | Auslösen nach N Angriffen, die mindestens ein Ziel treffen. Anzeige: Segmente. (Früher „Hitpuls“.) | FEST |
| **Timepuls** | Cooldown; laufender Angriff wird beendet, dann folgt die Fähigkeit. Anzeige: Leiste läuft von rechts nach links ab. | FEST |
| **Combatpuls** | Eigener Angriff gibt x, erlittener Angriff gibt y, Auslösen bei z. Anzeige: Leiste füllt sich von links nach rechts. | FEST |
| **Passive** | Identitätsmechanik des Typs. | FEST |
| **Operator-Fähigkeit** | Vom Spieler zeitlich ausgelöste Fähigkeit des Mutterschiffs. Einziger mechanischer Skill im Kampf. | FEST (Details offen) |
| **Trait** | Fraktionsbonus; skaliert mit der Anzahl verschiedener BACKs der Fraktion, mit Obergrenze. | FEST |
| **Betäubung** | Ziel handelt nicht; alle Pulse pausieren. | FEST (Dauer/Immunität offen) |
| **Provokation** | Ziel muss den Provokateur angreifen. | ENTWURF |

## Schaden und Verteidigung

| Begriff | Definition | Status |
|---|---|---|
| **Kinetischer Schaden** | Waffen-Schadensart. Auf Leben × (1 − Rüstung), auf Schild ×0,8. | FEST |
| **Energieschaden** | Waffen-Schadensart. Auf Schild × (1 − Shieldgate), auf Leben ×0,8. | FEST |
| **Statusschaden** | Schaden, den ein Statuseffekt selbst verursacht. Faktor 1,0 auf Schild und Leben, keine Reduktion, **kein Treffer**. Elementare Stati: feste innere Skalierung. Einzige Ausnahme Leitungsschaden: skaliert mit dem auslösenden Treffer (mit Verstärkungen, ohne Volltreffer). | FEST |
| **Schaden** | Alles, was einem Gegner Leben oder Schild abzieht. | FEST |
| **Rohschaden** | Waffenschaden × Chassis-Faktor × (1 + Summe der Verstärkungen), vor allen Reduktionen. Läuft bei Schildbruch auf das Leben über. | FEST |
| **Schadensreduktion** | Allgemeine Reduktion auf allen Schaden (z. B. Bulwark), eigene Stufe mit eigenem Deckel. | FEST (Deckel offen) |
| **Durchdringung** | Eigenschaft kinetischer Waffen: zieht Prozentpunkte von der Rüstung ab, minimal bis 0. Überschuss verfällt. Nur schwere, langsame Waffen bekommen Durchdringung. | FEST |
| **Schildbrecher** | Eigenschaft von Energiewaffen: zieht Prozentpunkte vom Shieldgate ab, minimal bis 0. Überschuss verfällt. | FEST |
| **Leben (HP)** | Primäre Lebensleiste; durch Rüstung geschützt; wird durch Heilung aufgefüllt. | FEST |
| **Rüstung** | Ganzzahliger Wert, reduziert nur kinetischen Schaden auf Leben (Rüstung 20 = 20 % Reduktion). Deckel 50. | FEST |
| **Schild (SP)** | Shieldpoints. Zweite Lebensleiste, wird zuerst getroffen; durch Shieldgate geschützt; wird durch Schildgabe und Regeneration aufgefüllt. | FEST |
| **Shieldgate** | Direkter Prozentwert, reduziert nur Energieschaden auf Schild. Deckel 50 %. Kein Material-Wert: kommt vor allem von Shieldern/Buffern; Tanks haben einen kleinen Grundwert. | FEST |
| **Heilung** | Füllt nur Leben auf. | FEST |
| **Schildgabe** | Füllt nur Schild auf; Überschuss wird Overshield. | FEST |
| **Overshield** | Schild über dem Maximum: bis +50 % der max. SP (keine Kopplung an das Leben). Technisch normaler Schild, regeneriert nicht. | FEST |
| **Schildregeneration** | Verzögerung und Rate kommen vom Chassis-Material (Stahl langsam, Phase schnell). Jeder Schaden setzt die Verzögerung zurück. | FEST (Werte offen) |
| **Element** | Zusatz an einer kinetischen oder Energiewaffe, der einen Statuseffekt auslöst. Keine Schadensart. Arbeitsentwurf: Thermal, Kryo, EMP, Korrosion. | FEST (Einordnung) / OFFEN (Liste) |
| **Statuseffekt** | Zeitlich begrenzter Zustand durch ein Element. | OFFEN |
| **Stapeln** | Regeln, ob und wie gleiche Effekte sich addieren. | OFFEN |

## Spielfeld und Ablauf

| Begriff | Definition | Status |
|---|---|---|
| **Feld** | Längeneinheit: Breite eines Hexfelds der Aufstellung. Reichweite, Radien und Tempo werden in Feldern angegeben. | FEST |
| **Aufstellung** | Platzierung der BACKs auf dem Hexraster vor dem Kampf. | FEST |
| **Kollisionskreis** | Platz, den ein BACK im Kampf belegt; BACKs überlappen nie. | FEST |
| **Schritt (Tick)** | Ein Rechenschritt der Simulation (20 pro Sekunde). | FEST |
| **Angriffsprofil** | Vorlauf, Zustellart und Tempo bzw. Aufbauzeit eines Angriffs. | FEST |
| **Vorlauf** | Zeit des Ausholens vor dem Auslösen. | FEST |
| **Zustellart** | Wie ein Angriff ankommt: Bolzen, Kugel, Laser, Mörser/Pfeil, Stich, Schlag, Drehung … | ENTWURF |
| **Einschlag** | Moment, in dem der Schaden entsteht. | FEST |
| **Salve** | Ein Angriff aus mehreren Treffern. | FEST |
| **Attackspeed** | Angriffe pro 100 Sekunden (100 = ein Angriff pro Sekunde), ganze Zahl, höher = schneller, Obergrenze 300. Buffs fest oder prozentual: `(Grundwert + fest) × (1 + Prozent)`. | FEST |
| **Kernschmelze** (Meltdown) | Früher „Virusschaden“. Ab 90 s steigender absoluter Schaden auf SP und Leben gleichzeitig (je in % des eigenen Maximums); beendet jeden Kampf. | FEST (Kurve, Lore offen) |
