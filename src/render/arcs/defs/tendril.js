// Tendril – Referenzmodell aus dem ARC-Designsystem (Seite „Tendril“) · Stilfassung 2, Look abgenommen.
// Nah am Designsystem gehalten; Stellen, die im Spiel der Simulation folgen, sind mit „Spiel:“ markiert.
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, XZ, DETAIL, WEAPONS, block, prism, decal, stripes, sevenSeg, hexEmblem, cable, glow, bolt,
  lathe, ball, torus, slab, leafPts, leaf, sunEmblem, heatCol, clamp, ease, easeIn, easeOut, lerp, rnd,
  f10Leg, f10Arm, solLeg, solArm,
} from '../kit.js';

/* Waffenmodul „Rankenhaken“ (Tendril · Warden) – Anbaupunkt: rechter Arm */
WEAPONS.rankenhaken = {
  name: 'Rankenhaken', mountLabel: 'rechter Arm', aim: 'none', speed: 50,
  build(ctx, m) {
    const { H, FR, RC, A, AD, CH } = ctx, mt = m.foreR;
    const g = ctx.seg('vineBase', mt.seg, mt.p, mt.r), s = g.soup;
    // Spule am Unterarm, aufgerollte Ranke, Hakenspitze vorn
    s.add(lathe({ prof: [[.05, -.06], [.075, -.05], [.075, .05], [.05, .06]], n: 12, col: FR, cols: [FR, A, FR] }), M([0, 0, .03], XZ));
    if (DETAIL) for (let i = 0; i < 3; i++) s.add(torus(.077, .09, .016, AD, { n: 12 }), M([0, -.03 + i * .03, .03], [0, 0, 0]));
    s.add(block({ w: .05, h: .26, d: .05, col: FR, c: .008 }), M([0, -.12, .06]));
    for (let i = 0; i < ctx.def.pulse.max; i++) ctx.led(g, 'pulse', [0, -.03 - i * .045, .088], [.022, .028, .006]);
    // Haken: eigenes Segment (fliegt beim Schlag mit der Ranke los)
    const h = ctx.seg('hook', g, [0, -.27, .06]), hs = h.soup;
    hs.add(lathe({ prof: [[0, .04], [.03, .02], [.035, -.04], [0, -.08]], n: 8, col: H, sz: .8 }));
    hs.add(leaf(.16, .07, .02, A, { rib: false }), M([.02, -.08, 0], [0, Math.PI / 2, Math.PI + .6]));
    hs.add(block({ w: .02, h: .1, d: .02, tw: .3, col: CH, c: 0 }), M([-.04, -.1, 0], [0, 0, -.7]));
    ctx.glow(h, 'tip', ball(.022, ctx.Wt, 6), M([0, -.02, .03]));
    ctx.anchor(g, 'vine0', [0, -.24, .06]);
  },
  fire(X, t) { X.whip = { t: 0, tgt: t, out: .2, back: .28 }; },
  update(X, dt) {
    const S = X.Z.S, h = S.hook, W0 = X.whip;
    (X.Z.leds.tip || []).forEach(l => l.mat.color.copy(PAL.sol).lerp(W, .4 + .3 * Math.sin(X.T * 4)));
    if (!h) return;
    if (!W0) { h.obj.visible = true; if (X.hookObj) X.hookObj.visible = false; return; }
    if (!X.hookObj) X.hookObj = X.make(s => { s.add(lathe({ prof: [[0, .04], [.03, .02], [.035, -.04], [0, -.08]], n: 8, col: PAL.hullB || PAL.chrome, sz: .8 })); s.add(leaf(.16, .07, .02, PAL.sol, { rib: false }), M([.02, -.08, 0], [0, Math.PI / 2, Math.PI + .6])); }, { world: true });
    W0.t += dt;
    const a = X.world('vine0');
    let tp = W0.tgt ? X.hitPoint(W0.tgt) : a.clone();
    // Dornenpeitsche (16.12.2026): die Ranke fegt einmal im Kreis um Tendril, so weit wie der Radius der Fähigkeit
    if (W0.sweep) {
      const u = clamp((W0.t - W0.out * .5) / W0.sweep.dur), ang = X.facing + u * Math.PI * 2, c = X.self();
      tp = V(c.x + Math.sin(ang) * W0.sweep.r, .45, c.z + Math.cos(ang) * W0.sweep.r);
      if (u > 0 && u < 1 && Math.random() < dt * 30) X.FX.sparks(tp, [PAL.danger, PAL.sol, PAL.light], 2, .9);
    }
    const hold = W0.hold ?? 0;
    const k = W0.t < W0.out ? easeOut(W0.t / W0.out) : W0.t < W0.out + hold ? 1 : 1 - easeIn(clamp((W0.t - W0.out - hold) / W0.back));
    const end = a.clone().lerp(tp, k);
    // Ranke: leicht durchhängende Kurve
    const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(a.clone().lerp(end, u).add(V(0, -Math.sin(u * Math.PI) * .12 * (1 - k * .5), 0))); }
    X.FX.line(pts, PAL.sol, W0.pull ? 5 : 3.5, 1, 'vine');
    h.obj.visible = false; X.hookObj.visible = true; X.hookObj.position.copy(end); X.hookObj.lookAt(a); X.hookObj.rotateX(-Math.PI / 2);
    if (!W0.hit && W0.t >= W0.out && W0.tgt && !W0.sweep) { W0.hit = true; X.hit(W0.tgt, PAL.light, 1); X.FX.sparks(tp, [PAL.sol, PAL.light, PAL.ink], 8, 1); X.shake(.15); }
    if (W0.t > W0.out + hold + W0.back) { X.whip = null; }
  },
};

/* ARC – Tendril (Solaris · Warden · Frontliner): schlank und lang, gebogene Haltung, Rankenbündel am Rücken */
export default {
  id: 'sol-tendril',
  name: 'Tendril', code: 'SOL-02', faction: 'sol', type: 'Warden', klass: 'Frontliner', weapon: 'rankenhaken', v2: true, size: [1.14, 1.1, 1.14],
  abilityName: 'Einholen',
  pulse: { kind: 'attack', max: 4, start: 1 },
  targets: [{ kind: 'enemy', x: -.3, z: 1.5 }, { kind: 'enemy', x: .9, z: 3.6 }, { kind: 'ally', x: -1.2, z: -.2 }],
  view: { at: [0, .8, .7], span: 4.4 }, stride: 1.15,
  note: 'Bindung: Der Partner (nächster ARC) macht +20 % Schaden auf Ziele, die Tendril angreifen. Einholen zieht den gefährlichsten Gegner bis zu 3 Felder heran und provoziert ihn 3 s.',
  states: [{ key: 'partner', type: 'toggle', label: 'Partner', value: true, parse: v => v === 'true', opts: [['true', 'Daneben'], ['false', 'Keiner']], fmt: v => v ? 'Bindung +20 %' : 'ohne Bindung' }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, AD, F } = ctx;
    const hips = seg('hips', null, [0, .64, 0]);
    { const s = hips.soup;
      s.add(lathe({ prof: [[.1, -.1], [.17, -.07], [.19, 0], [.16, .07], [.11, .09]], n: 12, col: FR, sz: .8 }));
      for (const x of [-1, 1]) s.add(ball(.075, RC, 8), M([x * .15, -.03, 0]));
      if (DETAIL) for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * Math.PI * 2; s.add(leaf(.18, .12, .02, i % 2 ? A : H, { rib: AD }), M([Math.sin(a) * .17, .02, Math.cos(a) * .14], [0, a, Math.PI - .3])); }
    }
    // Rankenfuß (Körperbau): sich verjüngender Strunk, 7 Ranken kriechen zum Boden und rollen sich ein
    { const s = hips.soup;
      s.add(lathe({ prof: [[.05, -.5], [.12, -.36], [.16, -.18], [.17, -.06]], n: 12, col: H, cols: [FR, H, H], sz: .9 }));
      if (DETAIL) for (const y of [-.32, -.16]) s.add(torus(.13 + y * .1, .16 + y * .1, .02, AD, { n: 12 }), M([0, y, 0]));
      for (let i = 0; i < 7; i++) {
        const a = (i + .5) / 7 * Math.PI * 2 + .2, c = Math.cos(a), sn = Math.sin(a), R = i % 2 ? .5 : .42;
        const p = [[c * .12, -.14, sn * .12], [c * .3, -.4, sn * .3], [c * R * .8, -.57, sn * R * .8], [c * R, -.62, sn * R], [c * (R + .07), -.57, sn * (R + .07)], [c * (R + .05), -.52, sn * (R + .05)]];
        cable(s, p, i % 2 ? .05 : .062, i % 3 ? H : FR);
        if (DETAIL || i % 2) s.add(leaf(.14, .08, .015, i % 2 ? A : H, { rib: false }), M(p[2], [0, -a + Math.PI / 2, -1.2]));
      }
    }
    const torso = seg('torso', hips, [0, .08, 0], [.32, 0, 0]);
    { const s = torso.soup;
      s.add(lathe({ prof: [[.08, 0], [.11, .1], [.12, .2]], n: 10, col: RC }));
      s.add(lathe({ prof: [[.13, .18], [.2, .28], [.23, .42], [.21, .54], [.14, .6], [.07, .62]], n: 14, col: H, cols: [FR, H, H, H, FR], sx: 1.05, sz: .85 }));
      s.add(slab([[-.1, -.08], [.1, -.08], [.11, .06], [0, .12], [-.11, .06]], .03, { col: H, c: .006 }), M([0, .42, .19], [-.12, 0, 0]));
      s.add(sunEmblem(.05), M([0, .43, .21], [-.12, 0, 0]));
      if (DETAIL) s.add(sevenSeg('02', .035, PAL.ink), M([0, .33, .21], [-.12, 0, 0]));
      s.add(torus(.06, .12, .035, FR, { n: 12 }), M([0, .6, 0]));
      // Rankenbündel (Typ-Aufbau): Köcher am Rücken, Ranken quellen oben heraus
      s.add(lathe({ prof: [[0, .16], [.14, .18], [.17, .44], [.14, .66], [.09, .7]], n: 12, col: FR, sz: .8 }), M([0, 0, -.24]));
      if (DETAIL) for (const y of [.3, .46]) s.add(torus(.11, .13, .02, A, { n: 10 }), M([0, y, -.2], [0, 0, 0], [1, 1, .8]));
      const vines = [[-.05, .4], [.04, .55], [.09, .3], [-.08, .2], [0, .7]];
      vines.forEach(([dx, bend], i) => {
        const p = [[dx, .66, -.24]]; for (let k = 1; k <= 4; k++) { const u = k / 4; p.push([dx * (1 + u * 4) + Math.sin(k * 1.3 + i) * .05, .66 + Math.sin(u * 2.2) * (.3 + bend * .22), -.24 - u * (.3 + bend * .26)]); }
        cable(s, p, .03 - i * .002, i % 2 ? AD : PAL.sol);
        s.add(leaf(.2, .12, .018, i % 2 ? A : H, { rib: false }), M(p[4], [-2.2, i, 0]));
      });
    }
    const head = seg('head', torso, [0, .62, .06], [-.3, 0, 0]);
    { const s = head.soup;
      s.add(lathe({ prof: [[.06, 0], [.085, .03], [.08, .1], [.05, .14], [0, .15]], n: 12, col: H, sz: 1.1 }));
      s.add(block({ w: .03, h: .05, d: .2, td: .3, oz: .05, col: A, c: .006 }), M([0, .13, .02], [-.2, 0, 0]));
    }
    head.soup.add(glow(lathe({ prof: [[.087, .05], [.087, .075]], arc: 1.2, a0: Math.PI / 2 - .6, n: 8, col: PAL.light, sz: 1.1, lines: false, outline: false })));
    for (const sd of [1, -1]) solArm(ctx, sd, { pos: [.25, .5, 0], r: .07, la: .36, lf: .36, rz: .1, noLeaf: sd < 0 });
    ctx.mount(ctx.S.foreR, 'foreR', [-.055, -.14, .02], [0, -Math.PI / 2, 0], { size: .06 });
    anchor(torso, 'chest', [0, .42, .2]);
  },
  onState(X) { const a = X.targets.find(t => t.kind === 'ally'); a.g.visible = X.state.partner; },
  ability(X, t) {
    // Spiel: das Ziel des Einholens kommt aus der Simulation; die Bewegung macht die Simulation.
    if (X.abKind === 'thornWhip') {
      // Dornenpeitsche: Ranke peitscht im Kreis (Treffer und Verwundbar: ability-fx.js)
      if (!X.state.abHit.go) { X.state.abHit.go = true; X.whip = { t: 0, tgt: null, out: .3, back: .3, hold: .55, sweep: { r: (X.abDef?.radius ?? 3000) / 1000, dur: .6 } }; X.flash = .2; }
      return t < 1.2;
    }
    const far = X.abTarget || X.target(); if (!far) return false;
    if (!X.state.abHit.go) { X.state.abHit.go = true; X.whip = { t: 0, tgt: far, out: .3, back: .25, hold: .7, pull: true }; X.flash = .1; }
    if (!X.state.abHit.land && t > 1) { X.state.abHit.land = true; X.FX.wave(far.g.position, PAL.danger, .9, .5); X.shake(.3); X.hit(far, PAL.danger, 1); }
    return t < 1.3;
  },
  pose(P, X) {
    P.torso[0] += .05; P.hipY -= .03; P.leg.L[1] += .12; P.leg.R[1] += .12;
    P.arm.R[0] -= .25; P.fore.R -= .35;
    if (X.whip) { const w = X.whip, k = w.t < w.out ? easeOut(w.t / w.out) : 1 - clamp((w.t - w.out - (w.hold ?? 0)) / w.back); P.arm.R[0] -= .9 * k; P.fore.R += .55 * k; P.torso[1] += .25 * k; if (w.pull && w.t > w.out) P.torso[0] -= .15 * k; }
  },
  update(X) {
    const st = X.state, a = X.partner, ch = X.world('chest');
    if (st.partner && a) {
      const p = X.hitPoint(a), m = ch.clone().lerp(p, .5).add(V(0, .2, 0)), pts = [];
      for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(ch.clone().lerp(m, u).lerp(m.clone().lerp(p, u), u)); }
      X.FX.line(pts, PAL.sol, 2, 1, 'bond');
    }
  },
};
