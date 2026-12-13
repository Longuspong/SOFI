// Kapsel-Fang (Nutzer 13.12.2026, ersetzt den Zufallsfang mit Pity): Der Operator löst im Rudelkampf den
// Rebond-Impuls aus; jeder wilde ARC unter 30 % Integrität wird in eine Kapsel gepackt und fliegt vom Feld.
// Der Fang ist sicher, sobald die Kapsel startet, auch wenn man danach gegen die Drohnen verliert.
// Ohne Kapsel gibt es keinen Fang. Danach lädt der Impuls 7 Kämpfe; ein Schiffskampf zählt doppelt,
// in Schiffskämpfen kann man nicht fangen. Rein und deterministisch.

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
}

export interface FightReport {
  /** Kampf gegen ein wildes Rudel (nur dort ist der Kapsel-Fang möglich). */
  wild: boolean;
  /** Schiffskampf: zählt doppelt für die Abklingzeit, kein Fang. */
  ship?: boolean;
  usedRebond: boolean;
  /** In Kapseln gepackte ARCs des Rudels. */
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
  if (canCatch && r.usedRebond) cooldown = REBOND_COOLDOWN_FIGHTS;
  return { state: { rebondCooldown: cooldown }, caught: canCatch ? [...r.captured] : [] };
}
