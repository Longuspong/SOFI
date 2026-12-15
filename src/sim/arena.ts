// Arena eines Kampfes (3.3): Form, Größe, Hindernisse, Zaun und Begegnungsart.
// Rein und deterministisch; Längen in Milli-Feldern (1 Feld = 1000). Keine Grafik.
import { Rng } from './rng';

export type ArenaShape = 'rect' | 'circle' | 'hex';
/**
 * Begegnungsart [ENTWURF]: bestimmt die Aufstellungszonen beider Seiten.
 * - frontal: eigene Hälfte unten, Gegner oben (Standard)
 * - ueberfall: Gegner ahnungslos, seine Aufstellung zeigt weg (Backline zu dir)
 * - zange: eigener Squad geteilt links und rechts, Gegner oben
 * - hinterhalt: du in der Mitte, der Gegner rundherum
 * - gemenge: beide Seiten abwechselnd in Tortenstücken
 */
export type Encounter = 'frontal' | 'ueberfall' | 'zange' | 'hinterhalt' | 'gemenge';

export interface Obstacle {
  x: number;
  y: number;
  r: number;
}

export interface ArenaDef {
  shape: ArenaShape;
  /** Umgebendes Rechteck (Milli-Felder); Mitte = (w/2, h/2). */
  w: number;
  h: number;
  obstacles: Obstacle[];
  /** Elektrozaun des Mutterschiffs (wilde Rudel können nicht entkommen, 3.3). */
  fence: boolean;
  encounter: Encounter;
  /** Nur Darstellung: Hindernisse als Felsen (Standard) oder Frachtkisten (Frachter, Tutorial). Die Simulation ignoriert es. */
  look?: 'rock' | 'crate';
}

/** Bisherige längliche Arena, frontal, ohne Hindernisse: 7 × 14 Aufstellungsfelder (10,5 × 21 Felder). */
export const RECT_ARENA: ArenaDef = { shape: 'rect', w: 10500, h: 21000, obstacles: [], fence: false, encounter: 'frontal' };

const SQRT3_2 = Math.sqrt(3) / 2;
/** Kantennormalen des Sechsecks (flache Kante oben und unten). */
const HEX_NORMALS: [number, number][] = [
  [0, 1],
  [SQRT3_2, 0.5],
  [SQRT3_2, -0.5],
  [0, -1],
  [-SQRT3_2, -0.5],
  [-SQRT3_2, 0.5],
];

/** Runde oder sechseckige Arena; size = Durchmesser bzw. Abstand der flachen Kanten (Milli-Felder). */
export function roundArena(shape: 'circle' | 'hex', size: number, encounter: Encounter = 'frontal', fence = true): ArenaDef {
  const w = shape === 'hex' ? Math.trunc(size / SQRT3_2) : size; // Sechseck: Spitzen links/rechts
  return { shape, w, h: size, obstacles: [], fence, encounter };
}

/** Innerer Radius (Mitte bis Rand) entlang der kurzen Achse. */
export function innerRadius(a: ArenaDef): number {
  return Math.min(a.w, a.h) / 2;
}

/** Hält einen Kreis (Radius r) innerhalb der Arena. */
export function contain(a: ArenaDef, x: number, y: number, r: number): { x: number; y: number } {
  const cx = a.w / 2;
  const cy = a.h / 2;
  if (a.shape === 'rect') {
    return { x: clamp(x, r, a.w - r), y: clamp(y, r, a.h - r) };
  }
  if (a.shape === 'circle') {
    const lim = a.h / 2 - r;
    const dx = x - cx;
    const dy = y - cy;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d <= lim) return { x, y };
    return { x: Math.trunc(cx + (dx * lim) / d), y: Math.trunc(cy + (dy * lim) / d) };
  }
  // Sechseck: zweimal über alle Kanten zurückschieben
  const lim = a.h / 2 - r;
  let px = x - cx;
  let py = y - cy;
  for (let pass = 0; pass < 2; pass++) {
    for (const [nx, ny] of HEX_NORMALS) {
      const over = px * nx + py * ny - lim;
      if (over > 0) {
        px -= nx * over;
        py -= ny * over;
      }
    }
  }
  return { x: Math.trunc(cx + px), y: Math.trunc(cy + py) };
}

/** Abstand eines Punkts zum Rand (positiv = innen). */
export function edgeClearance(a: ArenaDef, x: number, y: number): number {
  const cx = a.w / 2;
  const cy = a.h / 2;
  if (a.shape === 'rect') return Math.min(x, y, a.w - x, a.h - y);
  const px = x - cx;
  const py = y - cy;
  if (a.shape === 'circle') return a.h / 2 - Math.sqrt(px * px + py * py);
  let worst = Infinity;
  for (const [nx, ny] of HEX_NORMALS) worst = Math.min(worst, a.h / 2 - (px * nx + py * ny));
  return worst;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

// ---------- Aufstellungszonen ----------

/**
 * Abstand zweier Aufstellungsfelder in Milli-Feldern (7.12.2026: 1,5 statt 1, weil die ARCs
 * größer dargestellt werden und ihre Kollision mitgewachsen ist).
 */
export const SLOT = 1500;
/** Aufstellung: 3 Reihen mit 5/4/5 Feldern (7.12.2026: es stehen höchstens 5 ARCs, vorher 7/6/7). */
export const DEPLOY_ROWS = 3;
export const rowCells = (row: number): number => (row % 2 === 1 ? 4 : 5);
/** Alle Felder der Aufstellung (col, row). */
export const DEPLOY_CELLS: readonly { col: number; row: number }[] = Array.from({ length: DEPLOY_ROWS }, (_, row) =>
  Array.from({ length: rowCells(row) }, (_, col) => ({ col, row })),
).flat();
/** Reihenfolge der Spalten von der Mitte nach außen (automatische Aufstellung, freie Felder). */
export const colsFromCenter = (row: number): number[] => (row % 2 === 1 ? [1, 2, 0, 3] : [2, 1, 3, 0, 4]);
/** Halbe Breite der Aufstellung (2 Felder Versatz zur Mitte). */
const HALF = 2 * SLOT;
/** Seitlicher Versatz eines Hexfelds der Aufstellung (−HALF … +HALF), Reihe 0 = vorn. */
export function slotLateral(col: number, row: number): number {
  return col * SLOT + (row % 2 === 1 ? SLOT / 2 : 0) - HALF;
}
const ROW_DEPTH = Math.trunc((SLOT * 866) / 1000);

/** Abstand der vordersten Reihe zur Mitte bei frontaler Aufstellung. */
function frontDist(a: ArenaDef): number {
  if (a.shape === 'rect') return a.h / 2 - 2 * SLOT; // Reihe 0 zwei Aufstellungsfelder vom Rand
  const lim = innerRadius(a) - 600;
  const back = Math.sqrt(Math.max(0, lim * lim - HALF * HALF));
  return Math.max(1000, Math.trunc(back) - 2 * ROW_DEPTH);
}

/** Punkt auf einer Ellipse um die Mitte (Ringe für Hinterhalt und Gemenge). */
function onRing(a: ArenaDef, angle: number, inset: number): { x: number; y: number } {
  const rx = a.w / 2 - inset;
  const ry = a.h / 2 - inset;
  return { x: Math.trunc(a.w / 2 + Math.cos(angle) * rx), y: Math.trunc(a.h / 2 + Math.sin(angle) * ry) };
}

/**
 * Weltposition eines Hexfelds der Aufstellung (col/row) für eine Seite.
 * Seite 0 = Spieler (unten, Blick nach +y), Seite 1 = Gegner.
 */
export function slotPos(a: ArenaDef, side: 0 | 1, col: number, row: number, spread?: { i: number; n: number }): { x: number; y: number } {
  const lx = slotLateral(col, row);
  const cx = a.w / 2;
  const cy = a.h / 2;
  const enc = a.encounter;
  const frontal = (r: number) => {
    const y = cy - (frontDist(a) + r * ROW_DEPTH);
    return { x: cx + lx, y: side === 0 ? y : a.h - y };
  };
  if (enc === 'frontal') return frontal(row);
  if (enc === 'ueberfall') return frontal(side === 1 ? 2 - row : row);
  if (enc === 'zange') {
    if (side === 1) return frontal(row);
    const g = lx < 0 || (lx === 0 && row % 2 === 0 && col < 3) ? -1 : 1;
    const local = lx - Math.trunc((g * 7 * SLOT) / 4);
    const R = innerRadius(a);
    const ax = cx + g * Math.trunc(R * 0.5);
    const ay = cy - Math.trunc(R * 0.15);
    // Blick zur gegnerischen Front
    const tx = cx;
    const ty = a.h - (cy - frontDist(a));
    let fx = tx - ax;
    let fy = ty - ay;
    const fl = Math.sqrt(fx * fx + fy * fy);
    fx /= fl;
    fy /= fl;
    const rx = fy; // rechts = Vorwärts um −90° gedreht
    const ry = -fx;
    const depth = row * ROW_DEPTH;
    return { x: Math.trunc(ax + rx * local - fx * depth), y: Math.trunc(ay + ry * local - fy * depth) };
  }
  if (enc === 'hinterhalt') {
    if (side === 0) {
      // Mitte, vorderste Reihe knapp über der Mitte
      return { x: cx + Math.trunc(lx * 0.8), y: cy + Math.trunc((SLOT * 9) / 10) - row * ROW_DEPTH };
    }
    // Rundherum: gleichmäßig nach Einheit verteilt (sonst Spalte → Winkel), vorderste Reihe innen
    const frac = spread ? (spread.i + 0.5) / spread.n : (lx + HALF + SLOT / 2) / (2 * HALF + SLOT);
    const angle = -Math.PI / 2 + frac * Math.PI * 2 + Math.PI / 7;
    return onRing(a, angle, Math.trunc((SLOT * 7) / 10) + (2 - row) * Math.trunc((SLOT * 8) / 10));
  }
  // Gemenge: sechs Tortenstücke, abwechselnd
  // Gegner: reihum auf die drei Stücke verteilt; eigene Seite: nach Spalte (per Ziehen wählbar)
  const wedge = side === 1 && spread ? spread.i % 3 : lx < -SLOT ? 0 : lx <= SLOT ? 1 : 2;
  const centerLx = wedge === 0 ? -(9 * SLOT) / 4 : wedge === 1 ? 0 : (9 * SLOT) / 4;
  const base = side === 0 ? [210, 330, 90] : [150, 30, 270];
  const ang = (base[wedge]! * Math.PI) / 180;
  const inner = Math.trunc(innerRadius(a) * 0.42);
  const r = inner + row * ROW_DEPTH;
  const t = side === 1 && spread ? (Math.trunc(spread.i / 3) % 2 === 0 ? -SLOT / 2 : SLOT / 2) : (lx - centerLx) * 0.9;
  const ux = Math.cos(ang);
  const uy = Math.sin(ang);
  const sx = (a.w / 2) / innerRadius(a);
  const sy = (a.h / 2) / innerRadius(a);
  return { x: Math.trunc(cx + (ux * r - uy * t) * sx), y: Math.trunc(cy + (uy * r + ux * t) * sy) };
}

// ---------- Hindernisse und Sichtlinie ----------

/** Erzeugt Hindernisse (Felsen) abseits der Aufstellungszonen. density: Anzahl angestrebter Hindernisse. */
export function withObstacles(a: ArenaDef, seed: number, density: number): ArenaDef {
  if (density <= 0) return { ...a, obstacles: [] };
  const rng = new Rng((seed ^ 0x0b57ac1e) >>> 0);
  const slots: { x: number; y: number }[] = [];
  for (const side of [0, 1] as const)
    for (const c of DEPLOY_CELLS) slots.push(slotPos(a, side, c.col, c.row));
  const obstacles: Obstacle[] = [];
  for (let tries = 0; tries < 400 && obstacles.length < density; tries++) {
    const r = 450 + rng.int(500);
    const x = rng.int(a.w);
    const y = rng.int(a.h);
    if (edgeClearance(a, x, y) < r + 900) continue;
    if (slots.some((s) => Math.hypot(s.x - x, s.y - y) < r + 800)) continue;
    if (obstacles.some((o) => Math.hypot(o.x - x, o.y - y) < o.r + r + 1400)) continue;
    obstacles.push({ x, y, r });
  }
  return { ...a, obstacles };
}

/** Liegt ein Hindernis zwischen zwei Punkten? (Sichtlinie für Fernkampf, ENTWURF) */
export function losBlocked(a: ArenaDef, ax: number, ay: number, bx: number, by: number): boolean {
  for (const o of a.obstacles) if (segDist(ax, ay, bx, by, o.x, o.y) < o.r) return true;
  return false;
}

/** Abstand Punkt–Strecke. */
export function segDist(ax: number, ay: number, bx: number, by: number, px: number, py: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const qx = ax + dx * t - px;
  const qy = ay + dy * t - py;
  return Math.sqrt(qx * qx + qy * qy);
}
