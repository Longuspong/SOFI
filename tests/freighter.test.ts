// Frachter (Tutorial, Schritt 1): festes Deck, Stationen, Sperren, Kernsektor (docs/tutorial-frachter.md).
import { describe, expect, it } from 'vitest';
import { blockedAt, buildNav, CONTACT_REACH, coreId, energyCoreId, findPath, FREIGHTER, generateMap, STORY_AREALS, AREALS } from '../src/meta/world';
import { FREIGHTER_FIGHTS, FREIGHTER_STATIONS, picksNeeded, planFreighter, unchosenOf } from '../src/meta/freighter';
import { averageF10, freighterArena, SECURITY_SHARE_PM, securityDrone, securityKinds, securityPlacements, tutorialTeam } from '../src/meta/freighter-fight';
import { makeDrone } from '../src/data/drones';
import { beatsFor, FREIGHTER_SCRIPT } from '../src/data/freighter-script';
import { ALL_ARCS, arcById } from '../src/data/index';
import { createBattle, runToEnd } from '../src/sim/battle';
import { packPlacements } from '../src/meta/pack-fight';
import { newGame } from '../src/meta/state';
import { startMission } from '../src/meta/mission';
import { finishFreighter } from '../src/meta/tutorial';
import { ACT1_EXPLORE, arealById, arealOpen, freighterOpen, OUTPOST, storyProgress } from '../src/meta/act';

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

  it('Stationen in der Reihenfolge DPS → Frontliner → Support mit je zwei F10-ARCs', () => {
    expect(FREIGHTER_STATIONS.map((s) => s.role)).toEqual(['dps', 'frontliner', 'support']);
    expect(FREIGHTER_STATIONS.map((s) => s.options)).toEqual([
      ['f10-kaliber', 'f10-hysterio'],
      ['f10-molok', 'f10-kingx'],
      ['f10-trombus', 'f10-rotor'],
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
    const s2 = m.nodes.find((n) => n.id === 's2');
    expect(s2?.kind === 'station' && s2.picked).toBe('f10-kingx');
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
    expect(reach({ dps: 'f10-kaliber' }, 'f1')).toBe(true);
    expect(reach({ dps: 'f10-kaliber' }, 'f2')).toBe(false);
    expect(reach({ dps: 'f10-kaliber', frontliner: 'f10-molok' }, 'f2')).toBe(true);
    expect(reach({ dps: 'f10-kaliber', frontliner: 'f10-molok' }, 'f3')).toBe(false);
    expect(reach(ALL, 'f3')).toBe(true);
    expect(open.nodes.some((n) => n.kind === 'pack' && n.gated)).toBe(false);
  });
});

describe('Frachter: Security-Drohnen (Schritt 3)', () => {
  it('Drohnen-Arten: dritte Drohne nach dem gewählten DPS', () => {
    expect(securityKinds(['guard', 'repair', 'dps'], { dps: 'f10-hysterio' })).toEqual(['guard', 'repair', 'melee']);
    expect(securityKinds(['guard', 'repair', 'dps'], { dps: 'f10-kaliber' })).toEqual(['guard', 'repair', 'ranged']);
    const m = generateMap(FREIGHTER, 1, ALL);
    const f3 = m.nodes.find((n) => n.id === 'f3');
    expect(f3?.kind === 'pack' && f3.drones.map((d) => d.kind)).toEqual(['ranged', 'guard', 'repair']);
    expect(FREIGHTER_FIGHTS.slice(0, 3).map((f) => (f.kind === 'security' ? f.drones : []))).toEqual([['dps'], ['dps', 'guard'], ['dps', 'guard', 'repair']]);
  });

  it('Werte aus dem F10-Durchschnitts-ARC mit SECURITY_SHARE_PM, nicht aus einem begleitenden ARC', () => {
    const avg = averageF10();
    const f10 = ALL_ARCS.filter((a) => a.faction === 'factory10');
    expect(avg.stats.integrity).toBe(Math.round(f10.reduce((s, a) => s + a.stats.integrity, 0) / f10.length));
    expect(securityDrone('melee').stats.integrity).toBe(makeDrone('melee', 'factory10', avg, 0, SECURITY_SHARE_PM).stats.integrity);
    expect(securityDrone('guard').faction).toBe('factory10');
  });

  it('Arena mit Frachtkisten; Drohnen stehen frei in der oberen Hälfte', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const arena = freighterArena(seed);
      expect(arena.look).toBe('crate');
      expect(arena.fence).toBe(false);
      const ps = securityPlacements(['guard', 'repair', 'melee'], arena);
      for (const p of ps) {
        expect(p.y!).toBeGreaterThan(arena.h / 2);
        for (const o of arena.obstacles) expect(Math.hypot(o.x - p.x!, o.y - p.y!)).toBeGreaterThan(o.r + p.arc.type.radius);
      }
    }
  });

  it('Tutorial-Team in Rollen-Reihenfolge, nur Gewählte', () => {
    expect(tutorialTeam({ frontliner: 'f10-molok', dps: 'f10-kaliber' }).map((t) => t.arcId)).toEqual(['f10-kaliber', 'f10-molok']);
  });

  it('Sperre 1 ist mit beiden DPS zu schaffen (Simulation, einfache Aufstellung)', () => {
    for (const id of ['f10-kaliber', 'f10-hysterio']) {
      const arena = freighterArena(7);
      const enemy = securityPlacements(securityKinds(['dps'], { dps: id }), arena);
      const b = createBattle({ seed: 1, wild: true, arena, meltdown: false, traits: [true, false], sides: [[{ arc: arcById(id), col: 0, row: 0, x: arena.w / 2, y: arena.h / 2 - 3000 }], enemy] });
      expect(runToEnd(b), id).toBe('victory');
    }
  });
});

describe('Frachter: Durchsagen (Schritt 4)', () => {
  it('jede Station und jeder Abschnitt hat seine Durchsage, jede nur einmal', () => {
    expect(beatsFor('enter', []).map((b) => b.id)).toEqual(['d1']);
    expect(FREIGHTER_STATIONS.map((st) => beatsFor(`pick:${st.role}`, []).map((b) => b.id))).toEqual([['d2'], ['d3'], ['d4']]);
    expect(beatsFor('enter', ['d1'])).toHaveLength(0);
    expect(beatsFor('defeat', ['lost'])).toHaveLength(1); // wiederholbar
  });

  it('Auslöser zeigen auf vorhandene Kämpfe; erste Durchsage spricht der Bordcomputer', () => {
    const ids = new Set(FREIGHTER_FIGHTS.map((f) => f.id));
    for (const b of FREIGHTER_SCRIPT) {
      const m = /^(clear|contact):(.+)$/.exec(b.on);
      if (m) expect(ids.has(m[2]!), b.id).toBe(true);
      expect(b.lines.length).toBeGreaterThan(0);
    }
    expect(FREIGHTER_SCRIPT.find((b) => b.id === 'd1')!.lines[0]!.who).toBe('freighter');
    // Intro (Schritt 5): Aufwachen und Satz nach dem Schiffs-Check laufen, bis der Kiel abgedockt ist (wiederholbar)
    expect(beatsFor('wake', ['wake'])).toHaveLength(1);
    expect(beatsFor('checked', ['checked'])).toHaveLength(1);
  });
});

describe('Frachter: Frachtraum und Saboto (Schritt 6)', () => {
  it('Bodenkämpfe: nicht gewählter ARC + 2 Drohnen ohne Verschleiß; Saboto mit seinem Drohnen-Kern', () => {
    const m = generateMap(FREIGHTER, 1, ALL);
    const pack = (id: string) => {
      const n = m.nodes.find((x) => x.id === id);
      if (n?.kind !== 'pack') throw new Error(id);
      return n;
    };
    for (const id of ['f4', 'f5', 'f6']) {
      expect(pack(id).members).toHaveLength(1);
      expect(pack(id).drones).toHaveLength(2);
      expect(pack(id).wear).toBe(0);
    }
    expect(pack('f6').members[0]!.arcId).toBe('f10-saboto');
    expect(pack('f6').drones.map((d) => d.kind)).toEqual(['guard', 'ranged']);
  });

  it('Saboto ist mit einem vollen Team zu schaffen (Simulation, einfache Aufstellung)', () => {
    const m = generateMap(FREIGHTER, 1, ALL);
    const n = m.nodes.find((x) => x.id === 'f6')!;
    if (n.kind !== 'pack') throw new Error('f6');
    const arena = freighterArena(3);
    const enemy = packPlacements(n, arena, 3);
    const ex = enemy.reduce((a, p) => a + p.x!, 0) / enemy.length;
    const ey = enemy.reduce((a, p) => a + p.y!, 0) / enemy.length;
    const cx = arena.w / 2;
    const cy = arena.h / 2;
    const dl = Math.hypot(cx - ex, cy - ey) || 1;
    const mine = tutorialTeam(ALL).map((t, i) => ({ arc: arcById(t.arcId), col: 0, row: 0, x: Math.round(cx + ((cx - ex) / dl) * 3000 + (i - 1) * 1500), y: Math.round(cy + ((cy - ey) / dl) * 3000) }));
    const b = createBattle({ seed: 1, wild: true, arena, meltdown: false, traits: [true, false], sides: [mine, enemy] });
    expect(runToEnd(b)).toBe('victory');
  });
});

describe('Frachter: Kernleitung, Absturz, Übergabe (Schritt 7)', () => {
  it('Kernleitung steht im Kernsektor, frei anfliegbar, und ist kein Kampf', () => {
    const kl = open.nodes.find((n) => n.kind === 'coreLine')!;
    expect(kl).toBeDefined();
    expect(blockedAt(open, kl.x, kl.z, 0.5)).toBe(false);
    const nav = buildNav(open);
    expect(findPath(open, nav, open.start, kl, new Set(FREIGHTER_FIGHTS.map((f) => f.id)), { reach: 3 })).not.toBeNull();
    // nach Saboto: Durchsage 7, Monarc deutet den Befehl um; beim Kappen „Core failure“
    expect(beatsFor('clear:f6', []).map((b) => b.id)).toEqual(['d6b', 'd7']);
    expect(beatsFor('cut', []).flatMap((b) => b.lines.map((l) => l.text))).toEqual(['Core failure. Emergency descent.']);
  });

  it('neues Spiel: Team kommt in den Hangar und alle Squads, Frachter einmalig, Story beim Außenposten', () => {
    const s = newGame(5, { tutorial: true });
    expect(freighterOpen(s)).toBe(true);
    startMission(s, FREIGHTER.id);
    s.areals[FREIGHTER.id] = { run: 0, cleared: FREIGHTER_FIGHTS.map((f) => f.id), collected: [], picks: { ...ALL } };
    s.blueprints.push('f10-rotor');
    const r = finishFreighter(s);
    expect(r.added).toEqual(['f10-kaliber', 'f10-kingx', 'f10-rotor']); // Stationsreihenfolge DPS → Frontliner → Support
    expect(s.arcs.map((a) => a.arcId)).toEqual(r.added);
    expect(s.blueprints).not.toContain('f10-rotor');
    for (const q of s.squads) expect(q.formation.map((f) => f.uid).sort()).toEqual(s.arcs.map((a) => a.uid).sort());
    expect(s.mission).toBeNull();
    expect(freighterOpen(s)).toBe(false);
    expect(storyProgress(s)).toBe(OUTPOST);
    for (const id of Object.values(ACT1_EXPLORE).slice(0, 2)) expect(arealOpen(s, arealById(id))).toBe(true);
  });

  it('älterer Spielstand: vorhandene ARCs nicht doppelt, Squads bleiben', () => {
    const s = newGame(5); // Testaufstellung mit Kaliber und Kingx
    const before = s.squads.map((q) => q.formation.map((f) => f.uid));
    s.areals[FREIGHTER.id] = { run: 0, cleared: [], collected: [], picks: { ...ALL } };
    const r = finishFreighter(s);
    expect(r.owned).toEqual(['f10-kaliber', 'f10-kingx']);
    expect(r.added).toEqual(['f10-rotor']);
    expect(s.arcs.filter((a) => a.arcId === 'f10-kaliber')).toHaveLength(1);
    expect(s.squads.map((q) => q.formation.map((f) => f.uid))).toEqual(before);
    expect(s.tutorialDone).toBe(true);
  });

  it('Molok in Solaris-Optik zählt nicht als der übernommene F10-Molok', () => {
    const s = newGame(5, { tutorial: true });
    s.arcs.push({ uid: s.nextUid++, arcId: 'f10-molok', faction: 'solaris' });
    s.areals[FREIGHTER.id] = { run: 0, cleared: [], collected: [], picks: { dps: 'f10-kaliber', frontliner: 'f10-molok', support: 'f10-rotor' } };
    const r = finishFreighter(s);
    expect(r.owned).toEqual([]);
    expect(s.arcs.filter((a) => a.arcId === 'f10-molok')).toHaveLength(2);
  });
});
