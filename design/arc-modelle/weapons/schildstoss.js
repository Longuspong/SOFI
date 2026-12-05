
/* Waffenmodul „Schildstoß“ (Baobab · Bastion) – Anbaupunkt: linker Arm */
WEAPONS.schildstoss = {
  name: 'Schildstoß', mountLabel: 'linker Arm', aim: 'none', speed: 40,
  build(ctx, m) {
    const { H, FR, RC, A, AD } = ctx, mt = m.foreL;
    const g = ctx.seg('shield', mt.seg, mt.p, mt.r), s = g.soup;
    // Schildplatte in Blattform, Rand in Fraktionsfarbe, Emitter in der Mitte
    const P = leafPts(.7, .46, DETAIL ? 7 : 4, .18).map(([x, y]) => [x, y - .4]);
    s.add(slab(P, .04, { col: H, back: FR, c: .008 }), M([0, 0, .04], [0, 0, Math.PI]));
    s.add(slab(P.map(([x, y]) => [x * 1.08, y * 1.04 - .005]), .02, { col: A, c: .004 }), M([0, 0, .015], [0, 0, Math.PI]));
    if (DETAIL) for (const a of [-.9, -.45, .45, .9]) s.add(block({ w: .012, h: .2, d: .012, col: AD, c: 0 }), M([Math.sin(a) * .12, -.06 + Math.cos(a) * .12, .062], [0, 0, -a]));
    s.add(lathe({ prof: [[.06, 0], [.085, .01], [.085, .03], [.06, .04]], n: 12, col: FR, cols: [FR, FR, A] }), M([0, -.06, .055], XZ));
    s.add(block({ w: .1, h: .14, d: .05, col: FR, c: .01 }), M([0, .02, 0]));
    ctx.glow(g, 'emitter', lathe({ prof: [[0, 0], [.055, .005], [.06, .015], [0, .028]], n: 12, col: ctx.Wt, lines: false }), M([0, -.06, .085], XZ));
    ctx.glow(g, 'plate', decal([[P.map(([x, y]) => [x * .82, y * .82 - .01]).map(([x, y]) => [-x, -y]), ctx.Wt]], .0625));
    // Timepuls: 9 Segmente am Rand
    for (let i = 0; i < ctx.def.pulse.max; i++) { const k = (i + .5) / ctx.def.pulse.max, a = -1.1 + k * 2.2; ctx.led(g, 'pulse', [Math.sin(a) * .19, -.06 - Math.cos(a) * .19 * 1.25, .062], [.03, .018, .008], [0, 0, -a]); }
    ctx.anchor(g, 'bash', [0, -.08, .2]);
  },
  fire(X) { X.bashHit = false; },
  update(X, dt) {
    const st = X.state, t = X.target(), Z = X.Z;
    const fl = Math.max(0, 1 - st.atk / .35);
    (Z.leds.plate || []).forEach(l => { l.o.visible = fl > 0 && st.auto; l.mat.color.copy(PAL.light).lerp(PAL.electro, 1 - fl); });
    (Z.leds.emitter || []).forEach(l => l.mat.color.copy(PAL.electro).lerp(W, .3 + .3 * Math.sin(X.T * 3)).lerp(PAL.light, fl));
    if (t && st.auto && !X.bashHit && st.atk > .16 && st.atk < .5) { X.bashHit = true; const p = X.world('bash'); X.hit(t, PAL.electro, 1); X.FX.flash(p, PAL.light, .14, .14); X.FX.sparks(p, [PAL.electro, PAL.light], 10, 1.2); X.FX.wave(t.g.position, PAL.electro, .6, .4); X.shake(.35); }
  },
};
