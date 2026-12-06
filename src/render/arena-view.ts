// Darstellung eines Kampfes: liest nur den Simulationszustand und interpoliert zwischen Schritten.
import * as THREE from 'three';
import { hex } from '../design/palette';
import { ARENA_H, ARENA_W, REBOND_THRESHOLD_PM, TICK_MS, canRebond, hexToPos, type Battle, type BattleEvent, type Unit } from '../sim/battle';
import { ARC_MODELS, ArcRig, createFX, outlineMat, U, type ArcFX, type ArcProxy, type ArcRigInput } from './arcs/index.js';

const S = 1 / 1000; // Milli-Felder → Welt-Einheiten (1 Feld = 1)
const TEAM_COLORS = [new THREE.Color(hex('team-player')), new THREE.Color(hex('team-enemy'))] as const;
const MARK_COLOR = new THREE.Color(hex('boost'));
/** Verbündete in diesem Umkreis (Felder) sehen die Modelle für Auren, Schutzwall und Puls-Ladung. */
const ALLY_RADIUS = 3;

interface UnitView {
  rig: ArcRig;
  /** Stellvertreter dieser Einheit, aus Sicht eines Gegners bzw. eines Verbündeten. */
  asEnemy: ArcProxy;
  asAlly: ArcProxy;
  hpBar: THREE.Sprite;
  spBar: THREE.Sprite;
  barBg: THREE.Sprite;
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
  private deployGrid = new THREE.Group();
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
    this.buildArena();
    this.buildDeployGrid();
    this.fx = createFX(this.scene);
    this.selRing = new THREE.Mesh(new THREE.RingGeometry(0.86, 0.94, 40), new THREE.MeshBasicMaterial({ color: hex('ink') }));
    this.selRing.rotation.x = -Math.PI / 2;
    this.selRing.visible = false;
    this.scene.add(this.selRing);
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  private buildArena(): void {
    const w = ARENA_W * S;
    const h = ARENA_H * S;
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(w, 0.2, h),
      new THREE.MeshToonMaterial({ color: hex('arena-floor') }),
    );
    floor.position.set(w / 2, -0.1, -h / 2);
    this.scene.add(floor);
    const edge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.01, h)),
      new THREE.LineBasicMaterial({ color: hex('line-strong') }),
    );
    edge.position.set(w / 2, 0.01, -h / 2);
    this.scene.add(edge);
    const mid = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.04), new THREE.MeshBasicMaterial({ color: hex('arena-floor-line') }));
    mid.rotation.x = -Math.PI / 2;
    mid.position.set(w / 2, 0.011, -h / 2);
    this.scene.add(mid);
  }

  /** Hexfelder des eigenen Aufstellungsbereichs (3 Reihen, unten). */
  private buildDeployGrid(): void {
    const geo = new THREE.CircleGeometry(0.47, 6);
    const mat = new THREE.MeshBasicMaterial({ color: hex('team-player'), transparent: true, opacity: 0.18 });
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < (row % 2 ? 6 : 7); col++) {
        const p = hexToPos(0, col, row);
        const hex = new THREE.Mesh(geo, mat);
        hex.rotation.x = -Math.PI / 2;
        hex.rotation.z = Math.PI / 6; // Spitze seitlich: Reihen mit halbem Versatz
        hex.position.set(p.x * S, 0.012, -p.y * S);
        this.deployGrid.add(hex);
      }
    }
    this.deployGrid.visible = false;
    this.scene.add(this.deployGrid);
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
    const fit = Math.max(0.85, 0.56 / this.camera.aspect);
    const cx = (ARENA_W * S) / 2;
    const cz = -(ARENA_H * S) / 2;
    this.camera.position.set(cx, 16 * fit, cz + 12.5 * fit);
    this.camera.lookAt(cx, 0, cz + 1.9);
    this.camera.updateProjectionMatrix();
  }

  setBattle(b: Battle): void {
    for (const v of this.units.values()) v.rig.detach();
    this.units.clear();
    this.eventCursor = 0;
    this.battle = b;
    this.selected = null;
    for (const u of b.units) {
      const def = ARC_MODELS[u.def.id];
      if (!def) throw new Error(`Kein Modell für ${u.def.id}`);
      const rig = new ArcRig(def, u.frame, { fx: this.fx, scene: this.scene, lod: 1 });
      rig.setTeamColor(TEAM_COLORS[u.side]);
      rig.facing = u.side === 0 ? Math.PI : 0; // Modelle schauen entlang +z; eigene Seite blickt nach −z (zum Gegner)
      // Feste Zeichenreihenfolge: Hintergrund, dann Leben, dann Schild. Bei gleicher renderOrder sortiert
      // three.js nach Tiefe, und die etwas tiefer liegende Lebensleiste verschwand hinter dem Hintergrund.
      const mk = (color: number | THREE.Color, order: number) => {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ color, depthTest: false, depthWrite: false }));
        sp.center.set(0, 0.5);
        sp.renderOrder = order;
        rig.root.add(sp);
        return sp;
      };
      const barBg = mk(hex('ink'), 20);
      const hpBar = mk(TEAM_COLORS[u.side], 21);
      const spBar = mk(hex('shield'), 22);
      rig.attach(this.scene);
      const asEnemy: ArcProxy = { ...rig.proxy, kind: 'enemy' };
      const asAlly: ArcProxy = { ...rig.proxy, kind: 'ally' };
      this.units.set(u.id, { rig, asEnemy, asAlly, hpBar, spBar, barBg, prevX: u.x, prevY: u.y, prevPeriodic: u.periodicTimerMs, abilityMs: -1 });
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
        if (!u.alive) {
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
        // Leisten
        const width = 0.8;
        const hpF = Math.max(0, u.hp / 1000 / u.maxHp);
        const spF = Math.min(1.5, u.maxSp ? u.sp / 1000 / u.maxSp : 0);
        const by = 2.3;
        v.barBg.position.set(-width / 2 - 0.02, by, 0);
        v.barBg.scale.set(width + 0.04, 0.16, 1);
        v.hpBar.position.set(-width / 2, by - 0.03, 0);
        v.hpBar.scale.set(Math.max(0.001, width * hpF), 0.07, 1);
        v.spBar.position.set(-width / 2, by + 0.04, 0);
        v.spBar.scale.set(Math.max(0.001, width * Math.min(1, spF)), 0.05, 1);
      }
      this.fx.end(dt);
    }
    // Umriss- und Linienbreite der ARC-Modelle in Bildpunkten (Kampfstufe)
    this.renderer.getDrawingBufferSize(this.bufSize);
    U.uRes.value.copy(this.bufSize);
    outlineMat.uniforms.uW.value = 1.3 * this.renderer.getPixelRatio();
    this.renderer.render(this.scene, this.camera);
  }
}
