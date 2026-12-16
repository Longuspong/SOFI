// Baobab – Referenzmodell aus dem ARC-Designsystem (Seite „Baobab“) · Stilfassung 2, Look abgenommen.
// Nah am Designsystem gehalten; Stellen, die im Spiel der Simulation folgen, sind mit „Spiel:“ markiert.
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, XZ, DETAIL, WEAPONS, block, prism, decal, stripes, sevenSeg, hexEmblem, cable, glow, bolt,
  lathe, ball, torus, slab, leafPts, leaf, sunEmblem, heatCol, clamp, ease, easeIn, easeOut, lerp, rnd,
  f10Leg, f10Arm, solLeg, solArm,
} from '../kit.js';

/* Waffenmodul „Schildstoß“ (Baobab · Bastion) – Anbaupunkt: linker Arm */
WEAPONS.schildstoss = {
  name: 'Schildstoß', mountLabel: 'linker Arm', aim: 'none', speed: 40,
  build(ctx, m) {
    const { H, FR, RC, A, AD } = ctx, mt = m.foreL;
    const g = ctx.seg('shield', mt.seg, mt.p, mt.r), s = g.soup;
    // Schildplatte in Blattform, Rand in Fraktionsfarbe, Emitter in der Mitte
    const P = leafPts(.7, .46, DETAIL ? 7 : 4, .18).map(([x, y]) => [x, y - .4]);
    s.add(slab(P, .04, { col: H, back: FR, c: .008 }), M([0, 0, .04], [0, 0, Math.PI]));
    s.add(slab(P.map(([x, y]) => [x * 1.08, y * 1.04 - .005]), .02, { col: A, c: .004 }), M([0, 0, .015], [0, 0, Math.PI]));
    if (DETAIL) for (const a of [-.9, -.45, .45, .9]) s.add(block({ w: .012, h: .2, d: .012, col: AD, c: 0 }), M([Math.sin(a) * .12, -.06 + Math.cos(a) * .12, .062], [0, 0, -a]));
    s.add(lathe({ prof: [[.06, 0], [.085, .01], [.085, .03], [.06, .04]], n: 12, col: FR, cols: [FR, FR, A] }), M([0, -.06, .055], XZ));
    s.add(block({ w: .1, h: .14, d: .05, col: FR, c: .01 }), M([0, .02, 0]));
    ctx.glow(g, 'emitter', lathe({ prof: [[0, 0], [.055, .005], [.06, .015], [0, .028]], n: 12, col: ctx.Wt, lines: false }), M([0, -.06, .085], XZ));
    ctx.glow(g, 'plate', decal([[P.map(([x, y]) => [x * .82, y * .82 - .01]).map(([x, y]) => [-x, -y]), ctx.Wt]], .0625));
    // Timepuls: 9 Segmente am Rand
    for (let i = 0; i < ctx.def.pulse.max; i++) { const k = (i + .5) / ctx.def.pulse.max, a = -1.1 + k * 2.2; ctx.led(g, 'pulse', [Math.sin(a) * .19, -.06 - Math.cos(a) * .19 * 1.25, .062], [.03, .018, .008], [0, 0, -a]); }
    ctx.anchor(g, 'bash', [0, -.08, .2]);
  },
  fire(X) { X.bashHit = false; },
  update(X, dt) {
    const st = X.state, t = X.target(), Z = X.Z;
    const fl = Math.max(0, 1 - st.atk / .35);
    (Z.leds.plate || []).forEach(l => { l.o.visible = fl > 0 && st.auto; l.mat.color.copy(PAL.light).lerp(PAL.electro, 1 - fl); });
    (Z.leds.emitter || []).forEach(l => l.mat.color.copy(PAL.electro).lerp(W, .3 + .3 * Math.sin(X.T * 3)).lerp(PAL.light, fl));
    if (t && st.auto && !X.bashHit && st.atk > .16 && st.atk < .5) { X.bashHit = true; const p = X.world('bash'); X.hit(t, PAL.electro, 1); X.FX.flash(p, PAL.light, .14, .14); X.FX.sparks(p, [PAL.electro, PAL.light], 10, 1.2); X.FX.wave(t.g.position, PAL.electro, .6, .4); X.shake(.35); }
  },
};

/* ARC – Baobab (Solaris · Bastion · Frontliner): sehr breit, Stammrumpf, Wurzelfüße, Blätterkrone als Schulterschirm */
export default {
  id: 'sol-baobab',
  name: 'Baobab', code: 'SOL-01', faction: 'sol', type: 'Bastion', klass: 'Frontliner', weapon: 'schildstoss', v2: true, size: [1.2, 1.14, 1.2],
  abilityName: 'Wurzeln schlagen',
  pulse: { kind: 'time', max: 9, start: 3 },
  targets: [{ kind: 'enemy', x: .2, z: 1.35 }, { kind: 'ally', x: -1.3, z: -.6 }, { kind: 'ally', x: 1.1, z: -1.1 }],
  view: { at: [0, .85, .2], span: 4.0 }, ring: 1.15, live: true,
  note: 'Schutzwall: 25 % des Schadens an Verbündeten im Radius gehen auf Baobab (Linien). Wurzeln schlagen: 4 s fest verankert, Schutzwall 50 %, 25 % Schadensreduktion.',
  states: [{ key: 'wall', label: 'Schutzwall', type: 'info', fmt: (v, X) => X.state.ab >= 0 ? '50 % · −25 % Schaden' : '25 %' }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, AD, F } = ctx;
    const hips = seg('hips', null, [0, .52, 0]);
    { const s = hips.soup;
      s.add(lathe({ prof: [[.16, -.14], [.3, -.1], [.34, 0], [.31, .08], [.22, .12]], n: 14, col: FR, sz: .82 }));
      for (const x of [-1, 1]) s.add(ball(.12, RC, 10), M([x * .26, -.04, 0]));
      for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2; s.add(leaf(.24, .2, .03, i % 3 === 0 ? A : H, { rib: AD }), M([Math.sin(a) * .3, .04, Math.cos(a) * .25], [0, a, Math.PI - .35])); }
    }
    // Wurzelsockel (Körperbau statt Beine): Stamm verbreitert sich zum Boden, Wurzeln greifen nach außen
    { const s = hips.soup, MY = (p, rx, ry) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), V(1, 1, 1));
      s.add(lathe({ prof: [[.52, -.52], [.5, -.47], [.38, -.36], [.3, -.2], [.27, -.1]], n: 16, col: FR, cols: [RC, FR, FR, H], sz: .9 }));
      if (DETAIL) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s.add(slab([[-.03, -.16], [.03, -.16], [.035, .1], [0, .14], [-.035, .1]], .02, { col: i % 2 ? H : FR }), MY([Math.sin(a) * .36, -.33, Math.cos(a) * .33], .5, a)); }
      for (let i = 0; i < 7; i++) {
        const a = (i + .3) / 7 * Math.PI * 2, len = .42 + (i % 3) * .07;
        s.add(lathe({ prof: [[.085, 0], [.075, len * .3], [.05, len * .65], [.018, len * .95], [0, len]], n: 7, col: i % 2 ? FR : RC, cols: [FR, FR, A, A] }), MY([Math.sin(a) * .4, -.47, Math.cos(a) * .36], Math.PI / 2 - .12, a));
      }
      s.add(torus(.36, .42, .05, A, { n: 16 }), M([0, -.44, 0], [0, 0, 0], [1, 1, .9]));
    }
    const torso = seg('torso', hips, [0, .1, 0]);
    { const s = torso.soup;
      s.add(lathe({ prof: [[.22, 0], [.32, .1], [.38, .3], [.38, .5], [.33, .62], [.22, .68], [.12, .7]], n: 18, col: H, cols: [FR, H, H, H, H, FR], sx: 1.12, sz: .92 }));
      // Rinde: senkrechte Platten rundum (stammartig)
      if (DETAIL) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; if (Math.abs(Math.sin(a)) < .25 && Math.cos(a) > 0) continue; s.add(slab([[-.04, -.18], [.04, -.18], [.05, .14], [0, .2], [-.05, .14]], .025, { col: i % 2 ? H : FR }), M([Math.sin(a) * .4 * 1.12, .38, Math.cos(a) * .4 * .92], [0, a, 0])); }
      s.add(slab([[-.15, -.12], [.15, -.12], [.17, .08], [0, .17], [-.17, .08]], .04, { col: H, c: .008 }), M([0, .42, .36], [-.1, 0, 0]));
      s.add(sunEmblem(.07), M([0, .44, .385], [-.1, 0, 0]));
      if (DETAIL) s.add(sevenSeg('01', .045, PAL.ink), M([0, .31, .392], [-.1, 0, 0]));
      s.add(torus(.1, .18, .05, FR, { n: 14 }), M([0, .7, 0], [0, 0, 0], [1.1, 1, .95]));
      s.add(lathe({ prof: [[0, .3], [.16, .32], [.18, .5], [.12, .58], [0, .6]], n: 12, col: FR, sz: .7 }), M([0, 0, -.3]));
      if (DETAIL) for (const y of [.38, .46]) s.add(torus(.17, .19, .02, A, { n: 12 }), M([0, y, -.3], [0, 0, 0], [1, 1, .7]));
      if (DETAIL) for (const x of [-1, 1]) cable(s, [[x * .1, .55, -.34], [x * .24, .62, -.24], [x * .36, .6, -.06]], .02, AD);
    }
    // Blätterkrone (Typ-Aufbau): Schirm aus 8 Blättern über den Schultern
    const crown = seg('crown', torso, [0, .74, -.04]);
    crown.soup.add(lathe({ prof: [[0, -.03], [.2, -.03], [.23, .03], [.14, .09], [0, .1]], n: 14, col: FR, cols: [FR, FR, A, A] }));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; crown.soup.add(leaf(.3, .16, .02, i % 2 ? H : A, { rib: false }), new THREE.Matrix4().compose(V(Math.sin(a) * .08, .08, Math.cos(a) * .07), new THREE.Quaternion().setFromEuler(new THREE.Euler(.35, a, 0, 'YXZ')), V(1, 1, 1))); }
    for (let i = 0; i < 8; i++) {
      const a = (i + .5) / 8 * Math.PI * 2;
      const c = seg('crown' + i, crown, [Math.sin(a) * .18, .03, Math.cos(a) * .15], [0, a, 0], 'YXZ');
      c.soup.add(leaf(.64, .34, .032, i % 2 ? A : H, { rib: AD }), M([0, 0, 0], [Math.PI / 2 - .3, 0, 0]));
      c.soup.add(leaf(.4, .22, .024, i % 2 ? H : PAL.sol.clone().lerp(H, .5), { rib: false }), M([0, -.035, .06], [Math.PI / 2 - .15, 0, 0]));
      c.i = i;
    }
    const head = seg('head', torso, [0, .66, .2]);
    { const s = head.soup;
      s.add(lathe({ prof: [[.1, 0], [.13, .04], [.13, .1], [.1, .14], [0, .16]], n: 14, col: H, sz: .9 }));
      s.add(block({ w: .14, h: .04, d: .05, col: RC, c: .01 }), M([0, .03, .1]));
    }
    head.soup.add(glow(lathe({ prof: [[.132, .065], [.132, .095]], arc: 1.4, a0: Math.PI / 2 - .7, n: 8, col: PAL.light, sz: .9, lines: false, outline: false })));
    for (const sd of [1, -1]) solArm(ctx, sd, { pos: [.47, .5, 0], r: .1, la: .3, lf: .3, rz: .2, noLeaf: sd > 0 });
    ctx.mount(ctx.S.foreL, 'foreL', [.075, -.16, 0], [0, Math.PI / 2, 0], { size: .08 });
    anchor(torso, 'chest', [0, .44, .4]);
  },
  scene(X) {
    X.roots = [];
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 + .2, len = rnd(.45, .7);
      const g = X.make(s => s.add(lathe({ prof: [[0, 0], [.05, .02], [.04, len * .5], [.015, len], [0, len * 1.05]], n: 6, col: PAL.frame, sz: .7 })), {});
      g.position.set(Math.sin(a) * .22, .02, Math.cos(a) * .22); g.rotation.set(0, a, 0, 'YXZ'); g.rotation.x = Math.PI / 2 + .5; g.visible = false;
      X.roots.push(g);
    }
  },
  ability(X, t) { return t < 4.3; },
  pose(P, X) {
    const st = X.state, rooted = st.ab >= 0 ? clamp(Math.min(st.ab / .4, (4.3 - st.ab) / .3)) : 0;
    P.hipY -= .03 * rooted;
    P.arm.L[0] -= .5; P.fore.L -= .5; P.arm.L[2] += .25;
    if (st.auto && st.module) { const a = st.atk, k = a < .16 ? ease(a / .16) : 1 - ease(clamp((a - .16) / .4)); P.arm.L[0] -= .7 * k; P.fore.L += .35 * k; P.torso[1] -= .2 * k; P.leg.L[0] -= .15 * k; }
    X.rooted = rooted;
  },
  update(X, dt) {
    const st = X.state, S = X.Z.S, r = X.rooted ?? 0;
    for (let i = 0; i < 8; i++) { const c = S['crown' + i]; c.obj.rotation.x = c.base.r.x + .35 * r + Math.sin(X.T * 1.3 + i) * .03 * (1 - r); }
    X.roots.forEach((g, i) => { g.visible = r > .01; g.scale.setScalar(Math.max(.01, r * (1 + .15 * Math.sin(i)))); });
    const ch = X.world('chest');
    X.targets.filter(t => t.kind === 'ally').forEach((a, i) => {
      const p = X.hitPoint(a), mid = ch.clone().lerp(p, .5).add(V(0, .25, 0)), pts = [];
      for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(ch.clone().lerp(mid, u).lerp(mid.clone().lerp(p, u), u)); }
      X.FX.line(pts, PAL.sol, r > 0 ? 4 : 2, 1, 'wall' + i);
    });
    if (st.ab >= 0 && !st.abHit.shell) { st.abHit.shell = true; const c = X.abDef?.mode === 'reflect' ? PAL.danger : PAL.sol; X.FX.shell(X.self().add(V(0, .8, 0)), 1.05, c, 4.2); X.FX.wave(X.self(), c, 1.2, .6); X.FX.sparks(X.self().add(V(0, .2, 0)), [PAL.sol, PAL.ink, PAL.light], 18, 1.6); X.shake(.4); }
  },
};
