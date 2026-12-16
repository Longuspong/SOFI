// Schauseite des Monarc als 3D-Modell (16.12.2026). Aufruf: /monarc.html. Nicht Teil des Spiels.
// Emotionen und Mund wie bei der SVG-Büste; Drehen mit Maus/Finger.
// URL-Parameter: ?emotion=angry&mouth=open&still=1 (still = keine Leerlauf-Bewegung, für Bildschirmfotos)
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildMonarc, setEmotion, setMouth, tick } from './render/monarc/model.js';

const q = new URLSearchParams(location.search);
const host = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
host.append(renderer.domElement);

const scene = new THREE.Scene();
{
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'), gr = g.createRadialGradient(256, 190, 10, 256, 256, 360);
  gr.addColorStop(0, '#1d3fb0'); gr.addColorStop(0.45, '#0b1850'); gr.addColorStop(1, '#02050f');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  scene.background = new THREE.CanvasTexture(c); scene.background.colorSpace = THREE.SRGBColorSpace;
}
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
camera.position.set(1.3, 1.85, 5.6);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.32, 0);
controls.enableDamping = true;
controls.minDistance = 1.6; controls.maxDistance = 7;

// Licht: warmes Hauptlicht, kaltes Gegenlicht für Kanten
const key = new THREE.DirectionalLight(0xfff1dc, 1.6); key.position.set(2.5, 3.5, 3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; scene.add(key);
const rimL = new THREE.DirectionalLight(0x6fd8ff, 2.2); rimL.position.set(-3, 2, -2.5); scene.add(rimL);
const rimR = new THREE.DirectionalLight(0x7f9bff, 1.4); rimR.position.set(3, 1.2, -3); scene.add(rimR);
const fill = new THREE.HemisphereLight(0x9fb8ff, 0x0a1033, 0.3); scene.add(fill);

const rig = buildMonarc();
scene.add(rig.root);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.4, 0.35, 1.15);
if (!q.has('nobloom')) composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = host.clientWidth, h = host.clientHeight;
  renderer.setSize(w, h); composer.setSize(w, h); bloom.setSize(w, h);
  camera.aspect = w / h;
  const dir = camera.position.clone().sub(controls.target).normalize();
  camera.position.copy(controls.target).addScaledVector(dir, w < h ? 7.4 : 5.6);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
if (q.has('yaw')) { const a = Number(q.get('yaw')), d = camera.position.clone().sub(controls.target); d.applyAxisAngle(new THREE.Vector3(0, 1, 0), a); camera.position.copy(controls.target).add(d); }

/* ---------- Bedienung ---------- */
const LABELS = { neutral: 'Neutral', curious: 'Neugierig', determined: 'Entschlossen', surprised: 'Überrascht', angry: 'Wütend', doubt: 'Zweifelnd', free: 'Befreit', glitch: 'Startfehler' };
const ui = document.getElementById('ui');
const btn = (label, on) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', on); ui.append(b); return b; };
const emoBtns = {};
const pick = (id) => { setEmotion(rig, id); for (const k in emoBtns) emoBtns[k].setAttribute('aria-pressed', String(k === id)); };
for (const id in LABELS) emoBtns[id] = btn(LABELS[id], () => pick(id));
const mouthBtn = btn('Mund auf', () => { talking = false; setMouth(rig, !rig.open); mouthBtn.setAttribute('aria-pressed', String(rig.open)); });
let talking = false, talkT = 0;
const talkBtn = btn('Sprechen', () => { talking = !talking; talkBtn.setAttribute('aria-pressed', String(talking)); if (!talking) setMouth(rig, false); });
const spinBtn = btn('Drehen', () => { controls.autoRotate = !controls.autoRotate; spinBtn.setAttribute('aria-pressed', String(controls.autoRotate)); });
controls.autoRotateSpeed = 1.2;

pick(q.get('emotion') || 'neutral');
if (q.get('mouth') === 'open') { setMouth(rig, true); mouthBtn.setAttribute('aria-pressed', 'true'); }
const still = q.has('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = clock.getDelta(), t = clock.elapsedTime;
  if (!still) tick(rig, t);
  if (talking && !still) { talkT += dt; if (talkT > 0.11) { talkT = 0; setMouth(rig, !rig.open); } }
  controls.update();
  composer.render();
});
window.__monarcReady = true;
