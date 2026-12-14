// Hysterio – Referenzmodell aus dem ARC-Designsystem (Seite „Hysterio“) · Stilfassung 2, Look abgenommen.
// Nah am Designsystem gehalten; Stellen, die im Spiel der Simulation folgen, sind mit „Spiel:“ markiert.
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, XZ, DETAIL, WEAPONS, block, prism, decal, stripes, sevenSeg, hexEmblem, cable, glow, bolt,
  lathe, ball, torus, slab, leafPts, leaf, sunEmblem, heatCol, clamp, ease, easeIn, easeOut, lerp, rnd,
  f10Leg, f10Arm, solLeg, solArm,
} from '../kit.js';

// Spiel: Laserfarbe Orange (Feuer → Electro), damit sich der Strahl vom Rot der Gegner abhebt
const ORANGE = PAL.fire.clone().lerp(PAL.electro, .45);

/* Waffenmodul „Schneidlaser“ (Hysterio · Lancer) – Anbaupunkt: Schulter (Schultermodul) */
WEAPONS.schneidlaser = {
  name: 'Schneidlaser', mountLabel: 'rechte Schulter', aim: 'shoulder', root: 'laserYoke', speed: 50, recoil: .02,
  build(ctx, m) {
    const { H, FR, RC, A, CH } = ctx, mt = m.shoulder;
    // Drehkranz + Gabel (zielt), Laserkopf mit Linse und Kühlrippen
    const y = ctx.seg('laserYoke', mt.seg, mt.p, mt.r), s = y.soup;
    s.add(prism({ r: .09, h: .05, n: 10, col: FR, c: .008 }), M([0, -.05, 0]));
    for (const x of [-1, 1]) s.add(block({ w: .025, h: .12, d: .08, col: FR, c: .006 }), M([x * .085, .01, 0]));
    s.add(prism({ r: .03, h: .2, n: 8, col: RC }), M([0, .04, 0], [0, 0, Math.PI / 2]));
    s.add(block({ w: .13, h: .11, d: .3, tw: .9, col: A, c: .014 }), M([0, .06, .04]));
    s.add(block({ w: .1, h: .03, d: .24, col: FR, c: .006 }), M([0, .125, .02]));
    if (DETAIL) { s.add(stripes(.24, .04, .024, A, PAL.ink), M([.0655, .05, .04], [0, Math.PI / 2, 0])); s.add(sevenSeg('8', .05, PAL.ink), M([-.0655, .06, .08], [0, -Math.PI / 2, 0])); for (let i = 0; i < 5; i++) s.add(block({ w: .14, h: .008, d: .02, col: RC, c: 0 }), M([0, .02, -.06 + i * .03])); }
    s.add(prism({ r: .045, r2: .038, h: .14, n: 8, col: FR, c: .006 }), M([0, .06, .25], XZ));
    s.add(prism({ r: .058, h: .03, n: 10, col: RC, c: .004 }), M([0, .06, .33], XZ));
    s.add(block({ w: .08, h: .08, d: .08, col: FR, c: .012 }), M([0, .06, -.15]));
    if (DETAIL) cable(s, [[0, .03, -.19], [.05, -.03, -.22], [.06, -.08, -.14]], .014, PAL.ink);
    ctx.glow(y, 'lens', prism({ r: .042, h: .008, n: 10, col: ctx.Wt }), M([0, .06, .347], XZ));
    for (let i = 0; i < ctx.def.pulse.max; i++) ctx.led(y, 'pulse', [-.0655, .1, -.08 + i * .025], [.006, .018, .018]);
    ctx.anchor(y, 'muzzle', [0, .06, .36]);
  },
  // Normaler Schuss (Spiel): Energiekugel. Die Linse lädt während der Aufbauzeit (0,4 s) eine Kugel an der Mündung,
  // die dann schnell zum Ziel fliegt; wer in der Linie getroffen wird, entscheidet die Simulation.
  // Dauerschnitt: dicker Dauerstrahl in Orange (statt Rot), ohne Bodenlinie.
  fire(X) { X.laser = { t: 0, dur: .45, tick: 0, w: .022 }; },
  update(X, dt) {
    const L = X.laser, lens = X.Z.leds.lens || [];
    const lit = L ? clamp(L.t / .3) : 0;
    lens.forEach(l => l.mat.color.copy(PAL.chrome).lerp(ORANGE, lit).lerp(W, lit * (Math.sin(X.T * 40) * .5 + .5) * .3));
    if (!L) return;
    L.t += dt;
    const mz = X.world('muzzle'), t0 = X.target(); if (!t0) { X.laser = null; return; }
    const end = X.hitPoint(t0);
    if (!L.sustain) {
      // Aufladen: Kugel wächst an der Mündung
      if (L.t < .3) X.FX.flash(mz, L.t < .15 ? ORANGE : PAL.light, .03 + .07 * (L.t / .3), .05);
      else if (!L.fired) {
        L.fired = L.t;
        X.FX.flash(mz, PAL.light, .1, .08);
        const sp = Math.max(8, mz.distanceTo(end) / .1);
        X.FX.bolt(mz, end, { col: ORANGE, speed: sp, size: .09, len: 1.3, hit: p => {
          X.hit(t0, ORANGE, 1); X.FX.flash(p, PAL.light, .14, .1); X.FX.sparks(p, [ORANGE, PAL.electro, PAL.light], 9, 1.2);
        } });
        X.FX.bolt(mz, end, { col: PAL.light, speed: sp, size: .05, len: 1.2 });
        X.shake(.15);
      }
    } else if (L.t >= .4) {
      X.FX.beam(0, mz, end, L.w * (1 + .15 * Math.sin(X.T * 50)), ORANGE, PAL.light, { outline: false });
      X.FX.flash(end, PAL.light, .2, .06);
      if (!L.fired || (L.t - L.fired) >= .5) {
        L.fired = L.t;
        X.hit(t0, ORANGE, 1); X.FX.sparks(end, [ORANGE, PAL.electro, PAL.light], 8, 1.2);
        X.flash = .15; X.shake(.2);
      }
    }
    if (L.t > L.dur) X.laser = null;
  },
};

/* ARC – Hysterio (Factory 10 · Lancer · DPS): hoch und schmal, Kühlrippen am Rücken, Laserkopf auf der Schulter */
export default {
  id: 'f10-hysterio',
  name: 'Hysterio', code: 'F10-08', faction: 'f10', type: 'Lancer', klass: 'DPS', weapon: 'schneidlaser', v2: true, size: [1, 1, 1],
  abilityName: 'Dauerschnitt',
  slim: { scale: { laserYoke: 2.1 } }, // Erkennungsteil Kampf (14.12.2026): Laserkopf
  pulse: { kind: 'time', max: 8, start: 3 },
  targets: [{ kind: 'enemy', x: .15, z: 2.0 }, { kind: 'enemy', x: .3, z: 2.9 }, { kind: 'enemy', x: .45, z: 3.8 }, { kind: 'enemy', x: .6, z: 4.7 }],
  view: { at: [0, .9, 1.4], span: 4.6 },
  note: 'Bündelung: jeder weitere Gegner in der Linie verstärkt jeden Treffer um 10 % (höchstens +40 %). Der Normalangriff ist eine Energiekugel, der Dauerschnitt ein dicker Strahl. Abstände verkürzt (Reichweite 5).',
  states: [{ key: 'line', label: 'Gegner in Linie', min: 1, max: 4, step: 1, value: 3, thumb: 'element-fire', fmt: v => `${v} · Bündelung +${Math.min(40, (v - 1) * 10)} %` }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, F } = ctx;
    const hips = seg('hips', null, [0, .62, 0]);
    { const s = hips.soup;
      s.add(block({ w: .34, h: .15, d: .24, tw: 1.06, col: FR, c: .025 }));
      s.add(block({ w: .2, h: .2, d: .045, tw: 1.4, col: H, c: .014 }), M([0, -.12, .14], [.15, 0, Math.PI]));
      if (DETAIL) s.add(stripes(.16, .035, .022, A, PAL.ink), M([0, -.18, .155], [.15, 0, 0]));
      for (const x of [-1, 1]) { s.add(prism({ r: .07, h: .08, n: 10, col: RC, c: .012 }), M([x * .18, -.03, 0], [0, 0, Math.PI / 2])); s.add(block({ w: .035, h: .22, d: .18, col: H, c: .01 }), M([x * .225, -.1, 0], [0, 0, x * .12])); }
    }
    // Schwebesockel (Körperbau): Sechskantplattform mit vier Hubdüsen, schwebt über dem Boden; Säule trägt den Turm
    { const s = hips.soup;
      s.add(prism({ r: .36, h: .12, n: 6, col: FR, c: .02, cap: H }), M([0, -.04, 0]));
      s.add(prism({ r: .28, h: .1, n: 6, col: RC, c: .01 }), M([0, -.14, 0]));
      s.add(prism({ r: .14, h: .08, n: 8, col: FR, c: .01, cap: A }), M([0, -.22, 0]));
      if (DETAIL) { s.add(stripes(.24, .035, .022, A, PAL.ink), M([0, -.04, .313])); s.add(sevenSeg('08', .05, PAL.ink), M([0, -.04, -.313], [0, Math.PI, 0])); }
      for (const a of [.785, -.785, Math.PI - .785, Math.PI + .785]) {
        const dx = Math.sin(a), dz = Math.cos(a);
        s.add(block({ w: .1, h: .06, d: .2, col: FR, c: .01 }), M([dx * .34, -.04, dz * .34], [0, a, 0]));
        s.add(prism({ r: .1, h: .16, n: 10, col: H, c: .01 }), M([dx * .44, -.1, dz * .44]));
        s.add(prism({ r: .075, h: .02, n: 10, col: RC }), M([dx * .44, -.19, dz * .44]));
        s.add(block({ w: .02, h: .12, d: .12, td: .5, col: A, c: .004 }), M([dx * .55, -.06, dz * .55], [0, a, 0]));
      }
      // Säule zwischen Sockel und Turm
      s.add(prism({ r: .12, h: .22, n: 8, col: RC, c: .01 }), M([0, .14, 0]));
      for (const y of [.08, .16, .24]) s.add(prism({ r: .14, h: .025, n: 8, col: FR }), M([0, y, 0]));
    }
    for (const a of [.785, -.785, Math.PI - .785, Math.PI + .785]) { const dx = Math.sin(a), dz = Math.cos(a);
      ctx.glow(hips, 'jet', prism({ r: .065, h: .012, n: 10, col: ctx.Wt }), M([dx * .44, -.2, dz * .44]));
      ctx.glow(hips, 'jet', lathe({ prof: [[0, -.2], [.035, -.12], [.06, 0]], n: 8, col: ctx.Wt, lines: false, outline: false }), M([dx * .44, -.2, dz * .44])); }
    ctx.glow(hips, 'jet', torus(.3, .34, .015, ctx.Wt, { n: 6 }), M([0, -.56, 0]));
    const torso = seg('torso', hips, [0, .26, 0]);
    { const s = torso.soup;
      s.add(prism({ r: .11, h: .2, n: 10, col: RC, c: .015 }), M([0, .08, 0]));
      if (DETAIL) for (let i = 0; i < 4; i++) s.add(prism({ r: .12, h: .016, n: 10, col: FR }), M([0, .01 + i * .045, 0]));
      s.add(block({ w: .3, h: .26, d: .22, tw: 1.2, col: FR, c: .025 }), M([0, .3, -.01]));
      s.add(block({ w: .42, h: .34, d: .28, tw: 1.06, td: .92, col: H, c: .045 }), M([0, .58, 0]));
      s.add(block({ w: .26, h: .22, d: .035, tw: 1.15, col: H, c: .012 }), M([0, .58, .15], [-.06, 0, 0]));
      if (DETAIL) { s.add(hexEmblem(.045), M([.08, .63, .17], [-.06, 0, 0])); s.add(sevenSeg('08', .045, PAL.ink), M([-.08, .63, .17], [-.06, 0, 0])); s.add(stripes(.24, .03, .02, A, PAL.ink), M([0, .48, .165], [-.06, 0, 0])); }
      else s.add(hexEmblem(.045), M([.08, .63, .17], [-.06, 0, 0]));
      s.add(block({ w: .26, h: .05, d: .2, col: FR, c: .015 }), M([0, .77, 0]));
      s.add(prism({ r: .05, h: .12, n: 8, col: RC }), M([0, .8, .02]));
      // Rücken: Kühlrippen (Typ-Aufbau), glühen nach dem Feuern
      s.add(block({ w: .3, h: .44, d: .1, tw: .85, col: FR, c: .02 }), M([0, .55, -.19]));
      for (let i = 0; i < 5; i++) {
        const x = -.12 + i * .06;
        s.add(block({ w: .026, h: .95 - Math.abs(i - 2) * .16, d: .2, td: .6, oz: -.03, col: i === 2 ? A : H, c: .006 }), M([x, .78 - Math.abs(i - 2) * .05, -.31]));
      }
      if (F.fins) for (const x of [-1, 1]) s.add(block({ w: .02, h: .3, d: .16, oz: -.1, col: H, c: .006 }), M([x * .2, .66, -.26], [-.5, 0, x * .3]));
      if (DETAIL) { cable(s, [[.1, .76, -.2], [.18, .82, -.1], [.2, .78, .02]], .016, PAL.ink); cable(s, [[-.1, .4, -.22], [-.2, .34, -.1], [-.17, .24, .05]], .014, FR); }
      s.add(block({ w: .14, h: .05, d: .2, tw: .8, col: H, c: .012 }), M([.27, .74, 0], [0, 0, -.25]));
      s.add(block({ w: .16, h: .06, d: .22, col: FR, c: .012 }), M([-.26, .76, 0]));
    }
    for (let i = 0; i < 5; i++) ctx.glow(torso, 'fin', block({ w: .03, h: .6 - Math.abs(i - 2) * .12, d: .012, col: ctx.Wt, c: 0, lines: false }), M([-.12 + i * .06, .78 - Math.abs(i - 2) * .05, -.415]));
    ctx.mount(torso, 'shoulder', [-.26, .86, 0], [-Math.PI / 2, 0, 0], { size: .1 });
    ctx.mounts.shoulder.r = [0, 0, 0]; ctx.mounts.shoulder.p = [-.26, .87, 0];
    const head = seg('head', torso, [0, .84, .03]);
    { const s = head.soup;
      s.add(block({ w: .17, h: .2, d: .2, tw: .75, td: .85, col: H, c: .022 }), M([0, .1, 0]));
      s.add(block({ w: .14, h: .1, d: .03, col: RC, c: .006 }), M([0, .1, .1]));
      for (let i = 0; i < 3; i++) s.add(glow(block({ w: .1 - i * .02, h: .012, d: .01, col: PAL.light, c: .002, lines: false })), M([0, .13 - i * .025, .117]));
      s.add(block({ w: .03, h: .06, d: .2, td: .5, col: A, c: .008 }), M([0, .22, -.01]));
    }
    for (const sd of [1, -1]) f10Arm(ctx, sd, { pos: [.27, .66, 0], w: .095, la: .36, lf: .36, rz: .08 });
  },
  onState(X) { let n = 0; X.targets.forEach(t => { if (t.kind === 'enemy') t.g.visible = n++ < X.state.line; }); },
  ability(X, t) {
    if (!X.laser || !X.laser.sustain) X.laser = { t: .0, dur: 3.4, sustain: true, w: .08 };
    return t < 3.45;
  },
  pose(P, X) {
    const st = X.state;
    if (P.aimK) { P.arm.L[0] += -.35; P.fore.L += -.5; P.arm.L[2] += .1; P.torso[1] += .12; P.leg.L[0] -= .15; P.leg.R[0] += .12; P.leg.R[1] += .05; }
    if (X.laser?.sustain) { P.torso[0] += -.04 + Math.sin(X.T * 40) * .004; P.hipY -= .02; }
  },
  update(X) {
    const st = X.state, heat = X.laser ? (X.laser.sustain ? 1 : clamp(X.laser.t / .55) * .6) : 0;
    X.fin = lerp(X.fin ?? 0, heat, 1 - Math.exp(-X.dt * (heat > (X.fin ?? 0) ? 6 : 1.2)));
    (X.Z.leds.fin || []).forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(heatCol(clamp(X.fin)), clamp(X.fin * 1.4 - Math.abs(i - 2) * .12)));
  },
};
