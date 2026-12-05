
// @name Rotor
// @sub Factory 10 · Tempo · interaktives Referenzmodell
// @weapons schnellnagler
/* ARC – Rotor (Factory 10 · Tempo · Support): schlanker Läufer, Schwungrad auf dem Rücken dreht im Takt */
startArc({
  name: 'Rotor', code: 'F10-06', faction: 'f10', type: 'Tempo', klass: 'Support', weapon: 'schnellnagler',
  abilityName: 'Turbo',
  pulse: { kind: 'attack', max: 6, start: 2 },
  targets: [{ kind: 'enemy', x: .4, z: 3.0 }, { kind: 'ally', x: -1.4, z: .9 }, { kind: 'ally', x: 1.3, z: 1.2 }],
  view: { at: [0, .8, .9], span: 4.4 }, stride: 1.2,
  note: 'Aura: +15 % Attackspeed für alle Verbündeten im Umkreis von 2,5 Feldern. Das Schwungrad dreht im Takt der Angriffe; Turbo gibt 4 s +25 % Attackspeed und +30 % Tempo.',
  states: [{ key: 'aura', type: 'toggle', label: 'Aura', value: true, parse: v => v === 'true', opts: [['true', 'Sichtbar'], ['false', 'Aus']], fmt: v => v ? '+15 % Attackspeed' : '' }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, F } = ctx;
    const hips = seg('hips', null, [0, 1, 0]);
    { const s = hips.soup;
      s.add(block({ w: .32, h: .14, d: .22, tw: 1.05, col: FR, c: .022 }));
      s.add(block({ w: .18, h: .14, d: .04, tw: 1.3, col: H, c: .012 }), M([0, -.09, .13], [.2, 0, Math.PI]));
      for (const x of [-1, 1]) { s.add(prism({ r: .065, h: .07, n: 10, col: RC, c: .01 }), M([x * .17, -.03, 0], [0, 0, Math.PI / 2])); s.add(block({ w: .03, h: .16, d: .16, col: A, c: .008 }), M([x * .21, -.08, 0], [0, 0, x * .12])); }
    }
    for (const sd of [1, -1]) f10Leg(ctx, sd, { x: .17, w: .11, lt: .46, ls: .5, foot: [.15, .3], num: sd > 0 ? '06' : null });
    const torso = seg('torso', hips, [0, .07, 0], [.1, 0, 0]);
    { const s = torso.soup;
      s.add(prism({ r: .1, h: .14, n: 10, col: RC, c: .012 }), M([0, .06, 0]));
      if (DETAIL) for (let i = 0; i < 3; i++) s.add(prism({ r: .11, h: .016, n: 10, col: FR }), M([0, .02 + i * .04, 0]));
      s.add(block({ w: .28, h: .2, d: .2, tw: 1.25, col: FR, c: .022 }), M([0, .23, 0]));
      s.add(block({ w: .4, h: .26, d: .26, tw: 1.05, td: .92, col: H, c: .04 }), M([0, .44, 0]));
      s.add(block({ w: .26, h: .14, d: .035, tw: 1.15, col: H, c: .012 }), M([0, .45, .14], [-.1, 0, 0]));
      if (DETAIL) { s.add(hexEmblem(.04), M([.08, .48, .16], [-.1, 0, 0])); s.add(sevenSeg('06', .04, PAL.ink), M([-.08, .48, .16], [-.1, 0, 0])); s.add(stripes(.3, .03, .02, A, PAL.ink), M([0, .31, .127], [-.06, 0, 0])); }
      else s.add(hexEmblem(.04), M([.08, .48, .16], [-.1, 0, 0]));
      s.add(block({ w: .24, h: .05, d: .18, col: FR, c: .015 }), M([0, .6, 0]));
      s.add(prism({ r: .045, h: .1, n: 8, col: RC }), M([0, .63, .02]));
      for (const x of [-1, 1]) s.add(block({ w: .13, h: .05, d: .2, tw: .8, col: x > 0 ? A : H, c: .012 }), M([x * .25, .56, 0], [0, 0, -x * .3]));
      // Lager für das Schwungrad
      s.add(block({ w: .24, h: .26, d: .08, col: FR, c: .018 }), M([0, .42, -.16]));
      s.add(prism({ r: .05, h: .1, n: 10, col: RC, c: .006 }), M([0, .44, -.22], XZ));
      if (DETAIL) cable(s, [[.1, .52, -.18], [.18, .58, -.08], [.2, .54, .03]], .014, PAL.ink);
      if (F.fins) for (const x of [-1, 1]) s.add(block({ w: .018, h: .22, d: .14, oz: -.08, col: H, c: .006 }), M([x * .14, .3, -.2], [-.6, 0, x * .3]));
    }
    // Schwungrad (Typ-Aufbau): Kranz mit Speichen, Leuchtsegmente am Rand
    const wheel = seg('wheel', torso, [0, .44, -.29]);
    { const s = wheel.soup;
      s.add(prism({ r: .27, h: .05, n: 20, col: H, c: .006, cap: FR }), M([0, 0, 0], XZ));
      s.add(prism({ r: .21, h: .056, n: 20, col: RC }), M([0, 0, 0], XZ));
      s.add(prism({ r: .06, h: .08, n: 10, col: FR, c: .006, cap: A }), M([0, 0, 0], XZ));
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; s.add(block({ w: .04, h: .17, d: .03, col: FR, c: .006 }), M([Math.cos(a) * .13, Math.sin(a) * .13, 0], [0, 0, a - Math.PI / 2])); }
      if (DETAIL) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; s.add(decal([[[[-.02, .225], [.02, .225], [.02, .262], [-.02, .262]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]), i % 2 ? A : PAL.ink]], .0255)); }
    }
    for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2; ctx.glow(wheel, 'rim', block({ w: .05, h: .022, d: .01, col: ctx.Wt, c: 0, lines: false }), M([Math.cos(a) * .244, Math.sin(a) * .244, -.03], [0, 0, a - Math.PI / 2])); }
    const head = seg('head', torso, [0, .64, .03]);
    { const s = head.soup;
      s.add(block({ w: .17, h: .15, d: .22, tw: .8, td: .75, oz: -.03, col: H, c: .02 }), M([0, .07, 0]));
      s.add(block({ w: .15, h: .045, d: .03, col: RC, c: .006 }), M([0, .07, .11]));
      s.add(glow(block({ w: .12, h: .014, d: .01, col: PAL.light, c: .002, lines: false })), M([0, .07, .126]));
      s.add(block({ w: .03, h: .04, d: .26, td: .4, oz: -.05, col: A, c: .008 }), M([0, .15, -.04]));
    }
    for (const sd of [1, -1]) f10Arm(ctx, sd, { pos: [.27, .5, 0], w: .09, la: .3, lf: .3, rz: .1 });
    ctx.mount(ctx.S.handR, 'handR', [0, -.07, .015], [Math.PI / 2, 0, 0], { plate: false });
    ctx.idleHandY = .7;
  },
  scene(X) {
    X.aura = X.make(s => { for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = a0 + Math.PI / 24; s.add(decal([[[[Math.cos(a0) * 2.42, Math.sin(a0) * 2.42], [Math.cos(a1) * 2.42, Math.sin(a1) * 2.42], [Math.cos(a1) * 2.5, Math.sin(a1) * 2.5], [Math.cos(a0) * 2.5, Math.sin(a0) * 2.5]], W]], 0), M([0, .01, 0], [-Math.PI / 2, 0, 0])); } }, { glow: true, col: PAL.boost });
  },
  ability(X, t) {
    X.speed = 1.25;
    if (!X.state.abHit.go) { X.state.abHit.go = true; X.FX.wave(V(0, 0, 0), PAL.boost, 3, .8); X.flash = .15; X.targets.filter(t => t.kind === 'ally').forEach(a => X.hit(a, PAL.boost, 1)); }
    if (Math.random() < X.dt * 20) X.targets.filter(t => t.kind === 'ally').forEach(a => X.FX.motes(a.g.position.clone().add(V(0, .4, 0)), PAL.boost, 1, .25, 1.2));
    return t < 4;
  },
  pose(P, X) { if (P.aimK) { P.torso[1] -= .2; P.arm.L[0] -= .2; P.fore.L -= .5; } if (X.state.ab >= 0) P.torso[0] += .06; },
  update(X, dt) {
    const st = X.state, turbo = st.ab >= 0, w = X.Z.S.wheel;
    // dreht im Takt: Schub bei jedem Angriff, im Turbo dauerhaft schnell
    X.wv = lerp(X.wv ?? 2, (st.auto ? 7 : 2) * (st.aura ? 1.15 : 1) * (turbo ? 3 : 1), 1 - Math.exp(-dt * 3));
    w.obj.rotation.z -= dt * (X.wv + (st.atk < .1 ? 6 : 0));
    (X.Z.leds.rim || []).forEach((l, i) => l.mat.color.copy(turbo ? PAL.boost : st.aura ? PAL.boost.clone().lerp(LED_OFF, .45) : LED_OFF).lerp(W, turbo ? (Math.sin(X.T * 14 + i) * .5 + .5) * .35 : 0));
    X.aura.visible = st.aura && st.module; X.aura.scale.setScalar(1 + (turbo ? .2 * clamp(X.abT * 3) : 0)); X.aura.rotation.y += dt * (turbo ? .8 : .15);
    X.aura.userData.mat.color.copy(PAL.boost).lerp(PAL.ground, turbo ? 0 : .35);
  },
});
