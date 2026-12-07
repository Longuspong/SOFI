import { describe, expect, it } from 'vitest';
import { deserialize, loadSave, newGame, serialize, toggleSquadMember, START_ARCS, blueprintKey } from '../src/meta/state';
import { addCache, applyFight, canRecycleWithBlueprint, openCache, rebuild, recycleWreck, repairWreck, gain } from '../src/meta/economy';
import { AREALS, generateAreal, arealSeed, findPath, buildNav, blockedAt, coreId, FIGHT_MAX, REVIER } from '../src/meta/world';
import { endMission, hpPmOf, isDown, ready, recordFight, roster, startMission, suggestFighters } from '../src/meta/mission';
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

  it('Migration 1 → 2: Aufstellung 7/6/7 wird zu 5/4/5, kein ARC geht verloren', () => {
    const s = newGame(3);
    const old = JSON.parse(serialize(s));
    old.version = 1;
    old.squads[0].formation = [
      { uid: 1, col: 0, row: 0 },
      { uid: 2, col: 3, row: 0 },
      { uid: 3, col: 6, row: 0 },
      { uid: 4, col: 5, row: 1 },
      { uid: 5, col: 2, row: 2 },
    ];
    const back = deserialize(JSON.stringify(old))!;
    expect(back.version).toBe(2);
    const f = back.squads[0]!.formation;
    expect(f.map((x) => x.uid).sort()).toEqual([1, 2, 3, 4, 5]);
    for (const x of f) expect(x.col).toBeLessThan(x.row % 2 ? 4 : 5);
    expect(new Set(f.map((x) => `${x.col},${x.row}`)).size).toBe(5);
    expect(f.find((x) => x.uid === 2)).toMatchObject({ col: 2, row: 0 });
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
      expect(packs.length).toBeGreaterThanOrEqual(12); // Pässe 2+3+1, Engstelle, Seitental, streifende, Kern
      for (const p of packs) {
        if (p.kind !== 'pack') continue;
        // Größe aus dem Profil des Areals (Gewicht > 0) bzw. Kern-Größe
        if (p.zone === 3) expect(p.members.length).toBe(def.coreSize);
        else expect(def.sizeWeights[p.members.length - 1]).toBeGreaterThan(0);
        expect(p.members.length).toBeLessThanOrEqual(FIGHT_MAX);
        expect(p.members.every((m) => def.pool.includes(m.arcId))).toBe(true);
        expect(new Set(p.members.map((m) => m.arcId)).size).toBeLessThanOrEqual(3);
        expect(p.wear).toBe(p.zone === 3 ? 0 : def.wear[p.zone]);
      }
      // Tiefer = frischer: Verschleiß sinkt von Zone zu Zone
      expect(def.wear[0]).toBeGreaterThan(def.wear[1]);
      expect(def.wear[1]).toBeGreaterThan(def.wear[2]);
    }
  });

  it('Freier Flug: Kämme trennen die Zonen, Rudel bewachen Pässe und Engstellen', () => {
    for (const seed of [1, 9, 23]) {
      const s = newGame(seed);
      for (const def of AREALS) {
        const m = generateAreal(def, arealSeed(s, def));
        const nav = buildNav(m);
        expect(blockedAt(m, m.start.x, m.start.z)).toBe(false);
        const all = new Set(m.nodes.filter((n) => n.kind === 'pack').map((n) => n.id));
        const core = m.nodes.find((n) => n.id === coreId(m))!;
        // Ohne Kontakt mit einem Rudel kommt man nicht an den Kern heran (Pässe bewacht) …
        expect(findPath(m, nav, m.start, core, new Set(), { reach: REVIER + 1.3, packs: 'block' })).toBeNull();
        // … fliegen darf man aber hin (Reviere sperren nicht, 7.12.2026)
        expect(findPath(m, nav, m.start, core, new Set(), { reach: REVIER + 1.3 })).not.toBeNull();
        // Mit allen Rudeln besiegt ist jede Ressource erreichbar (Traktorstrahl-Reichweite)
        for (const n of m.nodes) {
          if (n.kind === 'pack') continue;
          expect(blockedAt(m, n.x, n.z, 0)).toBe(false);
          expect(findPath(m, nav, m.start, n, all, { reach: 4 })).not.toBeNull();
        }
        // Jeder Wächter steht frei (nicht im Fels) und ist ohne andere Siege erreichbar oder liegt hinter einem anderen Rudel
        const guards = m.nodes.filter((n) => n.kind === 'pack' && n.role === 'guard');
        expect(guards.length).toBe(8); // 2 + 3 + 1 Pässe, Engstelle am Fluss, Seitental
        // Erste Zone: mindestens ein Rudel direkt erreichbar
        expect(m.nodes.some((n) => n.kind === 'pack' && n.zone === 0 && findPath(m, nav, m.start, n, new Set(), { reach: REVIER + 1.3, packs: 'block' }))).toBe(true);
      }
    }
  });
});

describe('Einsatz', () => {
  it('Leben bleibt zwischen Kämpfen beschädigt, Ausgefallene fehlen, Rückkehr repariert alles', () => {
    const s = newGame(2);
    startMission(s, 'sol-1');
    const [a, b, c] = roster(s);
    recordFight(s, [
      { uid: a!, alive: true, hpPm: 400 },
      { uid: b!, alive: false, hpPm: 0 },
      { uid: c!, alive: true, hpPm: 1000 },
    ]);
    expect(hpPmOf(s, a!)).toBe(400);
    expect(isDown(s, b!)).toBe(true);
    expect(hpPmOf(s, c!)).toBe(1000);
    expect(ready(s)).not.toContain(b);
    // Vorschlag: gesündeste zuerst, Ausgefallene nie
    const pick = suggestFighters(s, 3);
    expect(pick).not.toContain(b);
    expect(pick).toContain(c); // volles Leben vor angeschlagenen
    expect(pick).not.toContain(a); // 40 % Leben: als Letzter gewählt (4 bereit, 3 Plätze)
    endMission(s);
    expect(s.mission).toBeNull();
    expect(hpPmOf(s, a!)).toBe(1000);
    expect(isDown(s, b!)).toBe(false);
  });

  it('Beute skaliert mit der Zone, Kern-Rudel gibt einen großen Cache', () => {
    const s = newGame(4);
    const r = applyFight(s, { won: true, usedRebond: false, faction: 'solaris', pack: [{ arcId: 'sol-flare', frame: 'balanced' }], shutDown: [], lootPm: 3000, bonusCache: 'large' });
    expect(r.loot).toEqual({ scrap: 12, crystals: 6 });
    expect(r.cache).toBe('large');
    expect(s.caches.some((c) => c.tier === 'large')).toBe(true);
  });

  it('Alter Spielstand ohne Einsatz lädt', () => {
    const s = newGame(1) as unknown as Record<string, unknown>;
    delete s.mission;
    expect(deserialize(JSON.stringify(s))!.mission).toBeNull();
  });
});

describe('Spielstand: Versionen und Migration (A1)', () => {
  it('migriert einen alten Stand Schritt für Schritt', () => {
    const s = newGame(7);
    const old = JSON.stringify({ ...s, version: 1 });
    const migrations = { 1: (x: any) => ({ ...x, version: 2, neu: 'a' }), 2: (x: any) => ({ ...x, version: 3 }) };
    const r = loadSave(old, migrations, 3);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.migratedFrom).toBe(1);
      expect((r.state as any).neu).toBe('a');
      expect(r.state.version).toBe(3);
    }
  });
  it('lehnt neuere, kaputte und lückenhafte Stände ab, statt sie umzudeuten', () => {
    const s = newGame(7);
    expect(loadSave(JSON.stringify({ ...s, version: 9 }))).toEqual({ ok: false, reason: 'newer' });
    expect(loadSave('kaputt')).toEqual({ ok: false, reason: 'unreadable' });
    expect(loadSave(JSON.stringify({ version: 1 }))).toEqual({ ok: false, reason: 'unreadable' });
    expect(loadSave(JSON.stringify({ ...s, version: 1 }), {}, 2)).toEqual({ ok: false, reason: 'unreadable' });
  });
});
