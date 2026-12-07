// ARC-Galerie (Review C5): alle Modelle aus dem Spiel-Code (`src/render/arcs`), keine eigene Kopie.
// Aufruf: /galerie.html. Schalter: Battleframe, Detailstufe (Hangar = LOD0, Kampf = LOD1), Größe,
// Drehen, Angriff, Fähigkeit. Zum Prüfen von Look und Animationen, nicht Teil des Spiels.
import * as THREE from 'three';
import { hex } from './design/palette';
import type { Battleframe } from './sim/defs';
import { ARC_MODELS, ArcRig, buildArcModel, createFX, makeProxy, outlineMat, U, type ArcProxy } from './render/arcs/index.js';

const ORDER = ['f10-molok', 'f10-kingx', 'f10-kaliber', 'f10-hysterio', 'f10-trombus', 'f10-rotor', 'sol-zenith', 'sol-baobab', 'sol-tendril', 'sol-flare', 'sol-chlora', 'sol-bloom'];
const COLS = 3;
const GAP_X = 2.6;
const GAP_Z = 3.6;
/** Kampfgröße wie in arena-view.ts (UNIT_SCALE). */
const BATTLE_SCALE = 0.72;

const opts = { frame: 'balanced' as Battleframe, lod: 1 as 0 | 1, battleSize: false, spin: true };

const canvas = document.getElementById('view') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
const scene = new THREE.Scene();
scene.background = new THREE.Color(hex('ground'));
scene.add(new THREE.HemisphereLight(0xffffff, hex('model-shadow'), 1.5));
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(-4, 10, 3);
scene.add(sun);
const camera = new THREE.PerspectiveCamera(30, 1, 4, 200);
const fx = createFX(scene);
const team = new THREE.Color(hex('team-player'));

interface Entry {
  id: string;
  rig: ArcRig;
  target: ArcProxy;
  base: THREE.Vector3;
  tris: number;
  label: HTMLElement;
}
let entries: Entry[] = [];
let pulseT = 0;

const labels = document.getElementById('labels')!;

function rows(): number {
  return Math.ceil(ORDER.length / COLS);
}

function build(): void {
  for (const e of entries) {
    e.rig.detach();
    e.label.remove();
  }
  entries = [];
  ORDER.forEach((id, i) => {
    const def = ARC_MODELS[id];
    if (!def) return;
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const base = new THREE.Vector3((col - (COLS - 1) / 2) * GAP_X, 0, (row - (rows() - 1) / 2) * GAP_Z);
    const rig = new ArcRig(def, opts.frame, { fx, scene, lod: opts.lod, scale: opts.battleSize ? BATTLE_SCALE : 1 });
    rig.setTeamColor(team);
    rig.root.position.copy(base);
    rig.proxy.g.position.copy(base);
    rig.attach(scene);
    // Ziel für Angriffe: vor dem ARC (Richtung Kamera)
    const target = makeProxy('enemy');
    target.g.position.set(base.x, 0, base.z + 2.2);
    const tris = buildArcModel(def, opts.frame, opts.lod).stats.tris;
    const label = document.createElement('div');
    label.className = 'g-label';
    label.textContent = `${def.name} · ${(tris / 1000).toFixed(1)} k`;
    labels.append(label);
    entries.push({ id, rig, target, base, tris, label });
  });
  const total = entries.reduce((s, e) => s + e.tris, 0);
  document.getElementById('g-total')!.textContent = `${entries.length} ARCs · ${(total / 1000).toFixed(0)} k Dreiecke`;
}

function resize(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Ganzes Raster ins Bild: Abstand aus Breite bzw. Höhe des Rasters
  const spanX = COLS * GAP_X;
  const spanZ = rows() * GAP_Z + 4;
  const fov = (camera.fov * Math.PI) / 180;
  const dH = spanZ / 2 / Math.tan(fov / 2);
  const dW = spanX / 2 / Math.tan(fov / 2) / camera.aspect;
  const d = Math.max(dH, dW) * 1.05;
  camera.position.set(0, d * 0.85, d * 0.5);
  camera.lookAt(0, 0.6, 1.6); // Raster etwas nach oben, unten liegt das Bedienfeld
  camera.updateProjectionMatrix();
}

const tmp = new THREE.Vector3();
const bufSize = new THREE.Vector2();
let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  U.uTime.value += dt;
  pulseT += dt;
  fx.begin();
  for (const e of entries) {
    const max = e.rig.def.pulse.max;
    const pulse = ((pulseT * 0.6) % 1) * max;
    if (opts.spin) e.rig.facing += dt * 0.5;
    e.rig.update(dt, { walk: false, target: null, targets: [], pulse, ready: false, states: {} });
    tmp.copy(e.base).project(camera);
    e.label.style.transform = `translate(${((tmp.x + 1) / 2) * window.innerWidth}px, ${((1 - tmp.y) / 2) * window.innerHeight + 8}px) translateX(-50%)`;
  }
  fx.end(dt);
  renderer.getDrawingBufferSize(bufSize);
  U.uRes.value.copy(bufSize);
  outlineMat.uniforms.uW.value = 1.3 * renderer.getPixelRatio();
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// Bedienfeld
function seg(group: string, values: [string, string][], current: () => string, set: (v: string) => void): void {
  const box = document.getElementById(group)!;
  for (const [v, text] of values) {
    const b = document.createElement('button');
    b.textContent = text;
    b.addEventListener('click', () => {
      set(v);
      sync();
    });
    b.dataset.v = v;
    box.append(b);
  }
  const sync = () => box.querySelectorAll('button').forEach((b) => b.classList.toggle('primary', b.dataset.v === current()));
  sync();
}
seg('g-frame', [['heavy', 'Heavy'], ['balanced', 'Balanced'], ['assault', 'Assault']], () => opts.frame, (v) => {
  opts.frame = v as Battleframe;
  build();
});
seg('g-lod', [['0', 'Hangar'], ['1', 'Kampf']], () => String(opts.lod), (v) => {
  opts.lod = Number(v) as 0 | 1;
  build();
});
seg('g-size', [['near', 'Nah'], ['battle', 'Kampfgröße']], () => (opts.battleSize ? 'battle' : 'near'), (v) => {
  opts.battleSize = v === 'battle';
  build();
});
seg('g-spin', [['on', 'Drehen'], ['off', 'Stopp']], () => (opts.spin ? 'on' : 'off'), (v) => {
  opts.spin = v === 'on';
  if (!opts.spin) for (const e of entries) e.rig.facing = 0;
});
document.getElementById('g-fire')!.addEventListener('click', () => {
  for (const e of entries) e.rig.fire(e.target);
});
document.getElementById('g-ability')!.addEventListener('click', () => {
  for (const e of entries) {
    e.rig.X.abTarget = e.target;
    e.rig.X.abChain = [e.target];
    e.rig.ability();
  }
});

window.addEventListener('resize', resize);
build();
resize();
requestAnimationFrame(frame);
