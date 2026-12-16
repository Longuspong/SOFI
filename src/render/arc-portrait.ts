// Profilbild eines ARCs für HUD und Menüs (13.12.2026, neu 15.12.2026): Gesicht aus dem großen Hangar-Modell (LOD0),
// nicht aus der Kampfstufe. Wie shipSnapshot: einmal in ein Render-Ziel zeichnen, Pixel in eine 2D-Zeichenfläche
// kopieren, je ARC und Größe zwischenspeichern.
import * as THREE from 'three';
import { hex } from '../design/palette';
import { sharedRenderer } from './gl';
import { ARC_MODELS, buildStaticArc, U } from './arcs/index.js';
import { DEFAULT_FRAMING as DEFAULT, FRAMING } from './arc-portrait-framing';


const cache = new Map<string, HTMLCanvasElement>();

function render(id: string, w: number, h: number, full: boolean): HTMLCanvasElement | null {
  const renderer = sharedRenderer();
  const def = ARC_MODELS[id];
  if (!renderer || !def) return null;
  const fr = FRAMING[id] ?? DEFAULT;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  // Kleine Bilder mit Überabtastung, damit die Hangar-Details nicht flimmern.
  const ss = w * dpr < 96 ? 2 : 1;
  const pw = Math.round(w * dpr);
  const ph = Math.round(h * dpr);
  const rw = pw * ss;
  const rh = ph * ss;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(hex('surface-sunk'));
  scene.add(new THREE.HemisphereLight(0xffffff, hex('model-shadow'), 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 6, 5);
  scene.add(sun);
  const model = buildStaticArc(def, 'balanced', null, { lod: 0, focus: fr.focus });
  scene.add(model);
  model.updateMatrixWorld(true);
  let box = full ? undefined : (model.userData.focus as THREE.Box3 | undefined);
  if (!box) {
    // full: ganzer ARC (Kapseln im Tutorial); Rückfall ohne Gesicht: oberes Fünftel des Modells
    const all = new THREE.Box3().setFromObject(model);
    box = all.clone();
    if (!full) box.min.y = all.max.y - (all.max.y - all.min.y) * 0.2;
  }
  const size = box.getSize(new THREE.Vector3());
  const focus = box.getCenter(new THREE.Vector3());
  if (!full) focus.y += (fr.dy ?? 0) * size.y;
  const pad = full ? 1.15 : (fr.pad ?? 1.35);
  const half = (Math.max(size.y, size.x * (ph / pw), size.z * 0.6) * pad) / 2;
  const fov = 24;
  const R = half / Math.tan(((fov / 2) * Math.PI) / 180) + size.z / 2;
  const yaw = full ? 0.4 : (fr.yaw ?? 0.42);
  const pitch = full ? 0.15 : (fr.pitch ?? 0.12);
  const cam = new THREE.PerspectiveCamera(fov, pw / ph, 0.02, 100);
  cam.position.set(focus.x + R * Math.sin(yaw) * Math.cos(pitch), focus.y + R * Math.sin(pitch), focus.z + R * Math.cos(yaw) * Math.cos(pitch));
  cam.lookAt(focus);
  const target = new THREE.WebGLRenderTarget(rw, rh, { samples: 4 });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  const oldRes = U.uRes.value.clone();
  U.uRes.value.set(rw / ss, rh / ss); // Umrissstärke wie bei Zielgröße
  const prev = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(scene, cam);
  const px = new Uint8Array(rw * rh * 4);
  renderer.readRenderTargetPixels(target, 0, 0, rw, rh, px);
  renderer.setRenderTarget(prev);
  U.uRes.value.copy(oldRes);
  target.dispose();
  model.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
  const raw = document.createElement('canvas');
  raw.width = rw;
  raw.height = rh;
  const fctx = raw.getContext('2d')!;
  const img = fctx.createImageData(rw, rh);
  const row = rw * 4;
  for (let y = 0; y < rh; y++) img.data.set(px.subarray((rh - 1 - y) * row, (rh - y) * row), y * row);
  fctx.putImageData(img, 0, 0);
  if (ss === 1) return raw;
  const c = document.createElement('canvas');
  c.width = pw;
  c.height = ph;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(raw, 0, 0, pw, ph);
  return c;
}

/** Gesicht eines ARCs (full: ganzer ARC) als neue Zeichenfläche (w × h CSS-Pixel); null ohne Grafikkontext. */
export function arcPortrait(id: string, w: number, h: number, full = false): HTMLCanvasElement | null {
  const key = `${id}|${w}x${h}${full ? '|full' : ''}`;
  let src = cache.get(key) ?? null;
  if (!src) {
    src = render(id, w, h, full);
    if (!src) return null;
    cache.set(key, src);
  }
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  c.style.width = `${w}px`;
  c.style.height = `${h}px`;
  c.getContext('2d')!.drawImage(src, 0, 0);
  return c;
}
