# Ideen-Parkplatz

> Neue Ideen landen hier, nicht im Game Design Doc. **Prüffrage:** *Macht sie das Fangen, das Formen oder den Plan besser?*

## Stand 27.12.2026: was aus diesem Parkplatz schon im Spiel ist

| Idee von hier | Jetzt |
|---|---|
| Aufstellung wichtiger machen | im Spiel: vier Aufstellungen mit Ziel |
| Skilltree statt Waffenvarianten, kleine Entscheidungen, Keynode mit Energiekern | im Spiel, ab Akt 1: vier Reihen, je einer von drei Knoten (statt fünf Upgrades mit Chips) |
| Kapsel-Fang, Drohnen als Begleiter | im Spiel, höchstens zwei Drohnen je Rudel |
| Animalischere, abstraktere Modelle | im Spiel |
| KI „natürlich“ | im Spiel als Grundverhalten, darüber liegen die Taktiken |
| Reparatur-Naniten, Ausdauer über 20 bis 30 Kämpfe | entfällt (design-diagnose, Punkt 8) |
| Schiff-Aufrüstung je Akt | offen, der Kiel ist im Moment Schnellreise |

## Für später vorgemerkt (Claude, 27.12.2026)

- **Weitere Elemente** aus der alten Doku: **Frost** (verlangsamt), **Virus** (Gift, springt über), **Flooded** (schwächt Waffen). Passen zu Ferronova und Iskaria in Akt 3.
- **Alphas fangen:** Ein Alpha hat zwei Eigenarten. Selten, gut sichtbar, ein Grund für Akt 4.
- **Tiefe Wälder:** gewürfelte Zusatzgegend neben der festen Welt, für alle, die nach Akt 1 weiter ausprobieren wollen (Frage D6).
- **Fünfte Reihe im Skilltree** in Akt 2, wenn die ersten vier Entscheidungen sitzen.
- **Pläne speichern:** zwei bis drei eigene Kombinationen aus Team, Aufstellung und Taktik auf Knopfdruck.
- **Spielstand sichern** als Datei, wie in der Web-Fassung.

---

# Ältere Einträge (Web-Fassung, bis 17.12.2026)

- Aufstellung wichtiger machen über Mobilitätsfähigkeiten, Passiven und Waffenmerkmale (game-design 11, Punkt 17; nach dem Slice)
- Twist „der Spieler ist ein Original-ARC aus der Zeit vor allen Anpassungen (Urbauplan)“; verworfen 7.12.2026, evtl. später wieder aufgreifen
- **KI „natürlich“ [Prototyp 12.12.2026, nur im Kampfsimulator, Schalter KI Natürlich/Alt]:** Eine Zielregel für alle ARCs (nächster Gegner, Ziel wird gehalten; keine Zielregeln je Typ). Zielprüfung alle 0,5 s (Reaktionszeit). Zielwechsel nur bei Tod, Provokation, Sprung, **Notwehr** (ein Nahkämpfer greift mich aus Nahkampfnähe an und mein Ziel greift nicht mich an; zwei Frontliner im Duell bleiben also beieinander) oder wenn das Ziel außer Reichweite ist und ein anderer Gegner in Reichweite. Fernkämpfer und Supports stehen still, solange sie frei schießen können; greift sie ein Nahkämpfer an, **kiten** sie (75 % Tempo, am Zaun seitlich weg). Nahkämpfer laufen nicht am Tank vorbei; Zielwechsel zur Backline nur über Fähigkeiten (z. B. Sprung, Exekutor-Schlag). Wer auf sein Ziel zuläuft, geht ein Stück in die Reichweite hinein (30 %, höchstens 0,7 Felder), statt an der Grenze zu zappeln. Dazu Schadensfaktor ×1/×2/×3 im Simulator. Vergleich: `npm run ki`. Werte PH.
  - Erster Befund (3 gegen 3, Sechseck 13): Mit der natürlichen KI bewegen sich die ARCs mehr. Solange aber kein Nahkämpfer die Backline erreicht, bleibt es ein Standbild, und Kämpfe mit Tank + Fernkampf + Support dauern bei ×1 etwa 70 s. Bewegung entsteht erst durch Fähigkeiten, die Nahkämpfer an die Backline bringen, und durch kürzere Kämpfe.
  - Darstellung (gilt für alle Kämpfe, 12.12.2026): Gehen und Zielen flackern nicht mehr (Hysterese über das geglättete Tempo); der Schritt-Takt folgt dem Tempo; rückwärts laufen die Beine rückwärts, seitlich gibt es Seitschritte; Fernkämpfer zielen beim Zurückweichen weiter; der Körper lehnt in die Laufrichtung und dreht sich etwas langsamer.

## Wilde Rudel mit Drohnen, Fang per Kapsel, Skilltree statt Waffenvarianten [Konzept aufgenommen 13.12.2026; **Drohnen und Kapsel-Fang schon in Akt 1** (Kapsel-Fang lernt man am Außenposten), Skilltree ab Akt 2]

Konzept vom Nutzer aufgenommen (`entscheidungen.md`, 12./13.12.2026); umgesetzt wird es erst mit Akt 2. Ersetzt dann mehrere bisherige [FEST]-Punkte (Waffenvarianten, Akt 2 „Waffen-Upgrades“, Rudel-Zusammensetzung, Rebond-Impuls, Körperform mit sichtbarer Waffe).

- **Drohnen:** Wilde ARCs haben **Drohnen als Begleiter**. Drohnen sind kleinere Einheiten mit weniger Integrität und Schaden als ein ARC und füllen die **Rollen, die dem ARC fehlen** (z. B. DPS-ARC + Nahkampf-Drohnen; Tank-ARC + Support- und DPS-Drohne). Folge: Kämpfe gegen wilde Rudel sind nicht mehr symmetrisch, **Mutterschiff-Kämpfe** (ARCs gegen ARCs) werden etwas Besonderes, das Fangziel ist eindeutig.
  - Vorschläge (Claude, offen): Drohnen aus Schrott gebaut (Lore: wilde ARCs sammeln Ressourcen), droppen Schrott; Spieler hat keine Drohnen; Anzahl/Art der Drohnen als Schwierigkeitsregler je Areal; Nahkampf-Drohnen bringen Bewegung in den Kampf (Befund KI-Prototyp).
- **Drohnen – Konzept [FEST: Prinzip, 13.12.2026, Nutzer; Werte PH]:**
  - **Rudelgröße:** Normalfall **1 ARC + Drohnen** (leicht: 1 ARC + 2 Drohnen). Rudel mit **2 ARCs** erst **später im Spiel** bzw. **tiefer im Ring**.
  - **Arten:** **Nahkampf**, **Fernkampf**, **Schützer** (robust, deckt den Rudel-ARC), **Reparatur**. Reparatur ist **fraktionsgebunden**: Solaris-Drohnen reparieren eher **Schild**, F10-Drohnen eher **Hülle/Leben**.
  - **Kampf:** kein Trait, keine Passive; ein **Normalangriff** und per **Timepuls** eine Sonderaktion: **schwerer Angriff** (Nahkampf, Fernkampf), beim Schützer **kleiner Eigenschild** oder **kurzer Stun**, bei der Reparatur ein Reparaturschub.
  - **Optik:** **zusammengebastelt** statt Hightech, **fraktionsgebunden**; ein F10-Schützer darf Molok ähneln, muss aber **als Drohne erkennbar** sein, nicht nur an der Größe (z. B. Schwebeantrieb, offene Bauteile, Flickwerk). Platzhalter-Modelle im Code, Feinschliff in Claude Design (Nutzer).
  - **Zusammensetzung:** je ARC ein **fester Kern** (z. B. Kaliber immer Nahkampf + Schützer) plus **variable Plätze**, die aus einer Liste gewürfelt werden (mal Fernkampf, mal Reparatur) → Abwechslung auch bei 5 Begegnungen derselben Stufe. Anzahl nach Zone/Stufe.
  - **Werte [geändert 13.12.2026, Nutzer]:** Drohne = **35 % des ARCs, den sie begleitet** (nach dessen Verschleiß: je frischer der ARC, desto stärker die Drohnen); **Schützer** mehr Integrität, weniger Schaden (PH, Balancing Nutzer). Bisher war „≈ 50 % eines ARCs“ angedacht.
  - **2-ARC-Rudel:** jeder ARC bringt seinen eigenen festen Kern mit, die Drohnen richten sich nach ihrem ARC.
  - **Feste Kerne [angenommen 13.12.2026]:** Frontliner (Molok, Kingx, Tendril, Baobab) Fernkampf + Reparatur; DPS (Kaliber, Hysterio, Zenith, Flare) und Sustainer (Trombus, Chlora) Nahkampf + Schützer; Enhancer (Rotor, Bloom) Nahkampf + Fernkampf; Suppressoren (Saboto, Distolio) Schützer + Fernkampf. Gewürfelt werden die fehlenden Arten.
  - **Im Spiel seit 13.12.2026** (Rudelkampf neu, Details `entscheidungen.md`).
  - **Kein Verschleiß** bei Drohnen (Lore: frisch gebastelt); Verschleiß trifft nur den Rudel-ARC.
  - **Im Kampf** normale Gegner: lösen Anspringen aus, zählen für Kill-Beteiligung und Nachwirkung; **nicht fangbar**.
  - **Beute:** je Drohne etwas Schrott (≈ ⅓ eines ARCs, PH).
  - **Rechnung des Nutzers (Ausdauer):** Je Einsatz hat man **einmal Reparatur-Naniten** für die **volle Integrität des Aufgebots**; sie reparieren **nach jedem Kampf automatisch** die verletzten ARCs, bis der Vorrat leer ist (Anzeige oben rechts: Kopf, Integritätsleiste, darunter der Vorrat); effektiv also doppelt so viele ARCs (z. B. 5 im Aufgebot → wie 10). Ein Story-Einsatz hat **etwa 20–30 Kämpfe**. Daran müssen sich Rudelstärke und Drohnenwerte messen.
- **Fang:** Rebond bei **unter 30 % Integrität** → der ARC wird in eine **Kapsel** gepackt, die mit Raketenantrieb vom Feld fliegt. Leben dann noch Drohnen, muss man sie **zu Ende besiegen**. Die Schwelle soll **lesbarer** angezeigt werden.
- **Doppelte Fänge** geben Ressourcen.
- **Skilltree statt Waffenvarianten:** Jeder ARC hat nur noch **eine Waffe**. Begründung: Das Waffenmodul ist auf dem Handy zu klein, gelesen wird der ARC. Anpassung über **Upgrades 1–5**; **Upgrade 5 ist die Keynode** mit einer Entscheidung (z. B. Kingx: „lieber Schaden“ ↔ „lieber Sustain“).
  - **Kosten:** Upgrade n kostet **n Upgrade-Chips** + Material (aus Schrott-Stapeln oder Caches) → 1+2+3+4+5 = **15 Chips** für den vollen Baum; Upgrade 5 zusätzlich **1 Energiekern**.
  - **Energiekerne** liegen in der **Mitte der Explorations-Areale** (im Spiel seit 14.12.2026: Ressource, per Traktorstrahl nach der Kern-Herausforderung; Exploration bei jedem Durchgang). Ressourcen sind damit theoretisch unbegrenzt, aber man muss spielen, um besser zu werden. Grind/Investition ist gewollt (kein Power-Creep im Sinne des Nutzers: Power-Creep = frühe Einheit wird später durch eine bessere ersetzt).
  - **Keynode ändern:** nur durch **Zurücksetzen des ARCs**, danach derselbe Einsatz erneut.
  - **Lesbarkeit:** Die Keynode gegnerischer ARCs lässt sich vor dem Kampf durch **Antippen** sehen.
- **Geklärt 13.12.2026 (Nutzer):**
  - **Fang ist sicher**, sobald die Kapsel gestartet ist, auch wenn man danach gegen die Drohnen verliert.
  - **Upgrade-Chips werden gelootet.**
  - **Upgrade 1–4 sind kleine Entscheidungen** (je zwei Optionen): mal nur zwischen Zahlen (z. B. Kingx Knoten 1: mehr Integrität ↔ mehr Schaden), mal echte Passiv- oder Regeländerungen. Alle Optionen ungefähr gleich viel wert. **Richtung (kein Gesetz):** jeder ARC hat eine Keynode und eine kleine Regeländerung.
  - Ohne Waffenvarianten muss ein ARC keine „Waffe“ im herkömmlichen Sinn tragen: Modelle dürfen **animalischer oder abstrakter** werden, für mehr optische Unterscheidung.
  - Mit Drohnen evtl. **weniger verschiedene ARCs**.
- **Offen:** Wie viele Drohnen je Rudel (Lesbarkeit bei 3 ARCs gegen 1 ARC + Drohnen)? Wie viele ARCs für Akt 1? Zweite Waffen: geklärt 13.12.2026 – je ARC bleibt die passendere Waffe, die andere fliegt raus (`entscheidungen.md`).

## Schiff-Aufrüstung je Akt (Nutzer, 14.12.2026) – ab Akt 2

- Hangar-Plätze bleiben **fest 5**. Das Schiff wird stattdessen **mit jedem Akt** um ein **Modul der Fraktion** aufgerüstet, bei der man war.
- Mögliche Vorteile (Beispiele des Nutzers): **mehr Reparatur-Naniten**, **schneller fliegen**, **ein Rudel verscheuchen**.
- **Energiekerne** braucht man für das **Upgrade-System** (ab Akt 2).
- **[OFFEN]** Welche Fraktion welches Modul gibt, kostet ein Modul Energiekerne, und hängt es am Akt-Ende oder an einem Story-Knoten?
- **Seit 0.4.0 (28.12.2026)** gibt es in Akt 1 vier **Schiffsteile**, die auch die Stufengrenze heben (`game-design.md` 5.5). Das letzte, das *Solaris-Herz*, passt zu dieser Idee: Es kommt am Ende des Akts von der Fraktion, bei der man war.
- **Vorschlag Claude für Akt 2 [ENTWURF]:** Factory 10 gibt die nächsten Teile her, die Grenze steigt von 20 auf etwa 32. **Der Skilltree muss dann mitwachsen,** sonst reichen die Punkte irgendwann für alles, und das willst du nicht (27.12.2026). Am einfachsten: jeder Weg bekommt nach der goldenen Fähigkeit noch eine Strecke, die man nur mit Teilen aus Factory 10 öffnet.
