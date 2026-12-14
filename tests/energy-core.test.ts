import { describe, expect, it } from 'vitest';
import { deserialize, newGame, serialize, HANGAR, SAVE_VERSION } from '../src/meta/state';
import { coreReward, takeEnergyCore } from '../src/meta/energy-core';
import { AREALS, arealSeed, blockedAt, buildNav, COLLECT_RANGE, energyCoreId, findPath, generateAreal, type ArealDef } from '../src/meta/world';
import { CORE_PIECE_R } from '../src/meta/island';

const byId = (id: string) => AREALS.find((a) => a.id === id)!;

describe('Energiekern (14.12.2026)', () => {
  it('jedes Areal hat genau einen Energiekern über dem Kernstück; der Traktorstrahl erreicht ihn vom Rand', () => {
    for (const def of AREALS) {
      for (const seed of [1, 2, 3]) {
        const map = generateAreal(def, seed);
        const cores = map.nodes.filter((n) => n.kind === 'energyCore');
        expect(cores.length).toBe(1);
        const e = cores[0]!;
        const c = map.plan.center(3);
        expect(Math.hypot(e.x - c.x, e.z - c.z)).toBeLessThan(CORE_PIECE_R);
        // Ein freier Punkt in Traktorreichweite, zu dem das Schiff vom Einstieg aus fliegen kann
        const nav = buildNav(map);
        let reach = false;
        for (let a = 0; a < 32 && !reach; a++) {
          const r = CORE_PIECE_R + 1;
          const p = { x: c.x + Math.cos((a / 32) * Math.PI * 2) * r, z: c.z + Math.sin((a / 32) * Math.PI * 2) * r };
          if (Math.hypot(p.x - e.x, p.z - e.z) > COLLECT_RANGE || blockedAt(map, p.x, p.z)) continue;
          reach = !!findPath(map, nav, map.start, p, new Set(map.nodes.filter((n) => n.kind === 'pack').map((n) => n.id)));
        }
        expect(reach, `${def.id} / ${seed}`).toBe(true);
      }
    }
  });

  it('Exploration: bei jedem Durchgang ein Energiekern; der erste befreit und öffnet das nächste Areal', () => {
    const s = newGame(1);
    const sol1 = byId('sol-1');
    expect(sol1.kind).toBe('exploration');
    const r1 = takeEnergyCore(s, sol1);
    expect(r1).toEqual({ kind: 'core', freed: true, unlocked: byId('sol-2') });
    expect(s.resources.cores).toBe(1);
    expect(s.unlocked.solaris).toBe(2);
    expect(s.hangar).toBe(HANGAR);
    const r2 = takeEnergyCore(s, sol1);
    expect(r2).toEqual({ kind: 'core', freed: false, unlocked: null });
    expect(s.resources.cores).toBe(2);
    expect(s.caches.length).toBe(0);
  });

  it('Exploration Absturzstelle öffnet kein Ketten-Areal', () => {
    const s = newGame(1);
    expect(takeEnergyCore(s, byId('f10-crash'))).toEqual({ kind: 'core', freed: true, unlocked: null });
    expect(s.unlocked).toEqual({ solaris: 1 });
  });

  it('Story-Areal: nur beim ersten Mal ein Energiekern, danach ein großer Loot-Cache', () => {
    const s = newGame(1);
    const story: ArealDef = { ...byId('sol-1'), id: 'story-test', kind: 'story', unlock: 'outpost' };
    expect(coreReward(s, story)).toBe('core');
    expect(takeEnergyCore(s, story).kind).toBe('core');
    expect(coreReward(s, story)).toBe('cache');
    expect(takeEnergyCore(s, story)).toEqual({ kind: 'cache' });
    expect(s.resources.cores).toBe(1);
    expect(s.caches.map((c) => c.tier)).toEqual(['large']);
  });

  it('Neu erkunden: neuer Durchgang, neuer Energiekern-Knoten (nicht als eingesammelt markiert)', () => {
    const s = newGame(1);
    const def = byId('sol-1');
    const m1 = generateAreal(def, arealSeed(s, def));
    s.areals[def.id] = { run: 1, cleared: [], collected: [], freed: true };
    const m2 = generateAreal(def, arealSeed(s, def));
    expect(energyCoreId(m1)).toBe(energyCoreId(m2));
    expect(s.areals[def.id]!.collected).not.toContain(energyCoreId(m2));
  });

  it('Migration 5 → 6: Energiekerne 0, Hangar fest 5, Squads höchstens 5 ARCs', () => {
    const old: any = JSON.parse(serialize(newGame(4)));
    old.version = 5;
    delete old.resources.cores;
    old.hangar = 7;
    old.squads[0].formation.push({ uid: 99, col: 0, row: 0 }, { uid: 98, col: 1, row: 0 });
    const s = deserialize(JSON.stringify(old))!;
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.resources.cores).toBe(0);
    expect(s.hangar).toBe(5);
    expect(s.squads[0]!.formation.length).toBe(5);
  });
});
