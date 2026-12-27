# Tutorial: Frachter – Skript-Gerüst

> **Stand 27.12.2026 (Godot):** Der Ablauf ist umgesetzt, die Handlung unverändert. Anders ist: Der Monarc läuft zu Fuß statt mit dem Kiel zu fliegen, Schiffs-Check und Naniten entfallen, die Texte sind zum Testen deutsch. Im Spiel: `src/meta/story.gd` (Texte) und `src/world/zone_data.gd` (Karte). Dateinamen in diesem Dokument gehören zur Web-Fassung.

> Stand: 15.12.2026 · Grundlage: story.md, Akt 1, Schritt 1 (Ablauf vom Nutzer, 15.12.2026).
> Markierungen wie im Game Design Doc. Was nicht im Ablauf des Nutzers stand, war Vorschlag Claude; **alle Vorschläge und F1–F10 vom Nutzer angenommen (15.12.2026: „Passt alles so“)**.
> Spieltexte sind englisch (Arbeitsfassung); die deutsche Zeile daneben sagt, was gemeint ist. Das endgültige Skript kommt später in Ink (story.md 7a).

---

## 1. Rahmen

| Punkt | Stand |
|---|---|
| Art | **Story-Areal, linear**, mit dem Kiel normal beflogen [FEST, Nutzer 15.12.2026] |
| Einmalig | nur einmal spielbar; danach wird der Knoten auf der Akt-Karte zur **Absturzstelle** [Nutzer] |
| Naniten | **unbegrenzt** (Versorgung durch den Frachter) [Nutzer] |
| Gegner | **Security-Drohnen** der gewählten Rolle; Werte nach einem gedachten Durchschnitts-ARC von Factory 10 (PH) [Nutzer] |
| Kampfgröße | wächst 1 → 2 → 3 eigene ARCs; Gegner spiegeln die eigene Aufstellung [Nutzer + Vorschlag Claude, angenommen] |
| Endgegner | **Saboto + Drohnen** [Nutzer] |
| Leitmotiv | Der Frachter-Computer spricht die ganze Zeit zu „der Security-Einheit“, der Monarc bezieht jede Durchsage auf sich [angenommen] |
| Länge (Vorschlag) | 6 Kämpfe, etwa 10–15 Minuten |

## 2. Ablauf nach Abschnitten

Jeder Abschnitt ist ein Stück des linearen Weges. **Station** = Knoten mit zwei Kapseln (Übernehmen). **Sperre** = Kampf, der den Weg blockiert (wie ein Pass-Wächter: sichtbar, ohne Kontakt kommt man nicht vorbei).

### A0 · Ladedeck, Kiel angedockt

1. **Kurzschluss** (Bildschirm flackert, Porträt des Monarc baut sich auf).
   - *Monarc:* „…startup protocol … error. Who am I? … Doesn't matter. I'll give myself a name.“ → **Nickname eingeben** [Nutzer: vor dem Schiffs-Check].
2. **Schiffs-Check** [Nutzer]: Checkliste im Schiff-Menü, Punkt für Punkt abgehakt.
   - Naniten: ✓ *(„Supplied by freighter“ – unbegrenzt)*
   - Hangar: **0 / 5** ✗ *(„No ARCs on board.“)*
   - Triebwerke: ✓ · Traktorstrahl: ✓
   - **Rebond-Antenne: offline** ✗ *(Vorschlag Claude: Foreshadowing; sie wird am Außenposten repariert → dort lernt man das Fangen)*
   - *Monarc:* „No ARCs. Then I'll have to find some.“
3. **Durchsage 1** (Auslöser des Missverständnisses) [Nutzer]:
   - *Frachter:* „Unusual activity detected in cargo deck C. Dispatching security unit.“ (ungewöhnliche Aktivität, Security wird geschickt)
   - *Monarc:* „Cargo deck C … that's where I am. Security unit – that must be me. Let's go.“
4. **Abdocken** (kurze Kamerafahrt), danach freie Steuerung des Kiel.
- **Lernziel:** Kiel steuern (Tippen zum Fliegen), Schiff-Menü.

### A1 · Station 1 – DPS

*Reihenfolge DPS → Frontliner → Support (Nutzer, 15.12.2026; bisher Frontliner → Support → DPS).*

- **Übernehmen** [Nutzer]: Station mit zwei Kapseln **Kaliber | Hysterio**. Antippen öffnet die Kapsel und zeigt die Details (Rolle, Passiven, Waffe); bestätigen oder die andere Kapsel antippen.
- **Durchsage 2:** „Alert: cargo ARC activated without authorization. Security unit, respond.“ (ein ARC wurde unerlaubt aktiviert)
  - *Monarc:* „Someone's tampering with the cargo? Good thing I've got some firepower now.“
- **Sperre 1:** 1 eigener DPS gegen **1 Schadens-Drohne** (Nahkampf bei Hysterio, Fernkampf bei Kaliber).
- **Lernziel:** ARC setzen (freies Setzen), der Kampf läuft von allein, 2× Tempo.

### A2 · Station 2 – Frontliner

- **Übernehmen:** **Molok | Kingx**.
- **Durchsage 3:** „Intruder has taken control of cargo ARCs. Security unit, neutralize.“ (Eindringling hat ARCs übernommen) – story.md Schritt 2
  - *Monarc:* „An intruder? On this ship? Then we hunt it down.“
- **Sperre 2:** DPS + Frontliner gegen **Schadens-Drohne + Schützer**.
- **Lernziel:** Aufstellung (Frontliner vorn, DPS dahinter), Integrität (Leben + Schild).

### A3 · Station 3 – Support

- **Übernehmen:** **Trombus | Rotor**.
- **Durchsage 4:** „Security unit engaged. Intruder still active.“
  - *Monarc:* „Still active? We'll see about that.“
- **Sperre 3:** 3 eigene gegen **Schadens-Drohne + Schützer + Reparatur-Drohne**.
- **Lernziel:** Support (Heilen bzw. Verstärken), Timepuls/Attackpuls und Fähigkeiten; Trait-Zeile (Serienfertigung bei 3 F10-ARCs).

### A4 · Frachtraum – Bodenkämpfe

- **Durchsage 5:** „Reactivating cargo units for security support.“ (der Computer weckt Fracht-ARCs als Verstärkung)
  - *Monarc:* „Reinforcements. Finally, some help.“ – dann greifen sie ihn an. *Monarc:* „… or not.“
- **Kampf 4 und 5** [Nutzer: „normale Bodenkämpfe mit 3 ARCs, z. B. ein Kaliber mit 2 Drohnen“]: je **1 ARC + 2 Drohnen** wie ein Rudel (kommt in Sichtweite näher).
  - Vorschlag Claude: die Gegner-ARCs sind die **nicht gewählten** Fracht-ARCs (z. B. bei Wahl Hysterio ein Kaliber). Sie tauchen später verwildert an der Absturzstelle wieder auf (story.md 7b). Die Drohnen nach dem Drohnen-Kern des ARCs (35 %-Regel).
- **Optional (Vorschlag Claude):** ein **verschlüsselter Cache** (Quadrat-Leitungsrätsel, F10: Zahnrad-Ketten) abseits des Weges. Scheitern schließt nur den Cache, nicht den Weg.
- **Lernziel:** Rudel auf der Karte (Sicht, Leine), Beute (Schrott), optional Rätsel.

### A5 · Kernsektor – Saboto

- **Durchsage 6:** „Intruder approaching core sector. Deploying security unit S-10.“
  - *Monarc:* „Another security unit? Good. Two of us, then.“
- **Kampf 6 (Endgegner):** **Saboto + Drohnen** [Nutzer]. Vorschlag Claude: Saboto ohne Verschleiß mit seinem Drohnen-Kern (Schützer + Fernkampf), Werte PH. Saboto ist die eigentliche Security-Einheit (Störsender, Funkstille) – dass sie gegen ihn kämpft, hält der Monarc für eine Fehlfunktion.
  - *Monarc nach dem Sieg:* „That unit was malfunctioning. Like everything on this ship.“
- **Durchsage 7 – der missverstandene Befehl** [angenommen]:
  - *Frachter:* „Security: intruder at core sector. Cut its power supply.“ (gemeint: Saboto soll den Monarc lahmlegen)
  - *Monarc:* „The intruder is drawing power from the core. Then we cut the line.“
  - Der Spieler tippt die **Kernleitung** an, die ARCs kappen sie → **Energiekern beschädigt**.
- **Absturz:** Alarm, Licht rot, Durchsage „Core failure. Emergency descent.“ → Bruchlandung auf Solaria (Textbox-Sequenz, Kiel im Zustand **beschädigt**) → **Akt-Karte**, der Frachter-Knoten wird zur **Absturzstelle**.

## 3. Was im Tutorial ausgeblendet ist (Vorschlag Claude)

- **Kapsel-Fang / Rebond-Impuls:** Antenne offline; Fangen lernt man am Außenposten.
- **Abdrehen, Schiffskampf, Kernschmelze:** kommen im Frachter nicht vor (Rückzug nach 240 s bleibt als Notbremse).
- **Hangar/Squad-Verwaltung:** gibt es im Frachter nicht. Die übernommenen ARCs bilden das **Tutorial-Team** (nicht das Aufgebot); das Schiff-Menü zeigt im Frachter nur dieses Team. Beim Absturz (Schritt 7) kommen sie in den Hangar.

## 4. Fragen (alle angenommen, 15.12.2026)

| # | Frage | Entscheidung (Vorschlag Claude, vom Nutzer angenommen) |
|---|---|---|
| **F1** | **Energiekern:** Story-Areale geben beim ersten Mal einen Energiekern (game-design 3.1). Hier wird der Kern beschädigt. Gibt es einen? | Nein, bewusste Ausnahme: der Kern des Frachters geht kaputt (die Ressource bekommt man erst in den Arealen). |
| **F2** | **Niederlage** im Tutorial | Kampf sofort wiederholen, ARCs voll repariert (Naniten unbegrenzt), Text des Monarc („Recalibrating.“). |
| **F3** | **Gegner der Bodenkämpfe** (A4) | Die nicht gewählten Fracht-ARCs, je 1 ARC + 2 Drohnen. Kein Spiegelkampf wie früher (Molok gegen Kingx), weil man mit 3 ARCs gegen 1 ARC + Drohnen kämpft. |
| **F4** | **Setzen im Tutorial:** Laut 13.12.2026 gilt das Aufstellungsraster „nur noch für Schiffskämpfe und das Tutorial“; Schiffskampf setzt inzwischen aber frei. | **Freies Setzen** wie im Rudelkampf, damit das Tutorial lehrt, was später gilt; Arena 16 mit Frachtkisten als Hindernissen. |
| **F5** | **Kiel im Frachter:** game-design 4.2 nennt für den Frachter den Zustand „angedockt“. | Start angedockt, nach dem Schiffs-Check **abgedockt** im großen Laderaum; Zustand „beschädigt“ ab dem Absturz. |
| **F6** | **Rebond-Antenne offline** beim Schiffs-Check | wie oben (Foreshadowing für den Außenposten). |
| **F7** | **Verschlüsselter Cache** im Frachtraum | ja, einer, optional. |
| **F8** | **Beute** im Tutorial | wie sonst: Drohnen und ARCs droppen Schrott (lehrt Ressourcen). |
| **F9** | **Form der Karte:** kein runder Insel-Plan, sondern ein langer Schlauch (Decks hintereinander) | Ladedeck → Gang → Stationen → Frachtraum → Kernsektor, von unten nach oben im Bild wie die Akt-Karte. |
| **F10** | **Durchsagen-Texte** | Arbeitsfassung oben; Feinschliff mit dem Ink-Skript. |

## 5. Umsetzung Schritt für Schritt

| Schritt | Inhalt | Stand |
|---|---|---|
| 1 | Story-Areal „Frachter“ als Deck-Karte mit Stationen und Sperren | **im Spiel (15.12.2026)**, siehe unten |
| 2 | Übernehmen an der Kapsel-Station | **im Spiel (15.12.2026)**, siehe unten |
| 3 | Security-Drohnen und die drei ersten Kämpfe | **im Spiel (15.12.2026)**, siehe unten |
| 4 | Durchsagen als Textboxen | **im Spiel (15.12.2026)**, siehe unten |
| 5 | Nickname und Schiffs-Check (Kiel angedockt → abgedockt) | **im Spiel (15.12.2026)**, siehe unten |
| 6 | Frachtraum (Bodenkämpfe) und Saboto | **im Spiel (15.12.2026)**, siehe unten |
| 7 | Kernleitung kappen, Absturz, Übergang zur Akt-Karte; Frachter wird zur Absturzstelle | **im Spiel (15.12.2026)**, siehe unten |

**Schritt 1 im Spiel:**
- Plan: `src/meta/freighter.ts` (Räume A0–A5 als Rechtecke, Gänge 9 Einheiten breit, Kisten, Säulen, Reaktor; Stationen `FREIGHTER_STATIONS`, Kämpfe `FREIGHTER_FIGHTS`, Funde `FREIGHTER_FINDS`). Maße PH.
- Areal: `FREIGHTER` in `src/meta/world.ts` (`layout: 'frachter'`, `kind: 'story'`, `unlock: 'story'`, nicht in `AREALS`), Karte `generateFreighter` bzw. `generateMap`; Karten sind jetzt Insel (`IslandMap`) oder Deck (`DeckMap`).
- Darstellung: `src/render/deck3d.ts` (Böden, Wände mit Durchgängen, Absperrstreifen, Kisten, Säulen, Reaktor, Andockklammern), Stationen mit zwei Kapseln und den ARCs darin in `terrain-view.ts`.
- Zugang: Akt-Karte → Knoten **Frachter** → „Frachter betreten“ (vorerst mit dem jetzigen Aufgebot; ein laufender Einsatz endet).
- *Damals Platzhalter (seit Schritt 2, 3 und 6 ersetzt):* Station zeigte nur die zwei ARCs, Sperren gaben den Weg ohne Kampf frei.
- Tests: `tests/freighter.test.ts` (Reihenfolge, freie Lage, Weg bis zum Reaktor, an keiner Sperre ohne Kontakt vorbei).

**Schritt 2 im Spiel:**
- Station anfliegen → Fenster mit **zwei Kapseln** (Ganzkörperbild des ARCs, geschlossen blass). Antippen **öffnet** die Kapsel und zeigt die Details (Klasse, Typ, Grundwerte, Typ- und ARC-Passive, Waffe und Fähigkeit, wie in der Sammlung); „*Name* übernehmen“ bestätigt, oder man tippt die andere Kapsel an. „Später“ schließt ohne Wahl.
- Übernommen: Die Kapsel steht auf der Karte offen und leer, die andere bleibt zu. Die Wahl ist endgültig.
- Gespeichert als **Tutorial-Team** `ArealProgress.picks` (Rolle → ARC) im Fortschritt des Frachters, **nicht im Aufgebot**; optionales Feld, Spielstand bleibt v6. Die Tutorial-Kämpfe (Schritt 3, 6) nutzen dieses Team. Beim Absturz kommen die drei ARCs in den Hangar (Schritt 7).
- **Sperren brauchen ARCs:** Sperre 1 erst nach Station 1 (DPS), Sperre 2 nach Station 2 (Frontliner), ab Sperre 3 alle drei. Sonst Hinweis und das Schiff dreht ab (`picksNeeded`, nur noch Rückfallebene).
- **Schranken (Nutzer, 15.12.2026):** Vor jeder Security-Sperre steht eine **Schranke** quer über dem Gang (zwei Pfosten mit Signallampe, Schlagbaum schwarz-gelb, rotes Sperrfeld). Sie ist **zu, bis an der Station davor gewählt ist** (DPS → Schranke 1, Frontliner → 2, Support → 3), blockiert den Flug, und die Drohnen dahinter sehen das Schiff nicht. Antippen der Drohnen: „Die Schranke ist zu. Übernimm zuerst an der Station einen ARC.“ Nach dem Übernehmen fährt der Baum in 1,4 s hoch, Lampen grün. Code: `DeckPlan.gates` (`planFreighter(picks)`), `deckBlocked`, Knoten `gated`, Darstellung `buildGate` in `deck3d.ts`.
- Frachtraum: Der Gegner-ARC ist sofort der nicht gewählte ARC der Rolle (F3, `unchosenOf`).
- Titelzeile zeigt das Team („Team: Kingx, Rotor“).

**Schritt 3 im Spiel:**
- **Security-Drohnen** (`src/meta/freighter-fight.ts`): Factory-10-Drohnen (Modelle wie sonst) mit den Werten eines **gedachten F10-Durchschnitts-ARCs** (`averageF10`: Mittel aus Integrität, Rüstung und Schaden je Sekunde aller sieben F10-ARCs), davon `SECURITY_SHARE_PM` = **50 % (PH)**; die Abweichungen je Art (Schützer mehr Integrität, weniger Schaden) gelten wie bei allen Drohnen. Drohnen je Sperre (seit der neuen Reihenfolge): 1 = Schadens-Drohne, 2 = Schadens-Drohne + Schützer, 3 = Schadens-Drohne + Schützer + Reparatur; die Schadens-Drohne richtet sich nach dem gewählten DPS (Kaliber → Fernkampf, Hysterio → Nahkampf).
- **Kampf** (`securityFight` in `terrain-screen.ts`): nur das Tutorial-Team, immer voll repariert (Naniten unbegrenzt), **freies Setzen** in der Arena 16 mit **drei Frachtkisten** als Hindernissen (F4, `ArenaDef.look: 'crate'`, Boden in Deck-Farbe), Drohnen stehen in der oberen Hälfte (Schützer vorn). Kein Fang (Rebond-Antenne offline, F6), keine Kernschmelze, Fraktions-Traits wie sonst.
- **Sieg:** Weg frei, Schrott je Drohne (F8). **Niederlage:** „Nochmal“ (voll repariert, F2) oder „Zurück“. **Zeitlimit (240 s):** die Drohnen ziehen sich zurück, der Weg ist frei, keine Beute (damit das Tutorial nie festhängt).
- Bodenkämpfe und Saboto: seit Schritt 6 echte Kämpfe (siehe unten).

**Schritt 4 im Spiel:**
- **Funkbox** (`src/ui/comm.ts`): Platte unten über dem Schiff-Knopf, oben der Sprecher („Frachter · Bordcomputer“ mit schwarz-gelbem Rand, „Monarc“ mit blauem Rand), der Text läuft ein (45 Zeichen/s, PH). Antippen (überall) zeigt erst den ganzen Satz, dann den nächsten. Solange sie offen ist, ruhen die Rudel und Tippen fliegt nicht.
- **Skript als Daten** (`src/data/freighter-script.ts`): Texte wie oben in Abschnitt 2 (englische Arbeitsfassung, F10). Jede Durchsage kommt einmal je Durchgang (`ArealProgress.seen`), „Recalibrating.“ bei jeder Niederlage.
- **Auslöser:** Betreten des Frachters → Durchsage 1 · Übernehmen DPS → 2 · Frontliner → 3 · Support → 4 · Sieg an Sperre 3 → 5 · Kontakt mit dem ersten Bodenkampf → „… or not.“ · nach dem zweiten Bodenkampf → 6 · Niederlage → „Recalibrating.“ (danach Nochmal/Zurück).
- Satz nach Saboto (Schritt 6) und Durchsage 7 (Schritt 7) sind inzwischen auch im Spiel.

**Schritt 5 im Spiel:**
- Ablauf beim ersten Betreten (`freighterIntro` in `terrain-screen.ts`): **Kurzschluss** (Bildschirm flackert 1,2 s) → Monarc: „…startup protocol … error. Who am I? …“ → **Nickname** (Fenster „Wer bist du?“, höchstens 16 Zeichen, PH; lässt sich nicht wegtippen) → **Schiffs-Check · Kiel** (Punkte erscheinen nacheinander: Naniten ✓ „Versorgung durch den Frachter“, Triebwerke ✓, Traktorstrahl ✓, Hangar ✗ „0 / 5 · keine ARCs an Bord“, Rebond-Antenne ✗ „offline“) → Monarc: „No ARCs. Then I'll have to find some.“ → **Durchsage 1** → **Abdocken**.
- **Angedockt:** Der Kiel sitzt tief zwischen den Andockklammern, Tippen fliegt nicht. Beim Abdocken fahren die Klammern auseinander und der Kiel steigt in 1,6 s auf Flughöhe. Gemerkt als `seen: 'undock'`; wird das Intro unterbrochen, beginnt es beim nächsten Betreten von vorn.
- Der Nickname steht im Spielstand (`GameState.nickname`, optional, v6) und erscheint in der Funkbox („*Name* · Monarc“).
- *Damals:* Die Schiffs-Anzeige zeigte das Aufgebot; seit Schritt 6 zeigt sie im Frachter das Tutorial-Team, seit Schritt 7 beginnt ein neues Spiel im Frachter.

**Schritt 6 im Spiel:**
- **Alle sechs Kämpfe** laufen über denselben Tutorial-Kampf (`tutorialFight` in `terrain-screen.ts`): nur das Tutorial-Team, immer voll repariert, freies Setzen in der Arena mit Frachtkisten, kein Fang, keine Kernschmelze; Niederlage = „Recalibrating.“ und Nochmal/Zurück; Zeitlimit = Gegner zieht sich zurück, Weg frei, keine Beute.
- **Frachtraum (Kampf 4 und 5):** Rudel aus dem **nicht gewählten** DPS bzw. Frontliner + 2 Drohnen nach seinem Drohnen-Kern (35 %-Regel), ohne Verschleiß; das Rudel sieht das Schiff und kommt näher. Beute wie im Rudelkampf (ARC + Drohnen).
- **Kernsektor (Kampf 6):** **Saboto** + Schützer- und Fernkampf-Drohne (sein Drohnen-Kern), ohne Verschleiß. Danach sagt der Monarc „That unit was malfunctioning. Like everything on this ship.“ danach geht es mit Schritt 7 weiter (Kernleitung).
- **Simulation (15.12.2026, 6 Kämpfe je Team-Kombination, einfache Aufstellung):** alle 8 Team-Kombinationen schaffen Kampf 4–6 (143 von 144 Kämpfen gewonnen, ein Verlust: Hysterio + Molok + Trombus gegen Kaliber). Dauer 15–79 s; am längsten der Frachtraum gegen Molok (44–79 s).
- **Bereinigt:** Schiff-Knopf zeigt im Frachter „Schiff · Team x/3“, das Schiff-Menü das Tutorial-Team (Leben 100 %) mit „Weiterfliegen“ / „Frachter verlassen“; der Text auf der Akt-Karte sagt, dass nur das übernommene Team kämpft und das Ende noch folgt; der alte Sperren-Platzhalter ist weg (nur noch der Hinweis, wenn ARCs fehlen).

**Schritt 7 im Spiel:**
- **Neues Spiel = Tutorial:** Ein neues Spiel beginnt mit leerem Hangar direkt im Frachter (Story-Stand `GameState.story` = 0, Frachter). Akt-Karte und Menü sind erreichbar („Frachter verlassen“), Explorationen sind bis zum Absturz zu. In den Optionen gibt es „Neues Spiel“ **mit Tutorial** oder **ohne Tutorial** (Testaufstellung: fünf F10-ARCs im freien Flug wie bisher, zum Testen).
- **Nach Saboto:** Satz des Monarc, dann **Durchsage 7** („Security: intruder at core sector. Cut its power supply.“ / „The intruder is drawing power from the core. Then we cut the line.“). Im Kernsektor steht vorn links am Reaktor die **Kernleitung** (Verteilerkasten mit Leitung zum Reaktor); vor Saboto ist sie gesperrt.
- **Kappen:** Schiff fliegt hin, Abfrage „Leitung kappen“ → Leitungen dunkel, Reaktorkern flackert rot, roter Alarm am Bildrand, Durchsage „Core failure. Emergency descent.“ → Bild wackelt und wird schwarz → **Bruchlandung auf Solaria** (Meldung auf der Akt-Karte mit dem Team).
- **Übergabe:** Das Tutorial-Team kommt in den **Hangar** und in alle leeren Squads (jeden ARC nur einmal: wer ihn schon hat, bekommt ihn nicht doppelt; ein Bauplan desselben ARCs entfällt). Der Frachter ist danach **erledigt** (einmalig, `GameState.tutorialDone`); sein Knoten auf der Akt-Karte sagt, dass das Wrack an der Absturzstelle liegt.
- **Story-Stand nach dem Absturz [PH]:** Absturzstelle und Außenposten sind noch keine Missionen. Deshalb springt der Stand auf den **Außenposten** (freier Flug, Exploration und Fangen offen, wie bisher). Die Meldung sagt das dem Spieler.
- **Kiel „beschädigt“:** noch nicht sichtbar (game-design 4.2: Zustand vorerst immer „repariert“).
- **Ältere Spielstände** (ohne Story-Stand) gelten als „Außenposten erreicht“; der Frachter bleibt für sie einmal spielbar, die Übergabe gibt nur fehlende ARCs dazu.

