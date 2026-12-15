// Einsatz mit Abnutzung (game-design 3.1, ENTWURF): rein, ohne DOM.
// Leben bleibt zwischen den Kämpfen beschädigt, Schild lädt voll; ausgefallene ARCs fehlen bis zum Hangar.
import { arcById } from '../data/index';
import { ownedArc, type GameState, type Mission } from './state';

/** Naniten-Vorrat je Einsatz in ‰ der summierten Integrität des Aufgebots (13.12.2026: einmal voll, PH). */
export const NANITE_POOL_PM = 1000;

export function startMission(s: GameState, arealId: string): Mission {
  s.mission = { arealId, hp: {}, down: [], ship: null };
  initNanites(s, s.mission);
  return s.mission;
}

/** Leben (ohne Schild) eines ARCs in Integritätspunkten. */
function maxHpOf(s: GameState, uid: number): number {
  const a = ownedArc(s, uid);
  if (!a) return 0;
  const st = arcById(a.arcId).stats;
  return st.integrity - Math.trunc((st.integrity * st.spShare) / 1000);
}

function initNanites(s: GameState, m: Mission): void {
  const total = roster(s).reduce((sum, uid) => {
    const a = ownedArc(s, uid);
    return sum + (a ? arcById(a.arcId).stats.integrity : 0);
  }, 0);
  m.nanitesMax = Math.round((total * NANITE_POOL_PM) / 1000);
  m.nanites = m.nanitesMax;
}

/** Naniten-Vorrat [aktuell, maximal]; ältere Einsätze ohne Vorrat bekommen ihn voll. */
export function nanitesOf(s: GameState): [number, number] {
  const m = s.mission;
  if (!m) return [0, 0];
  if (m.nanites === undefined || m.nanitesMax === undefined) initNanites(s, m);
  return [m.nanites!, m.nanitesMax!];
}

export interface NaniteRepair {
  /** reparierte ARCs: Leben vorher/nachher in ‰ */
  arcs: { uid: number; fromPm: number; toPm: number }[];
  /** Vorrat vorher/nachher und Maximum */
  before: number;
  after: number;
  max: number;
}

/**
 * Auto-Reparatur nach einem Kampf: verletzte, einsatzbereite ARCs (in Aufgebots-Reihenfolge) werden mit Naniten
 * aufgefüllt, bis der Vorrat leer ist. Ausgefallene ARCs repariert erst der Hangar.
 */
export function repairWithNanites(s: GameState): NaniteRepair | null {
  const m = s.mission;
  if (!m) return null;
  const [before, max] = nanitesOf(s);
  let pool = before;
  const arcs: NaniteRepair['arcs'] = [];
  for (const uid of ready(s)) {
    const fromPm = hpPmOf(s, uid);
    if (fromPm >= 1000 || pool <= 0) continue;
    const hpMax = maxHpOf(s, uid);
    const need = Math.ceil(((1000 - fromPm) * hpMax) / 1000);
    const use = Math.min(need, pool);
    pool -= use;
    const toPm = use >= need ? 1000 : Math.min(999, fromPm + Math.floor((use * 1000) / Math.max(1, hpMax)));
    if (toPm >= 1000) delete m.hp[uid];
    else m.hp[uid] = toPm;
    arcs.push({ uid, fromPm, toPm });
  }
  m.nanites = pool;
  return arcs.length ? { arcs, before, after: pool, max } : null;
}

/** Naniten verbrauchen (z. B. gescheitertes Kern-Rätsel, 15.12.2026). Gibt die tatsächlich abgezogene Menge zurück. */
export function spendNanites(s: GameState, amount: number): number {
  const m = s.mission;
  if (!m) return 0;
  const [cur] = nanitesOf(s);
  const use = Math.max(0, Math.min(cur, amount));
  m.nanites = cur - use;
  return use;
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
