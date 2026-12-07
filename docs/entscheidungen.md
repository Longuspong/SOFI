# Entscheidungen

> Datiertes Log: was entschieden wurde und warum. Die Regeln selbst stehen in der Spezifikation (game-design.md, tech-and-style.md, glossar.md, story.md).

## 6.12.2026 – Externes Review (Code und Docs)

| Punkt | Entscheidung | Warum |
|---|---|---|
| Teil 1: A1–A5, B1–B3, B6, B7, C1, C6 | Ohne Rückfrage umsetzen | reine Verbesserungen (Datensicherheit, Performance, Werkzeuge), keine Änderung an Optik oder Spielgefühl |
| **B4** Blob-Schatten | Silhouetten-Schatten bleibt Standard; **einfacher Schatten als Grafikoption** (7.12.2026). **Nachtrag 7.12.:** Die Kampfschatten waren nie sichtbar (Boden übermalte sie); sie bleiben **vorerst aus**, später Grafikoption Silhouette / Ellipse / aus | Der Silhouetten-Schatten gehört zum abgenommenen Look, ist aber ein großer Kostenpunkt; so kann man auf schwachen Geräten wählen |
| **B5** Auflösung | **Ja, nach der Messung (B1)**: Option „Grafik: Hoch / Ausgewogen / Akku“, automatisches Absenken nur, wenn nötig | Schärfe gegen Bildrate erst mit echten Zahlen abwägen |
| **C2** Docs aufteilen | **Ja**: Spezifikation, `entscheidungen.md`, `messungen.md` | weniger veralteter Text in den verbindlichen Docs |
| **C3** Feature-Freeze | **Ja**: keine neuen Systeme bis zum Vertical Slice; neue Ideen in `ideen.md` | Scope Creep vermeiden |
| **C3** Vertical Slice | **Tutorial bis Ende von Akt 1 (Solaria)**, spielbar auf dem Nothing Phone 2a mit ≥ 30 fps | erstes komplett fertiges Stück Spiel; alles, was Akt 1 braucht, ist erlaubt |
| **C4** Simulator | **Hindernisse und Flucht kommen ins Spiel**; Begegnungsarten und Kreisarena werden „Experimentell“ und nicht weiterentwickelt | Hindernisse machen Areale unterschiedlich, Flucht passt zum Fangen |
| **C5** Modellcode | **Eine Quelle**; Stilfassung 1 wird **gelöscht** (in Git wiederherstellbar) | keine Handarbeit, keine Abweichung zwischen Galerie und Spiel |
| **D1** Passiver Spieler | **Geändert 7.12.2026:** nur 2× Tempo (gewähltes Tempo wird gemerkt). **Kein „Ergebnis sofort“**: das Zuschauen ist der Kern des Autobattlers. Kampfdauer und Schaden regelt der Nutzer selbst beim Balancing-Durchgang. Aufstellung wichtiger machen nach dem Slice | Entscheidung des Nutzers |
| **D2** Start-Squad | **Geändert 7.12.2026:** Claude ändert **keine** Balancing-Werte. Der Nutzer geht später jeden ARC durch (Passive, Werte, Waffe, Fähigkeit) und passt den Schaden selbst an | Entscheidung des Nutzers |
| **E2** Dialoge | **Ink** (`inkjs`) | Verzweigungen für spätere Akte; Texte ohne Code lesbar |
| **E3** Porträts | **Menschen** (teils Cyborgs, Helme) bzw. Roboter (Factory 10), siehe story.md 5.1. Erzeugt mit einem **Büsten-Generator** wie bei den ARC-Modellen, mit kleinen Varianten je Gefühl und ggf. offenem Mund/Visier zum Sprechen | gleicher Stil wie die Modelle; Look wird wie bei Molok abgenommen |

## 7.12.2026 – Story-Klärung

| Punkt | Entscheidung |
|---|---|
| Twist | Ursprungs-ARC verworfen; der Spieler ist ein **Monarc**, der nächste Meilenstein |
| Start | Tutorial: je Rolle einer von zwei F10-ARCs zur Wahl, Kampf gegen den anderen (mit Verschleiß) |
| Elemente | gibt es schon vor Akt 3; Ferronova schaltet die **Elementar-Anpassung** frei |
| Name | **Ferronova** bleibt |
| Schiff | Der Frachter trug mehrere Mutterschiffe, eines gehört dem Monarc; Reparatur im Außenposten |
| Begegnungen | nur Schiffskämpfe sind ein eigener Kampftyp; sonst eigene Karten mit linearen Wegen; Ruinen im Slice nur angedeutet; Armee = mehrere Kämpfe hintereinander |
| Areale | Story-Areale linear, die drei bestehenden Areale werden optionale Exploration |
| Akt-Karte (K19) | Vorschlag angenommen: Karte je Planet/Akt mit Missionsknoten, Story-Areale linear, die drei bestehenden Areale als optionale Exploration, freier Flug nach der Schiffsreparatur im Außenposten |
