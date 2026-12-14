// Flare – Referenzmodell aus dem ARC-Designsystem (Seite „Flare“) · Stilfassung 2, Look abgenommen.
// Nah am Designsystem gehalten; Stellen, die im Spiel der Simulation folgen, sind mit „Spiel:“ markiert.
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, XZ, DETAIL, WEAPONS, block, prism, decal, stripes, sevenSeg, hexEmblem, cable, glow, bolt,
  lathe, ball, torus, slab, leafPts, leaf, sunEmblem, heatCol, clamp, ease, easeIn, easeOut, lerp, rnd,
  f10Leg, f10Arm, solLeg, solArm,
} from '../kit.js';

/* Waffenmodul „Lichtbogenwerfer“ (Flare · Conduit) – Anbaupunkt: rechte Hand (Einhandmodul) */
WEAPONS.lichtbogenwerfer = {
  name: 'Lichtbogenwerfer', mountLabel: 'rechte Hand', aim: 'armR', speed: 60,
  build(ctx, m) {
    const { H, FR, RC, A, AD, CH } = ctx, mt = m.handR;
    const g = ctx.seg('emitter', mt.seg, mt.p, mt.r), s = g.soup;
    // Griff, schlanker Körper, Spule (Timepuls-Segmente), Emitterspitze mit zwei Elektroden
    s.add(block({ w: .045, h: .09, d: .05, col: RC, c: .008 }), M([0, -.05, -.02], [-.25, 0, 0]));
    s.add(lathe({ prof: [[.035, -.08], [.05, -.04], [.05, .1], [.035, .14]], n: 10, col: H, cols: [FR, H, FR] }), M([0, .02, .03], XZ));
    s.add(lathe({ prof: [[.055, 0], [.075, .01], [.075, .07], [.055, .08]], n: 14, col: FR, cols: [FR, AD, FR] }), M([0, .02, .02], XZ));
    for (let i = 0; i < ctx.def.pulse.max; i++) { const a = (i / ctx.def.pulse.max) * Math.PI * 2; ctx.led(g, 'pulse', [Math.cos(a) * .077, .02 + Math.sin(a) * .077, .06], [.014, .014, .05], [0, 0, a]); }
    for (const x of [-1, 1]) s.add(block({ w: .012, h: .012, d: .09, tw: .4, col: CH, c: 0 }), M([x * .025, .02, .2], [0, x * .15, 0]));
    ctx.glow(g, 'core', ball(.022, ctx.Wt, 6), M([0, .02, .175]));
    ctx.anchor(g, 'muzzle', [0, .02, .23]);
  },
  fire(X, t) {
    const mz = X.world('muzzle'), hp = X.hitPoint(t);
    X.FX.zap(mz, hp, PAL.electro, 3, .12, .08, 6);
    X.FX.flash(mz, PAL.electro, .07, .1);
    X.FX.bolt(mz, hp, { col: PAL.electro, speed: 14, size: .03, len: 1.6, hit: p => { X.hit(t, PAL.electro, .8); X.FX.sparks(p, [PAL.electro, PAL.light], 5, 1); } });
  },
  update(X) { (X.Z.leds.core || []).forEach(l => l.mat.color.copy(PAL.electro).lerp(W, .3 + .4 * Math.abs(Math.sin(X.T * 9)))); },
};

/* ARC – Flare (Solaris · Conduit · DPS): leicht gebaut, Spulenkranz auf den Schultern */
export default {
  id: 'sol-flare',
  name: 'Flare', code: 'SOL-04', faction: 'sol', type: 'Conduit', klass: 'DPS', weapon: 'lichtbogenwerfer', v2: true, size: [.92, .96, .92],
  abilityName: 'Sonnenkette',
  slim: { scale: { coil: 1.35 } }, // Erkennungsteil Kampf (14.12.2026): Spulenkranz
  pulse: { kind: 'time', max: 7, start: 3 },
  targets: [{ kind: 'enemy', x: .2, z: 2.0 }, { kind: 'enemy', x: 1.2, z: 2.5 }, { kind: 'enemy', x: -.8, z: 2.6 }, { kind: 'enemy', x: .4, z: 3.3 }, { kind: 'enemy', x: -1.7, z: 3.2 }, { kind: 'enemy', x: 1.8, z: 3.5 }],
  view: { at: [0, .7, 1.2], span: 4.9 },
  note: 'Leitung: Die Sonnenkette springt 2-mal, +1 Sprung je Gegner mit Statuseffekt (max. +3). Sprungweite 2 Felder, jedes Ziel nur einmal.',
  states: [{ key: 'status', label: 'Gegner mit Status', min: 0, max: 3, step: 1, value: 1, thumb: 'element-fire', fmt: v => `${v} · Kette ${2 + v} Sprünge` }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, AD, F } = ctx;
    const hips = seg('hips', null, [0, .82, 0]);
    { const s = hips.soup;
      s.add(lathe({ prof: [[.09, -.1], [.15, -.07], [.17, 0], [.14, .07], [.1, .09]], n: 12, col: FR, sz: .8 }));
      for (const x of [-1, 1]) s.add(ball(.07, RC, 8), M([x * .14, -.03, 0]));
      if (DETAIL) for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * Math.PI * 2; s.add(leaf(.16, .11, .02, i % 2 ? A : H, { rib: AD }), M([Math.sin(a) * .15, .02, Math.cos(a) * .12], [0, a, Math.PI - .3])); }
    }
    // Schwebekörper (Körperbau): Knospe mit Wurzelspitze, darunter schwebt ein Leuchtring über dem Boden
    { const s = hips.soup;
      s.add(lathe({ prof: [[0, -.52], [.05, -.42], [.11, -.26], [.15, -.12], [.16, -.06]], n: 12, col: H, cols: [FR, H, H, H], sz: .9 }));
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; s.add(leaf(.24, .12, .018, i % 2 ? A : H, { rib: AD }), M([Math.sin(a) * .1, -.14, Math.cos(a) * .1], [0, a, Math.PI - .55])); }
      if (DETAIL) s.add(torus(.1, .13, .018, AD, { n: 12 }), M([0, -.3, 0]));
    }
    ctx.glow(hips, 'float', torus(.2, .25, .02, ctx.Wt, { n: 16 }), M([0, -.7, 0]));
    const torso = seg('torso', hips, [0, .08, 0], [.06, 0, 0]);
    { const s = torso.soup;
      s.add(lathe({ prof: [[.07, 0], [.1, .1], [.1, .18]], n: 10, col: RC }));
      s.add(lathe({ prof: [[.12, .16], [.19, .26], [.21, .38], [.19, .48], [.12, .54], [.06, .56]], n: 14, col: H, cols: [FR, H, H, H, FR], sz: .82 }));
      s.add(slab([[-.09, -.07], [.09, -.07], [.1, .05], [0, .11], [-.1, .05]], .03, { col: H, c: .006 }), M([0, .37, .16], [-.1, 0, 0]));
      s.add(sunEmblem(.045), M([0, .38, .18], [-.1, 0, 0]));
      if (DETAIL) s.add(sevenSeg('04', .032, PAL.ink), M([0, .29, .18], [-.1, 0, 0]));
      s.add(lathe({ prof: [[0, .26], [.08, .28], [.09, .44], [.06, .5], [0, .5]], n: 10, col: FR, sz: .7 }), M([0, 0, -.16]));
      s.add(torus(.05, .1, .03, FR, { n: 12 }), M([0, .55, 0]));
    }
    // Spulenkranz (Typ-Aufbau): Ring über den Schultern mit Spulenwicklungen und Leuchtsegmenten
    const coil = seg('coil', torso, [0, .5, -.02]);
    { const s = coil.soup;
      s.add(torus(.54, .6, .05, FR, { n: 24 }), M([0, 0, 0], [0, 0, 0], [1, 1, .8]));
      for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * Math.PI * 2; s.add(lathe({ prof: [[.05, -.06], [.08, -.045], [.08, .045], [.05, .06]], n: 8, col: i % 2 ? A : AD }), M([Math.sin(a) * .57, 0, Math.cos(a) * .57 * .8], [0, a, Math.PI / 2])); }
      for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; s.add(block({ w: .03, h: .03, d: .5, col: FR, c: .006 }), M([Math.sin(a) * .3, -.02, Math.cos(a) * .24], [0, a, 0])); }
      for (const x of [-1, 1]) s.add(block({ w: .04, h: .1, d: .04, col: FR, c: .006 }), M([x * .2, -.05, -.05]));
    }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.glow(coil, 'coil', block({ w: .09, h: .016, d: .016, col: ctx.Wt, c: 0, lines: false }), M([Math.sin(a) * .57, .05, Math.cos(a) * .57 * .8], [0, a + Math.PI / 2, 0])); }
    const head = seg('head', torso, [0, .56, .04]);
    { const s = head.soup;
      s.add(lathe({ prof: [[.06, 0], [.085, .03], [.085, .1], [.06, .14], [0, .15]], n: 12, col: H }));
      for (const x of [-1, 1]) s.add(block({ w: .015, h: .09, d: .015, col: A, c: 0 }), M([x * .05, .17, -.02], [0, 0, -x * .3]));
    }
    head.soup.add(glow(lathe({ prof: [[.087, .055], [.087, .08]], arc: 1.3, a0: Math.PI / 2 - .65, n: 8, col: PAL.light, lines: false, outline: false })));
    for (const sd of [1, -1]) solArm(ctx, sd, { pos: [.23, .44, 0], r: .07, la: .3, lf: .3, rz: .14, noLeaf: sd < 0 });
    ctx.mount(ctx.S.handR, 'handR', [0, -.07, .015], [Math.PI / 2, 0, 0], { plate: false });
    ctx.idleHandY = .65;
  },
  onState(X) { let n = 0; X.targets.forEach(t => { if (t.kind !== 'enemy') return; t.mark.visible = n < X.state.status; t.markMat.color.copy(PAL.fire); n++; }); },
  ability(X, t) {
    const st = X.state;
    // Spiel: Kette aus der Simulation (Ketten-Ereignis)
    if (!st.abHit.chain && X.abChain) { st.abHit.chain = X.abChain; st.abHit.n = 0; X.flash = .2; }
    if (!st.abHit.chain) {
      // Kette: Start beim nächsten Ziel, dann jeweils nächster ungetroffener Gegner in Sprungweite (2 Felder)
      const es = X.targets.filter(e => e.kind === 'enemy'), chain = [es[0]];
      for (let j = 0; j < 2 + st.status; j++) {
        const cur = chain[chain.length - 1].g.position;
        const nx = es.filter(e => !chain.includes(e)).map(e => [e, e.g.position.distanceTo(cur)]).filter(([, d]) => d <= 2.05).sort((a, b) => a[1] - b[1])[0];
        if (!nx) break; chain.push(nx[0]);
      }
      st.abHit.chain = chain; st.abHit.n = 0; X.flash = .2;
    }
    if (!st.abHit.chain[0]) return false;
    const chain = st.abHit.chain, step = .16, n = Math.min(chain.length, Math.floor(t / step) + 1);
    while (st.abHit.n < n) {
      const i = st.abHit.n++, b = X.hitPoint(chain[i]), a = i === 0 ? X.world('muzzle') : X.hitPoint(chain[i - 1]);
      X.FX.zap(a, b, PAL.electro, 5, .5, .15, 8); X.FX.flash(b, PAL.light, .16, .2); X.FX.sparks(b, [PAL.electro, PAL.light, PAL.sol], 10, 1.4);
      X.hit(chain[i], PAL.electro, 1); X.shake(.2);
    }
    return t < chain.length * step + .5;
  },
  pose(P, X) { if (P.aimK) { P.torso[1] -= .15; P.arm.L[0] -= .1; P.fore.L -= .3; } if (X.state.ab >= 0) { P.arm.L[0] -= .6; P.arm.L[2] += .5; } },
  update(X, dt) {
    const st = X.state, c = X.Z.S.coil, k = st.ab >= 0 ? 1 : st.pulse / 7;
    c.obj.rotation.y += dt * (.4 + k * 3);
    (X.Z.leds.coil || []).forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(PAL.electro, clamp(k * 8 - i)).lerp(W, st.ab >= 0 ? .4 * Math.abs(Math.sin(X.T * 20 + i)) : 0));
    if (st.ab < 0 && k > .7 && Math.random() < dt * 6) { const p = c.obj.getWorldPosition(V(0, 0, 0)), a = rnd(0, 6.3); X.FX.zap(p.clone().add(V(Math.sin(a) * .26, 0, Math.cos(a) * .22)), p.clone().add(V(Math.sin(a + .7) * .26, .05, Math.cos(a + .7) * .22)), PAL.electro, 2, .08, .04, 3); }
  },
};
