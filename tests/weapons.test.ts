// Die Spieldaten müssen zu den Werteblättern passen (Signaturwaffe je ARC).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ALL_ARCS } from '../src/data/index';
import { dmg } from '../src/data/frames';

const docs = ['docs/werteblaetter-factory10.md', 'docs/werteblaetter-solaris.md'].map((p) => readFileSync(p, 'utf8')).join('\n');
const sections = docs.split(/\n## /).slice(1);

describe('Signaturwaffen entsprechen den Werteblättern', () => {
  for (const a of ALL_ARCS) {
    it(`${a.name}: ${a.weapons.signature.name}`, () => {
      const sec = sections.find((s) => s.startsWith(`${a.name} `));
      expect(sec, `Werteblatt für ${a.name}`).toBeDefined();
      const w = a.weapons.signature;
      expect(/Signaturwaffe „([^“]+)“/.exec(sec!)?.[1]).toBe(w.name);
      // Neue ARCs (Saboto, Distolio) und Trombus haben noch keine vollständige Werte-Zeile (Werte im Excel)
      const line = sec!.split('\n').find((l) => /^- (kinetisch|Energie) ·/.test(l));
      if (!line) return;
      expect(line.startsWith('- kinetisch') ? 'kinetic' : 'energy').toBe(w.damageType);
      // Werte, die das Blatt noch offen lässt („übrige Werte offen“), sind Platzhalter im Code
      const num = (re: RegExp) => (re.exec(line) ? Number(re.exec(line)![1]) : null);
      const range = num(/Reichweite (\d+)/);
      if (range !== null) expect(range * 1000).toBe(w.range);
      const as = num(/Attackspeed (\d+)/);
      if (as !== null) expect(as).toBe(w.attackSpeed);
      const d = num(/(\d+) Schaden/);
      if (d !== null) expect(dmg(d)).toBe(w.damage);
      const puls = /Puls: \*\*([^*]+)\*\*/.exec(sec!)?.[1];
      if (!puls) return;
      const p = w.pulse;
      const expected = p.kind === 'attack' ? `Attackpuls ${p.n}` : p.kind === 'time' ? `Timepuls ${p.ms / 1000} s` : 'Combatpuls';
      expect(puls.startsWith(expected)).toBe(true);
    });
  }
});
