// Runde Insel eines Areals (game-design 3.1 [FEST, 11.12.2026; Zahlen PH]).
// Reiner Plan aus dem Seed: Umriss, Bergringe mit Pässen (3 / 2 / 1), Abschnitte, Fluss, Einstieg.
// Keine Darstellung: die Insel-Geometrie baut src/render/areal3d/areal.js aus genau diesem Plan,
// Rudel, Funde und die Wegsuche legt src/meta/world.ts darauf.
// Koordinaten: Welt-Einheiten, Inselmitte bei (0, 0), Radius RAD.

/** Zufall der Insel (eigener, schneller Generator; deterministisch, nur vom Seed abhängig). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Weiches Wertrauschen 0..1 (für Abschnittsgrenzen und Höhen). */
export function noise2(seed: number): (x: number, z: number) => number {
  const R = rng(seed);
  const P = [...Array(256).keys()].map(() => R());
  const h = (x: number, z: number) => P[((x * 73856093) ^ (z * 19349663)) & 255]!;
  const sm = (t: number) => t * t * (3 - 2 * t);
  return (x, z) => {
    const xi = Math.floor(x);
    const zi = Math.floor(z);
    const fx = sm(x - xi);
    const fz = sm(z - zi);
    const a = h(xi, zi);
    const b = h(xi + 1, zi);
    const c = h(xi, zi + 1);
    const d = h(xi + 1, zi + 1);
    return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
  };
}

export const angDist = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** Abschnitte (Namen Arbeitstitel): L Lichtung, F Flussaue, X Schrottsenke, R Felsgarten, W Wurzelgeflecht, S Sonnenfeld. */
export type SectionKey = 'L' | 'F' | 'X' | 'R' | 'W' | 'S';
export const SECTION_NAMES: Record<SectionKey, string> = {
  L: 'Lichtung',
  F: 'Flussaue',
  X: 'Schrottsenke',
  R: 'Felsgarten',
  W: 'Wurzelgeflecht',
  S: 'Sonnenfeld',
};
export type CoreType = 'baumkrone' | 'wrackfeld' | 'kristallsenke';
export type IslandLayoutKey = 'lichtung' | 'wurzelhain' | 'sonnenfeld' | 'absturzstelle';

/** Vorrat der Abschnitte je Ring (Rand, Mitte, Tiefe) und Kern-Typ je Areal (3.1). */
export const ISLAND_LAYOUTS: Record<IslandLayoutKey, { name: string; pools: SectionKey[][]; core: CoreType }> = {
  lichtung: { name: 'Lichtung', pools: [['L', 'L', 'F', 'X', 'R', 'L', 'F'], ['L', 'F', 'R', 'W', 'S'], ['W', 'S', 'R']], core: 'baumkrone' },
  wurzelhain: { name: 'Wurzelhain', pools: [['L', 'F', 'X', 'R', 'W'], ['W', 'W', 'R', 'F', 'S'], ['W', 'W', 'S', 'R']], core: 'wrackfeld' },
  sonnenfeld: { name: 'Sonnenfeld', pools: [['L', 'S', 'X', 'R', 'F'], ['S', 'S', 'R', 'W'], ['S', 'S', 'W', 'R']], core: 'kristallsenke' },
  // Absturzstelle (story.md 7b): viel Schrottsenke (Trümmer des Frachters); Kern vorerst Wrackfeld [PH, 13.12.2026]
  absturzstelle: { name: 'Absturzstelle', pools: [['X', 'X', 'L', 'R', 'F'], ['X', 'R', 'L', 'W'], ['X', 'R', 'W']], core: 'wrackfeld' },
};

/** Inselradius (Welt-Einheiten, PH). Das Mutterschiff ist im Terrain etwa 10 lang. */
export const ISLAND_RAD = 100;
/** Halbe Breite eines Passes (Welt-Einheiten, PH): so schmal, dass ein Wächter-Rudel ihn mit seiner Sichtweite ganz abdeckt. */
export const PASS_HALF = 6;
/** Mindestversatz (Bogenmaß) zwischen Pässen benachbarter Ringe: der Weg nach innen läuft als Spirale. */
export const PASS_OFFSET = 0.4;
/** Halbe Dicke eines Bergrings, die das Schiff nicht überfliegt (Welt-Einheiten, PH). */
export const WALL_HALF = 5.5;
/** Halbe Breite des Flusses (Welt-Einheiten). */
export const RIVER_HALF = 2.7;
/** Freier Saum am Klippenrand (Welt-Einheiten). */
export const RIM_MARGIN = 3;
/** Sperrkreis um das Kernstück (Riesenbaum, Kristallbecken, Wrack). */
export const CORE_PIECE_R = 5;

export interface XZ {
  x: number;
  z: number;
}

export interface IslandPlan {
  seed: number;
  layout: IslandLayoutKey;
  RAD: number;
  /** Vergrößerung gegenüber dem ersten Entwurf (Radius 42); skaliert Berge und Bewuchs. */
  K: number;
  /** Ringradien relativ zu RAD: Rand (Klippe), Mitte, Tiefe, Kern. */
  radii: [number, number, number, number];
  /** Pass-Winkel je Bergring (Index 0 = Ring zwischen Rand und Mitte): 3 / 2 / 1. */
  passes: number[][];
  sectors: { n: number; rot: number; list: SectionKey[] }[];
  /** Fluss vom Rand nach innen (Mittellinie). */
  river: XZ[];
  /** Einstieg am äußeren Ring (dort parkt das Schiff). */
  entry: XZ;
  entryA: number;
  coreType: CoreType;
  /** Radius von Ring k unter Winkel a (um den Mittelpunkt von Ring k). */
  ringR(k: number, a: number): number;
  /** Mittelpunkt von Ring k (der Kern liegt etwas aus der Mitte versetzt). */
  center(k: number): XZ;
  polar(x: number, z: number, k: number): { a: number; r: number };
  /** Zone eines Punkts: 0 Rand, 1 Mitte, 2 Tiefe, 3 Kern, -1 außerhalb der Insel. */
  zoneOf(x: number, z: number): number;
  /** Punkt auf Ring k unter Winkel a, f = Anteil des Ringradius. */
  at(k: number, a: number, f: number): XZ;
  /** Halbe Pass-Breite als Winkel auf Ring k (k = 1..3). */
  passW(k: number): number;
  inPass(k: number, a: number): boolean;
  /** Abschnitt an einem Punkt ('K' = Kern, null = außerhalb). */
  sectionAt(x: number, z: number): SectionKey | 'K' | null;
}

/** Plan der Insel, rein aus dem Seed. */
export function planIsland(seed: number, layout: IslandLayoutKey): IslandPlan {
  const A = ISLAND_LAYOUTS[layout];
  const R = rng(seed * 7919 + 13);
  const RAD = ISLAND_RAD;
  const K = RAD / 42;
  const radii: [number, number, number, number] = [1, 0.72, 0.47, 0.22];
  const sn = noise2(seed * 13 + 5);
  const wob = [0, 1, 2, 3].map(() => {
    const ph = [R() * 6.3, R() * 6.3, R() * 6.3];
    const am = [0.03 + R() * 0.04, 0.02 + R() * 0.02, 0.01 + R() * 0.02];
    return (a: number) => 1 + am[0]! * Math.sin(2 * a + ph[0]!) + am[1]! * Math.sin(3 * a + ph[1]!) + am[2]! * Math.sin(5 * a + ph[2]!);
  });
  const core = { x: (R() - 0.5) * 0.2 * RAD, z: (R() - 0.5) * 0.2 * RAD };
  const ringR = (k: number, a: number) => radii[k]! * RAD * wob[k]!(a);
  const center = (k: number) => ({ x: core.x * (1 - radii[k]!), z: core.z * (1 - radii[k]!) });
  const polar = (x: number, z: number, k: number) => {
    const c = center(k);
    return { a: Math.atan2(z - c.z, x - c.x), r: Math.hypot(x - c.x, z - c.z) };
  };
  const zoneOf = (x: number, z: number) => {
    for (let k = 3; k >= 1; k--) {
      const p = polar(x, z, k);
      if (p.r < ringR(k, p.a)) return k;
    }
    const p = polar(x, z, 0);
    return p.r < ringR(0, p.a) ? 0 : -1;
  };
  const at = (k: number, a: number, f: number) => {
    const c = center(k);
    const r = ringR(k, a) * f;
    return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r };
  };
  // Pässe: 3 / 2 / 1, gegeneinander versetzt (Spirale nach innen)
  const passes: number[][] = [];
  let base = R() * Math.PI * 2;
  for (let k = 1; k <= 3; k++) {
    const n = 4 - k;
    const off = k % 2 ? 0 : Math.PI / n;
    passes.push([...Array(n).keys()].map((i) => base + off + (i * Math.PI * 2) / n + (R() - 0.5) * 0.5));
    base += Math.PI / 2 + R();
  }
  // Pass-Breite: überall gleich breit (PASS_HALF), also als Winkel je Ring verschieden
  const passW = (k: number) => PASS_HALF / (radii[k]! * RAD);
  const inPass = (k: number, a: number) => passes[k - 1]!.some((p) => angDist(a, p) < passW(k));
  // Abschnitte je Ring (nie zwei gleiche nebeneinander, auch nicht über den Ringschluss)
  const sectors: IslandPlan['sectors'] = [];
  const nsec = [7 + Math.floor(R() * 3), 5 + Math.floor(R() * 2), 3 + Math.floor(R() * 2)];
  const rot = R() * 6.3;
  for (let z = 0; z < 3; z++) {
    const pool = A.pools[z]!;
    const list: SectionKey[] = [];
    let last: SectionKey | null = null;
    for (let i = 0; i < nsec[z]!; i++) {
      const ok = pool.filter((t) => t !== last && !(i === nsec[z]! - 1 && t === list[0]));
      const from = ok.length ? ok : pool;
      const t = from[Math.floor(R() * from.length)]!;
      list.push(t);
      last = t;
    }
    sectors.push({ n: nsec[z]!, rot: rot * (z + 1), list });
  }
  const sectionAt = (x: number, z: number): SectionKey | 'K' | null => {
    const k = zoneOf(x, z);
    if (k < 0) return null;
    if (k === 3) return 'K';
    // Grenzen geschwungen statt gerade: Winkel mit Rauschen verschoben
    const p = polar(x, z, k);
    const s = sectors[k]!;
    const w = (sn(x * 0.035, z * 0.035) - 0.5) * ((Math.PI * 2) / s.n) * 0.8;
    const u = (((p.a - s.rot + w) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return s.list[Math.floor((u / (Math.PI * 2)) * s.n) % s.n]!;
  };
  // Einstieg am Rand, Fluss vom Rand nach innen (gegenüber vom Einstieg)
  const entryA = R() * Math.PI * 2;
  // mitten zwischen Klippenrand und erstem Bergring
  const rIn = Math.hypot(at(1, entryA, 1).x, at(1, entryA, 1).z) + WALL_HALF;
  const entry = at(0, entryA, (ringR(0, entryA) - RIM_MARGIN + rIn) / 2 / ringR(0, entryA));
  const riverA = entryA + Math.PI * (0.6 + R() * 0.8);
  const river: XZ[] = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const a = riverA + Math.sin(u * 4) * 0.18 * (1 - u) + u * 0.45;
    river.push(at(0, a, 1.02 - u * 0.36));
  }
  // Kein Pass im Fluss: wo der Fluss den ersten Bergring kreuzt, rückt ein Pass dort zur Seite
  const cross = river.reduce((best, q) => {
    const p = polar(q.x, q.z, 1);
    const d = Math.abs(p.r - ringR(1, p.a));
    return d < best.d ? { d, a: p.a } : best;
  }, { d: Infinity, a: 0 }).a;
  const keep = passW(1) + (RIVER_HALF + WALL_HALF) / (radii[1] * RAD) + 0.05;
  passes[0] = passes[0]!.map((p) => (angDist(p, cross) < keep ? cross + Math.sign(Math.sin(p - cross) || 1) * keep : p));
  // Pässe zweier Ringe liegen nie übereinander (mindestens PASS_OFFSET auseinander): innere Pässe rücken weiter
  for (let k = 1; k < 3; k++) {
    passes[k] = passes[k]!.map((p) => {
      let q = p;
      for (let i = 0; i < 40 && passes[k - 1]!.some((o) => angDist(o, q) < PASS_OFFSET); i++) q += 0.05;
      return q;
    });
  }
  return { seed, layout, RAD, K, radii, passes, sectors, river, entry, entryA, coreType: A.core, ringR, center, polar, zoneOf, at, passW, inPass, sectionAt };
}

function segDist(ax: number, az: number, bx: number, bz: number, px: number, pz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((px - ax) * dx + (pz - az) * dz) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(ax + dx * t - px, az + dz * t - pz);
}

/**
 * Kann das Schiff hier nicht hin? Außerhalb der Insel bzw. am Klippenrand, auf einem Bergring außerhalb
 * eines Passes, im Fluss oder auf dem Kernstück. margin = Platz für das Schiff.
 */
export function islandBlocked(P: IslandPlan, x: number, z: number, margin = 0.7): boolean {
  const p0 = P.polar(x, z, 0);
  if (p0.r > P.ringR(0, p0.a) - RIM_MARGIN - margin) return true;
  for (let k = 1; k <= 3; k++) {
    const p = P.polar(x, z, k);
    if (Math.abs(p.r - P.ringR(k, p.a)) >= WALL_HALF + margin) continue;
    const gap = P.passes[k - 1]!.reduce((m, q) => Math.min(m, angDist(p.a, q)), 9);
    if (gap * p.r > PASS_HALF - margin) return true;
  }
  for (let i = 0; i + 1 < P.river.length; i++) {
    const a = P.river[i]!;
    const b = P.river[i + 1]!;
    if (segDist(a.x, a.z, b.x, b.z, x, z) < RIVER_HALF + margin) return true;
  }
  const c = P.center(3);
  return Math.hypot(x - c.x, z - c.z) < CORE_PIECE_R + margin;
}
