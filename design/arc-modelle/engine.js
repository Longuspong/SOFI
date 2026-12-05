
/* ============================================================
   Engine: Körper + Waffenmodul + Zustände für jede ARC-Vorschau
   Ein ARC = Typ (Körper, Typ-Aufbau, Anbaupunkt) + Fraktion + Battleframe + Waffenmodul.
   Die Waffe ist ein eigenes Modul (WEAPONS), das am Anbaupunkt des Körpers sitzt.
   Varianten tauschen nur das Modul; Körper und Anbaupunkt bleiben.
   ============================================================ */
const FACTION = {
  f10: { accent: PAL.f10, name: 'Factory 10' },
  sol: { accent: PAL.sol, name: 'Solaris' },
};
const FRAME_DEF = {
  heavy: { key: 'heavy', hull: PAL.steel, scale: [1.1, 1.1, 1.1], gloss: 0, phase: 0, extra: true },
  balanced: { key: 'balanced', hull: PAL.alloy, scale: [1, 1, 1], gloss: 1, phase: 0 },
  assault: { key: 'assault', hull: PAL.phase, scale: [.88, 1.02, .9], gloss: .6, phase: 1, fins: true },
};
/* Stilfassung 2 [ENTWURF]: Grundfarbe je Fraktion (Battleframe bestimmt Größe und Oberfläche),
   Größe je Klasse über def.size. Stilfassung 1 bleibt zum Vergleich abrufbar. */
let STYLE_V2 = false;
const HULL_V2 = {
  f10: { heavy: new THREE.Color('#7e8796'), balanced: new THREE.Color('#bcc6d3'), assault: PAL.phase, frame: PAL.frame, recess: PAL.recess },
  // Solaris: Heavy = Stein, Balanced = Holz (lackiert), Assault = Onyx (durchscheinend, gebändert)
  sol: { heavy: new THREE.Color('#aaa494'), balanced: new THREE.Color('#d3a56d'), assault: new THREE.Color('#4f6f60'), frame: new THREE.Color('#55463a'), recess: new THREE.Color('#3a2f27'), mat: { heavy: 1, balanced: 2, assault: 3 } },
};
const PULSE = {
  attack: { label: 'Attack Pulse', col: PAL.light, unit: '' },
  time: { label: 'Time Pulse', col: PAL.time, unit: ' s' },
};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeIn = t => t * t * t;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
const WEAPONS = {}; // Waffenmodule: id → { name, mount, aim, speed, build(ctx, m), fire(ctx, tgt) }

/* ---------- Gliedmaßen-Bausätze ---------- */
// Factory 10: gefaste Blöcke, Rahmen + Panzer + Gelenkprismen, Kolben am Knie
function f10Leg(ctx, sd, o) {
  const { seg, anchor, H, FR, RC, A, F } = ctx, L = sd > 0 ? 'L' : 'R', w = o.w, lt = o.lt, ls = o.ls;
  const th = seg('thigh' + L, ctx.S.hips, [sd * o.x, o.y0 ?? -.04, 0], [-.06, 0, 0]);
  { const s = th.soup;
    s.add(block({ w, h: lt, d: w * 1.05, col: FR, c: .025 }), M([0, -lt * .52, 0]));
    s.add(block({ w: w * 1.32, h: lt * .74, d: w * .42, tw: 1.1, col: H, c: .025 }), M([0, -lt * .48, w * .64], [-.05, 0, 0]));
    s.add(block({ w: w * .32, h: lt * .8, d: w * 1.15, col: H, c: .02 }), M([sd * w * .68, -lt * .5, 0]));
    if (F.extra) s.add(block({ w: w * .22, h: lt * .55, d: w * .9, col: A, c: .015 }), M([sd * w * .9, -lt * .45, 0]));
    if (DETAIL) { s.add(stripes(w * .8, .04, .024, A, PAL.ink), M([0, -lt * .22, w * .855], [-.05, 0, 0])); bolt(s, [sd * w * .85, -lt * .2, w * .4], [0, 0, Math.PI / 2]); bolt(s, [sd * w * .85, -lt * .8, w * .4], [0, 0, Math.PI / 2]); }
    s.add(prism({ r: w * .52, h: w * 1.35, n: 10, col: RC, c: .015 }), M([0, -lt, 0], [0, 0, Math.PI / 2]));
    if (DETAIL) s.add(prism({ r: w * .3, h: w * 1.45, n: 8, col: FR }), M([0, -lt, 0], [0, 0, Math.PI / 2]));
  }
  anchor(th, 'kneeA' + L, [0, -lt * .3, -w * .62]);
  const sh = seg('shin' + L, th, [0, -lt, 0], [.12, 0, 0]);
  { const s = sh.soup;
    s.add(block({ w: w * 1.05, h: ls * .9, d: w, col: FR, c: .025 }), M([0, -ls * .48, -w * .08]));
    s.add(block({ w: w * 1.45, h: ls * .92, d: w * .6, tw: .8, col: H, c: .03 }), M([0, -ls * .48, w * .45], [-.06, 0, 0]));
    s.add(block({ w: w * .95, h: w * .62, d: w * .42, tw: .7, col: A, c: .02 }), M([0, .02, w * .72], [.45, 0, 0]));
    if (F.extra) for (const x of [-1, 1]) s.add(block({ w: w * .24, h: ls * .7, d: w * .9, col: H, c: .015 }), M([x * w * .8, -ls * .45, 0], [0, 0, -x * .06]));
    if (DETAIL && o.num) s.add(sevenSeg(o.num, .06, PAL.ink), M([0, -ls * .45, w * .76], [-.06, 0, 0]));
    if (DETAIL) { bolt(s, [-w * .48, -ls * .82, w * .72], [Math.PI / 2 - .06, 0, 0]); bolt(s, [w * .48, -ls * .82, w * .72], [Math.PI / 2 - .06, 0, 0]); }
    s.add(prism({ r: w * .4, h: w * 1.2, n: 8, col: RC, c: .012 }), M([0, -ls, 0], [0, 0, Math.PI / 2]));
  }
  anchor(sh, 'kneeB' + L, [0, -ls * .6, -w * .62]);
  ctx.pistons.push({ a: 'kneeA' + L, b: 'kneeB' + L, r: w * .15, rr: w * .085, hl: lt * .38 });
  const fw = o.foot?.[0] ?? w * 1.4, fd = o.foot?.[1] ?? w * 2.1;
  const ft = seg('foot' + L, sh, [0, -ls, 0], [-.06, 0, 0]);
  { const s = ft.soup;
    s.add(block({ w: fw, h: .09, d: fd, tw: .86, td: .84, col: FR, c: .025 }), M([0, -.03, fd * .16]));
    s.add(block({ w: fw * .86, h: .045, d: fd * .62, tw: .9, td: .9, col: H, c: .015 }), M([0, .035, fd * .1]));
    for (const x of [-1, 1]) s.add(block({ w: fw * .44, h: .07, d: fd * .34, tw: .9, col: FR, c: .015 }), M([x * fw * .25, -.04, fd * .7], [.12, 0, 0]));
    s.add(block({ w: fw * .66, h: .07, d: fd * .24, col: RC, c: .015 }), M([0, -.04, -fd * .4]));
    if (DETAIL) s.add(block({ w: fw * .7, h: .03, d: fd * .3, col: A, c: .008 }), M([0, .02, fd * .62], [.3, 0, 0]));
  }
  anchor(ft, 'sole' + L, [0, -.075, 0]);
  return { th, sh, ft };
}
function f10Arm(ctx, sd, o) {
  const { seg, anchor, H, FR, RC, A, F } = ctx, L = sd > 0 ? 'L' : 'R', w = o.w, la = o.la, lf = o.lf;
  const arm = seg('arm' + L, ctx.S.torso, o.pos.map((v, i) => i === 0 ? sd * v : v), [o.rx ?? .1, 0, sd * (o.rz ?? .1)]);
  { const s = arm.soup;
    s.add(prism({ r: w * .62, h: w * 1.3, n: 10, col: RC, c: .015 }), M([0, 0, 0], [0, 0, Math.PI / 2]));
    s.add(block({ w: w, h: la * .82, d: w * 1.05, col: FR, c: .025 }), M([0, -la * .5, 0]));
    s.add(block({ w: w * 1.18, h: la * .62, d: w * .42, tw: 1.1, col: H, c: .02 }), M([0, -la * .5, w * .55]));
    s.add(block({ w: w * .34, h: la * .7, d: w, col: H, c: .018 }), M([sd * w * .66, -la * .5, 0]));
    if (DETAIL) bolt(s, [sd * w * .84, -la * .3, 0], [0, 0, Math.PI / 2]);
    s.add(prism({ r: w * .45, h: w * 1.25, n: 8, col: RC, c: .012 }), M([0, -la, 0], [0, 0, Math.PI / 2]));
  }
  anchor(arm, 'armA' + L, [0, -la * .3, -w * .6]);
  const fa = seg('fore' + L, arm, [0, -la, 0], [o.fx ?? -.45, 0, 0]);
  { const s = fa.soup;
    s.add(block({ w: w * .95, h: lf * .85, d: w * .95, col: FR, c: .022 }), M([0, -lf * .48, 0]));
    s.add(block({ w: w * 1.1, h: lf * .7, d: w * .38, tw: .9, col: H, c: .018 }), M([0, -lf * .46, w * .5]));
    if (!o.noPlate) s.add(block({ w: w * .3, h: lf * .8, d: w * 1.15, col: o.plateCol || H, c: .016 }), M([sd * w * .6, -lf * .46, 0]));
    if (F.extra) s.add(block({ w: w * .7, h: lf * .5, d: w * .2, col: A, c: .012 }), M([0, -lf * .4, w * .78]));
    if (DETAIL) s.add(stripes(w * .8, .035, .022, A, PAL.ink), M([0, -lf * .15, w * .695]));
  }
  anchor(fa, 'armB' + L, [0, -lf * .3, -w * .55]);
  ctx.pistons.push({ a: 'armA' + L, b: 'armB' + L, r: w * .14, rr: w * .08, hl: la * .36 });
  const hand = seg('hand' + L, fa, [0, -lf, 0]);
  { const s = hand.soup;
    s.add(block({ w: w * .82, h: w * .7, d: w * .9, col: FR, c: .015 }), M([0, -w * .3, 0]));
    s.add(block({ w: w * .86, h: w * .42, d: w * .5, tw: .8, col: RC, c: .012 }), M([0, -w * .66, w * .25], [.6, 0, 0]));
    s.add(block({ w: w * .26, h: w * .5, d: w * .26, col: RC, c: .008 }), M([-sd * w * .46, -w * .4, w * .3], [.4, 0, -sd * .4]));
  }
  ctx.arm = { a: la, b: lf + w * .55 };
  return { arm, fa, hand };
}
// Solaris: Drehkörper-Schalen, Gelenkkugeln, Blätter, Wurzelfüße
function solLeg(ctx, sd, o) {
  const { seg, anchor, H, FR, RC, A, AD, F } = ctx, L = sd > 0 ? 'L' : 'R', r = o.r, lt = o.lt, ls = o.ls;
  const th = seg('thigh' + L, ctx.S.hips, [sd * o.x, o.y0 ?? -.03, 0], [-.07, 0, sd * .02]);
  { const s = th.soup;
    s.add(lathe({ prof: [[r * .62, -lt * .92], [r * .88, -lt * .7], [r, -lt * .36], [r * .93, -lt * .1], [r * .7, 0]], n: 12, col: H, sz: .94 }));
    s.add(leaf(lt * .75, r * 1.2, .026, H, { rib: false }), M([sd * r * .85, -lt * .1, 0], [0, sd * Math.PI / 2, Math.PI - sd * .06]));
    if (F.extra) s.add(leaf(lt * .66, r * 1.4, .03, H, { rib: AD }), M([0, -lt * .16, r * .9], [-.08, 0, Math.PI]));
    if (DETAIL) for (const y of [-.8, -.22]) s.add(torus(r * .78, r * .92, .016, FR, { n: 12 }), M([0, y * lt, 0]));
    s.add(ball(r * .7, RC, 10), M([0, -lt, 0]));
  }
  anchor(th, 'kneeA' + L, [0, -lt * .33, -r * .85]);
  const sh = seg('shin' + L, th, [0, -lt, 0], [.12, 0, 0]);
  { const s = sh.soup;
    s.add(lathe({ prof: [[r * .5, -ls * .94], [r * .68, -ls * .73], [r * .88, -ls * .3], [r * .8, -ls * .06], [r * .62, 0]], n: 12, col: H, sz: .9 }));
    s.add(leaf(ls * .6, r * 1.25, .03, A, { rib: AD }), M([0, -ls * .36, r * .76], [.12, 0, 0]));
    if (F.extra) for (const x of [-1, 1]) s.add(leaf(ls * .6, r * .9, .02, H, { rib: false }), M([x * r * .78, -ls * .18, 0], [0, x * Math.PI / 2, Math.PI]));
    if (DETAIL) s.add(torus(r * .66, r * .8, .016, FR, { n: 12 }), M([0, -ls * .76, 0]));
    s.add(ball(r * .53, RC, 8), M([0, -ls, 0]));
  }
  anchor(sh, 'kneeB' + L, [0, -ls * .66, -r * .72]);
  ctx.pistons.push({ a: 'kneeA' + L, b: 'kneeB' + L, r: r * .22, rr: r * .12, hl: lt * .28, sol: true });
  const fs = o.foot ?? 1;
  const ft = seg('foot' + L, sh, [0, -ls, 0], [-.05, 0, 0]);
  { const s = ft.soup;
    s.add(lathe({ prof: [[0, -.075], [.11 * fs, -.075], [.12 * fs, -.04], [.09 * fs, 0], [.05 * fs, .02], [0, .025]], n: 12, col: FR, sz: 1.25 }));
    const toes = DETAIL ? [[-.6, .15, .04], [0, .17, .045], [.6, .15, .04], [Math.PI, .1, .04]] : [[-.5, .15, .04], [.5, .15, .04], [Math.PI, .1, .04]];
    for (const [a, len0, w0] of toes) {
      const len = len0 * fs, w = w0 * Math.sqrt(fs);
      const m = new THREE.Matrix4().makeRotationY(a).multiply(M([0, 0, 0], [Math.PI / 2 + .25, 0, 0]));
      m.setPosition(Math.sin(a) * .07 * fs, -.045, Math.cos(a) * .09 * fs);
      s.add(lathe({ prof: DETAIL ? [[0, 0], [w, .015], [w * .85, len * .55], [w * .4, len], [0, len * 1.04]] : [[0, 0], [w, len * .3], [0, len]], n: 8, col: FR, sz: .7 }), m);
    }
    if (DETAIL) s.add(torus(.1 * fs, .125 * fs, .018, A, { n: 12 }), M([0, -.03, 0], [0, 0, 0], [1, 1, 1.25]));
  }
  anchor(ft, 'sole' + L, [0, -.075, 0]);
  return { th, sh, ft };
}
function solArm(ctx, sd, o) {
  const { seg, anchor, H, FR, RC, A, AD, F } = ctx, L = sd > 0 ? 'L' : 'R', r = o.r, la = o.la, lf = o.lf;
  const arm = seg('arm' + L, ctx.S.torso, o.pos.map((v, i) => i === 0 ? sd * v : v), [o.rx ?? .1, 0, sd * (o.rz ?? .12)]);
  { const s = arm.soup;
    s.add(ball(r * 1.05, RC, 10));
    s.add(lathe({ prof: [[r * .7, -la * .92], [r * .95, -la * .68], [r * 1.08, -la * .34], [r * .97, -la * .1], [r * .76, 0]], n: 12, col: H, sz: .95 }));
    if (DETAIL) s.add(torus(r * .92, r * 1.1, .014, FR, { n: 12 }), M([0, -la * .76, 0]));
    s.add(ball(r * .76, RC, 8), M([0, -la, 0]));
  }
  anchor(arm, 'armA' + L, [0, -la * .4, -r * .95]);
  const fa = seg('fore' + L, arm, [0, -la, 0], [o.fx ?? -.45, 0, 0]);
  { const s = fa.soup;
    s.add(lathe({ prof: [[r * .56, -lf * .96], [r * .83, -lf * .77], [r, -lf * .35], [r * .83, -lf * .08], [r * .62, 0]], n: 12, col: H, sz: .9 }));
    if (!o.noLeaf) s.add(leaf(lf * .85, r * 1.25, .02, sd > 0 ? H : A, { rib: AD }), M([sd * r * .7, -lf * .12, 0], [0, sd * Math.PI / 2, Math.PI - sd * .1]));
    if (F.extra) s.add(leaf(lf * .7, r * 1.4, .025, H, { rib: false }), M([0, -lf * .2, r * .7], [-.1, 0, Math.PI]));
    if (DETAIL) s.add(torus(r * .56, r * .76, .018, A, { n: 10 }), M([0, -lf * .92, 0]));
  }
  anchor(fa, 'armB' + L, [0, -lf * .38, -r * .8]);
  ctx.pistons.push({ a: 'armA' + L, b: 'armB' + L, r: r * .28, rr: r * .15, hl: la * .27, sol: true });
  const hand = seg('hand' + L, fa, [0, -lf, 0]);
  { const s = hand.soup;
    s.add(block({ w: r * 1.1, h: r * 1.1, d: r * 1.38, col: FR, c: .015 }), M([0, -r * .48, 0]));
    s.add(block({ w: r * 1.17, h: r * .7, d: r * .83, tw: .8, col: RC, c: .012 }), M([0, -r, r * .48], [.6, 0, 0]));
    s.add(block({ w: r * .4, h: r * .83, d: r * .4, col: RC, c: .006 }), M([-sd * r * .62, -r * .55, r * .55], [.4, 0, -sd * .4]));
  }
  ctx.arm = { a: la, b: lf + r * .85 };
  return { arm, fa, hand };
}

/* ---------- Bauen ---------- */
function buildArc(def, frameKey, lod) {
  DETAIL = lod === 0; LOD1PLUS = STYLE_V2; STATS = { tris: 0, parts: 0 };
  const F0 = FRAME_DEF[frameKey], A = FACTION[def.faction].accent, HV = HULL_V2[def.faction];
  const F = STYLE_V2 ? { ...F0, hull: HV[frameKey], scale: F0.scale.map((v, i) => v * (def.size?.[i] ?? 1)) } : F0;
  const FRc = STYLE_V2 ? HV.frame : PAL.frame, RCc = STYLE_V2 ? HV.recess : PAL.recess;
  MAT_HULL = STYLE_V2 && HV.mat ? F.hull : null; MAT_CODE = STYLE_V2 && HV.mat ? HV.mat[frameKey] : 0;
  const model = new THREE.Group(); model.scale.set(...F.scale);
  const S = {}, anchors = {}, leds = {}, pistons = [], mounts = {};
  const ctx = {
    def, F, A, AD: A.clone().lerp(PAL.ink, .35), H: F.hull, FR: FRc, RC: RCc, CH: PAL.chrome, Wt: new THREE.Color(1, 1, 1),
    model, S, anchors, leds, pistons, mounts, arm: { a: .3, b: .32 },
    seg(name, parent, pos, rot = [0, 0, 0], order) {
      const s = { name, soup: new Soup(), obj: new THREE.Group() };
      if (order) s.obj.rotation.order = order;
      s.obj.position.set(...pos); s.obj.rotation.set(...rot);
      s.base = { p: s.obj.position.clone(), r: s.obj.rotation.clone(), q: s.obj.quaternion.clone() };
      (parent ? parent.obj : model).add(s.obj); S[name] = s; s.weapon = ctx.building === 'weapon'; return s;
    },
    anchor(s, name, p) { const a = new THREE.Object3D(); a.position.set(...p); s.obj.add(a); anchors[name] = a; return a; },
    glow(s, key, shape, m = new THREE.Matrix4()) {
      const soup = new Soup(); soup.add(shape, m);
      const o = new THREE.Group(); s.obj.add(o);
      const mat = new THREE.MeshBasicMaterial({ color: LED_OFF.clone() });
      finalize(soup, o, { mat, shadow: false }); (leds[key] ||= []).push({ mat, o }); return o;
    },
    led(s, key, p, size, rot = [0, 0, 0]) { return ctx.glow(s, key, block({ w: size[0], h: size[1], d: size[2], col: ctx.Wt, c: .004, lines: false }), M(p, rot)); },
    // Anbaupunkt: Adapterplatte (immer da) + Anker für das Waffenmodul
    mount(s, key, p, r = [0, 0, 0], o = {}) {
      mounts[key] = { seg: s, p, r };
      if (o.plate === false) return;
      const m = M(p, r), sz = o.size ?? .09;
      if (def.faction === 'f10') {
        s.soup.add(block({ w: sz * 1.5, h: sz * 1.5, d: .03, col: FRc, c: .008 }), m.clone().multiply(M([0, 0, -.015])));
        s.soup.add(block({ w: sz, h: sz, d: .02, col: A, c: .006 }), m.clone().multiply(M([0, 0, .005])));
        if (DETAIL) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.soup.add(prism({ r: .012, h: .012, n: 6, col: PAL.recess }), m.clone().multiply(M([x * sz * .58, y * sz * .58, .005], [Math.PI / 2, 0, 0])));
      } else {
        s.soup.add(lathe({ prof: [[0, -.015], [sz * .85, -.015], [sz * .85, .01], [sz * .55, .02], [0, .02]], n: 10, col: FRc, cols: [FRc, FRc, A, A] }), m.clone().multiply(M([0, 0, 0], XZ)));
      }
    },
  };
  ctx.building = 'body'; def.build(ctx);
  // Waffenmodul am Anbaupunkt
  const Wp = WEAPONS[def.weapon];
  ctx.building = 'weapon'; Wp.build(ctx, mounts); ctx.building = null;
  for (const k in S) finalize(S[k].soup, S[k].obj);
  MAT_HULL = null; MAT_CODE = 0;
  const pistonGroup = new THREE.Group();
  for (const p of pistons) {
    const g = new THREE.Group(), hs = new Soup(), rs = new Soup();
    hs.add(prism({ r: p.r, h: p.hl, n: 8, col: FRc, c: .005 }), M([0, p.hl / 2, 0]));
    hs.add(prism({ r: p.r * 1.28, h: .018, n: 8, col: p.sol ? A : RCc }), M([0, p.hl, 0]));
    rs.add(prism({ r: p.rr, h: 1, n: 6, col: PAL.chrome }), M([0, .5, 0]));
    const ho = new THREE.Group(), ro = new THREE.Group(); g.add(ho, ro);
    finalize(hs, ho); finalize(rs, ro);
    p.g = g; p.ho = ho; p.ro = ro; pistonGroup.add(g);
  }
  // Becken so setzen, dass die Sohlen auf dem Boden stehen
  model.updateMatrixWorld(true);
  const sole = anchors.soleL ? model.worldToLocal(anchors.soleL.getWorldPosition(V(0, 0, 0))) : V(0, 0, 0);
  S.hips.base.p.y -= sole.y; S.hips.obj.position.y = S.hips.base.p.y;
  return { model, S, anchors, leds, pistons, pistonGroup, frame: F, ctx, weapon: Wp, stats: { ...STATS } };
}

/* ============================================================
   Szene
   ============================================================ */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor(PAL.ground);
renderer.sortObjects = true;
const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 60);
{
  const floor = new THREE.Mesh(new THREE.CircleGeometry(10, 6), new THREE.MeshBasicMaterial({ color: PAL.floor }));
  floor.rotation.x = -Math.PI / 2; floor.rotation.z = Math.PI / 6; floor.renderOrder = -2; scene.add(floor);
  const L = [], R = 1 / Math.sqrt(3);
  for (let q = -8; q <= 8; q++) for (let r = -8; r <= 8; r++) {
    const x = (q + r / 2), z = r * Math.sqrt(3) / 2;
    if (Math.hypot(x, z) > 7.4) continue;
    for (let i = 0; i < 6; i++) { const a0 = i * Math.PI / 3 + Math.PI / 6, a1 = a0 + Math.PI / 3; L.push(x + Math.cos(a0) * R, .001, z + Math.sin(a0) * R, x + Math.cos(a1) * R, .001, z + Math.sin(a1) * R); }
  }
  const lines = new THREE.Mesh(lineGeometry(L), lineMaterial(PAL.floorLine, 1.5)); lines.frustumCulled = false; lines.renderOrder = -1; scene.add(lines);
}
function makeRing(r0, r1, mat, segs = 2) {
  const g = new THREE.Group(), gap = .12, step = Math.PI * 2 / segs;
  for (let k = 0; k < segs; k++) {
    const a0 = k * step + gap, a1 = (k + 1) * step - gap;
    const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40, 1, a0, a1 - a0), mat);
    m.rotation.x = -Math.PI / 2; m.position.y = .006; m.renderOrder = 1; g.add(m);
    const L = [];
    for (const rr of [r0, r1]) for (let i = 0; i < 40; i++) { const a = a0 + (a1 - a0) * i / 40, b = a0 + (a1 - a0) * (i + 1) / 40; L.push(Math.cos(a) * rr, .008, -Math.sin(a) * rr, Math.cos(b) * rr, .008, -Math.sin(b) * rr); }
    for (const a of [a0, a1]) L.push(Math.cos(a) * r0, .008, -Math.sin(a) * r0, Math.cos(a) * r1, .008, -Math.sin(a) * r1);
    const l = new THREE.Mesh(lineGeometry(L), lineMaterial(PAL.ink, 2, mat.transparent ? .9 : 1)); l.frustumCulled = false; l.renderOrder = 2; g.add(l);
    g.userData.lines = (g.userData.lines || []).concat(l);
  }
  return g;
}
const ringMat = new THREE.MeshBasicMaterial({ color: PAL.player });
const ring = makeRing(.62, .8, ringMat); scene.add(ring);

/* Übungsziele (Gegner) und Verbündete: neutrale Pfosten, Ring in Teamfarbe */
const enemyMat = new THREE.MeshBasicMaterial({ color: PAL.enemy }), allyMat = new THREE.MeshBasicMaterial({ color: PAL.player });
function buildDummy(kind) {
  DETAIL = true;
  const g = new THREE.Group(), s = new Soup();
  if (kind === 'enemy') {
    s.add(prism({ r: .26, r2: .22, h: .07, n: 6, col: PAL.recess, c: .012 }), M([0, .035, 0]));
    s.add(prism({ r: .15, r2: .13, h: .36, n: 6, col: PAL.frame, c: .015 }), M([0, .25, 0]));
    s.add(prism({ r: .17, h: .05, n: 6, col: PAL.recess, c: .01 }), M([0, .45, 0]));
    s.add(prism({ r: .15, r2: .1, h: .32, n: 6, col: PAL.steel, c: .015 }), M([0, .64, 0]));
    s.add(prism({ r: .1, r2: .07, h: .06, n: 6, col: PAL.frame, c: .01 }), M([0, .83, 0]));
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; s.add(stripes(.11, .035, .02, PAL.ink, PAL.ground), M([Math.sin(a) * .119, .37, Math.cos(a) * .119], [0, a, 0])); }
  } else {
    s.add(prism({ r: .24, r2: .2, h: .07, n: 8, col: PAL.recess, c: .012 }), M([0, .035, 0]));
    s.add(prism({ r: .12, r2: .11, h: .5, n: 8, col: PAL.frame, c: .015 }), M([0, .32, 0]));
    s.add(lathe({ prof: [[.13, .56], [.16, .62], [.15, .74], [.1, .82], [0, .85]], n: 12, col: PAL.chrome }));
    s.add(torus(.12, .15, .03, PAL.frame, { n: 12 }), M([0, .58, 0]));
  }
  const body = new THREE.Group(); g.add(body); finalize(s, body);
  const gs = new Soup(); gs.add(prism({ r: kind === 'enemy' ? .162 : .165, r2: kind === 'enemy' ? .118 : .158, h: .16, n: kind === 'enemy' ? 6 : 12, col: new THREE.Color(1, 1, 1) }), M([0, .64, 0]));
  const band = new THREE.Group(); g.add(band); const bandMat = new THREE.MeshBasicMaterial({ color: PAL.light.clone() }); finalize(gs, band, { mat: bandMat, shadow: false }); band.visible = false;
  // Statusmarke (z. B. Feuer): kleine Leuchte über dem Kopf
  const ms = new Soup(); ms.add(lathe({ prof: [[0, 0], [.05, .03], [.035, .08], [0, .13]], n: 8, col: new THREE.Color(1, 1, 1) }));
  const mark = new THREE.Group(); mark.position.y = .95; g.add(mark); const markMat = new THREE.MeshBasicMaterial({ color: PAL.fire.clone() }); finalize(ms, mark, { mat: markMat, shadow: false }); mark.visible = false;
  const rg = makeRing(kind === 'enemy' ? .36 : .34, kind === 'enemy' ? .46 : .44, kind === 'enemy' ? enemyMat : allyMat); g.add(rg);
  return { g, band, bandMat, flash: 0, flashCol: PAL.light.clone(), mark, markMat, kind };
}

/* ---------- Effekte ---------- */
const FX = (() => {
  const W1 = () => new THREE.Color(1, 1, 1);
  // Strahlen
  const beams = [];
  function beamObj() {
    DETAIL = true;
    const g = new THREE.Group(), om = new THREE.MeshBasicMaterial({ color: W1() }), cm = new THREE.MeshBasicMaterial({ color: W1() });
    const a = new Soup(); a.add(lathe({ prof: [[1, 0], [1, 1]], caps: false, n: 6, col: W1(), lines: false }));
    const b = new Soup(); b.add(lathe({ prof: [[.45, -.01], [.45, 1.01]], caps: false, n: 6, col: W1(), lines: false }));
    const oa = new THREE.Group(), ob = new THREE.Group(); g.add(oa, ob);
    finalize(a, oa, { mat: om, shadow: false }); finalize(b, ob, { mat: cm, shadow: false });
    ob.children.forEach(c => { if (c.material === outlineMat) c.visible = false; c.renderOrder = 6; });
    oa.children.forEach(c => c.renderOrder = c.material === outlineMat ? 4 : 5);
    scene.add(g); return { g, oa, ob, om, cm, used: false };
  }
  function beam(i, from, to, r, col, core = PAL.light) {
    while (beams.length <= i) beams.push(beamObj());
    const b = beams[i], d = to.clone().sub(from), len = d.length();
    b.used = true; b.g.visible = true; b.g.position.copy(from); b.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    b.oa.scale.set(r, len, r); b.ob.scale.set(r, len, r); b.om.color.copy(col); b.cm.color.copy(core);
  }
  // Leuchtteilchen (Projektile, Funken, Blitze): kleine Körper mit Umriss
  function glowObj(shape, n) {
    const arr = [];
    for (let i = 0; i < n; i++) { const o = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: W1() }); const s = new Soup(); s.add(shape); finalize(s, o, { mat, shadow: false }); o.visible = false; scene.add(o); arr.push({ o, mat, t: 1, v: V(0, 0, 0) }); }
    return arr;
  }
  DETAIL = true;
  const bolts = glowObj(lathe({ prof: [[0, -.5], [.5, -.3], [.5, .3], [0, .5]], n: 6, col: W1() }), 24);
  const sparks = glowObj(block({ w: .04, h: .04, d: .04, col: W1(), c: .008, lines: false }), 60);
  const flashes = glowObj(lathe({ prof: [[0, -1], [.75, -.6], [1, 0], [.75, .6], [0, 1]], n: 8, col: W1(), lines: false }), 8);
  // Rauch (deckend, beleuchtet)
  const puffs = [];
  { const s = new Soup(); s.add(block({ w: .07, h: .07, d: .07, col: PAL.smoke, c: .015, lines: false })); for (let i = 0; i < 24; i++) { const o = new THREE.Group(); finalize(s, o, { shadow: false }); o.visible = false; scene.add(o); puffs.push({ o, t: 1, v: V(0, 0, 0) }); } }
  // Wellen am Boden
  const waves = [];
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: W1(), transparent: true, opacity: 0, depthWrite: false });
    const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48), mat); m.rotation.x = -Math.PI / 2; m.position.y = .012; m.renderOrder = 4; scene.add(m);
    const L = []; for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, b = (k + 1) / 48 * Math.PI * 2; L.push(Math.cos(a), 0, Math.sin(a), Math.cos(b), 0, Math.sin(b)); }
    const lm = lineMaterial(PAL.ink, 2, 0); const wl = new THREE.Mesh(lineGeometry(L), lm); wl.frustumCulled = false; wl.renderOrder = 5; wl.rotation.x = Math.PI / 2; m.add(wl);
    waves.push({ m, mat, lm, t: 1 });
  }
  // Linien (Blitze, Bodenlinien, Ranken): pro Aufruf neue Geometrie
  const lines = [];
  for (let i = 0; i < 16; i++) { const mat = lineMaterial(W1(), 3, .999); const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; scene.add(m); lines.push({ m, mat, t: 1, dur: 1, key: null }); }
  // Schildhüllen
  const shells = [];
  for (let i = 0; i < 4; i++) {
    const s = new Soup(); s.add(lathe({ prof: [[0, -1], [.72, -.7], [1, -.2], [1, .2], [.72, .7], [0, 1]].map(([r, y]) => [r, y]), n: 10, col: W1(), rings: true, seams: 1 }));
    const mat = new THREE.MeshBasicMaterial({ color: PAL.shield.clone(), transparent: true, opacity: .25, depthWrite: false, side: THREE.DoubleSide });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(s.P, 3));
    const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 8;
    const lm = lineMaterial(PAL.shield.clone(), 1.5, .9); const lmesh = new THREE.Mesh(lineGeometry(s.L), lm); lmesh.frustumCulled = false; lmesh.renderOrder = 9;
    const o = new THREE.Group(); o.add(mesh, lmesh); o.visible = false; scene.add(o);
    shells.push({ o, mat, lm, t: 1, dur: 1, follow: null, r: 1, y: 0 });
  }
  const tmp = V(0, 0, 0);
  const api = {
    beam,
    bolt(from, to, o = {}) {
      const b = bolts.find(x => x.t >= 1); if (!b) return;
      b.from = from.clone(); b.to = to.clone(); b.t = 0; b.dur = from.distanceTo(to) / (o.speed ?? 9); b.arc = o.arc ?? 0; b.hit = o.hit; b.size = o.size ?? .05; b.len = o.len ?? 3;
      b.mat.color.copy(o.col ?? PAL.light); b.trail = o.trail ?? b.mat.color; b.o.visible = true;
    },
    sparks(pos, cols, n = 10, spd = 1.4, up = 1) {
      for (let i = 0; i < n; i++) { const p = sparks.find(x => x.t >= 1); if (!p) return; p.o.position.copy(pos); p.t = 0; p.life = rnd(.35, .8); p.v.set(rnd(-1, 1) * spd, rnd(.2, 1.2) * spd * up, rnd(-1, 1) * spd); p.mat.color.copy(cols[i % cols.length]); p.o.rotation.set(rnd(0, 3), rnd(0, 3), 0); p.o.visible = true; p.g = 4; p.s = rnd(.7, 1.3); }
    },
    motes(pos, col, n = 1, spread = .2, rise = .5) {
      for (let i = 0; i < n; i++) { const p = sparks.find(x => x.t >= 1); if (!p) return; p.o.position.copy(pos).add(V(rnd(-spread, spread), rnd(-spread, spread) * .5, rnd(-spread, spread))); p.t = 0; p.life = rnd(.7, 1.3); p.v.set(rnd(-.1, .1), rise * rnd(.6, 1.2), rnd(-.1, .1)); p.mat.color.copy(col); p.o.visible = true; p.g = -.2; p.s = rnd(.5, .9); }
    },
    flash(pos, col, size = .12, dur = .14) { const f = flashes.find(x => x.t >= 1); if (!f) return; f.o.position.copy(pos); f.t = 0; f.dur = dur; f.size = size; f.mat.color.copy(col); f.o.visible = true; f.o.rotation.set(rnd(0, 3), rnd(0, 3), 0); },
    puff(pos, v, size = 1) { const p = puffs.find(x => x.t >= 1); if (!p) return; p.o.position.copy(pos); p.v.copy(v); p.t = 0; p.size = size; p.o.rotation.set(rnd(0, 3), rnd(0, 3), 0); },
    wave(pos, col, r = 1.5, dur = .7) { const w = waves.find(x => x.t >= 1) || waves[0]; w.m.position.set(pos.x, .012 + waves.indexOf(w) * .002, pos.z); w.mat.color.copy(col); w.t = 0; w.r = r; w.dur = dur; },
    // pts: Weltpunkte; key: dauerhafte Linie (jedes Bild neu setzen) oder null (verblasst in dur)
    line(pts, col, width = 3, dur = .25, key = null) {
      let l = key ? lines.find(x => x.key === key) : null;
      if (!l) l = lines.find(x => x.t >= 1 && !x.key) || lines[0];
      const L = []; for (let i = 0; i < pts.length - 1; i++) L.push(pts[i].x, pts[i].y, pts[i].z, pts[i + 1].x, pts[i + 1].y, pts[i + 1].z);
      l.m.geometry.dispose(); l.m.geometry = lineGeometry(L); l.mat.uniforms.uCol.value.copy(col); l.mat.uniforms.uW.value = width * (window.devicePixelRatio > 1 ? 2 : 1);
      l.t = 0; l.dur = dur; l.key = key; l.used = true; l.m.visible = true; l.mat.uniforms.uA.value = .999;
    },
    zap(a, b, col, width = 3, dur = .2, jag = .12, n = 7) {
      const pts = [a.clone()]; for (let i = 1; i < n; i++) { const k = i / n; pts.push(a.clone().lerp(b, k).add(V(rnd(-jag, jag), rnd(-jag, jag), rnd(-jag, jag)))); } pts.push(b.clone());
      api.line(pts, col, width, dur);
    },
    shell(pos, r, col, dur = 1, follow = null) { const s = shells.find(x => x.t >= 1) || shells[0]; s.t = 0; s.dur = dur; s.r = r; s.pos = pos.clone(); s.follow = follow; s.mat.color.copy(col); s.lm.uniforms.uCol.value.copy(col).lerp(PAL.ink, .35); s.o.visible = true; },
    begin() { beams.forEach(b => b.used = false); lines.forEach(l => { if (l.key) l.used = false; }); },
    end(dt) {
      beams.forEach(b => { if (!b.used) b.g.visible = false; });
      for (const b of bolts) {
        if (b.t >= 1) { b.o.visible = false; continue; }
        b.t += dt / Math.max(.02, b.dur); const k = clamp(b.t);
        tmp.copy(b.from).lerp(b.to, k); tmp.y += Math.sin(k * Math.PI) * b.arc;
        const prev = b.o.position.clone(); b.o.position.copy(tmp);
        const d = tmp.clone().sub(prev); if (d.lengthSq() > 1e-8) b.o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
        b.o.scale.set(b.size, b.size * b.len, b.size);
        if (b.t >= 1) { b.o.visible = false; if (b.hit) b.hit(b.to); }
      }
      for (const p of sparks) {
        if (p.t >= 1) { p.o.visible = false; continue; }
        p.t += dt / p.life; p.v.y -= p.g * dt; p.o.position.addScaledVector(p.v, dt); p.o.rotation.x += dt * 4; p.o.scale.setScalar(Math.max(.01, (1 - p.t) * p.s));
      }
      for (const f of flashes) {
        if (f.t >= 1) { f.o.visible = false; continue; }
        f.t += dt / f.dur; f.o.scale.setScalar(f.size * (.6 + .6 * Math.sin(Math.min(1, f.t) * Math.PI)));
      }
      for (const p of puffs) {
        if (p.t >= 1) { p.o.visible = false; continue; }
        p.t += dt / 1.3; p.o.visible = true; p.o.position.addScaledVector(p.v, dt); p.o.rotation.y += dt;
        p.o.scale.setScalar(Math.max(.01, Math.sin(Math.min(p.t, 1) * Math.PI) * (1 + p.t) * p.size));
      }
      for (const w of waves) {
        if (w.t >= 1) { w.mat.opacity = 0; w.lm.uniforms.uA.value = 0; continue; }
        w.t += dt / w.dur; const k = clamp(w.t), r = .25 + (w.r - .25) * easeOut(k);
        w.m.scale.setScalar(r); w.mat.opacity = .85 * (1 - k); w.lm.uniforms.uA.value = 1 - k;
      }
      for (const l of lines) {
        if (l.key) { if (!l.used) { l.m.visible = false; l.key = null; l.t = 1; } continue; }
        if (l.t >= 1) { l.m.visible = false; continue; }
        l.t += dt / l.dur; l.mat.uniforms.uA.value = .999 * (1 - easeIn(clamp(l.t)));
      }
      for (const s of shells) {
        if (s.t >= 1) { s.o.visible = false; continue; }
        s.t += dt / s.dur; const k = clamp(s.t), pop = Math.min(1, k * 8), fade = 1 - clamp((k - .8) / .2);
        if (s.follow) s.follow.getWorldPosition(s.o.position); else s.o.position.copy(s.pos);
        s.o.scale.set(s.r * pop, s.r * .9 * pop, s.r * pop); s.mat.opacity = .22 * fade; s.lm.uniforms.uA.value = .85 * fade;
      }
    },
  };
  return api;
})();

/* ---------- App ---------- */
function startArc(def) {
  const state = { frame: 'balanced', lod: 0, team: 'player', cam: 'iso', spin: false, explode: 0, walk: false, auto: false, module: true, pulse: def.pulse.start ?? 0, ab: -1, yaw: Math.PI / 4, pitch: .62, zoom: 1, shake: 0, atk: 9 };
  for (const s of def.states || []) state[s.key] = s.value;
  let Z = null, T = 0, last = performance.now(), atkCD = .4, readT = 0;
  const targets = (def.targets || []).map(t => { const d = buildDummy(t.kind); d.home = V(t.x, 0, t.z); d.g.position.copy(d.home); d.g.rotation.y = Math.atan2(-t.x, -t.z); scene.add(d.g); return d; });
  const X = { // Laufzeit-Kontext für def und Waffe
    state, FX, targets, T: 0, dt: 0, flash: 0,
    get Z() { return Z; },
    world(name, out = V(0, 0, 0)) { return Z.anchors[name].getWorldPosition(out); },
    hitPoint(t) { return t.g.position.clone().add(V(0, .64, 0)); },
    target() { return targets.find(t => t.kind === 'enemy' && t.g.visible); },
    hit(t, col, k = 1) { t.flash = k; t.flashCol.copy(col); },
    pulseAdd(v) { if (state.ab >= 0) return; state.pulse = Math.min(def.pulse.max, state.pulse + v); if (state.pulse >= def.pulse.max) startAbility(); },
    shake(k) { state.shake = Math.max(state.shake, k); },
    uiSync() { syncUI(); },
    // Zusatzobjekt in der Szene aus dem Baukasten (z. B. Wurzeln, Aura); glow: Farbe frei setzbar
    make(fn, o = {}) { const keep = DETAIL; DETAIL = o.detail ?? true; const s = new Soup(); fn(s); const g = new THREE.Group(); const mat = o.glow ? new THREE.MeshBasicMaterial({ color: (o.col || PAL.light).clone(), transparent: !!o.alpha, opacity: o.alpha ?? 1, depthWrite: !o.alpha }) : undefined; finalize(s, g, { mat, shadow: o.shadow ?? !o.glow }); DETAIL = keep; scene.add(g); g.userData.mat = mat; return g; },
    stat(k, v) { stat(k, v); },
  };
  def.scene?.(X);
  function rebuild() {
    if (Z) { scene.remove(Z.model, Z.pistonGroup); Z.model.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    Z = buildArc(def, state.frame, state.lod);
    scene.add(Z.model, Z.pistonGroup);
    U.uGloss.value = Z.frame.gloss; U.uPhase.value = Z.frame.phase; toonMat.transparent = Z.frame.phase > 0;
    ring.scale.setScalar(Z.frame.scale[0] * (def.ring ?? 1));
    stat('tris', Z.stats.tris.toLocaleString('de-DE')); stat('parts', Z.stats.parts);
    applyModule();
  }
  function applyModule() { for (const k in Z.S) if (Z.S[k].weapon) Z.S[k].obj.visible = state.module; }
  function startAbility() { if (state.ab >= 0 || !state.module) return; state.ab = 0; state.abHit = {}; if (state.explode > 0) state.explode = 0; }

  /* Zwei-Glieder-IK: Ellbogen zeigt zur Polrichtung */
  const qa = new THREE.Quaternion(), mB = new THREE.Matrix4();
  function solveArm(up, fore, target, pole, a, b) {
    up.obj.parent.updateWorldMatrix(true, false);
    const Sp = up.obj.getWorldPosition(V(0, 0, 0));
    const d = target.clone().sub(Sp), dist = clamp(d.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3), dh = d.normalize();
    const cosA = clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
    let perp = pole.clone().addScaledVector(dh, -pole.dot(dh)); if (perp.lengthSq() < 1e-6) perp = V(0, -1, 0); perp.normalize();
    const E = Sp.clone().addScaledVector(dh, a * cosA).addScaledVector(perp, a * sinA);
    const yAx = Sp.clone().sub(E).normalize();
    const zAx = perp.clone().negate().addScaledVector(yAx, perp.dot(yAx)).normalize();
    const xAx = yAx.clone().cross(zAx).normalize();
    mB.makeBasis(xAx, yAx, zAx); const wq = new THREE.Quaternion().setFromRotationMatrix(mB);
    up.obj.parent.getWorldQuaternion(qa); up.obj.quaternion.copy(qa.invert().multiply(wq));
    const toT = target.clone().sub(E).normalize();
    fore.obj.quaternion.setFromAxisAngle(V(1, 0, 0), -Math.acos(clamp(-yAx.dot(toT), -1, 1)));
  }
  const setRot = (s, x = 0, y = 0, z = 0) => { if (s) s.obj.rotation.set(s.base.r.x + x, s.base.r.y + y, s.base.r.z + z); };
  const aim = V(0, 0, 0); let aimInit = false;

  function animate(dt) {
    T += dt; X.T = T; X.dt = dt; U.uTime.value = T;
    const S = Z.S, st = state, Wp = Z.weapon;
    FX.begin();
    // Fähigkeit / Angriff
    X.speed = 1;
    if (st.ab >= 0) { st.ab += dt; X.abT = st.ab; const alive = def.ability(X, st.ab, dt); if (!alive) { st.ab = -1; st.pulse = 0; syncUI(); } }
    def.tick?.(X, dt);
    const tgt = X.target();
    st.atk += dt;
    if (st.auto && st.module && tgt && st.explode < .02) {
      atkCD -= dt * X.speed;
      if (atkCD <= 0) { atkCD = 100 / Wp.speed; st.atk = 0; Wp.fire(X, tgt, def.fireOpts?.(X) || {}); def.onAttack?.(X, tgt); if (def.pulse.kind === 'attack') X.pulseAdd(1); }
      if (def.pulse.kind === 'time' && st.ab < 0) X.pulseAdd(dt);
    }
    // Grundpose
    const br = Math.sin(T * 2.2);
    const P = { hipY: S.hips.base.p.y + br * .005, hip: [0, 0, 0], torso: [br * .01, 0, 0], head: [Math.sin(T * .6) * .03, Math.sin(T * .4) * .25, 0], leg: { L: [0, 0, 0], R: [0, 0, 0] }, legZ: { L: 0, R: 0 }, arm: { L: [0, 0, 0], R: [0, 0, 0] }, fore: { L: 0, R: 0 }, aimK: (st.auto || st.ab >= 0) && st.module ? 1 : 0 };
    if (st.walk) {
      const ph = T * 5.4, k = def.stride ?? 1;
      P.leg.L[0] = Math.sin(ph) * .4 * k; P.leg.R[0] = -P.leg.L[0];
      P.leg.L[1] = Math.max(0, -Math.cos(ph)) * .65 * k; P.leg.R[1] = Math.max(0, Math.cos(ph)) * .65 * k;
      P.hipY += Math.abs(Math.sin(ph)) * .03 - .018; P.torso[0] += .04; P.torso[1] = Math.sin(ph) * .05;
      P.arm.L[0] = -P.leg.L[0] * .5; P.arm.R[0] = P.leg.L[0] * .5;
    }
    def.pose?.(P, X, dt);
    S.hips.obj.position.y = P.hipY; setRot(S.hips, ...P.hip);
    setRot(S.torso, ...P.torso); setRot(S.head, ...P.head);
    for (const L of ['L', 'R']) {
      const lg = P.leg[L];
      setRot(S['thigh' + L], lg[0], 0, P.legZ[L]); setRot(S['shin' + L], lg[1]); setRot(S['foot' + L], lg[2] - (lg[0] + lg[1]) * .8);
      setRot(S['arm' + L], ...P.arm[L]); setRot(S['fore' + L], P.fore[L]);
    }
    // Explosionsansicht
    const e = st.explode;
    for (const k in S) { const s = S[k]; if (k === 'hips' || s.fixed) continue; s.obj.position.copy(s.base.p).multiplyScalar(1 + e * .55); }
    if (e > 0) S.hips.obj.position.y = P.hipY + e * .25;
    // Zielen + IK
    if (tgt && !aimInit) { aim.copy(X.hitPoint(tgt)); aimInit = true; }
    if (tgt) {
      const hp = X.hitPoint(tgt), want = P.aimK ? hp : Z.model.localToWorld(V(-.15, .3, 1.4));
      aim.lerp(want, 1 - Math.exp(-dt * 8));
    }
    X.aim = aim;
    Z.model.updateMatrixWorld(true);
    const ik = e < .02 && st.module;
    if (Wp.aim === 'hands2' || Wp.aim === 'shoulder') {
      const g = S[Wp.root];
      if (ik) g.obj.lookAt(aim); else g.obj.quaternion.copy(g.base.q);
      if (Wp.recoil) g.obj.position.addScaledVector(V(0, 0, -1).applyQuaternion(g.obj.quaternion), Wp.recoil * Math.max(0, 1 - st.atk / .18));
    }
    Z.model.updateMatrixWorld(true);
    const sc = Z.frame.scale[1];
    if (ik && Wp.aim === 'hands2') for (const [L, sd] of [['L', 1], ['R', -1]]) {
      const pole = Z.model.localToWorld(V(sd * .9, -.5, -.6)).sub(Z.model.localToWorld(V(0, 0, 0))).normalize();
      solveArm(S['arm' + L], S['fore' + L], X.world('grip' + L), pole, Z.ctx.arm.a * sc, Z.ctx.arm.b * sc);
    }
    if (ik && Wp.aim === 'armR') {
      const sh = S.armR.obj.getWorldPosition(V(0, 0, 0)), reach = (Z.ctx.arm.a + Z.ctx.arm.b) * sc;
      let tp;
      if (P.aimK) { tp = sh.clone().add(aim.clone().sub(sh).normalize().multiplyScalar(reach * 1.2)); tp.addScaledVector(V(0, 0, -1), Math.max(0, .06 - st.atk * .5)); }
      else tp = Z.model.localToWorld(V(-.18, (Z.ctx.idleHandY ?? .7), .28));
      const pole = Z.model.localToWorld(V(-.6, -1, -.3)).sub(Z.model.localToWorld(V(0, 0, 0))).normalize();
      solveArm(S.armR, S.foreR, tp, pole, Z.ctx.arm.a * sc, Z.ctx.arm.b * sc);
    }
    Z.weapon.update?.(X, dt);
    def.update?.(X, dt);
    // Puls-Leuchten
    const pv = st.pulse / def.pulse.max, pl = Z.leds.pulse || [], ready = st.ab >= 0, pc = PULSE[def.pulse.kind].col;
    pl.forEach((l, i) => {
      if (ready) l.mat.color.copy(pc).lerp(W, (Math.sin(T * 9) * .5 + .5) * .45);
      else { const n = pv * pl.length; l.mat.color.copy(i < Math.floor(n + 1e-6) ? pc : i < n ? pc.clone().lerp(LED_OFF, .6) : LED_OFF); }
    });
    // Kolben
    Z.model.updateMatrixWorld(true);
    for (const p of Z.pistons) {
      p.g.visible = e < .02;
      const a = Z.anchors[p.a].getWorldPosition(V(0, 0, 0)), b = Z.anchors[p.b].getWorldPosition(V(0, 0, 0));
      const d = b.clone().sub(a), len = d.length();
      p.g.position.copy(a); p.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
      p.ho.scale.setScalar(Z.frame.scale[0]); p.ro.scale.set(Z.frame.scale[0], len, Z.frame.scale[0]);
    }
    // Ziele: Trefferleuchten abklingen
    for (const t of targets) { t.flash = Math.max(0, t.flash - dt * 3); t.band.visible = t.flash > 0; if (t.band.visible) t.bandMat.color.copy(t.flashCol).lerp(PAL.ink, (1 - t.flash) * .4); }
    FX.end(dt);
    U.uFlash.value = Math.max(0, X.flash); X.flash = Math.max(0, X.flash - dt * 3);
    st.shake = Math.max(0, st.shake - dt * 2.5);
    readT -= dt; if (readT <= 0 && (st.auto || st.ab >= 0 || def.live)) { readT = .12; syncUI(); }
  }

  /* ---------- Kamera ---------- */
  const view0 = def.view || {};
  function placeCamera() {
    const w = view.clientWidth, h = view.clientHeight, asp = w / Math.max(1, h);
    const span = ((view0.span ?? 3.6) + state.explode * .9) / state.zoom / Math.min(1, asp / 1.05);
    cam.left = -span * asp / 2; cam.right = span * asp / 2; cam.top = span / 2; cam.bottom = -span / 2; cam.updateProjectionMatrix();
    const c = view0.at ?? [0, .9, .6];
    const tgt = V(c[0], c[1] * (Z ? Z.frame.scale[1] : 1) + state.explode * .3, c[2]), R = 20, sh = state.shake * .03;
    cam.position.set(tgt.x + Math.sin(state.yaw) * Math.cos(state.pitch) * R + rnd(-.5, .5) * sh, tgt.y + Math.sin(state.pitch) * R + rnd(-.5, .5) * sh, tgt.z + Math.cos(state.yaw) * Math.cos(state.pitch) * R);
    cam.lookAt(tgt);
  }
  function resize() {
    const w = view.clientWidth, h = view.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    U.uRes.value.set(w * dpr, h * dpr);
    outlineMat.uniforms.uW.value = (state.lod === 0 ? 1.5 : 1.3) * dpr;
  }
  new ResizeObserver(resize).observe(view);
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return; if (state.cam === 'iso') setCam('free');
    state.yaw -= (e.clientX - drag.x) * .01; state.pitch = clamp(state.pitch + (e.clientY - drag.y) * .006, .08, 1.35); drag = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointerup', () => drag = null);
  canvas.addEventListener('wheel', e => { if (state.cam !== 'free') return; e.preventDefault(); state.zoom = clamp(state.zoom * (e.deltaY > 0 ? .92 : 1.08), .6, 3); }, { passive: false });

  /* ---------- Bedienfeld (aus der Definition erzeugt) ---------- */
  const Wp0 = WEAPONS[def.weapon], fac = FACTION[def.faction];
  root.querySelector('.mk-id').innerHTML = `<small>${fac.name} · ${def.code}</small><b>${def.name}</b><span>${def.type} · ${def.klass}</span>`;
  root.querySelector('.mk-id small').style.setProperty('--dot', def.faction === 'f10' ? 'var(--faction-f10)' : 'var(--faction-solaris)');
  root.querySelector('.mk-weapon').innerHTML = `<b>${Wp0.name}</b><span>Signaturwaffe · ${Wp0.mountLabel}</span>`;
  const seg3 = (k, opts) => `<div class="mk-seg">${opts.map(([v, l]) => `<button class="arc-btn" data-set="${k}:${v}">${l}</button>`).join('')}</div>`;
  const P0 = PULSE[def.pulse.kind];
  const rows = (def.states || []).map(s => s.type === 'info' ? `<div class="mk-sec"><span class="mk-lab">${s.label} <b data-stat="${s.key}"></b></span></div>` : s.type === 'toggle'
    ? `<div class="mk-sec"><span class="mk-lab">${s.label} <b data-stat="${s.key}"></b></span>${seg3(s.key, s.opts)}</div>`
    : `<div class="mk-sec"><label for="mk-${s.key}">${s.label} <b data-stat="${s.key}"></b></label><input id="mk-${s.key}" type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.value}" data-range="${s.key}"${s.thumb ? ` style="--thumb:var(--${s.thumb})"` : ''}></div>`).join('');
  root.querySelector('.mk-panel').innerHTML = `
    <div class="mk-sec"><span class="mk-lab">Battleframe</span>${seg3('frame', [['heavy', 'Heavy'], ['balanced', 'Balanced'], ['assault', 'Assault']])}</div>
    <div class="mk-sec"><span class="mk-lab">Detailstufe</span>${seg3('lod', [['0', 'Hangar'], ['1', 'Kampf']])}</div>
    <div class="mk-sec"><span class="mk-lab">Team (Bodenring)</span>${seg3('team', [['player', 'Spieler'], ['enemy', 'Gegner']])}</div>
    <div class="mk-sec"><span class="mk-lab">Kamera</span>${seg3('cam', [['iso', 'Iso'], ['free', 'Frei']])}</div>
    <div class="mk-sec"><span class="mk-lab">Waffenmodul</span>${seg3('module', [['true', 'Angebaut'], ['false', 'Abgenommen']])}</div>
    ${rows}
    <div class="mk-sec"><label for="mk-pulse">${P0.label} <b data-stat="pulse"></b></label><input id="mk-pulse" type="range" min="0" max="${def.pulse.max}" step="1" value="0" data-range="pulse" style="--thumb:var(--pulse-${def.pulse.kind === 'time' ? 'time' : 'attack'})"></div>
    <div class="mk-sec"><label for="mk-exp">Explosionsansicht <b data-stat="explode"></b></label><input id="mk-exp" type="range" min="0" max="100" step="1" value="0" data-range="explode"></div>
    <div class="mk-acts">
      <button class="arc-btn arc-btn--primary" data-act="ability">${def.abilityName}</button>
      <button class="arc-btn" data-act="auto" style="grid-column: 1 / -1">Angriff · ${Wp0.name}</button>
      <button class="arc-btn" data-act="walk">Laufen</button>
      <button class="arc-btn" data-act="spin">Drehteller</button>
    </div>
    <p class="mk-note">${def.note}</p>`;
  const stat = (k, v) => { const el = root.querySelector(`[data-stat="${k}"]`); if (el) el.textContent = v; };
  function setCam(m) { state.cam = m; if (m === 'iso') { state.yaw = Math.PI / 4; state.pitch = .62; state.zoom = 1; } syncUI(); }
  function syncUI() {
    root.querySelectorAll('[data-set]').forEach(b => { const [k, v] = b.dataset.set.split(':'); const on = String(state[k]) === v; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    for (const s of def.states || []) { if (!s.type) root.querySelector(`[data-range="${s.key}"]`).value = state[s.key]; stat(s.key, s.fmt ? s.fmt(state[s.key], X) : state[s.key]); }
    root.querySelector('[data-range="pulse"]').value = Math.floor(state.pulse);
    root.querySelector('[data-range="explode"]').value = Math.round(state.explode * 100);
    stat('pulse', state.ab >= 0 ? 'löst aus' : `${Math.floor(state.pulse)} / ${def.pulse.max}${P0.unit}`); stat('explode', `${Math.round(state.explode * 100)} %`);
    root.querySelector('[data-act="auto"]').classList.toggle('is-on', state.auto);
    root.querySelector('[data-act="walk"]').classList.toggle('is-on', state.walk);
    root.querySelector('[data-act="spin"]').classList.toggle('is-on', state.spin);
    root.querySelectorAll('[data-act="ability"],[data-act="auto"]').forEach(b => b.disabled = !state.module);
    const mine = state.team === 'player' ? PAL.player : PAL.enemy, theirs = state.team === 'player' ? PAL.enemy : PAL.player;
    ringMat.color.copy(mine); allyMat.color.copy(mine); enemyMat.color.copy(theirs);
    stat('lod', state.lod === 0 ? 'LOD0 · Hangar' : 'LOD1 · Battle');
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.set) {
      const [k, v] = b.dataset.set.split(':');
      if (k === 'cam') setCam(v);
      else if (k === 'module') { state.module = v === 'true'; if (!state.module) { state.auto = false; state.ab = -1; } applyModule(); }
      else if ((def.states || []).some(s => s.key === k)) { const s = def.states.find(s => s.key === k); state[k] = s.parse ? s.parse(v) : v; def.onState?.(X, k); }
      else { state[k] = k === 'lod' ? +v : v; if (k === 'frame' || k === 'lod') { rebuild(); resize(); } }
    }
    if (b.dataset.act === 'ability') startAbility();
    if (b.dataset.act === 'auto') state.auto = !state.auto;
    if (b.dataset.act === 'walk') state.walk = !state.walk;
    if (b.dataset.act === 'spin') { state.spin = !state.spin; if (state.spin && state.cam === 'iso') state.cam = 'free'; }
    syncUI();
  });
  root.addEventListener('input', e => {
    const r = e.target.dataset.range; if (!r) return;
    if (r === 'pulse') state.pulse = +e.target.value;
    else if (r === 'explode') state.explode = +e.target.value / 100;
    else { state[r] = +e.target.value; def.onState?.(X, r); }
    syncUI();
  });

  rebuild(); resize(); def.onState?.(X, null); syncUI();
  function loop(now) {
    const dt = state.paused ? 0 : Math.min(.05, (now - last) / 1000); last = now;
    if (state.spin) state.yaw += dt * .45;
    animate(dt); placeCamera(); renderer.render(scene, cam);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  root.classList.add('is-ready');
  root.arc = state; root.arcX = X; // für automatische Bildtests
}
