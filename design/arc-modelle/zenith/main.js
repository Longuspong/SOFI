
/* ---------- Runde Bausteine (Solaris): Drehkörper, Platten, Blätter ---------- */
/* Drehkörper: Profil [[r, y], …] um die y-Achse. Profil so ordnen, dass das Material links liegt
   (außen von unten nach oben, dann nach innen). Linien nur an Ringen mit Knick oder Farbwechsel. */
function lathe(o) {
  const N0 = o.n ?? 14, n = DETAIL ? N0 : Math.max(5, Math.min(7, Math.round(N0 * .45)));
  const prof = o.prof, K = prof.length, sx = o.sx ?? 1, sz = o.sz ?? 1, closed = !!o.closed;
  const open = o.arc != null, span = open ? o.arc : Math.PI * 2, a0 = o.a0 ?? (open ? -o.arc / 2 : Math.PI / n);
  const cnt = open ? n + 1 : n, ang = i => a0 + i / n * span;
  const R = prof.map(([r, y]) => {
    if (r === 0) { const p = V(0, y, 0); return Array(cnt).fill(p); }
    return [...Array(cnt).keys()].map(i => V(Math.cos(ang(i)) * r * sx, y, Math.sin(ang(i)) * r * sz));
  });
  const colOf = k => (o.cols && o.cols[k]) || o.col;
  const segs = closed ? K : K - 1;
  const dirs = [...Array(segs).keys()].map(k => { const a = prof[k], b = prof[(k + 1) % K]; return [b[0] - a[0], b[1] - a[1]]; });
  const sharp = k => { if (!closed && (k === 0 || k === K - 1)) return true; const A = dirs[(k - 1 + segs) % segs], Bv = dirs[k % segs]; const c = (A[0] * Bv[0] + A[1] * Bv[1]) / (Math.hypot(...A) * Math.hypot(...Bv) || 1); return c < Math.cos(.62); };
  const ring = k => o.rings === true || sharp(k % K) || (k > 0 && k < segs && colOf(k - 1) !== colOf(k));
  const seam = i => (open && (i === 0 || i === n)) || (o.seams ? i % o.seams === 0 : false);
  const polys = [];
  for (let k = 0; k < segs; k++) {
    const k2 = (k + 1) % K, [dr, dy] = dirs[k], L = Math.hypot(dr, dy) || 1, nr = dy / L, ny = -dr / L;
    for (let i = 0; i < n; i++) {
      const i2 = open ? i + 1 : (i + 1) % n, am = ang(i + .5);
      const a = R[k][i], b = R[k][i2], c = R[k2][i2], d = R[k2][i];
      let pts = [a, b, c, d], em = [ring(k), seam(i + 1), ring(k + 1), seam(i)];
      if (a === b) { pts = [b, c, d]; em = [seam(i + 1), ring(k + 1), seam(i)]; }
      else if (c === d) { pts = [a, b, c]; em = [ring(k), seam(i + 1), seam(i)]; }
      const dir = V(Math.cos(am) * nr * sx, ny, Math.sin(am) * nr * sz);
      polys.push(poly(pts, colOf(k), { dir, em, emit: o.emit || 0, line: o.lines !== false }));
    }
  }
  if (!closed && !open && o.caps !== false) {
    if (prof[0][0] > 0) polys.push(poly([...R[0]], o.cap || colOf(0), { dir: V(0, -Math.sign(dirs[0][1] || 1), 0), line: o.lines !== false, emit: o.emit || 0 }));
    if (prof[K - 1][0] > 0) polys.push(poly([...R[K - 1]], o.cap || colOf(segs - 1), { dir: V(0, Math.sign(dirs[segs - 1][1] || 1), 0), line: o.lines !== false, emit: o.emit || 0 }));
  }
  return { polys, outline: o.outline };
}
const ball = (r, col, n = 10) => lathe({ prof: DETAIL ? [[0, -r], [r * .7, -r * .72], [r, 0], [r * .7, r * .72], [0, r]] : [[0, -r], [r, 0], [0, r]], n, col });
/* ringförmiger Wulst (Querschnitt Rechteck) */
const torus = (r1, r2, h, col, o = {}) => lathe({ prof: [[r1, -h / 2], [r2, -h / 2], [r2, h / 2], [r1, h / 2]], closed: true, n: o.n ?? 16, col, cols: o.cols, rings: true });
/* Platte: konvexes Vieleck in XY, Dicke t entlang z, Kanten gefast */
function slab(pts2d, t, o) {
  const n = pts2d.length, v = [...pts2d.map(([x, y]) => V(x, y, -t / 2)), ...pts2d.map(([x, y]) => V(x, y, t / 2))];
  const F = [[...Array(n).keys()], [...Array(n).keys()].map(i => i + n)];
  for (let i = 0; i < n; i++) F.push([i, (i + 1) % n, (i + 1) % n + n, i + n]);
  const c = DETAIL ? (o.c ?? .006) : 0;
  return bevelSolid(v, F, Math.min(c, t * .3), fi => (fi === 1 && o.front) || (fi === 0 && o.back) || o.col, true);
}
/* Blattumriss: spitz an beiden Enden, Länge len entlang +y */
function leafPts(len, wid, k = DETAIL ? 5 : 3, base = 0) {
  const R = [], Lf = [];
  for (let i = 0; i <= k; i++) { const t = i / k, x = (wid / 2) * Math.pow(Math.sin(Math.PI * (base + (1 - base) * t)), .7) + (i === 0 ? base * wid * .5 : 0); R.push([x, t * len]); }
  for (let i = k - 1; i >= 1; i--) Lf.push([-R[i][0], R[i][1]]);
  const pts = [...R, ...Lf];
  if (base > 0) pts.push([-R[0][0], 0]); else pts[0] = [0, 0];
  return pts;
}
function leaf(len, wid, t, col, o = {}) {
  const sh = slab(leafPts(len, wid, undefined, o.base ?? 0), t, { col, front: o.front, c: o.c ?? Math.min(.008, t * .3) });
  if (DETAIL && o.rib !== false) {
    const rib = block({ w: wid * .07, h: len * .78, d: t * .9, col: o.rib || PAL.frame, c: .003 });
    const m = M([0, len * .43, t * .5]); rib.polys.forEach(p => { p.pts = p.pts.map(v => v.clone().applyMatrix4(m)); }); sh.polys.push(...rib.polys);
  }
  return sh;
}
/* Solaris-Emblem: Sonnenaufgang über Blattpaar (Farbfläche) */
function sunEmblem(r, z = .004) {
  const C = (rr, k, a0 = 0, a1 = Math.PI * 2, cx = 0, cy = 0) => [...Array(k + 1).keys()].map(i => { const a = a0 + (a1 - a0) * i / k; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]; });
  const base = decal([[C(r, 14).slice(0, 14), PAL.ink]], z);
  const hy = -.05 * r, sun = [[C(r * .4, 8, 0, Math.PI, 0, hy), PAL.electro]];
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (.12 + i * .19), w = .07;
    sun.push([[[Math.cos(a - w) * r * .52, hy + Math.sin(a - w) * r * .52], [Math.cos(a + w) * r * .52, hy + Math.sin(a + w) * r * .52], [Math.cos(a + w * .5) * r * .8, hy + Math.sin(a + w * .5) * r * .8], [Math.cos(a - w * .5) * r * .8, hy + Math.sin(a - w * .5) * r * .8]], PAL.electro]);
  }
  const lf = [];
  for (const s of [1, -1]) {
    const P = leafPts(r * .62, r * .3, 4).map(([x, y]) => { const a = s * (Math.PI / 2 - .45); return [x * Math.cos(a) - y * Math.sin(a), hy - .08 * r + x * Math.sin(a) + y * Math.cos(a) - r * .02]; });
    lf.push([P.map(([x, y]) => [x, y - r * .08]), PAL.sol]);
  }
  const top = decal([...sun, ...lf], z + .003);
  return { outline: false, polys: [...base.polys, ...top.polys] };
}
const heatCol = (k, out = new THREE.Color()) => k < .5 ? out.copy(PAL.light).lerp(PAL.electro, k * 2) : out.copy(PAL.electro).lerp(PAL.fire, (k - .5) * 2);
const XZ = [Math.PI / 2, 0, 0];
const W = new THREE.Color(1, 1, 1); // Drehkörper-Achse von y nach z legen

/* ============================================================
   Zenith bauen
   ============================================================ */
const FRAMES = {
  heavy: { hull: PAL.steel, scale: [1.1, 1.1, 1.1], gloss: 0, phase: 0, extra: true },
  balanced: { hull: PAL.alloy, scale: [1, 1, 1], gloss: 1, phase: 0, extra: false },
  assault: { hull: PAL.phase, scale: [.88, 1.02, .9], gloss: .6, phase: 1, extra: false, fins: true },
};
const PETALS = 8, TP_SEGS = 10;
const TGT = V(0, 0, 2.3); // Übungsziel (Abstand verkürzt)

function buildZenith(frameKey, lod) {
  DETAIL = lod === 0; STATS = { tris: 0, parts: 0 };
  const F = FRAMES[frameKey], H = F.hull, FR = PAL.frame, RC = PAL.recess, G = PAL.sol, CH = PAL.chrome;
  const GD = G.clone().lerp(PAL.ink, .35);
  const model = new THREE.Group(); model.scale.set(...F.scale);
  const S = {}, anchors = {}, leds = { heat: [], tp: [], coil: [], lens: [], core: [] }, pistons = [];
  const seg = (name, parent, pos, rot = [0, 0, 0], order) => {
    const s = { name, soup: new Soup(), obj: new THREE.Group() };
    if (order) s.obj.rotation.order = order;
    s.obj.position.set(...pos); s.obj.rotation.set(...rot); s.base = { p: s.obj.position.clone(), r: s.obj.rotation.clone(), q: s.obj.quaternion.clone() };
    (parent ? parent.obj : model).add(s.obj); S[name] = s; return s;
  };
  const anchor = (s, name, p) => { const a = new THREE.Object3D(); a.position.set(...p); s.obj.add(a); anchors[name] = a; return a; };
  // Leuchtteil: eigene unbeleuchtete Farbe, wird jedes Bild gesetzt
  const glowPart = (s, list, shape, m = new THREE.Matrix4()) => {
    const soup = new Soup(); soup.add(shape, m);
    const o = new THREE.Group(); s.obj.add(o);
    const mat = new THREE.MeshBasicMaterial({ color: LED_OFF.clone() });
    finalize(soup, o, { mat, shadow: false }); list.push({ mat, o }); return o;
  };
  const W = new THREE.Color(1, 1, 1);

  /* --- Becken --- */
  const hips = seg('hips', null, [0, .8, 0]);
  { const s = hips.soup;
    s.add(lathe({ prof: [[.1, -.12], [.19, -.09], [.22, 0], [.2, .07], [.14, .1]], n: 14, col: FR, sz: .82 }));
    for (const x of [-1, 1]) s.add(ball(.085, RC, 10), M([x * .19, -.03, 0]));
    // Lendenblätter: vorn, hinten, seitlich (Spitze nach unten)
    s.add(leaf(.26, .2, .03, H, { rib: GD }), M([0, .04, .17], [-.22, 0, Math.PI]));
    s.add(leaf(.22, .22, .03, H), M([0, .04, -.16], [.25, 0, Math.PI]));
    if (DETAIL) for (const x of [-1, 1]) s.add(leaf(.2, .16, .025, H), M([x * .25, .02, .02], [0, x * Math.PI / 2, Math.PI - x * .25]));
    if (DETAIL) s.add(torus(.17, .205, .025, G, { n: 14 }), M([0, .085, 0], [0, 0, 0], [1, 1, .82]));
  }

  /* --- Beine (Wurzelfüße) --- */
  for (const sd of [1, -1]) {
    const L = sd > 0 ? 'L' : 'R';
    const th = seg('thigh' + L, hips, [sd * .19, -.03, 0], [-.07, 0, sd * .02]);
    { const s = th.soup;
      s.add(lathe({ prof: [[.062, -.33], [.088, -.25], [.103, -.13], [.096, -.04], [.072, 0]], n: 12, col: H, sz: .94 }));
      s.add(leaf(.27, .13, .026, H, { rib: false }), M([sd * .092, -.04, .0], [0, sd * Math.PI / 2, Math.PI - sd * .06]));
      if (F.extra) s.add(leaf(.24, .16, .03, H, { rib: GD }), M([0, -.06, .1], [-.08, 0, Math.PI]));
      if (DETAIL) for (const y of [-.29, -.08]) s.add(torus(.086, .102, .016, FR, { n: 12 }), M([0, y, 0]));
      s.add(ball(.078, RC, 10), M([0, -.36, 0]));
    }
    anchor(th, 'kneeA' + L, [0, -.12, -.1]);
    const sh = seg('shin' + L, th, [0, -.36, 0], [.12, 0, 0]);
    { const s = sh.soup;
      s.add(lathe({ prof: [[.055, -.31], [.075, -.24], [.098, -.1], [.09, -.02], [.07, 0]], n: 12, col: H, sz: .9 }));
      s.add(leaf(.2, .14, .03, G, { rib: GD }), M([0, -.12, .085], [.12, 0, 0]));
      if (F.extra) for (const x of [-1, 1]) s.add(leaf(.2, .1, .02, H, { rib: false }), M([x * .085, -.06, 0], [0, x * Math.PI / 2, Math.PI]));
      if (DETAIL) s.add(torus(.075, .09, .016, FR, { n: 12 }), M([0, -.25, 0]));
      s.add(ball(.06, RC, 8), M([0, -.33, 0]));
    }
    anchor(sh, 'kneeB' + L, [0, -.22, -.08]);
    pistons.push({ a: 'kneeA' + L, b: 'kneeB' + L, r: .024, rr: .013, hl: .1 });
    const ft = seg('foot' + L, sh, [0, -.33, 0], [-.05, 0, 0]);
    { const s = ft.soup;
      s.add(lathe({ prof: [[.0, -.075], [.11, -.075], [.12, -.04], [.09, .0], [.05, .02], [0, .025]], n: 12, col: FR, sz: 1.25 }));
      // Wurzelzehen: drei vorn, eine hinten
      for (const [a, len, w] of (DETAIL ? [[-.6, .15, .04], [0, .17, .045], [.6, .15, .04], [Math.PI, .1, .04]] : [[-.5, .15, .04], [.5, .15, .04], [Math.PI, .1, .04]])) {
        const m = M([Math.sin(a) * .06, -.04, Math.cos(a) * .08], [Math.PI / 2 + .25, 0, 0]);
        const r = new THREE.Matrix4().makeRotationY(a).multiply(m);
        r.setPosition(Math.sin(a) * .07, -.045, Math.cos(a) * .09);
        s.add(lathe({ prof: DETAIL ? [[0, 0], [w, .015], [w * .85, len * .55], [w * .4, len], [0, len * 1.04]] : [[0, 0], [w, len * .3], [0, len]], n: 8, col: FR, sz: .7 }), r);
      }
      if (DETAIL) s.add(torus(.1, .125, .018, G, { n: 12 }), M([0, -.03, 0], [0, 0, 0], [1, 1, 1.25]));
    }
  }

  /* --- Rumpf (eiförmig) --- */
  const torso = seg('torso', hips, [0, .07, 0]);
  { const s = torso.soup;
    // Taille: gerippte Ringe
    s.add(lathe({ prof: [[.11, -.02], [.13, .02], [.13, .1], [.11, .14]], n: 12, col: RC }));
    if (DETAIL) for (let i = 0; i < 3; i++) s.add(torus(.12, .145, .018, FR, { n: 12 }), M([0, .02 + i * .04, 0], [0, 0, 0], [1.05, 1, .9]));
    // Brustkorb
    s.add(lathe({ prof: [[.12, .1], [.2, .16], [.245, .27], [.25, .38], [.22, .47], [.15, .53], [.09, .55]], n: 16, col: H, cols: [FR, H, H, H, H, FR], sx: 1.12, sz: .86 }));
    // Brustplatten (Blätter) und Emblem
    for (const sd of [1, -1]) {
      s.add(slab([[-.1, -.06], [.1, -.08], [.12, .06], [.04, .12], [-.1, .08]].map(([x, y]) => [x * sd * .85, y * .85]), .03, { col: H, c: .008 }), M([sd * .12, .4, .205], [-.32, sd * .38, 0]));
      if (F.extra) s.add(leaf(.18, .12, .025, H, { rib: false }), M([sd * .24, .2, .12], [-.2, sd * .9, sd * .5]));
    }
    s.add(sunEmblem(.05), M([.12, .41, .229], [-.32, .38, 0]));
    if (DETAIL) s.add(sevenSeg('07', .045, PAL.ink), M([-.12, .41, .229], [-.32, -.38, 0]));
    // Kern (Sonnenkern) in der Brustmitte
    s.add(torus(.045, .075, .04, FR, { n: 14, cols: [FR, FR, G, FR] }), M([0, .28, .205], XZ));
    // Kragen + Hals
    if (DETAIL) s.add(torus(.08, .14, .04, FR, { n: 14 }), M([0, .54, 0], [0, 0, 0], [1.1, 1, .95]));
    s.add(lathe({ prof: [[.06, .52], [.07, .6], [.055, .62]], n: 10, col: RC }));
    // Rücken: Speicherzelle, Mast zur Kollektorscheibe
    s.add(lathe({ prof: [[.0, .14], [.09, .16], [.12, .22], [.12, .44], [.09, .5], [0, .52]], n: 12, col: FR, sz: .8 }), M([0, 0, -.2]));
    if (DETAIL) for (const y of [.27, .33, .39]) s.add(torus(.118, .132, .02, G, { n: 12 }), M([0, y, -.2], [0, 0, 0], [1, 1, .8]));
    s.add(lathe({ prof: [[.032, 0], [.032, .24], [.025, .26]], n: 8, col: FR }), M([0, .46, -.25], [-.18, 0, 0]));
    if (DETAIL) s.add(ball(.05, RC, 8), M([0, .5, -.22]));
    if (F.fins) for (const x of [-1, 1]) s.add(leaf(.42, .16, .022, H, { rib: G }), M([x * .08, .3, -.28], [-.7, x * .5, x * .9]));
    if (F.extra) for (const x of [-1, 1]) s.add(leaf(.24, .1, .03, G, { rib: GD }), M([x * .1, .2, -.3], [-.3, x * .3, x * 2.6]));
    if (DETAIL) {
      cable(s, [[.07, .44, -.27], [.13, .5, -.22], [.18, .45, -.08]], .016, PAL.ink);
      cable(s, [[-.07, .44, -.27], [-.13, .5, -.22], [-.18, .45, -.08]], .016, PAL.ink);
      for (const x of [-1, 1]) cable(s, [[x * .09, .2, -.26], [x * .14, .14, -.12], [x * .1, .12, .05]], .014, GD);
    }
  }
  glowPart(torso, leds.core, lathe({ prof: [[0, -.012], [.045, -.006], [.05, .0], [0, .018]], n: 12, col: W, lines: false }), M([0, .28, .225], XZ));

  /* --- Kopf (Kuppelhelm) --- */
  const head = seg('head', torso, [0, .6, .02]);
  { const s = head.soup;
    s.add(lathe({ prof: [[.08, 0], [.11, .04], [.125, .1], [.12, .15], [.09, .2], [.04, .222], [0, .225]], n: 14, col: H, sz: 1.08 }));
    s.add(block({ w: .12, h: .05, d: .06, col: RC, c: .01 }), M([0, .035, .1]));
    if (DETAIL) for (let i = 0; i < 3; i++) s.add(block({ w: .09, h: .008, d: .02, col: PAL.ink, c: 0, lines: false }), M([0, .022 + i * .013, .131]));
    // Kamm (Blatt, Fraktionsfarbe)
    s.add(leaf(.26, .09, .022, G, { rib: GD }), M([0, .15, -.07], [-1.15, Math.PI / 2, 0], [1, 1, 1]));
    // Ohrkollektoren
    for (const x of [-1, 1]) {
      s.add(lathe({ prof: [[.0, -.015], [.05, -.015], [.055, .0], [.045, .015], [0, .017]], n: 12, col: H, cols: [FR, H, CH, CH] }), M([x * .125, .11, -.01], [0, 0, -x * Math.PI / 2]));
      if (DETAIL) s.add(prism({ r: .006, h: .12, n: 5, col: FR }), M([x * .14, .2, -.04], [-.3, 0, -x * .4]));
    }
  }
  // Visier: Band vorn, leuchtet in model-light
  head.soup.add(glow(lathe({ prof: [[.127, .095], [.127, .13]], arc: 1.6, a0: Math.PI / 2 - .8, n: 8, col: PAL.light, sz: 1.08, lines: false, outline: false })));

  /* --- Kollektorscheibe (Typ-Aufbau Heliostat) --- */
  const disc = seg('disc', torso, [0, .7, -.3], [-.32, 0, 0]); disc.obj.scale.setScalar(.8);
  { const s = disc.soup;
    s.add(torus(.4, .45, .05, H, { n: 24, cols: [H, H, G, FR] }), M([0, 0, 0], XZ));
    s.add(lathe({ prof: [[.045, -.05], [.1, -.04], [.105, .01], [.08, .035], [0, .045]], n: 14, col: FR, cols: [RC, FR, FR, H] }), M([0, 0, 0], XZ));
    if (DETAIL) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; s.add(prism({ r: .012, h: .3, n: 5, col: FR }), M([Math.cos(a) * .25, Math.sin(a) * .25, -.04], [0, 0, a - Math.PI / 2])); }
    s.add(block({ w: .07, h: .07, d: .08, col: FR, c: .012 }), M([0, -.06, -.07]));
  }
  // Timepuls: zehn Bogensegmente vorn auf dem Rand
  for (let i = 0; i < TP_SEGS; i++) {
    const a0 = Math.PI / 2 - (i + .08) / TP_SEGS * Math.PI * 2, a1 = Math.PI / 2 - (i + .92) / TP_SEGS * Math.PI * 2, P = [];
    const k = DETAIL ? 4 : 2;
    for (let j = 0; j <= k; j++) { const a = a0 + (a1 - a0) * j / k; P.push([Math.cos(a) * .412, Math.sin(a) * .412]); }
    for (let j = k; j >= 0; j--) { const a = a0 + (a1 - a0) * j / k; P.push([Math.cos(a) * .44, Math.sin(a) * .44]); }
    glowPart(disc, leds.tp, decal([[P, W]], .029));
  }
  // Rotor mit 8 Spiegelblättern (glühen mit dem Aufheizen, je 5 %)
  const rotor = seg('rotor', disc, [0, 0, .01]);
  if (DETAIL) for (let i = 0; i < PETALS; i++) { const a = (i + .5) / PETALS * Math.PI * 2; rotor.soup.add(prism({ r: .007, h: .3, n: 5, col: FR }), M([Math.cos(a) * .25, Math.sin(a) * .25, 0], [0, 0, a - Math.PI / 2])); }
  for (let i = 0; i < PETALS; i++) {
    const p = seg('petal' + i, rotor, [0, 0, 0], [0, 0, -i / PETALS * Math.PI * 2], 'ZXY');
    const ri = .1, ro = .38, ti = Math.tan(Math.PI / PETALS), P = [[-ri * ti * .8, ri], [ri * ti * .8, ri], [ro * ti * .9, ro * .96], [ro * ti * .55, ro], [-ro * ti * .55, ro], [-ro * ti * .9, ro * .96]];
    p.soup.add(slab(P, .016, { col: CH, back: FR, c: .004 }));
    glowPart(p, leds.heat, decal([[P.map(([x, y]) => [x * .78, ri + (y - ri) * .92 + .012]), W]], .0115));
    p.i = i;
  }
  glowPart(disc, leds.core, lathe({ prof: [[0, .045], [.05, .045], [0, .052]], n: 12, col: W, lines: false }), M([0, 0, 0], XZ));

  /* --- Schultern (Kuppeln mit Blatt) --- */
  for (const sd of [1, -1]) {
    const L = sd > 0 ? 'L' : 'R';
    const pa = seg('pauldron' + L, torso, [sd * .27, .46, 0], [0, 0, -sd * .35]);
    pa.soup.add(lathe({ prof: [[.105, -.05], [.11, -.015], [.09, .035], [.05, .062], [0, .07]], n: 14, col: H, sz: 1.1 }), M([sd * .03, 0, 0]));
    pa.soup.add(leaf(.22, .13, .022, G, { rib: GD }), M([sd * .03, .065, .09], [-1.35, 0, 0]));
    if (F.extra) pa.soup.add(leaf(.2, .12, .02, H, { rib: false }), M([sd * .12, -.02, 0], [0, sd * Math.PI / 2, Math.PI - sd * .2]));
    if (DETAIL) pa.soup.add(torus(.103, .118, .016, FR, { n: 14 }), M([sd * .03, -.04, 0], [0, 0, 0], [1, 1, 1.1]));
  }

  /* --- Arme (greifen per IK an die Kanone) --- */
  const ARM = { a: .29, b: .33 };
  for (const sd of [1, -1]) {
    const L = sd > 0 ? 'L' : 'R';
    const arm = seg('arm' + L, torso, [sd * .3, .42, 0], [.2, 0, sd * .15]);
    { const s = arm.soup;
      s.add(ball(.075, RC, 10));
      s.add(lathe({ prof: [[.05, -.27], [.068, -.2], [.078, -.1], [.07, -.03], [.055, 0]], n: 12, col: H, sz: .95 }));
      if (DETAIL) s.add(torus(.066, .08, .014, FR, { n: 12 }), M([0, -.22, 0]));
      s.add(ball(.055, RC, 8), M([0, -ARM.a, 0]));
    }
    anchor(arm, 'armA' + L, [0, -.12, -.07]);
    const fa = seg('fore' + L, arm, [0, -ARM.a, 0], [-.9, 0, 0]);
    { const s = fa.soup;
      s.add(lathe({ prof: [[.04, -.25], [.06, -.2], [.072, -.09], [.06, -.02], [.045, 0]], n: 12, col: H, sz: .9 }));
      s.add(leaf(.22, .09, .02, sd > 0 ? H : G, { rib: GD }), M([sd * .05, -.03, 0], [0, sd * Math.PI / 2, Math.PI - sd * .1]));
      if (F.extra) s.add(leaf(.18, .1, .025, H, { rib: false }), M([0, -.05, .05], [-.1, 0, Math.PI]));
      if (DETAIL) s.add(torus(.04, .055, .018, G, { n: 10 }), M([0, -.24, 0]));
    }
    anchor(fa, 'armB' + L, [0, -.1, -.06]);
    pistons.push({ a: 'armA' + L, b: 'armB' + L, r: .02, rr: .011, hl: .08 });
    const hand = seg('hand' + L, fa, [0, -.26, 0]);
    { const s = hand.soup;
      s.add(block({ w: .08, h: .08, d: .1, col: FR, c: .015 }), M([0, -.035, 0]));
      s.add(block({ w: .085, h: .05, d: .06, tw: .8, col: RC, c: .012 }), M([0, -.07, .035], [.6, 0, 0]));
      s.add(block({ w: .03, h: .06, d: .03, col: RC, c: .006 }), M([-sd * .045, -.04, .04], [.4, 0, -sd * .4]));
    }
  }

  /* --- Linsenkanone (Signaturwaffe Sonnenstrahl, Zweihand) --- */
  const gun = seg('gun', torso, [-.05, .2, .22]);
  { const s = gun.soup;
    // Speicherzelle hinten
    s.add(lathe({ prof: DETAIL ? [[0, -.3], [.06, -.29], [.07, -.25], [.07, -.13], [.06, -.11]] : [[0, -.29], [.07, -.27], [.07, -.11]], n: 12, col: FR }), M([0, 0, 0], XZ));
    if (DETAIL) for (const z of [-.23, -.19, -.15]) s.add(torus(.068, .078, .018, G, { n: 12 }), M([0, 0, z], XZ));
    // Gehäuse
    s.add(lathe({ prof: [[.06, -.12], [.085, -.08], [.095, .02], [.09, .14], [.07, .2], [.055, .22]], n: 14, col: H, sz: .82 }), M([0, 0, 0], XZ));
    s.add(slab([[-.05, -.1], [.05, -.1], [.04, .12], [-.04, .12]], .02, { col: FR }), M([0, .085, .02], [-Math.PI / 2, 0, 0]));
    // Lauf
    s.add(lathe({ prof: [[.045, .2], [.045, .42], [.06, .46], [.06, .48]], n: 12, col: FR }), M([0, 0, 0], XZ));
    // Linsenfassung (großer Ring) mit Streben
    s.add(torus(.12, .155, .05, H, { n: 20, cols: [FR, H, G, H] }), M([0, 0, .53], XZ));
    if (DETAIL) for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 2, d = V(Math.cos(a) * .1, Math.sin(a) * .1, 0); const p0 = V(Math.cos(a) * .05, Math.sin(a) * .05, .43), p1 = V(Math.cos(a) * .135, Math.sin(a) * .135, .52); cable(s, [p0.toArray(), p1.toArray()], .012, FR); void d; }
    // Kühlrippen (Blätter, Fraktionsfarbe)
    for (let i = 0; i < (DETAIL ? 3 : 1); i++) s.add(leaf(.16 - i * .02, .06, .014, G, { rib: false }), M([0, .085, -.05 + i * .07], [-.95, 0, 0]));
    // Griffe
    s.add(block({ w: .04, h: .12, d: .05, col: RC, c: .01 }), M([0, -.1, -.08], [-.3, 0, 0]));
    s.add(block({ w: .04, h: .11, d: .045, col: RC, c: .01 }), M([0, -.1, .17], [.15, 0, 0]));
    s.add(block({ w: .05, h: .03, d: .07, col: FR, c: .008 }), M([0, -.055, .17]));
    // Visierlinse
    if (DETAIL) s.add(block({ w: .03, h: .035, d: .06, col: FR, c: .006 }), M([.06, .09, .1]));
    if (DETAIL) s.add(glow(block({ w: .02, h: .02, d: .008, col: PAL.light, c: .003, lines: false })), M([.06, .09, .132]));
    if (DETAIL) {
      s.add(stripes(.12, .025, .016, G, PAL.ink), M([.0925, 0, .02], [0, Math.PI / 2, 0]));
      cable(s, [[-.05, -.03, -.14], [-.08, -.07, -.05], [-.06, -.07, .08]], .012, PAL.ink);
    }
  }
  // Spulen am Lauf, Sammellinse: leuchten mit dem Aufheizen
  for (const z of [.27, .32, .37]) glowPart(gun, leds.coil, torus(.048, .066, .022, W, { n: 12 }), M([0, 0, z], XZ));
  glowPart(gun, leds.lens, lathe({ prof: [[0, -.024], [.07, -.016], [.122, 0], [.07, .016], [0, .024]], n: 18, col: W, lines: false }), M([0, 0, .53], XZ));
  anchor(gun, 'gripR', [0, -.13, -.09]);
  anchor(gun, 'gripL', [0, -.13, .18]);
  anchor(gun, 'muzzle', [0, 0, .56]);

  for (const k in S) finalize(S[k].soup, S[k].obj);
  // Sehnen an Knien und Ellbogen
  const pistonGroup = new THREE.Group();
  for (const p of pistons) {
    const g = new THREE.Group(), hs = new Soup(), rs = new Soup();
    hs.add(prism({ r: p.r, h: p.hl, n: 8, col: PAL.frame, c: .005 }), M([0, p.hl / 2, 0]));
    hs.add(prism({ r: p.r * 1.3, h: .016, n: 8, col: G }), M([0, p.hl, 0]));
    rs.add(prism({ r: p.rr, h: 1, n: 6, col: PAL.chrome }), M([0, .5, 0]));
    const ho = new THREE.Group(), ro = new THREE.Group(); g.add(ho, ro);
    finalize(hs, ho); finalize(rs, ro);
    p.g = g; p.ho = ho; p.ro = ro; pistonGroup.add(g);
  }
  return { model, S, anchors, leds, pistons, pistonGroup, frame: F, arm: ARM, stats: { ...STATS } };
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
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 6), new THREE.MeshBasicMaterial({ color: PAL.floor }));
  floor.rotation.x = -Math.PI / 2; floor.rotation.z = Math.PI / 6; floor.renderOrder = -2; scene.add(floor);
  const L = [], R = 1 / Math.sqrt(3);
  for (let q = -7; q <= 7; q++) for (let r = -7; r <= 7; r++) {
    const x = (q + r / 2) * 1, z = r * Math.sqrt(3) / 2;
    if (Math.hypot(x, z) > 6.6) continue;
    for (let i = 0; i < 6; i++) {
      const a0 = i * Math.PI / 3 + Math.PI / 6, a1 = a0 + Math.PI / 3;
      L.push(x + Math.cos(a0) * R, .001, z + Math.sin(a0) * R, x + Math.cos(a1) * R, .001, z + Math.sin(a1) * R);
    }
  }
  const lines = new THREE.Mesh(lineGeometry(L), lineMaterial(PAL.floorLine, 1.5)); lines.frustumCulled = false; lines.renderOrder = -1; scene.add(lines);
}
function makeRing(r0, r1, mat) {
  const g = new THREE.Group();
  for (const [a0, a1] of [[.12, Math.PI - .12], [Math.PI + .12, Math.PI * 2 - .12]]) {
    const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40, 1, a0, a1 - a0), mat);
    m.rotation.x = -Math.PI / 2; m.position.y = .006; m.renderOrder = 1; g.add(m);
    const L = [];
    for (const rr of [r0, r1]) for (let i = 0; i < 40; i++) { const a = a0 + (a1 - a0) * i / 40, b = a0 + (a1 - a0) * (i + 1) / 40; L.push(Math.cos(a) * rr, .008, -Math.sin(a) * rr, Math.cos(b) * rr, .008, -Math.sin(b) * rr); }
    for (const a of [a0, a1]) L.push(Math.cos(a) * r0, .008, -Math.sin(a) * r0, Math.cos(a) * r1, .008, -Math.sin(a) * r1);
    const l = new THREE.Mesh(lineGeometry(L), lineMaterial(PAL.ink, 2)); l.frustumCulled = false; l.renderOrder = 2; g.add(l);
  }
  return g;
}
const ringMat = new THREE.MeshBasicMaterial({ color: PAL.player });
const ring = makeRing(.62, .8, ringMat); scene.add(ring);

/* Übungsziel: neutraler Pfosten mit Zielplatte, Ring in der Gegenfarbe */
const target = new THREE.Group(); target.position.copy(TGT); target.rotation.y = Math.PI; scene.add(target);
const tRingMat = new THREE.MeshBasicMaterial({ color: PAL.enemy });
target.add(makeRing(.36, .46, tRingMat));
const scorch = { list: [] };
{
  DETAIL = true;
  const s = new Soup();
  s.add(prism({ r: .26, r2: .22, h: .07, n: 6, col: PAL.recess, c: .012 }), M([0, .035, 0]));
  s.add(prism({ r: .15, r2: .13, h: .36, n: 6, col: PAL.frame, c: .015 }), M([0, .25, 0]));
  s.add(prism({ r: .17, h: .05, n: 6, col: PAL.recess, c: .01 }), M([0, .45, 0]));
  s.add(prism({ r: .15, r2: .1, h: .32, n: 6, col: PAL.steel, c: .015 }), M([0, .64, 0]));
  s.add(prism({ r: .1, r2: .07, h: .06, n: 6, col: PAL.frame, c: .01 }), M([0, .83, 0]));
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; s.add(stripes(.11, .035, .02, PAL.ink, PAL.ground), M([Math.sin(a) * .119, .37, Math.cos(a) * .119], [0, a, 0])); }
  finalize(s, target);
  const g = new Soup(); g.add(prism({ r: .162, r2: .118, h: .2, n: 6, col: new THREE.Color(1, 1, 1) }), M([0, .64, 0]));
  const o = new THREE.Group(); target.add(o); const mat = new THREE.MeshBasicMaterial({ color: PAL.fire.clone() }); finalize(g, o, { mat, shadow: false }); scorch.o = o; scorch.mat = mat; o.visible = false;
}
const HIT = V(0, .64, -.15).add(TGT);

/* Strahl: zwei Prismen (Mantel in Hitzefarbe, Kern hell), jedes Bild zwischen Linse und Ziel */
const beam = new THREE.Group(); scene.add(beam);
const beamMat = new THREE.MeshBasicMaterial({ color: PAL.electro.clone() }), coreMat = new THREE.MeshBasicMaterial({ color: PAL.light.clone() });
{
  DETAIL = true;
  const a = new Soup(); a.add(lathe({ prof: [[1, 0], [1, 1]], caps: false, n: 6, col: W0(), lines: false }));
  const b = new Soup(); b.add(lathe({ prof: [[.45, -.01], [.45, 1.01]], caps: false, n: 6, col: W0(), lines: false }));
  const oa = new THREE.Group(), ob = new THREE.Group(); beam.add(oa, ob);
  finalize(a, oa, { mat: beamMat, shadow: false }); finalize(b, ob, { mat: coreMat, shadow: false });
  ob.children.forEach(c => { if (c.material === outlineMat) c.visible = false; c.renderOrder = 6; });
  oa.children.forEach(c => c.renderOrder = c.material === outlineMat ? 4 : 5);
  beam.visible = false;
}
function W0() { return new THREE.Color(1, 1, 1); }
// Treffer-Glut: Lichtblitz am Ziel
const flare = new THREE.Group(); scene.add(flare);
const flareMat = new THREE.MeshBasicMaterial({ color: PAL.light.clone() });
{ const s = new Soup(); s.add(prism({ r: 1, h: .02, n: 8, col: W0() }), M([0, 0, 0], [Math.PI / 2, 0, 0])); finalize(s, flare, { mat: flareMat, shadow: false }); flare.position.copy(HIT); flare.lookAt(0, HIT.y, 0); flare.visible = false; }
// Druckwelle bei Brennpunkt
const fx = new THREE.Group(); scene.add(fx);
const waveMat = new THREE.MeshBasicMaterial({ color: PAL.fire, transparent: true, opacity: 0 });
const wave = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48), waveMat); wave.rotation.x = -Math.PI / 2; wave.position.y = .012; wave.renderOrder = 4; fx.add(wave);
const waveLineMat = lineMaterial(PAL.ink, 2, 0);
{
  const L = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, b = (i + 1) / 48 * Math.PI * 2; L.push(Math.cos(a), .014, Math.sin(a), Math.cos(b), .014, Math.sin(b)); }
  const wl = new THREE.Mesh(lineGeometry(L), waveLineMat); wl.frustumCulled = false; wl.renderOrder = 5; wave.add(wl); wl.rotation.x = Math.PI / 2;
}
// Funken und Glutteilchen (unbeleuchtet, Hitzefarben)
const sparkSoup = new Soup(); DETAIL = true; sparkSoup.add(block({ w: .04, h: .04, d: .04, col: W0(), c: .008, lines: false }));
const sparks = [];
for (let i = 0; i < 26; i++) { const o = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ color: PAL.electro.clone() }); finalize(sparkSoup, o, { mat, shadow: false }); o.visible = false; scene.add(o); sparks.push({ o, mat, v: V(0, 0, 0), t: 1, life: 1 }); }

/* ---------- Zustand ---------- */
const state = { frame: 'balanced', lod: 0, team: 'player', cam: 'iso', spin: false, heat: 0, tp: 4, explode: 0, walk: false, fire: false, burst: -1, yaw: Math.PI / 4, pitch: .62, zoom: 1, shake: 0 };
let Z = null;
const stat = (k, v) => { const el = root.querySelector(`[data-stat="${k}"]`); if (el) el.textContent = v; };
function rebuild() {
  if (Z) { scene.remove(Z.model, Z.pistonGroup); Z.model.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  Z = buildZenith(state.frame, state.lod);
  scene.add(Z.model, Z.pistonGroup);
  U.uGloss.value = Z.frame.gloss; U.uPhase.value = Z.frame.phase;
  toonMat.transparent = Z.frame.phase > 0;
  ring.scale.setScalar(Z.frame.scale[0]);
  stat('tris', Z.stats.tris.toLocaleString('de-DE'));
  stat('parts', Z.stats.parts);
}

/* ---------- Animation ---------- */
const tmpA = V(0, 0, 0), tmpB = V(0, 0, 0), tmpC = V(0, 0, 0), qa = new THREE.Quaternion(), mB = new THREE.Matrix4();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
let last = performance.now(), T = 0, emberT = 0, readT = 0;
const aim = V(0, 0, 0);
function setRot(s, x = 0, y = 0, z = 0) { if (!s) return; s.obj.rotation.set(s.base.r.x + x, s.base.r.y + y, s.base.r.z + z); }

/* Zwei-Glieder-IK: Oberarm (Knochen entlang −y) und Unterarm, Ellbogen zeigt zur Polrichtung */
function solveArm(up, fore, target, pole, a, b) {
  up.obj.parent.updateWorldMatrix(true, false);
  const Sp = up.obj.getWorldPosition(tmpA).clone();
  const d = target.clone().sub(Sp), dist = clamp(d.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3), dh = d.normalize();
  const cosA = clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  const perp = pole.clone().addScaledVector(dh, -pole.dot(dh)).normalize();
  const E = Sp.clone().addScaledVector(dh, a * cosA).addScaledVector(perp, a * sinA);
  const yAx = Sp.clone().sub(E).normalize();
  const toT = target.clone().sub(E); const zAx = toT.clone().addScaledVector(yAx, -toT.dot(yAx)).normalize();
  const xAx = yAx.clone().cross(zAx).normalize();
  mB.makeBasis(xAx, yAx, zAx); const wq = new THREE.Quaternion().setFromRotationMatrix(mB);
  up.obj.parent.getWorldQuaternion(qa);
  up.obj.quaternion.copy(qa.invert().multiply(wq));
  const bend = Math.acos(clamp(-yAx.dot(toT.normalize()), -1, 1));
  fore.obj.quaternion.setFromAxisAngle(V(1, 0, 0), -bend);
}

function startBurst() { if (state.burst >= 0) return; state.burst = 0; state.ignited = false; if (state.explode > 0) state.explode = 0; }

function animate(dt) {
  T += dt; U.uTime.value = T;
  const S = Z.S, st = state;
  // Strahl, Aufheizen und Timepuls
  let beamOn = st.fire, thick = 0, fold = 0, spin = .18, focus = 0;
  if (st.fire) { st.heat = Math.min(40, st.heat + 5 * dt); if (st.burst < 0) { st.tp = Math.min(10, st.tp + dt); if (st.tp >= 10) startBurst(); } }
  if (st.burst >= 0) {
    st.burst += dt; const t = st.burst;
    if (t < .55) { focus = ease(t / .55); st.heat = Math.max(st.heat, 40 * focus); }
    else if (t < 3.55) { focus = 1; thick = 1; beamOn = true; if (!st.ignited) { st.ignited = true; ignite(); } }
    else { focus = 1 - ease(clamp((t - 3.55) / .6)); }
    spin += focus * 5;
    if (t > 4.15) { st.burst = -1; }
  }
  const hk = st.heat / 40;
  fold = .12 + hk * .1 + focus * .28;
  // Grundhaltung + Atmen + Laufen
  const br = Math.sin(T * 2.3);
  let hipY = .8 + br * .005, torsoX = br * .01, legL = 0, legR = 0, kneeL = 0, kneeR = 0;
  if (st.walk) {
    const ph = T * 5.6;
    legL = Math.sin(ph) * .4; legR = -legL;
    kneeL = Math.max(0, -Math.cos(ph)) * .65; kneeR = Math.max(0, Math.cos(ph)) * .65;
    hipY += Math.abs(Math.sin(ph)) * .03 - .018; torsoX += .04;
    S.torso.obj.rotation.y = Math.sin(ph) * .05;
  } else S.torso.obj.rotation.y = 0;
  const brace = thick * .03;
  S.hips.obj.position.y = hipY - brace;
  setRot(S.torso, torsoX - thick * .05);
  S.torso.obj.rotation.y = st.walk ? Math.sin(T * 5.6) * .05 : 0;
  setRot(S.thighL, legL - brace * 2.2); setRot(S.thighR, legR - brace * 2.2);
  setRot(S.shinL, kneeL + brace * 4); setRot(S.shinR, kneeR + brace * 4);
  setRot(S.footL, -(legL + kneeL) * .8 - brace * 1.8); setRot(S.footR, -(legR + kneeR) * .8 - brace * 1.8);
  setRot(S.head, Math.sin(T * .6) * .03 - thick * .05, (beamOn ? -.1 : Math.sin(T * .4) * .25), 0);
  // Scheibe folgt der Sonne; Rotor dreht, Blätter bündeln (Brennpunkt)
  setRot(S.disc, Math.sin(T * .31) * .04 + focus * .2, Math.sin(T * .23) * .08, 0);
  S.rotor.obj.rotation.z -= dt * spin;
  for (let i = 0; i < PETALS; i++) { const p = S['petal' + i]; p.obj.rotation.x = fold + Math.sin(T * 3 + i) * .015 * (1 - focus); }
  // Explosionsansicht
  const e = st.explode;
  for (const k in S) {
    const s = S[k]; if (k === 'hips' || k === 'rotor' || k.startsWith('petal')) continue;
    s.obj.position.copy(s.base.p).multiplyScalar(1 + e * .55);
  }
  if (e > 0) { S.hips.obj.position.y = hipY + e * .25; S.disc.obj.position.z = S.disc.base.p.z - e * .35; S.rotor.obj.position.z = .01 + e * .12; for (let i = 0; i < PETALS; i++) S['petal' + i].obj.position.set(0, 0, e * .06); }
  else { S.rotor.obj.position.z = .01; for (let i = 0; i < PETALS; i++) S['petal' + i].obj.position.set(0, 0, 0); }
  // Kanone zielt (Ruhe: tief, beim Feuern auf die Zielplatte), Rückstoß
  const aimK = beamOn || focus > 0 ? 1 : .0;
  const want = tmpC.set(HIT.x, HIT.y * (aimK ? 1 : .15), HIT.z * (aimK ? 1 : .7));
  aim.lerp(want, 1 - Math.exp(-dt * 8)); if (aim.lengthSq() === 0) aim.copy(want);
  Z.model.updateMatrixWorld(true);
  S.gun.obj.position.copy(S.gun.base.p).multiplyScalar(1 + e * .55);
  S.gun.obj.position.z += beamOn ? -(thick ? .014 : .006) * (.5 + .5 * Math.sin(T * (thick ? 70 : 45))) : 0;
  if (e < .02) {
    const loc = Z.model.worldToLocal(aim.clone());
    S.gun.obj.lookAt(Z.model.localToWorld(loc));
  } else S.gun.obj.quaternion.copy(S.gun.base.q);
  // Arme greifen die Griffe
  Z.model.updateMatrixWorld(true);
  if (e < .02) for (const [L, sd] of [['L', 1], ['R', -1]]) {
    const g = Z.anchors['grip' + L].getWorldPosition(V(0, 0, 0));
    const pole = Z.model.localToWorld(V(sd * .9, -.5, -.6)).sub(Z.model.localToWorld(V(0, 0, 0))).normalize();
    const sc = Z.frame.scale;
    solveArm(S['arm' + L], S['fore' + L], g, pole, Z.arm.a * sc[1], (Z.arm.b) * sc[1]);
  } else for (const L of ['L', 'R']) { S['arm' + L].obj.quaternion.copy(S['arm' + L].base.q); S['fore' + L].obj.quaternion.copy(S['fore' + L].base.q); }
  // Leuchtteile
  const hn = Math.round(st.heat / 5), hc = heatCol(hk), full = hn >= PETALS;
  Z.leds.heat.forEach((l, i) => {
    const idx = (i) % PETALS; l.o.visible = idx < hn;
    l.mat.color.copy(hc); if (full) l.mat.color.lerp(W, (Math.sin(T * 6 + i * .7) * .5 + .5) * .25);
  });
  const tpn = st.tp, ready = st.tp >= 10;
  Z.leds.tp.forEach((l, i) => {
    if (ready) l.mat.color.copy(PAL.time).lerp(W, (Math.sin(T * 8) * .5 + .5) * .45);
    else l.mat.color.copy(i < Math.floor(tpn + 1e-6) ? PAL.time : i < tpn ? PAL.time.clone().lerp(LED_OFF, .6) : LED_OFF);
  });
  const coldGlass = PAL.frost.clone().lerp(PAL.chrome, .45);
  const flick = beamOn ? (Math.sin(T * (thick ? 60 : 30)) * .5 + .5) : 0;
  Z.leds.lens.forEach(l => l.mat.color.copy(coldGlass).lerp(hc, hk > 0 || beamOn ? .35 + .65 * Math.max(hk, beamOn ? .5 : 0) : 0).lerp(W, flick * .3));
  Z.leds.coil.forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(hc, clamp(hk * 3 - i)).lerp(W, beamOn ? flick * .2 : 0));
  Z.leds.core.forEach(l => l.mat.color.copy(PAL.light).lerp(hc, hk).lerp(W, (Math.sin(T * 2) * .5 + .5) * .2));
  // Sehnen
  Z.model.updateMatrixWorld(true);
  const sc = Z.frame.scale[0];
  for (const p of Z.pistons) {
    p.g.visible = e < .02;
    Z.anchors[p.a].getWorldPosition(tmpA); Z.anchors[p.b].getWorldPosition(tmpB);
    const d = tmpB.clone().sub(tmpA), len = d.length();
    p.g.position.copy(tmpA); p.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    p.ho.scale.setScalar(sc); p.ro.scale.set(sc, len, sc);
  }
  // Strahl
  beam.visible = beamOn && e < .02;
  if (beam.visible) {
    Z.anchors.muzzle.getWorldPosition(tmpA);
    const d = HIT.clone().sub(tmpA), len = d.length();
    beam.position.copy(tmpA); beam.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    const r = (thick ? .062 : .03) * (1 + .18 * Math.sin(T * (thick ? 55 : 35)));
    beam.children[0].scale.set(r, len, r); beam.children[1].scale.set(r, len, r);
    beamMat.color.copy(hc); coreMat.color.copy(PAL.light).lerp(W, .5);
  }
  flare.visible = beam.visible;
  if (flare.visible) { const s = (thick ? .2 : .12) * (1 + .25 * Math.sin(T * 40)); flare.scale.setScalar(s); flareMat.color.copy(PAL.light).lerp(hc, .3); }
  scorch.o.visible = st.heat > 0 || beamOn;
  scorch.o.scale.set(1, .25 + hk * .75, 1); scorch.mat.color.copy(PAL.electro).lerp(PAL.fire, hk).lerp(PAL.ink, beamOn ? 0 : .55);
  // Glut am Ziel
  emberT -= dt;
  if (beam.visible && emberT <= 0) {
    emberT = thick ? .02 : .06;
    const sp = sparks.find(p => p.t >= 1);
    if (sp) { sp.o.position.copy(HIT); sp.t = 0; sp.life = .5 + Math.random() * .6; sp.v.set((Math.random() - .5) * 1.2, .4 + Math.random() * 1.2, -(Math.random()) * .9); sp.mat.color.copy(Math.random() < .5 ? PAL.electro : PAL.fire); sp.o.rotation.set(Math.random() * 3, Math.random() * 3, 0); }
  }
  for (const p of sparks) {
    if (p.t >= 1) { p.o.visible = false; continue; }
    p.t += dt / p.life; p.o.visible = true; p.v.y -= 2.2 * dt; p.o.position.addScaledVector(p.v, dt);
    p.o.scale.setScalar(Math.max(.01, (1 - p.t) * (p.big ? 1.6 : 1)));
  }
  const w = wave.userData;
  if (w.t !== undefined && w.t < 1) {
    w.t += dt / .8; const k = clamp(w.t), r = .3 + (1.6 - .3) * (1 - Math.pow(1 - k, 3));
    wave.scale.setScalar(r); waveMat.opacity = .9 * (1 - k); waveLineMat.uniforms.uA.value = 1 - k;
  } else { waveMat.opacity = 0; waveLineMat.uniforms.uA.value = 0; }
  U.uFlash.value = Math.max(0, U.uFlash.value - dt * 3);
  st.shake = Math.max(0, st.shake - dt * 2.5);
  readT -= dt; if (readT <= 0 && (st.fire || st.burst >= 0)) { readT = .1; syncUI(); }
}
function ignite() {
  wave.userData.t = 0; U.uFlash.value = .8; state.shake = .6; state.tp = 0;
  for (const p of sparks) { p.o.position.copy(HIT); p.t = 0; p.life = .7 + Math.random() * .6; p.big = true; const a = Math.random() * Math.PI * 2; p.v.set(Math.cos(a) * 1.4, .8 + Math.random() * 1.6, Math.sin(a) * 1.4); p.mat.color.copy(Math.random() < .5 ? PAL.electro : PAL.fire); }
  setTimeout(() => sparks.forEach(p => p.big = false), 900);
}

/* ---------- Kamera ---------- */
function placeCamera() {
  const w = view.clientWidth, h = view.clientHeight, asp = w / Math.max(1, h);
  const span = (3.75 + state.explode * .9) / state.zoom / Math.min(1, asp / 1.05);
  cam.left = -span * asp / 2; cam.right = span * asp / 2; cam.top = span / 2; cam.bottom = -span / 2; cam.updateProjectionMatrix();
  const tgt = V(0, .9 * (Z ? Z.frame.scale[1] : 1) + state.explode * .3, .75), R = 20;
  const sh = state.shake * .03;
  cam.position.set(tgt.x + Math.sin(state.yaw) * Math.cos(state.pitch) * R + (Math.random() - .5) * sh, tgt.y + Math.sin(state.pitch) * R + (Math.random() - .5) * sh, tgt.z + Math.cos(state.yaw) * Math.cos(state.pitch) * R);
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
  if (!drag) return;
  if (state.cam === 'iso') setCam('free');
  state.yaw -= (e.clientX - drag.x) * .01; state.pitch = clamp(state.pitch + (e.clientY - drag.y) * .006, .08, 1.35);
  drag = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointerup', () => drag = null);
canvas.addEventListener('wheel', e => { if (state.cam !== 'free') return; e.preventDefault(); state.zoom = clamp(state.zoom * (e.deltaY > 0 ? .92 : 1.08), .6, 3); }, { passive: false });

/* ---------- Bedienfeld ---------- */
function setCam(m) { state.cam = m; if (m === 'iso') { state.yaw = Math.PI / 4; state.pitch = .62; state.zoom = 1; } syncUI(); }
function syncUI() {
  root.querySelectorAll('[data-set]').forEach(b => { const [k, v] = b.dataset.set.split(':'); b.classList.toggle('is-on', String(state[k]) === v); b.setAttribute('aria-pressed', String(state[k]) === v); });
  root.querySelector('[data-range="heat"]').value = Math.floor(state.heat / 5) * 5;
  root.querySelector('[data-range="tp"]').value = Math.floor(state.tp);
  root.querySelector('[data-range="explode"]').value = Math.round(state.explode * 100);
  stat('heat', `+${Math.floor(state.heat / 5) * 5} %`); stat('tp', state.tp >= 10 ? 'bereit' : `${Math.floor(state.tp)} / 10 s`); stat('explode', `${Math.round(state.explode * 100)} %`);
  root.querySelector('[data-act="fire"]').classList.toggle('is-on', state.fire);
  root.querySelector('[data-act="walk"]').classList.toggle('is-on', state.walk);
  root.querySelector('[data-act="spin"]').classList.toggle('is-on', state.spin);
  ringMat.color.copy(state.team === 'player' ? PAL.player : PAL.enemy);
  tRingMat.color.copy(state.team === 'player' ? PAL.enemy : PAL.player);
  stat('lod', state.lod === 0 ? 'LOD0 · Hangar' : 'LOD1 · Battle');
}
root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.set) {
    const [k, v] = b.dataset.set.split(':');
    if (k === 'cam') setCam(v);
    else { state[k] = k === 'lod' ? +v : v; if (k === 'frame' || k === 'lod') { rebuild(); resize(); } }
  }
  if (b.dataset.act === 'burst') startBurst();
  if (b.dataset.act === 'fire') { state.fire = !state.fire; if (state.fire && state.explode > 0) state.explode = 0; }
  if (b.dataset.act === 'walk') state.walk = !state.walk;
  if (b.dataset.act === 'spin') { state.spin = !state.spin; if (state.spin && state.cam === 'iso') state.cam = 'free'; }
  syncUI();
});
root.addEventListener('input', e => {
  const r = e.target.dataset.range; if (!r) return;
  if (r === 'heat') state.heat = +e.target.value;
  if (r === 'tp') state.tp = +e.target.value;
  if (r === 'explode') state.explode = +e.target.value / 100;
  syncUI();
});

/* ---------- Start ---------- */
rebuild(); resize(); syncUI();
function loop(now) {
  const dt = state.paused ? 0 : Math.min(.05, (now - last) / 1000); last = now;
  if (state.spin) state.yaw += dt * .45;
  animate(dt); placeCamera();
  renderer.render(scene, cam);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
root.classList.add('is-ready');
root.zenith = state; // für automatische Bildtests
