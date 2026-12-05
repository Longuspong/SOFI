import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

/* ============================================================
   ARC – Zenith (Solaris · Heliostat · DPS)
   Parametrisches Modell aus Bauteilen. Keine Dateien, keine Texturen:
   alle Formen entstehen hier im Code, Farben kommen aus den Tokens.
   ============================================================ */

THREE.ColorManagement.enabled = false; // Token-Hex = Bildschirmfarbe, keine Umrechnung
const root = document.getElementById('zenith');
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
  sol: tok('faction-solaris', '#3a9e63'), electro: tok('element-electro', '#f5cf1a'), fire: tok('element-fire', '#e8452c'),
  frost: tok('element-frost', '#9fdcf0'), time: tok('pulse-time', '#7b61d1'),
};
const LED_OFF = PAL.recess.clone().lerp(PAL.ink, 0.3);

/* ---------- Bauteil-Kit: Polygone sammeln ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const M = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(
  V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'XYZ')), V(...s));
const poly = (pts, col, o = {}) => ({ pts, col, emit: o.emit || 0, line: o.line !== false, dir: o.dir || null, em: o.em || null });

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
      if (n.dot(ref) < 0) { p.pts.reverse(); n.negate(); if (p.em) { const k = p.em.length; p.em = p.em.map((_, j) => p.em[(k - 2 - j + k) % k]); } }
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
        if (p.em && !p.em[i]) continue;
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
