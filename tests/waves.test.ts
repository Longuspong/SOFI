import { describe, expect, it } from 'vitest';
import { newGame } from '../src/meta/state';
import { crashWaves, waveArena, wavePlacements, WAVE_ARENA_SIZE } from '../src/meta/wave-fight';
import { AREALS, arealSeed, generateAreal } from '../src/meta/world';
import { createBattle, PACK_TIME_LIMIT_MS, runToEnd, step, TICK_MS, type BattleEvent } from '../src/sim/battle';
import { innerRadius } from '../src/sim/arena';
import { KALIBER, MOLOK, TROMBUS } from '../src/data/factory10';

const crash = AREALS.find((a) => a.id === 'f10-crash')!;
const setup = (seed = 3) => {
  const s = newGame(seed);
  const map = generateAreal(crash, arealSeed(s, crash));
  const n = map.nodes.find((x) => x.kind === 'pack' && x.alpha)!;
  if (n.kind !== 'pack') throw new Error();
  return { map, n };
};

describe('Wellenrudel (14.12.2026)', () => {
  it('Absturzstelle: Kern-Herausforderung Wellen', () => {
    expect(crash.coreChallenge).toBe('waves');
    expect(AREALS.filter((a) => a.coreChallenge === 'waves').map((a) => a.id)).toEqual(['f10-crash']);
  });

  it('drei Wellen: Drohnen, dann ARC A, dann ein weniger verschlissener ARC B', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const { map, n } = setup(seed);
      const w = crashWaves(map, n, seed);
      expect(w.length).toBe(3);
      expect(w[0]!.withArc).toBe(false);
      expect(w[0]!.drones.length).toBe(3);
      expect(w[1]!.withArc && w[2]!.withArc).toBe(true);
      expect(w[1]!.arcId).toBe(n.members[0]!.arcId);
      expect(w[2]!.arcId).not.toBe(w[1]!.arcId);
      expect(w[2]!.wear).toBeLessThan(w[1]!.wear);
      expect(w[2]!.drones.length).toBeGreaterThan(w[1]!.drones.length);
    }
  });

  it('Arena aus dem Gelände: Kreis 16, kein Zaun, Hindernisse wo die Insel gesperrt ist', () => {
    const { map, n } = setup();
    const arena = waveArena(map, n);
    expect(arena.h).toBe(WAVE_ARENA_SIZE);
    expect(arena.fence).toBe(false);
    // das Wrack liegt nah: es gibt gesperrte Stellen, aber nicht die ganze Arena
    expect(arena.obstacles.length).toBeGreaterThan(0);
    expect(arena.obstacles.length).toBeLessThan(150);
  });

  it('jede Welle von einer anderen Seite; nur Welle 1 steht von Anfang an im Feld', () => {
    const { map, n } = setup();
    const arena = waveArena(map, n);
    const ps = wavePlacements(crashWaves(map, n, 7), arena, 9);
    const cx = arena.w / 2;
    const cy = arena.h / 2;
    const ang = [0, 1, 2].map((wi) => {
      const lead = ps.find((p) => p.wave === wi)!;
      return Math.atan2(lead.y! - cy, lead.x! - cx);
    });
    for (let i = 0; i < 3; i++)
      for (let j = i + 1; j < 3; j++) {
        const d = Math.abs(Math.atan2(Math.sin(ang[i]! - ang[j]!), Math.cos(ang[i]! - ang[j]!)));
        expect(d).toBeGreaterThan(1.5); // ≈ 120°
      }
    const b = createBattle({ seed: 1, arena, sides: [[], ps] });
    expect(b.waves).toBe(3);
    expect(b.units.filter((u) => u.alive).length).toBe(ps.filter((p) => p.wave === 0).length);
    for (const u of b.units) expect(Math.hypot(u.x - cx, u.y - cy)).toBeLessThanOrEqual(innerRadius(arena));
  });

  it('Sieg erst nach der letzten Welle; in der Pause steht die Simulation', () => {
    const { map, n } = setup();
    const arena = waveArena(map, n);
    const ps = wavePlacements(crashWaves(map, n, 7), arena, 9);
    const mine = [KALIBER, MOLOK, TROMBUS].map((arc, i) => ({ arc, col: 0, row: 0, x: arena.w / 2 - 1500 + i * 1500, y: arena.h / 2 }));
    const b = createBattle({ seed: 2, arena, waveBreakMs: 2000, sides: [mine, ps] });
    const seen: BattleEvent[] = [];
    let frozenSteps = 0;
    for (let i = 0; i < 200_000 && !b.outcome; i++) {
      const before = b.ms;
      const pausing = b.pauseLeftMs > 0;
      const n0 = b.events.length;
      step(b);
      if (pausing) {
        frozenSteps++;
        expect(b.ms).toBe(before); // Zeit und Timepuls laufen in der Pause nicht
      }
      seen.push(...b.events.slice(n0).filter((e) => e.t === 'wave' || e.t === 'waveBreak'));
    }
    if (b.outcome === 'victory') {
      expect(seen.filter((e) => e.t === 'waveBreak').length).toBe(2);
      expect(seen.filter((e) => e.t === 'wave').map((e) => (e.t === 'wave' ? e.index : -1))).toEqual([1, 2]);
      expect(frozenSteps).toBe(2 * (2000 / TICK_MS));
      expect(b.units.filter((u) => u.side === 1).every((u) => !u.alive && u.reserveWave === 0)).toBe(true);
    } else {
      // Niederlage ist möglich; dann darf es aber keinen Sieg mit wartenden Wellen geben
      expect(b.outcome).toBe('defeat');
    }
  });

  it('ohne Wellen ändert sich nichts (eine Welle, keine Pause)', () => {
    const b = createBattle({ seed: 1, sides: [[{ arc: KALIBER, col: 2, row: 0 }], [{ arc: MOLOK, col: 2, row: 0, hpPm: 100 }]] });
    expect(b.waves).toBe(1);
    runToEnd(b);
    expect(b.events.some((e) => e.t === 'waveBreak' || e.t === 'wave')).toBe(false);
  });
});

describe('Kernschmelze nur im Schiffskampf (14.12.2026)', () => {
  const sides = () => [[{ arc: KALIBER, col: 2, row: 0 }], [{ arc: MOLOK, col: 2, row: 0 }]] as Parameters<typeof createBattle>[0]['sides'];

  it('ohne Kernschmelze: festgefahrener Kampf endet nach dem Zeitlimit mit Rückzug des Rudels', () => {
    const b = createBattle({ seed: 1, damagePm: 0, meltdown: false, sides: sides() });
    expect(runToEnd(b)).toBe('retreat');
    expect(b.ms).toBe(PACK_TIME_LIMIT_MS);
    expect(b.events.some((e) => e.t === 'status' && e.kind === 'meltdown')).toBe(false);
  });

  it('mit Kernschmelze (Standard) entscheidet sie den Kampf', () => {
    const b = createBattle({ seed: 1, damagePm: 0, sides: sides() });
    expect(runToEnd(b)).not.toBe('retreat');
    expect(b.events.some((e) => e.t === 'status' && e.kind === 'meltdown')).toBe(true);
  });
});
