/* Vorschau der Mutterschiffe für den Design-Canvas (eigenständiges Bündel, window.ShipViewer).
   Bauen: npx vite build -c tools/ships/vite.config.js  → test-results/ships/ship-viewer.js
   Nur Darstellung, nicht Teil des Spiels. */
import * as THREE from 'three';
import { U, PAL, lineGeometry, lineMaterial } from '../../src/render/arcs/kit.js';
import { buildShip } from '../../src/render/ships/shipkit.js';
import { SHIPS } from '../../src/render/ships/index.js';

function ground(r) {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: PAL.floor }));
  disc.rotation.x = -Math.PI / 2; disc.renderOrder = -2; g.add(disc);
  // Hexraster wie der Arenaboden
  const L = [], s = 1.2, h = s * Math.sqrt(3) / 2;
  for (let q = -14; q <= 14; q++) for (let k = -14; k <= 14; k++) {
    const cx = q * s * 1.5, cz = (k + (q & 1) * .5) * h * 2;
    if (Math.hypot(cx, cz) > r - 1.2) continue;
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3, b = a + Math.PI / 3;
      L.push(cx + Math.cos(a) * s, .002, cz + Math.sin(a) * s, cx + Math.cos(b) * s, .002, cz + Math.sin(b) * s);
    }
  }
  const lines = new THREE.Mesh(lineGeometry(L), lineMaterial(PAL.floorLine, 1.2)); lines.frustumCulled = false; lines.renderOrder = -1; g.add(lines);
  return g;
}

function mount(canvas, id, opt = {}) {
  const def = SHIPS[id];
  if (!def) throw new Error('Unbekanntes Schiff ' + id);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearColor(new THREE.Color('#fdf8ef'));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(26, 1, 2, 300);
  let st = { lod: opt.lod ?? 0, state: opt.state ?? def.states?.[0]?.key, auto: opt.auto ?? true, yaw: opt.yaw ?? -.7, pitch: opt.pitch ?? .52, zoom: 1 };
  let ship = null, floor = null;
  const info = { tris: 0 };
  function rebuild() {
    if (ship) { scene.remove(ship.root); ship.root.traverse(o => o.geometry && o.geometry.dispose()); }
    ship = buildShip(def, { lod: st.lod, state: st.state });
    scene.add(ship.root);
    info.tris = ship.tris;
    ship.root.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(ship.body);
    ship.focus = bb.getCenter(new THREE.Vector3()); ship.focus.y *= .8;
    ship.extent = bb.getSize(new THREE.Vector3()).length();
    if (!floor) { floor = ground(Math.max(ship.radius * 1.9, 7)); scene.add(floor); }
    opt.onInfo && opt.onInfo({ tris: ship.tris, lod: st.lod, state: st.state });
  }
  rebuild();
  function size() {
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }
  // Ziehen dreht, Rad zoomt
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; canvas.setPointerCapture(e.pointerId); st.auto = false; armed = true; });
  let armed = false; canvas.addEventListener('pointerleave', () => { armed = false; });
  canvas.addEventListener('pointermove', e => { if (!drag) return; st.yaw = drag.yaw - (e.clientX - drag.x) * .008; st.pitch = Math.min(1.25, Math.max(.12, drag.pitch + (e.clientY - drag.y) * .006)); });
  canvas.addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('wheel', e => { if (!armed) return; e.preventDefault(); st.zoom = Math.min(2.2, Math.max(.45, st.zoom * (e.deltaY > 0 ? 1.08 : .93))); }, { passive: false });
  const clock = new THREE.Clock();
  let raf = 0, t = 0;
  const v = new THREE.Vector2();
  function frame() {
    raf = requestAnimationFrame(frame);
    size();
    const dt = Math.min(.05, clock.getDelta()); t += dt;
    if (st.auto) st.yaw += dt * .18;
    const R = ship.extent * 1.6 * st.zoom / Math.min(1, cam.aspect * .9), f = ship.focus;
    cam.position.set(f.x + Math.sin(st.yaw) * Math.cos(st.pitch) * R, f.y + Math.sin(st.pitch) * R, f.z + Math.cos(st.yaw) * Math.cos(st.pitch) * R);
    cam.lookAt(f);
    ship.update(t, dt);
    U.uTime.value = t;
    renderer.getDrawingBufferSize(v); U.uRes.value.copy(v);
    renderer.render(scene, cam);
  }
  frame();
  return {
    info,
    set(o) { const re = ('lod' in o && o.lod !== st.lod) || ('state' in o && o.state !== st.state); st = { ...st, ...o }; if (re) rebuild(); },
    dispose() { cancelAnimationFrame(raf); renderer.dispose(); },
  };
}

window.ShipViewer = { mount, list: () => Object.values(SHIPS).map(d => ({ id: d.id, name: d.name, states: d.states || [] })) };

/* ---------- Areale: runde Insel in 3D ---------- */
import { planAreal, buildAreal, AREALE } from '../../src/render/areal3d/areal.js';

function mountAreal(canvas, opt = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearColor(new THREE.Color('#fdf8ef'));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 12, 500);
  let st = { seed: opt.seed ?? 7, areal: opt.areal ?? 'lichtung', lod: opt.lod ?? 0, yaw: opt.yaw ?? .6, pitch: opt.pitch ?? .9, zoom: opt.zoom ?? 1, focus: opt.focus ?? 'all', auto: opt.auto ?? false };
  let A = null, P = null, f = new THREE.Vector3(), fT = new THREE.Vector3(), dist = 100;
  function rebuild() {
    if (A) { scene.remove(A.root); A.root.traverse(o => o.geometry && o.geometry.dispose()); }
    P = planAreal(st.seed, st.areal); A = buildAreal(P, { lod: st.lod }); scene.add(A.root);
    aim(); f.copy(fT);
    opt.onInfo && opt.onInfo({ tris: A.tris, seed: st.seed, areal: st.areal, name: AREALE[st.areal].name, packs: P.packs.length, sections: P.sectors.map(s => s.list.join('')) });
  }
  function aim() {
    if (st.focus === 'entry') { fT.set(P.entry.x, 2, P.entry.z); dist = 34; }
    else if (st.focus === 'core') { const c = P.center(3); fT.set(c.x, 4, c.z); dist = 42; }
    else { fT.set(0, -2, 0); dist = 172; }
  }
  rebuild();
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; canvas.setPointerCapture(e.pointerId); st.auto = false; armed = true; });
  let armed = false; canvas.addEventListener('pointerleave', () => { armed = false; });
  canvas.addEventListener('pointermove', e => { if (!drag) return; st.yaw = drag.yaw - (e.clientX - drag.x) * .006; st.pitch = Math.min(1.4, Math.max(.25, drag.pitch + (e.clientY - drag.y) * .005)); });
  canvas.addEventListener('pointerup', () => { drag = null; });
  canvas.addEventListener('wheel', e => { if (!armed) return; e.preventDefault(); st.zoom = Math.min(2, Math.max(.2, st.zoom * (e.deltaY > 0 ? 1.1 : .9))); }, { passive: false });
  const clock = new THREE.Clock(), v = new THREE.Vector2(); let raf = 0, t = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const dt = Math.min(.05, clock.getDelta()); t += dt; if (st.auto) st.yaw += dt * .06;
    f.lerp(fT, .08);
    const R = dist * st.zoom / Math.min(1, cam.aspect);
    cam.position.set(f.x + Math.sin(st.yaw) * Math.cos(st.pitch) * R, f.y + Math.sin(st.pitch) * R, f.z + Math.cos(st.yaw) * Math.cos(st.pitch) * R);
    cam.lookAt(f);
    A.update(t, dt); U.uTime.value = t; renderer.getDrawingBufferSize(v); U.uRes.value.copy(v);
    renderer.render(scene, cam);
  }
  frame();
  return {
    get info() { return { tris: A.tris }; },
    set(o) { const re = ['seed', 'areal', 'lod'].some(k => k in o && o[k] !== st[k]); st = { ...st, ...o }; if ('focus' in o) { aim(); st.zoom = 1; } if (re) rebuild(); },
    dispose() { cancelAnimationFrame(raf); renderer.dispose(); },
  };
}
window.ArealViewer = { mount: mountAreal, areale: () => Object.entries(AREALE).map(([k, a]) => ({ key: k, name: a.name })) };
