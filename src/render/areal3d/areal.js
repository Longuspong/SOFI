/* ============================================================
   Runde Exploration-Areale in 3D [ENTWURF, 11.12.2026]
   Vorschau für Design und Abnahme: eine schwebende Insel, außen leicht, innen schwer.
   Zonen als Ringe (Rand → Mitte → Tiefe → Kern), getrennt durch Bergringe mit Pässen
   (3 / 2 / 1, gegeneinander versetzt). Jedes Ringstück zieht einen Abschnitt.
   Alles aus dem Bauteil-Kit der ARCs: Flat Shading, Toon, Umriss, keine Texturen.
   Nur Darstellung; der Zufall hängt allein am Seed.
   ============================================================ */
import * as THREE from 'three';
import {
  PAL, V, M, Soup, finalize, makeToonMaterial, setDetail, setMaterialMap, lineGeometry, lineMaterial,
  block, prism, lathe, ball, leaf, torus, cable, glow,
} from '../arcs/kit.js';
import { ARC_MODELS } from '../arcs/index.js';
import { buildStaticArc } from '../arcs/runtime.js';
import { buildShip } from '../ships/shipkit.js';
import { SHIPS } from '../ships/index.js';
import { SHIP_COL as S } from '../ships/shipkit.js';

const C = (h) => new THREE.Color(h);
/* Terrain-Töne Solaria (Vorschlag, noch keine Tokens) */
export const TERRAIN = {
  floor: C('#efe6d2'), moss: C('#d3dcb4'), grass: C('#b7cc8f'), grove: C('#8fb27a'), rock: C('#cfc2a8'),
  bark: C('#a8865e'), water: C('#9fd2d4'), glowfield: C('#f6ecc0'), scrap: C('#d8d1c3'), cliff: C('#b0a284'), cliffDark: C('#8a7d62'),
};
/* Abschnitte: Bodenfarbe und was darauf wächst */
export const SECTIONS = {
  L: { name: 'Lichtung', ground: TERRAIN.moss },
  F: { name: 'Flussaue', ground: TERRAIN.grass },
  X: { name: 'Schrottsenke', ground: TERRAIN.scrap },
  R: { name: 'Felsgarten', ground: TERRAIN.rock },
  W: { name: 'Wurzelgeflecht', ground: TERRAIN.grove },
  S: { name: 'Sonnenfeld', ground: TERRAIN.glowfield },
};
/* Gewichte je Areal (die drei bestehenden Areale bleiben, nur rund) */
export const AREALE = {
  lichtung: { name: 'Lichtung', pools: [['L', 'L', 'F', 'X', 'R', 'L', 'F'], ['L', 'F', 'R', 'W', 'S'], ['W', 'S', 'R']], sizes: [[1, 1], [1, 2], [2, 3], 3], core: 'baumkrone' },
  wurzelhain: { name: 'Wurzelhain', pools: [['L', 'F', 'X', 'R', 'W'], ['W', 'W', 'R', 'F', 'S'], ['W', 'W', 'S', 'R']], sizes: [[1, 2], [2, 3], [3, 4], 4], core: 'wrackfeld' },
  sonnenfeld: { name: 'Sonnenfeld', pools: [['L', 'S', 'X', 'R', 'F'], ['S', 'S', 'R', 'W'], ['S', 'S', 'W', 'R']], sizes: [[2, 3], [3, 4], [4, 5], 5], core: 'kristallsenke' },
};
const SOL_ARCS = ['sol-baobab', 'sol-tendril', 'sol-flare', 'sol-chlora', 'sol-bloom', 'sol-zenith'];
const FRAMES = ['heavy', 'balanced', 'assault'];

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function noise2(seed) {
  const R = rng(seed), P = [...Array(256).keys()].map(() => R());
  const h = (x, z) => P[((x * 73856093) ^ (z * 19349663)) & 255];
  const sm = t => t * t * (3 - 2 * t);
  return (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), fx = sm(x - xi), fz = sm(z - zi);
    const a = h(xi, zi), b = h(xi + 1, zi), c = h(xi, zi + 1), d = h(xi + 1, zi + 1);
    return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz; };
}
const angDist = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/** Plan des Areals (rein aus dem Seed): Ringe, Pässe, Abschnitte, Fluss, Rudel, Funde */
export function planAreal(seed, arealKey = 'lichtung') {
  const A = AREALE[arealKey], R = rng(seed * 7919 + 13);
  // Maßstab: Schiff und ARCs bleiben gleich groß, die Insel ist groß dagegen (K = Vergrößerung gegenüber dem ersten Entwurf)
  const RAD = 100, K = RAD / 42, radii = [1, .72, .47, .22];
  const sn = noise2(seed * 13 + 5);
  const wob = [0, 1, 2, 3].map(() => { const ph = [R() * 6.3, R() * 6.3, R() * 6.3], am = [.03 + R() * .04, .02 + R() * .02, .01 + R() * .02]; return a => 1 + am[0] * Math.sin(2 * a + ph[0]) + am[1] * Math.sin(3 * a + ph[1]) + am[2] * Math.sin(5 * a + ph[2]); });
  const core = { x: (R() - .5) * .2 * RAD, z: (R() - .5) * .2 * RAD };
  /** Radius von Ring k unter Winkel a (um den versetzten Mittelpunkt, nach innen gezogen) */
  const ringR = (k, a) => radii[k] * RAD * wob[k](a);
  const center = k => ({ x: core.x * (1 - radii[k]), z: core.z * (1 - radii[k]) });
  const polar = (x, z, k) => { const c = center(k); return { a: Math.atan2(z - c.z, x - c.x), r: Math.hypot(x - c.x, z - c.z) }; };
  const zoneOf = (x, z) => { for (let k = 3; k >= 1; k--) { const p = polar(x, z, k); if (p.r < ringR(k, p.a)) return k; } const p = polar(x, z, 0); return p.r < ringR(0, p.a) ? 0 : -1; };
  const at = (k, a, f) => { const c = center(k), r = ringR(k, a) * f; return { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r }; };
  // Pässe: 3 / 2 / 1, gegeneinander versetzt
  const passes = []; let base = R() * Math.PI * 2;
  for (let k = 1; k <= 3; k++) {
    const n = 4 - k, off = k % 2 ? 0 : Math.PI / n;
    passes.push([...Array(n).keys()].map(i => base + off + i * Math.PI * 2 / n + (R() - .5) * .5));
    base += Math.PI / 2 + R();
  }
  const passW = k => (k === 3 ? .26 : .14);
  const inPass = (k, a) => passes[k - 1].some(p => angDist(a, p) < passW(k));
  // Abschnitte je Ring (nie zwei gleiche nebeneinander)
  const sectors = [];
  const nsec = [7 + Math.floor(R() * 3), 5 + Math.floor(R() * 2), 3 + Math.floor(R() * 2)], rot = R() * 6.3;
  for (let z = 0; z < 3; z++) {
    const pool = A.pools[z], list = []; let last = null;
    for (let i = 0; i < nsec[z]; i++) {
      // nie zwei gleiche Abschnitte nebeneinander, auch nicht über den Ringschluss
      const ok = pool.filter(t => t !== last && !(i === nsec[z] - 1 && t === list[0]));
      const t = (ok.length ? ok : pool)[Math.floor(R() * (ok.length || pool.length))];
      list.push(t); last = t;
    }
    sectors.push({ n: nsec[z], rot: rot * (z + 1), list });
  }
  const sectionAt = (x, z) => {
    const k = zoneOf(x, z); if (k < 0) return null; if (k === 3) return 'K';
    // Grenzen geschwungen statt gerade: Winkel mit Rauschen verschoben
    const p = polar(x, z, k), s = sectors[k], w = (sn(x * .035, z * .035) - .5) * (Math.PI * 2 / s.n) * .8, u = (((p.a - s.rot + w) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return s.list[Math.floor(u / (Math.PI * 2) * s.n) % s.n];
  };
  // Einstieg am Rand und Fluss vom Rand nach innen
  const entryA = R() * Math.PI * 2, entry = at(0, entryA, .93);
  const riverA = entryA + Math.PI * (.6 + R() * .8);
  const river = []; for (let i = 0; i <= 14; i++) { const u = i / 14, a = riverA + Math.sin(u * 4) * .18 * (1 - u) + u * .45; river.push(at(0, a, 1.02 - u * .36)); }
  // Rudel, Funde und freie Plätze
  const packs = [], finds = [], slots = [];
  const place = (k, tries = 30) => { for (let i = 0; i < tries; i++) { const a = R() * Math.PI * 2, rOut = ringR(k, a), rIn = k < 3 ? ringR(k + 1, a) : 0; const f = (rIn + 3 * K + R() * Math.max(1, rOut - rIn - 6 * K)) / rOut; const p = at(k, a, f); if (zoneOf(p.x, p.z) === k && Math.hypot(p.x - entry.x, p.z - entry.z) > 7 * K && [...packs, ...finds, ...slots].every(o => Math.hypot(o.x - p.x, o.z - p.z) > 4 * K)) return p; } return null; };
  const npk = [4, 3, 3];
  for (let k = 0; k < 3; k++) for (let i = 0; i < npk[k]; i++) { const p = place(k); if (!p) continue; const [lo, hi] = A.sizes[k]; packs.push({ ...p, zone: k, size: lo + Math.floor(R() * (hi - lo + 1)), arcs: [], seed: Math.floor(R() * 1e6), roam: R() < .5 }); }
  packs.push({ ...center(3), x: center(3).x + 3.5, zone: 3, size: A.sizes[3], core: true, seed: Math.floor(R() * 1e6) });
  for (const p of packs) { const r = rng(p.seed); const mono = r() < .4, first = SOL_ARCS[Math.floor(r() * SOL_ARCS.length)]; p.arcs = [...Array(p.size).keys()].map(() => ({ id: mono ? first : SOL_ARCS[Math.floor(r() * SOL_ARCS.length)], frame: FRAMES[Math.floor(r() * 3)] })); }
  const kinds = ['scrap', 'ore', 'cache'];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) { const p = place(k); if (p) finds.push({ ...p, zone: k, kind: kinds[(i + k) % 3], big: k > 0 && i === 0 }); }
  for (let k = 0; k < 3; k++) { const p = place(k); if (p) slots.push({ ...p, zone: k }); }
  return { seed, areal: arealKey, A, RAD, K, radii, passW, ringR, center, polar, zoneOf, at, passes, inPass, sectors, sectionAt, entry, entryA, river, packs, finds, slots, coreType: A.core };
}

/* Probe-Inseln für die Abschnitt-Tafel: ein Abschnitt oder ein Kern als kleine Insel,
   gebaut mit demselben buildAreal. Typische Belegung je Abschnitt (Platzhalter). */
export const PROBES = {
  L: { size: 2, roam: true, finds: ['scrap', 'cache'] },
  F: { size: 2, river: true, finds: ['cache'] },
  X: { size: 1, finds: ['scrap', 'scrap', 'scrap'] },
  R: { size: 2, finds: ['ore', 'ore'] },
  W: { size: 3, finds: ['cache'] },
  S: { size: 3, finds: ['cache', 'ore'] },
  baumkrone: { core: true }, kristallsenke: { core: true }, wrackfeld: { core: true },
};
export function planSection(key, seed = 3) {
  const pr = PROBES[key], R = rng(seed * 104729 + key.length * 17), RAD = 13;
  const wob = (() => { const ph = [R() * 6.3, R() * 6.3], am = [.05, .03]; return a => 1 + am[0] * Math.sin(2 * a + ph[0]) + am[1] * Math.sin(3 * a + ph[1]); })();
  const radii = [1, 0, 0, 0];
  const ringR = (k, a) => (k === 0 ? RAD * wob(a) : 0);
  const center = () => ({ x: 0, z: 0 });
  const polar = (x, z) => ({ a: Math.atan2(z, x), r: Math.hypot(x, z) });
  const zoneOf = (x, z) => (Math.hypot(x, z) < ringR(0, Math.atan2(z, x)) ? 0 : -1);
  const at = (k, a, f) => { const r = ringR(0, a) * f; return { x: Math.cos(a) * r, z: Math.sin(a) * r }; };
  const sec = pr.core ? 'K' : key;
  const river = pr.river ? [...Array(9).keys()].map(i => { const u = i / 8; return { x: -14 + u * 28, z: Math.sin(u * 3.2) * 2.2 - 1 }; }) : [];
  const packs = [], finds = [];
  if (pr.core) {
    packs.push({ x: 3.5, z: 0, zone: 3, size: 3, core: true, seed: seed * 7 + 1 });
  } else {
    packs.push({ x: -2.5, z: 4.5, zone: 1, size: pr.size, roam: !!pr.roam, seed: seed * 7 + 2 });
    pr.finds.forEach((kind, i) => { const a = 2.4 + i * 1.5; finds.push({ x: Math.cos(a) * 7, z: Math.sin(a) * 7 - 1, zone: 1, kind, big: i === 0 && kind === 'cache' }); });
  }
  for (const p of packs) { const r = rng(p.seed); const first = SOL_ARCS[Math.floor(r() * SOL_ARCS.length)]; p.arcs = [...Array(p.size).keys()].map((i) => ({ id: i && r() < .5 ? SOL_ARCS[Math.floor(r() * SOL_ARCS.length)] : first, frame: FRAMES[Math.floor(r() * 3)] })); }
  return {
    seed, areal: null, A: null, RAD, K: 1, radii, passW: () => 0, ringR, center, polar, zoneOf, at,
    passes: [[], [], []], inPass: () => true, sectors: [], sectionAt: (x, z) => (zoneOf(x, z) < 0 ? null : pr.core && Math.hypot(x, z) > 6.5 ? 'L' : sec),
    entry: null, entryA: 0, river, packs, finds, slots: [], coreType: pr.core ? key : null,
  };
}

/** Höhe: sanfte Hügel, Bergringe außerhalb der Pässe, innen jede Zone eine Stufe höher */
function heightFn(P, seed) {
  const n = noise2(seed);
  return (x, z) => {
    const K = P.K;
    let h = (n(x * .09 / K, z * .09 / K) - .5) * 1.6 * K * .8 + (n(x * .3 + 9, z * .3) - .5) * .35;
    for (let r = 1; r <= 3; r++) {
      if (!P.radii[r]) continue;
      const p = P.polar(x, z, r), rr = P.ringR(r, p.a), d = Math.abs(p.r - rr);
      // jede Zone eine Stufe höher, aber als weicher Hang statt Kante
      const t = Math.min(1, Math.max(0, (rr - p.r) / (5 * K) + .5)); h += .7 * K * .8 * t * t * (3 - 2 * t);
      // Bergring, im Pass sanft auslaufend
      const pass = P.passes[r - 1].reduce((m, q) => Math.min(m, angDist(p.a, q)), 9), pw = P.passW(r), open = Math.min(1, Math.max(0, (pass - pw * .6) / (pw * .6)));
      if (d < 3 * K) h += 2.6 * K * .9 * Math.pow(1 - d / (3 * K), 2) * open;
    }
    // Flussbett
    for (let i = 0; i < P.river.length - 1; i++) { const a = P.river[i], b = P.river[i + 1]; const t = Math.max(0, Math.min(1, ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / ((b.x - a.x) ** 2 + (b.z - a.z) ** 2))); const d = Math.hypot(x - a.x - t * (b.x - a.x), z - a.z - t * (b.z - a.z)); if (d < 2.2 * P.K) h -= .9 * P.K * .7 * (1 - d / (2.2 * P.K)); }
    return h;
  };
}

/** Baut die Insel. o: { lod } */
export function buildAreal(P, o = {}) {
  const D = (o.lod ?? 0) === 0, K = P.K;
  const root = new THREE.Group();
  // ARC-Modelle zuerst bauen (sie setzen die Detailstufe selbst)
  const arcs = [];
  for (const p of P.packs) {
    const r = rng(p.seed);
    p.arcs.forEach((a, i) => {
      const m = buildStaticArc(ARC_MODELS[a.id], a.frame, new THREE.Color(PAL.enemy));
      const lead = i === 0, ang = i * 2.39996 + r(), rad = lead ? 0 : (p.roam ? .9 + Math.sqrt(i) * 1.0 : 1.4);
      const ox = p.roam || lead ? Math.cos(ang) * rad : (i - (p.arcs.length - 1) / 2) * 1.4, oz = p.roam || lead ? Math.sin(ang) * rad : 0;
      arcs.push({ m, x: p.x + ox, z: p.z + oz, s: (lead ? 1.3 : 1) * (p.core ? 1.2 : 1), yaw: r() * 6.3 });
    });
  }
  const ship = P.entry ? buildShip(SHIPS.kiel, { lod: 1 }) : null;
  // Wrackfeld: ein altes F10-Mutterschiff, halb versunken (Modell der Kiel im Zustand Bruchlandung)
  const wreck = P.coreType === 'wrackfeld' ? buildShip(SHIPS.kiel, { lod: D ? 0 : 1, state: 'damaged' }) : null;
  setDetail(D); setMaterialMap(new Map([[S.wood, 2], [S.woodDark, 2], [TERRAIN.cliffDark, 1]]));
  const toon = makeToonMaterial({ gloss: 0, phase: 0 }), toonGloss = makeToonMaterial({ gloss: .6, phase: 0 });
  const H = heightFn(P, P.seed), R = rng(P.seed * 31 + 7);
  const soups = { ground: new Soup(), rocks: new Soup(), flora: new Soup(), props: new Soup(), water: new Soup(), glow: new Soup() };
  const up = V(0, 1, 0);

  /* --- Boden: Dreiecksraster, Farbe je Abschnitt, flach schattiert --- */
  const cell = (D ? 1.1 : 1.8) * Math.sqrt(K), N = Math.ceil(P.RAD * 1.12 / cell);
  const inside = (x, z) => P.zoneOf(x, z) >= 0;
  const vtx = (x, z) => V(x, H(x, z), z);
  // Bodenfarbe: Abschnitt, zum Bergring hin weich in Fels; dann über die Nachbarschaft gemittelt (weiche Übergänge)
  const tmpC = new THREE.Color();
  const colAt0 = (x, z, out) => {
    const s = P.sectionAt(x, z); if (!s) return null;
    out.copy(s === 'K' ? TERRAIN.grass : SECTIONS[s].ground);
    for (let r = 1; r <= 3; r++) { if (!P.radii[r]) continue; const p = P.polar(x, z, r), d = Math.abs(p.r - P.ringR(r, p.a)); if (P.inPass(r, p.a)) continue; const t = Math.min(1, Math.max(0, (3 * K - d) / (1.6 * K))); if (t > 0) out.lerp(TERRAIN.rock, t * t * (3 - 2 * t)); }
    return out;
  };
  const BL = 2.6 * K, OFF = [[0, 0, 2], [BL, 0, 1], [-BL, 0, 1], [0, BL, 1], [0, -BL, 1], [BL * .7, BL * .7, .7], [-BL * .7, -BL * .7, .7], [BL * .7, -BL * .7, .7], [-BL * .7, BL * .7, .7]];
  const colAt = (x, z) => {
    const c = new THREE.Color(0, 0, 0); let w = 0;
    for (const [dx, dz, wt] of OFF) if (colAt0(x + dx, z + dz, tmpC)) { c.r += tmpC.r * wt; c.g += tmpC.g * wt; c.b += tmpC.b * wt; w += wt; }
    return w ? c.multiplyScalar(1 / w) : TERRAIN.moss;
  };
  for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) {
    const x0 = i * cell, z0 = j * cell, x1 = x0 + cell, z1 = z0 + cell;
    for (const tri of [[[x0, z0], [x1, z0], [x1, z1]], [[x0, z0], [x1, z1], [x0, z1]]]) {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cz = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      if (!inside(cx, cz)) continue;
      soups.ground.add({ outline: false, polys: [{ pts: tri.map(([x, z]) => vtx(x, z)), col: colAt(cx, cz), emit: 0, line: false, dir: up }] });
    }
  }
  /* --- Klippenrand: die Insel schwebt; Steinschürze mit Umrisslinie --- */
  const NR = Math.round((D ? 160 : 90) * Math.sqrt(K)), rim = [];
  for (let i = 0; i < NR; i++) { const a = i / NR * Math.PI * 2; const p = P.at(0, a, 1); rim.push([p.x, p.z]); }
  for (let i = 0; i < NR; i++) {
    const [ax, az] = rim[i], [bx, bz] = rim[(i + 1) % NR], ya = H(ax, az), yb = H(bx, bz), da = (4 + Math.sin(i * 1.7) * 1.2) * K * .8, db = (4 + Math.sin((i + 1) * 1.7) * 1.2) * K * .8;
    soups.rocks.add({ polys: [{ pts: [V(ax, ya, az), V(bx, yb, bz), V(bx * .93, yb - db, bz * .93), V(ax * .93, ya - da, az * .93)], col: i % 3 ? TERRAIN.cliff : TERRAIN.cliffDark, emit: 0, line: false, dir: V(ax, 0, az).normalize() }] });
    soups.rocks.add({ polys: [{ pts: [V(ax * .93, ya - da, az * .93), V(bx * .93, yb - db, bz * .93), V(bx * .55, yb - db - 3 * K, bz * .55), V(ax * .55, ya - da - 3 * K, az * .55)], col: TERRAIN.cliffDark, emit: 0, line: false, dir: V(ax, -1, az).normalize() }] });
  }
  const rimLines = []; for (let i = 0; i < NR; i++) { const [ax, az] = rim[i], [bx, bz] = rim[(i + 1) % NR]; rimLines.push(ax, H(ax, az) + .02, az, bx, H(bx, bz) + .02, bz); }

  /* --- Bergringe: gefaste Felsblöcke, Pässe mit Leuchtpfeilern --- */
  // Fels am tiefsten Punkt seiner Grundfläche verankern und nach unten verlängern: kein Schweben am Hang
  const boulder = (s, x, z, r, h, col = TERRAIN.rock, o = {}) => {
    const d = r * (1.3 + R() * .5), y0 = H(x, z); let lo = y0;
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; lo = Math.min(lo, H(x + Math.cos(a) * r * .9, z + Math.sin(a) * Math.max(r, d / 2) * .9)); }
    const hh = h * .9 + (y0 - lo) + h * .1;
    s.add(block({ w: r * 2, h: hh, d, tw: o.tw ?? .45 + R() * .3, td: o.td ?? .4 + R() * .35, ox: o.ox ?? (R() - .5) * r * .5, oz: o.oz ?? (R() - .5) * r * .5, col, c: o.c ?? (D ? .14 : 0) }), M([x, lo - h * .1 + hh / 2, z], [(R() - .5) * .3, R() * 6, (R() - .5) * .3]));
  };
  /* Gipfel: spitzer, schiefer Hauptblock und ein bis zwei Vorgipfel daneben; ab und zu ein hoher Zacken */
  const peak = (s, x, z, r, h, col = TERRAIN.rock) => {
    const tall = R() < .2 ? 1.5 : 1; r *= 1.3;
    boulder(s, x, z, r, h * (1 + R() * .45) * tall, col, { c: D ? .05 : 0, tw: .08 + R() * .16, td: .1 + R() * .2, ox: (R() - .5) * r * .7, oz: (R() - .5) * r * .7 });
    const nS = 1 + (R() < .55 ? 1 : 0);
    for (let i = 0; i < nS; i++) {
      const a = R() * Math.PI * 2, d = r * (.7 + R() * .4);
      boulder(s, x + Math.cos(a) * d, z + Math.sin(a) * d, r * (.5 + R() * .25), h * (.45 + R() * .35), R() < .5 ? TERRAIN.cliff : col, { c: D ? .05 : 0, tw: .15 + R() * .25, td: .15 + R() * .25 });
    }
  };
  for (let k = 1; k <= 3; k++) {
    const len = 2 * Math.PI * P.radii[k] * P.RAD, n = Math.floor(len / ((D ? 3.0 : 3.8) * K * .75));
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + R() * .02; if (P.inPass(k, a)) continue;
      const p = P.at(k, a, 1 + (R() - .5) * .05);
      peak(soups.rocks, p.x, p.z, (1.7 + R() * .9) * K * .8, (1.8 + R() * 2.0) * K * .85, R() < .3 ? TERRAIN.cliff : TERRAIN.rock);
      if (D && R() < .5) { const q = P.at(k, a + .01, 1 + (R() < .5 ? -1 : 1) * .045); boulder(soups.rocks, q.x, q.z, (.5 + R() * .4) * K * .7, (1 + R()) * K * .7, TERRAIN.cliff); }
    }
    for (const pa of P.passes[k - 1]) for (const sd of [-1, 1]) {
      const w = P.passW(k) + .02, p = P.at(k, pa + sd * w, 1), ps = 1.5, y = H(p.x, p.z) - .5 * ps;
      soups.props.add(prism({ r: .45 * ps, r2: .35 * ps, h: 3.7 * ps, n: 6, col: S.stone, c: .06 }), M([p.x, y + 1.85 * ps, p.z]));
      soups.props.add(torus(.36 * ps, .52 * ps, .2 * ps, S.solFrame, { n: 6 }), M([p.x, y + 3.1 * ps, p.z]));
      soups.glow.add(glow(prism({ r: .3 * ps, r2: 0, h: .7 * ps, n: 6, col: PAL.light })), M([p.x, y + 4.05 * ps, p.z]));
    }
  }

  /* --- Fluss: Wasserband mit Uferlinien --- */
  for (let i = 0; i < P.river.length - 1; i++) {
    const a = P.river[i], b = P.river[i + 1], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), nx = -dz / l * 1.4 * K * .8, nz = dx / l * 1.4 * K * .8;
    const ya = H(a.x, a.z) + .35, yb = H(b.x, b.z) + .35, w = 1 - i / P.river.length * .3;
    soups.water.add({ outline: false, polys: [{ pts: [V(a.x + nx * w, ya, a.z + nz * w), V(b.x + nx * w, yb, b.z + nz * w), V(b.x - nx * w, yb, b.z - nz * w), V(a.x - nx * w, ya, a.z - nz * w)], col: TERRAIN.water, emit: .35, line: true, em: [true, false, true, false], dir: up }] });
  }

  /* --- Bewuchs und Bauten je Abschnitt --- */
  const tree = (x, z, s) => {
    const y = H(x, z), hh = (1.2 + R() * 1.4) * s, t = R();
    soups.flora.add(prism({ r: .16 * s, r2: .1 * s, h: hh, n: 6, col: S.woodDark }), M([x, y + hh / 2, z]));
    const leafC = [S.leaf, S.leafLight, S.leafDark, TERRAIN.grove][Math.floor(R() * 4)];
    if (t < .5) { soups.flora.add(lathe({ prof: [[0, 0], [1.0 * s, .25 * s], [.8 * s, .9 * s], [.35 * s, 1.4 * s], [0, 1.6 * s]], n: D ? 7 : 5, col: leafC }), M([x, y + hh * .8, z], [0, R() * 6, 0])); }
    else { soups.flora.add(ball(.75 * s, leafC, D ? 7 : 5), M([x, y + hh + .3 * s, z])); if (D) soups.flora.add(ball(.5 * s, S.leafLight, 6), M([x + .4 * s, y + hh + .75 * s, z - .2 * s])); }
  };
  const tuft = (x, z) => { if (!D || R() < .6) return; const y = H(x, z); for (let k = 0; k < 3; k++) soups.flora.add(leaf(.7 + R() * .4, .28, .04, R() < .5 ? S.leafLight : S.leaf, { rib: false }), M([x, y, z], [0, k * 2.1 + R(), (R() - .5) * .6])); };
  const crystal = (x, z, col, s = 1) => { const y = H(x, z); for (let k = 0; k < 4; k++) { const hh = (.8 + R() * 1.4) * s; soups.glow.add(glow(prism({ r: .18 * s, r2: 0, h: hh, n: 5, col })), M([x + (R() - .5) * .8 * s, y + hh * .4, z + (R() - .5) * .8 * s], [(R() - .5) * .7, R() * 6, (R() - .5) * .7])); } };
  const scrapPile = (x, z, s = 1) => { const y = H(x, z); const cols = [S.f10Steel, PAL.f10, S.f10Hull, S.rust, PAL.recess]; for (let k = 0; k < 6; k++) { const w = (.4 + R() * .7) * s; soups.props.add(block({ w, h: w * (.4 + R() * .5), d: w * (.6 + R() * .6), col: cols[k % 5], c: .04 }), M([x + (R() - .5) * 1.6 * s, y + .2 + k * .12, z + (R() - .5) * 1.6 * s], [R(), R() * 6, R()])); } };
  const rootWall = (x, z, a) => { const pts = []; for (let i = 0; i <= 5; i++) { const u = i / 5 - .5, px = x + Math.cos(a) * u * 6, pz = z + Math.sin(a) * u * 6; pts.push([px, H(px, pz) + 1.1 * Math.sin((u + .5) * Math.PI) + .2, pz]); } cable(soups.flora, pts, .45, S.woodDark); cable(soups.flora, pts.map(([px, py, pz], i) => [px + Math.sin(i) * .4, py * .7, pz + .5]), .28, S.solFrame); };
  const glowPlate = (x, z, s) => { const y = H(x, z); soups.glow.add(glow(prism({ r: 1.1 * s, h: .12, n: 6, col: PAL.light })), M([x, y + .1, z])); soups.props.add(torus(1.1 * s, 1.3 * s, .18, S.ivory, { n: 6 }), M([x, y + .1, z])); };

  const step = (D ? 2.2 : 3.4) * Math.sqrt(K) * .9, grove = noise2(P.seed * 5 + 3);
  for (let x = -P.RAD; x < P.RAD; x += step) for (let z = -P.RAD; z < P.RAD; z += step) {
    const px = x + (R() - .5) * step * .9, pz = z + (R() - .5) * step * .9;
    // Abschnitt mit Streuung abfragen: an den Grenzen mischt sich der Bewuchs beider Seiten
    let s = P.sectionAt(px + (R() - .5) * 5 * K, pz + (R() - .5) * 5 * K) || P.sectionAt(px, pz);
    if (!P.sectionAt(px, pz)) continue;
    if (!s) continue;
    if (s === 'K') { const c = P.center(3); if (!P.coreType || Math.hypot(px - c.x, pz - c.z) < 9) continue; s = { baumkrone: 'L', kristallsenke: 'S', wrackfeld: 'W' }[P.coreType]; }
    if (P.entry && Math.hypot(px - P.entry.x, pz - P.entry.z) < 5 * K * .8) continue;
    let ridge = false; for (let r = 1; r <= 3; r++) { if (!P.radii[r]) continue; const p = P.polar(px, pz, r); if (Math.abs(p.r - P.ringR(r, p.a)) < 2.6 * K * .9 && !P.inPass(r, p.a)) ridge = true; }
    if (ridge || [...P.packs, ...P.finds, ...P.slots].some(o => Math.hypot(o.x - px, o.z - pz) < 3 * Math.sqrt(K))) continue;
    if (P.river.some(q => Math.hypot(q.x - px, q.z - pz) < 2.4 * K * .8)) continue;
    // Haine: Dichte schwankt weich über die Fläche
    const g = grove(px * .05, pz * .05), u = R() / (.45 + 1.1 * g);
    if (s === 'L') { if (u < .12) tree(px, pz, .9); else if (u < .4) tuft(px, pz); else if (u < .45) boulder(soups.rocks, px, pz, .5, .8); }
    else if (s === 'F') { if (u < .25) tree(px, pz, 1); else if (u < .55) tuft(px, pz); }
    else if (s === 'X') { if (u < .2) scrapPile(px, pz, .8); else if (u < .3) boulder(soups.rocks, px, pz, .5, .7, TERRAIN.cliff); }
    else if (s === 'R') { if (u < .35) boulder(soups.rocks, px, pz, .7 + R() * .6, 1.2 + R() * 1.6); else if (u < .42) tree(px, pz, .8); }
    else if (s === 'W') { if (u < .55) tree(px, pz, 1.2 + R() * .5); else if (u < .63) rootWall(px, pz, R() * 6); }
    else if (s === 'S') { if (u < .14) glowPlate(px, pz, .8 + R() * .4); else if (u < .22) crystal(px, pz, PAL.electro, .8); else if (u < .3) tree(px, pz, .8); else if (u < .45) tuft(px, pz); }
  }

  /* --- Funde: Schrott, Erz, Caches; freie Plätze (später) --- */
  const lines = [...rimLines];
  for (const f of P.finds) {
    const y = H(f.x, f.z), s = f.big ? 1.4 : 1;
    if (f.kind === 'scrap') scrapPile(f.x, f.z, s);
    else if (f.kind === 'ore') { crystal(f.x, f.z, C('#a9b7d0'), s); boulder(soups.rocks, f.x + .8, f.z, .6, .9, TERRAIN.cliffDark); }
    else { soups.props.add(block({ w: 1.2 * s, h: .8 * s, d: .9 * s, col: S.ivory, c: .08 }), M([f.x, y + .4 * s, f.z], [0, R() * 6, 0])); soups.props.add(block({ w: 1.25 * s, h: .16 * s, d: .95 * s, col: PAL.sol, c: .03 }), M([f.x, y + .55 * s, f.z])); soups.glow.add(glow(ball(.16 * s, PAL.light, 6)), M([f.x, y + .95 * s, f.z])); }
  }
  for (const sl of P.slots) {
    const y = H(sl.x, sl.z) + .08;
    for (let i = 0; i < 12; i++) { if (i % 2) continue; const a = i / 12 * Math.PI * 2, b = (i + 1) / 12 * Math.PI * 2; const sr = 1.8 * Math.sqrt(K); lines.push(sl.x + Math.cos(a) * sr, y, sl.z + Math.sin(a) * sr, sl.x + Math.cos(b) * sr, y, sl.z + Math.sin(b) * sr); }
  }

  /* --- Kern: Typ je Areal, Leuchtsäule, Kern-Rudel --- */
  const cc = P.center(3), cy = H(cc.x, cc.z);
  if (!P.coreType) { /* Probe eines Abschnitts: kein Kern */ }
  else if (P.coreType === 'baumkrone') {
    soups.flora.add(prism({ r: 1.5, r2: .9, h: 8, n: 9, col: S.woodDark, c: .1 }), M([cc.x, cy + 4, cc.z]));
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; cable(soups.flora, [[cc.x + Math.cos(a) * 1.2, cy + 1.5, cc.z + Math.sin(a) * 1.2], [cc.x + Math.cos(a) * 2.8, cy + .6, cc.z + Math.sin(a) * 2.8], [cc.x + Math.cos(a) * 4, cy, cc.z + Math.sin(a) * 4]], .35, S.woodDark); }
    for (const [dy, r, c] of [[7.5, 4.2, S.leafDark], [9.2, 3.4, S.leaf], [10.6, 2.2, S.leafLight]]) soups.flora.add(lathe({ prof: [[0, -.6], [r, 0], [r * .8, .9], [0, 1.4]], n: 9, col: c }), M([cc.x, cy + dy, cc.z]));
  } else if (P.coreType === 'kristallsenke') {
    soups.props.add(torus(4.2, 5.4, .8, TERRAIN.cliff, { n: 12 }), M([cc.x, cy + .2, cc.z]));
    for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2, r = 1.2 + (k % 3) * 1.1; crystal(cc.x + Math.cos(a) * r, cc.z + Math.sin(a) * r, k % 2 ? PAL.electro : PAL.light, 1.8); }
  } else {
    for (let k = 0; k < 5; k++) { const a = k * 1.3; scrapPile(cc.x + Math.cos(a) * 4.2, cc.z + Math.sin(a) * 4.2, .7); }
    for (let k = 0; k < 6; k++) tree(cc.x + Math.cos(k) * 5, cc.z + Math.sin(k) * 5, 1.1);
  }
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 30, 8, 1, true), new THREE.MeshBasicMaterial({ color: PAL.ready, transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide }));
  pillar.position.set(cc.x + 3.5, cy + 15, cc.z); if (P.coreType) root.add(pillar);

  /* --- Alles zusammensetzen --- */
  const add = (soup, mat, shadow = false) => { const g = new THREE.Group(); finalize(soup, g, { mat, shadow }); root.add(g); return g; };
  add(soups.ground, toon); add(soups.rocks, toon); add(soups.flora, toon); add(soups.props, toonGloss); add(soups.water, toon); add(soups.glow, toon);
  const lg = new THREE.Mesh(lineGeometry(lines), lineMaterial(PAL.ink, 2)); lg.frustumCulled = false; root.add(lg);
  setMaterialMap(null); setDetail(true);
  for (const a of arcs) { a.m.position.set(a.x, H(a.x, a.z), a.z); a.m.scale.setScalar(a.s); a.m.rotation.y = a.yaw; root.add(a.m); }
  if (wreck) {
    if (wreck.ring) wreck.ring.visible = false;
    wreck.root.scale.setScalar(1.25); wreck.root.position.set(cc.x - 1.5, cy - 1.6, cc.z - .5); wreck.root.rotation.set(.16, .9, .26); root.add(wreck.root);
  }
  if (ship) {
    const sy = H(P.entry.x, P.entry.z);
    ship.root.scale.setScalar(.55); ship.root.position.set(P.entry.x, sy, P.entry.z); ship.root.rotation.y = Math.atan2(-P.entry.x, -P.entry.z); root.add(ship.root);
  }
  const tris = Object.values(soups).reduce((n, s) => n + s.tris, 0);
  return { root, tris, update: (t, dt) => { ship && ship.update(t, dt); pillar.material.opacity = .22 + .08 * Math.sin(t * 2); } };
}
