import { describe, expect, it } from 'vitest';
import { initialCatchState, resolveCatch, type FightReport } from '../src/meta/catch';
import { Rng } from '../src/sim/rng';
import { createBattle, runToEnd, step, triggerRebond, canRebond } from '../src/sim/battle';
import { KALIBER, MOLOK } from '../src/data/factory10';

const pack = [{ arcId: 'f10-molok', frame: 'heavy' as const }];
const lostNothing: FightReport = { wild: true, won: true, usedRebond: false, shutDown: [], pack };

describe('Fangchance und Pity (17.7)', () => {
  it('steigt je Kampf ohne Fang um 2 Prozentpunkte und fällt nach Fang zurück', () => {
    const never = { int: () => 999 } as unknown as Rng; // Wurf scheitert immer
    let s = initialCatchState();
    for (let i = 0; i < 3; i++) s = resolveCatch(s, lostNothing, never).state;
    expect(s.chancePm).toBe(120);
    const always = { int: () => 0 } as unknown as Rng;
    const r = resolveCatch(s, lostNothing, always);
    expect(r.wrecks).toHaveLength(1);
    expect(r.state.chancePm).toBe(60);
  });

  it('Rebond verdreifacht die Chance je abgeschaltetem ARC und startet 10 Kämpfe Abklingzeit', () => {
    const s = { chancePm: 280, rebondCooldown: 0 };
    const at = (v: number) => ({ int: () => v }) as unknown as Rng;
    const report: FightReport = { ...lostNothing, usedRebond: true, shutDown: [pack[0]!, pack[0]!] };
    expect(resolveCatch(s, report, at(839)).wrecks).toHaveLength(2); // 84 %
    const miss = resolveCatch(s, report, at(840));
    expect(miss.wrecks).toHaveLength(0);
    expect(miss.state.rebondCooldown).toBe(10);
    expect(miss.state.chancePm).toBe(300);
  });

  it('verlorene Kämpfe bringen nichts und ändern die Chance nicht', () => {
    const s = initialCatchState();
    const r = resolveCatch(s, { ...lostNothing, won: false }, new Rng(1));
    expect(r.wrecks).toHaveLength(0);
    expect(r.state.chancePm).toBe(60);
  });
});

describe('Rebond-Impuls im Kampf', () => {
  it('schaltet wilde ARCs mit höchstens 30 % Integrität ab, nur einmal je Kampf', () => {
    const b = createBattle({
      seed: 1,
      wild: true,
      sides: [[{ arc: KALIBER, frame: 'assault', col: 3, row: 0 }], [{ arc: MOLOK, frame: 'assault', col: 3, row: 0 }]],
    });
    const molok = b.units[1]!;
    while (!b.outcome && (molok.hp + molok.sp) * 1000 > (molok.maxHp + molok.maxSp) * 1000 * 300) step(b);
    expect(triggerRebond(b)).toBe(true);
    expect(canRebond(b)).toBe(false);
    step(b);
    expect(molok.shutDown).toBe(true);
    expect(b.outcome).toBe('victory');
  });

  it('gegen Nicht-Rudel nicht möglich; Replay mit Eingaben ist identisch', () => {
    const sides = [[{ arc: KALIBER, frame: 'assault' as const, col: 3, row: 0 }], [{ arc: MOLOK, frame: 'assault' as const, col: 3, row: 0 }]] as const;
    const plain = createBattle({ seed: 1, sides: [[...sides[0]], [...sides[1]]] });
    expect(triggerRebond(plain)).toBe(false);
    const a = createBattle({ seed: 1, wild: true, sides: [[...sides[0]], [...sides[1]]], inputs: [{ ms: 30_000, kind: 'rebond' }] });
    const c = createBattle({ seed: 1, wild: true, sides: [[...sides[0]], [...sides[1]]], inputs: [{ ms: 30_000, kind: 'rebond' }] });
    runToEnd(a);
    runToEnd(c);
    expect(JSON.stringify(a.events)).toBe(JSON.stringify(c.events));
  });
});
