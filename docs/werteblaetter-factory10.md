# Werteblätter Factory 10 (MVP)

> **Stand 27.12.2026 (Godot):** Die Grundwerte gelten unverändert, sie stehen jetzt in `src/data/arc_data.gd`. Eine Übersicht mit Skilltrees erzeugt das Spiel selbst: [`arcs.md`](arcs.md).

> **Battleframes [VERWORFEN, 10.12.2026]:** Jeder ARC hat eigene Grundwerte (Tabelle unten). Die Battleframe-Tabellen weiter unten sind **alter Stand und gelten nicht mehr**. Material = Material der Fraktion.

## Grundwerte je ARC [FEST, 11.12.2026, Nutzer; Feinwerte im Excel]

Regeln: Factory 10 tendiert zu Leben und Rüstung, Solaris zu Schild. Alle Werte liegen in der alten Spanne Heavy ↔ Assault (kein Power-Creep). Recovery folgt dem Schild-Anteil (20 % → 65, 40 % → 100, 60 % → 200, dazwischen gerundet). Rüstung wirkt nur aufs Leben.

| ARC | Typ | Integrität | Leben | Schild | Schild-Anteil | Rüstung | Recovery | Tempo | Power |
|---|---|---|---|---|---|---|---|---|---|
| **Molok** | Bulwark | 2800 | 2240 | 560 | 20 % | 45 | 65 | 90 | ×1,00 |
| **Kingx** | Berserker | 2200 | 1650 | 550 | 25 % | 30 | 75 | 110 | ×1,00 |
| **Kaliber** | Sniper | 950 | 665 | 285 | 30 % | 15 | 80 | 110 | ×1,00 |
| **Hysterio** | Lancer | 1000 | 650 | 350 | 35 % | 15 | 90 | 115 | ×1,00 |
| **Trombus** | Sustainer | 1800 | 900 | 900 | 50 % | 20 | 150 | 110 | ×1,00 |
| **Rotor** | Enhancer | 1900 | 1235 | 665 | 35 % | 25 | 90 | 130 | ×1,00 |
| **Saboto** | Suppressor | 1600 | 1120 | 480 | 30 % | 25 | 90 | 110 | ×1,00 |

> **Schadensart [FEST, 9.12.2026]:** Factory-10-ARCs bauen auf **kinetischen Schaden** (Synergie mit Moloks Lastverteilung). Bewusste Ausnahmen: **Hysterio** (Energie) und **Trombus** (Energie, damit seine Heilschüsse Schild geben; 10.12.2026).

> **[ENTWURF]** Die sechs Factory-10-ARCs des MVP. Alle Zahlen sind Platzhalter, ausgerichtet an den Klassen-Schablonen (`game-design.md` 6); die Simulation legt sie fest.
> Attackspeed = Angriffe pro 100 s · Tempo 100 = 1 Feld/s · Schaden = Rohschaden · Treffer möglichst ≥ 20 Schaden.
> **Schadensfaktor [FEST, 5.12.2026]:** Alle Schadenszahlen in diesem Blatt (Waffen und Fähigkeiten) werden in der Simulation einheitlich mit **×1,2** gerechnet (`DAMAGE_SCALE_PM` in `src/data/frames.ts`).

## Aufbau eines Werteblatts

**Regel [FEST]:** Jede Waffe eines Typs (Signaturwaffe und Varianten) hat eine Fähigkeit, die mit der Typ-Passive zusammenspielt bzw. sie auslösen kann.


Ein ARC = **Typ** + **Fraktion** + **eigene Werte** (früher Battleframes) + **Signaturwaffe**. Jeder Teil hat genau seine Aufgabe:

| Teil | Liefert | Quelle |
|---|---|---|
| **Typ** | Passive (immer passiv), Verhalten, Zielwahl, **Körper** (Silhouette, Kollisionskreis) | Kap. 6, unverändert übernommen |
| **Battleframes** | Integrität, Power, Tempo, Rüstung (Schwerpunkt je Klasse, fester Kern HP/Rüstung ↔ SP/Recovery) | 4.1 |
| **ARC-Passive** | zweite Passive, nur dieser ARC, mit jeder Waffe [FEST, 9.12.2026] | 5.2 |
| **Signaturwaffe** | Schaden, Schadensart, Attackspeed, Reichweite, Durchdringung …, **Puls** und **aktive Fähigkeit**, sichtbares **Waffenmodul** | 5.2 |
| ~~Waffenvariante~~ | **entfällt (Waffenwahl 13.12.2026):** jeder ARC trägt eine feste Waffe; die verworfene steht als „Verworfene Waffe“ im Blatt und dient als Material für Keynodes (Skilltree, Akt 2) | `waffenwahl.md` |

## Optik: Körper und Waffenmodul [ENTWURF]

- **Körper = Typ.** Einfache Silhouette aus wenigen Grundkörpern (Low-Poly), damit sie parametrisch erzeugt werden kann. Ein kleiner **Typ-Aufbau** an Kopf, Schulter oder Rücken macht den Typ erkennbar (Kap. 9).
- **Waffe = eigenes Modul** an einem festen **Anbaupunkt** des Körpers (Hand, Unterarm, Schulter oder beide Hände). Der Körper hält die Waffe sichtbar; die Waffe ist nie in den Körper eingebaut.
- **Waffenvarianten** nutzen denselben Anbaupunkt und ähneln der Signaturwaffe, unterscheiden sich aber klar an **einem Merkmal**: Kopfteil bzw. Mündung (z. B. Enterhaken statt Klaue), Lauflänge/Form und Projektil bzw. Treffereffekt (Knall + Kugel ↔ Blasterbolzen).
- **Factory 10:** gebaut, kantig, Werkstatt-Look; Waffen sind erkennbar Werkzeuge. Details (Warnstreifen, Nummern) nur als Farbflächen, nicht als Geometrie.

## Übersicht

| Name | Typ | Klasse | Signaturwaffe | Art | Puls | Aktive Fähigkeit |
|---|---|---|---|---|---|---|
| **Molok** | Bulwark | Frontliner | Stanzhammer (verworfen: Abrissbirne) | kinetisch | Combatpuls | Stanzschlag (Einzelziel + Stoß; Variante: Rundum + Provokation) |
| **Kingx** | Berserker | Frontliner | Trennschleifer (verworfen: Poliermaschine) | kinetisch | Attackpuls 3 | Drehangriff (verworfen: Rundumschlag mit Verwundbar) |
| **Kaliber** | Sniper | DPS | Bolzengewehr (verworfen: Repetiergewehr) | kinetisch | Attackpuls 4 (Variante 6) | Präzisionsschuss (nächster Angriff = Volltreffer; Variante: je ein Schuss auf jedes Ziel in Reichweite) |
| **Hysterio** | Lancer | DPS | Schneidlaser (Feuer) (verworfen: Plasmabrenner) | Energie | Timepuls 8 s | Dauerschnitt (Strahl durch alle bis zum Arenarand; Variante: Brennfächer im Kegel) |
| **Trombus** | Sustainer | Support | Photonenpistole (verworfen: Phasenschweißer) | Energie | Timepuls 10 s | Abdichten (großer Schild, Einzelziel; Variante: Funkenschirm, kleiner Schild im Umkreis + Lauftempo) |
| **Rotor** | Enhancer | Support | Schwungrad (verworfen: Klingenrad), Nahkampf | kinetisch | Attackpuls 6 | Zentrifugalschlag (Verwundbar; Variante: Verwundumschlag, Rundumdrehung mit Leakage) |
| **Saboto** | Suppressor | Support | Sperrnieter (verworfen: Störsender) | kinetisch | Attackpuls 5 (Variante Timepuls 8 s) | Lockout (Reparaturblockade + Verwundbar; Variante: Funkstille, Fläche) |

---

## Molok – Bulwark (Frontliner)

**Typ Bulwark**
- Passive *Verhärtung:* +3 % Schadensreduktion je erlittenem Treffer, max. 45 %, zerfällt nach 2 s ohne Treffer.
- Verhalten: hält Position, weicht nie.
- Körper: breiter, kastiger Rumpf, kurze stämmige Beine. Typ-Aufbau: großer Schulterpanzer (schließt sich sichtbar mit der Verhärtung). Anbaupunkt: **rechter Arm**. Kollisionskreis groß.
- Referenzmodell **[FEST, Look abgenommen]:** im Designsystem (Seite „Molok“) – Schulterplatten fächern mit der Verhärtung nach vorn, Kinnschild hebt sich, 15 Kragen-LEDs (je 3 %); Combat Pulse als 5 Leuchtsegmente am Stanzhammer.

**Battleframes – alter Stand, verworfen** (Frontliner: Mobilität und HP/SP, Power ×1,0)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 3000 | 2500 | 2100 |
| Tempo | 85 | 100 | 120 |
| Rüstung | 45 | 35 | 20 |

**Signaturwaffe „Stanzhammer“**
- kinetisch · Schlag · Reichweite 1 · Attackspeed 40 · 25 Schaden (= 10/s)
- Puls: **Combatpuls** (eigener Treffer +10, erlittener Treffer +5, Auslösen bei 100)
- Fähigkeit **Stanzschlag** [FEST, 9.12.2026]: Einzelschlag auf das Ziel, **kein Flächenschaden, keine Provokation**; Schaden „für einen Tank genug“ und stößt das Ziel **1–1,5 Felder** von Molok weg (Push; Weite und Schaden Platzhalter). Quelle für Kingx' Anspringen.
- **Verworfene Waffe „Abrissbirne“ [FEST, 9.12.2026]:** Fähigkeit mit **Schaden rundum + Provokation** (der bisherige Stanzschlag wandert hierher). Wahl: **Stoßen** (Stanzhammer, Kombi mit Kingx) **oder Provozieren** (Variante, klassischer Tank).
- **ARC-Passive Lastverteilung [FEST, 9.12.2026, Nutzer; Werte Platzhalter]:** Je Stapel Verhärtung erhalten Molok und der **nächste Verbündete in bis zu 3 Feldern** zusätzlichen **kinetischen Schaden**, sodass die maximalen Stapel (15 × 3 % = 45 %) **+25 %** ergeben (≈ +1,67 % je Stapel). Gilt für **jeden kinetischen Schaden**, aus Angriffen und Fähigkeiten. Wächst und zerfällt mit der Verhärtung.
- Modul: Hammerkopf am Arm.

**Stärke:** viele kleine Treffer. **Schwäche:** große Einzeltreffer, Korrosion, Statusschaden.

---

## Kingx – Berserker (Frontliner)

**Typ Berserker**
- Passive *Blutrausch:* bis +60 % Schaden/Angriffstempo bei sinkendem Leben (genaue Auslegung beim Balancing).
- Verhalten: nächstes Ziel, weicht nie.
- Körper: humanoid, vorgebeugt, lange Arme. Typ-Aufbau: Abluftschlitze im Rumpf, die mit sinkendem Leben glühen. Anbaupunkt: **beide Unterarme** (paariges Modul).

**Battleframes – alter Stand, verworfen** (Frontliner)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 2400 | 2000 | 1700 |
| Tempo | 95 | 110 | 130 |
| Rüstung | 35 | 25 | 10 |

**Signaturwaffe „Trennschleifer“**
- kinetisch · Schlag · Reichweite 1 · Attackspeed 75 · 25 Schaden (= 18,75/s, mit Blutrausch bis ca. 30/s)
- Puls: **Attackpuls 3** [8.12.2026, vorher 5]
- Fähigkeit **Drehangriff** [8.12.2026, ersetzt Überdrehen samt dessen Selbstschaden]: Rundumschlag um sich herum; wird stärker, je öfter er **dasselbe Ziel hintereinander** trifft. **Serie je Ziel [FEST, 8.12.2026]:** Nur **Drehangriffe** bauen die Serie auf, Normalangriffe nicht (9.12.2026). Jedes getroffene Ziel merkt sich seine eigenen Stapel; ein Zielwechsel (Anspringen) löscht sie nicht, sie verfallen erst nach einigen Sekunden ohne Treffer (Wert Platzhalter). Da der Drehangriff mehrere trifft, wächst die Serie an mehreren Zielen zugleich.
- **Selbstschaden [FEST, 8.12.2026]:** einmal **je Anspringen** ein Anteil des aktuellen Lebens (nie tödlich; Wert Platzhalter). Gehört zum Anspringen, gilt also mit **beiden Waffen**. Treibt ihn in den Blutrausch (Typ-Passive bleibt).
- **Sustain [FEST, 11.12.2026]:** bei **Kill-Beteiligung** (game-design 5.4, Regel bestätigt) erhält er Leben zurück (Wert Platzhalter).
- **ARC-Passive Anspringen [FEST, 9.12.2026; Werte Platzhalter]:** Wird ein Gegner im Umkreis von 5 Feldern gezogen oder gestoßen, springt Kingx sofort auf ihn (Zielwechsel, Tempo ×4 bis zur Berührung, höchstens 1,2 s; nicht unter Provokation). Synergie z. B. mit Tendrils Einholen.
- Modul: je eine Trennscheibe an den Unterarmen.
- **Identität „Follow-up-Frontliner“ [FEST, 8.12.2026, Nutzer]:** Kingx verstärkt die Kontrolleffekte des eigenen Teams. Wird ein Gegner verschoben, springt er hinterher (Anspringen) und macht dort **entweder Schaden oder Verwundbarkeit**, nie beides voll. Die Wahl läuft über die **Waffe**:
  - **Trennschleifer** (Signaturwaffe): Schaden, Selbstschaden je Anspringen, Sustain über Kill-Beteiligung.
  - **Poliermaschine** (erste Waffenvariante, früh mit etwas Investment erreichbar, schon bei Factory 10): runde Polierknäuel; Attackpuls 3, Fähigkeit **Rundumschlag**, legt **Verwundbar** an alle Getroffenen; eigener Schaden entsprechend gedrosselt. Selbstschaden wie beim Trennschleifer (je Anspringen). **Sustain [FEST, 8.12.2026]:** der Rundumschlag gibt eine kleine Reparatur **je getroffenem Gegner** (Wert Platzhalter).
  - **Stoßen lohnt mehr als Ziehen:** Ein in die gegnerische Backline gestoßener Gegner zieht Kingx dorthin; der Rundumschlag trifft dann mehrere (Backline infiltrieren). Ziehen funktioniert, ist aber weniger lohnend (Tendril passt eher zu Squads, die Gegner heranholen).
  - Ein späteres Upgrade-System kann die gewählte Richtung vertiefen (Schaden ↔ Verwundbar/Sustain).
- Referenzmodell **[FEST, Look abgenommen]:** im Designsystem (Seite „Kingx“, Gruppe ARC-Modelle) – vorgebeugt, Kühlschlitze glühen mit dem Blutrausch (Regler Leben), Trennschleifer als Modul an beiden Unterarmen; Attackpuls als 5 Segmente am rechten Schleifer; Überdrehen mit Dampfstößen.

**Stärke:** lange Kämpfe, Synergie mit Schild und Reparatur. **Schwäche:** Burst, Betäubung, Abstand.

---

## Kaliber – Sniper (DPS)

**Typ Sniper**
- Passive *Zielerfassung:* Der erste Schuss auf ein neues Ziel ist ein **Volltreffer**.
- Verhalten: Zielwahl Support > Specialist > DPS; bleibt auf maximaler Reichweite; weicht nur bei Gefahr zurück (Game-Design, Klassen-Schablonen: „Ausweichen bei Gefahr“).
- Körper: humanoid, schlank, **kniet** beim Schießen (kein Stützbein; 6.12.2026 entfernt, das Knien reicht). Typ-Aufbau: Zielsensor am Kopf (zeigt die Ziellinie). Anbaupunkt: **beide Hände** (langes Zweihandmodul).

**Battleframes – alter Stand, verworfen** (DPS: standfest ↔ Glaskanone)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 1250 | 1000 | 800 |
| Power | ×0,85 | ×1,0 | ×1,2 |
| Tempo | 110 | 120 | 130 |
| Rüstung | 25 | 10 | 5 |

**Signaturwaffe „Bolzengewehr“**
- kinetisch · Kugel · Reichweite 7 · Attackspeed 30 · 170 Schaden (= 51/s) · **Durchdringung 20**
- Puls: **Attackpuls 4**
- Fähigkeit **Präzisionsschuss:** Der nächste normale Angriff ist ein Volltreffer. Zusammen mit der Passive: zweiter Volltreffer auf dasselbe Ziel bzw. doppelter Volltreffer (+200 %) beim ersten Schuss auf ein neues Ziel.
- Modul: langes Gewehr, ein Schuss, Mündungsfeuer und Knall.
- **Verworfene Waffe „Repetiergewehr“ [FEST, 9.12.2026, Nutzer; ersetzt den Blaster]:** kinetisch, **mehr Attackspeed** (weniger Schaden je Schuss). Puls: **Attackpuls 6**. Fähigkeit **Streufeuer**: je **ein Schuss schnell hintereinander auf jedes verschiedene Ziel in Reichweite**; die Zielerfassung macht jeden Schuss auf ein anderes als das aktuelle Ziel zum **Volltreffer**, danach bleibt das Ziel unverändert. Belohnt eine Aufstellung, die viele Gegner in Reichweite bringt.
- **ARC-Passive „Heckenschütze“ [FEST, 9.12.2026, Nutzer; Werte Platzhalter]:** Je **2 s ohne Bewegung** ein Stapel, **max. 3**. Je Stapel **+10 % kinetischer Schaden** und **+10 Attackspeed** (fest). Jede Bewegung, auch **Verschieben durch Gegner**, löscht **alle** Stapel.
- Referenzmodell **[FEST, Look abgenommen]:** im Designsystem (Seite „Kaliber“) – kniet beim Zielen (ohne Stützbein, 6.12.2026), Kopfsensor zeichnet die Ziellinie, langes Bolzengewehr als Zweihandmodul (IK-Arme); Präzisionsschuss lädt 0,9 s. Die Variante Repetiergewehr kommt später als eigenes Modul an denselben Anbaupunkt.

**Stärke:** schaltet Supports aus. **Schwäche:** langsam; Schilde schlucken den Volltreffer; Dives.

---

## Hysterio – Lancer (DPS, Energie)

**Typ Lancer**
- Passive *Bündelung:* Trifft ein Angriff mehrere Gegner, ist jeder seiner Treffer um +10 % je weiterem getroffenen Gegner verstärkt (max. +40 %). Greift direkt in Linienangriff und Dauerschnitt.
- Verhaltensmodifikator: sucht eine Position, aus der möglichst viele Gegner in einer Linie stehen.
- Körper **[14.12.2026, Nutzer]:** **Schneidskorpion**: flacher Panzerleib auf sechs Beinen, der Schwanz biegt sich über den Rücken und trägt den Laserkopf (Lancer = Stachel). Kühlrippen auf den Schwanzgliedern glühen beim Feuern. Waffe eingebaut (kein Schultermodul). *Bisher: humanoid, hoch und schmal, Kühlrippen am Rücken, Laser auf der Schulter.*

**Battleframes – alter Stand, verworfen** (DPS)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 1250 | 1000 | 800 |
| Power | ×0,85 | ×1,0 | ×1,2 |
| Tempo | 110 | 120 | 130 |
| Rüstung | 25 | 10 | 5 |

**Signaturwaffe „Schneidlaser“**
- Energie · Laser (Aufbauzeit 0,4 s) · trifft **alle Gegner in einer Linie** bis Reichweite 5 · Attackspeed 50 · 30 Schaden (= 15/s je Ziel) · **Element Feuer, Elementarwert 25** (Burnout = MVP-Element)
- Puls: **Timepuls 8 s**
- Fähigkeit **Dauerschnitt:** 3 s Dauerstrahl in einer Linie, **[FEST, 9.12.2026]** geht **durch alle Gegner** und reicht **bis zum Arenarand** („gigantisch“; Normalangriff bleibt bei Reichweite 5), alle 0,5 s 40 Schaden je Gegner (240 je Ziel); jeder Tick legt Feuer-Belastung an. Zusammen ca. 45/s gegen ein Ziel, mehr gegen Gruppen.
- **ARC-Passive „Aufschneiden“ [FEST, 9.12.2026, Nutzer; Werte Platzhalter]:** Jeder Tick seiner Fähigkeit legt einen Stapel **Korrosion** an (−5 Rüstung je Stapel, gilt für alle Angreifer; bei Rüstung 0 Gebrochen). Korrosion ist an keinen Typ gebunden. Macht die Energie-Ausnahme zum Türöffner für das kinetische Factory-10-Squad.
- **Verworfene Waffe „Plasmabrenner“ [FEST, 9.12.2026]:** **Kegel** statt Linie, Reichweite begrenzt (ca. 3 Felder, Platzhalter), breiter; Fähigkeit **Brennfächer** (breiter, schwenkender Schnitt über den Kegel). Antwort auf verteilte Aufstellungen; steht näher an der Front.
- Modul: Laserkopf auf der Schulter. Optik **[FEST, 6.12.2026]:** Normalangriff als **Energiekugel** (lädt 0,4 s an der Linse, fliegt dann schnell zum Ziel; keine Bodenlinie mehr). Dauerschnitt als **dicker Dauerstrahl in Orange** statt Rot.
- *Altes* Referenzmodell (bis 14.12.2026, ersetzt durch den Schneidskorpion): im Designsystem (Seite „Hysterio“) – hoch und schmal, Kühlrippen am Rücken, Schneidlaser als Schultermodul; Dauerschnitt als Dauerstrahl. *(6.12.2026: Bodenlinie und dünner Normalstrahl ersetzt durch Energiekugel, siehe Modul.)*

**Stärke:** Gruppen und Linien; Burnout blockiert die Schild-Regeneration. **Schwäche:** verteilte Aufstellungen, runde Arenen, Dives.

---

## Trombus – Sustainer (Support)

**Typ Sustainer [FEST, 9.12.2026]** (früher Shielder; die periodische Schildgabe alle 5 s entfällt)
- Passive **Feldversorgung** (game-design 6): Angriffe können statt Gegnern Verbündete versorgen, um die Hälfte des Rohschadens. Da seine Waffe **Energie** ist, geben seine Heilschüsse **Schildgabe** statt Reparatur (10.12.2026).
- Verhalten: bleibt hinter der Frontlinie in Reichweite der Frontliner.
- Körper: humanoid, kompakt. Typ-Aufbau: Schildprojektor als Rückentank. Anbaupunkt: **rechte Hand** (Einhandmodul).

**Battleframes – alter Stand, verworfen** (Support: Heavy steht vorn, Assault mehr Wirkung)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 2100 | 1750 | 1500 |
| Power | ×0,9 | ×1,0 | ×1,2 |
| Tempo | 110 | 120 | 130 |
| Rüstung | 30 | 20 | 5 |

**Signaturwaffe „Photonenpistole“** [Name FEST, 10.12.2026; vorher Nietpistole]
- **Energie [FEST, 10.12.2026]** (vorher kinetisch) · Bolzen · Reichweite 3 · Attackspeed 100 · 30 Schaden (= 30/s); Heilschuss = 15 Schildgabe
- Puls: **Timepuls 10 s**
- Fähigkeit **Abdichten [FEST, 10.12.2026]:** **großer Schild auf ein einzelnes Ziel**: Der Verbündete mit der **geringsten Integrität** in % (auch Trombus selbst) erhält **180 Schildgabe** und **4 s lang +20 Shieldgate** (Shieldgate bleibt, 10.12.2026).
- **ARC-Passive „Schild nach Bedarf“ [FEST, 10.12.2026, Nutzer; Werte Platzhalter]:** Alle Schildgaben von Trombus (Heilschüsse und Fähigkeiten, beide Waffen) werden stärker, wenn die **Integrität** des Ziels (Leben + Schild zusammen in %, bestätigt 10.12.2026) **unter 50 %** liegt: linear bis **+50 %** bei 0 % Integrität (Platzhalter). Darüber normal.
- **Verworfene Waffe „Phasenschweißer“ [FEST, 10.12.2026]:** Energie, Flächen-Schildwaffe; Fähigkeit **Funkenschirm** (Name FEST, 10.12.2026): **kleiner Schild auf alle Verbündeten um ihn herum** und **4 s mehr Lauftempo**. Werte (Schildmenge, Radius, Tempo-Bonus, Trombus selbst eingeschlossen?) offen. Wahl: ein Ziel retten ↔ Gruppe schützen und umpositionieren.
- Modul: kurze, klobige Pistole.
- Modell **„Schildwagen“ [im Spiel seit 15.12.2026, Nutzer]:** Kettenfahrzeug ohne Oberkörper, vorn ein kleiner Photonen-Turm (zielt, Photonenpistole eingebaut), hinten auf hohem Mast die große gelbe Projektorschale, von der die Schilde springen; drei Leuchtsegmente am Tank zeigen den 5-s-Takt. Schildgabe als Strahl mit Schildhülle, Abdichten mit großer Hülle. ~~Bisher: kompakter Läufer mit Rückentank und Nietpistole.~~

**Stärke:** rettet stark angeschlagene Ziele (unter 50 % Integrität), hält Assault-Frontliner oben. **Schwäche:** Schildbrecher, EMP, Schaden direkt aufs Leben; repariert kein Leben.

---

## Rotor – Enhancer (Support)

**Typ Enhancer [FEST, 10.12.2026]** – Typ-Passive **Teamgeist** (game-design 6): Buffs an andere erhält er zu 50 % auch selbst.
- **ARC-Passive [FEST, 10.12.2026]** (bisher Typ-Passive Tempo; Name OFFEN): Aura **+Angriffstempo**, Radius 2,5 Felder, **+15 % Attackspeed** für Verbündete und sich selbst (Power). Mit Teamgeist erhält er selbst +22,5 %.
- Verhalten **[FEST, 11.12.2026, Nutzer]:** **Frontliner-Support**: kämpft mit seinen Nahkampfwaffen vorn bei der Frontlinie; seine Aura (2,5 Felder) wirkt dort auf die Frontliner und Nahkämpfer.
- Körper: humanoid, schlank, Läufer. Typ-Aufbau: Schwungrad auf dem Rücken (einfacher Zylinder, dreht sich im Takt). Anbaupunkt: **rechte Hand** (Einhandmodul).

**Battleframes – alter Stand, verworfen** (Support)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 2100 | 1750 | 1500 |
| Power | ×0,9 | ×1,0 | ×1,2 |
| Tempo | 110 | 120 | 135 |
| Rüstung | 30 | 20 | 5 |

**Signaturwaffe „Schwungrad“ [FEST, 10.12.2026, Nutzer]**
- **kinetisch · Nahkampf** · übrige Werte offen (Nutzer). *Alter Stand: Schnellnagler (Bolzen, Reichweite 3, Attackspeed 150, 20 Schaden, Attackpuls 6, Fähigkeit Turbo) – ersetzt.*
- Puls: **Attackpuls 6**
- Fähigkeit **Zentrifugalschlag:** **schlägt einmal zu** und legt **1 Stapel Verwundbar** an.

**Verworfene Waffe „Klingenrad“ [FEST, 10.12.2026, Nutzer]**
- **kinetisch · Nahkampf**
- Puls: **Attackpuls 6**
- Fähigkeit **Verwundumschlag** (Wortspiel aus „rundum“ und „verwunden“): **dreht das Klingenrad einmal um sich herum**, trifft alle Gegner im Umkreis und legt bei jedem **einmal Leakage** an.

- Modell **„Kreisel“ [im Spiel seit 15.12.2026, Nutzer]:** der ganze Körper ist das Schwungrad, eine Scheibe mit gelbem Rand auf einer Spitze, oben eine Kuppel mit Sehschlitz; dreht schneller, je voller der Attackpuls (Randsegmente zeigen ihn). Nahkampf als Rammstoß, Zentrifugalschlag als großer Rammstoß. Keine sichtbare Waffe (Schwungrad ist der Körper). ~~Bisher: schlanker Läufer mit Schwungrad auf dem Rücken und Schnellnagler.~~

**Stärke:** beschleunigt das Squad und bereitet Ziele vor (Verwundbar bzw. Leakage). **Schwäche:** Verbündete stehen dicht → Flächenschaden; als Nahkämpfer exponiert.

---

## Saboto – Suppressor (Support) [NEU, 11.12.2026; Richtung FEST, Werte offen]

**Typ Suppressor** – Typ-Passive **Nachwirkung** (game-design 6): stirbt ein Gegner mit seinem Debuff, springt der Debuff mit halber Restdauer auf den nächsten Gegner (alle von Suppressoren angelegten Debuffs, keine von anderen Typen).
- **ARC-Passive „Kurzschluss“ [FEST, 11.12.2026, Nutzer; Wert Platzhalter]:** Gegner mit Reparaturblockade laden ihren Puls **30 % langsamer** (Ladetempo −30 %).
- Idee: Saboteur aus der Fabrik. Kontert **Reparatur** (Leben). Fangbar im Exploration-Areal Absturzstelle.
- **Grundwerte [11.12.2026, Platzhalter, Nutzer abgenommen]:** Integrität 1600 (30 % Schild → 1120 Leben / 480 Schild), Rüstung 25, Recovery 90, Tempo 110, Power ×1,00.
- **Verhalten [FEST, 11.12.2026]:** hintere Reihe (Reichweite 3). Lockout zielt bevorzugt auf den Gegner, der **zuletzt repariert** wurde (Leben durch Reparatur erhalten); gibt es keinen, auf den nächsten Gegner. So kontert er Sustainer gezielt.
- **Modell [14.12.2026, Nutzer]:** **Einrad-Saboteur**: Schaltschrank auf einem großen Rad, Zyklopen-Visier, Absperrband als Gurt, hoher Störsender-Mast hinten mit blinkender Spitze, kurze Nietdüse unter dem Visier (Waffe eingebaut). Lehnt sich beim Fahren vor. *Bisher: schlanker Techniker-Bot auf zwei Beinen.*

**Signaturwaffe „Sperrnieter“** – kinetisch · Reichweite 3 · **Attackpuls 5**
- Fähigkeit **Lockout:** Einzelziel, **Reparaturblockade** + **1 Stapel Verwundbar**.

**Verworfene Waffe „Störsender“** – kinetisch · **Timepuls 8 s**
- Fähigkeit **Funkstille:** Fläche Radius 2, **kürzere Reparaturblockade** auf alle Gegner darin.

Puls, Fähigkeitsname, Verhalten, Grundwerte und Kurzschluss-Wert entschieden (11.12.2026, Nutzer). Offen: Schadens- und Dauerwerte (Excel, Nutzer).

---

## Rückfragen

- ☑ **R1** Lancer-Passive *Bündelung* entschieden.
- ☑ **R3** Regel bleibt: gleiche Passive je Typ in allen Fraktionen; passt sie nicht, bekommt die Fraktion einen anderen Typ.
- ☑ **R4** Solaris bekommt eine eigene Auswahl (6 ARCs), siehe Klärungsliste 16.8.
- ☑ **R5** Namen: Barret → **Kaliber**, Flash → **Rotor** (Namensrisiko).
- ☑ **R2** Blutrausch bleibt vorerst wie in Kap. 6; Balancing später.
- ☑ **R6** Kingx: Schaden oder Verwundbarkeit über die Waffe (Trennschleifer ↔ Poliermaschine).
- ☑ **R7** Kingx: Selbstschaden einmal je Anspringen; Überdrehen entfällt.
- ☑ **R8** Kingx: Kill-Beteiligung – Regel in game-design 5.4 bestätigt (11.12.2026, Nutzer): letzte 3 s getroffen/Status angelegt **oder** ≥ 25 % max. Integrität Schaden im Kampf.
- ☑ **R9** Molok stößt mit dem Stanzschlag. **[OFFEN]** Welche ARCs außerdem Ziehen/Stoßen bekommen (mehr Quellen gewünscht).
- ☑ **R10** Blutrausch bleibt Typ-Passive.
- ☑ **R11** Serie je Ziel, Zielwechsel löscht sie nicht; nur Drehangriffe bauen sie auf.
- ☑ **R12** Selbstschaden gehört zum Anspringen (beide Waffen); Poliermaschine: Reparatur je getroffenem Gegner beim Rundumschlag.
- ☑ **R13** Tutorial: vorerst Molok **oder** Kingx; später neu ansehen, was ins Tutorial kommt.
- ☑ **R14** Lastverteilung: +25 % kinetischer Schaden bei voller Verhärtung, anteilig je Stapel; der Effekt mit dem abgefangenen Schaden entfällt.
- ☑ **R15** Variante heißt **Abrissbirne** (Kugel an Kette, Rundumschwung).
- ☑ **R17** Factory 10 baut auf kinetischen Schaden. **Hysterio bleibt bewusst die Energie-Ausnahme** (Lancer macht seinen Schaden über die Fähigkeit = Energie-Bild; einzige F10-Antwort auf hohe Rüstung neben Durchdringung). Kalibers Blaster ist durch das kinetische Repetiergewehr ersetzt.
- ☑ **R16** Trombus: *Schild nach Bedarf* wird ARC-Passive, neu gefasst (stärkere Schildgabe unter 50 % Integrität). Die Schadensart entscheidet über Schild/Leben, Trombus bekommt eine Energiewaffe.
- ☑ **R20** Trombus: Integrität = Leben + Schild zusammen in %; Abdichten behält Shieldgate, Ziel = geringste Integrität; Waffen **Photonenpistole** (Einzelziel) und **Phasenschweißer** (Fläche). Fähigkeit des Phasenschweißers: **Funkenschirm**.
- ☑ **R18** Heckenschütze: Bewegung löscht **alle** Stapel; Verschieben durch Gegner zählt als Bewegung.
- ☑ **R19** Streufeuer heißt so; Zielerfassung gilt für jeden Salvenschuss außer auf das aktuelle Ziel, danach bleibt das Ziel unverändert.
