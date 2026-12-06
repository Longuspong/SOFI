// Effekte der ARC-Modelle (Strahlen, Bolzen, Funken, Rauch, Wellen, Linien, Schildhüllen) – aus dem ARC-Designsystem.
// Ein Effekt-Pool je Szene; Einheiten teilen ihn sich. Nur Darstellung.
import * as THREE from 'three';
import { PAL, V, Soup, finalize, lathe, block, lineMaterial, lineGeometry, outlineMat, makeToonMaterial, setDetail, rnd, easeOut, easeIn } from './kit.js';

export function createFX(scene) {
  const W1 = () => new THREE.Color(1, 1, 1);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // Strahlen
  const beams = [];
  function beamObj() {
    setDetail(true);
    const g = new THREE.Group(), om = new THREE.MeshBasicMaterial({ color: W1() }), cm = new THREE.MeshBasicMaterial({ color: W1() });
    const a = new Soup(); a.add(lathe({ prof: [[1, 0], [1, 1]], caps: false, n: 6, col: W1(), lines: false }));
    const b = new Soup(); b.add(lathe({ prof: [[.45, -.01], [.45, 1.01]], caps: false, n: 6, col: W1(), lines: false }));
    const oa = new THREE.Group(), ob = new THREE.Group(); g.add(oa, ob);
    finalize(a, oa, { mat: om, shadow: false }); finalize(b, ob, { mat: cm, shadow: false });
    ob.children.forEach(c => { if (c.material === outlineMat) c.visible = false; c.renderOrder = 6; });
    oa.children.forEach(c => c.renderOrder = c.material === outlineMat ? 4 : 5);
    scene.add(g); return { g, oa, ob, om, cm, used: false };
  }
  const beamByKey = new Map();
  function beam(key, from, to, r, col, core = PAL.light, o = {}) {
    let b = beamByKey.get(key);
    if (!b) { b = beams.find(x => !x.key) || (beams.push(beamObj()), beams[beams.length - 1]); b.key = key; beamByKey.set(key, b); }
    const d = to.clone().sub(from), len = d.length();
    b.used = true; b.g.visible = true; b.g.position.copy(from); b.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    b.oa.scale.set(r, len, r); b.ob.scale.set(r, len, r); b.om.color.copy(col); b.cm.color.copy(core);
    // Spiel: o.outline = false blendet den Tuschumriss aus (dünne Strahlen wirken sonst wie Stäbe)
    // und lässt den hellen Kern durch einen halbdurchsichtigen Mantel leuchten
    const thin = o.outline === false;
    b.oa.children.forEach(c => { if (c.material === outlineMat) c.visible = !thin; });
    b.om.transparent = thin; b.om.opacity = thin ? .85 : 1; b.om.depthWrite = !thin;
    b.cm.transparent = thin; // Kern danach zeichnen (durchsichtige Objekte kommen nach den deckenden)
  }
  // Leuchtteilchen (Projektile, Funken, Blitze): kleine Körper mit Umriss
  function glowObj(shape, n) {
    const arr = [];
    for (let i = 0; i < n; i++) { const o = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: W1() }); const s = new Soup(); s.add(shape); finalize(s, o, { mat, shadow: false }); o.visible = false; scene.add(o); arr.push({ o, mat, t: 1, v: V(0, 0, 0) }); }
    return arr;
  }
  setDetail(true);
  const bolts = glowObj(lathe({ prof: [[0, -.5], [.5, -.3], [.5, .3], [0, .5]], n: 6, col: W1() }), 96);
  const sparks = glowObj(block({ w: .04, h: .04, d: .04, col: W1(), c: .008, lines: false }), 240);
  const flashes = glowObj(lathe({ prof: [[0, -1], [.75, -.6], [1, 0], [.75, .6], [0, 1]], n: 8, col: W1(), lines: false }), 32);
  // Rauch (deckend, beleuchtet)
  const smokeMat = makeToonMaterial({ gloss: 0, phase: 0 });
  const puffs = [];
  { const s = new Soup(); s.add(block({ w: .07, h: .07, d: .07, col: PAL.smoke, c: .015, lines: false })); for (let i = 0; i < 64; i++) { const o = new THREE.Group(); finalize(s, o, { shadow: false, mat: smokeMat }); o.visible = false; scene.add(o); puffs.push({ o, t: 1, v: V(0, 0, 0) }); } }
  // Wellen am Boden
  const waves = [];
  for (let i = 0; i < 12; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: W1(), transparent: true, opacity: 0, depthWrite: false });
    const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48), mat); m.rotation.x = -Math.PI / 2; m.position.y = .012; m.renderOrder = 4; scene.add(m);
    const L = []; for (let k = 0; k < 48; k++) { const a = k / 48 * Math.PI * 2, b = (k + 1) / 48 * Math.PI * 2; L.push(Math.cos(a), 0, Math.sin(a), Math.cos(b), 0, Math.sin(b)); }
    const lm = lineMaterial(PAL.ink, 2, 0); const wl = new THREE.Mesh(lineGeometry(L), lm); wl.frustumCulled = false; wl.renderOrder = 5; wl.rotation.x = Math.PI / 2; m.add(wl);
    waves.push({ m, mat, lm, t: 1 });
  }
  // Linien (Blitze, Bodenlinien, Ranken): pro Aufruf neue Geometrie
  const lines = [];
  for (let i = 0; i < 48; i++) { const mat = lineMaterial(W1(), 3, .999); const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.frustumCulled = false; m.renderOrder = 7; m.visible = false; scene.add(m); lines.push({ m, mat, t: 1, dur: 1, key: null }); }
  // Schildhüllen
  const shells = [];
  for (let i = 0; i < 12; i++) {
    const s = new Soup(); s.add(lathe({ prof: [[0, -1], [.72, -.7], [1, -.2], [1, .2], [.72, .7], [0, 1]].map(([r, y]) => [r, y]), n: 10, col: W1(), rings: true, seams: 1 }));
    const mat = new THREE.MeshBasicMaterial({ color: PAL.shield.clone(), transparent: true, opacity: .25, depthWrite: false, side: THREE.DoubleSide });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(s.P, 3));
    const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = 8;
    const lm = lineMaterial(PAL.shield.clone(), 1.5, .9); const lmesh = new THREE.Mesh(lineGeometry(s.L), lm); lmesh.frustumCulled = false; lmesh.renderOrder = 9;
    const o = new THREE.Group(); o.add(mesh, lmesh); o.visible = false; scene.add(o);
    shells.push({ o, mat, lm, t: 1, dur: 1, follow: null, r: 1, y: 0 });
  }
  const tmp = V(0, 0, 0);
  const api = {
    beam,
    bolt(from, to, o = {}) {
      const b = bolts.find(x => x.t >= 1); if (!b) return;
      b.from = from.clone(); b.to = to.clone(); b.t = 0; b.dur = from.distanceTo(to) / (o.speed ?? 9); b.arc = o.arc ?? 0; b.hit = o.hit; b.size = o.size ?? .05; b.len = o.len ?? 3;
      b.mat.color.copy(o.col ?? PAL.light); b.trail = o.trail ?? b.mat.color; b.o.visible = true;
    },
    sparks(pos, cols, n = 10, spd = 1.4, up = 1) {
      for (let i = 0; i < n; i++) { const p = sparks.find(x => x.t >= 1); if (!p) return; p.o.position.copy(pos); p.t = 0; p.life = rnd(.35, .8); p.v.set(rnd(-1, 1) * spd, rnd(.2, 1.2) * spd * up, rnd(-1, 1) * spd); p.mat.color.copy(cols[i % cols.length]); p.o.rotation.set(rnd(0, 3), rnd(0, 3), 0); p.o.visible = true; p.g = 4; p.s = rnd(.7, 1.3); }
    },
    motes(pos, col, n = 1, spread = .2, rise = .5) {
      for (let i = 0; i < n; i++) { const p = sparks.find(x => x.t >= 1); if (!p) return; p.o.position.copy(pos).add(V(rnd(-spread, spread), rnd(-spread, spread) * .5, rnd(-spread, spread))); p.t = 0; p.life = rnd(.7, 1.3); p.v.set(rnd(-.1, .1), rise * rnd(.6, 1.2), rnd(-.1, .1)); p.mat.color.copy(col); p.o.visible = true; p.g = -.2; p.s = rnd(.5, .9); }
    },
    flash(pos, col, size = .12, dur = .14) { const f = flashes.find(x => x.t >= 1); if (!f) return; f.o.position.copy(pos); f.t = 0; f.dur = dur; f.size = size; f.mat.color.copy(col); f.o.visible = true; f.o.rotation.set(rnd(0, 3), rnd(0, 3), 0); },
    puff(pos, v, size = 1) { const p = puffs.find(x => x.t >= 1); if (!p) return; p.o.position.copy(pos); p.v.copy(v); p.t = 0; p.size = size; p.o.rotation.set(rnd(0, 3), rnd(0, 3), 0); },
    wave(pos, col, r = 1.5, dur = .7) { const w = waves.find(x => x.t >= 1) || waves[0]; w.m.position.set(pos.x, .012 + waves.indexOf(w) * .002, pos.z); w.mat.color.copy(col); w.t = 0; w.r = r; w.dur = dur; },
    // pts: Weltpunkte; key: dauerhafte Linie (jedes Bild neu setzen) oder null (verblasst in dur)
    line(pts, col, width = 3, dur = .25, key = null, alpha = .999) {
      let l = key ? lines.find(x => x.key === key) : null;
      if (!l) l = lines.find(x => x.t >= 1 && !x.key) || lines[0];
      const L = []; for (let i = 0; i < pts.length - 1; i++) L.push(pts[i].x, pts[i].y, pts[i].z, pts[i + 1].x, pts[i + 1].y, pts[i + 1].z);
      l.m.geometry.dispose(); l.m.geometry = lineGeometry(L); l.mat.uniforms.uCol.value.copy(col); l.mat.uniforms.uW.value = width * (window.devicePixelRatio > 1 ? 2 : 1);
      l.t = 0; l.dur = dur; l.key = key; l.used = true; l.m.visible = true; l.mat.uniforms.uA.value = alpha; l.a0 = alpha;
      l.mat.transparent = alpha < .999; l.mat.depthWrite = alpha >= .999;
    },
    zap(a, b, col, width = 3, dur = .2, jag = .12, n = 7) {
      const pts = [a.clone()]; for (let i = 1; i < n; i++) { const k = i / n; pts.push(a.clone().lerp(b, k).add(V(rnd(-jag, jag), rnd(-jag, jag), rnd(-jag, jag)))); } pts.push(b.clone());
      api.line(pts, col, width, dur);
    },
    // Spiel: o.ry = Halbhöhe (sonst 0,9·r), o.y = Höhe der Mitte über dem verfolgten Objekt
    shell(pos, r, col, dur = 1, follow = null, o = {}) { const s = shells.find(x => x.t >= 1) || shells[0]; s.t = 0; s.dur = dur; s.r = r; s.ry = o.ry ?? r * .9; s.y = o.y ?? pos.y; s.pos = pos.clone(); s.follow = follow; s.mat.color.copy(col); s.lm.uniforms.uCol.value.copy(col).lerp(PAL.ink, .35); s.o.visible = true; },
    begin() { beams.forEach(b => b.used = false); lines.forEach(l => { if (l.key) l.used = false; }); },
    end(dt) {
      beams.forEach(b => { if (!b.used) { b.g.visible = false; if (b.key) { beamByKey.delete(b.key); b.key = null; } } });
      for (const b of bolts) {
        if (b.t >= 1) { b.o.visible = false; continue; }
        b.t += dt / Math.max(.02, b.dur); const k = clamp(b.t);
        tmp.copy(b.from).lerp(b.to, k); tmp.y += Math.sin(k * Math.PI) * b.arc;
        const prev = b.o.position.clone(); b.o.position.copy(tmp);
        const d = tmp.clone().sub(prev); if (d.lengthSq() > 1e-8) b.o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
        b.o.scale.set(b.size, b.size * b.len, b.size);
        if (b.t >= 1) { b.o.visible = false; if (b.hit) b.hit(b.to); }
      }
      for (const p of sparks) {
        if (p.t >= 1) { p.o.visible = false; continue; }
        p.t += dt / p.life; p.v.y -= p.g * dt; p.o.position.addScaledVector(p.v, dt); p.o.rotation.x += dt * 4; p.o.scale.setScalar(Math.max(.01, (1 - p.t) * p.s));
      }
      for (const f of flashes) {
        if (f.t >= 1) { f.o.visible = false; continue; }
        f.t += dt / f.dur; f.o.scale.setScalar(f.size * (.6 + .6 * Math.sin(Math.min(1, f.t) * Math.PI)));
      }
      for (const p of puffs) {
        if (p.t >= 1) { p.o.visible = false; continue; }
        p.t += dt / 1.3; p.o.visible = true; p.o.position.addScaledVector(p.v, dt); p.o.rotation.y += dt;
        p.o.scale.setScalar(Math.max(.01, Math.sin(Math.min(p.t, 1) * Math.PI) * (1 + p.t) * p.size));
      }
      for (const w of waves) {
        if (w.t >= 1) { w.mat.opacity = 0; w.lm.uniforms.uA.value = 0; continue; }
        w.t += dt / w.dur; const k = clamp(w.t), r = .25 + (w.r - .25) * easeOut(k);
        w.m.scale.setScalar(r); w.mat.opacity = .85 * (1 - k); w.lm.uniforms.uA.value = 1 - k;
      }
      for (const l of lines) {
        if (l.key) { if (!l.used) { l.m.visible = false; l.key = null; l.t = 1; } continue; }
        if (l.t >= 1) { l.m.visible = false; continue; }
        l.t += dt / l.dur; l.mat.uniforms.uA.value = (l.a0 ?? .999) * (1 - easeIn(clamp(l.t)));
      }
      for (const s of shells) {
        if (s.t >= 1) { s.o.visible = false; continue; }
        s.t += dt / s.dur; const k = clamp(s.t), pop = Math.min(1, k * 8), fade = 1 - clamp((k - .8) / .2);
        if (s.follow) { s.follow.getWorldPosition(s.o.position); s.o.position.y += s.y; } else s.o.position.copy(s.pos);
        s.o.scale.set(s.r * pop, s.ry * pop, s.r * pop); s.mat.opacity = .22 * fade; s.lm.uniforms.uA.value = .85 * fade;
      }
    },
  };
  return api;
}
