// Kopf-Porträt eines ARCs für HUD und Menüs (Naniten-Anzeige, 13.12.2026). Wie shipSnapshot: einmal in ein
// Render-Ziel zeichnen, Pixel in eine 2D-Zeichenfläche kopieren, je ARC zwischenspeichern.
import * as THREE from 'three';
import { hex } from '../design/palette';
import { sharedRenderer } from './gl';
import { ARC_MODELS, buildStaticArc, U } from './arcs/index.js';

const cache = new Map<string, HTMLCanvasElement>();

function render(id: string, w: number, h: number, full: boolean): HTMLCanvasElement | null {
  const renderer = sharedRenderer();
  const def = ARC_MODELS[id];
  if (!renderer || !def) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pw = Math.round(w * dpr);
  const ph = Math.round(h * dpr);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(hex('surface-sunk'));
  scene.add(new THREE.HemisphereLight(0xffffff, hex('model-shadow'), 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(3, 6, 5);
  scene.add(sun);
  const model = buildStaticArc(def, 'balanced', new THREE.Color(hex('team-player')));
  scene.add(model);
  model.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(model);
  const size = bb.getSize(new THREE.Vector3());
  // Oberes Drittel = Kopf/Kanzel; leicht von vorn-seitlich. full: ganzer ARC (Kapseln im Tutorial)
  const focus = full
    ? bb.getCenter(new THREE.Vector3())
    : new THREE.Vector3((bb.min.x + bb.max.x) / 2, bb.max.y - size.y * 0.16, (bb.min.z + bb.max.z) / 2);
  const span = full ? Math.max(size.y, size.x, size.z) * 0.62 : Math.max(size.y * 0.22, size.x * 0.2);
  const cam = new THREE.PerspectiveCamera(30, pw / ph, 0.05, 100);
  const R = span / Math.tan((15 * Math.PI) / 180);
  cam.position.set(focus.x + R * 0.35, focus.y + R * 0.15, focus.z + R * 0.92);
  cam.lookAt(focus);
  const target = new THREE.WebGLRenderTarget(pw, ph, { samples: 4 });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  const oldRes = U.uRes.value.clone();
  U.uRes.value.set(pw, ph);
  const prev = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(scene, cam);
  const px = new Uint8Array(pw * ph * 4);
  renderer.readRenderTargetPixels(target, 0, 0, pw, ph, px);
  renderer.setRenderTarget(prev);
  U.uRes.value.copy(oldRes);
  target.dispose();
  model.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
  const c = document.createElement('canvas');
  c.width = pw;
  c.height = ph;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(pw, ph);
  const row = pw * 4;
  for (let y = 0; y < ph; y++) img.data.set(px.subarray((ph - 1 - y) * row, (ph - y) * row), y * row);
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Kopf eines ARCs (full: ganzer ARC) als neue Zeichenfläche (w × h CSS-Pixel); null ohne Grafikkontext. */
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
