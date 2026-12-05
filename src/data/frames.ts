import type { Battleframe, FrameStats } from '../sim/defs';

/** Fester Kern der Battleframes (4.1): SP-Anteil und Recovery. */
export const CORE: Record<Battleframe, { spShare: number; recovery: number }> = {
  heavy: { spShare: 200, recovery: 65 },
  balanced: { spShare: 400, recovery: 100 },
  assault: { spShare: 600, recovery: 200 },
};

/** Zeile eines Werteblatts: Integrität, Tempo, Rüstung, Power (‰). */
export type FrameRow = [integrity: number, speed: number, armor: number, power: number];

export function frames(h: FrameRow, b: FrameRow, a: FrameRow): Record<Battleframe, FrameStats> {
  const mk = (f: Battleframe, r: FrameRow): FrameStats => ({
    integrity: r[0],
    speed: r[1],
    armor: r[2],
    power: r[3],
    ...CORE[f],
  });
  return { heavy: mk('heavy', h), balanced: mk('balanced', b), assault: mk('assault', a) };
}
