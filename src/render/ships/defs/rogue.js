// Rogue-Mutterschiffe: Piraten und Söldner (feindlich) [ENTWURF, 11.12.2026]
// Flickwerk aus Beute: Factory-10-Container, Solaris-Platten, Rost. Asymmetrisch, nie Militär-Grau.
// Der orange Bodenring macht sie zum Gegner, nicht die Rumpffarbe.
import * as THREE from 'three';
import { PAL, M, XZ, block, prism, lathe, leaf, torus, stripes, decal, cable, bolt, glow } from '../../arcs/kit.js';
import { ARC_MODELS } from '../../arcs/index.js';
import { buildStaticArc } from '../../arcs/runtime.js';
import { SHIP_COL as S, engine, hoverPad, strut, smoke } from '../shipkit.js';

const LT = PAL.light;
/** Kerbzahn: das Zeichen der Piraten (Sägezähne in Knochenweiß auf dunklem Band) */
function teeth(w, h, n) {
  const P = [[[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], PAL.ink]];
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + w * i / n, x1 = x0 + w / n;
    P.push([[[x0 + .01, h / 2 - .01], [x1 - .01, h / 2 - .01], [(x0 + x1) / 2, -h * .3]], S.bone]);
  }
  return decal(P);
}
/** Strichliste (erbeutete Schiffe) */
const tally = (k, h) => decal([...Array(k).keys()].map(i => [[[i * .07, -h / 2], [i * .07 + .035, -h / 2], [i * .07 + .035, h / 2], [i * .07, h / 2]], S.bone]));
/** Container mit Rippen und Türriegeln */
function container(ctx, s, p, w, h, d, col, rot = [0, 0, 0]) {
  const m = M(p, rot);
  s.soup.add(block({ w, h, d, col, c: .04 }), m);
  if (!ctx.D) return;
  const dark = col.clone().multiplyScalar(.78);
  for (let i = 1; i < Math.round(d / .32); i++) for (const sd of [-1, 1]) s.soup.add(block({ w: .05, h: h * .92, d: .09, col: dark, c: .01, lines: false }), m.clone().multiply(M([sd * (w / 2 + .02), 0, -d / 2 + i * .32])));
  for (const x of [-.25, .25]) s.soup.add(block({ w: .05, h: h * .9, d: .05, col: PAL.chrome, c: .005 }), m.clone().multiply(M([x * w, 0, d / 2 + .03])));
}
function welds(s, pts, D) { if (D) for (let i = 0; i < pts.length - 1; i++) strut(s, pts[i], pts[i + 1], .05, PAL.ink, { c: .005 }); }

export const schrottkutter = {
  id: 'schrottkutter', name: 'Schrottkutter', faction: 'rogue', ring: 'enemy', hover: 1.35, gloss: .2,
  build(ctx) {
    const { part, D } = ctx;
    const h = part('hull'), s = h.soup;
    s.add(block({ w: 1.6, h: .72, d: 3.6, tw: .82, td: .9, col: S.rust, c: .05, top: S.rustLight }), M([0, 0, 0]));
    s.add(block({ w: 1.25, h: .2, d: 3.2, col: S.rustDark, c: .02 }), M([0, -.44, 0]));
    // Rammbug mit Dornen
    s.add(block({ w: 1.5, h: 1.3, d: .72, tw: .25, td: .45, oz: .12, col: S.rustDark, c: .04 }), M([0, -.05, 2.42], [Math.PI / 2, 0, 0]));
    for (const [x, y] of [[0, -.05], [-.4, .1], [.42, -.2]]) s.add(prism({ r: .1, r2: 0, h: .55, n: 5, col: PAL.chrome }), M([x, y, 3.05], XZ));
    // Steuerbord: erbeutete Factory-10-Platte mit altem Senf
    s.add(block({ w: .3, h: 1.0, d: 2.1, tw: .7, col: S.f10Steel, c: .03 }), M([.95, .12, -.3], [0, 0, -.08]));
    if (D) s.add(stripes(1.5, .22, .1, S.oldF10, S.rustDark), M([1.11, .32, -.3], [0, Math.PI / 2, -.08]));
    if (D) for (const z of [-1.2, .6]) bolt(s, [1.1, -.15, z], [0, 0, Math.PI / 2]);
    // Backbord: Solaris-Beuteplatte (Elfenbein, Blattform)
    s.add(leaf(2.0, .95, .08, S.ivory, { rib: S.solFrame }), M([-.92, .05, -1.1], [0, -Math.PI / 2, -Math.PI / 2]).multiply(M([0, 0, 0], [0, 0, 0])));
    welds(h, [[-.88, .5, -1.1], [-.88, .5, .9]], D);
    // Kanzel
    s.add(block({ w: .85, h: .52, d: 1.0, tw: .68, td: .6, oz: -.1, col: S.rustLight, c: .04 }), M([-.18, .62, .95]));
    s.add(glow(block({ w: .55, h: .1, d: .05, col: LT, c: .005 })), M([-.18, .7, 1.4], [-.6, 0, 0]));
    // Kerbzahn und Strichliste
    if (D) for (const sd of [-1, 1]) s.add(teeth(1.0, .2, 7), M([sd * .74, -.05, 1.35], [0, sd * Math.PI / 2, -sd * .1]));
    if (D) s.add(tally(5, .16), M([-.1, .37, -.4], [-Math.PI / 2, 0, 0]));
    // Offenes Gitter über dem Laderaum, Schrott darin
    const fr = S.slateDark, X0 = -.65, X1 = .65, Y0 = .36, Y1 = 1.3, Z0 = -1.65, Z1 = -.2;
    for (const [a, b] of [
      [[X0, Y0, Z0], [X0, Y1, Z0]], [[X1, Y0, Z0], [X1, Y1, Z0]], [[X0, Y0, Z1], [X0, Y1, Z1]], [[X1, Y0, Z1], [X1, Y1, Z1]],
      [[X0, Y1, Z0], [X1, Y1, Z0]], [[X0, Y1, Z1], [X1, Y1, Z1]], [[X0, Y1, Z0], [X0, Y1, Z1]], [[X1, Y1, Z0], [X1, Y1, Z1]],
      [[X0, Y0, Z0], [X1, Y1, Z0]], [[X0, Y0, Z1], [X0, Y1, Z0]]]) strut(h, a, b, .07, fr);
    const junk = [[-.3, .55, -1.2, S.oldF10], [.25, .5, -.9, S.f10Steel], [0, .85, -1.3, S.ivory], [.3, .6, -1.45, S.rustLight], [-.25, .52, -.5, S.slate]];
    junk.forEach(([x, y, z, c], i) => s.add(block({ w: .3 + (i % 2) * .12, h: .3, d: .28 + (i % 3) * .1, col: c, c: .03 }), M([x, y, z], [i * .5, i * .8, i * .3])));
    // Greifarm (Steuerbord vorn), Klaue bewegt sich
    s.add(prism({ r: .26, h: .22, n: 8, col: S.slateDark, c: .02 }), M([.45, .48, .45]));
    strut(h, [.45, .6, .45], [1.05, 1.7, 1.5], .18, S.rustLight);
    strut(h, [1.05, 1.7, 1.5], [1.25, 1.0, 2.35], .15, S.rustLight);
    strut(h, [.5, .55, .7], [1.0, 1.45, 1.45], .07, PAL.chrome, { round: true });
    if (D) cable(s, [[.4, .6, .3], [.95, 1.85, 1.35], [1.3, 1.2, 2.3]], .035, PAL.ink);
    const claw = part('claw', h, [1.27, .9, 2.4]);
    claw.soup.add(prism({ r: .16, h: .18, n: 6, col: S.slateDark }));
    const fingers = [];
    for (let k = 0; k < 3; k++) {
      const f = part('finger' + k, claw, [0, -.08, 0], [0, k * Math.PI * 2 / 3, 0]);
      strut(f, [0, 0, .08], [0, -.32, .26], .07, PAL.chrome);
      strut(f, [0, -.32, .26], [0, -.55, .12], .06, PAL.chrome);
      fingers.push(f);
    }
    ctx.anim((t) => { const o = .25 + .2 * Math.sin(t * 1.3); fingers.forEach(f => { f.obj.rotation.x = o; }); });
    // Triebwerke: eins groß, eins klein und fremd
    engine(ctx, h, [-.32, .0, -2.0], .38, { col: S.rustDark, dark: S.slateDark });
    engine(ctx, h, [.55, -.12, -1.95], .22, { col: S.f10Steel });
    smoke(ctx, h, [-.32, .2, -2.4], 4, { size: .28 });
    for (const [x, z] of [[-.55, 1.2], [.55, 1.2], [0, -1.3]]) hoverPad(ctx, h, [x, -.65, z], .24, { col: S.slateDark });
    if (D) {
      // Nietreihen, Lüftung, Rohre, Suchscheinwerfer, Antenne, Kette an der Klaue
      for (const sd of [-1, 1]) for (let i = 0; i < 6; i++) bolt(s, [sd * .74, -.25, -1.5 + i * .55], [0, 0, Math.PI / 2]);
      for (let i = 0; i < 5; i++) s.add(block({ w: .5, h: .05, d: .07, col: S.slateDark, c: .005 }), M([.25, .38, .15 + i * .14]));
      cable(s, [[-.7, .3, -1.8], [-.75, .35, -.4], [-.6, .5, .5]], .045, S.slateDark);
      cable(s, [[.6, .3, -1.9], [.72, .1, -1.0]], .04, S.slateDark);
      s.add(prism({ r: .09, h: .14, n: 6, col: S.slateDark }), M([-.45, .96, 1.2], [.9, 0, 0]));
      s.add(glow(prism({ r: .07, h: .02, n: 6, col: LT })), M([-.45, 1.01, 1.27], [.9, 0, 0]));
      s.add(prism({ r: .025, h: .9, n: 5, col: S.slateDark }), M([-.45, 1.3, .6]));
      s.add(block({ w: .3, h: .03, d: .03, col: S.slateDark, c: 0 }), M([-.45, 1.65, .6]));
      cable(claw.soup, [[0, -.05, 0], [.05, -.35, .05], [0, -.65, 0]], .025, PAL.ink);
      for (const [x, z, c] of [[.2, -1.9, S.oldF10], [-.4, 1.6, S.f10Steel], [.45, .9, S.ivory]]) s.add(block({ w: .36, h: .04, d: .3, col: c, c: .008 }), M([x, .37, z], [0, x, 0]));
    }
  },
};

export const harpunier = {
  id: 'harpunier', name: 'Harpunier', faction: 'rogue', ring: 'enemy', hover: 2.6, gloss: .2,
  prepare() { return { captive: buildStaticArc(ARC_MODELS['sol-chlora'], 'balanced', null) }; },
  build(ctx) {
    const { part, D } = ctx;
    const h = part('hull'), s = h.soup;
    container(ctx, h, [0, 0, 1.6], 2.0, 1.5, 2.3, S.rust);
    container(ctx, h, [.1, .12, -.65], 2.0, 1.5, 2.2, S.oldF10, [0, .05, 0]);
    container(ctx, h, [-.08, -.02, -2.85], 2.0, 1.5, 2.1, S.f10Steel, [0, -.03, .02]);
    if (D) s.add(stripes(1.6, .3, .14, S.oldF10, PAL.ink), M([1.14, .45, -.62], [0, Math.PI / 2 + .05, 0]));
    // Schweißträger zwischen den Containern
    for (const sd of [-1, 1]) {
      strut(h, [sd * .95, .78, 2.6], [sd * .95, .9, -3.8], .12, S.slateDark);
      strut(h, [sd * .95, -.8, 2.6], [sd * .95, -.78, -3.8], .12, S.slateDark);
      welds(h, [[sd * 1.03, .5, .45], [sd * 1.03, -.5, .45]], D);
      welds(h, [[sd * 1.03, .5, -1.8], [sd * 1.03, -.5, -1.8]], D);
    }
    if (D) for (const sd of [-1, 1]) s.add(teeth(1.6, .3, 8), M([sd * 1.03, .4, 1.6], [0, sd * Math.PI / 2, 0]));
    // Bugplatte und Harpunengeschütz
    s.add(block({ w: 2.1, h: .7, d: 1.5, tw: .55, td: .7, oz: .15, col: S.rustDark, c: .04 }), M([0, -.05, 3.1], [Math.PI / 2, 0, 0]));
    s.add(prism({ r: .5, h: .25, n: 8, col: S.slateDark, c: .03 }), M([0, .9, 2.2]));
    const gun = part('gun', h, [0, 1.15, 2.2]);
    { const g = gun.soup;
      g.add(block({ w: .7, h: .5, d: .9, tw: .8, col: S.slate, c: .04 }));
      strut(gun, [0, .1, .3], [0, .45, 1.9], .26, S.slate, { round: true, n: 8 });
      strut(gun, [0, .45, 1.9], [0, .58, 2.6], .08, PAL.chrome, { round: true });
      const tip = new THREE.Vector3(0, .58, 2.6), dir = new THREE.Vector3(0, .13, .7).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      g.add(prism({ r: .17, r2: 0, h: .42, n: 6, col: PAL.chrome }), new THREE.Matrix4().compose(tip.clone().addScaledVector(dir, .2), q, new THREE.Vector3(1, 1, 1)));
      for (const sd of [-1, 1]) strut(gun, [sd * .05, .6, 2.6], [sd * .28, .5, 2.4], .05, PAL.chrome);
      g.add(prism({ r: .3, h: .5, n: 10, col: S.rustDark, c: .02 }), M([.52, -.05, -.1], [0, 0, Math.PI / 2]));
      if (D) for (let k = 0; k < 4; k++) g.add(torus(.3, .36, .07, S.bone, { n: 10 }), M([.36 + k * .1, -.05, -.1], [0, 0, Math.PI / 2]));
      if (D) cable(g, [[.6, .2, -.1], [.4, .45, 1.0], [.05, .6, 2.3]], .03, S.bone);
    }
    ctx.anim((t) => { gun.obj.rotation.y = Math.sin(t * .5) * .35; });
    // Brücke auf dem hinteren Container, Flagge
    s.add(block({ w: 1.2, h: .7, d: 1.0, tw: .8, td: .8, col: S.rustLight, c: .04 }), M([-.1, 1.12, -2.95]));
    s.add(glow(block({ w: .9, h: .12, d: .05, col: LT, c: .005 })), M([-.1, 1.2, -2.47], [-.3, 0, 0]));
    s.add(prism({ r: .04, h: 1.4, n: 5, col: S.slateDark }), M([.3, 2.1, -3.2]));
    s.add(block({ w: .03, h: .4, d: .65, col: PAL.ink, c: 0 }), M([.3, 2.55, -3.55]));
    if (D) for (const sd of [-1, 1]) s.add(teeth(.6, .24, 4), M([.3 + sd * .02, 2.58, -3.55], [0, sd * Math.PI / 2, 0]));
    // Triebwerke
    engine(ctx, h, [-.55, -.1, -4.15], .4, { col: S.rustDark, dark: S.slateDark });
    engine(ctx, h, [.6, .1, -4.05], .3, { col: S.f10Steel });
    smoke(ctx, h, [-.55, .1, -4.5], 4);
    // Netzkäfig unter dem mittleren Container, darin ein gefangener wilder ARC
    const cage = part('cage', h, [.1, -.8, -.65]);
    { const X = .85, Z = .85, Y0 = -.15, Y1 = -1.75;
      for (const [x, z] of [[-X, -Z], [X, -Z], [X, Z], [-X, Z]]) strut(cage, [x, Y0, z], [x, Y1, z], .08, S.slateDark);
      for (const y of [Y0, Y1]) for (const [a, b] of [[[-X, y, -Z], [X, y, -Z]], [[X, y, -Z], [X, y, Z]], [[X, y, Z], [-X, y, Z]], [[-X, y, Z], [-X, y, -Z]]]) strut(cage, a, b, .07, S.slateDark);
      const nb = ctx.D ? 4 : 2;
      for (let i = 1; i <= nb; i++) { const u = -X + 2 * X * i / (nb + 1); for (const z of [-Z, Z]) strut(cage, [u, Y0, z], [u, Y1, z], .03, S.bone, { round: true, n: 4 }); for (const x of [-X, X]) strut(cage, [x, Y0, u], [x, Y1, u], .03, S.bone, { round: true, n: 4 }); }
      cage.soup.add(block({ w: 1.75, h: .06, d: 1.75, col: S.slateDark, c: .01 }), M([0, Y1 - .04, 0]));
      if (ctx.pre?.captive) { const a = ctx.pre.captive; a.scale.setScalar(.62); a.position.set(0, Y1, 0); a.rotation.set(.1, .6, .05); cage.obj.add(a); }
    }
    for (const sd of [-1, 1]) cable(s, [[sd * .7, -.75, -.1], [sd * .75, -.85, -.2]], .04, PAL.ink);
    for (const [x, z] of [[-.75, 2.0], [.75, 2.0], [-.75, -3.0], [.75, -3.0]]) hoverPad(ctx, h, [x, -.95, z], .26, { col: S.slateDark });
    if (D) {
      // Ladung auf den Dächern: Kisten, Fässer, Plane; Leitern, Scheinwerfer, Auspuffrohre
      const roof = (y) => y + .76;
      for (const [x, z, w, c] of [[.5, 1.0, .5, S.oldF10], [.55, .45, .4, S.ivory], [-.5, .9, .45, S.f10Steel], [-.6, -.3, .5, S.rustLight], [.6, -1.1, .35, S.slate]]) s.add(block({ w, h: w * .8, d: w, col: c, c: .03 }), M([x, roof(z > 0 ? 0 : .12) + w * .4, z], [0, x * z, 0]));
      for (const [x, z] of [[-.55, 1.9], [-.3, 2.0], [-.42, 1.65], [.6, -.55]]) { s.add(prism({ r: .14, h: .4, n: 8, col: S.rustDark, c: .01 }), M([x, roof(z > 0 ? 0 : .12) + .2, z])); s.add(torus(.13, .16, .04, S.slateDark, { n: 8 }), M([x, roof(z > 0 ? 0 : .12) + .3, z])); }
      s.add(block({ w: 1.4, h: .35, d: 1.0, tw: .8, td: .9, col: S.leafDark, c: .06 }), M([-.1, roof(-.02) + .17, -1.95], [0, .1, 0]));
      for (const sd of [-1, 1]) for (let k = 0; k < 6; k++) strut(h, [sd * 1.06, -.6 + k * .24, -3.55], [sd * 1.06, -.6 + k * .24, -3.25], .03, PAL.chrome, { round: true, n: 4 });
      for (const sd of [-1, 1]) { strut(h, [sd * 1.06, -.7, -3.55], [sd * 1.06, .75, -3.55], .04, PAL.chrome, { round: true }); strut(h, [sd * 1.06, -.7, -3.25], [sd * 1.06, .75, -3.25], .04, PAL.chrome, { round: true }); }
      for (const x of [-.7, .7]) { s.add(prism({ r: .1, h: .16, n: 6, col: S.slateDark }), M([x, .85, 2.7], [1.1, 0, 0])); s.add(glow(prism({ r: .08, h: .02, n: 6, col: LT })), M([x, .87, 2.79], [1.1, 0, 0])); }
      for (const x of [-.4, .4]) { strut(h, [x, .7, -3.85], [x, 1.7, -4.0], .12, S.rustDark, { round: true, n: 6 }); s.add(prism({ r: .1, h: .06, n: 6, col: PAL.ink }), M([x, 1.72, -4.0])); }
      for (const sd of [-1, 1]) for (let i = 0; i < 8; i++) bolt(s, [sd * 1.04, -.62, 2.6 - i * .3], [0, 0, Math.PI / 2]);
    }
  },
};

export const soeldnertraeger = {
  id: 'soeldnertraeger', name: 'Söldnerträger', faction: 'rogue', ring: 'enemy', hover: 1.7, gloss: 1,
  build(ctx) {
    const { part, D } = ctx;
    const h = part('hull'), s = h.soup;
    const SL = S.slate, ST = S.slateTop, SD = S.slateDark, B = S.bone;
    // Haupt- und Kielrumpf, Bug
    s.add(block({ w: 2.6, h: 1.0, d: 8.0, tw: .82, td: .96, col: SL, c: .07, top: ST }), M([0, 0, -.5]));
    s.add(block({ w: 1.8, h: .35, d: 7.2, col: SD, c: .04 }), M([0, -.6, -.6]));
    s.add(block({ w: 2.6, h: 2.6, d: 1.0, tw: .14, td: .36, oz: .2, col: SL, c: .06, top: ST }), M([0, -.02, 4.8], [Math.PI / 2, 0, 0]));
    // Seitenrümpfe mit Verbindungsflügeln
    for (const sd of [-1, 1]) {
      s.add(block({ w: 1.15, h: .85, d: 6.0, tw: .78, td: .92, col: SL, c: .06, top: ST }), M([sd * 2.45, -.2, -1.3]));
      s.add(block({ w: 1.1, h: 1.4, d: .85, tw: .2, td: .4, oz: .15, col: SL, c: .05, top: ST }), M([sd * 2.45, -.22, 2.4], [Math.PI / 2, 0, 0]));
      s.add(block({ w: 1.5, h: .2, d: 3.8, tw: .9, col: SD, c: .03 }), M([sd * 1.65, -.05, -1.4]));
      // sechs Tore (drei je Seite) mit Lichtleiste
      for (let i = 0; i < 3; i++) {
        const z = -3.2 + i * 1.3;
        s.add(block({ w: .06, h: .55, d: 1.0, col: SD, c: .01 }), M([sd * 2.96, -.2, z], [0, 0, -sd * .12]));
        s.add(glow(block({ w: .04, h: .05, d: .8, col: LT, c: 0 })), M([sd * 2.94, .15, z], [0, 0, -sd * .12]));
      }
      // Knochenweiße Kennlinien
      s.add(block({ w: .06, h: .05, d: 5.6, col: B, c: .005 }), M([sd * 2.45, .24, -1.4]));
      s.add(block({ w: .05, h: .05, d: 7.2, col: B, c: .005 }), M([sd * 1.08, .5, -.6]));
      // Übermaltes Emblem: Raute im Sechseck, grob mit Rost überstrichen
      if (D) {
        const hx = [...Array(6).keys()].map(i => [Math.cos(i * Math.PI / 3) * .34, Math.sin(i * Math.PI / 3) * .34]);
        s.add(decal([[hx, B], [[[0, .22], [.2, 0], [0, -.22], [-.2, 0]], SD]]), M([sd * 2.93, -.15, 1.25], [0, sd * Math.PI / 2, -sd * .12]));
        s.add(decal([[[[-.42, -.3], [.3, -.38], [.45, .05], [.36, .4], [-.3, .33], [-.46, .02]], S.rust], [[[.36, .36], [.5, .3], [.46, .42]], S.rust]], .009), M([sd * 2.93, -.15, 1.25], [0, sd * Math.PI / 2, -sd * .12]));
      }
      engine(ctx, h, [sd * 2.45, -.2, -4.5], .34, { col: SD, dark: PAL.recess });
      s.add(block({ w: .1, h: 1.0, d: 1.2, tw: .35, td: .5, oz: -.3, col: ST, c: .02 }), M([sd * .9, .95, -3.6], [0, 0, -sd * .25]));
    }
    // Brücke flach und breit
    s.add(block({ w: 1.9, h: .5, d: 1.9, tw: .74, td: .66, col: ST, c: .05 }), M([0, .75, 1.3]));
    s.add(glow(block({ w: 1.25, h: .1, d: .05, col: LT, c: .005 })), M([0, .82, 1.95], [-.6, 0, 0]));
    s.add(prism({ r: .05, h: .9, n: 6, col: SD }), M([0, 1.35, .9]));
    // Zwei Geschütztürme
    for (const z of [3.0, -1.6]) {
      s.add(prism({ r: .4, h: .2, n: 8, col: SD, c: .02 }), M([0, .6, z]));
      const tu = part('turret' + z, h, [0, .82, z]);
      tu.soup.add(block({ w: .65, h: .32, d: .7, tw: .8, td: .7, col: ST, c: .04 }));
      for (const x of [-.12, .12]) strut(tu, [x, .02, .2], [x, .08, 1.05], .08, SD, { round: true });
      ctx.anim((t) => { tu.obj.rotation.y = Math.sin(t * .4 + z) * .4; });
    }
    // Triebwerke
    for (const x of [-.6, .6]) engine(ctx, h, [x, -.05, -4.6], .45, { col: SD, dark: PAL.recess });
    for (const [x, z] of [[-2.45, 1.0], [2.45, 1.0], [-2.45, -3.4], [2.45, -3.4], [0, 2.4], [0, -2.6]]) hoverPad(ctx, h, [x, -.82, z], .28, { col: SD });
    if (D) {
      // Plattenfugen, Lüftung, Raketenkästen, Lufteinlässe, Antennen, Positionslichter
      for (let i = 0; i < 7; i++) s.add(block({ w: 2.1, h: .02, d: .04, col: SD, c: 0, lines: false }), M([0, .51, -4.0 + i * 1.1]));
      for (const sd of [-1, 1]) {
        for (let i = 0; i < 5; i++) s.add(block({ w: .7, h: .02, d: .04, col: SD, c: 0, lines: false }), M([sd * 2.45, .23, -3.8 + i * 1.2]));
        for (let i = 0; i < 6; i++) s.add(block({ w: .06, h: .04, d: .5, col: PAL.recess, c: .005 }), M([sd * (.35 + i * .1), .52, -2.6]));
        s.add(block({ w: .6, h: .3, d: .9, tw: .9, col: ST, c: .03 }), M([sd * 2.45, .35, -.4]));
        for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) s.add(prism({ r: .06, h: .04, n: 6, col: PAL.ink }), M([sd * 2.45 + (c - 1) * .16, .51, -.65 + r * .25]));
        s.add(block({ w: .5, h: .3, d: .5, tw: .8, col: SD, c: .03 }), M([sd * 1.1, -.15, 3.1], [0, 0, 0]));
        s.add(block({ w: .36, h: .18, d: .05, col: PAL.ink, c: 0 }), M([sd * 1.1, -.15, 3.36]));
        s.add(glow(block({ w: .08, h: .08, d: .08, col: sd > 0 ? PAL.repair : PAL.danger, c: 0 })), M([sd * 2.95, .05, 2.5]));
        for (let i = 0; i < 9; i++) bolt(s, [sd * 1.32, -.05, -4.0 + i * .9], [0, 0, Math.PI / 2]);
      }
      for (const [x, hh] of [[-.35, .6], [.4, .9], [.15, .45]]) { s.add(prism({ r: .025, h: hh, n: 5, col: SD }), M([x, .99 + hh / 2, .7])); s.add(block({ w: .2, h: .02, d: .02, col: SD, c: 0 }), M([x, .99 + hh * .8, .7])); }
    }
  },
};
