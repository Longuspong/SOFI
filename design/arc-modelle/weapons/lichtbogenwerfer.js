
/* Waffenmodul „Lichtbogenwerfer“ (Flare · Conduit) – Anbaupunkt: rechte Hand (Einhandmodul) */
WEAPONS.lichtbogenwerfer = {
  name: 'Lichtbogenwerfer', mountLabel: 'rechte Hand', aim: 'armR', speed: 60,
  build(ctx, m) {
    const { H, FR, RC, A, AD, CH } = ctx, mt = m.handR;
    const g = ctx.seg('emitter', mt.seg, mt.p, mt.r), s = g.soup;
    // Griff, schlanker Körper, Spule (Timepuls-Segmente), Emitterspitze mit zwei Elektroden
    s.add(block({ w: .045, h: .09, d: .05, col: RC, c: .008 }), M([0, -.05, -.02], [-.25, 0, 0]));
    s.add(lathe({ prof: [[.035, -.08], [.05, -.04], [.05, .1], [.035, .14]], n: 10, col: H, cols: [FR, H, FR] }), M([0, .02, .03], XZ));
    s.add(lathe({ prof: [[.055, 0], [.075, .01], [.075, .07], [.055, .08]], n: 14, col: FR, cols: [FR, AD, FR] }), M([0, .02, .02], XZ));
    for (let i = 0; i < ctx.def.pulse.max; i++) { const a = (i / ctx.def.pulse.max) * Math.PI * 2; ctx.led(g, 'pulse', [Math.cos(a) * .077, .02 + Math.sin(a) * .077, .06], [.014, .014, .05], [0, 0, a]); }
    for (const x of [-1, 1]) s.add(block({ w: .012, h: .012, d: .09, tw: .4, col: CH, c: 0 }), M([x * .025, .02, .2], [0, x * .15, 0]));
    ctx.glow(g, 'core', ball(.022, ctx.Wt, 6), M([0, .02, .175]));
    ctx.anchor(g, 'muzzle', [0, .02, .23]);
  },
  fire(X, t) {
    const mz = X.world('muzzle'), hp = X.hitPoint(t);
    X.FX.zap(mz, hp, PAL.electro, 3, .12, .08, 6);
    X.FX.flash(mz, PAL.electro, .07, .1);
    X.FX.bolt(mz, hp, { col: PAL.electro, speed: 14, size: .03, len: 1.6, hit: p => { X.hit(t, PAL.electro, .8); X.FX.sparks(p, [PAL.electro, PAL.light], 5, 1); } });
  },
  update(X) { (X.Z.leds.core || []).forEach(l => l.mat.color.copy(PAL.electro).lerp(W, .3 + .4 * Math.abs(Math.sin(X.T * 9)))); },
};
