
/* Waffenmodul „Nietpistole“ (Trombus · Shielder) – Anbaupunkt: rechte Hand (Einhandmodul) */
WEAPONS.nietpistole = {
  name: 'Nietpistole', mountLabel: 'rechte Hand', aim: 'armR', speed: 100,
  build(ctx, m) {
    const { H, FR, RC, A, CH } = ctx, mt = m.handR;
    const g = ctx.seg('pistol', mt.seg, mt.p, mt.r), s = g.soup;
    // kurz und klobig: Griff in der Hand, Gehäuse, Nietmagazin oben, kurzer Lauf
    s.add(block({ w: .06, h: .1, d: .06, col: RC, c: .01 }), M([0, -.06, -.02], [-.2, 0, 0]));
    s.add(block({ w: .1, h: .1, d: .2, tw: .92, col: A, c: .018 }), M([0, .03, .04]));
    s.add(block({ w: .07, h: .05, d: .16, col: FR, c: .01 }), M([0, .1, .03]));
    if (DETAIL) for (let i = 0; i < 4; i++) s.add(prism({ r: .014, h: .02, n: 6, col: CH }), M([0, .135, -.03 + i * .035]));
    s.add(prism({ r: .03, h: .1, n: 8, col: FR, c: .006 }), M([0, .02, .18], XZ));
    s.add(prism({ r: .038, h: .025, n: 8, col: RC }), M([0, .02, .23], XZ));
    if (DETAIL) { s.add(stripes(.16, .04, .024, A, PAL.ink), M([.0505, .02, .04], [0, Math.PI / 2, 0])); s.add(sevenSeg('2', .04, PAL.ink), M([-.0505, .03, .06], [0, -Math.PI / 2, 0])); bolt(s, [.0505, .06, -.03], [0, 0, Math.PI / 2], .015); }
    for (let i = 0; i < 5; i++) ctx.led(g, 'pulse', [-.0505, .065, -.035 + i * .028], [.006, .016, .02]);
    ctx.anchor(g, 'muzzle', [0, .02, .25]);
  },
  fire(X, t) {
    const mz = X.world('muzzle');
    X.FX.flash(mz, PAL.light, .07, .08);
    X.FX.bolt(mz, X.hitPoint(t), { col: PAL.chrome, speed: 12, size: .03, len: 2.2, hit: p => { X.hit(t, PAL.light, .8); X.FX.sparks(p, [PAL.chrome, PAL.light, PAL.ink], 6, 1); } });
    X.shake(.1);
  },
};
