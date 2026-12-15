import { describe, expect, it } from 'vitest';
import { deserialize, loadSave, newGame, serialize, toggleSquadMember, SAVE_VERSION, START_ARCS } from '../src/meta/state';
import { addCache, applyFight, buildArc, openCache, receiveBlueprint, gain } from '../src/meta/economy';
import { AREALS, arealPool, encounterWeights, placeOf, generateAreal, arealSeed, findPath, buildNav, blockedAt, coreId, CONTACT_REACH, FIGHT_MAX, REVIER, type ArealDef } from '../src/meta/world';
import { angDist, planIsland, ISLAND_LAYOUTS, PASS_OFFSET } from '../src/meta/island';
import { endMission, hpPmOf, isDown, ready, recordFight, roster, startMission, suggestFighters } from '../src/meta/mission';
import { arcById, ALL_ARCS } from '../src/data/index';
import { droneCore, DRONE_CORE } from '../src/data/drones';

describe('Spielstand', () => {
  it('Neues Spiel: 5 Factory-10-ARCs mit Signaturwaffe, Squad voll aufgestellt', () => {
    const s = newGame(1);
    expect(s.arcs.length).toBe(START_ARCS.length);
    expect(s.arcs.every((a) => arcById(a.arcId).faction === 'factory10')).toBe(true);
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
    expect(back.version).toBe(SAVE_VERSION);
    const f = back.squads[0]!.formation;
    expect(f.map((x) => x.uid).sort()).toEqual([1, 2, 3, 4, 5]);
    for (const x of f) expect(x.col).toBeLessThan(x.row % 2 ? 4 : 5);
    expect(new Set(f.map((x) => `${x.col},${x.row}`)).size).toBe(5);
    expect(f.find((x) => x.uid === 2)).toMatchObject({ col: 2, row: 0 });
  });

  it('Migration 2 → 3: Battleframes und Wracks entfallen, jeder ARC nur einmal', () => {
    const old: any = JSON.parse(serialize(newGame(3)));
    old.version = 2;
    old.arcs = [
      { uid: 1, arcId: 'f10-molok', frame: 'balanced' },
      { uid: 2, arcId: 'f10-molok', frame: 'heavy' },
      { uid: 3, arcId: 'f10-kingx', frame: 'assault' },
    ];
    old.squads[0].formation = [{ uid: 1, col: 0, row: 0 }, { uid: 2, col: 1, row: 0 }, { uid: 3, col: 2, row: 0 }];
    old.mission = { arealId: 'sol-1', hp: { 1: 500, 2: 300 }, down: [2], ship: null };
    old.wrecks = [{ uid: 9, arcId: 'sol-chlora', frame: 'heavy' }, { uid: 10, arcId: 'f10-kingx', frame: 'heavy' }];
    old.blueprints = { 'sol-bloom:assault': 2, 'f10-molok:heavy': 1 };
    const s = deserialize(JSON.stringify(old))!;
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.arcs).toEqual([
      { uid: 1, arcId: 'f10-molok' },
      { uid: 3, arcId: 'f10-kingx' },
    ]);
    expect(s.squads[0]!.formation.map((f) => f.uid)).toEqual([1, 3]);
    expect(s.mission!.hp).toEqual({ 1: 500 });
    expect(s.mission!.down).toEqual([]);
    expect([...s.blueprints].sort()).toEqual(['sol-bloom', 'sol-chlora']);
    expect('wrecks' in s).toBe(false);
  });

  it('Squad: Hangar-Grenze', () => {
    const s = newGame(1);
    const sq = s.squads[0]!;
    s.arcs.push({ uid: 99, arcId: 'sol-chlora' });
    expect(toggleSquadMember(s, sq, 99)).toMatch(/Hangar/);
    toggleSquadMember(s, sq, sq.formation[0]!.uid);
    expect(toggleSquadMember(s, sq, 99)).toBeNull();
  });
});

describe('Ökonomie', () => {
  it('Bauplan: neu ins Lager, doppelt oder schon gebaut wird direkt recycelt', () => {
    const s = newGame(1);
    expect(receiveBlueprint(s, 'sol-chlora')).toEqual({ arcId: 'sol-chlora', key: 'sol-chlora', kind: 'blueprint' });
    expect(s.blueprints).toEqual(['sol-chlora']);
    expect(receiveBlueprint(s, 'sol-chlora')).toEqual({ arcId: 'sol-chlora', key: 'sol-chlora', kind: 'recycled', cost: { scrap: 16, crystals: 6 } });
    expect(receiveBlueprint(s, 'f10-molok')).toEqual({ arcId: 'f10-molok', key: 'f10-molok', kind: 'recycled', cost: { scrap: 16, parts: 6 } });
    expect(s.blueprints).toEqual(['sol-chlora']);
    expect(s.resources).toEqual({ scrap: 32, ore: 0, parts: 6, crystals: 6, cores: 0 });
  });

  it('Bauen verbraucht Bauplan und Ressourcen und gibt einen einsetzbaren ARC', () => {
    const s = newGame(1);
    expect(buildArc(s, 'sol-chlora')).toBe('Kein Bauplan');
    s.blueprints.push('sol-chlora');
    expect(buildArc(s, 'sol-chlora')).toBe('Nicht genug Ressourcen');
    gain(s, { scrap: 100, ore: 100, crystals: 100 });
    const arc = buildArc(s, 'sol-chlora');
    expect(arc).toEqual({ uid: expect.any(Number), arcId: 'sol-chlora' });
    expect(s.blueprints).toEqual([]);
    expect(s.resources).toEqual({ scrap: 70, ore: 90, parts: 0, crystals: 90, cores: 0 });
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

  it('Sieg gegen ein Rudel bringt Beute; ohne Kapsel kein Fang', () => {
    const s = newGame(1);
    const pack = [{ arcId: 'sol-chlora' }, { arcId: 'sol-bloom' }];
    const r = applyFight(s, { won: true, usedRebond: false, faction: 'solaris', pack, captured: [] });
    expect(r.loot).toEqual({ scrap: 8, crystals: 4 });
    expect(s.resources.scrap).toBe(8);
    expect(r.catches).toHaveLength(0); // Kapsel-Fang: ohne Kapsel kein Fang
  });
});

describe('Drohnen-Kerne', () => {
  it('jeder ARC hat einen eigenen festen Kern aus zwei Arten', () => {
    for (const a of ALL_ARCS) {
      expect(DRONE_CORE[a.id], a.id).toBeDefined();
      expect(new Set(DRONE_CORE[a.id]).size, a.id).toBe(2);
    }
  });
});

describe('Welt', () => {
  it('Areale sind deterministisch und Rudel nutzen den Pool des Terrains', () => {
    const s = newGame(5);
    for (const def of AREALS) {
      const a = generateAreal(def, arealSeed(s, def));
      const b = generateAreal(def, arealSeed(s, def));
      // Plan enthält Funktionen: Daten vergleichen
      expect({ ...a, plan: null }).toEqual({ ...b, plan: null });
      expect([a.plan.passes, a.plan.sectors, a.plan.river, a.plan.entry]).toEqual([b.plan.passes, b.plan.sectors, b.plan.river, b.plan.entry]);
      const packs = a.nodes.filter((n) => n.kind === 'pack');
      // Pässe 3+2+1, streifende 4+3+3, Kern (Kern-Rätsel: Konsole statt Kern-Rudel, 15.12.2026)
      expect(packs.length).toBe(def.coreChallenge === 'conduit' ? 16 : 17);
      // Mutterschiffe (Schiffskampf, 14.12.2026): Harpunier am Kern (coreChallenge 'ship'), Schrottkutter in der Tiefe
      const ships = packs.filter((p) => p.kind === 'pack' && p.ship);
      expect(ships.length).toBe((def.patrols ?? 0) + (def.coreChallenge === 'ship' ? 1 : 0));
      for (const p of ships) {
        if (p.kind !== 'pack') continue;
        expect(p.ship).toBe(p.alpha ? 'harpunier' : 'schrottkutter');
        if (!p.alpha) expect([p.zone, p.role]).toEqual([2, 'roam']);
        expect(p.members.length).toBe(5);
        expect(new Set(p.members.map((m) => m.arcId)).size).toBe(5);
        expect(p.drones).toEqual([]);
        const sol = p.members.filter((m) => arcById(m.arcId).faction === 'solaris').length;
        if (p.alpha) expect(sol).toBe(3);
        else expect(sol).toBeGreaterThanOrEqual(1), expect(sol).toBeLessThanOrEqual(4);
      }
      for (const p of packs) {
        if (p.kind !== 'pack' || p.ship) continue;
        // 1 ARC (2 nur mit Chance des Areals) + Drohnen nach Zone; jeder ARC hat seinen Kern (Nahkampf + Schützer)
        expect(p.members.length).toBeGreaterThanOrEqual(1);
        expect(p.members.length).toBeLessThanOrEqual(def.pack.twoArcPm[p.zone] > 0 ? 2 : 1);
        const [lo, hi] = def.pack.drones[p.zone];
        expect(p.drones.length).toBeGreaterThanOrEqual(Math.max(lo, 2 * p.members.length));
        expect(p.drones.length).toBeLessThanOrEqual(Math.max(hi, 2 * p.members.length));
        p.members.forEach((m, i) => {
          for (const k of droneCore(m.arcId)) expect(p.drones.some((d) => d.lead === i && d.kind === k)).toBe(true);
        });
        expect(p.members.length + p.drones.length).toBeLessThanOrEqual(FIGHT_MAX + 2);
        // Rudel-ARCs aus dem Pool des Areals; fremde Exemplare (14.12.2026) aus der Fraktion def.foreign.from in Areal-Optik
        for (const m of p.members) {
          if (m.faction) {
            expect(m.faction).toBe(def.faction);
            expect(arcById(m.arcId).faction).toBe(def.foreign!.from);
          } else expect(arealPool(def)).toContain(m.arcId);
        }
        expect(new Set(p.members.map((m) => m.arcId)).size).toBeLessThanOrEqual(3);
        expect(p.wear).toBe(def.wear[p.zone]);
      }
      // Tiefer = frischer: Verschleiß sinkt von Zone zu Zone
      expect(def.wear[0]).toBeGreaterThan(def.wear[1]);
      expect(def.wear[1]).toBeGreaterThan(def.wear[2]);
      expect(def.wear[2]).toBeGreaterThan(def.wear[3]);
      // Nutzer 13.12.2026: höchstens 30 %, am Kern mindestens 5 %
      expect(Math.max(...def.wear)).toBeLessThanOrEqual(30);
      expect(def.wear[3]).toBeGreaterThanOrEqual(5);
    }
  });

  it('Begegnungsregeln: ARCs je Ort (Abschnitt, Nähe zu Funden, Rolle) aus der Tabelle', () => {
    const base = AREALS[0]!;
    // „Rotor liebt Motoren“: in der Nähe von Schrott nur Rotor; Wächter nur Baobab
    const def: ArealDef = {
      ...base,
      encounters: {
        base: { 'sol-tendril': 1, 'sol-flare': 1 },
        rules: [
          { id: 'rotor-schrott', note: 'Rotor liebt Motoren', where: { near: [{ kind: 'scrap', within: 15 }] }, weights: { 'f10-rotor': 1 }, mode: 'replace' },
          { id: 'waechter', note: 'Test', where: { roles: ['guard'] }, weights: { 'sol-baobab': 1 }, mode: 'replace' },
        ],
      },
    };
    let nearScrap = 0;
    for (const seed of [3, 4, 5, 6]) {
      const m = generateAreal(def, seed);
      for (const n of m.nodes) {
        if (n.kind !== 'pack') continue;
        const at = placeOf(m.plan, m.nodes, m.start, n);
        const ids = new Set(n.members.filter((x) => !x.faction).map((x) => x.arcId)); // fremde Exemplare: eigener Test
        if (!ids.size) continue;
        if (n.role === 'guard') expect([...ids]).toEqual(['sol-baobab']);
        else if (at.dist('scrap') <= 15) {
          nearScrap++;
          expect([...ids]).toEqual(['f10-rotor']);
        } else expect([...ids].every((id) => id === 'sol-tendril' || id === 'sol-flare')).toBe(true);
      }
    }
    expect(nearScrap).toBeGreaterThan(0);
    // 'add' macht einen ARC an seinem Ort häufiger, ohne die anderen zu verdrängen
    const w = encounterWeights({ base: { a: 1, b: 1 }, rules: [{ id: 'x', note: '', where: { zones: [0] }, weights: { b: 4, c: 2 } }] }, { zone: 0, role: 'roam', section: 'L', dist: () => Infinity });
    expect([...w]).toEqual([['a', 1], ['b', 5], ['c', 2]]);
  });

  it('Insel: Pässe 3 / 2 / 1 versetzt, Abschnitte nie doppelt nebeneinander, Einstieg am Rand', () => {
    for (const seed of [1, 9, 23, 77]) {
      for (const key of Object.keys(ISLAND_LAYOUTS) as (keyof typeof ISLAND_LAYOUTS)[]) {
        const P = planIsland(seed, key);
        expect(P.passes.map((l) => l.length)).toEqual([3, 2, 1]);
        // Pässe zweier Ringe liegen nie übereinander
        for (let k = 0; k < 2; k++) for (const a of P.passes[k]!) for (const b of P.passes[k + 1]!) expect(angDist(a, b)).toBeGreaterThanOrEqual(PASS_OFFSET - 1e-9);
        P.sectors.forEach((sec, z) => {
          expect(sec.n).toBeGreaterThanOrEqual([7, 5, 3][z]!);
          expect(sec.n).toBeLessThanOrEqual([9, 6, 4][z]!);
          for (let i = 0; i < sec.n; i++) expect(sec.list[i]).not.toBe(sec.list[(i + 1) % sec.n]);
          expect(sec.list.every((t) => ISLAND_LAYOUTS[key].pools[z]!.includes(t))).toBe(true);
        });
        expect(P.zoneOf(P.entry.x, P.entry.z)).toBe(0);
        expect(P.coreType).toBe(ISLAND_LAYOUTS[key].core);
      }
    }
  });

  it('Freier Flug: Bergringe trennen die Zonen, Wächter halten die Pässe', () => {
    for (const seed of [1, 9]) {
      const s = newGame(seed);
      for (const def of AREALS) {
        const m = generateAreal(def, arealSeed(s, def));
        const nav = buildNav(m);
        expect(blockedAt(m, m.start.x, m.start.z)).toBe(false);
        const all = new Set(m.nodes.filter((n) => n.kind === 'pack').map((n) => n.id));
        const core = m.nodes.find((n) => n.id === coreId(m))!;
        expect(core.zone).toBe(3);
        // Ohne Kontakt mit einem Rudel kommt man nicht an den Kern heran (Pässe bewacht; Sperrradius = Leine + Kontakt) …
        expect(findPath(m, nav, m.start, core, new Set(), { reach: REVIER + 1.3, packs: 'block', blockR: CONTACT_REACH })).toBeNull();
        // … fliegen darf man aber hin (Reviere sperren nicht, 7.12.2026)
        expect(findPath(m, nav, m.start, core, new Set(), { reach: REVIER + 1.3 })).not.toBeNull();
        // Mit allen Rudeln besiegt ist jede Ressource erreichbar (Traktorstrahl-Reichweite)
        for (const n of m.nodes) {
          if (n.kind === 'pack') {
            expect(blockedAt(m, n.x, n.z, 0)).toBe(false);
            continue;
          }
          if (n.kind === 'energyCore') continue; // schwebt über dem Kernstück (eigener Test in energy-core.test.ts)
          expect(blockedAt(m, n.x, n.z, 0)).toBe(false);
          expect(m.plan.zoneOf(n.x, n.z)).toBe(n.zone);
          expect(findPath(m, nav, m.start, n, all, { reach: 4 })).not.toBeNull();
        }
        const guards = m.nodes.filter((n) => n.kind === 'pack' && n.role === 'guard');
        expect(guards.length).toBe(6); // 3 + 2 + 1 Pässe
        // Je Zone ein freier Platz (im Slice mit normalem Fund)
        expect(m.nodes.filter((n) => n.slot).map((n) => n.zone).sort()).toEqual([0, 1, 2]);
        // Erste Zone: mindestens ein Rudel direkt erreichbar
        expect(m.nodes.some((n) => n.kind === 'pack' && n.zone === 0 && findPath(m, nav, m.start, n, new Set(), { reach: REVIER + 1.3, packs: 'block' }))).toBe(true);
      }
    }
  }, 20_000); // prüft viele Inseln (Wegsuche), dauert gut 5 s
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
    const r = applyFight(s, { won: true, usedRebond: false, faction: 'solaris', pack: [{ arcId: 'sol-flare' }], captured: [], lootPm: 3000, bonusCache: 'large' });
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
  it('Migration 4 → 5: Waffenwahl entfällt, ARCs behalten nur uid und arcId', () => {
    const old: any = JSON.parse(serialize(newGame(4)));
    old.version = 4;
    old.arcs = old.arcs.map((a: any, i: number) => ({ ...a, weapon: i ? 'signature' : 'variant', variantUnlocked: !i }));
    const s = deserialize(JSON.stringify(old))!;
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.arcs.every((a) => Object.keys(a).sort().join() === 'arcId,uid')).toBe(true);
  });
  it('Migration 3 → 4: Insel-Areale; Fortschritt im alten Gelände zurück, Kerne bleiben befreit', () => {
    const old: any = JSON.parse(serialize(newGame(4)));
    old.version = 3;
    old.areals = { 'sol-1': { run: 2, cleared: ['p0', 'p3'], collected: ['r9'], freed: true } };
    old.mission = { arealId: 'sol-1', hp: { 1: 500 }, down: [], ship: { x: 28, z: 100 } };
    const s = deserialize(JSON.stringify(old))!;
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.areals['sol-1']).toEqual({ run: 2, cleared: [], collected: [], freed: true });
    expect(s.mission).toEqual({ arealId: 'sol-1', hp: { 1: 500 }, down: [], ship: null });
  });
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
