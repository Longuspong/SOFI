# Tech- und Style-Doc

> Stand: v0.1 · Markierungen wie im Game Design Doc: **[FEST]**, **[ENTWURF]**, **[OFFEN]**

---

## 1. Plattformen [FEST]

| Plattform | Priorität | Weg |
|---|---|---|
| Web / PWA | **Hauptziel** | Vite-Build, Service Worker, installierbar |
| Android | später | Capacitor (WebView) |
| iOS | keine | wird nicht gezielt unterstützt |

- **Hochformat first**, Querformat als Variante (kein Hauptziel).
- **Touch first**, PC als zweite Eingabeform.
- Läuft **offline**, keine Online-Pflicht.

## 2. Technik-Stack [FEST]

- **Sprache:** TypeScript
- **Build:** Vite
- **3D:** Three.js (WebGL2)
- **Menüs/UI:** HTML/CSS über dem 3D-Canvas, mit leichtem Framework (Vorschlag: Preact) **[ENTWURF]**
- **Speichern:** IndexedDB, versionierter Spielstand mit Migrationen, **Export/Import als Datei** (Backup)
- **Android:** Capacitor
- **Tests:** Unit-Tests für die Simulation, Playwright für UI und Screenshots im Handy-Format

**Warum nicht Godot:** Der Web-Export ist auf den Compatibility-Renderer beschränkt, lädt länger und ist im mobilen Browser schwerer. Godots Stärken (Editor, Animationswerkzeuge) nutzt ein Mensch im Editor; hier schreibt Claude allen Code und alle Assets als Text. Mit TypeScript kann Claude das Spiel im Container starten, Screenshots machen und die Bedienung selbst prüfen. Neu bewerten, falls die native Android-App zum Hauptziel wird.

## 3. Architektur [FEST]

```
┌───────────────────────────┐      ┌────────────────────────────┐
│  Simulation (reines TS)   │ ───► │  Darstellung (Three.js)    │
│  - fester Zeitschritt     │ Zu-  │  - interpoliert zwischen   │
│  - deterministisch        │ stand│    Simulationsschritten    │
│  - Zufall mit Seed        │      │  - Effekte, Kamera, Audio  │
│  - keine Grafik, kein DOM │      └────────────────────────────┘
└───────────────────────────┘      ┌────────────────────────────┐
             ▲                     │  UI (HTML/CSS)             │
             │                     │  - Menüs, Tabs, Sammlung   │
   Spieldaten (JSON/TS)            └────────────────────────────┘
   ARCs, Waffen, Battleframes,
   Traits, Fraktionen
```

- **Simulation** ist komplett von Darstellung und UI getrennt und läuft auch headless (Tests, Balancing, evtl. Web Worker).
- **Determinismus:** gleiche Build-Version + gleiche Eingabe = gleiches Ergebnis. Plattformübergreifende Bit-Gleichheit ist ohne PvP nicht nötig. Trotzdem: Seed-RNG, feste Iterationsreihenfolge, feste Tiebreak-Regeln, möglichst Ganzzahl- bzw. Festkomma-Mathematik in der Kampflogik.
- **Datengetrieben:** ARCs, Waffen, Battleframes, Traits und Typ-Passiven sind Daten. Neue Inhalte brauchen keine Änderung am Kampfsystem.
- **Modulare Verhaltensbausteine** statt Sonderfälle:

| Baustein | Funktion |
|---|---|
| Targeting Modifier | Zielprioritäten |
| Movement Modifier | Bewegungsentscheidungen |
| Defense Modifier | defensive Berechnung |
| Aggro Modifier | Gegnerpriorisierung |
| Ally Interaction | Interaktion mit Verbündeten |
| Formation Check | Position anderer Einheiten prüfen |
| Faction Threshold | Fraktionsboni (skalierend mit Obergrenze) |
| Combat Trigger | Effekte bei Kampfereignissen |
| Pulse | Attackpuls / Timepuls / Combatpuls |

## 4. Balancing-Werkzeuge [FEST]

- Headless-Simulator für Massensimulationen (Squads × Gegner-Squads).
- **Power-Creep-Prüfung** (Dominanz- und Ausreißertest, siehe Game Design Doc, Kapitel 8) läuft bei jeder Änderung an den Spieldaten.
- Replays = Seed + Aufstellung + Operator-Eingaben.

## 5. Backend [FEST]

- **Keins.** Spielstand lokal, Backup per Datei.
- **Hosting:** statisch und kostenlos (z. B. Cloudflare Pages; GitHub Pages braucht für private Repos ein bezahltes Konto).
- Sobald etwas Geld oder einen Server braucht, wird das vorher angesprochen. Mögliche spätere Kandidaten: Cloud-Backup über das Google-Drive-Konto des Spielers, Fehlerberichte über einen Gratis-Tarif.

## 6. Performance-Budgets [ENTWURF]

- Zielgerät: günstiges Android-Handy; Untergrenze 30 fps, Ziel 60 fps.
- 10v10 + Projektile + Effekte: Instancing, wenige Draw Calls (Richtwert < 100), Dreiecke im Kampf grob < 200k.
- Erster Download klein halten (Richtwert < 10 MB), Weiteres nachladen.
- **[OFFEN]** Budgets nach dem Kampf-Prototyp mit Messwerten festlegen.

## 7. Grafikstil [FEST]

**Grundsatz:** Alle Assets erstellt Claude. 3D-Modelle entstehen **als Code** (parametrisch zur Laufzeit), nicht als modellierte Dateien. Machbarkeit vor Hochglanz – aber es soll *schön* sein.

- **Look:** Low-Poly, Flat Shading, „SVG in 3D“-Optik. Toon-Shading mit Umrisslinien, leuchtende Akzente.
- **Keine Texturen**, sondern eine Farbpalette (Vertex-Farben / Palettentextur).
- **Kamera:** feste, schräge Iso-Ansicht von oben (spitzer Winkel), nicht drehbar, nur Zoom. Echtes 3D → korrekte Verdeckung ohne Sprite-Reihenfolge.
- **ARCs:** Roboter aus **starren Segmenten**, die sichtbar eine Waffe tragen (humanoid, Panzer, Spinne …); keine Tierformen. Der **Körper** kommt vom Typ (einfache Silhouette + kleiner Typ-Aufbau), die **Waffe** ist ein eigenes Modul an einem festen Anbaupunkt und nie in den Körper eingebaut, damit Waffenvarianten sichtbar wechseln können. Parametrisch aus Daten gebaut (Körperbau, Aufbauten, Waffenmodul, Material, Farben). Varianten kosten dadurch fast nichts.
- **Animation:** ohne Skelett-Rigs. Laufen per Code (einfache inverse Kinematik, Schrittzyklen), Schweben, Rückstoß, drehende Türme, Mündungsfeuer. Ergebnis eher funktional als filmreif. Schwebende Typen brauchen keine Laufanimation.
- **Terrain, Arenen, Effekte:** prozedural (Noise, Shader, Partikel).
- **2D:** UI, Icons, Embleme als SVG (auch über die Design-Oberfläche).
- **Lesbarkeitsregeln:** siehe Game Design Doc, Kapitel 9.

**Teamfarben [FEST]:** Spieler **Blau**, Gegner **Orange** (bleibt bei Rot-Grün-Schwäche unterscheidbar). Die Teamfarbe erscheint am Bodenring und an der HP-Füllung der Lebensleiste und hat immer Vorrang.

**Designsystem [ENTWURF]:** [ARC-Designsystem](https://claude.ai/artifact/Tfj493Yi7sRZUWXmNkutrj) – Tokens, Brand Book, Komponenten und Icons. Der Stand dort ist ein Vorschlag, bis er hier übernommen wird:
- **Stimmung:** Cyber-Sci-Fi auf hellem Grund – die Oberfläche wirkt wie ein präzises Operator-Terminal. Die Lage ist ernst, aber es gibt Raum für Freundschaft und Freude; die Wärme kommt aus Farbe und Sprache, nicht aus weichen Formen. Ein einziges, helles Theme (Creme-Grund, Marineblau als Tinte), kein Dunkelmodus.
- **UI-Form:** gefaste Ecken statt Rundungen (6/10/16px), 2px-Umrisse in Tinte, harte Kante unter tippbaren Elementen, keine weichen Schatten. HUD-Details: Eckklammern, LED-Punkte, Rasterkerben, schräge Puls-Segmente; Operator-Button als Achteck.
- **Schriften:** Chakra Petch (Titel, Buttons, Labels in Versalien, alle Zahlen; Schadenszahlen kursiv), Atkinson Hyperlegible (Text). Beide werden für die PWA lokal mitgeliefert.
- **Fraktionsfarben (Akzent, nie Teamsignal):** Factory 10 Senf, Solaris Blattgrün, Ferronova Karmin, Iskaria Eis-Lila.
- **Weitere Farbrollen:** Elemente, Schild, Pulse (Attackpuls Segmente, Timepuls violett, Combatpuls rosa), Verstärkung und Volltreffer, Oberflächen der Battleframes (Heavy matt/Stahl, Balanced glänzend/Legierung, Assault halbtransparent/Phase).
- **Icon-Stil:** eckige Linienenden, spitze Ecken, gefaste Grundformen, feine Kerben und LED-Punkte.
- **3D-Detailgrad [FEST]:** so detailliert wie möglich innerhalb von Low-Poly/Flat Shading/Umriss/keine Texturen; Molok ist die abgenommene Referenz für den Look. Zahlen und Technik dazu bleiben Entwurf: Detail entsteht aus vielen gefasten Bauteilen (Panzerplatten, Rahmen, Kolben, Kabel, Nieten, Lamellen, Leuchten; Nummern und Warnstreifen als flache Farbflächen). Zwei Detailstufen: **Hangar (LOD0)** mit allem Detail, ≈ 12 k Dreiecke, und **Kampf (LOD1)** ohne Fasen und Kleinteile, ≈ 2 k Dreiecke (20 ARCs ≈ 40 k). Im Kampf werden die starren Segmente eines ARCs zu einem Mesh zusammengefasst (Segment-Matrizen im Shader, kein Skelett) und je Typ instanziert. Referenzmodell: **Molok** im Designsystem (Seite „Molok“, Regeln im Abschnitt „3D-Modellbau“). Zweites Referenzmodell **Zenith** **[FEST, Look abgenommen]** (Seite „Zenith“) für die runde Solaris-Bauweise: facettierte Drehkörper und Blattplatten statt gefaster Quader, Zweihandwaffe mit IK-Armen; Kampfstufe ≈ 2,6 k Dreiecke (runde Fraktionen ≈ 2–3 k, 20 ARCs ≈ 40–60 k).
- **Fraktionsembleme und Icon-Sätze:** Klassen (Frontliner, DPS, Support, Specialist), Battleframes, Elemente, nicht elementare Stati und Buff, Puls.

**[OFFEN]** Proportions- und Größenregeln mit Zahlen; Icons für Kontrolle (Stun, Taunt), Navigation und Typen; Spiellogo.

## 8. Audio [ENTWURF]

- Soundeffekte prozedural (sfxr-Stil).
- **Musik ist die Lücke:** CC0-Musik oder einfache generative Musik. **[OFFEN]**

## 9. Bedienung [FEST]

- Bedienung ist ein Hauptkriterium für Spielbarkeit: alles muss sich verhalten, wie man es erwartet.
- Touch first; Daumenreichweite im Hochformat beachten; Safe Areas (Notch, abgerundete Ecken).
- Terrain: Ziel antippen → Schiff fliegt hin.
- Kampf: Antippen einer Einheit zeigt Details; Operator-Fähigkeit per Timing.
- Audio startet erst nach der ersten Berührung (Browser-Vorgabe).
