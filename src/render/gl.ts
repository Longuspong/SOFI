// Gemeinsame Grafik-Leitung (Review B7) und Wiederherstellung nach Verlust (Review A4).
//
// B7: Kampf und Areal teilen sich EINEN WebGL-Renderer. Seine Zeichenfläche wird jeweils in den
//     Bildschirm gehängt, der gerade zeichnet (hinter die Platzhalter-Canvas, die weiter alle
//     Eingaben bekommt). Spart einen zweiten Grafikkontext mit eigenem Speicher.
// A4: Android nimmt dem Browser im Hintergrund manchmal den Grafikkontext weg. three.js baut ihn
//     wieder auf, wenn der Browser ihn zurückgibt. Kommt er nicht zurück, wird nach kurzer Zeit ein
//     neuer Renderer mit neuer Zeichenfläche angelegt; three.js lädt Geometrien und Shader dann neu hoch.
import * as THREE from 'three';

const GIVE_UP_MS = 2000; // so lange auf die Rückgabe des Kontexts warten (nur bei sichtbarer Seite)

let renderer: THREE.WebGLRenderer | null = null;
let lostSince: number | null = null;
/** Zählt neue Renderer (für Tests und die Debug-Anzeige). */
export let rendererGeneration = 0;

function create(): THREE.WebGLRenderer {
  const r = new THREE.WebGLRenderer({ antialias: true });
  r.setPixelRatio(Math.min(2, window.devicePixelRatio));
  const c = r.domElement;
  c.className = 'gl-surface';
  c.addEventListener('webglcontextlost', () => {
    if (renderer === r) lostSince = performance.now();
  });
  c.addEventListener('webglcontextrestored', () => {
    if (renderer === r) lostSince = null;
  });
  rendererGeneration++;
  return r;
}

/**
 * Renderer für die Ansicht, deren Platzhalter `host` ist. Hängt die Zeichenfläche bei Bedarf um
 * und passt die Größe an. Gibt null zurück, solange der Kontext fehlt (dann dieses Bild auslassen).
 */
export function rendererFor(host: HTMLCanvasElement, w: number, h: number): THREE.WebGLRenderer | null {
  if (renderer && lostSince !== null) {
    if (document.visibilityState !== 'visible') lostSince = performance.now(); // im Hintergrund nicht aufgeben
    else if (performance.now() - lostSince > GIVE_UP_MS) {
      const old = renderer;
      renderer = null;
      lostSince = null;
      old.domElement.remove();
      try {
        old.dispose();
      } catch {
        /* Kontext ist weg, Aufräumen darf scheitern */
      }
    }
    if (renderer) return null;
  }
  renderer ??= create();
  const c = renderer.domElement;
  if (c.parentElement !== host.parentElement) host.before(c);
  const size = renderer.getSize(tmp);
  if (size.x !== w || size.y !== h) renderer.setSize(w, h, false);
  return renderer;
}

const tmp = new THREE.Vector2();

/** Der gemeinsame Renderer ohne Umhängen der Zeichenfläche (für Standbilder in Render-Ziele). */
export function sharedRenderer(): THREE.WebGLRenderer | null {
  if (renderer && lostSince !== null) return null;
  renderer ??= create();
  return renderer;
}
