import { describe, expect, it } from 'vitest';
import {
  bestAssignment,
  conduitSeed,
  generateConduit,
  grow,
  placePiece,
  rotateCell,
  rotMask,
  status,
  tickConduit,
  conduitTimeLeft,
  type ConduitCell,
  type ConduitPuzzle,
  type ConduitShape,
} from '../src/meta/conduit';
import { AREALS, arealSeed, coreId, generateAreal } from '../src/meta/world';
import { newGame } from '../src/meta/state';
import { nanitesOf, spendNanites, startMission } from '../src/meta/mission';
import type { Faction } from '../src/sim/defs';

const rotFor = (cur: number, sol: number, n: number) => {
  for (let k = 0; k < n; k++) if (rotMask(cur, k, n) === sol) return k;
  return -1;
};

/** Löst ein Rätsel mit der kürzesten Zugfolge (wie der Generator sie rechnet). */
function solve(p: ConduitPuzzle): void {
  const n = p.grid.n;
  const cells = [...p.grid.cells.values()];
  // Factory 10: passende Stücke aus der Ablage in die Lücken
  const slots = cells.filter((c) => c.kind === 'slot' && !c.seed);
  const pieces = bestAssignment(slots, p.tray, n).pieces.map((j) => p.tray[j]!);
  expect(pieces.length).toBe(slots.length);
  slots.forEach((c, i) => placePiece(p, p.tray.indexOf(pieces[i]!), c));
  const turn = (c: ConduitCell, k: number) => {
    for (let i = 0; i < k; i++) rotateCell(p, c);
  };
  for (const c of cells) if ((c.kind === 'pipe' || c.kind === 'tgt' || (c.kind === 'slot' && !c.seed)) && !c.links) turn(c, rotFor(rotMask(c.base!, c.rot, n), c.sol, n));
  for (const ch of p.chains) {
    // kleinste Kettenzüge ausprobieren
    const m = ch.length;
    let best: number[] | null = null;
    const t = new Array<number>(m).fill(0);
    const rec = (i: number) => {
      if (i === m) {
        const ok = ch.every((c, k) => rotMask(c.base!, c.rot + t[k]! + c.links!.reduce((a, o) => a + t[ch.indexOf(o)]!, 0), n) === c.sol);
        if (ok && (!best || t.reduce((a, b) => a + b) < best.reduce((a, b) => a + b))) best = [...t];
        return;
      }
      for (let v = 0; v < n; v++) {
        t[i] = v;
        rec(i + 1);
      }
    };
    rec(0);
    expect(best).not.toBeNull();
    ch.forEach((c, k) => turn(c, best![k]!));
  }
  grow(p);
}

describe('Leitungs-Rätsel', () => {
  const cases: [ConduitShape, number][] = [['hex', 2], ['hex', 3], ['hex', 4], ['square', 4], ['square', 5], ['square', 6]];
  for (const fac of ['solaris', 'factory10'] as Faction[])
    for (const [shape, size] of cases)
      it(`${fac} ${shape} ${size}: immer lösbar, kürzeste Lösung stimmt`, () => {
        for (let seed = 1; seed <= 40; seed++) {
          const p = generateConduit(shape, size, seed * 977, fac);
          expect(status(p)).toBe('playing');
          expect(p.timeS).toBe(shape === 'hex' ? 300 : 150);
          if (fac === 'solaris') {
            expect(p.tray).toEqual([]);
            expect(p.chains).toEqual([]);
            expect(p.seeds).toBeGreaterThan(0);
          } else {
            expect(p.tray.length).toBeGreaterThanOrEqual(2); // fehlende Stücke + Köder
            expect(p.chains.length).toBeGreaterThan(0);
          }
          solve(p);
          expect(status(p)).toBe('won');
          expect(p.moves).toBe(p.min);
        }
      });

  it('deterministisch aus dem Seed', () => {
    const a = generateConduit('hex', 3, 1234, 'factory10');
    const b = generateConduit('hex', 3, 1234, 'factory10');
    const key = (p: ConduitPuzzle) => [...p.grid.cells.values()].map((c) => `${c.kind}${c.sol}${c.base}${c.rot}${c.chain ?? ''}`).join('|');
    expect(key(a)).toBe(key(b));
    expect(a.tray).toEqual(b.tray);
    expect(conduitSeed(5, 'p3', 1)).not.toBe(conduitSeed(5, 'p3', 0));
  });

  it('Zeit abgelaufen = gescheitert, Ausprobieren kostet nichts; gewachsene Samen lassen sich nicht drehen', () => {
    const p = generateConduit('square', 4, 7, 'factory10');
    const c = [...p.grid.cells.values()].find((c) => c.kind === 'pipe' || c.kind === 'decoy')!;
    for (let i = 0; i < 200; i++) rotateCell(p, c); // beliebig viele Züge
    expect(status(p)).toBe('playing');
    tickConduit(p, 149_000);
    expect(conduitTimeLeft(p)).toBe(1);
    expect(status(p)).toBe('playing');
    tickConduit(p, 5_000);
    expect(status(p)).toBe('lost');
    expect(rotateCell(p, c)).toEqual([]);
    const q = generateConduit('hex', 3, 11, 'solaris');
    solve(q);
    const grown = [...q.grid.cells.values()].filter((c) => c.seed && c.base !== null);
    expect(grown.length).toBe(q.seeds);
  });

  it('Lichtung: Konsole statt Kern-Rudel, verschlüsselte Caches nur normal', () => {
    const def = AREALS.find((a) => a.id === 'sol-1')!;
    expect(def.coreChallenge).toBe('conduit');
    let locked = 0;
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = newGame(seed);
      const m = generateAreal(def, arealSeed(s, def));
      const core = m.nodes.find((n) => n.id === coreId(m))!;
      expect(core.kind).toBe('conduit');
      expect(m.nodes.some((n) => n.kind === 'pack' && n.alpha)).toBe(false);
      for (const n of m.nodes) if (n.kind === 'cache' && n.locked) {
        expect(n.tier).toBe('normal');
        locked++;
      }
    }
    expect(locked).toBeGreaterThan(0);
  });

  it('Naniten-Abzug beim Scheitern', () => {
    const s = newGame(3);
    startMission(s, 'sol-1');
    const [before] = nanitesOf(s);
    expect(spendNanites(s, 10)).toBe(Math.min(10, before));
    expect(nanitesOf(s)[0]).toBe(before - Math.min(10, before));
    expect(spendNanites(s, 1e9)).toBe(before - Math.min(10, before));
    expect(nanitesOf(s)[0]).toBe(0);
  });
});
