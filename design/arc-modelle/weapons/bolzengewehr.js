
/* Waffenmodul „Bolzengewehr“ (Kaliber · Sniper) – Anbaupunkt: beide Hände */
WEAPONS.bolzengewehr = {
  name: 'Bolzengewehr', mountLabel: 'beide Hände', aim: 'hands2', root: 'rifle', speed: 30, recoil: .06,
  build(ctx, m) {
    const { H, FR, RC, A, CH } = ctx, mt = m.hands;
    const g = ctx.seg('rifle', mt.seg, mt.p, mt.r), s = g.soup;
    s.add(block({ w: .06, h: .1, d: .2, tw: 1, col: FR, c: .012 }), M([0, -.02, -.3], [.08, 0, 0]));
    s.add(block({ w: .065, h: .13, d: .035, col: RC, c: .01 }), M([0, -.03, -.41]));
    if (DETAIL) s.add(block({ w: .03, h: .05, d: .14, col: RC, c: .006 }), M([0, .045, -.29]));
    s.add(block({ w: .075, h: .095, d: .28, col: H, c: .016 }), M([0, 0, -.04]));
    s.add(block({ w: .05, h: .02, d: .3, col: FR, c: .006 }), M([0, .056, -.03]));
    // Zielfernrohr
    s.add(prism({ r: .028, h: .22, n: 8, col: FR, c: .006 }), M([0, .095, .0], XZ));
    s.add(prism({ r: .036, h: .04, n: 8, col: RC, c: .006 }), M([0, .095, .12], XZ));
    s.add(glow(prism({ r: .03, h: .006, n: 8, col: PAL.light })), M([0, .095, .142], XZ));
    for (const z of [-.06, .06]) s.add(block({ w: .02, h: .03, d: .02, col: RC, c: .004 }), M([0, .072, z]));
    // Lauf mit Hitzemantel und Mündungsbremse
    s.add(prism({ r: .032, h: .22, n: 8, col: FR, c: .006 }), M([0, .0, .2], XZ));
    if (DETAIL) for (let i = 0; i < 4; i++) s.add(block({ w: .068, h: .012, d: .026, col: RC, c: 0, lines: false }), M([0, .02, .13 + i * .045]));
    s.add(prism({ r: .016, h: .42, n: 6, col: CH }), M([0, .0, .52], XZ));
    s.add(block({ w: .055, h: .045, d: .085, col: RC, c: .008 }), M([0, 0, .76]));
    if (DETAIL) for (const x of [-1, 1]) s.add(block({ w: .004, h: .03, d: .05, col: PAL.ink, c: 0, lines: false }), M([x * .0285, 0, .76]));
    // Zweibein (eingeklappt), Magazin, Griffe
    for (const x of [-1, 1]) s.add(prism({ r: .007, h: .26, n: 5, col: RC }), M([x * .02, -.035, .42], XZ));
    s.add(block({ w: .05, h: .1, d: .07, tw: .9, col: RC, c: .01 }), M([0, -.09, .02], [-.12, 0, 0]));
    if (DETAIL) s.add(stripes(.065, .025, .015, A, PAL.ink), M([0, -.1, .057], [-.12, 0, 0]));
    s.add(block({ w: .045, h: .11, d: .045, col: RC, c: .008 }), M([0, -.09, -.12], [-.35, 0, 0]));
    s.add(block({ w: .04, h: .07, d: .04, col: FR, c: .006 }), M([0, -.07, .19], [.1, 0, 0]));
    // Fraktion: Streifen und Nummer am Gehäuse
    if (DETAIL) { s.add(stripes(.18, .03, .018, A, PAL.ink), M([.0385, -.025, -.04], [0, Math.PI / 2, 0])); s.add(sevenSeg('07', .03, PAL.ink), M([-.0385, .01, -.06], [0, -Math.PI / 2, 0])); }
    else s.add(block({ w: .078, h: .03, d: .18, col: A, c: 0 }), M([0, -.025, -.04]));
    for (let i = 0; i < ctx.def.pulse.max; i++) ctx.led(g, 'pulse', [.0395, .022, -.12 + i * .045], [.006, .02, .032]);
    ctx.anchor(g, 'gripR', [0, -.15, -.13]); ctx.anchor(g, 'gripL', [0, -.11, .19]);
    ctx.anchor(g, 'muzzle', [0, 0, .81]);
  },
  fire(X, t, o = {}) {
    const mz = X.world('muzzle'), hp = X.hitPoint(t), big = o.perfect;
    X.FX.flash(mz, PAL.light, big ? .16 : .1, .1); X.FX.flash(mz, PAL.electro, big ? .1 : .06, .08);
    X.FX.puff(mz, V(0, .3, 0), .6);
    X.FX.bolt(mz, hp, { col: big ? PAL.ready : PAL.light, speed: 26, size: .025, len: 6, hit: p => {
      X.hit(t, big ? PAL.ready : PAL.light, 1); X.FX.sparks(p, big ? [PAL.ready, PAL.light, PAL.ink] : [PAL.light, PAL.ink], big ? 18 : 8, big ? 1.8 : 1.1);
      if (big) { X.FX.flash(p, PAL.ready, .22 * (o.double ? 1.5 : 1), .2); X.FX.wave(V(p.x, 0, p.z), PAL.ready, o.double ? 1.1 : .8, .5); X.flash = .35; }
    } });
    X.FX.sparks(X.world('gripR').add(V(.05, .05, 0)), [PAL.chrome], 1, .8, 1.2);
    X.shake(big ? .6 : .25);
  },
};
