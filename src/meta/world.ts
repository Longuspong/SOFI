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

export interface ArealDef {
  id: string;
  faction: Faction;
  name: string;
  terrain: TerrainKind;
  /** Das Terrain bestimmt, welche Rudel vorkommen (3.1). */
  pool: string[];
  packSize: [min: number, max: number];
  packs: number;
  scrap: number;
  ore: number;
  caches: number;
}

export const AREALS: ArealDef[] = [
  {
    id: 'sol-1',
    faction: 'solaris',
    name: 'Lichtung',
    terrain: 'meadow',
    pool: ['sol-tendril', 'sol-chlora', 'sol-bloom', 'sol-flare'],
    packSize: [2, 3],
    packs: 4,
    scrap: 4,
    ore: 2,
    caches: 1,
  },
  {
    id: 'sol-2',
    faction: 'solaris',
    name: 'Wurzelhain',
    terrain: 'grove',
    pool: ['sol-baobab', 'sol-tendril', 'sol-chlora', 'sol-zenith'],
    packSize: [4, 5],
    packs: 5,
    scrap: 4,
    ore: 3,
    caches: 1,
  },
  {
    id: 'sol-3',
    faction: 'solaris',
    name: 'Sonnenfeld',
    terrain: 'dunes',
    pool: ['sol-baobab', 'sol-tendril', 'sol-zenith', 'sol-flare', 'sol-chlora', 'sol-bloom'],
    packSize: [6, 7],
    packs: 5,
    scrap: 3,
    ore: 3,
    caches: 2,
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
export type TerrainNode =
  | { id: string; kind: 'pack'; x: number; z: number; members: PackMember[] }
  | { id: string; kind: 'scrap'; x: number; z: number; amount: number }
  | { id: string; kind: 'ore'; x: number; z: number; amount: number }
  | { id: string; kind: 'cache'; x: number; z: number };

export interface ArealMap {
  def: ArealDef;
  seed: number;
  nodes: TerrainNode[];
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
export function rollPack(rng: Rng, def: ArealDef): PackMember[] {
  const size = def.packSize[0] + rng.int(def.packSize[1] - def.packSize[0] + 1);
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

export function generateAreal(def: ArealDef, seed: number): ArealMap {
  const rng = new Rng(seed);
  const start = { x: TERRAIN_W / 2, z: TERRAIN_H - 5 };
  const nodes: TerrainNode[] = [];
  const taken: { x: number; z: number }[] = [start];
  const place = (minGap: number): { x: number; z: number } => {
    for (let tries = 0; tries < 200; tries++) {
      const x = 4 + (rng.int(1000) / 1000) * (TERRAIN_W - 8);
      const z = 4 + (rng.int(1000) / 1000) * (TERRAIN_H - 14);
      if (taken.every((t) => Math.hypot(t.x - x, t.z - z) >= minGap)) {
        taken.push({ x, z });
        return { x, z };
      }
    }
    const p = { x: 4 + rng.int(TERRAIN_W - 8), z: 4 + rng.int(TERRAIN_H - 14) };
    taken.push(p);
    return p;
  };
  for (let i = 0; i < def.packs; i++) nodes.push({ id: `pack-${i}`, kind: 'pack', ...place(9), members: rollPack(rng, def) });
  for (let i = 0; i < def.scrap; i++) nodes.push({ id: `scrap-${i}`, kind: 'scrap', ...place(5), amount: 10 + rng.int(11) });
  for (let i = 0; i < def.ore; i++) nodes.push({ id: `ore-${i}`, kind: 'ore', ...place(5), amount: 12 + rng.int(9) });
  for (let i = 0; i < def.caches; i++) nodes.push({ id: `cache-${i}`, kind: 'cache', ...place(6) });
  return { def, seed, nodes, start };
}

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
