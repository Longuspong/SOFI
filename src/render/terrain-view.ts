// Terrain eines Areals (game-design 3.1): prozedurales Low-Poly-Gelände, das Schiff fliegt frei und tief darüber.
// Bergkämme und Flüsse versperren den Weg; Ressourcen in der Nähe holt der Traktorstrahl bzw. der Bergbaulaser.
// Nur Darstellung; Inhalte und Wegsuche kommen aus src/meta/world.ts.
import * as THREE from 'three';
import { hex } from '../design/palette';
import { COLLECT_RANGE, TERRAIN_H, TERRAIN_W, terrainHeight, type ArealMap, type TerrainKind, type TerrainNode } from '../meta/world';
import { arcById } from '../data/index';
import { ARC_MODELS, buildStaticArc, outlineMat, U } from './arcs/index.js';

const PALETTE: Record<TerrainKind, [number, number, number]> = {
  meadow: [0x3f6b3a, 0x6f9a4a, 0xb9c27a],
  grove: [0x2c4a33, 0x4f6e3c, 0x8a8f55],
  dunes: [0x9a7a45, 0xc9a35c, 0xf0d48a],
};
const ROCK: Record<TerrainKind, number> = { meadow: 0x8a8576, grove: 0x6f6a5c, dunes: 0xb08a5a };
const WATER = 0x3f8fc4;

const outline = new THREE.MeshBasicMaterial({ color: hex('ink'), side: THREE.BackSide });
const toon = (color: number) => new THREE.MeshToonMaterial({ color });
function withHull(mesh: THREE.Mesh, k = 1.08): THREE.Mesh {
  const hull = new THREE.Mesh(mesh.geometry, outline);
  hull.scale.setScalar(k);
  mesh.add(hull);
  return mesh;
}

/** Bezugsgröße für Umrisslinien: Bildpunkte je Modelleinheit, bei der die Linien abgestimmt sind. */
export const OUTLINE_REF_PX = 42;

interface Member {
  obj: THREE.Object3D;
  /** feste Lage in der Gruppe */
  ox: number;
  oz: number;
  yaw: number;
  phase: number;
}
interface NodeView {
  node: TerrainNode;
  obj: THREE.Object3D;
  members: Member[];
  phase: number;
  /** Einsammeln läuft (Startzeit in s), sonst null. */
  collecting: number | null;
}

export class TerrainView {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  private renderer: THREE.WebGLRenderer;
  private world = new THREE.Group();
  private nodes: NodeView[] = [];
  private ship: THREE.Group;
  private bufSize = new THREE.Vector2();
  private shipPos = new THREE.Vector2();
  private route: { x: number; z: number }[] = [];
  private arriveAt: TerrainNode | null = null;
  private map: ArealMap | null = null;
  private raycaster = new THREE.Raycaster();
  private marker: THREE.Mesh;
  private beam: THREE.Mesh;
  private laser: THREE.Mesh;
  private camZ = 0;
  private time = 0;
  /** Am Ende einer Route (Knoten = Rudel, vor dem das Schiff stehen bleibt). */
  onArrive: ((n: TerrainNode | null) => void) | null = null;
  /** Ressource wurde eingesammelt (Traktorstrahl / Bergbaulaser). */
  onCollect: ((n: TerrainNode) => void) | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.scene.background = new THREE.Color(0x9fc4e0);
    this.scene.fog = new THREE.Fog(0x9fc4e0, 45, 95);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x445544, 1.3));
    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(-10, 20, 8);
    this.scene.add(sun);
    this.scene.add(this.world);
    this.ship = this.buildShip();
    this.scene.add(this.ship);
    this.marker = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.7, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    this.marker.rotation.x = -Math.PI / 2;
    this.marker.visible = false;
    this.scene.add(this.marker);
    // Traktorstrahl (Kegel, hell) und Bergbaulaser (dünn, warm)
    const beamGeo = new THREE.CylinderGeometry(0.15, 0.7, 1, 10, 1, true);
    beamGeo.translate(0, -0.5, 0);
    this.beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: hex('shield'), transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }));
    this.beam.visible = false;
    this.scene.add(this.beam);
    const laserGeo = new THREE.CylinderGeometry(0.05, 0.05, 1, 6);
    laserGeo.translate(0, -0.5, 0);
    this.laser = new THREE.Mesh(laserGeo, new THREE.MeshBasicMaterial({ color: hex('element-fire') }));
    this.laser.visible = false;
    this.scene.add(this.laser);
    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  private buildShip(): THREE.Group {
    const g = new THREE.Group();
    const hull = withHull(new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.0, 6), toon(hex('frame-balanced'))));
    hull.rotation.x = -Math.PI / 2;
    g.add(hull);
    for (const s of [-1, 1]) {
      const wing = withHull(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.7), toon(hex('team-player'))));
      wing.position.set(s * 0.85, -0.1, 0.3);
      g.add(wing);
    }
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.2, 8), new THREE.MeshBasicMaterial({ color: hex('shield') }));
    glow.rotation.x = Math.PI / 2;
    glow.position.z = 1.0;
    g.add(glow);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.1, 16), new THREE.MeshBasicMaterial({ color: hex('ink'), transparent: true, opacity: 0.22 }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.name = 'shadow';
    this.scene.add(shadow);
    g.userData.shadow = shadow;
    return g;
  }

  resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  height(x: number, z: number): number {
    return this.map ? terrainHeight(this.map.seed, x, z) : 0;
  }

  setMap(map: ArealMap, hidden: Set<string>, ship: { x: number; z: number }): void {
    this.world.clear();
    this.nodes = [];
    this.map = map;
    this.buildGround(map);
    this.buildBarriers(map);
    for (const n of map.nodes) {
      if (hidden.has(n.id)) continue;
      this.nodes.push(this.buildNode(n));
    }
    this.shipPos.set(ship.x, ship.z);
    this.camZ = ship.z;
    this.route = [];
    this.arriveAt = null;
    this.marker.visible = false;
  }

  removeNode(id: string): void {
    const i = this.nodes.findIndex((v) => v.node.id === id);
    if (i < 0) return;
    this.world.remove(this.nodes[i]!.obj);
    this.nodes.splice(i, 1);
  }

  get shipXZ(): { x: number; z: number } {
    return { x: this.shipPos.x, z: this.shipPos.y };
  }

  get flying(): boolean {
    return this.route.length > 0;
  }

  private buildGround(map: ArealMap): void {
    const nx = 40;
    const nz = 64;
    const geo = new THREE.PlaneGeometry(TERRAIN_W + 20, TERRAIN_H + 20, nx, nz).toNonIndexed();
    geo.rotateX(-Math.PI / 2);
    geo.translate(TERRAIN_W / 2, 0, TERRAIN_H / 2);
    const pos = geo.attributes.position!;
    const colors: number[] = [];
    const [lo, mid, hi] = PALETTE[map.def.terrain].map((c) => new THREE.Color(c));
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const inside = x >= 0 && x <= TERRAIN_W && z >= 0 && z <= TERRAIN_H;
      const h = inside ? terrainHeight(map.seed, x, z) : 3 + terrainHeight(map.seed, x, z);
      pos.setY(i, h);
    }
    // Farbe je Dreieck nach mittlerer Höhe (Flat Shading, keine Texturen)
    for (let i = 0; i < pos.count; i += 3) {
      const h = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
      const c = h < 0.8 ? lo! : h < 1.6 ? mid! : hi!;
      for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true }));
    mesh.name = 'ground';
    this.world.add(mesh);
  }

  /** Bergkämme als Felsreihen (instanziert, mit Umriss), Flüsse als Wasserband. */
  private buildBarriers(map: ArealMap): void {
    const rocks: { x: number; z: number; r: number; h: number; yaw: number }[] = [];
    let k = 0;
    const jitter = () => {
      k = (k * 1103515245 + 12345 + map.seed) >>> 0;
      return (k % 1000) / 1000;
    };
    for (const b of map.barriers) {
      if (b.kind === 'ridge') {
        for (let i = 0; i + 1 < b.pts.length; i++) {
          const p = b.pts[i]!;
          const q = b.pts[i + 1]!;
          const len = Math.hypot(q.x - p.x, q.z - p.z);
          const n = Math.max(1, Math.round(len / 0.9));
          for (let j = 0; j < n; j++) {
            const t = j / n;
            rocks.push({ x: p.x + (q.x - p.x) * t + (jitter() - 0.5) * 0.6, z: p.z + (q.z - p.z) * t + (jitter() - 0.5) * 0.6, r: b.w * (0.5 + jitter() * 0.25), h: 2.5 + jitter() * 3, yaw: jitter() * 6 });
          }
        }
      } else {
        // Wasserband entlang des Linienzugs
        const verts: number[] = [];
        for (let i = 0; i + 1 < b.pts.length; i++) {
          const p = b.pts[i]!;
          const q = b.pts[i + 1]!;
          const dx = q.x - p.x;
          const dz = q.z - p.z;
          const l = Math.hypot(dx, dz) || 1;
          const nx = (-dz / l) * (b.w / 2);
          const nz = (dx / l) * (b.w / 2);
          const yp = this.height(p.x, p.z) + 0.08;
          const yq = this.height(q.x, q.z) + 0.08;
          verts.push(p.x + nx, yp, p.z + nz, p.x - nx, yp, p.z - nz, q.x + nx, yq, q.z + nz);
          verts.push(p.x - nx, yp, p.z - nz, q.x - nx, yq, q.z - nz, q.x + nx, yq, q.z + nz);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
        geo.computeVertexNormals();
        this.world.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: WATER, side: THREE.DoubleSide })));
        // Uferkanten
        for (const side of [-1, 1]) {
          const pts = b.pts.map((p, i) => {
            const q = b.pts[Math.min(i + 1, b.pts.length - 1)]!;
            const o = b.pts[Math.max(i - 1, 0)]!;
            const dx = q.x - o.x;
            const dz = q.z - o.z;
            const l = Math.hypot(dx, dz) || 1;
            const x = p.x + (-dz / l) * (b.w / 2) * side;
            const z = p.z + (dx / l) * (b.w / 2) * side;
            return new THREE.Vector3(x, this.height(x, z) + 0.12, z);
          });
          this.world.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, 0.09, 4, false), new THREE.MeshToonMaterial({ color: 0xd9cfa8 })));
        }
      }
    }
    if (!rocks.length) return;
    const geo = new THREE.DodecahedronGeometry(1, 0);
    geo.translate(0, 0.35, 0);
    const body = new THREE.InstancedMesh(geo, new THREE.MeshToonMaterial({ color: ROCK[map.def.terrain] }), rocks.length);
    const hull = new THREE.InstancedMesh(geo, outline, rocks.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    rocks.forEach((r, i) => {
      const y = this.height(r.x, r.z) - 0.4;
      q.setFromEuler(e.set(0, r.yaw, 0));
      m.compose(new THREE.Vector3(r.x, y, r.z), q, new THREE.Vector3(r.r, r.h, r.r));
      body.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(r.x, y, r.z), q, new THREE.Vector3(r.r * 1.06, r.h * 1.03, r.r * 1.06));
      hull.setMatrixAt(i, m);
    });
    this.world.add(body, hull);
  }

  private buildNode(n: TerrainNode): NodeView {
    const g = new THREE.Group();
    g.position.set(n.x, this.height(n.x, n.z), n.z);
    const members: Member[] = [];
    if (n.kind === 'pack') {
      // Natürliche Gruppe: Wächter stehen Schulter an Schulter quer zum Weg, umherstreifende Rudel lose verteilt
      const cnt = n.members.length;
      n.members.forEach((m, i) => {
        const def = arcById(m.arcId);
        const model = buildStaticArc(ARC_MODELS[def.id]!, m.frame, new THREE.Color(hex('team-enemy')));
        let ox: number;
        let oz: number;
        if (n.role === 'roam') {
          const a = i * 2.39996; // goldener Winkel: lose, aber ohne Muster
          const r = 0.6 + Math.sqrt(i) * 0.75;
          ox = Math.cos(a) * r;
          oz = Math.sin(a) * r;
        } else {
          const lateral = (i - (cnt - 1) / 2) * 1.25;
          const depth = (i % 2) * 0.7;
          ox = Math.cos(n.heading) * lateral + Math.sin(n.heading) * -depth;
          oz = -Math.sin(n.heading) * lateral + Math.cos(n.heading) * -depth;
        }
        const yaw = n.role === 'roam' ? ((i * 1.7 + n.x) % (Math.PI * 2)) : n.heading + ((i * 0.37) % 0.5) - 0.25;
        model.scale.setScalar(n.alpha ? 1.35 : 1.1);
        model.position.set(ox, 0, oz);
        model.rotation.y = yaw;
        g.add(model);
        members.push({ obj: model, ox, oz, yaw, phase: i * 1.3 + n.z });
      });
      if (n.alpha) {
        const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 6, 6), new THREE.MeshBasicMaterial({ color: hex('team-enemy'), transparent: true, opacity: 0.6 }));
        beacon.position.y = 3;
        g.add(beacon);
      }
    } else if (n.kind === 'scrap') {
      for (let i = 0; i < 5; i++) {
        const b = withHull(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.5), toon(i % 2 ? 0x7a6a58 : 0x5c6670)));
        b.position.set((i % 3) * 0.45 - 0.45, 0.2 + Math.floor(i / 3) * 0.4, (i % 2) * 0.3);
        b.rotation.y = i * 0.7;
        g.add(b);
      }
    } else if (n.kind === 'ore') {
      for (let i = 0; i < 4; i++) {
        const c = withHull(new THREE.Mesh(new THREE.OctahedronGeometry(0.45 + (i % 2) * 0.2), toon(0x6fb7e8)));
        c.position.set(Math.cos(i * 1.7) * 0.6, 0.45, Math.sin(i * 1.7) * 0.6);
        c.scale.y = 1.6;
        g.add(c);
      }
    } else {
      const big = n.tier === 'large';
      const crate = withHull(new THREE.Mesh(new THREE.BoxGeometry(big ? 1.4 : 1, big ? 1 : 0.8, big ? 1.1 : 0.8), toon(hex('boost'))));
      crate.position.y = big ? 0.5 : 0.4;
      g.add(crate);
      const band = new THREE.Mesh(new THREE.BoxGeometry(big ? 1.44 : 1.04, 0.14, big ? 1.14 : 0.84), toon(hex('model-frame')));
      band.position.y = big ? 0.5 : 0.4;
      g.add(band);
    }
    this.world.add(g);
    return { node: n, obj: g, members, phase: n.x * 0.37 + n.z * 0.11, collecting: null };
  }

  /** Antippen: Bodenpunkt unter dem Finger, dazu ein Knoten in der Nähe (Rudel bevorzugt). */
  pick(clientX: number, clientY: number): { x: number; z: number; node: TerrainNode | null } | null {
    const ndc = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const ground = this.world.getObjectByName('ground');
    if (!ground) return null;
    const hit = this.raycaster.intersectObject(ground, false)[0];
    if (!hit) return null;
    let node: TerrainNode | null = null;
    let best = Infinity;
    for (const v of this.nodes) {
      const d = Math.hypot(v.node.x - hit.point.x, v.node.z - hit.point.z);
      const r = v.node.kind === 'pack' ? 3 : 2;
      if (d < r && d < best) {
        best = d;
        node = v.node;
      }
    }
    return { x: hit.point.x, z: hit.point.z, node };
  }

  /** Route abfliegen (erster Punkt = aktuelle Position). Am Ende onArrive(arriveAt). */
  flyRoute(pts: { x: number; z: number }[], arriveAt: TerrainNode | null): void {
    this.route = pts.slice(1);
    this.arriveAt = arriveAt;
    const end = pts[pts.length - 1]!;
    this.marker.visible = this.route.length > 0;
    this.marker.position.set(end.x, this.height(end.x, end.z) + 0.25, end.z);
    if (!this.route.length) this.onArrive?.(arriveAt);
  }

  stop(): void {
    this.route = [];
    this.marker.visible = false;
  }

  render(dtMs: number, wallMs: number): void {
    const dt = dtMs / 1000;
    this.time += dt;
    // Schiff fliegt die Route ab
    if (this.route.length) {
      const t = this.route[0]!;
      const dx = t.x - this.shipPos.x;
      const dz = t.z - this.shipPos.y;
      const d = Math.hypot(dx, dz);
      const stepLen = Math.min(d, 9 * dt);
      if (d > 0.01) {
        this.shipPos.x += (dx / d) * stepLen;
        this.shipPos.y += (dz / d) * stepLen;
        this.ship.rotation.y = Math.atan2(-dx, -dz);
      }
      if (d - stepLen < 0.05) {
        this.route.shift();
        if (!this.route.length) {
          this.marker.visible = false;
          const n = this.arriveAt;
          this.arriveAt = null;
          this.onArrive?.(n);
        }
      }
    }
    const gx = this.shipPos.x;
    const gz = this.shipPos.y;
    const gy = this.height(gx, gz);
    const shipY = gy + 3 + Math.sin(wallMs / 500) * 0.15;
    this.ship.position.set(gx, shipY, gz);
    const shadow = this.ship.userData.shadow as THREE.Mesh;
    shadow.position.set(gx, gy + 0.05, gz);
    // Traktorstrahl / Bergbaulaser: Ressourcen in Reichweite einsammeln
    this.beam.visible = false;
    this.laser.visible = false;
    for (const v of [...this.nodes]) {
      const n = v.node;
      if (n.kind === 'pack') continue;
      const d = Math.hypot(n.x - gx, n.z - gz);
      if (v.collecting === null && d <= COLLECT_RANGE) v.collecting = this.time;
      if (v.collecting === null) continue;
      const k = Math.min(1, (this.time - v.collecting) / 0.9);
      const top = new THREE.Vector3(gx, shipY - 0.3, gz);
      if (n.kind === 'ore') {
        // Bergbaulaser: Erz schrumpft an Ort und Stelle
        v.obj.scale.setScalar(Math.max(0.05, 1 - k));
        this.aim(this.laser, top, v.obj.position.clone().setY(v.obj.position.y + 0.5));
      } else {
        // Traktorstrahl: Fund schwebt zum Schiff
        const base = new THREE.Vector3(n.x, this.height(n.x, n.z), n.z);
        v.obj.position.lerpVectors(base, top, k * k);
        v.obj.scale.setScalar(Math.max(0.1, 1 - k * 0.8));
        this.aim(this.beam, top, base);
      }
      if (k >= 1) {
        this.removeNode(n.id);
        this.onCollect?.(n);
      }
    }
    // Rudel: stehen und schauen sich um; umherstreifende Rudel ziehen langsam ein Stück hin und her
    for (const v of this.nodes) {
      const n = v.node;
      if (n.kind !== 'pack') continue;
      if (n.role === 'roam') {
        const t = this.time * 0.18 + v.phase;
        const wx = Math.sin(t) * 1.2;
        const wz = Math.sin(t * 0.7 + 1) * 0.8;
        const vx = Math.cos(t) * 1.2 * 0.18;
        const vz = Math.cos(t * 0.7 + 1) * 0.8 * 0.7 * 0.18;
        v.obj.position.set(n.x + wx, this.height(n.x + wx, n.z + wz), n.z + wz);
        const walkYaw = Math.atan2(vx, vz);
        for (const m of v.members) {
          const look = Math.sin(this.time * 0.6 + m.phase) * 0.35;
          m.obj.rotation.y = walkYaw + look;
          m.obj.position.set(m.ox, Math.abs(Math.sin(this.time * 3 + m.phase)) * 0.05, m.oz);
        }
      } else {
        for (const m of v.members) m.obj.rotation.y = m.yaw + Math.sin(this.time * 0.4 + m.phase) * 0.3;
      }
    }
    // Kamera folgt dem Schiff (Hochformat, schräg von hinten oben)
    this.camZ += (gz - this.camZ) * Math.min(1, dt * 3);
    const fit = Math.max(1, 0.6 / this.camera.aspect);
    const cx = TERRAIN_W / 2 + (gx - TERRAIN_W / 2) * 0.5;
    this.camera.position.set(cx, 34 * fit, this.camZ + 16 * fit);
    this.camera.lookAt(cx, 0, this.camZ - 6);
    this.renderer.getDrawingBufferSize(this.bufSize);
    U.uRes.value.copy(this.bufSize); // Umriss- und Linienbreite der ARC-Modelle in Bildpunkten
    // Umriss mit der Bildgröße der Modelle skalieren (sonst laufen kleine Modelle schwarz zu)
    const distCam = Math.hypot(34 * fit, 22 * fit);
    const pxPerUnit = window.innerHeight / (2 * distCam * Math.tan((this.camera.fov * Math.PI) / 360));
    const k = Math.min(1, Math.max(0.3, (pxPerUnit * 1.1) / OUTLINE_REF_PX));
    outlineMat.uniforms.uW.value = 1.3 * k * this.renderer.getPixelRatio();
    this.renderer.render(this.scene, this.camera);
  }

  /** Strahl (Zylinder mit Ursprung oben) von a nach b ausrichten. */
  private aim(mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3): void {
    const d = b.clone().sub(a);
    mesh.visible = true;
    mesh.position.copy(a);
    mesh.scale.set(1, d.length(), 1);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
  }
}
