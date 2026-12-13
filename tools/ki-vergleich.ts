import { createBattle, step } from '../src/sim/battle';
import { buildSimFight, type SimConfig } from '../src/ui/simulator';
const base: SimConfig = { mine: 'f10', mineCount: 3, mineWeapon: 'signature', enemy: 'sol', enemyCount: 3, enemyWeapon: 'signature', wild: true, wearPct: 30, shape: 'hex', size: 13, obstacles: 0, encounter: 'frontal', ai: 'natural', damagePm: 1000 };
const pairs: [string, string][] = [['f10', 'sol'], ['f10', 'tanks'], ['f10-range', 'dps'], ['mix', 'support'], ['sol', 'f10']];
for (const [mine, enemy] of pairs) for (const ai of ['classic', 'natural'] as const) for (const dmg of [1000, 2000]) {
  const f = buildSimFight({ ...base, mine, enemy, ai, damagePm: dmg });
  const b = createBattle({ seed: 1, wild: true, arena: f.arena, ai, damagePm: dmg, sides: [f.mine, f.enemy] });
  const last = new Map(b.units.map((u) => [u.id, [u.x, u.y]]));
  const tg = new Map(b.units.map((u) => [u.id, u.targetId]));
  let moved = 0, switches = 0, idleTicks = 0, ticks = 0;
  while (!b.outcome) {
    step(b); ticks++;
    let anyMove = false;
    for (const u of b.units) {
      if (!u.alive) continue;
      const [x = 0, y = 0] = last.get(u.id)!; const d = Math.hypot(u.x - x, u.y - y);
      moved += d; if (d > 5) anyMove = true; last.set(u.id, [u.x, u.y]);
      if (tg.get(u.id) !== u.targetId) { switches++; tg.set(u.id, u.targetId); }
    }
    if (!anyMove) idleTicks++;
  }
  console.log(`${mine.padEnd(9)} vs ${enemy.padEnd(7)} ${ai.padEnd(7)} ×${dmg / 1000}  ${(b.ms / 1000).toFixed(1).padStart(5)} s  ${b.outcome.padEnd(7)} Weg ${(moved / 1000).toFixed(0).padStart(4)} Felder  Zielwechsel ${String(switches).padStart(3)}  Stillstand ${((idleTicks / ticks) * 100).toFixed(0)} %`);
}
