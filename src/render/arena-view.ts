// Darstellung eines Kampfes: liest nur den Simulationszustand und interpoliert zwischen Schritten.
import * as THREE from 'three';
import { hex } from '../design/palette';
import { REBOND_THRESHOLD_PM, TICK_MS, canRebond, type Battle, type BattleEvent, type Unit } from '../sim/battle';
import { RECT_ARENA, slotPos, type ArenaDef } from '../sim/arena';
import { UnitBars } from './unit-bars';
import { OUTLINE_REF_PX } from './terrain-view';
import { ARC_MODELS, ArcRig, createFX, outlineMat, U, type ArcFX, type ArcProxy, type ArcRigInput } from './arcs/index.js';

const S = 1 / 1000; // Milli-Felder → Welt-Einheiten (1 Feld = 1)
const TEAM_COLORS = [new THREE.Color(hex('team-player')), new THREE.Color(hex('team-enemy'))] as const;
const MARK_COLOR = new THREE.Color(hex('boost'));
/** Verbündete in diesem Umkreis (Felder) sehen die Modelle für Auren, Schutzwall und Puls-Ladung. */
const ALLY_RADIUS = 3;
/** Darstellungsgröße der ARCs im Kampf (1 = Referenzgröße aus der ARC-Galerie). */
const UNIT_SCALE = 0.6;
/** Kamera leicht schräg: Drehung um die Hochachse (Grad), damit die eigenen ARCs nicht nur von hinten zu sehen sind. */
const CAM_YAW_DEG = 14;

interface UnitView {
  rig: ArcRig;
  /** Stellvertreter dieser Einheit, aus Sicht eines Gegners bzw. eines Verbündeten. */
  asEnemy: ArcProxy;
  asAlly: ArcProxy;
  bars: UnitBars;
  /** Höhe der Leisten über dem Boden (aus der Modellhöhe). */
  barY: number;
  prevX: number;
  prevY: number;
  /** Letzter Stand des periodischen Zeitgebers (Schildgabe, Reparatur, Puls-Ladung). */
  prevPeriodic: number;
  /** Fähigkeit im laufenden Bild ausgelöst (Ereignisse derselben Fähigkeit nicht doppelt zeigen). */
  abilityMs: number;
}

export class ArenaView {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(32, 1, 4, 80); // Nahebene weit vorn: genaue Tiefe für Umriss- und Plattenlinien der Modelle
  private renderer: THREE.WebGLRenderer;
  private units = new Map<number, UnitView>();
  private fx: ArcFX;
  private eventCursor = 0;
  private battle: Battle | null = null;
  private lastWallMs: number | null = null;
  /** Tempo der Animationen (Kampftempo 1× / 2×). */
  animSpeed = 1;
  private bufSize = new THREE.Vector2();
  private outlineK = 1;
  private deployGrid = new THREE.Group();
  private arenaGroup = new THREE.Group();
  private arena: ArenaDef = RECT_ARENA;
  private arenaKey = '';
  private fenceMat = new THREE.MeshBasicMaterial({ color: hex('element-electro'), transparent: true, opacity: 0.85 });
  /** Gegner während der Aufstellung verbergen (Mutterschiff: Aufstellung blind, 3.3). */
  hideEnemy = false;
  private raycaster = new THREE.Raycaster();
  private ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  /** Landung (3.3): nur Show; Startzeit in Wanduhr-ms, null = keine Landung aktiv. */
  private landingStart: number | null = null;
  static readonly LANDING_MS = 1500;
  private selected: number | null = null;
  private selRing: THREE.Mesh;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.scene.background = new THREE.Color(hex('ground'));
    this.scene.add(new THREE.HemisphereLight(0xffffff, hex('model-shadow'), 1.5));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-4, 10, 3);
    this.scene.add(sun);
    this.scene.add(this.arenaGroup);
    this.deployGrid.visible = false;
    this.scene.add(this.deployGrid);
    this.buildArena(RECT_ARENA);
    this.fx = createFX(this.scene);
    this.selRing = new THREE.Mesh(new THREE.RingGeometry(0.86, 0.94, 40), new THREE.MeshBasicMaterial({ color: hex('ink') }));
    this.selRing.rotation.x = -Math.PI / 2;
    this.selRing.visible = false;
    this.scene.add(this.selRing);
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  /** Umriss der Arena als Punkte (Welt-Einheiten, x/z), für Boden, Kante und Zaun. */
  private outline(a: ArenaDef): THREE.Vector2[] {
    const cx = (a.w * S) / 2;
    const cz = -(a.h * S) / 2;
    if (a.shape === 'rect') {
      const w = a.w * S;
      const h = a.h * S;
      return [new THREE.Vector2(0, 0), new THREE.Vector2(w, 0), new THREE.Vector2(w, -h), new THREE.Vector2(0, -h)];
    }
    const n = a.shape === 'hex' ? 6 : 48;
    const r = a.shape === 'hex' ? (a.w * S) / 2 : (a.h * S) / 2;
    return Array.from({ length: n }, (_, i) => {
      const ang = (i / n) * Math.PI * 2;
      return new THREE.Vector2(cx + Math.cos(ang) * r, cz + Math.sin(ang) * r);
    });
  }

  private buildArena(a: ArenaDef): void {
    const key = JSON.stringify(a);
    if (key === this.arenaKey) return;
    this.arenaKey = key;
    this.arena = a;
    this.arenaGroup.clear();
    const pts = this.outline(a);
    // Boden: Platte in Arenaform
    const shape = new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x, -p.y)));
    const floorGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false });
    floorGeo.rotateX(-Math.PI / 2); // Form liegt in x/−z, Dicke nach unten
    floorGeo.translate(0, -0.2, 0);
    const floor = new THREE.Mesh(floorGeo, new THREE.MeshToonMaterial({ color: hex('arena-floor') }));
    this.arenaGroup.add(floor);
    const edgePts = [...pts, pts[0]!].map((p) => new THREE.Vector3(p.x, 0.01, p.y));
    this.arenaGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(edgePts), new THREE.LineBasicMaterial({ color: hex('line-strong') })));
    if (a.encounter === 'frontal' || a.encounter === 'ueberfall') {
      const mid = new THREE.Mesh(new THREE.PlaneGeometry(a.w * S * (a.shape === 'rect' ? 1 : 0.9), 0.04), new THREE.MeshBasicMaterial({ color: hex('arena-floor-line') }));
      mid.rotation.x = -Math.PI / 2;
      mid.position.set((a.w * S) / 2, 0.011, -(a.h * S) / 2);
      this.arenaGroup.add(mid);
    }
    // Elektrozaun des Mutterschiffs: Pfosten an den Ecken bzw. regelmäßig, dazwischen leuchtende Drähte
    if (a.fence) {
      const postGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.7, 6);
      const postMat = new THREE.MeshToonMaterial({ color: hex('model-frame') });
      const step = a.shape === 'circle' ? 4 : 1;
      const posts = pts.filter((_, i) => i % step === 0);
      for (const p of posts) {
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(p.x, 0.35, p.y);
        this.arenaGroup.add(post);
      }
      for (const hgt of [0.25, 0.55]) {
        const wire = [...pts, pts[0]!].map((p) => new THREE.Vector3(p.x, hgt, p.y));
        const curve = new THREE.CatmullRomCurve3(wire, false, 'catmullrom', 0);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 8, 0.018, 4, false), this.fenceMat);
        this.arenaGroup.add(tube);
      }
    }
    // Hindernisse: Felsen (Low-Poly, Flat Shading, Umriss)
    const rockMat = new THREE.MeshToonMaterial({ color: hex('line-strong') });
    const hullMat = new THREE.MeshBasicMaterial({ color: hex('ink'), side: THREE.BackSide });
    a.obstacles.forEach((o, i) => {
      const geo = new THREE.DodecahedronGeometry(o.r * S, 0);
      const rock = new THREE.Mesh(geo, rockMat);
      rock.scale.set(1, 0.75 + (i % 3) * 0.12, 1);
      rock.rotation.y = i * 1.3;
      rock.position.set(o.x * S, o.r * S * 0.45, -o.y * S);
      const hull = new THREE.Mesh(geo, hullMat);
      hull.scale.setScalar(1.06);
      rock.add(hull);
      this.arenaGroup.add(rock);
    });
    this.buildDeployGrid(a);
    this.resize();
  }

  /** Hexfelder des eigenen Aufstellungsbereichs (3 Reihen, je nach Begegnungsart verteilt). */
  private buildDeployGrid(a: ArenaDef): void {
    this.deployGrid.clear();
    const geo = new THREE.CircleGeometry(0.47, 6);
    const mat = new THREE.MeshBasicMaterial({ color: hex('team-player'), transparent: true, opacity: 0.18 });
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < (row % 2 ? 6 : 7); col++) {
        const p = slotPos(a, 0, col, row);
        const hx = new THREE.Mesh(geo, mat);
        hx.rotation.x = -Math.PI / 2;
        hx.rotation.z = Math.PI / 6; // Spitze seitlich: Reihen mit halbem Versatz
        hx.position.set(p.x * S, 0.012, -p.y * S);
        this.deployGrid.add(hx);
      }
    }
  }

  setDeployGrid(visible: boolean): void {
    this.deployGrid.visible = visible;
  }

  /** Bildschirmpunkt → Simulationskoordinaten (Milli-Felder) auf dem Boden. */
  pickGround(clientX: number, clientY: number): { x: number; y: number } | null {
    const ndc = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.ground, hit)) return null;
    return { x: Math.round(hit.x / S), y: Math.round(-hit.z / S) };
  }

  /** Startet die Landungs-Show (eigene ARCs fallen auf ihre Felder). */
  startLanding(wallMs: number): void {
    this.landingStart = wallMs;
  }
  skipLanding(): void {
    this.landingStart = null;
  }
  landingDone(wallMs: number): boolean {
    return this.landingStart === null || wallMs - this.landingStart >= ArenaView.LANDING_MS;
  }

  /** Einheit unter dem Finger (für Details, 9). */
  pickUnit(clientX: number, clientY: number): number | null {
    const p = this.pickGround(clientX, clientY);
    if (!p || !this.battle) return null;
    let best: number | null = null;
    let bestD = 900;
    for (const u of this.battle.units) {
      if (!u.alive) continue;
      const d = Math.hypot(u.x - p.x, u.y - p.y);
      if (d < bestD) {
        bestD = d;
        best = u.id;
      }
    }
    return best;
  }
  select(id: number | null): void {
    this.selected = id;
  }

  /** Nach direktem Verschieben (Aufstellung): keine Interpolation vom alten Ort. */
  syncPositions(): void {
    this.beforeStep();
  }

  resize(): void {
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    if (cw === 0 || ch === 0) return;
    this.renderer.setSize(cw, ch, false);
    this.camera.aspect = cw / ch;
    // Feste, schräge Ansicht von hinten oben auf die Arena; Abstand passt sich dem Seitenverhältnis an.
    // Feste Blickrichtung (leicht schräg von hinten oben); Abstand so gewählt, dass die ganze Arena
    // zwischen oberer und unterer HUD-Leiste ins Bild passt.
    const a = this.arena;
    this.camera.clearViewOffset();
    const cx = (a.w * S) / 2;
    const cz = -(a.h * S) / 2;
    const yaw = (CAM_YAW_DEG * Math.PI) / 180;
    const el = (56 * Math.PI) / 180;
    const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(el), Math.sin(el), Math.cos(yaw) * Math.cos(el));
    const corners: THREE.Vector3[] = [];
    for (const x of [0, a.w * S]) for (const z of [0, -a.h * S]) for (const y of [0, 0.9]) corners.push(new THREE.Vector3(x, y, z));
    const target = new THREE.Vector3(cx, 0, cz);
    const top = 1 - (2 * 96) / ch; // Platz für die obere HUD-Leiste
    const bottom = -1 + (2 * 104) / ch; // und die Knöpfe unten
    const fits = (d: number) => {
      this.camera.position.copy(target).addScaledVector(dir, d);
      this.camera.lookAt(target);
      this.camera.updateMatrixWorld(true);
      this.camera.updateProjectionMatrix();
      let lo = Infinity;
      let hi = -Infinity;
      for (const c of corners) {
        const p = c.clone().project(this.camera);
        if (Math.abs(p.x) > 0.96) return false;
        lo = Math.min(lo, p.y);
        hi = Math.max(hi, p.y);
      }
      return hi - lo <= top - bottom;
    };
    let lo = 4;
    let hi = 160;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) hi = mid;
      else lo = mid;
    }
    // Bild vertikal zwischen die HUD-Leisten schieben
    this.camera.position.copy(target).addScaledVector(dir, hi);
    this.camera.lookAt(target);
    this.camera.updateMatrixWorld(true);
    let ylo = Infinity;
    let yhi = -Infinity;
    for (const c of corners) {
      const p = c.clone().project(this.camera);
      ylo = Math.min(ylo, p.y);
      yhi = Math.max(yhi, p.y);
    }
    const shift = (top + bottom) / 2 - (ylo + yhi) / 2;
    // Umrissbreite mit der Bildgröße der Modelle skalieren (kleine Modelle laufen sonst schwarz zu)
    const pxPerUnit = ch / (2 * hi * Math.tan((this.camera.fov * Math.PI) / 360));
    this.outlineK = Math.min(1, Math.max(0.35, (pxPerUnit * UNIT_SCALE) / OUTLINE_REF_PX));
    this.camera.setViewOffset(cw, ch, 0, (-shift * ch) / 2, cw, ch);
    this.camera.updateProjectionMatrix();
  }

  setBattle(b: Battle): void {
    for (const v of this.units.values()) v.rig.detach();
    this.units.clear();
    this.eventCursor = 0;
    this.battle = b;
    this.selected = null;
    this.buildArena(b.arena);
    for (const u of b.units) {
      const def = ARC_MODELS[u.def.id];
      if (!def) throw new Error(`Kein Modell für ${u.def.id}`);
      const rig = new ArcRig(def, u.frame, { fx: this.fx, scene: this.scene, lod: 1, scale: UNIT_SCALE });
      rig.setTeamColor(TEAM_COLORS[u.side]);
      rig.facing = u.side === 0 ? Math.PI : 0; // Modelle schauen entlang +z; eigene Seite blickt nach −z (zum Gegner)
      const bars = new UnitBars(u, TEAM_COLORS[u.side]);
      rig.root.add(bars.group);
      rig.body.updateMatrixWorld(true);
      const barY = new THREE.Box3().setFromObject(rig.body).max.y + 0.22;
      rig.attach(this.scene);
      const asEnemy: ArcProxy = { ...rig.proxy, kind: 'enemy' };
      const asAlly: ArcProxy = { ...rig.proxy, kind: 'ally' };
      this.units.set(u.id, { rig, asEnemy, asAlly, bars, barY, prevX: u.x, prevY: u.y, prevPeriodic: u.periodicTimerMs, abilityMs: -1 });
    }
  }

  /** Vor jedem Simulationsschritt aufrufen, damit interpoliert werden kann. */
  beforeStep(): void {
    if (!this.battle) return;
    for (const u of this.battle.units) {
      const v = this.units.get(u.id)!;
      v.prevX = u.x;
      v.prevY = u.y;
    }
  }

  private consumeEvents(): void {
    const b = this.battle!;
    const ev = b.events;
    // Gehört ein Ereignis zu einer Fähigkeit derselben Einheit im selben Schritt? (Die Fähigkeit zeigt es selbst.)
    const byAbility = (i: number, unitId: number, ms: number): boolean => {
      for (let j = i + 1; j < ev.length && ev[j]!.ms === ms; j++) {
        const f = ev[j]!;
        if (f.t === 'ability' && f.unitId === unitId) return true;
      }
      return false;
    };
    for (; this.eventCursor < ev.length; this.eventCursor++) {
      const e: BattleEvent = ev[this.eventCursor]!;
      const i = this.eventCursor;
      if (e.t === 'fire') {
        const a = this.units.get(e.attackerId);
        const t = this.units.get(e.targetId);
        if (a && t) a.rig.fire(t.asEnemy, { perfect: e.perfect });
      } else if (e.t === 'hit') {
        const v = this.units.get(e.targetId);
        if (v) v.rig.hitFlash = Math.max(v.rig.hitFlash, 0.5);
      } else if (e.t === 'ability') {
        const v = this.units.get(e.unitId);
        if (v) {
          v.rig.ability();
          v.abilityMs = e.ms;
        }
      } else if (e.t === 'chain') {
        const v = this.units.get(e.attackerId);
        if (v) v.rig.X.abChain = e.targetIds.map((id) => this.units.get(id)?.asEnemy).filter(Boolean);
      } else if (e.t === 'pull') {
        const v = this.units.get(e.sourceId);
        if (v) v.rig.X.abTarget = this.units.get(e.targetId)?.asEnemy ?? null;
      } else if (e.t === 'repair') {
        const v = this.units.get(e.sourceId);
        const t = this.units.get(e.targetId);
        if (v && t) {
          v.rig.X.repTarget = t.asAlly;
          if (!byAbility(i, e.sourceId, e.ms)) v.rig.def.repair?.(v.rig.X, 1);
        }
      } else if (e.t === 'shield') {
        const v = this.units.get(e.sourceId);
        const t = this.units.get(e.targetId);
        if (v && t) {
          v.rig.X.shieldTarget = t.asAlly;
          if (!byAbility(i, e.sourceId, e.ms)) v.rig.def.give?.(v.rig.X, e.amount);
        }
      }
    }
  }

  /** Zustand eines ARCs aus der Simulation für sein Modell (Puls, Zustände am Modell). */
  private rigInput(b: Battle, u: Unit, v: UnitView, walk: boolean): ArcRigInput {
    const w = u.def.weapon;
    const max = v.rig.def.pulse.max;
    const p = w.pulse;
    const pulse =
      p.kind === 'attack' ? (u.pulseCount / p.n) * max : p.kind === 'time' ? ((p.ms - Math.max(0, u.pulseTimerMs)) / p.ms) * max : (u.pulseCharge / p.trigger) * max;
    const t = u.targetId === null ? null : b.units[u.targetId];
    const target = t && t.alive ? this.units.get(t.id)!.asEnemy : null;
    const targets: ArcProxy[] = target ? [target] : [];
    const near: { d: number; p: ArcProxy }[] = [];
    for (const o of b.units) {
      if (!o.alive || o.side !== u.side || o.id === u.id) continue;
      const d = Math.hypot(o.x - u.x, o.y - u.y) * S;
      if (d <= ALLY_RADIUS) near.push({ d, p: this.units.get(o.id)!.asAlly });
    }
    near.sort((a, c) => a.d - c.d);
    for (const n of near.slice(0, 4)) targets.push(n.p);
    const states: ArcRigInput['states'] = {};
    const pas = u.def.type.passive;
    if (pas.kind === 'hardening') states.hard = u.hardeningPm / 10;
    if (pas.kind === 'bloodrush') states.life = Math.max(10, Math.round((u.hp / 1000 / u.maxHp) * 100));
    if (pas.kind === 'firstShotPerfect') states.lock = u.targetId !== null && u.lastShotTargetId !== u.targetId;
    if (pas.kind === 'attackSpeedAura') states.aura = true;
    if (pas.kind === 'heatUp')
      states.heat = u.heatTargetId !== null && u.heatTargetId === u.targetId ? Math.min(pas.maxPm, pas.perSecondPm * Math.trunc((b.ms - u.heatStartMs) / 1000)) / 10 : 0;
    if (pas.kind === 'binding') {
      const pt = u.bindPartnerId === null ? null : b.units[u.bindPartnerId];
      states.partner = !!pt && pt.alive;
      v.rig.X.partner = pt && pt.alive ? this.units.get(pt.id)!.asAlly : null;
    }
    // Periodische Passiven: Fortschritt bis zur nächsten Gabe am Modell (Tank, Fächer, Kelch)
    if ('intervalMs' in pas) {
      const k = (pas.intervalMs - u.periodicTimerMs) / pas.intervalMs;
      if (pas.kind === 'periodicShield') v.rig.X.tank = k * 5;
      if (pas.kind === 'periodicRepair') v.rig.X.rep = k * 4;
      if (pas.kind === 'pulseCharge') {
        v.rig.X.chg = k * 6;
        if (u.periodicTimerMs > v.prevPeriodic + TICK_MS && v.abilityMs !== b.ms) v.rig.def.bloom?.(v.rig.X);
      }
      v.prevPeriodic = u.periodicTimerMs;
    }
    return { walk, target, targets, pulse: Math.max(0, Math.min(max, pulse)), ready: u.abilityReady, states };
  }

  /** alpha: Anteil (0..1) des laufenden Schritts für die Interpolation. */
  render(alpha: number, wallMs: number): void {
    const b = this.battle;
    const dt = this.lastWallMs === null ? 0 : (Math.min(100, Math.max(0, wallMs - this.lastWallMs)) / 1000) * this.animSpeed;
    this.lastWallMs = wallMs;
    U.uTime.value += dt;
    if (b) {
      this.consumeEvents();
      this.fx.begin();
      this.selRing.visible = false;
      if (this.landingStart !== null && wallMs - this.landingStart >= ArenaView.LANDING_MS) this.landingStart = null;
      for (const u of b.units) {
        const v = this.units.get(u.id)!;
        const rig = v.rig;
        if (!u.alive || (this.hideEnemy && u.side === 1 && this.deployGrid.visible)) {
          rig.setVisible(false);
          continue;
        }
        rig.setVisible(true);
        const x = v.prevX + (u.x - v.prevX) * alpha;
        const y = v.prevY + (u.y - v.prevY) * alpha;
        let lift = 0;
        if (this.landingStart !== null && u.side === 0) {
          const k = (wallMs - this.landingStart - u.id * 90) / (ArenaView.LANDING_MS - 500);
          lift = k >= 1 ? 0 : 9 * (1 - Math.max(0, k)) ** 2;
        }
        rig.root.position.set(x * S, lift, -y * S);
        rig.proxy.g.position.set(x * S, 0, -y * S);
        if (this.selected === u.id) {
          this.selRing.visible = true;
          this.selRing.position.set(x * S, 0.03, -y * S);
        }
        // Blickrichtung: zum Ziel, sonst in Laufrichtung; sanft drehen
        const t = b.units[u.targetId ?? -1];
        const moving = Math.hypot(u.x - v.prevX, u.y - v.prevY) > 1;
        let want = rig.facing;
        if (t && t.alive) want = Math.atan2(t.x - u.x, -(t.y - u.y));
        else if (moving) want = Math.atan2(u.x - v.prevX, -(u.y - v.prevY));
        let d = want - rig.facing;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        rig.facing += d * (1 - Math.exp(-dt * 10));
        // Rebond-Ziel: wilder ARC unter der Schwelle → Ring blinkt gelb (Lesbarkeit)
        const low = (u.hp + u.sp) * 1000 <= (u.maxHp + u.maxSp) * 1000 * REBOND_THRESHOLD_PM;
        const mark = u.side === 1 && canRebond(b) && low && Math.floor(wallMs / 250) % 2 === 0;
        rig.setTeamColor(mark ? MARK_COLOR : TEAM_COLORS[u.side]);
        rig.update(dt, this.rigInput(b, u, v, moving && lift === 0));
        // Leisten: Leben + Schild, darunter Puls
        v.bars.group.position.set(0, v.barY, 0);
        v.bars.update(this.camera, wallMs);
      }
      this.fx.end(dt);
    }
    // Umriss- und Linienbreite der ARC-Modelle in Bildpunkten (Kampfstufe)
    this.renderer.getDrawingBufferSize(this.bufSize);
    U.uRes.value.copy(this.bufSize);
    outlineMat.uniforms.uW.value = 1.3 * this.outlineK * this.renderer.getPixelRatio();
    this.renderer.render(this.scene, this.camera);
  }
}
