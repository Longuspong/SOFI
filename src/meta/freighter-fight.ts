// Kämpfe im Frachter (Tutorial Schritt 3, docs/tutorial-frachter.md): Security-Drohnen an den Sperren 1–3.
// Rein und deterministisch, keine Darstellung. Längen in Milli-Feldern. Zahlen sind Platzhalter (PH).
import { ALL_ARCS } from '../data/index';
import { DRONE_NAMES, makeDrone } from '../data/drones';
import { contain, innerRadius, roundArena, withObstacles, type ArenaDef } from '../sim/arena';
import type { Placement } from '../sim/battle';
import type { ArcDef, DroneKind } from '../sim/defs';
import { PACK_ARENA_SIZE } from './pack-fight';
import { FREIGHTER_STATIONS, type FreighterPicks, type StationRole } from './freighter';

/**
 * Anteil der Security-Drohnen am gedachten F10-Durchschnitts-ARC (‰, PH). Nutzer 15.12.2026: „Werte nach einem
 * gedachten Durchschnitts-ARC von Factory 10“; sie begleiten keinen ARC, die 35-%-Regel greift nicht. Die
 * Abweichungen je Art (Schützer mehr Integrität, weniger Schaden) gelten wie bei allen Drohnen.
 * PH 50 % (Simulation 15.12.2026, docs/entscheidungen.md): bei 100 % enden Sperre 1 mit Molok und Sperre 2 fast immer
 * festgefahren (Reparatur-Drohne heilt schneller, als das Team Schaden macht).
 */
export const SECURITY_SHARE_PM = 500;
/** Frachtkisten in der Tutorial-Arena (F4, Anzahl PH). */
export const FREIGHTER_ARENA_CRATES = 3;

/**
 * Grundgerüst des Durchschnitts-ARCs (Reichweite, Angriffstempo, Typ, Passiven): fest Molok, damit die Security-Drohnen
 * nicht von der Reihenfolge der Daten abhängen (bisher implizit der erste F10-ARC, also ebenfalls Molok).
 */
export const AVERAGE_F10_BASE = 'f10-molok';

/** Gedachter Durchschnitts-ARC von Factory 10: Mittel aus Integrität, Rüstung und Schaden je Sekunde aller F10-ARCs. */
export function averageF10(): ArcDef {
  const f10 = ALL_ARCS.filter((a) => a.faction === 'factory10');
  const mean = (f: (a: ArcDef) => number) => f10.reduce((s, a) => s + f(a), 0) / f10.length;
  const dps = mean((a) => {
    const w = a.weapons.signature;
    return (w.damage * (w.hitsPerAttack ?? 1) * w.attackSpeed) / 100;
  });
  const base = f10.find((a) => a.id === AVERAGE_F10_BASE)!;
  const sig = base.weapons.signature;
  return {
    ...base,
    id: 'f10-average',
    name: 'F10-Durchschnitt',
    stats: { ...base.stats, integrity: Math.round(mean((a) => a.stats.integrity)), armor: Math.round(mean((a) => a.stats.armor)) },
    weapons: { ...base.weapons, signature: { ...sig, hitsPerAttack: 1, damage: (dps * 100) / sig.attackSpeed } },
  };
}

/**
 * Drohnen-Arten einer Sperre: 'dps' richtet sich nach dem gewählten DPS (Hysterio → Nahkampf, Kaliber → Fernkampf;
 * ohne Wahl Nahkampf).
 */
export function securityKinds(drones: readonly ('guard' | 'repair' | 'dps')[], picks: FreighterPicks): DroneKind[] {
  return drones.map((k) => (k === 'dps' ? (picks.dps === 'f10-kaliber' ? 'ranged' : 'melee') : k));
}

/** Security-Drohne: Factory-10-Drohne der Art mit den Werten des Durchschnitts-ARCs (SECURITY_SHARE_PM). */
export function securityDrone(kind: DroneKind): ArcDef {
  const d = makeDrone(kind, 'factory10', averageF10(), 0, SECURITY_SHARE_PM);
  return { ...d, name: `Security-${DRONE_NAMES[kind]}` };
}

/** Arena der Frachter-Kämpfe: Sechseck 16 wie im Rudelkampf, Hindernisse als Frachtkisten (F4). */
export function freighterArena(seed: number): ArenaDef {
  return { ...withObstacles(roundArena('hex', PACK_ARENA_SIZE, 'frontal', true), seed, FREIGHTER_ARENA_CRATES), fence: false, look: 'crate' };
}

/**
 * Aufstellung der Security-Drohnen: nebeneinander in der oberen Hälfte, Schützer vorn (zur Mitte),
 * Reparatur und Schaden dahinter. Der Spieler setzt frei (unten ist Platz).
 */
export function securityPlacements(kinds: readonly DroneKind[], arena: ArenaDef): Placement[] {
  const cx = arena.w / 2;
  const cy = arena.h / 2;
  const R = innerRadius(arena);
  const n = kinds.length;
  return kinds.map((kind, i) => {
    const arc = securityDrone(kind);
    const x = cx + (i - (n - 1) / 2) * 2600;
    const y = cy + R * (kind === 'guard' ? 0.38 : 0.6);
    const free = (px: number, py: number) => arena.obstacles.every((o) => Math.hypot(o.x - px, o.y - py) >= o.r + arc.type.radius + 300);
    let p = { x, y };
    for (let t = 0; t < 24 && !free(p.x, p.y); t++) p = { x: x + ((t % 2 ? 1 : -1) * Math.ceil((t + 1) / 2) * 500), y };
    const q = contain(arena, Math.trunc(p.x), Math.trunc(p.y), arc.type.radius);
    return { arc, col: 0, row: 0, x: q.x, y: q.y };
  });
}

/** Tutorial-Team in Stations-Reihenfolge (DPS, Frontliner, Support), nur die gewählten. */
export function tutorialTeam(picks: FreighterPicks): { role: StationRole; arcId: string }[] {
  return FREIGHTER_STATIONS.flatMap((st) => (picks[st.role] ? [{ role: st.role, arcId: picks[st.role]! }] : []));
}
