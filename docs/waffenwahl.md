# Waffenwahl: eine Waffe je ARC [FEST, 13.12.2026, Nutzer]

> **Stand 27.12.2026 (Godot):** Gilt weiter, vom Nutzer noch einmal bestätigt: „Waffenvarianten hatten wir verworfen.“ Claude hatte die verworfenen Waffen beim Umbau als Schlüsselknoten zurückgeholt. Sie sind wieder entfernt. In `src/data/arc_data.gd` stehen sie nur noch als `alt`, damit der Vergleich mit der alten Simulation weiter läuft. Im Spiel kommen sie nirgends vor.

**Entschieden:** alle Empfehlungen angenommen **außer Molok: Molok behält den Stanzhammer** („das Zurückdrängen ist genau das, was ich unter einem bedrängenden Molok verstehe“). Flare ohne Terra ist kein Verlust (wird anders geregelt). Hysterios **Dauerschnitt: Länge 16 Felder** (Arena 16). Die Fähigkeiten der verworfenen Waffen stehen für die **Keynodes** zur Debatte.

| ARC | feste Waffe |
|---|---|
| Molok | **Stanzhammer** |
| Kingx | Trennschleifer |
| Kaliber | Bolzengewehr |
| Hysterio | Schneidlaser (Dauerschnitt 16 Felder) |
| Trombus | Photonenpistole |
| Rotor | Schwungrad |
| Saboto | Sperrnieter |
| Baobab | Dornenschild |
| Tendril | Rankenhaken |
| Zenith | Sonnenstrahl |
| Flare | Lichtbogenwerfer |
| Chlora | Samenschleuder |
| Bloom | Knollenmörser |
| Distolio | Saugdorn |

Im Code (13.12.2026): die feste Waffe ist `weapons.signature` (bei Baobab und Bloom getauscht), `weapons.variant` ist die verworfene Waffe (nur Simulator-Vergleich und Keynode-Material). Waffenwahl und Freischalten im Hangar entfallen (Spielstand v5). Modelle: Bloom trägt noch den Pollenwerfer, Rotor und Chlora haben veraltete Modell-Waffen. **Macht der Nutzer selbst in einer Claude-Design-Sitzung**, sobald es spielerisch klappt (13.12.2026).

---

*Ursprünglicher Vorschlag mit Pro und Contra:*

Hintergrund: Jeder ARC behält **eine** Waffe, die andere fliegt raus (`entscheidungen.md`, 12./13.12.2026; Skilltree statt Waffenvarianten ab Akt 2). Nach Zustimmung des Nutzers kommt die Waffe **fest an den ARC** (Werteblätter, Code).

Bewertet gegen die neuen Kampfformen:
- **Rudelkampf:** 3 eigene ARCs gegen 1–2 ARCs + 3–5 Drohnen (verschiedene Arten) → **viele kleine Ziele**, Flächenwirkung lohnt.
- **Schiffskampf:** 5 gegen 5, symmetrisch, volle Stärke → Kontrolle, Buffs/Debuffs, Synergien.
- **Tutorial-Wahl** je Rolle einer von zwei (story.md K1): Molok ↔ Kingx, Kaliber ↔ Hysterio, Trombus ↔ Rotor. Die beiden ARCs einer Wahl sollen sich **klar unterscheiden**.
- **Wellenkampf auf echtem Terrain:** kein Arenarand mehr.
- Lesbarkeit auf dem Handy: eine Rolle, ein Bild.

Was wegfällt, kann später als **Keynode** im Skilltree zurückkommen (Upgrade 5, z. B. „lieber Provokation“).

## Factory 10

| ARC | Waffe A | Waffe B | Empfehlung |
|---|---|---|---|
| **Molok** | **Stanzhammer**: Einzelschlag + Stoß 1–1,5 Felder | **Abrissbirne**: Schaden rundum + Provokation | Abrissbirne → **Nutzer: Stanzhammer** |
| **Kingx** | **Trennschleifer**: Drehangriff (Serie je Ziel), Selbstschaden, Sustain über Kill-Beteiligung | **Poliermaschine**: Rundumschlag mit Verwundbar, wenig Schaden, Reparatur je getroffenem Gegner | **Trennschleifer** |
| **Kaliber** | **Bolzengewehr**: schwerer Einzelschuss, Präzisionsschuss (Volltreffer), Durchdringung | **Repetiergewehr**: schneller, Streufeuer auf jedes Ziel in Reichweite (je ein Volltreffer) | **Bolzengewehr** |
| **Hysterio** | **Schneidlaser**: Linie Reichweite 5, Dauerschnitt durch alle | **Plasmabrenner**: Kegel Reichweite 3, Brennfächer | **Schneidlaser** |
| **Trombus** | **Photonenpistole**: Abdichten, großer Schild auf den Schwächsten | **Phasenschweißer**: Funkenschirm, kleiner Schild rundum + Lauftempo | **Photonenpistole** |
| **Rotor** | **Schwungrad**: Zentrifugalschlag, Einzelziel, Verwundbar | **Klingenrad**: Verwundumschlag, rundum, Leakage | **Schwungrad** |
| **Saboto** | **Sperrnieter**: Lockout, Einzelziel (zuletzt Reparierter), Reparaturblockade + Verwundbar | **Störsender**: Funkstille, Fläche Radius 2, kürzere Reparaturblockade | **Sperrnieter** |

**Molok – Abrissbirne**
- Pro Abrissbirne: klare Tank-Identität (schützt die Backline per Provokation); trifft Drohnenschwärme rundum; Verhärtung (viele kleine Treffer) passt perfekt zu Drohnen, die ihn wegen der Provokation angreifen. Macht die Tutorial-Wahl deutlich: **Molok hält**, **Kingx greift an**.
- Pro Stanzhammer: Kombo mit Kingx' Anspringen (Stoß); Push ist ein eigenes Werkzeug.
- Contra Abrissbirne: **Molok fällt als Stoß-Quelle für Kingx weg**. Kingx bekommt seine Anspringe-Quellen dann von Tendril (Einholen) und Flare (nur mit Erdungsstab). Da man in der Tutorial-Wahl Molok **oder** Kingx nimmt, fehlt die Kombo am Anfang ohnehin.

**Kingx – Trennschleifer**
- Pro: Kingx ist in der Wahl der **Angriffs-Frontliner**; Schaden ist sein Kern (Blutrausch). Drohnen sterben schnell → viel Kill-Beteiligung → Sustain. Drehangriff trifft rundum.
- Contra: Selbstschaden ist ohne Support riskant. Poliermaschine wäre mit Reparatur je Gegner gegen Schwärme sehr stabil, verwischt aber die Rolle (Verwundbar machen schon Rotor und Saboto).

**Kaliber – Bolzengewehr**
- Pro: klarer Gegensatz zu Hysterio (Einzelziel ↔ Fläche); Zielwahl Support zuerst passt zu Support-Drohnen; Heckenschütze und Präzisionsschuss ergeben den großen Einzelschuss, den man liest.
- Contra: gegen 3–5 Drohnen langsam; das Repetiergewehr wäre dort stärker, nähme Hysterio aber seine Rolle.

**Hysterio – Schneidlaser**
- Pro: Linie ist sein Bild (Lancer, Bündelung); Reichweite 5 hält ihn hinten; Dauerschnitt plus Korrosion öffnet Rüstung für das kinetische F10-Squad.
- Contra: „bis zum Arenarand“ gibt es auf echtem Terrain nicht → **Dauerschnitt braucht eine feste Länge** (Vorschlag: Platzhalter 9 Felder). Plasmabrenner wäre näher an der Front und gefährdeter.

**Trombus – Photonenpistole**
- Pro: „Schild nach Bedarf“ (unter 50 %) wirkt am stärksten mit dem großen Einzelschild auf den Schwächsten; im 3er-Squad rettet ein großer Schild mehr als drei kleine. Klarer Gegensatz zu Rotor in der Wahl (Retten ↔ Beschleunigen).
- Contra: Phasenschweißer schützt besser gegen Flächenschaden und gibt Bewegung (Wellen von verschiedenen Seiten).

**Rotor – Schwungrad**
- Pro: Enhancer = Team stärker machen; Verwundbar (stapelt bis 5) bereitet den großen Einzelschuss von Kaliber vor; einfache Lesart.
- Contra: Klingenrad trifft Drohnen rundum und legt Leakage; als Nahkämpfer vorn wäre Fläche nützlich.

**Saboto – Sperrnieter**
- Pro: klare Zielregel (kontert Reparatur gezielt), Kurzschluss wirkt auf das geblockte Ziel; im Schiffskampf gegen Sustainer stark.
- Contra: gegen Drohnen ohne Reparatur schwach; Störsender wirkt in der Fläche.

## Solaris

| ARC | Waffe A | Waffe B | Empfehlung |
|---|---|---|---|
| **Baobab** | **Blattschild**: Wurzeln schlagen, speichert 50 % → Omnireparatur | **Dornenschild**: gleiche Blockhaltung, wirft 50 % an jeden Angreifer zurück | **Dornenschild** |
| **Tendril** | **Rankenhaken**: Einholen (Zug 3 Felder + Provokation) | **Dornenpeitsche**: Fläche 3 Felder, Verwundbar | **Rankenhaken** |
| **Zenith** | **Sonnenstrahl**: Brennpunkt (sofort aufgeheizt, +50 % Attackspeed) | **Brennglas**: Aufheizen bleibt beim Zielwechsel, Sonnenschlag entlädt es | **Sonnenstrahl** |
| **Flare** | **Lichtbogenwerfer**: Sonnenkette Elektro (Overload) | **Erdungsstab**: Kette mit Terra (Beben, Erschütterung) | **Lichtbogenwerfer** |
| **Chlora** | **Samenschleuder**: Aussaat, Regeneration in der Fläche | **Kapselwerfer**: Aufplatzen, Burst-Heilung | **Samenschleuder** |
| **Bloom** | **Pollenwerfer**: Verwelken, Einzelziel −50 % Puls + Reparaturblockade | **Knollenmörser**: Pulsieren, Team +50 % Puls und +50 % Power | **Knollenmörser** |
| **Distolio** | **Saugdorn**: Befall, EMP am Einzelziel (meister Schild) | **Sporenwolke**: Mehltau, Buffs entfernen in der Fläche | **Saugdorn** |

**Baobab – Dornenschild**: Pro: Wurzelnetz leitet alle Normalangriffe in 3 Feldern auf ihn um; bei 3–5 Drohnen wirft er an **jeden** Angreifer zurück → der Tank macht im Rudelkampf Schaden. Contra: keine Selbstreparatur; ohne Chlora/Trombus hält er kürzer. Blattschild wäre der robustere Tank.

**Tendril – Rankenhaken**: Pro: Ziehen ist einzigartig, holt Backliner nach vorn und ist (wenn Molok die Abrissbirne nimmt) **Kingx' Anspringe-Partner**; mit fraktionsfreien ARCs eine schöne F10-Solaris-Kombo. Contra: Dornenpeitsche wäre gegen Schwärme besser, aber Verwundbar in der Fläche hat schon Rotor-artige Konkurrenz.

**Zenith – Sonnenstrahl**: Pro: klare Rolle „Anti-Groß-Ziel“ (Zielwahl meiste max. Integrität = der ARC im Rudel, nicht die Drohnen); Glutkern wirkt dauerhaft. Contra: Brennglas wäre bei häufigem Zielwechsel (sterbende Drohnen) robuster und hat einen Finisher.

**Flare – Lichtbogenwerfer**: Pro: springende Kette gegen viele Drohnen ist genau sein Einsatz; Overload verteilt Schaden. Contra: **Flare trägt dann kein Terra mehr**; Terra käme nur noch über Distolios Distelknospe, und Kingx verliert die Erschütterung als Anspringe-Quelle.

**Chlora – Samenschleuder**: Pro: klarer Gegensatz zu Trombus (Leben über Zeit in der Fläche ↔ Schild auf einen); Wellen direkt hintereinander = langer Kampf, Regeneration lohnt. Contra: gegen Burst zu langsam; Kapselwerfer rettet sofort.

**Bloom – Knollenmörser**: Pro: Enhancer = Team stärker machen; Pulsieren passt zu Teamgeist; Pollenwerfer überschneidet sich mit den Suppressoren (Reparaturblockade wie Saboto). Contra: Squad muss dicht stehen (Flächenschaden).

**Distolio – Saugdorn**: Pro: EMP ist klar lesbar und kontert Schild-Squads (Gegenstück zu Saboto). Contra: Mehltau wäre im Schiffskampf gegen Buff-Squads stark; gegen Drohnen wirken beide wenig.

## Folgen nach Zustimmung

- Werteblätter: Variante streichen oder als „verworfen“ markieren; Waffe fest.
- Code: zweite Waffe und „Variante freischalten“ entfernen; Modelle tragen nur noch ihre Waffe (Rotor, Chlora haben noch veraltete Modell-Waffen).
- Hysterio: Länge des Dauerschnitts ohne Arenarand festlegen.
