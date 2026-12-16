/* ============================================================
   Monarc – 3D-Schaumodell (16.12.2026, Nutzer: „hochdetailliert, poliert, satteres Blau,
   Kapuzenroboter, Performance egal, Regeln ignorieren“).
   Bewusst NICHT im ARC-Baukasten (kein Toon, keine Umrisse): physikalische Materialien
   mit Klarlack, Umgebungsspiegelung und Bloom. Nur Darstellung, keine Simulation.
   Blickrichtung +Z, Ursprung = Mitte unter der Brust. Einheiten ≈ Meter.
   ============================================================ */
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* ---------- Werkstoffe ---------- */
export function makeMaterials() {
  const phys = (o) => new THREE.MeshPhysicalMaterial({ flatShading: true, ...o });
  const glow = (c, i = 4) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: new THREE.Color(c), emissiveIntensity: i });
  return {
    blue: phys({ flatShading: false, color: 0x2355e6, metalness: 0.82, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 }),
    blueDeep: phys({ color: 0x0f2a8c, metalness: 0.8, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1 }),
    blueLit: phys({ flatShading: false, color: 0x4f7dff, metalness: 0.75, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04 }),
    inner: new THREE.MeshStandardMaterial({ color: 0x050a24, metalness: 0.3, roughness: 0.7, side: THREE.BackSide }),
    silver: phys({ flatShading: false, color: 0xdfe7ff, metalness: 1, roughness: 0.13, clearcoat: 0.6 }),
    silverDark: phys({ flatShading: false, color: 0x8293c4, metalness: 1, roughness: 0.22 }),
    chrome: phys({ color: 0xffffff, metalness: 1, roughness: 0.04, flatShading: false }),
    gold: phys({ color: 0xf2c230, metalness: 1, roughness: 0.18, clearcoat: 0.5 }),
    visor: phys({ color: 0x03071a, metalness: 0.6, roughness: 0.08, clearcoat: 1 }),
    black: new THREE.MeshStandardMaterial({ color: 0x02040f, metalness: 0.4, roughness: 0.5 }),
    cape: new THREE.MeshPhysicalMaterial({ color: 0x0c2070, roughness: 0.55, metalness: 0.1, sheen: 1, sheenColor: new THREE.Color(0x5f8dff), sheenRoughness: 0.4, side: THREE.DoubleSide }),
    eye: glow(0x8ff0ff, 5),
    led: glow(0x8ff0ff, 4),
    grille: glow(0x8ff0ff, 0),
    core: glow(0x8ff0ff, 6),
  };
}

/* ---------- Hilfen ---------- */
const add = (parent, geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...r); m.scale.set(...s);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const shapeOf = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const extrude = (pts, depth, bevel = 0.004) => {
  const g = new THREE.ExtrudeGeometry(shapeOf(pts), { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1 });
  g.translate(0, 0, -depth / 2);
  return g;
};
/* Stange zwischen zwei Punkten */
function rod(parent, a, b, r, mat, seg = 10) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const m = add(parent, new THREE.CylinderGeometry(r, r, d.length(), seg), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return m;
}
const tube = (pts, r, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'catmullrom', 0.2), Math.max(24, pts.length * 12), r, 8, closed);
const hexRivet = (parent, p, mat, r = 0.016, n = [0, 0, 1]) => {
  const m = add(parent, new THREE.CylinderGeometry(r, r, r * 0.8, 6), mat, p);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...n).normalize());
};

/* ---------- Emotionen (gleiche Werte wie die SVG-Büste) ---------- */
export const EMOTIONS = {
  neutral:    { eye: [[-14,-4],[12,-5],[15,0],[12,4],[-14,4],[-16,0]], aL: 0, aR: 0, dL: 0, dR: 0, fin: 0, tilt: 0, g: [2, 0], jaw: 12, mouth: [[[-16,0],[16,1]]], col: 0x8ff0ff },
  curious:    { eye: [[-12,-7],[10,-7],[15,0],[10,7],[-12,7],[-16,0]], aL: -12, aR: 4, dL: -7, dR: 0, fin: 14, tilt: -6, g: [4, -1], jaw: 10, mouth: [[[-8,0],[12,1]]], col: 0x8ff0ff },
  determined: { eye: [[-14,-2],[13,-3],[15,0],[12,2],[-14,2],[-16,0]], aL: 9, aR: 9, dL: 3, dR: 3, fin: -4, tilt: 2, g: [3, 0], jaw: 9, mouth: [[[-18,0],[18,1]]], col: 0x8ff0ff },
  surprised:  { eye: [[-11,-9],[9,-9],[15,0],[9,9],[-11,9],[-16,0]], aL: -6, aR: -6, dL: -9, dR: -9, fin: 22, tilt: -3, g: [0, 0], jaw: 17, mouth: [[[-5,-5],[5,-5],[5,5],[-5,5]]], closed: true, col: 0x8ff0ff },
  angry:      { eye: [[-15,-5],[12,0],[14,3],[11,4],[-14,4],[-16,0]], aL: 16, aR: 16, dL: 4, dR: 4, fin: -10, tilt: 3, g: [2, 1], jaw: 11, mouth: [[[-18,4],[-8,-1],[10,-2],[18,2]]], col: 0xff4a3a },
  doubt:      { eye: [[-15,0],[12,-6],[14,-1],[11,4],[-14,4],[-16,1]], aL: -15, aR: -15, dL: -2, dR: -2, fin: -18, tilt: 7, g: [0, 2], jaw: 7, mouth: [[[-16,1],[-4,-1],[6,2],[18,-1]]], col: 0x6fa8d0 },
  free:       { eye: [[-15,4],[-4,-5],[8,-5],[15,3],[10,4],[2,-1],[-6,-1],[-11,6]], aL: -4, aR: -4, dL: -4, dR: -4, fin: 10, tilt: -6, g: [0, 0], jaw: 12, mouth: [[[-18,-2],[-8,4],[0,6],[8,4],[18,-3]]], col: 0xffd35a },
  glitch:     { eye: [[-14,-4],[0,-5],[2,4],[-14,4],[-16,0]], aL: 10, aR: -12, dL: 0, dR: -6, fin: 26, tilt: -2, g: [-3, 0], jaw: 14, mouth: [[[-18,0],[-10,0]], [[-6,-4],[0,4]], [[6,0],[18,0]]], col: 0xb48cff },
};

/* Kapuzenform: oben spitze Haube nach vorn, unten weit auf die Schultern */
export function cowl(v) {
  const p = v.clone();
  if (p.y > 0.3) { const t = (p.y - 0.3) / 0.7; p.z += t * t * 0.42; p.y += t * t * 0.12; }
  if (p.y < 0) { const t = -p.y; p.x *= 1 + t * t * 0.75; p.z *= 1 + t * t * 0.35; p.y -= t * t * 0.25; }
  return p;
}
/* Kapuze: Ellipsoid mit Gesichtsfenster, Ränder werden gesäumt */
function hoodShell(scale, keep) {
  const src = new THREE.SphereGeometry(1, 96, 64).toNonIndexed();
  const P = src.attributes.position, out = [], kept = [];
  for (let i = 0; i < P.count; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(P, i), b = new THREE.Vector3().fromBufferAttribute(P, i + 1), c = new THREE.Vector3().fromBufferAttribute(P, i + 2);
    const m = a.clone().add(b).add(c).multiplyScalar(1 / 3);
    if (!keep(m)) continue;
    kept.push([a, b, c]);
    for (const v0 of [a, b, c]) { const v = cowl(v0); out.push(v.x * scale[0], v.y * scale[1], v.z * scale[2]); }
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  g = mergeVertices(g, 1e-5);
  g.computeVertexNormals();
  return { geo: g, kept };
}
function boundaryEdges(tris) {
  const key = (v) => `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`, map = new Map();
  for (const t of tris) for (let i = 0; i < 3; i++) {
    const a = t[i], b = t[(i + 1) % 3], ka = key(a), kb = key(b), k = ka < kb ? ka + '|' + kb : kb + '|' + ka;
    const e = map.get(k); if (e) e.n++; else map.set(k, { a, b, n: 1 });
  }
  return [...map.values()].filter((e) => e.n === 1);
}

/* ============================================================ */
export function buildMonarc() {
  const M = makeMaterials();
  const root = new THREE.Group(); root.name = 'monarc';
  const rig = { root, M };

  /* ---------- Umhang ---------- */
  {
    const g = new THREE.PlaneGeometry(2.7, 2.3, 60, 30), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), t = (1.15 - y) / 2.3;
      P.setZ(i, -0.36 - t * 0.3 + Math.sin(x * 6.5 + 0.6) * 0.07 * (0.3 + t) + Math.sin(x * 14) * 0.015 * t - Math.abs(x) * 0.25);
      P.setX(i, x * (0.42 + t * 0.4));
      P.setY(i, y - Math.cos(x * 5) * 0.06 * t);
    }
    g.computeVertexNormals();
    add(root, g, M.cape, [0, 0.05, 0]);
  }

  /* ---------- Rumpf ---------- */
  const torso = add(root, new THREE.CylinderGeometry(0.86, 0.6, 0.95, 48), M.blue, [0, 0.35, 0], [0, 0, 0], [1, 1, 0.62]);
  torso.name = 'torso';
  add(root, new THREE.CylinderGeometry(0.87, 0.87, 0.05, 48), M.gold, [0, 0.8, 0], [0, 0, 0], [1, 1, 0.63]);
  // Brustplatten: zwei kantige Platten mit Goldkante, dazwischen die Mittelleiste
  for (const sd of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sd * 0.27, 0.56, 0.44); g.rotation.set(-0.28, sd * 0.42, 0); root.add(g);
    const P = [[-0.24, 0.17], [0.2, 0.2], [0.25, -0.02], [0.12, -0.2], [-0.22, -0.16]].map(([x, y]) => [x * -sd, y]);
    add(g, extrude(P, 0.07, 0.018), M.blueLit);
    add(g, extrude([[-0.22, 0.2], [0.2, 0.23], [0.2, 0.2], [-0.22, 0.17]].map(([x, y]) => [x * -sd, y]), 0.08, 0.006), M.gold, [0, 0, 0.005]);
    for (let i = 0; i < 3; i++) add(g, box(0.14, 0.01, 0.02), M.blueDeep, [sd * -0.02, 0.02 - i * 0.05, 0.05]);
    hexRivet(g, [sd * -0.18, 0.12, 0.05], M.gold, 0.016);
    hexRivet(g, [sd * 0.14, -0.14, 0.05], M.gold, 0.016);
  }
  add(root, extrude([[-0.07, 0.26], [0.07, 0.26], [0.05, -0.26], [0, -0.32], [-0.05, -0.26]], 0.06, 0.01), M.silver, [0, 0.47, 0.53], [-0.12, 0, 0]);
  // Bauchsegmente
  for (let i = 0; i < 3; i++) add(root, new THREE.CylinderGeometry(0.66 - i * 0.03, 0.64 - i * 0.03, 0.07, 48, 1, true), M.blueDeep, [0, 0.12 - i * 0.1, 0], [0, 0, 0], [1, 1, 0.66]).material.side = THREE.DoubleSide;
  // Kern
  add(root, new THREE.CylinderGeometry(0.1, 0.1, 0.05, 6), M.gold, [0, 0.5, 0.575], [Math.PI / 2 - 0.12, 0, 0]);
  const core = add(root, new THREE.CylinderGeometry(0.068, 0.068, 0.06, 6), M.core, [0, 0.5, 0.585], [Math.PI / 2 - 0.12, 0, 0]);
  core.name = 'core';
  // Leuchtstreifen
  for (const s of [-1, 1]) {
    add(root, box(0.26, 0.022, 0.02), M.led, [s * 0.48, 0.68, 0.38], [0, s * -0.5, s * -0.12]);
    add(root, box(0.3, 0.05, 0.03), M.black, [s * 0.48, 0.68, 0.37], [0, s * -0.5, s * -0.12]);
  }
  // Seitenlüftung
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(root, box(0.12, 0.015, 0.02), M.black, [s * 0.66, 0.4 - i * 0.05, 0.33], [0, s * -0.9, 0]);

  /* ---------- Schulterpanzer, dreilagig ---------- */
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * 0.82, 0.86, 0); sh.rotation.z = s * -0.28; root.add(sh);
    const layers = [[0.44, 0.27, 0.42, 0], [0.42, 0.22, 0.4, -0.13], [0.4, 0.18, 0.38, -0.24]];
    layers.forEach(([rx, ry, rz, y], i) => {
      add(sh, new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), i === 0 ? M.blueLit : M.blue, [s * i * 0.03, y, 0], [0, 0, 0], [rx, ry, rz]);
      add(sh, new THREE.TorusGeometry(1, 0.035, 10, 64), M.gold, [s * i * 0.03, y, 0], [Math.PI / 2, 0, 0], [rx * 1.01, rz * 1.01, 1]);
    });
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; hexRivet(sh, [Math.cos(a) * 0.3, 0.13, Math.sin(a) * 0.28], M.gold, 0.018, [Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4]); }
    add(sh, new THREE.CylinderGeometry(0.05, 0.07, 0.06, 6), M.gold, [0, 0.27, 0]);
  }

  /* ---------- Ringkragen ---------- */
  add(root, new THREE.CylinderGeometry(0.4, 0.62, 0.36, 64, 1, true), M.blue, [0, 0.98, 0], [0, 0, 0], [1, 1, 0.9]).material.side = THREE.DoubleSide;
  add(root, new THREE.TorusGeometry(0.4, 0.028, 8, 48), M.gold, [0, 1.16, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1]);
  add(root, new THREE.TorusGeometry(0.62, 0.03, 8, 48), M.gold, [0, 0.8, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1]);
  add(root, new THREE.TorusGeometry(0.51, 0.012, 6, 48), M.blueDeep, [0, 0.98, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1]);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; hexRivet(root, [Math.cos(a) * 0.5, 0.98, Math.sin(a) * 0.45], M.gold, 0.016, [Math.cos(a), 0.6, Math.sin(a)]); }

  /* ---------- Hals ---------- */
  add(root, new THREE.CylinderGeometry(0.13, 0.15, 0.36, 12), M.black, [0, 1.12, 0]);
  for (let i = 0; i < 5; i++) add(root, new THREE.TorusGeometry(0.14, 0.014, 6, 24), M.silverDark, [0, 0.98 + i * 0.06, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    rod(root, [s * 0.17, 1.0, 0.06], [s * 0.2, 1.36, 0.1], 0.02, M.chrome);
    rod(root, [s * 0.17, 1.0, 0.06], [s * 0.185, 1.16, 0.08], 0.03, M.silverDark);
    add(root, tube([[s * 0.08, 0.98, 0.12], [s * 0.12, 1.12, 0.17], [s * 0.1, 1.28, 0.12]], 0.018), M.led);
  }

  /* ---------- Kopf ---------- */
  const pivot = new THREE.Group(); pivot.position.set(0, 1.15, 0); root.add(pivot);
  const head = new THREE.Group(); head.position.set(0, -1.15, 0); pivot.add(head);
  rig.pivot = pivot;

  // Kapuze außen und innen
  const HS = [0.57, 0.74, 0.6], HC = [0, 1.6, -0.03];
  const N = new THREE.Vector3(0, -0.5, 1).normalize(), D = 0.46, BOT = -0.8;
  const win = (m) => m.dot(N) < D && m.y > BOT;
  const outer = hoodShell(HS, win);
  add(head, outer.geo, M.blue, HC);
  const inner = hoodShell(HS.map((v) => v * 0.95), win);
  add(head, inner.geo, M.inner, HC);
  // Saum: Schnittkreis von Ebene und Kugel, geglättet, mit Nieten
  {
    const c = N.clone().multiplyScalar(D), r = Math.sqrt(1 - D * D);
    const u = new THREE.Vector3(1, 0, 0), v = new THREE.Vector3().crossVectors(N, u).normalize();
    const pts = [];
    for (let k = 0; k <= 160; k++) {
      const a = k / 160 * Math.PI * 2, p = c.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r);
      if (p.y < BOT) continue;
      const q = cowl(p); pts.push([q.x * HS[0] * 1.01 + HC[0], q.y * HS[1] * 1.01 + HC[1], q.z * HS[2] * 1.01 + HC[2]]);
    }
    pts.sort((A, B) => Math.atan2(A[1] - 1.2, A[0]) - Math.atan2(B[1] - 1.2, B[0]));
    add(head, tube(pts, 0.03), M.gold);
    add(head, tube(pts.map(([x, y, z]) => [x * 1.035, y + (y - 1.55) * 0.03, z - 0.035]), 0.016), M.blueLit);
    pts.forEach((p, i) => { if (i % 9 === 4) add(head, new THREE.SphereGeometry(0.022, 10, 8), M.chrome, [p[0], p[1], p[2] + 0.02]); });
  }
  // Saum unten
  {
    const pts = [];
    for (let k = 0; k <= 120; k++) { const a = k / 120 * Math.PI * 2, rr = Math.sqrt(1 - BOT * BOT), p = new THREE.Vector3(Math.sin(a) * rr, BOT, Math.cos(a) * rr); if (p.dot(N) < D) { const q = cowl(p); pts.push([q.x * HS[0] + HC[0], q.y * HS[1] + HC[1], q.z * HS[2] + HC[2]]); } }
    add(head, tube(pts, 0.026), M.gold);
  }
  // Gravurlinien (Breitenringe) außerhalb des Fensters
  for (const lat of [0.8, 0.5, 0.15, -0.25, -0.55]) {
    const pts = [];
    for (let k = 0; k <= 160; k++) {
      const a = k / 160 * Math.PI * 2 + Math.PI / 2, r = Math.sqrt(1 - lat * lat), v = new THREE.Vector3(Math.sin(a) * r, lat, Math.cos(a) * r);
      if (!win(v)) { if (pts.length > 1) add(head, tube(pts, 0.007), M.blueDeep); pts.length = 0; continue; }
      const q = cowl(v); pts.push([q.x * HS[0] * 1.006 + HC[0], q.y * HS[1] * 1.006 + HC[1], q.z * HS[2] * 1.006 + HC[2]]);
    }
    if (pts.length > 1) add(head, tube(pts, 0.007), M.blueDeep);
  }
  // Mittelkamm und Rippen über die Kapuze (folgen der Haubenform)
  for (const [yaw, r, mat, off] of [[0, 0.04, M.gold, 1.03], [-0.32, 0.018, M.blueLit, 1.012], [0.32, 0.018, M.blueLit, 1.012], [-0.7, 0.014, M.gold, 1.01], [0.7, 0.014, M.gold, 1.01]]) {
    const pts = [];
    for (let k = 0; k <= 60; k++) {
      const a = 0.72 + k / 60 * 2.1, v = new THREE.Vector3(Math.sin(yaw) * Math.cos(a), Math.sin(a), Math.cos(yaw) * Math.cos(a));
      if (!win(v)) continue;
      const q = cowl(v); pts.push([q.x * HS[0] * off + HC[0], q.y * HS[1] * off + HC[1], q.z * HS[2] * off + HC[2]]);
    }
    if (pts.length > 1) add(head, tube(pts, r), mat);
  }

  // Gesichtsmaske: große polierte Platten auf einem dunklen Schädel (Mitte y 1.56)
  add(head, new THREE.SphereGeometry(0.4, 32, 24), M.black, [0, 1.56, -0.04], [0, 0, 0], [0.86, 1.2, 0.86]);
  const FY = 1.56, Z = (x) => 0.34 - 0.9 * x * x;
  const plate = (pts, depth, mat, o = {}) => {
    const cx = pts.reduce((t, p) => t + p[0], 0) / pts.length, cy = pts.reduce((t, p) => t + p[1], 0) / pts.length;
    const m = add(o.parent || head, extrude(pts.map(([x, y]) => [x - cx, y - cy]), depth, o.bevel ?? 0.01), mat,
      [cx, FY + cy + (o.dy || 0), Z(cx) + (o.dz || 0)], [o.pitch || 0, Math.atan(1.8 * cx), o.roll || 0]);
    return m;
  };
  const mirror = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
  const FOREHEAD = [[-0.3, 0.11], [-0.025, 0.14], [-0.025, 0.36], [-0.2, 0.31]];
  const CHEEK = [[-0.31, 0.0], [-0.05, -0.005], [-0.045, -0.15], [-0.15, -0.2], [-0.29, -0.13]];
  const SIDE = [[-0.36, 0.02], [-0.31, 0.0], [-0.29, -0.13], [-0.18, -0.24], [-0.23, -0.33], [-0.34, -0.2]];
  for (const P of [FOREHEAD, mirror(FOREHEAD)]) plate(P, 0.05, M.silver, { pitch: -0.42 });
  for (const P of [CHEEK, mirror(CHEEK)]) plate(P, 0.05, M.silver, { pitch: 0.12 });
  for (const P of [SIDE, mirror(SIDE)]) plate(P, 0.045, M.silverDark, { dz: -0.02, pitch: 0.05 });
  plate([[-0.03, 0.12], [0.03, 0.12], [0.016, 0.42], [-0.016, 0.42]], 0.06, M.gold, { pitch: -0.42, dz: 0.03 });
  plate([[-0.012, 0.36], [0.012, 0.36], [0.004, 0.48], [-0.004, 0.48]], 0.05, M.led, { pitch: -0.6, dz: 0.0, bevel: 0.003 });
  // Wangen-Lüftung und Nieten
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) add(head, box(0.11, 0.012, 0.02), M.black, [s * 0.2, FY - 0.06 - i * 0.035, Z(0.2) + 0.03], [0.12, s * Math.atan(1.8 * 0.2), 0]);
    hexRivet(head, [s * 0.27, FY - 0.02, Z(0.27) + 0.03], M.gold, 0.013, [s * 0.5, 0, 1]);
    hexRivet(head, [s * 0.25, FY + 0.27, Z(0.25) + 0.04], M.gold, 0.013, [s * 0.5, 0.4, 1]);
  }
  // Visier
  add(head, new THREE.CylinderGeometry(0.345, 0.345, 0.1, 48, 1, false, -1.15, 2.3), M.blueDeep, [0, 1.63, 0]);
  add(head, new THREE.CylinderGeometry(0.352, 0.352, 0.072, 48, 1, false, -1.1, 2.2), M.visor, [0, 1.63, 0]);
  // Augen
  rig.eyes = [];
  for (const s of [-1, 1]) {
    const phi = s * 0.36, eg = new THREE.Group();
    eg.position.set(Math.sin(phi) * 0.358, 1.63, Math.cos(phi) * 0.358); eg.rotation.y = phi;
    head.add(eg);
    rig.eyes.push({ g: eg, s, phi });
  }
  // Brauen
  rig.brows = [];
  for (const s of [-1, 1]) {
    const phi = s * 0.36, bg = new THREE.Group();
    bg.position.set(Math.sin(phi) * 0.405, 1.7, Math.cos(phi) * 0.405); bg.rotation.y = phi;
    const inner = new THREE.Group(); bg.add(inner);
    const sc = 0.0042, pts = [[-26, -3], [18, -7], [26, -1], [20, 5], [-24, 5]].map(([x, y]) => [x * sc, -y * sc]);
    add(inner, extrude(pts, 0.04, 0.006), M.blueLit, [0, 0, 0], [0, 0, 0], [-s, 1, 1]);
    add(inner, extrude([[-24 * sc, -5 * sc], [20 * sc, -5 * sc], [18 * sc, -8 * sc], [-22 * sc, -8 * sc]], 0.042, 0.003), M.gold, [0, 0, 0.004], [0, 0, 0], [-s, 1, 1]);
    head.add(bg);
    rig.brows.push({ g: inner, s, base: 1.715 });
  }
  // Nasengrat
  add(head, new THREE.CylinderGeometry(0.012, 0.05, 0.22, 3), M.silver, [0, 1.47, 0.36], [-0.14, 0, 0]);
  add(head, box(0.08, 0.02, 0.05), M.silverDark, [0, 1.36, 0.355]);
  // Mund: Oberlippe, Sprechgitter, Kiefer
  plate([[-0.12, -0.19], [0.12, -0.19], [0.11, -0.235], [-0.11, -0.235]], 0.06, M.silver, { dz: 0.01 });
  add(head, box(0.22, 0.14, 0.05), M.black, [0, FY - 0.29, 0.27]);
  rig.grille = [];
  for (let i = 0; i < 4; i++) rig.grille.push(add(head, box(0.18, 0.012, 0.012), M.grille, [0, FY - 0.245 - i * 0.028, 0.298]));
  const jaw = new THREE.Group(); head.add(jaw); rig.jaw = jaw;
  plate([[-0.16, -0.25], [0.16, -0.25], [0.14, -0.36], [0.05, -0.43], [-0.05, -0.43], [-0.14, -0.36]], 0.09, M.silver, { parent: jaw, dz: -0.005, pitch: 0.18 });
  for (let i = -3; i <= 3; i++) add(jaw, box(0.013, 0.08, 0.02), M.black, [i * 0.031, FY - 0.32, 0.345], [0.18, 0, 0]);
  add(jaw, box(0.12, 0.012, 0.02), M.gold, [0, FY - 0.405, 0.32], [0.18, 0, 0]);
  for (const s of [-1, 1]) add(jaw, box(0.07, 0.12, 0.09), M.silverDark, [s * 0.17, FY - 0.3, 0.2], [0, s * 0.55, 0]);
  rig.ledGroup = new THREE.Group(); rig.ledGroup.position.set(0, 1.315, 0.345); head.add(rig.ledGroup);
  // Kieferkolben
  for (const s of [-1, 1]) rod(head, [s * 0.3, 1.48, 0.05], [s * 0.17, 1.25, 0.2], 0.014, M.chrome);

  // Hörmodule mit Antennen
  rig.fins = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group(); ear.position.set(s * 0.6, 1.56, 0.04); head.add(ear);
    add(ear, new THREE.CylinderGeometry(0.15, 0.15, 0.07, 6), M.gold, [0, 0, 0], [0, 0, Math.PI / 2]);
    add(ear, new THREE.CylinderGeometry(0.115, 0.115, 0.09, 6), M.blue, [s * 0.01, 0, 0], [0, 0, Math.PI / 2]);
    add(ear, new THREE.CylinderGeometry(0.075, 0.075, 0.1, 6), M.black, [s * 0.015, 0, 0], [0, 0, Math.PI / 2]);
    add(ear, new THREE.CylinderGeometry(0.042, 0.042, 0.11, 6), M.core, [s * 0.02, 0, 0], [0, 0, Math.PI / 2]);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 6; hexRivet(ear, [s * 0.04, Math.cos(a) * 0.13, Math.sin(a) * 0.13], M.chrome, 0.012, [s, 0, 0]); }
    const fins = new THREE.Group(); ear.add(fins);
    const blade = (len, w, ang, mat) => {
      const b = new THREE.Group(); b.rotation.set(0, 0, 0); fins.add(b);
      add(b, extrude([[0, -w / 2], [len, -w * 0.25], [len + 0.04, 0], [len, w * 0.25], [0, w / 2]], 0.02, 0.004), mat, [0, 0, 0], [0, 0, 0]);
      add(b, extrude([[len - 0.02, -w * 0.3], [len + 0.04, 0], [len - 0.02, w * 0.3]], 0.024, 0.003), M.gold);
      const tip = add(b, new THREE.SphereGeometry(0.018, 10, 8), M.led, [len - 0.04, 0, 0.015]);
      tip.name = 'tip';
      b.rotation.set(0, s > 0 ? 0 : Math.PI, ang);
      b.position.set(s * 0.04, 0, -0.02);
      return b;
    };
    blade(0.42, 0.06, 1.05, M.chrome);
    blade(0.34, 0.05, 0.6, M.silverDark);
    rig.fins.push({ g: fins, s });
  }

  // Bolzen an der Stirn
  for (const s of [-1, 1]) hexRivet(head, [s * 0.2, 1.75, 0.25], M.gold, 0.014, [s * 0.4, 0.4, 1]);

  // Licht im Gesicht (Augen), färbt das Innere der Kapuze
  rig.faceLight = new THREE.PointLight(0x8ff0ff, 0.5, 1.2, 2); rig.faceLight.position.set(0, 1.6, 0.5); head.add(rig.faceLight);

  rig.emotion = null; rig.open = false;
  setEmotion(rig, 'neutral');
  return rig;
}

/* ---------- Emotion und Mund ---------- */
export function setEmotion(rig, id) {
  const e = EMOTIONS[id] || EMOTIONS.neutral;
  rig.emotion = id in EMOTIONS ? id : 'neutral';
  const col = new THREE.Color(e.col);
  for (const k of ['eye', 'led', 'grille', 'core']) rig.M[k].emissive.copy(col);
  rig.faceLight.color.copy(col);
  // Augen neu
  const sc = 0.0058;
  for (const ey of rig.eyes) {
    ey.g.clear();
    const pts = e.eye.map(([x, y]) => [x * sc * 1.1 * -ey.s, -y * sc * 0.8]);
    const m = new THREE.Mesh(extrude(pts, 0.014, 0.002), rig.M.eye);
    m.position.set(e.g[0] * sc, -e.g[1] * sc, 0);
    ey.g.add(m);
  }
  // Brauen
  for (const b of rig.brows) {
    const a = (b.s < 0 ? e.aL : e.aR) * Math.PI / 180, d = (b.s < 0 ? e.dL : e.dR) * 0.004;
    b.g.rotation.z = b.s < 0 ? -a : a;
    b.g.position.y = -d;
  }
  for (const f of rig.fins) f.g.rotation.z = f.s * e.fin * Math.PI / 180;
  rig.pivot.rotation.z = -e.tilt * Math.PI / 180;
  // Sprach-LED
  rig.ledGroup.clear();
  const ls = 0.0052;
  for (const line of e.mouth) {
    const pts = line.map(([x, y]) => [x * ls, -y * ls, 0]);
    const g = e.closed ? tube(pts, 0.006, true) : tube(pts.length > 1 ? pts : [pts[0], pts[0]], 0.006);
    rig.ledGroup.add(new THREE.Mesh(g, rig.M.led));
  }
  setMouth(rig, rig.open);
}
export function setMouth(rig, open) {
  rig.open = !!open;
  const e = EMOTIONS[rig.emotion];
  rig.jaw.position.y = open ? -e.jaw * 0.0045 : 0;
  rig.M.grille.emissiveIntensity = open ? 4 : 0;
  rig.ledGroup.visible = !open;
}
/* Leerlauf: Atmen, Glimmen */
export function tick(rig, t) {
  rig.root.position.y = Math.sin(t * 1.3) * 0.006;
  rig.M.core.emissiveIntensity = 5 + Math.sin(t * 2.2) * 1.5;
  rig.M.eye.emissiveIntensity = (rig.emotion === 'glitch' ? (Math.sin(t * 37) > 0.2 ? 5 : 1.2) : 5) + Math.sin(t * 3.1) * 0.3;
}
