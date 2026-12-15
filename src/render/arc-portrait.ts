// Profilbild eines ARCs für HUD und Menüs (13.12.2026, neu 15.12.2026): Gesicht aus dem großen Hangar-Modell (LOD0),
// nicht aus der Kampfstufe. Wie shipSnapshot: einmal in ein Render-Ziel zeichnen, Pixel in eine 2D-Zeichenfläche
// kopieren, je ARC und Größe zwischenspeichern.
import * as THREE from 'three';
import { hex } from '../design/palette';
import { sharedRenderer } from './gl';
import { ARC_MODELS, buildStaticArc, U } from './arcs/index.js';

/**
 * Bildausschnitt je ARC: welche Teile das „Gesicht“ sind (Segmente, Leuchten oder Anbaupunkte des Modells),
 * Blickwinkel von vorn (yaw > 0 = Kamera rechts vom ARC, Bogenmaß), Neigung von oben (pitch) und Rand (pad,
 * 1 = Gesicht füllt das Bild). Nicht jeder ARC hat einen Kopf (Regel 14.12.2026): dann das Teil, an dem man ihn
 * erkennt (Kuppel, Sonnenscheibe, Laserkopf, Distelkugel).
 */
interface Framing {
  focus: string[];
  yaw?: number;
  pitch?: number;
  pad?: number;
  /** Verschiebung des Bildmittelpunkts in Anteilen der Gesichtshöhe (+ = höher). */
  dy?: number;
}
const FRAMING: Record<string, Framing> = {
  'f10-molok': { focus: ['head'], pad: 1.7, dy: -0.15 },
  'f10-kingx': { focus: ['head'], pad: 1.8, dy: -0.1 },
  'f10-kaliber': { focus: ['head'], pad: 1.7, yaw: 0.3, dy: -0.1 },
  'f10-hysterio': { focus: ['hips', 'laserYoke'], yaw: 0.6, pitch: 0.35, pad: 1.0 },
  'f10-trombus': { focus: ['dish', 'gunT'], yaw: 0.5, pad: 1.1 },
  'f10-rotor': { focus: ['torso'], pad: 1.7, dy: -0.1 },
  'f10-saboto': { focus: ['torso'], pad: 1.1, dy: 0.15 },
  'sol-zenith': { focus: ['gun'], yaw: 0.45, pitch: 0.2, pad: 1.6 },
  'sol-baobab': { focus: ['head'], pad: 2.6, dy: -0.25 },
  'sol-tendril': { focus: ['head'], pad: 2.6, dy: -0.2 },
  'sol-flare': { focus: ['head'], pad: 2.4, dy: -0.15 },
  'sol-chlora': { focus: ['head'], pad: 1.7 },
  'sol-bloom': { focus: ['head'], pad: 2.8, dy: -0.15 },
  'sol-distolio': { focus: ['torso'], pad: 1.3 },
};
const DEFAULT: Framing = { focus: ['head'] };

const cache = new Map<string, HTMLCanvasElement>();

function render(id: string, w: number, h: number): HTMLCanvasElement | null {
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
  let box = model.userData.focus as THREE.Box3 | undefined;
  if (!box) {
    // Rückfall: oberes Fünftel des Modells
    const all = new THREE.Box3().setFromObject(model);
    box = all.clone();
    box.min.y = all.max.y - (all.max.y - all.min.y) * 0.2;
  }
  const size = box.getSize(new THREE.Vector3());
  const focus = box.getCenter(new THREE.Vector3());
  focus.y += (fr.dy ?? 0) * size.y;
  const pad = fr.pad ?? 1.35;
  const half = (Math.max(size.y, size.x * (ph / pw), size.z * 0.6) * pad) / 2;
  const fov = 24;
  const R = half / Math.tan(((fov / 2) * Math.PI) / 180) + size.z / 2;
  const yaw = fr.yaw ?? 0.42;
  const pitch = fr.pitch ?? 0.12;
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
  const full = document.createElement('canvas');
  full.width = rw;
  full.height = rh;
  const fctx = full.getContext('2d')!;
  const img = fctx.createImageData(rw, rh);
  const row = rw * 4;
  for (let y = 0; y < rh; y++) img.data.set(px.subarray((rh - 1 - y) * row, (rh - y) * row), y * row);
  fctx.putImageData(img, 0, 0);
  if (ss === 1) return full;
  const c = document.createElement('canvas');
  c.width = pw;
  c.height = ph;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(full, 0, 0, pw, ph);
  return c;
}

/** Gesicht eines ARCs als neue Zeichenfläche (w × h CSS-Pixel); null ohne Grafikkontext. */
export function arcPortrait(id: string, w: number, h: number): HTMLCanvasElement | null {
  const key = `${id}|${w}x${h}`;
  let src = cache.get(key) ?? null;
  if (!src) {
    src = render(id, w, h);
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
