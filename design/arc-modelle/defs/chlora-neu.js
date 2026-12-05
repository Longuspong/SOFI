
// @name Chlora
// @sub Solaris · Medic · interaktives Referenzmodell
// @weapons photonenpistole
/* ARC – Chlora, Stil 2: Vierbeiner – Hinterleib mit zwei starren Hinterbeinen, doppelt großer Blattfächer wie ein Rad */
startArc({
  name: 'Chlora', code: 'SOL-05', faction: 'sol', type: 'Medic', klass: 'Support', weapon: 'photonenpistole', v2: true, size: [.9, .9, .9],
  abilityName: 'Photosynthese',
  pulse: { kind: 'attack', max: 5, start: 1 },
  targets: [{ kind: 'enemy', x: .5, z: 3.0 }, { kind: 'ally', x: -1.2, z: 1.5 }, { kind: 'ally', x: 1.1, z: 1.0 }],
  view: { at: [0, .75, .9], span: 4.2 }, live: true,
  note: 'Alle 4 s repariert Chlora den Verbündeten mit dem niedrigsten Leben (60 Reparatur, Überschuss wird kleiner Schild). Photosynthese löst das sofort mit 1,5-facher Menge aus.',
  states: [{ key: 'rep', label: 'Reparatur in', type: 'info', fmt: (v, X) => `${Math.max(0, 4 - (X.rep ?? 0)).toFixed(1)} s` }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, AD, F } = ctx;
    const hips = seg('hips', null, [0, 1, 0]);
    { const s = hips.soup;
      s.add(lathe({ prof: [[.1, -.1], [.18, -.07], [.2, 0], [.17, .07], [.11, .09]], n: 12, col: FR, sz: .82 }));
      for (const x of [-1, 1]) s.add(ball(.08, RC, 8), M([x * .16, -.03, 0]));
      if (DETAIL) for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * Math.PI * 2; s.add(leaf(.17, .12, .02, i % 2 ? A : H, { rib: AD }), M([Math.sin(a) * .18, .02, Math.cos(a) * .14], [0, a, Math.PI - .3])); }
    }
    for (const sd of [1, -1]) solLeg(ctx, sd, { x: .16, r: .095, lt: .32, ls: .34, foot: 1.1 });
    // Hinterleib (Körperbau): liegender Leib nach hinten, zwei starre Hinterbeine bis zum Boden
    const rear = seg('rear', hips, [0, 0, 0]);
    { const s = rear.soup, LH = .74;
      s.add(lathe({ prof: [[0, -.04], [.13, .02], [.18, .2], [.17, .4], [.11, .54], [0, .58]], n: 14, col: H, cols: [FR, H, H, H, FR], sx: 1.05 }), M([0, -.02, 0], [-Math.PI / 2, 0, 0]));
      if (DETAIL) for (const z of [-.2, -.38]) s.add(torus(.15, .18, .018, AD, { n: 14 }), M([0, -.02, z], XZ));
      for (const x of [-1, 1]) {
        s.add(ball(.08, RC, 8), M([x * .14, -.06, -.44]));
        s.add(lathe({ prof: [[.05, -LH * .5], [.08, -LH * .32], [.085, -LH * .12], [.07, 0]], n: 10, col: H }), M([x * .15, -.06, -.44]));
        s.add(leaf(LH * .3, .1, .02, A, { rib: AD }), M([x * .15, -.06 - LH * .2, -.37], [.1, 0, 0]));
        s.add(ball(.05, RC, 8), M([x * .15, -.06 - LH * .5, -.44]));
        s.add(lathe({ prof: [[.035, -LH * .45], [.055, -LH * .3], [.05, 0]], n: 10, col: H }), M([x * .15, -.06 - LH * .5, -.44]));
        s.add(lathe({ prof: [[0, -.075], [.1, -.075], [.11, -.04], [.07, 0], [0, .02]], n: 10, col: FR, sz: 1.2 }), M([x * .15, -LH + .005, -.44]));
      }
    }
    const torso = seg('torso', hips, [0, .08, 0], [.04, 0, 0]);
    { const s = torso.soup;
      s.add(lathe({ prof: [[.08, 0], [.11, .08], [.11, .14]], n: 10, col: RC }));
      s.add(lathe({ prof: [[.15, .12], [.23, .22], [.26, .34], [.24, .46], [.16, .52], [.08, .54]], n: 16, col: H, cols: [FR, H, H, H, FR], sz: .86 }));
      s.add(slab([[-.11, -.08], [.11, -.08], [.12, .06], [0, .12], [-.12, .06]], .03, { col: H, c: .006 }), M([0, .34, .2], [-.1, 0, 0]));
      // Reparaturkreuz aus Blättern + Sonnensymbol
      s.add(sunEmblem(.045), M([0, .36, .22], [-.1, 0, 0]));
      if (DETAIL) s.add(sevenSeg('05', .032, PAL.ink), M([0, .26, .22], [-.1, 0, 0]));
      s.add(torus(.06, .11, .03, FR, { n: 12 }), M([0, .53, 0]));
      s.add(lathe({ prof: [[0, .2], [.1, .22], [.12, .4], [.08, .48], [0, .48]], n: 10, col: FR, sz: .7 }), M([0, 0, -.2]));
    }
    // Blattfächer (Typ-Aufbau): 7 Blätter in einem Halbkreis, öffnen sich bei Photosynthese
    const fan = seg('fan', torso, [0, .4, -.27], [-.35, 0, 0]);
    fan.soup.add(lathe({ prof: [[0, -.03], [.07, -.02], [.08, .02], [0, .03]], n: 10, col: FR, cols: [FR, A, FR] }), M([0, 0, 0], XZ));
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * .32, b = seg('fan' + i, fan, [0, 0, -.02], [0, 0, a]);
      b.soup.add(leaf(.78 - Math.abs(i - 3) * .06, .26, .024, i % 2 ? A : H, { rib: AD }), M([0, .04, 0], [0, 0, 0]));
      b.a = a;
    }
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .32; ctx.glow(fan, 'fan', block({ w: .02, h: .26, d: .01, col: ctx.Wt, c: 0, lines: false }), M([-Math.sin(a) * .36, Math.cos(a) * .36, -.035], [0, 0, a])); }
    const head = seg('head', torso, [0, .54, .03]);
    { const s = head.soup;
      s.add(lathe({ prof: [[.07, 0], [.095, .03], [.095, .1], [.07, .14], [0, .15]], n: 12, col: H }));
      s.add(leaf(.12, .07, .015, A, { rib: false }), M([0, .14, -.02], [-.6, 0, 0]));
    }
    head.soup.add(glow(lathe({ prof: [[.097, .055], [.097, .08]], arc: 1.3, a0: Math.PI / 2 - .65, n: 8, col: PAL.light, lines: false, outline: false })));
    for (const sd of [1, -1]) solArm(ctx, sd, { pos: [.28, .42, 0], r: .08, la: .27, lf: .27, rz: .14, noLeaf: sd < 0 });
    ctx.mount(ctx.S.handR, 'handR', [0, -.075, .015], [Math.PI / 2, 0, 0], { plate: false });
    anchor(fan, 'fanTop', [0, .3, 0]);
    ctx.idleHandY = .62;
  },
  // Passive: alle 4 s Reparaturstrahl zum Verbündeten mit dem niedrigsten Leben (Vorschau: abwechselnd)
  tick(X, dt) {
    X.rep = (X.rep ?? 1.5) + dt;
    if (X.rep >= 4 && X.state.module) { X.rep = 0; this.repair(X, 1); }
    if (X.beamT > 0) { X.beamT -= dt; const p = X.world('fanTop'), q = X.hitPoint(X.repT); const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(p.clone().lerp(q, u).add(V(0, Math.sin(u * Math.PI) * .4, 0))); } X.FX.line(pts, PAL.repair, X.big ? 6 : 4, 1, 'rep'); }
    X.state.uiTick = (X.state.uiTick ?? 0) + dt; if (X.state.uiTick > .2) { X.state.uiTick = 0; X.uiSync(); }
  },
  repair(X, k) {
    const al = X.targets.filter(t => t.kind === 'ally'); X.repN = ((X.repN ?? 0) + 1) % al.length;
    const a = al[X.repN]; X.repT = a; X.beamT = .6; X.big = k > 1; X.fanKick = 1;
    X.hit(a, PAL.repair, 1); X.FX.motes(a.g.position.clone().add(V(0, .5, 0)), PAL.repair, k > 1 ? 10 : 5, .3, 1);
    X.FX.shell(a.g.position.clone().add(V(0, .45, 0)), k > 1 ? .5 : .4, PAL.shield, k > 1 ? 1.4 : .8, a.g);
  },
  ability(X, t) {
    if (!X.state.abHit.go) { X.state.abHit.go = true; this.repair(X, 1.5); X.FX.wave(V(0, 0, 0), PAL.repair, 1.4, .6); X.flash = .2; }
    return t < 1;
  },
  pose(P, X) { if (P.aimK) { P.torso[1] -= .15; P.arm.L[0] -= .15; P.fore.L -= .4; } },
  update(X, dt) {
    const st = X.state, open = Math.max(st.ab >= 0 ? 1 : 0, X.fanKick ?? 0);
    X.fanKick = Math.max(0, (X.fanKick ?? 0) - dt * 1.5);
    X.fanO = lerp(X.fanO ?? 0, open, 1 - Math.exp(-dt * 8));
    for (let i = 0; i < 7; i++) { const b = X.Z.S['fan' + i]; b.obj.rotation.z = b.base.r.z * (1 + X.fanO * .7); b.obj.rotation.x = -X.fanO * .25; }
    (X.Z.leds.fan || []).forEach((l, i) => l.mat.color.copy(PAL.repair).lerp(PAL.light, X.fanO * .6).lerp(LED_OFF, (1 - clamp((X.rep ?? 0) / 4 * 7 - i)) * .8));
  },
});
