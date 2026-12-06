// Terrain eines Areals (game-design 3.1): prozedurales Low-Poly-Gelände, das Schiff fliegt tief darüber.
// Nur Darstellung; Inhalte kommen aus src/meta/world.ts.
import * as THREE from 'three';
import { hex } from '../design/palette';
import { nodePos, TERRAIN_H, TERRAIN_W, terrainHeight, type ArealMap, type TerrainKind, type TerrainNode } from '../meta/world';
import { arcById } from '../data/index';
import { ARC_MODELS, buildStaticArc, outlineMat, U } from './arcs/index.js';

const PALETTE: Record<TerrainKind, [number, number, number]> = {
  meadow: [0x3f6b3a, 0x6f9a4a, 0xb9c27a],
  grove: [0x2c4a33, 0x4f6e3c, 0x8a8f55],
  dunes: [0x9a7a45, 0xc9a35c, 0xf0d48a],
};

const outline = new THREE.MeshBasicMaterial({ color: hex('ink'), side: THREE.BackSide });
const toon = (color: number) => new THREE.MeshToonMaterial({ color });
function withHull(mesh: THREE.Mesh, k = 1.08): THREE.Mesh {
  const hull = new THREE.Mesh(mesh.geometry, outline);
  hull.scale.setScalar(k);
  mesh.add(hull);
  return mesh;
}

interface NodeView {
  node: TerrainNode;
  obj: THREE.Object3D;
  members: THREE.Object3D[];
  phase: number;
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
  private target: { x: number; z: number } | null = null;
  /** Restliche Wegpunkte der Route (nach target). */
  private route: { x: number; z: number }[] = [];
  private targetNode: TerrainNode | null = null;
  private targetId: string | null = null;
  private waypoints = new Map<string, THREE.Mesh>();
  private map: ArealMap | null = null;
  private raycaster = new THREE.Raycaster();
  private marker: THREE.Mesh;
  private camZ = 0;
  onArrive: ((id: string, n: TerrainNode | null) => void) | null = null;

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
    this.buildPaths(map);
    for (const n of map.nodes) {
      if (hidden.has(n.id)) continue;
      this.nodes.push(this.buildNode(n));
    }
    this.shipPos.set(ship.x, ship.z);
    this.camZ = ship.z;
    this.target = null;
    this.route = [];
    this.targetNode = null;
    this.targetId = null;
    this.marker.visible = false;
  }

  /** Pfade zwischen den Wegpunkten und Wegpunkt-Scheiben (Farbe: erreichbar / versperrt / Zone). */
  private buildPaths(map: ArealMap): void {
    this.waypoints.clear();
    const pathMat = new THREE.MeshToonMaterial({ color: 0xf3e6c4 });
    for (const [a, b] of map.edges) {
      const pa = nodePos(map, a);
      const pb = nodePos(map, b);
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const x = pa.x + (pb.x - pa.x) * t;
        const z = pa.z + (pb.z - pa.z) * t;
        pts.push(new THREE.Vector3(x, this.height(x, z) + 0.12, z));
      }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.16, 4, false), pathMat);
      this.world.add(tube);
    }
    const disc = new THREE.CylinderGeometry(1.1, 1.1, 0.12, 6);
    for (const id of ['start', ...map.nodes.map((n) => n.id)]) {
      const p = nodePos(map, id);
      const m = new THREE.Mesh(disc, new THREE.MeshToonMaterial({ color: 0xf3e6c4 }));
      m.position.set(p.x, this.height(p.x, p.z) + 0.1, p.z);
      withHull(m, 1.06);
      this.world.add(m);
      this.waypoints.set(id, m);
    }
  }

  /** Wegpunkte einfärben: erreichbar hell, versperrt dunkel. */
  setReachable(reachable: Set<string>): void {
    for (const [id, m] of this.waypoints) {
      (m.material as THREE.MeshToonMaterial).color.setHex(reachable.has(id) ? 0xf3e6c4 : 0x6b6455);
    }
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

  private buildNode(n: TerrainNode): NodeView {
    const g = new THREE.Group();
    g.position.set(n.x, this.height(n.x, n.z), n.z);
    const members: THREE.Object3D[] = [];
    if (n.kind === 'pack') {
      n.members.forEach((m, i) => {
        const def = arcById(m.arcId);
        const model = buildStaticArc(ARC_MODELS[def.id]!, m.frame, new THREE.Color(hex('team-enemy')));
        const a = (i / n.members.length) * Math.PI * 2;
        model.position.set(Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3);
        model.scale.setScalar(n.alpha ? 1.35 : 1.1);
        g.add(model);
        members.push(model);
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
      const crate = withHull(new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, 0.8), toon(hex('boost'))));
      crate.position.y = 0.4;
      g.add(crate);
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.14, 0.84), toon(hex('model-frame')));
      band.position.y = 0.4;
      g.add(band);
    }
    this.world.add(g);
    return { node: n, obj: g, members, phase: n.x * 0.37 + n.z * 0.11 };
  }

  get nodeIds(): string[] {
    return this.nodes.map((n) => n.node.id);
  }

  /** Antippen: nächster Wegpunkt (ID) unter dem Finger, sonst null. */
  pick(clientX: number, clientY: number): string | null {
    const ndc = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const ground = this.world.getObjectByName('ground');
    if (!ground) return null;
    const hit = this.raycaster.intersectObject(ground, false)[0];
    if (!hit) return null;
    let best: string | null = null;
    let bestD = 3;
    for (const [id, m] of this.waypoints) {
      const d = Math.hypot(m.position.x - hit.point.x, m.position.z - hit.point.z);
      if (d < bestD) {
        bestD = d;
        best = id;
      }
    }
    return best;
  }

  /** Entlang einer Route (Wegpunkt-IDs, erster = aktueller Standort) fliegen; am Ziel onArrive. */
  flyRoute(ids: string[]): void {
    if (!this.map) return;
    const map = this.map;
    const last = ids[ids.length - 1]!;
    const node = this.nodes.find((v) => v.node.id === last)?.node ?? null;
    const pts = ids.slice(1).map((id) => nodePos(map, id));
    if (!pts.length) {
      this.onArrive?.(last, node);
      return;
    }
    // Vor Rudeln und Objekten kurz davor anhalten (nicht mitten hinein)
    if (node) pts[pts.length - 1] = { x: pts[pts.length - 1]!.x, z: pts[pts.length - 1]!.z + 2.2 };
    this.target = pts.shift()!;
    this.route = pts;
    this.targetNode = node;
    this.targetId = last;
    const end = pts.length ? pts[pts.length - 1]! : this.target;
    this.marker.visible = true;
    this.marker.position.set(end.x, this.height(end.x, end.z) + 0.25, end.z);
  }

  get flying(): boolean {
    return this.target !== null;
  }

  render(dtMs: number, wallMs: number): void {
    const dt = dtMs / 1000;
    // Schiff fliegt zum Ziel
    if (this.target) {
      const dx = this.target.x - this.shipPos.x;
      const dz = this.target.z - this.shipPos.y;
      const d = Math.hypot(dx, dz);
      const stepLen = Math.min(d, 9 * dt);
      if (d > 0.01) {
        this.shipPos.x += (dx / d) * stepLen;
        this.shipPos.y += (dz / d) * stepLen;
        this.ship.rotation.y = Math.atan2(-dx, -dz);
      }
      if (d - stepLen < 0.05) {
        if (this.route.length) this.target = this.route.shift()!;
        else {
          const n = this.targetNode;
          const id = this.targetId;
          this.target = null;
          this.targetNode = null;
          this.targetId = null;
          this.marker.visible = false;
          if (id && this.onArrive) this.onArrive(id, n);
        }
      }
    }
    const gx = this.shipPos.x;
    const gz = this.shipPos.y;
    const gy = this.height(gx, gz);
    this.ship.position.set(gx, gy + 3 + Math.sin(wallMs / 500) * 0.15, gz);
    const shadow = this.ship.userData.shadow as THREE.Mesh;
    shadow.position.set(gx, gy + 0.05, gz);
    // Rudel streifen umher (nur Show)
    for (const v of this.nodes) {
      v.members.forEach((m, i) => {
        const a = wallMs / 2600 + v.phase + (i / v.members.length) * Math.PI * 2;
        m.position.set(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4);
        m.rotation.y = -a;
      });
    }
    // Kamera folgt dem Schiff (Hochformat, schräg von hinten oben)
    this.camZ += (gz - this.camZ) * Math.min(1, dt * 3);
    const fit = Math.max(1, 0.6 / this.camera.aspect);
    const cx = TERRAIN_W / 2 + (gx - TERRAIN_W / 2) * 0.5;
    this.camera.position.set(cx, 34 * fit, this.camZ + 16 * fit);
    this.camera.lookAt(cx, 0, this.camZ - 6);
    this.renderer.getDrawingBufferSize(this.bufSize);
    U.uRes.value.copy(this.bufSize); // Umriss- und Linienbreite der ARC-Modelle in Bildpunkten
    outlineMat.uniforms.uW.value = 1.3 * this.renderer.getPixelRatio();
    this.renderer.render(this.scene, this.camera);
  }
}
