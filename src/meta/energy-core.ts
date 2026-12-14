// Energiekern (14.12.2026, Nutzer): Ziel jedes Areals. Er schwebt sichtbar über dem Kernstück (Wrack, Baumkrone …);
// erst nach der Kern-Herausforderung holt ihn der Traktorstrahl des Schiffs. Der Energiekern ist eine Ressource
// (verbraucht wird er erst ab Akt 2 im Upgrade-System). Rein, ohne DOM.
//
// - Exploration: bei jedem Durchgang ein Energiekern.
// - Story-Areal: nur beim ersten Mal ein Energiekern, danach am Kern ein großer Loot-Cache (Herausforderung kommt wieder).
// - Der erste Energiekern eines Areals befreit es und öffnet das nächste Areal der Kette. Hangar-Plätze wachsen nicht mehr.
import { addCache } from './economy';
import type { GameState } from './state';
import { arealsOf, type ArealDef } from './world';

export type EnergyCoreResult =
  | { kind: 'core'; /** Areal dadurch befreit (erster Energiekern) */ freed: boolean; /** neu geöffnetes Areal */ unlocked: ArealDef | null }
  | { kind: 'cache' };

/** Belohnung am Kern, wenn der Traktorstrahl den Energiekern (bzw. den Cache an seiner Stelle) holt. */
export function coreReward(s: GameState, def: ArealDef): EnergyCoreResult['kind'] {
  return def.kind === 'story' && s.areals[def.id]?.freed ? 'cache' : 'core';
}

/** Energiekern holen: Ressource (+1) bzw. großer Cache; beim ersten Mal Areal befreien und nächstes Areal öffnen. */
export function takeEnergyCore(s: GameState, def: ArealDef): EnergyCoreResult {
  const p = (s.areals[def.id] ??= { run: 0, cleared: [], collected: [] });
  if (coreReward(s, def) === 'cache') {
    addCache(s, def.faction, 'large');
    return { kind: 'cache' };
  }
  s.resources.cores += 1;
  if (p.freed) return { kind: 'core', freed: false, unlocked: null };
  p.freed = true;
  let unlocked: ArealDef | null = null;
  const list = arealsOf(def.faction).filter((a) => a.unlock === 'chain');
  const idx = list.indexOf(def);
  const cur = s.unlocked[def.faction] ?? 1;
  if (idx >= 0 && idx + 1 < list.length && cur < idx + 2) {
    s.unlocked[def.faction] = idx + 2;
    unlocked = list[idx + 1]!;
  }
  return { kind: 'core', freed: true, unlocked };
}
