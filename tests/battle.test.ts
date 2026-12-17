import { describe, expect, it } from 'vitest';
import { ABILITY_PAUSE_MS, createBattle, runToEnd, step, type Battle, type BattleEvent, type Placement, type Unit } from '../src/sim/battle';
import { HYSTERIO, KALIBER, KINGX, MOLOK, ROTOR, TROMBUS } from '../src/data/factory10';
import type { ArcDef, WeaponSlot } from '../src/sim/defs';

const at = (arc: ArcDef, col = 3, row = 0, weapon: WeaponSlot = 'signature'): Placement => ({ arc, weapon, col, row });

const fullSquad = (w: WeaponSlot): Placement[] => [
  at(MOLOK, 2, 0, w),
  at(KINGX, 4, 0, w),
  at(TROMBUS, 2, 1, w),
  at(ROTOR, 3, 1, w),
  at(KALIBER, 2, 2, w),
  at(HYSTERIO, 4, 2, w),
];

function hitsBy(b: Battle, attackerId: number): Extract<BattleEvent, { t: 'hit' }>[] {
  return b.events.filter((e): e is Extract<BattleEvent, { t: 'hit' }> => e.t === 'hit' && e.attackerId === attackerId);
}

function runUntil(b: Battle, pred: () => boolean, maxMs = 60_000): void {
  while (!b.outcome && !pred() && b.ms < maxMs) step(b);
}

describe('Determinismus', () => {
  it('gleiche Eingabe ergibt identischen Verlauf', () => {
    const a = createBattle({ seed: 7, sides: [fullSquad('signature'), fullSquad('variant')] });
    const c = createBattle({ seed: 7, sides: [fullSquad('signature'), fullSquad('variant')] });
    runToEnd(a);
    runToEnd(c);
    expect(a.ms).toBe(c.ms);
    expect(a.outcome).toBe(c.outcome);
    expect(JSON.stringify(a.events)).toBe(JSON.stringify(c.events));
  });
});

describe('Schadensformel (5.4)', () => {
  it('Sniper: erster Schuss auf neues Ziel ist Volltreffer, Kinetik auf Schild ×0,8', () => {
    const b = createBattle({ seed: 1, sides: [[at(KALIBER)], [at(MOLOK)]] });
    runUntil(b, () => hitsBy(b, 0).length >= 2);
    const [first, second] = hitsBy(b, 0);
    expect(first).toMatchObject({ shield: 326, hp: 0, perfect: true }); // 204 × 2 × 0,8 = 326,4
    // Heckenschütze: nach 2 s Stillstand 1 Stapel (+10 % kinetisch): 204 × 1,1 × 0,8 = 179,5
    expect(second).toMatchObject({ shield: 179, hp: 0, perfect: false });
  });

  it('Schildbruch: Rohschaden läuft ohne doppelte Reduktion aufs Leben über', () => {
    // Kaliber: 285 SP (30 % von 950), Rüstung 15, Durchdringung 20 → wirksame Rüstung 0
    const b = createBattle({ seed: 1, sides: [[at(KALIBER)], [at(KALIBER)]] });
    runUntil(b, () => hitsBy(b, 0).length >= 1);
    // 408 Roh (Volltreffer); Schild nimmt 285 (= 356,25 Roh); Rest 51,75 × 1,0 → 51
    expect(hitsBy(b, 0)[0]).toMatchObject({ shield: 285, hp: 51 });
  });

  it('Energie trifft den Schild voll (ohne Shieldgate)', () => {
    const b = createBattle({ seed: 1, sides: [[at(HYSTERIO)], [at(MOLOK)]] });
    runUntil(b, () => hitsBy(b, 0).length >= 1);
    expect(hitsBy(b, 0)[0]).toMatchObject({ shield: 36, hp: 0 }); // 30 × 1,2
  });
});

describe('Einschlag nach dem Tod des Schützen (5.6)', () => {
  it('Einmal geschossen, trifft der Schuss: Linienschuss schlägt trotz totem Schützen ein', () => {
    // Hysterio (Laser, Linienform, 400 ms Aufbau) plus ein Verbündeter, damit der Kampf weiterläuft.
    const b = createBattle({ seed: 1, sides: [[at(HYSTERIO, 3, 2), at(MOLOK, 0, 0)], [at(MOLOK)]] });
    runUntil(b, () => b.impacts.some((i) => i.attackerId === 0));
    const shooter = b.units[0]!;
    shooter.hp = 0;
    shooter.alive = false;
    const before = hitsBy(b, 0).length;
    const due = b.impacts.find((i) => i.attackerId === 0)!.atMs;
    while (b.ms <= due && !b.outcome) step(b);
    expect(hitsBy(b, 0).length).toBe(before + 1);
  });
});

describe('Pulse und Fähigkeiten', () => {
  it('Attackpuls 4: Präzisionsschuss macht den 5. Schuss zum Volltreffer', () => {
    const b = createBattle({ seed: 1, sides: [[at(KALIBER)], [at(MOLOK)]] });
    runUntil(b, () => hitsBy(b, 0).length >= 6);
    const perfects = hitsBy(b, 0).map((h) => h.perfect);
    expect(perfects).toEqual([true, false, false, false, true, false]);
  });

  it('Schneidlaser legt Burnout an (Elementarwert 25 → 4. Treffer)', () => {
    const b = createBattle({ seed: 1, sides: [[at(HYSTERIO)], [at(MOLOK)]] });
    runUntil(b, () => b.events.some((e) => e.t === 'status' && e.kind === 'burnout'));
    expect(b.units[1]!.burnout).not.toBeNull();
    expect(hitsBy(b, 0).length).toBe(4);
  });

  it('Molok-Stanzschlag stößt das Ziel weg (Signatur)', () => {
    const b = createBattle({ seed: 1, sides: [[at(MOLOK)], [at(KINGX)]] });
    const [m, k] = b.units as [Unit, Unit];
    let before = 0;
    while (!b.events.some((e) => e.t === 'ability' && e.unitId === 0) && b.ms < 60_000) {
      before = Math.hypot(k.x - m.x, k.y - m.y);
      step(b);
    }
    expect(b.events.some((e) => e.t === 'push' && e.sourceId === 0 && e.targetId === 1)).toBe(true);
    // Stoß 1,25 Felder (PH)
    expect(Math.hypot(k.x - m.x, k.y - m.y)).toBeGreaterThan(before + 1000);
  });

  it('Molok-Abrissbirne provoziert Gegner im Umkreis (Variante)', () => {
    const b = createBattle({ seed: 1, sides: [[at(MOLOK, 3, 0, 'variant')], [at(KINGX)]] });
    runUntil(b, () => b.events.some((e) => e.t === 'ability' && e.unitId === 0));
    step(b);
    expect(b.units[1]!.taunt?.byId).toBe(0);
  });

  it('Combatpuls sammelt nichts, solange die Fähigkeits-Animation läuft (5.3)', () => {
    // Fernkämpfer treffen Molok auch während der Animation (Nahkämpfer verlieren durch Stoß/Provokation den Takt)
    const b = createBattle({ seed: 1, sides: [[at(MOLOK, 3, 0, 'variant')], [at(KINGX, 3, 0), at(HYSTERIO, 2, 2), at(KALIBER, 4, 2)]] });
    runUntil(b, () => b.events.some((e) => e.t === 'ability' && e.unitId === 0));
    const molok = b.units[0]!;
    const castMs = b.events.find((e) => e.t === 'ability' && e.unitId === 0)!.ms;
    expect(molok.abilityAnimUntilMs).toBe(castMs + MOLOK.weapons.variant.ability.animMs!);
    const seen = b.events.length;
    while (b.ms < molok.abilityAnimUntilMs && !b.outcome) {
      step(b);
      expect(molok.pulse).toBe(0);
    }
    const hitsDuringLock = b.events.slice(seen).filter((e) => e.t === 'hit' && (e.attackerId === 0 || e.targetId === 0)).length;
    expect(hitsDuringLock).toBeGreaterThan(0); // es gab Treffer, sie zählten nur nicht
  });

  it('Während der Fähigkeits-Animation wird nicht angegriffen und nicht bewegt (5.3)', () => {
    const b = createBattle({ seed: 1, sides: [[at(MOLOK)], [at(KINGX)]] });
    runUntil(b, () => b.events.some((e) => e.t === 'ability' && e.unitId === 0));
    const molok = b.units[0]!;
    const seen = b.events.length;
    const x = molok.x, y = molok.y;
    while (b.ms < molok.abilityAnimUntilMs && !b.outcome) {
      step(b);
      expect(molok.windup).toBeNull();
      expect([molok.x, molok.y]).toEqual([x, y]);
    }
    expect(b.events.slice(seen).some((e) => e.t === 'fire' && e.attackerId === 0)).toBe(false);
  });

  it('Puls voll: laufender Angriff endet, dann kurze Pause ohne Bewegung und Angriff, dann die Fähigkeit (5.3)', () => {
    const b = createBattle({ seed: 1, sides: [[at(MOLOK)], [at(KINGX)]] });
    const molok = b.units[0]!;
    runUntil(b, () => molok.abilityReady);
    const readyMs = b.ms;
    runUntil(b, () => molok.abilityPauseUntilMs > 0);
    const pauseFrom = b.ms;
    const x = molok.x, y = molok.y;
    const seen = b.events.length;
    runUntil(b, () => b.events.some((e) => e.t === 'ability' && e.unitId === 0));
    const castMs = b.events.find((e) => e.t === 'ability' && e.unitId === 0)!.ms;
    expect(castMs).toBeGreaterThanOrEqual(readyMs + ABILITY_PAUSE_MS);
    expect(castMs - pauseFrom).toBeGreaterThanOrEqual(ABILITY_PAUSE_MS - 50);
    expect([molok.x, molok.y]).toEqual([x, y]);
    expect(b.events.slice(seen).some((e) => e.t === 'fire' && e.attackerId === 0)).toBe(false);
  });

  it('Kalibers verstärkter Schuss folgt erst nach der Animation (5.3)', () => {
    const b = createBattle({ seed: 1, sides: [[at(KALIBER)], [at(MOLOK)]] });
    runUntil(b, () => b.events.some((e) => e.t === 'ability' && e.unitId === 0));
    const castMs = b.events.find((e) => e.t === 'ability' && e.unitId === 0)!.ms;
    runUntil(b, () => b.events.some((e) => e.t === 'fire' && e.attackerId === 0 && e.ms > castMs));
    const shot = b.events.find((e) => e.t === 'fire' && e.attackerId === 0 && e.ms > castMs)!;
    expect(shot.ms).toBeGreaterThanOrEqual(castMs + KALIBER.weapons.signature.ability.animMs!);
    expect(shot.t === 'fire' && shot.perfect).toBe(true);
  });
});

describe('Kampfende (5.6)', () => {
  it('Kernschmelze beendet auch Kämpfe ohne Schaden', () => {
    // Zwei Supports, die sich nicht erreichen, gibt es nicht; daher: Kampf endet immer
    const b = createBattle({ seed: 3, sides: [[at(MOLOK)], [at(MOLOK)]] });
    runToEnd(b);
    expect(b.outcome).not.toBeNull();
    expect(b.ms).toBeLessThan(b.meltdownStartMs + 120_000);
  });

  it('Gleichstand zählt gegen den Spieler', () => {
    const b = createBattle({ seed: 3, sides: [[at(MOLOK)], [at(MOLOK)]] });
    runToEnd(b);
    const alive = b.units.filter((u) => u.alive).length;
    if (alive === 0) expect(b.outcome).toBe('defeat');
  });
});

import { autoFormation } from '../src/sim/formation';

describe('Automatisch aufstellen (3.3)', () => {
  it('Frontliner vorn, Supports Mitte, DPS hinten; keine doppelten Felder', () => {
    const p = autoFormation([KALIBER, TROMBUS, MOLOK, KINGX, ROTOR, HYSTERIO].map((arc) => ({ arc })));
    const row = (id: string) => p.find((x) => x.arc.id === id)!.row;
    expect(row('f10-molok')).toBe(0);
    expect(row('f10-trombus')).toBe(1);
    expect(row('f10-kaliber')).toBe(2);
    expect(new Set(p.map((x) => `${x.col},${x.row}`)).size).toBe(6);
  });
});

describe('Spiegelkampf', () => {
  it('bleibt exakt symmetrisch (keine Seite hat einen Reihenfolge-Vorteil)', async () => {
    const { ALL_ARCS } = await import('../src/data/index');
    const { autoFormation } = await import('../src/sim/formation');
    const { ARENA_H } = await import('../src/sim/battle');
    const slots = ['signature', 'variant'] as const;
    for (let k = 0; k < 6; k++) {
      // je 5 ARCs, alle ARCs kommen vor, beide Waffen
      const s = autoFormation(ALL_ARCS.slice((k % 3) * 5, (k % 3) * 5 + 5).map((arc, i) => ({ arc, weapon: slots[(i + k) % 2]! })));
      const b = createBattle({ seed: k, sides: [s, s], meltdownStartMs: 1e9 });
      const n = s.length;
      while (!b.outcome && b.ms < 300_000) {
        step(b);
        for (let i = 0; i < n; i++) {
          const a = b.units[i]!;
          const m = b.units[i + n]!;
          expect([m.x, ARENA_H - m.y, m.hp, m.sp, m.alive]).toEqual([a.x, a.y, a.hp, a.sp, a.alive]);
        }
      }
    }
  });
});

describe('Terra (5.4, ENTWURF 7.12.2026)', () => {
  // Testwaffe: Rotor mit Terra 100 (jeder Treffer = ein Stapel); kein ARC trägt Terra bisher
  const TERRA_ROTOR: ArcDef = { ...ROTOR, weapons: { ...ROTOR.weapons, signature: { ...ROTOR.weapons.signature, element: { element: 'terra', power: 100 } } } };

  it('3 Stapel lösen das Beben aus: 8 % max. Leben direkt aufs Leben, Erschütterung, Stapel verbraucht', () => {
    const b = createBattle({ seed: 1, sides: [[at(TERRA_ROTOR)], [at(MOLOK)]] });
    const t = b.units[1]!;
    let hpBefore = t.hp;
    while (!b.events.some((e) => e.t === 'stagger') && b.ms < 30_000) {
      hpBefore = t.hp;
      step(b);
    }
    const q = b.events.find((e): e is Extract<BattleEvent, { t: 'status' }> => e.t === 'status' && e.kind === 'quake')!;
    expect(q.amount).toBe(Math.trunc(t.maxHp * 0.08));
    expect(t.sp).toBeGreaterThan(0); // Schild noch da – trotzdem ging das Beben aufs Leben
    expect(hpBefore - t.hp).toBe(Math.trunc(t.maxHp * 1000 * 0.08));
    expect(t.terraStacks).toBe(0);
    expect(t.windup).toBeNull();
    expect(t.channel).toBeNull();
    expect(t.quakeImmuneUntilMs).toBe(q.ms + 5000);
  });

  it('5 s immun: keine Stapel, kein Beben; danach baut sich Terra wieder auf', () => {
    const b = createBattle({ seed: 1, sides: [[at(TERRA_ROTOR)], [at(MOLOK)]] });
    const t = b.units[1]!;
    runUntil(b, () => b.events.some((e) => e.t === 'stagger'));
    const first = b.ms;
    while (b.ms < first + 4900) {
      step(b);
      expect(t.terraStacks).toBe(0);
    }
    runUntil(b, () => t.terraStacks > 0, first + 15_000);
    expect(t.terraStacks).toBeGreaterThan(0);
    expect(b.events.filter((e) => e.t === 'stagger')).toHaveLength(1);
  });

  it('Kombo: eine Fähigkeit mit Terra 300 löst das Beben sofort aus', () => {
    const sig = MOLOK.weapons.signature;
    const molok: ArcDef = { ...MOLOK, weapons: { ...MOLOK.weapons, signature: { ...sig, ability: { ...sig.ability, element: { element: 'terra', power: 300 } } } } };
    const b = createBattle({ seed: 1, sides: [[at(molok)], [at(KINGX)]] });
    runUntil(b, () => b.events.some((e) => e.t === 'ability' && e.unitId === 0));
    const cast = b.events.find((e) => e.t === 'ability' && e.unitId === 0)!.ms;
    runUntil(b, () => b.events.some((e) => e.t === 'stagger'), cast + 200);
    const st = b.events.find((e) => e.t === 'stagger')!;
    expect(st.ms - cast).toBeLessThanOrEqual(100);
  });
});

describe('KI-Prototyp „natürlich“ (Simulator, 12.12.2026)', () => {
  it('ist deterministisch', () => {
    const run = () => {
      const b = createBattle({ seed: 3, ai: 'natural', sides: [fullSquad('signature'), fullSquad('variant')] });
      runToEnd(b);
      return [b.outcome, b.ms, b.units.map((u) => [u.x, u.y, u.hp])];
    };
    expect(run()).toEqual(run());
  });

  it('Fernkämpfer weicht vor einem angreifenden Nahkämpfer zurück und wehrt sich', () => {
    const b = createBattle({ seed: 1, ai: 'natural', sides: [[at(KALIBER, 3, 0)], [at(KINGX, 3, 0)]] });
    const k = b.units[0]!;
    const startY = k.y;
    runUntil(b, () => b.ms >= 8000 || !k.alive);
    expect(Math.abs(k.y - startY)).toBeGreaterThan(500); // ist zurückgewichen
    expect(k.targetId).toBe(b.units[1]!.id);
  });

  it('zwei Frontliner im Duell bleiben beieinander, auch wenn ein Fernkämpfer näher käme', () => {
    const b = createBattle({ seed: 1, ai: 'natural', sides: [[at(MOLOK, 3, 0)], [at(MOLOK, 3, 0), at(KALIBER, 3, 2)]] });
    runUntil(b, () => b.ms >= 6000);
    expect(b.units[0]!.targetId).toBe(b.units[1]!.id);
  });
});
