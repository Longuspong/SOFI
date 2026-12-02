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
| **Waffenvariante** | Alternative Waffe, freigeschaltet über Ascension. | ENTWURF |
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
| **Angriff** | Normaler Angriff der Waffe. | FEST |
| **Treffer** | Ein Angriff, der ein Ziel erreicht (auch wenn ein Schild ihn aufnimmt). Flächenangriffe zählen als **ein** Treffer. | FEST |
| **Waffenfähigkeit** | Fähigkeit der Waffe, ausgelöst durch den Puls. | FEST |
| **Puls** | Auslösemechanik der Waffenfähigkeit. Hat nichts mit Energieschaden zu tun. | FEST |
| **Hitpuls** | Auslösen nach N Treffern. Anzeige: Segmente. | FEST |
| **Timepuls** | Cooldown; laufender Angriff wird beendet, dann folgt die Fähigkeit. Anzeige: Leiste läuft von rechts nach links ab. | FEST |
| **Combatpuls** | Angreifen gibt x, Getroffenwerden gibt y, Auslösen bei z. Anzeige: Leiste füllt sich von links nach rechts. | FEST |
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
| **Statusschaden** | Schaden, den ein Statuseffekt selbst verursacht. Faktor 1,0 auf Schild und Leben, keine Reduktion, **kein Treffer**. Berechnet in Prozent des auslösenden Treffers. | FEST |
| **Rohschaden** | Waffenschaden × Chassis-Faktor × Buffs (× Krit), vor allen Reduktionen. Läuft bei Schildbruch auf das Leben über. | FEST |
| **Schadensreduktion** | Allgemeine Reduktion auf allen Schaden (z. B. Bulwark), eigene Stufe mit eigenem Deckel. | FEST (Deckel offen) |
| **Durchdringung** | Eigenschaft kinetischer Waffen: zieht Prozentpunkte von der Rüstung ab, minimal bis 0. Überschuss verfällt. | FEST |
| **Schildbrecher** | Eigenschaft von Energiewaffen: zieht Prozentpunkte vom Shieldgate ab, minimal bis 0. Überschuss verfällt. | FEST |
| **Leben (HP)** | Primäre Lebensleiste; durch Rüstung geschützt; wird durch Heilung aufgefüllt. | FEST |
| **Rüstung** | Direkter Prozentwert, reduziert nur kinetischen Schaden auf Leben. Deckel 50 %. | FEST |
| **Schild (SP)** | Shieldpoints. Zweite Lebensleiste, wird zuerst getroffen; durch Shieldgate geschützt; wird durch Schildgabe und Regeneration aufgefüllt. | FEST |
| **Shieldgate** | Direkter Prozentwert, reduziert nur Energieschaden auf Schild. Deckel 50 %. Kein Material-Wert: kommt vor allem von Shieldern/Buffern; Tanks haben einen kleinen Grundwert. | FEST |
| **Heilung** | Füllt nur Leben auf. | FEST |
| **Schildgabe** | Füllt nur Schild auf; Überschuss wird Overshield. | FEST |
| **Overshield** | Schild über dem Maximum: bis +50 % des max. Schilds, mindestens 20 % des max. Lebens. Technisch normaler Schild, regeneriert nicht. | FEST |
| **Schildregeneration** | Verzögerung und Rate kommen vom Chassis-Material (Stahl langsam, Phase schnell). Jeder Schaden setzt die Verzögerung zurück. | FEST (Werte offen) |
| **Element** | Zusatz an einer kinetischen oder Energiewaffe, der einen Statuseffekt auslöst. Keine Schadensart. Arbeitsentwurf: Thermal, Kryo, EMP, Korrosion. | FEST (Einordnung) / OFFEN (Liste) |
| **Statuseffekt** | Zeitlich begrenzter Zustand durch ein Element. | OFFEN |
| **Stapeln** | Regeln, ob und wie gleiche Effekte sich addieren. | OFFEN |
