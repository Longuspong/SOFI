// Anti-Power-Creep-Prüfung (game-design Kap. 8), headless:  npm run balance [-- --quick] [-- --strict]
// - Dominanzprüfung: Kein ARC darf einen anderen seiner Klasse in allen Szenarien schlagen oder gleichziehen.
//   Ebenso für die drei Battleframes eines ARCs.
// - Ausreißerprüfung: Siegquote nicht zu weit vom Durchschnitt.
// - Statusschaden-Prüfung: Anteil am Gesamtschaden wird überwacht.
import { createBattle, runToEnd, type Placement } from '../src/sim/battle';
import { autoFormation } from '../src/sim/formation';
import { Rng } from '../src/sim/rng';
import { ALL_ARCS } from '../src/data/index';
import type { ArcClass, ArcDef, Battleframe } from '../src/sim/defs';

const args = new Set(process.argv.slice(2));
const QUICK = args.has('--quick');
const STRICT = args.has('--strict');
const MELT = Number(process.argv.find((a) => a.startsWith('--meltdown='))?.split('=')[1] ?? 0) || undefined;
const durations: number[] = [];
let meltdownEnds = 0;
const SQUAD = 6;
const N_ENEMY = QUICK ? 6 : 16;
const N_BASE = QUICK ? 3 : 8;
const OUTLIER_PP = 15; // Prozentpunkte Abstand zur durchschnittlichen Siegquote
const STATUS_SHARE_MAX = 40; // % Statusschaden am Gesamtschaden
const MELTDOWN_SHARE_MAX = 10; // % Kämpfe, die erst die Kernschmelze beendet (PH)
const FRAMES: Battleframe[] = ['heavy', 'balanced', 'assault'];

const rng = new Rng(20261205);
const pick = <T>(xs: T[], n: number): T[] => {
  const pool = [...xs];
  const out: T[] = [];
  while (out.length < n && pool.length) out.push(pool.splice(rng.int(pool.length), 1)[0]!);
  return out;
};
const randFrame = () => FRAMES[rng.int(3)]!;

const enemies: Placement[][] = Array.from({ length: N_ENEMY }, () =>
  autoFormation(pick(ALL_ARCS, SQUAD).map((arc) => ({ arc, frame: randFrame() }))),
);

interface Result {
  score: number; // Sieg: 1000 + verbleibende Integrität ‰; Niederlage: −verbleibende gegnerische Integrität ‰
  won: boolean;
  dmg: number;
  status: number;
}

function fight(squad: { arc: ArcDef; frame: Battleframe }[], enemy: Placement[], tracked: string): Result {
  const b = createBattle({ seed: 1, sides: [autoFormation(squad), enemy], meltdownStartMs: MELT });
  runToEnd(b);
  durations.push(b.ms);
  if (b.ms > b.meltdownStartMs) meltdownEnds++;
  const left = (side: 0 | 1) => {
    let cur = 0;
    let max = 0;
    for (const u of b.units) {
      if (u.side !== side) continue;
      max += u.maxHp + u.maxSp;
      if (u.alive) cur += Math.trunc((u.hp + u.sp) / 1000);
    }
    return Math.trunc((cur * 1000) / max);
  };
  const won = b.outcome === 'victory';
  const me = b.units.find((u) => u.side === 0 && u.def.id === tracked)!;
  return { score: won ? 1000 + left(0) : -left(1), won, dmg: me.damageDealt, status: me.statusDamageDealt };
}

const CLASSES: ArcClass[] = ['frontliner', 'dps', 'support'];
const problems: string[] = [];
const stats = new Map<string, { wins: number; n: number; dmg: number; status: number; cls: ArcClass }>();
const note = (key: string, cls: ArcClass, r: Result) => {
  const s = stats.get(key) ?? { wins: 0, n: 0, dmg: 0, status: 0, cls };
  s.wins += r.won ? 1 : 0;
  s.n++;
  s.dmg += r.dmg;
  s.status += r.status;
  stats.set(key, s);
};

function dominance(label: string, scores: Map<string, number[]>): void {
  const keys = [...scores.keys()];
  for (const a of keys) {
    for (const c of keys) {
      if (a === c) continue;
      const sa = scores.get(a)!;
      const sc = scores.get(c)!;
      if (sa.every((v, i) => v >= sc[i]!)) problems.push(`Dominanz (${label}): ${a} ist in allen ${sa.length} Szenarien mindestens so gut wie ${c}`);
    }
  }
}

const t0 = performance.now();
let fights = 0;

// 1) ARCs einer Klasse im selben Platz (Balanced)
for (const cls of CLASSES) {
  const cands = ALL_ARCS.filter((a) => a.type.arcClass === cls);
  const others = ALL_ARCS.filter((a) => a.type.arcClass !== cls);
  const bases = Array.from({ length: N_BASE }, () => pick(others, SQUAD - 1).map((arc) => ({ arc, frame: randFrame() })));
  const scores = new Map<string, number[]>();
  for (const c of cands) {
    const list: number[] = [];
    for (const base of bases) {
      for (const enemy of enemies) {
        const r = fight([{ arc: c, frame: 'balanced' }, ...base], enemy, c.id);
        fights++;
        list.push(r.score);
        note(c.name, cls, r);
      }
    }
    scores.set(c.name, list);
  }
  dominance(cls, scores);
}

// 2) Battleframes desselben ARCs
const frameRates = new Map<string, number[]>();
for (const arc of ALL_ARCS) {
  const others = ALL_ARCS.filter((a) => a.id !== arc.id);
  const bases = Array.from({ length: Math.max(2, N_BASE / 2) }, () =>
    pick(others, SQUAD - 1).map((a) => ({ arc: a, frame: randFrame() })),
  );
  const scores = new Map<string, number[]>();
  const rates: number[] = [];
  for (const f of FRAMES) {
    const list: number[] = [];
    let wins = 0;
    for (const base of bases) {
      for (const enemy of enemies) {
        const r = fight([{ arc, frame: f }, ...base], enemy, arc.id);
        fights++;
        list.push(r.score);
        wins += r.won ? 1 : 0;
      }
    }
    scores.set(`${arc.name}-${f}`, list);
    rates.push(Math.round((wins * 100) / list.length));
  }
  frameRates.set(arc.name, rates);
  dominance(`Battleframes ${arc.name}`, scores);
}

// 3) Ausreißer (gegen den Durchschnitt der eigenen Klasse, da gleiche Szenarien) und Statusschaden
const rows = [...stats.entries()].map(([name, s]) => ({
  name,
  cls: s.cls,
  rate: Math.round((s.wins * 100) / s.n),
  statusShare: s.dmg ? Math.round((s.status * 100) / s.dmg) : 0,
}));
const classMean = (c: ArcClass) => {
  const xs = rows.filter((r) => r.cls === c);
  return xs.reduce((a, r) => a + r.rate, 0) / xs.length;
};
durations.sort((p, q) => p - q);
const q = (f: number) => (durations[Math.floor(f * (durations.length - 1))]! / 1000).toFixed(0);
const meltShare = Math.round((meltdownEnds * 100) / durations.length);
console.log(`\n${fights} Kämpfe in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
console.log(`Kampfdauer: Median ${q(0.5)} s · 10 % ${q(0.1)} s · 90 % ${q(0.9)} s · durch Kernschmelze beendet: ${meltShare} %\n`);
console.log('ARC        Klasse      Siegquote  Abw. Klasse  Status-Anteil   Battleframes H/B/A (Siegquote %)');
for (const r of rows.sort((p, q) => p.cls.localeCompare(q.cls) || q.rate - p.rate)) {
  const mean = classMean(r.cls);
  const dev = r.rate - mean;
  const fr = frameRates.get(r.name)!.join(' / ');
  console.log(`${r.name.padEnd(10)} ${r.cls.padEnd(11)} ${String(r.rate).padStart(5)} %  ${((dev >= 0 ? '+' : '') + dev.toFixed(0)).padStart(6)}      ${String(r.statusShare).padStart(5)} %       ${fr}`);
  if (Math.abs(dev) > OUTLIER_PP) problems.push(`Ausreißer: ${r.name} Siegquote ${r.rate} % (Ø ${r.cls} ${mean.toFixed(0)} %)`);
  if (r.statusShare > STATUS_SHARE_MAX) problems.push(`Statusschaden: ${r.name} ${r.statusShare} % des Schadens`);
}
if (meltShare > MELTDOWN_SHARE_MAX) problems.push(`Kampfdauer: ${meltShare} % der Kämpfe enden erst in der Kernschmelze`);
console.log(problems.length ? `\n${problems.length} Befunde:\n- ${problems.join('\n- ')}` : '\nKeine Befunde.');
if (STRICT && problems.length) process.exit(1);
