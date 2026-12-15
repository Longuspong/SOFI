// Frachter (Tutorial, Schritt 1): festes Deck, Stationen, Sperren, Kernsektor (docs/tutorial-frachter.md).
import { describe, expect, it } from 'vitest';
import { blockedAt, buildNav, CONTACT_REACH, coreId, energyCoreId, findPath, FREIGHTER, generateMap, STORY_AREALS, AREALS } from '../src/meta/world';
import { FREIGHTER_FIGHTS, FREIGHTER_STATIONS, picksNeeded, planFreighter, unchosenOf } from '../src/meta/freighter';

const map = generateMap(FREIGHTER, 1);
/** Alle Kapseln gewählt: alle Schranken offen (für die Weg-Tests). */
const ALL = { frontliner: 'f10-kingx', support: 'f10-rotor', dps: 'f10-kaliber' } as const;
const open = generateMap(FREIGHTER, 1, ALL);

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
    const nav = buildNav(open);
    const P = planFreighter(ALL);
    const path = findPath(open, nav, map.start, { x: P.reactor.x, z: P.reactor.z - P.reactor.r - 2 }, new Set(), { packs: 'ignore' });
    expect(path).not.toBeNull();
  });

  it('ohne Kontakt kommt man an keiner Sperre vorbei', () => {
    const nav = buildNav(open);
    // jede Sperre einzeln: alle anderen als besiegt, diese als Revier mit Kontakt-Reichweite gesperrt
    for (const f of FREIGHTER_FIGHTS) {
      const others = new Set(FREIGHTER_FIGHTS.filter((o) => o.id !== f.id).map((o) => o.id));
      const goal = { x: 6, z: f.z + 11 };
      expect(findPath(open, nav, open.start, goal, new Set(), { packs: 'ignore' }), `${f.id} erreichbar`).not.toBeNull();
      const path = findPath(open, nav, open.start, goal, others, { packs: 'block', blockR: CONTACT_REACH });
      expect(path, f.id).toBeNull();
    }
  });
});

describe('Frachter: Übernehmen (Schritt 2)', () => {
  it('ohne Wahl: Platzhalter im Frachtraum, Stationen geschlossen', () => {
    const m = generateMap(FREIGHTER, 1);
    const f4 = m.nodes.find((n) => n.id === 'f4');
    expect(f4?.kind === 'pack' && f4.members[0]!.arcId).toBe('f10-kaliber');
    expect(m.nodes.filter((n) => n.kind === 'station' && n.picked)).toHaveLength(0);
  });

  it('Gegner im Frachtraum sind die nicht gewählten ARCs (F3), gewählte Kapsel ist offen', () => {
    const m = generateMap(FREIGHTER, 1, { frontliner: 'f10-kingx', support: 'f10-rotor', dps: 'f10-kaliber' });
    const arc = (id: string) => {
      const n = m.nodes.find((x) => x.id === id);
      return n?.kind === 'pack' ? n.members[0]!.arcId : null;
    };
    expect(arc('f4')).toBe('f10-hysterio');
    expect(arc('f5')).toBe('f10-molok');
    const s1 = m.nodes.find((n) => n.id === 's1');
    expect(s1?.kind === 'station' && s1.picked).toBe('f10-kingx');
  });

  it('Sperren brauchen 1 → 2 → 3 übernommene ARCs', () => {
    expect(FREIGHTER_FIGHTS.map((f) => picksNeeded(f.id))).toEqual([1, 2, 3, 3, 3, 3]);
    expect(unchosenOf('dps', {})).toBeNull();
  });
});

describe('Frachter: Schranken vor den Security-Sperren', () => {
  const reach = (picks: Parameters<typeof generateMap>[2], fightId: string) => {
    const m = generateMap(FREIGHTER, 1, picks);
    const f = FREIGHTER_FIGHTS.find((x) => x.id === fightId)!;
    // vor die Drohnen (Revier ignoriert): geht nur, wenn die Schranke offen ist
    return findPath(m, buildNav(m), m.start, { x: 3, z: f.z - 3 }, new Set(), { packs: 'ignore' }) !== null;
  };

  it('ohne Wahl ist die erste Schranke zu, die Drohnen dahinter sind abgeschirmt', () => {
    expect(map.nodes.find((n) => n.id === 'f1')).toMatchObject({ gated: true });
    expect(reach({}, 'f1')).toBe(false);
    // die Station davor bleibt erreichbar
    expect(findPath(map, buildNav(map), map.start, { x: 4, z: -65 }, new Set(), { packs: 'ignore' })).not.toBeNull();
  });

  it('jede Kapselwahl öffnet genau die Schranke dahinter', () => {
    expect(reach({ frontliner: 'f10-molok' }, 'f1')).toBe(true);
    expect(reach({ frontliner: 'f10-molok' }, 'f2')).toBe(false);
    expect(reach({ frontliner: 'f10-molok', support: 'f10-trombus' }, 'f2')).toBe(true);
    expect(reach({ frontliner: 'f10-molok', support: 'f10-trombus' }, 'f3')).toBe(false);
    expect(reach(ALL, 'f3')).toBe(true);
    expect(open.nodes.some((n) => n.kind === 'pack' && n.gated)).toBe(false);
  });
});
