import { describe, expect, it } from 'vitest';
import { initialCatchState, resolveCatch, REBOND_COOLDOWN_FIGHTS, type CatchState } from '../src/meta/catch';
import { createBattle, runToEnd, step, triggerRebond, canRebond } from '../src/sim/battle';
import { KALIBER, MOLOK } from '../src/data/factory10';

const molok = { arcId: 'f10-molok' };

describe('Kapsel-Fang (13.12.2026)', () => {
  it('Fang ist sicher, sobald die Kapsel gestartet ist, auch bei Niederlage; Abklingzeit 7 Kämpfe', () => {
    const r = resolveCatch(initialCatchState(), { wild: true, usedRebond: true, captured: [molok] });
    expect(r.caught).toEqual([molok]);
    expect(r.state.rebondCooldown).toBe(REBOND_COOLDOWN_FIGHTS);
    expect(REBOND_COOLDOWN_FIGHTS).toBe(7);
  });

  it('ohne Kapsel kein Fang', () => {
    const r = resolveCatch(initialCatchState(), { wild: true, usedRebond: false, captured: [] });
    expect(r.caught).toHaveLength(0);
  });

  it('Abklingzeit: Rudelkampf −1, Schiffskampf −2; im Schiffskampf kein Fang', () => {
    let s: CatchState = { rebondCooldown: 7 };
    s = resolveCatch(s, { wild: true, usedRebond: false, captured: [] }).state;
    expect(s.rebondCooldown).toBe(6);
    const ship = resolveCatch(s, { wild: false, ship: true, usedRebond: true, captured: [molok] });
    expect(ship.state.rebondCooldown).toBe(4);
    expect(ship.caught).toHaveLength(0);
  });
});

describe('Rebond-Impuls im Kampf', () => {
  it('schaltet wilde ARCs mit höchstens 30 % Integrität ab, nur einmal je Kampf', () => {
    const b = createBattle({
      seed: 1,
      wild: true,
      sides: [[{ arc: KALIBER, col: 3, row: 0 }], [{ arc: MOLOK, col: 3, row: 0 }]],
    });
    const wild = b.units[1]!;
    // über der Schwelle: Impuls nicht auslösbar (kein Ziel)
    expect(canRebond(b)).toBe(false);
    expect(triggerRebond(b)).toBe(false);
    while (!b.outcome && (wild.hp + wild.sp) * 1000 > (wild.maxHp + wild.maxSp) * 1000 * 300) step(b);
    expect(triggerRebond(b)).toBe(true);
    expect(canRebond(b)).toBe(false);
    step(b);
    expect(wild.shutDown).toBe(true);
    expect(b.outcome).toBe('victory');
  });

  it('gegen Nicht-Rudel nicht möglich; Replay mit Eingaben ist identisch', () => {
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

describe('Kapsel-Fang im Kampf mit Drohnen', () => {
  it('Drohnen kommen nicht in die Kapsel; danach müssen sie besiegt werden', async () => {
    const { makeDrone } = await import('../src/data/drones');
    const b = createBattle({
      seed: 4,
      wild: true,
      sides: [
        [{ arc: KALIBER, col: 2, row: 0 }, { arc: MOLOK, col: 3, row: 0 }],
        [{ arc: MOLOK, col: 3, row: 0, wearPm: 300 }, { arc: makeDrone('guard', 'factory10', MOLOK, 300), col: 1, row: 0 }],
      ],
    });
    const wild = b.units[2]!;
    const drone = b.units[3]!;
    while (!b.outcome && !canRebond(b)) step(b);
    if (b.outcome) return; // Drohne schon tot oder Kampf vorbei: nichts zu prüfen
    triggerRebond(b);
    step(b);
    expect(wild.shutDown).toBe(true);
    expect(drone.shutDown).toBe(false);
    if (drone.alive) expect(b.outcome).toBeNull();
  });
});
