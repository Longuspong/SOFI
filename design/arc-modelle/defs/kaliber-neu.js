
// @name Kaliber
// @sub Factory 10 · Sniper · interaktives Referenzmodell
// @weapons bolzengewehr
/* ARC – Kaliber, Stil 2: Dreibein – zwei Beine plus langes Stützbein hinten, doppelt großer Zielsensor */
startArc({
  name: 'Kaliber', code: 'F10-03', faction: 'f10', type: 'Sniper', klass: 'DPS', weapon: 'bolzengewehr', v2: true, size: [.94, .96, .94],
  abilityName: 'Präzisionsschuss',
  pulse: { kind: 'attack', max: 4, start: 1 },
  targets: [{ kind: 'enemy', x: .3, z: 3.1 }],
  view: { at: [0, .82, .85], span: 4.1 },
  note: 'Kniet, sobald es schießt. Der Zielsensor zeigt die Ziellinie; der erste Schuss auf ein neues Ziel ist ein Volltreffer. Das Ziel steht näher als im Spiel (Reichweite 7).',
  states: [{ key: 'lock', type: 'toggle', label: 'Zielerfassung', value: true, parse: v => v === 'true', opts: [['true', 'Neues Ziel'], ['false', 'Erfasst']], fmt: v => v ? 'Volltreffer bereit' : '' }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, F } = ctx;
    const hips = seg('hips', null, [0, 1, 0]);
    { const s = hips.soup;
      s.add(block({ w: .38, h: .16, d: .26, tw: 1.05, col: FR, c: .025 }));
      s.add(block({ w: .22, h: .16, d: .05, tw: 1.3, col: H, c: .015 }), M([0, -.1, .15], [.2, 0, Math.PI]));
      if (DETAIL) s.add(stripes(.18, .035, .022, A, PAL.ink), M([0, -.15, .17], [.2, 0, 0]));
      for (const x of [-1, 1]) { s.add(prism({ r: .075, h: .08, n: 10, col: RC, c: .012 }), M([x * .2, -.03, 0], [0, 0, Math.PI / 2])); s.add(block({ w: .04, h: .16, d: .2, col: H, c: .012 }), M([x * .25, -.08, 0], [0, 0, x * .15])); }
    }
    for (const sd of [1, -1]) f10Leg(ctx, sd, { x: .24, w: .12, lt: .4, ls: .4, num: sd > 0 ? '03' : null });
    // Stützbein (Körperbau): starr nach hinten unten, Teleskop mit Bodenteller
    { const s = hips.soup, a = .62, L1 = .58;
      s.add(block({ w: .14, h: .16, d: .14, col: FR, c: .02 }), M([0, .02, -.16]));
      s.add(block({ w: .1, h: L1, d: .1, col: FR, c: .02 }), M([0, -Math.cos(a) * L1 / 2, -.18 - Math.sin(a) * L1 / 2], [a, 0, 0]));
      s.add(block({ w: .12, h: L1 * .7, d: .05, col: H, c: .012 }), M([0, -Math.cos(a) * L1 * .45, -.18 - Math.sin(a) * L1 * .45 - .05], [a, 0, 0]));
      s.add(prism({ r: .04, h: .5, n: 8, col: RC, c: .006 }), M([0, -Math.cos(a) * (L1 + .2), -.18 - Math.sin(a) * (L1 + .2)], [a, 0, 0]));
      s.add(prism({ r: .1, h: .04, n: 10, col: FR, c: .008, cap: A }), M([0, -Math.cos(a) * L1 - .4, -.18 - Math.sin(a) * L1 - .33]));
    }
    const torso = seg('torso', hips, [0, .08, 0]);
    { const s = torso.soup;
      s.add(prism({ r: .13, h: .12, n: 10, col: RC, c: .015 }), M([0, .05, 0]));
      if (DETAIL) for (let i = 0; i < 2; i++) s.add(prism({ r: .14, h: .018, n: 10, col: FR }), M([0, .03 + i * .04, 0]));
      s.add(block({ w: .38, h: .22, d: .26, tw: 1.15, col: FR, c: .03 }), M([0, .21, -.01]));
      s.add(block({ w: .5, h: .3, d: .32, tw: 1.08, td: .95, col: H, c: .05 }), M([0, .46, 0]));
      s.add(block({ w: .34, h: .18, d: .04, tw: 1.1, col: H, c: .015 }), M([0, .47, .17], [-.08, 0, 0]));
      if (DETAIL) {
        for (let i = 0; i < 3; i++) s.add(block({ w: .22 - i * .03, h: .035, d: .05, col: FR, c: .008 }), M([0, .27 - i * .045, .14 - i * .01], [.25, 0, 0]));
        s.add(hexEmblem(.05), M([.1, .5, .192], [-.08, 0, 0]));
        s.add(sevenSeg('03', .05, PAL.ink), M([-.1, .5, .192], [-.08, 0, 0]));
        bolt(s, [-.14, .41, .19]); bolt(s, [.14, .41, .19]);
      } else s.add(hexEmblem(.05), M([.1, .5, .192], [-.08, 0, 0]));
      s.add(block({ w: .3, h: .06, d: .24, col: FR, c: .02 }), M([0, .63, 0]));
      s.add(prism({ r: .06, h: .1, n: 8, col: RC }), M([0, .66, .03]));
      // Rückenmodul: flacher Akku mit Kühllamellen
      s.add(block({ w: .34, h: .32, d: .14, tw: .9, col: FR, c: .025 }), M([0, .44, -.22]));
      s.add(block({ w: .26, h: .22, d: .03, col: H, c: .01 }), M([0, .46, -.3]));
      if (DETAIL) { for (let i = 0; i < 5; i++) s.add(block({ w: .014, h: .16, d: .05, col: RC, c: .003 }), M([-.08 + i * .04, .46, -.325])); cable(s, [[.12, .58, -.24], [.22, .62, -.14], [.26, .56, -.02]], .016, PAL.ink); }
      if (F.fins) for (const x of [-1, 1]) s.add(block({ w: .02, h: .26, d: .15, oz: -.08, col: H, c: .008 }), M([x * .12, .55, -.32], [-.5, 0, x * .2]));
      for (const x of [-1, 1]) { s.add(block({ w: .16, h: .06, d: .22, tw: .8, col: x > 0 ? A : H, c: .015 }), M([x * .3, .6, 0], [0, 0, -x * .25])); }
    }
    ctx.mount(torso, 'hands', [-.05, .3, .22], [0, 0, 0], { plate: false });
    // Kopf mit Zielsensor (Typ-Aufbau)
    const head = seg('head', torso, [0, .68, .03]);
    { const s = head.soup;
      s.add(block({ w: .2, h: .16, d: .22, tw: .85, td: .9, col: H, c: .025 }), M([0, .08, 0]));
      s.add(block({ w: .16, h: .05, d: .03, col: RC, c: .006 }), M([0, .08, .11]));
      s.add(glow(block({ w: .11, h: .016, d: .012, col: PAL.light, c: .003, lines: false })), M([0, .08, .124]));
      s.add(block({ w: .04, h: .05, d: .2, td: .6, col: A, c: .01 }), M([0, .18, -.01]));
      s.add(block({ w: .08, h: .06, d: .1, col: FR, c: .012 }), M([-.13, .1, .02]));
      s.add(prism({ r: .06, h: .28, n: 10, col: FR, c: .008 }), M([-.19, .12, .1], XZ)); s.add(block({ w: .1, h: .1, d: .14, col: H, c: .012 }), M([-.19, .12, -.04]));
      s.add(prism({ r: .07, h: .04, n: 10, col: RC }), M([-.19, .12, .25], XZ)); s.add(prism({ r: .075, h: .02, n: 10, col: A }), M([-.19, .12, .05], XZ));
      if (DETAIL) { s.add(prism({ r: .006, h: .2, n: 5, col: FR }), M([.08, .26, -.06], [0, 0, -.2])); s.add(glow(block({ w: .02, h: .02, d: .02, col: PAL.light, c: .004, lines: false })), M([.1, .36, -.06])); }
    }
    ctx.glow(head, 'sensor', prism({ r: .055, h: .006, n: 10, col: ctx.Wt }), M([-.19, .12, .272], XZ));
    anchor(head, 'sensor', [-.19, .12, .28]);
    for (const sd of [1, -1]) f10Arm(ctx, sd, { pos: [.32, .52, 0], w: .1, la: .3, lf: .3 });
    ctx.arm.b += .02;
  },
  fireOpts(X) { const st = X.state, p = !!st.lock || !!st.prec; return { perfect: p, double: !!st.lock && !!st.prec }; },
  onAttack(X) { const st = X.state; st.lock = false; st.prec = false; X.uiSync(); },
  ability(X, t) {
    const st = X.state;
    if (t < .02) st.prec = true;
    if (t > .9 && !X.state.abHit.shot) { X.state.abHit.shot = true; const tg = X.target(); if (tg) { X.Z.weapon.fire(X, tg, this.fireOpts(X)); this.onAttack(X); X.state.atk = 0; } }
    return t < 1.7;
  },
  pose(P, X) {
    const st = X.state, k = X.kneel = lerp(X.kneel ?? 0, P.aimK && !st.walk ? 1 : 0, 1 - Math.exp(-X.dt * 7));
    P.hipY -= .3 * k;
    P.leg.L[0] += -1.38 * k; P.leg.L[1] += 1.42 * k; P.leg.L[2] += .05 * k;
    P.leg.R[0] += .25 * k; P.leg.R[1] += 1.5 * k; P.leg.R[2] += -.1 * k;
    P.legZ.L = .06 * k; P.legZ.R = -.08 * k;
    P.torso[0] += .12 * k; P.torso[1] += .25 * k;
    P.head[0] = P.head[0] * (1 - k) + .05 * k; P.head[1] = P.head[1] * (1 - k) - .25 * k;
  },
  update(X) {
    const st = X.state, Z = X.Z, t = X.target(), ch = st.ab >= 0 ? clamp(X.abT / .9) : 0;
    (Z.leds.sensor || []).forEach(l => l.mat.color.copy(st.lock || st.prec ? PAL.ready : PAL.light).lerp(W, ch * (Math.sin(X.T * 30) * .5 + .5) * .5));
    if (t && st.module && X.state.explode < .02 && (st.lock || st.prec || st.auto)) {
      const a = X.world('sensor'), b = X.hitPoint(t);
      X.FX.line([a, b], st.lock || st.prec ? PAL.ready : PAL.danger, st.prec ? 2 + ch * 2 : 1.5, 1, 'aimline');
    }
  },
});
