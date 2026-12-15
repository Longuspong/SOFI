// Leitungs-Rätsel (game-design 3.1, 15.12.2026). Rein, ohne DOM, deterministisch aus dem Seed.
// Vorlage: docs/prototypen/leitungsraetsel.html.
//
// - Sechseck (hex) = Kern-Herausforderung, Quadrat (square) = zwischendurch (verschlüsselter Cache).
// - Von der Quelle aus sollen alle Ziele versorgt sein: Kacheln drehen (1 Zug), Lücken füllen.
// - Factory 10 (Strom): fehlende Stücke liegen in der Ablage, dazu ein Köder. Twist Zahnrad-Ketten: gekoppelte
//   Kacheln drehen ihre direkten Partner in der Kette mit.
// - Solaris (Kühlflüssigkeit): keine Ablage, Lücken sind Samen. Ein Samen wächst, sobald eine versorgte Leitung in ihn
//   zeigt; sein Stamm zeigt dabei zur Saft-Seite. Verliert der Stamm den Saft, welkt der Trieb. Gewachsene Stücke
//   lassen sich nicht drehen.
// - Zeitbegrenzung statt Zugzahl (Nutzer 15.12.2026: Ausprobieren soll nicht bestraft werden); großzügig, PH.
//   Die Zeit zählt die Anzeige über tickConduit (Zeit im Hintergrund zählt nicht).
import type { Faction } from '../sim/defs';
import { Rng } from '../sim/rng';

export type ConduitShape = 'hex' | 'square';
export type ConduitCellKind = 'src' | 'tgt' | 'pipe' | 'slot' | 'decoy' | 'block';

export interface ConduitCell {
  key: string;
  /** Gitterkoordinaten: Quadrat x/y, Sechseck axial q/r (in x/y abgelegt). */
  x: number;
  y: number;
  /** Mittelpunkt für die Darstellung (Einheiten des Bretts). */
  cx: number;
  cy: number;
  kind: ConduitCellKind;
  /** Anschlüsse der Lösung (Bitmaske, Bit d = Richtung d). */
  sol: number;
  /** Anschlüsse des liegenden Stücks vor dem Drehen; null = Lücke (leer). */
  base: number | null;
  /** Drehung in Schritten im Uhrzeigersinn. */
  rot: number;
  /** Richtung zur Quelle entlang der Lösung (-1 an der Quelle). */
  par: number;
  /** Solaris: diese Lücke ist ein Samen. */
  seed?: boolean;
  /** Solaris: gewachsener Samen, Richtung seines Stamms. */
  from?: number;
  /** Zahnrad-Kette (Factory 10): Index der Kette und direkte Partner. */
  chain?: number;
  links?: ConduitCell[];
}

export interface ConduitGrid {
  shape: ConduitShape;
  /** Zahl der Richtungen (4 bzw. 6). */
  n: 4 | 6;
  size: number;
  cells: Map<string, ConduitCell>;
  /** Nachbar in Richtung d (Quadrat N,O,S,W; Sechseck O,SO,SW,W,NW,NO – im Uhrzeigersinn). */
  nb(c: ConduitCell, d: number): ConduitCell | undefined;
}

export interface ConduitPuzzle {
  grid: ConduitGrid;
  faction: Faction;
  src: ConduitCell;
  targets: ConduitCell[];
  /** Ablage (nur Factory 10): fehlende Stücke plus ein Köder. */
  tray: number[];
  chains: ConduitCell[][];
  seeds: number;
  /** Kürzeste Lösung in Zügen (nur zur Info; Züge sind frei). */
  min: number;
  moves: number;
  /** Zeitbegrenzung in Sekunden und verstrichene Zeit in ms. */
  timeS: number;
  elapsedMs: number;
}

/**
 * Zeitbegrenzung (Nutzer 15.12.2026, statt Zugzahl: Ausprobieren soll nicht bestraft werden; „relativ hoch“,
 * das Rätsel ist ein Nebenteil). PH: Sechseck 5 min, Quadrat 2:30 min.
 */
export const CONDUIT_TIME_S: Record<ConduitShape, number> = { hex: 300, square: 150 };
/** Rastergrößen (PH): Kern-Sechseck Radius 3; Quadrat 4×4 außen, 5×5 ab der Tiefe. */
export const CONDUIT_CORE_SIZE = 3;
export const conduitSquareSize = (zone: number): number => (zone >= 2 ? 5 : 4);
/** Scheitern am Kern kostet so viel ‰ des Naniten-Vorrats (PH, Prototyp: 15 von 100). */
export const CONDUIT_FAIL_NANITES_PM = 150;
/** Anteil verschlüsselter Caches (‰, PH): so viele normale Caches sind mit einem Quadrat-Rätsel gesichert. */
export const LOCKED_CACHE_PM = 400;

export const rotMask = (m: number, k: number, n: number): number => {
  k = ((k % n) + n) % n;
  let r = 0;
  for (let d = 0; d < n; d++) if ((m >> d) & 1) r |= 1 << ((d + k) % n);
  return r;
};
const bits = (m: number, n: number): number => {
  let c = 0;
  for (let d = 0; d < n; d++) if ((m >> d) & 1) c++;
  return c;
};
const minRot = (cur: number, sol: number, n: number): number => {
  for (let k = 0; k < n; k++) if (rotMask(cur, k, n) === sol) return k;
  return 0;
};
const opp = (d: number, n: number): number => (d + n / 2) % n;

const S3 = Math.sqrt(3);
/** Kachelmaße für die Darstellung: Quadrat Seitenlänge 60, Sechseck Umkreis 34. */
export const CONDUIT_TILE = { square: 60, hex: 34 } as const;

export function makeConduitGrid(shape: ConduitShape, size: number): ConduitGrid {
  const cells = new Map<string, ConduitCell>();
  const cell = (x: number, y: number, cx: number, cy: number): ConduitCell => ({ key: `${x},${y}`, x, y, cx, cy, kind: 'block', sol: 0, base: 0, rot: 0, par: -1 });
  if (shape === 'square') {
    const S = CONDUIT_TILE.square;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) cells.set(`${x},${y}`, cell(x, y, (x + 0.5) * S, (y + 0.5) * S));
    const D = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
    return { shape, n: 4, size, cells, nb: (c, d) => cells.get(`${c.x + D[d]![0]},${c.y + D[d]![1]}`) };
  }
  const s = CONDUIT_TILE.hex;
  for (let r = -size; r <= size; r++)
    for (let q = -size; q <= size; q++) {
      if (Math.abs(q + r) > size) continue;
      cells.set(`${q},${r}`, cell(q, r, s * S3 * (q + r / 2), s * 1.5 * r));
    }
  const D = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]] as const;
  return { shape, n: 6, size, cells, nb: (c, d) => cells.get(`${c.x + D[d]![0]},${c.y + D[d]![1]}`) };
}

function shuffle<T>(a: T[], rng: Rng): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Rätsel erzeugen: zufälliger Spannbaum ab der Quelle (höchstens 3 Anschlüsse je Kachel, Ziele verzweigen nicht),
 * Sackgassen abschneiden, freie Felder zu Sperrfeldern (30 %) oder Ködern, fehlende Stücke ausschneiden, verdrehen.
 * Immer lösbar; die kürzeste Zugzahl wird mitgerechnet.
 */
export function generateConduit(shape: ConduitShape, size: number, seed: number, faction: Faction): ConduitPuzzle {
  const sol = faction === 'solaris';
  for (let tries = 0; tries < 80; tries++) {
    const rng = new Rng((Math.imul(seed >>> 0, 7919) + tries) >>> 0);
    const R = () => rng.int(1_000_000) / 1_000_000;
    const g = makeConduitGrid(shape, size);
    const n = g.n;
    const cl = [...g.cells.values()];
    const empty = new Set(cl);
    let src: ConduitCell;
    let tg: ConduitCell[] = [];
    if (shape === 'square') {
      src = g.cells.get(`0,${Math.floor(size / 2)}`)!;
      const T = size >= 6 ? 3 : 2;
      for (let i = 0; i < T; i++) tg.push(g.cells.get(`${size - 1},${Math.round(((i + 0.5) * size) / T - 0.5)}`)!);
    } else {
      src = g.cells.get(`${-Math.round(size / 2)},${size}`)!;
      const ring = cl
        .filter((c) => Math.max(Math.abs(c.x), Math.abs(c.y), Math.abs(c.x + c.y)) === size && c.y < 0)
        .sort((a, b) => Math.atan2(a.cy, a.cx) - Math.atan2(b.cy, b.cx));
      const T = size >= 4 ? 5 : size === 3 ? 4 : 3;
      for (let i = 0; i < T; i++) tg.push(ring[Math.round((i * (ring.length - 1)) / (T - 1))]!);
    }
    tg = [...new Set(tg)];
    src.kind = 'src';
    tg.forEach((t) => (t.kind = 'tgt'));
    empty.delete(src);
    tg.forEach((t) => empty.delete(t));
    // Spannbaum
    const inT = new Set([src]);
    const deg = (c: ConduitCell) => bits(c.sol, n);
    const fr: [ConduitCell, number, ConduitCell][] = [];
    const addF = (c: ConduitCell) => {
      for (let d = 0; d < n; d++) {
        const b = g.nb(c, d);
        if (b && !inT.has(b)) fr.push([c, d, b]);
      }
    };
    addF(src);
    while (fr.length) {
      const i = rng.int(fr.length);
      const [a, d, b] = fr[i]!;
      fr[i] = fr[fr.length - 1]!;
      fr.pop();
      if (inT.has(b) || deg(a) >= 3) continue;
      inT.add(b);
      a.sol |= 1 << d;
      b.sol |= 1 << opp(d, n);
      if (b.kind !== 'tgt') addF(b);
    }
    if (tg.some((t) => !inT.has(t))) continue;
    // Sackgassen abschneiden
    for (let ch = true; ch; ) {
      ch = false;
      for (const c of inT) {
        if (c.kind === 'src' || c.kind === 'tgt') continue;
        if (deg(c) <= 1) {
          if (deg(c) === 1) {
            let d = 0;
            while (!((c.sol >> d) & 1)) d++;
            g.nb(c, d)!.sol &= ~(1 << opp(d, n));
          }
          c.sol = 0;
          inT.delete(c);
          ch = true;
        }
      }
    }
    // Richtung zur Quelle
    {
      const q = [src];
      const seen = new Set([src]);
      while (q.length) {
        const c = q.shift()!;
        for (let d = 0; d < n; d++)
          if ((c.sol >> d) & 1) {
            const b = g.nb(c, d);
            if (b && !seen.has(b)) {
              seen.add(b);
              b.par = opp(d, n);
              q.push(b);
            }
          }
      }
    }
    for (const c of cl) {
      if (empty.has(c) && inT.has(c)) {
        c.kind = 'pipe';
        empty.delete(c);
      }
      if (c.kind === 'pipe' || c.kind === 'tgt' || c.kind === 'src') c.base = c.sol;
    }
    // freie Felder: Sperrfelder oder Köder-Stücke
    for (const c of cl)
      if (empty.has(c)) {
        if (R() < 0.3) {
          c.kind = 'block';
          c.base = 0;
        } else {
          c.kind = 'decoy';
          c.base = 1 | (1 << (1 + rng.int(n / 2)));
        }
      }
    // fehlende Stücke
    const M = shape === 'square' ? (size >= 6 ? 2 : 1) : size >= 4 ? 3 : 2;
    const cand = shuffle(cl.filter((c) => c.kind === 'pipe' && deg(c) >= 2), rng).slice(0, M);
    if (!cand.length) continue;
    const tray: number[] = [];
    let min = 0;
    for (const c of cand) {
      c.kind = 'slot';
      c.base = null;
      if (sol) {
        c.seed = true;
        continue;
      }
      tray.push(rotMask(c.sol, rng.int(n), n));
    }
    if (!sol) {
      const dm = R() < 0.5 ? 1 | (1 << (1 + rng.int(n / 2))) : 1 | 2 | (1 << (2 + rng.int(n - 3)));
      tray.push(dm);
      shuffle(tray, rng);
      min += bestAssignment(cand, tray, n).moves;
    }
    // verdrehen
    for (const c of cl) if (c.kind === 'pipe' || c.kind === 'tgt' || c.kind === 'decoy') c.rot = rng.int(n);
    // Factory 10: Zahnrad-Ketten aus 2–3 benachbarten Kacheln
    const chains: ConduitCell[][] = [];
    if (!sol) {
      const K = shape === 'square' ? (size >= 6 ? 3 : 2) : size >= 4 ? 4 : size === 3 ? 3 : 2;
      const ok = (c: ConduitCell | undefined): c is ConduitCell => !!c && (c.kind === 'pipe' || c.kind === 'tgt') && !c.links;
      for (const st0 of shuffle(cl.filter(ok), rng)) {
        if (chains.length >= K) break;
        if (!ok(st0)) continue;
        const ch = [st0];
        const L = 2 + (R() < 0.5 ? 1 : 0);
        while (ch.length < L) {
          const last = ch[ch.length - 1]!;
          const opts: ConduitCell[] = [];
          for (let d = 0; d < n; d++) {
            const b = g.nb(last, d);
            if (ok(b) && !ch.includes(b)) opts.push(b);
          }
          if (!opts.length) break;
          ch.push(opts[rng.int(opts.length)]!);
        }
        if (ch.length < 2) continue;
        ch.forEach((c) => (c.links = []));
        for (let i = 0; i + 1 < ch.length; i++) {
          ch[i]!.links!.push(ch[i + 1]!);
          ch[i + 1]!.links!.push(ch[i]!);
        }
        ch.forEach((c) => (c.chain = chains.length));
        // aus dem gelösten Zustand mit Kettenzügen verdrehen: bleibt lösbar
        ch.forEach((c) => (c.rot = 0));
        for (const c of ch) {
          const t = rng.int(n);
          c.rot += t;
          c.links!.forEach((o) => (o.rot += t));
        }
        chains.push(ch);
      }
    }
    for (const c of cl) if ((c.kind === 'pipe' || c.kind === 'tgt') && !c.links) min += minRot(rotMask(c.base!, c.rot, n), c.sol, n);
    for (const ch of chains) min += chainMin(ch, n);
    if (min === 0) continue;
    return { grid: g, faction, src, targets: tg, tray, chains, seeds: sol ? cand.length : 0, min, moves: 0, timeS: CONDUIT_TIME_S[shape], elapsedMs: 0 };
  }
  throw new Error(`Leitungs-Rätsel: kein lösbares Raster (${shape} ${size}, Seed ${seed})`);
}

/**
 * Beste Zuordnung der Ablage-Stücke zu den Lücken (1 Zug Einsetzen + Drehungen je Lücke). Der Köder kann eine
 * Lücke ebenfalls füllen, wenn er zufällig passt. pieces[i] = Ablage-Index für Lücke i.
 */
export function bestAssignment(slots: ConduitCell[], tray: number[], n: number): { moves: number; pieces: number[] } {
  let best = { moves: Infinity, pieces: [] as number[] };
  const used = new Set<number>();
  const pick: number[] = [];
  const rec = (i: number, sum: number) => {
    if (sum >= best.moves) return;
    if (i === slots.length) {
      best = { moves: sum, pieces: [...pick] };
      return;
    }
    for (let j = 0; j < tray.length; j++) {
      if (used.has(j)) continue;
      let k = -1;
      for (let r = 0; r < n && k < 0; r++) if (rotMask(tray[j]!, r, n) === slots[i]!.sol) k = r;
      if (k < 0) continue;
      used.add(j);
      pick.push(j);
      rec(i + 1, sum + 1 + k);
      pick.pop();
      used.delete(j);
    }
  };
  rec(0, 0);
  return best;
}

/** Kleinste Zugzahl einer Zahnrad-Kette durch Ausprobieren (höchstens 6^3 Fälle). */
function chainMin(ch: ConduitCell[], n: number): number {
  let best = 99;
  const m = ch.length;
  const t = new Array<number>(m).fill(0);
  const rec = (i: number) => {
    if (i === m) {
      const sum = t.reduce((a, b) => a + b, 0);
      if (sum >= best) return;
      if (ch.every((c, k) => rotMask(c.base!, c.rot + t[k]! + c.links!.reduce((a, o) => a + t[ch.indexOf(o)]!, 0), n) === c.sol)) best = sum;
      return;
    }
    for (let v = 0; v < n; v++) {
      t[i] = v;
      rec(i + 1);
    }
  };
  rec(0);
  return best;
}

/** Aktuelle Anschlüsse einer Kachel. */
export function cellMask(p: ConduitPuzzle, c: ConduitCell): number {
  if (c.kind === 'src') return c.sol;
  if (c.kind === 'block' || c.base === null) return 0;
  return rotMask(c.base, c.rot, p.grid.n);
}

/** Versorgte Kacheln (Breitensuche ab der Quelle über beidseitige Anschlüsse). */
export function powered(p: ConduitPuzzle): Set<ConduitCell> {
  const g = p.grid;
  const n = g.n;
  const on = new Set([p.src]);
  const q = [p.src];
  while (q.length) {
    const c = q.pop()!;
    const m = cellMask(p, c);
    for (let d = 0; d < n; d++)
      if ((m >> d) & 1) {
        const b = g.nb(c, d);
        if (b && !on.has(b) && (cellMask(p, b) >> opp(d, n)) & 1) {
          on.add(b);
          q.push(b);
        }
      }
  }
  return on;
}

/** Solaris: Samen wachsen bzw. welken. Gibt die frisch gewachsenen Kacheln zurück. */
export function grow(p: ConduitPuzzle): ConduitCell[] {
  const fresh: ConduitCell[] = [];
  if (p.faction !== 'solaris') return fresh;
  const g = p.grid;
  const n = g.n;
  for (let it = 0; it < 30; it++) {
    let ch = false;
    const on = powered(p);
    for (const c of g.cells.values()) {
      if (!c.seed) continue;
      if (c.base !== null) {
        const b = g.nb(c, c.from!);
        if (!(b && on.has(b) && (cellMask(p, b) >> opp(c.from!, n)) & 1)) {
          c.base = null;
          c.from = undefined;
          const i = fresh.indexOf(c);
          if (i >= 0) fresh.splice(i, 1);
          ch = true;
        }
      } else {
        for (let d = 0; d < n; d++) {
          const b = g.nb(c, d);
          if (b && on.has(b) && (cellMask(p, b) >> opp(d, n)) & 1) {
            c.base = rotMask(c.sol, d - c.par, n);
            c.rot = 0;
            c.from = d;
            fresh.push(c);
            ch = true;
            break;
          }
        }
      }
    }
    if (!ch) break;
  }
  return fresh;
}

/** Lässt sich die Kachel per Tippen drehen? */
export function canRotate(c: ConduitCell): boolean {
  return c.kind === 'pipe' || c.kind === 'tgt' || c.kind === 'decoy' || (c.kind === 'slot' && c.base !== null && !c.seed);
}

/** Kachel im Uhrzeigersinn drehen (1 Zug; Zahnrad-Partner drehen mit). Gibt die gedrehten Kacheln zurück. */
export function rotateCell(p: ConduitPuzzle, c: ConduitCell): ConduitCell[] {
  if (status(p) !== 'playing' || !canRotate(c)) return [];
  p.moves++;
  const moved = [c, ...(c.links ?? [])];
  for (const o of moved) o.rot++;
  return moved;
}

/** Factory 10: Stück aus der Ablage in eine Lücke legen (1 Zug; ein dort liegendes Stück geht zurück in die Ablage). */
export function placePiece(p: ConduitPuzzle, trayIndex: number, c: ConduitCell): boolean {
  if (status(p) !== 'playing' || c.kind !== 'slot' || c.seed) return false;
  const piece = p.tray[trayIndex];
  if (piece === undefined) return false;
  p.tray.splice(trayIndex, 1);
  if (c.base !== null) p.tray.push(rotMask(c.base, c.rot, p.grid.n));
  c.base = piece;
  c.rot = 0;
  p.moves++;
  return true;
}

/** Zahl der versorgten Ziele. */
export const targetsOn = (p: ConduitPuzzle, on = powered(p)): number => p.targets.filter((t) => on.has(t)).length;

/** Gelöst, gescheitert (Zeit abgelaufen) oder noch im Spiel. */
export function status(p: ConduitPuzzle): 'playing' | 'won' | 'lost' {
  if (targetsOn(p) === p.targets.length) return 'won';
  return p.elapsedMs >= p.timeS * 1000 ? 'lost' : 'playing';
}

/** Zeit weiterzählen (nur solange das Rätsel läuft). */
export function tickConduit(p: ConduitPuzzle, ms: number): void {
  if (status(p) === 'playing') p.elapsedMs = Math.min(p.timeS * 1000, p.elapsedMs + Math.max(0, ms));
}

/** Restzeit in Sekunden (aufgerundet). */
export const conduitTimeLeft = (p: ConduitPuzzle): number => Math.max(0, Math.ceil((p.timeS * 1000 - p.elapsedMs) / 1000));

/** Seed eines Rätsels: aus Areal-Seed, Knoten-ID und Versuch (Kern: nach dem Scheitern kommt ein neues Rätsel). */
export function conduitSeed(arealSeed: number, nodeId: string, attempt: number): number {
  let h = (arealSeed ^ 0xc0d1) >>> 0;
  for (const ch of nodeId) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return (h + Math.imul(attempt, 0x9e3779b1)) >>> 0;
}

/** Naniten-Kosten des Scheiterns am Kern (PH): Anteil am Vorrat, mindestens 1. */
export const conduitFailCost = (nanitesMax: number): number => Math.max(1, Math.round((nanitesMax * CONDUIT_FAIL_NANITES_PM) / 1000));
