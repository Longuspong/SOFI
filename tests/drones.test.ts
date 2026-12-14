import { describe, expect, it } from 'vitest';
import { createBattle, runToEnd, step, type Placement } from '../src/sim/battle';
import { KALIBER, MOLOK } from '../src/data/factory10';
import { makeDrone, DRONE_SHARE_PM } from '../src/data/drones';
import type { ArcDef } from '../src/sim/defs';

const at = (arc: ArcDef, col = 3, row = 0, extra: Partial<Placement> = {}): Placement => ({ arc, col, row, ...extra });

describe('Drohnen (13.12.2026)', () => {
  it('haben ca. 35 % der Integrität des begleitenden ARCs, Verschleiß des ARCs senkt sie', () => {
    const d = makeDrone('melee', 'factory10', KALIBER);
    expect(d.stats.integrity).toBe(Math.round((KALIBER.stats.integrity * DRONE_SHARE_PM) / 1000));
    const worn = makeDrone('melee', 'factory10', KALIBER, 300);
    expect(worn.stats.integrity).toBeLessThan(d.stats.integrity);
    expect(makeDrone('guard', 'factory10', KALIBER).stats.integrity).toBeGreaterThan(d.stats.integrity);
    expect(makeDrone('guard', 'factory10', KALIBER).weapons.signature.damage).toBeLessThan(d.weapons.signature.damage);
  });

  it('Solaris-Reparatur flickt Schild, F10-Reparatur die Hülle', () => {
    expect(makeDrone('repair', 'solaris', KALIBER).weapons.signature.ability.kind).toBe('sealShield');
    expect(makeDrone('repair', 'factory10', KALIBER).weapons.signature.ability.kind).toBe('burstHeal');
  });

  it('Verschleiß senkt maximale Integrität und Schaden', () => {
    const b = createBattle({ seed: 1, sides: [[at(MOLOK, 3, 0, { wearPm: 300 })], [at(MOLOK)]] });
    const [a, c] = b.units;
    expect(a!.maxHp + a!.maxSp).toBeLessThan(c!.maxHp + c!.maxSp);
    expect(a!.dmgPm).toBe(700);
    expect(c!.dmgPm).toBe(1000);
  });

  it('F10-Schützer betäubt per Timepuls; Kampf mit Rudel aus ARC + Drohnen endet', () => {
    const pack: Placement[] = [
      at(KALIBER, 3, 0),
      at(makeDrone('melee', 'factory10', KALIBER), 2, 0),
      at(makeDrone('guard', 'factory10', KALIBER), 4, 0),
      at(makeDrone('repair', 'factory10', KALIBER), 3, 1),
    ];
    const b = createBattle({ seed: 3, wild: true, sides: [[at(MOLOK), at(KALIBER, 2, 1)], pack] });
    let stunned = false;
    while (!b.outcome && b.ms < 120_000) {
      step(b);
      if (b.units.some((u) => u.side === 0 && u.stunUntilMs > b.ms)) stunned = true;
    }
    expect(stunned).toBe(true);
    runToEnd(b);
    expect(b.outcome).toBeTruthy();
  });

  it('freie Position ersetzt das Aufstellungsfeld', () => {
    const b = createBattle({ seed: 1, sides: [[at(MOLOK, 3, 0, { x: 1200, y: 3000 })], [at(MOLOK)]] });
    expect(b.units[0]!.x).toBe(1200);
    expect(b.units[0]!.y).toBe(3000);
  });
});
