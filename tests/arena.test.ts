import { describe, expect, it } from 'vitest';
import { createBattle, runToEnd, step, type Placement } from '../src/sim/battle';
import { contain, edgeClearance, losBlocked, RECT_ARENA, roundArena, slotPos, withObstacles, type Encounter } from '../src/sim/arena';
import { autoFormation } from '../src/sim/formation';
import { FACTORY10 } from '../src/data/factory10';
import { SOLARIS } from '../src/data/solaris';
import type { ArcDef } from '../src/sim/defs';

const team = (arcs: ArcDef[], hpPm = 1000): Placement[] =>
  autoFormation(arcs.map((arc) => ({ arc, frame: 'balanced' as const }))).map((p) => ({ ...p, hpPm }));

const ENCOUNTERS: Encounter[] = ['frontal', 'ueberfall', 'zange', 'hinterhalt', 'gemenge'];

describe('Arena-Formen (3.3)', () => {
  it('Rechteck-Arena: Aufstellung wie bisher (Reihe 0 bei y = 3000)', () => {
    expect(slotPos(RECT_ARENA, 0, 0, 0)).toEqual({ x: 500, y: 3000 });
    expect(slotPos(RECT_ARENA, 1, 6, 0)).toEqual({ x: 6500, y: 11000 });
    expect(slotPos(RECT_ARENA, 0, 0, 1)).toEqual({ x: 1000, y: 2134 });
  });

  it('Kreis und Sechseck halten Einheiten innerhalb des Rands', () => {
    for (const shape of ['circle', 'hex'] as const) {
      const a = roundArena(shape, 12_000);
      for (const [x, y] of [[-5000, 6000], [20_000, 20_000], [a.w / 2, -3000], [0, 0]] as const) {
        const p = contain(a, x, y, 500);
        expect(edgeClearance(a, p.x, p.y)).toBeGreaterThanOrEqual(498);
      }
      const mid = contain(a, a.w / 2, a.h / 2, 500);
      expect(mid).toEqual({ x: a.w / 2, y: a.h / 2 });
    }
  });

  it('Alle Begegnungsarten: Aufstellungsfelder liegen in der Arena und überlappen nicht', () => {
    for (const [shape, size] of [['circle', 12_000], ['hex', 12_000], ['hex', 9_000]] as const) {
      for (const enc of ENCOUNTERS) {
        const a = roundArena(shape, size, enc);
        const pts: { x: number; y: number }[] = [];
        for (const side of [0, 1] as const)
          for (let row = 0; row < 3; row++) for (let col = 0; col < (row % 2 ? 6 : 7); col++) pts.push(slotPos(a, side, col, row));
        for (const p of pts) expect(edgeClearance(a, p.x, p.y)).toBeGreaterThan(0);
        for (let i = 0; i < pts.length; i++)
          for (let j = i + 1; j < pts.length; j++) expect(Math.hypot(pts[i]!.x - pts[j]!.x, pts[i]!.y - pts[j]!.y)).toBeGreaterThan(300);
      }
    }
  });

  it('Kämpfe in allen Formen und Begegnungsarten enden deterministisch, niemand verlässt die Arena', () => {
    for (const [shape, size] of [['circle', 12_000], ['hex', 12_000], ['hex', 9_000], ['rect', 0]] as const) {
      for (const enc of ENCOUNTERS) {
        const base = shape === 'rect' ? { ...RECT_ARENA, encounter: enc } : roundArena(shape, size, enc);
        const arena = withObstacles(base, 42, 4);
        const setup = { seed: 3, wild: true, arena, sides: [team(FACTORY10.slice(0, 5)), team(SOLARIS.slice(0, 5), 700)] as [Placement[], Placement[]] };
        const b = createBattle(setup);
        while (!b.outcome) {
          step(b);
          for (const u of b.units) if (u.alive) expect(edgeClearance(arena, u.x, u.y)).toBeGreaterThanOrEqual(u.radius - 2);
        }
        const c = createBattle(setup);
        runToEnd(c);
        expect(c.ms).toBe(b.ms);
        expect(c.outcome).toBe(b.outcome);
      }
    }
  });
});

describe('Verschleiß und wildes Verhalten', () => {
  it('Verschleiß: Rudel startet mit weniger Leben, Schild voll', () => {
    const b = createBattle({ seed: 1, wild: true, sides: [team(FACTORY10.slice(0, 1)), team(SOLARIS.slice(0, 1), 700)] });
    const e = b.units[1]!;
    expect(e.hp).toBe(Math.trunc(e.maxHp * 1000 * 0.7));
    expect(e.sp).toBe(e.maxSp * 1000);
  });

  it('Verschleiß macht Rudel schwächer: gleiches Spiegelmatch kippt zugunsten des Spielers', () => {
    const arena = roundArena('hex', 12_000);
    const mirror = createBattle({ seed: 1, wild: true, arena, sides: [team(SOLARIS.slice(0, 5)), team(SOLARIS.slice(0, 5), 500)] });
    expect(runToEnd(mirror)).toBe('victory');
  });

  it('Elektrozaun schadet nur wilden ARCs am Rand', () => {
    const arena = roundArena('circle', 10_000);
    const b = createBattle({ seed: 1, wild: true, arena, sides: [team([FACTORY10[0]!]), team([SOLARIS[0]!])] });
    const e = b.units[1]!;
    const p = b.units[0]!;
    // Gegner an den Zaun schieben, Spieler ebenfalls
    e.x = arena.w / 2;
    e.y = arena.h - e.radius - 50;
    p.x = arena.w / 2;
    p.y = p.radius + 50;
    const e0 = e.hp + e.sp;
    const p0 = p.hp + p.sp;
    step(b);
    expect(e.hp + e.sp).toBeLessThan(e0);
    expect(p.hp + p.sp).toBe(p0);
  });

  it('Flucht: wilder ARC unter 30 % greift nicht an und läuft weg', () => {
    const arena = roundArena('circle', 12_000);
    const b = createBattle({ seed: 1, wild: true, flee: true, arena, sides: [team([FACTORY10[0]!]), team([FACTORY10[2]!], 200)] });
    const e = b.units[1]!;
    const p = b.units[0]!;
    e.sp = 0;
    const d0 = Math.hypot(e.x - p.x, e.y - p.y);
    for (let i = 0; i < 20; i++) step(b);
    expect(b.events.some((ev) => ev.t === 'fire' && ev.attackerId === e.id)).toBe(false);
    expect(Math.hypot(e.x - p.x, e.y - p.y)).toBeGreaterThan(d0);
  });
});

describe('Hindernisse', () => {
  it('Sichtlinie: Felsen zwischen zwei Punkten blockiert', () => {
    const a = { ...roundArena('circle', 12_000), obstacles: [{ x: 6000, y: 6000, r: 600 }] };
    expect(losBlocked(a, 6000, 3000, 6000, 9000)).toBe(true);
    expect(losBlocked(a, 3000, 3000, 3000, 9000)).toBe(false);
  });

  it('Kein ARC steht je in einem Felsen', () => {
    const arena = withObstacles(roundArena('hex', 12_000), 7, 6);
    expect(arena.obstacles.length).toBeGreaterThan(0);
    const b = createBattle({ seed: 2, arena, sides: [team(FACTORY10.slice(0, 5)), team(SOLARIS.slice(0, 5))] });
    while (!b.outcome) {
      step(b);
      for (const u of b.units) {
        if (!u.alive) continue;
        for (const o of arena.obstacles) expect(Math.hypot(u.x - o.x, u.y - o.y)).toBeGreaterThanOrEqual(o.r + u.radius - 2);
      }
    }
  });
});
