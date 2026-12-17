import { describe, expect, it } from 'vitest';
import { newGame } from '../src/meta/state';
import { nanitesOf, recordFight, repairWithNanites, roster, startMission, hpPmOf } from '../src/meta/mission';
import { canPlaceAt, PLACE_GAP, packArena, packPlacements, PACK_ARENA_SIZE } from '../src/meta/pack-fight';
import { AREALS, arealSeed, generateAreal } from '../src/meta/world';
import { createBattle, runToEnd } from '../src/sim/battle';
import { edgeClearance } from '../src/sim/arena';
import { KALIBER, MOLOK, TROMBUS } from '../src/data/factory10';

describe('Rudelkampf (13.12.2026)', () => {
  const spec = { members: [{ arcId: 'sol-tendril' }], drones: [{ kind: 'melee', lead: 0 }, { kind: 'guard', lead: 0 }, { kind: 'repair', lead: 0 }], wear: 30 } as const;

  it('Arena 13; jede Aufstellung liegt in der Arena und überlappt nicht', () => {
    const arena = packArena(11, 2);
    expect(arena.h).toBe(PACK_ARENA_SIZE);
    for (const formation of ['spread', 'corner', 'surround'] as const) {
      const ps = packPlacements({ ...spec, drones: [...spec.drones], formation }, arena, 5);
      expect(ps.length).toBe(4);
      for (const p of ps) expect(edgeClearance(arena, p.x!, p.y!)).toBeGreaterThanOrEqual(p.arc.type.radius - 1);
      // ARC mit Verschleiß, Drohnen ohne
      expect(ps[0]!.wearPm).toBe(300);
      expect(ps.slice(1).every((p) => !p.wearPm && p.arc.drone)).toBe(true);
    }
  });

  it('rundherum: Gegner am Rand, Mitte frei zum Setzen', () => {
    const arena = packArena(1, 0);
    const ps = packPlacements({ ...spec, drones: [...spec.drones], formation: 'surround' }, arena, 2);
    const b = createBattle({ seed: 1, arena, sides: [[], ps] });
    expect(canPlaceAt(arena, b.units, arena.w / 2, arena.h / 2, MOLOK.type.radius)).toBe(true);
    const e = b.units[0]!;
    // Nur der Kollisionsplatz ist reserviert (Nutzer 14.12.2026): direkt daneben geht, überlappen nicht
    const touch = e.radius + MOLOK.type.radius + PLACE_GAP;
    const dir = e.x > arena.w / 2 ? -1 : 1;
    expect(canPlaceAt(arena, b.units, e.x + dir * (touch - 10), e.y, MOLOK.type.radius)).toBe(false);
    expect(canPlaceAt(arena, b.units, e.x + dir * (touch + 10), e.y, MOLOK.type.radius)).toBe(true);
  });

  it('Rudel aus dem Areal: Kampf 3 gegen Rudel endet', () => {
    const s = newGame(3);
    const def = AREALS[0]!;
    const map = generateAreal(def, arealSeed(s, def));
    const n = map.nodes.find((x) => x.kind === 'pack')!;
    if (n.kind !== 'pack') throw new Error();
    const arena = packArena(9, 0);
    const enemy = packPlacements(n, arena, 9);
    const mine = [MOLOK, KALIBER, TROMBUS].map((arc, i) => ({ arc, col: 0, row: 0, x: arena.w / 2 + (i - 1) * 1500, y: arena.h / 2 }));
    const b = createBattle({ seed: 2, wild: true, arena, sides: [mine, enemy] });
    runToEnd(b);
    expect(b.outcome).toBeTruthy();
  });
});

describe('Reparatur-Naniten (13.12.2026)', () => {
  it('Vorrat = Integrität des Aufgebots; reparieren nach dem Kampf bis leer', () => {
    const s = newGame(1);
    startMission(s, 'sol-1');
    const [n0, max] = nanitesOf(s);
    expect(n0).toBe(max);
    expect(max).toBeGreaterThan(0);
    const uids = roster(s);
    recordFight(s, uids.map((uid) => ({ uid, alive: true, hpPm: 400 })));
    const r = repairWithNanites(s)!;
    expect(r.arcs.length).toBe(uids.length);
    expect(r.after).toBeLessThan(r.before);
    expect(uids.every((u) => hpPmOf(s, u) === 1000)).toBe(true);
    // Vorrat leer: keine Reparatur mehr
    s.mission!.nanites = 0;
    recordFight(s, uids.map((uid) => ({ uid, alive: true, hpPm: 500 })));
    expect(repairWithNanites(s)).toBeNull();
    expect(hpPmOf(s, uids[0]!)).toBe(500);
  });

  it('ausgefallene ARCs repariert erst der Hangar', () => {
    const s = newGame(1);
    startMission(s, 'sol-1');
    const [a] = roster(s);
    recordFight(s, [{ uid: a!, alive: false, hpPm: 0 }]);
    expect(repairWithNanites(s)).toBeNull();
  });

  it('ältere Einsätze ohne Vorrat bekommen ihn voll', () => {
    const s = newGame(1);
    s.mission = { arealId: 'sol-1', hp: {}, down: [], ship: null };
    const [n, max] = nanitesOf(s);
    expect(n).toBe(max);
  });
});
