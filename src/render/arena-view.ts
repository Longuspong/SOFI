// Darstellung eines Kampfes: liest nur den Simulationszustand und interpoliert zwischen Schritten.
import * as THREE from 'three';
import { hex } from '../design/palette';
import { ARENA_H, ARENA_W, REBOND_THRESHOLD_PM, TICK_MS, canRebond, hexToPos, type Battle, type BattleEvent } from '../sim/battle';
import { buildArc, TEAM_COLORS, type ArcModel } from './models';

const S = 1 / 1000; // Milli-Felder → Welt-Einheiten (1 Feld = 1)

interface UnitView {
  model: ArcModel;
  hpBar: THREE.Sprite;
  spBar: THREE.Sprite;
  barBg: THREE.Sprite;
  prevX: number;
  prevY: number;
  flashUntil: number;
  facing: number;
}

interface Shot {
  mesh: THREE.Object3D;
  attackerId: number;
  targetId: number;
  fromX: number;
  fromY: number;
  startMs: number;
  endMs: number;
  laser: boolean;
}

export class ArenaView {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  private renderer: THREE.WebGLRenderer;
  private units = new Map<number, UnitView>();
  private shots: Shot[] = [];
  private eventCursor = 0;
  private battle: Battle | null = null;
  private shotGeo = new THREE.SphereGeometry(0.07, 6, 4);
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
    this.selRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.58, 32), new THREE.MeshBasicMaterial({ color: hex('ink') }));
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
    for (const v of this.units.values()) this.scene.remove(v.model.root);
    for (const s of this.shots) this.scene.remove(s.mesh);
    this.units.clear();
    this.shots = [];
    this.eventCursor = 0;
    this.battle = b;
    this.selected = null;
    for (const u of b.units) {
      const model = buildArc(u.def.type.id, u.def.faction, u.frame, u.side, u.radius * S);
      // Feste Zeichenreihenfolge: Hintergrund, dann Leben, dann Schild. Bei gleicher renderOrder sortiert
      // three.js nach Tiefe, und die etwas tiefer liegende Lebensleiste verschwand hinter dem Hintergrund.
      const mk = (color: number, order: number) => {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ color, depthTest: false, depthWrite: false }));
        sp.center.set(0, 0.5);
        sp.renderOrder = order;
        model.root.add(sp);
        return sp;
      };
      const barBg = mk(hex('ink'), 10);
      const hpBar = mk(TEAM_COLORS[u.side], 11);
      const spBar = mk(hex('shield'), 12);
      this.scene.add(model.root);
      const facing = u.side === 0 ? 0 : Math.PI;
      this.units.set(u.id, { model, hpBar, spBar, barBg, prevX: u.x, prevY: u.y, flashUntil: 0, facing });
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
    for (; this.eventCursor < b.events.length; this.eventCursor++) {
      const e: BattleEvent = b.events[this.eventCursor]!;
      if (e.t === 'fire') {
        const a = b.units[e.attackerId]!;
        const delivery = a.def.weapon.delivery;
        if (delivery === 'melee') continue;
        const laser = delivery === 'laser';
        const mesh = laser
          ? new THREE.Mesh(
              new THREE.BoxGeometry(0.05, 0.05, 1),
              new THREE.MeshBasicMaterial({ color: hex('element-fire'), transparent: true, opacity: 0.8 }),
            )
          : new THREE.Mesh(this.shotGeo, new THREE.MeshBasicMaterial({ color: e.perfect ? hex('perfect-hit') : hex('ink') }));
        this.scene.add(mesh);
        this.shots.push({
          mesh,
          attackerId: e.attackerId,
          targetId: e.targetId,
          fromX: a.x,
          fromY: a.y,
          startMs: e.ms,
          endMs: Math.max(e.impactMs, e.ms + TICK_MS),
          laser,
        });
      } else if (e.t === 'hit') {
        const v = this.units.get(e.targetId);
        if (v) v.flashUntil = e.ms + 120;
      }
    }
  }

  /** alpha: Anteil (0..1) des laufenden Schritts für die Interpolation. */
  render(alpha: number, wallMs: number): void {
    const b = this.battle;
    if (b) {
      this.consumeEvents();
      this.selRing.visible = false;
      if (this.landingStart !== null && wallMs - this.landingStart >= ArenaView.LANDING_MS) this.landingStart = null;
      const simMs = b.ms - TICK_MS + alpha * TICK_MS;
      for (const u of b.units) {
        const v = this.units.get(u.id)!;
        const root = v.model.root;
        if (!u.alive) {
          root.visible = false;
          continue;
        }
        const x = v.prevX + (u.x - v.prevX) * alpha;
        const y = v.prevY + (u.y - v.prevY) * alpha;
        let lift = 0;
        if (this.landingStart !== null && u.side === 0) {
          const k = (wallMs - this.landingStart - u.id * 90) / (ArenaView.LANDING_MS - 500);
          lift = k >= 1 ? 0 : 9 * (1 - Math.max(0, k)) ** 2;
        }
        root.position.set(x * S, lift, -y * S);
        if (this.selected === u.id) {
          this.selRing.visible = true;
          this.selRing.position.set(x * S, 0.03, -y * S);
          const r = u.radius * S * 1.25;
          this.selRing.scale.set(r / 0.55, r / 0.55, 1);
        }
        const t = b.units[u.targetId ?? -1];
        if (t && t.alive) v.facing = Math.atan2(-(t.x - u.x), (t.y - u.y));
        v.model.body.rotation.y = v.facing;
        if (v.model.spinner) v.model.spinner.rotation.y = wallMs / 120;
        // Rebond-Ziel: wilder ARC unter der Schwelle → Ring blinkt gelb (Lesbarkeit)
        const low = (u.hp + u.sp) * 1000 <= (u.maxHp + u.maxSp) * 1000 * REBOND_THRESHOLD_PM;
        const mark = u.side === 1 && canRebond(b) && low && Math.floor(wallMs / 250) % 2 === 0;
        v.model.ring.material.color.setHex(mark ? hex('boost') : TEAM_COLORS[u.side]);
        const flash = simMs < v.flashUntil;
        for (const m of v.model.materials) m.emissive.setHex(flash ? 0x777777 : (m.userData.baseEmissive as number));
        // Leisten
        const width = 0.8;
        const hpF = Math.max(0, u.hp / 1000 / u.maxHp);
        const spF = Math.min(1.5, u.maxSp ? u.sp / 1000 / u.maxSp : 0);
        const by = 1.35;
        v.barBg.position.set(-width / 2 - 0.02, by, 0);
        v.barBg.scale.set(width + 0.04, 0.16, 1);
        v.hpBar.position.set(-width / 2, by - 0.03, 0);
        v.hpBar.scale.set(Math.max(0.001, width * hpF), 0.07, 1);
        v.spBar.position.set(-width / 2, by + 0.04, 0);
        v.spBar.scale.set(Math.max(0.001, width * Math.min(1, spF)), 0.05, 1);
      }
      this.shots = this.shots.filter((s) => {
        const tgt = b.units[s.targetId]!;
        const src = b.units[s.attackerId]!;
        if (simMs >= s.endMs || !tgt.alive) {
          this.scene.remove(s.mesh);
          return false;
        }
        const k = Math.min(1, Math.max(0, (simMs - s.startMs) / (s.endMs - s.startMs)));
        if (s.laser) {
          const ax = src.x * S;
          const az = -src.y * S;
          const tx = tgt.x * S;
          const tz = -tgt.y * S;
          const len = Math.hypot(tx - ax, tz - az);
          s.mesh.position.set((ax + tx) / 2, 0.9, (az + tz) / 2);
          s.mesh.scale.set(1 + k * 2, 1 + k * 2, len);
          s.mesh.lookAt(tx, 0.9, tz);
        } else {
          const x = s.fromX + (tgt.x - s.fromX) * k;
          const y = s.fromY + (tgt.y - s.fromY) * k;
          s.mesh.position.set(x * S, 0.6 + Math.sin(k * Math.PI) * 0.2, -y * S);
        }
        return true;
      });
    }
    this.renderer.render(this.scene, this.camera);
  }
}
