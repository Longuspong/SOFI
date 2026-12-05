// Zenith – Referenzmodell aus dem ARC-Designsystem (Seite „Zenith“), Look abgenommen.
// Im Designsystem steht Zenith noch außerhalb des gemeinsamen Baukastens; hier ist er auf ihn umgestellt
// (Linsenkanone als Zweihandmodul vor der Brust). Körper, Teile und Maße sind unverändert übernommen.
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, XZ, DETAIL, WEAPONS, block, prism, decal, stripes, sevenSeg, cable, glow,
  lathe, ball, torus, slab, leaf, sunEmblem, heatCol, clamp, ease, rnd,
} from '../kit.js';

const PETALS = 8;

/* Waffenmodul „Linsenkanone“ (Zenith · Heliostat) – Anbaupunkt: beide Hände (Zweihand) */
WEAPONS.linsenkanone = {
  name: 'Linsenkanone', mountLabel: 'beide Hände', aim: 'hands2', root: 'gun', speed: 100,
  build(ctx, m) {
    const { H, FR, RC, A: G, CH } = ctx;
    const W = ctx.Wt;
    const mt = m.hands, gun = ctx.seg('gun', mt.seg, mt.p, mt.r);
    { const s = gun.soup;
      // Speicherzelle hinten
      s.add(lathe({ prof: DETAIL ? [[0, -.3], [.06, -.29], [.07, -.25], [.07, -.13], [.06, -.11]] : [[0, -.29], [.07, -.27], [.07, -.11]], n: 12, col: FR }), M([0, 0, 0], XZ));
      if (DETAIL) for (const z of [-.23, -.19, -.15]) s.add(torus(.068, .078, .018, G, { n: 12 }), M([0, 0, z], XZ));
      // Gehäuse
      s.add(lathe({ prof: [[.06, -.12], [.085, -.08], [.095, .02], [.09, .14], [.07, .2], [.055, .22]], n: 14, col: H, sz: .82 }), M([0, 0, 0], XZ));
      s.add(slab([[-.05, -.1], [.05, -.1], [.04, .12], [-.04, .12]], .02, { col: FR }), M([0, .085, .02], [-Math.PI / 2, 0, 0]));
      // Lauf
      s.add(lathe({ prof: [[.045, .2], [.045, .42], [.06, .46], [.06, .48]], n: 12, col: FR }), M([0, 0, 0], XZ));
      // Linsenfassung (großer Ring) mit Streben
      s.add(torus(.12, .155, .05, H, { n: 20, cols: [FR, H, G, H] }), M([0, 0, .53], XZ));
      if (DETAIL) for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 2, d = V(Math.cos(a) * .1, Math.sin(a) * .1, 0); const p0 = V(Math.cos(a) * .05, Math.sin(a) * .05, .43), p1 = V(Math.cos(a) * .135, Math.sin(a) * .135, .52); cable(s, [p0.toArray(), p1.toArray()], .012, FR); void d; }
      // Kühlrippen (Blätter, Fraktionsfarbe)
      for (let i = 0; i < (DETAIL ? 3 : 1); i++) s.add(leaf(.16 - i * .02, .06, .014, G, { rib: false }), M([0, .085, -.05 + i * .07], [-.95, 0, 0]));
      // Griffe
      s.add(block({ w: .04, h: .12, d: .05, col: RC, c: .01 }), M([0, -.1, -.08], [-.3, 0, 0]));
      s.add(block({ w: .04, h: .11, d: .045, col: RC, c: .01 }), M([0, -.1, .17], [.15, 0, 0]));
      s.add(block({ w: .05, h: .03, d: .07, col: FR, c: .008 }), M([0, -.055, .17]));
      // Visierlinse
      if (DETAIL) s.add(block({ w: .03, h: .035, d: .06, col: FR, c: .006 }), M([.06, .09, .1]));
      if (DETAIL) s.add(glow(block({ w: .02, h: .02, d: .008, col: PAL.light, c: .003, lines: false })), M([.06, .09, .132]));
      if (DETAIL) {
        s.add(stripes(.12, .025, .016, G, PAL.ink), M([.0925, 0, .02], [0, Math.PI / 2, 0]));
        cable(s, [[-.05, -.03, -.14], [-.08, -.07, -.05], [-.06, -.07, .08]], .012, PAL.ink);
      }
    }
    // Spulen am Lauf, Sammellinse: leuchten mit dem Aufheizen
    for (const z of [.27, .32, .37]) ctx.glow(gun, 'coil', torus(.048, .066, .022, W, { n: 12 }), M([0, 0, z], XZ));
    ctx.glow(gun, 'lens', lathe({ prof: [[0, -.024], [.07, -.016], [.122, 0], [.07, .016], [0, .024]], n: 18, col: W, lines: false }), M([0, 0, .53], XZ));
    ctx.anchor(gun, 'gripR', [0, -.13, -.09]);
    ctx.anchor(gun, 'gripL', [0, -.13, .18]);
    ctx.anchor(gun, 'muzzle', [0, 0, .56]);
  },
  // Dauerstrahl: jeder Angriff aus der Simulation hält den Strahl kurz an
  fire(X) { X.beamUntil = X.T + .45; },
};

export default {
  id: 'sol-zenith',
  name: 'Zenith', code: 'SOL-07', faction: 'sol', type: 'Heliostat', klass: 'DPS', weapon: 'linsenkanone',
  abilityName: 'Brennpunkt',
  pulse: { kind: 'time', max: 10, start: 0 },
  states: [{ key: 'heat', value: 0 }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A: G, AD: GD, CH, F } = ctx;
    const W = ctx.Wt;
    /* --- Becken --- */
    const hips = seg('hips', null, [0, .8, 0]);
    { const s = hips.soup;
      s.add(lathe({ prof: [[.1, -.12], [.19, -.09], [.22, 0], [.2, .07], [.14, .1]], n: 14, col: FR, sz: .82 }));
      for (const x of [-1, 1]) s.add(ball(.085, RC, 10), M([x * .19, -.03, 0]));
      // Lendenblätter: vorn, hinten, seitlich (Spitze nach unten)
      s.add(leaf(.26, .2, .03, H, { rib: GD }), M([0, .04, .17], [-.22, 0, Math.PI]));
      s.add(leaf(.22, .22, .03, H), M([0, .04, -.16], [.25, 0, Math.PI]));
      if (DETAIL) for (const x of [-1, 1]) s.add(leaf(.2, .16, .025, H), M([x * .25, .02, .02], [0, x * Math.PI / 2, Math.PI - x * .25]));
      if (DETAIL) s.add(torus(.17, .205, .025, G, { n: 14 }), M([0, .085, 0], [0, 0, 0], [1, 1, .82]));
    }

    /* --- Beine (Wurzelfüße) --- */
    for (const sd of [1, -1]) {
      const L = sd > 0 ? 'L' : 'R';
      const th = seg('thigh' + L, hips, [sd * .19, -.03, 0], [-.07, 0, sd * .02]);
      { const s = th.soup;
        s.add(lathe({ prof: [[.062, -.33], [.088, -.25], [.103, -.13], [.096, -.04], [.072, 0]], n: 12, col: H, sz: .94 }));
        s.add(leaf(.27, .13, .026, H, { rib: false }), M([sd * .092, -.04, .0], [0, sd * Math.PI / 2, Math.PI - sd * .06]));
        if (F.extra) s.add(leaf(.24, .16, .03, H, { rib: GD }), M([0, -.06, .1], [-.08, 0, Math.PI]));
        if (DETAIL) for (const y of [-.29, -.08]) s.add(torus(.086, .102, .016, FR, { n: 12 }), M([0, y, 0]));
        s.add(ball(.078, RC, 10), M([0, -.36, 0]));
      }
      anchor(th, 'kneeA' + L, [0, -.12, -.1]);
      const sh = seg('shin' + L, th, [0, -.36, 0], [.12, 0, 0]);
      { const s = sh.soup;
        s.add(lathe({ prof: [[.055, -.31], [.075, -.24], [.098, -.1], [.09, -.02], [.07, 0]], n: 12, col: H, sz: .9 }));
        s.add(leaf(.2, .14, .03, G, { rib: GD }), M([0, -.12, .085], [.12, 0, 0]));
        if (F.extra) for (const x of [-1, 1]) s.add(leaf(.2, .1, .02, H, { rib: false }), M([x * .085, -.06, 0], [0, x * Math.PI / 2, Math.PI]));
        if (DETAIL) s.add(torus(.075, .09, .016, FR, { n: 12 }), M([0, -.25, 0]));
        s.add(ball(.06, RC, 8), M([0, -.33, 0]));
      }
      anchor(sh, 'kneeB' + L, [0, -.22, -.08]);
      ctx.pistons.push({ sol: true, a: 'kneeA' + L, b: 'kneeB' + L, r: .024, rr: .013, hl: .1 });
      const ft = seg('foot' + L, sh, [0, -.33, 0], [-.05, 0, 0]);
      { const s = ft.soup;
        s.add(lathe({ prof: [[.0, -.075], [.11, -.075], [.12, -.04], [.09, .0], [.05, .02], [0, .025]], n: 12, col: FR, sz: 1.25 }));
        // Wurzelzehen: drei vorn, eine hinten
        for (const [a, len, w] of (DETAIL ? [[-.6, .15, .04], [0, .17, .045], [.6, .15, .04], [Math.PI, .1, .04]] : [[-.5, .15, .04], [.5, .15, .04], [Math.PI, .1, .04]])) {
          const m = M([Math.sin(a) * .06, -.04, Math.cos(a) * .08], [Math.PI / 2 + .25, 0, 0]);
          const r = new THREE.Matrix4().makeRotationY(a).multiply(m);
          r.setPosition(Math.sin(a) * .07, -.045, Math.cos(a) * .09);
          s.add(lathe({ prof: DETAIL ? [[0, 0], [w, .015], [w * .85, len * .55], [w * .4, len], [0, len * 1.04]] : [[0, 0], [w, len * .3], [0, len]], n: 8, col: FR, sz: .7 }), r);
        }
        if (DETAIL) s.add(torus(.1, .125, .018, G, { n: 12 }), M([0, -.03, 0], [0, 0, 0], [1, 1, 1.25]));
      }
    }

    /* --- Rumpf (eiförmig) --- */
    const torso = seg('torso', hips, [0, .07, 0]);
    { const s = torso.soup;
      // Taille: gerippte Ringe
      s.add(lathe({ prof: [[.11, -.02], [.13, .02], [.13, .1], [.11, .14]], n: 12, col: RC }));
      if (DETAIL) for (let i = 0; i < 3; i++) s.add(torus(.12, .145, .018, FR, { n: 12 }), M([0, .02 + i * .04, 0], [0, 0, 0], [1.05, 1, .9]));
      // Brustkorb
      s.add(lathe({ prof: [[.12, .1], [.2, .16], [.245, .27], [.25, .38], [.22, .47], [.15, .53], [.09, .55]], n: 16, col: H, cols: [FR, H, H, H, H, FR], sx: 1.12, sz: .86 }));
      // Brustplatten (Blätter) und Emblem
      for (const sd of [1, -1]) {
        s.add(slab([[-.1, -.06], [.1, -.08], [.12, .06], [.04, .12], [-.1, .08]].map(([x, y]) => [x * sd * .85, y * .85]), .03, { col: H, c: .008 }), M([sd * .12, .4, .205], [-.32, sd * .38, 0]));
        if (F.extra) s.add(leaf(.18, .12, .025, H, { rib: false }), M([sd * .24, .2, .12], [-.2, sd * .9, sd * .5]));
      }
      s.add(sunEmblem(.05), M([.12, .41, .229], [-.32, .38, 0]));
      if (DETAIL) s.add(sevenSeg('07', .045, PAL.ink), M([-.12, .41, .229], [-.32, -.38, 0]));
      // Kern (Sonnenkern) in der Brustmitte
      s.add(torus(.045, .075, .04, FR, { n: 14, cols: [FR, FR, G, FR] }), M([0, .28, .205], XZ));
      // Kragen + Hals
      if (DETAIL) s.add(torus(.08, .14, .04, FR, { n: 14 }), M([0, .54, 0], [0, 0, 0], [1.1, 1, .95]));
      s.add(lathe({ prof: [[.06, .52], [.07, .6], [.055, .62]], n: 10, col: RC }));
      // Rücken: Speicherzelle, Mast zur Kollektorscheibe
      s.add(lathe({ prof: [[.0, .14], [.09, .16], [.12, .22], [.12, .44], [.09, .5], [0, .52]], n: 12, col: FR, sz: .8 }), M([0, 0, -.2]));
      if (DETAIL) for (const y of [.27, .33, .39]) s.add(torus(.118, .132, .02, G, { n: 12 }), M([0, y, -.2], [0, 0, 0], [1, 1, .8]));
      s.add(lathe({ prof: [[.032, 0], [.032, .24], [.025, .26]], n: 8, col: FR }), M([0, .46, -.25], [-.18, 0, 0]));
      if (DETAIL) s.add(ball(.05, RC, 8), M([0, .5, -.22]));
      if (F.fins) for (const x of [-1, 1]) s.add(leaf(.42, .16, .022, H, { rib: G }), M([x * .08, .3, -.28], [-.7, x * .5, x * .9]));
      if (F.extra) for (const x of [-1, 1]) s.add(leaf(.24, .1, .03, G, { rib: GD }), M([x * .1, .2, -.3], [-.3, x * .3, x * 2.6]));
      if (DETAIL) {
        cable(s, [[.07, .44, -.27], [.13, .5, -.22], [.18, .45, -.08]], .016, PAL.ink);
        cable(s, [[-.07, .44, -.27], [-.13, .5, -.22], [-.18, .45, -.08]], .016, PAL.ink);
        for (const x of [-1, 1]) cable(s, [[x * .09, .2, -.26], [x * .14, .14, -.12], [x * .1, .12, .05]], .014, GD);
      }
    }
    ctx.glow(torso, 'core', lathe({ prof: [[0, -.012], [.045, -.006], [.05, .0], [0, .018]], n: 12, col: W, lines: false }), M([0, .28, .225], XZ));

    /* --- Kopf (Kuppelhelm) --- */
    const head = seg('head', torso, [0, .6, .02]);
    { const s = head.soup;
      s.add(lathe({ prof: [[.08, 0], [.11, .04], [.125, .1], [.12, .15], [.09, .2], [.04, .222], [0, .225]], n: 14, col: H, sz: 1.08 }));
      s.add(block({ w: .12, h: .05, d: .06, col: RC, c: .01 }), M([0, .035, .1]));
      if (DETAIL) for (let i = 0; i < 3; i++) s.add(block({ w: .09, h: .008, d: .02, col: PAL.ink, c: 0, lines: false }), M([0, .022 + i * .013, .131]));
      // Kamm (Blatt, Fraktionsfarbe)
      s.add(leaf(.26, .09, .022, G, { rib: GD }), M([0, .15, -.07], [-1.15, Math.PI / 2, 0], [1, 1, 1]));
      // Ohrkollektoren
      for (const x of [-1, 1]) {
        s.add(lathe({ prof: [[.0, -.015], [.05, -.015], [.055, .0], [.045, .015], [0, .017]], n: 12, col: H, cols: [FR, H, CH, CH] }), M([x * .125, .11, -.01], [0, 0, -x * Math.PI / 2]));
        if (DETAIL) s.add(prism({ r: .006, h: .12, n: 5, col: FR }), M([x * .14, .2, -.04], [-.3, 0, -x * .4]));
      }
    }
    // Visier: Band vorn, leuchtet in model-light
    head.soup.add(glow(lathe({ prof: [[.127, .095], [.127, .13]], arc: 1.6, a0: Math.PI / 2 - .8, n: 8, col: PAL.light, sz: 1.08, lines: false, outline: false })));

    /* --- Kollektorscheibe (Typ-Aufbau Heliostat) --- */
    const disc = seg('disc', torso, [0, .7, -.3], [-.32, 0, 0]); disc.obj.scale.setScalar(.8);
    { const s = disc.soup;
      s.add(torus(.4, .45, .05, H, { n: 24, cols: [H, H, G, FR] }), M([0, 0, 0], XZ));
      s.add(lathe({ prof: [[.045, -.05], [.1, -.04], [.105, .01], [.08, .035], [0, .045]], n: 14, col: FR, cols: [RC, FR, FR, H] }), M([0, 0, 0], XZ));
      if (DETAIL) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; s.add(prism({ r: .012, h: .3, n: 5, col: FR }), M([Math.cos(a) * .25, Math.sin(a) * .25, -.04], [0, 0, a - Math.PI / 2])); }
      s.add(block({ w: .07, h: .07, d: .08, col: FR, c: .012 }), M([0, -.06, -.07]));
    }
    // Timepuls: zehn Bogensegmente vorn auf dem Rand
    for (let i = 0; i < ctx.def.pulse.max; i++) {
      const a0 = Math.PI / 2 - (i + .08) / ctx.def.pulse.max * Math.PI * 2, a1 = Math.PI / 2 - (i + .92) / ctx.def.pulse.max * Math.PI * 2, P = [];
      const k = DETAIL ? 4 : 2;
      for (let j = 0; j <= k; j++) { const a = a0 + (a1 - a0) * j / k; P.push([Math.cos(a) * .412, Math.sin(a) * .412]); }
      for (let j = k; j >= 0; j--) { const a = a0 + (a1 - a0) * j / k; P.push([Math.cos(a) * .44, Math.sin(a) * .44]); }
      ctx.glow(disc, 'pulse', decal([[P, W]], .029));
    }
    // Rotor mit 8 Spiegelblättern (glühen mit dem Aufheizen, je 5 %)
    const rotor = seg('rotor', disc, [0, 0, .01]);
    if (DETAIL) for (let i = 0; i < PETALS; i++) { const a = (i + .5) / PETALS * Math.PI * 2; rotor.soup.add(prism({ r: .007, h: .3, n: 5, col: FR }), M([Math.cos(a) * .25, Math.sin(a) * .25, 0], [0, 0, a - Math.PI / 2])); }
    for (let i = 0; i < PETALS; i++) {
      const p = seg('petal' + i, rotor, [0, 0, 0], [0, 0, -i / PETALS * Math.PI * 2], 'ZXY');
      const ri = .1, ro = .38, ti = Math.tan(Math.PI / PETALS), P = [[-ri * ti * .8, ri], [ri * ti * .8, ri], [ro * ti * .9, ro * .96], [ro * ti * .55, ro], [-ro * ti * .55, ro], [-ro * ti * .9, ro * .96]];
      p.soup.add(slab(P, .016, { col: CH, back: FR, c: .004 }));
      ctx.glow(p, 'heat', decal([[P.map(([x, y]) => [x * .78, ri + (y - ri) * .92 + .012]), W]], .0115));
      p.i = i;
    }
    ctx.glow(disc, 'core', lathe({ prof: [[0, .045], [.05, .045], [0, .052]], n: 12, col: W, lines: false }), M([0, 0, 0], XZ));

    /* --- Schultern (Kuppeln mit Blatt) --- */
    for (const sd of [1, -1]) {
      const L = sd > 0 ? 'L' : 'R';
      const pa = seg('pauldron' + L, torso, [sd * .27, .46, 0], [0, 0, -sd * .35]);
      pa.soup.add(lathe({ prof: [[.105, -.05], [.11, -.015], [.09, .035], [.05, .062], [0, .07]], n: 14, col: H, sz: 1.1 }), M([sd * .03, 0, 0]));
      pa.soup.add(leaf(.22, .13, .022, G, { rib: GD }), M([sd * .03, .065, .09], [-1.35, 0, 0]));
      if (F.extra) pa.soup.add(leaf(.2, .12, .02, H, { rib: false }), M([sd * .12, -.02, 0], [0, sd * Math.PI / 2, Math.PI - sd * .2]));
      if (DETAIL) pa.soup.add(torus(.103, .118, .016, FR, { n: 14 }), M([sd * .03, -.04, 0], [0, 0, 0], [1, 1, 1.1]));
    }

    /* --- Arme (greifen per IK an die Kanone) --- */
    const ARM = ctx.arm = { a: .29, b: .33 };
    for (const sd of [1, -1]) {
      const L = sd > 0 ? 'L' : 'R';
      const arm = seg('arm' + L, torso, [sd * .3, .42, 0], [.2, 0, sd * .15]);
      { const s = arm.soup;
        s.add(ball(.075, RC, 10));
        s.add(lathe({ prof: [[.05, -.27], [.068, -.2], [.078, -.1], [.07, -.03], [.055, 0]], n: 12, col: H, sz: .95 }));
        if (DETAIL) s.add(torus(.066, .08, .014, FR, { n: 12 }), M([0, -.22, 0]));
        s.add(ball(.055, RC, 8), M([0, -ARM.a, 0]));
      }
      anchor(arm, 'armA' + L, [0, -.12, -.07]);
      const fa = seg('fore' + L, arm, [0, -ARM.a, 0], [-.9, 0, 0]);
      { const s = fa.soup;
        s.add(lathe({ prof: [[.04, -.25], [.06, -.2], [.072, -.09], [.06, -.02], [.045, 0]], n: 12, col: H, sz: .9 }));
        s.add(leaf(.22, .09, .02, sd > 0 ? H : G, { rib: GD }), M([sd * .05, -.03, 0], [0, sd * Math.PI / 2, Math.PI - sd * .1]));
        if (F.extra) s.add(leaf(.18, .1, .025, H, { rib: false }), M([0, -.05, .05], [-.1, 0, Math.PI]));
        if (DETAIL) s.add(torus(.04, .055, .018, G, { n: 10 }), M([0, -.24, 0]));
      }
      anchor(fa, 'armB' + L, [0, -.1, -.06]);
      ctx.pistons.push({ sol: true, a: 'armA' + L, b: 'armB' + L, r: .02, rr: .011, hl: .08 });
      const hand = seg('hand' + L, fa, [0, -.26, 0]);
      { const s = hand.soup;
        s.add(block({ w: .08, h: .08, d: .1, col: FR, c: .015 }), M([0, -.035, 0]));
        s.add(block({ w: .085, h: .05, d: .06, tw: .8, col: RC, c: .012 }), M([0, -.07, .035], [.6, 0, 0]));
        s.add(block({ w: .03, h: .06, d: .03, col: RC, c: .006 }), M([-sd * .045, -.04, .04], [.4, 0, -sd * .4]));
      }
    }
    ctx.mount(torso, 'hands', [-.05, .2, .22], [0, 0, 0], { plate: false });
  },
  scene(X) { X.emberT = 0; X.beamUntil = -1; },
  // Brennpunkt: Bündeln 0,55 s, dann 3 s dicker Strahl, Ausklingen bis 4,15 s
  ability(X, t) {
    if (t >= .55 && !X.state.abHit.ignite) {
      X.state.abHit.ignite = true;
      const tg = X.target();
      if (tg) { const p = X.hitPoint(tg); X.FX.wave(V(p.x, 0, p.z), PAL.fire, 1.6, .8); X.FX.sparks(p, [PAL.electro, PAL.fire], 24, 1.8); }
      X.flash = .8;
    }
    return t < 4.15;
  },
  pose(P, X) {
    const st = X.state, t = st.ab;
    const thick = t >= .55 && t < 3.55 ? 1 : 0;
    const beamOn = thick || X.T < X.beamUntil;
    const brace = thick * .03;
    P.hipY -= brace; P.torso[0] -= thick * .05;
    for (const L of ['L', 'R']) { P.leg[L][0] -= brace * 2.2; P.leg[L][1] += brace * 4; P.leg[L][2] -= brace * .36; }
    P.head[0] -= thick * .05; if (beamOn) P.head[1] = -.1;
    X.thick = thick; X.beamOn = beamOn;
  },
  update(X, dt) {
    const S = X.Z.S, st = X.state, T = X.T, t = st.ab;
    const focus = t < 0 ? 0 : t < .55 ? ease(t / .55) : t < 3.55 ? 1 : 1 - ease(clamp((t - 3.55) / .6));
    const thick = X.thick, beamOn = X.beamOn;
    const heat = Math.max(st.heat, 40 * focus), hk = heat / 40;
    // Scheibe folgt der Sonne; Rotor dreht, Blätter bündeln (Brennpunkt)
    S.disc.obj.rotation.set(S.disc.base.r.x + Math.sin(T * .31) * .04 + focus * .2, S.disc.base.r.y + Math.sin(T * .23) * .08, S.disc.base.r.z);
    S.rotor.obj.rotation.z -= dt * (.18 + focus * 5);
    const fold = .12 + hk * .1 + focus * .28;
    for (let i = 0; i < PETALS; i++) { const p = S['petal' + i]; p.obj.rotation.x = fold + Math.sin(T * 3 + i) * .015 * (1 - focus); }
    // Rückstoß-Zittern der Kanone beim Strahl
    if (beamOn) { const g = S.gun.obj; g.position.addScaledVector(V(0, 0, -1).applyQuaternion(g.quaternion), (thick ? .014 : .006) * (.5 + .5 * Math.sin(T * (thick ? 70 : 45)))); }
    // Leuchtteile
    const hn = Math.round(heat / 5), hc = heatCol(hk), full = hn >= PETALS;
    (X.Z.leds.heat || []).forEach((l, i) => { l.o.visible = (i % PETALS) < hn; l.mat.color.copy(hc); if (full) l.mat.color.lerp(W, (Math.sin(T * 6 + i * .7) * .5 + .5) * .25); });
    const coldGlass = PAL.frost.clone().lerp(PAL.chrome, .45);
    const flick = beamOn ? (Math.sin(T * (thick ? 60 : 30)) * .5 + .5) : 0;
    (X.Z.leds.lens || []).forEach(l => l.mat.color.copy(coldGlass).lerp(hc, hk > 0 || beamOn ? .35 + .65 * Math.max(hk, beamOn ? .5 : 0) : 0).lerp(W, flick * .3));
    (X.Z.leds.coil || []).forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(hc, clamp(hk * 3 - i)).lerp(W, beamOn ? flick * .2 : 0));
    (X.Z.leds.core || []).forEach(l => l.mat.color.copy(PAL.light).lerp(hc, hk).lerp(W, (Math.sin(T * 2) * .5 + .5) * .2));
    // Strahl mit Glut am Ziel
    const tg = X.target();
    if (beamOn && tg) {
      const a = X.world('muzzle'), b = X.hitPoint(tg);
      const r = (thick ? .062 : .03) * (1 + .18 * Math.sin(T * (thick ? 55 : 35)));
      X.FX.beam(0, a, b, r, hc, PAL.light.clone().lerp(W, .5));
      X.FX.flash(a, PAL.light.clone().lerp(hc, .3), (thick ? .2 : .12) * (1 + .25 * Math.sin(T * 40)), .05);
      X.emberT -= dt;
      if (X.emberT <= 0) { X.emberT = thick ? .02 : .06; X.FX.sparks(b, [Math.random() < .5 ? PAL.electro : PAL.fire], 1, .9); }
    }
  },
};
