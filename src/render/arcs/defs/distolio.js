// Distolio (Solaris · Suppressor · Support) – eigenes Modell (14.12.2026, Entwurf Claude nach werteblaetter-solaris.md):
// Distel-Bot, chlorophyllgrün mit violetten Distelblüten, Sporensäcke auf dem Rücken.
// Erkennungsteil: großer Distelkopf (stacheliger Hüllkelch, violetter Blütenschopf) statt eines Helms.
// Waffe „Saugdorn“ (Energie, Attackpuls 5): langer Dorn am rechten Arm; Befall = EMP (Schild aus).
import * as THREE from 'three';
import {
  PAL, LED_OFF, M, W, XZ, DETAIL, WEAPONS, prism, sevenSeg, glow, lathe, ball, torus, slab, leaf, sunEmblem, clamp,
  solLeg, solArm,
} from '../kit.js';

/** Distelviolett (Modellfarbe, kein Token im Designsystem; Nutzer: „violette Distelblüten“). */
const THISTLE = new THREE.Color('#8f5bc4');
const THISTLE_D = THISTLE.clone().lerp(PAL.ink, .35);

/** Hüllkelch: Kugel aus Dornenblättern, darüber der Blütenschopf. r = Größe. */
function thistle(soup, ctx, r, at, withFlower = true) {
  const { A, AD } = ctx;
  // Hüllkelch: grüne Kugel, rundherum Dornen nach außen (zwei Reihen)
  soup.add(lathe({ prof: [[0, -r * .9], [r * .7, -r * .6], [r * .9, 0], [r * .75, r * .45], [r * .5, r * .6]], n: 10, col: A, cols: [AD, A, A, AD, AD] }), M(at));
  const n = DETAIL ? 12 : 7;
  for (const [ry, tilt, len, off] of [[-.25, 1.25, .55, 0], [.25, .7, .5, .5]]) for (let i = 0; i < n; i++) {
    const a = (i + off) / n * Math.PI * 2;
    soup.add(prism({ r: r * .09, r2: 0, h: r * len, n: 4, col: AD }), M([at[0] + Math.sin(a) * r * .8, at[1] + r * ry, at[2] + Math.cos(a) * r * .8], [Math.cos(a) * tilt, 0, -Math.sin(a) * tilt]).multiply(M([0, r * len / 2, 0])));
  }
  if (!withFlower) return;
  // Blütenschopf: violetter Pinsel, oben breiter als unten, dazu Borsten am Rand
  soup.add(lathe({ prof: [[r * .45, r * .5], [r * .75, r * .9], [r * .95, r * 1.3], [r * .9, r * 1.45], [r * .5, r * 1.55], [0, r * 1.58]], n: 12, col: THISTLE, cols: [THISTLE_D, THISTLE, THISTLE, THISTLE, THISTLE, THISTLE] }), M(at));
  const m = DETAIL ? 16 : 8;
  for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2; soup.add(prism({ r: r * .07, r2: r * .02, h: r * .45, n: 5, col: i % 2 ? THISTLE : THISTLE_D }), M([at[0] + Math.sin(a) * r * .85, at[1] + r * 1.4, at[2] + Math.cos(a) * r * .85], [Math.cos(a) * .8, 0, -Math.sin(a) * .8]).multiply(M([0, r * .2, 0]))); }
}

/* Waffenmodul „Saugdorn“ (Distolio · Suppressor) – Anbaupunkt: rechte Hand */
WEAPONS.saugdorn = {
  name: 'Saugdorn', mountLabel: 'rechte Hand', aim: 'armR', speed: 90,
  build(ctx, m) {
    const { H, FR, RC, A, AD } = ctx, mt = m.handR;
    const g = ctx.seg('thorn', mt.seg, mt.p, mt.r), s = g.soup;
    s.add(lathe({ prof: [[.03, -.06], [.055, -.02], [.06, .06], [.045, .1]], n: 10, col: H, cols: [FR, H, A, A] }), M([0, .02, 0], XZ));
    // Saugkammer (violett) + langer Dorn
    s.add(ball(.05, THISTLE, 8), M([0, .07, .02]));
    s.add(lathe({ prof: [[.035, 0], [.02, .18], [0, .34]], n: 6, col: AD, cols: [A, AD, PAL.light] }), M([0, .02, .1], XZ));
    for (let i = 0; i < 3; i++) s.add(leaf(.08, .04, .01, AD, { rib: false }), M([0, .02, .04], [0, 0, i * 2.1]).multiply(M([0, .03, 0], [-.9, 0, 0])));
    for (let i = 0; i < ctx.def.pulse.max; i++) ctx.led(g, 'pulse', [-.05, .03, -.02 + i * .025], [.006, .016, .018]);
    ctx.glow(g, 'sac', ball(.03, ctx.Wt, 6), M([0, .1, .02]));
    ctx.anchor(g, 'muzzle', [0, .02, .44]);
  },
  fire(X, t) {
    const mz = X.world('muzzle'), hp = X.hitPoint(t);
    X.FX.zap(mz, hp, THISTLE, 2.5, .12, .06, 5);
    X.FX.bolt(mz, hp, { col: THISTLE, speed: 12, size: .028, len: 1.6, hit: p => { X.hit(t, THISTLE, .7); X.FX.sparks(p, [THISTLE, PAL.sol], 5, .9); } });
    X.sacKick = 1;
  },
  update(X, dt) { X.sacKick = Math.max(0, (X.sacKick ?? 0) - dt * 4); (X.Z.leds.sac || []).forEach(l => l.mat.color.copy(THISTLE).lerp(W, .2 + .5 * X.sacKick)); },
};

/* ARC – Distolio (Solaris · Suppressor · Support) */
export default {
  id: 'sol-distolio',
  name: 'Distolio', code: 'SOL-10', faction: 'sol', type: 'Suppressor', klass: 'Support', weapon: 'saugdorn', v2: true, size: [.9, .94, .9],
  abilityName: 'Befall',
  pulse: { kind: 'attack', max: 5, start: 1 },
  targets: [{ kind: 'enemy', x: .4, z: 3.0 }, { kind: 'enemy', x: -1, z: 2.6 }],
  view: { at: [0, .9, .8], span: 4.2 },
  note: 'Befall: EMP – Schild aus, keine Schildgabe. Distelknospe: läuft ein Debuff aus oder springt weiter, platzt am Boden nach 1,5 s eine Knospe (Radius 1, Schaden + 40 Terra).',
  build(ctx) {
    const { seg, H, FR, RC, A, AD } = ctx;
    const hips = seg('hips', null, [0, 1, 0]);
    { const s = hips.soup;
      s.add(lathe({ prof: [[.1, -.1], [.17, -.07], [.19, 0], [.16, .07], [.1, .09]], n: 12, col: FR, sz: .85 }));
      for (const x of [-1, 1]) s.add(ball(.075, RC, 8), M([x * .15, -.03, 0]));
      for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2; s.add(leaf(.18, .08, .018, i % 2 ? A : AD, { rib: false }), M([Math.sin(a) * .17, .0, Math.cos(a) * .13], [0, a, Math.PI - .2])); }
    }
    for (const sd of [1, -1]) solLeg(ctx, sd, { x: .15, r: .09, lt: .34, ls: .36, foot: 1 });
    const torso = seg('torso', hips, [0, .08, 0], [.05, 0, 0]);
    { const s = torso.soup;
      s.add(lathe({ prof: [[.08, 0], [.1, .08], [.1, .14]], n: 10, col: RC }));
      s.add(lathe({ prof: [[.14, .12], [.21, .22], [.23, .34], [.2, .44], [.13, .5], [.07, .52]], n: 14, col: H, cols: [FR, H, A, H, FR], sz: .85 }));
      // Dornen an den Flanken (Distel)
      for (const x of [-1, 1]) for (let i = 0; i < 3; i++) s.add(prism({ r: .03, r2: .0, h: .14, n: 5, col: AD }), M([x * .21, .22 + i * .1, .02], [0, 0, -x * 1.3]));
      s.add(slab([[-.1, -.07], [.1, -.07], [.11, .05], [0, .1], [-.11, .05]], .03, { col: H, c: .006 }), M([0, .32, .19], [-.1, 0, 0]));
      s.add(sunEmblem(.04), M([0, .33, .21], [-.1, 0, 0]));
      if (DETAIL) s.add(sevenSeg('10', .03, PAL.ink), M([0, .25, .2], [-.1, 0, 0]));
      s.add(torus(.05, .1, .03, FR, { n: 12 }), M([0, .51, 0]));
    }
    // Sporensäcke auf dem Rücken: drei Beutel, leuchten schwach violett
    const sacs = seg('sacs', torso, [0, .3, -.2], [-.2, 0, 0]);
    for (const [x, y, r] of [[-.12, .02, .11], [.12, .04, .1], [0, .17, .12]]) {
      sacs.soup.add(lathe({ prof: [[0, -r], [r * .8, -r * .6], [r, 0], [r * .75, r * .7], [r * .3, r * 1.05], [0, r * 1.1]], n: 10, col: A, cols: [AD, A, A, AD, THISTLE, THISTLE] }), M([x, y, -.06]));
      ctx.glow(sacs, 'spore', ball(r * .35, ctx.Wt, 6), M([x, y + r * .25, -.06 - r * .85]));
    }
    // Erkennungsteil: großer Distelkopf auf kurzem Hals
    const head = seg('head', torso, [0, .53, .03]);
    { const s = head.soup;
      s.add(lathe({ prof: [[.05, 0], [.06, .06], [.08, .1]], n: 8, col: FR }));
      thistle(s, ctx, .22, [0, .26, 0]);
    }
    head.soup.add(glow(lathe({ prof: [[.17, .2], [.17, .24]], arc: 1.1, a0: Math.PI / 2 - .55, n: 8, col: PAL.light, lines: false, outline: false })));
    for (const sd of [1, -1]) solArm(ctx, sd, { pos: [.26, .42, 0], r: .075, la: .28, lf: .28, rz: .14, noLeaf: sd < 0 });
    ctx.mount(ctx.S.handR, 'handR', [0, -.075, .015], [Math.PI / 2, 0, 0], { plate: false });
    ctx.idleHandY = .62;
  },
  ability(X, t) {
    const st = X.state, tg = X.abTarget || X.target();
    if (!st.abHit.go) {
      st.abHit.go = true; X.flash = .2;
      if (tg) {
        const hp = X.hitPoint(tg);
        X.FX.zap(X.world('muzzle'), hp, THISTLE, 5, .4, .14, 8);
        X.FX.wave(tg.g.position, THISTLE, 1, .6);
        X.FX.sparks(hp, [THISTLE, PAL.shield, PAL.light], 14, 1.4);
        X.hit(tg, THISTLE, 1);
      }
    }
    if (tg && st.abHit.go && !st.abHit.b && t > .25) { st.abHit.b = true; X.FX.shell(tg.g.position.clone().setY((tg.h ?? 1.2) / 2), .5, THISTLE, .5, tg.g); }
    return t < 1;
  },
  pose(P, X) { if (P.aimK) { P.torso[1] -= .15; P.arm.L[0] -= .1; } },
  update(X) {
    const st = X.state, k = st.ab >= 0 ? 1 : st.pulse / 5;
    (X.Z.leds.spore || []).forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(THISTLE, clamp(.35 + .65 * k)).lerp(W, .15 * (Math.sin(X.T * 3 + i * 2) * .5 + .5)));
    const h = X.Z.S.head; h.obj.rotation.z = h.base.r.z + Math.sin(X.T * 1.3) * .05;
  },
};
