import { describe, expect, it } from 'vitest';
import { BROKEN_MS, createBattle, runToEnd, step, type Battle, type BattleEvent, type Placement, type Unit } from '../src/sim/battle';
import { BAOBAB, BLOOM, CHLORA, FLARE, TENDRIL, ZENITH } from '../src/data/solaris';
import { HYSTERIO, KALIBER, KINGX, MOLOK, ROTOR, TROMBUS } from '../src/data/factory10';
import type { ArcDef, WeaponSlot } from '../src/sim/defs';
import { RECT_ARENA } from '../src/sim/arena';

const at = (arc: ArcDef, col = 3, row = 0, weapon: WeaponSlot = 'signature'): Placement => ({ arc, weapon, col, row });
type Ev<T extends BattleEvent['t']> = Extract<BattleEvent, { t: T }>;
const evs = <T extends BattleEvent['t']>(b: Battle, t: T) => b.events.filter((e): e is Ev<T> => e.t === t);
function runUntil(b: Battle, pred: () => boolean, maxMs = 90_000): void {
  while (!b.outcome && !pred() && b.ms < maxMs) step(b);
}

describe('Solaris-Mechaniken', () => {
  it('Bastion-Schutzwall: 25 % des Schadens an Verbündeten im Radius gehen auf Baobab', () => {
    const b = createBattle({ seed: 1, sides: [[at(BAOBAB, 3, 1), at(CHLORA, 3, 2)], [at(KALIBER)]] });
    // Kaliber zielt auf Supports → trifft Chlora; Baobab steht im Radius
    runUntil(b, () => evs(b, 'redirect').length > 0);
    const r = evs(b, 'redirect')[0]!;
    expect(b.units[r.toId]!.def.id).toBe('sol-baobab');
    // 408 Roh (Volltreffer) × 25 % = 102 → auf Baobabs Schild × 0,8 = 81,6 → 81
    expect(r.amount).toBe(81);
  });

  it('Heliostat heizt auf demselben Ziel auf (+5 %/s, max. +40 %)', () => {
    // Ziel ohne Schadensreduktion oder Schildgabe (Kingx); Energie auf Leben ×0,8
    const b = createBattle({ seed: 1, sides: [[at(ZENITH)], [at(KINGX)]] });
    runUntil(b, () => b.ms >= 14_000);
    const hits = evs(b, 'hit').filter((h) => h.attackerId === 0);
    expect(hits[0]!.shield).toBe(30); // erster Treffer: Schild ×1,0, nicht aufgeheizt
    const hpOnly = hits.filter((h) => h.shield === 0).map((h) => h.hp);
    // 30 × 1,4 × 0,8 = 33,6 (aufgeheizt), mit Feuer-Bonus 30 × 1,6 × 0,8 = 38,4 → 38
    expect(Math.max(...hpOnly)).toBe(38);
  });

  it('Warden-Einholen zieht den gefährlichsten Nahkämpfer heran und provoziert ihn', () => {
    const b = createBattle({ seed: 1, sides: [[at(TENDRIL)], [at(MOLOK, 2, 0), at(KINGX, 4, 0)]] });
    runUntil(b, () => evs(b, 'pull').length > 0);
    const pull = evs(b, 'pull')[0]!;
    expect(b.units[pull.targetId]!.def.id).toBe('f10-kingx'); // höherer Rohschaden pro Zeit
    step(b);
    expect(b.units[pull.targetId]!.taunt?.byId).toBe(0);
  });

  it('Conduit-Sonnenkette springt auf benachbarte Gegner', () => {
    const b = createBattle({
      seed: 1,
      // drei Nahkämpfer laufen gemeinsam auf Flare zu und stehen dicht
      sides: [[at(FLARE)], [at(MOLOK, 2, 0), at(KINGX, 3, 0), at(BAOBAB, 4, 0)]],
    });
    runUntil(b, () => evs(b, 'chain').length > 0);
    expect(evs(b, 'chain')[0]!.targetIds.length).toBe(3); // Startziel + 2 Sprünge
  });

  it('Feldversorgung (Sustainer): Chlora repariert einen verletzten Verbündeten mit Heilschüssen (50 % Rohschaden)', () => {
    const b = createBattle({ seed: 1, sides: [[at(CHLORA, 3, 1), at(BAOBAB, 3, 0)], [at(MOLOK)]] });
    const baobab = b.units[1]!;
    baobab.hp = Math.trunc(baobab.maxHp * 1000 * 0.5);
    runUntil(b, () => evs(b, 'repair').some((r) => r.sourceId === 0 && r.targetId === 1));
    const r = evs(b, 'repair').find((e) => e.sourceId === 0 && e.targetId === 1)!;
    const w = CHLORA.weapons.signature;
    expect(evs(b, 'fire').some((f) => f.attackerId === 0 && f.heal === true)).toBe(true);
    expect(r.amount).toBe(Math.trunc((w.damage * 500) / 1000)); // Power 1,0
  });

  it('Pulsladung (Bloom) lädt Pulse von Verbündeten im Radius: Zenith wirkt früher', () => {
    const firstCast = (withBloom: boolean) => {
      const mine = withBloom ? [at(ZENITH, 3, 2), at(BLOOM, 3, 1)] : [at(ZENITH, 3, 2), at(CHLORA, 3, 1)];
      const b = createBattle({ seed: 1, sides: [mine, [at(MOLOK)]] });
      runUntil(b, () => evs(b, 'ability').some((e) => e.unitId === 0));
      return evs(b, 'ability').find((e) => e.unitId === 0)!.ms;
    };
    expect(firstCast(true)).toBeLessThan(firstCast(false));
  });

  it('Solaris gegen Factory 10 läuft deterministisch zu Ende', () => {
    const sol = [at(BAOBAB, 2, 0), at(TENDRIL, 4, 0), at(CHLORA, 2, 1), at(BLOOM, 3, 1), at(ZENITH, 2, 2), at(FLARE, 4, 2)];
    const f10 = [at(MOLOK, 2, 0), at(KINGX, 4, 0), at(TROMBUS, 2, 1), at(ROTOR, 3, 1), at(KALIBER, 2, 2), at(HYSTERIO, 4, 2)];
    const a = createBattle({ seed: 5, sides: [sol, f10] });
    const c = createBattle({ seed: 5, sides: [sol, f10] });
    runToEnd(a);
    runToEnd(c);
    expect(a.outcome).not.toBeNull();
    expect(JSON.stringify(a.events)).toBe(JSON.stringify(c.events));
  });
});

describe('Waffenmerkmale (ENTWURF)', () => {
  it('Kingx springt auf einen von Tendril herangezogenen Gegner', () => {
    // Tendril zieht den gefährlichsten Nahkämpfer der Gegenseite (Molok), Kingx steht weiter hinten
    const b = createBattle({ seed: 1, sides: [[at(TENDRIL, 3, 0), at(KINGX, 1, 2)], [at(MOLOK, 3, 0)]] });
    runUntil(b, () => evs(b, 'pull').length > 0);
    const pull = evs(b, 'pull')[0]!;
    // Kingx steht 3,5 Felder vom gezogenen Gegner entfernt (in Sprungweite 5)
    const k0 = b.units[1]!;
    const t0 = b.units[pull.targetId]!;
    k0.x = t0.x - 3500;
    k0.y = t0.y - 2000;
    step(b); // Zug wird nach der Angriffsphase angewendet
    const pounce = evs(b, 'pounce')[0];
    expect(pounce).toBeDefined();
    expect(pounce!.sourceId).toBe(1);
    expect(pounce!.targetId).toBe(pull.targetId);
    const k = b.units[1]!;
    expect(k.targetId).toBe(pull.targetId);
    // Sprung: deutlich schneller als normales Laufen (Tempo 110 = 1,1 Felder/s)
    const t = b.units[pull.targetId]!;
    const d0 = Math.hypot(k.x - t.x, k.y - t.y);
    for (let i = 0; i < 4; i++) step(b);
    const d1 = Math.hypot(k.x - t.x, k.y - t.y);
    expect(d0 - d1).toBeGreaterThan(600);
  });

  it('Gebrochen: an den Zaun gezogen → Rüstung 0 für 4 s', () => {
    // Rechteck mit Zaun; Tendril und Molok am linken Rand, Tendril zieht Molok entlang des Zauns
    const arena = { ...RECT_ARENA, fence: true };
    const b = createBattle({ seed: 1, arena, sides: [[at(TENDRIL)], [at(MOLOK)]] });
    const t = b.units[0]!;
    const m = b.units[1]!;
    t.x = 600;
    t.y = 10_000;
    m.x = 680;
    m.y = 11_800;
    runUntil(b, () => evs(b, 'broken').length > 0, 20_000);
    const br = evs(b, 'broken')[0];
    expect(br).toBeDefined();
    expect(br!.targetId).toBe(m.id);
    expect(m.brokenUntilMs).toBe(br!.ms + BROKEN_MS);
  });

  it('Gebrochen: auf einen anderen ARC gezogen', () => {
    // Blocker: ein zweiter Molok (weicht nicht aus) steht immer genau auf Tendrils Landepunkt
    const b = createBattle({ seed: 1, sides: [[at(TENDRIL, 3, 0), at(MOLOK, 1, 2)], [at(MOLOK, 3, 0)]] });
    const [t, blk, m] = b.units as [Unit, Unit, Unit];
    while (!b.outcome && evs(b, 'pull').length === 0 && b.ms < 60_000) {
      const d = Math.hypot(m.x - t.x, m.y - t.y);
      blk.x = Math.trunc(t.x + ((m.x - t.x) * (t.radius + m.radius + 50)) / d);
      blk.y = Math.trunc(t.y + ((m.y - t.y) * (t.radius + m.radius + 50)) / d);
      step(b);
    }
    expect(evs(b, 'pull').length).toBe(1);
    expect(evs(b, 'broken').map((e) => e.targetId)).toEqual([m.id]);
  });

  it('Ziehen ohne Hindernis bricht nicht', () => {
    const b = createBattle({ seed: 1, sides: [[at(TENDRIL)], [at(MOLOK)]] });
    runUntil(b, () => evs(b, 'pull').length > 0);
    step(b);
    expect(evs(b, 'broken').length).toBe(0);
  });

  it('Kingx springt nicht ohne Verschieben', () => {
    const b = createBattle({ seed: 1, sides: [[at(KINGX)], [at(MOLOK)]] });
    runToEnd(b);
    expect(evs(b, 'pounce').length).toBe(0);
  });

  it('Trombus-Abdichten: Schild an den Verbündeten mit der geringsten Integrität, mehr bei < 50 % (Schild nach Bedarf)', () => {
    const b = createBattle({ seed: 1, sides: [[at(TROMBUS, 3, 2), at(MOLOK, 2, 0), at(KALIBER, 4, 2)], [at(MOLOK)]] });
    // Molok mit vollem Schild, aber nur 20 % Leben: hat den größten Bedarf
    const molok = b.units[1]!;
    molok.hp = Math.trunc(molok.maxHp * 1000 * 0.2);
    runUntil(b, () => evs(b, 'ability').some((e) => e.unitId === 0));
    const cast = evs(b, 'ability').find((e) => e.unitId === 0)!;
    const sh = evs(b, 'shield').find((e) => e.sourceId === 0 && e.ms === cast.ms)!;
    expect(sh.targetId).toBe(1);
    const ab = TROMBUS.weapons.signature.ability;
    const base = ab.kind === 'sealShield' ? ab.amount : 0;
    expect(sh.amount).toBeGreaterThan(base);
  });
});
