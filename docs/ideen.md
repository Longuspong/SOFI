# Ideen-Parkplatz

> Neue Ideen bis zum Vertical Slice landen hier, nicht im Game Design Doc (Entscheidung 6.12.2026, C3).
> Nach dem Slice wird gemeinsam entschieden, was davon in die Spezifikation kommt.

- Aufstellung wichtiger machen über Mobilitätsfähigkeiten, Passiven und Waffenmerkmale (game-design 11, Punkt 17; nach dem Slice)
- Twist „der Spieler ist ein Original-ARC aus der Zeit vor allen Anpassungen (Urbauplan)“; verworfen 7.12.2026, evtl. später wieder aufgreifen
- **KI „natürlich“ [Prototyp 12.12.2026, nur im Kampfsimulator, Schalter KI Natürlich/Alt]:** Eine Zielregel für alle ARCs (nächster Gegner, Ziel wird gehalten; keine Zielregeln je Typ). Zielprüfung alle 0,5 s (Reaktionszeit). Zielwechsel nur bei Tod, Provokation, Sprung, **Notwehr** (ein Nahkämpfer greift mich aus Nahkampfnähe an und mein Ziel greift nicht mich an; zwei Frontliner im Duell bleiben also beieinander) oder wenn das Ziel außer Reichweite ist und ein anderer Gegner in Reichweite. Fernkämpfer und Supports stehen still, solange sie frei schießen können; greift sie ein Nahkämpfer an, **kiten** sie (75 % Tempo, am Zaun seitlich weg). Nahkämpfer laufen nicht am Tank vorbei; Zielwechsel zur Backline nur über Fähigkeiten (z. B. Sprung, Exekutor-Schlag). Dazu Schadensfaktor ×1/×2/×3 im Simulator. Vergleich: `npm run ki`. Werte PH.
  - Erster Befund (3 gegen 3, Sechseck 13): Mit der natürlichen KI bewegen sich die ARCs mehr. Solange aber kein Nahkämpfer die Backline erreicht, bleibt es ein Standbild, und Kämpfe mit Tank + Fernkampf + Support dauern bei ×1 etwa 70 s. Bewegung entsteht erst durch Fähigkeiten, die Nahkämpfer an die Backline bringen, und durch kürzere Kämpfe.
