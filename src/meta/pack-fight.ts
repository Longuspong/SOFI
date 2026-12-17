// Rudelkampf (13.12.2026): Aufstellung eines wilden Rudels (1–2 ARCs + Drohnen) in der Arena 13 (17.12.2026, bisher 16).
// Rein und deterministisch; Längen in Milli-Feldern.
import { arcById } from '../data/index';
import { makeDrone } from '../data/drones';
import { Rng } from '../sim/rng';
import { contain, innerRadius, roundArena, withObstacles, type ArenaDef } from '../sim/arena';
import type { Placement } from '../sim/battle';
import type { PackDrone, PackFormation, PackMember } from './world';

/** Rudelkämpfe: Sechseck mit 13 Feldern zwischen den flachen Kanten (Nutzer 17.12.2026; bisher 16 = Hysterio-Strahl). */
export const PACK_ARENA_SIZE = 13_000;
/** Zusätzlicher Abstand zwischen zwei Einheiten beim Setzen (reservierter Platz, PH). */
export const PLACE_GAP = 150;

export function packArena(seed: number, obstacles: number): ArenaDef {
  return withObstacles(roundArena('hex', PACK_ARENA_SIZE, 'frontal', true), seed, obstacles);
}

export interface PackSpec {
  members: readonly PackMember[];
  drones: readonly PackDrone[];
  formation: PackFormation;
  /** Verschleiß der ARCs in % */
  wear: number;
}

/** Einheiten des Rudels (ARCs zuerst, dann Drohnen) mit Verschleiß; Drohnen nehmen 35 % des verschlissenen ARCs. */
export function packUnits(p: PackSpec): Omit<Placement, 'col' | 'row'>[] {
  const wearPm = p.wear * 10;
  const arcs = p.members.map((m) => arcById(m.arcId));
  // Fraktion des Exemplars (F10-ARC in Solaris-Optik, 14.12.2026); Drohnen in der Fraktion ihres ARCs
  const facs = p.members.map((m, i) => m.faction ?? arcs[i]!.faction);
  return [
    ...arcs.map((arc, i) => ({ arc, wearPm, ...(p.members[i]!.faction ? { faction: facs[i] } : {}) })),
    ...p.drones.map((d) => {
      const li = arcs[d.lead] ? d.lead : 0;
      return { arc: makeDrone(d.kind, facs[li]!, arcs[li]!, wearPm) };
    }),
  ];
}

/**
 * Positionen des Rudels je Aufstellung:
 * - spread: quer übers Feld verteilt (Abstand zueinander), der Spieler setzt in die Lücken
 * - corner: zusammen in einer Ecke
 * - surround: rundherum am Rand, der Spieler steht in der Mitte
 */
export function packPlacements(p: PackSpec, arena: ArenaDef, seed: number): Placement[] {
  const units = packUnits(p);
  const rng = new Rng(seed);
  const cx = arena.w / 2;
  const cy = arena.h / 2;
  const R = innerRadius(arena);
  const pts: { x: number; y: number }[] = [];
  const clear = (x: number, y: number, d: number) =>
    pts.every((q) => Math.hypot(q.x - x, q.y - y) >= d) && arena.obstacles.every((o) => Math.hypot(o.x - x, o.y - y) >= o.r + 800);
  const n = units.length;
  if (p.formation === 'surround') {
    const a0 = rng.int(6283) / 1000;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i * Math.PI * 2) / n;
      pts.push({ x: cx + Math.cos(a) * R * 0.78, y: cy + Math.sin(a) * R * 0.78 });
    }
  } else if (p.formation === 'corner') {
    const a = rng.int(6283) / 1000;
    const hx = cx + Math.cos(a) * R * 0.6;
    const hy = cy + Math.sin(a) * R * 0.6;
    pts.push({ x: hx, y: hy });
    for (let i = 1; i < n; i++) {
      for (let t = 0; t < 60; t++) {
        const b = rng.int(6283) / 1000;
        const r = 1300 + rng.int(1400) + t * 20;
        const x = hx + Math.cos(b) * r;
        const y = hy + Math.sin(b) * r;
        if (clear(x, y, 1250) || t === 59) {
          pts.push({ x, y });
          break;
        }
      }
    }
  } else {
    for (let i = 0; i < n; i++) {
      for (let t = 0; t < 120; t++) {
        const b = rng.int(6283) / 1000;
        const r = Math.sqrt(rng.int(1000) / 1000) * R * 0.85;
        const x = cx + Math.cos(b) * r;
        const y = cy + Math.sin(b) * r;
        if (clear(x, y, 3500 - t * 15) || t === 119) {
          pts.push({ x, y });
          break;
        }
      }
    }
  }
  return units.map((u, i) => {
    const q = contain(arena, Math.trunc(pts[i]!.x), Math.trunc(pts[i]!.y), u.arc.type.radius);
    return { ...u, col: 0, row: 0, x: q.x, y: q.y };
  });
}

/** Freies Setzen: darf ein eigener ARC (Radius r) hier stehen? Nicht auf Hindernissen, nicht auf anderen; zu Gegnern nur Kollisionsplatz. */
export function canPlaceAt(
  arena: ArenaDef,
  others: readonly { x: number; y: number; radius: number; side: 0 | 1 }[],
  x: number,
  y: number,
  r: number,
): boolean {
  const c = contain(arena, x, y, r);
  if (Math.abs(c.x - x) > 1 || Math.abs(c.y - y) > 1) return false;
  if (arena.obstacles.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + r + PLACE_GAP)) return false;
  // Nur der Kollisionsplatz ist reserviert, auch gegenüber Gegnern (Nutzer 14.12.2026; bisher 3 Felder Abstand zu Gegnern)
  return others.every((u) => Math.hypot(u.x - x, u.y - y) >= u.radius + r + PLACE_GAP);
}
