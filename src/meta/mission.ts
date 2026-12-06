// Einsatz mit Abnutzung (game-design 3.1, ENTWURF): rein, ohne DOM.
// Leben bleibt zwischen den Kämpfen beschädigt, Schild lädt voll; ausgefallene ARCs fehlen bis zum Hangar.
import type { GameState, Mission } from './state';

export function startMission(s: GameState, arealId: string): Mission {
  s.mission = { arealId, hp: {}, down: [], at: 'start' };
  return s.mission;
}

/** Rückkehr zum Hangar: alles wird repariert. */
export function endMission(s: GameState): void {
  s.mission = null;
}

/** Einsatz-Aufgebot: der aktive Squad (höchstens Hangar-Plätze). */
export function roster(s: GameState): number[] {
  return s.squads[s.activeSquad]!.formation.map((f) => f.uid).slice(0, s.hangar);
}

export function hpPmOf(s: GameState, uid: number): number {
  return s.mission?.hp[uid] ?? 1000;
}
export function isDown(s: GameState, uid: number): boolean {
  return !!s.mission?.down.includes(uid);
}
/** Einsatzbereite ARCs (nicht ausgefallen). */
export function ready(s: GameState): number[] {
  return roster(s).filter((uid) => !isDown(s, uid));
}

/** Vorschlag für einen Kampf: einsatzbereite ARCs in Squad-Reihenfolge, gesündeste zuerst, höchstens size. */
export function suggestFighters(s: GameState, size: number): number[] {
  const list = ready(s);
  const order = new Map(list.map((uid, i) => [uid, i]));
  return [...list].sort((a, b) => hpPmOf(s, b) - hpPmOf(s, a) || order.get(a)! - order.get(b)!).slice(0, size);
}

/** Ergebnis eines Kampfs in den Einsatz übernehmen. */
export function recordFight(s: GameState, result: { uid: number; alive: boolean; hpPm: number }[]): void {
  const m = s.mission;
  if (!m) return;
  for (const r of result) {
    if (!r.alive) {
      if (!m.down.includes(r.uid)) m.down.push(r.uid);
      delete m.hp[r.uid];
    } else if (r.hpPm >= 1000) delete m.hp[r.uid];
    else m.hp[r.uid] = Math.max(1, r.hpPm);
  }
}
