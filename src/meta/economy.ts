// Ökonomie des MVP (game-design 3.2 und 10). Alle Mengen und Kosten sind Platzhalter.
// Funktionen ändern den Spielstand direkt und liefern eine Fehlermeldung (string) oder ein Ergebnis.
import type { Battleframe, Faction } from '../sim/defs';
import { arcById, ALL_ARCS } from '../data/index';
import { resolveCatch, type WreckRef } from './catch';
import {
  blueprintKey,
  FACTION_RESOURCE,
  metaRng,
  newUid,
  RESOURCE_KEYS,
  type CacheTier,
  type GameState,
  type OwnedArc,
  type ResourceKey,
  type Resources,
} from './state';

export type Cost = Partial<Resources>;

const facRes = (arcId: string): ResourceKey => FACTION_RESOURCE[arcById(arcId).faction];

// ---------- Kosten (PH) ----------
export const repairCost = (arcId: string): Cost => ({ scrap: 30, ore: 10, [facRes(arcId)]: 10 });
export const rebuildCost = (arcId: string): Cost => ({ scrap: 20, ore: 20, [facRes(arcId)]: 15 });
/** Recyceln mit Bauplan; „nur Ressourcen“ gibt +50 % (17.9). */
export const recycleYield = (arcId: string, onlyResources: boolean): Cost => {
  const base: Cost = { scrap: 16, [facRes(arcId)]: 6 };
  if (!onlyResources) return base;
  const out: Cost = {};
  for (const [k, v] of Object.entries(base)) out[k as ResourceKey] = Math.round(v! * 1.5);
  return out;
};
export const BLUEPRINT_RECYCLE: Cost = { scrap: 5 };
/** Rudel-Beute je ARC im Rudel nach einem Sieg (PH). */
export const PACK_LOOT_PER_ARC = (faction: Faction): Cost => ({ scrap: 4, [FACTION_RESOURCE[faction]]: 2 });
/** Chance, dass ein Rudel einen normalen Loot-Cache droppt (PH). */
export const PACK_CACHE_CHANCE_PM = 150;

export function canAfford(s: GameState, c: Cost): boolean {
  return RESOURCE_KEYS.every((k) => s.resources[k] >= (c[k] ?? 0));
}
export function pay(s: GameState, c: Cost): void {
  for (const k of RESOURCE_KEYS) s.resources[k] -= c[k] ?? 0;
}
export function gain(s: GameState, c: Cost): void {
  for (const k of RESOURCE_KEYS) s.resources[k] += c[k] ?? 0;
}
export const addCost = (a: Cost, b: Cost): Cost => {
  const out: Cost = { ...a };
  for (const k of RESOURCE_KEYS) if (b[k]) out[k] = (out[k] ?? 0) + b[k]!;
  return out;
};

// ---------- Wracks, Baupläne, Umbau ----------

export function repairWreck(s: GameState, wreckUid: number): OwnedArc | string {
  const i = s.wrecks.findIndex((w) => w.uid === wreckUid);
  if (i < 0) return 'Wrack nicht gefunden';
  const w = s.wrecks[i]!;
  const cost = repairCost(w.arcId);
  if (!canAfford(s, cost)) return 'Nicht genug Ressourcen';
  pay(s, cost);
  s.wrecks.splice(i, 1);
  const arc: OwnedArc = { uid: newUid(s), arcId: w.arcId, frame: w.frame };
  s.arcs.push(arc);
  return arc;
}

/** Bauplan-Option nur, wenn man den ARC in diesem Battleframe noch nicht hat (17.9). */
export function canRecycleWithBlueprint(s: GameState, arcId: string, frame: Battleframe): boolean {
  return !s.arcs.some((a) => a.arcId === arcId && a.frame === frame);
}

export function recycleWreck(s: GameState, wreckUid: number, withBlueprint: boolean): Cost | string {
  const i = s.wrecks.findIndex((w) => w.uid === wreckUid);
  if (i < 0) return 'Wrack nicht gefunden';
  const w = s.wrecks[i]!;
  if (withBlueprint && !canRecycleWithBlueprint(s, w.arcId, w.frame)) return 'Diesen Battleframe besitzt du schon';
  s.wrecks.splice(i, 1);
  const y = recycleYield(w.arcId, !withBlueprint);
  gain(s, y);
  if (withBlueprint) {
    const k = blueprintKey(w.arcId, w.frame);
    s.blueprints[k] = (s.blueprints[k] ?? 0) + 1;
  }
  return y;
}

export function recycleBlueprint(s: GameState, key: string): string | null {
  if (!s.blueprints[key]) return 'Kein Bauplan';
  s.blueprints[key]!--;
  if (s.blueprints[key] === 0) delete s.blueprints[key];
  gain(s, BLUEPRINT_RECYCLE);
  return null;
}

/** Umbau (3.2): Bauplan + Ressourcen werden verbraucht; der ARC behält seine Identität (uid). */
export function rebuild(s: GameState, arcUid: number, frame: Battleframe): string | null {
  const a = s.arcs.find((x) => x.uid === arcUid);
  if (!a) return 'ARC nicht gefunden';
  if (a.frame === frame) return 'Hat diesen Battleframe schon';
  const k = blueprintKey(a.arcId, frame);
  if (!s.blueprints[k]) return 'Bauplan fehlt';
  const cost = rebuildCost(a.arcId);
  if (!canAfford(s, cost)) return 'Nicht genug Ressourcen';
  pay(s, cost);
  s.blueprints[k]!--;
  if (s.blueprints[k] === 0) delete s.blueprints[k];
  a.frame = frame;
  return null;
}

// ---------- Loot-Caches ----------

export type Rarity = 'common' | 'uncommon' | 'rare' | 'veryRare';
export const RARITY_NAMES: Record<Rarity, string> = {
  common: 'gewöhnlich',
  uncommon: 'ungewöhnlich',
  rare: 'selten',
  veryRare: 'sehr selten',
};
export type CacheReward = { rarity: Rarity } & ({ kind: 'resources'; cost: Cost } | { kind: 'blueprint'; arcId: string; frame: Battleframe });

/** Anzahl Gegenstände und Gewichte je Stufe (Promille: gewöhnlich/ungewöhnlich/selten/sehr selten). PH. */
const CACHE_TABLE: Record<CacheTier, { items: number; weights: [number, number, number, number] }> = {
  normal: { items: 3, weights: [600, 300, 90, 10] },
  large: { items: 6, weights: [550, 320, 110, 20] },
  deluxe: { items: 5, weights: [0, 600, 350, 50] }, // dazu garantiert 1 sehr selten, s. u.
};
export const CACHE_NAMES: Record<CacheTier, string> = { normal: 'Normal', large: 'Groß', deluxe: 'Deluxe' };

function rollRarity(rng: { int(n: number): number }, w: [number, number, number, number]): Rarity {
  let r = rng.int(1000);
  const order: Rarity[] = ['common', 'uncommon', 'rare', 'veryRare'];
  for (let i = 0; i < 4; i++) {
    if (r < w[i]!) return order[i]!;
    r -= w[i]!;
  }
  return 'common';
}

function rewardFor(rarity: Rarity, faction: Faction, rng: { int(n: number): number }): CacheReward {
  const fr = FACTION_RESOURCE[faction];
  switch (rarity) {
    case 'common':
      return { rarity, kind: 'resources', cost: { scrap: 10 + rng.int(6) } };
    case 'uncommon':
      return { rarity, kind: 'resources', cost: { ore: 8 + rng.int(5) } };
    case 'rare':
      return { rarity, kind: 'resources', cost: { [fr]: 6 + rng.int(5) } };
    case 'veryRare': {
      const pool = ALL_ARCS.filter((a) => a.faction === faction);
      const frames: Battleframe[] = ['heavy', 'balanced', 'assault'];
      return { rarity, kind: 'blueprint', arcId: pool[rng.int(pool.length)]!.id, frame: frames[rng.int(3)]! };
    }
  }
}

/** Öffnet einen Cache im Lager (3.2). Deluxe: garantiert 1 sehr selten, sonst mind. ungewöhnlich. */
export function openCache(s: GameState, cacheUid: number): CacheReward[] | string {
  const i = s.caches.findIndex((c) => c.uid === cacheUid);
  if (i < 0) return 'Cache nicht gefunden';
  const c = s.caches[i]!;
  s.caches.splice(i, 1);
  const rng = metaRng(s);
  const t = CACHE_TABLE[c.tier];
  const out: CacheReward[] = [];
  if (c.tier === 'deluxe') out.push(rewardFor('veryRare', c.faction, rng));
  for (let n = 0; n < t.items; n++) out.push(rewardFor(rollRarity(rng, t.weights), c.faction, rng));
  for (const r of out) {
    if (r.kind === 'resources') gain(s, r.cost);
    else {
      const k = blueprintKey(r.arcId, r.frame);
      s.blueprints[k] = (s.blueprints[k] ?? 0) + 1;
    }
  }
  return out;
}

export function addCache(s: GameState, faction: Faction, tier: CacheTier): void {
  s.caches.push({ uid: newUid(s), faction, tier });
}

// ---------- Kampfergebnis gegen ein wildes Rudel ----------

export interface FightOutcome {
  won: boolean;
  usedRebond: boolean;
  faction: Faction;
  pack: WreckRef[];
  shutDown: WreckRef[];
  /** Beute-Faktor der Zone (Promille, Standard 1000). */
  lootPm?: number;
  /** Garantierter Cache bei Sieg (Kern-Rudel). */
  bonusCache?: CacheTier;
}
export interface FightRewards {
  loot: Cost;
  wrecks: WreckRef[];
  cache: CacheTier | null;
  chanceBeforePm: number;
}

export function applyFight(s: GameState, f: FightOutcome): FightRewards {
  s.fights++;
  const rng = metaRng(s);
  const chanceBeforePm = s.catch.chancePm;
  const { state, wrecks } = resolveCatch(s.catch, { wild: true, won: f.won, usedRebond: f.usedRebond, shutDown: f.shutDown, pack: f.pack }, rng);
  s.catch = state;
  for (const w of wrecks) s.wrecks.push({ uid: newUid(s), ...w });
  let loot: Cost = {};
  let cache: CacheTier | null = null;
  if (f.won) {
    for (let i = 0; i < f.pack.length; i++) loot = addCost(loot, PACK_LOOT_PER_ARC(f.faction));
    const mul = f.lootPm ?? 1000;
    for (const k of RESOURCE_KEYS) if (loot[k]) loot[k] = Math.round((loot[k]! * mul) / 1000);
    gain(s, loot);
    if (f.bonusCache) {
      cache = f.bonusCache;
      addCache(s, f.faction, cache);
    } else if (rng.int(1000) < PACK_CACHE_CHANCE_PM) {
      cache = 'normal';
      addCache(s, f.faction, cache);
    }
  }
  return { loot, wrecks, cache, chanceBeforePm };
}
