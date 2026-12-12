// "Automatisch aufstellen" (3.3): feste Regeln nach gesundem Menschenverstand, simuliert nichts.
// Frontliner vorn, Supports dahinter, DPS hinten; innerhalb der Reihe von der Mitte nach außen.
import { colsFromCenter } from './arena';
import type { Placement } from './battle';
import type { ArcClass, ArcDef, WeaponSlot } from './defs';

const ROW_OF: Record<ArcClass, number> = { frontliner: 0, support: 1, specialist: 1, dps: 2 };

export function autoFormation(arcs: { arc: ArcDef; weapon?: WeaponSlot }[]): Placement[] {
  const used = new Set<string>();
  const out: Placement[] = [];
  for (const { arc, weapon } of arcs) {
    let row = ROW_OF[arc.type.arcClass];
    for (let tries = 0; tries < 3; tries++, row = (row + 1) % 3) {
      const cols = colsFromCenter(row);
      const col = cols.find((c) => !used.has(`${c},${row}`));
      if (col !== undefined) {
        used.add(`${col},${row}`);
        out.push({ arc, weapon, col, row });
        break;
      }
    }
  }
  return out;
}
