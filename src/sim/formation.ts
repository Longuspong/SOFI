// "Automatisch aufstellen" (3.3): feste Regeln nach gesundem Menschenverstand, simuliert nichts.
// Frontliner vorn, Supports dahinter, DPS hinten; innerhalb der Reihe von der Mitte nach außen.
import type { Placement } from './battle';
import type { ArcClass, ArcDef, Battleframe } from './defs';

const ROW_OF: Record<ArcClass, number> = { frontliner: 0, support: 1, specialist: 1, dps: 2 };
const COLS_EVEN = [3, 2, 4, 1, 5, 0, 6];
const COLS_ODD = [2, 3, 1, 4, 0, 5];

export function autoFormation(arcs: { arc: ArcDef; frame: Battleframe }[]): Placement[] {
  const used = new Set<string>();
  const out: Placement[] = [];
  for (const { arc, frame } of arcs) {
    let row = ROW_OF[arc.type.arcClass];
    for (let tries = 0; tries < 3; tries++, row = (row + 1) % 3) {
      const cols = row % 2 === 0 ? COLS_EVEN : COLS_ODD;
      const col = cols.find((c) => !used.has(`${c},${row}`));
      if (col !== undefined) {
        used.add(`${col},${row}`);
        out.push({ arc, frame, col, row });
        break;
      }
    }
  }
  return out;
}
