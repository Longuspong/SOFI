// Ökonomie des MVP (game-design 3.2 und 10). Alle Mengen und Kosten sind Platzhalter.
// Funktionen ändern den Spielstand direkt und liefern eine Fehlermeldung (string) oder ein Ergebnis.
import type { Faction, WeaponSlot } from '../sim/defs';
import { arcById, ALL_ARCS } from '../data/index';
import { resolveCatch, type ArcRef } from './catch';
import {
  FACTION_RESOURCE,
  isBuilt,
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

// ---------- Kosten (PH, game-design 3.2: Kosten [OFFEN]) ----------
/** Bauen aus einem Bauplan. */
export const buildCost = (arcId: string): Cost => ({ scrap: 30, ore: 10, [facRes(arcId)]: 10 });
/** Recyceln: Bauplan eines schon gebauten ARCs wird beim Fang in Ressourcen aufgeteilt. */
export const recycleYield = (arcId: string): Cost => ({ scrap: 16, [facRes(arcId)]: 6 });
/** Freischaltung der Waffenvariante (früh und günstig, Glossar). */
export const variantUnlockCost = (arcId: string): Cost => ({ scrap: 20, [facRes(arcId)]: 8 });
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

// ---------- Baupläne, Bauen, Recyceln, Waffenvariante (3.2) ----------

/** Ergebnis eines erhaltenen Bauplans: neu (ins Lager) oder recycelt (ARC schon gebaut oder Bauplan schon da). */
export type BlueprintResult = { arcId: string; kind: 'blueprint' } | { arcId: string; kind: 'recycled'; cost: Cost };

/** Bauplan erhalten (Fang oder Cache). Jeden ARC nur einmal: sonst direkt in Ressourcen aufteilen. */
export function receiveBlueprint(s: GameState, arcId: string): BlueprintResult {
  if (isBuilt(s, arcId) || s.blueprints.includes(arcId)) {
    const cost = recycleYield(arcId);
    gain(s, cost);
    return { arcId, kind: 'recycled', cost };
  }
  s.blueprints.push(arcId);
  return { arcId, kind: 'blueprint' };
}

/** Bauen: Bauplan + Ressourcen → einsetzbarer ARC. */
export function buildArc(s: GameState, arcId: string): OwnedArc | string {
  const i = s.blueprints.indexOf(arcId);
  if (i < 0) return 'Kein Bauplan';
  if (isBuilt(s, arcId)) return 'Diesen ARC hast du schon';
  const cost = buildCost(arcId);
  if (!canAfford(s, cost)) return 'Nicht genug Ressourcen';
  pay(s, cost);
  s.blueprints.splice(i, 1);
  const arc: OwnedArc = { uid: newUid(s), arcId, weapon: 'signature', variantUnlocked: false };
  s.arcs.push(arc);
  return arc;
}

/** Waffenvariante mit Ressourcen freischalten. */
export function unlockVariant(s: GameState, arcUid: number): string | null {
  const a = s.arcs.find((x) => x.uid === arcUid);
  if (!a) return 'ARC nicht gefunden';
  if (a.variantUnlocked) return 'Schon freigeschaltet';
  const cost = variantUnlockCost(a.arcId);
  if (!canAfford(s, cost)) return 'Nicht genug Ressourcen';
  pay(s, cost);
  a.variantUnlocked = true;
  return null;
}

/** Waffe wählen (außerhalb des Kampfes). */
export function setWeapon(s: GameState, arcUid: number, slot: WeaponSlot): string | null {
  const a = s.arcs.find((x) => x.uid === arcUid);
  if (!a) return 'ARC nicht gefunden';
  if (slot === 'variant' && !a.variantUnlocked) return 'Variante nicht freigeschaltet';
  a.weapon = slot;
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
export type CacheReward = { rarity: Rarity } & ({ kind: 'resources'; cost: Cost } | { kind: 'blueprint'; arcId: string; result?: BlueprintResult });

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
      return { rarity, kind: 'blueprint', arcId: pool[rng.int(pool.length)]!.id };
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
    else r.result = receiveBlueprint(s, r.arcId);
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
  pack: ArcRef[];
  shutDown: ArcRef[];
  /** Beute-Faktor der Zone (Promille, Standard 1000). */
  lootPm?: number;
  /** Garantierter Cache bei Sieg (Kern-Rudel). */
  bonusCache?: CacheTier;
}
export interface FightRewards {
  loot: Cost;
  /** Gefangene Baupläne (neu oder direkt recycelt). */
  catches: BlueprintResult[];
  cache: CacheTier | null;
  chanceBeforePm: number;
}

export function applyFight(s: GameState, f: FightOutcome): FightRewards {
  s.fights++;
  const rng = metaRng(s);
  const chanceBeforePm = s.catch.chancePm;
  const { state, caught } = resolveCatch(s.catch, { wild: true, won: f.won, usedRebond: f.usedRebond, shutDown: f.shutDown, pack: f.pack }, rng);
  s.catch = state;
  const catches = caught.map((c) => receiveBlueprint(s, c.arcId));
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
  return { loot, catches, cache, chanceBeforePm };
}
