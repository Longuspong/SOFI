// Neue Mechaniken (Umsetzung 12.12.2026): prüft, dass sie im Kampf greifen. Werte sind Platzhalter (PH);
// getestet wird das Verhalten, nicht die Zahlen.
import { describe, expect, it } from 'vitest';
import { createBattle, runToEnd, step, type Battle, type BattleEvent, type Placement } from '../src/sim/battle';
import { HYSTERIO, KALIBER, KINGX, MOLOK, ROTOR, SABOTO, TROMBUS } from '../src/data/factory10';
import { BAOBAB, CHLORA, DISTOLIO, FLARE, TENDRIL } from '../src/data/solaris';
import type { ArcDef, WeaponSlot } from '../src/sim/defs';

const at = (arc: ArcDef, col = 3, row = 0, weapon: WeaponSlot = 'signature'): Placement => ({ arc, weapon, col, row });
type Ev<T extends BattleEvent['t']> = Extract<BattleEvent, { t: T }>;
const evs = <T extends BattleEvent['t']>(b: Battle, t: T) => b.events.filter((e): e is Ev<T> => e.t === t);
function runUntil(b: Battle, pred: () => boolean, maxMs = 120_000): void {
  while (!b.outcome && !pred() && b.ms < maxMs) step(b);
}

describe('Verwundbar (stapelt, +10 %/Stapel, max. 5)', () => {
  it('mehrere Quellen stapeln Verwundbar, nie mehr als 5', () => {
    // Poliermaschine (Kingx), Dornenpeitsche (Tendril), Lockout (Saboto)
    const b = createBattle({ seed: 1, sides: [[at(KINGX, 2, 0, 'variant'), at(TENDRIL, 4, 0, 'variant'), at(SABOTO, 3, 1)], [at(BAOBAB)]] });
    const t = b.units[3]!;
    let max = 0;
    while (!b.outcome && b.ms < 60_000) {
      step(b);
      max = Math.max(max, t.vuln?.stacks ?? 0);
      expect(t.vuln?.stacks ?? 0).toBeLessThanOrEqual(5);
    }
    expect(max).toBeGreaterThan(1);
  });
});

describe('Korrosion → Gebrochen', () => {
  it('Hysterios Dauerschnitt legt Korrosion an, bis die Rüstung aufgebraucht ist', () => {
    // Kingx: Rüstung 30 → 6 Stapel (−5 je Stapel); ein Dauerschnitt bringt bis zu 7 (PH)
    const b = createBattle({ seed: 1, sides: [[at(HYSTERIO, 3, 2), at(BAOBAB, 3, 0)], [at(KINGX)]] });
    const m = b.units[2]!;
    let maxStacks = 0;
    let broken = false;
    while (!b.outcome && b.ms < 120_000 && !broken) {
      step(b);
      maxStacks = Math.max(maxStacks, m.corrosion?.stacks ?? 0);
      broken ||= m.brokenFromCorrosion;
    }
    expect(maxStacks).toBeGreaterThan(0);
    expect(broken).toBe(true);
  });
});

describe('Suppressor', () => {
  it('Saboto-Lockout: Reparaturblockade + Verwundbar am Ziel', () => {
    const b = createBattle({ seed: 1, sides: [[at(SABOTO, 3, 1), at(MOLOK, 3, 0)], [at(KINGX)]] });
    runUntil(b, () => evs(b, 'ability').some((e) => e.unitId === 0));
    step(b);
    const t = b.units[2]!;
    expect(t.repairLock?.ownerId).toBe(0);
    expect(t.vuln?.supStacks ?? 0).toBeGreaterThan(0);
  });

  it('Nachwirkung: stirbt das Ziel, springen Suppressor-Debuffs mit halber Restdauer zum nächsten Teamkollegen', () => {
    const b = createBattle({ seed: 1, sides: [[at(SABOTO, 3, 1), at(MOLOK, 3, 0)], [at(KINGX, 3, 0), at(KALIBER, 3, 2)]] });
    runUntil(b, () => evs(b, 'ability').some((e) => e.unitId === 0));
    step(b);
    const victim = b.units[2]!;
    const other = b.units[3]!;
    const lockUntil = victim.repairLock!.untilMs;
    victim.hp = 0; // Tod erzwingen
    const now = b.ms;
    step(b);
    const j = evs(b, 'jump').find((e) => e.fromId === victim.id);
    expect(j).toBeDefined();
    expect(j!.toId).toBe(other.id);
    expect(other.repairLock?.ownerId).toBe(0);
    expect(other.repairLock!.untilMs).toBe(now + Math.trunc((lockUntil - now) / 2));
  });

  it('Distolio-Mehltau entfernt Buffs (Funkenschirm)', () => {
    const b = createBattle({ seed: 2, sides: [[at(DISTOLIO, 3, 1, 'variant'), at(BAOBAB, 3, 0)], [at(TROMBUS, 3, 1, 'variant'), at(MOLOK, 2, 0), at(KINGX, 4, 0)]] });
    runUntil(b, () => evs(b, 'purge').length > 0);
    expect(evs(b, 'purge').length).toBeGreaterThan(0);
  });

  it('Distelknospe: Distolio-Debuffs hinterlassen beim Ablaufen eine Knospe, die aufplatzt', () => {
    const b = createBattle({ seed: 1, sides: [[at(DISTOLIO, 3, 1), at(BAOBAB, 3, 0)], [at(MOLOK), at(KINGX, 2, 0)]] });
    runUntil(b, () => evs(b, 'bud').some((e) => e.burst));
    expect(evs(b, 'bud').some((e) => !e.burst)).toBe(true);
    expect(evs(b, 'bud').some((e) => e.burst)).toBe(true);
  });
});

describe('Elektro / Overload (Flare)', () => {
  it('Sonnenkette baut Belastung auf; Overload-Blitze springen', () => {
    const b = createBattle({ seed: 1, sides: [[at(FLARE, 3, 2), at(BAOBAB, 3, 0)], [at(MOLOK, 2, 0), at(KINGX, 3, 0), at(TENDRIL, 4, 0)]] });
    runUntil(b, () => evs(b, 'bolt').length > 0);
    expect(evs(b, 'bolt').length).toBeGreaterThan(0);
    expect(evs(b, 'status').some((e) => e.kind === 'overload')).toBe(true);
  });
});

describe('Kill-Beteiligung (Trennschleifer repariert Kingx)', () => {
  it('beteiligte Kingx bekommen beim Tod eines Gegners Reparatur', () => {
    const b = createBattle({ seed: 1, sides: [[at(KINGX), at(MOLOK, 2, 0)], [at(KALIBER, 3, 0)]] });
    const k = b.units[0]!;
    k.hp = Math.trunc(k.hp / 2);
    runToEnd(b);
    const deathMs = evs(b, 'death').find((e) => e.unitId === 2)?.ms;
    expect(deathMs).toBeDefined();
    expect(evs(b, 'repair').some((r) => r.sourceId === 0 && r.targetId === 0 && r.ms === deathMs)).toBe(true);
  });
});

describe('Baobab-Wurzeln', () => {
  it('Blattschild (Wurzeln schlagen): verwurzelt, nicht verschiebbar', () => {
    const b = createBattle({ seed: 1, sides: [[at(BAOBAB)], [at(TENDRIL)]] });
    runUntil(b, () => evs(b, 'ability').some((e) => e.unitId === 0));
    const u = b.units[0]!;
    expect(u.rootedUntilMs).toBeGreaterThan(b.ms);
  });
});

describe('Teamgeist (Enhancer)', () => {
  it('Rotors Aura gibt Verbündeten und Rotor selbst (anteilig) Attackspeed', () => {
    const b = createBattle({ seed: 1, sides: [[at(ROTOR, 3, 1), at(MOLOK, 3, 0)], [at(KINGX)]] });
    step(b);
    const rotor = b.units[0]!;
    const molok = b.units[1]!;
    const alone = createBattle({ seed: 1, sides: [[at(ROTOR, 3, 1)], [at(KINGX)]] });
    step(alone);
    expect(molok.auraAttackSpeedPm ?? 0).toBeGreaterThan(0);
    expect(rotor.auraAttackSpeedPm ?? 0).toBeGreaterThan(alone.units[0]!.auraAttackSpeedPm ?? 0);
  });
});

describe('Dreiblatt (Chlora)', () => {
  it('Chlora wirkt Fähigkeiten', () => {
    const b = createBattle({ seed: 1, sides: [[at(CHLORA, 3, 1), at(BAOBAB, 3, 0)], [at(KINGX)]] });
    runUntil(b, () => evs(b, 'ability').filter((e) => e.unitId === 0).length >= 3);
    expect(b.units[0]!.abilityCasts).toBeGreaterThanOrEqual(3);
  });
});
