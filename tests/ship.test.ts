import { describe, expect, it } from 'vitest';
import { newGame } from '../src/meta/state';
import { applyFight, SHIP_LOOT_PER_ARC } from '../src/meta/economy';
import { canPlaceAt, packArena } from '../src/meta/pack-fight';
import { breakOffCost, nextEnemyPlacement, setOrder, shipFleet, SHIP_FIGHT_SIZE } from '../src/meta/ship-fight';
import { createBattle, runToEnd, type Placement } from '../src/sim/battle';
import { arcById } from '../src/data/index';
import { KALIBER, MOLOK, TROMBUS } from '../src/data/factory10';
import { CHLORA, FLARE } from '../src/data/solaris';

const placedOf = (mine: Placement[], enemy: Placement[]) => [
  ...mine.map((p) => ({ x: p.x!, y: p.y!, radius: p.arc.type.radius, side: 0 as const })),
  ...enemy.map((p) => ({ x: p.x!, y: p.y!, radius: p.arc.type.radius, side: 1 as const })),
];

describe('Schiffskampf (14.12.2026)', () => {
  it('Aufgebot: 5 verschiedene ARCs, Harpunier 3 Solaris + 2 F10, Schrottkutter gemischt; deterministisch', () => {
    for (let seed = 1; seed < 30; seed++) {
      const h = shipFleet(seed, 'harpunier');
      expect(h.length).toBe(SHIP_FIGHT_SIZE);
      expect(h.filter((m) => arcById(m.arcId).faction === 'solaris').length).toBe(3);
      const k = shipFleet(seed, 'schrottkutter');
      expect(new Set(k.map((m) => m.arcId)).size).toBe(5);
      const sol = k.filter((m) => arcById(m.arcId).faction === 'solaris').length;
      expect(sol).toBeGreaterThanOrEqual(1);
      expect(sol).toBeLessThanOrEqual(4);
      expect(shipFleet(seed, 'schrottkutter')).toEqual(k);
    }
  });

  it('Setz-Reihenfolge: Frontliner zuerst', () => {
    const o = setOrder([{ arcId: 'sol-chlora' }, { arcId: 'f10-molok' }, { arcId: 'sol-flare' }]);
    expect(o[0]!.arcId).toBe('f10-molok');
  });

  it('abwechselnd setzen: gegnerische Punkte sind gültig, Frontliner geht nah ran, alles deterministisch', () => {
    const arena = packArena(7, 2);
    const order = setOrder(shipFleet(3, 'harpunier'));
    const mineArcs = [MOLOK, KALIBER, TROMBUS, CHLORA, FLARE];
    const run = () => {
      const mine: Placement[] = [];
      const enemy: Placement[] = [];
      for (let i = 0; i < 5; i++) {
        const e = nextEnemyPlacement(arena, order, placedOf(mine, enemy), enemy.length, 99);
        expect(e).not.toBeNull();
        expect(canPlaceAt(arena, placedOf(mine, enemy), e!.x!, e!.y!, e!.arc.type.radius)).toBe(true);
        enemy.push(e!);
        // eigener ARC: gegenüber in der Arena, auf einen freien Punkt
        const arc = mineArcs[i]!;
        for (let t = 0; t < 200; t++) {
          const x = Math.trunc(arena.w / 2 + Math.cos(t) * (2000 + t * 30));
          const y = Math.trunc(arena.h / 2 + Math.sin(t) * (2000 + t * 30));
          if (canPlaceAt(arena, placedOf(mine, enemy), x, y, arc.type.radius)) {
            mine.push({ arc, col: 0, row: 0, x, y });
            break;
          }
        }
      }
      expect(nextEnemyPlacement(arena, order, placedOf(mine, enemy), enemy.length, 99)).toBeNull();
      return { mine, enemy };
    };
    const a = run();
    expect(run()).toEqual(a);
    // Kampf 5 gegen 5 mit Traits auf beiden Seiten und Kernschmelze endet mit Sieg oder Niederlage
    const b = createBattle({ seed: 1, arena, traits: [true, true], sides: [a.mine, a.enemy] });
    runToEnd(b);
    expect(['victory', 'defeat']).toContain(b.outcome);
    expect(b.events.some((e) => e.t === 'trait' && e.side === 1)).toBe(true);
  });

  it('Abdrehen kostet 10 % des Naniten-Vorrats (höchstens den Rest)', () => {
    expect(breakOffCost(800, 1000)).toBe(100);
    expect(breakOffCost(40, 1000)).toBe(40);
  });

  it('Beute: Schrott und Bauteile je ARC, kein Fang, zählt doppelt für die Abklingzeit', () => {
    const s = newGame(2);
    s.catch.rebondCooldown = 5;
    const pack = shipFleet(1, 'schrottkutter');
    const r = applyFight(s, { won: true, usedRebond: false, ship: true, faction: 'solaris', pack, captured: [{ arcId: 'sol-flare' }], lootPm: 1000 });
    expect(r.loot).toEqual({ scrap: SHIP_LOOT_PER_ARC.scrap! * 5, parts: SHIP_LOOT_PER_ARC.parts! * 5 });
    expect(r.catches).toEqual([]);
    expect(s.catch.rebondCooldown).toBe(3);
  });
});
