// Welt des MVP: Sternkarte, Fraktionen, Areale und prozedurale Terrains (game-design 3.1, 10).
// Rein und deterministisch (Seed). Positionen im Terrain in Welt-Einheiten (keine Simulation).
import type { Battleframe, Faction } from '../sim/defs';
import { Rng } from '../sim/rng';
import { arcById } from '../data/index';
import type { GameState } from './state';

export interface FactionInfo {
  id: Faction;
  name: string;
  /** Lage auf der Sternkarte (0..1). */
  x: number;
  y: number;
  playable: boolean;
  note: string;
}

export const FACTIONS: FactionInfo[] = [
  { id: 'factory10', name: 'Factory 10', x: 0.3, y: 0.72, playable: false, note: 'Heimat deiner ARCs. Areale folgen nach dem MVP.' },
  { id: 'solaris', name: 'Solaris', x: 0.68, y: 0.3, playable: true, note: 'Wilde Solaris-Rudel streifen durch die Areale.' },
];

export type TerrainKind = 'meadow' | 'grove' | 'dunes';

/**
 * Zonen eines Areals [ENTWURF]: Rand → Mitte → Tiefe → Kern. Je tiefer, desto frischer die Rudel
 * (weniger Verschleiß), desto größer und desto mehr Beute. Bergkämme trennen die Zonen.
 */
export type Zone = 0 | 1 | 2 | 3;
export const ZONE_NAMES = ['Rand', 'Mitte', 'Tiefe', 'Kern'] as const;
/** Beute-Faktor je Zone (Promille, PH). */
export const ZONE_LOOT_PM = [1000, 1500, 2000, 3000] as const;

export interface ArealDef {
  id: string;
  faction: Faction;
  name: string;
  terrain: TerrainKind;
  /** Das Terrain bestimmt, welche Rudel vorkommen (3.1). */
  pool: string[];
  /**
   * Vorkommen der Rudelgrößen 1–5 (Gewichte) [ENTWURF, 6.12.2026]: jedes Areal hat sein eigenes Profil
   * (z. B. Duell-Areal mit vielen Einzelgängern). Am Rand eher die kleineren, in der Tiefe eher die größeren.
   */
  sizeWeights: [number, number, number, number, number];
  /** Größe des Kern-Rudels. */
  coreSize: number;
  /** Verschleiß wilder Rudel je Zone in % (Kern immer 0). */
  wear: [number, number, number];
}

/** Höchstens so viele ARCs je Seite in einem Kampf [ENTWURF: 5]. */
export const FIGHT_MAX = 5;

export const AREALS: ArealDef[] = [
  {
    id: 'sol-1',
    faction: 'solaris',
    name: 'Lichtung',
    terrain: 'meadow',
    pool: ['sol-tendril', 'sol-chlora', 'sol-bloom', 'sol-flare'],
    sizeWeights: [4, 4, 2, 0, 0],
    coreSize: 3,
    wear: [50, 35, 20],
  },
  {
    id: 'sol-2',
    faction: 'solaris',
    name: 'Wurzelhain',
    terrain: 'grove',
    pool: ['sol-baobab', 'sol-tendril', 'sol-chlora', 'sol-zenith'],
    sizeWeights: [0, 3, 4, 2, 0],
    coreSize: 4,
    wear: [40, 25, 10],
  },
  {
    id: 'sol-3',
    faction: 'solaris',
    name: 'Sonnenfeld',
    terrain: 'dunes',
    pool: ['sol-baobab', 'sol-tendril', 'sol-zenith', 'sol-flare', 'sol-chlora', 'sol-bloom'],
    sizeWeights: [0, 0, 2, 4, 3],
    coreSize: 5,
    wear: [30, 15, 5],
  },
];

/** Rudelgrößen eines Areals für die Anzeige: kleinste, größte und häufigste. */
export function packSizeInfo(def: ArealDef): { min: number; max: number; typical: number } {
  const ws = def.sizeWeights;
  const sizes = ws.map((w, i) => (w > 0 ? i + 1 : 0)).filter(Boolean);
  let typical = 1;
  ws.forEach((w, i) => {
    if (w > ws[typical - 1]!) typical = i + 1;
  });
  return { min: Math.min(...sizes, def.coreSize), max: Math.max(...sizes, def.coreSize), typical };
}

export const arealsOf = (f: Faction): ArealDef[] => AREALS.filter((a) => a.faction === f);

/** Terrain-Größe in Welt-Einheiten (Hochformat: lange Achse = z). */
export const TERRAIN_W = 56;
export const TERRAIN_H = 112;

export interface PackMember {
  arcId: string;
  frame: Battleframe;
}
interface NodeBase {
  id: string;
  x: number;
  z: number;
  zone: Zone;
}
/**
 * Rolle eines Rudels [ENTWURF]: guard = hält einen Pass oder eine Engstelle (versperrt den Weg),
 * roam = streift im offenen Gelände umher (optional), core = Kern-Rudel.
 */
export type PackRole = 'guard' | 'roam' | 'core';
export type TerrainNode = NodeBase &
  (
    | {
        kind: 'pack';
        members: PackMember[];
        /** Verschleiß in % */ wear: number;
        /** Kern-Rudel (Alpha) */ alpha: boolean;
        role: PackRole;
        /** Blickrichtung (Bogenmaß um die Hochachse; 0 = zum Landeplatz). */
        heading: number;
      }
    | { kind: 'scrap'; amount: number }
    | { kind: 'ore'; amount: number }
    | { kind: 'cache'; tier: 'normal' | 'large' }
  );

/** Hindernis im Gelände als Linienzug mit Breite (Bergkamm, Felswand, Fluss). */
export interface Barrier {
  kind: 'ridge' | 'river';
  pts: { x: number; z: number }[];
  w: number;
}

export interface ArealMap {
  def: ArealDef;
  seed: number;
  nodes: TerrainNode[];
  barriers: Barrier[];
  start: { x: number; z: number };
}

export function arealSeed(s: GameState, def: ArealDef): number {
  const run = s.areals[def.id]?.run ?? 0;
  let h = s.seed ^ 0x51ed27;
  for (const ch of def.id) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return (h + Math.imul(run, 0x9e3779b1)) >>> 0;
}

const FRAMES: Battleframe[] = ['heavy', 'balanced', 'assault'];

function sampleSize(rng: Rng, ws: number[]): number {
  const total = ws.reduce((a, b) => a + b, 0);
  let r = rng.int(total);
  for (let i = 0; i < ws.length; i++) {
    r -= ws[i]!;
    if (r < 0) return i + 1;
  }
  return ws.length;
}

/** Rudelgröße aus dem Profil des Areals: Rand = kleinere von zwei Ziehungen, Tiefe = größere, Kern fest. */
export function packSize(rng: Rng, def: ArealDef, zone: Zone): number {
  if (zone === 3) return def.coreSize;
  const a = sampleSize(rng, def.sizeWeights);
  if (zone === 1) return a;
  const b = sampleSize(rng, def.sizeWeights);
  return zone === 0 ? Math.min(a, b) : Math.max(a, b);
}

/** Rudel: Monotyp oder gemischt aus zwei bis drei Typen, je nach Größe; Battleframes gemischt (3.1). */
export function rollPack(rng: Rng, def: ArealDef, zone: Zone): PackMember[] {
  const size = Math.min(FIGHT_MAX, packSize(rng, def, zone));
  const maxTypes = size <= 2 ? 1 : size <= 3 ? 2 : 3;
  const types = rng.int(3) === 0 ? 1 : 1 + rng.int(maxTypes); // ca. ein Drittel Monotyp
  const pool = [...def.pool];
  const chosen: string[] = [];
  while (chosen.length < types && pool.length) chosen.push(pool.splice(rng.int(pool.length), 1)[0]!);
  const out: PackMember[] = [];
  for (let i = 0; i < size; i++) out.push({ arcId: chosen[i % chosen.length]!, frame: FRAMES[rng.int(3)]! });
  // Frontliner zuerst (für die Aufstellung nach gesundem Menschenverstand)
  const order = { frontliner: 0, support: 1, specialist: 1, dps: 2 } as const;
  return out.sort((a, b) => order[arcById(a.arcId).type.arcClass] - order[arcById(b.arcId).type.arcClass]);
}

/** Revier eines Rudels (Welt-Einheiten): hier kommt das Schiff nicht vorbei, solange es nicht besiegt ist. */
export const REVIER = 3;
/** Traktorstrahl / Bergbaulaser: Reichweite zum Einsammeln (Welt-Einheiten). */
export const COLLECT_RANGE = 4.5;
/** Sichtweite eines Rudels (vom Revier-Mittelpunkt): darin bemerkt es das Schiff und kommt näher [ENTWURF]. */
export const SIGHT = 7.5;
/** So weit folgt ein Rudel dem Schiff höchstens (vom Revier-Mittelpunkt). */
export const LEASH = 5;
/** Erreicht ein Rudel das Schiff auf diesen Abstand, kommt es zum Kampf. */
export const CONTACT = 2.2;
/** Tempo eines Rudels, das auf das Schiff zukommt (Welt-Einheiten je s; Schiff: 9). */
export const APPROACH_SPEED = 2.4;
/** Kämme trennen die Zonen (z, von unten nach oben). */
const RIDGES_Z = [86, 60, 34];

export function zoneAt(z: number): Zone {
  return z > RIDGES_Z[0]! ? 0 : z > RIDGES_Z[1]! ? 1 : z > RIDGES_Z[2]! ? 2 : 3;
}

/**
 * Areal [ENTWURF]: freier Flug, aber Bergkämme trennen die Zonen. Durch jeden Kamm führen Pässe,
 * die Rudel halten. Am Rand schneidet ein Fluss ein Seitengebiet ab; der schmale Weg zwischen Fluss
 * und Bergwand ist von einem Rudel versperrt. In der Tiefe liegt ein Seitental mit bewachtem Eingang.
 * Felsgruppen im offenen Gelände erzwingen Umwege. Dazu streifen Rudel umher. Im Kern wartet das Kern-Rudel;
 * dorthin führt nur ein Pass.
 */
export function generateAreal(def: ArealDef, seed: number): ArealMap {
  const rng = new Rng(seed);
  const rnd = () => rng.int(10_000) / 10_000;
  const W = TERRAIN_W;
  const start = { x: W / 2, z: TERRAIN_H - 9 };
  const nodes: TerrainNode[] = [];
  const barriers: Barrier[] = [];
  let nid = 0;
  const riverLeft = rng.int(2) === 0;
  const sideX = (fromLeft: boolean, d: number) => (fromLeft ? d : W - d);
  const riverX = 12 + rnd() * 3;
  const valleyLeft = !riverLeft;
  const valleyX = 15 + rnd() * 3;
  // Bergkämme mit Pässen (Lücken), wellig
  const ridgeZ = RIDGES_Z.map((z) => z + (rnd() - 0.5) * 3);
  const ridgeAt = (k: number, x: number) => ridgeZ[k]! + Math.sin(x * 0.3 + k * 2 + (seed % 7)) * 1.6;
  const gaps: { k: number; x: number }[] = [];
  ridgeZ.forEach((_, k) => {
    // Pässe nur im Hauptgebiet (nicht im Fluss-Seitengebiet bzw. Seitental); zum Kern nur einer
    const lo = k === 0 ? (riverLeft ? riverX + 5 : 6) : k === 2 ? (valleyLeft ? valleyX + 5 : 6) : 6;
    const hi = k === 0 ? (riverLeft ? W - 6 : W - riverX - 5) : k === 2 ? (valleyLeft ? W - 6 : W - valleyX - 5) : W - 6;
    const n = k === 0 ? 2 : k === 1 ? 3 : 1;
    for (let i = 0; i < n; i++) {
      const span = (hi - lo) / n;
      gaps.push({ k, x: lo + span * i + span * (0.3 + rnd() * 0.4) });
    }
  });
  const GAP_HALF = 2.3;
  ridgeZ.forEach((_, k) => {
    let piece: { x: number; z: number }[] = [];
    for (let x = -2; x <= W + 2; x += 1) {
      const inGap = gaps.some((g) => g.k === k && Math.abs(g.x - x) < GAP_HALF);
      if (inGap) {
        if (piece.length > 1) barriers.push({ kind: 'ridge', pts: piece, w: 2.6 });
        piece = [];
      } else piece.push({ x, z: ridgeAt(k, x) });
    }
    if (piece.length > 1) barriers.push({ kind: 'ridge', pts: piece, w: 2.6 });
  });
  // Fluss am Rand: vom unteren Kartenrand bis kurz vor den ersten Kamm (Engstelle bleibt frei)
  const riverEnd = ridgeAt(0, sideX(riverLeft, riverX)) + 6.5;
  const river: { x: number; z: number }[] = [];
  for (let z = TERRAIN_H + 2; z >= riverEnd; z -= 1.5) river.push({ x: sideX(riverLeft, riverX + Math.sin(z * 0.3) * 1.6), z });
  barriers.push({ kind: 'river', pts: river, w: 2.4 });
  // Seitental in der Tiefe: Felswand vom zweiten zum dritten Kamm, Eingang in der Mitte
  const vTop = ridgeAt(2, sideX(valleyLeft, valleyX));
  const vBot = ridgeAt(1, sideX(valleyLeft, valleyX));
  const vMid = (vTop + vBot) / 2;
  const wallA: { x: number; z: number }[] = [];
  const wallB: { x: number; z: number }[] = [];
  for (let z = vBot; z >= vTop; z -= 1) {
    const p = { x: sideX(valleyLeft, valleyX + Math.sin(z * 0.5) * 0.6), z };
    if (z > vMid + GAP_HALF) wallA.push(p);
    else if (z < vMid - GAP_HALF) wallB.push(p);
  }
  for (const w of [wallA, wallB]) if (w.length > 1) barriers.push({ kind: 'ridge', pts: w, w: 2.6 });
  const narrowZ = (riverEnd + ridgeAt(0, sideX(riverLeft, riverX))) / 2 + 0.3;

  const mainX = (k: 'river' | 'valley' | 'none'): [number, number] => {
    if (k === 'none') return [4, W - 4];
    const left = k === 'river' ? riverLeft : valleyLeft;
    const d = (k === 'river' ? riverX : valleyX) + 4;
    return left ? [d, W - 4] : [4, W - d];
  };
  const zones: [number, number, [number, number]][] = [
    [RIDGES_Z[0]! + 4, TERRAIN_H - 4, mainX('river')],
    [RIDGES_Z[1]! + 4, RIDGES_Z[0]! - 4, mainX('none')],
    [RIDGES_Z[2]! + 4, RIDGES_Z[1]! - 4, mainX('valley')],
  ];
  // Felsgruppen im offenen Gelände: kurze Felsriegel, die Umwege erzwingen (nicht in Pässen, Engstelle, Start)
  const keepClear = [...gaps.map((g) => ({ x: g.x, z: ridgeAt(g.k, g.x) })), { x: sideX(riverLeft, riverX), z: narrowZ }, { x: sideX(valleyLeft, valleyX), z: vMid }, start];
  for (const [zMin, zMax, [xMin, xMax]] of zones) {
    let placed = 0;
    for (let t = 0; t < 40 && placed < 2; t++) {
      const cx = xMin + 3 + rnd() * (xMax - xMin - 6);
      const cz = zMin + 3 + rnd() * (zMax - zMin - 6);
      const len = 6 + rnd() * 5;
      const ang = (rnd() - 0.5) * 1.4; // eher quer zum Weg
      const pts = [-1, -0.5, 0, 0.5, 1].map((f) => ({ x: cx + Math.cos(ang) * len * 0.5 * f, z: cz + Math.sin(ang) * len * 0.5 * f + Math.sin(f * 3) * 0.6 }));
      if (pts.some((p) => keepClear.some((c) => Math.hypot(c.x - p.x, c.z - p.z) < 7))) continue;
      if (pts.some((p) => blockedAt({ barriers }, p.x, p.z, 3))) continue;
      barriers.push({ kind: 'ridge', pts, w: 2.2 });
      placed++;
    }
  }

  const pack = (x: number, z: number, role: PackRole, heading: number, zoneOverride?: Zone) => {
    const zone = zoneOverride ?? zoneAt(z);
    const wear = zone === 3 ? 0 : def.wear[zone]!;
    nodes.push({ id: `p${nid++}`, x, z, zone, kind: 'pack', members: rollPack(rng, def, zone), wear, alpha: role === 'core', role, heading });
  };
  const resource = (x: number, z: number, big = false) => {
    const zone = zoneAt(z);
    const mul = ZONE_LOOT_PM[zone] / 1000;
    const r = rng.int(10);
    const id = `r${nid++}`;
    if (big || r >= 8) nodes.push({ id, x, z, zone, kind: 'cache', tier: big || zone >= 2 ? 'large' : 'normal' });
    else if (r < 5) nodes.push({ id, x, z, zone, kind: 'scrap', amount: Math.round((10 + rng.int(11)) * mul) });
    else nodes.push({ id, x, z, zone, kind: 'ore', amount: Math.round((12 + rng.int(9)) * mul) });
  };
  // Wächter in jedem Pass
  for (const g of gaps) pack(g.x, ridgeAt(g.k, g.x), 'guard', 0, zoneAt(ridgeAt(g.k, g.x) + 0.01) as Zone);
  // Engstelle zwischen Fluss und Bergwand
  pack(sideX(riverLeft, riverX), narrowZ, 'guard', riverLeft ? -Math.PI / 2 : Math.PI / 2);
  // Seitengebiet hinter dem Fluss: Belohnung
  resource(sideX(riverLeft, 5.5), RIDGES_Z[0]! + 10, true);
  resource(sideX(riverLeft, 5), RIDGES_Z[0]! + 18);
  // Eingang des Seitentals
  pack(sideX(valleyLeft, valleyX), vMid, 'guard', valleyLeft ? -Math.PI / 2 : Math.PI / 2);
  resource(sideX(valleyLeft, 6), vMid - 5, true);
  resource(sideX(valleyLeft, 6), vMid + 5);
  // Offenes Gelände je Zone: umherstreifende Rudel und Funde
  const free = (zMin: number, zMax: number, xMin: number, xMax: number) => {
    for (let t = 0; t < 80; t++) {
      const x = xMin + rnd() * (xMax - xMin);
      const z = zMin + rnd() * (zMax - zMin);
      if (Math.hypot(x - start.x, z - start.z) < 10) continue;
      if (blockedAt({ barriers }, x, z, 2.2)) continue;
      if (nodes.some((n) => Math.hypot(n.x - x, n.z - z) < (n.kind === 'pack' ? SIGHT + 2 : 5))) continue;
      return { x, z };
    }
    return null;
  };
  for (const [zMin, zMax, [xMin, xMax]] of zones) {
    for (let i = 0; i < 2; i++) {
      const p = free(zMin, zMax, xMin, xMax);
      if (p) pack(p.x, p.z, 'roam', rnd() * Math.PI * 2);
    }
    for (let i = 0; i < 4; i++) {
      const q = free(zMin, zMax, xMin, xMax);
      if (q) resource(q.x, q.z);
    }
  }
  // Kern: Kern-Rudel und zwei Funde
  pack(W / 2, 14, 'core', 0, 3);
  for (let i = 0; i < 2; i++) {
    const q = free(6, RIDGES_Z[2]! - 4, 6, W - 6);
    if (q) resource(q.x, q.z);
  }
  return { def, seed, nodes, barriers, start };
}

// ---------- Freier Flug: Hindernisse und Wegsuche ----------

function segDist(ax: number, az: number, bx: number, bz: number, px: number, pz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((px - ax) * dx + (pz - az) * dz) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(ax + dx * t - px, az + dz * t - pz);
}

/** Liegt ein Punkt in einem Hindernis (Kamm, Fluss) oder außerhalb? margin = Platz für das Schiff. */
export function blockedAt(map: Pick<ArealMap, 'barriers'>, x: number, z: number, margin = 0.7): boolean {
  if (x < 1.5 || z < 1.5 || x > TERRAIN_W - 1.5 || z > TERRAIN_H - 1.5) return true;
  for (const b of map.barriers) {
    for (let i = 0; i + 1 < b.pts.length; i++) {
      const p = b.pts[i]!;
      const q = b.pts[i + 1]!;
      if (segDist(p.x, p.z, q.x, q.z, x, z) < b.w / 2 + margin) return true;
    }
  }
  return false;
}

/** Statisches Raster (1 Feld = 1 Welt-Einheit) für die Wegsuche. */
export interface Nav {
  w: number;
  h: number;
  blocked: Uint8Array;
}
export function buildNav(map: ArealMap): Nav {
  const w = TERRAIN_W;
  const h = TERRAIN_H;
  const blocked = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) blocked[j * w + i] = blockedAt(map, i + 0.5, j + 0.5) ? 1 : 0;
  return { w, h, blocked };
}

const unbeaten = (map: ArealMap, done: Set<string>) => map.nodes.filter((n) => n.kind === 'pack' && !done.has(n.id));

/**
 * Weg im freien Flug von from nach to. Hindernisse werden umflogen (reach = Abstand, bis zu dem „angekommen“ gilt;
 * null = kein Weg). Reviere unbesiegter Rudel (7.12.2026: sie sperren nicht mehr):
 * - 'avoid' (Standard): Weg darf hindurch, wird aber möglichst außen herum gelegt (Durchschlängeln geht durch Antippen).
 * - 'block': Reviere sind gesperrt (für Tests der Areal-Erzeugung: Pässe und Engstellen sind bewacht).
 * - 'ignore': Reviere zählen gar nicht.
 */
export function findPath(
  map: ArealMap,
  nav: Nav,
  from: { x: number; z: number },
  to: { x: number; z: number },
  done: Set<string>,
  opts: { reach?: number; packs?: 'avoid' | 'block' | 'ignore' } = {},
): { x: number; z: number }[] | null {
  const mode = opts.packs ?? 'avoid';
  const packs = mode === 'ignore' ? [] : unbeaten(map, done);
  const W = nav.w;
  const cellOf = (p: { x: number; z: number }) => Math.max(0, Math.min(W - 1, Math.floor(p.x))) + Math.max(0, Math.min(nav.h - 1, Math.floor(p.z))) * W;
  const inRevier = (c: number, r: number) => {
    const x = (c % W) + 0.5;
    const z = Math.floor(c / W) + 0.5;
    return packs.some((n) => Math.hypot(n.x - x, n.z - z) < r);
  };
  const free = (c: number) => !nav.blocked[c] && (mode !== 'block' || !inRevier(c, REVIER));
  /** Umweg-Kosten im Revier (und knapp davor), damit der Weg möglichst außen herum führt */
  const AVOID_COST = 8;
  const danger = (c: number) => mode === 'avoid' && inRevier(c, REVIER + 0.5);
  const s = cellOf(from);
  const reach = opts.reach ?? 0.8;
  const goal = (c: number) => Math.hypot((c % W) + 0.5 - to.x, Math.floor(c / W) + 0.5 - to.z) <= Math.max(reach, 0.75);
  const dist = new Float64Array(W * nav.h).fill(Infinity);
  const prev = new Int32Array(W * nav.h).fill(-1);
  dist[s] = 0;
  // Dijkstra mit Binärheap (Raster 56 × 112)
  const heap: [number, number][] = [[0, s]];
  const push = (d: number, c: number) => {
    heap.push([d, c]);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p]![0] <= heap[i]![0]) break;
      [heap[p], heap[i]] = [heap[i]!, heap[p]!];
      i = p;
    }
  };
  const pop = (): [number, number] => {
    const top = heap[0]!;
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && heap[l]![0] < heap[m]![0]) m = l;
        if (r < heap.length && heap[r]![0] < heap[m]![0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i]!, heap[m]!];
        i = m;
      }
    }
    return top;
  };
  let found = -1;
  while (heap.length) {
    const [cd, c] = pop();
    if (cd > dist[c]!) continue;
    if (goal(c)) {
      found = c;
      break;
    }
    const cx = c % W;
    const cz = Math.floor(c / W);
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const nx = cx + dx;
        const nz = cz + dz;
        if (nx < 0 || nz < 0 || nx >= W || nz >= nav.h) continue;
        const n = nz * W + nx;
        if (!free(n)) continue;
        if (dx && dz && (!free(cz * W + nx) || !free(nz * W + cx))) continue; // keine Ecken schneiden
        const nd = dist[c]! + (dx && dz ? Math.SQRT2 : 1) * (danger(n) ? AVOID_COST : 1);
        if (nd < dist[n]!) {
          dist[n] = nd;
          prev[n] = c;
          push(nd, n);
        }
      }
  }
  if (found < 0) return null;
  const cells: number[] = [];
  for (let c = found; c !== -1; c = prev[c]!) cells.unshift(c);
  const pts = cells.map((c) => ({ x: (c % W) + 0.5, z: Math.floor(c / W) + 0.5 }));
  pts[0] = { ...from };
  if (goal(cellOf(to)) && free(cellOf(to))) pts[pts.length - 1] = { ...to };
  // Glätten: Punkte überspringen, solange die gerade Linie frei ist
  const clear = (a: { x: number; z: number }, b: { x: number; z: number }) => {
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    const n = Math.ceil(d / 0.4);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const c = cellOf({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
      if (!free(c) || danger(c)) return false; // Glätten nicht durch Reviere
    }
    return true;
  };
  const out = [pts[0]!];
  let i = 0;
  while (i < pts.length - 1) {
    let j = pts.length - 1;
    while (j > i + 1 && !clear(pts[i]!, pts[j]!)) j--;
    out.push(pts[j]!);
    i = j;
  }
  return out;
}

export const packCount = (map: ArealMap): number => map.nodes.filter((n) => n.kind === 'pack').length;
export const coreId = (map: ArealMap): string => map.nodes.find((n) => n.kind === 'pack' && n.alpha)!.id;

/** Höhe des Terrains (Wertrauschen, deterministisch). Rand flach angehoben, Mitte begehbar. */
export function terrainHeight(seed: number, x: number, z: number): number {
  const hash = (i: number, j: number) => {
    let h = (seed ^ Math.imul(i, 0x27d4eb2d) ^ Math.imul(j, 0x165667b1)) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (fx: number, fz: number) => {
    const i = Math.floor(fx);
    const j = Math.floor(fz);
    const tx = fx - i;
    const tz = fz - j;
    const sx = tx * tx * (3 - 2 * tx);
    const sz = tz * tz * (3 - 2 * tz);
    const a = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * sx;
    const b = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * sx;
    return a + (b - a) * sz;
  };
  const h = noise(x / 9, z / 9) * 1.6 + noise(x / 4, z / 4) * 0.5;
  const edge = Math.min(x, z, TERRAIN_W - x, TERRAIN_H - z);
  const rim = edge < 3 ? (3 - edge) * 0.8 : 0;
  return h + rim;
}
