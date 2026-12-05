
/* Waffenmodul „Schneidlaser“ (Hysterio · Lancer) – Anbaupunkt: Schulter (Schultermodul) */
WEAPONS.schneidlaser = {
  name: 'Schneidlaser', mountLabel: 'rechte Schulter', aim: 'shoulder', root: 'laserYoke', speed: 50, recoil: .02,
  build(ctx, m) {
    const { H, FR, RC, A, CH } = ctx, mt = m.shoulder;
    // Drehkranz + Gabel (zielt), Laserkopf mit Linse und Kühlrippen
    const y = ctx.seg('laserYoke', mt.seg, mt.p, mt.r), s = y.soup;
    s.add(prism({ r: .09, h: .05, n: 10, col: FR, c: .008 }), M([0, -.05, 0]));
    for (const x of [-1, 1]) s.add(block({ w: .025, h: .12, d: .08, col: FR, c: .006 }), M([x * .085, .01, 0]));
    s.add(prism({ r: .03, h: .2, n: 8, col: RC }), M([0, .04, 0], [0, 0, Math.PI / 2]));
    s.add(block({ w: .13, h: .11, d: .3, tw: .9, col: A, c: .014 }), M([0, .06, .04]));
    s.add(block({ w: .1, h: .03, d: .24, col: FR, c: .006 }), M([0, .125, .02]));
    if (DETAIL) { s.add(stripes(.24, .04, .024, A, PAL.ink), M([.0655, .05, .04], [0, Math.PI / 2, 0])); s.add(sevenSeg('8', .05, PAL.ink), M([-.0655, .06, .08], [0, -Math.PI / 2, 0])); for (let i = 0; i < 5; i++) s.add(block({ w: .14, h: .008, d: .02, col: RC, c: 0 }), M([0, .02, -.06 + i * .03])); }
    s.add(prism({ r: .045, r2: .038, h: .14, n: 8, col: FR, c: .006 }), M([0, .06, .25], XZ));
    s.add(prism({ r: .058, h: .03, n: 10, col: RC, c: .004 }), M([0, .06, .33], XZ));
    s.add(block({ w: .08, h: .08, d: .08, col: FR, c: .012 }), M([0, .06, -.15]));
    if (DETAIL) cable(s, [[0, .03, -.19], [.05, -.03, -.22], [.06, -.08, -.14]], .014, PAL.ink);
    ctx.glow(y, 'lens', prism({ r: .042, h: .008, n: 10, col: ctx.Wt }), M([0, .06, .347], XZ));
    for (let i = 0; i < ctx.def.pulse.max; i++) ctx.led(y, 'pulse', [-.0655, .1, -.08 + i * .025], [.006, .018, .018]);
    ctx.anchor(y, 'muzzle', [0, .06, .36]);
  },
  // Normaler Schuss: Aufbau 0,4 s (Linie am Boden glüht), dann Strahl durch alle Gegner in der Linie
  fire(X) { X.laser = { t: 0, dur: .55, tick: 0, w: .022 }; },
  update(X, dt) {
    const L = X.laser, lens = X.Z.leds.lens || [];
    const lit = L ? clamp(L.t / .4) : 0;
    lens.forEach(l => l.mat.color.copy(PAL.chrome).lerp(PAL.fire, lit).lerp(W, lit * (Math.sin(X.T * 40) * .5 + .5) * .3));
    if (!L) return;
    L.t += dt;
    const mz = X.world('muzzle'), t0 = X.target(); if (!t0) { X.laser = null; return; }
    const vis = X.targets.filter(t => t.kind === 'enemy' && t.g.visible), far = vis[vis.length - 1] || t0;
    const dir = X.hitPoint(far).sub(mz).normalize(), end = mz.clone().addScaledVector(dir, 6.5);
    const g0 = V(mz.x, .02, mz.z), g1 = V(end.x, .02, end.z);
    if (L.t < .4 || L.sustain) X.FX.line([g0, g0.clone().lerp(g1, L.sustain ? 1 : easeOut(L.t / .4))], PAL.fire, 3 + (L.sustain ? 3 : 0), 1, 'groundline');
    if (L.t >= .4) {
      X.FX.beam(0, mz, end, L.w * (1 + .2 * Math.sin(X.T * 50)), PAL.fire, PAL.light);
      const every = L.sustain ? .5 : 99;
      if (!L.fired || (L.t - L.fired) >= every) {
        L.fired = L.t;
        X.targets.filter(t => t.kind === 'enemy' && t.g.visible).forEach((t, i) => { X.hit(t, PAL.fire, 1); X.FX.sparks(X.hitPoint(t), [PAL.fire, PAL.electro, PAL.light], L.sustain ? 7 : 10, 1.2); });
        X.flash = L.sustain ? .15 : .25; X.shake(.2);
      }
    }
    if (L.t > L.dur) X.laser = null;
  },
};
