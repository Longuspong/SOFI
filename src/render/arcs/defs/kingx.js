// Kingx – Referenzmodell aus dem ARC-Designsystem (Seite „Kingx“) · Stilfassung 2, Look abgenommen.
// Nah am Designsystem gehalten; Stellen, die im Spiel der Simulation folgen, sind mit „Spiel:“ markiert.
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, XZ, DETAIL, WEAPONS, block, prism, decal, stripes, sevenSeg, hexEmblem, cable, glow, bolt,
  lathe, ball, torus, slab, leafPts, leaf, sunEmblem, heatCol, clamp, ease, easeIn, easeOut, lerp, rnd,
  f10Leg, f10Arm, solLeg, solArm,
} from '../kit.js';

/* Waffenmodul „Trennschleifer“ (Kingx · Berserker) – Anbaupunkt: beide Unterarme (paarig) */
WEAPONS.trennschleifer = {
  name: 'Trennschleifer', mountLabel: 'beide Unterarme', aim: 'none', speed: 75,
  build(ctx, m) {
    const { H, FR, RC, A, CH } = ctx;
    for (const [key, sd] of [['foreL', 1], ['foreR', -1]]) {
      const mt = m[key], L = sd > 0 ? 'L' : 'R';
      const g = ctx.seg('grinder' + L, mt.seg, mt.p, mt.r), s = g.soup;
      // Gehäuse am Unterarm: Motor, Schutzhaube, Griffbügel
      s.add(block({ w: .1, h: .2, d: .07, col: FR, c: .012 }), M([0, -.02, .035]));
      s.add(prism({ r: .055, h: .08, n: 10, col: H, c: .01, cap: RC }), M([0, -.17, .07], XZ));
      if (DETAIL) for (let i = 0; i < 3; i++) s.add(prism({ r: .058, h: .008, n: 10, col: RC }), M([0, -.17, .04 + i * .022], XZ));
      s.add(block({ w: .32, h: .17, d: .035, tw: .7, col: A, c: .01 }), M([0, -.06, .125]));
      if (DETAIL) { s.add(stripes(.26, .05, .03, A, PAL.ink), M([0, -.05, .1435])); s.add(sevenSeg(sd > 0 ? '5' : '9', .05, PAL.ink), M([.1, -.1, .1435])); }
      if (DETAIL) cable(s, [[0, .07, .05], [.04, .02, .1], [0, -.1, .11]], .012, PAL.ink);
      for (let i = 0; i < (sd < 0 ? ctx.def.pulse.max : 0); i++) ctx.led(g, 'pulse', [-.1 + i * .05, -.12, .145], [.03, .025, .008]);
      // Scheibe (dreht sich): Nabe, Blatt, Zähne
      const d = ctx.seg('disc' + L, g, [0, -.17, .105]);
      d.soup.add(prism({ r: .2, h: .012, n: 18, col: CH, c: .002 }), M([0, 0, 0], XZ));
      d.soup.add(prism({ r: .05, h: .03, n: 8, col: RC, c: .004 }), M([0, 0, 0], XZ));
      if (DETAIL) {
        for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; d.soup.add(block({ w: .03, h: .03, d: .016, tw: .3, col: FR, c: 0 }), M([Math.cos(a) * .205, Math.sin(a) * .205, 0], [0, 0, a - Math.PI / 2])); }
        for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; d.soup.add(decal([[[[-.012, .06], [.012, .06], [.012, .15], [-.012, .15]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]), PAL.ink]], .0065)); }
      }
      ctx.anchor(d, 'edge' + L, [0, -.2, 0]);
    }
  },
  // Schlagfolge (16.12.2026): abwechselnd links/rechts. Der nächste Arm holt während des Ausholens der Simulation
  // aus (st.windup), schlägt beim Treffer nieder und federt zurück; beide Arme folgen weich (keine Sprünge).
  fire(X, t) {
    const arm = X.nextArm ?? 'L';
    X.strike = { arm, t: 0, hit: false, tgt: t };
    X.nextArm = arm === 'L' ? 'R' : 'L';
  },
  update(X, dt) {
    const S = X.Z.S, st = X.state;
    X.discSpin = lerp(X.discSpin ?? 6, (st.auto ? 26 : 6) * (X.speed > 1 ? 2.2 : 1), 1 - Math.exp(-dt * 3));
    for (const L of ['L', 'R']) if (S['disc' + L]) S['disc' + L].obj.rotation.z -= dt * X.discSpin * (L === 'L' ? 1 : -1);
    const t = X.target(), sk = X.strike;
    if (sk) {
      sk.t += dt;
      if (!sk.hit && sk.t > .07) {
        sk.hit = true;
        const p = X.world('edge' + sk.arm), tg = sk.tgt || t;
        if (tg) X.hit(tg, PAL.light, 1);
        X.FX.sparks(p, [PAL.electro, PAL.light, PAL.fire], 16, 1.6); X.FX.flash(p, PAL.light, .1, .1);
      }
      if (sk.t > .5) X.strike = null;
    }
    if (st.auto && st.module && t && Math.random() < dt * (X.speed > 1 ? 30 : 8)) X.FX.sparks(X.world('edge' + (Math.random() < .5 ? 'L' : 'R')), [PAL.electro, PAL.light], 1, .9);
  },
};

/* ARC – Kingx (Factory 10 · Berserker · Frontliner): vorgebeugt, lange Arme, Abluftschlitze glühen mit sinkendem Leben */
export default {
  id: 'f10-kingx',
  name: 'Kingx', code: 'F10-05', faction: 'f10', type: 'Berserker', klass: 'Frontliner', weapon: 'trennschleifer', v2: true, size: [1.16, 1.06, 1.16],
  abilityName: 'Drehangriff',
  slim: { scale: { grinderL: 1.8, grinderR: 1.8 } }, // Erkennungsteil Kampf (14.12.2026): Trennschleifer
  pulse: { kind: 'attack', max: 5, start: 2 },
  targets: [{ kind: 'enemy', x: .1, z: 1.25 }],
  view: { at: [0, .78, .45], span: 3.5 }, ring: 1.05,
  note: 'Blutrausch: je weniger Leben, desto heller glühen die Abluftschlitze und desto schneller drehen die Scheiben. Drehangriff: Arme auseinander, zwei Umdrehungen, Funkenkreis im Radius.',
  states: [{ key: 'life', label: 'Leben', min: 10, max: 100, step: 10, value: 100, thumb: 'danger', fmt: v => `${v} % · Blutrausch +${Math.round((100 - v) / 90 * 60)} %` }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, F } = ctx;
    const hips = seg('hips', null, [0, 1, 0]);
    { const s = hips.soup;
      s.add(block({ w: .46, h: .2, d: .32, tw: 1.06, col: FR, c: .03 }));
      s.add(block({ w: .28, h: .18, d: .05, tw: 1.3, col: H, c: .015 }), M([0, -.12, .18], [.25, 0, Math.PI]));
      if (DETAIL) s.add(stripes(.22, .04, .025, A, PAL.ink), M([0, -.18, .2], [.25, 0, 0]));
      for (const x of [-1, 1]) { s.add(prism({ r: .095, h: .1, n: 10, col: RC, c: .015 }), M([x * .25, -.04, 0], [0, 0, Math.PI / 2])); s.add(block({ w: .05, h: .2, d: .26, col: H, c: .015 }), M([x * .31, -.1, 0], [0, 0, x * .18])); }
    }
    for (const sd of [1, -1]) f10Leg(ctx, sd, { x: .27, w: .16, lt: .27, ls: .29, foot: [.24, .34], num: sd > 0 ? '05' : null });
    const torso = seg('torso', hips, [0, .1, 0], [.42, 0, 0]);
    { const s = torso.soup;
      s.add(prism({ r: .16, h: .14, n: 10, col: RC, c: .015 }), M([0, .06, 0]));
      if (DETAIL) for (let i = 0; i < 3; i++) s.add(prism({ r: .175, h: .02, n: 10, col: FR }), M([0, .02 + i * .045, 0]));
      s.add(block({ w: .46, h: .26, d: .34, tw: 1.2, col: FR, c: .035 }), M([0, .25, 0]));
      s.add(block({ w: .66, h: .36, d: .4, tw: 1.1, td: .92, col: H, c: .055 }), M([0, .52, -.02]));
      // Brust mit Abluftschlitzen (Typ-Aufbau), Emblem
      s.add(block({ w: .46, h: .2, d: .05, tw: 1.1, col: H, c: .02 }), M([0, .55, .2], [-.1, 0, 0]));
      for (const x of [-1, 1]) { s.add(block({ w: .05, h: .26, d: .3, col: RC, c: .01 }), M([x * .34, .5, -.02])); }
      if (DETAIL) { s.add(hexEmblem(.05), M([.15, .58, .228], [-.1, 0, 0])); s.add(sevenSeg('05', .05, PAL.ink), M([-.15, .58, .228], [-.1, 0, 0])); for (const x of [-.2, .2]) bolt(s, [x, .48, .226], [Math.PI / 2 - .1, 0, 0]); }
      else s.add(hexEmblem(.05), M([.15, .58, .228], [-.1, 0, 0]));
      // Nackenwulst, Kragen
      s.add(block({ w: .4, h: .12, d: .3, tw: .8, col: FR, c: .03 }), M([0, .74, -.06]));
      s.add(block({ w: .2, h: .14, d: .06, col: A, c: .015 }), M([0, .76, -.24], [.3, 0, 0]));
      // Rücken: Abluftkasten
      s.add(block({ w: .48, h: .32, d: .16, tw: .9, col: FR, c: .03 }), M([0, .5, -.28]));
      s.add(block({ w: .38, h: .22, d: .03, col: RC, c: .008 }), M([0, .52, -.37]));
      for (const x of [-1, 1]) { s.add(prism({ r: .07, h: .44, n: 8, col: FR, c: .01 }), M([x * .15, .8, -.38], [-.4, 0, 0])); s.add(prism({ r: .08, h: .05, n: 8, col: RC, cap: PAL.ink }), M([x * .15, 1.0, -.47], [-.4, 0, 0])); s.add(block({ w: .02, h: .2, d: .08, col: A, c: .004 }), M([x * .225, .82, -.39], [-.4, 0, 0])); anchor(torso, 'stack' + x, [x * .15, 1.03, -.48]); }
      if (F.fins) for (const x of [-1, 1]) s.add(block({ w: .025, h: .3, d: .18, oz: -.1, col: H, c: .008 }), M([x * .2, .62, -.38], [-.6, 0, x * .2]));
      if (DETAIL) { cable(s, [[.2, .66, -.3], [.36, .7, -.16], [.42, .62, -.02]], .02, PAL.ink); cable(s, [[-.2, .66, -.3], [-.36, .7, -.16], [-.42, .62, -.02]], .02, PAL.ink); }
      for (const x of [-1, 1]) s.add(block({ w: .26, h: .1, d: .34, tw: .8, col: x > 0 ? A : H, c: .025 }), M([x * .4, .7, -.02], [0, 0, -x * .3]));
    }
    // Abluftschlitze: je Seite 3 Lamellen vorn, 4 hinten (glühen mit dem Blutrausch)
    for (const x of [-1, 1]) for (let i = 0; i < 3; i++) ctx.glow(torso, 'vent', block({ w: .012, h: .16, d: .035, col: ctx.Wt, c: 0, lines: false }), M([x * .366, .5, -.1 + i * .08]));
    for (let i = 0; i < 5; i++) ctx.glow(torso, 'vent', block({ w: .04, h: .16, d: .012, col: ctx.Wt, c: 0, lines: false }), M([-.12 + i * .06, .52, -.386]));
    const head = seg('head', torso, [0, .76, .14], [-.4, 0, 0]);
    { const s = head.soup;
      s.add(block({ w: .24, h: .15, d: .24, tw: .8, td: .85, col: H, c: .025 }), M([0, .07, 0]));
      s.add(block({ w: .2, h: .06, d: .06, tw: 1.1, col: RC, c: .008 }), M([0, .04, .12]));
      for (const x of [-1, 1]) s.add(glow(block({ w: .05, h: .022, d: .01, col: PAL.light, c: .003, lines: false })), M([x * .05, .06, .153], [0, 0, x * .25]));
      s.add(block({ w: .26, h: .05, d: .1, tw: .7, col: FR, c: .012 }), M([0, -.01, .1]));
      if (DETAIL) for (let i = 0; i < 4; i++) s.add(block({ w: .012, h: .035, d: .02, col: PAL.ink, c: 0, lines: false }), M([-.045 + i * .03, -.01, .15]));
      s.add(block({ w: .05, h: .08, d: .24, td: .5, col: A, c: .012 }), M([0, .16, -.02]));
    }
    for (const sd of [1, -1]) {
      const a = f10Arm(ctx, sd, { pos: [.46, .6, 0], w: .16, la: .46, lf: .5, rx: -.35, rz: .12, fx: -.5, noPlate: true });
      ctx.mount(a.fa, 'fore' + (sd > 0 ? 'L' : 'R'), [sd * .075, -.2, 0], [0, sd * Math.PI / 2, 0], { size: .08 });
    }
  },
  scene(X) { X.puffT = 0; },
  onState(X) { },
  // Drehangriff / Rundumschlag: Kingx reißt die Arme auseinander und wirbelt zweimal um sich (Drehung, Funkenkreis,
  // Treffer: ability-fx.js); Scheiben drehen voll auf
  ability(X, t) {
    X.speed = 2;
    if (!X.state.abHit.go) { X.state.abHit.go = true; X.strike = null; for (const x of [-1, 1]) X.FX.flash(X.world('stack' + x), PAL.fire, .12); }
    return t < .65;
  },
  pose(P, X) {
    const st = X.state, T = X.T;
    P.hipY -= .06; P.leg.L[0] -= .38; P.leg.R[0] -= .3; P.leg.L[1] += .7; P.leg.R[1] += .6; P.leg.L[2] += .05; P.legZ.L = .05; P.legZ.R = -.05;
    P.head[1] *= .5;
    const rage = (100 - st.life) / 90;
    P.torso[0] += Math.sin(T * (4 + rage * 6)) * .012 * (1 + rage);
    // Schlagfolge: Zielwinkel je Arm, weich nachgeführt (Ausholen → Niederschlag → zurück in die Grundhaltung)
    const sk = X.strike, wu = st.module && !st.walk ? st.windup ?? 0 : 0, dt = X.dt;
    X.armA ??= { L: 0, R: 0 }; X.armF ??= { L: 0, R: 0 };
    let twist = 0;
    for (const L of ['L', 'R']) {
      let tgt = 0, fore = 0, rate = 8;
      if (sk && sk.arm === L && sk.t < .12) { tgt = .55; fore = .15; rate = 45; }
      else if (sk && sk.arm === L && sk.t < .5) { tgt = .2 * (1 - sk.t / .5); rate = 9; }
      else if (wu > 0 && (X.nextArm ?? 'L') === L) { tgt = -1.5 * ease(wu); fore = -.55 * wu; rate = 22; }
      else if (wu > 0 || sk) { tgt = .15; rate = 10; } // der andere Arm geht zur Deckung nach unten
      const k = 1 - Math.exp(-dt * rate);
      X.armA[L] += (tgt - X.armA[L]) * k; X.armF[L] += (fore - X.armF[L]) * k;
      twist += (L === 'L' ? -1 : 1) * Math.min(0, X.armA[L]) * -.12 + (L === 'L' ? 1 : -1) * Math.max(0, X.armA[L]) * .25;
    }
    for (const L of ['L', 'R']) { P.arm[L][0] += -.15 + Math.sin(T * 1.7 + (L === 'L' ? 0 : 2)) * .04 + X.armA[L]; P.fore[L] += -.25 + X.armF[L]; }
    P.torso[1] += twist;
    // Ausfallschritt: beim Ausholen kurz zurück, beim Niederschlag nach vorn (von oben gut lesbar)
    const lunge = sk && sk.t < .45 ? .16 * Math.sin(Math.min(1, sk.t / .45) * Math.PI) : 0;
    X.lungeZ = lerp(X.lungeZ ?? 0, lunge - .05 * wu, 1 - Math.exp(-dt * 25));
    X.Z.S.hips.obj.position.z = X.Z.S.hips.base.p.z + X.lungeZ;
    P.torso[0] += Math.max(X.armA.L, X.armA.R, 0) * .12;
    // Rundum-Fähigkeiten: Arme weit zur Seite, die Scheiben bilden einen Kreis (die Drehung selbst: ability-fx.js)
    if (st.ab >= 0 && X.spinFx) {
      const k = Math.min(1, X.spinFx.t * 8, (X.spinFx.dur - X.spinFx.t) * 8);
      for (const [L, sd] of [['L', 1], ['R', -1]]) { P.arm[L][0] += -1.2 * k; P.arm[L][2] = (P.arm[L][2] ?? 0) + sd * .9 * k; P.fore[L] += .35 * k; }
      P.torso[0] -= .25 * k; P.hipY -= .04 * k;
    }
  },
  update(X, dt) {
    const st = X.state, rage = (100 - st.life) / 90, over = st.ab >= 0;
    const k = clamp(rage * .85 + (over ? .4 : 0));
    (X.Z.leds.vent || []).forEach((l, i) => { l.mat.color.copy(LED_OFF).lerp(heatCol(Math.min(1, k * 1.1)), clamp(k * 1.6)).lerp(W, over ? (Math.sin(X.T * 20 + i) * .5 + .5) * .3 : 0); });
    X.puffT -= dt;
    if (X.puffT <= 0 && st.explode < .02) { X.puffT = over ? .05 : .45 - rage * .3; const x = Math.random() < .5 ? 1 : -1; X.FX.puff(X.world('stack' + x), V(rnd(-.05, .05), .45, -.15), over ? 1.2 : .8); }
  },
};
