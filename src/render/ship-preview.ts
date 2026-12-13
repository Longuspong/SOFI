// Standbild eines Mutterschiffs für Menüs (Schiff-Tab). Nutzt den gemeinsamen Renderer (Review B7):
// einmal in ein Render-Ziel zeichnen, Pixel in eine 2D-Zeichenfläche kopieren. Kein zweiter Grafikkontext.
import * as THREE from 'three';
import { hex } from '../design/palette';
import { sharedRenderer } from './gl';
import { U } from './arcs/index.js';
import { SHIPS, buildShip } from './ships/index.js';

/** Zustand des Kiel im Spiel: nach dem Außenposten geflickt (freier Flug und Exploration, game-design 4.2). */
export const KIEL_STATE = 'repaired';

const cache = new Map<string, HTMLCanvasElement>();

/** Bild des Schiffs (Hangar-Detailstufe), w × h in CSS-Pixeln. null, solange kein Grafikkontext da ist. */
export function shipSnapshot(id: string, state: string | undefined, w: number, h: number): HTMLCanvasElement | null {
  const key = `${id}|${state}|${w}x${h}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const renderer = sharedRenderer();
  const def = SHIPS[id];
  if (!renderer || !def) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const pw = Math.round(w * dpr);
  const ph = Math.round(h * dpr);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(hex('ground'));
  const ship = buildShip(def, { lod: 0, state });
  scene.add(ship.root);
  ship.update(0.8, 0);
  ship.root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(ship.body);
  const focus = bb.getCenter(new THREE.Vector3());
  focus.y *= 0.8;
  const extent = bb.getSize(new THREE.Vector3()).length();
  const cam = new THREE.PerspectiveCamera(26, pw / ph, 0.5, 300);
  const yaw = -0.7;
  const pitch = 0.45;
  const R = (extent * 1.55) / Math.min(1, cam.aspect * 0.9);
  cam.position.set(focus.x + Math.sin(yaw) * Math.cos(pitch) * R, focus.y + Math.sin(pitch) * R, focus.z + Math.cos(yaw) * Math.cos(pitch) * R);
  cam.lookAt(focus);
  const target = new THREE.WebGLRenderTarget(pw, ph, { samples: 4 });
  target.texture.colorSpace = THREE.SRGBColorSpace; // wie auf dem Bildschirm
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
  ship.root.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
  // Render-Ziel liegt kopfüber und linear; Zeilen tauschen, ins sRGB-Bild der Zeichenfläche übernehmen
  const c = document.createElement('canvas');
  c.width = pw;
  c.height = ph;
  c.style.width = `${w}px`;
  c.style.height = `${h}px`;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(pw, ph);
  const row = pw * 4;
  for (let y = 0; y < ph; y++) img.data.set(px.subarray((ph - 1 - y) * row, (ph - y) * row), y * row);
  ctx.putImageData(img, 0, 0);
  cache.set(key, c);
  return c;
}
