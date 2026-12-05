import { describe, expect, it } from 'vitest';
import { createBattle, runToEnd, step, type Battle, type BattleEvent, type Placement } from '../src/sim/battle';
import { BAOBAB, BLOOM, CHLORA, FLARE, TENDRIL, ZENITH } from '../src/data/solaris';
import { HYSTERIO, KALIBER, KINGX, MOLOK, ROTOR, TROMBUS } from '../src/data/factory10';
import type { ArcDef, Battleframe } from '../src/sim/defs';

const at = (arc: ArcDef, frame: Battleframe = 'balanced', col = 3, row = 0): Placement => ({ arc, frame, col, row });
type Ev<T extends BattleEvent['t']> = Extract<BattleEvent, { t: T }>;
const evs = <T extends BattleEvent['t']>(b: Battle, t: T) => b.events.filter((e): e is Ev<T> => e.t === t);
function runUntil(b: Battle, pred: () => boolean, maxMs = 90_000): void {
  while (!b.outcome && !pred() && b.ms < maxMs) step(b);
}

describe('Solaris-Mechaniken', () => {
  it('Bastion-Schutzwall: 25 % des Schadens an Verbündeten im Radius gehen auf Baobab', () => {
    const b = createBattle({ seed: 1, sides: [[at(BAOBAB, 'balanced', 3, 1), at(CHLORA, 'balanced', 3, 2)], [at(KALIBER)]] });
    // Kaliber zielt auf Supports → trifft Chlora; Baobab steht im Radius
    runUntil(b, () => evs(b, 'redirect').length > 0);
    const r = evs(b, 'redirect')[0]!;
    expect(b.units[r.toId]!.def.id).toBe('sol-baobab');
    // 408 Roh (Volltreffer) × 25 % = 102 → auf Baobabs Schild × 0,8 = 81,6 → 81
    expect(r.amount).toBe(81);
  });

  it('Heliostat heizt auf demselben Ziel auf (+5 %/s, max. +40 %)', () => {
    // Ziel ohne Schadensreduktion oder Schildgabe (Kingx); Energie auf Leben ×0,8
    const b = createBattle({ seed: 1, sides: [[at(ZENITH)], [at(KINGX, 'heavy')]] });
    runUntil(b, () => b.ms >= 14_000);
    const hits = evs(b, 'hit').filter((h) => h.attackerId === 0);
    expect(hits[0]!.shield).toBe(30); // erster Treffer: Schild ×1,0, nicht aufgeheizt
    const hpOnly = hits.filter((h) => h.shield === 0).map((h) => h.hp);
    // 30 × 1,4 × 0,8 = 33,6 (aufgeheizt), mit Feuer-Bonus 30 × 1,6 × 0,8 = 38,4 → 38
    expect(Math.max(...hpOnly)).toBe(38);
  });

  it('Warden-Einholen zieht den gefährlichsten Nahkämpfer heran und provoziert ihn', () => {
    const b = createBattle({ seed: 1, sides: [[at(TENDRIL)], [at(MOLOK, 'heavy', 2, 0), at(KINGX, 'heavy', 4, 0)]] });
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
      sides: [[at(FLARE)], [at(MOLOK, 'heavy', 2, 0), at(KINGX, 'heavy', 3, 0), at(BAOBAB, 'heavy', 4, 0)]],
    });
    runUntil(b, () => evs(b, 'chain').length > 0);
    expect(evs(b, 'chain')[0]!.targetIds.length).toBe(3); // Startziel + 2 Sprünge
  });

  it('Medic repariert periodisch; Photosynthese repariert doppelt', () => {
    const b = createBattle({ seed: 1, sides: [[at(CHLORA, 'balanced', 3, 1), at(BAOBAB)], [at(KINGX), at(HYSTERIO, 'balanced', 3, 2)]] });
    runUntil(b, () => evs(b, 'repair').some((r) => r.amount === 200));
    const amounts = new Set(evs(b, 'repair').map((r) => r.amount));
    expect(amounts.has(100)).toBe(true);
    expect(amounts.has(200)).toBe(true);
  });

  it('Pulsar lädt Pulse von Verbündeten im Radius', () => {
    const b = createBattle({ seed: 1, sides: [[at(BLOOM, 'balanced', 3, 1), at(ZENITH, 'balanced', 3, 2)], [at(MOLOK, 'heavy')]] });
    runUntil(b, () => b.ms >= 6_000);
    // Zenith: Timepuls 10 s, nach 6 s Puls-Ladung −1 s → Timer ≤ 3 s
    expect(b.units[1]!.pulseTimerMs).toBeLessThanOrEqual(3_000);
  });

  it('Solaris gegen Factory 10 läuft deterministisch zu Ende', () => {
    const sol = [at(BAOBAB, 'balanced', 2, 0), at(TENDRIL, 'balanced', 4, 0), at(CHLORA, 'balanced', 2, 1), at(BLOOM, 'balanced', 3, 1), at(ZENITH, 'balanced', 2, 2), at(FLARE, 'balanced', 4, 2)];
    const f10 = [at(MOLOK, 'balanced', 2, 0), at(KINGX, 'balanced', 4, 0), at(TROMBUS, 'balanced', 2, 1), at(ROTOR, 'balanced', 3, 1), at(KALIBER, 'balanced', 2, 2), at(HYSTERIO, 'balanced', 4, 2)];
    const a = createBattle({ seed: 5, sides: [sol, f10] });
    const c = createBattle({ seed: 5, sides: [sol, f10] });
    runToEnd(a);
    runToEnd(c);
    expect(a.outcome).not.toBeNull();
    expect(JSON.stringify(a.events)).toBe(JSON.stringify(c.events));
  });
});
