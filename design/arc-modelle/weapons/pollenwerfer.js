
/* Waffenmodul „Pollenwerfer“ (Bloom · Pulsar) – Anbaupunkt: rechte Hand (Einhandmodul) */
WEAPONS.pollenwerfer = {
  name: 'Pollenwerfer', mountLabel: 'rechte Hand', aim: 'armR', speed: 120,
  build(ctx, m) {
    const { H, FR, RC, A, AD } = ctx, mt = m.handR;
    const g = ctx.seg('launcher', mt.seg, mt.p, mt.r), s = g.soup;
    // kurzer, bauchiger Werfer; Kapselmagazin oben (6 Kapseln = Attackpuls-Segmente)
    s.add(block({ w: .045, h: .08, d: .05, col: RC, c: .008 }), M([0, -.05, -.02], [-.25, 0, 0]));
    s.add(lathe({ prof: [[.03, -.08], [.055, -.05], [.06, .03], [.045, .09], [.04, .12]], n: 12, col: H, cols: [FR, H, A, FR] }), M([0, .03, .03], XZ));
    s.add(lathe({ prof: [[.03, 0], [.05, .01], [.05, .03], [.035, .04]], n: 10, col: FR }), M([0, .03, .15], XZ));
    s.add(block({ w: .05, h: .025, d: .17, col: FR, c: .006 }), M([0, .095, .02]));
    for (let i = 0; i < ctx.def.pulse.max; i++) { const z = -.06 + i * .028; s.add(ball(.013, RC, 6), M([0, .112, z])); ctx.led(g, 'pulse', [0, .118, z], [.018, .012, .018]); }
    ctx.anchor(g, 'muzzle', [0, .03, .2]);
  },
  fire(X, t) {
    const mz = X.world('muzzle');
    X.FX.puff(mz, V(0, .3, 0), .5);
    X.FX.bolt(mz, X.hitPoint(t), { col: PAL.boost, speed: 7, size: .045, len: 1, arc: .55, hit: p => { X.hit(t, PAL.boost, .7); X.FX.sparks(p, [PAL.boost, PAL.sol, PAL.light], 7, .8); X.FX.motes(p, PAL.boost, 3, .2, .4); } });
  },
};
