# ARC-Modelle

Parametrische 3D-Modelle aller ARCs, die Referenzmodelle Molok und Zenith und die ARC-Galerie. Alles entsteht im Code aus Grundkörpern: Low-Poly, Flat Shading, Toon mit Umrissen, keine Texturen. Die Regeln dazu stehen in `docs/tech-and-style.md` (3D-Detailgrad, Waffenmodul-Regel, Stilfassung 2).

Das ist der abgenommene Formstand und die Vorlage für die Modelle im Spiel. Die Spielfassung (TypeScript unter `src/render/`, Segmente zu einem Mesh zusammengefasst, instanziert) wird daraus abgeleitet; dieser Ordner wird nicht vom Spiel geladen.

## Seiten bauen

```bash
python3 design/arc-modelle/build.py
```

Die Seiten landen in `design/arc-modelle/dist/` (nicht eingecheckt) und laufen direkt im Browser; Three.js 0.160.0 kommt vom CDN.

- `arc-galerie.html`: alle zehn ARCs auf einer Szene. Schalter: Stil Alt/Neu, Battleframe, Detailstufe (Hangar/Kampf), Waffen an/ab, Größe (Nah/Kampf = echte Spielgröße), Drehen.
- `<name>.html`: interaktive Einzelseite je ARC (Stil 1) mit Fähigkeit, Puls und Bedienfeld.
- `molok.html`, `zenith.html`: die Referenzmodelle.

## Prüfen

```bash
python3 design/arc-modelle/build.py --three /three.js
```

```bash
THREE_FILE=<Pfad zu three.module.min.js 0.160.0> node design/arc-modelle/shot.cjs arc-galerie.html '[{"click":"button[data-set=\"ver:neu\"]"},{"wait":800},{"shot":"galerie"}]'
```

`shot.cjs` öffnet eine Seite im Headless-Browser (Playwright), führt Klicks und Skripte aus, legt Screenshots in `dist/shots/` ab und meldet Konsolenfehler.

## Aufbau

| Datei | Inhalt |
|---|---|
| `kit.js` | Bauteile (Block mit Fasen, Prisma, Drehkörper, Platte, Blatt, Kugel, Ring, Kabel, Ziffern, Embleme), Polygonsammler `Soup`, Toon-Shader mit Werkstoffen, Umrisse |
| `engine.js` | Battleframes, Fraktionsfarben (`HULL_V2`), Gliedmaßen je Fraktion, `buildArc`, IK, Effekte, Bedienfeld der Einzelseiten |
| `weapons/*.js` | Waffenmodule, sitzen an einem Anbaupunkt und sind austauschbar |
| `defs/<name>.js` | ARC in Stil 1 |
| `defs/<name>-neu.js` | ARC in Stil 2 (`v2: true`, `size` je Klasse, eigener Körperbau) |
| `gallery.js`, `galerie-shell.html` | ARC-Galerie |
| `arc-shell.html` | Rahmen der Einzelseiten |
| `molok/`, `zenith/` | Referenzmodelle (eigenständig) |
| `ds-bundle.css` | Komponenten-CSS aus dem Designsystem (Knöpfe, Felder) |

Farben und Schriften kommen aus `src/design/tokens.json`.

## Werkstoffe (Stilfassung 2)

Rumpfflächen bekommen je Fraktion und Battleframe einen Werkstoff. Das Muster entsteht im Shader aus der Modellposition als harte Farbstufen:

| Battleframe | Factory 10 | Solaris |
|---|---|---|
| Heavy | Stahl, matt | Stein, grob gefleckt |
| Balanced | Legierung, glänzend | Holz, Maserungsstreifen |
| Assault | Phase, durchscheinend | Onyx, dunkelgrün mit hellen Bändern, durchscheinend |

## Neuen ARC anlegen

1. `defs/<name>.js` (Stil 1) und `defs/<name>-neu.js` (Stil 2) anlegen. Kopf mit `// @name`, `// @sub`, `// @weapons`; der Inhalt ruft `startArc({...})` mit `build(ctx)` und optional `ability`, `pose`, `update` auf.
2. Neues Waffenmodul als `weapons/<waffe>.js`.
3. Den Namen in `ARCS` in `build.py` eintragen und bauen.
