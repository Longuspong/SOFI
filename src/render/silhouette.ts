// Umriss nur um die ganze Silhouette (14.12.2026, Nutzer): statt schwarzer Ränder um jedes Bauteil.
// 1. Alle Objekte auf Ebene 1 (ARCs der schlanken Kampfstufe) in eine Maske zeichnen (nur Deckung).
// 2. Normales Bild zeichnen.
// 3. Vollbild-Pass: Tinte, wo die verbreiterte Maske gesetzt ist, die Maske selbst aber leer.
//    Ergebnis: eine geschlossene Kontur um jeden ARC, keine Linien im Inneren.
import * as THREE from 'three';
import { hex } from '../design/palette';

export const SILHOUETTE_LAYER = 1;

const VERT = `in vec3 position; out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
const FRAG = `precision highp float; uniform sampler2D uMask; uniform vec2 uPx; uniform float uW; uniform vec3 uInk; in vec2 vUv; out vec4 o;
void main(){
  float own = texture(uMask, vUv).a;
  if (own > .5) discard;
  float m = 0.;
  for (int i = 0; i < 16; i++) {
    float a = float(i) * 0.3926991;
    vec2 d = vec2(cos(a), sin(a)) * uPx * uW;
    m = max(m, texture(uMask, vUv + d).a);
    m = max(m, texture(uMask, vUv + d * .5).a);
  }
  float k = clamp(m - own, 0., 1.);
  if (k < .02) discard;
  o = vec4(uInk, k);
}`;

export class SilhouetteOutline {
  private rt: THREE.WebGLRenderTarget | null = null;
  private quadScene = new THREE.Scene();
  private quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private mat: THREE.RawShaderMaterial;
  private size = new THREE.Vector2();
  private clear = new THREE.Color();

  constructor() {
    this.mat = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: { uMask: { value: null }, uPx: { value: new THREE.Vector2() }, uW: { value: 2 }, uInk: { value: new THREE.Color(hex('ink')) } },
      vertexShader: VERT, fragmentShader: FRAG,
      transparent: true, depthTest: false, depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    quad.frustumCulled = false;
    this.quadScene.add(quad);
  }

  /** Zeichnet Szene + Umriss. widthPx: Strichbreite in Bildpunkten des Zeichenpuffers. */
  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, widthPx: number): void {
    renderer.getDrawingBufferSize(this.size);
    const w = Math.max(1, this.size.x), h = Math.max(1, this.size.y);
    if (!this.rt || this.rt.width !== w || this.rt.height !== h) {
      this.rt?.dispose();
      this.rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 });
    }
    // 1. Maske
    const bg = scene.background, alpha = renderer.getClearAlpha(), mask = camera.layers.mask;
    renderer.getClearColor(this.clear);
    scene.background = null;
    camera.layers.set(SILHOUETTE_LAYER);
    renderer.setRenderTarget(this.rt);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.setClearColor(this.clear, alpha);
    camera.layers.mask = mask;
    scene.background = bg;
    // 2. Bild
    renderer.render(scene, camera);
    // 3. Umriss
    const u = this.mat.uniforms as { uMask: THREE.IUniform; uPx: THREE.IUniform<THREE.Vector2>; uW: THREE.IUniform<number> };
    u.uMask.value = this.rt.texture;
    u.uPx.value.set(1 / w, 1 / h);
    u.uW.value = widthPx;
    const ac = renderer.autoClear;
    renderer.autoClear = false;
    renderer.render(this.quadScene, this.quadCam);
    renderer.autoClear = ac;
  }

  dispose(): void { this.rt?.dispose(); this.mat.dispose(); }
}
