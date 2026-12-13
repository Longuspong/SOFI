// Akt-Karte in 3D (story.md 7b): schwebende Landschaft aus storymap.js, Kamera schräg von oben.
// Ziehen verschiebt die Karte, Antippen wählt den nächsten Knoten. Nur Darstellung.
import * as THREE from 'three';
import { rendererFor } from './gl';
import { reportRender } from './debug-stats';
import { outlineMat, U } from './arcs/index.js';
import { buildStoryMap, type ExploreState, type StoryMapModel } from './storymap/storymap.js';
import { OUTLINE_REF_PX } from './terrain-view';

/** Ein antippbarer Knoten: Story-Knoten (id) oder Exploration-Zugang (key). */
export type ActPick = { kind: 'story'; id: string } | { kind: 'explore'; key: string };

/** Sichtbare Breite der Karte in Einheiten (Hochformat); die Karte ist etwa 70 breit und 125 lang. */
const VIEW_W = 52;
const PITCH = (58 * Math.PI) / 180;
const FOV = 34;

export class ActMapView {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, 20, 600);
  private map: StoryMapModel;
  private target = new THREE.Vector2(0, 20);
  private bufSize = new THREE.Vector2();
  private time = 0;
  private drag: { x: number; y: number; tx: number; tz: number; moved: boolean } | null = null;
  onPick: ((p: ActPick) => void) | null = null;

  constructor(private canvas: HTMLCanvasElement, progress: number, explore: ExploreState) {
    this.scene.background = new THREE.Color(0x9fc4e0);
    // Volle Detailstufe: die Karte wird einmal gebaut und bleibt (nur die Markierungen werden bei Fortschritt neu gebaut)
    this.map = buildStoryMap({ lod: 0, progress, explore });
    this.scene.add(this.map.root);
    canvas.addEventListener('pointerdown', (e) => {
      this.drag = { x: e.clientX, y: e.clientY, tx: this.target.x, tz: this.target.y, moved: false };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!this.drag) return;
      const dx = e.clientX - this.drag.x;
      const dy = e.clientY - this.drag.y;
      if (Math.hypot(dx, dy) > 10) this.drag.moved = true;
      if (!this.drag.moved) return;
      const k = VIEW_W / Math.max(1, canvas.clientWidth); // Einheiten je Bildpunkt (am Ziel)
      this.target.set(this.drag.tx - dx * k, this.drag.tz - dy * k / Math.sin(PITCH));
      this.clamp();
    });
    canvas.addEventListener('pointerup', (e) => {
      const d = this.drag;
      this.drag = null;
      if (d && !d.moved) {
        const p = this.pick(e.clientX, e.clientY);
        if (p) this.onPick?.(p);
      }
    });
    canvas.addEventListener('pointercancel', () => (this.drag = null));
    canvas.addEventListener('wheel', (e) => {
      this.target.y += e.deltaY * 0.05;
      this.clamp();
    });
  }

  setState(progress: number, explore: ExploreState): void {
    this.map.setProgress(progress, explore);
  }

  /** Kamera auf einen Knoten richten. */
  focus(p: ActPick): void {
    const v = p.kind === 'story' ? this.map.nodePos(p.id) : this.map.explorePos(p.key);
    if (v) this.target.set(v.x, v.z);
    this.clamp();
  }

  private clamp(): void {
    this.target.x = Math.max(-18, Math.min(18, this.target.x));
    this.target.y = Math.max(-55, Math.min(52, this.target.y));
  }

  /** Nächster Knoten am Bildschirmpunkt (höchstens 48 Bildpunkte entfernt). */
  private pick(cx: number, cy: number): ActPick | null {
    const r = this.canvas.getBoundingClientRect();
    let best: ActPick | null = null;
    let bd = 48;
    const test = (v: THREE.Vector3 | null, p: ActPick) => {
      if (!v) return;
      const q = v.clone().project(this.camera);
      const sx = r.left + ((q.x + 1) / 2) * r.width;
      const sy = r.top + ((1 - q.y) / 2) * r.height;
      const d = Math.hypot(sx - cx, sy - cy);
      if (d < bd) {
        bd = d;
        best = p;
      }
    };
    for (const n of this.map.nodes) test(this.map.nodePos(n.id), { kind: 'story', id: n.id });
    for (const e of this.map.explore) test(this.map.explorePos(e.key), { kind: 'explore', key: e.key });
    return best;
  }

  render(dtMs: number): void {
    this.time += dtMs / 1000;
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    // Abstand so, dass VIEW_W Einheiten in die Breite passen
    const hf = Math.atan(Math.tan((FOV * Math.PI) / 360) * this.camera.aspect);
    const dist = VIEW_W / 2 / Math.tan(hf);
    this.camera.updateProjectionMatrix();
    const ty = this.map.height(this.target.x, this.target.y);
    this.camera.position.set(this.target.x, ty + Math.sin(PITCH) * dist, this.target.y + Math.cos(PITCH) * dist);
    this.camera.lookAt(this.target.x, ty, this.target.y);
    this.map.update(this.time, dtMs / 1000);
    const renderer = rendererFor(this.canvas, w, h);
    if (!renderer) return;
    renderer.getDrawingBufferSize(this.bufSize);
    U.uRes.value.copy(this.bufSize);
    const pxPerUnit = h / (2 * dist * Math.tan((FOV * Math.PI) / 360));
    const k = Math.min(1, Math.max(0.3, (pxPerUnit * 1.1) / OUTLINE_REF_PX));
    outlineMat.uniforms.uW.value = 1.3 * k * renderer.getPixelRatio();
    renderer.render(this.scene, this.camera);
    reportRender(renderer, 'Akt-Karte');
  }
}
