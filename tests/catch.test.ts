import { describe, expect, it } from 'vitest';
import { initialCatchState, resolveCatch, REBOND_COOLDOWN_FIGHTS, type CatchState } from '../src/meta/catch';
import { createBattle, runToEnd, step, triggerRebond, canRebond, catchChancePm, CAPSULE_SHAKES, type Placement } from '../src/sim/battle';
import { makeDrone } from '../src/data/drones';
import { KALIBER, MOLOK } from '../src/data/factory10';

const molok = { arcId: 'f10-molok' };

describe('Kapsel-Fang (13.12.2026)', () => {
  it('gelungener Fang zählt auch bei Niederlage; Abklingzeit 7 Kämpfe', () => {
    const r = resolveCatch(initialCatchState(), { wild: true, usedRebond: true, captured: [molok] });
    expect(r.caught).toEqual([molok]);
    expect(r.state.rebondCooldown).toBe(REBOND_COOLDOWN_FIGHTS);
    expect(REBOND_COOLDOWN_FIGHTS).toBe(7);
  });

  it('ohne Kapsel kein Fang', () => {
    const r = resolveCatch(initialCatchState(), { wild: true, usedRebond: false, captured: [] });
    expect(r.caught).toHaveLength(0);
  });

  it('aufgeplatzte Kapsel: keine Abklingzeit (Nutzer 14.12.2026: gegen Frust)', () => {
    const r = resolveCatch(initialCatchState(), { wild: true, usedRebond: true, captured: [] });
    expect(r.state.rebondCooldown).toBe(0);
  });

  it('Abklingzeit: Rudelkampf −1, Schiffskampf −2; im Schiffskampf kein Fang', () => {
    let s: CatchState = { rebondCooldown: 7 };
    s = resolveCatch(s, { wild: true, usedRebond: false, captured: [] }).state;
    expect(s.rebondCooldown).toBe(6);
    const ship = resolveCatch(s, { wild: false, ship: true, usedRebond: false, captured: [molok] });
    expect(ship.state.rebondCooldown).toBe(4);
    expect(ship.caught).toHaveLength(0);
  });
});

function lowWild(seed: number, extraEnemy = false) {
  const enemy: Placement[] = [{ arc: MOLOK, col: 3, row: 0 }];
  if (extraEnemy) enemy.push({ arc: makeDrone('guard', 'factory10', MOLOK), col: 1, row: 0 });
  const b = createBattle({ seed, wild: true, sides: [[{ arc: KALIBER, col: 2, row: 0 }, { arc: MOLOK, col: 3, row: 0 }], enemy] });
  const wild = b.units[2]!;
  while (!b.outcome && !canRebond(b)) step(b);
  return { b, wild };
}

describe('Kapsel im Kampf (14.12.2026)', () => {
  it('nur auslösbar mit Ziel unter 30 %, einmal je Kampf; Ergebnis nach den Rucklern', () => {
    const b0 = createBattle({ seed: 1, wild: true, sides: [[{ arc: KALIBER, col: 3, row: 0 }], [{ arc: MOLOK, col: 3, row: 0 }]] });
    expect(canRebond(b0)).toBe(false);
    expect(triggerRebond(b0)).toBe(false);
    for (let seed = 1; seed <= 6; seed++) {
      const { b, wild } = lowWild(seed);
      expect(triggerRebond(b)).toBe(true);
      expect(triggerRebond(b)).toBe(false); // einmal je Kampf
      step(b);
      const ev = b.events.find((e) => e.t === 'capsule');
      if (!ev || ev.t !== 'capsule') throw new Error('keine Kapsel');
      expect(wild.alive).toBe(false); // in der Kapsel vom Feld
      expect(ev.shakes).toBeLessThanOrEqual(CAPSULE_SHAKES);
      expect(ev.success).toBe(ev.shakes === CAPSULE_SHAKES);
      while (!b.outcome && b.ms <= ev.resolveMs) step(b);
      if (ev.success) expect(wild.shutDown).toBe(true);
      else {
        expect(wild.shutDown).toBe(false);
        expect(wild.alive).toBe(true); // aufgeplatzt: kämpft nach kurzer Erholung weiter
        expect(wild.stunUntilMs).toBeGreaterThan(ev.resolveMs - 1);
      }
    }
  });

  it('Chance: weniger Integrität und besserer Kampfstatus → höher', () => {
    const { b, wild } = lowWild(2);
    const base = catchChancePm(b, wild);
    const hp = wild.hp;
    wild.hp = Math.trunc(hp / 3);
    expect(catchChancePm(b, wild)).toBeGreaterThan(base);
    wild.hp = hp;
    const mine = b.units[0]!;
    mine.hp = 1000;
    mine.sp = 0;
    expect(catchChancePm(b, wild)).toBeLessThan(base);
  });

  it('Drohnen kommen nicht in die Kapsel', () => {
    const { b, wild } = lowWild(4, true);
    if (b.outcome) return;
    triggerRebond(b);
    step(b);
    expect(wild.capsule !== null || wild.shutDown).toBe(true);
    expect(b.units[3]!.capsule).toBeNull();
  });

  it('Replay mit Eingaben ist identisch; gegen Nicht-Rudel nicht möglich', () => {
    const sides = [[{ arc: KALIBER, col: 3, row: 0 }], [{ arc: MOLOK, col: 3, row: 0 }]] as const;
    const plain = createBattle({ seed: 1, sides: [[...sides[0]], [...sides[1]]] });
    expect(triggerRebond(plain)).toBe(false);
    const a = createBattle({ seed: 1, wild: true, sides: [[...sides[0]], [...sides[1]]], inputs: [{ ms: 30_000, kind: 'rebond' }] });
    const c = createBattle({ seed: 1, wild: true, sides: [[...sides[0]], [...sides[1]]], inputs: [{ ms: 30_000, kind: 'rebond' }] });
    runToEnd(a);
    runToEnd(c);
    expect(JSON.stringify(a.events)).toBe(JSON.stringify(c.events));
  });
});
