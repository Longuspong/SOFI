
/* Waffenmodul „Photonenpistole“ (Chlora · Medic) – Anbaupunkt: rechte Hand (Einhandmodul) */
WEAPONS.photonenpistole = {
  name: 'Photonenpistole', mountLabel: 'rechte Hand', aim: 'armR', speed: 100,
  build(ctx, m) {
    const { H, FR, RC, A, AD } = ctx, mt = m.handR;
    const g = ctx.seg('pistol', mt.seg, mt.p, mt.r), s = g.soup;
    // kleine, runde Pistole; Lichtkristall in einer Fassung oben, Puls-Segmente an der Seite
    s.add(block({ w: .045, h: .08, d: .05, col: RC, c: .008 }), M([0, -.05, -.02], [-.25, 0, 0]));
    s.add(lathe({ prof: [[.03, -.07], [.045, -.04], [.045, .08], [.03, .11], [.02, .13]], n: 10, col: H, cols: [FR, H, H, A] }), M([0, .025, .03], XZ));
    s.add(torus(.035, .05, .02, A, { n: 10 }), M([0, .025, .14], XZ));
    s.add(lathe({ prof: [[.02, 0], [.035, .01], [.03, .025]], n: 8, col: FR }), M([0, .07, .01]));
    ctx.glow(g, 'crystal', ball(.024, ctx.Wt, 5), M([0, .105, .01], [0, 0, 0], [.8, 1.5, .8]));
    for (let i = 0; i < ctx.def.pulse.max; i++) ctx.led(g, 'pulse', [-.046, .025, -.03 + i * .028], [.006, .016, .018]);
    ctx.anchor(g, 'muzzle', [0, .025, .17]);
  },
  fire(X, t) {
    const mz = X.world('muzzle');
    X.FX.flash(mz, PAL.light, .06, .08);
    X.FX.bolt(mz, X.hitPoint(t), { col: PAL.light, speed: 13, size: .028, len: 2, hit: p => { X.hit(t, PAL.light, .7); X.FX.sparks(p, [PAL.light, PAL.sol], 5, .9); } });
    X.crystalKick = 1;
  },
  update(X, dt) { X.crystalKick = Math.max(0, (X.crystalKick ?? 0) - dt * 5); (X.Z.leds.crystal || []).forEach(l => l.mat.color.copy(PAL.sol).lerp(PAL.light, .4 + .6 * X.crystalKick)); },
};
