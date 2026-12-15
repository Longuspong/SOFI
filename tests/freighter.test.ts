// Frachter (Tutorial, Schritt 1): festes Deck, Stationen, Sperren, Kernsektor (docs/tutorial-frachter.md).
import { describe, expect, it } from 'vitest';
import { blockedAt, buildNav, CONTACT_REACH, coreId, energyCoreId, findPath, FREIGHTER, generateMap, STORY_AREALS, AREALS } from '../src/meta/world';
import { FREIGHTER_FIGHTS, FREIGHTER_STATIONS, planFreighter } from '../src/meta/freighter';

const map = generateMap(FREIGHTER, 1);

describe('Frachter', () => {
  it('ist ein Deck-Areal, Story-Areal, kein Teil der Insel-Areale', () => {
    expect('deck' in map).toBe(true);
    expect(FREIGHTER.kind).toBe('story');
    expect(STORY_AREALS).toContain(FREIGHTER);
    expect(AREALS).not.toContain(FREIGHTER);
  });

  it('hat keinen Energiekern (F1) und Saboto als Kern-Herausforderung', () => {
    expect(energyCoreId(map)).toBe('');
    const core = map.nodes.find((n) => n.id === coreId(map));
    expect(core?.kind === 'pack' && core.members[0]?.arcId).toBe('f10-saboto');
  });

  it('Stationen in der Reihenfolge Frontliner → Support → DPS mit je zwei F10-ARCs', () => {
    expect(FREIGHTER_STATIONS.map((s) => s.role)).toEqual(['frontliner', 'support', 'dps']);
    expect(FREIGHTER_STATIONS.map((s) => s.options)).toEqual([
      ['f10-molok', 'f10-kingx'],
      ['f10-trombus', 'f10-rotor'],
      ['f10-kaliber', 'f10-hysterio'],
    ]);
  });

  it('Security-Sperren spiegeln die Aufstellung (1 → 2 → 3 Drohnen)', () => {
    const sec = FREIGHTER_FIGHTS.filter((f) => f.kind === 'security');
    expect(sec.map((f) => (f.kind === 'security' ? f.drones.length : 0))).toEqual([1, 2, 3]);
  });

  it('Start, Stationen, Kämpfe und Funde liegen frei; alles liegt hintereinander (z steigt)', () => {
    expect(blockedAt(map, map.start.x, map.start.z)).toBe(false);
    for (const n of map.nodes) expect(blockedAt(map, n.x, n.z), n.id).toBe(false);
    const order = [...FREIGHTER_STATIONS, ...FREIGHTER_FIGHTS].sort((a, b) => a.z - b.z).map((x) => x.id);
    expect(order).toEqual(['s1', 'f1', 's2', 'f2', 's3', 'f3', 'f4', 'f5', 'f6']);
  });

  it('der Weg führt vom Ladedeck bis an den Reaktor', () => {
    const nav = buildNav(map);
    const P = planFreighter();
    const path = findPath(map, nav, map.start, { x: P.reactor.x, z: P.reactor.z - P.reactor.r - 2 }, new Set(), { packs: 'ignore' });
    expect(path).not.toBeNull();
  });

  it('ohne Kontakt kommt man an keiner Sperre vorbei', () => {
    const nav = buildNav(map);
    // jede Sperre einzeln: alle anderen als besiegt, diese als Revier mit Kontakt-Reichweite gesperrt
    for (const f of FREIGHTER_FIGHTS) {
      const others = new Set(FREIGHTER_FIGHTS.filter((o) => o.id !== f.id).map((o) => o.id));
      const goal = { x: 6, z: f.z + 11 };
      expect(findPath(map, nav, map.start, goal, new Set(), { packs: 'ignore' }), `${f.id} erreichbar`).not.toBeNull();
      const path = findPath(map, nav, map.start, goal, others, { packs: 'block', blockR: CONTACT_REACH });
      expect(path, f.id).toBeNull();
    }
  });
});
