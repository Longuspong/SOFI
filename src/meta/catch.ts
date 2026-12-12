// Fang nach einem Kampf gegen ein wildes Rudel (game-design 3.2, Klärungsliste 17.7/17.8).
// Rein und deterministisch: Zufall nur über den übergebenen Seed-RNG.
import type { Rng } from '../sim/rng';

export const CATCH_BASE_PM = 60; // 6 %
export const CATCH_PITY_STEP_PM = 20; // +2 Prozentpunkte je Kampf ohne Fang
export const REBOND_MULTIPLIER = 3;
export const REBOND_COOLDOWN_FIGHTS = 10;

export interface CatchState {
  chancePm: number;
  /** Verbleibende Kämpfe bis zum nächsten Rebond-Impuls (0 = bereit). */
  rebondCooldown: number;
}

/** Ein ARC eines Rudels (Fang liefert seinen Bauplan, 3.2). */
export interface ArcRef {
  arcId: string;
}

export interface FightReport {
  wild: boolean;
  won: boolean;
  usedRebond: boolean;
  /** Abgeschaltete ARCs des Rudels. */
  shutDown: ArcRef[];
  /** Alle ARCs des Rudels (für den normalen Wurf). */
  pack: ArcRef[];
}

export function initialCatchState(): CatchState {
  return { chancePm: CATCH_BASE_PM, rebondCooldown: 0 };
}

export function rebondReady(s: CatchState): boolean {
  return s.rebondCooldown === 0;
}

/**
 * Wertet einen Kampf aus. Liefert den neuen Zustand und die gefangenen ARCs (je einer ein Bauplan).
 * Ob daraus ein Bauplan wird oder er (schon gebaut) direkt recycelt wird, entscheidet economy.ts.
 */
export function resolveCatch(s: CatchState, r: FightReport, rng: Rng): { state: CatchState; caught: ArcRef[] } {
  let cooldown = Math.max(0, s.rebondCooldown - 1);
  if (r.usedRebond) cooldown = REBOND_COOLDOWN_FIGHTS;
  if (!r.wild || !r.won) return { state: { chancePm: s.chancePm, rebondCooldown: cooldown }, caught: [] };

  const caught: ArcRef[] = [];
  if (r.shutDown.length > 0) {
    const chance = Math.min(1000, s.chancePm * REBOND_MULTIPLIER);
    for (const w of r.shutDown) if (rng.int(1000) < chance) caught.push(w);
  } else if (r.pack.length > 0 && rng.int(1000) < s.chancePm) {
    caught.push(r.pack[rng.int(r.pack.length)]!);
  }
  const chancePm = caught.length > 0 ? CATCH_BASE_PM : Math.min(1000, s.chancePm + CATCH_PITY_STEP_PM);
  return { state: { chancePm, rebondCooldown: cooldown }, caught };
}
