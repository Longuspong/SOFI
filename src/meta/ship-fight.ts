// Schiffskampf (Nutzer 14.12.2026, game-design 7.2): ein gegnerisches Mutterschiff (Rogue) stellt 5 ARCs,
// gemischt aus Factory 10 und Solaris, in voller Stärke. 5 gegen 5 in der Arena 16 wie im Rudelkampf; beide Seiten
// setzen abwechselnd und sichtbar, der Gegner beginnt. Kernschmelze an, kein Fang, Traits auf beiden Seiten.
// Rein und deterministisch; Längen in Milli-Feldern. Alle Zahlen PH.
import { ALL_ARCS, arcById } from '../data/index';
import { Rng } from '../sim/rng';
import { innerRadius, type ArenaDef } from '../sim/arena';
import type { ArcDef, Faction } from '../sim/defs';
import type { Placement } from '../sim/battle';
import { canPlaceAt } from './pack-fight';
import type { PackMember } from './world';

/** Gegnerische Mutterschiffe in Akt 1 (game-design 4.2): Schrottkutter = Patrouille, Harpunier = Kern Sonnenfeld. */
export type EnemyShip = 'schrottkutter' | 'harpunier';
export const SHIP_NAMES: Record<EnemyShip, string> = { schrottkutter: 'Schrottkutter', harpunier: 'Harpunier' };
/** ARCs je Seite im Schiffskampf. */
export const SHIP_FIGHT_SIZE = 5;
/** Abdrehen vor einer Patrouille kostet diesen Anteil des Naniten-Vorrats (‰ des Maximums, PH). */
export const BREAK_OFF_NANITES_PM = 100;
/** Beute-Faktor eines gewonnenen Schiffskampfs zusätzlich zur Zone (‰, PH: doppelt). */
export const SHIP_LOOT_PM = 2000;
/** Chance auf einen Deluxe-Cache nach einem Sieg (‰, PH); sonst bringt der Harpunier (Kern) einen großen Cache. */
export const SHIP_DELUXE_PM = 250;

/**
 * Aufgebot eines Mutterschiffs (PH): 5 verschiedene ARCs. Harpunier fest 3 Solaris + 2 Factory 10
 * (Solaris Unite Stufe 2, Serienfertigung Stufe 1); Schrottkutter zufällig 1–4 Solaris, Rest Factory 10.
 */
export function shipFleet(seed: number, ship: EnemyShip): PackMember[] {
  const rng = new Rng(seed);
  const sol = ship === 'harpunier' ? 3 : 1 + rng.int(4);
  const pick = (f: Faction, n: number): PackMember[] => {
    const pool = ALL_ARCS.filter((a) => a.faction === f).map((a) => a.id);
    const out: PackMember[] = [];
    while (out.length < n && pool.length) out.push({ arcId: pool.splice(rng.int(pool.length), 1)[0]! });
    return out;
  };
  return [...pick('solaris', sol), ...pick('factory10', SHIP_FIGHT_SIZE - sol)];
}

/** Reihenfolge, in der die gegnerische KI setzt: Frontliner zuerst, dann Spezialisten, DPS, Supports. */
const SET_ORDER: Record<ArcDef['type']['arcClass'], number> = { frontliner: 0, specialist: 1, dps: 2, support: 3 };
export function setOrder(members: readonly PackMember[]): PackMember[] {
  return members.map((m, i) => ({ m, i })).sort((a, b) => SET_ORDER[arcById(a.m.arcId).type.arcClass] - SET_ORDER[arcById(b.m.arcId).type.arcClass] || a.i - b.i).map((x) => x.m);
}

/** Einheit für die Kollisionsprüfung beim Setzen. */
interface Placed {
  x: number;
  y: number;
  radius: number;
  side: 0 | 1;
}

/**
 * Einfache Setz-Regel der gegnerischen KI (PH): Frontliner gehen dicht vor den nächsten eigenen ARC, alle anderen
 * halten etwa ihre Reichweite Abstand dazu und bleiben nah bei der eigenen Gruppe. Ohne eigenen ARC im Feld setzt
 * der Gegner auf eine Seite der Arena. Bewertet feste Kandidatenpunkte (Ring-Raster), deterministisch.
 */
export function enemyPlacePoint(arena: ArenaDef, placed: readonly Placed[], arc: ArcDef, seed: number): { x: number; y: number } | null {
  const rng = new Rng(seed);
  const cx = arena.w / 2;
  const cy = arena.h / 2;
  const R = innerRadius(arena);
  const r = arc.type.radius;
  const mine = placed.filter((u) => u.side === 0);
  const own = placed.filter((u) => u.side === 1);
  const range = arc.weapons.signature.range;
  const front = arc.type.arcClass === 'frontliner';
  const want = front ? r + 900 : Math.max(2500, Math.trunc(range * 0.85));
  const side = rng.int(6283) / 1000;
  const home = own.length
    ? { x: own.reduce((a, u) => a + u.x, 0) / own.length, y: own.reduce((a, u) => a + u.y, 0) / own.length }
    : { x: cx + Math.cos(side) * R * 0.55, y: cy + Math.sin(side) * R * 0.55 };
  let best: { x: number; y: number } | null = null;
  let bestScore = Infinity;
  const jitter = rng.int(628) / 100;
  for (let ring = 0; ring <= 8; ring++) {
    const rr = (R * 0.9 * ring) / 8;
    const steps = ring === 0 ? 1 : ring * 8;
    for (let k = 0; k < steps; k++) {
      const a = jitter + (k * Math.PI * 2) / steps;
      const x = Math.trunc(cx + Math.cos(a) * rr);
      const y = Math.trunc(cy + Math.sin(a) * rr);
      if (!canPlaceAt(arena, placed, x, y, r)) continue;
      const toHome = Math.hypot(x - home.x, y - home.y);
      let score: number;
      if (!mine.length) score = toHome;
      else {
        const near = Math.min(...mine.map((u) => Math.hypot(u.x - x, u.y - y) - u.radius));
        score = Math.abs(near - want) + toHome * (front ? 0.15 : 0.4);
      }
      if (score < bestScore) {
        bestScore = score;
        best = { x, y };
      }
    }
  }
  return best;
}

/** Nächster gegnerischer ARC beim abwechselnden Setzen (null = alle gesetzt oder kein Platz). */
export function nextEnemyPlacement(
  arena: ArenaDef,
  order: readonly PackMember[],
  placed: readonly Placed[],
  enemyCount: number,
  seed: number,
): Placement | null {
  const m = order[enemyCount];
  if (!m) return null;
  const arc = arcById(m.arcId);
  const p = enemyPlacePoint(arena, placed, arc, (seed + Math.imul(enemyCount + 1, 0x9e3779b1)) >>> 0);
  if (!p) return null;
  return { arc, col: 0, row: 0, x: p.x, y: p.y, ...(m.faction ? { faction: m.faction } : {}) };
}

/** Naniten-Kosten fürs Abdrehen (Anteil des Maximums, höchstens der Rest). */
export function breakOffCost(nanites: number, max: number): number {
  return Math.min(nanites, Math.round((max * BREAK_OFF_NANITES_PM) / 1000));
}
