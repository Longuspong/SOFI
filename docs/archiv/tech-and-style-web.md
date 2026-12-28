> **Archiv, gilt nicht mehr.** Stand der Web-Fassung vom 17.12.2026, unverändert aufgehoben. Aktuell: [`docs/tech-and-style.md`](../tech-and-style.md).
> Verweise in diesem Text zeigen auf Dateien der Web-Fassung (Commit `b594fae`).

---

# Tech- und Style-Doc

> Stand: v0.1 · Markierungen wie im Game Design Doc: **[FEST]**, **[ENTWURF]**, **[OFFEN]**

---

## 1. Plattformen [FEST]

| Plattform | Priorität | Weg |
|---|---|---|
| Web / PWA | **Hauptziel** | Vite-Build, Service Worker (`src/sw-template.js`, beim Bauen von `vite.config.ts` mit der Dateiliste gefüllt): Spiel startet nach dem ersten Besuch offline, bei neuer Version Knopf „Neue Version – neu laden“; im Dev-Server aus, installierbar; Name **xARC** [FEST], Manifest `public/manifest.webmanifest` |
| Android | später | Capacitor (WebView) |
| iOS | keine | wird nicht gezielt unterstützt |

- **Hochformat first**, Querformat als Variante (kein Hauptziel).
- **Touch first**, PC als zweite Eingabeform.
- Läuft **offline**, keine Online-Pflicht.

## 2. Technik-Stack [FEST]

- **Sprache:** TypeScript
- **Build:** Vite
- **3D:** Three.js (WebGL2)
- **Menüs/UI:** HTML/CSS über dem 3D-Canvas mit eigenen kleinen DOM-Helfern (`src/ui/dom.ts`), ohne Framework [FEST, 6.12.2026: Preact gestrichen, wird nicht gebraucht]
- **Speichern [FEST, 6.12.2026]:** **localStorage** reicht vorerst (der Spielstand ist wenige KB groß); IndexedDB erst, wenn er über ~1 MB wächst. Versionierter Spielstand mit **Migrationskette** (`SAVE_VERSION`, `MIGRATIONS` in `src/meta/state.ts`); ein unlesbarer oder neuerer Stand wird nie überschrieben, sondern unter `…-backup-<Zeit>` gesichert. Gespeichert wird bei jeder Änderung und beim Verstecken der Seite. **Export/Import als Datei** (Backup) unter Optionen → Spielstand; der Import läuft durch dieselbe Prüfung und Migration und ersetzt den Stand erst nach Bestätigung.
- **Android:** Capacitor
- **Tests:** Unit-Tests mit Vitest (`npm test`); Screenshot-Vergleich im Handyformat mit `npm run shots` (Karte, Squad, Areal, Aufstellung, Kampf; feste Uhr und fester Zufall, pixelgenau reproduzierbar; Referenzbilder in `tests/screens/`, neu schreiben mit `npm run shots -- --update`; gelten nur für die Software-Grafik im Container)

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
- **Seitengleichheit (5.12.2026):** Keine Seite darf durch die Verarbeitungsreihenfolge im Vorteil sein. Zielwahl und Bewegung rechnen alle Einheiten aus den Positionen vom Schrittbeginn und bewegen erst danach; Kollisionen werden je Durchlauf gesammelt und gemeinsam aufgelöst; Effekte, die andere Einheiten verschieben (Einholen), wirken erst nach der Angriffsphase; Rundungen relativ zur eigenen Position, damit sie für beide Seiten gleich ausfallen. Ein Test prüft, dass ein Spiegelkampf bis zum Ende exakt symmetrisch bleibt.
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
- **Umsetzung [ENTWURF]:** `npm run balance` (`--quick` für eine kleine Stichprobe, `--strict` beendet mit Fehler bei Befunden). Szenarien: zufällige Gegner-Squads (6 ARCs, zufällige Battleframes, automatisch aufgestellt) × Basis-Squads, in die nacheinander jeder ARC einer Klasse eingesetzt wird; ebenso die drei Battleframes jedes ARCs. Wertung je Szenario: Sieg + verbleibende Integrität bzw. Niederlage − verbleibende gegnerische Integrität. Schwellen (Platzhalter): Ausreißer > 15 Prozentpunkte vom Durchschnitt **der eigenen Klasse** (nur innerhalb der Klasse sind die Szenarien gleich), Statusschaden > 40 % des eigenen Schadens, mehr als 10 % der Kämpfe enden erst in der Kernschmelze. `--meltdown=240000` prüft mit späterer Kernschmelze, ob Kämpfe von selbst enden.
- **Messergebnisse** (Kampfdauer, Todes-Analyse, Siegquoten, Seitenvorteil) stehen in `messungen.md`, die daraus folgenden Änderungen in `entscheidungen.md`.

## 5. Backend [FEST]

- **Keins.** Spielstand lokal, Backup per Datei.
- **Hosting:** statisch und kostenlos (z. B. Cloudflare Pages; GitHub Pages braucht für private Repos ein bezahltes Konto).
- Sobald etwas Geld oder einen Server braucht, wird das vorher angesprochen. Mögliche spätere Kandidaten: Cloud-Backup über das Google-Drive-Konto des Spielers, Fehlerberichte über einen Gratis-Tarif.

## 6. Performance-Budgets [ENTWURF]

- Zielgerät: günstiges Android-Handy; Untergrenze 30 fps, Ziel 60 fps.
- 10v10 + Projektile + Effekte: Instancing, wenige Draw Calls (Richtwert < 100), Dreiecke im Kampf grob < 200k.
- Erster Download klein halten (Richtwert < 10 MB), Weiteres nachladen.
- **[OFFEN]** Budgets nach dem Kampf-Prototyp mit Messwerten festlegen.
- **Testgeräte [FEST, 6.12.2026]:** Nothing Phone 2a (Referenz „günstiges Handy“, muss stabil ≥ 30 fps schaffen, Ziel 60) und Nothing Phone 2.
- **Schatten [FEST, 7.12.2026]:** Im Kampf vorerst **keine Bodenschatten** (wie bisher sichtbar: die Silhouetten-Schatten wurden vom Arenaboden übermalt). Schalter `skinOptions.shadows` in `src/render/arcs/skin.js`; später als **Grafikoption** Silhouette / einfache Ellipse / aus.
- **Grafikkontext:** Kampf und Areal teilen sich einen Renderer (`src/render/gl.ts`); seine Zeichenfläche hängt hinter der Platzhalter-Canvas des gerade sichtbaren Bildschirms, die die Eingaben bekommt. Geht der Grafikkontext verloren (Android im Hintergrund), baut three.js ihn bei Rückgabe neu auf; kommt er bei sichtbarer Seite nach 2 s nicht zurück, entsteht ein neuer Renderer.
- **Auflösung [ENTWURF]:** nach der Messung Option „Grafik: Hoch / Ausgewogen / Akku“.

## 7. Grafikstil [FEST]

**Grundsatz:** Alle Assets erstellt Claude. 3D-Modelle entstehen **als Code** (parametrisch zur Laufzeit), nicht als modellierte Dateien. Machbarkeit vor Hochglanz – aber es soll *schön* sein.

- **Look:** Low-Poly, Flat Shading, „SVG in 3D“-Optik. Toon-Shading mit Umrisslinien, leuchtende Akzente.
- **Keine Texturen**, sondern eine Farbpalette (Vertex-Farben / Palettentextur).
- **Kamera:** feste, schräge Iso-Ansicht von oben (spitzer Winkel), nicht drehbar, nur Zoom. Echtes 3D → korrekte Verdeckung ohne Sprite-Reihenfolge.
  - **Kampf [FEST, 6.12.2026]:** Kamera **leicht schräg**, um 14° um die Hochachse gedreht, damit die eigenen ARCs nicht nur von hinten zu sehen sind; das ganze Spielfeld bleibt im Hochformat im Bild. ARCs im Kampf in **72 %** der Galeriegröße (`UNIT_SCALE` in `arena-view.ts`; Reichweitenringe am Boden schrumpfen nicht mit). Verglichen wurden: so wie bisher, kleiner, kleiner + schräg, kleiner + flachere Kamera, eigene Seite oben; stärkere Schräge (35°) schneidet das Spielfeld im Hochformat ab.
- **ARCs:** Roboter aus **starren Segmenten**; seit 13./14.12.2026 (Nutzer) dürfen sie tierhaft oder abstrakt sein, und die Waffe darf **in den Körper eingebaut** sein (je ARC nur noch eine Waffe, keine Varianten). Gelesen wird der ARC, nicht die Waffe. *Bisher: sichtbare Waffe als eigenes Modul, keine Tierformen.* Parametrisch aus Daten gebaut (Körperbau, Aufbauten, Waffenmodul, Material, Farben). Varianten kosten dadurch fast nichts.
- **Animation:** ohne Skelett-Rigs. Laufen per Code (einfache inverse Kinematik, Schrittzyklen), Schweben, Rückstoß, drehende Türme, Mündungsfeuer. Ergebnis eher funktional als filmreif. Schwebende Typen brauchen keine Laufanimation.
- **Fähigkeiten lesbar (16.12.2026):** jede Fähigkeit zeigt ihren Namen über dem ARC, ihre Fläche im echten Radius und jedes betroffene Ziel (gemeinsame Ebene `src/render/arcs/ability-fx.js`, Modell-Animation je Art der Fähigkeit). Neue Fähigkeiten brauchen dort einen Eintrag; Prüfseite `/animationen.html`.
- **Terrain, Arenen, Effekte:** prozedural (Noise, Shader, Partikel).
- **2D:** UI, Icons, Embleme als SVG (auch über die Design-Oberfläche).
- **Ausnahme Funkbox-Porträts [17.12.2026, Nutzer]:** Die Porträts im Ink-Textblock sind **KI-generierte Bilder** des Nutzers, keine Code-Modelle. Animiert wird nur der Mund (ausgeschnittene Kinnplatte, Sprechlicht, SVG ohne WebGL). Regeln: `docs/portraet-prompts.md`, Prototyp: `docs/prototypen/funkbox-portraet/`.
- **Lesbarkeitsregeln:** siehe Game Design Doc, Kapitel 9.

**Teamfarben [FEST]:** Spieler **Blau**, Gegner **Orange** (bleibt bei Rot-Grün-Schwäche unterscheidbar). Die Teamfarbe erscheint am Bodenring und an der HP-Füllung der Lebensleiste und hat immer Vorrang.

**Designsystem [FEST, im Code übernommen]:** [ARC-Designsystem](https://claude.ai/artifact/Tfj493Yi7sRZUWXmNkutrj) – Tokens, Brand Book, Komponenten und Icons. Die Tokens liegen als `src/design/tokens.json` im Projekt (Kopie aus dem Designsystem); daraus entstehen `src/design/tokens.css` (`npm run tokens`) für die UI und `src/design/palette.ts` für die 3D-Farben (Teamringe, Battleframe-Oberflächen, Fraktionsakzente, Umriss, Arenaboden). Die Schriften kommen lokal über `@fontsource` (offline-tauglich). Ändert sich das Designsystem, wird `tokens.json` neu kopiert. Noch nicht übernommen: Icons und Embleme, Operator-Button als Achteck, Lebensleiste als HTML-Komponente, Schadenszahlen sowie die englischen Spieltexte (die UI ist vorerst deutsch). Inhalt:
- **Stimmung:** Cyber-Sci-Fi auf hellem Grund – die Oberfläche wirkt wie ein präzises Operator-Terminal. Die Lage ist ernst, aber es gibt Raum für Freundschaft und Freude; die Wärme kommt aus Farbe und Sprache, nicht aus weichen Formen. Ein einziges, helles Theme (Creme-Grund, Marineblau als Tinte), kein Dunkelmodus.
- **UI-Form:** gefaste Ecken statt Rundungen (6/10/16px), 2px-Umrisse in Tinte, harte Kante unter tippbaren Elementen, keine weichen Schatten. HUD-Details: Eckklammern, LED-Punkte, Rasterkerben, schräge Puls-Segmente; Operator-Button als Achteck.
- **Schriften:** Chakra Petch (Titel, Buttons, Labels in Versalien, alle Zahlen; Schadenszahlen kursiv), Atkinson Hyperlegible (Text). Beide werden für die PWA lokal mitgeliefert.
- **Fraktionsfarben (Akzent, nie Teamsignal):** Factory 10 Senf, Solaris Blattgrün, Ferronova Karmin, Iskaria Eis-Lila.
- **Weitere Farbrollen:** Elemente, Schild, Pulse (Attackpuls Segmente, Timepuls violett, Combatpuls rosa), Verstärkung und Volltreffer, Oberflächen der Battleframes (Heavy matt/Stahl, Balanced glänzend/Legierung, Assault halbtransparent/Phase).
- **Icon-Stil:** eckige Linienenden, spitze Ecken, gefaste Grundformen, feine Kerben und LED-Punkte.
- **3D-Detailgrad [FEST]:** so detailliert wie möglich innerhalb von Low-Poly/Flat Shading/Umriss/keine Texturen; Molok ist die abgenommene Referenz für den Look. Zahlen und Technik dazu bleiben Entwurf: Detail entsteht aus vielen gefasten Bauteilen (Panzerplatten, Rahmen, Kolben, Kabel, Nieten, Lamellen, Leuchten; Nummern und Warnstreifen als flache Farbflächen). Zwei Detailstufen: **Hangar (LOD0)** mit allem Detail, ≈ 12 k Dreiecke, und **Kampf (LOD1)** ohne Fasen und Kleinteile, ≈ 2 k Dreiecke (20 ARCs ≈ 40 k). Im Kampf werden die starren Segmente eines ARCs zu einem Mesh zusammengefasst (Segment-Matrizen im Shader, kein Skelett) und je Typ instanziert. Referenzmodell: **Molok** im Designsystem (Seite „Molok“, Regeln im Abschnitt „3D-Modellbau“). Zweites Referenzmodell **Zenith** **[FEST, Look abgenommen]** (Seite „Zenith“) für die runde Solaris-Bauweise: facettierte Drehkörper und Blattplatten statt gefaster Quader, Zweihandwaffe mit IK-Armen; Kampfstufe ≈ 2,6 k Dreiecke (runde Fraktionen ≈ 2–3 k, 20 ARCs ≈ 40–60 k).
- **Weitere Referenzmodelle [FEST, Look abgenommen]:** Kingx, Kaliber, Hysterio, Trombus, Rotor (Factory 10) und Baobab, Tendril, Flare, Chlora, Bloom (Solaris) im Designsystem (Gruppe „ARC-Modelle“, je eine Seite). Sie nutzen einen gemeinsamen Baukasten: Gliedmaßen je Fraktion (F10 eckig mit Kolben, Solaris rund mit Blattplatten), IK für Waffenarme, Effekte (Strahl, Bolzen, Blitz, Linie, Hülle, Welle) und ein Bedienfeld, das aus den ARC-Daten entsteht. Gemessen: Hangar 6,9–9,7 k, Kampf 1,5–2,0 k Dreiecke je ARC (inkl. Waffenmodul).
- **Waffenmodul-Regel [ENTWURF]:** Jede Signaturwaffe ist ein eigenes Modul in einer Waffenliste (Name, Anbaupunkt, Zielart, Attackspeed, Bau, Schuss). Der Körper setzt nur den **Anbaupunkt** (F10: viereckige Adapterplatte mit Akzentrand, Solaris: runde Scheibe; an Händen ohne Platte). Puls-Leuchten sitzen am Modul. Eine Waffenvariante ist damit nur ein weiteres Modul für denselben Anbaupunkt; der Körper bleibt unverändert. Im Designsystem lässt sich das Modul abnehmen (Anbaupunkt sichtbar, Angriff und Fähigkeit aus).
- **Modelle im Spiel [FEST für die zwölf abgenommenen Modelle; Technik ENTWURF]:** Alle zwölf Referenzmodelle liegen in `src/render/arcs/`; das ist die **einzige Quelle** [FEST, 6.12.2026, Review C5] für Spiel und Galerie: `kit.js` (Bauteil-Kit, Shader, Gliedmaßen, Bau), `fx.js` (Effekte, ein Pool je Szene), `runtime.js` (ArcRig: Pose, IK, Puls-Leuchten, Angriff und Fähigkeit), `defs/*.js` (je ARC Körper + Waffenmodul), `index.d.ts` (typisierte Schnittstelle). Der Code ist JavaScript mit typisierter Schnittstelle; Stellen, die vom ursprünglichen Designsystem-Stand abweichen, sind mit „Spiel:“ markiert. Die zehn ARCs laufen in **Stilfassung 2** (Stilfassung 1 ist gelöscht, in Git wiederherstellbar; Werkstoff je Fraktion und Battleframe als Shader-Muster, Grundfarbe je Fraktion, Größe je Klasse über `size`, Kennzeichen `v2` im Modell); Molok und Zenith bleiben im abgenommenen Referenz-Look. Molok und Zenith sind dabei auf den gemeinsamen Baukasten umgestellt (Stanzhammer bzw. Linsenkanone als Waffenmodul), Look unverändert; Moloks normaler Hammerschlag ist eine kurze Variante des Stanzschlags (im Designsystem nicht vorgeführt). Im Kampf läuft die Kampfstufe (LOD1, 1,9–4 k Dreiecke je ARC; Test-Obergrenze 4 k); Zustand und Ereignisse kommen aus der Simulation (`fire`, `hit`, `ability`, `chain`, `pull`, `repair` und neu `shield` für Schildgaben), die Modelle schreiben nie zurück. Farben: three.js rechnet linear, die Modell-Shader wandeln wie im Designsystem nach sRGB (Token-Hex = Bildschirmfarbe). Die Kampfkamera hat ihre Nahebene bei 4 Feldern, sonst scheinen Plattenlinien durch. Auf der Karte stehen wilde ARCs als unbewegte Kampfstufe ohne Bodenschatten; ihre Teile werden je Material zu einer Geometrie zusammengefügt (`mergeStatic` in `runtime.js`, ca. 8 Aufrufe je ARC statt 56–156; die Werkstoff-Muster lesen dafür die Segment-Position aus dem Attribut `lpos`). Im Kampf fasst `skin.js` (`RigSkin`, „starres Skinning“) die Segmente eines ARCs je Material zusammen: Jede Ecke kennt ihr Segment (`segi`), die Segment-Matrizen und Leuchtfarben stehen in einer kleinen Float-Textur, die jedes Bild neu geschrieben wird; die Originale bleiben unsichtbar als Träger von Pose, IK und Kolben. Ergebnis: ca. 4 Aufrufe für den ARC plus 4 für den Bodenring (vorher 80–240); Kampf 5 gegen 5 von 1 472 auf 316 Aufrufe. **[OFFEN]** Instanzen je Typ, Bodenring mit zusammenfassen. Ebenso offen: Hangar-/Detailansicht mit LOD0 im Spiel (in der Galerie vorhanden).
- **Stilfassung 2 [FEST, Richtung entschieden 5.12.2026, Look aller zehn ARCs abgenommen 5.12.2026]:** Die ARCs sollen sich stärker unterscheiden, damit man Fraktion und Rolle auf einen Blick erkennt.
  - **A · Größe je Klasse:** Frontliner größer und breiter (Baobab ×1,2), Supports kleiner und kompakter (Trombus, Rotor ×0,9). ~~Der Battleframe verändert die Größe zusätzlich.~~ (Battleframes verworfen, 10.12.2026)
  - **B · Eigene Körperbauten:** nicht jeder ARC auf zwei gleichen Beinen; jeder ARC soll schon an der Silhouette erkennbar sein.
    - Factory 10: Kingx Gorilla-Bau (kurze Beine, Arme bis zum Boden), Kaliber schlank und kniend (Stützbein am 6.12.2026 entfernt), Hysterio ~~schwebender Turm~~ seit 14.12.2026 **Schneidskorpion** (sechs Beine, Laser an der Schwanzspitze), Saboto (neu) **Einrad-Saboteur**, Trombus seit 15.12.2026 **Schildwagen** (Ketten, Turm vorn, Projektorschale auf hohem Mast), Rotor seit 15.12.2026 **Kreisel** (Scheibe auf einer Spitze, ~~Läuferbeine~~).
    - Solaris: Baobab auf Wurzelsockel, Tendril auf kriechenden Ranken, Flare schwebend über einem Leuchtring, Chlora als Vierbeiner, Bloom als wandelnde Blüte mit Stummelbeinen.
  - **C · Typ-Aufbau als Erkennungsmarke:** etwa doppelt so groß wie bisher (z. B. Abluftschlote, Zielsensor, Kühlrippen, Rückentank, Schwungrad, Blätterkrone, Rankenbündel, Spulenkranz, Blattfächer, Blütenkelch), damit er aus der Iso-Sicht wirkt.
  - **D · Grundfarbe je Fraktion:** ändert die Regel „Fraktion nur als Akzent“. **[Überholt 11.12.2026]** Grundfarben jetzt nach game-design 4.1: Factory 10 Fabrikstahl (Akzent schwarz-gelbe Absperrbanner), Solaris Chlorophyll-Grün (Akzent Blumen; vorher Elfenbein-/Borkentöne), Ferronova schwarzer Obsidian (Rot), Iskaria Diamantstahl hellblau bis weiß (dunkelblauer Saphir). Battleframes entfallen. Teamfarben bleiben allein beim Bodenring.
  - **Werkstoff je Fraktion [FEST, 10.12.2026, Nutzer]:** Das Material ist immer das der Fraktion: **Factory 10 = Fabrikstahl**, **Solaris = Holz/Pflanze (Chlorophyll-Grün)**, **Ferronova = schwarzer Obsidian**, **Iskaria = Diamantstahl** (Farben und Akzente: game-design 4.1, 11.12.2026). Battleframes sind verworfen. Welche der bisherigen Shader-Muster (z. B. Holzmaserung) bleiben, wird bei der Umsetzung entschieden. *Alter Stand (5.12.2026):* Factory 10 bleibt Industriemetall: Heavy = Stahl (matt), Balanced = Legierung (glänzend), Assault = Phase (durchscheinend). Solaris ist aus natürlichen Werkstoffen „gewachsen“: Heavy = Stein (matte Flecken in groben Farbstufen), Balanced = Holz (Maserung als Streifen), Assault = Onyx (dunkelgrün, helle Bänder, durchscheinend wie Phase). Die Muster entstehen im Toon-Shader aus der Modellposition als harte Farbstufen, ohne Texturen; nur die Rumpfflächen bekommen den Werkstoff, Rahmen, Akzente und Leuchtteile nicht.
  - **Kampfstufe reicher:** große Platten behalten ihre Fasen, Drehkörper bekommen mehr Seiten. Gemessen 2,4–3,7 k Dreiecke je ARC (20 ARCs ≈ 65 k, Ziel < 200 k); Nieten, Kabel und Ziffern bleiben weg.
  - Umgesetzt an allen zehn ARCs. Alle zehn sind abgenommen (5.12.2026).
  - **ARC-Galerie:** `/galerie.html` (Code `src/galerie.ts`) zeigt alle zwölf Modelle direkt aus `src/render/arcs/`. Schalter: Battleframe (veraltet, 10.12.2026), Detailstufe (Hangar = LOD0, Kampf = LOD1, mit Dreieckszahl je ARC), Drehen, Angriff, Fähigkeit (Kampfgröße = volle Größe seit 7.12.2026). Der frühere Ordner `design/arc-modelle/` (Stilfassung 1, Einzelseiten, eigene Kopie des Baukastens) ist gelöscht. **Neuer ARC:** `src/render/arcs/defs/<name>.js` anlegen, in `index.js` eintragen und in `ORDER` in `src/galerie.ts` (und `src/portraets.ts`) aufnehmen. **Regel [FEST, Nutzer 16.12.2026]: Jedes ARC-Modell braucht drei Fassungen: Detailversion (Hangar, LOD0), Kampfversion (LOD1, schlank mit Erkennungsteilen) und Profilbild** (Bildausschnitt in `src/render/arc-portrait-framing.ts` + PNG `docs/profilbilder/<arc-id>.png` aus `npm run profilbilder`). `tests/arc-models.test.ts` prüft das für jeden ARC; Übersicht in `docs/profilbilder/README.md`.
- **Fraktionsembleme und Icon-Sätze:** Klassen (Frontliner, DPS, Support, Specialist), ~~Battleframes~~, Elemente, nicht elementare Stati und Buff, Puls.

**[OFFEN]** Proportions- und Größenregeln mit Zahlen; Icons für Kontrolle (Stun, Taunt), Navigation und Typen; Spiellogo (Name steht: **xARC** [FEST]; App-Icon und Favicon sind ein Render des Referenzmodells Molok im Stanzschlag als PNG in `public/`: `favicon-16.png`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`).

## 8. Audio [ENTWURF]

- Soundeffekte prozedural (sfxr-Stil).
- **Musik [FEST]:** mit **BeepBox** komponiert (eigene Sitzung). **[OFFEN]** Export-/Abspielweg.

## 9. Bedienung [FEST]

- Bedienung ist ein Hauptkriterium für Spielbarkeit: alles muss sich verhalten, wie man es erwartet.
- Touch first; Daumenreichweite im Hochformat beachten; Safe Areas (Notch, abgerundete Ecken).
- Terrain: Ziel antippen → Schiff fliegt hin.
- Kampf: Antippen einer Einheit zeigt Details; Operator-Fähigkeit per Timing.
- Audio startet erst nach der ersten Berührung (Browser-Vorgabe).

## 10. Umsetzungsstand und Annahmen des Kampf-Prototyps [ENTWURF]

Code: `src/sim` (Simulation, headless), `src/data` (Spieldaten), `src/render` (Three.js), `tests` (Vitest). Start: `npm run dev`, headless: `npm run sim`, Tests: `npm test`.

Stand Bedienung im Kampf: Aufstellung per Ziehen und Ablegen auf dem Hexraster (belegtes Feld → Tausch), „Auto“, Start, **Landung** (ca. 1,5 s, Antippen überspringt), Rebond-Button (Ring wilder ARCs unter der Schwelle blinkt gelb), 1×/2×, **Antippen einer Einheit zeigt Details** (Typ, Klasse, Battleframe, Leben/Schild, Waffe, Puls).

**MVP Schritt 2 (5.12.2026):** Code in `src/meta` (Spielstand `state.ts`, Ökonomie `economy.ts`, Welt/Terrain-Generierung `world.ts`, headless und getestet), `src/ui` (Screens als HTML/CSS), `src/render/terrain-view.ts`.
- Ablauf: Hauptmenü mit 6 Tabs → Sternkarte (Schiff fliegt zur Fraktion) → Areal-Menü (3 Solaris-Areale, nacheinander freigeschaltet; befreites Areal „neu erkunden“ = neues Terrain) → Terrain (Ziel antippen, Schiff fliegt hin; Schrott, Erz, Caches werden beim Ankommen eingesammelt; Rudel → Zusammensetzung und Aufstellung → Kampf) → Ergebnis (Beute, Fang, Pity, Rebond-Abklingzeit).
- Story-Menü auf der Karte: 3 Kapitel mit Platzhaltertext, freigeschaltet mit den Arealen.
- Squad: 3 Squads mit gespeicherter Formation (Tippen: ARC, dann Feld); jeder ARC höchstens einmal je Squad; Hangar 5. Änderungen in der Kampf-Aufstellung werden in den aktiven Squad übernommen.
- *(Code-Stand, überholt 11.12.2026: Fang liefert Baupläne, Bauen statt Reparieren, kein Umbau; siehe game-design 3.2)* Sammlung: Wracks reparieren/recyceln (Wahl nach 17.9), ARC-Details, Umbau mit Bauplan. Lager: Ressourcen, Caches öffnen, Baupläne recyceln. Schiff: Rebond-Status, Fangchance, Hangar, Anpassung angedeutet. Optionen: Kampfsimulator, Spielstand zurücksetzen.

**Umbau Kampfformen und Einsatz (6.12.2026):**
- `src/sim/arena.ts`: Arena als Daten (`ArenaDef`: Form Rechteck/Kreis/Sechseck, Größe, Hindernisse, Zaun, Begegnungsart). `slotPos` bildet die Hexfelder der Formation je Begegnungsart auf die Arena ab, `contain` hält ARCs im Rand, `losBlocked` prüft die Sichtlinie. Aufstellungsfelder liegen `SLOT` = 1,5 Felder auseinander (7.12.2026). Standard für Tests und Balancing ist die längliche Arena (7 × 14 Aufstellungsfelder = 10,5 × 21 Felder) frontal ohne Hindernisse.
- Simulation: `Placement.hpPm` (Leben zu Kampfbeginn: Verschleiß bzw. Abnutzung), `BattleSetup.arena`; Ausweichen um Felsen entlang der Tangente; Zaun ohne Schaden; Verschieben an den Zaun oder auf einen anderen ARC setzt `Unit.brokenUntilMs` (Gebrochen, `BROKEN_MS`, Rüstung 0) in `onDisplaced`.
- `src/meta/mission.ts`: Einsatz (Leben je ARC, Ausgefallene, Standort), rein und getestet. `island.ts`: Plan der runden Insel rein aus dem Seed (Ringe, Pässe 3 / 2 / 1, Abschnitte, Fluss, Einstieg, Kern-Typ) und `islandBlocked` (Klippenrand, Bergringe außerhalb der Pässe, Fluss, Kernstück); dieselbe Quelle nutzt die Darstellung `src/render/areal3d/areal.js`. `world.ts`: Areal im freien Flug auf dieser Insel, Rudel mit Rolle (Wächter, streifend, Kern) und Blickrichtung, Funde je Abschnitt, freie Plätze. Wegsuche `findPath`: Dijkstra mit Binärheap auf einem Raster um die Insel (1 Feld = 1 Einheit, etwa 240 × 240, 8 Nachbarn, keine Ecken schneiden), Reviere unbesiegter Rudel je nach Modus `packs`: `'avoid'` (Standard, Spiel: Revier kostet × 8, wird nur durchflogen, wenn es keinen anderen Weg gibt, die Glättung schneidet keine Reviere), `'block'` (gesperrt mit Radius `blockR`, Standard Revier; für die Prüfung der Areal-Gestaltung mit Leine + Kontakt), `'ignore'`. Danach Sichtlinien-Glättung. Tests prüfen: mit `'block'` (Leine + Kontakt) ist der Kern ohne Siege unerreichbar, im Standard erreichbar; nach allen Siegen jede Ressource erreichbar.
- **Sichtweite im Areal:** reine Darstellungslogik in `terrain-view.ts` (kein Kampf-Zustand): Versatz des Rudels vom Revier-Mittelpunkt Richtung Schiff (höchstens `LEASH`), Kontakt bei `CONTACT` → `onContact`. Während ein Menü offen ist, ruhen die Rudel. Konstanten in `world.ts`.
- **Kontakt → Aufstellung [FEST, 7.12.2026]:** `terrain-screen.ts` ruft direkt `startBattle` mit `roster` (alle einsatzbereiten Squad-ARCs mit Leben und Squad-Feld), `fielded` (Vorschlag), `fieldMax` = Rudelgröße und `locked` (kein Verlassen). `battle-screen.ts` zeigt die Leiste `#bench` unten im HUD: antippen = aufs Feld (bei vollem Feld tauscht es mit dem gewählten ARC), ziehen = auf ein Feld setzen, ein ARC vom Feld auf die Leiste gezogen = zurück. `onFormation` schreibt die gewählten Felder in die Squad-Formation zurück.
- **Waffenmerkmale:** `WeaponDef.trait` (`pounce`, `shieldByNeed`); Ereignis `pounce` für den Sprungbogen in der Darstellung. Neue Verschiebungen (Stoßen) rufen `onDisplaced` auf.
- **Kampfoptik (14.12.2026):** Im Kampf schlanke Kampfstufe ohne Umrisse je Bauteil und ohne Plattenlinien; nur ein Umriss um die Silhouette jedes ARCs (`src/render/silhouette.ts`), Kleinteile unter 0,09 Feld entfallen, Maßstab 0,66. Siehe `docs/entscheidungen.md`.
- **Umrisse:** Die Umrissbreite ist in Pixeln. Bei kleinen ARCs auf dem Bildschirm wurde sie dicker als die Modelle selbst und ließ sie schwarz wirken. Jetzt wird sie mit der Bildschirmgröße eines Feldes skaliert (Bezug 42 px je Feld, Faktor 0,3–1), in Kampf und Areal.
- Darstellung: ARCs im Kampf in voller Größe (seit 7.12.2026, vorher 0,72). Kamera mit fester Blickrichtung; sie passt Blickpunkt, Abstand und Bildverschiebung so an, dass ein Ausschnitt zwischen die HUD-Leisten passt: bei der Aufstellung beide Aufstellungsbereiche plus Rand (gegnerische Felder statt Gegner-Positionen, damit die blinde Aufstellung nichts verrät), **seit 17.12.2026 (Nutzer) bleibt dieser Abstand im ganzen Kampf und auch beim freien Setzen (frontaler Aufstellungsbereich als Maß), kein Zoom; im Kampf nur seitlicher Schwenk auf die Mitte der lebenden Einheiten, höchstens bis 0,4 Felder über den Arenarand (`follow` in `arena-view.ts`)**. *Bisher: im Kampf die lebenden ARCs plus 0,9 Felder Rand, gezoomt.* Arena für Rudelkämpfe: Sechseck 13 Felder (`PACK_ARENA_SIZE`). Leisten über dem ARC: `unit-bars.ts` (HP-Leiste als Shader mit Strichen je `HP_PER_TICK`, Zustands-Symbole als Canvas-Texturen). Simulator-Einstellungen in `localStorage` (`arc-sim-config-v3`).
- Spielstand in `localStorage` (Schlüssel `arc-autobattler-save-v1`), Meta-Zufall deterministisch über Spielstand-Seed + Zähler.

Annahmen Schritt 2 (Platzhalter):
- **Start-Squad:** Molok, Kingx, Kaliber, Hysterio, Trombus (Balanced). Rotor ist im MVP nicht erhältlich (nur Solaris wird gefangen). *(Überholt 11.12.2026: Factory-10-ARCs sind im Exploration-Areal Absturzstelle fangbar, story.md 7b; Rotor eingeschlossen.)*
- **Kosten:** Reparatur 30 Schrott + 10 Erz + 10 Fraktionsressource; Umbau 20 Schrott + 20 Erz + 15 Fraktionsressource; Recyceln 16 Schrott + 6 Fraktionsressource (+ Bauplan) bzw. ×1,5 nur Ressourcen; Bauplan recyceln 5 Schrott.
- **Funde:** Rudel-Beute je ARC 4 Schrott + 2 Fraktionsressource; 15 % Chance auf einen normalen Cache je Sieg; Schrott-Stapel 10–20, Erz 12–20.
- **Caches:** Normal 3 Gegenstände (60/30/9/1 % gewöhnlich/ungewöhnlich/selten/sehr selten), Groß 6 (55/32/11/2 %), Deluxe 1 sehr selten + 5 (mind. ungewöhnlich). Gewöhnlich = Schrott, ungewöhnlich = Erz, selten = Fraktionsressource, sehr selten = Bauplan der Fraktion.
- **Areale:** Lichtung (Rudel 2–3 aus Tendril/Chlora/Bloom/Flare, 4 Rudel), Wurzelhain (4–5 aus Baobab/Tendril/Chlora/Zenith, 5 Rudel), Sonnenfeld (6–7 aus allen 6, 5 Rudel). Ein Drittel Monotyp, sonst bis 3 Typen je nach Größe.
- **Terrain:** 40 × 64 Einheiten, Wertrauschen, Farbe je Dreieck nach Höhe; Wächter-Rudel stehen Rücken an Rücken quer zum Weg, streifende Rudel als lockere Gruppe mit langsamer Drift und Umschauen.

Annahmen, die in den Docs noch nicht festgelegt sind (Platzhalter, beim Balancing prüfen):
- **Reichweite** wird von Rand zu Rand der Kollisionskreise gemessen.
- **Aufstellung:** 3 Hexreihen je Seite, vordere Reihe 8 Felder von der gegnerischen entfernt.
- **Kernschmelze-Kurve:** ab Beginn (120 s) 1 % des Maximums je Sekunde, +0,2 Prozentpunkte je weitere Sekunde.
- **Blutrausch:** je bis +26,5 % Schaden und Attackspeed (zusammen ×1,6), linear mit fehlendem Leben.
- **Burnout-Tick:** 4 Schaden je 250 ms. Elementarbelastung zerfällt nach 3 s um 10 je Schritt.
- **Vorlauf und Projektiltempo** je Waffe in `src/data/factory10.ts` (mit „PH“ markiert).
- **Fähigkeiten** wirken ohne eigenen Vorlauf; Dauerschnitt kanalisiert (keine Angriffe, keine Bewegung).
- **Shielder-Passive:** ohne lebenden Frontliner geht die Schildgabe an den Verbündeten mit dem geringsten Schild in %.
- **Lancer** nutzt vorerst das Verhalten „bleibt auf maximaler Reichweite“; die Linien-Positionierung fehlt noch.
- **Bastion:** Schutzwall-Radius 2 Felder (Mitte Bastion bis Rand Verbündeter). Umgeleiteter Schaden wird mit Bastions eigener Rüstung/Schild verrechnet. Verhalten „zwischen Gegner und Backline“ fehlt noch (rückt vor wie ein normaler Frontliner). „Wurzeln schlagen“ erst, wenn ein Gegner höchstens 1 Feld über Reichweite steht.
- **Warden:** „Gefährlichkeit“ = Waffen-Rohschaden pro Zeit (Schaden × Treffer × Attackspeed × Power). Nahkämpfer = Zustellart Nahkampf. Einholen zieht bis zur Berührung, höchstens 3 Felder, aus jeder Entfernung.
- **Heliostat:** Aufheizen zählt ab dem ersten Schuss auf das Ziel; Strahl trifft ohne Flugzeit.
- **Conduit:** „Gegner mit Statuseffekt“ = Burnout oder Provokation. Sprung zum nächsten Gegner (Rand zu Rand ≤ 2 Felder), dann nächster am Angreifer.
- **Medic:** Überschuss der Reparatur wird Schildgabe (kann Overshield werden).
- **Kollisionsradien und Vorläufe** der Solaris-ARCs in `src/data/solaris.ts` (PH).
