// Ökonomie des MVP (game-design 3.2 und 10). Alle Mengen und Kosten sind Platzhalter.
// Funktionen ändern den Spielstand direkt und liefern eine Fehlermeldung (string) oder ein Ergebnis.
import type { Faction } from '../sim/defs';
import { arcById, ALL_ARCS } from '../data/index';
import { resolveCatch, type ArcRef } from './catch';
import { exemplarKey, parseExemplar } from './exemplar';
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

/** Fraktionsressource eines Exemplars (Schlüssel aus exemplarKey; z. B. Molok (Solaris) → Lichtkristalle). */
const facRes = (key: string): ResourceKey => FACTION_RESOURCE[parseExemplar(key).faction];

// ---------- Kosten (PH, game-design 3.2: Kosten [OFFEN]) ----------
/** Bauen aus einem Bauplan (Schlüssel eines Exemplars). */
export const buildCost = (key: string): Cost => ({ scrap: 30, ore: 10, [facRes(key)]: 10 });
/** Recyceln: Bauplan eines schon gebauten Exemplars wird beim Fang in Ressourcen aufgeteilt. */
export const recycleYield = (key: string): Cost => ({ scrap: 16, [facRes(key)]: 6 });
/** Rudel-Beute je ARC im Rudel nach einem Sieg (PH). */
export const PACK_LOOT_PER_ARC = (faction: Faction): Cost => ({ scrap: 4, [FACTION_RESOURCE[faction]]: 2 });
/** Beute je Drohne: Schrott, ca. ⅓ eines ARCs (PH; Summe 6 je ARC → 2 Schrott). */
export const PACK_LOOT_PER_DRONE: Cost = { scrap: 2 };
/** Schiffskampf: Beute je gegnerischem ARC nach einem Sieg (Schrott und Bauteile, PH). */
export const SHIP_LOOT_PER_ARC: Cost = { scrap: 6, parts: 3 };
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

// ---------- Baupläne, Bauen, Recyceln (3.2) ----------

/**
 * Ergebnis eines erhaltenen Bauplans: neu (ins Lager) oder recycelt (Exemplar schon gebaut oder Bauplan schon da).
 * arcId = ARC, key = Exemplar (arcId bzw. „arcId@fraktion“, src/meta/exemplar.ts).
 */
export type BlueprintResult = { arcId: string; key: string; kind: 'blueprint' } | { arcId: string; key: string; kind: 'recycled'; cost: Cost };

/** Bauplan erhalten (Fang oder Cache). Jedes Exemplar nur einmal: sonst direkt in Ressourcen aufteilen. */
export function receiveBlueprint(s: GameState, arcId: string, faction?: Faction): BlueprintResult {
  const key = exemplarKey(arcId, faction);
  if (isBuilt(s, key) || s.blueprints.includes(key)) {
    const cost = recycleYield(key);
    gain(s, cost);
    return { arcId, key, kind: 'recycled', cost };
  }
  s.blueprints.push(key);
  return { arcId, key, kind: 'blueprint' };
}

/** Bauen: Bauplan (Schlüssel eines Exemplars) + Ressourcen → einsetzbarer ARC. */
export function buildArc(s: GameState, key: string): OwnedArc | string {
  const i = s.blueprints.indexOf(key);
  if (i < 0) return 'Kein Bauplan';
  if (isBuilt(s, key)) return 'Diesen ARC hast du schon';
  const cost = buildCost(key);
  if (!canAfford(s, cost)) return 'Nicht genug Ressourcen';
  pay(s, cost);
  s.blueprints.splice(i, 1);
  const { arcId, faction } = parseExemplar(key);
  const arc: OwnedArc = { uid: newUid(s), arcId, ...(exemplarKey(arcId, faction) !== arcId ? { faction } : {}) };
  s.arcs.push(arc);
  return arc;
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
  /** Schiffskampf (zählt doppelt für die Abklingzeit des Rebond-Impulses, kein Fang). */
  ship?: boolean;
  /** Zahl der Drohnen im Rudel: jede bringt Schrott, etwa ein Drittel der Beute eines ARCs (13.12.2026, PH). */
  drones?: number;
  /** In Kapseln gepackte ARCs (Kapsel-Fang: sicher, auch bei Niederlage). */
  captured: ArcRef[];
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
}

export function applyFight(s: GameState, f: FightOutcome): FightRewards {
  s.fights++;
  const rng = metaRng(s);
  const { state, caught } = resolveCatch(s.catch, { wild: !f.ship, ship: f.ship, usedRebond: f.usedRebond, captured: f.captured });
  s.catch = state;
  const catches = caught.map((c) => receiveBlueprint(s, c.arcId, c.faction));
  let loot: Cost = {};
  let cache: CacheTier | null = null;
  if (f.won) {
    for (let i = 0; i < f.pack.length; i++) loot = addCost(loot, f.ship ? SHIP_LOOT_PER_ARC : PACK_LOOT_PER_ARC(f.faction));
    for (let i = 0; i < (f.drones ?? 0); i++) loot = addCost(loot, PACK_LOOT_PER_DRONE);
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
  return { loot, catches, cache };
}
