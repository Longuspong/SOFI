> **Archiv, gilt nicht mehr.** Stand der Web-Fassung vom 17.12.2026, unverändert aufgehoben. Aktuell: [`docs/game-design.md`](../game-design.md).
> Verweise in diesem Text zeigen auf Dateien der Web-Fassung (Commit `b594fae`).

---

# Game Design Doc – xARC

> Name der PWA: **xARC** [FEST] · Stand: v0.1 · Sprache: Deutsch
>
> Markierungen: **[FEST]** = entschieden · **[ENTWURF]** = Richtung steht, Details offen · **[OFFEN]** = muss noch geklärt werden.
> Platzhalter-Namen sind mit \* gekennzeichnet.

---

## 1. Vision

Ein taktischer 3D-Squad-Autobattler mit Fokus auf **Mobile (Hochformat)** und Web als Hauptplattform.
Der Spieler steuert ein **Mutterschiff**, erkundet prozedural generierte Areale verschiedener Fraktionen und schickt seine **ARCs** in deterministische Arena-Kämpfe.

**Kernversprechen:** Nicht die stärksten Einheiten gewinnen, sondern die am besten zusammengestellte Kampfgruppe.

**Leitwerte (in dieser Priorität):**
1. **Bedienung** – alles funktioniert so, wie man es erwartet. Touch-first.
2. **Lesbarkeit** – auch bei 5v5 auf dem Handy ist sofort erkennbar, was welche Einheit ist und tut (10v10 vorerst verworfen, siehe 4.2).
3. **Taktische Tiefe** über Zusammenstellung, nicht über Zahlenwachstum.
4. **Kein Power-Creep** – neue ARCs sind Seitwärts-, keine Aufwärtsschritte.
5. Machbarkeit vor Hochglanz.

**Rahmen [FEST]:** keine Online-Pflicht, kein PvP, nicht kommerziell. Später evtl. Skins / Spenden. Lootboxen bzw. Inhalte nur gegen Ingame-Währung.

---

## 2. Begriff: ARC

**ARC** = **A**utonomous **R**obotic **C**ombatant, Langform **Battle ARC** [FEST]. Früher „BACK“ (Battle Automated Cyber Killer); umbenannt, weil engl. „back“ = „zurück“ zu Missverständnissen führt.
Kampfroboter, die vom Mutterschiff in die Arena gelauncht werden und dort autonom kämpfen. **Körperform [geändert 13./14.12.2026, Nutzer]:** immer ein Roboter, aber **nicht zwingend humanoid** und **nicht jeder braucht eine sichtbare Waffe**: Modelle dürfen tierhafter oder abstrakter sein, gelesen wird der ARC, nicht die Waffe (z. B. Hysterio als Schneidskorpion, Saboto als Einrad). *Bisher: immer Roboterform mit sichtbarer Waffe, keine Tierformen.*

---

## 3. Spielablauf

> **Story und Progression:** siehe `story.md`. Grundprinzip [FEST, 6.12.2026]: Jeder Akt schaltet genau eine neue Mechanik frei (Fangen → Bauen → Elemente / Ascension → Entscheidung → Autonomie). Widersprüche zu diesem Doc sind dort in Abschnitt 10 (K1–K14) gesammelt und bis zur Klärung **[OFFEN]**.

### 3.1 Core Loop [FEST]

```
Sternkarte ──► Fraktion wählen ──► Areal wählen (= Level)
   ▲                                    │
   │                                    ▼
Basis / Hangar ◄── Loot, Ressourcen ◄── Terrain erkunden (prozedural)
 (Upgrades,                              │  ├─ Ressourcen finden
  Sammlung)                              │  ├─ kleine Rätsel
                                         │  └─ wilde Rudel ──► Arena-Kampf
                                         ▼
                                   Stützpunkt / Mutterschiff ──► Arena-Kampf
```

- **Sternkarte:** Das Schiff fliegt top-down zwischen Fraktionen und Arealen.
- **Areale** sind die Level. Jede Fraktion hat eigene Areale; man kämpft sich von Areal zu Areal und von Fraktion zu Fraktion.
- **Terrains** werden prozedural generiert. Je Areal bestimmte Terrain-Arten, je Terrain andere Gegner. Das Schiff fliegt hier tief über den Boden.
- **Steuerung im Terrain:** Ziel antippen → Schiff fliegt hin. [FEST]
- **Wilde Rudel [FEST]:** ARCs, die die Verbindung zu ihrem Mutterschiff verloren haben. Sie leben in Gruppen zusammen, streifen ziellos umher und sammeln oft Ressourcen. Aufstellung ist **vorher sichtbar**. Quelle für Ressourcen, Loot und ARCs (Fang, siehe 3.2).
  - **Das Terrain bestimmt**, welche Rudel vorkommen.
  - **Zusammensetzung:** Monotyp-Rudel oder gemischt aus **zwei bis drei Typen**, je nach Gesamtgröße.
  - ~~**Battleframes:** Innerhalb eines Rudels kann derselbe Typ in verschiedenen Battleframes auftreten.~~ **[VERWORFEN, 10.12.2026, Nutzer]** (4.1)
- **Gegnerische Schiffe / Mutterschiffe:** Man sieht vorher nur, *welche* ARCs der Gegner hat, nicht deren Aufstellung.
- **Stützpunkte:** können eingenommen werden. Kämpfe dort sind **symmetrisch** (gleiche Squad-Größe).

**Asymmetrie statt Level [FEST, 6.12.2026]:** ARCs haben (vorerst) kein Zahlenwachstum. Damit Kämpfe gegen wilde Rudel keine Spiegelmatches sind, ist die Asymmetrie in der Lore begründet:
- **Wilde Rudel** haben **keine Verbindung zu einem Mutterschiff**: **keine Operator-Fähigkeit**, **keine Fraktions-Traits** und **Verschleiß**. **Verschleiß [FEST, 13.12.2026, Nutzer; ersetzt „startet mit weniger Leben“]:** **−x % maximale Integrität und −x % Schaden**, x hängt von der Mission bzw. der Nähe zum Energiekern ab (je näher, desto weniger). Kein „vorbeschädigt“, weil sich das schlecht lesen lässt. *(Code noch auf altem Stand: startet mit weniger Leben.)* Der Verschleiß wird vor dem Kampf **lesbar** angezeigt (Balken und Prozent auf der Rudel-Karte).
- **Mutterschiffe und Stützpunkte** sind die echten, **symmetrischen Herausforderungen**: volle Stärke, Traits, eigene Operator-Fähigkeit, Aufstellung blind. **[OFFEN]** Umsetzung im Areal (noch nicht im Spiel, nur im Simulator).
- Ein **Upgrade-System** bleibt Ziel (3.2), vor allem als Seitwärtsschritte (z. B. mit den Elementen). **[OFFEN]** Form.

**Areale im freien Flug [FEST: Prinzip, 6.12.2026 · Zahlen PH]:**
- Das Schiff fliegt **frei**: Ziel antippen, das Schiff sucht selbst den Weg. Es gibt kein Wegpunkt-Netz.
- **Form und Größe [FEST, 11.12.2026; Zahlen PH]:** Ein Areal ist eine **runde, schwebende Insel** (ersetzt das Rechteck 56 × 112 mit Zonen von unten nach oben). **Im Spiel seit 13.12.2026** (Plan `src/meta/island.ts`; Umsetzungsdetails und Zahlen in `entscheidungen.md`, 13.12.2026): Pässe 12 Einheiten breit, je Pass ein Wächter, Streifer 4 / 3 / 3, Abschnitte bestimmen vorerst Bild und Fundart. Die Insel ist groß gegen Schiff und ARCs (Radius im Modell 100 Einheiten; das Mutterschiff ist etwa 10 lang). **Einstieg** irgendwo am **äußeren Ring** (beliebiger Winkel, dort parkt das Schiff). **Bergringe** trennen die Zonen; **Pässe: 3 / 2 / 1** (Rand → Mitte 3, Mitte → Tiefe 2, Tiefe → Kern 1). Die Pässe zweier Ringe liegen nie übereinander, der Weg nach innen läuft als Spirale; Pass-Säulen leuchten gelb.
- **Kein Areal wie das andere [FEST, 11.12.2026]:** alles aus einem Seed gewürfelt: Umriss (Ringe mit Rauschen, Kern aus der Mitte versetzt), Einstiegswinkel, Lage der Pässe, ein Fluss vom Rand nach innen und die Abfolge der **Abschnitte** (siehe unten). Übergänge sind **weich**: Farben, Abschnittsgrenzen, Zonenstufen und Bergringe gehen ineinander über; Berge sind spitze, unregelmäßige Gipfel, die im Boden stehen.
- **Abschnitte [FEST, 11.12.2026; Namen Arbeitstitel]:** Jeder Ring ist in Stücke geteilt (7–9 außen, 5–6 Mitte, 3–4 Tiefe), jedes Stück zieht einen Abschnitt aus dem Vorrat des Areals; **nie zwei gleiche nebeneinander**. Abschnitte bestehen nur aus vorhandenen Bausteinen (Kämme, Flüsse, Felsen, Rudel, Funde), es kommt kein neues System dazu:
  - **Lichtung** (Rand, Mitte): offen, kaum Barrieren, zwei streifende Rudel, verstreute Funde. Lernen und Ausweichen.
  - **Flussaue** (Rand, Mitte): ein Fluss teilt den Abschnitt, nur an seinen Enden kommt man herum. Umweg oder Rudel am Ufer.
  - **Schrottsenke** (Rand): Absturzreste, viele Schrott-Stapel, kleine, verschlissene Rudel.
  - **Felsgarten** (alle Ringe): Felsgruppen erzwingen Umwege, Erz im Schatten der Felsen.
  - **Wurzelgeflecht** (Mitte, Tiefe): Wurzelwände bilden Gassen, Wächter Rücken an Rücken in der Lücke.
  - **Sonnenfeld** (Mitte, Tiefe): Leuchtflächen und Lichtkristalle, offen, aber größere Rudel.
  - Die bisherigen Nebenwege **Flusstasche** und **Seitental** sind ebenfalls Abschnitte.
  - Vorrat je Areal: Lichtung viel Lichtung und Flussaue, Wurzelhain viel Wurzelgeflecht, Sonnenfeld viel Sonnenfeld.
- **Kern-Typ je Areal [FEST, 11.12.2026; geändert 13.12.2026]:** immer mit Lichtsäule und einer **Kern-Herausforderung** (siehe unten; bisher immer das Kern-Rudel). Lichtung: **Baumkrone** (Riesenbaum im Krater), Sonnenfeld: **Kristallsenke** (Kristallbecken), Wurzelhain: **Wrackfeld** (altes F10-Mutterschiff halb im Boden; Hinweis auf frühere Besucher).
- **Energiekern und Kern-Herausforderung [ENTWURF, 13.12.2026, Nutzer]:** Im Kern jedes Areals liegt ein **Energiekern**. Er **lockt die ARCs an** (Lore: darum leben wilde Rudel auf der Insel, und je näher am Kern, desto frischer und stärker). Der Energiekern ist **in etwas versteckt**, und wer an ihn heran will, besteht eine **eigene Herausforderung** statt immer nur des Kern-Rudels:
  - **Baumkrone:** ein **Leitungs-Rätsel** (Rohre/Leitungen verbinden) in **Cyber-Baum-Optik**.
  - **Leitungs-Rätsel [FEST: Prinzip, 13.12.2026, Nutzer]:** Raster aus **Sechsecken** oder **Quadraten**; man **dreht Kacheln** oder **setzt ein fehlendes Stück ein**, bis eine **Stromleitung** Strom leitet oder die **Kühlflüssigkeit** wieder durchläuft (bekanntes Leitungs-Puzzle-Prinzip, eigene Optik). Regeln siehe unten.
  - **Leitungs-Rätsel – Regeln [FEST, 15.12.2026, Nutzer; Zahlen PH]:**
    - **Zwei Stufen:** **Sechseck-Rätsel** (größer, schwerer) nur als **Kern-Herausforderung in Explorations-Arealen** (z. B. Baumkrone der Lichtung) und vereinzelt in **Story-Missionen**. **Quadrat-Rätsel** (kleiner, einfacher, häufiger) zwischendurch als **verschlüsselter Cache** oder **Türöffner** (Zugang zu einem Ort mit Ressourcen).
    - **Prozedural:** jedes Rätsel wird je Durchgang neu erzeugt (Seed), immer lösbar; bestimmte Bausteine können fest eingebaut werden (z. B. Pflichtstücke, Sperrfelder).
    - **Mechanik:** **Kacheln drehen und fehlende Stücke einsetzen** (beides im selben Rätsel).
    - **Medium je Fraktion:** Solaris-Areale Kühlflüssigkeit/Saft, Factory-10-Areale Strom.
    - **Twist je Fraktion [FEST: Prinzip, 15.12.2026, Nutzer; im Prototyp `docs/prototypen/leitungsraetsel.html`]:**
      - **Factory 10 – Zahnrad-Ketten:** 2–3 benachbarte Kacheln sind per Zahnrad gekoppelt (farbiger Ring, kleines Zahnrad auf der gemeinsamen Kante). Dreht man eine, drehen ihre direkten Nachbarn in der Kette mit. Fehlende Stücke kommen aus der Ablage (mit einem Köder).
      - **Solaris – Samen wachsen nach:** keine Ablage. Lücken sind Samen (Form als kleiner Hinweis). Sobald eine versorgte Leitung in einen Samen zeigt, wächst das Stück; sein Stamm zeigt zu dieser Saft-Seite. Kommt der Saft von der falschen Seite, wächst es schief; verliert der Stamm den Saft, welkt es und kann neu wachsen. Gewachsene Stücke lassen sich nicht drehen.
    - **Druck:** **Zeitbegrenzung**, großzügig angesetzt (Nutzer 15.12.2026: „Die Zugbegrenzung bestraft Ausprobieren“; das Rätsel ist ein Nebenteil, kein Kernfeature). Bisher: maximale Zugzahl. Kern (Sechseck): Scheitern **kostet Naniten**, danach **sofort ein neu erzeugtes Rätsel** (beliebig oft, solange Naniten da sind). Zwischendurch (Quadrat): keine Strafe, aber **kein zweiter Versuch** – Cache bzw. Tür bleibt für diesen Durchgang zu (erst ein neuer Durchgang des Areals bringt ein neues Rätsel).
    - **Reines Rätsel**, kein Kampf dabei. **Darstellung:** **2D-Overlay** über der Szene (Hochformat, Fluss leuchtet durch die Leitungen). Belohnung am Kern: Energiekern wie bei den anderen Kern-Herausforderungen.
    - **[OFFEN]:** Rastergrößen, Zeitbegrenzung, Naniten-Kosten (PH bei der Umsetzung), Inhalt der verschlüsselten Caches.
    - **Im Spiel (15.12.2026, `src/meta/conduit.ts`, `src/ui/conduit-screen.ts`):** Kern der **Lichtung** (`sol-1`, `coreChallenge: 'conduit'`): eine **Konsole** steht anstelle des Kern-Rudels vor dem Kernstück; Schiff hinfliegen, das Rätsel öffnet sich. **Verschlüsselte Caches** in allen Arealen (Schloss über der Kiste). Türöffner gibt es noch nicht (keine Türen im Areal). Platzhalter: Kern-Sechseck Radius 3; Quadrat 4×4 (Rand, Mitte), 5×5 (ab Tiefe); **Zeitbegrenzung statt Zugzahl** (Nutzer 15.12.2026, siehe Druck): Sechseck 5:00 min, Quadrat 2:30 min, Züge frei; Scheitern am Kern −15 % des Naniten-Vorrats, ein Versuch braucht mindestens so viel im Vorrat (sonst erst zurück zum Hangar); 40 % der normalen Caches verschlüsselt, Inhalt vorerst ein normaler Cache. „Aufgeben“ zählt als Scheitern. Vor jedem Rätsel fragt das Spiel „Rätsel starten“ oder „Weiterfliegen“ (Nutzer 15.12.2026); Überfliegen startet nie ein Rätsel.
  - **Wrackfeld:** **Wellenkampf** um den Kern: mehrere Wellen aus **Drohnen** und ARCs.
  - **Wellenkampf [FEST, 13.12.2026, Nutzer]:** **drei Wellen**, die **direkt hintereinander** von **jeweils einer anderen Seite** ins Schlachtfeld kommen. Gekämpft wird **auf dem echten Terrain** des Areals, nicht im abgesperrten Sechseck.
  - Weitere Formen: **Schiffskampf** (gegnerisches Mutterschiff, abwechselnd sichtbar setzen, 7.2), **Wellenrudel**, **Taktik-Kampf** (heutiges Kern-Rudel, volle Stärke).
  - **Absturzstelle [FEST, 13.12.2026]:** Kern ist das **Frachterwrack**. Fliegt man es an, kommt das **Wellenrudel** (Wellenkampf).
  - **Wellenrudel im Spiel [FEST, 14.12.2026, Nutzer]:** Arena aus dem Gelände ums Wrack (kein Zaun); zwischen den Wellen eine kurze **Pause, in der der Kampf steht** (auch der Timepuls); Welle 1 = drei Drohnen, Welle 2 = Kern-ARC mit Drohnen, Welle 3 = ein **weniger verschlissener** zweiter ARC mit mehr Drohnen (statt eines Alphas, der noch nicht konzipiert ist); **kein Kapsel-Fang**; **Naniten erst nach dem ganzen Kampf**. Zahlen PH, Details `docs/entscheidungen.md` (14.12.2026).
  - In den **prozeduralen Explorationen** ist die Herausforderung **jedes Mal eine andere**. **Platzhalter für Akt 1 [FEST, 13.12.2026]:** ein normaler Kampf **ARCs + Drohnen** am Kern; die Vielfalt poliert der Nutzer später.
  - **Story-Areale [FEST, 13.12.2026]:** Jeder Story-Abschnitt hat **einen Energiekern**. Spielt man ein Story-Areal **erneut**, gibt es keinen Energiekern mehr, sondern **Loot-Caches**; die geben höchstens **Upgrade-Chips** und Ressourcen.
  - **Energiekern holen [FEST, 14.12.2026, Nutzer]:** Der Energiekern ist eine **Ressource** (Lager: „Energiekerne“). Er schwebt **sichtbar** über dem Kernstück (Baumkrone, Wrack …, Lichtsäule darüber). Nach der bestandenen Kern-Herausforderung fliegt man hin, und der **Traktorstrahl** holt ihn an Bord; vorher ist er geschützt.
    - **Exploration:** bei **jedem Durchgang** ein Energiekern (Grind für das Upgrade-System).
    - **Story-Areal:** nur beim **ersten Mal** ein Energiekern; danach kommt die **Kern-Herausforderung wieder**, und am Kern liegt **ein großer Loot-Cache**.
    - Der **erste Energiekern** eines Areals **befreit** es und öffnet das nächste Areal. Hangar-Plätze gibt es dafür nicht mehr (4.2).
    - **Gebraucht** werden Energiekerne erst **ab Akt 2** im Upgrade-System; in Akt 1 sammelt man sie.
    - Alle vier Areale im Spiel (Lichtung, Wurzelhain, Sonnenfeld, Absturzstelle) sind Explorationen (story.md 7b); Story-Areale gibt es im Code noch nicht, die Regel ist aber schon eingebaut (`ArealDef.kind`, `src/meta/energy-core.ts`). **15.12.2026:** erstes Story-Areal im Code ist der **Frachter** (Tutorial, Deck statt Insel, kein Energiekern; `docs/tutorial-frachter.md`).
  - **Upgrade-Chips [FEST, 13.12.2026]:** In Akt 1 droppen sie **selten aus Caches**. Ab Akt 2 droppen sie **regelmäßig**: aus Caches, **selten** von Rudeln, **öfter** aus Schiffskämpfen.
  - ~~Sieg = **Areal befreit** (Belohnungen wie beim Kern-Rudel).~~ **Geändert 14.12.2026:** Sieg gibt den Energiekern frei; **befreit** ist das Areal mit dem ersten geholten Energiekern.
  - **Umfang [FEST, 13.12.2026]:** alle drei neuen Formen (Leitungs-Rätsel, Wellenkampf, Schiffskampf) kommen in Akt 1, trotz großem Aufwand (Nutzer).
  - **Im Spiel vorerst:** überall das **Kern-Rudel** (Taktik-Kampf) mit Lichtsäule.
  - Drohnen: Konzept in `ideen.md`, im Spiel seit 13.12.2026 (Platzhalter-Modelle; Rudel = 1 ARC + Drohnen, 35 % des begleitenden ARCs). Regeln des Leitungs-Rätsels geklärt (15.12.2026, siehe 3.1).
- **Freie Plätze [FEST, 11.12.2026]:** Jedes Areal hat freie Plätze für **Events, besondere Strukturen, Freundschaftskämpfe, Rogue-Kämpfe und Rätsel**. Diese kommen nach dem Slice; im Slice bleiben die Plätze leer oder tragen einen normalen Fund.
- **Natürliche Barrieren** lenken den Weg: **Bergringe** um den Kern mit wenigen **Pässen**, **Flüsse** (für das Schiff nicht passierbar **[ENTWURF]**), Felswände. Wer tiefer will, muss durch einen Pass.
- **Rudel haben ein Revier** (Radius ≈ 3 Felder), sperren den Weg aber nicht **[FEST, 7.12.2026]**: Man kann **überall hin tippen**, wo das Schiff fliegen kann, und sich mit Tempo **zwischen Rudeln durchschlängeln**. Aufgehalten wird man nur durch **Kontakt** (siehe Sichtweite). Steht ein Rudel **Rücken an Rücken in einer Engstelle** (z. B. zwischen Fluss und Bergwand oder in einem Pass), kommt man nicht ohne Kontakt vorbei: **woanders hinfliegen oder kämpfen**. Andere Rudel **streifen** als lockere Gruppe umher.
- **Hauptweg und Nebenwege [ENTWURF]:** Ins Innere führt nur ein Weg durch die Pässe. Daneben gibt es Nebenwege mit Belohnung: derzeit eine **Flusstasche** (Engstelle zwischen Fluss und Bergwand, Wächter, großer Cache) und ein **Seitental** in der Tiefe (bewachter Eingang, großer Cache). **[OFFEN]** Ein **Rätsel** als dritter Nebenweg (siehe 11.14).
- **Ressourcen einsammeln:** Fliegt das Schiff nah genug heran (≈ 4,5 Felder), holt ein **Traktorstrahl** Schrott und Caches an Bord, ein **Bergbaulaser** baut Erz ab. Kein eigener Halt nötig.
- **Zonen** von außen nach innen (Ringe, 11.12.2026): **Rand → Mitte → Tiefe → Kern**, getrennt durch die Bergringe. Je tiefer, desto **frischer** die Rudel (weniger Verschleiß), desto **größer** und desto **mehr Beute** (Faktor ×1 / ×1,5 / ×2 / ×3; tiefere Caches sind groß).
- Im **Kern** steht das **Kern-Rudel** (volle Stärke, Leuchtsäule auf der Karte). Sieg = garantiert ein großer Loot-Cache, und der **Energiekern** über dem Kernstück ist frei (holen per Traktorstrahl; der erste befreit das Areal und öffnet das nächste, 14.12.2026). ~~Beim ersten Mal +1 Hangar-Platz~~ (entfällt, 4.2).
- Die Liste der ARCs mit ihrem Leben steht im **Schiff-Menü** (Knopf unten im Areal), nicht dauerhaft im Bild. Dort auch „Zum Hangar“.
- **Sichtweite [ENTWURF, 6.12.2026]:** Kommt das Schiff einem Rudel nah (≈ 11,25 Felder um sein Revier; 15.12.2026 von 7,5 um 50 % erhöht, Nutzer), erscheint ein **Warnzeichen „!“** über dem Anführer und ein **Sichtkreis** am Boden. Bleibt man in Sichtweite, kommt das Rudel **sichtbar heran** (höchstens 5 Felder aus seinem Revier, langsamer als das Schiff). Fliegt man weg, kehrt es zurück. Erreicht es das Schiff, beginnt **sofort der Kampf** **[FEST, 7.12.2026]**: kein Abdrehen (das gibt es nur bei Schiffskämpfen), kein Zwischenmenü, direkt in die **Aufstellung** der Arena (siehe Kampfgröße). Nach einer Niederlage oder einem Rückzug aus dem Kampf dreht das Schiff automatisch ab.
- **Anführer-ARC [ENTWURF]:** Jedes Rudel hat auf der Karte einen **Anführer** (das erste Mitglied), der deutlich größer dargestellt wird; die übrigen etwas kleiner. Nur auf der Areal-Karte, im Kampf sind alle gleich groß. Zweck: Lesbarkeit, weil kleine ARCs auf der Karte schwer zu erkennen sind.
- **Rudelgrößen je Areal [ENTWURF, 6.12.2026]:** Jedes Areal hat ein eigenes **Größenprofil** (Gewichte für 1–5 ARCs) und eine feste Größe des Kern-Rudels. Am Rand eher die kleineren, in der Tiefe eher die größeren Rudel des Profils. Das Profil steht im Areal-Menü („Rudel 1–3 ARCs, meist 2“), damit man das Einsatz-Aufgebot darauf abstimmen kann (z. B. Duellanten für ein Areal mit vielen Einzelgängern). Derzeit: Lichtung 1–3 (Kern 3), Wurzelhain 2–4 (Kern 4), Sonnenfeld 3–5 (Kern 5). **[OFFEN]** Ob Areale bewusst gemischt sein sollen („für jeden Fall etwas dabeihaben“) – nach dem Playtesting.

**Einsatz mit Abnutzung [FEST: Prinzip, 6.12.2026]:**
- Ein **Einsatz** ist ein Flug in ein Areal. Mit fliegt das **Einsatz-Aufgebot** (aktiver Squad, so viele ARCs wie Hangar-Plätze).
- **Leben bleibt zwischen den Kämpfen beschädigt, der Schild lädt voll.** Ausgefallene ARCs fehlen bis zum Ende des Einsatzes.
- **Repariert wird erst im Hangar** („Zum Hangar“ beendet den Einsatz; kostenlos, PH). Fallen alle aus, kehrt das Schiff automatisch zurück. Beute bleibt immer erhalten.
- Der Reiz: „Ein Rudel schaffe ich noch – oder zurück?“ Später kommt man mit reparierten ARCs oder Verstärkung (neue ARCs, mehr Hangar-Plätze) wieder und dringt tiefer vor. Fortschritt im Areal (besiegte Rudel) bleibt bestehen.
- **Kampfgröße [FEST, 7.12.2026]:** so viele ARCs wie das Rudel groß ist (1 gegen 1, 2 gegen 2 …), höchstens **5**. Die Kämpfer wählt man **in der Aufstellung**: Unten stehen die einsatzfähigen ARCs des Aufgebots; per **Ziehen und Ablegen oder Antippen** kommen sie aufs Feld, höchstens so viele wie das Rudel groß ist. Vorbelegung **[ENTWURF]:** die zuletzt gestellten bzw. gesündesten.

### 3.2 Meta-Game [FEST]

- Story-Fortschritt
- Erweiterung der Basis (im MVP nur angedeutet)
- Sammeln von ARCs, Waffenvarianten
- **Fortschritt am ARC [FEST: Ziel]:** ARCs lassen sich über ein **Upgrade-System** verbessern, **Waffenvarianten** freischalten und evtl. **Items** (z. B. die verworfene Chassis-Idee als Artefakt) ausrüsten. Investition in einen ARC darf **nicht verloren gehen**. Individuelle Anpassung (standfester ↔ zerbrechlicher, mehr Wirkung) läuft über das Upgrade-System (Battleframes verworfen, 10.12.2026).
- **Fangen soll nie nur Selbstzweck sein [FEST: Ziel]:** Auch ein ARC, den man schon hat, soll beim Fang etwas bringen.
- **Fang [FEST]** (Klärungsliste Block 17):
  - **Kapsel-Fang [FEST, 13./14.12.2026, Nutzer; ersetzt Fangchance und Pity]:** Der **Rebond-Impuls** (Operator-Fähigkeit) lässt sich **einmal je Kampf** auslösen, und nur, wenn ein wilder ARC **unter 30 % Integrität** ist (gelbe Marke an seiner Leiste; Knopf „Kapsel xx %“ zeigt die Chance). Jeder wilde ARC unter der Schwelle kommt in eine **Kapsel**, die **dreimal ruckelt**; jeder Ruckler ist ein Wurf. Besteht sie alle drei, **zündet die Kapsel und fliegt weg**: Fang (Bauplan), auch wenn man danach verliert. Sonst **platzt sie auf**, und der ARC kämpft nach einer kurzen Befreiung weiter. **Fangchance** P = 20 % + 50 % × fehlendes Leben unter der Schwelle (0 bei 30 %, voll bei 0 %) + 30 % × **Kampfstatus** (eigene verbleibende Integrität im Verhältnis zu beiden Seiten, Drohnen eingerechnet); jeder Ruckler würfelt die Kubikwurzel von P, damit die angezeigte Chance stimmt (Werte PH). **Drohnen** kommen nicht in die Kapsel. **Ohne Kapsel kein Fang.** Abklingzeit **7 Kämpfe, nur nach gelungenem Fang** (aufgeplatzt = Impuls bleibt geladen); ein **Schiffskampf zählt doppelt**; in Schiffskämpfen **kein Fang**. *(Bisher: Abschalten mit ×3 Fangchance, 6 % + Pity, 10 Kämpfe; am 13.12. kurz „Fang sicher“.)*
  - **Ergebnis eines Fangs ist ein Bauplan [FEST, 11.12.2026, Nutzer]** (ersetzt das Wrack):
    - Ein Fang (Kapsel) liefert den **Bauplan genau dieses ARCs**; hat man ihn schon, wird er recycelt (Ressourcen).
    - **Bauen:** Mit dem Bauplan (und Ressourcen, **[OFFEN]** Kosten) baut man den ARC. Erst dann ist er **einsetzbar und upgradebar**.
    - **Jeden ARC gibt es nur einmal** im Besitz (nicht nur im Squad). Mehrfach besitzen hat keinen Sinn mehr (Battleframes und Builds je Exemplar entfallen).
    - **Recyceln [FEST, 11.12.2026, Nutzer]:** Fängt man einen ARC, den man **schon gebaut** hat, wird sein Bauplan **direkt beim Fang in einer Animation in die passenden Ressourcen aufgeteilt** (kein Item, keine Wahl). Die Ressourcen dienen dem **Upgrade-System** und der **Freischaltung der Waffenvariante**. So bringt auch ein doppelter Fang etwas (Ziel „Fangen nie Selbstzweck“).
    - *Alter Stand bis 10.12.2026: Fang = Wrack → reparieren (spielbarer ARC, mehrfach besitzbar) oder recyceln (Ressourcen + Battleframe-Bauplan); Umbau/Rückbau des Battleframes mit Bauplan. Entfällt.*
- **Waffenvarianten [VERWORFEN, 13.12.2026: eine feste Waffe je ARC, `waffenwahl.md`; Rest dieses Punkts ist alter Stand]:** werden mit **Ressourcen** (u. a. aus dem Recyceln) **freigeschaltet**, kein Bauplan und kein Umbau mehr. Danach wählt man **frei** zwischen Signaturwaffe und Variante (außerhalb des Kampfes) [FEST, 11.12.2026].
  - **Upgrades gehören zur Waffe:** Jede Waffe behält ihre eigenen Upgrades beim Wechsel.
  - **Charger gehören zum ARC:** Der **Charger** ist die **Elementar-Anpassung** [FEST, 11.12.2026, Nutzer]. Er sitzt direkt am ARC und bleibt beim Waffenwechsel; er passt das Element des ARCs an bzw. modifiziert es.
    - **[OFFEN]** Wie viele Charger ein ARC trägt, wie man sie bekommt, und was mit Waffen passiert, die schon ein Element haben (Hysterio, Zenith: Feuer; Flare: Elektro/Terra).
  - **Upgrades direkt am ARC:** vorerst **keine** (11.12.2026). Individuelle Anpassung läuft über Waffen-Upgrades und Charger.
- **Freischaltung im Story-Verlauf [FEST, 11.12.2026, Nutzer]:** Akt 1 **Fangen** (inkl. Bauen aus Bauplänen), Akt 2 (Factory 10) **Waffen-Upgrades**, Akt 3 **Charger** (Ferronova) und **Ascension** (Iskaria; was Ascension ist: **[OFFEN]**) (story.md).
  - **[OFFEN]** Kosten; ob wilde Rudel mit Waffenvariante auftreten.
- **Ressourcen [FEST]:**
  - **Rudel-Beute:** Die Ressourcen, die ein wildes Rudel gesammelt hat, droppen nach einem **gewonnenen** Kampf.
  - **Schrott-Stapel** liegen in den Arealen und können aufgesammelt werden.
  - **Erze** werden mit dem **Mutterschiff abgebaut**.
  - **[OFFEN]** konkrete Ressourcenarten und Kosten.
- **Loot-Caches [FEST]:** **je Fraktion** eigene Caches; aus ihnen droppt alles, was für diese Fraktion an Ressourcen relevant ist (für ARCs und Aufrüstungen).
  - **Herkunft:** im Areal mit dem Schiff finden; als Drop von Rudeln; **garantiert einer nach jedem gewonnenen Kampf gegen ein Schiff**, manchmal sogar ein großer.
  - **Stufen:** **Normal** (relativ leicht zu bekommen) · **Groß** (mehr Inhalt) · **Deluxe** (garantiert ein sehr seltener Gegenstand, wahrscheinlich zwei seltene, der Rest mindestens ungewöhnlich).
  - **Seltenheiten:** gewöhnlich · ungewöhnlich · selten · sehr selten.
  - **Öffnen** in der Basis, im **Lager**.
- Fortschritt des Mutterschiffs (Operator-Fähigkeiten, Hangar-Plätze)
- **Waffenvarianten** [FEST]:
  - Die **Signaturwaffe** (Standard) ist der vorgesehene Weg.
  - Die **erste Variante** ist ein **Alternativweg** mit anderer Spielweise. Sie ist **früh und günstig erreichbar** (auch für Anfänger: geringe Kosten, niedrige Hürde).
  - Das Thema der Alternative hängt vom ARC ab, nicht immer „schnell gegen schwer“. Beispiele:
    - **Sniper:** klassisch langsam und schwer auf große Distanz ↔ blasterartig, viele schnelle Schüsse.
    - **Tank:** verlangsamend ↔ provozierend.
    - **Assassine:** gleicher Attackspeed und Schaden, aber Blutung ↔ Treffereffekte lösen doppelt aus.
  - Varianten sehen der Standardwaffe **optisch ähnlich** (wenig Grafikaufwand).
- **Ascension** [ENTWURF]: ARCs, die man oft spielt, lassen sich aufwerten („der Grind lohnt sich“). **[OFFEN]** ob darüber weitere Waffenvarianten kommen.

### 3.3 Spielfeld, Arenen und Aufstellung

**Spielfeld [FEST]: Mischform.**
- **Aufstellung auf einem Hexraster** im eigenen Aufstellungsbereich (unten, Hochformat; Gegner oben): **3 Reihen mit 5/4/5 Feldern** [FEST, 7.12.2026; vorher 7/6/7], da höchstens 5 ARCs stehen.
- **Im Kampf freie Bewegung** auf einer kontinuierlichen Fläche. Das Raster verschwindet nach der Aufstellung.
- Jeder ARC hat einen **Kollisionskreis** (Radius kommt vom **Typ**, passend zum Körperbau; die Modellgröße kommt vom ARC). **[FEST, 7.12.2026]** ARCs werden im Kampf in voller Größe gezeigt (vorher ×0,72); die Kollision ist deshalb ×1,5 gewachsen (0,48–0,69 Felder), etwas mehr als das Modell, damit sich Schulterplatten nicht überschneiden. ARCs überlappen nie; ein einfaches, deterministisches Ausweichverhalten hält sie auseinander. Positionen werden intern ganzzahlig gerechnet, ohne Physik-Engine.
- Grund: Ein reines Hexraster wäre zu starr (Bewegung nur in ganzen Feldern, Positionierung zu grob, Flächenschaden würde feldgenau bestrafen).

**Längeneinheit [FEST, angepasst 7.12.2026]:** **1 Feld** ist die Längeneinheit (bis 7.12.2026 = Breite eines Hexfelds der Aufstellung). Seit den größeren ARCs ist ein **Aufstellungsfeld 1,5 Felder** breit (`SLOT` in `arena.ts`); Reichweiten und Tempo sind unverändert in Feldern. Reichweiten, Radien und Bewegungstempo werden in Feldern angegeben und im freien Raum als Abstand gemessen. Es gibt kein unsichtbares Raster im Kampf.

**Arenen [ENTWURF]:**
- Feste Arenen, Form abhängig vom Terrain: **länglich** (Fernkampf, Richtwert 7 × 14 Felder), **rund** (Skirmish, Richtwert 11 Felder Durchmesser). Später auch mit Hindernissen.
- Hochformat: lange Achse vertikal.
- **Kampf gegen wilde Rudel [FEST, 6.12.2026]:** Das Mutterschiff steckt einen **Elektrozaun** ab, damit das Rudel nicht wegrennen kann: **Sechseck**, 9 Felder lang (von flacher Kante zu flacher Kante) **[ENTWURF, 6.12.2026: Sechseck gefällt am besten; Kreis nur noch im Simulator]**. **Kamera [Nutzer, 17.12.2026]:** fester Abstand wie in der Aufstellung (beide Aufstellungsbereiche im Bild, die Seitenecken der Arena dürfen abgeschnitten sein), **kein Zoom** mehr; im Kampf schwenkt sie nur leicht nach links oder rechts zur Mitte der lebenden Einheiten. *Bisher: ganze Arena in der Aufstellung, im Kampf Zoom auf die lebenden ARCs.* **Arena aller Rudelkämpfe: Sechseck 13 Felder [Nutzer, 17.12.2026]** (bisher 16), ebenso Wellenkampf (Kreis 13), Schiffskampf und Frachter-Tutorial. ARCs im Kampf wieder größer (Faktor 0,72), damit sie lesbar bleiben. Der Zaun ist **nur Begrenzung, kein Schaden [FEST, 7.12.2026]**. Wird ein ARC (beider Seiten) gegen den Zaun **verschoben**, ist er **Gebrochen** (siehe Status). Richtige Arenen kommen später.
- **Hindernisse [ENTWURF]:** Felsen blockieren Bewegung und die **Sichtlinie** von Fernkampf (Nahkampf nicht). ARCs weichen entlang des Felsens aus. Im Spiel: Wurzelhain 3, Sonnenfeld 2, Lichtung keine.
- **Begegnungsarten [ENTWURF, im Simulator zum Ausprobieren]:** bestimmen die Aufstellungszonen. **Frontal** (wie bisher), **Überfall** (Rudel ahnungslos: seine Aufstellung zeigt weg, Backline vorn), **Zange** (eigener Squad geteilt, kommt von links und rechts), **Hinterhalt** (du in der Mitte, der Gegner rundherum), **Gemenge** (beide Seiten abwechselnd in Tortenstücken). Die gespeicherte Formation behält ihren Sinn: Reihe 0 steht immer dem Gegner zugewandt. Im Spiel derzeit nur Frontal.

**Aufstellung [FEST]:**
- Frei per Ziehen und Ablegen auf Hexfelder.
- **Formationen je Squad speicherbar.**
- **„Automatisch aufstellen“** schlägt eine Aufstellung nach **gesundem Menschenverstand** vor (feste Regeln, z. B. Tanks vorn, Backline hinten, Supporter hinter der Front). Es simuliert **nichts** und kennt weder den Seed noch das Kampfergebnis. Kein Taktik-Cheat.
- Wilde Rudel: gegnerische Aufstellung sichtbar. Mutterschiffe: nur die gegnerischen ARCs sichtbar, Aufstellung blind.
- „Nächster ARC“ (z. B. Warden) = geringster Abstand bei der Aufstellung; bei Gleichstand der weiter vorne.

**Landung [FEST]:** Nach dem Bestätigen der Aufstellung landen die ARCs auf ihren Feldern. Das ist **nur Show** zur Überbrückung (ca. 1–2 s, überspringbar). Die Simulation startet danach.

---

## 4. Das Ebenenmodell

Ein ARC ist **Fraktion × Typ** und damit eine feste Sammeleinheit mit eigener **Signaturwaffe**. Der Spieler passt über Squad, Aufstellung, Waffenvarianten und Mutterschiff an; den Battleframe bringt der einzelne ARC mit.

| # | Ebene | Wer bestimmt | Inhalt |
|---|---|---|---|
| 1 | **Klasse** | fest | Rolle, Stat-Profil, Grundverhalten |
| 2 | **Typ** | fest | **eine** passive Identitätsmechanik + Verhaltensmodifikator |
| 3 | **Fraktion** | fest | Herkunft → Signaturwaffe, Optik, Fraktions-Trait |
| 4 | ~~Battleframe~~ | – | **[VERWORFEN, 10.12.2026, Nutzer]** Werte je ARC; Anpassung über das Upgrade-System |
| 5 | **Mutterschiff** | Spieler | Operator-Fähigkeiten, Hangar-Plätze (= Einsatz-Aufgebot) |

[FEST] Beispiel: Ein *Solaris-Bulwark* und ein *Ferronova-Bulwark* haben dieselbe Typ-Passive, aber unterschiedliche Waffen und Traits.

**ARCs nicht an eine Fraktion gebunden [FEST, 13.12.2026, Nutzer]:** Beispiel bestätigt: Die Solaris können **Molok** bauen, **mit derselben Waffe**, aber in **Pflanzen-/Holzoptik** und mit **Solaris-Trait**. Ein ARC kann in **mehreren Fraktionen** vorkommen, z. B. ein **Molok in Pflanzenoptik mit Solaris-Trait**. Die Fraktion bestimmt dann **Optik (Material/Farbe) und Trait** des Exemplars; Identität (Typ-Passive, ARC-Passive, Waffen) bleibt die des ARCs. Ersetzt die feste Zuordnung „ein ARC = Fraktion × Typ“. Hintergrund: Traits wirken in Stufen (7.2), damit Squads für Schiffskämpfe gezielt Fraktionen bündeln können.
- **Geklärt 14.12.2026 (Nutzer):** Fremde Fraktions-Exemplare bekommt man durch **Fang in Fraktions-Arealen**: In Lichtung, Wurzelhain und Sonnenfeld können **selten auch F10-ARCs in Solaris-Optik** (mit Solaris-Trait) vorkommen, tiefer häufiger (Lore: die Solaris haben F10-Baupläne nachgebaut). Die Absturzstelle bleibt reine F10. Fang = Bauplan des Exemplars (z. B. „Molok (Solaris)“); **Molok F10 und Molok Solaris besitzt man getrennt** und darf beide im Squad haben (7.3). **Optik:** gleiche Form, **Material und Farbpalette der Fraktion** (keine Anbauteile).
- **[OFFEN]** (Waffe bleibt gleich, geklärt 13.12.2026.) Besitzt man jede Fraktionsfassung eines ARCs einmal (eigener Bauplan), und dürfen zwei Fassungen desselben ARCs zusammen in den Squad? Welche Fassungen gibt es in Akt 1 und wo findet man sie?

**Designregeln:**
- Die Identität eines ARCs funktioniert **unabhängig** von seiner Fraktion.
- Nicht jede Fraktion hat jeden Typ. Fehlende Typen sind Teil der Fraktionsidentität.
- **Rollen-Synergien sind keine eigene Ebene**, sondern stecken in Typ-Passiven (z. B. „der nächste DPS-Verbündete erhält …“).
- Die Fraktionswaffe muss in den Rahmen des Typs passen (Reichweite, Zielwahl, Angriffsmuster).

### 4.1 Battleframe – VERWORFEN (10.12.2026)

**Neu [FEST, 10.12.2026, Nutzer]:** Es gibt **keine Battleframes** mehr. **Jeder ARC bekommt die Werte, die zu ihm passen** (Integrität, Aufteilung Leben/Schild, Rüstung, Recovery, Tempo, Power). **Grundwerte je ARC [FEST, 11.12.2026]:** Tabellen am Anfang der Werteblätter und Excel-Blatt „ARCs je ARC“. Das **Material ist immer das der Fraktion** (Factory 10 = Legierung/Stahl, Solaris = Holz/Pflanze; Ferronova und Iskaria **[OFFEN]**). **Individuelle Anpassungen** (standfester ↔ zerbrechlicher, mehr Wirkung) kommen über das **Upgrade-System** (3.2).
- **Material und Farbe je Fraktion [FEST, 11.12.2026, Nutzer]:**

| Fraktion | Material / Grundfarbe | Akzente |
|---|---|---|
| **Factory 10** | klassischer Fabrikstahl | schwarz-gelb gestreifte Absperrbanner u. Ä. |
| **Solaris** | Holz/Pflanze, klassisches Chlorophyll-Grün | Blumen |
| **Ferronova** | schwarzer Obsidian | Rot |
| **Iskaria** | Diamantstahl, hellblau bis weiß | dunkelblauer Saphir |

- Folgen (11.12.2026 geklärt): Fang und Recyceln siehe 3.2 (Bauplan, jeder ARC nur einmal); **Resonanzbonus verworfen**; die **Morpher-Idee** (Specialist) läuft über die **Waffenvariante**, die seine Spielweise ändert. **Code** umgestellt (12.12.2026): keine Battleframes mehr, Galerie ohne Schalter, Kampfsimulator mit Schalter **Waffe** (Signatur/Variante).
- Der folgende Text ist der **alte Stand** und gilt nicht mehr; Grundsätze wie „Power“, „Shieldgate ist kein Grundwert“ und die Matchups der Schadensarten gelten weiter, jetzt **je ARC** statt je Typ × Battleframe.

<details><summary>Alter Stand Battleframe (bis 9.12.2026)</summary>


Der **Battleframe** (früher „Bauform“ + „Chassis/Material“) ist eine **Eigenschaft des ARCs**: Man fängt einen ARC **in einem bestimmten, vorher sichtbaren Battleframe** und kann gezielt nach anderen Battleframes suchen. Recycelte Wracks bringen **Baupläne**, mit denen man einen ARC gegen Ressourcen in einen anderen Battleframe **umbaut** (3.2). Die Investition bleibt am ARC.

Es gibt **drei Battleframes**: Heavy, Balanced, Assault. Es gibt **kein austauschbares Chassis** und keine freie Material-Wahl.

**Keine starren Verhältnisse [FEST].** Ein Heavy-Battleframe ist nicht einfach „+25 % Integrität, −20 % Schaden“. Was ein Battleframe verändert, setzt **jeder Typ individuell**, und der **Schwerpunkt hängt von der Klasse ab**. Es soll trotzdem **intuitiv** bleiben, welche Werte sich vermutlich ändern; niemand soll für jeden Typ die Battleframe-Mechanik neu lernen müssen.

**Fester Kern [FEST]:** Die **Art der Verteidigung** läuft bei allen Typen in dieselbe Richtung: **Heavy = Leben und Rüstung**, **Assault = Schild und schnelle Recovery**, Balanced dazwischen. Das Prinzip lernt man einmal und kann es überall anwenden; die genauen Zahlen setzt der Typ. Alles andere (Integrität, Power, Tempo, Reichweite …) richtet sich nach dem Schwerpunkt der Klasse.

**Grundmuster (Richtwerte, kein festes Verhältnis):**

| Battleframe | Tendenz | Art der Verteidigung | Optik (früher Material) |
|---|---|---|---|
| **Heavy** | zäher, schwerer, langsamer | viel HP, hohe Rüstung, langsame Recovery (Richtwerte: 20 % SP, Rüstung 40, Recovery 65) | Stahl, matt, groß, kantig |
| **Balanced** | ausgewogen | Richtwerte: 40 % SP, Rüstung 25, Recovery 100 | Legierung, glänzend |
| **Assault** | beweglicher, schadens- bzw. wirkungsstärker, zerbrechlicher | viel SP, niedrige Rüstung, schnelle Recovery (Richtwerte: 60 % SP, Rüstung 10, Recovery 200) | Phase, halbtransparent leuchtend, schlank |

**Schwerpunkt je Klasse:**

| Klasse | Worum es bei der Wahl des Battleframes geht |
|---|---|
| **Frontliner** [FEST] | **Nicht** um Schaden (ein Assault-Tank wird kein DPS). Es geht um **Mobilität**, um die **Aufteilung HP ↔ SP** und um **Synergie**: Mit einem starken Shielder kann Assault wegen der Schild-Verteilung sinnvoll sein. |
| **DPS** [FEST] | Um den **Spielstil**: standfest gegen Glaskanone, Schaden und Mobilität. Beispiel Sniper: standfester Sniper oder glaskanonenartiger mit mehr Schaden. Beispiel Stalker: Heavy nimmt viel Mobilität und gibt viel Integrität; Assault stellt den Schaden in den Mittelpunkt. Die Artillery darf drei Battleframes haben, die sich **weniger** unterscheiden. |
| **Support** [FEST] | **Heavy:** steht selbst weiter vorn und überlebt Fokusfeuer · **Assault:** stärkere Wirkung (Power auf Reparatur, Schildgabe, Buffs) und mehr Mobilität, aber zerbrechlich. Feinheiten nach Typ: Ein Nahkampf-Support geht bei Heavy Richtung Frontliner, bei Assault Richtung mehr Support-Wirkung; ein Fernkampf-Support entsprechend. |
| **Specialist** | darf Battleframes mit **Sonderregeln** haben, bis hin zu drei völlig verschiedenen Rollen (siehe 6) |

- **Typ und Fraktion [FEST]:** Jeder Typ hat seine eigenen Battleframes; die Werte stehen je **Typ × Battleframe** im Werteblatt. ARCs **desselben Typs aus verschiedenen Fraktionen** müssen nicht genau dieselben Werte haben, aber ihre Battleframes füllen **dieselben Rollen** aus. Die Battleframes einer Artillery dürfen ganz anders aussehen als die eines Snipers.
- **Die Klassen-Schablone** (Grundwerte je Klasse) ist dafür nur der **Vergleichswert**: Weicht ein Typ nach oben ab (z. B. mehr Integrität), muss er an anderer Stelle abgeben (Schaden, Attackspeed, Tempo).
- **Mittelweg ist nicht per se besser:** Jeder Battleframe hat klare Stärken und Schwächen. Die Dominanzprüfung (8) prüft das auch für Battleframes.
- Das **Verhalten bleibt das der Klasse** (ein Assault-Tank provoziert weiterhin). Werte sind Platzhalter; die Simulation legt sie fest.
- In wilden Rudeln können ARCs desselben Typs in verschiedenen Battleframes auftreten und dort verschiedene Rollen übernehmen.
- **Power [FEST]** ist **ein** Wert für die gesamte Ausgabe eines ARCs (je ARC festgelegt, Standard ×1,0) (früher „Hauptwirkung“ bzw. „Bauform-Faktor“). Kein eigener Heil- oder Buff-Faktor.
  - **Skaliert alles, was ein ARC anderen gibt oder antut**, egal ob aus Waffe, Fähigkeit oder Passive: Schaden, Reparatur, Schildgabe, Overshield-Menge, Buffs und Debuffs (auch deren Prozentwerte: +20 % Attackspeed bei Power ×1,25 → +25 %; Warden-Bindung +20 % → +25 %). Die Deckel (Attackspeed 300, Verlangsamung −50 % …) fangen Ausreißer ab.
  - **Skaliert nicht:** Werte, die nur den ARC selbst betreffen (Verhärtung, Blutrausch, Schutzwall), Dauern, Reichweiten, Statusschaden (feste innere Skalierung; Leakage rechnet vom Rohschaden und bekommt Power dadurch indirekt) und Elementarbelastung.
  - Was bei einem ARC groß ist, bestimmen Klasse, Waffe, Fähigkeit und Passive, nicht Power. Ein Medic mit viel Power repariert spürbar mehr und schießt nur ein bisschen stärker; das Balancing läuft über die Waffe.

**Designziele [FEST]:**
- Der Spieler soll wählen können, wie **standfest oder zerbrechlich** und wie **schadensstark** eine Einheit ist: vom standfesten Gunner, der auch nah an der Frontline stehen kann, bis zur zerbrechlichen Glaskanone. Die Wahl geschieht über die **Sammlung** (welchen Battleframe eines ARCs man mitnimmt).
- Der **Battleframe ist ein sichtbarer Indikator der Rolle**: Ein Heavy-Tank wird dich nicht überrollen, aber du wirst ihn nicht los. Ein Assault-Tank ist ein **Off-Tank**: kein Schadensausteiler, aber die Gegner können ihn nicht ignorieren.
- Squads sollen sich darüber deutlich unterscheiden, z. B. „Heavy-Frontline + Assault-Backline“ gegen ein Brawler-Squad mit eigener Ausrichtung.
- **Schild ist weniger standfest als Leben** (Leben hat Rüstung). Ein Schild darf aber nicht durch einen einzelnen zufälligen Flächentreffer komplett verschwinden (deshalb viel SP bei Assault).
- Bewusst **keine** freien Kombinationen (z. B. Heavy mit Phase): Sie wären kaum sinnvoll zu balancen. Die Tiefe entsteht über Waffen, Waffenvarianten, Traits und Squad-Aufbau.

[FEST] **Shieldgate ist kein Grundwert.** Kein ARC und kein Battleframe hat Shieldgate (alle starten bei 0 %); es kommt nur aus Passiven, Fähigkeiten und Buffs, vor allem von Shieldern und Buffern. Shieldgate soll gezielt Schild-Builds tragen, die mit sehr wenig Leben direkt mit dem Schild als Ressource arbeiten.

**Matchups der Schadensarten [FEST]:** Die Wirkungsmatrix (5.4) bleibt unverändert, Shieldgate bleibt ohne Grundwert. Rechnerisch ist Energie gegen alle Battleframes etwas stärker (ohne Durchdringung: Heavy +24 %, Balanced +12 %, Assault +8 %; mit Durchdringung 20 fast ausgeglichen). Ausgleich über die Waffen:
- **Balancing-Richtlinie:** Kinetische Waffen greifen in der Regel **schneller** und mit **höherem Waffenschaden** an; Energiewaffen machen ihren Schaden vor allem über **Fähigkeiten**. Schadens-ARCs bekommen ihre Werkzeuge (Durchdringung, Korrosion, Verwundbar …).
- Nachprüfen in der Simulation, sobald Waffen und echte Werte stehen (Rechnung und verworfene Alternativen: Klärungsliste, Block 12).

**Verworfen, als Idee vorgemerkt:** austauschbares **Chassis** bzw. ein Ausrüstungsteil mit eigenen Werten oder einer Passive, oder ein Skill-Tree. Kann später Anpassungstiefe zurückbringen; nicht im Kern.
~~Resonanzboni~~ verworfen (11.12.2026).

</details>

### 4.2 Mutterschiff [ENTWURF]

- Das Schiff bleibt dasselbe; es schaltet **Operator-Fähigkeiten** frei. **Aufrüstung je Akt [Richtung, 14.12.2026, Nutzer]:** mit jedem Akt ein **Modul der Fraktion**, bei der man war (Vorteile wie mehr Naniten, schneller fliegen, ein Rudel verscheuchen). Ab Akt 2, Ideen in `docs/ideen.md`.
- Die Operator-Fähigkeit ist der **einzige mechanische Skill** im Kampf: reines Timing.
- **Hangar-Plätze = Einsatz-Aufgebot [FEST, 6.12.2026; geändert 14.12.2026, Nutzer]:** **fest 5 Plätze** von Anfang an (bisher: wuchs 5 → 10, +1 je befreitem Areal-Kern). Bestimmt, wie viele ARCs man in einen Einsatz mitnimmt (Ausdauer), **nicht** die Kampfgröße. **Im Kampf höchstens 5 je Seite**; 10v10 ist vorerst verworfen (zu viel auf dem Handy).
- **MVP-Fähigkeit [FEST]:** Rebond-Impuls (3.2, Kapsel-Fang), Abklingzeit 7 Kämpfe (Schiffskampf zählt doppelt).
- **Modell [FEST, 11.12.2026; Name „Kiel“ Arbeitstitel]:** Prototyp-Träger für Monarcs, als Fracht im F10-Frachter; kantige, fliegende Werkstatt. Module: Rebond-Antenne (LED blau = bereit), Hangar (fünf Tore aktiv, fünf verriegelt für den Ausbau), Zaunwerfer, Traktorstrahl, Triebwerke mit Schwebepolster. Zustände im Akt 1: **angedockt** (Frachter) → **beschädigt** (Absturz) → **repariert** (mit Solaris-Teilen geflickt). Die Reise ist am Rumpf ablesbar. Im Spiel (13.12.2026): Terrain, Schiff-Tab; Zustand vorerst immer „repariert“.
- **Fremde Mutterschiffe in Akt 1 [FEST, 11.12.2026; Namen Arbeitstitel]:** Ein Ring unter dem Schiff zeigt die Seite (verbündet gestrichelt Ink, Gegner Orange), nie die Rumpffarbe.
  - **Solaris (verbündet, gewachsen statt gebaut):** **Samenschoter** (Späher, kreuzt in Exploration-Arealen; im Slice nur Funkgruß, später Freundschaftskämpfe), **Lichtsegler** (Verteidiger über Outpost Alpha Seven, Kulisse und Funkpartner), **Wurzelarche** (Rahrions Flaggschiff über Hegrakolios, Ort für Dialoge, im Slice nicht anfliegbar).
  - **Rogue (Piraten und Söldner, Flickwerk aus Beute):** **Schrottkutter** (im Slice nur Kulisse, später Rogue-Kämpfe in der Exploration), **Harpunier** (der **Schiffskampf** auf dem Weg nach Hegrakolios, 5 gegen 5, abwechselnd sichtbar setzen; in Akt 1 auch Kern-Herausforderung Sonnenfeld), **Söldnerträger** (zieht sich nach dem Angriff auf den Außenposten zurück; nur gesehen, nie bekämpft: erster Hinweis auf das **Syndikat**). Rogues fangen wilde ARCs mit Netzen statt mit dem Rebond-Impuls.
- **[OFFEN]** weitere Operator-Fähigkeiten (auch für Kämpfe gegen Schiffe), wie viele gleichzeitig, wie sie aufladen.

---

## 5. Kampfsystem

### 5.1 Grundsätze [FEST]

- **Deterministisch:** gleiche Aufstellung + gleiche Version = gleiches Ergebnis.
- Die ARCs kämpfen autonom. Der Spieler greift nur über die Operator-Fähigkeit ein.

### 5.2 Kampfbausteine eines ARCs [FEST]

| Baustein | Herkunft | Funktion |
|---|---|---|
| Angriff | Waffe | Schadensart, Element, Angriffsmuster |
| Waffenfähigkeit | Waffe | wird über den **Puls** ausgelöst; **einzige aktive Fähigkeit** eines ARCs |
| Passive | Typ | Identität: Verhalten + Sonderregel; **immer passiv** |
| **ARC-Passive** [FEST, 9.12.2026; Begriff ENTWURF] | ARC | zweite Passive, die nur dieser ARC hat (unabhängig von der Waffe); sein persönlicher Identitätsmarker, erlaubt Synergien |

**Aufbau eines ARCs [FEST, 9.12.2026, Nutzer; geändert 13.12.2026: nur noch eine feste Waffe, `waffenwahl.md`]:** Typ-Passive (gilt für den Typ in allen Fraktionen) + **ARC-Passive** (nur dieser ARC, mit jeder Waffe) + **Signaturwaffe und Waffenvariante**, jede mit **eigener aktiven Fähigkeit**. Die Waffen unterscheiden die Spielweise (z. B. Kingx: Schaden ↔ Verwundbar; Molok: Stoßen ↔ Provozieren).

**Waffenmerkmal [ENTWURF, 6.12.2026; 9.12.2026 für Kingx, 10.12.2026 für Trombus durch die ARC-Passive ersetzt]:** Bisher eine zweite, passive Identitätsmechanik an der Waffe. Erste Merkmale (Werte PH):
- **Kingx – Anspringen** (**ARC-Passive** seit 9.12.2026, mit beiden Waffen, samt Selbstschaden je Sprung; siehe Werteblatt)**:** Wird ein Gegner im Umkreis von 5 Feldern **verschoben** (gezogen oder gestoßen, z. B. von Tendrils Einholen), springt Kingx sofort auf ihn (Zielwechsel, vierfaches Tempo bis zur Berührung, höchstens 1,2 s; nicht, solange er provoziert ist). Zusätzlich zum Blutrausch (bleibt Typ-Passive, 8.12.2026).
- **Trombus – Schild nach Bedarf** (**ARC-Passive** seit 10.12.2026, neu gefasst; siehe Werteblatt)**:** Seine Schildgaben wirken stärker, je weiter die Integrität des Ziels unter **50 %** gesunken ist.

**Aktiv und passiv [FEST]:** Aktive Fähigkeiten liegen **immer an der Waffe** (Waffenfähigkeit). Typ-Passiven sind passiv (Bedingungen, Auren, periodische Effekte, Verhalten).
- **Passive und Waffenfähigkeit greifen ineinander** (z. B. Sniper: Passive „erster Schuss auf ein neues Ziel = Volltreffer“, Waffenfähigkeit „Präzisionsschuss“). Deshalb muss **jede Waffe eines Typs** (Signaturwaffe und alle Varianten) eine Fähigkeit haben, die mit der Typ-Passive zusammenspielt bzw. sie auslösen kann.
- Ein Typ hat in jeder Fraktion **dieselbe Passive** (siehe 4). Passt eine Passive nicht zum Schadensschwerpunkt einer Fraktion, bekommt diese Fraktion den Typ nicht, sondern einen **anderen Typ** (nicht jede Fraktion hat jeden Typ).

**Was die Waffe mitbringt [FEST]** (Werteblatt einer Waffe):

| Gruppe | Werte |
|---|---|
| Schaden | Schaden je Treffer · Schadensart (kinetisch / Energie) · Durchdringung bzw. Schildbrecher (nur schwere, langsame Waffen) |
| Tempo | Attackspeed · Angriffsprofil: Zustellart (Bolzen, Kugel, Laser, Mörser, Stich, Schlag, Drehung …), Vorlauf, Projektiltempo bzw. Aufbauzeit |
| Form | Reichweite · Treffer je Angriff (Salve) · Fläche (Radius bzw. Form) |
| Element | welches Element (höchstens eins) · Elementarwert je Treffer |
| Puls | Puls-Typ + Parameter: Attackpuls N · Timepuls Intervall · Combatpuls x / y / z |
| Fähigkeit | die Waffenfähigkeit |
| Treffereffekte | Effekte ohne Zahl, z. B. Provokation (Warden) |

- **Nicht** von der Waffe: **Zielwahl** und Grundverhalten kommen von Klasse und Typ. So verhalten sich alle Waffenvarianten eines Typs gleich.
- **Jede Waffe ist eine Schadenswaffe**, auch bei Supports. Es gibt **keinen klassischen Healer**: Reparatur und Schildgabe kommen nur aus **Fähigkeiten** oder **Passiven**.

### 5.3 Puls-System [FEST]

Jede Waffe hat **genau einen** Puls-Typ. Damit lassen sich schnelle Angreifer und langsame Angreifer getrennt balancieren.

| Puls | Regel | Anzeige |
|---|---|---|
| **Attackpuls** | Fähigkeit löst nach **N Angriffen** aus, die mindestens ein Ziel treffen (Attackpuls 4 = nach 4 solchen Angriffen). Gezählt werden **Angriffe, nicht Treffer** (siehe unten). | **Segmente, füllen sich weiß von links nach rechts** |
| **Timepuls** | Klassischer Cooldown. Kein Animation-Cancel: Der laufende Angriff wird beendet, dann wird die Fähigkeit sauber ausgeführt. | **Leiste füllt sich von rechts nach links** |
| **Combatpuls** | Jeder eigene **Treffer** gibt *x*, jeder erlittene **Treffer** gibt *y*. Bei *z* löst die Fähigkeit aus. *x, y, z* sind je ARC einstellbar. | **Leiste füllt sich weiß von links nach rechts** |

**Angriff und Treffer [FEST]** – zwei getrennte Begriffe:
- **Angriff** = eine Angriffsaktion. Eine Salve (z. B. drei Stiche) und ein Flächenschuss sind jeweils **ein** Angriff.
- **Treffer** = jedes Mal, wenn ein Gegner getroffen wird. Drei Stiche = 3 Treffer; ein Artillerieschuss auf 4 Gegner = 4 Treffer.
- **Pulse zählen Angriffe.** **Treffereffekte** (On-Hit, z. B. Ripper, Elemente) lösen **je Treffer** aus. Ein mehrfach zustechender Stalker löst also mehrere Treffereffekte aus, lädt den Attackpuls aber nur um eins.
- Name [FEST]: **Attackpuls** (früher „Hitpuls“), weil er Angriffe zählt.
- **Attackpuls zählt Angriffe, Combatpuls zählt Treffer** (eigene und erlittene) [FEST]. Flächenwaffen laden ihren Combatpuls dadurch schneller; das wird über x, y, z je ARC oder einen anderen Puls-Typ (z. B. Timepuls als „Nachladen“) ausgeglichen.

Ergänzende Regeln:
- Ein Treffer auf einen Schild zählt als Treffer (der Schild ist eine Lebensleiste, siehe 5.4).
- **Betäubung pausiert alle drei Pulse.**
- Angriffstempo beschleunigt Hit- und Combatpuls, **nicht** den Timepuls. Timepuls-ARCs brauchen eigene Cooldown-Effekte.
- Timepuls- und Combatpuls-Leiste werden zusätzlich leicht unterschiedlich eingefärbt.
- Begriff „Puls“ ist bewusst getrennt von „Energieschaden“: Es gibt keine inhaltliche Verbindung.
- **Volle Leiste [FEST, 6.12.2026]:** Ist die Leiste voll, sieht man das deutlich, dann löst die Fähigkeit der Waffe aus. Timepuls: die Leiste blinkt gelb (`perfect-hit`). Attack- und Combatpuls (weiß): die Leiste leuchtet kurz auf (gelber Lichtschein). Nach dem Auslösen klingt das Leuchten kurz nach.
- **Fähigkeits-Animation [FEST, 6.12.2026]:** Solange die Animation einer Fähigkeit läuft, greift der ARC **nicht an** (kein neuer Angriff, kein Ausholen), bewegt sich nicht und sammelt **weder Attack- noch Combatpuls** (auch nicht über den Pulsar). Ist die Fähigkeit ein verstärkter Angriff (Kaliber: nächster Schuss Volltreffer), folgt dieser Angriff erst **nach** der Animation. **[FEST, 9.12.2026, geändert]** Auch der **Timepuls** steht still: Er beginnt immer erst **nach dem Ende der Fähigkeit** (Animation bzw. Wirkdauer) neu zu laufen. Die Dauer hängt von der Fähigkeit ab und steht als `animMs` in den Spieldaten; Strahl-Fähigkeiten (Hysterio) sperren für die Dauer des Strahls.
- **Vor dem Auslösen [FEST, Nutzer 17.12.2026]:** Ist der Puls voll, wird zuerst die **laufende Angriffs- oder Bewegungsanimation** zu Ende geführt (ein begonnenes Ausholen endet mit dem Angriff, kein neuer Angriff beginnt, der Schritt endet). Dann steht der ARC **kurz still** (`ABILITY_PAUSE_MS` = 0,4 s, PH; kein Angriff, keine Bewegung, kein Puls), **erst dann** löst die Fähigkeit aus. Die Pause beginnt nur, wenn die Fähigkeit wirken kann (z. B. Ziel in Reichweite); sonst kämpft und läuft der ARC normal weiter. Kann sie nach der Pause doch nicht wirken (Ziel tot), bleibt der Puls voll. Erschütterung und Verwelken brechen die Pause ab. Gilt für alle ARCs und Drohnen.
  - Dauern: Molok 1,5 s · Tendril 1,3 s · Trombus 1,2 s · Flare 1,0 s · Chlora 1,0 s · Kaliber 0,9 s · Bloom 0,8 s · Zenith 0,55 s · Kingx, Rotor, Baobab 0,4 s (Verstärkungen: nur das kurze Aktivieren sperrt, die Wirkung läuft danach weiter).

### 5.4 Schaden und Verteidigung

**Schadensarten [FEST]:**
- **Kinetisch** und **Energie** – jeder Waffentreffer ist genau eines von beiden.
- **Statusschaden** – nur der Schaden, den ein Statuseffekt selbst verursacht (z. B. Brand). Keine Waffen-Schadensart.

**Zwei Lebensleisten [FEST]:**
- **Leben (HP)** – geschützt durch **Rüstung**. Wird durch **Reparatur** aufgefüllt.
- **Schild** – zweite Lebensleiste, wird **zuerst** getroffen. Geschützt durch **Shieldgate**. Wird durch **Schildgabe** aufgefüllt. Reparatur und Schildgabe sind getrennt. Die **Omnireparatur** repariert beides zugleich, aber nur bereits entstandenen Schaden (kein Overshield, kein Überschuss).

**Wirkungsmatrix [FEST]:**

| | auf Schild | auf Leben |
|---|---|---|
| **Kinetisch** | ×0,8 (Shieldgate wirkt nicht) | × (1 − Rüstung) |
| **Energie** | × (1 − Shieldgate) | ×0,8 (Rüstung wirkt nicht) |
| **Statusschaden** | ×1,0 | ×1,0 |

- **Rüstung** wirkt nur gegen kinetischen Schaden und nur auf Leben. **Shieldgate** wirkt nur gegen Energieschaden und nur auf Schild.
- Beide sind **direkte Prozentwerte** („Rüstung 35“ = 35 %) mit **Deckel 50 %** nach allen Buffs. Überschuss verfällt; die Anzeige macht das sichtbar.
- **Kipp-Schwelle 20 %:** Über 20 % Rüstung ist Energie gegen Leben stärker; über 20 % Shieldgate ist Kinetik gegen Schild stärker.

**Waffeneigenschaften [FEST]:**
- **Durchdringung** (kinetisch): zieht Prozentpunkte von der Rüstung ab. `wirksame Rüstung = max(0, Rüstung − Durchdringung)`. Keine negative Rüstung; Überschuss verfällt.
- **Designregel [FEST]:** Weil Rüstung rein prozentual wirkt, machen 1 × 100 und 3 × 33 Schaden gleich viel. Der Vorteil schwerer Treffer gegen Rüstung entsteht deshalb über die Werte: **Nur schwere, langsame Waffen bekommen Durchdringung**, schnelle Waffen keine. Schnelle Waffen haben dafür mehr Treffer (Treffereffekte) und setzen die Schildregeneration öfter zurück.
- **Schildbrecher** (Energie): gleiche Regel für Shieldgate.
- Mehr erlittener Schaden gibt es nur über eigene Werkzeuge (Status **Verwundbar**, Korrosion/Gebrochen), nicht über Durchdringung.

**Schadensformel [FEST]:**
```
1. Rohschaden      R  = Waffenschaden × Power × (1 + Summe der Verstärkungen)
2. Reduktion       R  = R × (1 − Schadensreduktion)   ← allgemeine Stufe, z. B. Bulwark
3. Schild          f_S = Kinetik 0,8 | Energie (1 − wirksames Shieldgate) | Status 1,0
                   Schildschaden = min(Schild, R × f_S)
                   verbrauchter Rohschaden = Schildschaden / f_S
4. Leben           f_L = Kinetik (1 − wirksame Rüstung) | Energie 0,8 | Status 1,0
                   Lebensschaden = Rest-R × f_L
5. Element         Statuseffekt anwenden
```
- Bricht ein Schild mitten im Treffer, läuft der **Rohschaden** auf das Leben über (keine doppelte Reduktion).
- **Schadensreduktion** ist eine eigene Stufe für Typ-Effekte (z. B. Bulwark), wirkt auf allen Schaden und hat einen eigenen Deckel (Platzhalter 50 %).
- Intern wird **ganzzahlig in Promille** gerechnet (deterministisch). Rundung: einmal pro Treffer am Ende, abrunden, mindestens 1.

**Verstärkung und Volltreffer [FEST]:**
- Es gibt **keinen kritischen Angriff oder Treffer** und keinen Zufall beim Schaden.
- **Schaden** ist alles, was einem Gegner Leben oder Schild abzieht.
- Eine **Verstärkung** erhöht den **Rohschaden** um einen Prozentwert. Wer was verstärkt, ist genau festgelegt:

| Bezug | Wirkt auf | Beispiel / Folge |
|---|---|---|
| **Treffer** | einzelne Treffer | „3 Treffer verstärkt“: Der Berserker muss dreimal schlagen; ein Mörser, der drei Gegner trifft, verbraucht alles mit einem Angriff. |
| **Angriff** | **alle Treffer** eines normalen Angriffs | „3 Angriffe verstärkt“: Für den Berserker kein Unterschied zu 3 Treffern, der Mörser profitiert stark. |
| **Gesamter Schaden** der Einheit | **jeder Schaden**: Angriffe, Fähigkeiten, Passiven, Statusschaden | „+20 % Schaden“ |

- **Normaler Angriff** = eine Aktion der Waffe. Eine Fähigkeit profitiert von Angriffs-Verstärkungen und kann ein Volltreffer sein **nur, wenn sie selbst einen normalen Angriff auslöst**. Fähigkeiten, die keinen normalen Angriff auslösen, laden auch den Attackpuls nicht.
- **Passive Verstärkung:** kommt von einer Bedingung, z. B. ein Debuff am Ziel: „Feuertreffer machen +20 % Schaden.“
- **Aktive Verstärkung:** Der Angreifer setzt selbst etwas ein, z. B. „Verbrauche bis zu 50 SP; dein nächster Angriff wird um 5 % je verbrauchtem SP verstärkt.“
- Der **Volltreffer** ist eine Verstärkung um **+100 %**. Die auslösende Regel sagt, ob er für einen **ganzen normalen Angriff** gilt (jeder Treffer dieses Angriffs, z. B. „der nächste Angriff ist ein Volltreffer“) oder für **einen einzelnen Treffer** (z. B. „jeder dritte Treffer ist ein Volltreffer“). Salven, Stichfolgen und Mörser profitieren von Volltreffer-Angriffen stark, bekommen sie aber selten.
- **Verbrauch:** Wurde der Angriff ausgeführt (Projektil abgefeuert, Schlag ausgeführt), trifft aber niemanden (z. B. Ziel stirbt im Flug), ist der Volltreffer **verbraucht**. Wird der Angriff vor dem Auslösen abgebrochen (nur gezielt, Schlag abgebrochen), bleibt der Volltreffer für den wiederholten Angriff erhalten.
- **Reihenfolge der Treffer [FEST]** bei mehreren Zielen (wichtig für „jeder dritte Treffer“, „3 Treffer verstärkt“ usw.). Ziel: Die Reihenfolge soll für den Spieler logisch wirken.
  - **Fläche (z. B. Mörser):** 1. am nächsten am Einschlag · 2. bei Gleichstand: am nächsten an einem ARC, der in der Reihenfolge schon vorher steht (der nahe ARC „gibt den Treffer an seinen Nachbarn weiter“) · 3. am nächsten am anvisierten ARC · 4. am nächsten am Angreifer.
  - **Springender Schaden (Kette):** 1. am nächsten am zuletzt Getroffenen · 2. geringste Richtungsänderung (springt „weiter“ statt zurück) · 3. am nächsten am Angreifer.
  - **Immer zuletzt:** feste Reihenfolge nach Aufstellungsplatz (nur, damit die Simulation nie unentschieden ist).
- **Statusschaden skaliert nicht mit Volltreffern.**
- Ein Volltreffer darf **weitere Effekte auslösen**, z. B. „bei Volltreffer: …“ oder „wenn ein Volltreffer tötet: …“.
- Geladene Volltreffer und Verstärkungen **verfallen nicht**, außer die Regel sagt es.
- Schadens-Verstärkungen wirken **nie auf Reparatur oder Schildgabe**; dafür gibt es später eigene Verstärker.
- **Keine Gegenwehr** gegen Volltreffer oder Verstärkungen (vorerst).
- **Lesbarkeit:** Volltreffer mit eigenem Einschlag-Effekt und großer Zahl; Verstärkung als getönte Zahl; ein geladener Volltreffer ist am Modell sichtbar.
- **Wiederholte Bedingung [FEST]:** Die Formulierung entscheidet. „Nach jedem Kill ist **der nächste Angriff** ein Volltreffer“ stapelt nicht: Bedingung erfüllt = Effekt tritt ein; doppelt erfüllt ≠ doppelter Effekt. „Angriffe **erhalten je Kill einen Volltreffer**“ stapelt als Ladungen: drei Kills mit einem Angriff → die nächsten drei Angriffe sind Volltreffer.
- Aktive Verstärkung mit SP: Der Einsatz ist kein Schaden, setzt aber die Verzögerung der Schildregeneration zurück.
- **Quellen für Volltreffer sind immer feste Regeln**, nie Zufall. Beispiele: nach jedem Kill, nach jedem Sprung, jeder dritte Angriff, oder eine Fähigkeit „der nächste Angriff ist ein Volltreffer“.
- **Alle Verstärkungen addieren sich** in einem Topf, auch allgemeine Schadensbuffs (Berserker, Warden-Bindung, Traits): Volltreffer + Feuer-Debuff = +120 %; zwei Volltreffer auf demselben Angriff = +200 %. Power bleibt ein eigener Faktor. **Kein Deckel** (vorerst).
- **Puls:** Löst eine Attackpuls-Fähigkeit „der nächste Angriff ist ein Volltreffer“ aus, ist der Puls damit verbraucht. Der folgende Volltreffer-Angriff zählt **ganz normal** für den Attackpuls.

**Overshield [FEST]:**
- Schildgabe über das Maximum hinaus wird Overshield, bis zu **+50 % der maximalen SP**. Keine Kopplung an das Leben.
- Overshield ist technisch normaler Schild.
- **Jeder ARC bringt SP mit** (mindestens 20 %), damit Schild-Buffer bei jedem ARC etwas bewirken.

**Schildregeneration [FEST]:**
- **Recovery** (EN: Shield Recovery) ist **ein** Wert für Wartezeit und Rate: ganze Zahl, höher = besser, Balanced = 100 (Logik wie Attackspeed, 5.7). **Verzögerung = 800 ÷ Recovery (s)**, **Rate = 3 % der max. SP × Recovery ÷ 100 je s**. Doppelte Recovery = halbe Wartezeit, doppelte Rate, halbe Zeit bis zum vollen Schild (≈ 4130 ÷ Recovery s aus leerem Schild). Konstanten sind Platzhalter.
  - Anzeige: „Recovery 200“; Detailansicht „Schild nach 21 s ohne Schaden wieder voll“. Buffs: `(Grundwert + fest) × (1 + Prozent)`.
- Recovery ist ein Wert **je ARC** (Richtwert 100; früher je Battleframe 65/100/200). Overshield regeneriert nicht.
- Jeder Schaden (auch Statusschaden) setzt die Verzögerung zurück.
- Zweck: Leben (HP) ist Substanz, Schild (SP) ist ein Puffer, der sich erholt. HP und SP sind zwei getrennte Systeme mit eigenen Schutzwerten (Rüstung / Shieldgate), eigener Versorgung (Reparatur / Schildgabe + Regeneration) und eigenen Builds.
- Belohnt Fokusfeuer und Schutz der Backline; Dauerdruck und Statusschaden kontern Schilde.

**Elemente [FEST: Einordnung]:**
- Ein Element ist **keine Schadensart**, sondern ein Zusatz an einer kinetischen oder Energiewaffe der einen Statuseffekt auslöst (z. B. kinetisch + Frost, Energie + Burnout).
- **Elementarbelastung [FEST]:** Eine Elementarwaffe hat einen **Elementarwert**, z. B. 20. Jeder **Treffer** legt so viel Belastung des Elements am Ziel an. Bei **100** wird der Status einmal ausgelöst; der Überschuss bleibt stehen (90 + 20 → Status ausgelöst, 10 bleiben). Ein sehr großer Wert kann in einem Treffer mehrfach auslösen.
  - **Ein Konto je Element und Ziel**, gemeinsam für alle Angreifer: Zwei Feuer-Angreifer füllen dasselbe Konto.
  - Mehr Treffer = mehr Belastung. Mörser, Flächenwaffen und Flächenfähigkeiten sind deshalb typische Elementarwaffen. Große Einzeltreffer (z. B. schwerer Sniper, Hackbeil-Brawler) passen eher zu Leitungsschaden.
  - **Besitz:** Ein Status gehört dem Angreifer, dessen Belastung die 100 erreicht hat (für dessen Verstärkungen und „bei Kill“-Effekte). Folge-Effekte (z. B. Folge-Blitze) gehören dem Besitzer des auslösenden Effekts.
  - Die Belastung wird **nicht angezeigt**. Man erkennt Elementartreffer an ihrer Färbung.
  - Bewusst kein „jeder N-te Treffer löst aus“, damit es sich nicht mit dem Volltreffer doppelt.
  - Nach 3 s ohne neue Belastung zerfällt sie zügig. Volltreffer und Verstärkungen erhöhen sie nicht. Höchstens ein Element je Waffe; Fähigkeiten nur mit eigenem Elementarwert.
- **Statusschaden** ist absolut (Faktor 1,0, keine Rüstung, kein Shieldgate), **kein Treffer** (lädt keinen Attack- oder Combatpuls) und trifft zuerst den Schild.
- **Skalierung [FEST]:** Elementare Statuseffekte haben eine **feste innere Skalierung**; sie skalieren nicht mit dem auslösenden Treffer. **Einzige Ausnahme: Leitungsschaden** skaliert mit dem Rohschaden des auslösenden Treffers, und zwar mit dessen Verstärkungen, aber **ohne Volltreffer**. (Beispiel: Ein Feuer-Volltreffer mit +20 % Feuer-Verstärkung löst Leitungsschaden aus → der Leitungsschaden rechnet mit +20 %, nicht mit +120 %.)
- Leitplanken: begrenzte Stapelung; eigener Prüfpunkt in der Power-Creep-Prüfung (Anteil am Gesamtschaden).
- **[ENTWURF]** Statuseffekte (Arbeitsliste, Wirkungen werden in der Klärungsliste, Block 6, besprochen):
  - **Burnout (Kabelbrand, Feuer) [ENTWURF: Werte]:** kleine, kurze, schnelle Ticks Statusschaden. **Zweck ist nicht Schaden, sondern das Verhindern von Regeneration:** jeder Tick setzt die Verzögerung der Schildregeneration zurück. **Stapelt nicht im Schaden**: jede weitere Auslösung **verlängert nur die Dauer**. Tick alle 250 ms, kleiner fester Wert; jede Auslösung +4 s, Restdauer höchstens 8 s. Zusätzlich machen **Feuer-Treffer** auf brennende Ziele **+20 % Schaden** (passive Verstärkung, nur für Treffer mit Element Feuer, nicht für die Ticks). Konter: Burst-Reparatur/-Schildgabe, Cleanse.
  - **Virus (Gift) [ENTWURF]:** der eigentliche Schadens-Status. Virus-Stapel sammeln sich an; ein **fester Timer** lässt sie platzen und **verbraucht** sie. Je mehr Stapel bis dahin, desto mehr Schaden: Wer schneller stapelt, macht mehr Schaden. Timer je Ziel ab dem ersten Stapel, alle 3 s; pro Platzen höchstens **5 Stapel**, der Rest wartet. Schaden je Stapel ist ein fester Wert.
  - **Frost (Kälte) [ENTWURF: Werte]:** Kontrolle, kein Schaden. Jede Auslösung legt einen Stapel an; jeder Stapel verlangsamt **Bewegung und Attackspeed** um 5 % und bremst auch den **Timepuls**. Jeder Stapel hält 4 s; eine neue Auslösung erneuert alle. Mit dem **6. Stapel** ist das Ziel **eingefroren** (1 s, wirkt wie Betäubung: handelt nicht, alle Pulse pausieren). Danach sind alle Stapel weg, und das Ziel ist **5 s immun gegen Einfrieren** (Stapel können sich in der Zeit wieder aufbauen und verlangsamen).
  - **Overload (Elektro) [ENTWURF: Werte]:** klassischer **Kettenblitz** (Statusschaden). Der Blitz springt auf weitere Gegner (Reihenfolge: Regel für springenden Schaden, 5.4) und macht **x % vom max. Leben** des jeweiligen Ziels (Platzhalter 3 %). Overload-Stapel sammeln sich am Ziel; ein Blitz **verbraucht die vorhandenen Stapel, höchstens 5**, der Schaden ist additiv (3 Stapel = 3 × x %). Je Ziel höchstens ein Blitz pro Sekunde; Stapel aus dieser Zeit gehen in den nächsten Blitz. 3 Sprünge, je 2 Felder, jedes Ziel einmal pro Kette, das Startziel wird mitgetroffen. Der Blitz legt bei jedem getroffenen Ziel **feste 20 Elektro-Belastung** an, **außer beim ARC, von dem er ausgeht** (ausdrückliche Ausnahme zur Regel, dass erzeugter Schaden nichts weiter auslöst). Löst das bei einem anderen ARC einen neuen Blitz aus, kann dieser zum ersten ARC zurückspringen und ihm erneut Schaden machen: Ein ARC kann **mehrfach als Ableiter** dienen, aber dank Abklingzeit nicht dauerhaft Blitze auslösen. Kettenreaktionen sind gewollt, aber begrenzt: **Sprünge × Ketten-Belastung bleibt immer unter 100** (auch mit Buffs), damit Ketten von selbst abklingen.
  - **Flooded (Wasser) [ENTWURF]:** das **Support-Element gegen Gegner**. Höchstens 5 Stapel (je 4 s); jeder Stapel senkt den **Waffenschaden** des Ziels um 5 % (negativer Eintrag im Topf der Verstärkungen, Summe nie unter −50 %). Bei 5 Stapeln erhält das Ziel 5 s lang **+20 % Elementarbelastung** für alle anderen Elemente.
  - **Terra (Erde) [FEST, 7.12.2026; Werte Platzhalter; in der Simulation umgesetzt]:** das **Burst-Element**. Jede Auslösung (100 Belastung) legt einen **Terra-Stapel** an (hält 4 s, jeder neue erneuert). Bei **3 Stapeln** kommt das **Beben**: einmaliger **Statusschaden von 8 % des max. Lebens**, der **immer direkt aufs Leben** geht (am Schild vorbei), plus **Erschütterung**: **[ENTWURF, 8.12.2026]** stößt das Ziel **½ Feld** vom Angreifer weg, der das Beben ausgelöst hat (Quelle für Kingx' Anspringen), und bricht **alles** ab, was gerade läuft (Ausholen, Strahl, Fähigkeits-Animation, Sprung/Mobilität). Danach ist das Ziel **5 s immun** (keine Terra-Belastung, kein Beben). Die Stapel werden verbraucht (Stapelart: Schwellen-Ereignis + Verbrauchen). Damit hat Terra **Pseudo-Kontrolle** (Abbruch) und als einziges Element einen **Burst**. **Kombo:** Eine Fähigkeit mit hohem eigenem Terra-Elementarwert (z. B. 300) legt alle Stapel auf einmal an und löst das Beben sofort aus.
    - Abgrenzung: **Virus** ist Schaden über Zeit im festen Takt (je schneller gestapelt, desto mehr); **Overload** verteilt Schaden in die Breite (Kette); **Terra** ist ein einzelner, planbarer Schlag am Schwellenwert. Frost bleibt allein die Kontrolle (Tempo, Einfrieren).
    - Die bisherige Idee (Element an einer Reparatur-Wirkung) ist **verworfen**, weil Reparatur nur aus Fähigkeiten und Passiven kommt.
    - Darstellung: Terra-Symbol mit Stapelzahl an der Lebensleiste, beim Beben „!“ und Aufblitzen des ARCs. **[FEST, 9.12.2026]** Terra trägt **Flares Waffenvariante**; weitere Träger offen, eigener Beben-Effekt.
  - **[OFFEN]** Ob es **Resonanz** (Wechselwirkungen) zwischen Elementen geben soll, z. B. Flooded + Frost. Wird noch überdacht.
  - **Elementar (6, Anzahl FEST):** Kabelbrand (**Burnout**, Feuer), **Frost** (Kälte), **Overload** (Elektro), Terra (Erde), Virus (Gift), **Flooded** (Wasser). Ausgelöst durch das Element einer Waffe.
  - **Nicht elementar [FEST]:** ausgelöst durch Passiven, Fähigkeiten oder Waffeneigenschaften. Werte sind Platzhalter; Standarddauer **4 s**, Abweichungen nur mit Grund.

| Status (EN) | Wirkung | Stapelart / Dauer |
|---|---|---|
| **Korrosion** (Corrosion) | −5 Rüstung je Stapel; zersetzt die **aktuelle** Rüstung, also auch gebuffte | Stapeln bis Deckel, **10 Stapel** (= −50); alle weg nach 4 s ohne neuen Stapel |
| **Gebrochen** (Broken) | Rüstung 0, Rüstungs-Buffs wirken nicht, Korrosion zerfällt währenddessen nicht. Entsteht durch eine Fähigkeit, wenn die Korrosion die Rüstung aufgebraucht hat, oder **[FEST, 7.12.2026]** wenn ein ARC **verschoben** wird (Ziehen, Stoßen) und dabei am **Zaun** oder **auf einem anderen ARC** landet. Verdrängen (Kollision) bricht nicht | Erneuern, **4 s**. Kam es von der Korrosion, **verbraucht es am Ende die Korrosions-Stapel** (Rhythmus: aufbauen → brechen → neu aufbauen). Von einer Fähigkeit: vorhandene Korrosion bleibt |
| **Verwundbar** (Vulnerable) **[FEST, 10.12.2026, Nutzer]** | **+10 % erlittener Schaden je Stapel**, additiv zu den Verstärkungen, für **jeden** Schaden (auch Statusschaden und Kernschmelze) | **Stapeln bis 5** (= +50 %), auch aus verschiedenen Quellen; ein Fähigkeitstreffer legt **1 Stapel** an, sofern nicht anders angegeben. **[ENTWURF]** Ein neuer Stapel erneuert alle auf **4 s** |
| **Leakage** (Leitungsschaden) | entspricht Blutung; einziger Statusschaden, der mit dem Treffer skaliert: gesamt **50 % des Rohschadens** des auslösenden Treffers (mit Verstärkungen, ohne Volltreffer), Tick alle **500 ms** | **3 s**. Neuer Leakage legt seinen Schaden in einen **gemeinsamen Vorrat** am Ziel und setzt die Dauer auf 3 s zurück; die Ticks zahlen den Vorrat gleichmäßig über die Restdauer aus. Kein Deckel. Kill: Besitzer der letzten Auslösung |
| **Instabil** (Unstable) | jeder Stapel reserviert 1 % der max. HP; sobald die Stapel das aktuelle Leben in Prozent erreichen (Gleichstand reicht), zerfällt der ARC sofort, unabhängig vom Schild. Geprüft bei jeder Änderung | Stapeln (Deckel ergibt sich: 100). Stapel bleiben **5 s** nach dem letzten neuen Stapel, danach geht **alle 3 s ein Stapel** weg |
| **EMP** | schaltet den Schild ab: beim Anlegen sofort Abzug von **50 % der max. SP oder 50 SP, je nachdem, was mehr ist** (Overshield zuerst). Danach **7 s Schild aus**: keine Schildregeneration, keine Schildgabe, keine Omnireparatur auf den Schild. Der Abzug ist **kein Schaden** (kein Verwundbar, kein Überlauf aufs Leben, kein Kill), setzt aber die Regenerations-Verzögerung zurück | Erneuern, **7 s**; erneutes Anlegen zieht erneut ab |
| **Reparaturblockade** (Repair Lock) | blockiert **Reparatur, Schildgabe und Omnireparatur**, **nicht** die Schildregeneration (EMP und Reparaturblockade bleiben getrennte Werkzeuge) | Erneuern, **4 s** |
| **Erschütterung** (Stagger) | **[FEST, 7.12.2026] Teil des Terra-Bebens** (kein eigener Status mehr): bricht alles ab, was gerade läuft (Ausholen, Strahl, Fähigkeits-Animation, Sprung); der Angriffsfortschritt fällt zurück | sofort; danach 5 s immun gegen das Beben |

- Verwundbar verstärkt bewusst auch die **Kernschmelze** und entscheidet so am Kampfende mit, wer überlebt (Endspiel-Hebel; in der Simulation beobachten).

### 5.5 Treffer, Stapel und Kontrolle [FEST]

**Treffer:**
- Kein Treffer sind: Kernschmelze, umgeleiteter Schaden (Bastion-Schutzwall), Statusschaden und jeder Schaden, den ein Effekt erzeugt (außer ausdrücklich angegeben, z. B. Overload legt Belastung an).
- Fähigkeiten erzeugen Treffer: jeder getroffene Gegner zählt. Das Element der Waffe tragen sie nur, wenn sie es ausdrücklich angeben.
- Ein Treffer, den der Schild ganz aufnimmt, zählt. Immunität: klären, sobald es sie gibt.

**Ablauf eines Treffers:**
- Zuerst Schaden mit dem **alten Zustand**, danach die Effekte (der Korrosions-Treffer profitiert nicht von seinem eigenen Stapel).
- **Momentaufnahme:** Alle Treffer eines Schritts sehen die Werte vom Schrittbeginn. Nur Schild und Leben werden der Reihe nach abgezogen.
- **Kill-Beteiligung [FEST, 11.12.2026, Nutzer; vorher ENTWURF 8.12.2026; Werte Platzhalter]:** Für Effekte „bei Kill-Beteiligung“ (z. B. Kingx' Sustain) gilt als beteiligt, wer (a) das Ziel in den **letzten 3 s** vor seinem Tod getroffen oder ihm einen Status angelegt hat (auch Verwundbar), **oder** (b) ihm im Kampf insgesamt mindestens **25 % seiner max. Integrität** (Leben + Schild) an Schaden zugefügt hat, egal wann. Statusschaden zählt für den Besitzer. Wer den Kill hat, ist immer beteiligt. Effekte „bei Kill“ bleiben beim Kill. (Werte Platzhalter.)
- **Puls-Effekte auf Gegner [FEST, 11.12.2026, Nutzer]:** Es gibt vier verschiedene Mechanismen, jeder wirkt anders:
  - **Festhalten** (Tendril): Puls **steht 3 s still**. Ein neuer Treffer setzt die Dauer wieder auf 3 s; stapelt nicht.
  - **Kurzschluss** (Saboto): Puls lädt **30 % langsamer**, solange die Reparaturblockade liegt.
  - **Verwelken** (Bloom): **nimmt einmalig 50 %** des Puls weg (aufgerundet).
  - **Puls-Störung** (Disruptor, Specialist, nicht im MVP): zieht Fortschritt ab.
  - **Zusammenspiel:** Steht der Puls still (Festhalten), hat Kurzschluss in dieser Zeit **keine Wirkung** (Stillstand schlägt Verlangsamen); danach wirkt Kurzschluss normal weiter. Verwelken wirkt **immer sofort**, auch während Festhalten.
- **Kill bei gleichzeitigen Treffern:** Landen im tödlichen Schritt mehrere Treffer, bekommen **alle** diese Angreifer den Kill. Die interne Reihenfolge beim Abziehen ist dann ohne Bedeutung.
- Tötender Treffer: Effekte auf den Angreifer lösen aus, Effekte auf das tote Ziel nicht. Überschussschaden verfällt; Prozentwerte rechnen vom Rohschaden.
- „Treffereffekte lösen doppelt aus“ (Assassinen-Variante): jeder Treffereffekt wird zweimal angewandt, und der Treffer legt doppelte Elementarbelastung an.
- Kein Faktor gegen viele Treffer (Salven, Fläche); Deckel und Werte reichen. Keine Auslösewahrscheinlichkeiten; seltene Effekte über „jeder N-te Treffer“.

**Stapelarten** – jeder Effekt hat genau eine als Datenfeld:
1. **Stapeln bis Deckel** (Korrosion, Verhärtung)
2. **Nur der stärkste wirkt** (Auren, Passiven; auch bei gleichem Typ aus verschiedenen Fraktionen)
3. **Erneuern** (neue Auslösung setzt die Dauer zurück)
4. **Verlängern mit Deckel** (Burnout)
5. **Verbrauchen** (ein Ereignis braucht Stapel auf: Virus, Overload)
- Optional: **Schwellen-Ereignis** bei N Stapeln (Frost friert ein, Flooded steigert die Belastung).
- Gleicher Effekt aus mehreren Quellen: **ein gemeinsamer Stapel am Ziel** mit gemeinsamem Deckel. Verschiedene Effekte stapeln immer (Verrechnung über den additiven Topf, 5.4).
- Zerfall je Effekt festgelegt; Standard: alles auf einmal nach Zeit ohne neue Stapel. Ein neuer Stapel erneuert die Dauer aller Stapel.
- Rüstungs-Debuffs addieren sich; `wirksame Rüstung = max(0, Rüstung − Debuffs − Durchdringung)`.

**Kontrolle:**
- Nach jeder harten Kontrolle (Betäubung, Einfrieren, Provokation) **5 s Immunität gegen dieselbe Art**. Keine abnehmende Wirkung.
- Neue Kontrolle während laufender: die längere Restdauer gewinnt, nichts addiert sich. Zwei Provokationen: die neuere gewinnt.
- **Verlangsamungen addieren sich**, Deckel **−50 %**.
- Betäubung pausiert Handlung und Pulse, nicht den Zerfall oder die Dauer anderer Effekte.

---

### 5.6 Kampfablauf

**Takt [FEST]:** Die Simulation rechnet in festen Schritten (20 pro Sekunde). Die Grafik zeichnet dazwischen flüssig. Alle Zeiten intern in ganzen Millisekunden.

**Gleichzeitigkeit [FEST]:** Alle ARCs entscheiden im selben Schritt; Schaden wird danach gemeinsam verrechnet. Zwei ARCs können sich gegenseitig ausschalten.

**Phasen eines Schritts [FEST]:** Bewegung → Angriffe auslösen → Einschläge (Schaden aus der Momentaufnahme) → Treffereffekte und Elementarbelastung → Stati (Ticks, Platzen, Kettenblitze) → Reparatur und Schildgabe → Tod prüfen (inkl. Instabil) → Zeiten fortschreiben.
- **Folge-Blitze** (Overload) starten erst im **nächsten** Schritt: keine Rekursion innerhalb eines Schritts, und die Kette ist sichtbar.
- Reparatur kommt vor der Todesprüfung: Ein Support kann im letzten Moment retten.
- **Rundung:** einmal pro Treffer am Ende, abrunden, mindestens 1 Schaden. **Deckel der Schadensreduktion:** 50 % (Platzhalter).

**Zielwahl [FEST]:**
- Grundregel (wenn der Typ nichts anderes vorgibt): nächster Gegner; bei Gleichstand der mit dem niedrigsten Leben in Prozent; danach feste Reihenfolge.
- Ein ARC **bleibt an seinem Ziel**, statt ständig zu wechseln.
- **Neubewertung bei Ereignissen:** Das Ziel wird neu gewählt, wenn das Ziel stirbt oder unerreichbar wird, wenn der ARC selbst verschoben wird (Push, Pull, Sprung, Teleport; **nicht** beim Verdrängen durch Kollision [FEST, 7.12.2026]), wenn eine Provokation endet oder wenn eine Typ- oder Waffenregel es verlangt (z. B. Stalker springt auf ein Ziel, das er erledigen kann, und bleibt dort). Er läuft nicht zu seinem alten Ziel zurück.

**Angriffsablauf [FEST]:** Schaden entsteht erst **beim Einschlag**, nicht beim Ausholen.
```
Ausholen (Vorlauf) ──► Auslösen ──► Zustellung (Flug / Aufbau / Schwung) ──► Einschlag = Schaden
```
- Jede Waffe hat ein **Angriffsprofil**: Vorlauf, Zustellart, Tempo bzw. Aufbauzeit.
- Die Einschlagszeit wird beim Auslösen fest berechnet; Fernkampfangriffe treffen immer. Stirbt das Ziel vorher, verpufft der Angriff (Überschussschaden ist verschwendet).
- **Salven und Mehrfachtreffer** sind möglich (z. B. drei kleine Stiche statt eines Angriffs).
- **Ziel stirbt während des Ausholens [FEST]:**
  - **Normaler Angriff:** bricht ab bzw. geht ins Leere; das Intervall läuft normal weiter.
  - **Fähigkeit:** bricht ab und wird **auf ein neues Ziel neu gewirkt**; der Puls bleibt voll.
  - **Bereits fliegende Projektile** fliegen weiter. Auf ein Ziel gerichtete verpuffen; auf eine Position gerichtete (z. B. Mörser) **explodieren trotzdem** am Zielort.
- **Schütze stirbt nach dem Auslösen [FEST]:** Einmal geschossen, trifft der Schuss. Bereits ausgelöste Angriffe (Projektile, Linienschüsse) schlagen normal ein, auch wenn der Schütze inzwischen zerstört ist.

**Zustellarten [ENTWURF]** – je eine eigene, angedeutete Optik:

| Fernkampf | Wirkung |
|---|---|
| **Bolzen** | schnell, gerade, nicht sofort |
| **Kugel** | sehr schnell, Mündungsfeuer und Schweif |
| **Laser** | fast sofort; statt Flugzeit eine kurze Aufbauzeit |
| **Mörser / Pfeil** | hoher Bogen, langsam; typisch für Flächenschaden |
| *weitere Kandidaten* | Rakete (zielsuchend, langsam), Strahl (dauerhaft, Schaden in Intervallen), Kette (springt über), Welle/Kegel |

| Nahkampf | Wirkung |
|---|---|
| **Stich** | schnell, einzelnes Ziel |
| **Schlag / Hieb** | wuchtig, einzelnes Ziel |
| **Drehung** | Fläche um den ARC |
| *weitere Kandidaten* | Stoß/Ramme, Haken/Greifen (Pull) |

**Kampfende [FEST]:**
- Sieg, wenn eine Seite ausgeschaltet ist.
- **Kernschmelze nur im Schiffskampf [FEST, 14.12.2026, Nutzer]:** Rudel- und Wellenkämpfe laufen **ohne** Kernschmelze. Festgefahrene Kämpfe enden dort nach einem **Zeitlimit von 240 s** (PH, im Wellenkampf je Welle) mit **„Das Rudel zieht sich zurück“**: kein Sieg, keine Niederlage, keine Beute, das Schiff bleibt stehen, das Rudel bleibt auf der Karte, der Verschleiß der eigenen ARCs bleibt. Die letzten 30 s zeigt die Uhr „Rückzug in N s“. Tutorial und Simulator richten sich nach dem Kampftyp bzw. bleiben einstellbar. Bisher galt die Kernschmelze in jedem Kampf.
- **Ab Zeit X** beginnt die **Kernschmelze** (Meltdown, Lore offen): absoluter Schaden in **Prozent des maximalen Lebens**, der pro Schritt langsam steigt. Tanks können nicht endlos durchhalten; der **gesündeste ARC überlebt**.
- **Kämpfe mit Ziel (Objective):** Nach **5 Minuten** ist das Ziel erreicht oder nicht erreicht.
- Gleichstand (beide Seiten fallen im selben Schritt): zählt gegen den Spieler; bei Stützpunkten gewinnt der Verteidiger.
- Die Kernschmelze beginnt nach **120 s** (vorher 90 s). **Balancing-Regel:** Kämpfe sollen vorher entschieden sein. Enden sie auch bei einem Beginn von 240 s noch oft erst durch die Kernschmelze, stimmt im Balancing etwas nicht (Prüfung im Balancing-Werkzeug, Tech-Doc 4).
- Er trifft **SP und Leben gleichzeitig** (jeweils in Prozent des eigenen Maximums). Der Schild schützt also nicht davor. Leben auf 0 = ausgeschaltet.
- **[OFFEN]** Lore; Steigerungskurve; Ziele der Objective-Kämpfe.
- Optional: doppelte Kampfgeschwindigkeit.

**Operator-Eingaben [FEST]:** werden auf den Schritt genau gespeichert. Replay = Seed + beide Aufstellungen + Eingaben.

### 5.7 Anzeige von Werten [FEST]

**Kommas sind der Feind.** Alle Werte für Spieler werden als **ganze Zahlen** angezeigt, die man sofort richtig versteht:
- „Rüstung 20“ statt „20 %“ (bedeutet 20 % Reduktion), ebenso Shieldgate.
- **Attackspeed = Angriffe pro 100 Sekunden.** **100 = ein Angriff pro Sekunde.** Höher = schneller; der Wert ist linear (200 = doppelt so oft wie 100).
  - Zeit zwischen zwei Angriffen = 100 ÷ Attackspeed (s).
  - Richtwerte (Platzhalter): Sniper 30 · Artillery 35 · Tank 50 · Berserker 80 · Flankierer 120 · Stalker 150. **Obergrenze 300** (Animationen).
  - **Buffs fest oder prozentual:** feste Buffs („+20 Attackspeed“) wirken stark auf langsame ARCs, Prozent-Buffs („+20 %“) auf alle gleich. Reihenfolge: `(Grundwert + fest) × (1 + Prozent)`.
  - Attackspeed beschleunigt über Hit- und Combatpuls auch die Fähigkeiten (Timepuls nicht).
  - Anzeige: „Attackspeed 50“, mit Buff „50 → 70 (+20)“; in der Detailansicht zusätzlich „ein Angriff alle 2,0 s“. Intern exakt, angezeigt als ganze Zahl.
- Dieselbe Logik (Rate, ganze Zahl, höher = besser, feste und prozentuale Buffs) ist das Vorbild für weitere Tempo-Werte (z. B. Bewegungstempo). **[OFFEN]** im Einzelnen.
- Intern wird in Millisekunden und Promille gerechnet.

---

## 6. Klassen und Typen

**4 Klassen [FEST].** Klassen dienen vor allem der **Orientierung des Spielers**: Sie machen die grobe Rolle sofort zuordenbar („ein Frontliner gehört nach vorn, ein DPS macht Schaden, ein Support ist allein nie stark“). Setups dürfen das später aufbrechen (z. B. ein Squad, das um einen schadensstarken Support gebaut ist).

| Klasse (EN) | Rolle |
|---|---|
| **Frontliner** | vorn stehen, Schaden abfangen, binden, Nahkampfdruck (früher Tank + Brawler) |
| **DPS** | Schaden austeilen, egal ob kinetisch oder Energie (früher Ranged + Mage); die Schadensart kommt von der Waffe |
| **Support** | keine Schadensausteiler: halten die Frontliner aufrecht oder verstärken die DPS (früher Sustainer + Amplifier) |
| **Specialist** | ARCs mit **Sonderregeln**, auf die man besonders achten muss (Definition unten) |

- **Optik und Lesbarkeit hängen am Typ**, nicht an der Klasse (Körperbau, Rolle des Typs). Ein Energie-DPS wie der Conduit bekommt eine passende Optik über seinen Typ.
- **Klassen-Grundwerte sind eine Vorschlagsschablone** fürs Balancing, keine festen Werte: Wer einem Typ mehr Integrität gibt als die Schablone, gleicht das an anderer Stelle aus (weniger Schaden, Attackspeed oder Tempo).

**Klassen-Schablonen [FEST: bewusst unscharf, nur grobe Richtlinie]** (Balanced; Schaden = Rohschaden pro Sekunde; Tempo 100 = 1 Feld/s; Reichweite kommt von der Waffe):

| Klasse | Integrität | Schaden | Tempo | Rüstung |
|---|---|---|---|---|
| **Frontliner** | 2500 | 10 | 100 | 35 |
| **DPS** | 1000 | 50 | 120 | 10 |
| **Support** | 1750 | 30 (+ Wirkung aus Fähigkeit/Passive) | 120 | 20 |
| **Specialist** | keine Schablone; Vergleich mit der nächstliegenden Klasse | | | |

- **Reichweiten-Richtwerte [FEST, 6.12.2026]:** Fernkampf-Supports ca. **3** Felder (später ggf. Nahkampfwaffen), Energie-DPS/„Mages“ ca. **5**, Sniper-artige Langstrecke ca. **7**. Gleiche Abstände sind nicht verboten; der Rest wird über die Waffen gebalanct.
- **Ausweichen bei Gefahr [FEST, 6.12.2026; Werte PH]:** Fernkämpfer mit „bleibt auf maximaler Reichweite“ laufen **nicht** ständig zurück. Sie weichen nur aus, wenn ein Gegner, der sie als Ziel hat, auf **2 Felder** heran ist, mit **halbem Tempo** und nur so weit, wie ihr eigenes Ziel in Reichweite bleibt (sie lassen sich nicht beliebig zurückdrängen).
- **Maßstab [FEST]:** Die ARCs sollen Zeit haben, sich zu prügeln und ihre Fähigkeiten mehrmals zu zünden. Richtwert: Ein DPS hält gegen einen gleichwertigen DPS ca. **20 s**, ein Frontliner gegen einen DPS deutlich länger.
- **Treffergröße:** Ein einzelner Treffer soll nicht unter ca. **20 Schaden** liegen, damit Prozent-Effekte (−5 %, +20 %) trotz Rundung pro Treffer genau bleiben. Schnelle Waffen bekommen deshalb eher mehr Treffer pro Angriff als winzige Einzeltreffer.

~~Typische Spannweite der Battleframes~~ **[VERWORFEN, 10.12.2026, Nutzer]** (Heavy ↔ Assault, Richtwert): Frontliner Integrität ×1,2 ↔ ×0,85, Power gleich, Tempo −15 % ↔ +20 % · DPS Integrität ×1,25 ↔ ×0,8, Power ×0,85 ↔ ×1,2, Tempo ±10 % · Support Integrität ×1,2 ↔ ×0,85, Power ×0,9 ↔ ×1,2, Tempo ±10 %.
- ~~**Jeder Typ hat seine eigenen drei Battleframes**~~ **[VERWORFEN, 10.12.2026, Nutzer]** (Heavy / Balanced / Assault) mit eigenen Werten; der Schwerpunkt der Battleframes hängt von der Klasse ab (siehe 4.1). Gleicher Typ in anderen Fraktionen: nicht zwingend gleiche Werte, aber gleiche Rollen der Battleframes.

**Specialist [FEST]:** ARCs, die nicht in eine klassische Rolle fallen oder eine Sonderregel haben, z. B.:
- ~~Battleframes mit Sonderregeln~~ (**[VERWORFEN, 10.12.2026, Nutzer]**; **Morpher** wechselt seine Spielweise jetzt über die **Waffenvariante**, 11.12.2026), bis hin zu drei völlig verschiedenen Rollen (Idee „Morpher“, Arbeitsname: Heavy mit extrem viel Integrität und Shieldgate aus der eigenen Waffenfähigkeit, Assault mit kaum Integrität, aber viel Beweglichkeit und Schaden).
- **Mechaniken, die ein bestimmtes Setup brauchen**, auch wenn die Rolle eigentlich klar ist (Idee: ein ARC, der seinen eigenen Schild verbraucht, um seinen Schaden zu verstärken; ohne externen Shielder schadet er sich vor allem selbst).
- Kontrolle und Puls-Manipulation, die in kein anderes Raster passen.

**[ENTWURF]** Zuordnung der Typen zu den Klassen (siehe Klärungsliste 14.5). Die Abschnitte unten sind danach sortiert.

Jeder Typ braucht: Identität, **eine** Passive, Verhaltensmodifikator, Stärke, **Schwäche**, Konter, sichtbares Merkmal.

**Kein ARC ist allein nutzlos [FEST].** Auch als letzter Überlebender muss jeder ARC etwas bewirken.
- Es gibt **keinen klassischen Healer**. Supports füllen eine **etablierte Kampfrolle** aus (Frontline oder Backline, Nah- oder Fernkampf) mit passenden Waffen und passendem Verhalten, nur nicht als reine Schadensausteiler: Ihre Fähigkeit und Passive zielen vor allem darauf, Verbündete zu reparieren, zu schilden oder zu buffen. Ein Fernkampf-Support steht in der Backline wie ein Fernkampf-DPS, ein Frontline-Support kämpft eher im Nahkampf. Ohne sie geht es, mit ihnen entsteht mehr Synergie.
- Sie wirken **auch auf sich selbst**: Ein Medic repariert sich, wenn er selbst das passende Ziel ist; ein verstärkender Support bufft sich mit.
- Grundschaden (Balancing-Richtwert): verstärkende Supports (früher Amplifier) etwas mehr als erhaltende (früher Sustainer). Passiven und Fähigkeiten von Verstärkern, Medics und Shieldern synergieren unterschiedlich.

### Frontliner

*Früher Tank:*

| Typ | Passive | Verhalten | Stärke | Schwäche |
|---|---|---|---|---|
| **Bastion** | *Schutzwall:* 25 % des Schadens an Verbündeten im Radius gehen auf ihn | stellt sich zwischen Gegner und Backline | schützt Backline gegen Fokusfeuer | Flächenschaden trifft ihn doppelt |
| **Warden** | *Bindung:* der nächste ARC bei der Aufstellung erhält +20 % Schaden auf Ziele, die den Warden angreifen. (Die Provokation liegt auf der Waffe.) | sucht bevorzugt den gefährlichsten Nahkämpfer, sonst den gefährlichsten Gegner | fängt Dives ab, Kombo mit Partner | schwach gegen Fernkampf-Squads |
| **Bulwark** | *Verhärtung:* +3 % Schadensreduktion je Treffer, max. 45 %, zerfällt nach 2 s ohne Treffer | hält Position, weicht nie | gegen viele kleine Treffer | große Einzeltreffer, Ripper |

„Nächster ARC“ (Warden) = geringster Abstand bei der Aufstellung; bei Gleichstand der weiter vorne. **[OFFEN]** endgültig mit dem Aufstellungssystem.

*Früher Brawler* (Stalker → DPS):

| Typ | Passive | Verhalten | Stärke | Schwäche |
|---|---|---|---|---|
| **Berserker** | *Blutrausch:* bis +60 % Schaden/Angriffstempo bei sinkendem Leben | nächstes Ziel, weicht nie | lange Kämpfe; Synergie mit Sustainern | Burst, Betäubung |
| **Ripper** | *Zerfetzen:* jeder Treffer gibt einen Stapel **Korrosion** (−5 Rüstung je Stapel, gilt für alle Angreifer); bei Rüstung 0 ist das Ziel **Gebrochen** | Ziel mit der meisten Rüstung | gegen Tanks/Heavy | gegen Assault |

### DPS

*Früher Ranged (+ Stalker):*

| Typ | Passive | Verhalten | Stärke | Schwäche |
|---|---|---|---|---|
| **Stalker** | *Sprung:* springt zu Kampfbeginn auf das schwächste Backline-Ziel; der erste Angriff nach dem Sprung ist ein Volltreffer | Ziele mit wenig max. Leben | tötet Backline | danach isoliert; Warden/Bastion |
| **Sniper** | *Zielerfassung:* erster Schuss auf ein neues Ziel ist ein Volltreffer, durchdringend | Support > Specialist > DPS | schaltet Schlüsseleinheiten aus | langsam; Schilde schlucken den ersten Schuss; Stalker |
| **Flankierer** | *Flankenfeuer:* +X % Schaden auf Ziele, die gerade einen anderen ARC angreifen | positioniert sich seitlich | bestraft gebundene Gegner | **[OFFEN]** Schwäche schärfen |
| **Artillery** | *Flächenbeschuss:* Flächenschaden; im Nahbereich −40 % Schaden (kann aber **immer** angreifen) | dichteste Gegnergruppe | stark gegen Gruppen, wertvoll bei 10v10 | Brawler im Nahbereich |

*Früher Mage* (Conduit, Lancer → DPS; Disruptor, Gravitor, Kryostat, Resonator → Specialist):

| Typ | Passive | Stärke | Schwäche |
|---|---|---|---|
| **Conduit** | *Leitung:* Fähigkeit springt über, +1 Sprung je Gegner mit Statuseffekt | gegen viele Einheiten; Synergie mit Elementen | wenige starke Einheiten, Bulwark |
| **Lancer** | *Bündelung:* trifft ein Angriff mehrere Gegner, +10 % je weiterem Ziel (max. +40 %); der Linienangriff liegt an der Waffe | längliche Arenen, Gruppen | verteilte Aufstellungen, runde Arenen |
| **Heliostat** | *Aufheizen:* je Sekunde ununterbrochen auf demselben Ziel +5 % Schaden (max. +40 %); weg bei Zielwechsel. Gegenstück zum Sniper (Dranbleiben statt erster Schuss) | Ziele mit viel Integrität, lange Duelle | alles, was den Zielwechsel erzwingt: Provokation, Umleiten (Bastion), sterbende Ziele |
| **Disruptor** | *Puls-Störung:* Attackpuls −1 / Timepuls +X s / Combatpuls −X | universeller Fähigkeiten-Konter | wenig Schaden |
| **Gravitor** | zieht Gegner zusammen | Kombo mit Artillery/Conduit | **[OFFEN]** |
| **Kryostat** | Zonen mit Verlangsamung | Kontrolle von Räumen | **[OFFEN]** |
| **Resonator** | *Resonanz:* jede verbündete Waffenfähigkeit lädt seinen Puls (Attackpuls +1 Segment / Timepuls −X s / Combatpuls +X) | Fähigkeiten-Squads; funktioniert mit jedem Puls-Typ | Autoangriff-Squads; Disruptor doppelt |

**[OFFEN]** Auswahl dieser Typen (zu viele Kandidaten; Resonator ist Konzept, nicht MVP). Die Specialist-Abgrenzung wird dabei geschärft.

### Support

**Zusammenfassung [FEST, 9.12.2026, Nutzer; Passiven und Namen OFFEN]:** Die Supports werden auf **zwei Typen** zusammengefasst: alle **erhaltenden** (Medic, Shielder → eine gemeinsame Typ-Passive) und alle **verstärkenden** (Tempo, Pulsar → eine gemeinsame Typ-Passive). Was sie unterscheidet (Reparatur ↔ Schild, Attackspeed ↔ Puls), liegt künftig an ARC-Passive und Waffen. Recycler und Breaker bleiben vorerst außen vor. Die Tabellen unten sind der Stand davor.

**Typ Sustainer [FEST, 9.12.2026, Nutzer; Werte Platzhalter]** (erhaltend; Chlora, Trombus) – Typ-Passive **Feldversorgung:** Statt Gegner anzugreifen, kann ein Sustainer mit seinen Angriffen Verbündete um die **Hälfte des Schadens** reparieren.
- **Wann:** Er heilt, wenn ein Verbündeter in Waffenreichweite mindestens so viel Leben verloren hat, wie der Heilschuss bringt (bei mehreren: geringste Integrität in %); sonst greift er Gegner an.
- **Wie viel:** halber **Rohschaden** der Waffe × Power, **ohne** Verstärkungen (Blutrausch, Lastverteilung, Volltreffer …).
- **Die Schadensart der Waffe entscheidet, was ankommt [FEST, 10.12.2026, Nutzer]:** **kinetisch → Reparatur** (Leben), **Energie → Schildgabe** (Schild; Überschuss wird Overshield). Keine Sonderregel je ARC nötig.
  - **[ENTWURF] Wann bei Energie:** Einem Verbündeten in Reichweite fehlt mindestens so viel **Schild** (bis zum Maximum), wie der Heilschuss bringt.
  - **Chlora** bekommt eine **kinetische Waffe** (repariert Leben) [FEST, 10.12.2026, Nutzer; Details beim Durchgang von Chlora]. Der Name Photonenpistole geht an Trombus.
- **Heilschüsse** tragen nichts mit: kein Element, keine Treffereffekte, keine Belastung; nur Reparatur bzw. Schildgabe.
- **Puls:** Ein Heilschuss zählt als Angriff (Attackpuls) bzw. als eigener Treffer (Combatpuls).
- ARC-Passiven: Trombus *Schild nach Bedarf*, Chlora *Dreiblatt* (jede dritte Fähigkeit doppelt) (10.12.2026). Ideen Triage, Überschuss, Nachsorge nicht vergeben.

**Typ Enhancer [FEST, 10.12.2026, Nutzer; Werte Platzhalter]** (verstärkend; Rotor, Bloom) – Typ-Passive **Teamgeist:** Buffs, die ein Enhancer **anderen** gibt, erhält er zu **50 %** auch selbst.
- Gibt er sich den Buff ohnehin selbst (z. B. Aura oder Fähigkeit, die ihn einschließt), **stapelt** sich der Anteil darauf: +30 % Attackspeed für andere und sich → er selbst erhält insgesamt **+45 %**.
- Skaliert wie der Buff selbst mit Power; die Deckel (z. B. Attackspeed 300) gelten.
- **Rotor, Bloom [FEST, 10.12.2026]:** Ihre bisherigen Typ-Passiven werden ihre **ARC-Passiven** (Rotor: Aura +Attackspeed; Bloom: periodische Puls-Ladung).
- Buffed er mehrere Verbündete mit demselben Buff, erhält er die 50 % **nur einmal**, nicht je Verbündetem [FEST, 10.12.2026].

**Typ Suppressor [FEST, 11.12.2026, Nutzer; früherer Arbeitsname „Debuffer“; Werte Platzhalter]** (schwächend; **Saboto**, **Distolio**) – dritter Support-Typ, Gegengewicht zu den starken Sustainern. Typ-Passive **Nachwirkung:** **Stirbt** ein Gegner, der einen Debuff dieses ARCs trägt, **springt der Debuff mit halber Restdauer** auf den nächsten Gegner über (nur beim Tod, nicht beim normalen Ablaufen). **Es springen alle Debuffs, die ein Suppressor angelegt hat** (11.12.2026, Nutzer); Debuffs von ARCs anderer Typen (z. B. Verwundbar von Rotor, Reparaturblockade von Bloom) springen **nicht**.
- ~~[OFFEN] Bei mehreren Debuffs am sterbenden Ziel: springen alle über?~~ Geklärt (11.12.2026): alle von Suppressoren angelegten Debuffs springen. „Nächster Gegner“ = vom sterbenden Ziel aus gesehen.
- **Buffs entfernen [FEST, 11.12.2026, Nutzer]** (neue Mechanik, bisher nur Distolios Mehltau): entfernt **einmalig alle zeitlich begrenzten Buffs** der getroffenen Gegner (z. B. +Power aus Pulsieren, +Lauftempo aus Funkenschirm). **Nicht** entfernt werden dauerhafte Effekte: Auren, ARC- und Typ-Passiven (z. B. Rotors Attackspeed-Aura) sowie Schild (Schild ist kein Buff).
- Höchstens **2 neue ARCs** (Feature-Freeze), je einer pro Fraktion, beide im Vertical Slice fangbar.

*Früher Sustainer:*

| Typ | Passive | Schwäche |
|---|---|---|
| **Medic** | repariert periodisch den Verbündeten mit dem niedrigsten Leben in %; Überschuss wird kleiner Schild | Burst, Reparaturblockade |
| **Shielder** | gibt der Frontlinie periodisch Schilde | Schildbrecher |
| **Recycler** | *später, nicht MVP:* recycelt gefallene ARCs zu einer Drohne | – |

*Früher Amplifier:*

| Typ | Passive | Schwäche |
|---|---|---|
| **Tempo** | Aura: +Angriffstempo (stark mit Hit-/Combatpuls) | Verbündete müssen dicht stehen → Artillery/Conduit |
| **Pulsar** | lädt regelmäßig den Puls von Verbündeten in seiner Nähe (sich selbst eingeschlossen); Gegenstück zum Disruptor | Disruptor, Squads mit wenigen Fähigkeiten, Flächenschaden (Squad muss dicht stehen) |
| **Breaker** | Debuffs: Rüstung runter, Anfälligkeit für Statuseffekte | **[OFFEN]** |

Reparaturverstärker und Debuffs gehören zu den verstärkenden Supports oder kommen über Statuseffekte.

### Konter-Netz [ENTWURF]
```
Stalker ──► Backline            Warden / Bastion ──► Stalker
Fernkampf-Squads ──► Warden     Sniper ──► Support / Specialist
Artillery / Conduit ──► dichte Squads (Tempo)
Ripper ──► Bulwark / Heavy      Bulwark ──► viele kleine Treffer
Disruptor ──► Fähigkeiten-Squads / Resonator
Schildbrecher ──► Shielder / Assault
```
Regel: Jeder Typ hat mindestens einen Konter und kontert mindestens einen anderen.

### Bewusst nicht (vorerst)
- **Beschwörungen** neuer Einheiten – widersprechen der Lesbarkeit.
- **Wiederbelebung** – wenn überhaupt, stark gedeckelt, nicht im MVP.

---

## 7. Fraktionen und Traits

### 7.1 Fraktionen [FEST]

Eine Fraktion hat doppelte Tiefe: ihre **Schiffe und Areale** als Gegner und ihre **ARCs** als Gegner und Sammelobjekte. ARCs einer Fraktion bekommt man, indem man in ihren Arealen kämpft.

| Fraktion | Stimmung / Areale | Spielweise | Schaden | Typische Lücke |
|---|---|---|---|---|
| **Factory 10** („Ten“) | Fabrik | Startfraktion des Spielers | **kinetisch** [FEST, 9.12.2026] | – |
| **Solaris** | Sonne, Pflanzen, Oase in der Wüste | Teamwork, Schilde | eher Energie | wenige Nahkampf-Frontliner |
| **Ferronova** | Vulkan, Schrott | Rüstung, Durchhalten, Druck | eher kinetisch | wenige Supports |
| **Iskaria** | Schnee, Eis | Kontrolle, Statuseffekte | Elemente | wenige Tanks (Frontliner) |

Fraktionen dürfen den Schadensschwerpunkt ihrer Klassen brechen (z. B. Solaris-Sniper mit Energiewaffe = Schildbrecher).
Ziel: ca. 7–8 ARCs je Fraktion. Weniger zu Beginn ist okay, solange das erste Areal spielbar ist. Weitere Fraktionen sind später möglich, ohne das Kampfsystem zu ändern.

### 7.2 Traits [FEST]

- Fraktions-Traits **verändern Verhalten**, nicht nur Werte.
- Sie **skalieren mit der Anzahl** der Fraktionsmitglieder, **mit Obergrenze** (z. B. 5). So funktionieren sie bei 5v5 wie bei 10v10, und gemischte Squads (3-3-4, 5-5) bleiben konkurrenzfähig.
- **Stufen [FEST, 13.12.2026, Nutzer]:** Ein Trait wirkt **ab 2** Mitgliedern, **stärker bei 3**, nächste und höchste Stufe **ab 5** (keine Wirkung bei 1).
- **Platzieren und Arena im Rudelkampf [FEST, 13.12.2026, Nutzer]:** Arena **16 Felder**. Man setzt die eigenen ARCs **überall** in der Arena (kein „meine Seite“); **nichts ist vorplatziert**, und ein gesetzter ARC bleibt stehen (**nicht umsetzbar**). Wilde Rudel stehen mal quer übers Feld verteilt, mal zusammen in einer Ecke, mal rundum → „wo setze ich wen?“. **Freies Setzen [FEST, 13.12.2026]:** kein Raster; jeder gesetzte ARC **reserviert seinen Platz** (Kollisionskreis), andere können dort nicht gesetzt werden. **Abstand zu Gegnern [FEST, 14.12.2026, Nutzer]:** auch Gegner reservieren **nur ihren Kollisionsplatz**; man darf einen ARC direkt neben eine Drohne setzen *(bisher mindestens 3 Felder Abstand)*. Gilt für jedes freie Setzen (Rudel-, Wellen-, Schiffskampf).
- **Kampfformen dahinter [FEST, 13.12.2026, Nutzer]:** **Rudelkampf** = **3 eigene ARCs** gegen ein Rudel aus **1–2 ARCs und 3–5 Drohnen** (Drohnen verschiedener Art); **Schiffskampf** **5 gegen 5**, symmetrisch ARCs gegen ARCs. *(Ersetzt „Kampfgröße = Rudelgröße“; Details mit dem Modul Drohnen.)* Zweck: Taktik bei der Aufstellung für Schiffskämpfe.
- **Schiffskampf [FEST, 14.12.2026, Nutzer; Zahlen PH]:**
  - **Wo:** als **Kern-Herausforderung Sonnenfeld** (Harpunier) und als **Patrouille**: Piratenschiffe (Schrottkutter) kreuzen in der **Tiefe** von Wurzelhain und Sonnenfeld.
  - **Abdrehen:** vor dem Kontakt mit einer Patrouille kommt eine **Abfrage**: „Kampf“ (zeigt die 5 gegnerischen ARCs) oder „Abdrehen“; Abdrehen kostet **10 % des Naniten-Vorrats** (PH), danach lässt das Schiff einen kurz in Ruhe. Die Kern-Herausforderung startet man selbst.
  - **Setzen:** 5 gegen 5, **abwechselnd und sichtbar**, der Gegner beginnt; Arena **16 Felder rund** wie im Rudelkampf, freies Setzen ohne Seiten; die gegnerische KI setzt nach einer einfachen Regel.
  - **Gegner:** gemischt **F10 + Solaris**, volle Stärke (kein Verschleiß), Traits auf beiden Seiten, Aufgebot fest aus dem Seed; der Harpunier ist stärker (z. B. 3 Solaris + 2 F10). **Keine gegnerische Operator-Fähigkeit.**
  - **Kernschmelze an** (einzige Kampfform mit Kernschmelze).
  - **Im Spiel (14.12.2026, `src/meta/ship-fight.ts`):** Patrouille = 1 Schrottkutter je Areal (Wurzelhain, Sonnenfeld) statt eines streifenden Rudels in der Tiefe; Aufgebot Harpunier fest 3 Solaris + 2 F10, Schrottkutter 1–4 Solaris, Rest F10 (verschiedene ARCs, Signaturwaffe); KI setzt Frontliner zuerst dicht vor den nächsten eigenen ARC, die übrigen auf etwa ihre Reichweite und nah bei der eigenen Gruppe. Beute je ARC 6 Schrott + 3 Bauteile × Zone × 2, Deluxe-Cache 25 %, Harpunier sonst großer Cache. Alles PH.
  - **Ausgang:** Sieg = viel Beute (Schrott, Teile), Chance auf Deluxe-Cache, beim Harpunier Energiekern frei. Niederlage = das eigene Schiff dreht ab, der Verschleiß bleibt, das gegnerische Schiff bleibt. **Kein Fang**; der Kampf zählt für die Rebond-Abklingzeit doppelt.
- **Geklärt 14.12.2026 (Nutzer):**
  - **Wo:** Traits hat der **eigene Squad in jedem Kampf** (Rudel-, Wellen-, Schiffskampf), gegnerische Mutterschiffe auch; **wilde Rudel nie**. Im Rudelkampf (3 eigene ARCs) sind also Stufe 2 und 3 erreichbar.
  - **4 Mitglieder = wie 3.** Je Stufe steigt die **Zahl**, und höhere Stufen bringen zusätzlich **Verhalten**.
  - Alle Zahlen (X) sind **Platzhalter**; die Werte legt der Nutzer beim Balancing fest.
- Alle Traits im Squad sind gleichzeitig aktiv.
- Für Traits zählen nur **verschiedene** ARCs (jeder ARC ist ohnehin nur einmal im Squad, siehe 7.3).

**Solaris – „Solaris Unite“ [FEST, 14.12.2026, Nutzer; Zahlen PH]:**
- **Stufe 2:** Der Solaris-ARC mit dem wenigsten Leben erhält zu Kampfbeginn einen **Schild**.
- **Stufe 3 (und 4):** größerer Schild.
- **Stufe 5:** Der Schild geht an die **zwei** schwächsten Solaris-ARCs.
- **Gleichstand:** der ARC, der weiter hinten steht (weiter weg vom Gegner), sonst der mit der kleineren ID (deterministisch).

**Factory 10 – zwei Effekte [FEST, 14.12.2026, Nutzer; Zahlen PH]:**
- *Adapter* (immer aktiv): Jeder F10-ARC zählt als **½ Mitglied** für den stärksten anderen Fraktions-Trait im Squad, **abgerundet** (z. B. 3 Solaris + 2 F10 = 3 + 1 = 4 → Solaris-Stufe wie 3).
- *Serienfertigung* (Stufen nach Zahl der F10-ARCs): **Stufe 2** +X % Grundwerte (Integrität, Schaden) für alle F10-ARCs, **Stufe 3 (und 4)** +2X %, **Stufe 5** +3X % und zusätzlich: **fällt ein F10-ARC aus, bekommen die übrigen F10-ARCs kurz Reparatur** (Ersatzteile). → Ein reines F10-Squad hat einen einfachen, spürbaren Bonus; in gemischten Squads ist F10 Lückenfüller.

**[OFFEN]** Traits von Ferronova und Iskaria; Wert für X; Obergrenze.

### 7.3 Doppelbesetzung [FEST]

- **Jeder ARC darf nur einmal im Squad sein**; man besitzt jeden ARC ohnehin nur einmal (3.2, 11.12.2026).
- Gibt es denselben Typ in verschiedenen Fraktionen, darf man **von jeder Fraktion einen** mitnehmen (z. B. Solaris-Ripper und Ferronova-Ripper).
- Traits zählen nur verschiedene ARCs.
- Die Stapelregeln (5.5) verhindern Ausreißer. Wenn die Balancing-Simulation trotzdem dominante Stacks findet, wird nachgeschärft.

---

## 8. Anti-Power-Creep [FEST]

**Regeln:**
1. Neue ARCs sind **Seitwärtsschritte**: anders, nie in allem besser.
2. Jeder ARC hat eine **dokumentierte Schwäche und einen Konter** – ohne beides kein Release.
3. **Gleiches Wertebudget** auf gleichem Level / gleicher Ascension-Stufe. Starke Passive kostet Grundwerte.

**Automatisierter Test** (läuft bei jeder Änderung an den Spieldaten):
- **Dominanzprüfung:** Kein ARC darf einen anderen seiner Klasse in *allen* Testszenarien schlagen oder gleichziehen.
- **Ausreißerprüfung:** Kein ARC darf mit seiner Siegquote zu weit vom Durchschnitt abweichen.
- **Statusschaden-Prüfung:** Der Anteil des Statusschadens am Gesamtschaden eines ARCs wird überwacht.
- Grundlage: tausende headless Simulationen (Standard-Squads × Gegner-Squads).

---

## 9. Lesbarkeit [FEST]

Die Optik zeigt, **was im Kampf zählt**, nicht die Datenkategorie.

| Eigenschaft | Darstellung |
|---|---|
| Masse (Leben + Rüstung) | **Größe** (dicker Bulwark = groß; ein fähigkeitslastiger ARC mit viel Leben = dicke, glockenförmige Schwebeeinheit) |
| Spielweise | **Formsprache**: kantig/schwer = defensiv, spitz/schlank = offensiv, rund/schwebend = fähigkeitslastig |
| Typ | **Körperbau** (z. B. Sniper kniend wie ein Heckenschütze, Artillery mit Spinnenbeinen) + Aufbau an Kopf/Schultern |
| ~~Battleframe~~ | **[VERWORFEN, 10.12.2026, Nutzer]** Oberfläche = **Material der Fraktion** (Factory 10 Legierung/Stahl, Solaris Holz/Pflanze) |
| Waffe | sichtbares **Waffenmodul** an einem festen Anbaupunkt (Hand, Unterarm, Schulter, beide Hände) + Form/Farbe des Projektils. **[FEST]** Waffenvarianten müssen optisch klar unterscheidbar sein. **[ENTWURF]** gleicher Anbaupunkt, ein klares Unterscheidungsmerkmal (Kopfteil/Mündung, Lauf, Projektil) |
| Team | **Farbe des Bodenrings** – hat immer Vorrang |
| Fraktion | Farbakzent / Muster |
| Klasse | kleines Icon an der Lebensleiste (grobe Rolle: Frontliner, DPS, Support, Specialist) |
| Puls | Segmente / Leisten (siehe 5.3) |
| Zustände | am Modell sichtbar (Bulwark-Platten schließen sich, Berserker-Schlitze glühen, Sniper-Ziellinie zeigt das Ziel) |

**Leisten über dem ARC im Kampf [ENTWURF, 6.12.2026, zur Ansicht umgesetzt]:**
- **Integritätsleiste nach Skizze des Nutzers [ENTWURF, 7.12.2026, im Spiel umgesetzt; ersetzt die zwei getrennten Balken vom 6.12.]:**
  - **Eine Leiste mit fester Gesamtlänge** (gleich für alle ARCs). Links die **HP-Leiste** (Spieler **blau**, Gegner **rot**), rechts daneben die **Schild-Leiste** (immer **hellblau**). Die Längen teilen sich die Gesamtlänge im Verhältnis von max. HP zu max. SP: viel Schild = lange hellblaue Leiste, wenig Schild = kurze. Fehlender Anteil bleibt dunkel.
  - **HP-Striche:** feine Trennstriche in der HP-Leiste, mehr Striche = mehr Leben: **1 Strich je 250 HP** (Wunsch des Nutzers, `HP_PER_TICK`), jeder 1 000-HP-Strich voll hoch. Damit ist die absolute Lebensmenge trotz gleicher Leistenlänge ablesbar.
  - **Overshield:** ein **dunkler Rahmen um die Schild-Leiste**, der sich auflädt, wenn der Schild voll ist und trotzdem Schildgabe kommt (nicht durch Schildregeneration). Voller Overshield (+50 % der max. SP) = fast vollständig umlaufender Rahmen. Wird der Overshield abgebaut, schrumpft der Rahmen wieder.
  - **Schild leer:** Der Rahmen der Schild-Leiste verschwindet; kommt wieder Schild, erscheint er wieder, entsprechend gefüllt.
  - **Stil:** Rahmen in Tinte mit Fasen oben links (Leben) und unten rechts (Puls) wie die Bedienelemente; Gegner-HP rot (`danger`), der Bodenring bleibt in Teamfarbe.
  - **Status-Symbole sitzen oben auf der HP-Leiste:** Element-Zustände nebeneinander (mit Stapelzahl, z. B. 1 Burnout), dazu ein **„!“ für alle Kontrolleffekte** (Betäubung, Rückstoß, Knockback, Freeze, EMP …).
- **Darunter: der Puls** in der Anzeige aus 5.3 (Segmente oder Leiste): Attackpuls als weiße Segmente, Combatpuls als weiße Leiste (beide von links nach rechts, auf dunklem Grund), Timepuls als lila Leiste, die sich von rechts nach links füllt (`pulse-time`). **Volle Leiste:** siehe 5.3.
- Die Leisten drehen sich immer zur Kamera und stehen knapp über dem Modell.

**Offen für ein eigenes Gespräch [OFFEN, 6.12.2026]:**
- Arena: Form und Funktion.
- Die Kämpfe selbst (Ablauf, Gefühl).
- Optische Hürden: Wann ein ARC eine **Fähigkeit** einsetzt, ist schwer zu erkennen; ebenso **Reparatur** und andere Fähigkeitswirkungen. (Erledigt 6.12.2026: Trombus' **Schildgabe** umhüllt den ganzen ARC und wandert mit ihm.)
- **Dauer der Fähigkeits-Animationen bestätigen** (siehe 5.3): Molok 1,5 s · Tendril 1,3 s · Trombus 1,2 s · Flare, Chlora 1,0 s · Kaliber 0,9 s · Bloom 0,8 s · Zenith 0,55 s · Kingx, Rotor, Baobab 0,4 s · Hysterio = Strahldauer. Folge prüfen: Molok und Hysterio verlieren dadurch am meisten Angriffszeit.
- **Leisten über dem ARC** (Abschnitt oben, [ENTWURF 7.12.2026], im Spiel): ansehen; offen ist der Platz für mehr als 3 Status-Symbole.
- **Technik:** Modelle und Kollision passen seit 7.12.2026 zusammen (volle Größe, Kollision ×1,5). (Draw-Calls sind seit 7.12.2026 zusammengefasst, siehe `messungen.md`; die Balance-Prüfung gibt es: `npm run balance`.)
- **Balance über die Waffen:** Reichweiten bleiben bei den Richtwerten (5.x Klassen-Schablonen), angepasst wird an den Waffen; das macht der Nutzer beim Balancing-Durchgang aller ARCs. Aktuelle Siegquoten: `messungen.md`.
- **Ausweichen bei Gefahr** im Spiel ansehen: Platzhalter 2 Felder Gefahrenabstand und halbes Tempo bestätigen oder anpassen.
- **Supports:** später ggf. Nahkampfwaffen statt Reichweite 3.
- **Lancer:** Linien-Positionierung (möglichst viele Gegner in einer Linie) fehlt noch; Hysterio nutzt vorerst „bleibt auf maximaler Reichweite“.
- **Optik im Spiel prüfen:** Hysterio mit Energiekugel und dickem orangem Dauerschnitt, Kaliber ohne Stützbein. Die Referenzmodelle im Designsystem zeigen noch den alten Stand und müssten nachgezogen werden.

---

## 10. MVP

**Vertical Slice [FEST, 6.12.2026]:** nächstes Ziel ist Akt 1 komplett spielbar, vom Tutorial bis zum Ende von Solaria (story.md 7), auf dem Nothing Phone 2a mit ≥ 30 fps. Bis dahin keine neuen Systeme außer denen, die Akt 1 braucht (Ideen: `ideen.md`, Entscheidungen: `entscheidungen.md`). **Geändert 13.12.2026:** Akt 1 soll komplett und erfüllend sein; alles, was Akt 1 braucht, wird gebaut, auch neue Module (Kern-Herausforderungen). Nur Akt-2-und-später-Inhalte warten.
- **Kampfformen im Spiel [FEST, 6.12.2026]:** Hindernisse kommen ins Spiel (Flucht wilder ARCs ist verworfen, 7.12.2026); Begegnungsarten und Kreisarena bleiben „Experimentell“ im Simulator.
- **Kampftempo [FEST, 7.12.2026]:** gewähltes Tempo (1×/2×) wird gemerkt. Kein „Ergebnis sofort“ (das Zuschauen ist der Kern). Kampfdauer und Schaden stellt der Nutzer beim Balancing-Durchgang aller ARCs selbst ein; bis dahin ändert Claude keine Balancing-Werte.

**Prinzip [FEST]:** strukturell vollständig, inhaltlich minimal. Jede Kategorie mit einem funktionierenden Beispiel, damit das Zusammenspiel testbar ist.

**Reihenfolge [FEST]:**
1. **Kampf-Prototyp:** headless Simulation + eine Arena, Lesbarkeit und Performance auf einem günstigen Android-Handy prüfen (ursprünglich 10v10; jetzt höchstens 5v5, siehe 4.2).
2. **Skelett aller Screens:** Hauptmenü mit allen Tabs (Anpassung angedeutet), Sternkarte, eine Fraktion, Story-Menü, Areal-Menü, ein prozedurales Terrain, eine Arena, Basis angedeutet.

**Inhalt:** (Startaufgebot und Burnout widersprechen der Story, siehe story.md K1, K2, K4)
- **Factory 10 [FEST], 7 ARCs** (+ **Saboto**, Suppressor, 11.12.2026) (Werteblätter: `werteblaetter-factory10.md`): **Molok** (Bulwark, Frontliner), **Kingx** (Berserker, Frontliner), **Kaliber** (Sniper, DPS), **Hysterio** (Lancer, DPS), **Trombus** (Shielder, Support), **Rotor** (Tempo, Support). Namen sind Arbeitsnamen.
- **Solaris [FEST], 7 ARCs, eigene Auswahl** (+ **Distolio**, Suppressor, 11.12.2026) (Werteblätter: `werteblaetter-solaris.md`): **Baobab** (Bastion, Frontliner), **Tendril** (Warden, Frontliner), **Zenith** (Heliostat, DPS), **Flare** (Conduit, DPS), **Chlora** (Medic, Support), **Bloom** (Pulsar, Support).
- Wilde Rudel als Gegner im Terrain (aus den MVP-ARCs, Monotyp und gemischt)
- Eine Operator-Fähigkeit

**Umsetzung Schritt 2 [FEST, 5.12.2026]:**
- **Hauptmenü: 6 Tabs** – **Karte** (Sternkarte → Fraktion → Areal-Menü → Terrain; Story-Menü von hier), **Squad** (Einsatz-Aufgebot, Aufstellung, Formationen speichern), **Sammlung** (eigene ARCs, aus Bauplänen bauen, recyceln, Waffenvarianten freischalten, Upgrades), **Lager** (Ressourcen, Baupläne, Loot-Caches öffnen; Teil der Basis), **Schiff** (Rebond-Impuls, Hangar-Plätze (fest 5); Anpassung angedeutet), **Optionen** (Einstellungen: **Kampfsimulator**, Spielstand) [FEST, 6.12.2026].
- **Kampfsimulator [FEST, 6.12.2026]:** vorgefertigte Teams (1–5 ARCs; Battleframe-Wahl entfällt, 10.12.2026), Gegnerart **wildes Rudel** (Verschleiß 0–60 %, Zaun, Rebond) oder **Mutterschiff** (volle Stärke, Aufstellung blind), Arena (Sechseck, Rechteck; 9/10/12/14 Felder), Hindernisse (keine/wenige/viele). Unter **„Experimentell“** (nicht Teil des Spiels, wird nicht weiterentwickelt): Kreisarena und Begegnungsart. Ohne Belohnung, ändert den Spielstand nicht.
- **Start:** 5 Factory-10-ARCs in Balanced (Hangar 5). Die Sternkarte zeigt Factory 10 und Solaris; spielbar ist im MVP **Solaris** mit **3 Arealen**. Dort leben Rudel aus Solaris-ARCs, die man fangen kann.
- **Ressourcen (Platzhalter):** **Schrott** (allgemein: Stapel, Rudel-Beute, Recyceln), **Erz** (Abbau mit dem Schiff), je Fraktion eine **Fraktionsressource** (Factory 10: **Bauteile**, Solaris: **Lichtkristalle**). Kosten und Mengen sind Platzhalter (`src/meta/economy.ts`).
- **Terrain:** prozedural je Areal (Seed), Low-Poly. Ziel antippen → Schiff fliegt hin. Darauf: sichtbare wilde Rudel (Kontakt → sofort Aufstellung, eigene ARCs unten in der Leiste, antippen oder aufs Feld ziehen, höchstens Rudelgröße → Kampf), Schrott-Stapel, Erz-Vorkommen, Loot-Caches. Rätsel kommen später. Fortschritt wird im Browser gespeichert.

---

## 11. Offene Punkte (nächste Sitzungen)

**A. Nötig für den Kampf-Prototyp** (in dieser Reihenfolge):
1. ~~Spielfeld und Aufstellung~~ erledigt (3.3)
2. ~~Kampfablauf~~ erledigt (5.6/5.7); offen nur Steigerungskurve der Kernschmelze
3. **Stapelregeln** im Detail; **Volltreffer und verstärkte Treffer**; Treffereffekte. Arbeitsliste: `archiv/klaerung-treffer-und-stapel.md` (größtenteils entschieden; offen dort nur Terra und Upgrade-System)
4. **Werteblätter** für die MVP-ARCs (Entwürfe: `werteblaetter-factory10.md`, `werteblaetter-solaris.md`), Klassen-Schablonen erledigt (6)
5. ~~Eine Operator-Fähigkeit fürs MVP~~ entschieden: **Rebond-Impuls** (3.2)
6. ~~Element, Deckel, Rundung~~ erledigt: MVP-Element **Burnout** (Hysterio, Zenith); Deckel der Schadensreduktion 50 % und Rundung in 5.4
7. **Mini-Style-Guide:** ~~Teamfarben~~ entschieden (Blau/Orange); Fraktionsfarben und Stil als Entwurf im Designsystem (siehe Tech- und Style-Doc, Kap. 7); offen: Proportionen

**B. Kann nach dem Kampf-Prototyp kommen:**
8. Restliche Elemente und Statuseffekte
9. Specialist-Typen und frühere Mage-Typen final auswählen; offene Schwächen schärfen (Flankierer, Gravitor, Kryostat, Breaker)
10. Traits von Ferronova und Iskaria; ~~Resonanzboni~~ verworfen (11.12.2026)
11. Weitere Operator-Fähigkeiten
12. Ascension-System im Detail
13. Ökonomie: ~~Ressourcenquellen, Baupläne, Pity, Fang, Loot-Caches~~ entschieden (3.2; Wracks und Umbau verworfen 11.12.2026); offen: Ressourcenarten, Ingame-Währung, Kosten, Inhalt der Caches, Upgrade-System (17.3), Shop
14. Rätsel im Terrain (als Nebenweg im Areal, 3.1)
15. Finale Namen (Klassen mit \*, Spieltitel)
16. Musik mit BeepBox (eigene Sitzung)
17. **Aufstellung relevant machen (6.12.2026, Plan des Nutzers):** über Mobilitätsfähigkeiten und Passiven, nicht über die Arena: klassische Sniper, die wenig laufen wollen, und mobile, dafür weniger gefährliche Einheiten, die den Squad zusammenhalten (anfällig für Flächenschaden). Weitere Waffenmerkmale mit Synergien. Rest über Playtesting.
17a. **Kampfformen (6.12.2026):** entschieden: Hindernisse im Spiel, Flucht wilder ARCs verworfen, Begegnungsarten und Kreisarena nur „Experimentell“ im Simulator (10, Review C4). Kampfgröße = Rudelgröße (7.12.2026). Noch offen: Arenagröße (Sechseck 9 im Spiel; im Simulator 9/10/12/14).
18. **Progression:** Upgrade-System (Form, z. B. mit Elementen), Mutterschiff-Kämpfe im Areal, Fluss als Hindernis oder überfliegbar, Größenprofile der Areale (einheitlich oder gemischt), Kosten der Reparatur im Hangar (derzeit kostenlos), Gefahrstufe der Rudel aus der Simulation (Bedrohungsbudget).

