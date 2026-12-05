// Die Spieldaten müssen zu den Werteblättern passen (Signaturwaffe je ARC).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALL_ARCS } from '../src/data/index';
import { dmg } from '../src/data/frames';

const docs = ['docs/werteblaetter-factory10.md', 'docs/werteblaetter-solaris.md'].map((p) => readFileSync(p, 'utf8')).join('\n');
const sections = docs.split(/\n## /).slice(1);

describe('Signaturwaffen entsprechen den Werteblättern', () => {
  for (const a of ALL_ARCS) {
    it(`${a.name}: ${a.weapon.name}`, () => {
      const sec = sections.find((s) => s.startsWith(`${a.name} `));
      expect(sec, `Werteblatt für ${a.name}`).toBeDefined();
      const line = sec!.split('\n').find((l) => /^- (kinetisch|Energie) ·/.test(l))!;
      const w = a.weapon;
      expect(/Signaturwaffe „([^“]+)“/.exec(sec!)?.[1]).toBe(w.name);
      expect(line.startsWith('- kinetisch') ? 'kinetic' : 'energy').toBe(w.damageType);
      expect(Number(/Reichweite (\d+)/.exec(line)![1]) * 1000).toBe(w.range);
      expect(Number(/Attackspeed (\d+)/.exec(line)![1])).toBe(w.attackSpeed);
      expect(dmg(Number(/(\d+) Schaden/.exec(line)![1]))).toBe(w.damage);
      const puls = /Puls: \*\*([^*]+)\*\*/.exec(sec!)![1]!;
      const p = w.pulse;
      const expected = p.kind === 'attack' ? `Attackpuls ${p.n}` : p.kind === 'time' ? `Timepuls ${p.ms / 1000} s` : 'Combatpuls';
      expect(puls.startsWith(expected)).toBe(true);
    });
  }
});
