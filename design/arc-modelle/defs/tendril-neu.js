
// @name Tendril
// @sub Solaris · Warden · interaktives Referenzmodell
// @weapons rankenhaken
/* ARC – Tendril, Stil 2: Rankenfuß – statt Beinen ein Bündel kriechender Ranken, doppelt großes Rankenbündel am Rücken */
startArc({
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
    const far = X.targets.filter(t => t.kind === 'enemy')[1];
    if (!X.state.abHit.go) { X.state.abHit.go = true; X.whip = { t: 0, tgt: far, out: .3, back: .25, hold: .7, pull: true }; X.flash = .1; }
    // Pull: 0,3–1,0 s heranziehen, dann 3 s Provokation, danach zurück an den Platz (nur Vorschau)
    const pos = V(.6, 0, 1.2), k = easeOut(clamp((t - .3) / .7));
    if (t < 4.2) far.g.position.copy(far.home).lerp(pos, k);
    else far.g.position.copy(pos).lerp(far.home, easeOut(clamp((t - 4.2) / .5)));
    if (!X.state.abHit.land && t > 1) { X.state.abHit.land = true; X.FX.wave(far.g.position, PAL.danger, .9, .5); X.shake(.3); X.hit(far, PAL.danger, 1); }
    far.mark.visible = t > 1 && t < 4.2; far.markMat.color.copy(PAL.danger);
    return t < 4.7;
  },
  pose(P, X) {
    P.torso[0] += .05; P.hipY -= .03; P.leg.L[1] += .12; P.leg.R[1] += .12;
    P.arm.R[0] -= .25; P.fore.R -= .35;
    if (X.whip) { const w = X.whip, k = w.t < w.out ? easeOut(w.t / w.out) : 1 - clamp((w.t - w.out - (w.hold ?? 0)) / w.back); P.arm.R[0] -= .9 * k; P.fore.R += .55 * k; P.torso[1] += .25 * k; if (w.pull && w.t > w.out) P.torso[0] -= .15 * k; }
  },
  update(X) {
    const st = X.state, a = X.targets.find(t => t.kind === 'ally'), ch = X.world('chest');
    if (st.partner) {
      const p = X.hitPoint(a), m = ch.clone().lerp(p, .5).add(V(0, .2, 0)), pts = [];
      for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(ch.clone().lerp(m, u).lerp(m.clone().lerp(p, u), u)); }
      X.FX.line(pts, PAL.sol, 2, 1, 'bond');
    }
  },
});
