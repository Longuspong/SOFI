# Werteblätter Solaris (MVP)

> **Stand 27.12.2026 (Godot):** Die Grundwerte gelten unverändert, sie stehen jetzt in `src/data/arc_data.gd`. Eine Übersicht mit Skilltrees erzeugt das Spiel selbst: [`arcs.md`](arcs.md).

> **Battleframes [VERWORFEN, 10.12.2026]:** Jeder ARC hat eigene Grundwerte (Tabelle unten). Die Battleframe-Tabellen weiter unten sind **alter Stand und gelten nicht mehr**. Material = Material der Fraktion.

## Grundwerte je ARC [FEST, 11.12.2026, Nutzer; Feinwerte im Excel]

Regeln: Factory 10 tendiert zu Leben und Rüstung, Solaris zu Schild. Alle Werte liegen in der alten Spanne Heavy ↔ Assault (kein Power-Creep). Recovery folgt dem Schild-Anteil (20 % → 65, 40 % → 100, 60 % → 200, dazwischen gerundet). Rüstung wirkt nur aufs Leben.

| ARC | Typ | Integrität | Leben | Schild | Schild-Anteil | Rüstung | Recovery | Tempo | Power |
|---|---|---|---|---|---|---|---|---|---|
| **Baobab** | Bastion | 2700 | 1350 | 1350 | 50 % | 30 | 150 | 90 | ×1,00 |
| **Tendril** | Warden | 2300 | 1380 | 920 | 40 % | 25 | 100 | 115 | ×1,00 |
| **Zenith** | Heliostat | 1000 | 500 | 500 | 50 % | 10 | 150 | 120 | ×1,00 |
| **Flare** | Conduit | 850 | 382 | 468 | 55 % | 5 | 175 | 125 | ×1,05 |
| **Chlora** | Sustainer | 1750 | 875 | 875 | 50 % | 15 | 150 | 115 | ×1,00 |
| **Bloom** | Enhancer | 1700 | 765 | 935 | 55 % | 15 | 175 | 115 | ×1,00 |
| **Distolio** | Suppressor | 1550 | 775 | 775 | 50 % | 15 | 150 | 115 | ×1,00 |

> **[ENTWURF]** Die sechs Solaris-ARCs des MVP (Auswahl [FEST], Kap. 10). Alle Zahlen sind Platzhalter, ausgerichtet an den Klassen-Schablonen (`game-design.md` 6); die Simulation legt sie fest.
> Aufbau und Regeln wie in `werteblaetter-factory10.md`. Attackspeed = Angriffe pro 100 s · Tempo 100 = 1 Feld/s · Schaden = Rohschaden · Treffer möglichst ≥ 20 Schaden.
> **Schadensfaktor [FEST, 5.12.2026]:** Alle Schadenszahlen in diesem Blatt (Waffen und Fähigkeiten) werden in der Simulation einheitlich mit **×1,2** gerechnet (`DAMAGE_SCALE_PM` in `src/data/frames.ts`).

## Optik Solaris [ENTWURF]

- **Sonne, Pflanzen, Kollektoren:** runde und gewachsene Formen, Blattflächen als flache Platten, Kollektorscheiben. Weniger Kanten als Factory 10.
- Waffen sind erkennbar **Energiegeräte** (Linsen, Spulen, Emitter) oder **Ranken/Wurzeln**; die Waffe ist auch hier ein eigenes Modul am Anbaupunkt.
- Leuchtende Teile nur als Farbflächen (Emission), nicht als Geometrie.
- Bauweise im Modell: facettierte Drehkörper (Eiform, Kuppel, Ring) und Blattplatten; Akzent `faction-solaris` an Blättern, Kopfkamm, Scheibenrand und Waffe. Referenz war das alte Zenith-Modell; seit 15.12.2026 haben Chlora und Zenith eigene Modelle nach Konzeptbildern des Nutzers (feste Farben Creme, Gold, Blattgrün, Graphit).

## Übersicht

| Name | Typ | Klasse | Signaturwaffe | Art | Puls | Aktive Fähigkeit |
|---|---|---|---|---|---|---|
| **Baobab** | Bastion | Frontliner | Dornenschild (verworfen: Blattschild) | Energie | Timepuls 10 s | Wurzeln schlagen (Provokation, Blockhaltung, 50 % Schaden speichern → Omnireparatur; Variante: gespeicherten Schaden zurückwerfen) |
| **Tendril** | Warden | Frontliner | Rankenhaken (verworfen: Dornenpeitsche) | kinetisch | Attackpuls 4 | Einholen (Pull + Provokation; Variante: Verwundbar in 3 Feldern) |
| **Zenith** | Heliostat | DPS | Sonnenstrahl (Feuer) (verworfen: Brennglas) | Energie | Timepuls 10 s | Brennpunkt (sofort voll aufgeheizt; Variante: Sonnenschlag entlädt das Aufheizen) |
| **Flare** | Conduit | DPS | Lichtbogenwerfer (Elektro) (verworfen: Erdungsstab, Terra) | Energie | Attackpuls 4 | Sonnenkette (springender Blitz, Elektro; Variante: Terra) |
| **Chlora** | Sustainer | Support | Samenschleuder (verworfen: Kapselwerfer) | kinetisch | Timepuls 5 s | Aussaat (Regeneration in der Fläche; Variante: Aufplatzen, Burst-Heilung in der Fläche) |
| **Bloom** | Enhancer | Support | Knollenmörser (verworfen: Pollenwerfer) | kinetisch | Timepuls 10 s | Verwelken (Schaden + −50 % Puls am Ziel; Variante: Pulsieren, Team +50 % Puls und +50 % Power) |
| **Distolio** | Suppressor | Support | Saugdorn (verworfen: Sporenwolke) | Energie | Attackpuls 5 (Variante Timepuls 8 s) | Befall (EMP am Einzelziel; Variante: Mehltau, Buffs entfernen in der Fläche) |

**Mischung:** 4 Energie, 2 kinetisch. Solaris spielt damit gegen Rüstung (Heavy) stark, gegen hohe Schilde schwächer (Matrix 4.1). Kinetik bei Tendril und Bloom sorgt dafür, dass Schilde nicht alles abfangen.

---

## Baobab – Bastion (Frontliner)

**Typ Bastion**
- Passive *Schutzwall:* 25 % des Schadens an Verbündeten im Radius gehen auf ihn.
- Verhalten: stellt sich zwischen Gegner und Backline.
- Körper: sehr breit, stammartiger Rumpf, Beine wie Wurzelfüße. Typ-Aufbau: Blätterkrone als Schulterschirm. Anbaupunkt: **linker Arm**. Kollisionskreis groß.

**Battleframes – alter Stand, verworfen** (Frontliner, ähnlich Molok)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 3000 | 2500 | 2100 |
| Tempo | 85 | 100 | 120 |
| Rüstung | 45 | 35 | 20 |

**ARC-Passive „Wurzelnetz“ [FEST, 9.12.2026, Nutzer]:** **Während seiner Waffenfähigkeit** (Wurzeln schlagen bzw. Dornenschild) werden alle **normalen Angriffe** auf Verbündete im Radius **3 Felder** auf Baobab **umgeleitet**. Sie treffen ihn gegen **seine** Abwehr (Rüstung, Schild), als hätte man ihn direkt angegriffen.

**Signaturwaffe „Dornenschild“** (feste Waffe, Waffenwahl 13.12.2026; Werte wie beim verworfenen Blattschild, bis 9.12.2026 „Schildstoß“)
- Energie · Schlag · Reichweite 1 · Attackspeed 40 · 25 Schaden (= 10/s)
- Puls: **Timepuls 10 s** [9.12.2026, vorher 9 s]; läuft wie bei allen ARCs erst **nach dem Ende der Fähigkeit** wieder an (5.2).
- *Verworfene Waffe „Blattschild“* – Fähigkeit **Wurzeln schlagen [FEST, 9.12.2026]:** **provoziert Gegner im Radius 1,5** für die ganze Dauer der Fähigkeit; Baobab geht in **Blockhaltung**: kann **nicht gezogen oder gestoßen** werden und **greift nicht an**. Er **speichert 50 %** des Schadens, den er währenddessen erleidet, und repariert sich nach Ablauf um diesen Wert als **Omnireparatur**. Die alten Effekte (Schutzwall 50 %, 25 % Schadensreduktion) entfallen. Dauer Platzhalter (bisher 4 s).
- **Dornenschild (feste Waffe) [FEST, 9.12.2026]:** Fähigkeit ebenfalls mit **Provokation im Radius 1,5**; gleiche **Blockhaltung**; **jeder Angreifer** bekommt am Ende **50 % des Schadens zurück, den er Baobab zugefügt hat**, umgeleitete Angriffe eingeschlossen. Keine Selbstreparatur.
- Modul: Schildplatte mit Emitter am Arm; beim Schlag blitzt die Platte auf.
- Rolle: **der ultimative Backline-Schützer** (Nutzer).
- Referenzmodell **[FEST, Look abgenommen]:** im Designsystem (Seite „Baobab“, Gruppe ARC-Modelle) – sehr breit, Stammrumpf mit Rindenplatten, Wurzelfüße, Blätterkrone als Schulterschirm; Blattschild am linken Arm (Timepuls als 9 Randsegmente); Schutzwall als Linien zu den Verbündeten; Wurzeln schlagen mit Wurzeln, gesenkter Krone und Schildhülle.

**Stärke:** schützt die Backline gegen Fokusfeuer und Burst. **Schwäche:** Flächenschaden trifft ihn doppelt; Status und Leakage laufen weiter.

---

## Tendril – Warden (Frontliner)

**Typ Warden**
- Passive *Bindung:* Der nächste ARC bei der Aufstellung erhält +20 % Schaden auf Ziele, die den Warden angreifen. (Die Provokation liegt auf der Waffe.)
- Verhalten: sucht bevorzugt den gefährlichsten Nahkämpfer; gibt es keinen erreichbaren, den gefährlichsten Gegner überhaupt.
- Körper: schlank und lang, gebogene Haltung. Typ-Aufbau: Rankenbündel am Rücken. Anbaupunkt: **rechter Arm**. Kollisionskreis mittel.

**Battleframes – alter Stand, verworfen** (Frontliner: beweglicher als Baobab)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 2800 | 2400 | 2000 |
| Tempo | 95 | 110 | 130 |
| Rüstung | 40 | 30 | 15 |

**Signaturwaffe „Rankenhaken“**
- kinetisch · Schlag · Reichweite 2 · Attackspeed 50 · 20 Schaden (= 10/s)
- Puls: **Attackpuls 4**
- Fähigkeit **Einholen:** zieht den gefährlichsten gegnerischen Nahkämpfer (sonst den gefährlichsten Gegner, z. B. einen Fernkämpfer aus der Backline) bis zu 3 Felder zu sich heran (Pull) und **provoziert ihn 3 s**. Er greift den Warden an → Bindung greift für den Partner.
- Modul: lange Ranke mit Hakenspitze am Arm.
- **Verworfene Waffe „Dornenpeitsche“ [FEST, 9.12.2026, Nutzer]:** Fähigkeit trifft **alle Gegner in 3 Feldern** und legt **Verwundbar** an; kein Ziehen, **keine Provokation**. Passt zum Tentakel-Look. Wahl: **Heranholen und Binden** (Rankenhaken) **oder Flächen-Markieren** (Dornenpeitsche).
- **ARC-Passive Festhalten [FEST, 9.12.2026, Nutzer; Werte Platzhalter]:** Jeder Gegner, den Tendril mit einer **Fähigkeit** trifft (Einholen oder Dornenpeitsche), sammelt **3 s lang keinen Puls** (Attack- und Combatpuls zählen nicht, Timepuls steht still). Antwort auf Fernkampf- und Fähigkeiten-Squads. Abgrenzung zum Disruptor (Puls-Störung zieht Fortschritt ab; Festhalten hält ihn nur an) **geklärt** (S9, 11.12.2026): reicht. Zusammenspiel mit Kurzschluss und Verwelken: game-design 5.4 „Puls-Effekte auf Gegner“. Mit der Dornenpeitsche (alle Gegner in 3 Feldern, ca. 37 % Stillstand bei Fähigkeit alle ~8 s) **bleibt es bei 3 s**; im Kampfsimulator gegen Fähigkeiten-Squads prüfen. Fallback, falls zu stark: halbe Dauer (1,5 s) mit der Dornenpeitsche (Entscheidung Nutzer).
- Referenzmodell **[FEST, Look abgenommen]:** im Designsystem (Seite „Tendril“) – schlank, lang, gebogene Haltung, Rankenbündel im Köcher am Rücken; Rankenhaken am rechten Arm fliegt an der Ranke zum Ziel; Einholen zieht den hinteren Gegner heran und zeigt die Provokation als Marke; Bindung als Linie zum Partner.

**Stärke:** fängt Dives und Berserker ab, Kombo mit dem Partner; holt gegen Fernkampf-Squads Backliner nach vorn. **Schwäche:** Fernkampf-Squads (Reichweite 2, wenig Wirkung zwischen den Pulls); Pull ohne Partner bringt wenig.

---

## Zenith – Heliostat (DPS, Energie)

**Typ Heliostat**
- Passive *Aufheizen:* je Sekunde ununterbrochen auf demselben Ziel +5 % Schaden (max. +40 % nach 8 s); verfällt bei Zielwechsel.
- Verhalten: Zielwahl Ziel mit der meisten max. Integrität; wechselt nur bei Neubewertung.
- Körper **[FEST, 15.12.2026, Nutzer: Konzeptbild]:** kein Humanoid, **Laufgeschütz**: Topf-Rumpf auf vier kurzen, kräftigen Spinnenbeinen, Blätter wachsen aus dem Topf, ein Gelenkhals trägt die **Sonnenscheibe**. Die Scheibe ist die Waffe (Linse in der Mitte, zielt). (Bisher: humanoid, Kollektorscheibe hinter dem Kopf, Zweihand-Linsenkanone.)

**Battleframes – alter Stand, verworfen** (DPS)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 1250 | 1000 | 800 |
| Power | ×0,85 | ×1,0 | ×1,2 |
| Tempo | 110 | 120 | 130 |
| Rüstung | 25 | 10 | 5 |

**Signaturwaffe „Sonnenstrahl“**
- Energie · Strahl · Reichweite 5 · Attackspeed 150 · 25 Schaden (= 37,5/s, aufgeheizt 52,5/s) · **Element Feuer, Elementarwert 15**
- Puls: **Timepuls 10 s**
- Fähigkeit **Brennpunkt:** sofort voll aufgeheizt (+40 %) und 3 s lang +50 % Attackspeed (≈ 79/s in diesem Fenster).
- Modul: Linsenkanone mit großer Sammellinse vorn.
- **ARC-Passive „Glutkern“ [FEST, 9.12.2026, Nutzer]:** Solange Zenith **voll aufgeheizt** ist (+40 %), legen seine Treffer **doppelte Feuer-Belastung** an (Synergie mit Flare).
- **Verworfene Waffe „Brennglas“ [FEST, 9.12.2026, Nutzer; Werte Platzhalter]:** langsamer, schwerer Normalangriff; das Aufheizen bleibt beim **Zielwechsel erhalten**, bis es entladen wird. Fähigkeit **Sonnenschlag:** verbraucht das ganze Aufheizen für einen schweren Strahl (z. B. bis ca. ×3 bei +40 %) auf das Ziel mit der **wenigsten Integrität** in Reichweite; danach Aufheizen 0. Lädt am Tank auf, entlädt auf die Backline; mit Glutkern meist sofort Burnout.
- Modell im Spiel **[FEST, 15.12.2026]:** „Laufgeschütz“ (`src/render/arcs/defs/zenith.js`) – Sonnenscheibe mit Goldrand und **8 sechseckigen Glühblättern**, je 5 % Aufheizen glüht ein Blatt mehr (kalt Gold → hell → Gelb → Feuerrot), die Linse glüht mit; Timepuls als 10 Segmente auf dem Goldrand; Brennpunkt bündelt die Blätter nach vorn, Zenith stemmt sich in den Boden und feuert 3 s einen dicken Strahl aus der Linse. Erkennungsteil Kampfstufe: Scheibe ×1,2. Farben: Creme, Gold, Blattgrün, Graphit. (Bisher: humanoides Referenzmodell aus dem Designsystem, Seite „Zenith“.)

**Stärke:** Frontliner und lange Duelle; Feuer liefert Status für Flare. **Schwäche:** erzwungener Zielwechsel (Provokation, Bastion, sterbende Ziele); Rüstung wirkt bei Energie nur über die Matrix.

---

## Flare – Conduit (DPS, Energie)

**Typ Conduit**
- Passive *Leitung:* Fähigkeit springt über, +1 Sprung je Gegner mit Statuseffekt.
- Verhalten: Ziel mit den meisten Gegnern in Sprungweite.
- Körper: humanoid, leicht. Typ-Aufbau: Spulenkranz auf den Schultern. Anbaupunkt: **rechte Hand** (Einhandmodul).

**Battleframes – alter Stand, verworfen** (DPS, eigene Werte: Schaden kommt über die Fähigkeit, darum mehr Power-Spanne, weniger Integrität)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 1150 | 900 | 700 |
| Power | ×0,9 | ×1,05 | ×1,3 |
| Tempo | 110 | 120 | 130 |
| Rüstung | 20 | 10 | 0 |

**Signaturwaffe „Lichtbogenwerfer“**
- Energie · Bolzen · Reichweite 5 · Attackspeed 60 · 30 Schaden (= 18/s)
- Puls: **Attackpuls 4** [9.12.2026, vorher Timepuls 7 s]
- **Element Elektro (Overload)** [9.12.2026]: Die Fähigkeit legt dem **ersten** Ziel der Kette **100 Elektro-Belastung** an (löst Overload aus); die weiteren Sprungziele erhalten die 40 aus der ARC-Passive.
- Fähigkeit **Sonnenkette:** Blitz mit 80 Schaden, springt 2-mal (+1 je Gegner mit Statuseffekt, max. +3), Sprungweite 2 Felder, jedes Ziel nur einmal.
- Modul: Emitter mit Spule; Blitze sichtbar als Linie zwischen den Zielen.
- **ARC-Passive „Aufladung“ [FEST, 9.12.2026, Nutzer; Werte Platzhalter]:** Jeder Treffer seiner **Fähigkeit** legt **zusätzlich 40 Elementarbelastung** an (Element der Waffe). Die Kette frisst sich so Stück für Stück durch die Reihen und löst Status aus; jeder neue Status verlängert über die Leitung die nächste Kette.
- **Verworfene Waffe „Erdungsstab“ [FEST, 9.12.2026, Nutzer]:** wie der Lichtbogenwerfer, aber **Element Terra**: die Fähigkeit legt dem **ersten** Ziel **100 Terra-Belastung** an (= 1 Terra-Stapel), **Attackpuls 4**. Damit trägt **Flare Terra** (offene Frage aus game-design 5.4 beantwortet). Mit der geplanten Erschütterung (½ Feld Stoß) eine Quelle für Kingx' Anspringen.
- Referenzmodell **[FEST, Look abgenommen]:** im Designsystem (Seite „Flare“) – leicht, Spulenkranz auf den Schultern lädt sichtbar mit dem Timepuls; Lichtbogenwerfer als Einhandmodul (7 Spulen-Segmente); Sonnenkette springt als Blitzlinie, Regler „Gegner mit Status“ verlängert die Kette.

**Stärke:** viele Gegner, mit Zeniths Feuer zusammen. **Schwäche:** wenige starke Einheiten, Bulwark; ohne Status nur kurze Ketten.

---

## Chlora – Sustainer (Support)

**Typ Sustainer [FEST, 9.12.2026]** (früher Medic; die periodische Reparatur alle 4 s entfällt)
- Passive **Feldversorgung** (game-design 6): Angriffe können statt Gegnern Verbündete um die Hälfte des Rohschadens reparieren. Ihre Waffen sind **kinetisch** → Heilschüsse geben **Leben** (10.12.2026).
- Verhalten: bleibt hinter der Frontlinie, in Reichweite der meisten Verbündeten.
- Körper **[FEST, 15.12.2026, Nutzer: Konzeptbild]:** kleiner, knubbeliger Läufer mit großem **Kugelkopf** (ein gelb leuchtendes Auge), riesigem **Blattfächer** hinter dem Kopf (Erkennungszeichen, darf nicht wegfallen), kurzen runden Beinen. Waffe: **Samenkanone im rechten Unterarm** (goldene Blütenmündung). (Bisher: humanoid, kompakt, Pistole in der rechten Hand.)

**Battleframes – alter Stand, verworfen** (Support, wie Trombus)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 2100 | 1750 | 1500 |
| Power | ×0,9 | ×1,0 | ×1,2 |
| Tempo | 110 | 120 | 130 |
| Rüstung | 30 | 20 | 5 |

**ARC-Passive „Dreiblatt“ [FEST, 10.12.2026, Nutzer]:** **Jede dritte Heilung wirkt doppelt.** Als Heilung zählen **nur ihre Fähigkeiten** (keine Heilschüsse): Jeder dritte Einsatz der Fähigkeit wirkt doppelt, bei Flächen auf alle Getroffenen (10.12.2026).

**Beide Waffen [FEST, 10.12.2026]:** kinetisch · **Reichweite 2** · eine Art **Blütenwaffe** (Solaris-Optik). **Puls: Timepuls 5 s** (beide Waffen, 10.12.2026). *Alter Stand: Photonenpistole (Energie, Reichweite 3, Attackspeed 100, 30 Schaden, Attackpuls 5) – ging an Trombus.*

**Signaturwaffe „Samenschleuder“** [Name FEST, 10.12.2026]
- kinetisch · Reichweite 2 · übrige Werte offen (Nutzer)
- Fähigkeit **Aussaat:** Samen landen im Umkreis, keimen und geben **Regeneration in der Fläche**, Leben über Zeit für Verbündete im Umkreis; **viel Reparatur** insgesamt.

**Verworfene Waffe „Kapselwerfer“** [Name FEST, 10.12.2026]
- kinetisch · Reichweite 2
- Fähigkeit **Aufplatzen:** eine Samenkapsel schlägt ein und platzt; **Burst-Heilung in der Fläche**, sofort; insgesamt **etwas weniger** als die Regeneration (relativ).

- Modell im Spiel **[FEST, 15.12.2026]:** „Fächerkopf“ (`src/render/arcs/defs/chlora.js`) – sieben große Blätter, grün mit gelbem Rand und leuchtenden Adern (atmen), öffnen sich bei Photosynthese; Brust mit goldener Blüte und Leuchtkern; Samenkanone schießt leuchtende Samen (steht für Samenschleuder und Kapselwerfer), Puls als 5 Leuchten am Mündungsring; linke Hand Klaue mit Goldspitzen. Erkennungsteile Kampfstufe: Fächer ×1,25, Kopf ×1,15. (Bisher: Referenzmodell aus dem Designsystem mit Photonenpistole.)

**Stärke:** lange Kämpfe, verteilter Schaden, Gruppen. **Schwäche:** Burst, Reparaturblockade, Flächenschaden (steht mit Reichweite 2 näher an der Front).

---

## Bloom – Enhancer (Support)

**Typ Enhancer [FEST, 10.12.2026]** – Typ-Passive **Teamgeist** (game-design 6).
- **ARC-Passive [FEST, 10.12.2026]** (bisher Typ-Passive Pulsar): lädt regelmäßig den Puls von Verbündeten in der Nähe. Wert: alle **6 s** Puls-Ladung für Verbündete im **Radius 3**, **Bloom selbst eingeschlossen**: Attackpuls +1, Timepuls −1 s, Combatpuls +10.
- Verhalten: hält sich in der Mitte des eigenen Squads.
- Körper: rundlich, Blütenform. Typ-Aufbau: Blütenkelch auf dem Rücken (öffnet sich beim Laden). Anbaupunkt: **rechte Hand**.

**Battleframes – alter Stand, verworfen** (Support)

| | Heavy | Balanced | Assault |
|---|---|---|---|
| Integrität | 2100 | 1750 | 1500 |
| Power | ×0,9 | ×1,0 | ×1,2 |
| Tempo | 110 | 120 | 130 |
| Rüstung | 30 | 20 | 5 |

**Signaturwaffe „Knollenmörser“** (feste Waffe, Waffenwahl 13.12.2026) [FEST, 10.12.2026, Nutzer]
- kinetisch · Mörser · Reichweite 3 · Attackspeed 60 · 35 Schaden (Werte Platzhalter aus dem Code)
- Puls: **Timepuls 10 s**
- Fähigkeit **Pulsieren:** schlägt auf den Boden; **Verbündete im Radius 5** erhalten **50 % Puls** und **5 s lang +50 % Power**. Wirkt auf alle Verbündeten im **Radius 5 Felder**, **nicht auf Bloom selbst**; Bloom erhält nur den Teamgeist-Anteil (**25 % Puls, +25 % Power**). +50 % Power wird zum Power-Faktor **addiert** (×1,0 → ×1,5) (11.12.2026).

**Verworfene Waffe „Pollenwerfer“** (Waffenwahl 13.12.2026)
- Werte: kinetisch, Bolzen, Reichweite 3 · Attackspeed 120 · 25 Schaden (= 30/s)
- Puls: **Timepuls 10 s** (vorher Attackpuls 6)
- Fähigkeit **Verwelken [FEST, 10.12.2026, Nutzer]:** Schaden an **einem einzelnen Gegner** und nimmt ihm **50 % seines Pulses** (bei Attackpuls: Segmente, **aufgerundet**; bei Timepuls/Combatpuls: 50 % des Fortschritts). Ersetzt Erblühen. **Legt zusätzlich 4 s Reparaturblockade an** [FEST, 11.12.2026, Nutzer].
- Modul: kurzer Werfer mit Kapselmagazin.
- Referenzmodell **[FEST, Look abgenommen]:** im Designsystem (Seite „Bloom“) – rundlich, Blütenkelch auf dem Rücken öffnet sich über die 6 s; Pollenwerfer mit Kapselmagazin schießt im Bogen; Puls-Ladung als Welle im Radius 3 (Bodenring).

**Stärke:** Squads mit starken Fähigkeiten (Flare, Zenith, Baobab). **Schwäche:** Disruptor, Squads mit wenigen Fähigkeiten, Flächenschaden (Squad muss dicht stehen).

---

## Distolio – Suppressor (Support) [NEU, 11.12.2026; Richtung FEST, Werte offen]

**Typ Suppressor** – Typ-Passive **Nachwirkung** (game-design 6).
- **ARC-Passive „Distelknospe“ [FEST, 11.12.2026, Nutzer; Name ENTWURF, Werte offen]:** **Läuft einer seiner Debuffs aus oder springt er weiter** (Nachwirkung beim Tod), entsteht am Ziel eine kleine **Distelknospe**. Sie **platzt nach kurzer Zeit** auf, macht **Schaden** und legt **40 Elementarbelastung Terra** an.
  - **Details [FEST, 11.12.2026, Nutzer; Schaden Platzhalter]:** Die Knospe **bleibt am Boden** an der Stelle, wo der Debuff endete (auch wenn das Ziel tot ist), **platzt nach 1,5 s** auf und trifft alle Gegner in **Radius 1** (Schaden + 40 Terra-Belastung). Schadenshöhe: Excel (Nutzer). Die Knospe ist ein **neues Objekt im Kampf** (verzögerte Explosion).
- Idee: Distel/Schmarotzerpflanze. Kontert **Schilde** (Trombus, Solaris allgemein). Fangbar in den Solaris-Arealen.
- **Grundwerte [11.12.2026, Platzhalter, Nutzer abgenommen]:** Integrität 1550 (50 % Schild → 775 Leben / 775 Schild), Rüstung 15, Recovery 150, Tempo 115, Power ×1,00.
- **Verhalten [FEST, 11.12.2026]:** hintere Reihe (Reichweite 3). Befall zielt bevorzugt auf den Gegner mit dem **meisten Schild** (Gegenstück zu Saboto, der auf Reparatur zielt).
- **Modell [FEST, 15.12.2026, Nutzer]:** „Distelkugel“ (`src/render/arcs/defs/distolio.js`) – kein Humanoid: eine stachelige grüne Kugel rollt über den Boden, obendrauf fest der **violette Distelschopf** mit Hüllblättern und drei Sporensäcken (glühen mit dem Attackpuls und beim Schuss). Der Saugdorn schießt aus dem Schopf; Befall wie bisher. Erkennungsteil Kampfstufe: Schopf ×1,15. (Bisher: Distel-Bot mit stacheligem Kopf, Entwurf 11.12.2026, Modell 14.12.2026.)

**Signaturwaffe „Saugdorn“** – Energie · Reichweite 3 · **Attackpuls 5**
- Fähigkeit **Befall:** Einzelziel, **EMP** (Schild aus, keine Schildgabe).

**Verworfene Waffe „Sporenwolke“** – Energie · **Timepuls 8 s**
- Fähigkeit **Mehltau:** Fläche **Radius 2**, **Buffs entfernen** bei allen Gegnern darin: einmalig alle zeitlich begrenzten Buffs weg; Auren, ARC-/Typ-Passiven und Schild bleiben (Regel: game-design 6, Typ Suppressor).

Puls, Fähigkeitsname, Buff-Regel, Distelknospe-Details, Verhalten, Grundwerte und Modell entschieden (11.12.2026, Nutzer). Offen: Schadens- und Dauerwerte (Excel, Nutzer).

---

## Rückfragen

- ☑ **S1** Baobab: Schutzwall 50 % + 25 % Reduktion bleibt; Prüfung im Balancing.
- ☑ **S2** Tendril bekommt eigene, beweglichere Battleframes.
- ☑ **S3** Bloom bleibt kinetisch (Gegengewicht zu 4× Energie).
- ☑ **S4** Bloom lädt auch den eigenen Puls (Supports supporten sich selbst mit).
- ☑ **S5** Warden: Nahkämpfer werden bevorzugt, nicht ausschließlich gewählt.
- ☑ **S6** Flare bekommt eigene Battleframes [ENTWURF]; Zielwahl „meiste Gegner in Sprungweite“ bestätigt.
- ☑ **S7** Tendril: Einholen bleibt Ziehen **und** Provokation (anders als Molok: das gezogene Ziel steht schon bei ihm; Bindung lebt davon).
- ☑ **S8** Dornenpeitsche **ohne Provokation**: Rankenhaken bindet, Peitsche markiert.
- ☑ **S9** Festhalten: Abgrenzung zum Disruptor reicht (11.12.2026, Nutzer). Zusammenspiel der Puls-Effekte in game-design 5.4. Dornenpeitsche bleibt bei 3 s, im Kampfsimulator prüfen (Fallback 1,5 s).
- ☑ **S10** Verwundbar stapelt jetzt (+10 % je Stapel, max. 5; 10.12.2026). Kingx (Poliermaschine), Tendril (Dornenpeitsche) und Rotor (Schwungrad) ergänzen sich; je Fähigkeitstreffer 1 Stapel.
- ☑ **S11** Schutzwall bleibt Typ-Passive (Wurzelnetz wirkt nur während der Fähigkeit).
- ☑ **S12** Umgeleitet gegen Baobabs Abwehr, nur während der Waffenfähigkeit, Radius 3 Felder.
- ☑ **S13** Alte Effekte entfallen; Provokation so lange wie die Fähigkeit.
- ☑ **S14** Dornenschild: je Angreifer 50 % seines Schadens zurück (inkl. Umleitung), Blockhaltung gilt.
- ☑ **S15** Zenith: Waffenvariante **Brennglas**.
- ☑ **S16** Flare: 100 Belastung nur auf dem ersten Ziel; Namen Aufladung und Erdungsstab. Overload muss für Akt 1 umgesetzt werden.
- ☑ **S11** Distolio (11.12.2026 erledigt, Rest Excel): ARC-Passive **Distelknospe** entschieden (11.12.2026); offen: ihre Werte und Fläche/Einzelziel. Typ-Name: **Suppressor** (entschieden). (Nachwirkung geklärt: alle von Suppressoren angelegten Debuffs springen, keine anderen.)
