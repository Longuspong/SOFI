/* ============================================================
   ARC-Modellbaukasten – übernommen aus dem ARC-Designsystem (Abschnitt „3D-Modellbau“).
   Parametrische Modelle aus Bauteilen. Keine Dateien, keine Texturen:
   alle Formen entstehen hier im Code, Farben kommen aus den Tokens.
   Der Code bleibt bewusst nah am Designsystem (JavaScript), damit Änderungen an den
   Referenzmodellen 1:1 nachgezogen werden können. Typisierte Schnittstelle: index.d.ts.
   Nur Darstellung: liest nie aus der Simulation und schreibt nie hinein.
   ============================================================ */
import * as THREE from 'three';
import { hex } from '../../design/palette';

/* ---------- Farben aus den Tokens ---------- */
const tok = (n) => new THREE.Color(hex(n));
export const PAL = {
  ink: tok('ink'), steel: tok('frame-heavy'), alloy: tok('frame-balanced'),
  phase: tok('frame-assault'), f10: tok('faction-f10'), floor: tok('arena-floor'),
  floorLine: tok('arena-floor-line'), player: tok('team-player'), enemy: tok('team-enemy'),
  combat: tok('pulse-combat'), ready: tok('perfect-hit'), ground: tok('ground'),
  frame: tok('model-frame'), recess: tok('model-recess'), chrome: tok('model-chrome'),
  light: tok('model-light'), smoke: tok('model-smoke'), shadow: tok('model-shadow'),
  sol: tok('faction-solaris'), electro: tok('element-electro'), fire: tok('element-fire'),
  frost: tok('element-frost'), time: tok('pulse-time'),
  shield: tok('shield'), overshield: tok('overshield'), repair: tok('repair'), boost: tok('boost'), danger: tok('danger'), virus: tok('element-virus'),
};
export const LED_OFF = PAL.recess.clone().lerp(PAL.ink, 0.3);

/* ---------- Bauteil-Kit: Polygone sammeln ---------- */
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const M = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(
  V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0], r[1], r[2], 'XYZ')), V(...s));
export const poly = (pts, col, o = {}) => ({ pts, col, emit: o.emit || 0, line: o.line !== false, dir: o.dir || null, em: o.em || null });

function newell(pts) {
  const n = V(0, 0, 0);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y);
  }
  return n.normalize();
}

/* Werkstoff der Panzerung (Stilfassung 2): Flächen in der Rumpffarbe bekommen einen Werkstoff-Code
   0 = keiner (Metall), 1 = Stein, 2 = Holz, 3 = Onyx (durchscheinend wie Phase) */
let MAT_HULL = null, MAT_CODE = 0;
/* Mutterschiffe: mehrere Werkstoffe in einem Modell (Farbe → Code). null = aus. */
let MAT_MAP = null;
export const setMaterialMap = (map) => { MAT_MAP = map; };
/* Schlanke Kampfstufe (14.12.2026, Nutzer): Bauteile unter SLIM_MIN (Feld, Modellmaß) fallen weg,
   keine Umrisse je Teil und keine Plattenlinien. Den Umriss um den ganzen ARC zeichnet die Arena (silhouette.ts). */
let SLIM = false;
export const SLIM_MIN = 0.09;
const _v = new THREE.Vector3();
function tooSmall(shape, m) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const p of shape.polys) for (const v of p.pts) {
    _v.copy(v).applyMatrix4(m);
    if (_v.x < x0) x0 = _v.x; if (_v.x > x1) x1 = _v.x; if (_v.y < y0) y0 = _v.y; if (_v.y > y1) y1 = _v.y; if (_v.z < z0) z0 = _v.z; if (_v.z > z1) z1 = _v.z;
  }
  return Math.max(x1 - x0, y1 - y0, z1 - z0) < SLIM_MIN;
}
export class Soup {
  constructor() { this.P = []; this.N = []; this.O = []; this.C = []; this.E = []; this.Mt = []; this.L = []; this.tris = 0; this.lk = new Set(); }
  add(shape, m = new THREE.Matrix4()) {
    if (SLIM && !this.keep && tooSmall(shape, m)) return this;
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
          this.C.push(p.col.r, p.col.g, p.col.b); this.E.push(p.emit); this.Mt.push(p.col === MAT_HULL ? MAT_CODE : (MAT_MAP && MAT_MAP.get(p.col)) || 0);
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
export function bevelSolid(verts, faces, c, colOf, lineFaces = true) {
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

export let DETAIL = true;
export const setDetail = (d) => { DETAIL = d; }; // Detailstufe beim Bauen: true = LOD0 (Hangar), false = LOD1 (Kampf)
let LOD1PLUS = false; // Stilfassung 2: Kampfstufe behält Fasen an großen Platten und rundere Drehkörper

/* Quader / Keilblock: unten w×d, oben (w·tw)×(d·td), Oberseite versetzt um ox/oz */
const FACE = { bottom: 0, top: 1, back: 2, px: 3, front: 4, nx: 5 };
export function block(o) {
  const { w, h, d } = o, tw = o.tw ?? 1, td = o.td ?? 1, ox = o.ox ?? 0, oz = o.oz ?? 0;
  const bw = w / 2, bd = d / 2, TW = w * tw / 2, TD = d * td / 2, y0 = -h / 2, y1 = h / 2;
  const v = [V(-bw, y0, -bd), V(bw, y0, -bd), V(bw, y0, bd), V(-bw, y0, bd), V(-TW + ox, y1, -TD + oz), V(TW + ox, y1, -TD + oz), V(TW + ox, y1, TD + oz), V(-TW + ox, y1, TD + oz)];
  const F = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
  const fc = {}; for (const k in FACE) if (o[k]) fc[FACE[k]] = o[k];
  const c = DETAIL ? (o.c ?? 0.02) : LOD1PLUS && Math.max(w, h, d) > .14 ? (o.c ?? 0.02) * .8 : 0;
  return bevelSolid(v, F, Math.min(c, w * .3, h * .3, d * .3), fi => fc[fi] || o.col, o.lines === false ? () => false : true);
}
/* Prisma (Zylinder in Low-Poly) entlang y; r2 = Radius oben */
export function prism(o) {
  const n = DETAIL ? (o.n ?? 8) : Math.max(5, Math.min(o.n ?? 8, LOD1PLUS && o.r > .05 ? 8 : 6)), r = o.r, r2 = o.r2 ?? r, h = o.h, a0 = o.a0 ?? Math.PI / n;
  const v = [];
  for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; v.push(V(Math.cos(a) * r, -h / 2, Math.sin(a) * r)); }
  for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; v.push(V(Math.cos(a) * r2, h / 2, Math.sin(a) * r2)); }
  const F = [[...Array(n).keys()], [...Array(n).keys()].map(i => i + n)];
  for (let i = 0; i < n; i++) F.push([i, (i + 1) % n, (i + 1) % n + n, i + n]);
  const c = DETAIL ? (o.c ?? 0) : 0;
  return bevelSolid(v, F, Math.min(c, r * .3, h * .3), fi => (fi === 1 && o.cap) || (fi === 0 && o.cap) || o.col, fi => fi < 2 || !!o.seams);
}
/* Flache Farbfläche (Abziehbild) in der XY-Ebene, Normale +Z */
export const decal = (polys2d, z = 0.004) => ({ outline: false, polys: polys2d.map(([pts, col, emit]) => poly(pts.map(([x, y]) => V(x, y, z)), col, { line: false, dir: V(0, 0, 1), emit })) });
export function stripes(w, h, sw, colA, colB, z = 0.004) {
  const P = [[[[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], colA]];
  const sl = h * 0.9;
  for (let x = -w / 2 + sw * .5; x + sw + sl <= w / 2 + 1e-6; x += sw * 2) P.push([[[x, -h / 2], [x + sw, -h / 2], [x + sw + sl, h / 2], [x + sl, h / 2]], colB]);
  const a = decal(P.slice(0, 1), z), b = decal(P.slice(1), z + 0.003);
  return { outline: false, polys: [...a.polys, ...b.polys] };
}
const SEGS = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', 'F': 'aefg', 'M': 'abcef', 'S': 'afgcd', 'O': 'abcdef', '-': 'g' };
export function sevenSeg(str, hgt, col, z = 0.005) {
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
export function hexEmblem(r, z = 0.004) {
  const hx = rr => [...Array(6).keys()].map(i => [Math.cos(i * Math.PI / 3 + Math.PI / 6) * rr, Math.sin(i * Math.PI / 3 + Math.PI / 6) * rr]);
  const o = hx(r), m = hx(r * .7), P = [];
  for (let i = 0; i < 6; i++) P.push([[o[i], o[(i + 1) % 6], m[(i + 1) % 6], m[i]], PAL.f10]);
  P.push([m, PAL.ink]);
  const t = r * .13, l = r * .48, X = a => [[-l, -t], [l, -t], [l, t], [-l, t]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
  const base = decal(P, z), x = decal([[X(Math.PI / 4), PAL.f10], [X(-Math.PI / 4), PAL.f10]], z + 0.003);
  return { outline: false, polys: [...base.polys, ...x.polys] };
}
/* Kabel: Kette kurzer Prismen */
export function cable(soup, pts, r, col) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = V(...pts[i]), b = V(...pts[i + 1]), d = b.clone().sub(a), L = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    const m = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), q, V(1, 1, 1));
    soup.add(prism({ r, h: L + r * 1.2, n: 5, col }), m);
  }
}
export const glow = sh => (sh.polys.forEach(p => p.emit = 1), sh);
export const bolt = (soup, p, r = [Math.PI / 2, 0, 0], size = .022) => DETAIL && soup.add(prism({ r: size, h: .018, n: 6, col: PAL.recess, c: .004 }), M(p, r));

/* ---------- Shader: Toon (3 Stufen), Umriss, Linien, Planarschatten ---------- */
// Farben liegen in three.js linear vor (Farbmanagement an); die Shader rechnen wie im Designsystem in sRGB.
const SRGB = `vec3 toS(vec3 c){ return mix(c*12.92, 1.055*pow(max(c,vec3(0.)), vec3(1./2.4))-.055, step(.0031308, c)); }`;
export const U = {
  uLight: { value: V(-0.45, 0.85, 0.55).normalize() }, uPhaseCol: { value: PAL.phase },
  uRes: { value: new THREE.Vector2(1, 1) }, uInk: { value: PAL.ink }, uTime: { value: 0 },
};
/** Toon-Material je ARC: Glanz und Phase vom Battleframe, Aufhellen (Treffer, Fähigkeit) je Einheit. */
export function makeToonMaterial(frame) {
  return new THREE.RawShaderMaterial({
  glslVersion: THREE.GLSL3, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, transparent: frame.phase > 0,
  uniforms: { ...U, uPhaseColL: U.uPhaseCol, uGloss: { value: frame.gloss }, uPhase: { value: frame.phase }, uFlash: { value: 0 } },
  vertexShader: `precision highp float;
in vec3 position; in vec3 normal; in vec3 color; in float emit; in float mat;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
out vec3 vN; out vec3 vC; out float vE; out vec3 vW; out vec3 vL; out float vM;
${SRGB}
void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; vL=position; vM=mat; vN=normalize(mat3(modelMatrix)*normal); vC=toS(color); vE=emit; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `precision highp float;
in vec3 vN; in vec3 vC; in float vE; in vec3 vW; in vec3 vL; in float vM;
uniform vec3 uLight, cameraPosition; uniform vec3 uPhaseColL; uniform float uGloss, uPhase, uFlash, uTime;
out vec4 o;
${SRGB}
float hsh(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
void main(){
  vec3 uPhaseCol=toS(uPhaseColL);
  vec3 n=normalize(vN), l=normalize(uLight), v=normalize(cameraPosition-vW);
  float d=dot(n,l);
  vec3 cool=vec3(.80,.85,1.0);
  vec3 b = vC;
  // Werkstoffe als flache Farbstufen (keine Texturen)
  if (vM > .5 && vM < 1.5) { b *= .9 + .18*floor(hsh(floor(vL*9.))*3.)/2.; b *= hsh(floor(vL*40.)) > .88 ? .8 : 1.; }
  else if (vM > 1.5 && vM < 2.5) { float g = fract(vL.y*15. + sin(vL.x*7.+vL.z*6.)*.45 + hsh(floor(vL.xzz*3.))*.5); b *= g > .74 ? .8 : g < .1 ? .9 : 1.; }
  else if (vM > 2.5) { float bd = fract(vL.y*6. + vL.x*1.7 + sin(vL.z*8.+vL.x*5.)*.25); b = mix(b, vec3(.96,1.,.97), step(.8,bd)*.65); b = mix(b, b*.72, step(bd,.12)); }
  vec3 c = d>.42 ? b : d>-.08 ? b*mix(cool,vec3(1.),.45)*.86 : b*cool*.66;
  float sp = pow(max(dot(n,normalize(l+v)),0.),36.);
  c += step(.55,sp)*uGloss*.30;
  float f = pow(1.-max(dot(n,v),0.),2.2);
  float ph = uPhase*max(step(2.5, vM), 1.-step(.03, distance(vC, uPhaseCol)));
  c = mix(c, c*1.04 + f*vec3(1.)*.55, ph);
  float scan = ph*step(.5,fract(vW.y*28.-uTime*1.5))*.07;
  c += scan;
  c = mix(c, vC, vE);
  c = mix(c, vec3(1.,.97,.86), uFlash*(1.-vE)*.55);
  o = vec4(c, mix(1., .58 + f*.4, ph*(1.-vE)));
}`,
  });
}
export const outlineMat = new THREE.RawShaderMaterial({
  glslVersion: THREE.GLSL3, uniforms: { uRes: U.uRes, uInk: U.uInk, uW: { value: 2.4 } }, side: THREE.BackSide,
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
  fragmentShader: `precision highp float; uniform vec3 uInk; out vec4 o; ${SRGB} void main(){ o=vec4(toS(uInk),1.); }`,
});
export function lineMaterial(color, width, opacity = 1) {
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
    fragmentShader: `precision highp float; uniform vec3 uCol; uniform float uA; out vec4 o; ${SRGB} void main(){ o=vec4(toS(uCol),uA); }`,
  });
}
const crease = lineMaterial(PAL.ink, 1.25);
export const shadowMat = new THREE.RawShaderMaterial({
  glslVersion: THREE.GLSL3, depthWrite: false, uniforms: { uLight: U.uLight, uCol: { value: PAL.shadow } },
  polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  vertexShader: `precision highp float; in vec3 position;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; uniform vec3 uLight;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vec3 L=normalize(uLight); vec3 p=w.xyz-L*(w.y/L.y); p.y=.003; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: `precision highp float; uniform vec3 uCol; out vec4 o; ${SRGB} void main(){ o=vec4(toS(uCol),1.); }`,
});

export function lineGeometry(L) {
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
let TOON = null; // Toon-Material des ARCs, der gerade gebaut wird
export function finalize(soup, obj, opts = {}) {
  if (!soup.P.length) return;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(soup.P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(soup.N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(soup.C, 3));
  g.setAttribute('emit', new THREE.Float32BufferAttribute(soup.E, 1));
  g.setAttribute('onrm', new THREE.Float32BufferAttribute(soup.O, 3));
  g.setAttribute('mat', new THREE.Float32BufferAttribute(soup.Mt, 1));
  const mat = opts.mat || TOON;
  const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 2; obj.add(mesh);
  if (!SLIM) { const out = new THREE.Mesh(g, outlineMat); out.renderOrder = 1; obj.add(out); }
  if (!SLIM && soup.L.length) { const l = new THREE.Mesh(lineGeometry(soup.L), crease); l.frustumCulled = false; l.renderOrder = 3; obj.add(l); }
  if (opts.shadow !== false) { const s = new THREE.Mesh(g, shadowMat); s.renderOrder = 0; s.frustumCulled = false; obj.add(s); }
  STATS.tris += soup.tris; STATS.parts++;
  return mesh;
}

/* ---------- Runde Bausteine (Solaris): Drehkörper, Platten, Blätter ---------- */
/* Drehkörper: Profil [[r, y], …] um die y-Achse. Profil so ordnen, dass das Material links liegt
   (außen von unten nach oben, dann nach innen). Linien nur an Ringen mit Knick oder Farbwechsel. */
export function lathe(o) {
  const N0 = o.n ?? 14, n = DETAIL ? N0 : LOD1PLUS ? Math.max(6, Math.min(10, Math.round(N0 * .65))) : Math.max(5, Math.min(7, Math.round(N0 * .45)));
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
export const ball = (r, col, n = 10) => lathe({ prof: DETAIL || (LOD1PLUS && r > .06) ? [[0, -r], [r * .7, -r * .72], [r, 0], [r * .7, r * .72], [0, r]] : [[0, -r], [r, 0], [0, r]], n, col });
/* ringförmiger Wulst (Querschnitt Rechteck) */
export const torus = (r1, r2, h, col, o = {}) => lathe({ prof: [[r1, -h / 2], [r2, -h / 2], [r2, h / 2], [r1, h / 2]], closed: true, n: o.n ?? 16, col, cols: o.cols, rings: true });
/* Platte: konvexes Vieleck in XY, Dicke t entlang z, Kanten gefast */
export function slab(pts2d, t, o) {
  const n = pts2d.length, v = [...pts2d.map(([x, y]) => V(x, y, -t / 2)), ...pts2d.map(([x, y]) => V(x, y, t / 2))];
  const F = [[...Array(n).keys()], [...Array(n).keys()].map(i => i + n)];
  for (let i = 0; i < n; i++) F.push([i, (i + 1) % n, (i + 1) % n + n, i + n]);
  const c = DETAIL ? (o.c ?? .006) : 0;
  return bevelSolid(v, F, Math.min(c, t * .3), fi => (fi === 1 && o.front) || (fi === 0 && o.back) || o.col, true);
}
/* Blattumriss: spitz an beiden Enden, Länge len entlang +y */
export function leafPts(len, wid, k = DETAIL ? 5 : 3, base = 0) {
  const R = [], Lf = [];
  for (let i = 0; i <= k; i++) { const t = i / k, x = (wid / 2) * Math.pow(Math.sin(Math.PI * (base + (1 - base) * t)), .7) + (i === 0 ? base * wid * .5 : 0); R.push([x, t * len]); }
  for (let i = k - 1; i >= 1; i--) Lf.push([-R[i][0], R[i][1]]);
  const pts = [...R, ...Lf];
  if (base > 0) pts.push([-R[0][0], 0]); else pts[0] = [0, 0];
  return pts;
}
export function leaf(len, wid, t, col, o = {}) {
  const sh = slab(leafPts(len, wid, undefined, o.base ?? 0), t, { col, front: o.front, c: o.c ?? Math.min(.008, t * .3) });
  if (DETAIL && o.rib !== false) {
    const rib = block({ w: wid * .07, h: len * .78, d: t * .9, col: o.rib || PAL.frame, c: .003 });
    const m = M([0, len * .43, t * .5]); rib.polys.forEach(p => { p.pts = p.pts.map(v => v.clone().applyMatrix4(m)); }); sh.polys.push(...rib.polys);
  }
  return sh;
}
/* Solaris-Emblem: Sonnenaufgang über Blattpaar (Farbfläche) */
export function sunEmblem(r, z = .004) {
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
export const heatCol = (k, out = new THREE.Color()) => k < .5 ? out.copy(PAL.light).lerp(PAL.electro, k * 2) : out.copy(PAL.electro).lerp(PAL.fire, (k - .5) * 2);
export const XZ = [Math.PI / 2, 0, 0]; // Drehkörper-Achse von y nach z legen
export const W = new THREE.Color(1, 1, 1);

/* ============================================================
   Engine: Körper + Waffenmodul + Zustände
   Ein ARC = Typ (Körper, Typ-Aufbau, Anbaupunkt) + Fraktion + Battleframe + Waffenmodul.
   Die Waffe ist ein eigenes Modul (WEAPONS), das am Anbaupunkt des Körpers sitzt.
   Varianten tauschen nur das Modul; Körper und Anbaupunkt bleiben.
   ============================================================ */
export const FACTION = {
  f10: { accent: PAL.f10, name: 'Factory 10' },
  sol: { accent: PAL.sol, name: 'Solaris' },
};
export const FRAME_DEF = {
  heavy: { key: 'heavy', hull: PAL.steel, scale: [1.1, 1.1, 1.1], gloss: 0, phase: 0, extra: true },
  balanced: { key: 'balanced', hull: PAL.alloy, scale: [1, 1, 1], gloss: 1, phase: 0 },
  assault: { key: 'assault', hull: PAL.phase, scale: [.88, 1.02, .9], gloss: .6, phase: 1, fins: true },
};
/* Stilfassung 2 [FEST]: Grundfarbe je Fraktion (Battleframe bestimmt Größe und Oberfläche),
   Größe je Klasse über def.size; gilt für alle Modelle mit def.v2 (die zehn ARCs). */
const col = h => new THREE.Color(h);
const HULL_V2 = {
  f10: { heavy: col('#7e8796'), balanced: col('#bcc6d3'), assault: PAL.phase, frame: PAL.frame, recess: PAL.recess },
  // Solaris: Heavy = Stein, Balanced = Holz (lackiert), Assault = Onyx (durchscheinend, gebändert)
  sol: { heavy: col('#aaa494'), balanced: col('#d3a56d'), assault: col('#4f6f60'), frame: col('#55463a'), recess: col('#3a2f27'), mat: { heavy: 1, balanced: 2, assault: 3 } },
};
export const PULSE = {
  attack: { label: 'Attack Pulse', col: PAL.light, unit: '' },
  time: { label: 'Time Pulse', col: PAL.time, unit: ' s' },
  combat: { label: 'Combat Pulse', col: PAL.combat, unit: '' },
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
export const easeIn = t => t * t * t;
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const lerp = (a, b, k) => a + (b - a) * k;
export const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
export const WEAPONS = {}; // Waffenmodule: id → { name, mount, aim, speed, build(ctx, m), fire(ctx, tgt) }

/* ---------- Gliedmaßen-Bausätze ---------- */
// Factory 10: gefaste Blöcke, Rahmen + Panzer + Gelenkprismen, Kolben am Knie
export function f10Leg(ctx, sd, o) {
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
export function f10Arm(ctx, sd, o) {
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
export function solLeg(ctx, sd, o) {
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
export function solArm(ctx, sd, o) {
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
export function buildArcModel(def, frameKey, lod, opts = {}) {
  SLIM = !!opts.slim;
  try { return buildArcModelInner(def, frameKey, lod); } finally { SLIM = false; }
}
function buildArcModelInner(def, frameKey, lod) {
  const V2 = !!def.v2;
  DETAIL = lod === 0; LOD1PLUS = V2; STATS = { tris: 0, parts: 0 };
  const F0 = FRAME_DEF[frameKey], A = FACTION[def.faction].accent, HV = HULL_V2[def.faction];
  const F = V2 ? { ...F0, hull: HV[frameKey], scale: F0.scale.map((v, i) => v * (def.size?.[i] ?? 1)) } : F0;
  const FRc = V2 ? HV.frame : PAL.frame, RCc = V2 ? HV.recess : PAL.recess;
  MAT_HULL = V2 && HV.mat ? F.hull : null; MAT_CODE = V2 && HV.mat ? HV.mat[frameKey] : 0;
  const toon = TOON = makeToonMaterial(F);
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
      const soup = new Soup(); soup.keep = true; soup.add(shape, m);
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
  // Erkennungsteil der Kampfstufe (14.12.2026): eigene Zusatzteile, z. B. Trombus' großer Schirm
  if (SLIM) def.slim?.build?.(ctx);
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
  TOON = null; LOD1PLUS = false;
  return { model, S, anchors, leds, pistons, pistonGroup, frame: F, ctx, weapon: Wp, toon, stats: { ...STATS } };
}
