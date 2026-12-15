// Terrain eines Areals (game-design 3.1): runde, schwebende Insel (Baukasten src/render/areal3d/areal.js),
// das Schiff fliegt frei und tief darüber. Bergringe und der Fluss versperren den Weg; Ressourcen in der Nähe
// holt der Traktorstrahl bzw. der Bergbaulaser. Nur Darstellung; Inhalte und Wegsuche kommen aus src/meta/world.ts.
import * as THREE from 'three';
import { arcModelFor } from './arc-variant';
import { reportRender } from './debug-stats';
import { rendererFor } from './gl';
import { hex } from '../design/palette';
import { APPROACH_SPEED, COLLECT_RANGE, CONTACT, LEASH, SHIP_SPEED, SIGHT, type ArealMap, type PackMember, type TerrainNode } from '../meta/world';
import { buildAreal, type ArealModel } from './areal3d/areal.js';
import { buildDeck, DECK_COL, type DeckModel } from './deck3d';
import { arcById } from '../data/index';
import { droneId } from '../data/drones';
import { ARC_MODELS, buildStaticArc, outlineMat, U } from './arcs/index.js';
import { SHIPS, buildShip, type ShipModel } from './ships/index.js';
import { KIEL_STATE } from './ship-preview';

/** Schwebehöhe des Energiekerns über dem Boden (Welt-Einheiten, PH). */
const ENERGY_CORE_Y = 4;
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
  /** Rudel: Versatz vom Revier-Mittelpunkt, wenn es auf das Schiff zukommt. */
  chaseX: number;
  chaseZ: number;
  /** Rudel hat das Schiff gesehen (0..1, für Warnzeichen und Sichtkreis). */
  alert: number;
  /** Warnzeichen über dem Anführer und Sichtkreis am Boden. */
  sign: THREE.Object3D | null;
  ring: THREE.Mesh | null;
  leaderY: number;
}

/** Größe des Ausrufezeichens über einem Rudel, das das Schiff sieht (15.12.2026, Nutzer: kleiner; vorher 1). */
const SIGN_SCALE = 0.6;

/** Mutterschiff im Terrain: Modell (Kartenstufe) + Seitenring auf dem Boden (game-design 4.2). */
interface ShipView {
  model: ShipModel;
  /** dreht das Modell (Bug zeigt im Modell nach +z) */
  obj: THREE.Group;
  ring: THREE.Group;
}
/** Maßstab der Schiffe im Terrain (Modell-Einheiten → Welt-Einheiten; Kiel damit gut 5 lang, wie in der Insel-Vorschau). */
const SHIP_SCALE = 0.55;
/**
 * Insel im Spiel in voller Detailstufe (0, etwa 150 000 Dreiecke). Bezahlbar, weil sie einmal je Areal gebaut
 * und behalten wird und in Kacheln von ISLAND_TILE Einheiten liegt: gezeichnet wird nur, was im Bild ist
 * (etwa ein Fünftel bis ein Drittel der Insel).
 */
const ISLAND_LOD = 0;
const ISLAND_TILE = 25;
/** Kamera über dem Schiff (Höhe, Abstand nach hinten); für die große Insel höher als im alten Rechteck (34 / 16). */
const CAM_H = 42;
const CAM_BACK = 20;

function shipView(id: string, state?: string): ShipView {
  const model = buildShip(SHIPS[id]!, { lod: 1, state });
  model.root.remove(model.ring);
  const obj = new THREE.Group();
  obj.add(model.root);
  obj.scale.setScalar(SHIP_SCALE);
  const ring = model.ring;
  ring.scale.setScalar(SHIP_SCALE);
  return { model, obj, ring };
}

/** Kulisse (game-design 4.2): Samenschoter kreuzt, Schrottkutter zieht vorbei; keine Wechselwirkung. */
interface Cruiser {
  view: ShipView;
  /** Bahn: Ellipse um (cx, cz), Radien rx/rz, Umlaufzeit in s, Phase, Flughöhe über Grund */
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  period: number;
  phase: number;
  alt: number;
  dir: 1 | -1;
}

export class TerrainView {
  readonly scene = new THREE.Scene();
  // Nahebene weit vorn (wie Arena): genaue Tiefe, sonst scheinen die Kantenlinien des Baukastens durch Felsen und Bäume
  readonly camera = new THREE.PerspectiveCamera(50, 1, 8, 260);
  private world = new THREE.Group();
  private nodes: NodeView[] = [];
  private ship: ShipView;
  private cruisers: Cruiser[] = [];
  /** Gegnerische Mutterschiffe auf der Karte (Schiffskampf): Modelle für die Animation. */
  private shipNodes: ShipView[] = [];
  private bufSize = new THREE.Vector2();
  private shipPos = new THREE.Vector2();
  private route: { x: number; z: number }[] = [];
  private arriveAt: TerrainNode | null = null;
  private map: ArealMap | null = null;
  private island: ArealModel | null = null;
  private islandKey = '';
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
  /** Darf der Fund schon eingesammelt werden? (Energiekern erst nach der Kern-Herausforderung) */
  canCollect: (n: TerrainNode) => boolean = () => true;
  /** Ein Rudel hat das Schiff erreicht → Kampf. */
  onContact: ((n: TerrainNode) => void) | null = null;
  /** Andock-Zustand des Kiel (Frachter): 1 = angedockt, 0 = frei; dockTarget ändert, dock folgt animiert. */
  private dock = 0;
  private dockTarget = 0;
  /** Frachter: Kernleitung gekappt (Schritt 7). */
  private lineCut = false;
  /** Kernleitung kappen: Lampe rot, Leitung dunkel, Reaktor flackert rot. */
  cutCoreLine(): void {
    this.lineCut = true;
    (this.island as DeckModel | null)?.setCut?.(true);
    for (const v of this.nodes) {
      if (v.node.kind !== 'coreLine') continue;
      const lamp = v.obj.getObjectByName('lineLamp') as THREE.Mesh | undefined;
      const cable = v.obj.getObjectByName('lineCable') as THREE.Mesh | undefined;
      (lamp?.material as THREE.MeshBasicMaterial | undefined)?.color.setHex(0xe0402a);
      (cable?.material as THREE.MeshBasicMaterial | undefined)?.color.setHex(0x2a2f36);
      lamp?.scale.setScalar(1.4);
    }
  }
  /** Angedockt setzen (sofort) bzw. abdocken (animiert). */
  setDocked(on: boolean, instant = false): void {
    this.dockTarget = on ? 1 : 0;
    if (instant || on) {
      this.dock = this.dockTarget;
      if (this.map && 'deck' in this.map) (this.island as DeckModel | null)?.setDock(this.dock);
    }
  }
  get docked(): boolean {
    return this.dock > 0;
  }
  /** Angehalten (Menü offen): Rudel bewegen sich nicht auf das Schiff zu. */
  paused = false;
  /** Rudel ignorieren das Schiff bis zu dieser Zeit (s), z. B. beim Abdrehen. */
  private ignoreUntil = new Map<string, number>();
  private camX = 0;
  /** Blickrichtung der Kamera am Boden (Einheitsvektor): vom Einstieg zur Inselmitte, damit das Innere oben im Bild liegt. */
  private camDir = { x: 0, z: -1 };

  constructor(private canvas: HTMLCanvasElement) {
    this.scene.background = new THREE.Color(0x9fc4e0);
    this.scene.fog = new THREE.Fog(0x9fc4e0, 70, 150);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x445544, 1.3));
    const sun = new THREE.DirectionalLight(0xffffff, 1.5);
    sun.position.set(-10, 20, 8);
    this.scene.add(sun);
    this.scene.add(this.world);
    this.ship = shipView('kiel', KIEL_STATE);
    this.scene.add(this.ship.obj, this.ship.ring);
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

  /** Kulissen-Schiffe je Areal (deterministisch aus dem Seed): Samenschoter immer, Schrottkutter in etwa jedem zweiten. */
  private buildCruisers(map: ArealMap): void {
    for (const c of this.cruisers) this.scene.remove(c.view.obj, c.view.ring);
    this.cruisers = [];
    if ('deck' in map) return; // im Frachter keine Kulisse draußen
    const add = (id: string, k: number, dir: 1 | -1) => {
      const view = shipView(id);
      this.scene.add(view.obj, view.ring);
      const r = (map.seed >>> (k * 3)) & 7;
      const R = map.plan.RAD;
      this.cruisers.push({ view, cx: 0, cz: 0, rx: R * (0.62 - 0.18 * k), rz: R * (0.5 - 0.12 * k), period: 150 + r * 8, phase: r / 8, alt: 8 + k * 1.5, dir });
    };
    add('samenschoter', 0, 1);
    if (map.seed & 1) add('schrottkutter', 1, -1);
  }

  private updateCruisers(dt: number): void {
    for (const c of this.cruisers) {
      const a = (this.time / c.period + c.phase) * Math.PI * 2 * c.dir;
      const x = c.cx + Math.cos(a) * c.rx;
      const z = c.cz + Math.sin(a) * c.rz;
      const gy = Math.max(0, this.height(x, z));
      c.view.obj.position.set(x, gy + c.alt, z);
      // Flugrichtung = Ableitung der Bahn; Bug (+z) in Flugrichtung
      const vx = -Math.sin(a) * c.rx * c.dir;
      const vz = Math.cos(a) * c.rz * c.dir;
      c.view.obj.rotation.y = Math.atan2(vx, vz);
      c.view.ring.position.set(x, gy + 0.06, z);
      c.view.model.update(this.time, dt);
    }
  }

  resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  height(x: number, z: number): number {
    return this.island ? this.island.height(x, z) : 0;
  }

  setMap(map: ArealMap, hidden: Set<string>, ship: { x: number; z: number }): void {
    // Die Insel bleibt gebaut, solange es dasselbe Areal ist (einmal festlegen, dann nur noch zeichnen)
    const key = `${map.def.id}:${map.seed}`;
    if (this.island) this.world.remove(this.island.root);
    if (this.island && this.islandKey !== key) {
      this.island.root.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      this.island = null;
    }
    this.world.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) o.geometry.dispose();
    });
    this.world.clear();
    this.nodes = [];
    this.shipNodes = [];
    this.map = map;
    this.lineCut = false;
    // Frachter: dunkler Raum um das Deck statt Himmel
    const bg = 'deck' in map ? DECK_COL.space : 0x9fc4e0;
    (this.scene.background as THREE.Color).setHex(bg);
    this.scene.fog?.color.setHex(bg);
    this.buildIsland(map, hidden);
    // Frachter: Schranken nach dem Stand der Karte (eben geöffnete fahren hoch), Klammern nach dem Andock-Zustand
    if ('deck' in map) {
      (this.island as DeckModel).setGates(map.deck.gates);
      (this.island as DeckModel).setDock(this.dock);
    } else this.dock = this.dockTarget = 0;
    this.buildCruisers(map);
    for (const n of map.nodes) {
      if (hidden.has(n.id)) continue;
      this.nodes.push(this.buildNode(n));
    }
    this.shipPos.set(ship.x, ship.z);
    this.camZ = ship.z;
    this.camX = ship.x;
    const dl = Math.hypot(map.start.x, map.start.z) || 1;
    this.camDir = { x: -map.start.x / dl, z: -map.start.z / dl };
    this.ship.obj.rotation.y = Math.atan2(this.camDir.x, this.camDir.z); // Bug zur Inselmitte
    this.ignoreUntil.clear();
    this.route = [];
    this.arriveAt = null;
    this.marker.visible = false;
  }

  removeNode(id: string): void {
    const i = this.nodes.findIndex((v) => v.node.id === id);
    if (i < 0) return;
    const v = this.nodes[i]!;
    this.world.remove(v.obj);
    if (v.ring) this.world.remove(v.ring);
    // Energiekern geholt: Lichtsäule aus
    if (v.node.kind === 'energyCore' && this.island) this.island.pillar.visible = false;
    this.nodes.splice(i, 1);
  }

  get shipXZ(): { x: number; z: number } {
    return { x: this.shipPos.x, z: this.shipPos.y };
  }

  get flying(): boolean {
    return this.route.length > 0;
  }

  /** Insel aus dem Plan (ohne Rudel und Funde: die sind eigene Knoten); freie Plätze als gestrichelte Kreise. */
  private buildIsland(map: ArealMap, hidden: Set<string>): void {
    // Lichtsäule über dem Energiekern, bis er geholt ist
    const core = map.nodes.find((n) => n.kind === 'energyCore');
    if (this.island) {
      this.island.pillar.visible = !!core && !hidden.has(core.id);
      this.world.add(this.island.root);
      return;
    }
    const t0 = performance.now();
    const island = 'deck' in map ? buildDeck(map.deck) : buildAreal(
      { ...map.plan, packs: [], finds: [], slots: map.nodes.filter((n) => n.slot), corePos: core ? { x: core.x, z: core.z } : undefined },
      { lod: ISLAND_LOD, tile: ISLAND_TILE, content: false, ship: false, clear: [...map.nodes, map.start] },
    );
    this.islandKey = `${map.def.id}:${map.seed}`;
    if (import.meta.env.DEV) console.info(`Insel gebaut: ${island.tris} Dreiecke in ${Math.round(performance.now() - t0)} ms`);
    island.ground.name = 'ground';
    island.pillar.visible = !!core && !hidden.has(core.id);
    this.island = island;
    this.world.add(island.root);
  }

  /** Warnzeichen: Ausrufezeichen in Gegnerfarbe mit Umriss (Größe SIGN_SCALE). */
  private buildSign(): THREE.Object3D {
    const g = new THREE.Group();
    const mat = toon(hex('team-enemy'));
    const bar = withHull(new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.9, 0.6), mat), 1.12);
    bar.position.y = 1.45;
    const dot = withHull(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), mat), 1.12);
    dot.position.y = 0;
    g.add(bar, dot);
    return g;
  }

  private buildNode(n: TerrainNode): NodeView {
    const g = new THREE.Group();
    let sign: THREE.Object3D | null = null;
    let ring: THREE.Mesh | null = null;
    let lY = 0;
    g.position.set(n.x, this.height(n.x, n.z), n.z);
    const members: Member[] = [];
    if (n.kind === 'pack' && n.ship) {
      // Gegnerisches Mutterschiff (Schiffskampf, 14.12.2026): schwebt über dem Boden, dreht sich zum Schiff
      const sv = shipView(n.ship);
      const yaw = n.heading;
      const holder = new THREE.Group();
      const alt = 3.2;
      sv.obj.position.y = alt - (SHIPS[n.ship]!.hover ?? 1.4) * SHIP_SCALE;
      holder.add(sv.obj);
      holder.rotation.y = yaw;
      g.add(holder);
      members.push({ obj: holder, ox: 0, oz: 0, yaw, phase: n.z });
      this.shipNodes.push(sv);
      sign = this.buildSign();
      sign.position.y = alt + 2.4;
      sign.visible = false;
      g.add(sign);
      ring = new THREE.Mesh(new THREE.RingGeometry(SIGHT - 0.18, SIGHT, 56), new THREE.MeshBasicMaterial({ color: hex('team-enemy'), transparent: true, opacity: 0, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(n.x, this.height(n.x, n.z) + 0.15, n.z);
      this.world.add(ring);
      lY = alt + 1.8;
    } else if (n.kind === 'pack') {
      // Natürliche Gruppe: Wächter stehen Schulter an Schulter quer zum Weg, umherstreifende Rudel lose verteilt
      // ARCs zuerst, dann ihre Drohnen (kleiner, Fraktion des begleiteten ARCs)
      // Exemplar-Fraktion (z. B. F10-ARC in Solaris-Optik, 14.12.2026); Drohnen in der Fraktion ihres ARCs
      const facOf = (m: PackMember | undefined) => (m ? (m.faction ?? arcById(m.arcId).faction) : undefined);
      const ids = [
        ...n.members.map((m) => m.arcId),
        // Security-Drohnen des Frachters begleiten keinen ARC: Factory 10
        ...n.drones.map((d) => droneId(d.kind, facOf(n.members[d.lead] ?? n.members[0]) ?? 'factory10')),
      ];
      const facs = [...n.members.map((m) => m.faction), ...n.drones.map(() => undefined)];
      const arcCount = n.members.length;
      const cnt = ids.length;
      // Anführer (erstes Mitglied) steht bei Wächtern in der Mitte der Reihe
      const lead = n.role === 'roam' ? 0 : Math.floor((cnt - 1) / 2);
      const order = ids.map((_, i) => i);
      order.splice(0, 1);
      order.splice(lead, 0, 0);
      let leaderY = 2;
      order.forEach((mi, i) => {
        const model = buildStaticArc(arcModelFor(ids[mi]!, facs[mi])!, 'balanced', new THREE.Color(hex('team-enemy')));
        // Starre Modelle: auch die Kantenlinien außerhalb des Bildes ausblenden (sonst zeichnet jedes Rudel immer mit)
        model.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.geometry.computeBoundingSphere();
            o.frustumCulled = true;
          }
        });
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
        // Anführer-ARC auf der Karte deutlich größer (Lesbarkeit); die übrigen etwas kleiner
        const isLeader = mi === 0 && arcCount > 0;
        // Security-Drohnen (Frachter) ohne ARC: so groß wie sonst ein ARC im Rudel, damit die Sperre lesbar ist
        const sc = isLeader ? (n.alpha ? 2.6 : 2.2) : mi < arcCount ? (n.alpha ? 1.6 : 1.4) : arcCount === 0 ? 1.4 : n.alpha ? 0.8 : 0.65;
        model.scale.setScalar(sc);
        if (isLeader) leaderY = 2.2 * sc;
        model.position.set(ox, 0, oz);
        model.rotation.y = yaw;
        g.add(model);
        members.push({ obj: model, ox, oz, yaw, phase: i * 1.3 + n.z });
      });
      sign = this.buildSign();
      sign.position.y = leaderY + 0.6;
      sign.visible = false;
      g.add(sign);
      // Sichtkreis am Boden (um den Revier-Mittelpunkt, nicht um das wandernde Rudel)
      ring = new THREE.Mesh(new THREE.RingGeometry(SIGHT - 0.18, SIGHT, 56), new THREE.MeshBasicMaterial({ color: hex('team-enemy'), transparent: true, opacity: 0, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(n.x, this.height(n.x, n.z) + 0.15, n.z);
      this.world.add(ring);
      lY = leaderY;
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
    } else if (n.kind === 'energyCore') {
      // Energiekern: schwebender, leuchtender Kristall über dem Kernstück mit zwei Ringen
      const core = new THREE.Group();
      core.position.y = ENERGY_CORE_Y;
      const gem = withHull(new THREE.Mesh(new THREE.OctahedronGeometry(0.9), new THREE.MeshBasicMaterial({ color: hex('overshield') })), 1.1);
      gem.scale.y = 1.5;
      core.add(gem);
      for (const tilt of [0.5, -0.9]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.08, 6, 24), toon(hex('model-frame')));
        ring.rotation.x = Math.PI / 2 + tilt;
        core.add(ring);
      }
      core.name = 'energyCore';
      g.add(core);
    } else if (n.kind === 'conduit') {
      // Konsole des Kern-Rätsels (Leitungs-Rätsel, 15.12.2026): sechseckiger Sockel mit leuchtendem Sechseck-Feld
      const base = withHull(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.8, 0.7, 6), toon(hex('model-frame'))));
      base.position.y = 0.35;
      const col = withHull(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.6, 6), toon(hex('model-frame'))));
      col.position.y = 1.5;
      const panel = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 6), new THREE.MeshBasicMaterial({ color: hex('shield') }));
      panel.position.y = 2.4;
      panel.rotation.x = -0.5;
      panel.name = 'conduitPanel';
      g.add(base, col, panel);
    } else if (n.kind === 'coreLine') {
      // Kernleitung (Tutorial Schritt 7): Verteilerkasten mit Warnlampe, dicke Leitung zum Reaktor
      const box = withHull(new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 1.2), toon(hex('model-frame'))));
      box.position.y = 1.1;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.3, 1.24), toon(0xe0b020));
      stripe.position.y = 1.7;
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshBasicMaterial({ color: hex('shield') }));
      lamp.position.y = 2.45;
      lamp.name = 'lineLamp';
      g.add(box, stripe, lamp);
      if (this.map && 'deck' in this.map) {
        // Leitung bis an den Reaktorsockel
        const r = this.map.deck.reactor;
        const dx = r.x - n.x;
        const dz = r.z - n.z;
        const len = Math.max(0.5, Math.hypot(dx, dz) - r.r);
        const cable = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, len), new THREE.MeshBasicMaterial({ color: hex('shield') }));
        cable.rotation.y = Math.atan2(dx, dz);
        cable.position.set((dx / Math.hypot(dx, dz)) * (len / 2 + 0.6), 0.2, (dz / Math.hypot(dx, dz)) * (len / 2 + 0.6));
        cable.name = 'lineCable';
        g.add(cable);
      }
    } else if (n.kind === 'station') {
      // Übernahme-Station (Tutorial): Sockel mit zwei Kapseln, in jeder ein ARC der Rolle; Konsole dazwischen
      const base = withHull(new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.5, 2.6), toon(hex('model-frame'))));
      base.position.y = 0.25;
      g.add(base);
      const console = withHull(new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.1, 0.6), toon(hex('model-recess'))));
      console.position.set(0, 1, 0.6);
      g.add(console);
      n.options.forEach((id, i) => {
        const sx = i ? 1.4 : -1.4;
        const taken = n.picked === id;
        const pod = new THREE.Group();
        pod.position.set(sx, 0.5, 0);
        const ring = withHull(new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.35, 12), toon(hex('faction-f10'))));
        ring.position.y = 0.18;
        const cap = withHull(new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.3, 12), toon(hex('model-frame'))));
        cap.position.y = 3.1;
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.6, 12, 1, true), new THREE.MeshBasicMaterial({ color: hex('shield'), transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
        glass.position.y = 1.65;
        const arc = buildStaticArc(arcModelFor(id)!, 'balanced', new THREE.Color(hex('team-player')));
        arc.scale.setScalar(1.15);
        arc.position.y = 0.35;
        arc.rotation.y = Math.PI; // zum Ladedeck, dem ankommenden Schiff entgegen
        if (taken) {
          // übernommen: Kapsel offen (Deckel oben, kein Glas), der ARC ist an Bord des Kiel
          cap.position.y = 3.9;
          pod.add(ring, cap);
        } else {
          pod.add(ring, arc, glass, cap);
          members.push({ obj: arc, ox: 0, oz: 0, yaw: Math.PI, phase: i * 1.7 + n.z });
        }
        g.add(pod);
      });
    } else {
      const big = n.tier === 'large';
      const crate = withHull(new THREE.Mesh(new THREE.BoxGeometry(big ? 1.4 : 1, big ? 1 : 0.8, big ? 1.1 : 0.8), toon(hex('boost'))));
      crate.position.y = big ? 0.5 : 0.4;
      g.add(crate);
      const band = new THREE.Mesh(new THREE.BoxGeometry(big ? 1.44 : 1.04, 0.14, big ? 1.14 : 0.84), toon(hex('model-frame')));
      band.position.y = big ? 0.5 : 0.4;
      g.add(band);
      if (n.locked) {
        // Verschlüsselt (Leitungs-Rätsel im Quadrat): leuchtendes Schloss-Quadrat über der Kiste, bis entschlüsselt
        const lock = new THREE.Group();
        lock.name = 'lock';
        const frame = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.07, 4, 4), new THREE.MeshBasicMaterial({ color: hex('shield') }));
        frame.rotation.z = Math.PI / 4;
        lock.add(frame);
        lock.position.y = (big ? 1 : 0.8) + 0.7;
        g.add(lock);
      }
    }
    this.world.add(g);
    return { node: n, obj: g, members, phase: n.x * 0.37 + n.z * 0.11, collecting: null, chaseX: 0, chaseZ: 0, alert: 0, sign, ring, leaderY: lY };
  }

  /** Antippen: Bodenpunkt unter dem Finger, dazu ein Knoten in der Nähe (Rudel bevorzugt). */
  pick(clientX: number, clientY: number): { x: number; z: number; node: TerrainNode | null } | null {
    const ndc = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const ground = this.world.getObjectByName('ground');
    if (!ground) return null;
    const hit = this.raycaster.intersectObject(ground, true)[0];
    if (!hit) return null;
    let node: TerrainNode | null = null;
    let best = Infinity;
    for (const v of this.nodes) {
      const d = Math.hypot(v.node.x - hit.point.x, v.node.z - hit.point.z);
      const r = v.node.kind === 'pack' || v.node.kind === 'station' || v.node.kind === 'coreLine' ? 3 : 2;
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
    this.arriveAt = null;
    this.marker.visible = false;
  }

  /** Rudel ignoriert das Schiff für eine Weile (Abdrehen nach dem Kontakt). */
  ignore(id: string, seconds: number): void {
    this.ignoreUntil.set(id, this.time + seconds);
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
      const stepLen = Math.min(d, SHIP_SPEED * dt);
      if (d > 0.01) {
        this.shipPos.x += (dx / d) * stepLen;
        this.shipPos.y += (dz / d) * stepLen;
        this.ship.obj.rotation.y = Math.atan2(dx, dz); // Bug (+z) in Flugrichtung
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
    // Frachter: angedockt sitzt der Kiel tief zwischen den Klammern; Abdocken hebt ihn in 1,6 s an (Tutorial Schritt 5)
    if (this.dock !== this.dockTarget) {
      this.dock = this.dockTarget < this.dock ? Math.max(this.dockTarget, this.dock - dtMs / 1600) : this.dockTarget;
      if (this.map && 'deck' in this.map) (this.island as DeckModel | null)?.setDock(this.dock);
    }
    const dk = this.dock * this.dock * (3 - 2 * this.dock);
    const shipY = gy + 3 - dk * 1.9 + Math.sin(wallMs / 500) * 0.15 * (1 - dk);
    this.ship.obj.position.set(gx, shipY - (SHIPS.kiel!.hover ?? 1.4) * SHIP_SCALE, gz);
    this.ship.ring.position.set(gx, gy + 0.06, gz);
    this.ship.model.update(this.time, dtMs / 1000);
    this.updateCruisers(dtMs / 1000);
    for (const sv of this.shipNodes) sv.model.update(this.time, dtMs / 1000);
    this.island?.update(this.time, dtMs / 1000);
    // Traktorstrahl / Bergbaulaser: Ressourcen in Reichweite einsammeln
    this.beam.visible = false;
    this.laser.visible = false;
    for (const v of [...this.nodes]) {
      const n = v.node;
      if (n.kind === 'pack') continue;
      if (n.kind === 'station') {
        // ARCs in den Kapseln schauen sich langsam um (keine Ressource: nichts einsammeln)
        for (const m of v.members) m.obj.rotation.y = m.yaw + Math.sin(this.time * 0.5 + m.phase) * 0.5;
        continue;
      }
      if (n.kind === 'coreLine') {
        // Warnlampe pulsiert; gekappt (cutCoreLine) bleibt sie rot
        const lamp = v.obj.getObjectByName('lineLamp') as THREE.Mesh | undefined;
        if (lamp && !this.lineCut) lamp.scale.setScalar(1 + 0.25 * Math.sin(this.time * 4));
        continue;
      }
      if (n.kind === 'conduit') {
        const pn = v.obj.getObjectByName('conduitPanel');
        if (pn) pn.rotation.y = this.time * 0.6;
        continue;
      }
      if (n.kind === 'cache' && n.locked) {
        const lk = v.obj.getObjectByName('lock');
        if (lk) {
          lk.visible = !this.canCollect(n);
          lk.rotation.y = this.time * 1.2;
        }
      }
      if (n.kind === 'energyCore' && v.collecting === null) {
        // schweben und drehen; noch geschützt: gedämpft
        const c = v.obj.getObjectByName('energyCore');
        if (c) {
          c.position.y = ENERGY_CORE_Y + Math.sin(this.time * 1.6 + v.phase) * 0.3;
          c.rotation.y = this.time * 0.8;
          c.scale.setScalar(this.canCollect(n) ? 1 : 0.8);
        }
      }
      const d = Math.hypot(n.x - gx, n.z - gz);
      if (v.collecting === null && d <= COLLECT_RANGE && this.canCollect(n)) v.collecting = this.time;
      if (v.collecting === null) continue;
      const k = Math.min(1, (this.time - v.collecting) / 0.9);
      const top = new THREE.Vector3(gx, shipY - 0.3, gz);
      if (n.kind === 'ore') {
        // Bergbaulaser: Erz schrumpft an Ort und Stelle
        v.obj.scale.setScalar(Math.max(0.05, 1 - k));
        this.aim(this.laser, top, v.obj.position.clone().setY(v.obj.position.y + 0.5));
      } else {
        // Traktorstrahl: Fund schwebt zum Schiff
        // Energiekern: schwebt schon ENERGY_CORE_Y über seinem Knoten (Kind-Objekt), deshalb die Gruppe um diese Höhe versetzt führen
        const lift = n.kind === 'energyCore' ? ENERGY_CORE_Y : 0;
        const base = new THREE.Vector3(n.x, this.height(n.x, n.z), n.z);
        v.obj.position.lerpVectors(base, top.clone().setY(top.y - lift), k * k);
        v.obj.scale.setScalar(Math.max(0.1, 1 - k * 0.8));
        this.aim(this.beam, top, base.setY(base.y + lift));
      }
      if (k >= 1) {
        this.removeNode(n.id);
        this.onCollect?.(n);
      }
    }
    // Rudel: stehen und schauen sich um; umherstreifende ziehen langsam hin und her.
    // Sichtweite: Ist das Schiff nah genug, erscheint ein Warnzeichen und das Rudel kommt (an der Leine) näher.
    for (const v of [...this.nodes]) {
      const n = v.node;
      if (n.kind !== 'pack') continue;
      const dShip = Math.hypot(gx - n.x, gz - n.z);
      const ignoring = (this.ignoreUntil.get(n.id) ?? 0) > this.time;
      const sees = !this.paused && !ignoring && !n.gated && dShip < SIGHT; // hinter einer geschlossenen Schranke: sieht nichts
      // Ziel des Versatzes: Richtung Schiff, höchstens LEASH vom Revier-Mittelpunkt; sonst zurück
      let tx = 0;
      let tz = 0;
      if (sees) {
        const k = Math.min(LEASH, dShip) / Math.max(0.001, dShip);
        tx = (gx - n.x) * k;
        tz = (gz - n.z) * k;
      }
      if (!this.paused) {
        const dx = tx - v.chaseX;
        const dz = tz - v.chaseZ;
        const d = Math.hypot(dx, dz);
        const stepLen = Math.min(d, APPROACH_SPEED * (sees ? 1 : 0.6) * dt);
        if (d > 0.001) {
          v.chaseX += (dx / d) * stepLen;
          v.chaseZ += (dz / d) * stepLen;
        }
      }
      v.alert += ((sees ? 1 : 0) - v.alert) * Math.min(1, dt * 6);
      const chasing = Math.hypot(v.chaseX, v.chaseZ) > 0.05;
      let px = n.x + v.chaseX;
      let pz = n.z + v.chaseZ;
      let walkYaw: number | null = null;
      if (n.role === 'roam' && !chasing) {
        const t = this.time * 0.18 + v.phase;
        px += Math.sin(t) * 1.2;
        pz += Math.sin(t * 0.7 + 1) * 0.8;
        walkYaw = Math.atan2(Math.cos(t) * 1.2 * 0.18, Math.cos(t * 0.7 + 1) * 0.8 * 0.7 * 0.18);
      }
      v.obj.position.set(px, this.height(px, pz), pz);
      const toShip = Math.atan2(gx - px, gz - pz);
      for (const m of v.members) {
        if (sees || chasing) {
          // aufs Schiff ausgerichtet, beim Laufen leicht wippend
          m.obj.rotation.y = sees ? toShip : Math.atan2(-v.chaseX, -v.chaseZ);
          m.obj.position.set(m.ox, Math.abs(Math.sin(this.time * 6 + m.phase)) * 0.08, m.oz);
        } else if (walkYaw !== null) {
          m.obj.rotation.y = walkYaw + Math.sin(this.time * 0.6 + m.phase) * 0.35;
          m.obj.position.set(m.ox, Math.abs(Math.sin(this.time * 3 + m.phase)) * 0.05, m.oz);
        } else {
          m.obj.rotation.y = m.yaw + Math.sin(this.time * 0.4 + m.phase) * 0.3;
          m.obj.position.set(m.ox, 0, m.oz);
        }
      }
      if (v.sign) {
        v.sign.visible = v.alert > 0.05;
        v.sign.scale.setScalar(SIGN_SCALE * (0.4 + 0.6 * v.alert + (sees ? Math.sin(this.time * 8) * 0.08 : 0)));
        v.sign.position.y = v.leaderY + 0.6 + Math.sin(this.time * 4) * 0.12;
      }
      if (v.ring) {
        // Sichtkreis: schwach sichtbar, wenn das Schiff in die Nähe kommt, kräftig, wenn das Rudel es sieht
        const near = Math.max(0, Math.min(1, (SIGHT + 5 - dShip) / 5));
        const mat = v.ring.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(near * 0.35, v.alert * (0.6 + 0.3 * Math.sin(this.time * 6)));
        v.ring.visible = mat.opacity > 0.01;
      }
      if (sees && !this.paused && Math.hypot(gx - px, gz - pz) < CONTACT) {
        this.stop();
        this.onContact?.(n);
      }
    }
    // Kamera folgt dem Schiff (Hochformat, schräg von hinten oben); die Insel schwebt, am Rand sieht man den Himmel
    this.camZ += (gz - this.camZ) * Math.min(1, dt * 3);
    const fit = Math.max(1, 0.6 / this.camera.aspect);
    this.camX += (gx - this.camX) * Math.min(1, dt * 3);
    const cx = this.camX;
    const { x: fx, z: fz } = this.camDir;
    this.camera.position.set(cx - fx * CAM_BACK * fit, CAM_H * fit, this.camZ - fz * CAM_BACK * fit);
    this.camera.lookAt(cx + fx * 6, 0, this.camZ + fz * 6);
    const renderer = rendererFor(this.canvas, window.innerWidth, window.innerHeight); // gemeinsame Leitung (B7)
    if (!renderer) return; // Grafikkontext fehlt gerade (A4)
    renderer.getDrawingBufferSize(this.bufSize);
    U.uRes.value.copy(this.bufSize); // Umriss- und Linienbreite der ARC-Modelle in Bildpunkten
    // Umriss mit der Bildgröße der Modelle skalieren (sonst laufen kleine Modelle schwarz zu)
    const distCam = Math.hypot(CAM_H * fit, (CAM_BACK + 6) * fit);
    const pxPerUnit = window.innerHeight / (2 * distCam * Math.tan((this.camera.fov * Math.PI) / 360));
    const k = Math.min(1, Math.max(0.3, (pxPerUnit * 1.1) / OUTLINE_REF_PX));
    outlineMat.uniforms.uW.value = 1.3 * k * renderer.getPixelRatio();
    renderer.render(this.scene, this.camera);
    reportRender(renderer, 'Areal');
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
