/* ============================================================
   ARC-Rig: ein gebautes Referenzmodell im Spiel.
   Bewegung, Zielen (IK), Puls-Leuchten, Angriffe und Fähigkeiten wie im ARC-Designsystem
   (Vorschau „startArc“). Statt der Vorschau-Regler und Übungsziele kommen Zustand und
   Ereignisse aus dem Kampf (arena-view liest die Simulation und gibt sie hier hinein).
   Nur Darstellung; Zufall hier betrifft nur Optik (Funken, Rauch).
   ============================================================ */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RigSkin } from './skin.js';
import { abilityStart, abilityTick } from './ability-fx.js';
import {
  PAL, LED_OFF, V, W, PULSE, WEAPONS, Soup, finalize, setDetail, DETAIL, buildArcModel, clamp, lineGeometry, lineMaterial, shadowMat, outlineMat,
} from './kit.js';

let NEXT_ID = 1;

/** Ziel- oder Partner-Stellvertreter: Weltposition am Boden, Trefferhöhe, Verweis auf das Rig. */
export function makeProxy(kind) {
  const g = new THREE.Object3D();
  return { kind, g, hy: 0.64, rig: null, flash: 0, flashCol: PAL.light.clone() };
}

/* Bodenring wie im Designsystem: zwei Bögen mit Lücken, Umrisslinien in ink */
function makeRing(r0, r1, mat, segs = 2) {
  const g = new THREE.Group(), gap = .12, step = Math.PI * 2 / segs;
  for (let k = 0; k < segs; k++) {
    const a0 = k * step + gap, a1 = (k + 1) * step - gap;
    const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40, 1, a0, a1 - a0), mat);
    m.rotation.x = -Math.PI / 2; m.position.y = .006; m.renderOrder = 1; g.add(m);
    const L = [];
    for (const rr of [r0, r1]) for (let i = 0; i < 40; i++) { const a = a0 + (a1 - a0) * i / 40, b = a0 + (a1 - a0) * (i + 1) / 40; L.push(Math.cos(a) * rr, .008, -Math.sin(a) * rr, Math.cos(b) * rr, .008, -Math.sin(b) * rr); }
    for (const a of [a0, a1]) L.push(Math.cos(a) * r0, .008, -Math.sin(a) * r0, Math.cos(a) * r1, .008, -Math.sin(a) * r1);
    const l = new THREE.Mesh(lineGeometry(L), RING_LINE); l.frustumCulled = false; l.renderOrder = 2; g.add(l);
  }
  return g;
}
const RING_LINE = lineMaterial(PAL.ink, 2);

/* Zwei-Glieder-IK: Ellbogen zeigt zur Polrichtung */
const qa = new THREE.Quaternion(), mB = new THREE.Matrix4();
function solveArm(up, fore, target, pole, a, b) {
  up.obj.parent.updateWorldMatrix(true, false);
  const Sp = up.obj.getWorldPosition(V(0, 0, 0));
  const d = target.clone().sub(Sp), dist = clamp(d.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3), dh = d.normalize();
  const cosA = clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  let perp = pole.clone().addScaledVector(dh, -pole.dot(dh)); if (perp.lengthSq() < 1e-6) perp = V(0, -1, 0); perp.normalize();
  const E = Sp.clone().addScaledVector(dh, a * cosA).addScaledVector(perp, a * sinA);
  const yAx = Sp.clone().sub(E).normalize();
  const zAx = perp.clone().negate().addScaledVector(yAx, perp.dot(yAx)).normalize();
  const xAx = yAx.clone().cross(zAx).normalize();
  mB.makeBasis(xAx, yAx, zAx); const wq = new THREE.Quaternion().setFromRotationMatrix(mB);
  up.obj.parent.getWorldQuaternion(qa); up.obj.quaternion.copy(qa.invert().multiply(wq));
  const toT = target.clone().sub(E).normalize();
  fore.obj.quaternion.setFromAxisAngle(V(1, 0, 0), -Math.acos(clamp(-yAx.dot(toT), -1, 1)));
}
const setRot = (s, x = 0, y = 0, z = 0) => { if (s) s.obj.rotation.set(s.base.r.x + x, s.base.r.y + y, s.base.r.z + z); };

export class ArcRig {
  /**
   * @param def Referenzmodell (defs/*.js)
   * @param frameKey Battleframe
   * @param o.fx gemeinsamer Effekt-Pool der Szene, o.scene Szene, o.lod 0 = Hangar, 1 = Kampf
   */
  constructor(def, frameKey, o) {
    this.id = NEXT_ID++;
    this.def = def;
    this.scene = o.scene;
    this.root = new THREE.Group(); // Ort der Einheit (dreht nicht)
    this.world = new THREE.Group(); // Teile in Weltkoordinaten (Kolben, freie Effekte)
    this.Z = buildArcModel(def, frameKey, o.lod ?? 1, { slim: !!o.slim });
    // Erkennungsteil der Kampfstufe (14.12.2026, Nutzer): ein vorhandenes Teil vergrößert (def.slim.scale: Segment → Faktor)
    if (o.slim) for (const [k, v] of Object.entries(def.slim?.scale ?? {})) { const ob = this.Z.S[k]?.obj; if (ob) Array.isArray(v) ? ob.scale.set(...v) : ob.scale.setScalar(v); }
    // Spiel: Darstellungsgröße im Kampf (o.scale). Modell, Bodenring und Zusatzobjekte hängen an body.
    this.k = o.scale ?? 1;
    this.body = new THREE.Group(); this.body.scale.setScalar(this.k); this.root.add(this.body);
    this.body.add(this.Z.model);
    this.world.add(this.Z.pistonGroup);
    this.toon = this.Z.toon;
    this.proxy = makeProxy('unit');
    this.proxy.rig = this;
    this.proxy.hy = 0.85 * this.Z.frame.scale[1] * this.k;
    // Spiel: Umriss in Grundhaltung (Höhe, halbe Breite), z. B. damit Schildhüllen den ganzen ARC umschließen
    { this.body.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(this.Z.model);
      this.proxy.h = bb.max.y; this.proxy.w = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2; }
    this.ringMat = new THREE.MeshBasicMaterial({ color: PAL.player.clone() });
    this.ring = makeRing(.62, .8, this.ringMat);
    this.ring.scale.setScalar(this.Z.frame.scale[0] * (def.ring ?? 1));
    this.body.add(this.ring);
    this.hitFlash = 0;
    this.facing = 0;
    this.aim = V(0, 0, 0);
    this.aimInit = false;
    const state = { lod: o.lod ?? 1, module: true, explode: 0, walk: false, auto: false, pulse: def.pulse.start ?? 0, ab: -1, atk: 9, ready: false, abHit: {} };
    for (const s of def.states || []) state[s.key] = s.value;
    this.state = state;
    this.T = 0;
    const rig = this, fx = o.fx, ns = (k) => `${rig.id}:${k}`;
    // Effekte: Schlüssel je Rig, damit sich gleiche ARCs nicht ihre Linien und Strahlen teilen
    const FX = Object.create(fx);
    FX.line = (pts, col, width, dur, key = null, alpha) => fx.line(pts, col, width, dur, key == null ? null : ns(key), alpha);
    FX.beam = (i, ...rest) => fx.beam(ns('beam' + i), ...rest);
    this.target = null;
    this.targets = [];
    const X = this.X = {
      state, FX, T: 0, dt: 0, flash: 0, speed: 1,
      get Z() { return rig.Z; },
      get targets() { return rig.targets; },
      get facing() { return rig.facing; },
      world(name, out = V(0, 0, 0)) { return rig.Z.anchors[name].getWorldPosition(out); },
      self() { return rig.root.getWorldPosition(V(0, 0, 0)).setY(0); },
      hitPoint(t) { return t.g.position.clone().add(V(0, t.hy ?? .64, 0)); },
      target() { return rig.target; },
      hit(t, col, k = 1) { if (t && t.rig) t.rig.hitFlash = Math.max(t.rig.hitFlash, .6 * k); },
      pulseAdd() { /* Puls kommt aus der Simulation */ },
      shake() { /* keine Kamera-Erschütterung im Kampf */ },
      uiSync() { },
      stat() { },
      // Zusatzobjekt aus dem Baukasten (z. B. Wurzeln, Aura): folgt der Einheit; world: true = Weltkoordinaten
      make(fn, mo = {}) {
        const keep = DETAIL; setDetail(mo.detail ?? true);
        const s = new Soup(); fn(s);
        const g = new THREE.Group();
        const mat = mo.glow ? new THREE.MeshBasicMaterial({ color: (mo.col || PAL.light).clone(), transparent: !!mo.alpha, opacity: mo.alpha ?? 1, depthWrite: !mo.alpha }) : rig.toon;
        finalize(s, g, { mat, shadow: mo.shadow ?? !mo.glow });
        setDetail(keep);
        (mo.world ? rig.world : mo.range ? rig.root : rig.body).add(g);
        g.userData.mat = mat; return g;
      },
    };
    def.scene?.(X);
    // Spiel (Review B3): Teile je Material zusammenfassen, Bewegung über Segment-Matrizen im Shader. o.skin === false = alte Darstellung (Vergleich)
    this.skin = o.skin === false ? null : new RigSkin([this.Z.model, this.Z.pistonGroup], this.world);
    this.skin?.sync([this.root, this.world]);
    // Spiel (14.12.2026): schlanke Kampfstufe – Körper und Leuchten zusätzlich auf Ebene 1, daraus zeichnet die Arena den Umriss
    //   (ohne Bodenring, Schatten, Umriss-/Linien-Meshes und durchscheinende Effekte)
    if (o.slim) for (const r of [this.body, this.world]) r.traverse(m => {
      if (!m.isMesh || m === this.ring || m.renderOrder < 1 || m.renderOrder === 1 || m.renderOrder >= 3) return;
      if (m.material === shadowMat || m.material === outlineMat || m.material.transparent || m.geometry.getAttribute('pB')) return;
      m.layers.enable(1);
    });
  }

  attach(scene) { scene.add(this.root, this.world); }
  detach() {
    this.scene.remove(this.root, this.world);
    for (const g of [this.root, this.world]) g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    this.toon.dispose();
    this.skin?.dispose();
  }
  setVisible(v) { this.root.visible = v; this.world.visible = v; }
  setTeamColor(c) { this.ringMat.color.copy(c); }

  /** Angriff aus der Simulation (Ereignis „fire“). */
  fire(target, opts = {}) {
    if (!target) return;
    const st = this.state, def = this.def, Wp = this.Z.weapon;
    this.target = target;
    st.atk = 0;
    const base = def.fireOpts?.(this.X) || {};
    Wp.fire(this.X, target, { ...base, perfect: !!(base.perfect || opts.perfect) });
    def.onAttack?.(this.X, target);
  }
  /**
   * Fähigkeit aus der Simulation (Ereignis „ability“).
   * @param kind Art der Fähigkeit (AbilityDef.kind), info: Werte der Fähigkeit (abDef), Betroffene (foes, friends),
   *   Mittelpunkt (at), Ziele eines Streufeuers (spread) – siehe ability-fx.js
   */
  ability(kind = null, info = {}) {
    const st = this.state, X = this.X;
    st.ab = 0; st.abHit = {}; X.abOwnDone = false;
    X.abKind = kind; X.abDef = info.def || {}; X.abFoes = info.foes || []; X.abFriends = info.friends || [];
    X.abAt = info.at || null; X.abTarget = X.abFoes[0] || null; X.abSpread = info.spread || []; X.abTaunt = false; X.abFxOn = !!kind;
    if (kind) abilityStart(X);
  }

  /**
   * Ein Bild weiter.
   * @param dt Sekunden (Wanduhr, bei Pause 0)
   * @param input walk, target (Stellvertreter oder null), targets (Liste), pulse (0..def.pulse.max), ready, states
   */
  update(dt, input) {
    const S = this.Z.S, st = this.state, def = this.def, Wp = this.Z.weapon, X = this.X, Z = this.Z;
    this.T += dt; X.T = this.T; X.dt = dt;
    const T = this.T;
    this.target = input.target;
    this.targets = input.targets;
    st.walk = input.walk;
    st.auto = !!input.target && (!input.walk || !!input.aimWhileWalking);
    // Gangart weich ein- und ausblenden; Schritt-Takt folgt dem Tempo, rückwärts laufen die Beine rückwärts
    this.walkK = (this.walkK ?? 0) + ((input.walk ? 1 : 0) - (this.walkK ?? 0)) * (1 - Math.exp(-dt * 10));
    const fwd = input.moveFwd ?? 1, side = input.moveSide ?? 0;
    this.mvF = (this.mvF ?? 1) + (fwd - (this.mvF ?? 1)) * (1 - Math.exp(-dt * 8));
    this.mvS = (this.mvS ?? 0) + (side - (this.mvS ?? 0)) * (1 - Math.exp(-dt * 8));
    const rate = input.speed === undefined ? 1 : clamp(input.speed / .9, .45, 1.8);
    this.wph = (this.wph ?? 0) + dt * 5.4 * rate * (this.walkK > .02 ? 1 : 0);
    st.ready = input.ready;
    st.windup = input.windup ?? 0;
    if (st.ab < 0) st.pulse = input.pulse;
    Object.assign(st, input.states);
    // X.spinY: Drehung des ganzen Körpers (Rundum-Fähigkeiten, ability-fx.js; Kreisel-Angriffe)
    Z.model.rotation.y = this.facing + (X.spinY ?? 0);
    // Fähigkeit läuft als Ablauf, solange def.ability oder die Lesbarkeits-Ebene (ability-fx.js) true liefert
    X.speed = 1;
    if (st.ab >= 0) {
      st.ab += dt; X.abT = st.ab;
      const own = X.abOwnDone ? false : def.ability(X, st.ab, dt);
      if (!own) X.abOwnDone = true;
      const fx = X.abFxOn ? abilityTick(X, st.ab, dt) : false;
      if (!fx) X.abFxOn = false;
      if (!own && !fx) { st.ab = -1; st.pulse = 0; X.abChain = null; X.abTarget = null; X.abKind = null; X.abOwnDone = false; X.spinY = 0; }
    }
    const tgt = this.target;
    st.atk += dt;
    // Grundpose
    const br = Math.sin(T * 2.2);
    const P = { hipY: S.hips.base.p.y + br * .005, hip: [0, 0, 0], torso: [br * .01, 0, 0], head: [Math.sin(T * .6) * .03, Math.sin(T * .4) * .25, 0], leg: { L: [0, 0, 0], R: [0, 0, 0] }, legZ: { L: 0, R: 0 }, arm: { L: [0, 0, 0], R: [0, 0, 0] }, fore: { L: 0, R: 0 }, aimK: (st.auto || st.ab >= 0) && st.module ? 1 : 0 };
    if (this.walkK > .02) {
      const wk = this.walkK, ph = this.wph, k = (def.stride ?? 1) * wk;
      // Vorwärts-/Rückwärtsanteil schwingt die Beine nach vorn bzw. hinten, der Seitenanteil spreizt sie (Seitschritt)
      const f = clamp(this.mvF, -1, 1), sd = clamp(this.mvS, -1, 1), fa = Math.max(.25, Math.abs(f));
      P.leg.L[0] = Math.sin(ph) * .4 * k * fa * (f < 0 ? -1 : 1); P.leg.R[0] = -P.leg.L[0];
      P.leg.L[1] = Math.max(0, -Math.cos(ph)) * .65 * k; P.leg.R[1] = Math.max(0, Math.cos(ph)) * .65 * k;
      P.legZ.L = Math.sin(ph) * .22 * k * sd; P.legZ.R = -P.legZ.L;
      P.hipY += (Math.abs(Math.sin(ph)) * .03 - .018) * wk;
      P.torso[0] += .06 * wk * f; // in Laufrichtung lehnen (rückwärts: leicht zurück)
      P.torso[2] = (P.torso[2] ?? 0) - .05 * wk * sd;
      P.torso[1] = Math.sin(ph) * .05 * wk;
      if (!st.auto) { P.arm.L[0] = -P.leg.L[0] * .5; P.arm.R[0] = P.leg.L[0] * .5; }
    }
    def.pose?.(P, X, dt);
    S.hips.obj.position.y = P.hipY; setRot(S.hips, ...P.hip);
    setRot(S.torso, ...P.torso); setRot(S.head, ...P.head);
    for (const L of ['L', 'R']) {
      const lg = P.leg[L];
      setRot(S['thigh' + L], lg[0], 0, P.legZ[L]); setRot(S['shin' + L], lg[1]); setRot(S['foot' + L], lg[2] - (lg[0] + lg[1]) * .8);
      setRot(S['arm' + L], ...P.arm[L]); setRot(S['fore' + L], P.fore[L]);
    }
    for (const k in S) { const s = S[k]; if (k === 'hips' || s.fixed) continue; s.obj.position.copy(s.base.p); }
    // Zielen + IK
    if (tgt && !this.aimInit) { this.aim.copy(X.hitPoint(tgt)); this.aimInit = true; }
    const want = tgt && P.aimK ? X.hitPoint(tgt) : Z.model.localToWorld(V(-.15, .3, 1.4));
    if (!this.aimInit) { this.aim.copy(want); this.aimInit = true; }
    this.aim.lerp(want, 1 - Math.exp(-dt * 8));
    X.aim = this.aim;
    Z.model.updateMatrixWorld(true);
    const ik = st.module;
    if (Wp.aim === 'hands2' || Wp.aim === 'shoulder') {
      const g = S[Wp.root];
      if (ik) g.obj.lookAt(this.aim); else g.obj.quaternion.copy(g.base.q);
      if (Wp.recoil) g.obj.position.addScaledVector(V(0, 0, -1).applyQuaternion(g.obj.quaternion), Wp.recoil * Math.max(0, 1 - st.atk / .18));
    }
    Z.model.updateMatrixWorld(true);
    const sc = Z.frame.scale[1];
    if (ik && Wp.aim === 'hands2') for (const [L, sd] of [['L', 1], ['R', -1]]) {
      const pole = Z.model.localToWorld(V(sd * .9, -.5, -.6)).sub(Z.model.localToWorld(V(0, 0, 0))).normalize();
      solveArm(S['arm' + L], S['fore' + L], X.world('grip' + L), pole, Z.ctx.arm.a * sc, Z.ctx.arm.b * sc);
    }
    if (ik && Wp.aim === 'armR') {
      const sh = S.armR.obj.getWorldPosition(V(0, 0, 0)), reach = (Z.ctx.arm.a + Z.ctx.arm.b) * sc;
      let tp;
      if (P.aimK) { tp = sh.clone().add(this.aim.clone().sub(sh).normalize().multiplyScalar(reach * 1.2)); tp.addScaledVector(V(0, 0, -1).applyAxisAngle(V(0, 1, 0), this.facing), Math.max(0, .06 - st.atk * .5)); }
      else tp = Z.model.localToWorld(V(-.18, (Z.ctx.idleHandY ?? .7), .28));
      const pole = Z.model.localToWorld(V(-.6, -1, -.3)).sub(Z.model.localToWorld(V(0, 0, 0))).normalize();
      solveArm(S.armR, S.foreR, tp, pole, Z.ctx.arm.a * sc, Z.ctx.arm.b * sc);
    }
    Wp.update?.(X, dt);
    def.update?.(X, dt);
    // Puls-Leuchten
    const pv = st.pulse / def.pulse.max, pl = Z.leds.pulse || [], ready = st.ab >= 0 || st.ready, pc = PULSE[def.pulse.kind].col;
    pl.forEach((l, i) => {
      if (ready) l.mat.color.copy(pc).lerp(W, (Math.sin(T * 9) * .5 + .5) * .45);
      else { const n = pv * pl.length; l.mat.color.copy(i < Math.floor(n + 1e-6) ? pc : i < n ? pc.clone().lerp(LED_OFF, .6) : LED_OFF); }
    });
    // Kolben
    Z.model.updateMatrixWorld(true);
    for (const p of Z.pistons) {
      const a = Z.anchors[p.a].getWorldPosition(V(0, 0, 0)), b = Z.anchors[p.b].getWorldPosition(V(0, 0, 0));
      const d = b.clone().sub(a), len = d.length();
      p.g.position.copy(a); p.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
      const ps = Z.frame.scale[0] * this.k; p.ho.scale.setScalar(ps); p.ro.scale.set(ps, len, ps);
    }
    // Aufhellen: eigene Fähigkeit (X.flash) oder erhaltener Treffer
    this.toon.uniforms.uFlash.value = Math.max(0, X.flash, this.hitFlash);
    X.flash = Math.max(0, X.flash - dt * 3);
    this.hitFlash = Math.max(0, this.hitFlash - dt * 5);
    this.skin?.sync([this.root, this.world]);
  }
}


/**
 * Unbewegtes Modell (Kampfstufe) für Ansichten ohne Kampf, z. B. Rudel auf der Karte:
 * Grundhaltung, Kolben einmal ausgerichtet, ohne Bodenschatten (der Planarschatten gilt nur für ebenen Boden).
 * @param ring Teamfarbe des Bodenrings oder null
 */
export function buildStaticArc(def, frameKey, ring = null, opts = {}) {
  const Z = buildArcModel(def, frameKey, opts.lod ?? 1);
  const g = new THREE.Group();
  g.add(Z.model, Z.pistonGroup);
  Z.model.updateMatrixWorld(true);
  for (const p of Z.pistons) {
    const a = Z.anchors[p.a].getWorldPosition(V(0, 0, 0)), b = Z.anchors[p.b].getWorldPosition(V(0, 0, 0));
    const d = b.clone().sub(a), len = d.length();
    p.g.position.copy(a); p.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
    p.ho.scale.setScalar(Z.frame.scale[0]); p.ro.scale.set(Z.frame.scale[0], len, Z.frame.scale[0]);
  }
  g.traverse(o => { if (o.material === shadowMat) o.visible = false; });
  const focus = opts.focus ? focusBox(Z, g, opts.focus) : null;
  const out = opts.merge === false ? g : mergeStatic(g);
  if (ring) { const r = makeRing(.62, .8, new THREE.MeshBasicMaterial({ color: ring })); r.scale.setScalar(Z.frame.scale[0] * (def.ring ?? 1)); out.add(r); }
  if (focus) out.userData.focus = focus;
  return out;
}

/* Porträt (15.12.2026): Umgebungsbox der genannten Segmente im Raum des ARCs. Nur die eigenen Teile eines Segments
   zählen, nicht angehängte Kind-Segmente (sonst wäre „hips“ der ganze ARC). Ein Name kann auch eine Leuchte
   (Z.leds) oder ein Anbaupunkt (Z.anchors) sein. */
function focusBox(Z, g, names) {
  g.updateMatrixWorld(true);
  const segObjs = new Set(Object.values(Z.S).map(x => x.obj));
  const box = new THREE.Box3();
  const own = (o) => { for (const c of o.children) if (!segObjs.has(c)) { if (c.isMesh && c.visible) box.expandByObject(c); own(c); } };
  for (const n of names) {
    if (Z.S[n]) own(Z.S[n].obj);
    for (const l of Z.leds[n] || []) box.expandByObject(l.o);
    if (Z.anchors[n]) box.expandByPoint(Z.anchors[n].getWorldPosition(V(0, 0, 0)));
  }
  return box.isEmpty() ? null : box;
}

/* Spiel (Review B2): Ein unbewegter ARC besteht aus vielen Segmenten mit je Körper, Umriss und Linien
   (56–156 Zeichenaufrufe). Hier werden alle sichtbaren Teile je Material zu einer Geometrie zusammengefügt
   (ca. 3–6 Aufrufe), das Bild bleibt gleich:
   - Positionen (auch pB der Linien) werden in den Raum des ARCs umgerechnet.
   - Normalen und Umriss-Normalen mit dem linearen Teil der Matrix, wie es der Shader mit mat3(modelMatrix) tut.
   - Die Werkstoff-Muster rechnen im Shader mit der Segment-Position (vL = position). Die alte Position bleibt
     deshalb als Attribut lpos erhalten, und das Toon-Material bekommt eine Variante, die lpos liest. */
const lposVariants = new WeakMap();
function lposVariant(m) {
  let v = lposVariants.get(m);
  if (!v) {
    v = new THREE.RawShaderMaterial({
      glslVersion: m.glslVersion, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits,
      transparent: m.transparent, side: m.side, depthWrite: m.depthWrite,
      uniforms: m.uniforms, // dieselben Uniform-Objekte (Licht, Zeit) wie das Original
      vertexShader: m.vertexShader.replace('in vec3 position;', 'in vec3 position; in vec3 lpos;').replace('vL=position;', 'vL=lpos;'),
      fragmentShader: m.fragmentShader,
    });
    lposVariants.set(m, v);
  }
  return v;
}
function bakeGeometry(src, rel, lin, keep) {
  const g = new THREE.BufferGeometry();
  for (const name of keep) {
    const a = src.getAttribute(name);
    if (!a) continue;
    const c = a.clone();
    if (name === 'position' || name === 'pB') c.applyMatrix4(rel);
    else if (name === 'normal' || name === 'onrm') c.applyMatrix3(lin);
    g.setAttribute(name, c);
  }
  if (keep.includes('lpos')) g.setAttribute('lpos', src.getAttribute('position').clone());
  g.setIndex(src.getIndex() ? src.getIndex().clone() : null);
  return g;
}
function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const bodies = new Map(), outlines = [], lines = new Map();
  const visible = (o) => { for (let p = o; p && p !== root; p = p.parent) if (!p.visible) return false; return true; };
  root.traverse((o) => {
    if (!o.isMesh || !visible(o)) return;
    const rel = inv.clone().multiply(o.matrixWorld);
    const lin = new THREE.Matrix3().setFromMatrix4(rel);
    const m = o.material;
    if (m === outlineMat) outlines.push(bakeGeometry(o.geometry, rel, lin, ['position', 'onrm']));
    else if (o.geometry.getAttribute('pB')) {
      if (!lines.has(m)) lines.set(m, []);
      lines.get(m).push(bakeGeometry(o.geometry, rel, lin, ['position', 'pB', 'corner']));
    } else if (m.isRawShaderMaterial && m.vertexShader.includes('vL=position;')) {
      const v = lposVariant(m);
      if (!bodies.has(v)) bodies.set(v, []);
      bodies.get(v).push(bakeGeometry(o.geometry, rel, lin, ['position', 'normal', 'color', 'emit', 'mat', 'lpos']));
    } else {
      // Leuchten u. Ä. (MeshBasicMaterial): gleiche Farbe = ein Material
      const key = m.isMeshBasicMaterial ? `b${m.color.getHexString()}${m.opacity}${m.transparent}` : m.uuid;
      let e = bodies.get(key);
      if (!e) { e = []; e.mat = m; bodies.set(key, e); }
      e.push(bakeGeometry(o.geometry, rel, lin, ['position']));
    }
  });
  const out = new THREE.Group();
  out.position.copy(root.position); out.quaternion.copy(root.quaternion); out.scale.copy(root.scale);
  const add = (list, mat, order, culled = true) => {
    if (!list.length) return;
    const geo = mergeGeometries(list, false);
    for (const gg of list) gg.dispose();
    if (!geo) return;
    const mesh = new THREE.Mesh(geo, mat); mesh.renderOrder = order; mesh.frustumCulled = culled; out.add(mesh);
  };
  for (const [k, list] of bodies) add(list, typeof k === 'string' ? list.mat : k, 2);
  add(outlines, outlineMat, 1);
  for (const [m, list] of lines) add(list, m, 3, false);
  return out;
}
