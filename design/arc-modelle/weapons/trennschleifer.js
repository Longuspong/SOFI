
/* Waffenmodul „Trennschleifer“ (Kingx · Berserker) – Anbaupunkt: beide Unterarme (paarig) */
WEAPONS.trennschleifer = {
  name: 'Trennschleifer', mountLabel: 'beide Unterarme', aim: 'none', speed: 75,
  build(ctx, m) {
    const { H, FR, RC, A, CH } = ctx;
    for (const [key, sd] of [['foreL', 1], ['foreR', -1]]) {
      const mt = m[key], L = sd > 0 ? 'L' : 'R';
      const g = ctx.seg('grinder' + L, mt.seg, mt.p, mt.r), s = g.soup;
      // Gehäuse am Unterarm: Motor, Schutzhaube, Griffbügel
      s.add(block({ w: .1, h: .2, d: .07, col: FR, c: .012 }), M([0, -.02, .035]));
      s.add(prism({ r: .055, h: .08, n: 10, col: H, c: .01, cap: RC }), M([0, -.17, .07], XZ));
      if (DETAIL) for (let i = 0; i < 3; i++) s.add(prism({ r: .058, h: .008, n: 10, col: RC }), M([0, -.17, .04 + i * .022], XZ));
      s.add(block({ w: .32, h: .17, d: .035, tw: .7, col: A, c: .01 }), M([0, -.06, .125]));
      if (DETAIL) { s.add(stripes(.26, .05, .03, A, PAL.ink), M([0, -.05, .1435])); s.add(sevenSeg(sd > 0 ? '5' : '9', .05, PAL.ink), M([.1, -.1, .1435])); }
      if (DETAIL) cable(s, [[0, .07, .05], [.04, .02, .1], [0, -.1, .11]], .012, PAL.ink);
      for (let i = 0; i < (sd < 0 ? ctx.def.pulse.max : 0); i++) ctx.led(g, 'pulse', [-.1 + i * .05, -.12, .145], [.03, .025, .008]);
      // Scheibe (dreht sich): Nabe, Blatt, Zähne
      const d = ctx.seg('disc' + L, g, [0, -.17, .105]);
      d.soup.add(prism({ r: .2, h: .012, n: 18, col: CH, c: .002 }), M([0, 0, 0], XZ));
      d.soup.add(prism({ r: .05, h: .03, n: 8, col: RC, c: .004 }), M([0, 0, 0], XZ));
      if (DETAIL) {
        for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; d.soup.add(block({ w: .03, h: .03, d: .016, tw: .3, col: FR, c: 0 }), M([Math.cos(a) * .205, Math.sin(a) * .205, 0], [0, 0, a - Math.PI / 2])); }
        for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; d.soup.add(decal([[[[-.012, .06], [.012, .06], [.012, .15], [-.012, .15]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]), PAL.ink]], .0065)); }
      }
      ctx.anchor(d, 'edge' + L, [0, -.2, 0]);
    }
  },
  fire(X, t) {
    X.swing = X.swing === 'L' ? 'R' : 'L'; X.swingHit = false;
  },
  update(X, dt) {
    const S = X.Z.S, st = X.state;
    X.discSpin = lerp(X.discSpin ?? 6, (st.auto ? 26 : 6) * (X.speed > 1 ? 2.2 : 1), 1 - Math.exp(-dt * 3));
    for (const L of ['L', 'R']) if (S['disc' + L]) S['disc' + L].obj.rotation.z -= dt * X.discSpin * (L === 'L' ? 1 : -1);
    const t = X.target();
    if (t && X.swing && !X.swingHit && st.atk > .2) {
      X.swingHit = true;
      const p = X.world('edge' + X.swing);
      X.hit(t, PAL.light, 1); X.FX.sparks(p, [PAL.electro, PAL.light, PAL.fire], 16, 1.6); X.shake(.25);
    }
    if (st.auto && st.module && t && Math.random() < dt * (X.speed > 1 ? 30 : 8)) X.FX.sparks(X.world('edge' + (Math.random() < .5 ? 'L' : 'R')), [PAL.electro, PAL.light], 1, .9);
  },
};
