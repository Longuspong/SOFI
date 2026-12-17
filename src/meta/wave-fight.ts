// Wellenrudel (14.12.2026): Kern-Herausforderung der Absturzstelle. Nähert man sich dem Frachterwrack, kommt das
// Rudel in drei Wellen, nacheinander, jede von einer anderen Seite. Arena = das Gelände rund ums Wrack, kein Zaun.
// Zwischen den Wellen eine kurze Pause, in der die Simulation steht (auch der Timepuls). Kein Kapsel-Fang;
// die Naniten reparieren erst nach dem ganzen Kampf. Rein und deterministisch; Längen in Milli-Feldern.
import { arcById } from '../data/index';
import { droneCore, droneExtras, makeDrone } from '../data/drones';
import { Rng } from '../sim/rng';
import { contain, innerRadius, roundArena, type ArenaDef, type Obstacle } from '../sim/arena';
import { WAVE_BREAK_MS, type Placement } from '../sim/battle';
import type { DroneKind } from '../sim/defs';
import { blockedAt, placeOf, rollPack, type DeckMap, type IslandMap, type TerrainNode } from './world';

type PackNode = Extract<TerrainNode, { kind: 'pack' }>;

/** Arena des Wellenkampfs: Kreis mit 13 Feldern Durchmesser (wie das Rudel-Sechseck, 17.12.2026), ohne Zaun. */
export const WAVE_ARENA_SIZE = 13_000;
/** Pause zwischen zwei Wellen (ms, PH; Wert in der Simulation). */
export const WAVE_PAUSE_MS = WAVE_BREAK_MS;
/** Abstand der Gelände-Proben für Hindernisse (Milli-Felder). */
const SAMPLE = 1000;
/** Radius eines Hindernisses je gesperrter Probe (Milli-Felder). */
const SAMPLE_R = 620;

/** Eine Welle: ARC (oder keiner, nur Drohnen eines ARCs), Drohnen, Verschleiß in %. */
export interface Wave {
  /** ARC der Welle; bei reinen Drohnen-Wellen der ARC, dessen Drohnen kommen. */
  arcId: string;
  /** Kommt der ARC selbst mit (false = nur seine Drohnen)? */
  withArc: boolean;
  drones: DroneKind[];
  wear: number;
}

/**
 * Wellen des Kern-Rudels (PH, Nutzer 14.12.2026):
 * 1. drei Drohnen des Kern-ARCs (A)
 * 2. ARC A (Verschleiß der Tiefe) mit seinem Drohnen-Kern und einer Drohne mehr
 * 3. ein zweiter, weniger verschlissener ARC (B, Verschleiß des Kerns) mit Kern und zwei Drohnen mehr
 *    (Alphas sind noch nicht konzipiert, story.md K9)
 */
export function crashWaves(map: IslandMap, n: PackNode, seed: number): Wave[] {
  const def = map.def;
  const rng = new Rng(seed);
  const a = n.members[0]!.arcId;
  // B: an derselben Stelle nach den Begegnungsregeln gezogen, ein anderer ARC als A
  let b = a;
  const at = placeOf(map.plan, map.nodes, map.start, n);
  for (let t = 0; t < 12 && b === a; t++) b = rollPack(rng, def, at)[0]!.arcId;
  const fill = (id: string, extra: number): DroneKind[] => {
    const e = droneExtras(id);
    return [...droneCore(id), ...Array.from({ length: extra }, (_, i) => e[i % e.length]!)];
  };
  const w1 = [...droneCore(a), droneExtras(a)[0]!].slice(0, 3);
  return [
    { arcId: a, withArc: false, drones: w1, wear: def.wear[2] },
    { arcId: a, withArc: true, drones: fill(a, 1), wear: def.wear[2] },
    { arcId: b, withArc: true, drones: fill(b, 2), wear: def.wear[3] },
  ];
}

/**
 * Arena aus dem Gelände um das Kern-Rudel: gesperrte Stellen der Insel (Fels, Fluss, Wrack) werden zu Hindernissen.
 * Arena-Mitte = Ort des Rudels; +x = Welt-x, +y = Welt-(−z) (wie die Ansicht von oben).
 */
export function waveArena(map: Pick<IslandMap, 'plan'> | Pick<DeckMap, 'deck'>, at: { x: number; z: number }): ArenaDef {
  const arena = roundArena('circle', WAVE_ARENA_SIZE, 'frontal', false);
  const cx = arena.w / 2;
  const cy = arena.h / 2;
  const R = innerRadius(arena);
  const obstacles: Obstacle[] = [];
  for (let y = SAMPLE / 2; y < arena.h; y += SAMPLE) {
    for (let x = SAMPLE / 2; x < arena.w; x += SAMPLE) {
      if (Math.hypot(x - cx, y - cy) > R - 300) continue;
      if (!blockedAt(map, at.x + (x - cx) / 1000, at.z - (y - cy) / 1000, 0)) continue;
      obstacles.push({ x, y, r: SAMPLE_R });
    }
  }
  return { ...arena, obstacles };
}

/** Freie Stelle (kein Hindernis in der Nähe)? */
function open(arena: ArenaDef, x: number, y: number, gap: number): boolean {
  return arena.obstacles.every((o) => Math.hypot(o.x - x, o.y - y) >= o.r + gap);
}

/**
 * Aufstellung aller Wellen: jede kommt von einer anderen Seite (120° versetzt) und steht dort zusammen am Rand.
 * Welle 1 steht von Anfang an im Feld, die anderen warten (Placement.wave).
 */
export function wavePlacements(waves: readonly Wave[], arena: ArenaDef, seed: number): Placement[] {
  const rng = new Rng(seed);
  const cx = arena.w / 2;
  const cy = arena.h / 2;
  const R = innerRadius(arena);
  const a0 = rng.int(6283) / 1000;
  const out: Placement[] = [];
  waves.forEach((w, wi) => {
    const lead = arcById(w.arcId);
    const wearPm = w.wear * 10;
    const units = [...(w.withArc ? [lead] : []), ...w.drones.map((k) => makeDrone(k, lead.faction, lead, wearPm))];
    const ang = a0 + (wi * Math.PI * 2) / waves.length;
    // Sammelpunkt am Rand: so weit außen wie frei
    let hx = cx;
    let hy = cy;
    for (const k of [0.8, 0.72, 0.64, 0.56, 0.48, 0.4]) {
      hx = cx + Math.cos(ang) * R * k;
      hy = cy + Math.sin(ang) * R * k;
      if (open(arena, hx, hy, 900)) break;
    }
    const pts: { x: number; y: number }[] = [];
    units.forEach((arc, i) => {
      let p = { x: hx, y: hy };
      if (i > 0) {
        for (let t = 0; t < 80; t++) {
          const b = rng.int(6283) / 1000;
          const r = 1200 + rng.int(1300) + t * 25;
          const x = hx + Math.cos(b) * r;
          const y = hy + Math.sin(b) * r;
          const ok = open(arena, x, y, 700) && pts.every((q) => Math.hypot(q.x - x, q.y - y) >= 1200);
          if (ok || t === 79) {
            p = { x, y };
            break;
          }
        }
      }
      pts.push(p);
      const q = contain(arena, Math.trunc(p.x), Math.trunc(p.y), arc.type.radius);
      out.push({ arc, col: 0, row: 0, x: q.x, y: q.y, wave: wi, ...(arc === lead ? { wearPm } : {}) });
    });
  });
  return out;
}
