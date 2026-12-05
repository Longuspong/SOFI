
/* Waffenmodul „Schnellnagler“ (Rotor · Tempo) – Anbaupunkt: rechte Hand (Einhandmodul) */
WEAPONS.schnellnagler = {
  name: 'Schnellnagler', mountLabel: 'rechte Hand', aim: 'armR', speed: 150,
  build(ctx, m) {
    const { H, FR, RC, A, CH } = ctx, mt = m.handR;
    const g = ctx.seg('nailer', mt.seg, mt.p, mt.r), s = g.soup;
    s.add(block({ w: .05, h: .09, d: .05, col: RC, c: .008 }), M([0, -.05, -.02], [-.25, 0, 0]));
    s.add(block({ w: .07, h: .07, d: .22, tw: .9, col: H, c: .012 }), M([0, .03, .05]));
    s.add(block({ w: .05, h: .03, d: .12, col: A, c: .006 }), M([0, .075, .06]));
    s.add(block({ w: .04, h: .04, d: .08, tw: .7, col: FR, c: .008 }), M([0, .02, .2]));
    s.add(prism({ r: .012, h: .05, n: 6, col: CH }), M([0, .02, .25], XZ));
    // Trommelmagazin seitlich (dreht bei jedem Schuss weiter)
    const d = ctx.seg('drum', g, [-.06, .02, .03]);
    d.soup.add(prism({ r: .07, h: .045, n: 12, col: FR, c: .006, cap: A }), M([0, 0, 0], [0, 0, Math.PI / 2]));
    if (DETAIL) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; d.soup.add(prism({ r: .008, h: .05, n: 5, col: CH }), M([0, Math.cos(a) * .05, Math.sin(a) * .05], [0, 0, Math.PI / 2])); }
    for (let i = 0; i < ctx.def.pulse.max; i++) { const a = i / ctx.def.pulse.max * Math.PI * 2; ctx.led(d, 'pulse', [-.024, Math.cos(a) * .045, Math.sin(a) * .045], [.006, .018, .018], [a, 0, 0]); }
    if (DETAIL) { s.add(stripes(.14, .03, .018, A, PAL.ink), M([.0355, .03, .06], [0, Math.PI / 2, 0])); s.add(sevenSeg('6', .035, PAL.ink), M([.0355, .03, -.04], [0, Math.PI / 2, 0])); }
    ctx.anchor(g, 'muzzle', [0, .02, .28]);
  },
  fire(X, t) {
    const mz = X.world('muzzle');
    X.FX.flash(mz, PAL.light, .05, .06);
    X.FX.bolt(mz, X.hitPoint(t).add(V(rnd(-.05, .05), rnd(-.06, .06), 0)), { col: PAL.chrome, speed: 16, size: .018, len: 3, hit: p => { X.hit(t, PAL.light, .6); X.FX.sparks(p, [PAL.chrome, PAL.light], 3, .8); } });
    X.drumKick = 1;
  },
  update(X, dt) { const d = X.Z.S.drum; if (!d) return; X.drumKick = Math.max(0, (X.drumKick ?? 0) - dt * 10); d.obj.rotation.x -= dt * 2 + X.drumKick * dt * 18; },
};
