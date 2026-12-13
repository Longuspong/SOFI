// Mutterschiffe: alle Modelle bauen in beiden Detailstufen und allen Zuständen, Kartenstufe im Budget.
import { describe, expect, it } from 'vitest';
import { SHIPS, buildShip } from '../src/render/ships/index.js';

describe('Mutterschiff-Modelle', () => {
  it('bauen in allen Zuständen und Detailstufen', () => {
    for (const def of Object.values(SHIPS)) {
      for (const st of def.states?.map((s) => s.key) ?? ['normal']) {
        for (const lod of [0, 1] as const) {
          const m = buildShip(def, { lod, state: st });
          expect(m.tris, `${def.id} ${st} ${lod}`).toBeGreaterThan(200);
          m.update(1, 0.016);
        }
      }
    }
  });
  it('Kartenstufe hält das Budget (≤ 3 k Dreiecke je Schiff)', () => {
    for (const def of Object.values(SHIPS)) {
      const m = buildShip(def, { lod: 1 });
      expect(m.tris, def.id).toBeLessThanOrEqual(3000);
    }
  });
});
