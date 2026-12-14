// Kapsel-Fang (Nutzer 13./14.12.2026, ersetzt den Zufallsfang mit Pity): Der Operator löst im Rudelkampf einmal
// je Kampf den Rebond-Impuls aus; jeder wilde ARC unter 30 % Integrität kommt in eine Kapsel, die dreimal ruckelt
// (Würfe in der Simulation, battle.ts). Gelingt es, fliegt die Kapsel weg: Fang sicher, auch wenn man danach
// gegen die Drohnen verliert. Platzt sie auf, kämpft der ARC weiter. Ohne Kapsel kein Fang.
// Abklingzeit 7 Kämpfe **nur nach gelungenem Fang** (gegen Frust); ein Schiffskampf zählt doppelt,
// in Schiffskämpfen kann man nicht fangen. Rein und deterministisch.

import type { Faction } from '../sim/defs';

/** Abklingzeit des Rebond-Impulses in Kämpfen (Nutzer 13.12.2026: 7). */
export const REBOND_COOLDOWN_FIGHTS = 7;
/** So viele Kämpfe zählt ein Schiffskampf für die Abklingzeit. */
export const SHIP_FIGHT_WEIGHT = 2;

export interface CatchState {
  /** Verbleibende Kämpfe bis zum nächsten Rebond-Impuls (0 = bereit). */
  rebondCooldown: number;
}

/** Ein ARC eines Rudels (Fang liefert seinen Bauplan, 3.2). */
export interface ArcRef {
  arcId: string;
  /** Fraktion des Exemplars, wenn sie von der des ARCs abweicht (14.12.2026). */
  faction?: Faction;
}

export interface FightReport {
  /** Kampf gegen ein wildes Rudel (nur dort ist der Kapsel-Fang möglich). */
  wild: boolean;
  /** Schiffskampf: zählt doppelt für die Abklingzeit, kein Fang. */
  ship?: boolean;
  usedRebond: boolean;
  /** Gefangene ARCs des Rudels (Kapsel weggeflogen). */
  captured: ArcRef[];
}

export function initialCatchState(): CatchState {
  return { rebondCooldown: 0 };
}

export function rebondReady(s: CatchState): boolean {
  return s.rebondCooldown === 0;
}

/** Wertet einen Kampf aus: neue Abklingzeit und gefangene ARCs (je einer ein Bauplan, economy.ts). */
export function resolveCatch(s: CatchState, r: FightReport): { state: CatchState; caught: ArcRef[] } {
  let cooldown = Math.max(0, s.rebondCooldown - (r.ship ? SHIP_FIGHT_WEIGHT : 1));
  const canCatch = r.wild && !r.ship;
  if (canCatch && r.captured.length > 0) cooldown = REBOND_COOLDOWN_FIGHTS; // nur nach gelungenem Fang
  return { state: { rebondCooldown: cooldown }, caught: canCatch ? [...r.captured] : [] };
}
