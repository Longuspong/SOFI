// Solaris-Mutterschiffe (verbündet in Akt 1) [ENTWURF, 11.12.2026]
// Gewachsen statt gebaut: facettierte Drehkörper, Blattplatten, Leuchtflächen.
// Werkstoff folgt der Größe wie bei den Solaris-ARCs: klein Holz, mittel Holz + Onyx, groß Stein.
import * as THREE from 'three';
import { PAL, M, XZ, lathe, leaf, ball, torus, sunEmblem, cable, prism, block, glow } from '../../arcs/kit.js';
import { SHIP_COL as S, strut } from '../shipkit.js';

const LT = PAL.light;
/** Blatt waagerecht nach außen (sd = +1 rechts, -1 links), roll hebt die Spitze, yaw pfeilt nach hinten */
const flatLeaf = (p, sd, yaw = 0, roll = 0) => M(p, [0, sd * yaw, sd * roll]).multiply(M([0, 0, 0], [Math.PI / 2, 0, -sd * Math.PI / 2]));
/** Blatt senkrecht, Breite entlang z, nach hinten geneigt */
const finLeaf = (p, back = .6, side = 0) => M(p, [-back, Math.PI / 2, side]);
/** Wurzelranke: hängende Kette, leicht gekrümmt */
function roots(s, from, len, bend, r, col, D) {
  const pts = [], k = D ? 5 : 3;
  for (let i = 0; i <= k; i++) { const u = i / k; pts.push([from[0] + bend[0] * u * u, from[1] - len * u, from[2] + bend[2] * u * u]); }
  cable(s.soup, pts, r, col);
}

export const samenschoter = {
  id: 'samenschoter', name: 'Samenschoter', faction: 'sol', ring: 'ally', hover: 1.4, gloss: .7,
  build(ctx) {
    const { part, D } = ctx;
    const b = part('body'), s = b.soup;
    s.add(lathe({ prof: [[0, -2.0], [.42, -1.8], [.85, -1.1], [1.0, -.3], [.95, .5], [.7, 1.25], [.35, 1.85], [0, 2.15]], n: 14, col: S.wood, cols: [S.woodDark, S.wood, S.ivory, S.ivory, S.wood, S.ivory, S.wood], sz: .78 }), M([0, 0, 0], XZ));
    for (const z of [-1.1, .5]) s.add(lathe({ prof: [[.0, -.05], [1.0, -.05], [1.06, 0], [1.0, .05], [0, .05]], n: 14, col: S.solFrame, sz: .8 }), M([0, 0, z], XZ).multiply(M([0, 0, 0], [0, 0, 0], [z < 0 ? .88 : .98, 1, z < 0 ? .88 : .98])));
    // Kanzel aus Onyx und Leuchtauge am Bug
    s.add(lathe({ prof: [[.46, 0], [.4, .16], [.24, .27], [0, .3]], n: 10, col: S.onyx }), M([0, .6, .75], [-.12, 0, 0]));
    s.add(glow(ball(.2, LT, 8)), M([0, 0, 2.1]));
    s.add(torus(.18, .28, .08, PAL.sol, { n: 10 }), M([0, 0, 1.98], XZ));
    // Rückenkamm aus kleinen Blättern
    if (D) for (let i = 0; i < 4; i++) s.add(leaf(.5 - i * .06, .26, .03, i % 2 ? S.leafLight : S.leaf, { rib: false }), finLeaf([0, .68 - i * .02, .1 - i * .38], .9));
    // Heck: Schwanzflosse mit Emblem, Leuchtkapseln, Wurzelranken
    s.add(leaf(1.3, .8, .05, S.leaf, { rib: S.leafDark }), finLeaf([0, .35, -1.6], .95));
    if (D) for (const sd of [-1, 1]) s.add(sunEmblem(.2), M([sd * .035, .82, -2.05], [0, sd * Math.PI / 2, 0]));
    for (const sd of [-1, 1]) {
      s.add(glow(ball(.16, LT, 8)), M([sd * .35, -.1, -1.95]));
      s.add(leaf(.9, .42, .04, S.leafLight, { rib: false }), flatLeaf([sd * .3, -.05, -1.6], sd, .7, .1));
      if (D) roots(b, [sd * .2, -.4, -1.7], 1.0, [sd * .2, 0, -.9], .035, S.solFrame, D);
    }
    if (D) roots(b, [0, -.55, -1.2], 1.2, [0, 0, -.7], .04, S.solFrame, D);
    // Unterseite: Leuchtscheibe als Schwebeantrieb
    s.add(glow(lathe({ prof: [[0, 0], [.45, 0], [.38, -.06], [0, -.06]], n: 10, col: LT })), M([0, -.72, -.1]));
    s.add(torus(.44, .56, .1, S.solFrame, { n: 10 }), M([0, -.68, -.1]));
    // Flügel: großes Blattpaar, dahinter kleines (bewegt)
    const wings = [];
    for (const sd of [-1, 1]) {
      const w = part('wing' + sd, b, [sd * .75, .05, .25]);
      w.soup.add(leaf(3.1, 1.45, .07, S.leaf, { rib: S.leafDark }), flatLeaf([0, 0, 0], sd, .22, .16));
      if (D) w.soup.add(leaf(1.4, .5, .05, S.leafLight, { rib: false }), flatLeaf([sd * .1, .06, -.25], sd, .6, .24));
      w.soup.add(lathe({ prof: [[0, -.2], [.2, -.12], [.22, .12], [0, .2]], n: 8, col: S.solFrame }), M([0, 0, 0], [0, 0, Math.PI / 2]));
      wings.push([w, sd]);
    }
    ctx.anim((t) => { for (const [w, sd] of wings) w.obj.rotation.z = sd * Math.sin(t * 1.6) * .07; });
  },
};

export const lichtsegler = {
  id: 'lichtsegler', name: 'Lichtsegler', faction: 'sol', ring: 'ally', hover: 1.7, gloss: .7,
  build(ctx) {
    const { part, D } = ctx;
    const b = part('hull'), s = b.soup;
    s.add(lathe({ prof: [[0, -3.0], [.62, -2.6], [1.12, -1.6], [1.32, -.2], [1.22, 1.2], [.82, 2.4], [.3, 3.0], [0, 3.25]], n: 16, col: S.wood, cols: [S.woodDark, S.wood, S.wood, S.wood, S.wood, S.woodDark, S.ivory], sz: .55 }), M([0, 0, 0], XZ));
    // Reling aus Rahmenholz und Laternen
    s.add(lathe({ prof: [[1.18, -.04], [1.36, -.04], [1.36, .04], [1.18, .04]], closed: true, n: 16, col: S.solFrame, rings: true }), M([0, .1, .1], [0, 0, 0], [1, 1, 2.2]));
    if (D) for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) s.add(glow(ball(.09, LT, 6)), M([sd * 1.22, .35, -1.8 + i * 1.2]));
    // Kajüte aus Onyx, Gondel darunter
    s.add(lathe({ prof: [[.6, 0], [.56, .26], [.4, .46], [0, .52]], n: 12, col: S.onyx, sz: 1.3 }), M([0, .55, -1.4]));
    s.add(lathe({ prof: [[0, -.6], [.45, -.45], [.55, 0], [.42, .3], [0, .36]], n: 12, col: S.onyx, sz: 1.6 }), M([0, -1.05, .2]));
    for (const z of [-.4, .8]) strut(b, [0, -.6, z], [0, -.8, z], .14, S.solFrame, { round: true });
    s.add(glow(lathe({ prof: [[0, 0], [.3, 0], [.25, -.05], [0, -.05]], n: 10, col: LT })), M([0, -1.65, .2]));
    // Bug-Emblem
    if (D) for (const sd of [-1, 1]) s.add(sunEmblem(.28), M([sd * .99, .05, 2.25], [0, sd * (Math.PI / 2 - .5), 0]));
    // Ruderblätter
    for (const sd of [-1, 1]) for (const z of [.9, -.9]) s.add(leaf(1.5, .55, .05, z > 0 ? S.leaf : S.leafLight, { rib: S.leafDark }), flatLeaf([sd * 1.2, -.1, z], sd, .5, -.2));
    // Heckflossen und Wurzelranken
    s.add(leaf(1.1, .7, .05, S.leaf, { rib: S.leafDark }), finLeaf([0, .4, -2.6], 1.0));
    if (D) for (const x of [-.3, .3]) roots(b, [x, -.3, -2.7], 1.3, [x, 0, -.8], .04, S.solFrame, D);
    // Mast mit Kollektorscheibe (dreht sich langsam)
    s.add(prism({ r: .11, r2: .08, h: 2.9, n: 8, col: S.solFrame }), M([0, 1.7, .5]));
    if (D) for (const y of [.9, 1.6, 2.3]) s.add(torus(.1, .2, .08, y === 1.6 ? PAL.sol : S.solRecess, { n: 8 }), M([0, y, .5]));
    const disk = part('disk', b, [0, 3.3, .5], [-.35, 0, 0]);
    { const d = disk.soup, n = D ? 12 : 8;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        const lf = leaf(1.35, .62, .05, i % 2 ? S.ivory : LT, { rib: i % 2 ? S.solFrame : false });
        if (!(i % 2)) lf.polys.forEach(p => p.emit = 1);
        d.add(lf, M([Math.sin(a) * .3, Math.cos(a) * .3, 0], [0, 0, -a]));
      }
      d.add(lathe({ prof: [[0, -.12], [.4, -.1], [.46, 0], [.36, .1], [0, .14]], n: 12, col: S.solFrame }), M([0, 0, 0], XZ));
      d.add(glow(lathe({ prof: [[0, 0], [.28, 0], [.22, .1], [0, .16]], n: 10, col: PAL.electro })), M([0, 0, .1], XZ));
    }
    ctx.anim((t) => { disk.obj.rotation.z = t * .15; });
    if (D) {
      // Takelage aus Wurzelfasern vom Mast zu Bug und Heck, Blattknospen an der Reling
      for (const [x, z] of [[0, 2.7], [0, -2.4], [-1.1, .5], [1.1, .5]]) cable(s, [[0, 2.9, .5], [x * .5, 1.6, (z + .5) / 2], [x, .35, z]], .025, S.solFrame);
      for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) s.add(leaf(.45, .25, .03, S.leafLight, { rib: false }), M([sd * 1.3, .3, -1.2 + i * 1.2], [0, 0, -sd * 1.2]));
      for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) s.add(prism({ r: .04, h: .04, n: 6, col: S.solRecess }), M([sd * 1.05, -.3, -2 + i * .8], [0, 0, Math.PI / 2]));
    }
  },
};

export const wurzelarche = {
  id: 'wurzelarche', name: 'Wurzelarche', faction: 'sol', ring: 'ally', hover: 3.1, gloss: .3, ringScale: .85,
  build(ctx) {
    const { part, D } = ctx;
    const b = part('body'), s = b.soup;
    s.add(lathe({ prof: [[0, -1.9], [1.3, -1.7], [2.4, -1.1], [3.1, -.4], [3.35, .1], [3.2, .5], [2.7, .75], [2.6, .8], [0, .8]], n: 18, col: S.stone, cols: [S.stone, S.stone, S.stone, S.stoneLight, S.stoneLight, S.stoneLight, S.stone, S.stone], seams: 3 }));
    s.add(glow(lathe({ prof: [[3.33, .02], [3.41, .06], [3.41, .2], [3.33, .24]], closed: true, n: 18, col: LT })));
    // Terrassen und Gartenring
    s.add(lathe({ prof: [[2.6, .8], [2.6, .95], [2.2, .95], [2.2, 1.05], [1.9, 1.05], [1.9, .8]], closed: true, n: 18, col: S.stoneLight, rings: true }));
    s.add(lathe({ prof: [[2.55, .955], [2.25, .955], [2.25, .97], [2.55, .97]], closed: true, n: 18, col: S.leafLight, outline: false, lines: false }));
    // Kuppel aus Onyx mit Sonnenspitze
    s.add(lathe({ prof: [[1.85, .8], [1.75, 1.4], [1.45, 1.95], [.95, 2.35], [0, 2.55]], n: 14, col: S.onyx, seams: 2 }));
    s.add(prism({ r: .06, h: 1.0, n: 6, col: S.solFrame }), M([0, 3.0, 0]));
    s.add(glow(ball(.2, PAL.electro, 8)), M([0, 3.55, 0]));
    if (D) for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; s.add(leaf(.6, .3, .03, S.leaf, { rib: false }), M([Math.cos(a) * .08, 2.55, Math.sin(a) * .08], [0, -a, -1.1])); }
    // Bäume im Gartenring
    const nT = D ? 12 : 6;
    for (let i = 0; i < nT; i++) {
      const a = (i + .5) / nT * Math.PI * 2, r = i % 2 ? 2.4 : 2.05, x = Math.cos(a) * r, z = Math.sin(a) * r, y = i % 2 ? .97 : 1.05, hh = .45 + (i % 3) * .12;
      s.add(prism({ r: .07, h: hh, n: 6, col: S.woodDark }), M([x, y + hh / 2, z]));
      s.add(ball(.26 + (i % 3) * .05, [S.leaf, S.leafLight, S.leafDark][i % 3], 8), M([x, y + hh + .14, z]));
    }
    // Leuchtband mit Emblemen, Blattsegel an den Seiten
    if (D) for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; s.add(sunEmblem(.34), M([Math.cos(a) * 3.29, .5, Math.sin(a) * 3.29], [0, Math.PI / 2 - a, 0], [1, 1, 1]).multiply(M([0, 0, 0], [-.35, 0, 0]))); }
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * Math.PI * 2;
      s.add(leaf(2.2, 1.1, .08, i % 2 ? S.leaf : S.leafLight, { rib: S.leafDark }), M([Math.cos(a) * 3.0, -.1, Math.sin(a) * 3.0], [0, -a + Math.PI / 2, 0]).multiply(M([0, 0, 0], [.55, 0, 0])));
    }
    // Hängende Wurzeln
    const nR = D ? 12 : 6;
    for (let i = 0; i < nR; i++) {
      const a = i / nR * Math.PI * 2 + .2, r = i % 2 ? 1.2 : 2.0, len = 1.6 + (i % 3) * .5;
      roots(b, [Math.cos(a) * r, -1.5 + (i % 2) * .3, Math.sin(a) * r], len, [Math.cos(a) * .4, 0, Math.sin(a) * .4], .09 - (i % 2) * .02, S.solFrame, D);
    }
    s.add(lathe({ prof: [[0, -2.4], [.5, -2.0], [.9, -1.75], [0, -1.7]], n: 10, col: S.solFrame }));
    s.add(glow(ball(.24, LT, 8)), M([0, -2.4, 0]));
  },
};
