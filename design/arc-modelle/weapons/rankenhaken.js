
/* Waffenmodul „Rankenhaken“ (Tendril · Warden) – Anbaupunkt: rechter Arm */
WEAPONS.rankenhaken = {
  name: 'Rankenhaken', mountLabel: 'rechter Arm', aim: 'none', speed: 50,
  build(ctx, m) {
    const { H, FR, RC, A, AD, CH } = ctx, mt = m.foreR;
    const g = ctx.seg('vineBase', mt.seg, mt.p, mt.r), s = g.soup;
    // Spule am Unterarm, aufgerollte Ranke, Hakenspitze vorn
    s.add(lathe({ prof: [[.05, -.06], [.075, -.05], [.075, .05], [.05, .06]], n: 12, col: FR, cols: [FR, A, FR] }), M([0, 0, .03], XZ));
    if (DETAIL) for (let i = 0; i < 3; i++) s.add(torus(.077, .09, .016, AD, { n: 12 }), M([0, -.03 + i * .03, .03], [0, 0, 0]));
    s.add(block({ w: .05, h: .26, d: .05, col: FR, c: .008 }), M([0, -.12, .06]));
    for (let i = 0; i < ctx.def.pulse.max; i++) ctx.led(g, 'pulse', [0, -.03 - i * .045, .088], [.022, .028, .006]);
    // Haken: eigenes Segment (fliegt beim Schlag mit der Ranke los)
    const h = ctx.seg('hook', g, [0, -.27, .06]), hs = h.soup;
    hs.add(lathe({ prof: [[0, .04], [.03, .02], [.035, -.04], [0, -.08]], n: 8, col: H, sz: .8 }));
    hs.add(leaf(.16, .07, .02, A, { rib: false }), M([.02, -.08, 0], [0, Math.PI / 2, Math.PI + .6]));
    hs.add(block({ w: .02, h: .1, d: .02, tw: .3, col: CH, c: 0 }), M([-.04, -.1, 0], [0, 0, -.7]));
    ctx.glow(h, 'tip', ball(.022, ctx.Wt, 6), M([0, -.02, .03]));
    ctx.anchor(g, 'vine0', [0, -.24, .06]);
  },
  fire(X, t) { X.whip = { t: 0, tgt: t, out: .2, back: .28 }; },
  update(X, dt) {
    const S = X.Z.S, h = S.hook, W0 = X.whip;
    (X.Z.leds.tip || []).forEach(l => l.mat.color.copy(PAL.sol).lerp(W, .4 + .3 * Math.sin(X.T * 4)));
    if (!h) return;
    if (!W0) { h.obj.visible = true; if (X.hookObj) X.hookObj.visible = false; return; }
    if (!X.hookObj) X.hookObj = X.make(s => { s.add(lathe({ prof: [[0, .04], [.03, .02], [.035, -.04], [0, -.08]], n: 8, col: PAL.hullB || PAL.chrome, sz: .8 })); s.add(leaf(.16, .07, .02, PAL.sol, { rib: false }), M([.02, -.08, 0], [0, Math.PI / 2, Math.PI + .6])); });
    W0.t += dt;
    const a = X.world('vine0'), tp = X.hitPoint(W0.tgt);
    const hold = W0.hold ?? 0;
    const k = W0.t < W0.out ? easeOut(W0.t / W0.out) : W0.t < W0.out + hold ? 1 : 1 - easeIn(clamp((W0.t - W0.out - hold) / W0.back));
    const end = a.clone().lerp(tp, k);
    // Ranke: leicht durchhängende Kurve
    const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push(a.clone().lerp(end, u).add(V(0, -Math.sin(u * Math.PI) * .12 * (1 - k * .5), 0))); }
    X.FX.line(pts, PAL.sol, W0.pull ? 5 : 3.5, 1, 'vine');
    h.obj.visible = false; X.hookObj.visible = true; X.hookObj.position.copy(end); X.hookObj.lookAt(a); X.hookObj.rotateX(-Math.PI / 2);
    if (!W0.hit && W0.t >= W0.out) { W0.hit = true; X.hit(W0.tgt, PAL.light, 1); X.FX.sparks(tp, [PAL.sol, PAL.light, PAL.ink], 8, 1); X.shake(.15); }
    if (W0.t > W0.out + hold + W0.back) { X.whip = null; }
  },
};
