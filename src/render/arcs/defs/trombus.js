// Trombus – Referenzmodell aus dem ARC-Designsystem (Seite „Trombus“), Look abgenommen.
// Nah am Designsystem gehalten; Stellen, die im Spiel der Simulation folgen, sind mit „Spiel:“ markiert.
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, XZ, DETAIL, WEAPONS, block, prism, decal, stripes, sevenSeg, hexEmblem, cable, glow, bolt,
  lathe, ball, torus, slab, leafPts, leaf, sunEmblem, heatCol, clamp, ease, easeIn, easeOut, lerp, rnd,
  f10Leg, f10Arm, solLeg, solArm,
} from '../kit.js';

/* Waffenmodul „Nietpistole“ (Trombus · Shielder) – Anbaupunkt: rechte Hand (Einhandmodul) */
WEAPONS.nietpistole = {
  name: 'Nietpistole', mountLabel: 'rechte Hand', aim: 'armR', speed: 100,
  build(ctx, m) {
    const { H, FR, RC, A, CH } = ctx, mt = m.handR;
    const g = ctx.seg('pistol', mt.seg, mt.p, mt.r), s = g.soup;
    // kurz und klobig: Griff in der Hand, Gehäuse, Nietmagazin oben, kurzer Lauf
    s.add(block({ w: .06, h: .1, d: .06, col: RC, c: .01 }), M([0, -.06, -.02], [-.2, 0, 0]));
    s.add(block({ w: .1, h: .1, d: .2, tw: .92, col: A, c: .018 }), M([0, .03, .04]));
    s.add(block({ w: .07, h: .05, d: .16, col: FR, c: .01 }), M([0, .1, .03]));
    if (DETAIL) for (let i = 0; i < 4; i++) s.add(prism({ r: .014, h: .02, n: 6, col: CH }), M([0, .135, -.03 + i * .035]));
    s.add(prism({ r: .03, h: .1, n: 8, col: FR, c: .006 }), M([0, .02, .18], XZ));
    s.add(prism({ r: .038, h: .025, n: 8, col: RC }), M([0, .02, .23], XZ));
    if (DETAIL) { s.add(stripes(.16, .04, .024, A, PAL.ink), M([.0505, .02, .04], [0, Math.PI / 2, 0])); s.add(sevenSeg('2', .04, PAL.ink), M([-.0505, .03, .06], [0, -Math.PI / 2, 0])); bolt(s, [.0505, .06, -.03], [0, 0, Math.PI / 2], .015); }
    for (let i = 0; i < 5; i++) ctx.led(g, 'pulse', [-.0505, .065, -.035 + i * .028], [.006, .016, .02]);
    ctx.anchor(g, 'muzzle', [0, .02, .25]);
  },
  fire(X, t) {
    const mz = X.world('muzzle');
    X.FX.flash(mz, PAL.light, .07, .08);
    X.FX.bolt(mz, X.hitPoint(t), { col: PAL.chrome, speed: 12, size: .03, len: 2.2, hit: p => { X.hit(t, PAL.light, .8); X.FX.sparks(p, [PAL.chrome, PAL.light, PAL.ink], 6, 1); } });
    X.shake(.1);
  },
};

/* ARC – Trombus (Factory 10 · Shielder · Support): kompakt, Schildprojektor als Rückentank */
export default {
  id: 'f10-trombus',
  name: 'Trombus', code: 'F10-02', faction: 'f10', type: 'Shielder', klass: 'Support', weapon: 'nietpistole',
  abilityName: 'Abdichten',
  pulse: { kind: 'time', max: 10, start: 4 },
  targets: [{ kind: 'enemy', x: .5, z: 3.0 }, { kind: 'ally', x: -1.1, z: 1.7 }],
  view: { at: [-.2, .8, .9], span: 4.0 },
  note: 'Alle 5 s gibt der Rückentank dem Frontliner mit dem geringsten Schild 70 Schildgabe (Strahl + Hülle). Abdichten: 180 Schildgabe und 4 s Shieldgate.',
  live: true,
  states: [{ key: 'tank', label: 'Schildgabe in', type: 'info', fmt: (v, X) => `${Math.max(0, 5 - (X.tank ?? 0)).toFixed(1)} s` }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, F } = ctx;
    const hips = seg('hips', null, [0, 1, 0]);
    { const s = hips.soup;
      s.add(block({ w: .46, h: .2, d: .32, tw: 1.06, col: FR, c: .03 }));
      s.add(block({ w: .3, h: .16, d: .05, tw: 1.3, col: H, c: .015 }), M([0, -.12, .18], [.2, 0, Math.PI]));
      if (DETAIL) s.add(stripes(.24, .04, .025, A, PAL.ink), M([0, -.17, .2], [.2, 0, 0]));
      for (const x of [-1, 1]) { s.add(prism({ r: .095, h: .1, n: 10, col: RC, c: .015 }), M([x * .24, -.04, 0], [0, 0, Math.PI / 2])); s.add(block({ w: .05, h: .2, d: .28, col: H, c: .015 }), M([x * .3, -.1, 0], [0, 0, x * .15])); }
    }
    for (const sd of [1, -1]) f10Leg(ctx, sd, { x: .24, w: .15, lt: .3, ls: .32, foot: [.23, .34], num: sd > 0 ? '02' : null });
    const torso = seg('torso', hips, [0, .1, 0]);
    { const s = torso.soup;
      s.add(prism({ r: .17, h: .12, n: 10, col: RC, c: .015 }), M([0, .05, 0]));
      s.add(block({ w: .56, h: .44, d: .4, tw: 1.06, td: .95, col: H, c: .06 }), M([0, .34, 0]));
      s.add(block({ w: .4, h: .24, d: .05, tw: 1.1, col: H, c: .02 }), M([0, .36, .21]));
      s.add(block({ w: .2, h: .1, d: .03, col: RC, c: .006, lines: false }), M([0, .3, .24]));
      if (DETAIL) { s.add(hexEmblem(.05), M([.13, .42, .238])); s.add(sevenSeg('02', .05, PAL.ink), M([-.13, .42, .238])); s.add(stripes(.38, .035, .022, A, PAL.ink), M([0, .52, .222])); for (const x of [-.17, .17]) bolt(s, [x, .28, .237]); }
      else s.add(hexEmblem(.05), M([.13, .42, .238]));
      s.add(block({ w: .38, h: .07, d: .32, col: FR, c: .02 }), M([0, .59, 0]));
      s.add(prism({ r: .07, h: .08, n: 8, col: RC }), M([0, .62, .03]));
      for (const x of [-1, 1]) s.add(block({ w: .2, h: .09, d: .32, tw: .8, col: x > 0 ? A : H, c: .022 }), M([x * .33, .55, 0], [0, 0, -x * .28]));
      // Rückentank: liegender Zylinder mit Kappen, Manometer, Projektorschale oben
      s.add(block({ w: .36, h: .26, d: .08, col: FR, c: .02 }), M([0, .36, -.24]));
      s.add(prism({ r: .16, h: .5, n: 12, col: H, c: .02, cap: FR }), M([0, .4, -.38], [0, 0, Math.PI / 2]));
      for (const x of [-1, 1]) s.add(prism({ r: .17, h: .04, n: 12, col: A, c: .006 }), M([x * .2, .4, -.38], [0, 0, Math.PI / 2]));
      if (DETAIL) { for (const x of [-.12, 0, .12]) s.add(prism({ r: .165, h: .012, n: 12, col: FR }), M([x, .4, -.38], [0, 0, Math.PI / 2])); s.add(stripes(.2, .04, .024, A, PAL.ink), M([0, .4, -.542], [0, Math.PI, 0])); }
      s.add(prism({ r: .03, h: .16, n: 8, col: FR }), M([0, .6, -.38]));
      s.add(prism({ r: .05, r2: .15, h: .06, n: 12, col: FR, c: .006, cap: RC }), M([0, .7, -.38]));
      anchor(torso, 'emitter', [0, .75, -.38]);
      if (DETAIL) { cable(s, [[.24, .4, -.38], [.32, .46, -.22], [.3, .52, -.06]], .02, PAL.ink); cable(s, [[-.24, .4, -.38], [-.34, .3, -.24], [-.32, .2, -.08]], .02, PAL.ink); }
      if (F.fins) for (const x of [-1, 1]) s.add(block({ w: .02, h: .24, d: .16, oz: -.08, col: H, c: .006 }), M([x * .14, .52, -.52], [-.6, 0, x * .3]));
    }
    // Manometer: 5 Segmente zählen die 5 s bis zur nächsten Schildgabe
    for (let i = 0; i < 5; i++) ctx.led(torso, 'tank', [-.12 + i * .06, .4, -.215 + .0], [.04, .05, .01]);
    ctx.glow(torso, 'dish', torus(.12, .15, .012, ctx.Wt, { n: 12 }), M([0, .73, -.38]));
    const head = seg('head', torso, [0, .64, .06]);
    { const s = head.soup;
      s.add(block({ w: .26, h: .15, d: .22, tw: .9, td: .9, col: H, c: .025 }), M([0, .07, 0]));
      s.add(block({ w: .22, h: .055, d: .03, col: RC, c: .006 }), M([0, .07, .11]));
      s.add(glow(block({ w: .16, h: .016, d: .01, col: PAL.light, c: .003, lines: false })), M([0, .07, .127]));
      for (const x of [-1, 1]) s.add(prism({ r: .045, h: .05, n: 8, col: RC, cap: FR }), M([x * .14, .07, -.01], [0, 0, Math.PI / 2]));
      s.add(block({ w: .06, h: .05, d: .2, td: .7, col: A, c: .01 }), M([0, .165, 0]));
    }
    for (const sd of [1, -1]) f10Arm(ctx, sd, { pos: [.38, .46, 0], w: .12, la: .28, lf: .28, rz: .14 });
    ctx.mount(ctx.S.handR, 'handR', [0, -.08, .02], [Math.PI / 2, 0, 0], { plate: false });
    ctx.idleHandY = .65;
  },
  scene(X) { X.tank = 3; },
  tick(X, dt) {
    X.tank = (X.tank ?? 0) + dt;
    if (X.tank >= 5 && X.state.module) { X.tank = 0; this.give(X, 70); }
  },
  give(X, amount, big) {
    // Spiel: Ziel aus der Simulation (Schildgabe-Ereignis)
    const ally = X.shieldTarget || X.targets.find(t => t.kind === 'ally'); if (!ally) return;
    const a = X.world('emitter'), b = X.hitPoint(ally).add(V(0, .1, 0));
    const mid = a.clone().lerp(b, .5).add(V(0, .5, 0)), pts = [];
    for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push(a.clone().lerp(mid, k).lerp(mid.clone().lerp(b, k), k)); }
    X.FX.line(pts, PAL.shield, big ? 6 : 3.5, .5);
    X.FX.shell(b.clone().add(V(0, -.24, 0)), big ? .62 : .5, big ? PAL.shield : PAL.overshield, big ? 4 : 1.1);
    X.hit(ally, PAL.shield, 1); X.FX.flash(a, PAL.shield, .1, .2);
  },
  ability(X, t) {
    if (!X.state.abHit.go) { X.state.abHit.go = true; this.give(X, 180, true); X.FX.wave(X.shieldTarget ? X.shieldTarget.g.position : X.self(), PAL.shield, 1, .6); X.flash = .2; }
    return t < 1.2;
  },
  pose(P, X) { if (P.aimK) { P.torso[1] -= .18; P.leg.R[0] += .1; P.leg.L[0] -= .1; } },
  update(X) {
    const n = (X.tank ?? 0) / 5 * 5, Z = X.Z;
    (Z.leds.tank || []).forEach((l, i) => l.mat.color.copy(i < Math.floor(n) ? PAL.shield : i < n ? PAL.shield.clone().lerp(LED_OFF, .6) : LED_OFF));
    (Z.leds.dish || []).forEach(l => l.mat.color.copy(LED_OFF).lerp(PAL.shield, .4 + .6 * clamp((X.tank ?? 0) / 5)));
  },
};
