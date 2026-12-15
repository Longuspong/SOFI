// Deck des Frachters in 3D (Tutorial, src/meta/freighter.ts): Räume und Gänge von oben ohne Decke,
// Wände mit Durchgängen, Absperrstreifen an den Übergängen, Frachtkisten, Säulen, Reaktor im Kernsektor
// und die Andockklammern des Kiel. Nur Darstellung; gleiche Schnittstelle wie die Insel (ArealModel),
// damit terrain-view beide gleich behandelt. Low-Poly, Flat Shading, keine Texturen.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hex } from '../design/palette';
import { inDeck, type DeckGate, type DeckPlan } from '../meta/freighter';
import type { ArealModel } from './areal3d/areal.js';

/* Deck-Töne Frachter (Vorschlag, noch keine Tokens): Fabrikstahl wie die F10-ARCs, Absperrband schwarz-gelb */
export const DECK_COL = {
  floor: 0x9aa3ae,
  corridor: 0x858f9b,
  seam: 0x6f7884,
  wall: 0x56606d,
  wallTop: 0xc9d1dc,
  crate: 0xb78a3e,
  crateBand: 0x5a4a32,
  pillar: 0x6c7683,
  reactor: 0x47505c,
  clamp: 0x737d8a,
  space: 0x161d2a,
};
/** Höhe der Wände (Welt-Einheiten, PH): niedrig genug, dass die Kamera schräg darüber in die Räume sieht. */
const WALL_H = 2.2;
const WALL_T = 0.8;

const toon = (c: number) => new THREE.MeshToonMaterial({ color: c });
function boxAt(w: number, h: number, d: number, x: number, y: number, z: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
}
/** Mehrere Teile mit derselben Farbe zu einem Mesh zusammenfassen (wenige Zeichenaufrufe). */
function merged(parts: THREE.BufferGeometry[], color: number | THREE.Material): THREE.Mesh | null {
  if (!parts.length) return null;
  const g = mergeGeometries(parts.map((p) => p.toNonIndexed()));
  for (const p of parts) p.dispose();
  return new THREE.Mesh(g!, typeof color === 'number' ? toon(color) : color);
}

/** Wandstücke entlang der Raumkanten, wo dahinter kein Deck mehr liegt (Durchgänge bleiben offen). */
function wallSegments(P: DeckPlan): { x0: number; z0: number; x1: number; z1: number }[] {
  const out: { x0: number; z0: number; x1: number; z1: number }[] = [];
  const STEP = 0.5;
  for (const r of P.rooms) {
    const edges: [number, number, number, number, number, number][] = [
      // Start, Ende, Richtung nach außen
      [r.x0, r.z0, r.x1, r.z0, 0, -1],
      [r.x0, r.z1, r.x1, r.z1, 0, 1],
      [r.x0, r.z0, r.x0, r.z1, -1, 0],
      [r.x1, r.z0, r.x1, r.z1, 1, 0],
    ];
    for (const [ax, az, bx, bz, nx, nz] of edges) {
      const len = Math.hypot(bx - ax, bz - az);
      const n = Math.round(len / STEP);
      let runStart = -1;
      for (let i = 0; i <= n; i++) {
        const t = Math.min(1, (i + 0.5) / n);
        const px = ax + (bx - ax) * t + nx * 0.3;
        const pz = az + (bz - az) * t + nz * 0.3;
        const open = i < n && !inDeck(P, px, pz);
        if (open && runStart < 0) runStart = i;
        if ((!open || i === n) && runStart >= 0) {
          const t0 = runStart / n;
          const t1 = i / n;
          out.push({ x0: ax + (bx - ax) * t0, z0: az + (bz - az) * t0, x1: ax + (bx - ax) * t1, z1: az + (bz - az) * t1 });
          runStart = -1;
        }
      }
    }
  }
  return out;
}

/** Deck-Modell: wie die Insel, dazu die Schranken (öffnen sich, sobald an der Station davor gewählt ist). */
export interface DeckModel extends ArealModel {
  /** Schranken-Stand übernehmen; eine eben geöffnete Schranke fährt sichtbar hoch. */
  setGates(gates: DeckGate[]): void;
  /** Andockklammern: 1 = geschlossen (Kiel angedockt), 0 = offen. */
  setDock(k: number): void;
  /** Kernleitung gekappt (Schritt 7): Leitungen dunkel, der Reaktorkern flackert rot (Alarm). */
  setCut(on: boolean): void;
}

/**
 * Schranke (Nutzer 15.12.2026): zwei Pfosten mit Signallampe, Schlagbaum im Absperrmuster, darunter ein rotes
 * Sperrfeld. Offen: Baum senkrecht, Feld aus, Lampen grün. k = 0 zu … 1 offen.
 */
function buildGate(g: DeckGate): { obj: THREE.Group; set(k: number): void } {
  const obj = new THREE.Group();
  obj.position.set(0, 0, (g.z0 + g.z1) / 2);
  const half = (g.x1 - g.x0) / 2 - 0.55;
  const cx = (g.x0 + g.x1) / 2;
  const posts = merged([boxAt(0.5, 2.6, 0.5, cx - half, 1.3, 0), boxAt(0.5, 2.6, 0.5, cx + half, 1.3, 0)], DECK_COL.clamp)!;
  const lampMat = new THREE.MeshBasicMaterial({ color: hex('team-enemy') });
  const lamps = merged([boxAt(0.36, 0.36, 0.56, cx - half, 2.75, 0), boxAt(0.36, 0.36, 0.56, cx + half, 2.75, 0)], lampMat)!;
  // Schlagbaum: Drehpunkt am linken Pfosten, Streifen gelb/schwarz
  const boom = new THREE.Group();
  boom.position.set(cx - half, 1.5, 0);
  const len = half * 2;
  const n = 8;
  const yel: THREE.BufferGeometry[] = [];
  const blk: THREE.BufferGeometry[] = [];
  for (let i = 0; i < n; i++) (i % 2 ? blk : yel).push(boxAt(len / n, 0.45, 0.55, (i + 0.5) * (len / n), 0, 0));
  boom.add(merged(yel, hex('faction-f10'))!, merged(blk, hex('ink'))!);
  const fieldMat = new THREE.MeshBasicMaterial({ color: hex('team-enemy'), transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const field = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.5, 1.25), fieldMat);
  field.position.set(cx, 0.68, 0);
  // Leuchtstreifen am Boden unter dem Feld (von oben gut sichtbar)
  const glow = new THREE.Mesh(new THREE.BoxGeometry(len - 0.5, 0.05, 1.1), fieldMat);
  glow.position.set(cx, 0.04, 0);
  obj.add(posts, lamps, boom, field, glow);
  return {
    obj,
    set(k: number) {
      const e = k * k * (3 - 2 * k);
      boom.rotation.z = e * Math.PI * 0.47;
      fieldMat.opacity = 0.55 * (1 - Math.min(1, k * 2.5));
      field.visible = glow.visible = k < 0.4;
      lampMat.color.setHex(hex(k >= 1 ? 'team-player' : 'team-enemy'));
    },
  };
}

export function buildDeck(P: DeckPlan): DeckModel {
  const root = new THREE.Group();
  const ground = new THREE.Group();
  ground.name = 'ground';
  root.add(ground);
  // Böden: Räume hell, Gänge dunkler; Fugen als schmale Streifen
  const floors: THREE.BufferGeometry[] = [];
  const corr: THREE.BufferGeometry[] = [];
  const seams: THREE.BufferGeometry[] = [];
  for (const r of P.rooms) {
    const w = r.x1 - r.x0;
    const d = r.z1 - r.z0;
    (r.corridor ? corr : floors).push(boxAt(w, 0.4, d, (r.x0 + r.x1) / 2, -0.2, (r.z0 + r.z1) / 2));
    if (r.corridor) continue;
    for (let x = r.x0 + 4; x < r.x1 - 1; x += 4) seams.push(boxAt(0.12, 0.02, d, x, 0.01, (r.z0 + r.z1) / 2));
    for (let z = r.z0 + 4; z < r.z1 - 1; z += 4) seams.push(boxAt(w, 0.02, 0.12, (r.x0 + r.x1) / 2, 0.01, z));
  }
  for (const m of [merged(floors, DECK_COL.floor), merged(corr, DECK_COL.corridor)]) if (m) ground.add(m);
  const seamMesh = merged(seams, DECK_COL.seam);
  if (seamMesh) root.add(seamMesh);
  // Absperrstreifen schwarz-gelb an jedem Übergang Raum ↔ Gang (Fraktionszeichen Factory 10)
  const yellow: THREE.BufferGeometry[] = [];
  const black: THREE.BufferGeometry[] = [];
  for (const c of P.rooms.filter((r) => r.corridor)) {
    for (const z of [c.z0, c.z1]) {
      const n = Math.round((c.x1 - c.x0) / 0.9);
      for (let i = 0; i < n; i++) {
        const x = c.x0 + (i + 0.5) * ((c.x1 - c.x0) / n);
        (i % 2 ? black : yellow).push(boxAt((c.x1 - c.x0) / n, 0.04, 0.9, x, 0.02, z));
      }
    }
  }
  for (const m of [merged(yellow, hex('faction-f10')), merged(black, hex('ink'))]) if (m) root.add(m);
  // Wände mit heller Oberkante
  const walls: THREE.BufferGeometry[] = [];
  const tops: THREE.BufferGeometry[] = [];
  for (const s of wallSegments(P)) {
    const len = Math.hypot(s.x1 - s.x0, s.z1 - s.z0);
    if (len < 0.4) continue;
    const horiz = Math.abs(s.z1 - s.z0) < 1e-6;
    const cx = (s.x0 + s.x1) / 2;
    const cz = (s.z0 + s.z1) / 2;
    const [w, d] = horiz ? [len + WALL_T, WALL_T] : [WALL_T, len + WALL_T];
    walls.push(boxAt(w, WALL_H, d, cx, WALL_H / 2, cz));
    tops.push(boxAt(w + 0.05, 0.18, d + 0.05, cx, WALL_H + 0.09, cz));
  }
  for (const m of [merged(walls, DECK_COL.wall), merged(tops, DECK_COL.wallTop)]) if (m) root.add(m);
  // Frachtkisten (gestapelt, mit Spannband) und Säulen
  const crates: THREE.BufferGeometry[] = [];
  const bands: THREE.BufferGeometry[] = [];
  const pillars: THREE.BufferGeometry[] = [];
  for (const o of P.obstacles) {
    const w = o.x1 - o.x0;
    const d = o.z1 - o.z0;
    const cx = (o.x0 + o.x1) / 2;
    const cz = (o.z0 + o.z1) / 2;
    if (o.kind === 'pillar') {
      const g = new THREE.CylinderGeometry(w / 2, w / 2, 3.2, 8);
      g.translate(cx, 1.6, cz);
      pillars.push(g);
      continue;
    }
    // zwei Lagen: unten die ganze Fläche, oben eine kleinere, leicht versetzte Kiste
    crates.push(boxAt(w - 0.2, 1.4, d - 0.2, cx, 0.7, cz));
    bands.push(boxAt(w - 0.1, 0.2, d - 0.1, cx, 0.75, cz));
    crates.push(boxAt(w * 0.55, 1.1, d * 0.6, cx - w * 0.12, 1.95, cz + d * 0.08));
    bands.push(boxAt(w * 0.55 + 0.1, 0.16, d * 0.6 + 0.1, cx - w * 0.12, 1.95, cz + d * 0.08));
  }
  for (const m of [merged(crates, DECK_COL.crate), merged(bands, DECK_COL.crateBand), merged(pillars, DECK_COL.pillar)]) if (m) root.add(m);
  // Reaktor (Kernsektor): Sockel, leuchtender Energiekern, zwei drehende Ringe, Leitungen zu den Säulen
  const reactor = new THREE.Group();
  reactor.position.set(P.reactor.x, 0, P.reactor.z);
  const R = P.reactor.r;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(R, R + 0.4, 1, 10), toon(DECK_COL.reactor));
  base.position.y = 0.5;
  const coreMat = new THREE.MeshBasicMaterial({ color: hex('overshield') });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(R * 0.42), coreMat);
  core.position.y = 3;
  core.scale.y = 1.4;
  core.name = 'reactorCore';
  const rings: THREE.Mesh[] = [];
  for (const tilt of [0.4, -0.8]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.7, 0.12, 6, 28), toon(hex('model-frame')));
    ring.position.y = 3;
    ring.rotation.x = Math.PI / 2 + tilt;
    rings.push(ring);
  }
  reactor.add(base, core, ...rings);
  root.add(reactor);
  const lines: THREE.BufferGeometry[] = [];
  for (const o of P.obstacles.filter((q) => q.kind === 'pillar')) {
    const cx = (o.x0 + o.x1) / 2 - P.reactor.x;
    const cz = (o.z0 + o.z1) / 2 - P.reactor.z;
    const len = Math.hypot(cx, cz) - R;
    const g = new THREE.BoxGeometry(0.35, 0.12, len);
    g.rotateY(Math.atan2(cx, cz));
    const k = (R + len / 2) / Math.hypot(cx, cz);
    g.translate(P.reactor.x + cx * k, 0.06, P.reactor.z + cz * k);
    lines.push(g);
  }
  const lineMat = new THREE.MeshBasicMaterial({ color: hex('shield') });
  const lineMesh = merged(lines, lineMat);
  if (lineMesh) root.add(lineMesh);
  // Andockklammern des Kiel am Ladedeck: je Seite ein Teil, fahren beim Abdocken nach außen (setDock)
  const clampSides = [-1, 1].map((sd) => {
    const parts = [boxAt(1, 1.6, 7, sd * 4.2, 0.8, 0), boxAt(2, 0.8, 1, sd * 3.4, 1.6, -3), boxAt(2, 0.8, 1, sd * 3.4, 1.6, 3)];
    const m = merged(parts, DECK_COL.clamp)!;
    m.position.set(P.entry.x, 0, P.entry.z);
    root.add(m);
    return { m, sd };
  });
  // Schranken vor den Security-Sperren
  const gates = P.gates.map((g) => {
    const v = buildGate(g);
    root.add(v.obj);
    const k = g.open ? 1 : 0;
    v.set(k);
    return { id: g.id, v, k, target: k };
  });
  // Keine Lichtsäule (kein Energiekern zum Holen, F1); Platzhalter für die gemeinsame Schnittstelle
  const pillar = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial());
  pillar.visible = false;
  root.add(pillar);
  let cut = false;
  let tris = 0;
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      const g = o.geometry as THREE.BufferGeometry;
      tris += (g.index ? g.index.count : (g.attributes.position?.count ?? 0)) / 3;
    }
  });
  return {
    root,
    ground,
    height: () => 0,
    pillar,
    tris: Math.round(tris),
    setDock(k: number) {
      for (const c of clampSides) c.m.position.x = P.entry.x + c.sd * (1 - k) * 2.2;
    },
    setCut(on: boolean) {
      cut = on;
      lineMat.color.setHex(on ? 0x2a2f36 : hex('shield'));
    },
    setGates(list: DeckGate[]) {
      for (const g of gates) g.target = list.find((q) => q.id === g.id)?.open ? 1 : 0;
    },
    update(t: number, dt: number) {
      for (const g of gates) {
        if (g.k === g.target) continue;
        g.k = g.target > g.k ? Math.min(g.target, g.k + dt / 1.4) : g.target; // hoch in 1,4 s, zu sofort
        g.v.set(g.k);
      }
      core.rotation.y = t * (cut ? 2.2 : 0.7);
      // gekappt: rotes Flackern statt ruhigem Leuchten
      if (cut) coreMat.color.setHex(0xe0402a).multiplyScalar(Math.sin(t * 17) > 0.2 ? 1 : 0.35);
      else coreMat.color.setHex(hex('overshield')).multiplyScalar(0.85 + 0.15 * Math.sin(t * 3));
      rings[0]!.rotation.z = t * 0.5;
      rings[1]!.rotation.z = -t * 0.35;
    },
  };
}
