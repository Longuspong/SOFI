# Werteblätter Factory 10 (MVP)

> **[ENTWURF]** Konzepte für die sechs Factory-10-ARCs des MVP. Alle Zahlen sind Platzhalter und an den Klassen-Schablonen (`game-design.md` 6) ausgerichtet; die Simulation legt sie fest.
> Attackspeed = Angriffe pro 100 s · Tempo 100 = 1 Feld/s · Schaden = Rohschaden · Treffer möglichst ≥ 20 Schaden.

## Stil Factory 10

Gebaut statt gewachsen: Industrie- und Werkstattmaschinen, die zu Kampfrobotern umgerüstet wurden. Pressen, Hydraulik, Nieten, Schleifscheiben, Schneidlaser, Förderbänder. Kantige, zweckmäßige Formen mit sichtbaren Bolzen, Warnstreifen und Seriennummern. Jede Waffe ist erkennbar ein **Werkzeug**.

## Übersicht

| Name | Typ | Klasse | Waffe | Schadensart | Puls | Rolle im Squad |
|---|---|---|---|---|---|---|
| **Molok** | Bulwark | Frontliner | Stanzhammer | kinetisch | Combatpuls | hält die Front, bindet Gegner |
| **Kingx** | Berserker | Frontliner | Trennschleifer | kinetisch | Attackpuls | Nahkampfdruck, wird gefährlicher, je kaputter er ist |
| **Barret** | Sniper | DPS | Bolzensetzer | kinetisch | Attackpuls | nimmt Schlüsseleinheiten heraus |
| **Hysterio** | Lancer | DPS | Schneidlaser (Feuer) | Energie | Timepuls | Linienschaden, MVP-Element Burnout |
| **Trombus** | Shielder | Support | Nietpistole | kinetisch | Timepuls | flickt die Schilde der Front |
| **Flash** | Tempo | Support | Schnellnagler | kinetisch | Attackpuls | beschleunigt das Squad |

Verteilung: 5 × kinetisch, 1 × Energie (F10 ist „gemischt“; Solaris bringt die Energie). Puls-Typen alle drei vertreten.

---

## Molok – Bulwark (Frontliner)

**Optik:** breite, gedrungene Hydraulikpresse auf vier stämmigen Beinen; Stanzhammer als rechter Arm. Die Verhärtung zeigt sich an Panzerplatten, die sich Stück für Stück schließen.

**Typ-Passive „Verhärtung“:** +3 % Schadensreduktion je erlittenem Treffer, höchstens 45 %, zerfällt nach 2 s ohne Treffer.
**Verhalten:** hält Position, weicht nie.

**Waffe „Stanzhammer“:** kinetisch · Schlag · Reichweite 1 · Attackspeed 40 · 25 Schaden je Treffer (= 10/s).

**Waffenfähigkeit „Stanzschlag“** (Combatpuls: eigener Treffer +10, erlittener Treffer +5, Auslösen bei 100):
Schlägt auf den Boden: Fläche Radius 1,5 Felder um Molok, 40 Schaden je getroffenem Gegner und **Provokation 2 s**.
→ Provozierte Gegner schlagen auf ihn ein, das füllt seine Verhärtung und den Combatpuls. Einfacher, lesbarer Kreislauf.

**Battleframes** (Schwerpunkt Frontliner: Mobilität, HP/SP, Synergie; Power überall ×1,0):

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 3000 | 2500 | 2100 |
| Tempo | 85 | 100 | 120 |
| Rüstung | 45 | 35 | 20 |
| HP / SP | 2400 / 600 | 1500 / 1000 | 840 / 1260 |

Assault-Molok lohnt sich mit **Trombus**: viel Schild, den der Shielder nachfüllt.

**Stärke:** viele kleine Treffer, Dauerdruck. **Schwäche:** große Einzeltreffer (Sniper), Ripper/Korrosion, Statusschaden. **Konter:** Barret-artige Sniper, Leakage.

---

## Kingx – Berserker (Frontliner)

**Optik:** schlanker als Molok, zwei rotierende Trennscheiben an den Armen; Abluftschlitze im Rumpf glühen mit sinkendem Leben immer heller.

**Typ-Passive „Blutrausch“:** bis **+60 % Schaden** bei sinkendem Leben (linear: je fehlende 10 % Leben +6 % Verstärkung). Siehe Rückfrage R2.
**Verhalten:** nächstes Ziel, weicht nie.

**Waffe „Trennschleifer“:** kinetisch · Schlag, **Salve aus 2 Treffern** · Reichweite 1 · Attackspeed 60 · 20 Schaden je Treffer (= 24/s). Über der Frontliner-Schablone (10/s); dafür weniger Integrität.

**Waffenfähigkeit „Überdrehen“** (Attackpuls 5):
4 s lang +50 % Attackspeed. Kostet **8 % des aktuellen Lebens** (nie tödlich).
→ Die Maschine überdreht: Der Selbstschaden schiebt ihn tiefer in den Blutrausch.

**Battleframes** (Frontliner; der Unterschied liegt hier vor allem darin, wie schnell er in den Blutrausch kommt):

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 2400 | 2000 | 1700 |
| Tempo | 95 | 110 | 130 |
| Rüstung | 35 | 25 | 10 |
| Power | ×1,0 | ×1,0 | ×1,0 |

**Stärke:** lange Kämpfe, Synergie mit Reparatur und Schild. **Schwäche:** Burst, Betäubung, Gegner, die ihn auf Abstand halten. **Konter:** Frost, hoher Einzelschaden.

---

## Barret – Sniper (DPS)

**Optik:** kniend auf drei Stützbeinen wie ein Messstativ, langer Bolzensetzer mit Magazin-Trommel; eine Ziellinie zeigt das Ziel.

**Typ-Passive „Zielerfassung“:** Der erste Schuss auf ein neues Ziel ist ein **Volltreffer**. (Neu ohne „durchdringend“, siehe R3.)
**Verhalten:** Zielwahl Support > Specialist > DPS.

**Waffe „Bolzensetzer“:** kinetisch · Kugel · Reichweite 7 · Attackspeed 30 · 170 Schaden je Treffer (= 51/s) · **Durchdringung 20** (schwer und langsam).

**Waffenfähigkeit „Umzielen“** (Attackpuls 4):
Wählt sofort ein **neues Ziel** nach seiner Zielwahl und feuert einen normalen Angriff darauf. Als erster Schuss auf ein neues Ziel ist er ein Volltreffer.
→ Alle ca. 13 s ein Volltreffer auf die nächste Schlüsseleinheit.

**Battleframes** (DPS: Spielstil standfest ↔ Glaskanone):

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 1250 | 1000 | 800 |
| Power | ×0,85 | ×1,0 | ×1,2 |
| Tempo | 110 | 120 | 130 |
| Rüstung | 25 | 10 | 5 |

**Stärke:** schaltet Supports aus. **Schwäche:** langsam; ein Schild schluckt den Volltreffer; Dives. **Konter:** Stalker, Shielder.

---

## Hysterio – Lancer (DPS, Energie)

**Optik:** hoher, schmaler Portalrahmen mit Schneidkopf und Linse; vor dem Schuss glüht eine Zielgerade auf dem Boden.

**Typ-Passive „Bündelung“ (neu, siehe R1):** Trifft ein Angriff mehrere Gegner, ist jeder seiner Treffer um **+10 % je weiterem getroffenen Gegner** verstärkt (höchstens +40 %).
**Verhaltensmodifikator:** sucht eine Position, aus der möglichst viele Gegner in einer Linie stehen.

**Waffe „Schneidlaser“:** Energie · Laser (Aufbauzeit 0,4 s) · trifft **alle Gegner in einer Linie** bis Reichweite 6 · Attackspeed 50 · 30 Schaden je Treffer (= 15/s gegen ein Ziel, mehr gegen Gruppen) · **Element Feuer, Elementarwert 25** (Burnout, das MVP-Element).

**Waffenfähigkeit „Dauerschnitt“** (Timepuls 8 s):
3 s lang ein Dauerstrahl in einer Linie: alle 0,5 s 40 Schaden je Gegner (6 Ticks = 240 je Ziel), jeder Tick legt Feuer-Belastung an.
→ Energie macht ihren Schaden vor allem über die Fähigkeit (Balancing-Richtlinie, 4.1).

**Battleframes** (DPS):

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 1250 | 1000 | 800 |
| Power | ×0,85 | ×1,0 | ×1,2 |
| Reichweite | 5 | 6 | 6 |
| Rüstung | 25 | 10 | 5 |

**Stärke:** gegen Gruppen und Linien; Burnout blockiert die Schild-Regeneration (stark gegen Assault). **Schwäche:** verteilte Aufstellungen, runde Arenen, Dives während des Dauerstrahls. **Konter:** Stalker, auseinandergezogene Squads.

---

## Trombus – Shielder (Support)

Name: Thrombus = Pfropfen, der ein Leck verschließt.

**Optik:** Wartungsroboter mit zwei Schweiß- und Sprüharmen und einem Tank Dichtschaum auf dem Rücken.

**Typ-Passive (Shielder):** Alle **5 s** erhält der Frontliner-Verbündete mit dem geringsten Schild in % **120 Schildgabe** (skaliert mit Power; Überschuss wird Overshield).
**Verhalten:** bleibt hinter der Frontlinie in Reichweite der Frontliner.

**Waffe „Nietpistole“:** kinetisch · Bolzen · Reichweite 4 · Attackspeed 100 · 30 Schaden je Treffer (= 30/s).

**Waffenfähigkeit „Abdichten“** (Timepuls 10 s):
Der Verbündete mit dem geringsten Schild in % (auch Trombus selbst) erhält **300 Schildgabe** und **4 s lang +20 Shieldgate**.
→ Die Shielder-Nische: Shieldgate gibt es nur aus solchen Quellen (4.1).

**Battleframes** (Support: Heavy steht vorn und überlebt Fokus, Assault mehr Wirkung):

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 2100 | 1750 | 1500 |
| Power | ×0,9 | ×1,0 | ×1,2 |
| Tempo | 110 | 120 | 130 |
| Rüstung | 30 | 20 | 5 |

**Stärke:** hält Assault-Frontliner (Molok) oben, macht Schilde gegen Energie zäh. **Schwäche:** Schildbrecher, EMP, Schaden direkt aufs Leben. **Konter:** Solaris-Energiewaffen mit Schildbrecher, Burnout (blockiert nur Regeneration, nicht Schildgabe).

---

## Flash – Tempo (Support)

**Optik:** schlanker Läufer mit Schwungrad auf dem Rücken, das sich im Takt seiner Aura dreht; Förderband-Muster an den Beinen.

**Typ-Passive „Taktgeber“ (Tempo):** Aura Radius 2,5 Felder: **+15 % Attackspeed** für Verbündete und sich selbst (skaliert mit Power).
**Verhalten:** hält sich nah an den meisten Verbündeten.

**Waffe „Schnellnagler“:** kinetisch · Bolzen · Reichweite 4 · Attackspeed 150 · 20 Schaden je Treffer (= 30/s).

**Waffenfähigkeit „Turbo“** (Attackpuls 6):
4 s lang für alle Verbündeten in Radius 3: **+25 % Attackspeed und +30 % Bewegungstempo**.
→ Mit seiner eigenen hohen Attackspeed lädt er den Puls schnell; der Turbo beschleunigt wiederum die Attack- und Combatpulse des Squads.

**Battleframes** (Support):

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 2100 | 1750 | 1500 |
| Power | ×0,9 | ×1,0 | ×1,2 |
| Tempo | 110 | 120 | 135 |
| Rüstung | 30 | 20 | 5 |

**Stärke:** Kingx, Barret und Molok laden schneller; alles wird schneller. **Schwäche:** Verbündete müssen dicht stehen → Flächenschaden (Artillery, Hysterio-artige Laser); wenig eigener Schaden. **Konter:** Flächenschaden, Frost.

---

## Rückfragen

- **R1 Lancer-Passive:** Der Strahl war eine aktive Fähigkeit in der Passive. Neu: Linienangriff liegt an der **Waffe**, die Passive ist „Bündelung“ (+10 % je weiterem Ziel im selben Angriff, max. +40 %). Passt das?
- **R2 Blutrausch:** In den Docs steht „bis +60 % Schaden/Angriffstempo“. Beides zusammen wäre ×2,56. Vorschlag: nur **Schaden** +60 % (linear), das Tempo kommt über „Überdrehen“.
- **R3 Sniper-Passive:** „durchdringend“ in der Passive zwingt den Sniper zu kinetischen Waffen (Durchdringung gibt es nur bei Kinetik). Ein Solaris-Energiesniper wäre damit ein Regelbruch. Vorschlag: Durchdringung bzw. Schildbrecher gehört an die **Waffe**.
- **R4 Solaris im MVP:** Bisher „dieselben fünf Typen“. Sollen die Solaris-Gegner jetzt dieselben **sechs** Typen haben (dann 12 Waffen)?
- **R5 Namen:** „Barret“ ist der Name einer bekannten Spielfigur (Final Fantasy VII), „Barrett“ eine Waffenmarke; „Flash“ ist eine bekannte Comicfigur. Als Arbeitsnamen in Ordnung, vor Release prüfen (B.15).
