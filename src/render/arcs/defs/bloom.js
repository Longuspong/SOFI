// Bloom – Referenzmodell aus dem ARC-Designsystem (Seite „Bloom“) · Stilfassung 2, Look abgenommen.
// Nah am Designsystem gehalten; Stellen, die im Spiel der Simulation folgen, sind mit „Spiel:“ markiert.
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, XZ, DETAIL, WEAPONS, block, prism, decal, stripes, sevenSeg, hexEmblem, cable, glow, bolt,
  lathe, ball, torus, slab, leafPts, leaf, sunEmblem, heatCol, clamp, ease, easeIn, easeOut, lerp, rnd,
  f10Leg, f10Arm, solLeg, solArm,
} from '../kit.js';

/* Waffenmodul „Pollenwerfer“ (Bloom · Pulsar) – Anbaupunkt: rechte Hand (Einhandmodul) */
WEAPONS.pollenwerfer = {
  name: 'Pollenwerfer', mountLabel: 'rechte Hand', aim: 'armR', speed: 120,
  build(ctx, m) {
    const { H, FR, RC, A, AD } = ctx, mt = m.handR;
    const g = ctx.seg('launcher', mt.seg, mt.p, mt.r), s = g.soup;
    // kurzer, bauchiger Werfer; Kapselmagazin oben (6 Kapseln = Attackpuls-Segmente)
    s.add(block({ w: .045, h: .08, d: .05, col: RC, c: .008 }), M([0, -.05, -.02], [-.25, 0, 0]));
    s.add(lathe({ prof: [[.03, -.08], [.055, -.05], [.06, .03], [.045, .09], [.04, .12]], n: 12, col: H, cols: [FR, H, A, FR] }), M([0, .03, .03], XZ));
    s.add(lathe({ prof: [[.03, 0], [.05, .01], [.05, .03], [.035, .04]], n: 10, col: FR }), M([0, .03, .15], XZ));
    s.add(block({ w: .05, h: .025, d: .17, col: FR, c: .006 }), M([0, .095, .02]));
    for (let i = 0; i < ctx.def.pulse.max; i++) { const z = -.06 + i * .028; s.add(ball(.013, RC, 6), M([0, .112, z])); ctx.led(g, 'pulse', [0, .118, z], [.018, .012, .018]); }
    ctx.anchor(g, 'muzzle', [0, .03, .2]);
  },
  fire(X, t) {
    const mz = X.world('muzzle');
    X.FX.puff(mz, V(0, .3, 0), .5);
    X.FX.bolt(mz, X.hitPoint(t), { col: PAL.boost, speed: 7, size: .045, len: 1, arc: .55, hit: p => { X.hit(t, PAL.boost, .7); X.FX.sparks(p, [PAL.boost, PAL.sol, PAL.light], 7, .8); X.FX.motes(p, PAL.boost, 3, .2, .4); } });
  },
};

/* ARC – Bloom (Solaris · Pulsar · Support): rundlich, Blütenkelch auf dem Rücken öffnet sich beim Laden */
export default {
  id: 'sol-bloom',
  name: 'Bloom', code: 'SOL-06', faction: 'sol', type: 'Pulsar', klass: 'Support', weapon: 'pollenwerfer', v2: true, size: [.86, .84, .86],
  abilityName: 'Erblühen',
  slim: { scale: { cup: 1.7 } }, // Erkennungsteil Kampf (14.12.2026): Blütenkelch
  pulse: { kind: 'attack', max: 6, start: 2 },
  targets: [{ kind: 'enemy', x: .4, z: 3.1 }, { kind: 'ally', x: -1.4, z: .8 }, { kind: 'ally', x: 1.5, z: .2 }, { kind: 'ally', x: 2.6, z: -1.8 }],
  view: { at: [.3, .75, .5], span: 4.8 }, ring: 1, live: true,
  note: 'Alle 6 s lädt Bloom den Puls aller Verbündeten im Radius 3 (sich selbst eingeschlossen): Attackpuls +1, Timepuls −1 s, Combatpuls +10. Erblühen löst das sofort aus.',
  states: [{ key: 'charge', label: 'Puls-Ladung in', type: 'info', fmt: (v, X) => `${Math.max(0, 6 - (X.chg ?? 0)).toFixed(1)} s` }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, AD, F } = ctx;
    const hips = seg('hips', null, [0, 1, 0]);
    { const s = hips.soup;
      s.add(lathe({ prof: [[.12, -.11], [.21, -.08], [.24, 0], [.21, .07], [.13, .1]], n: 14, col: FR, sz: .85 }));
      for (const x of [-1, 1]) s.add(ball(.09, RC, 8), M([x * .18, -.03, 0]));
      for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2; s.add(leaf(.19, .15, .02, i % 2 ? A : H, { rib: AD }), M([Math.sin(a) * .21, .02, Math.cos(a) * .17], [0, a, Math.PI - .35])); }
    }
    for (const sd of [1, -1]) solLeg(ctx, sd, { x: .2, r: .11, lt: .18, ls: .2, foot: 1.3 });
    const torso = seg('torso', hips, [0, .08, 0]);
    { const s = torso.soup;
      // rundlicher Rumpf wie eine Knospe
      s.add(lathe({ prof: [[.1, 0], [.25, .08], [.31, .22], [.3, .36], [.22, .48], [.1, .53], [0, .54]], n: 18, col: H, cols: [FR, H, H, H, A, FR], sz: .9 }));
      s.add(slab([[-.1, -.07], [.1, -.07], [.11, .05], [0, .11], [-.11, .05]], .03, { col: H, c: .006 }), M([0, .3, .25], [-.25, 0, 0]));
      s.add(sunEmblem(.045), M([0, .31, .27], [-.25, 0, 0]));
      if (DETAIL) { s.add(sevenSeg('06', .032, PAL.ink), M([0, .19, .28], [-.05, 0, 0])); for (const y of [.12, .42]) s.add(torus(.24, .27, .02, AD, { n: 16 }), M([0, y, 0], [0, 0, 0], [y > .3 ? .85 : 1, 1, .9])); }
    }
    // Blütenkelch (Typ-Aufbau): 6 Blütenblätter um einen Pollenkern, öffnen sich mit der Ladung
    const cup = seg('cup', torso, [0, .5, -.2], [-.3, 0, 0]);
    cup.soup.add(lathe({ prof: [[0, -.14], [.15, -.12], [.2, 0], [.14, .06]], n: 14, col: FR, cols: [FR, AD, FR] }));
    ctx.glow(cup, 'core', ball(.13, ctx.Wt, 10), M([0, .08, 0]));
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2, p = seg('pet' + i, cup, [Math.sin(a) * .16, 0, Math.cos(a) * .16], [0, a, 0], 'YXZ');
      p.soup.add(leaf(.74, .42, .026, i % 2 ? A : PAL.boost.clone().lerp(H, .45), { rib: AD }), M([0, 0, 0], [-.15, 0, 0]));
    }
    const head = seg('head', torso, [0, .53, .06]);
    { const s = head.soup;
      s.add(lathe({ prof: [[.07, 0], [.1, .03], [.1, .09], [.07, .13], [0, .14]], n: 12, col: H }));
      for (let i = 0; i < 3; i++) s.add(leaf(.09, .06, .012, A, { rib: false }), M([0, .13, -.02], [-.7, (i - 1) * .7, 0]));
    }
    head.soup.add(glow(lathe({ prof: [[.102, .05], [.102, .075]], arc: 1.3, a0: Math.PI / 2 - .65, n: 8, col: PAL.light, lines: false, outline: false })));
    for (const sd of [1, -1]) solArm(ctx, sd, { pos: [.32, .36, 0], r: .085, la: .26, lf: .26, rz: .25, noLeaf: sd < 0 });
    ctx.mount(ctx.S.handR, 'handR', [0, -.075, .015], [Math.PI / 2, 0, 0], { plate: false });
    anchor(cup, 'pollen', [0, .14, 0]);
    ctx.idleHandY = .6;
  },
  scene(X) {
    X.range = X.make(s => { for (let i = 0; i < 32; i++) { const a0 = i / 32 * Math.PI * 2, a1 = a0 + Math.PI / 40; s.add(decal([[[[Math.cos(a0) * 2.94, Math.sin(a0) * 2.94], [Math.cos(a1) * 2.94, Math.sin(a1) * 2.94], [Math.cos(a1) * 3, Math.sin(a1) * 3], [Math.cos(a0) * 3, Math.sin(a0) * 3]], W]], 0), M([0, .01, 0], [-Math.PI / 2, 0, 0])); } }, { glow: true, col: PAL.time, range: true }); // Spiel: Reichweite in Feldern, skaliert nicht mit
  },
  // Passive: alle 6 s Puls-Ladung im Radius 3 (ohne Ziele außerhalb), Kelch öffnet sich bis dahin
  tick(X, dt) {
    X.chg = (X.chg ?? 2) + (X.state.module ? dt : 0);
    if (X.chg >= 6) { X.chg = 0; this.bloom(X); }
    X.state.uiTick = (X.state.uiTick ?? 0) + dt; if (X.state.uiTick > .2) { X.state.uiTick = 0; X.uiSync(); }
  },
  bloom(X) {
    const p = X.world('pollen');
    X.FX.wave(X.self(), PAL.time, 3, .9); X.FX.flash(p, PAL.light, .2, .25); X.FX.motes(p, PAL.boost, 8, .25, .8); X.burst = 1;
    X.targets.filter(t => t.kind === 'ally').forEach(a => { if (a.g.position.distanceTo(X.self()) > 3) return; X.hit(a, PAL.time, 1); X.FX.motes(a.g.position.clone().add(V(0, .9, 0)), PAL.time, 4, .2, .6); X.FX.line([p, a.g.position.clone().add(V(0, .9, 0))], PAL.time, 2.5, .35); });
    X.pulseAdd(1);
  },
  ability(X, t) {
    if (!X.state.abHit.go) {
      X.state.abHit.go = true; X.flash = .2; X.burst = 1;
      if (X.abKind === 'wither') {
        // Verwelken (16.12.2026): Pollenstoß aufs Ziel, der Puls fließt sichtbar vom Ziel ab
        const tg = X.abFoes?.[0] || X.target();
        if (tg) { const p = X.world('pollen'), hp = X.hitPoint(tg);
          X.FX.bolt(p, hp, { col: PAL.time, speed: 9, size: .08, len: 1.5, arc: .4, hit: q => { X.hit(tg, PAL.time, 1); X.FX.flash(q, PAL.time, .25, .25); X.FX.sparks(q, [PAL.time, PAL.ink, PAL.light], 14, 1.3); X.FX.wave(tg.g.position, PAL.time, .8, .6); } }); }
      } else this.bloom(X);
    }
    const tg = X.abKind === 'wither' ? (X.abFoes?.[0] || X.target()) : null;
    if (tg && t > .3 && t < .8 && Math.random() < X.dt * 25) X.FX.motes(X.hitPoint(tg), PAL.time, 1, .15, -.2);
    return t < .8;
  },
  pose(P, X) { if (P.aimK) { P.torso[1] -= .15; P.arm.L[0] -= .15; P.fore.L -= .4; } },
  update(X, dt) {
    const k = clamp((X.chg ?? 0) / 6), b = X.burst = Math.max(0, (X.burst ?? 0) - dt * 1.6);
    const open = Math.max(easeIn(k), b);
    for (let i = 0; i < 6; i++) { const p = X.Z.S['pet' + i]; p.obj.rotation.x = p.base.r.x + .2 - open * 1.1; }
    (X.Z.leds.core || []).forEach(l => l.mat.color.copy(PAL.boost).lerp(PAL.light, open * .7).lerp(LED_OFF, (1 - open) * .5));
    X.range.visible = X.state.module; X.range.rotation.y += dt * .1;
    X.range.userData.mat.color.copy(PAL.time).lerp(PAL.ground, .5 - b * .5);
  },
};
