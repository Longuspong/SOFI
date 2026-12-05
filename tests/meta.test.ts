import { describe, expect, it } from 'vitest';
import { deserialize, newGame, serialize, toggleSquadMember, START_ARCS, blueprintKey } from '../src/meta/state';
import { addCache, applyFight, canRecycleWithBlueprint, openCache, rebuild, recycleWreck, repairWreck, gain } from '../src/meta/economy';
import { AREALS, generateAreal, arealSeed } from '../src/meta/world';
import { arcById } from '../src/data/index';

describe('Spielstand', () => {
  it('Neues Spiel: 5 Factory-10-ARCs in Balanced, Squad voll aufgestellt', () => {
    const s = newGame(1);
    expect(s.arcs.length).toBe(START_ARCS.length);
    expect(s.arcs.every((a) => a.frame === 'balanced' && arcById(a.arcId).faction === 'factory10')).toBe(true);
    expect(s.squads[0]!.formation.length).toBe(5);
    const cells = new Set(s.squads[0]!.formation.map((f) => `${f.col},${f.row}`));
    expect(cells.size).toBe(5);
  });

  it('Speichern und Laden ergibt denselben Stand', () => {
    const s = newGame(7);
    gain(s, { scrap: 12 });
    expect(deserialize(serialize(s))).toEqual(s);
    expect(deserialize('kaputt')).toBeNull();
  });

  it('Squad: Hangar-Grenze und jeder ARC nur einmal', () => {
    const s = newGame(1);
    const sq = s.squads[0]!;
    s.arcs.push({ uid: 99, arcId: 'f10-molok', frame: 'heavy' });
    expect(toggleSquadMember(s, sq, 99)).toMatch(/Hangar/);
    toggleSquadMember(s, sq, sq.formation[0]!.uid); // entfernt den ersten (Molok)
    expect(toggleSquadMember(s, sq, 99)).toBeNull();
    const other = s.arcs.find((a) => a.arcId === 'f10-kingx')!;
    expect(sq.formation.some((f) => f.uid === other.uid)).toBe(true);
  });
});

describe('Ökonomie', () => {
  it('Wrack reparieren kostet Ressourcen und gibt einen ARC', () => {
    const s = newGame(1);
    s.wrecks.push({ uid: 50, arcId: 'sol-chlora', frame: 'assault' });
    expect(repairWreck(s, 50)).toBe('Nicht genug Ressourcen');
    gain(s, { scrap: 100, ore: 100, crystals: 100 });
    const arc = repairWreck(s, 50);
    expect(typeof arc).toBe('object');
    expect(s.arcs.some((a) => a.arcId === 'sol-chlora' && a.frame === 'assault')).toBe(true);
    expect(s.resources).toEqual({ scrap: 70, ore: 90, parts: 0, crystals: 90 });
  });

  it('Recyceln: Bauplan nur, wenn der Battleframe fehlt; nur Ressourcen +50 %', () => {
    const s = newGame(1);
    s.wrecks.push({ uid: 50, arcId: 'f10-molok', frame: 'balanced' }, { uid: 51, arcId: 'f10-molok', frame: 'heavy' });
    expect(canRecycleWithBlueprint(s, 'f10-molok', 'balanced')).toBe(false);
    expect(recycleWreck(s, 50, true)).toMatch(/besitzt/);
    expect(recycleWreck(s, 50, false)).toEqual({ scrap: 24, parts: 9 });
    expect(recycleWreck(s, 51, true)).toEqual({ scrap: 16, parts: 6 });
    expect(s.blueprints[blueprintKey('f10-molok', 'heavy')]).toBe(1);
  });

  it('Umbau verbraucht Bauplan und Ressourcen, der ARC bleibt derselbe', () => {
    const s = newGame(1);
    const molok = s.arcs.find((a) => a.arcId === 'f10-molok')!;
    expect(rebuild(s, molok.uid, 'heavy')).toBe('Bauplan fehlt');
    s.blueprints[blueprintKey('f10-molok', 'heavy')] = 1;
    gain(s, { scrap: 20, ore: 20, parts: 15 });
    expect(rebuild(s, molok.uid, 'heavy')).toBeNull();
    expect(molok.frame).toBe('heavy');
    expect(s.blueprints[blueprintKey('f10-molok', 'heavy')]).toBeUndefined();
    expect(s.resources.scrap).toBe(0);
  });

  it('Deluxe-Cache: garantiert ein sehr seltener Gegenstand, sonst mindestens ungewöhnlich', () => {
    const s = newGame(3);
    addCache(s, 'solaris', 'deluxe');
    const r = openCache(s, s.caches[0]!.uid);
    expect(Array.isArray(r)).toBe(true);
    const list = r as Exclude<typeof r, string>;
    expect(list.some((x) => x.rarity === 'veryRare')).toBe(true);
    expect(list.every((x) => x.rarity !== 'common')).toBe(true);
    expect(s.caches.length).toBe(0);
  });

  it('Sieg gegen ein Rudel bringt Beute; Pity steigt ohne Fang', () => {
    const s = newGame(1);
    const pack = [{ arcId: 'sol-chlora', frame: 'balanced' as const }, { arcId: 'sol-bloom', frame: 'heavy' as const }];
    const r = applyFight(s, { won: true, usedRebond: false, faction: 'solaris', pack, shutDown: [] });
    expect(r.loot).toEqual({ scrap: 8, crystals: 4 });
    expect(s.resources.scrap).toBe(8);
    if (r.wrecks.length === 0) expect(s.catch.chancePm).toBe(80);
  });
});

describe('Welt', () => {
  it('Areale sind deterministisch und Rudel nutzen den Pool des Terrains', () => {
    const s = newGame(5);
    for (const def of AREALS) {
      const a = generateAreal(def, arealSeed(s, def));
      const b = generateAreal(def, arealSeed(s, def));
      expect(a).toEqual(b);
      const packs = a.nodes.filter((n) => n.kind === 'pack');
      expect(packs.length).toBe(def.packs);
      for (const p of packs) {
        if (p.kind !== 'pack') continue;
        expect(p.members.length).toBeGreaterThanOrEqual(def.packSize[0]);
        expect(p.members.length).toBeLessThanOrEqual(def.packSize[1]);
        expect(p.members.every((m) => def.pool.includes(m.arcId))).toBe(true);
        expect(new Set(p.members.map((m) => m.arcId)).size).toBeLessThanOrEqual(3);
      }
    }
  });
});
