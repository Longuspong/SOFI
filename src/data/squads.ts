// Standard-Squads für Prototyp, CLI und Balancing (Aufstellung nach gesundem Menschenverstand).
import type { Placement } from '../sim/battle';
import type { Battleframe } from '../sim/defs';
import { HYSTERIO, KALIBER, KINGX, MOLOK, ROTOR, TROMBUS } from './factory10';
import { BAOBAB, BLOOM, CHLORA, FLARE, TENDRIL, ZENITH } from './solaris';

export type SquadName = 'f10' | 'sol';

export function squadOf(name: SquadName, frame: Battleframe): Placement[] {
  const [fa, fb, sa, sb, da, db] =
    name === 'f10' ? [MOLOK, KINGX, TROMBUS, ROTOR, KALIBER, HYSTERIO] : [BAOBAB, TENDRIL, CHLORA, BLOOM, ZENITH, FLARE];
  return [
    { arc: fa, frame, col: 2, row: 0 },
    { arc: fb, frame, col: 4, row: 0 },
    { arc: sa, frame, col: 2, row: 1 },
    { arc: sb, frame, col: 3, row: 1 },
    { arc: da, frame, col: 2, row: 2 },
    { arc: db, frame, col: 4, row: 2 },
  ];
}
