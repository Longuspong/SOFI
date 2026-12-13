# Ideen-Parkplatz

> Neue Ideen bis zum Vertical Slice landen hier, nicht im Game Design Doc (Entscheidung 6.12.2026, C3).
> Nach dem Slice wird gemeinsam entschieden, was davon in die Spezifikation kommt.

- Aufstellung wichtiger machen über Mobilitätsfähigkeiten, Passiven und Waffenmerkmale (game-design 11, Punkt 17; nach dem Slice)
- Twist „der Spieler ist ein Original-ARC aus der Zeit vor allen Anpassungen (Urbauplan)“; verworfen 7.12.2026, evtl. später wieder aufgreifen
- **KI „natürlich“ [Prototyp 12.12.2026, nur im Kampfsimulator, Schalter KI Natürlich/Alt]:** Eine Zielregel für alle ARCs (nächster Gegner, Ziel wird gehalten; keine Zielregeln je Typ). Zielprüfung alle 0,5 s (Reaktionszeit). Zielwechsel nur bei Tod, Provokation, Sprung, **Notwehr** (ein Nahkämpfer greift mich aus Nahkampfnähe an und mein Ziel greift nicht mich an; zwei Frontliner im Duell bleiben also beieinander) oder wenn das Ziel außer Reichweite ist und ein anderer Gegner in Reichweite. Fernkämpfer und Supports stehen still, solange sie frei schießen können; greift sie ein Nahkämpfer an, **kiten** sie (75 % Tempo, am Zaun seitlich weg). Nahkämpfer laufen nicht am Tank vorbei; Zielwechsel zur Backline nur über Fähigkeiten (z. B. Sprung, Exekutor-Schlag). Wer auf sein Ziel zuläuft, geht ein Stück in die Reichweite hinein (30 %, höchstens 0,7 Felder), statt an der Grenze zu zappeln. Dazu Schadensfaktor ×1/×2/×3 im Simulator. Vergleich: `npm run ki`. Werte PH.
  - Erster Befund (3 gegen 3, Sechseck 13): Mit der natürlichen KI bewegen sich die ARCs mehr. Solange aber kein Nahkämpfer die Backline erreicht, bleibt es ein Standbild, und Kämpfe mit Tank + Fernkampf + Support dauern bei ×1 etwa 70 s. Bewegung entsteht erst durch Fähigkeiten, die Nahkämpfer an die Backline bringen, und durch kürzere Kämpfe.
  - Darstellung (gilt für alle Kämpfe, 12.12.2026): Gehen und Zielen flackern nicht mehr (Hysterese über das geglättete Tempo); der Schritt-Takt folgt dem Tempo; rückwärts laufen die Beine rückwärts, seitlich gibt es Seitschritte; Fernkämpfer zielen beim Zurückweichen weiter; der Körper lehnt in die Laufrichtung und dreht sich etwas langsamer.

## Wilde Rudel mit Drohnen, Fang per Kapsel, Skilltree statt Waffenvarianten [Idee des Nutzers, 12./13.12.2026]

Noch nicht entschieden, nur festgehalten. Würde bei Annahme mehrere [FEST]-Punkte ersetzen (Waffenvarianten, Akt 2 „Waffen-Upgrades“, Rudel-Zusammensetzung, Rebond-Impuls).

- **Drohnen:** Wilde ARCs haben **Drohnen als Begleiter**. Drohnen sind kleinere Einheiten mit weniger Integrität und Schaden als ein ARC und füllen die **Rollen, die dem ARC fehlen** (z. B. DPS-ARC + Nahkampf-Drohnen; Tank-ARC + Support- und DPS-Drohne). Folge: Kämpfe gegen wilde Rudel sind nicht mehr symmetrisch, **Mutterschiff-Kämpfe** (ARCs gegen ARCs) werden etwas Besonderes, das Fangziel ist eindeutig.
  - Vorschläge (Claude, offen): Drohnen aus Schrott gebaut (Lore: wilde ARCs sammeln Ressourcen), droppen Schrott; Spieler hat keine Drohnen; Anzahl/Art der Drohnen als Schwierigkeitsregler je Areal; Nahkampf-Drohnen bringen Bewegung in den Kampf (Befund KI-Prototyp).
- **Fang:** Rebond bei **unter 30 % Integrität** → der ARC wird in eine **Kapsel** gepackt, die mit Raketenantrieb vom Feld fliegt. Leben dann noch Drohnen, muss man sie **zu Ende besiegen**. Die Schwelle soll **lesbarer** angezeigt werden.
- **Doppelte Fänge** geben Ressourcen.
- **Skilltree statt Waffenvarianten:** Jeder ARC hat nur noch **eine Waffe**. Begründung: Das Waffenmodul ist auf dem Handy zu klein, gelesen wird der ARC. Anpassung über **Upgrades 1–5**; **Upgrade 5 ist die Keynode** mit einer Entscheidung (z. B. Kingx: „lieber Schaden“ ↔ „lieber Sustain“).
  - **Kosten:** Upgrade n kostet **n Upgrade-Chips** + Material (aus Schrott-Stapeln oder Caches) → 1+2+3+4+5 = **15 Chips** für den vollen Baum; Upgrade 5 zusätzlich **1 Energiekern**.
  - **Energiekerne** liegen in der **Mitte der Explorations-Areale**. Ressourcen sind damit theoretisch unbegrenzt, aber man muss spielen, um besser zu werden. Grind/Investition ist gewollt (kein Power-Creep im Sinne des Nutzers: Power-Creep = frühe Einheit wird später durch eine bessere ersetzt).
  - **Keynode ändern:** nur durch **Zurücksetzen des ARCs**, danach derselbe Einsatz erneut.
  - **Lesbarkeit:** Die Keynode gegnerischer ARCs lässt sich vor dem Kampf durch **Antippen** sehen.
- **Offen:** Woher kommen Upgrade-Chips? Was bringen Upgrade 1–4 (feste Werte oder kleine Wahl)? Endet der Kampf, wenn der ARC gefangen ist und die eigenen ARCs danach gegen die Drohnen verlieren – bleibt der Fang? Wie viele Drohnen je Rudel (Lesbarkeit bei 3 ARCs gegen 1 ARC + Drohnen)?
