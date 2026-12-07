// Mess-Anzeige (Review B1): Bilder pro Sekunde, Bildzeit und Zeichenaufrufe.
// Einschalten mit `?debug` in der Adresse (bleibt gemerkt), ausschalten mit `?debug=0`.
// Nur Darstellung: liest renderer.info, ändert nichts am Spiel.
import type { WebGLRenderer } from 'three';

const KEY = 'xarc-debug';

function readFlag(): boolean {
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('debug')) {
      const on = q.get('debug') !== '0';
      if (on) localStorage.setItem(KEY, '1');
      else localStorage.removeItem(KEY);
      return on;
    }
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export const debugEnabled = readFlag();

let box: HTMLDivElement | null = null;
let frames = 0;
let sumMs = 0;
let maxMs = 0;
let lastShow = 0;
let calls = 0;
let tris = 0;
let geos = 0;
let progs = 0;
let px = '';
let view = '';

/** Nach jedem renderer.render() aufrufen. */
export function reportRender(r: WebGLRenderer, name: string): void {
  if (!debugEnabled) return;
  calls = r.info.render.calls;
  tris = r.info.render.triangles;
  geos = r.info.memory.geometries;
  progs = r.info.programs?.length ?? 0;
  const c = r.domElement;
  px = `${c.width}×${c.height} @${r.getPixelRatio().toFixed(2)}`;
  view = name;
}

/** Einmal je Bild aus der Hauptschleife aufrufen. */
export function debugFrame(now: number, dtMs: number): void {
  if (!debugEnabled) return;
  if (!box) {
    box = document.createElement('div');
    box.id = 'debug-stats';
    box.style.cssText =
      'position:fixed;left:4px;bottom:calc(env(safe-area-inset-bottom,0px) + 64px);z-index:9999;pointer-events:none;' +
      'font:11px/1.3 monospace;color:#fff;background:rgba(0,0,0,.65);padding:4px 6px;white-space:pre';
    document.body.appendChild(box);
  }
  frames++;
  sumMs += dtMs;
  maxMs = Math.max(maxMs, dtMs);
  if (now - lastShow < 500) return;
  const fps = sumMs > 0 ? (frames * 1000) / sumMs : 0;
  box.textContent =
    `${fps.toFixed(0)} fps · Ø ${(sumMs / frames).toFixed(1)} ms · max ${maxMs.toFixed(0)} ms\n` +
    `${view || '–'}: ${calls} Aufrufe · ${(tris / 1000).toFixed(0)} k Dreiecke\n` +
    `${geos} Geometrien · ${progs} Shader · ${px}`;
  frames = 0;
  sumMs = 0;
  maxMs = 0;
  lastShow = now;
  view = '';
  calls = tris = 0;
}
