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
 * (weniger Verschleiß), desto größer und desto mehr Beute. Pfade verbinden die Wegpunkte; ein Rudel,
 * das noch nicht besiegt ist, versperrt seinen Wegpunkt (Riegel).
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
  /** Rudelgröße je Zone (min, max); höchstens 5 (Kampfgröße). */
  packSize: [min: number, max: number][];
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
    packSize: [[1, 2], [2, 3], [3, 3], [4, 4]],
    wear: [50, 35, 20],
  },
  {
    id: 'sol-2',
    faction: 'solaris',
    name: 'Wurzelhain',
    terrain: 'grove',
    pool: ['sol-baobab', 'sol-tendril', 'sol-chlora', 'sol-zenith'],
    packSize: [[2, 3], [3, 4], [4, 4], [5, 5]],
    wear: [40, 25, 10],
  },
  {
    id: 'sol-3',
    faction: 'solaris',
    name: 'Sonnenfeld',
    terrain: 'dunes',
    pool: ['sol-baobab', 'sol-tendril', 'sol-zenith', 'sol-flare', 'sol-chlora', 'sol-bloom'],
    packSize: [[3, 4], [4, 5], [5, 5], [5, 5]],
    wear: [30, 15, 5],
  },
];

export const arealsOf = (f: Faction): ArealDef[] => AREALS.filter((a) => a.faction === f);

/** Terrain-Größe in Welt-Einheiten (Hochformat: lange Achse = z). */
export const TERRAIN_W = 40;
export const TERRAIN_H = 64;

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
export type TerrainNode = NodeBase &
  (
    | { kind: 'pack'; members: PackMember[]; /** Verschleiß in % */ wear: number; /** Kern-Rudel (Alpha) */ alpha: boolean }
    | { kind: 'scrap'; amount: number }
    | { kind: 'ore'; amount: number }
    | { kind: 'cache'; tier: 'normal' | 'large' }
  );

export interface ArealMap {
  def: ArealDef;
  seed: number;
  nodes: TerrainNode[];
  /** Pfade zwischen Wegpunkten (Knoten-IDs; 'start' = Landeplatz des Schiffs). */
  edges: [string, string][];
  start: { x: number; z: number };
}

export function arealSeed(s: GameState, def: ArealDef): number {
  const run = s.areals[def.id]?.run ?? 0;
  let h = s.seed ^ 0x51ed27;
  for (const ch of def.id) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return (h + Math.imul(run, 0x9e3779b1)) >>> 0;
}

const FRAMES: Battleframe[] = ['heavy', 'balanced', 'assault'];

/** Rudel: Monotyp oder gemischt aus zwei bis drei Typen, je nach Größe; Battleframes gemischt (3.1). */
export function rollPack(rng: Rng, def: ArealDef, zone: Zone): PackMember[] {
  const [lo, hi] = def.packSize[zone]!;
  const size = Math.min(FIGHT_MAX, lo + rng.int(hi - lo + 1));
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

/**
 * Schichten von unten (Landeplatz) nach oben (Kern). Riegel-Schichten bestehen nur aus Rudeln:
 * Wer tiefer will, muss hindurch. Offene Schichten mischen Ressourcen und Rudel.
 */
const LAYERS: { zone: Zone; gate: boolean }[] = [
  { zone: 0, gate: false },
  { zone: 0, gate: true },
  { zone: 1, gate: false },
  { zone: 1, gate: true },
  { zone: 2, gate: false },
  { zone: 2, gate: true },
  { zone: 3, gate: true },
];

export function generateAreal(def: ArealDef, seed: number): ArealMap {
  const rng = new Rng(seed);
  const start = { x: TERRAIN_W / 2, z: TERRAIN_H - 5 };
  const nodes: TerrainNode[] = [];
  const layers: TerrainNode[][] = [];
  const topZ = 6;
  const botZ = TERRAIN_H - 13;
  LAYERS.forEach((L, li) => {
    const z0 = botZ - ((botZ - topZ) * li) / (LAYERS.length - 1);
    const count = L.zone === 3 ? 1 : L.gate ? 2 : 2 + rng.int(2);
    const row: TerrainNode[] = [];
    for (let i = 0; i < count; i++) {
      const slot = (TERRAIN_W - 10) / count;
      const x = count === 1 ? TERRAIN_W / 2 : 5 + slot * i + slot * (0.25 + (rng.int(500) / 1000));
      const z = z0 + (rng.int(1000) / 1000 - 0.5) * 3;
      const id = `n${li}-${i}`;
      const zone = L.zone;
      let node: TerrainNode;
      const packHere = L.gate || rng.int(3) === 0;
      if (packHere) {
        const wear = zone === 3 ? 0 : def.wear[zone]!;
        node = { id, x, z, zone, kind: 'pack', members: rollPack(rng, def, zone), wear, alpha: zone === 3 };
      } else {
        const r = rng.int(10);
        const mul = ZONE_LOOT_PM[zone] / 1000;
        if (r < 4) node = { id, x, z, zone, kind: 'scrap', amount: Math.round((10 + rng.int(11)) * mul) };
        else if (r < 7) node = { id, x, z, zone, kind: 'ore', amount: Math.round((12 + rng.int(9)) * mul) };
        else node = { id, x, z, zone, kind: 'cache', tier: zone >= 2 ? 'large' : 'normal' };
      }
      row.push(node);
      nodes.push(node);
    }
    layers.push(row);
  });
  // Pfade: jeder Wegpunkt zum nächsten der folgenden Schicht; jeder Wegpunkt hat einen Zugang
  const edges: [string, string][] = [];
  const key = new Set<string>();
  const link = (a: string, b: string) => {
    const k = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (key.has(k)) return;
    key.add(k);
    edges.push([a, b]);
  };
  const nearest = (n: TerrainNode, list: TerrainNode[]) =>
    list.reduce((best, o) => (Math.abs(o.x - n.x) < Math.abs(best.x - n.x) ? o : best), list[0]!);
  for (const n of layers[0]!) link('start', n.id);
  for (let li = 0; li + 1 < layers.length; li++) {
    const cur = layers[li]!;
    const next = layers[li + 1]!;
    for (const n of cur) link(n.id, nearest(n, next).id);
    for (const m of next) if (!edges.some(([a, b]) => (a === m.id && cur.some((c) => c.id === b)) || (b === m.id && cur.some((c) => c.id === a)))) link(nearest(m, cur).id, m.id);
    // Querpfad innerhalb offener Schichten (Umwege)
    if (!LAYERS[li]!.gate && cur.length > 1 && rng.int(2) === 0) link(cur[0]!.id, cur[1]!.id);
  }
  return { def, seed, nodes, edges, start };
}

/** Nachbarn eines Wegpunkts. */
export function neighbors(map: ArealMap, id: string): string[] {
  const out: string[] = [];
  for (const [a, b] of map.edges) {
    if (a === id) out.push(b);
    else if (b === id) out.push(a);
  }
  return out;
}

/**
 * Weg von from nach to entlang der Pfade. Unbesiegte Rudel versperren ihren Wegpunkt:
 * Man kann zu ihnen fliegen, aber nicht hindurch. null = kein Weg.
 */
export function findRoute(map: ArealMap, from: string, to: string, done: Set<string>): string[] | null {
  const blocked = (id: string) => {
    const n = map.nodes.find((x) => x.id === id);
    return !!n && n.kind === 'pack' && !done.has(id);
  };
  const prev = new Map<string, string>([[from, from]]);
  const queue = [from];
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur === to) break;
    if (cur !== from && blocked(cur)) continue;
    for (const nb of neighbors(map, cur)) {
      if (prev.has(nb)) continue;
      prev.set(nb, cur);
      queue.push(nb);
    }
  }
  if (!prev.has(to)) return null;
  const path = [to];
  while (path[0] !== from) path.unshift(prev.get(path[0]!)!);
  return path;
}

export function nodePos(map: ArealMap, id: string): { x: number; z: number } {
  if (id === 'start') return map.start;
  const n = map.nodes.find((x) => x.id === id);
  return n ? { x: n.x, z: n.z } : map.start;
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
