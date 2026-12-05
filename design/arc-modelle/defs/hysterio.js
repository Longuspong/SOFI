
// @name Hysterio
// @sub Factory 10 · Lancer · interaktives Referenzmodell
// @weapons schneidlaser
/* ARC – Hysterio (Factory 10 · Lancer · DPS): hoch und schmal, Kühlrippen am Rücken, Laserkopf auf der Schulter */
startArc({
  name: 'Hysterio', code: 'F10-08', faction: 'f10', type: 'Lancer', klass: 'DPS', weapon: 'schneidlaser',
  abilityName: 'Dauerschnitt',
  pulse: { kind: 'time', max: 8, start: 3 },
  targets: [{ kind: 'enemy', x: .15, z: 2.0 }, { kind: 'enemy', x: .3, z: 2.9 }, { kind: 'enemy', x: .45, z: 3.8 }, { kind: 'enemy', x: .6, z: 4.7 }],
  view: { at: [0, .9, 1.4], span: 4.6 },
  note: 'Bündelung: jeder weitere Gegner in der Linie verstärkt jeden Treffer um 10 % (höchstens +40 %). Vor dem Schuss glüht die Linie am Boden auf. Abstände verkürzt (Reichweite 6).',
  states: [{ key: 'line', label: 'Gegner in Linie', min: 1, max: 4, step: 1, value: 3, thumb: 'element-fire', fmt: v => `${v} · Bündelung +${Math.min(40, (v - 1) * 10)} %` }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, F } = ctx;
    const hips = seg('hips', null, [0, 1, 0]);
    { const s = hips.soup;
      s.add(block({ w: .34, h: .15, d: .24, tw: 1.06, col: FR, c: .025 }));
      s.add(block({ w: .2, h: .2, d: .045, tw: 1.4, col: H, c: .014 }), M([0, -.12, .14], [.15, 0, Math.PI]));
      if (DETAIL) s.add(stripes(.16, .035, .022, A, PAL.ink), M([0, -.18, .155], [.15, 0, 0]));
      for (const x of [-1, 1]) { s.add(prism({ r: .07, h: .08, n: 10, col: RC, c: .012 }), M([x * .18, -.03, 0], [0, 0, Math.PI / 2])); s.add(block({ w: .035, h: .22, d: .18, col: H, c: .01 }), M([x * .225, -.1, 0], [0, 0, x * .12])); }
    }
    for (const sd of [1, -1]) f10Leg(ctx, sd, { x: .18, w: .115, lt: .48, ls: .5, foot: [.17, .28], num: sd > 0 ? '08' : null });
    const torso = seg('torso', hips, [0, .08, 0]);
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
        s.add(block({ w: .022, h: .5 - Math.abs(i - 2) * .06, d: .16, td: .7, oz: -.02, col: i === 2 ? A : H, c: .006 }), M([x, .6, -.3]));
      }
      if (F.fins) for (const x of [-1, 1]) s.add(block({ w: .02, h: .3, d: .16, oz: -.1, col: H, c: .006 }), M([x * .2, .66, -.26], [-.5, 0, x * .3]));
      if (DETAIL) { cable(s, [[.1, .76, -.2], [.18, .82, -.1], [.2, .78, .02]], .016, PAL.ink); cable(s, [[-.1, .4, -.22], [-.2, .34, -.1], [-.17, .24, .05]], .014, FR); }
      s.add(block({ w: .14, h: .05, d: .2, tw: .8, col: H, c: .012 }), M([.27, .74, 0], [0, 0, -.25]));
      s.add(block({ w: .16, h: .06, d: .22, col: FR, c: .012 }), M([-.26, .76, 0]));
    }
    for (let i = 0; i < 5; i++) ctx.glow(torso, 'fin', block({ w: .026, h: .3 - Math.abs(i - 2) * .05, d: .012, col: ctx.Wt, c: 0, lines: false }), M([-.12 + i * .06, .6, -.385]));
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
    if (!X.laser || !X.laser.sustain) X.laser = { t: .0, dur: 3.4, sustain: true, w: .045 };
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
});
