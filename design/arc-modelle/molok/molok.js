import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

/* ============================================================
   ARC – Molok (Factory 10 · Bulwark · Frontliner)
   Parametrisches Modell aus Bauteilen. Keine Dateien, keine Texturen:
   alle Formen entstehen hier im Code, Farben kommen aus den Tokens.
   ============================================================ */

THREE.ColorManagement.enabled = false; // Token-Hex = Bildschirmfarbe, keine Umrechnung
const root = document.getElementById('molok');
const view = root.querySelector('.mk-view');
const canvas = view.querySelector('canvas');

/* ---------- Farben aus den Tokens ---------- */
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim();
const tok = (n, f) => new THREE.Color(cssVar(n) || f);
const PAL = {
  ink: tok('ink', '#1f2a44'), steel: tok('frame-heavy', '#8b93a1'), alloy: tok('frame-balanced', '#c9d2de'),
  phase: tok('frame-assault', '#7de8d2'), f10: tok('faction-f10', '#e8b923'), floor: tok('arena-floor', '#efe6d2'),
  floorLine: tok('arena-floor-line', '#d9ccb2'), player: tok('team-player', '#2563d9'), enemy: tok('team-enemy', '#f59a2f'),
  combat: tok('pulse-combat', '#d9487a'), ready: tok('perfect-hit', '#ffc21a'), ground: tok('ground', '#fdf8ef'),
  frame: tok('model-frame', '#4b5468'), recess: tok('model-recess', '#353e54'), chrome: tok('model-chrome', '#e9edf3'),
  light: tok('model-light', '#fff3c4'), smoke: tok('model-smoke', '#d8d1c3'), shadow: tok('model-shadow', '#cbc3b3'),
};
const LED_OFF = PAL.recess.clone().lerp(PAL.ink, 0.3);

/* ---------- Bauteil-Kit: Polygone sammeln ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(
  V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'XYZ')), V(...s));
const poly = (pts, col, o = {}) => ({ pts, col, emit: o.emit || 0, line: o.line !== false, dir: o.dir || null });

function newell(pts) {
  const n = V(0, 0, 0);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y);
  }
  return n.normalize();
}

class Soup {
  constructor() { this.P = []; this.N = []; this.O = []; this.C = []; this.E = []; this.L = []; this.tris = 0; this.lk = new Set(); }
  add(shape, m = new THREE.Matrix4()) {
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const polys = shape.polys.map(p => ({ ...p, pts: p.pts.map(v => v.clone().applyMatrix4(m)), dir: p.dir ? p.dir.clone().applyMatrix3(nm).normalize() : null }));
    const all = polys.flatMap(p => p.pts), cen = all.reduce((a, v) => a.add(v), V(0, 0, 0)).multiplyScalar(1 / all.length);
    const sm = new Map(), key = v => `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
    for (const p of polys) {
      let n = newell(p.pts);
      const pc = p.pts.reduce((a, v) => a.add(v), V(0, 0, 0)).multiplyScalar(1 / p.pts.length);
      const ref = p.dir || pc.clone().sub(cen);
      if (n.dot(ref) < 0) { p.pts.reverse(); n.negate(); }
      p.n = n;
      if (shape.outline !== false) for (const v of p.pts) { const k = key(v); sm.set(k, (sm.get(k) || V(0, 0, 0)).add(n)); }
    }
    for (const p of polys) {
      const { pts, n } = p;
      for (let i = 1; i < pts.length - 1; i++) {
        for (const v of [pts[0], pts[i], pts[i + 1]]) {
          this.P.push(v.x, v.y, v.z); this.N.push(n.x, n.y, n.z);
          this.C.push(p.col.r, p.col.g, p.col.b); this.E.push(p.emit);
          const o = shape.outline === false ? V(0, 0, 0) : sm.get(key(v)).clone().normalize();
          this.O.push(o.x, o.y, o.z);
        }
        this.tris++;
      }
      if (p.line) for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], ka = key(a), kb = key(b), k = ka < kb ? ka + kb : kb + ka;
        if (!this.lk.has(k)) { this.lk.add(k); this.L.push(a.x, a.y, a.z, b.x, b.y, b.z); }
      }
    }
    if (shape.outline === false) this.decal = true;
    return this;
  }
}

/* Volumen mit Fasen: jede Kante wird gebrochen, jede Ecke abgeschnitten */
function bevelSolid(verts, faces, c, colOf, lineFaces = true) {
  const polys = [];
  if (!c) { faces.forEach((f, fi) => polys.push(poly(f.map(i => verts[i]), colOf(fi), { line: lineFaces === true || lineFaces(fi) }))); return { polys }; }
  const fp = faces.map(f => f.map((vi, k) => {
    const v = verts[vi], a = verts[f[(k + f.length - 1) % f.length]], b = verts[f[(k + 1) % f.length]];
    return v.clone().addScaledVector(a.clone().sub(v).normalize(), c).addScaledVector(b.clone().sub(v).normalize(), c);
  }));
  faces.forEach((f, fi) => polys.push(poly(fp[fi], colOf(fi), { line: lineFaces === true || lineFaces(fi) })));
  const em = new Map();
  faces.forEach((f, fi) => f.forEach((vi, k) => {
    const vj = f[(k + 1) % f.length], key = vi < vj ? vi + '_' + vj : vj + '_' + vi;
    const en = { fi, a: fp[fi][k], b: fp[fi][(k + 1) % f.length], vi };
    const e = em.get(key);
    if (e) {
      const pA = en.vi === e.vi ? en.a : en.b, pB = en.vi === e.vi ? en.b : en.a;
      const same = colOf(e.fi).equals(colOf(fi));
      polys.push(poly([e.a, e.b, pB, pA], same ? colOf(fi) : colOf(-1), { line: false }));
    } else em.set(key, en);
  }));
  verts.forEach((v, vi) => {
    const pts = []; faces.forEach((f, fi) => { const k = f.indexOf(vi); if (k >= 0) pts.push(fp[fi][k]); });
    if (pts.length === 3) polys.push(poly(pts, colOf(-1), { line: false }));
  });
  return { polys };
}

let DETAIL = true; // Detailstufe beim Bauen: true = LOD0 (Hangar), false = LOD1 (Kampf)

/* Quader / Keilblock: unten w×d, oben (w·tw)×(d·td), Oberseite versetzt um ox/oz */
const FACE = { bottom: 0, top: 1, back: 2, px: 3, front: 4, nx: 5 };
function block(o) {
  const { w, h, d } = o, tw = o.tw ?? 1, td = o.td ?? 1, ox = o.ox ?? 0, oz = o.oz ?? 0;
  const bw = w / 2, bd = d / 2, TW = w * tw / 2, TD = d * td / 2, y0 = -h / 2, y1 = h / 2;
  const v = [V(-bw, y0, -bd), V(bw, y0, -bd), V(bw, y0, bd), V(-bw, y0, bd), V(-TW + ox, y1, -TD + oz), V(TW + ox, y1, -TD + oz), V(TW + ox, y1, TD + oz), V(-TW + ox, y1, TD + oz)];
  const F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  const fc = {}; for (const k in FACE) if (o[k]) fc[FACE[k]] = o[k];
  const c = DETAIL ? (o.c ?? 0.02) : 0;
  return bevelSolid(v, F, Math.min(c, w * .3, h * .3, d * .3), fi => fc[fi] || o.col, o.lines === false ? () => false : true);
}
/* Prisma (Zylinder in Low-Poly) entlang y; r2 = Radius oben */
function prism(o) {
  const n = DETAIL ? (o.n ?? 8) : Math.max(5, Math.min(o.n ?? 8, 6)), r = o.r, r2 = o.r2 ?? r, h = o.h, a0 = o.a0 ?? Math.PI / n;
  const v = [];
  for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; v.push(V(Math.cos(a) * r, -h / 2, Math.sin(a) * r)); }
  for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; v.push(V(Math.cos(a) * r2, h / 2, Math.sin(a) * r2)); }
  const F = [[...Array(n).keys()], [...Array(n).keys()].map(i => i + n)];
  for (let i = 0; i < n; i++) F.push([i, (i + 1) % n, (i + 1) % n + n, i + n]);
  const c = DETAIL ? (o.c ?? 0) : 0;
  return bevelSolid(v, F, Math.min(c, r * .3, h * .3), fi => (fi === 1 && o.cap) || (fi === 0 && o.cap) || o.col, fi => fi < 2 || !!o.seams);
}
/* Flache Farbfläche (Abziehbild) in der XY-Ebene, Normale +Z */
const decal = (polys2d, z = 0.004) => ({ outline: false, polys: polys2d.map(([pts, col, emit]) => poly(pts.map(([x, y]) => V(x, y, z)), col, { line: false, dir: V(0, 0, 1), emit })) });
function stripes(w, h, sw, colA, colB, z = 0.004) {
  const P = [[[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], colA]];
  const sl = h * 0.9;
  for (let x = -w / 2 + sw * .5; x + sw + sl <= w / 2 + 1e-6; x += sw * 2) P.push([[[x, -h / 2], [x + sw, -h / 2], [x + sw + sl, h / 2], [x + sl, h / 2]], colB]);
  const a = decal(P.slice(0, 1), z), b = decal(P.slice(1), z + 0.003);
  return { outline: false, polys: [...a.polys, ...b.polys] };
}
const SEGS = { '0': 'abcdef', '1': 'bc', '7': 'abc', 'F': 'aefg', 'M': 'abcef', '-': 'g' };
function sevenSeg(str, hgt, col, z = 0.005) {
  const w = hgt * .52, t = hgt * .15, g = t * .25, sk = .14, P = [];
  const R = (x0, y0, x1, y1) => [[x0 + y0 * sk, y0], [x1 + y0 * sk, y0], [x1 + y1 * sk, y1], [x0 + y1 * sk, y1]];
  [...str].forEach((ch, i) => {
    const x = i * (w + t * 1.6) - (str.length * (w + t * 1.6) - t * 1.6) / 2, H = hgt, m = H / 2;
    const s = {
      a: R(x + g, H - t, x + w - g, H), d: R(x + g, 0, x + w - g, t), g: R(x + g, m - t / 2, x + w - g, m + t / 2),
      f: R(x, m + g, x + t, H - g), b: R(x + w - t, m + g, x + w, H - g), e: R(x, g, x + t, m - g), c: R(x + w - t, g, x + w, m - g),
    };
    for (const k of SEGS[ch] || '') P.push([s[k].map(([px, py]) => [px, py - H / 2]), col]);
  });
  return decal(P, z);
}
function hexEmblem(r, z = 0.004) {
  const hx = rr => [...Array(6).keys()].map(i => [Math.cos(i * Math.PI / 3 + Math.PI / 6) * rr, Math.sin(i * Math.PI / 3 + Math.PI / 6) * rr]);
  const o = hx(r), m = hx(r * .7), P = [];
  for (let i = 0; i < 6; i++) P.push([[o[i], o[(i + 1) % 6], m[(i + 1) % 6], m[i]], PAL.f10]);
  P.push([m, PAL.ink]);
  const t = r * .13, l = r * .48, X = a => [[-l, -t], [l, -t], [l, t], [-l, t]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
  const base = decal(P, z), x = decal([[X(Math.PI / 4), PAL.f10], [X(-Math.PI / 4), PAL.f10]], z + 0.003);
  return { outline: false, polys: [...base.polys, ...x.polys] };
}
/* Kabel: Kette kurzer Prismen */
function cable(soup, pts, r, col) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = V(...pts[i]), b = V(...pts[i + 1]), d = b.clone().sub(a), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), q, V(1, 1, 1));
    soup.add(prism({ r, h: L + r * 1.2, n: 5, col }), m);
  }
}
const glow = sh => (sh.polys.forEach(p => p.emit = 1), sh);
const bolt = (soup, p, r = [Math.PI / 2, 0, 0], size = .022) => DETAIL && soup.add(prism({ r: size, h: .018, n: 6, col: PAL.recess, c: .004 }), M(p, r));

/* ---------- Shader: Toon (3 Stufen), Umriss, Linien, Planarschatten ---------- */
const U = {
  uLight: { value: V(-0.45, 0.85, 0.55).normalize() }, uGloss: { value: 0 }, uPhase: { value: 0 }, uPhaseCol: { value: PAL.phase },
  uRes: { value: new THREE.Vector2(1, 1) }, uInk: { value: PAL.ink }, uTime: { value: 0 }, uFlash: { value: 0 },
};
const toonMat = new THREE.RawShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: U, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  vertexShader: `precision highp float;
in vec3 position; in vec3 normal; in vec3 color; in float emit;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vN; out vec3 vC; out float vE; out vec3 vW;
void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vC=color; vE=emit; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `precision highp float;
in vec3 vN; in vec3 vC; in float vE; in vec3 vW;
uniform vec3 uLight, uPhaseCol, cameraPosition; uniform float uGloss, uPhase, uFlash, uTime;
out vec4 o;
void main(){
  vec3 n=normalize(vN), l=normalize(uLight), v=normalize(cameraPosition-vW);
  float d=dot(n,l);
  vec3 cool=vec3(.80,.85,1.0);
  vec3 c = d>.42 ? vC : d>-.08 ? vC*mix(cool,vec3(1.),.45)*.86 : vC*cool*.66;
  float sp = pow(max(dot(n,normalize(l+v)),0.),36.);
  c += step(.55,sp)*uGloss*.30;
  float f = pow(1.-max(dot(n,v),0.),2.2);
  float ph = uPhase*(1.-step(.03, distance(vC, uPhaseCol)));
  c = mix(c, c*1.04 + f*vec3(1.)*.55, ph);
  float scan = ph*step(.5,fract(vW.y*28.-uTime*1.5))*.07;
  c += scan;
  c = mix(c, vC, vE);
  c = mix(c, vec3(1.,.97,.86), uFlash*(1.-vE)*.55);
  o = vec4(c, mix(1., .58 + f*.4, ph*(1.-vE)));
}`,
});
const outlineMat = new THREE.RawShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: { ...U, uW: { value: 2.4 } }, side: THREE.BackSide,
  vertexShader: `precision highp float;
in vec3 position; in vec3 onrm;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec2 uRes; uniform float uW;
void main(){
  vec4 w=modelMatrix*vec4(position,1.); vec3 nW=normalize(mat3(modelMatrix)*onrm);
  vec4 c=projectionMatrix*viewMatrix*w, cn=projectionMatrix*viewMatrix*vec4(w.xyz+nW*.05,1.);
  vec2 d=(cn.xy/cn.w-c.xy/c.w)*uRes; float L=length(d);
  vec2 dir = L>1e-5 ? d/L : vec2(0.);
  c.xy += dir/uRes*2.*uW*c.w; c.z += .0004*c.w;
  gl_Position=c;
}`,
  fragmentShader: `precision highp float; uniform vec3 uInk; out vec4 o; void main(){ o=vec4(uInk,1.); }`,
});
function lineMaterial(color, width, opacity = 1) {
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, transparent: opacity < 1, depthWrite: opacity >= 1,
    uniforms: { uRes: U.uRes, uW: { value: width }, uCol: { value: color }, uA: { value: opacity } },
    vertexShader: `precision highp float;
in vec3 position; in vec3 pB; in vec2 corner;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec2 uRes; uniform float uW;
void main(){
  mat4 pvm=projectionMatrix*viewMatrix*modelMatrix;
  vec4 a=pvm*vec4(position,1.), b=pvm*vec4(pB,1.);
  vec2 sa=a.xy/a.w*uRes, sb=b.xy/b.w*uRes, d=sb-sa; float L=length(d);
  vec2 dir= L>1e-5? d/L : vec2(1.,0.); vec2 nrm=vec2(-dir.y,dir.x);
  vec4 c=mix(a,b,corner.x);
  c.xy += (nrm*corner.y + dir*(corner.x*2.-1.)*.5)*uW/uRes*c.w;
  c.z -= .0006*c.w;
  gl_Position=c;
}`,
    fragmentShader: `precision highp float; uniform vec3 uCol; uniform float uA; out vec4 o; void main(){ o=vec4(uCol,uA); }`,
  });
}
const crease = lineMaterial(PAL.ink, 1.25);
const shadowMat = new THREE.RawShaderMaterial({
  glslVersion: THREE.GLSL3, depthWrite: false, uniforms: { uLight: U.uLight, uCol: { value: PAL.shadow } },
  polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  vertexShader: `precision highp float; in vec3 position;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 uLight;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vec3 L=normalize(uLight); vec3 p=w.xyz-L*(w.y/L.y); p.y=.003; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: `precision highp float; uniform vec3 uCol; out vec4 o; void main(){ o=vec4(uCol,1.); }`,
});

function lineGeometry(L) {
  const n = L.length / 6, P = new Float32Array(n * 12), B = new Float32Array(n * 12), C = new Float32Array(n * 8), I = [];
  for (let i = 0; i < n; i++) {
    const a = L.slice(i * 6, i * 6 + 3), b = L.slice(i * 6 + 3, i * 6 + 6);
    [[0, -1], [0, 1], [1, -1], [1, 1]].forEach(([e, s], k) => { P.set(a, (i * 4 + k) * 3); B.set(b, (i * 4 + k) * 3); C.set([e, s], (i * 4 + k) * 2); });
    const o = i * 4; I.push(o, o + 2, o + 1, o + 1, o + 2, o + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('pB', new THREE.BufferAttribute(B, 3)); g.setAttribute('corner', new THREE.BufferAttribute(C, 2)); g.setIndex(I);
  return g;
}
/* Soup → Meshes eines starren Segments */
let STATS = { tris: 0, parts: 0 };
function finalize(soup, obj, opts = {}) {
  if (!soup.P.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(soup.P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(soup.N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(soup.C, 3));
  g.setAttribute('emit', new THREE.Float32BufferAttribute(soup.E, 1));
  g.setAttribute('onrm', new THREE.Float32BufferAttribute(soup.O, 3));
  const mat = opts.mat || toonMat;
  const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 2; obj.add(mesh);
  const out = new THREE.Mesh(g, outlineMat); out.renderOrder = 1; obj.add(out);
  if (soup.L.length) { const l = new THREE.Mesh(lineGeometry(soup.L), crease); l.frustumCulled = false; l.renderOrder = 3; obj.add(l); }
  if (opts.shadow !== false) { const s = new THREE.Mesh(g, shadowMat); s.renderOrder = 0; s.frustumCulled = false; obj.add(s); }
  STATS.tris += soup.tris; STATS.parts++;
  return mesh;
}

/* ============================================================
   Molok bauen
   ============================================================ */
const FRAMES = {
  heavy: { hull: PAL.steel, scale: [1.1, 1.1, 1.1], gloss: 0, phase: 0, plates: 4, extra: true },
  balanced: { hull: PAL.alloy, scale: [1, 1, 1], gloss: 1, phase: 0, plates: 3, extra: false },
  assault: { hull: PAL.phase, scale: [.86, 1.02, .9], gloss: .6, phase: 1, plates: 2, extra: false, fins: true },
};

function buildMolok(frameKey, lod) {
  DETAIL = lod === 0; STATS = { tris: 0, parts: 0 };
  const F = FRAMES[frameKey], H = F.hull, FR = PAL.frame, RC = PAL.recess, Y = PAL.f10, CH = PAL.chrome;
  const model = new THREE.Group(); model.scale.set(...F.scale);
  const S = {}, anchors = {}, leds = { hard: [], pulse: [] }, pistons = [];
  const seg = (name, parent, pos, rot = [0, 0, 0]) => {
    const s = { name, soup: new Soup(), obj: new THREE.Group() };
    s.obj.position.set(...pos); s.obj.rotation.set(...rot); s.base = { p: s.obj.position.clone(), r: s.obj.rotation.clone() };
    (parent ? parent.obj : model).add(s.obj); S[name] = s; return s;
  };
  const anchor = (s, name, p) => { const a = new THREE.Object3D(); a.position.set(...p); s.obj.add(a); anchors[name] = a; return a; };
  const led = (s, list, p, size, rot = [0, 0, 0]) => {
    const soup = new Soup(); soup.add(block({ w: size[0], h: size[1], d: size[2], col: new THREE.Color(1, 1, 1), c: .004, lines: false }));
    const o = new THREE.Group(); o.position.set(...p); o.rotation.set(...rot); s.obj.add(o);
    const m = new THREE.MeshBasicMaterial({ color: LED_OFF.clone() });
    finalize(soup, o, { mat: m, shadow: false }); list.push(m);
  };

  /* --- Becken --- */
  const hips = seg('hips', null, [0, .78, 0]);
  { const s = hips.soup;
    s.add(block({ w: .62, h: .26, d: .44, tw: 1.06, col: FR, c: .04 }));
    s.add(block({ w: .44, h: .18, d: .08, tw: 1.1, col: H, c: .025 }), M([0, .02, .23], [.12, 0, 0]));
    s.add(block({ w: .5, h: .16, d: .06, col: FR, c: .02 }), M([0, -.06, -.23]));
    for (const x of [-1, 1]) s.add(prism({ r: .125, h: .14, n: 10, col: RC, c: .02 }), M([x * .33, -.04, 0], [0, 0, Math.PI / 2]));
    // Lendenplatte vorn mit Warnstreifen
    s.add(block({ w: .3, h: .22, d: .05, tw: 1.35, col: H, c: .02 }), M([0, -.2, .26], [.22, 0, Math.PI]));
    if (DETAIL) s.add(stripes(.26, .05, .03, Y, PAL.ink), M([0, -.27, .277], [.22, 0, 0]));
    bolt(s, [-.11, -.13, .285], [Math.PI / 2 + .22, 0, 0]); bolt(s, [.11, -.13, .285], [Math.PI / 2 + .22, 0, 0]);
    if (F.plates > 2) for (const x of [-1, 1]) {
      s.add(block({ w: .05, h: F.extra ? .3 : .24, d: F.extra ? .34 : .28, ty: 0, col: H, c: .02 }), M([x * .43, -.17, .02], [0, 0, x * .18]));
      bolt(s, [x * .462, -.1, .1], [0, 0, Math.PI / 2 + x * .18]); bolt(s, [x * .462, -.1, -.06], [0, 0, Math.PI / 2 + x * .18]);
    }
    s.add(block({ w: .36, h: .2, d: .05, col: FR, c: .02 }), M([0, -.18, -.24], [-.15, 0, 0]));
  }

  /* --- Beine --- */
  for (const sd of [1, -1]) {
    const L = sd > 0 ? 'L' : 'R';
    const th = seg('thigh' + L, hips, [sd * .33, -.04, 0], [-.08, 0, 0]);
    { const s = th.soup;
      s.add(block({ w: .2, h: .36, d: .22, col: FR, c: .03 }), M([0, -.2, 0]));
      s.add(block({ w: .27, h: .28, d: .09, tw: 1.12, col: H, c: .03 }), M([0, -.18, .13], [-.05, 0, 0]));
      s.add(block({ w: .07, h: .3, d: .25, col: H, c: .025 }), M([sd * .14, -.19, 0]));
      if (F.extra) s.add(block({ w: .05, h: .2, d: .2, col: Y, c: .02 }), M([sd * .19, -.17, 0]));
      if (DETAIL) s.add(stripes(.16, .045, .026, Y, PAL.ink), M([0, -.08, .178], [-.05, 0, 0]));
      bolt(s, [sd * .178, -.08, .08], [0, 0, Math.PI / 2]); bolt(s, [sd * .178, -.3, .08], [0, 0, Math.PI / 2]);
      s.add(prism({ r: .11, h: .28, n: 10, col: RC, c: .02 }), M([0, -.39, 0], [0, 0, Math.PI / 2]));
      if (DETAIL) s.add(prism({ r: .06, h: .3, n: 8, col: FR, c: .01 }), M([0, -.39, 0], [0, 0, Math.PI / 2]));
    }
    anchor(th, 'kneeA' + L, [0, -.1, -.13]);
    const sh = seg('shin' + L, th, [0, -.39, 0], [.16, 0, 0]);
    { const s = sh.soup;
      s.add(block({ w: .22, h: .28, d: .22, col: FR, c: .03 }), M([0, -.15, -.02]));
      s.add(block({ w: .31, h: .3, d: .13, tw: .82, col: H, c: .035 }), M([0, -.15, .1], [-.06, 0, 0]));
      s.add(block({ w: .2, h: .14, d: .09, tw: .7, col: Y, c: .025 }), M([0, .01, .16], [.45, 0, 0]));
      if (F.extra) for (const x of [-1, 1]) s.add(block({ w: .05, h: .24, d: .2, col: H, c: .02 }), M([x * .17, -.15, .02], [0, 0, -x * .06]));
      if (DETAIL) { s.add(sevenSeg('07', .07, PAL.ink), M([0, -.14, .169], [-.06, 0, 0])); bolt(s, [-.1, -.26, .16], [Math.PI / 2 - .06, 0, 0]); bolt(s, [.1, -.26, .16], [Math.PI / 2 - .06, 0, 0]); }
      s.add(prism({ r: .085, h: .26, n: 8, col: RC, c: .015 }), M([0, -.29, 0], [0, 0, Math.PI / 2]));
    }
    anchor(sh, 'kneeB' + L, [0, -.2, -.14]);
    pistons.push({ a: 'kneeA' + L, b: 'kneeB' + L, r: .032, rr: .018, hl: .14 });
    const ft = seg('foot' + L, sh, [0, -.29, 0], [-.08, 0, 0]);
    { const s = ft.soup;
      s.add(block({ w: .3, h: .1, d: .44, tw: .86, td: .84, col: FR, c: .03 }), M([0, -.02, .07]));
      s.add(block({ w: .26, h: .05, d: .28, tw: .9, td: .9, col: H, c: .02 }), M([0, .055, .04]));
      for (const x of [-1, 1]) {
        s.add(block({ w: .13, h: .08, d: .15, tw: .9, col: FR, c: .02 }), M([x * .075, -.035, .33], [.12, 0, 0]));
        s.add(block({ w: .12, h: .04, d: .1, col: H, c: .012 }), M([x * .075, .015, .32], [.3, 0, 0]));
      }
      s.add(block({ w: .2, h: .08, d: .1, col: RC, c: .02 }), M([0, -.03, -.18]));
      s.add(block({ w: .05, h: .1, d: .18, col: H, c: .015 }), M([sd * .14, .04, 0]));
    }
  }

  /* --- Rumpf --- */
  const torso = seg('torso', hips, [0, .13, 0]);
  { const s = torso.soup;
    s.add(prism({ r: .23, h: .14, n: 12, col: RC, c: .02 }), M([0, .05, 0]));
    if (DETAIL) for (let i = 0; i < 3; i++) s.add(prism({ r: .245, h: .02, n: 12, col: FR }), M([0, .01 + i * .04, 0]));
    s.add(block({ w: .74, h: .28, d: .5, tw: 1.08, col: FR, c: .04 }), M([0, .23, -.02]));
    s.add(block({ w: .88, h: .46, d: .62, tw: 1.12, td: 1.02, col: H, c: .07 }), M([0, .55, 0]));
    // Bauchlamellen
    if (DETAIL) for (let i = 0; i < 3; i++) s.add(block({ w: .5 - i * .04, h: .05, d: .06, col: FR, c: .012 }), M([0, .29 - i * .065, .245 - i * .01], [.25, 0, 0]));
    // Brustpanzer vorn
    s.add(block({ w: .62, h: .28, d: F.extra ? .08 : .05, tw: 1.1, col: H, c: .03 }), M([0, .6, .32]));
    if (DETAIL) {
      s.add(block({ w: .28, h: .14, d: .03, col: RC, c: .01, lines: false }), M([0, .5, .355]));
      for (let i = 0; i < 4; i++) s.add(block({ w: .26, h: .018, d: .03, col: FR, c: .004 }), M([0, .45 + i * .032, .37], [.3, 0, 0]));
      s.add(hexEmblem(.075), M([.2, .63, .35 + (F.extra ? .015 : 0)]));
      s.add(sevenSeg('07', .09, PAL.ink), M([-.2, .63, .35 + (F.extra ? .015 : 0)]));
      s.add(stripes(.6, .05, .032, Y, PAL.ink), M([0, .335, .311]));
      for (const x of [-.27, .27]) for (const y of [.5, .72]) bolt(s, [x, y, .35 + (F.extra ? .015 : 0)]);
    } else s.add(hexEmblem(.075), M([.2, .63, .35 + (F.extra ? .015 : 0)]));
    // Kragen, Hals
    s.add(block({ w: .56, h: .08, d: .42, col: FR, c: .025 }), M([0, .82, .02]));
    s.add(prism({ r: .1, h: .12, n: 8, col: RC }), M([0, .86, .08]));
    // Rückenaggregat
    s.add(block({ w: .64, h: .48, d: .26, tw: .9, col: FR, c: .04 }), M([0, .58, -.42]));
    s.add(block({ w: .52, h: .36, d: .04, col: H, c: .015 }), M([0, .6, -.56]));
    if (DETAIL) for (let i = 0; i < 6; i++) s.add(block({ w: .018, h: .28, d: .09, col: RC, c: .004 }), M([-.2 + i * .08, .6, -.61]));
    for (const x of [-1, 1]) {
      s.add(prism({ r: .065, r2: .058, h: .38, n: 8, col: FR, c: .012 }), M([x * .2, .88, -.47], [-.28, 0, 0]));
      s.add(prism({ r: .078, h: .05, n: 8, col: RC, cap: PAL.ink, c: .01 }), M([x * .2, 1.06, -.525], [-.28, 0, 0]));
      if (DETAIL) s.add(prism({ r: .074, h: .025, n: 8, col: Y }), M([x * .2, .97, -.5], [-.28, 0, 0]));
      anchor(torso, 'stack' + x, [x * .2, 1.09, -.535]);
      s.add(prism({ r: .15, h: .1, n: 10, col: RC, c: .02 }), M([x * .5, .66, 0], [0, 0, Math.PI / 2]));
    }
    if (F.fins) for (const x of [-1, 1]) s.add(block({ w: .03, h: .36, d: .22, ox: 0, oz: -.12, col: H, c: .01 }), M([x * .24, .7, -.62], [-.5, 0, x * .2]));
    if (DETAIL) {
      cable(s, [[.3, .78, -.42], [.42, .86, -.3], [.52, .78, -.16]], .025, PAL.ink);
      cable(s, [[-.3, .78, -.42], [-.42, .86, -.3], [-.52, .78, -.16]], .025, PAL.ink);
      cable(s, [[.16, .36, -.32], [.26, .26, -.18], [.3, .2, 0]], .02, FR);
    }
  }
  // Verhärtungs-LEDs: 15 Stufen à 3 % auf der Kragenkante
  for (let i = 0; i < 15; i++) led(torso, leds.hard, [-.231 + i * .033, .82, .235], [.024, .03, .012]);

  /* --- Kopf --- */
  const head = seg('head', torso, [0, .88, .1]);
  { const s = head.soup;
    s.add(block({ w: .34, h: .21, d: .3, tw: .88, td: .9, col: H, c: .035 }), M([0, .1, 0]));
    s.add(block({ w: .26, h: .09, d: .04, col: RC, c: .01 }), M([0, .1, .15]));
    s.add(glow(block({ w: .2, h: .024, d: .02, col: PAL.light, c: .004, lines: false })), M([0, .1, .168]));
    s.add(block({ w: .38, h: .05, d: .13, tw: .9, col: FR, c: .015 }), M([0, .19, .1], [.28, 0, 0]));
    s.add(block({ w: .06, h: .07, d: .3, td: .7, col: Y, c: .015 }), M([0, .235, -.02]));
    for (const x of [-1, 1]) {
      s.add(block({ w: .05, h: .14, d: .18, col: FR, c: .015 }), M([x * .17, .06, .05]));
      s.add(prism({ r: .055, h: .06, n: 8, col: RC, cap: FR }), M([x * .2, .11, -.03], [0, 0, Math.PI / 2]));
    }
    s.add(block({ w: .2, h: .06, d: .1, col: FR, c: .015 }), M([0, .0, .12]));
    if (DETAIL) {
      s.add(prism({ r: .009, h: .28, n: 5, col: FR }), M([.13, .32, -.1], [0, 0, -.15]));
      s.add(glow(block({ w: .03, h: .03, d: .03, col: PAL.light, c: .006, lines: false })), M([.15, .46, -.1]));
      for (let i = 0; i < 3; i++) s.add(block({ w: .012, h: .06, d: .02, col: PAL.ink, c: 0, lines: false }), M([-.06 + i * .06, .1, .171]));
    }
  }
  // Kinnschild (schließt mit der Verhärtung)
  const chin = seg('chin', torso, [0, .8, .3]);
  chin.soup.add(block({ w: .42, h: .2, d: .05, tw: 1.18, col: H, c: .02 }), M([0, .1, 0]));
  chin.soup.add(stripes(.36, .045, .028, Y, PAL.ink), M([0, .16, .026]));
  if (DETAIL) { bolt(chin.soup, [-.17, .05, .026]); bolt(chin.soup, [.17, .05, .026]); }

  /* --- Schulterpanzer (Typ-Aufbau Bulwark) --- */
  for (const sd of [1, -1]) {
    const L = sd > 0 ? 'L' : 'R';
    const sh = seg('shoulder' + L, torso, [sd * .5, .8, 0]);
    sh.soup.add(block({ w: .2, h: .1, d: .3, col: FR, c: .02 }), M([sd * .06, -.02, 0]));
    for (let i = 0; i < F.plates; i++) {
      const p = seg('plate' + L + i, sh, [sd * .04, .02 - i * .02, 0]);
      const w = .52 - i * .05, d = .66 - i * .06;
      p.soup.add(block({ w, h: .07, d, tw: .86, td: .92, col: i === 0 ? Y : H, c: .03 }), M([sd * w * .42, 0, 0]));
      if (DETAIL) {
        p.soup.add(block({ w: .05, h: .03, d: d * .8, col: RC, c: .008 }), M([sd * w * .16, .045, 0]));
        if (i === 0) {
          p.soup.add(sevenSeg(sd > 0 ? 'F10' : '07', .075, PAL.ink), M([sd * w * .5, .036, 0], [-Math.PI / 2, 0, Math.PI / 2]));
          for (const z of [-.24, .24]) bolt(p.soup, [sd * w * .76, .04, z], [0, 0, 0]);
        }
        if (i === F.plates - 1) p.soup.add(stripes(d * .7, .045, .028, Y, PAL.ink), M([sd * (w * .84 + .002), -.0, 0], [0, sd * Math.PI / 2, 0]));
      }
      p.i = i; p.sd = sd;
    }
  }

  /* --- Arme --- */
  for (const sd of [1, -1]) {
    const L = sd > 0 ? 'L' : 'R';
    const arm = seg('arm' + L, torso, [sd * .6, .66, 0], [-.12, 0, sd * .1]);
    { const s = arm.soup;
      s.add(prism({ r: .13, h: .18, n: 10, col: RC, c: .02 }), M([sd * .02, 0, 0], [0, 0, Math.PI / 2]));
      s.add(block({ w: .21, h: .32, d: .23, col: FR, c: .03 }), M([sd * .04, -.2, 0]));
      s.add(block({ w: .25, h: .24, d: .09, tw: 1.1, col: H, c: .025 }), M([sd * .05, -.2, .11]));
      s.add(block({ w: .07, h: .26, d: .22, col: H, c: .02 }), M([sd * .16, -.2, 0]));
      s.add(prism({ r: .1, h: .27, n: 10, col: RC, c: .02 }), M([sd * .04, -.4, 0], [0, 0, Math.PI / 2]));
      if (DETAIL) bolt(s, [sd * .197, -.12, 0], [0, 0, Math.PI / 2]);
    }
    anchor(arm, 'armA' + L, [sd * .04, -.1, -.13]);
    const fa = seg('fore' + L, arm, [sd * .04, -.4, 0], [-.62, 0, 0]);
    anchor(fa, 'armB' + L, [0, -.1, -.17]);
    pistons.push({ a: 'armA' + L, b: 'armB' + L, r: .03, rr: .016, hl: .12 });
    if (sd < 0) {
      /* Stanzhammer (Signaturwaffe) – rechter Arm */
      const s = fa.soup;
      s.add(block({ w: .26, h: .12, d: .28, col: FR, c: .025 }), M([0, -.05, 0]));
      s.add(block({ w: .36, h: .34, d: .36, tw: .92, td: .92, col: Y, c: .04 }), M([0, -.28, 0]));
      if (DETAIL) {
        s.add(stripes(.3, .05, .03, Y, PAL.ink), M([0, -.15, .171], [0, 0, 0]));
        s.add(block({ w: .24, h: .1, d: .02, col: RC, c: .006, lines: false }), M([0, -.3, .171]));
        s.add(sevenSeg('M-07', .045, PAL.ink), M([.181, -.25, 0], [0, Math.PI / 2, 0]));
        for (const x of [-.14, .14]) for (const y of [-.16, -.4]) bolt(s, [x, y, .168]);
        cable(s, [[.12, -.05, -.12], [.2, -.2, -.2], [.16, -.38, -.18]], .022, PAL.ink);
      }
      s.add(prism({ r: .12, h: .22, n: 10, col: FR, c: .02 }), M([0, -.54, 0]));
      if (DETAIL) for (const x of [-1, 1]) s.add(prism({ r: .03, h: .26, n: 6, col: RC }), M([x * .17, -.56, -.1]));
      for (let i = 0; i < 5; i++) led(fa, leds.pulse, [-.12 + i * .06, -.3, .185], [.045, .055, .014]);
      const ram = seg('ram', fa, [0, -.66, 0]);
      { const r = ram.soup;
        r.add(prism({ r: .065, h: .26, n: 10, col: CH, c: .008 }), M([0, .1, 0]));
        for (const x of [-1, 1]) r.add(prism({ r: .024, h: .42, n: 6, col: CH }), M([x * .19, .15, 0]));
        r.add(block({ w: .52, h: .3, d: .46, tw: .9, td: .9, col: FR, c: .045, top: H }), M([0, -.12, 0]));
        r.add(block({ w: .46, h: .06, d: .4, col: RC, c: .015 }), M([0, -.3, 0]));
        if (DETAIL) {
          for (const z of [-.13, 0, .13]) r.add(block({ w: .46, h: .03, d: .05, col: CH, c: .006 }), M([0, -.345, z]));
          for (const x of [-1, 1]) r.add(stripes(.38, .16, .05, Y, PAL.ink), M([x * .241, -.12, 0], [0, x * Math.PI / 2, 0]));
          r.add(stripes(.42, .14, .05, Y, PAL.ink), M([0, -.12, .222]));
          for (const x of [-.2, .2]) for (const y of [-.04, -.21]) bolt(r, [x, y, .218]);
        } else for (const x of [-1, 1]) r.add(stripes(.38, .16, .05, Y, PAL.ink), M([x * .241, -.12, 0], [0, x * Math.PI / 2, 0]));
      }
      anchor(ram, 'impact', [0, -.36, 0]);
    } else {
      /* Linker Arm: Unterarmschild + Greifer */
      const s = fa.soup;
      s.add(block({ w: .2, h: .32, d: .2, col: FR, c: .03 }), M([0, -.16, 0]));
      s.add(block({ w: .06, h: .44, d: .38, tw: 1, td: .86, col: H, c: .025 }), M([sd * .14, -.18, .02]));
      s.add(block({ w: .03, h: .4, d: .05, col: Y, c: .01 }), M([sd * .17, -.18, .2]));
      if (DETAIL) {
        s.add(stripes(.3, .05, .03, Y, PAL.ink), M([sd * .171, -.36, .02], [0, sd * Math.PI / 2, 0]));
        for (const y of [-.04, -.3]) bolt(s, [sd * .171, y, -.1], [0, 0, Math.PI / 2]);
        s.add(prism({ r: .08, h: .22, n: 8, col: RC }), M([0, -.34, 0], [0, 0, Math.PI / 2]));
      }
      const hand = seg('hand' + L, fa, [0, -.36, 0]);
      hand.soup.add(block({ w: .19, h: .12, d: .17, col: FR, c: .025 }), M([0, -.05, 0]));
      for (const z of [-1, 1]) {
        const f = seg('finger' + L + z, hand, [0, -.1, z * .055]);
        f.soup.add(block({ w: .14, h: .13, d: .05, tw: .7, col: RC, c: .015 }), M([0, -.06, 0]));
        f.soup.add(block({ w: .1, h: .06, d: .06, col: H, c: .012 }), M([0, -.14, z * .015], [z * .3, 0, 0]));
      }
    }
  }

  for (const k in S) finalize(S[k].soup, S[k].obj);
  // Kolben: Gehäuse + Stange als eigene Teile, werden jedes Bild ausgerichtet
  const pistonGroup = new THREE.Group();
  for (const p of pistons) {
    const g = new THREE.Group(), hs = new Soup(), rs = new Soup();
    hs.add(prism({ r: p.r, h: p.hl, n: 8, col: PAL.frame, c: .006 }), M([0, p.hl / 2, 0]));
    hs.add(prism({ r: p.r * 1.25, h: .02, n: 8, col: PAL.recess }), M([0, p.hl, 0]));
    rs.add(prism({ r: p.rr, h: 1, n: 6, col: PAL.chrome }), M([0, .5, 0]));
    const ho = new THREE.Group(), ro = new THREE.Group(); g.add(ho, ro);
    finalize(hs, ho); finalize(rs, ro);
    p.g = g; p.ho = ho; p.ro = ro; pistonGroup.add(g);
  }
  return { model, S, anchors, leds, pistons, pistonGroup, frame: F, stats: { ...STATS } };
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

// Boden: Arenaboden mit Hexraster (1 Feld)
{
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 6), new THREE.MeshBasicMaterial({ color: PAL.floor }));
  floor.rotation.x = -Math.PI / 2; floor.rotation.z = Math.PI / 6; floor.renderOrder = -2; scene.add(floor);
  const L = [], R = 1 / Math.sqrt(3);
  for (let q = -6; q <= 6; q++) for (let r = -6; r <= 6; r++) {
    const x = (q + r / 2) * 1, z = r * Math.sqrt(3) / 2;
    if (Math.hypot(x, z) > 6.2) continue;
    for (let i = 0; i < 6; i++) {
      const a0 = i * Math.PI / 3 + Math.PI / 6, a1 = a0 + Math.PI / 3;
      L.push(x + Math.cos(a0) * R, .001, z + Math.sin(a0) * R, x + Math.cos(a1) * R, .001, z + Math.sin(a1) * R);
    }
  }
  const lines = new THREE.Mesh(lineGeometry(L), lineMaterial(PAL.floorLine, 1.5)); lines.frustumCulled = false; lines.renderOrder = -1; scene.add(lines);
}
// Bodenring (Teamfarbe, segmentiert)
const ringMat = new THREE.MeshBasicMaterial({ color: PAL.player });
const ring = new THREE.Group(); scene.add(ring);
{
  const segs = [[.12, Math.PI - .12], [Math.PI + .12, Math.PI * 2 - .12]];
  for (const [a0, a1] of segs) {
    const m = new THREE.Mesh(new THREE.RingGeometry(.62, .8, 40, 1, a0, a1 - a0), ringMat);
    m.rotation.x = -Math.PI / 2; m.position.y = .006; m.renderOrder = 1; ring.add(m);
    const L = [];
    for (const rr of [.62, .8]) for (let i = 0; i < 40; i++) { const a = a0 + (a1 - a0) * i / 40, b = a0 + (a1 - a0) * (i + 1) / 40; L.push(Math.cos(a) * rr, .008, -Math.sin(a) * rr, Math.cos(b) * rr, .008, -Math.sin(b) * rr); }
    for (const a of [a0, a1]) L.push(Math.cos(a) * .62, .008, -Math.sin(a) * .62, Math.cos(a) * .8, .008, -Math.sin(a) * .8);
    const l = new THREE.Mesh(lineGeometry(L), lineMaterial(PAL.ink, 2)); l.frustumCulled = false; l.renderOrder = 2; ring.add(l);
  }
}
// Stanzschlag-Effekte: Druckwelle, Risse, Splitter
const fx = new THREE.Group(); scene.add(fx);
const waveMat = new THREE.MeshBasicMaterial({ color: PAL.ready, transparent: true, opacity: 0 });
const wave = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48), waveMat); wave.rotation.x = -Math.PI / 2; wave.position.y = .012; wave.renderOrder = 4; fx.add(wave);
const waveLineMat = lineMaterial(PAL.ink, 2, 0);
{
  const L = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, b = (i + 1) / 48 * Math.PI * 2; L.push(Math.cos(a), .014, Math.sin(a), Math.cos(b), .014, Math.sin(b)); }
  const wl = new THREE.Mesh(lineGeometry(L), waveLineMat); wl.frustumCulled = false; wl.renderOrder = 5; wave.add(wl); wl.rotation.x = Math.PI / 2;
}
const crackMat = lineMaterial(PAL.ink, 2, 0);
const cracks = new THREE.Mesh(new THREE.BufferGeometry(), crackMat); cracks.frustumCulled = false; cracks.renderOrder = 3; fx.add(cracks);
function makeCracks() {
  const L = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) {
    let a = i / 9 * Math.PI * 2 + rnd() * .4, r = .12, x = Math.cos(a) * r, z = Math.sin(a) * r;
    for (let k = 0; k < 4; k++) { const r2 = r + .12 + rnd() * .14; a += (rnd() - .5) * .5; const x2 = Math.cos(a) * r2, z2 = Math.sin(a) * r2; L.push(x, .01, z, x2, .01, z2); x = x2; z = z2; r = r2; }
  }
  cracks.geometry.dispose(); cracks.geometry = lineGeometry(L);
}
makeCracks();
const chunkSoup = new Soup(); DETAIL = true; chunkSoup.add(block({ w: .07, h: .05, d: .06, tw: .7, col: PAL.floorLine, c: .01 }));
const chunks = [];
for (let i = 0; i < 16; i++) { const o = new THREE.Group(); finalize(chunkSoup, o); o.visible = false; fx.add(o); chunks.push({ o, v: V(0, 0, 0), s: V(0, 0, 0) }); }
// Abgas: kleine kantige Wölkchen
const puffSoup = new Soup(); puffSoup.add(block({ w: .07, h: .07, d: .07, col: PAL.smoke, c: .015, lines: false }));
const puffs = [];
for (let i = 0; i < 14; i++) { const o = new THREE.Group(); finalize(puffSoup, o, { shadow: false }); o.visible = false; scene.add(o); puffs.push({ o, t: 1, v: V(0, 0, 0) }); }

/* ---------- Zustand ---------- */
const state = { frame: 'heavy', lod: 0, team: 'player', cam: 'iso', spin: false, hard: 0, pulse: .6, explode: 0, walk: false, strike: -1, yaw: Math.PI / 4, pitch: .62, zoom: 1, shake: 0 };
let M_ = null;
function rebuild() {
  if (M_) { scene.remove(M_.model, M_.pistonGroup); M_.model.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  M_ = buildMolok(state.frame, state.lod);
  scene.add(M_.model, M_.pistonGroup);
  U.uGloss.value = M_.frame.gloss; U.uPhase.value = M_.frame.phase;
  toonMat.transparent = M_.frame.phase > 0;
  ring.scale.setScalar(M_.frame.scale[0]);
  wave.userData.r = 1.5;
  const pTris = M_.pistons.length * 0; // in stats enthalten
  stat('tris', M_.stats.tris.toLocaleString('de-DE'));
  stat('parts', M_.stats.parts);
}
const stat = (k, v) => { const el = root.querySelector(`[data-stat="${k}"]`); if (el) el.textContent = v; };

/* ---------- Animation ---------- */
const tmpA = V(0, 0, 0), tmpB = V(0, 0, 0), qy = new THREE.Quaternion();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const easeIn = t => t * t * t;
let puffT = 0, last = performance.now(), T = 0;

function setRot(s, x = 0, y = 0, z = 0) { if (!s) return; s.obj.rotation.set(s.base.r.x + x, s.base.r.y + y, s.base.r.z + z); }

function animate(dt) {
  T += dt; U.uTime.value = T;
  const S = M_.S, st = state;
  // Grundhaltung + Atmen
  const br = Math.sin(T * 2.1);
  let hipY = .78 + br * .006, torsoX = br * .012, armRX = 0, foreRX = 0, ramY = 0, lean = 0, armLX = 0, crouch = 0;
  // Laufen (Schrittzyklus, an Ort und Stelle)
  let legL = 0, legR = 0, kneeL = 0, kneeR = 0;
  if (st.walk) {
    const ph = T * 5.2;
    legL = Math.sin(ph) * .42; legR = -legL;
    kneeL = Math.max(0, -Math.cos(ph)) * .7; kneeR = Math.max(0, Math.cos(ph)) * .7;
    hipY += Math.abs(Math.sin(ph)) * .035 - .02; torsoX += .06;
    armLX = -legL * .5; armRX += legL * .25;
    S.torso.obj.rotation.y = Math.sin(ph) * .06;
  } else S.torso.obj.rotation.y = 0;
  // Stanzschlag: Ausholen 0–.45 s, Schlag .45–.58 s, Erholen bis 1.5 s
  if (st.strike >= 0) {
    st.strike += dt;
    const t = st.strike;
    if (t < .45) { const k = ease(t / .45); armRX += -2.1 * k; foreRX += .35 * k; lean = -.16 * k; crouch = .02 * k; }
    else if (t < .58) { const k = easeIn((t - .45) / .13); armRX += -2.1 + 2.55 * k; foreRX += .35 - .55 * k; lean = -.16 + .44 * k; crouch = .02 + .1 * k; ramY = -.16 * k; }
    else { const k = ease(clamp((t - .7) / .8)); armRX += .45 * (1 - k); foreRX += -.2 * (1 - k); lean = .28 * (1 - k); crouch = .12 * (1 - k); ramY = -.16 * (1 - k); }
    if (t >= .58 && !st.hit) { st.hit = true; impact(); }
    if (t > 1.5) { st.strike = -1; st.hit = false; }
  }
  hipY -= crouch;
  S.hips.obj.position.y = hipY;
  setRot(S.torso, torsoX + lean);
  S.torso.obj.rotation.y = S.torso.obj.rotation.y;
  setRot(S.head, -lean * .6 + Math.sin(T * .7) * .05, Math.sin(T * .45) * .35 * (st.strike < 0 ? 1 : 0), 0);
  setRot(S.thighL, legL - crouch * 2.2, 0, 0); setRot(S.thighR, legR - crouch * 2.2, 0, 0);
  setRot(S.shinL, kneeL + crouch * 3.6); setRot(S.shinR, kneeR + crouch * 3.6);
  setRot(S.footL, -(legL + kneeL) * .8 - crouch * 1.4 + .0); setRot(S.footR, -(legR + kneeR) * .8 - crouch * 1.4);
  setRot(S.armR, armRX + br * .01); setRot(S.foreR, foreRX);
  setRot(S.armL, armLX - br * .01); setRot(S.foreL, Math.sin(T * 1.3) * .03);
  S.ram.obj.position.y = S.ram.base.p.y + ramY;
  // Greifer öffnet/schließt langsam
  const g = (Math.sin(T * .9) * .5 + .5) * .25;
  setRot(S['fingerL1'], g); setRot(S['fingerL-1'], -g);
  // Explosionsansicht
  const e = st.explode;
  for (const k in S) {
    const s = S[k]; if (k === 'hips' || k === 'ram') continue;
    if (e > 0) s.obj.position.copy(s.base.p).multiplyScalar(1 + e * .55);
    else if (k !== 'hips') s.obj.position.copy(s.base.p);
  }
  if (e > 0) { S.hips.obj.position.y = hipY + e * .25; S.ram.obj.position.y = S.ram.base.p.y * (1 + e * .55) + ramY; }
  // Verhärtung: Platten fächern nach unten-vorn, Kinnschild hebt sich, LEDs
  const h = st.hard / 45;
  for (const k in S) if (k.startsWith('plate')) {
    const p = S[k], i = p.i, sd = p.sd;
    const open = -(.1 + i * .05), closed = -(.38 + i * .3);
    p.obj.rotation.set(h * (.22 + i * .08), sd * h * (.62 - i * .06), sd * (open + (closed - open) * h));
    p.obj.position.x = p.base.p.x * (1 + e * .55) + sd * h * (.05 + i * .03);
    p.obj.position.z = p.base.p.z + h * (.08 + i * .04);
    p.obj.position.y -= i * .015 * (1 - h);
  }
  setRot(S.chin, 1.35 * (1 - h));
  const hn = Math.round(st.hard / 3);
  M_.leds.hard.forEach((m, i) => m.color.copy(i < hn ? PAL.f10 : LED_OFF).lerp(new THREE.Color(1, 1, 1), i < hn ? .15 : 0));
  // Combatpuls: 5 Segmente am Stanzhammer
  const pv = st.pulse, pn = pv * 5;
  const ready = pv >= 1;
  M_.leds.pulse.forEach((m, i) => {
    if (ready) m.color.copy(PAL.combat).lerp(new THREE.Color(1, 1, 1), (Math.sin(T * 8) * .5 + .5) * .45);
    else m.color.copy(i < Math.floor(pn + 1e-6) ? PAL.combat : i < pn ? PAL.combat.clone().lerp(LED_OFF, .6) : LED_OFF);
  });
  // Kolben ausrichten
  M_.model.updateMatrixWorld(true);
  const sc = M_.frame.scale[0];
  for (const p of M_.pistons) {
    p.g.visible = e < .02;
    M_.anchors[p.a].getWorldPosition(tmpA); M_.anchors[p.b].getWorldPosition(tmpB);
    const d = tmpB.clone().sub(tmpA), len = d.length();
    p.g.position.copy(tmpA); p.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    p.ho.scale.setScalar(sc); p.ro.scale.set(sc, len, sc);
  }
  // Abgas
  puffT -= dt;
  if (puffT <= 0 && e < .02) {
    puffT = st.strike >= 0 ? .05 : .22;
    const pf = puffs.find(p => p.t >= 1);
    if (pf) { const sx = Math.random() < .5 ? 1 : -1; M_.anchors['stack' + sx].getWorldPosition(pf.o.position); pf.t = 0; pf.v.set((Math.random() - .5) * .1, .45 + Math.random() * .2, -.15 - Math.random() * .1); pf.o.rotation.set(Math.random() * 3, Math.random() * 3, 0); }
  }
  for (const p of puffs) {
    if (p.t >= 1) { p.o.visible = false; continue; }
    p.t += dt / 1.4; p.o.visible = true; p.o.position.addScaledVector(p.v, dt); p.o.rotation.y += dt;
    const s = Math.sin(Math.min(p.t, 1) * Math.PI) * (1 + p.t) * M_.frame.scale[0]; p.o.scale.setScalar(Math.max(.01, s));
  }
  // Effekte
  const w = wave.userData;
  if (w.t !== undefined && w.t < 1) {
    w.t += dt / .7; const k = clamp(w.t), r = .3 + (1.5 - .3) * (1 - Math.pow(1 - k, 3));
    wave.scale.setScalar(r); waveMat.opacity = .9 * (1 - k); waveLineMat.uniforms.uA.value = 1 - k;
  } else { waveMat.opacity = 0; waveLineMat.uniforms.uA.value = 0; }
  if (cracks.userData.t !== undefined) { cracks.userData.t += dt; crackMat.uniforms.uA.value = clamp(1 - (cracks.userData.t - 1) / 1.2); }
  for (const c of chunks) {
    if (!c.o.visible) continue;
    c.v.y -= 9.8 * dt; c.o.position.addScaledVector(c.v, dt); c.o.rotation.x += c.s.x * dt; c.o.rotation.z += c.s.z * dt;
    if (c.o.position.y < .02) { c.o.position.y = .02; c.v.multiplyScalar(.4); c.v.y = Math.abs(c.v.y) * .3; if (c.v.length() < .2) c.life = (c.life || 0) + dt; }
    c.age += dt; if (c.age > 2.2) c.o.visible = false;
  }
  U.uFlash.value = Math.max(0, U.uFlash.value - dt * 4);
  st.shake = Math.max(0, st.shake - dt * 2.5);
}
function impact() {
  const p = V(0, 0, 0); M_.anchors.impact.getWorldPosition(p); p.y = 0;
  fx.position.set(p.x, 0, p.z);
  wave.userData.t = 0; cracks.userData.t = 0; makeCracks();
  for (const c of chunks) {
    const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 1.6;
    c.o.position.set(Math.cos(a) * .15, .05, Math.sin(a) * .15); c.v.set(Math.cos(a) * s, 2 + Math.random() * 2, Math.sin(a) * s);
    c.s.set(Math.random() * 10, 0, Math.random() * 10); c.o.visible = true; c.age = 0; c.o.scale.setScalar(.6 + Math.random() * .9);
  }
  U.uFlash.value = 1; state.shake = 1; state.pulse = 0; syncUI();
}

/* ---------- Kamera ---------- */
function placeCamera() {
  const w = view.clientWidth, h = view.clientHeight, asp = w / Math.max(1, h);
  const span = (3.35 + state.explode * .9) / state.zoom / Math.min(1, asp / .95);
  cam.left = -span * asp / 2; cam.right = span * asp / 2; cam.top = span / 2; cam.bottom = -span / 2; cam.updateProjectionMatrix();
  const tgt = V(-.1, 1.0 * (M_ ? M_.frame.scale[1] : 1) + state.explode * .3, 0), R = 20;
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
  root.querySelector('[data-range="hard"]').value = state.hard;
  root.querySelector('[data-range="pulse"]').value = Math.round(state.pulse * 100);
  root.querySelector('[data-range="explode"]').value = Math.round(state.explode * 100);
  stat('hard', `+${state.hard} %`); stat('pulse', `${Math.round(state.pulse * 100)} / 100`); stat('explode', `${Math.round(state.explode * 100)} %`);
  root.querySelector('[data-act="walk"]').classList.toggle('is-on', state.walk);
  root.querySelector('[data-act="spin"]').classList.toggle('is-on', state.spin);
  ringMat.color.copy(state.team === 'player' ? PAL.player : PAL.enemy);
  stat('lod', state.lod === 0 ? 'LOD0 · Hangar' : 'LOD1 · Battle');
}
root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.set) {
    const [k, v] = b.dataset.set.split(':');
    if (k === 'cam') setCam(v);
    else { state[k] = k === 'lod' ? +v : v; if (k === 'frame' || k === 'lod') { rebuild(); resize(); } }
  }
  if (b.dataset.act === 'strike' && state.strike < 0) { state.strike = 0; state.hit = false; if (state.explode > 0) state.explode = 0; }
  if (b.dataset.act === 'walk') state.walk = !state.walk;
  if (b.dataset.act === 'spin') { state.spin = !state.spin; if (state.spin && state.cam === 'iso') state.cam = 'free'; }
  syncUI();
});
root.addEventListener('input', e => {
  const r = e.target.dataset.range; if (!r) return;
  if (r === 'hard') state.hard = +e.target.value;
  if (r === 'pulse') state.pulse = +e.target.value / 100;
  if (r === 'explode') state.explode = +e.target.value / 100;
  syncUI();
});

/* ---------- Start ---------- */
rebuild(); resize(); syncUI();
let frames = 0, acc = 0;
function loop(now) {
  const dt = state.paused ? 0 : Math.min(.05, (now - last) / 1000); last = now;
  if (state.spin) state.yaw += dt * .45;
  animate(dt); placeCamera();
  renderer.render(scene, cam);
  frames++; acc += dt; if (acc > .5) { stat('calls', renderer.info.render.calls); acc = 0; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
root.classList.add('is-ready');
root.molok = state; // für automatische Bildtests
