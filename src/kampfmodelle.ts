// Prototyp Kampfmodelle (14.12.2026, Nutzer): neue 3D-Modelle für die Kampfgröße
// (≈ 40–85 px breit, 60–105 px hoch bei ganzer Arena 16). Aufruf: /kampfmodelle.html.
// Nicht Teil des Spiels. Molok, Kaliber, Tendril, Zenith, neu gedacht aus Rolle und Werteblatt.
//
// Regeln dieses Prototyps:
// - Ein Aussehen für jeden Kamera-Abstand: Umriss in Welt-Einheiten, skaliert mit dem Modell; nichts schaltet um.
// - Nur ein Außenumriss je ARC (Umriss-Hüllen ohne Tiefentest, ARCs von hinten nach vorn gezeichnet).
// - Wenige große Teile, drei Tonstufen (Toon), keine Kantenlinien.
// - Ein großes Zustandssignal je ARC.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hex } from './design/palette';

// ---------- Farben ----------
const C = {
  ink: hex('ink'),
  f10: hex('faction-f10'),
  f10d: 0xb98f12,
  steelL: 0xdfe5ee,
  steel: 0xa9b2c0,
  steelD: 0x737c8c,
  frame: hex('model-frame'),
  recess: hex('model-recess'),
  chrome: hex('model-chrome'),
  light: hex('model-light'),
  boost: hex('boost'),
  fire: hex('element-fire'),
  frost: 0x9fdcf0,
  leafL: 0x6cc28c,
  leaf: hex('faction-solaris'),
  leafD: 0x25744a,
  wood: hex('element-terra'),
  woodD: 0x6f4f2a,
  cream: 0xefe2c4,
  petal: 0xe0cc9c,
  yellow: 0xf5cf1a,
  floor: hex('arena-floor'),
  shadow: hex('model-shadow'),
  blue: hex('team-player'),
  orange: hex('team-enemy'),
};

// ---------- Darstellung ----------
const OUTLINE = 0.045; // Umrissbreite in Feldern: wächst und schrumpft mit dem Modell
const grad = new THREE.DataTexture(new Uint8Array([150, 205, 255]), 3, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter;
grad.needsUpdate = true;

const outlineMat = new THREE.ShaderMaterial({
  uniforms: { uW: { value: OUTLINE }, uInk: { value: new THREE.Color(C.ink) } },
  vertexShader: `uniform float uW;
void main(){ vec3 n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); w.xyz += n * uW; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform vec3 uInk;
void main(){ gl_FragColor = vec4(uInk, 1.0);
#include <colorspace_fragment>
}`,
  depthTest: false,
  depthWrite: false,
});

const toon = (color: number, emissive = 0) =>
  new THREE.MeshToonMaterial({ color, gradientMap: grad, emissive: new THREE.Color(emissive) });

const smoothCache = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
function smooth(g: THREE.BufferGeometry): THREE.BufferGeometry {
  let s = smoothCache.get(g);
  if (!s) {
    const c = g.clone();
    c.deleteAttribute('normal');
    c.deleteAttribute('uv');
    s = mergeVertices(c, 1e-4);
    s.computeVertexNormals();
    smoothCache.set(g, s);
  }
  return s;
}

interface Arc {
  root: THREE.Group;
  outlines: THREE.Mesh[];
  bodies: THREE.Mesh[];
  ring: THREE.Mesh[];
  update(dt: number): void;
}

/** Teil mit eigenem Umriss-Kind (gleiche Lage); Umriss wird nur außen sichtbar. */
function part(arc: { outlines: THREE.Mesh[]; bodies: THREE.Mesh[] }, parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, pos: [number, number, number] = [0, 0, 0], rot: [number, number, number] = [0, 0, 0]): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  const o = new THREE.Mesh(smooth(geo), outlineMat);
  m.add(o);
  parent.add(m);
  arc.bodies.push(m);
  arc.outlines.push(o);
  return m;
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt: number, rb: number, h: number, s = 7) => new THREE.CylinderGeometry(rt, rb, h, s);
const ico = (r: number) => new THREE.IcosahedronGeometry(r, 0);
/** Balken entlang z (Länge 1), für setSeg. */
const barZ = (w: number, h: number) => new THREE.BoxGeometry(w, h, 1).translate(0, 0, 0.5);
const tubeZ = (r1: number, r2: number) => new THREE.CylinderGeometry(r2, r1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, 0.5);
const _v = new THREE.Vector3();
function setSeg(m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3): void {
  m.position.copy(a);
  m.lookAt(_v.copy(b).applyMatrix4(m.parent!.matrixWorld));
  m.scale.set(1, 1, Math.max(0.001, a.distanceTo(b)));
}
const lerp = THREE.MathUtils.lerp;
const approach = (v: number, t: number, k: number) => v + (t - v) * Math.min(1, k);

function teamRing(arc: Arc, r: number): void {
  for (const a0 of [0.35, Math.PI + 0.35]) {
    const m = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.09, 24, 1, a0, Math.PI - 0.7), new THREE.MeshBasicMaterial({ color: C.blue }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.012;
    arc.root.add(m);
    arc.ring.push(m);
  }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(r * 0.8, 20), new THREE.MeshBasicMaterial({ color: C.shadow }));
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.006;
  arc.root.add(sh);
}

function newArc(): Arc {
  return { root: new THREE.Group(), outlines: [], bodies: [], ring: [], update: () => {} };
}

// ---------- Molok: die Presse ----------
const molokState = { hard: 0, punch: -1 };
function molok(): Arc {
  const a = newArc();
  const R = a.root;
  for (const s of [-1, 1]) part(a, R, box(0.36, 0.32, 1.05), toon(C.frame), [s * 0.47, 0.16, 0]);
  part(a, R, box(1.3, 0.78, 0.95), toon(C.steel), [0, 0.7, -0.02]);
  part(a, R, box(1.08, 0.14, 0.78), toon(C.steelL), [0, 1.15, -0.04]);
  const visor = toon(C.recess, C.light);
  part(a, R, box(0.62, 0.1, 0.06), visor, [0, 0.86, 0.46]);
  const ram = new THREE.Group();
  ram.position.set(0, 0.42, 0.48);
  R.add(ram);
  for (const s of [-1, 1]) part(a, ram, cyl(0.07, 0.07, 0.34, 6), toon(C.chrome), [s * 0.32, 0, 0.1], [Math.PI / 2, 0, 0]);
  part(a, ram, box(1.22, 0.58, 0.2), toon(C.f10), [0, 0, 0.3]);
  const pivots: [THREE.Group, number][] = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Group();
    p.position.set(s * 0.55, 1.14, -0.02);
    R.add(p);
    part(a, p, box(0.62, 0.1, 0.9), toon(s < 0 ? C.steelL : C.steel), [s * 0.29, 0, 0.18]);
    pivots.push([p, s]);
  }
  teamRing(a, 0.85);
  let shown = 0;
  let punchT = -1;
  a.update = (dt) => {
    shown = approach(shown, molokState.hard, dt * 6);
    for (const [p, s] of pivots) {
      p.rotation.z = lerp(s * 1.05, -s * 0.14, shown);
      p.rotation.x = lerp(0, 0.42, shown);
    }
    if (molokState.punch >= 0) {
      punchT = 0;
      molokState.punch = -1;
    }
    let ext = 0;
    if (punchT >= 0) {
      punchT += dt;
      ext = punchT < 0.9 ? -0.25 * (punchT / 0.9) : punchT < 1.0 ? lerp(-0.25, 0.55, (punchT - 0.9) / 0.1) : punchT < 1.5 ? 0.55 : lerp(0.55, 0, Math.min(1, (punchT - 1.5) / 0.4));
      if (punchT > 1.9) punchT = -1;
    }
    ram.position.z = 0.48 + ext;
    visor.emissiveIntensity = 0.4 + 0.6 * shown;
  };
  return a;
}

// ---------- Kaliber: die Lanze ----------
const kaliberState = { anchored: false, stacks: 0, precision: false };
function kaliber(): Arc {
  const a = newArc();
  const R = a.root;
  const chassis = new THREE.Group();
  R.add(chassis);
  part(a, chassis, box(0.46, 0.3, 0.72), toon(C.steelL));
  part(a, chassis, box(0.48, 0.1, 0.32), toon(C.f10), [0, 0.03, 0.05]);
  const barrel = new THREE.Group();
  barrel.position.set(0, 0.13, 0.05);
  chassis.add(barrel);
  part(a, barrel, box(0.15, 0.15, 1.35), toon(C.frame), [0, 0, 0.62]);
  const tele = part(a, barrel, box(0.1, 0.1, 0.5), toon(C.steelD), [0, 0, 1.3]);
  const stackMats = [0, 1, 2].map(() => toon(C.recess, 0));
  stackMats.forEach((m, i) => part(a, barrel, box(0.11, 0.05, 0.18), m, [0, 0.09, 0.35 + i * 0.26]));
  part(a, chassis, cyl(0.21, 0.21, 0.12, 10), toon(C.recess), [0, 0.12, -0.42], [Math.PI / 2, 0, 0]);
  const lens = toon(C.frost, C.frost);
  part(a, chassis, cyl(0.13, 0.13, 0.14, 10), lens, [0, 0.12, -0.44], [Math.PI / 2, 0, 0]);
  const legs = [-1, 1].map((s) => ({ s, thigh: part(a, R, barZ(0.12, 0.12), toon(C.frame)), shin: part(a, R, barZ(0.11, 0.11), toon(C.steelD)) }));
  teamRing(a, 0.62);
  let st = 0;
  let stackClock = 0;
  const hip = new THREE.Vector3();
  const knee = new THREE.Vector3();
  const foot = new THREE.Vector3();
  a.update = (dt) => {
    st = approach(st, kaliberState.anchored ? 1 : 0, dt * 4);
    if (kaliberState.anchored && st > 0.95) {
      stackClock += dt;
      if (stackClock > 1 && kaliberState.stacks < 3) {
        kaliberState.stacks++;
        stackClock = 0;
      }
    } else if (!kaliberState.anchored) {
      kaliberState.stacks = 0;
      stackClock = 0;
    }
    const y = lerp(0.98, 0.42, st);
    chassis.position.set(0, y, 0);
    tele.position.z = 1.3 + 0.35 * st;
    stackMats.forEach((m, i) => {
      const on = i < kaliberState.stacks;
      m.color.set(on ? C.light : C.recess);
      m.emissive.set(on ? C.light : 0);
      m.emissiveIntensity = on ? 0.7 : 0;
    });
    lens.color.set(kaliberState.precision ? C.boost : C.frost);
    lens.emissive.set(kaliberState.precision ? C.boost : C.frost);
    lens.emissiveIntensity = kaliberState.precision ? 0.8 : 0.35;
    R.updateMatrixWorld(true);
    for (const l of legs) {
      hip.set(l.s * 0.2, y - 0.1, 0);
      knee.set(l.s * lerp(0.3, 0.6, st), lerp(y * 0.5, y + 0.2, st), lerp(0.05, -0.05, st));
      foot.set(l.s * lerp(0.36, 0.78, st), 0.04, lerp(0.05, 0.12, st));
      setSeg(l.thigh, hip, knee);
      setSeg(l.shin, knee, foot);
    }
  };
  return a;
}

// ---------- Tendril: die Ranke ----------
const tendrilState = { buds: 1, pull: -1 };
function tendril(): Arc {
  const a = newArc();
  const R = a.root;
  for (const ang of [0.6, 2.6, 4.4]) {
    part(a, R, new THREE.ConeGeometry(0.09, 0.55, 4), toon(C.woodD), [Math.sin(ang) * 0.2, 0.2, Math.cos(ang) * 0.2], [Math.cos(ang) * 0.9, 0, -Math.sin(ang) * 0.9]);
  }
  const pts = [new THREE.Vector3(0, 0.25, 0), new THREE.Vector3(-0.03, 0.8, -0.06), new THREE.Vector3(0.04, 1.32, 0.06), new THREE.Vector3(0.14, 1.66, 0.26)];
  const radii: [number, number][] = [[0.15, 0.13], [0.13, 0.11], [0.11, 0.09]];
  const segs = radii.map(([r1, r2]) => part(a, R, tubeZ(r1, r2), toon(C.wood)));
  const head = part(a, R, ico(0.27), toon(C.leaf), [0.17, 1.82, 0.34]);
  head.scale.set(1, 0.85, 1.15);
  part(a, head, box(0.22, 0.06, 0.05), toon(C.recess, C.light), [0, 0.02, 0.27]);
  part(a, R, box(0.5, 0.05, 0.28), toon(C.leafD), [-0.3, 1.0, -0.12], [0.3, 0.3, 0.8]);
  part(a, R, box(0.45, 0.05, 0.26), toon(C.leaf), [-0.26, 1.45, -0.05], [0.2, -0.2, 0.6]);
  // Ranke aufgerollt: Feder an der Seite
  const coil = new THREE.Group();
  coil.position.set(0.48, 0.95, 0.12);
  coil.rotation.set(-1.15, 0.25, 0);
  R.add(coil);
  part(a, coil, new THREE.TorusGeometry(0.32, 0.085, 5, 14), toon(C.leafL));
  part(a, coil, new THREE.ConeGeometry(0.08, 0.22, 4), toon(C.woodD), [0.05, -0.42, 0], [0, 0, 0.4]);
  // Ranke ausgerollt: lange Linie mit Haken
  const vine = new THREE.Group();
  vine.position.set(0.22, 1.12, 0.1);
  vine.lookAt(new THREE.Vector3(0.9, 1.4, 2.6));
  R.add(vine);
  const vineBody = part(a, vine, tubeZ(0.09, 0.07), toon(C.leafL));
  const hook = part(a, vine, new THREE.ConeGeometry(0.1, 0.3, 4), toon(C.woodD), [0, 0, 0], [Math.PI / 2, 0, 0]);
  const budMats = [0, 1, 2, 3].map(() => toon(C.leafD, 0));
  const coilBuds = budMats.map((m, i) => part(a, coil, ico(0.075), m, [Math.cos(i * Math.PI / 2 + Math.PI / 2) * 0.32, Math.sin(i * Math.PI / 2 + Math.PI / 2) * 0.32, 0.08]));
  const vineBuds = budMats.map((m) => part(a, vine, ico(0.075), m));
  teamRing(a, 0.58);
  let pullT = -1;
  const VINE = 2.4;
  a.update = (dt) => {
    R.updateMatrixWorld(true);
    for (let i = 0; i < 3; i++) setSeg(segs[i]!, pts[i]!, pts[i + 1]!);
    if (tendrilState.pull >= 0) {
      pullT = 0;
      tendrilState.pull = -1;
    }
    let out = 0;
    if (pullT >= 0) {
      pullT += dt;
      out = pullT < 0.25 ? pullT / 0.25 : pullT < 0.85 ? 1 : 1 - Math.min(1, (pullT - 0.85) / 0.45);
      if (pullT > 1.3) {
        pullT = -1;
        tendrilState.buds = 0;
      }
    }
    coil.scale.setScalar(Math.max(0.001, 1 - out));
    vine.visible = out > 0.01;
    const len = Math.max(0.001, VINE * out);
    vineBody.scale.set(1, 1, len);
    hook.position.z = len;
    vineBuds.forEach((b, i) => b.position.set(0, 0.08, len * (0.3 + i * 0.17)));
    coilBuds.forEach((b) => (b.visible = out < 0.5));
    budMats.forEach((m, i) => {
      const on = i < tendrilState.buds || out > 0;
      m.color.set(on ? C.light : C.leafD);
      m.emissive.set(on ? C.light : 0);
      m.emissiveIntensity = on ? 0.6 : 0;
    });
  };
  return a;
}

// ---------- Zenith: der Heliostat ----------
const zenithState = { heat: 0, heating: false, focus: 0 };
function zenith(): Arc {
  const a = newArc();
  const R = a.root;
  part(a, R, cyl(0.2, 0.42, 1.0, 7), toon(C.wood), [0, 0.5, 0]);
  for (const s of [-1, 1]) part(a, R, box(0.3, 0.62, 0.05), toon(s < 0 ? C.leaf : C.leafD), [s * 0.22, 0.42, 0.27], [-0.38, s * 0.5, 0]);
  part(a, R, cyl(0.2, 0.25, 0.45, 6), toon(C.cream), [0, 1.2, 0]);
  const core = toon(C.boost, C.boost);
  part(a, R, ico(0.085), core, [0, 1.25, 0.22]);
  const head = part(a, R, box(0.26, 0.3, 0.26), toon(C.cream), [0, 1.6, 0]);
  part(a, head, box(0.2, 0.05, 0.03), toon(C.recess), [0, 0.03, 0.14]);
  for (const s of [-1, 1]) part(a, R, box(0.09, 0.55, 0.09), toon(C.cream), [s * 0.3, 1.1, 0.02], [0, 0, s * 0.3]);
  const disc = new THREE.Group();
  disc.position.set(0, 1.95, -0.12);
  disc.rotation.x = -1.3; // Kollektor schaut zum Himmel: von vorn und hinten (Kamera oben) gut zu sehen
  R.add(disc);
  part(a, disc, cyl(0.17, 0.17, 0.1, 8), toon(C.woodD), [0, 0, 0], [Math.PI / 2, 0, 0]);
  const petals = Array.from({ length: 8 }, (_, i) => {
    const pv = new THREE.Group();
    pv.rotation.z = -i * (Math.PI / 4);
    disc.add(pv);
    const hinge = new THREE.Group();
    hinge.position.y = 0.16;
    pv.add(hinge);
    const mat = toon(C.petal, 0);
    const p = part(a, hinge, new THREE.ConeGeometry(0.22, 0.78, 4), mat, [0, 0.39, 0]);
    p.scale.set(1, 1, 0.3);
    return { hinge, mat };
  });
  teamRing(a, 0.62);
  let focusShown = 0;
  a.update = (dt) => {
    if (zenithState.heating && zenithState.heat < 8) zenithState.heat = Math.min(8, zenithState.heat + dt);
    if (zenithState.focus > 0) {
      zenithState.focus -= dt;
      zenithState.heat = 8;
    }
    focusShown = approach(focusShown, zenithState.focus > 0 ? 1 : 0, dt * 8);
    const lit = Math.floor(zenithState.heat + 1e-6);
    const full = lit >= 8;
    petals.forEach((p, i) => {
      const on = i < lit;
      const c = full ? C.fire : on ? C.yellow : C.petal;
      p.mat.color.set(c);
      p.mat.emissive.set(on ? c : 0);
      p.mat.emissiveIntensity = on ? 0.45 : 0;
      p.hinge.rotation.x = 1.0 * focusShown;
    });
    core.color.set(full ? C.fire : C.boost);
    core.emissive.set(full ? C.fire : C.boost);
    core.emissiveIntensity = 0.4 + 0.5 * (zenithState.heat / 8);
  };
  return a;
}

// ---------- Szene ----------
const canvas = document.getElementById('view') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(3, window.devicePixelRatio));
const scene = new THREE.Scene();
scene.background = new THREE.Color(hex('ground'));
scene.add(new THREE.AmbientLight(0xffffff, 1.15));
const sun = new THREE.DirectionalLight(0xffffff, 1.9);
sun.position.set(-4.5, 8.5, 5.5);
scene.add(sun);
const floor = new THREE.Mesh(new THREE.CircleGeometry(9.24, 6), new THREE.MeshBasicMaterial({ color: C.floor }));
floor.rotation.x = -Math.PI / 2;
floor.rotation.z = Math.PI / 6;
scene.add(floor);
const grid = new THREE.GridHelper(18, 18, hex('arena-floor-line'), hex('arena-floor-line'));
grid.position.y = 0.002;
scene.add(grid);

const arcs = [molok(), kaliber(), tendril(), zenith()];
const spots: [number, number][] = [[-1.15, -1.0], [1.15, -1.0], [-1.15, 1.2], [1.15, 1.2]];
arcs.forEach((a, i) => {
  a.root.position.set(spots[i]![0], 0, spots[i]![1]);
  scene.add(a.root);
});

const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 300);
const view = { ppu: 28, side: 0 as 0 | 1 }; // Pixel je Feld (CSS); Seite 0 = eigene (von hinten), 1 = Gegner (von vorn)
function placeCamera(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const d = h / (2 * Math.tan((camera.fov * Math.PI) / 360) * view.ppu);
  const yaw = (14 * Math.PI) / 180;
  const el = (56 * Math.PI) / 180;
  camera.position.set(Math.sin(yaw) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(yaw) * Math.cos(el) * d);
  camera.lookAt(0, 0.6, 0);
  camera.setViewOffset(w, h, 0, h * 0.17, w, h); // Modelle in die obere Hälfte, unten liegt die Bedienung
  camera.updateProjectionMatrix();
  for (const a of arcs) {
    a.root.rotation.y = view.side === 0 ? Math.PI : 0;
    for (const r of a.ring) (r.material as THREE.MeshBasicMaterial).color.set(view.side === 0 ? C.blue : C.orange);
  }
}
window.addEventListener('resize', placeCamera);

// Zeichenreihenfolge: ARCs von hinten nach vorn, je ARC erst Umriss, dann Körper.
const tmp = new THREE.Vector3();
function sortArcs(): void {
  const order = [...arcs].sort((p, q) => q.root.getWorldPosition(tmp).distanceToSquared(camera.position) - p.root.getWorldPosition(tmp.clone()).distanceToSquared(camera.position));
  order.forEach((a, i) => {
    for (const o of a.outlines) o.renderOrder = 10 + i * 2;
    for (const b of a.bodies) b.renderOrder = 11 + i * 2;
  });
}

// ---------- Bedienung ----------
const panel = document.getElementById('k-panel')!;
const top = document.getElementById('k-top')!;
function row(label: string, buttons: [string, () => void, (() => boolean)?][]): void {
  const r = document.createElement('div');
  r.className = 'k-row';
  const b = document.createElement('b');
  b.textContent = label;
  r.append(b);
  for (const [t, fn, on] of buttons) {
    const el = document.createElement('button');
    el.textContent = t;
    el.onclick = () => {
      fn();
      refresh();
    };
    if (on) refreshers.push(() => (el.textContent = (on() ? '■ ' : '') + t));
    r.append(el);
  }
  panel.append(r);
}
const refreshers: (() => void)[] = [];
const refresh = () => refreshers.forEach((f) => f());

row('Ansicht', [
  ['Ganze Arena', () => ((view.ppu = 28), placeCamera()), () => view.ppu === 28],
  ['Nah', () => ((view.ppu = 56), placeCamera()), () => view.ppu === 56],
  ['Sehr nah', () => ((view.ppu = 110), placeCamera()), () => view.ppu === 110],
  ['Eigene', () => ((view.side = 0), placeCamera()), () => view.side === 0],
  ['Gegner', () => ((view.side = 1), placeCamera()), () => view.side === 1],
]);
row('Molok', [
  ['Verh. 0', () => (molokState.hard = 0), () => molokState.hard === 0],
  ['50 %', () => (molokState.hard = 0.5), () => molokState.hard === 0.5],
  ['voll', () => (molokState.hard = 1), () => molokState.hard === 1],
  ['Stanzschlag', () => (molokState.punch = 0)],
]);
row('Kaliber', [
  ['Laufen', () => (kaliberState.anchored = false), () => !kaliberState.anchored],
  ['Anschlag', () => (kaliberState.anchored = true), () => kaliberState.anchored],
  ['Präzision', () => (kaliberState.precision = !kaliberState.precision), () => kaliberState.precision],
]);
row('Tendril', [
  ['Puls +1', () => {
    tendrilState.buds = Math.min(4, tendrilState.buds + 1);
    if (tendrilState.buds === 4) tendrilState.pull = 0;
  }],
  ['Einholen', () => (tendrilState.pull = 0)],
]);
row('Zenith', [
  ['Aufheizen', () => (zenithState.heating = true), () => zenithState.heating],
  ['Kalt', () => ((zenithState.heating = false), (zenithState.heat = 0), (zenithState.focus = 0))],
  ['Brennpunkt', () => (zenithState.focus = 3)],
]);
placeCamera();
refresh();

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const a of arcs) a.update(dt);
  sortArcs();
  top.textContent = `Prototyp Kampfmodelle · ${view.ppu} px je Feld · Kaliber ${kaliberState.stacks}/3 · Tendril ${tendrilState.buds}/4 · Zenith +${Math.floor(zenithState.heat) * 5} %`;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
