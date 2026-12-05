// Analyse: Wer stirbt wann? Ohne Kernschmelze.  npm run deaths [-- --n=600 --size=6 --no-support]
// Zufällige Squads (6 aus den 12 MVP-ARCs, zufällige Battleframes, automatisch aufgestellt) gegeneinander.
import { createBattle, step } from '../src/sim/battle';
import { autoFormation } from '../src/sim/formation';
import { Rng } from '../src/sim/rng';
import { ALL_ARCS } from '../src/data/index';
import type { ArcClass, Battleframe } from '../src/sim/defs';

const N = Number(process.argv.find((a) => a.startsWith('--n='))?.split('=')[1] ?? 600);
const LIMIT_MS = 600_000;
const NO_SUPPORT = process.argv.includes('--no-support');
const POOL = NO_SUPPORT ? ALL_ARCS.filter((a) => a.type.arcClass !== 'support') : ALL_ARCS;
const SIZE = Number(process.argv.find((a) => a.startsWith('--size='))?.split('=')[1] ?? 6);
const FRAMES: Battleframe[] = ['heavy', 'balanced', 'assault'];
const CLASSES: ArcClass[] = ['frontliner', 'dps', 'support'];
const rng = new Rng(4242);
const pick = <T>(xs: T[], n: number): T[] => {
  const pool = [...xs];
  const out: T[] = [];
  while (out.length < n) out.push(pool.splice(rng.int(pool.length), 1)[0]!);
  return out;
};
const squad = () => autoFormation(pick(POOL, SIZE).map((arc) => ({ arc, frame: FRAMES[rng.int(3)]! })));

const med = (xs: number[]) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor((s.length - 1) / 2)]!;
};
const sec = (ms: number) => (Number.isNaN(ms) ? '–' : `${(ms / 1000).toFixed(0)} s`);
const pct = (a: number, b: number) => `${Math.round((a * 100) / Math.max(1, b))} %`;

const deathByClass = new Map<ArcClass, number[]>(CLASSES.map((c) => [c, []]));
const surviveByClass = new Map<ArcClass, [number, number]>(CLASSES.map((c) => [c, [0, 0]]));
const deathByArc = new Map<string, { t: number[]; n: number; survived: number }>();
const rankByClass = new Map<ArcClass, number[]>(CLASSES.map((c) => [c, []]));
const ends: number[] = [];
const frontGoneAt: number[] = []; // Zeitpunkt, ab dem auf mindestens einer Seite kein Frontliner mehr lebt
const tailShare: number[] = []; // Anteil der Kampfdauer danach
const endgames = new Map<string, number>(); // Zusammensetzung im Moment "letzter Frontliner einer Seite tot"
const lastPhase = new Map<string, number>(); // wer lebt in den letzten 30 % des Kampfes
let unresolved = 0;
let mutual = 0; // beide Seiten fallen im selben Schritt
const firstDeath: number[] = [];
const duelTail: number[] = []; // Dauer der Phase, in der je Seite höchstens 1 ARC lebt
const duelTailShare: number[] = [];
const stuck = new Map<string, number>();
let firstDeathFront = 0;

for (let i = 0; i < N; i++) {
  const b = createBattle({ seed: i, sides: [squad(), squad()], meltdownStartMs: 10_000_000 });
  let frontGone: number | null = null;
  let snapshot30: string | null = null;
  let duelFrom: number | null = null;
  while (!b.outcome && b.ms < LIMIT_MS) {
    step(b);
    if (duelFrom === null && [0, 1].every((sd) => b.units.filter((u) => u.side === sd && u.alive).length <= 1)) duelFrom = b.ms;
    if (frontGone === null) {
      for (const side of [0, 1]) {
        const had = b.units.some((u) => u.side === side && u.arcClass === 'frontliner');
        const alive = b.units.some((u) => u.side === side && u.alive && u.arcClass === 'frontliner');
        if (had && !alive && frontGone === null) {
          frontGone = b.ms;
          const comp = (s: number) =>
            CLASSES.map((c) => b.units.filter((u) => u.side === s && u.alive && u.arcClass === c).length).join('/');
          const k = `${comp(0)} gegen ${comp(1)}`;
          endgames.set(k, (endgames.get(k) ?? 0) + 1);
        }
      }
    }
  }
  if (!b.outcome) {
    unresolved++;
    const k = b.units.filter((u) => u.alive).map((u) => `${u.side ? 'G' : 'S'}:${u.def.name}`).join(' ');
    stuck.set(k, (stuck.get(k) ?? 0) + 1);
    continue;
  }
  ends.push(b.ms);
  if (!b.units.some((u) => u.alive)) mutual++;
  const fd = b.events.find((e) => e.t === 'death');
  if (fd) firstDeath.push(fd.ms);
  if (duelFrom !== null) {
    duelTail.push(b.ms - duelFrom);
    duelTailShare.push(((b.ms - duelFrom) * 100) / b.ms);
  }
  if (frontGone !== null) {
    frontGoneAt.push(frontGone);
    tailShare.push(((b.ms - frontGone) * 100) / b.ms);
  }
  // Tod je Einheit
  const deaths = b.events.filter((e) => e.t === 'death') as { t: 'death'; ms: number; unitId: number }[];
  deaths.forEach((d, idx) => {
    const u = b.units[d.unitId]!;
    deathByClass.get(u.arcClass)!.push(d.ms);
    rankByClass.get(u.arcClass)!.push(idx + 1);
    if (idx === 0 && u.arcClass === 'frontliner') firstDeathFront++;
  });
  // Wer lebt in den letzten 30 %?
  const t70 = b.ms * 0.7;
  const aliveAt = (id: number) => {
    const d = deaths.find((x) => x.unitId === id);
    return !d || d.ms > t70;
  };
  const comp = CLASSES.map((c) => b.units.filter((u) => u.arcClass === c && aliveAt(u.id)).length);
  const key = CLASSES.map((c, j) => `${comp[j]} ${c}`).join(', ');
  lastPhase.set(key, (lastPhase.get(key) ?? 0) + 1);
  void snapshot30;
  for (const u of b.units) {
    const s = surviveByClass.get(u.arcClass)!;
    s[1]++;
    if (u.alive) s[0]++;
    const a = deathByArc.get(u.def.name) ?? { t: [], n: 0, survived: 0 };
    a.n++;
    const d = deaths.find((x) => x.unitId === u.id);
    if (d) a.t.push(d.ms);
    else a.survived++;
    deathByArc.set(u.def.name, a);
  }
}

console.log(`\n${N} Kämpfe ${SIZE} gegen ${SIZE} ohne Kernschmelze${NO_SUPPORT ? ', ohne Supports' : ''}, ${unresolved} nach ${LIMIT_MS / 1000} s ohne Ergebnis`);
console.log(`Kampfdauer: Median ${sec(med(ends))} · 10 % ${sec([...ends].sort((a, b) => a - b)[Math.floor(ends.length * 0.1)]!)} · 90 % ${sec([...ends].sort((a, b) => a - b)[Math.floor(ends.length * 0.9)]!)}`);
console.log(`Erster Tod: Median ${sec(med(firstDeath))} · beide Seiten fallen im selben Schritt: ${mutual}`);
console.log(`1-gegen-1 am Ende (je Seite höchstens 1 ARC): in ${pct(duelTail.length, ends.length)} der Kämpfe, Dauer Median ${sec(med(duelTail))}, Ø ${(duelTailShare.reduce((a, x) => a + x, 0) / Math.max(1, duelTailShare.length)).toFixed(0)} % der Kampfdauer`);
console.log(`Kämpfe ohne Ende (wer lebt):`);
for (const [k, n] of stuck) console.log(`  ${n}× ${k}`);
console.log(`\nTod je Klasse (Median Zeitpunkt, mittlerer Platz in der Todesreihenfolge, überlebt):`);
for (const c of CLASSES) {
  const r = rankByClass.get(c)!;
  const s = surviveByClass.get(c)!;
  console.log(`  ${c.padEnd(11)} ${sec(med(deathByClass.get(c)!)).padStart(6)}   Platz Ø ${(r.reduce((a, x) => a + x, 0) / r.length).toFixed(1)}   überlebt ${pct(s[0], s[1])}`);
}
console.log(`  erster Tod ist ein Frontliner: ${pct(firstDeathFront, ends.length)}`);
console.log(`\nErste Seite ohne Frontliner: Median ${sec(med(frontGoneAt))} (in ${pct(frontGoneAt.length, ends.length)} der Kämpfe)`);
console.log(`  danach dauert der Kampf noch Ø ${(tailShare.reduce((a, x) => a + x, 0) / tailShare.length).toFixed(0)} % der Gesamtdauer`);
console.log(`  häufigste Lage in diesem Moment (lebend Frontliner/DPS/Support je Seite):`);
for (const [k, n] of [...endgames.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6)) console.log(`    ${k.padEnd(18)} ${pct(n, frontGoneAt.length)}`);
console.log(`\nWer lebt in den letzten 30 % des Kampfes (beide Seiten zusammen):`);
for (const [k, n] of [...lastPhase.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)) console.log(`  ${k.padEnd(40)} ${pct(n, ends.length)}`);
console.log(`\nTod je ARC (Median Zeitpunkt, überlebt):`);
for (const [name, a] of [...deathByArc.entries()].sort((p, q) => med(p[1].t) - med(q[1].t))) {
  console.log(`  ${name.padEnd(10)} ${sec(med(a.t)).padStart(6)}   überlebt ${pct(a.survived, a.n)}`);
}
