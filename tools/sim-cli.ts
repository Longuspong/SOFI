// Headless-Kampf auf der Konsole: npm run sim
import { createBattle, runToEnd, type Placement } from '../src/sim/battle';
import { FACTORY10 } from '../src/data/factory10';

const [molok, kingx, kaliber, hysterio, trombus, rotor] = FACTORY10 as [any, any, any, any, any, any];
const squad = (frame: 'heavy' | 'balanced' | 'assault'): Placement[] => [
  { arc: molok, frame, col: 2, row: 0 },
  { arc: kingx, frame, col: 4, row: 0 },
  { arc: trombus, frame, col: 2, row: 1 },
  { arc: rotor, frame, col: 3, row: 1 },
  { arc: kaliber, frame, col: 2, row: 2 },
  { arc: hysterio, frame, col: 4, row: 2 },
];
const b = createBattle({ seed: 1, sides: [squad('balanced'), squad('balanced')] });
const outcome = runToEnd(b);
console.log(`Ergebnis: ${outcome} nach ${(b.ms / 1000).toFixed(1)} s`);
for (const u of b.units) {
  console.log(
    `${u.side === 0 ? 'Spieler' : 'Gegner '} ${u.def.name.padEnd(9)} ${u.frame.padEnd(8)} ` +
      `${u.alive ? 'lebt' : 'tot '} HP ${Math.trunc(u.hp / 1000)}/${u.maxHp} SP ${Math.trunc(u.sp / 1000)}/${u.maxSp} ` +
      `Schaden ${u.damageDealt} (Status ${u.statusDamageDealt}) Kills ${u.kills}`,
  );
}
