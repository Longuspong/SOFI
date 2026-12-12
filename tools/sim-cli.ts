// Headless-Kampf auf der Konsole: npm run sim -- [f10|sol] [f10|sol] [signature|variant] [signature|variant] [seed]
import { createBattle, runToEnd } from '../src/sim/battle';
import { squadOf, type SquadName } from '../src/data/squads';
import type { WeaponSlot } from '../src/sim/defs';

const [s0 = 'f10', s1 = 'sol', w0 = 'signature', w1 = 'signature', seed = '1'] = process.argv.slice(2);
const b = createBattle({
  seed: Number(seed),
  sides: [squadOf(s0 as SquadName, w0 as WeaponSlot), squadOf(s1 as SquadName, w1 as WeaponSlot)],
});
const outcome = runToEnd(b);
console.log(`${s0} (${w0}) gegen ${s1} (${w1}): ${outcome === 'victory' ? 'Sieg' : 'Niederlage'} nach ${(b.ms / 1000).toFixed(1)} s`);
for (const u of b.units) {
  console.log(
    `${u.side === 0 ? 'Spieler' : 'Gegner '} ${u.def.name.padEnd(9)} ${u.weapon.name.padEnd(16)} ` +
      `${u.alive ? 'lebt' : 'tot '} HP ${String(Math.trunc(u.hp / 1000)).padStart(4)}/${u.maxHp} ` +
      `Schaden ${String(u.damageDealt).padStart(5)} (Status ${u.statusDamageDealt}) ` +
      `Rep ${u.repairDone} Schild ${u.shieldGiven} Kills ${u.kills}`,
  );
}
