// Darstellung eines Kampfes: liest nur den Simulationszustand und interpoliert zwischen Schritten.
import * as THREE from 'three';
import { arcModelFor } from './arc-variant';
import { reportRender } from './debug-stats';
import { rendererFor } from './gl';
import { hex } from '../design/palette';
import { CAPSULE_SHAKE_MS, TICK_MS, catchable, rebondAvailable, pulseFractionPm, type Battle, type BattleEvent, type Unit } from '../sim/battle';
import { DEPLOY_CELLS, RECT_ARENA, SLOT, slotPos, type ArenaDef } from '../sim/arena';
import { UnitBars } from './unit-bars';
import { DECK_COL } from './deck3d';
import { SilhouetteOutline } from './silhouette';
import { OUTLINE_REF_PX } from './terrain-view';
import { SHIPS, buildShip, type ShipModel } from './ships/index.js';
import { ARC_MODELS, ArcRig, abilityColor, createFX, outlineMat, U, type ArcFX, type ArcProxy, type ArcRigInput } from './arcs/index.js';
import { AbilityLabels } from './ability-label';
import { abilityName } from '../ui/labels';

const S = 1 / 1000; // Milli-Felder → Welt-Einheiten (1 Feld = 1)
const TEAM_COLORS = [new THREE.Color(hex('team-player')), new THREE.Color(hex('team-enemy'))] as const;
const MARK_COLOR = new THREE.Color(hex('boost'));
const ZONE_COLOR = new THREE.Color(hex('repair'));
/** Verbündete in diesem Umkreis (Felder) sehen die Modelle für Auren, Schutzwall und Puls-Ladung. */
const ALLY_RADIUS = 3;
/** Darstellungsgröße der ARCs im Kampf (1 = Referenzgröße aus der ARC-Galerie). */
const UNIT_SCALE = 1; // 7.12.2026: volle Größe, Kollision und Aufstellungsfelder sind mitgewachsen
/** Schlanke Kampfstufe (14.12.2026, Nutzer): Modelle kleiner, kleine Teile weg, nur ein Umriss um die Silhouette. */
const SLIM_SCALE = 0.66;
/** Kamera im Kampf: Rand um die ARCs (Felder), kleinster Ausschnitt, Nachführtempo. */
const CAM_FOLLOW = 2.2;
/** Seitlicher Schwenk: so weit über den Arenarand hinaus (Felder) darf der Bildrand höchstens gehen. */
const CAM_PAN_EDGE = 0.4;
interface Cam {
  /** Blickpunkt am Boden, Abstand, vertikale Bildverschiebung (NDC). */
  x: number;
  z: number;
  d: number;
  shift: number;
}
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
  /** Kingx-Sprung (Waffenmerkmal pounce): Beginn in Wandzeit, für den Sprungbogen. */
  pounceWall: number;
  /** Wellenkampf: Einflug der Welle (Wanduhr-ms, −1 = keiner). */
  dropWall: number;
  /** Geglättete Geschwindigkeit (Felder/s) für die Gangart; walking mit Hysterese, damit sie nicht flackert. */
  vx: number;
  vy: number;
  walking: boolean;
}

export class ArenaView {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(32, 1, 4, 80); // Nahebene weit vorn: genaue Tiefe für Umriss- und Plattenlinien der Modelle
  private units = new Map<number, UnitView>();
  private fx: ArcFX;
  private eventCursor = 0;
  private battle: Battle | null = null;
  private lastWallMs: number | null = null;
  /** Tempo der Animationen (Kampftempo 1× / 2×). */
  animSpeed = 1;
  private bufSize = new THREE.Vector2();
  private outlineK = 1;
  private silhouette = new SilhouetteOutline();
  private deployGrid = new THREE.Group();
  private arenaGroup = new THREE.Group();
  private arena: ArenaDef = RECT_ARENA;
  /** Aktuelle (geglättete) Kameraeinstellung. */
  private cam: Cam | null = null;
  private arenaKey = '';
  private fenceMat = new THREE.MeshBasicMaterial({ color: hex('element-electro'), transparent: true, opacity: 0.85 });
  /** Gegner während der Aufstellung verbergen (Mutterschiff: Aufstellung blind, 3.3). */
  hideEnemy = false;
  /** Rebond-Impuls geladen (Kapsel-Fang): fangbare wilde ARCs blinken. */
  rebondArmed = false;
  /** Fliegende Fangkapseln (Kapsel-Fang, 13.12.2026). */
  private capsules: { obj: THREE.Group; flame: THREE.Mesh; start: number; resolve: number; success: boolean; unitId: number }[] = [];
  private raycaster = new THREE.Raycaster();
  private ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  /** Landung (3.3): nur Show; Startzeit in Wanduhr-ms, null = keine Landung aktiv. */
  private landingStart: number | null = null;
  static readonly LANDING_MS = 1500;
  private selected: number | null = null;
  private selRing: THREE.Mesh;
  /** Ansage der Fähigkeiten (Name über dem ARC, 16.12.2026). */
  private labels: AbilityLabels;
  /** Gegnerisches Mutterschiff hinter der Gegnerseite (Kampf gegen ein Mutterschiff, game-design 4.2). */
  private enemyShip: ShipModel | null = null;

  constructor(private canvas: HTMLCanvasElement) {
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
    this.labels = new AbilityLabels(this.scene);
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
    this.fixed = null;
    this.arenaGroup.clear();
    const pts = this.outline(a);
    // Boden: Platte in Arenaform
    const shape = new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x, -p.y)));
    const floorGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false });
    floorGeo.rotateX(-Math.PI / 2); // Form liegt in x/−z, Dicke nach unten
    floorGeo.translate(0, -0.2, 0);
    const floor = new THREE.Mesh(floorGeo, new THREE.MeshToonMaterial({ color: a.look === 'crate' ? DECK_COL.floor : hex('arena-floor') }));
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
    // Frachter (Tutorial): Frachtkisten statt Felsen, zwei Lagen mit Spannband
    if (a.look === 'crate') {
      const crateMat = new THREE.MeshToonMaterial({ color: DECK_COL.crate });
      const bandMat = new THREE.MeshToonMaterial({ color: DECK_COL.crateBand });
      a.obstacles.forEach((o, i) => {
        const w = o.r * S * 1.6;
        const g = new THREE.Group();
        const low = new THREE.Mesh(new THREE.BoxGeometry(w, w * 0.6, w), crateMat);
        low.position.y = w * 0.3;
        const band = new THREE.Mesh(new THREE.BoxGeometry(w * 1.03, w * 0.08, w * 1.03), bandMat);
        band.position.y = w * 0.32;
        const top = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, w * 0.45, w * 0.6), crateMat);
        top.position.set(-w * 0.1, w * 0.6 + w * 0.225, w * 0.08);
        for (const m of [low, top]) {
          const hull = new THREE.Mesh(m.geometry, hullMat);
          hull.scale.setScalar(1.05);
          m.add(hull);
        }
        g.add(low, band, top);
        g.rotation.y = (i * 0.7) % 1.2;
        g.position.set(o.x * S, 0, -o.y * S);
        this.arenaGroup.add(g);
      });
    } else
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
    this.placeEnemyShip();
    this.resize();
  }

  /** Hexfelder des eigenen Aufstellungsbereichs (3 Reihen, je nach Begegnungsart verteilt). */
  private buildDeployGrid(a: ArenaDef): void {
    this.deployGrid.clear();
    const geo = new THREE.CircleGeometry((0.47 * SLOT) / 1000, 6);
    const mat = new THREE.MeshBasicMaterial({ color: hex('team-player'), transparent: true, opacity: 0.18 });
    for (const { col, row } of DEPLOY_CELLS) {
      const p = slotPos(a, 0, col, row);
      const hx = new THREE.Mesh(geo, mat);
      hx.rotation.x = -Math.PI / 2;
      hx.rotation.z = Math.PI / 6; // Spitze seitlich: Reihen mit halbem Versatz
      hx.position.set(p.x * S, 0.012, -p.y * S);
      this.deployGrid.add(hx);
    }
  }

  /** Mutterschiff des Gegners (null = keins, z. B. wildes Rudel). Schwebt hinter dem gegnerischen Arenarand, Bug zum Spieler. */
  setEnemyShip(id: string | null): void {
    if (this.enemyShip) {
      this.scene.remove(this.enemyShip.root);
      this.enemyShip.root.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      this.enemyShip = null;
    }
    const def = id ? SHIPS[id] : undefined;
    if (!def) return;
    const m = buildShip(def, { lod: 1 });
    m.root.scale.setScalar(0.55);
    this.scene.add(m.root);
    this.enemyShip = m;
    this.placeEnemyShip();
  }

  private placeEnemyShip(): void {
    const m = this.enemyShip;
    if (!m) return;
    const a = this.arena;
    const k = m.root.scale.x;
    m.root.position.set((a.w * S) / 2, 0, -(a.h * S) - m.radius * k - 0.8);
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

  /** Freies Setzen (Rudelkämpfe, 13.12.2026): in der Aufstellung die ganze Arena im Bild. */
  freeDeploy = false;

  /** Nach direktem Verschieben (Aufstellung): keine Interpolation vom alten Ort. */
  syncPositions(): void {
    this.beforeStep();
  }

  resize(): void {
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    if (cw === 0 || ch === 0) return;
    this.camera.aspect = cw / ch;
    this.fixed = this.fit(this.deployPts('frontal'));
    this.cam = { ...this.fixed };
    this.applyCam(this.cam);
  }

  /** Umriss der Arena (Aufstellung: ganze Arena im Bild). */
  private arenaPts(): THREE.Vector2[] {
    return this.outline(this.arena);
  }

  /**
   * Aufstellung: beide Aufstellungsbereiche plus Rand, nicht die ganze Arena (7.12.2026: ARCs gut
   * erkennbar). Gegnerische Felder statt Gegner-Positionen, damit die blinde Aufstellung nichts verrät.
   */
  private deployPts(encounter?: ArenaDef['encounter']): THREE.Vector2[] {
    const arena = encounter ? { ...this.arena, encounter } : this.arena;
    let x0 = Infinity;
    let x1 = -Infinity;
    let z0 = Infinity;
    let z1 = -Infinity;
    for (const side of [0, 1] as const)
      for (const { col, row } of DEPLOY_CELLS) {
        const p = slotPos(arena, side, col, row);
        x0 = Math.min(x0, p.x * S);
        x1 = Math.max(x1, p.x * S);
        z0 = Math.min(z0, -p.y * S);
        z1 = Math.max(z1, -p.y * S);
      }
    const m = (0.6 * SLOT) / 1000;
    return [new THREE.Vector2(x0 - m, z0 - m), new THREE.Vector2(x1 + m, z0 - m), new THREE.Vector2(x1 + m, z1 + m), new THREE.Vector2(x0 - m, z1 + m)];
  }

  /**
   * Feste, schräge Blickrichtung (von hinten oben). Sucht Blickpunkt, Abstand und vertikale
   * Verschiebung, so dass alle Punkte (x/z am Boden, bis 1,2 hoch) zwischen die HUD-Leisten passen.
   */
  private fit(ground: THREE.Vector2[]): Cam {
    const ch = window.innerHeight;
    this.camera.clearViewOffset();
    const pts: THREE.Vector3[] = [];
    let cx = 0;
    let cz = 0;
    for (const g of ground) {
      pts.push(new THREE.Vector3(g.x, 0, g.y), new THREE.Vector3(g.x, 1.2, g.y));
      cx += g.x / ground.length;
      cz += g.y / ground.length;
    }
    const top = 1 - (2 * 96) / ch; // Platz für die obere HUD-Leiste
    const bottom = -1 + (2 * 104) / ch; // und die Knöpfe unten
    const proj = (c: Cam) => {
      this.place(c, false);
      let xlo = Infinity;
      let xhi = -Infinity;
      let ylo = Infinity;
      let yhi = -Infinity;
      for (const p of pts) {
        const q = p.clone().project(this.camera);
        xlo = Math.min(xlo, q.x);
        xhi = Math.max(xhi, q.x);
        ylo = Math.min(ylo, q.y);
        yhi = Math.max(yhi, q.y);
      }
      return { xlo, xhi, ylo, yhi };
    };
    // Blickpunkt waagerecht nachziehen, damit die Punkte mittig stehen (zweimal reicht)
    const c: Cam = { x: cx, z: cz, d: 30, shift: 0 };
    for (let iter = 0; iter < 2; iter++) {
      let lo = 2;
      let hi = 160;
      for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        c.d = mid;
        const r = proj(c);
        if (r.xhi - r.xlo <= 1.9 && r.yhi - r.ylo <= top - bottom) hi = mid;
        else lo = mid;
      }
      c.d = hi;
      const r = proj(c);
      // seitlich mittig: Blickpunkt entlang der Bildschirm-x-Achse verschieben
      const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
      right.y = 0;
      right.normalize();
      const off = ((r.xlo + r.xhi) / 2) * c.d * Math.tan((this.camera.fov * Math.PI) / 360) * this.camera.aspect;
      c.x += right.x * off;
      c.z += right.z * off;
    }
    const r = proj(c);
    c.shift = (top + bottom) / 2 - (r.ylo + r.yhi) / 2;
    return c;
  }

  /** Kamera setzen; mit Verschiebung (setViewOffset) und Umrissbreite, wenn final. */
  private place(c: Cam, final = true): void {
    const yaw = (CAM_YAW_DEG * Math.PI) / 180;
    const el = (56 * Math.PI) / 180;
    const target = new THREE.Vector3(c.x, 0, c.z);
    this.camera.position.set(c.x + Math.sin(yaw) * Math.cos(el) * c.d, Math.sin(el) * c.d, c.z + Math.cos(yaw) * Math.cos(el) * c.d);
    this.camera.lookAt(target);
    this.camera.updateMatrixWorld(true);
    if (!final) {
      this.camera.updateProjectionMatrix();
      return;
    }
    const cw = window.innerWidth;
    const ch = window.innerHeight;
    // Umrissbreite mit der Bildgröße der Modelle skalieren (kleine Modelle laufen sonst schwarz zu)
    const pxPerUnit = ch / (2 * c.d * Math.tan((this.camera.fov * Math.PI) / 360));
    this.outlineK = Math.min(1, Math.max(0.35, (pxPerUnit * UNIT_SCALE) / OUTLINE_REF_PX));
    this.camera.setViewOffset(cw, ch, 0, (-c.shift * ch) / 2, cw, ch);
    this.camera.updateProjectionMatrix();
  }

  private applyCam(c: Cam): void {
    this.place(c, true);
  }

  /** Feste Kamera (Nutzer, 17.12.2026): Abstand wie in der Aufstellung (beide Aufstellungsbereiche, frontal), kein Zoom. */
  private fixed: Cam | null = null;

  /**
   * Kamera weich nachführen (17.12.2026): Abstand und Höhe bleiben fest, im Kampf schwenkt sie nur seitlich
   * (entlang der Bildschirm-x-Achse) auf die Mitte der lebenden Einheiten, höchstens bis an den Arenarand.
   */
  private follow(b: Battle, realDt: number): void {
    const base = this.fixed ?? this.fit(this.deployPts('frontal'));
    this.fixed = base;
    const deploying = this.freeDeploy || this.deployGrid.visible || this.landingStart !== null;
    const goal: Cam = { ...base };
    if (!deploying) {
      const yaw = (CAM_YAW_DEG * Math.PI) / 180;
      const rx = Math.cos(yaw);
      const rz = -Math.sin(yaw);
      const along = (x: number, z: number) => (x - base.x) * rx + (z - base.z) * rz;
      let lo = Infinity;
      let hi = -Infinity;
      for (const u of b.units) {
        if (!u.alive) continue;
        const a = along(u.x * S, -u.y * S);
        lo = Math.min(lo, a);
        hi = Math.max(hi, a);
      }
      let edge = 0;
      for (const p of this.arenaPts()) edge = Math.max(edge, Math.abs(along(p.x, p.y)));
      const visHalf = base.d * Math.tan((this.camera.fov * Math.PI) / 360) * this.camera.aspect;
      const maxPan = Math.max(0, edge - visHalf + CAM_PAN_EDGE);
      const off = lo === Infinity ? 0 : Math.max(-maxPan, Math.min(maxPan, (lo + hi) / 2));
      goal.x += rx * off;
      goal.z += rz * off;
    }
    const cur = this.cam ?? goal;
    const k = 1 - Math.exp(-realDt * CAM_FOLLOW);
    this.cam = {
      x: cur.x + (goal.x - cur.x) * k,
      z: cur.z + (goal.z - cur.z) * k,
      d: goal.d,
      shift: goal.shift,
    };
    this.applyCam(this.cam);
  }

  /**
   * Fangkapsel (Platzhalter-Modell), läuft in Simulationszeit: schließt sich um den ARC, ruckelt (je Ruckler ein
   * Wurf); gelungen → fliegt mit Raketenantrieb davon, misslungen → platzt beim entscheidenden Ruckler auf.
   */
  private spawnCapsule(x: number, y: number, start: number, resolve: number, success: boolean, unitId: number): void {
    const g = new THREE.Group();
    const shell = new THREE.MeshLambertMaterial({ color: hex('boost'), flatShading: true });
    const dark = new THREE.MeshLambertMaterial({ color: hex('ink'), flatShading: true });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 1.2, 8), shell);
    body.position.y = 0.75;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.6, 8), shell);
    nose.position.y = 1.65;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.14, 8), dark);
    band.position.y = 1.05;
    g.add(body, nose, band);
    for (let i = 0; i < 3; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.45, 0.32), dark);
      const a = (i * Math.PI * 2) / 3;
      fin.position.set(Math.cos(a) * 0.48, 0.3, Math.sin(a) * 0.48);
      fin.rotation.y = -a;
      g.add(fin);
    }
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.9, 7), new THREE.MeshBasicMaterial({ color: hex('element-fire') }));
    flame.rotation.x = Math.PI;
    flame.position.y = -0.3;
    flame.visible = false;
    g.add(flame);
    g.position.set(x * S, 0, -y * S);
    g.scale.setScalar(0.001);
    this.scene.add(g);
    this.capsules.push({ obj: g, flame, start, resolve, success, unitId });
  }

  private updateCapsules(simMs: number): void {
    this.capsules = this.capsules.filter((c) => {
      const t = simMs - c.start;
      const after = simMs - c.resolve;
      const done = c.success ? after > 1600 : after > 350;
      if (done) {
        this.scene.remove(c.obj);
        c.obj.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
        return false;
      }
      const close = Math.min(1, t / 300);
      // Ruckler: kurz vor jedem Wurfzeitpunkt (alle CAPSULE_SHAKE_MS) kippt die Kapsel hin und her
      const phase = t % CAPSULE_SHAKE_MS;
      const shaking = after < 0 && t > 300 && phase > CAPSULE_SHAKE_MS - 260;
      c.obj.rotation.z = shaking ? Math.sin(((phase - (CAPSULE_SHAKE_MS - 260)) / 260) * Math.PI * 3) * 0.22 : 0;
      if (after >= 0 && c.success) {
        // gefangen: zünden und wegfliegen
        const k = after / 1600;
        c.obj.position.y = 16 * k * k;
        c.flame.visible = true;
        c.flame.scale.set(1, 0.8 + 0.4 * Math.abs(Math.sin(t / 40)) + k, 1);
        c.obj.scale.setScalar(1);
      } else if (after >= 0) {
        // aufgeplatzt: aufblähen und verschwinden
        const k = after / 350;
        c.obj.scale.setScalar(1 + k * 0.6);
        c.obj.position.y = k * 0.4;
        c.obj.visible = Math.floor(after / 60) % 2 === 0;
      } else c.obj.scale.setScalar(0.001 + close * (1 - 0.001));
      return true;
    });
  }

  private outcomeWall: number | null = null;

  setBattle(b: Battle): void {
    for (const c of this.capsules) this.scene.remove(c.obj);
    this.capsules = [];
    this.outcomeWall = null;
    for (const v of this.units.values()) v.rig.detach();
    this.units.clear();
    this.labels.clear();
    this.eventCursor = 0;
    this.battle = b;
    this.selected = null;
    this.buildArena(b.arena);
    for (const u of b.units) {
      const def = arcModelFor(u.def.id, u.faction);
      if (!def) throw new Error(`Kein Modell für ${u.def.id}`);
      const rig = new ArcRig(def, 'balanced', { fx: this.fx, scene: this.scene, lod: 1, slim: true, scale: UNIT_SCALE * SLIM_SCALE * (u.def.modelScale ?? 1) });
      rig.setTeamColor(TEAM_COLORS[u.side]);
      rig.facing = u.side === 0 ? Math.PI : 0; // Modelle schauen entlang +z; eigene Seite blickt nach −z (zum Gegner)
      const bars = new UnitBars(u, u.side, b.wild && u.side === 1 && !u.def.drone);
      rig.root.add(bars.group);
      rig.body.updateMatrixWorld(true);
      const barY = new THREE.Box3().setFromObject(rig.body).max.y + 0.22;
      rig.attach(this.scene);
      const asEnemy: ArcProxy = { ...rig.proxy, kind: 'enemy' };
      const asAlly: ArcProxy = { ...rig.proxy, kind: 'ally' };
      this.units.set(u.id, { rig, asEnemy, asAlly, bars, barY, prevX: u.x, prevY: u.y, prevPeriodic: u.periodicTimerMs, abilityMs: -1, pounceWall: -1, dropWall: -1, vx: 0, vy: 0, walking: false });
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
        const u = b.units[e.unitId];
        if (v && u) {
          v.rig.ability(e.kind, this.abilityInfo(i, u));
          v.abilityMs = e.ms;
          this.labels.show(abilityName(u.weapon), abilityColor(e.kind), v.rig.root, v.barY + 0.35, this.lastWallMs ?? 0);
        }
      } else if (e.t === 'chain') {
        const v = this.units.get(e.attackerId);
        if (v) v.rig.X.abChain = e.targetIds.map((id) => this.units.get(id)?.asEnemy).filter(Boolean);
      } else if (e.t === 'pounce') {
        const v = this.units.get(e.sourceId);
        if (v) v.pounceWall = this.lastWallMs ?? 0;
      } else if (e.t === 'stagger') {
        this.units.get(e.targetId)?.bars.control(this.lastWallMs ?? 0, 900);
        const v = this.units.get(e.targetId);
        if (v) v.rig.hitFlash = 1;
      } else if (e.t === 'pull') {
        const v = this.units.get(e.sourceId);
        if (v) v.rig.X.abTarget = this.units.get(e.targetId)?.asEnemy ?? null;
        this.units.get(e.targetId)?.bars.control(this.lastWallMs ?? 0);
      } else if (e.t === 'repair') {
        const v = this.units.get(e.sourceId);
        const t = this.units.get(e.targetId);
        if (v && t) {
          v.rig.X.repTarget = t.asAlly;
          if (!byAbility(i, e.sourceId, e.ms)) v.rig.def.repair?.(v.rig.X, 1);
        }
      } else if (e.t === 'wave') {
        // neue Welle: ihre Einheiten fallen von oben ins Feld
        for (const u of b.units) {
          const v = this.units.get(u.id);
          if (v && u.side === 1 && u.alive) {
            v.dropWall = (this.lastWallMs ?? 0) + u.id * 40;
            v.prevX = u.x;
            v.prevY = u.y;
          }
        }
      } else if (e.t === 'capsule') {
        const u = this.battle?.units[e.unitId];
        if (u) this.spawnCapsule(u.x, u.y, e.ms, e.resolveMs, e.success, e.unitId);
      } else if (e.t === 'capsuleEnd' && !e.success) {
        // aufgeplatzt: kurze Befreiung, „!“ über der Leiste
        const v = this.units.get(e.unitId);
        if (v) {
          v.bars.control(this.lastWallMs ?? 0, 700);
          v.rig.hitFlash = 1;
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

  /**
   * Betroffene einer Fähigkeit (Lesbarkeit, 16.12.2026): Ereignisse desselben Schritts mit dieser Einheit als Quelle
   * (Treffer, Schild, Reparatur, Zug, Bereinigen) sowie Werte der Fähigkeit und der Mittelpunkt einer Aussaat.
   */
  private abilityInfo(i: number, u: Unit): NonNullable<Parameters<ArcRig['ability']>[1]> {
    const b = this.battle!;
    const ev = b.events;
    const ms = ev[i]!.ms;
    const foes = new Set<number>();
    const friends = new Set<number>();
    let j = i;
    while (j > 0 && ev[j - 1]!.ms === ms) j--;
    for (; j < ev.length && ev[j]!.ms === ms; j++) {
      const f = ev[j]!;
      if (f.t === 'hit' && f.attackerId === u.id) foes.add(f.targetId);
      else if ((f.t === 'pull' || f.t === 'purge') && f.sourceId === u.id) foes.add(f.targetId);
      else if ((f.t === 'repair' || f.t === 'shield') && f.sourceId === u.id) friends.add(f.targetId);
    }
    const proxies = (ids: Iterable<number>, ally: boolean): ArcProxy[] =>
      [...ids].map((id) => this.units.get(id)).filter((x): x is UnitView => !!x).map((x) => (ally ? x.asAlly : x.asEnemy));
    const zone = [...b.zones].reverse().find((z) => z.ownerId === u.id);
    const spread = u.burst ? proxies(u.burst.ids, false) : [];
    return {
      def: u.weapon.ability,
      foes: proxies(foes, false),
      friends: proxies(friends, true),
      at: zone ? new THREE.Vector3(zone.x * S, 0, -zone.y * S) : null,
      spread,
    };
  }

  /** Flächen der Simulation (Aussaat): Ring im echten Radius, solange sie wirken. */
  private drawZones(b: Battle): void {
    b.zones.forEach((z, i) => {
      if (b.ms >= z.untilMs) return;
      const left = (z.untilMs - b.ms) / 1000;
      const r = z.radius * S;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 48; k++) {
        const a = (k / 48) * Math.PI * 2 + b.ms / 2000;
        pts.push(new THREE.Vector3(z.x * S + Math.cos(a) * r, 0.03, -z.y * S + Math.sin(a) * r));
      }
      this.fx.line(pts, ZONE_COLOR, 3, 1, 'zone' + i, 0.8 * Math.min(1, left * 2));
      if (Math.random() < 0.25) {
        const a = Math.random() * Math.PI * 2;
        const d = Math.sqrt(Math.random()) * r;
        this.fx.motes(new THREE.Vector3(z.x * S + Math.cos(a) * d, 0.1, -z.y * S + Math.sin(a) * d), ZONE_COLOR, 1, 0.05, 0.6);
      }
    });
  }

  /** Zustand eines ARCs aus der Simulation für sein Modell (Puls, Zustände am Modell). */
  private rigInput(b: Battle, u: Unit, v: UnitView, walk: boolean): ArcRigInput {
    const max = v.rig.def.pulse.max;
    const pulse = (pulseFractionPm(u) / 1000) * max;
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
    const ap = u.def.arcPassive;
    if (ap.kind === 'attackSpeedAura') states.aura = true;
    if (pas.kind === 'heatUp')
      states.heat = u.heatTargetId !== null && u.heatTargetId === u.targetId ? Math.min(pas.maxPm, pas.perSecondPm * Math.trunc((b.ms - u.heatStartMs) / 1000)) / 10 : 0;
    if (pas.kind === 'binding') {
      const pt = u.bindPartnerId === null ? null : b.units[u.bindPartnerId];
      states.partner = !!pt && pt.alive;
      v.rig.X.partner = pt && pt.alive ? this.units.get(pt.id)!.asAlly : null;
    }
    // Periodische ARC-Passive (Bloom): Fortschritt bis zur nächsten Puls-Ladung am Modell (Kelch)
    if (ap.kind === 'pulseCharge') {
      const k = (ap.intervalMs - u.periodicTimerMs) / ap.intervalMs;
      v.rig.X.chg = k * 6;
      if (u.periodicTimerMs > v.prevPeriodic + TICK_MS && v.abilityMs !== b.ms) v.rig.def.bloom?.(v.rig.X);
      v.prevPeriodic = u.periodicTimerMs;
    }
    // Ausholen des nächsten Angriffs (0..1), damit Modelle vor dem Treffer ausholen können (Kingx, 16.12.2026)
    const wu = u.windup && u.weapon.windupMs > 0 ? Math.min(1, Math.max(0, 1 - (u.windup.endMs - b.ms) / u.weapon.windupMs)) : 0;
    return { walk, target, targets, pulse: Math.max(0, Math.min(max, pulse)), ready: u.abilityReady, states, windup: wu };
  }

  /** alpha: Anteil (0..1) des laufenden Schritts für die Interpolation. */
  render(alpha: number, wallMs: number): void {
    const b = this.battle;
    const realDt = this.lastWallMs === null ? 0 : Math.min(100, Math.max(0, wallMs - this.lastWallMs)) / 1000;
    const dt = realDt * this.animSpeed;
    this.lastWallMs = wallMs;
    U.uTime.value += dt;
    this.enemyShip?.update(U.uTime.value, dt);
    if (b) {
      this.follow(b, realDt);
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
        if (v.dropWall >= 0) {
          const k = (wallMs - v.dropWall) / (700 / this.animSpeed);
          if (k >= 1) v.dropWall = -1;
          else lift = Math.max(lift, 7 * (1 - Math.max(0, k)) ** 2);
        }
        if (v.pounceWall >= 0) {
          // Sprungbogen 0,6 s, 0,9 Felder hoch
          const k = (wallMs - v.pounceWall) / (600 / this.animSpeed);
          if (k >= 1) v.pounceWall = -1;
          else lift = Math.max(lift, 0.9 * Math.sin(Math.PI * Math.max(0, k)));
        }
        rig.root.position.set(x * S, lift, -y * S);
        rig.proxy.g.position.set(x * S, 0, -y * S);
        if (this.selected === u.id) {
          this.selRing.visible = true;
          this.selRing.position.set(x * S, 0.03, -y * S);
        }
        // Blickrichtung: zum Ziel, sonst in Laufrichtung; sanft drehen
        const t = b.units[u.targetId ?? -1];
        // Geschwindigkeit des letzten Schritts (Milli-Felder/ms = Felder/s), weich geglättet
        const kv = 1 - Math.exp(-dt * 12);
        const still = b.outcome !== null; // nach Kampfende keine Schritte mehr
        v.vx += ((still ? 0 : (u.x - v.prevX) / TICK_MS) - v.vx) * kv;
        v.vy += ((still ? 0 : (u.y - v.prevY) / TICK_MS) - v.vy) * kv;
        const spd = Math.hypot(v.vx, v.vy);
        // Hysterese: erst ab 0,3 Feldern/s gehen, erst unter 0,1 wieder stehen (kein Flackern zwischen Gehen und Zielen)
        if (spd > 0.3) v.walking = true;
        else if (spd < 0.1) v.walking = false;
        const moving = v.walking;
        let want = rig.facing;
        if (t && t.alive) want = Math.atan2(t.x - u.x, -(t.y - u.y));
        else if (moving) want = Math.atan2(v.vx, -v.vy);
        let d = want - rig.facing;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        rig.facing += d * (1 - Math.exp(-dt * 6));
        // Laufrichtung relativ zur Blickrichtung (Blick entlang (sin f, cos f) in Welt-x/z; Sim-y = −z)
        const fx = Math.sin(rig.facing);
        const fz = Math.cos(rig.facing);
        const mx = spd > 1e-3 ? v.vx / spd : 0;
        const mz = spd > 1e-3 ? -v.vy / spd : 0;
        const moveFwd = mx * fx + mz * fz;
        const moveSide = mx * fz - mz * fx;
        // Drehen auf der Stelle: bei großer Drehung kurz trippeln, damit sich der Körper nicht wie ein Brett dreht
        const turning = !moving && Math.abs(d) > 0.5;
        // Kapsel-Fang: wilder ARC unter der Schwelle → Modell blinkt gelb, solange der Impuls bereit ist (Lesbarkeit)
        const mark = this.rebondArmed && rebondAvailable(b) && catchable(u) && Math.floor(wallMs / 250) % 2 === 0;
        rig.setTeamColor(mark ? MARK_COLOR : TEAM_COLORS[u.side]);
        const input = this.rigInput(b, u, v, (moving || turning) && lift === 0);
        input.speed = moving ? spd : 0.5;
        input.moveFwd = moving ? moveFwd : 0;
        input.moveSide = moving ? moveSide : d > 0 ? 0.6 : -0.6;
        input.aimWhileWalking = u.weapon.delivery !== 'melee';
        rig.update(dt, input);
        // Leisten: Leben + Schild, darunter Puls
        v.bars.group.position.set(0, v.barY, 0);
        v.bars.update(this.camera, wallMs, this.battle?.ms ?? 0);
      }
      // Nach Kampfende läuft die Simulationszeit nicht weiter: Kapseln in Wanduhrzeit fortsetzen
      if (b.outcome && this.outcomeWall === null) this.outcomeWall = wallMs;
      this.updateCapsules(b.ms + (this.outcomeWall === null ? 0 : (wallMs - this.outcomeWall) * this.animSpeed));
      this.drawZones(b);
      this.labels.update(wallMs);
      this.fx.end(dt);
    }
    // Umriss- und Linienbreite der ARC-Modelle in Bildpunkten (Kampfstufe)
    const renderer = rendererFor(this.canvas, window.innerWidth, window.innerHeight); // gemeinsame Leitung (B7)
    if (!renderer) return; // Grafikkontext fehlt gerade (A4)
    renderer.getDrawingBufferSize(this.bufSize);
    U.uRes.value.copy(this.bufSize);
    outlineMat.uniforms.uW.value = 1.3 * this.outlineK * renderer.getPixelRatio();
    this.silhouette.render(renderer, this.scene, this.camera, 1.6 * this.outlineK * renderer.getPixelRatio());
    reportRender(renderer, 'Kampf');
  }
}
