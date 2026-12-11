// Mutterschiff des Monarc, Arbeitsname „Kiel“ [ENTWURF, 11.12.2026]
// Prototyp-Träger von Factory 10 für Monarcs, als Fracht im Frachter nach Solaria.
// Kantige Werkstatt: gefaste Quader, Kolben, Senf als einziges Fraktionszeichen.
// Zustände in Akt 1: im Frachter verankert → Bruchlandung → im Außenposten mit Solaris-Teilen geflickt.
import * as THREE from 'three';
import { PAL, M, V, block, prism, lathe, torus, stripes, hexEmblem, sevenSeg, cable, bolt, glow, leaf } from '../../arcs/kit.js';
import { SHIP_COL as S, engine, hoverPad, strut, smoke } from '../shipkit.js';

export default {
  id: 'kiel', name: 'Kiel', faction: 'f10', ring: 'player', hover: 1.5, gloss: .9,
  states: [
    { key: 'normal', label: 'Einsatzbereit' },
    { key: 'docked', label: 'Im Frachter' },
    { key: 'damaged', label: 'Bruchlandung' },
    { key: 'repaired', label: 'Geflickt (Außenposten)' },
  ],
  build(ctx) {
    const { part, D, state } = ctx;
    const H = S.f10Hull, ST = S.f10Steel, DK = S.f10Dark, FR = PAL.frame, RC = PAL.recess, Y = PAL.f10, CH = PAL.chrome, LT = PAL.light;
    const damaged = state === 'damaged', repaired = state === 'repaired', docked = state === 'docked';
    const hull = part('hull');
    const h = hull.soup;

    /* --- Rumpf: Kiel, Deck, Bug --- */
    h.add(block({ w: 2.3, h: .7, d: 6.4, tw: 1.14, col: ST, c: .07 }), M([0, -.35, 0]));
    h.add(block({ w: 2.7, h: .5, d: 6.6, col: H, c: .07 }), M([0, .25, 0]));
    h.add(block({ w: 2.7, h: 1.8, d: 1.2, tw: .34, td: .5, oz: .16, col: H, c: .06 }), M([0, -.05, 4.2], [Math.PI / 2, 0, 0]));
    h.add(block({ w: 1.6, h: .9, d: .5, tw: .3, col: ST, c: .04 }), M([0, -.55, 3.6], [Math.PI / 2 + .3, 0, 0]));
    h.add(block({ w: 2.1, h: .16, d: 5.6, col: DK, c: .03 }), M([0, -.76, -.2]));
    if (D) h.add(stripes(1.4, .26, .12, Y, PAL.ink), M([0, .506, 2.75], [-Math.PI / 2, 0, 0]));
    if (D) h.add(sevenSeg('M01', .26, PAL.ink), M([0, .506, 2.2], [-Math.PI / 2, 0, 0]));

    /* --- Panzerplatten an den Flanken --- */
    for (const sd of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const z = -2.6 + i * 1.22;
        h.add(block({ w: .14, h: .62, d: 1.14, tw: .7, col: i === 4 ? H : ST, c: .03 }), M([sd * 1.42, .02, z], [0, 0, -sd * .22]));
        if (D) { bolt(h, [sd * 1.5, .22, z - .42], [0, 0, Math.PI / 2]); bolt(h, [sd * 1.5, .22, z + .42], [0, 0, Math.PI / 2]); bolt(h, [sd * 1.45, -.16, z], [0, 0, Math.PI / 2]); }
      }
      h.add(block({ w: .07, h: .13, d: 6.3, col: Y, c: .01 }), M([sd * 1.37, .44, -.1]));
      // Rohrleitungen
      if (D) cable(h, [[sd * 1.2, .58, -3.1], [sd * 1.22, .62, -1.5], [sd * 1.24, .62, .8], [sd * 1.1, .58, 2.6]], .055, FR);
      if (D) for (const z of [-2.2, -.3, 1.6]) h.add(block({ w: .16, h: .1, d: .14, col: RC, c: .01 }), M([sd * 1.22, .62, z]));
    }

    /* --- Seitengondeln mit Nebentriebwerk und Leitflosse (geben die Keil-Silhouette) --- */
    for (const sd of [-1, 1]) {
      h.add(block({ w: .95, h: .58, d: 3.0, tw: .72, td: .86, oz: -.1, col: H, c: .05, top: H }), M([sd * 1.9, -.12, -1.75], [0, 0, -sd * .1]));
      h.add(block({ w: .5, h: .14, d: 2.7, col: DK, c: .02 }), M([sd * 1.62, -.44, -1.75]));
      h.add(block({ w: .08, h: .16, d: 2.6, col: Y, c: .01 }), M([sd * 2.36, -.05, -1.7], [0, 0, -sd * .1]));
      h.add(block({ w: .09, h: .9, d: 1.15, tw: .4, td: .55, oz: -.25, col: ST, c: .02 }), M([sd * 2.0, .58, -2.55], [0, 0, -sd * .18]));
      engine(ctx, hull, [sd * 1.92, -.12, -3.42], .28, { col: ST });
      if (D) for (let i = 0; i < 3; i++) bolt(h, [sd * 2.25, .08, -2.6 + i * .8], [0, 0, Math.PI / 2]);
      if (D) h.add(stripes(.8, .14, .07, Y, PAL.ink), M([sd * 1.9, .05, -.24], [-.3, 0, 0]));
    }

    /* --- Hangar: ein Tor je Hangar-Platz (rechts 5 aktiv, links 5 gesperrt für den Ausbau 6–10) --- */
    h.add(block({ w: 2.1, h: 1.05, d: 3.8, tw: .9, td: .97, col: H, c: .06, top: ST }), M([0, 1.02, -1.15]));
    h.add(block({ w: 1.7, h: .1, d: 3.5, col: DK, c: .02 }), M([0, 1.58, -1.15]));
    if (D) for (let i = 0; i < 7; i++) h.add(block({ w: 1.2, h: .06, d: .09, col: RC, c: .01 }), M([0, 1.66, -2.6 + i * .3]));
    for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) {
      const z = -2.62 + i * .72, x = sd * .97;
      h.add(block({ w: .08, h: .74, d: .6, col: RC, c: .015 }), M([x, 1.0, z], [0, 0, -sd * .1]));
      const broken = damaged && sd > 0 && i === 2;
      if (sd > 0) {
        if (!broken) h.add(block({ w: .06, h: .64, d: .5, col: H, c: .015 }), M([x + sd * .03, .98, z], [0, 0, -sd * .1]));
        if (D && !broken) h.add(stripes(.42, .08, .05, Y, PAL.ink), M([x + sd * .07, .72, z], [0, sd * Math.PI / 2, -sd * .1]));
        h.add(glow(block({ w: .04, h: .07, d: .22, col: broken ? RC : LT, c: .005 })), M([x + sd * .02, 1.44, z]));
      } else {
        h.add(block({ w: .06, h: .64, d: .5, col: DK, c: .015 }), M([x + sd * .03, .98, z], [0, 0, -sd * .1]));
        if (D) h.add(stripes(.46, .56, .08, DK, RC), M([x + sd * .065, .98, z], [0, sd * Math.PI / 2, -sd * .1]));
      }
    }
    if (D) h.add(hexEmblem(.32), M([.995, 1.18, .4], [0, Math.PI / 2, -.1]));
    // Startrampe am Heck
    h.add(block({ w: 1.4, h: .08, d: 1.0, col: ST, c: .02 }), M([0, .55, -3.45], [-.42, 0, 0]));
    if (D) h.add(stripes(1.2, .3, .1, Y, PAL.ink), M([0, .6, -3.45], [-.42 - Math.PI / 2, 0, 0]));
    for (const sd of [-1, 1]) strut(hull, [sd * .62, .9, -3.0], [sd * .62, .58, -3.8], .07, FR);

    /* --- Brücke --- */
    h.add(block({ w: 1.4, h: .78, d: 1.4, tw: .8, td: .72, col: H, c: .05 }), M([0, .88, 1.6]));
    h.add(glow(block({ w: 1.06, h: .14, d: .06, col: LT, c: .01 })), M([0, 1.02, 2.15], [-.52, 0, 0]));
    for (const sd of [-1, 1]) h.add(glow(block({ w: .05, h: .1, d: .78, col: LT, c: .01 })), M([sd * .6, 1.02, 1.6], [0, 0, sd * .26]));
    h.add(block({ w: .82, h: .34, d: .72, col: ST, c: .03 }), M([0, 1.42, 1.5]));
    h.add(prism({ r: .08, h: 1.0, n: 6, col: FR }), M([0, 2.0, 1.4]));
    if (D) for (const [x, hh] of [[.3, .7], [-.32, .5]]) { h.add(prism({ r: .025, h: hh, n: 5, col: FR }), M([x, 1.6 + hh / 2, 1.3])); h.add(glow(block({ w: .05, h: .05, d: .05, col: LT, c: 0 })), M([x, 1.6 + hh, 1.3])); }
    if (repaired) {
      // Holzspange und Wurzelbindung von Solaris um den geknickten Mast
      for (const sd of [-1, 1]) h.add(block({ w: .09, h: .9, d: .09, col: S.wood, c: .015 }), M([sd * .14, 2.0, 1.4], [0, 0, sd * .12]));
      if (D) for (const y of [1.75, 2.15]) h.add(torus(.1, .17, .07, S.solFrame, { n: 8 }), M([0, y, 1.4]));
    }

    /* --- Rebond-Antenne (Schüssel, dreht sich) --- */
    const dish = part('dish', hull, damaged ? [.25, 2.25, 1.45] : [0, 2.52, 1.4], damaged ? [0, 0, -1.1] : [0, 0, 0]);
    { const s = dish.soup;
      s.add(prism({ r: .1, h: .14, n: 6, col: RC }));
      const tilt = new THREE.Matrix4().makeRotationX(-.9);
      s.add(lathe({ prof: [[0, -.02], [.46, .06], [.52, .13], [.44, .15], [0, .05]], n: 8, col: CH }), tilt.clone().multiply(M([0, .08, 0])));
      s.add(torus(.48, .56, .05, Y, { n: 8 }), tilt.clone().multiply(M([0, .14, 0])));
      s.add(glow(block({ w: .12, h: .12, d: .12, col: damaged ? RC : PAL.player, c: .01 })), tilt.clone().multiply(M([0, .2, 0])));
      if (D) for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; strut(dish, [Math.cos(a) * .3, .1, Math.sin(a) * .3], [0, .5, 0].map((v, j) => j === 1 ? v : v), .03, FR, { round: true }); }
    }
    if (!damaged) ctx.anim((t) => { dish.obj.rotation.y = t * .6; });

    /* --- Triebwerke am Heck --- */
    h.add(block({ w: 2.5, h: 1.0, d: .7, tw: .9, col: DK, c: .05 }), M([0, -.05, -3.45]));
    for (const x of [-.82, 0, .82]) engine(ctx, hull, [x, -.05, -4.0], .36, { col: ST });
    if (D) for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) h.add(block({ w: .05, h: .32, d: .5, col: RC, c: .01 }), M([sd * (.5 + i * .14), .62, -3.4]));

    /* --- Schwebedüsen --- */
    for (const [x, z] of [[-1.05, 2.3], [1.05, 2.3], [-1.05, -2.3], [1.05, -2.3]]) {
      hoverPad(ctx, hull, [x, -.95, z], .3, { col: ST });
      strut(hull, [x * .7, -.7, z], [x, -.8, z], .14, FR);
    }

    /* --- Traktorstrahl unter dem Bug --- */
    h.add(lathe({ prof: [[0, .12], [.44, .06], [.52, -.08], [.42, -.13], [0, -.04]], n: 10, col: ST }), M([0, -.78, 3.05]));
    h.add(glow(torus(.26, .36, .05, PAL.shield, { n: 10 })), M([0, -.9, 3.05]));
    if (!docked && !damaged) {
      const beam = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.6, 10, 1, true), new THREE.MeshBasicMaterial({ color: PAL.shield, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide }));
      beam.position.set(0, -1.75, 3.05); hull.obj.add(beam);
      ctx.anim((t) => { beam.material.opacity = .1 + .08 * (.5 + .5 * Math.sin(t * 3)); });
    }

    /* --- Bergbaulaser: Kolbenarm am Bug (Backbord) --- */
    h.add(prism({ r: .26, h: .2, n: 8, col: FR, c: .02 }), M([-1.0, .6, 2.7]));
    strut(hull, [-1.0, .7, 2.7], [-1.35, .35, 3.75], .17, Y);
    strut(hull, [-1.35, .35, 3.75], [-1.42, -.35, 4.15], .14, Y);
    strut(hull, [-.9, .55, 2.95], [-1.3, -.05, 3.9], .07, CH, { round: true });
    h.add(prism({ r: .12, h: .3, n: 6, col: FR, c: .01 }), M([-1.42, -.5, 4.2]));
    h.add(glow(prism({ r: .06, h: .08, n: 6, col: PAL.time })), M([-1.42, -.69, 4.2]));
    if (D) cable(h, [[-1.05, .7, 2.7], [-1.25, .62, 3.4], [-1.4, .2, 3.95]], .03, PAL.ink);

    /* --- Zaunwerfer: zwei Masten mit Spulen auf dem Hangardach --- */
    for (const sd of [-1, 1]) {
      h.add(prism({ r: .06, h: .95, n: 6, col: FR }), M([sd * .72, 2.0, -2.75]));
      for (let k = 0; k < 3; k++) h.add(torus(.08, .17, .06, k === 1 ? Y : RC, { n: 8 }), M([sd * .72, 1.8 + k * .2, -2.75]));
      h.add(glow(block({ w: .12, h: .12, d: .12, col: PAL.shield, c: .01 })), M([sd * .72, 2.5, -2.75]));
    }

    /* --- Zustände --- */
    if (docked) {
      const cl = part('clamps');
      for (const z of [-1.6, 1.9]) {
        for (const sd of [-1, 1]) {
          cl.soup.add(block({ w: .34, h: 3.2, d: .5, col: Y, c: .04 }), M([sd * 1.85, .3, z]));
          cl.soup.add(block({ w: .5, h: .3, d: .56, col: FR, c: .03 }), M([sd * 1.58, -.1, z]));
          if (D) cl.soup.add(stripes(.3, .9, .12, Y, PAL.ink), M([sd * 2.02, .9, z], [0, sd * Math.PI / 2, 0]));
        }
        cl.soup.add(block({ w: 4.1, h: .34, d: .5, col: Y, c: .04 }), M([0, 2.05, z]));
      }
    }
    if (damaged) {
      ctx.body.rotation.set(.06, 0, .14);
      h.add(block({ w: .5, h: .06, d: .42, col: H, c: .01 }), M([1.25, .55, -1.2], [.3, .4, .9])); // abgerissenes Tor
      for (const [x, z, r] of [[.6, 2.6, .3], [-.8, -.2, -.2], [.2, -2.0, .5]]) h.add(block({ w: .45, h: .05, d: .38, col: RC, c: .01 }), M([x, .51, z], [0, r, 0]));
      smoke(ctx, hull, [.97, 1.2, -1.18], 5, { size: .3 });
      smoke(ctx, hull, [.8, -.05, -4.3], 4, { size: .36 });
    }
    if (repaired) {
      // Blattplatte von Solaris über dem eingedrückten Tor, Wurzelkabel als Bindung
      h.add(leaf(.95, .62, .05, S.leaf, { rib: S.leafDark }), M([1.07, .62, -1.2], [0, Math.PI / 2, -.1]));
      if (D) cable(h, [[1.0, 1.42, -1.55], [1.1, 1.0, -1.6], [1.12, .55, -1.5]], .035, S.solFrame);
      h.add(block({ w: .08, h: .12, d: 1.8, col: S.wood, c: .015 }), M([1.42, .42, .35]));
    }
  },
};
