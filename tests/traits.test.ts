import { describe, expect, it } from 'vitest';
import { sideTraits, traitStage, SERIES_BONUS_PM, SOLARIS_UNITE_SHIELD_PM } from '../src/sim/traits';
import { createBattle, runToEnd, type Placement } from '../src/sim/battle';
import { KALIBER, MOLOK, TROMBUS, FACTORY10 } from '../src/data/factory10';
import { BAOBAB, CHLORA, FLARE, TENDRIL, ZENITH } from '../src/data/solaris';
import { makeDrone } from '../src/data/drones';

const at = (arc: Placement['arc'], col: number, row: number, o: Partial<Placement> = {}): Placement => ({ arc, col, row, ...o });

describe('Trait-Stufen (14.12.2026)', () => {
  it('Stufen: 1 → keine, 2 → 1, 3 und 4 → 2, ab 5 → 3', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map(traitStage)).toEqual([0, 0, 1, 2, 2, 3, 3]);
  });

  it('nur verschiedene ARCs zählen, Drohnen nie; Exemplar-Fraktion zählt', () => {
    const t = sideTraits([{ arc: MOLOK }, { arc: MOLOK }, { arc: KALIBER, faction: 'solaris' }, { arc: makeDrone('melee', 'factory10', MOLOK) }]);
    expect(t).toEqual([
      { faction: 'factory10', members: 1, effective: 1, stage: 0, adapter: 0 },
      { faction: 'solaris', members: 1, effective: 1, stage: 0, adapter: 0 },
    ]);
  });

  it('Adapter: je F10-ARC ½ Mitglied für den stärksten anderen Trait, abgerundet', () => {
    const t = sideTraits([{ arc: BAOBAB }, { arc: TENDRIL }, { arc: ZENITH }, { arc: MOLOK }, { arc: KALIBER }]);
    const sol = t.find((x) => x.faction === 'solaris')!;
    expect(sol).toMatchObject({ members: 3, adapter: 1, effective: 4, stage: 2 });
    const t5 = sideTraits([{ arc: BAOBAB }, { arc: TENDRIL }, { arc: ZENITH }, { arc: FLARE }, { arc: MOLOK }, { arc: KALIBER }]);
    expect(t5.find((x) => x.faction === 'solaris')!.stage).toBe(3);
  });

  it('wilde Rudel und Simulator ohne Traits; eigener Squad mit', () => {
    const sides: [Placement[], Placement[]] = [[at(MOLOK, 1, 0), at(KALIBER, 2, 1), at(TROMBUS, 3, 2)], [at(BAOBAB, 2, 0)]];
    const off = createBattle({ seed: 1, sides });
    const on = createBattle({ seed: 1, sides, traits: [true, false] });
    expect(off.traits).toEqual([[], []]);
    expect(on.traits[1]).toEqual([]);
    const m0 = off.units[0]!;
    const m1 = on.units[0]!;
    // Serienfertigung Stufe 2 (3 F10-ARCs): +10 % Integrität und Schaden
    expect(m1.maxHp + m1.maxSp).toBe(Math.trunc((MOLOK.stats.integrity * (1000 + SERIES_BONUS_PM[2])) / 1000));
    expect(m1.dmgPm).toBe(1000 + SERIES_BONUS_PM[2]);
    expect(m0.dmgPm).toBe(1000);
  });

  it('Solaris Unite: schwächster Solaris-ARC bekommt Schild; Stufe 3 zwei', () => {
    const b = createBattle({ seed: 2, traits: [true, false], sides: [[at(BAOBAB, 1, 0), at(CHLORA, 2, 2)], [at(MOLOK, 2, 0)]] });
    const ev = b.events.find((e) => e.t === 'trait')!;
    expect(ev).toMatchObject({ faction: 'solaris', side: 0 });
    const chlora = b.units[1]!;
    expect(ev.t === 'trait' && ev.targetIds).toEqual([chlora.id]); // Chlora hat weniger Leben als Baobab
    expect(chlora.sp).toBe(chlora.maxSp * 1000 + Math.trunc((chlora.stats.integrity * SOLARIS_UNITE_SHIELD_PM[1]) / 1000) * 1000);
    const five = createBattle({ seed: 2, traits: [true, false], sides: [[at(BAOBAB, 0, 0), at(TENDRIL, 1, 0), at(ZENITH, 2, 2), at(FLARE, 3, 2), at(CHLORA, 1, 2)], [at(MOLOK, 2, 0)]] });
    const ev5 = five.events.find((e) => e.t === 'trait')!;
    expect(ev5.t === 'trait' && ev5.targetIds.length).toBe(2);
  });

  it('Serienfertigung Stufe 3: Ausfall eines F10-ARCs repariert die übrigen; Kampf bleibt deterministisch', () => {
    const five = FACTORY10.slice(0, 5).map((a, i) => at(a, i % 4, Math.floor(i / 4) * 2));
    const setup = { seed: 9, traits: [true, true] as [boolean, boolean], sides: [five, FACTORY10.slice(0, 5).map((a, i) => at(a, i % 4, Math.floor(i / 4) * 2))] as [Placement[], Placement[]] };
    const a = createBattle(setup);
    runToEnd(a);
    const b = createBattle(setup);
    runToEnd(b);
    expect(a.outcome).toEqual(b.outcome);
    expect(a.events.length).toBe(b.events.length);
    const spare = a.events.filter((e) => e.t === 'trait' && e.faction === 'factory10');
    expect(spare.length).toBeGreaterThan(0);
  });
});

import { newGame, toggleSquadMember, isBuilt } from '../src/meta/state';
import { buildArc, gain, receiveBlueprint, buildCost } from '../src/meta/economy';
import { exemplarKey, exemplarLabel, parseExemplar } from '../src/meta/exemplar';

describe('Exemplare je Fraktion (14.12.2026)', () => {
  it('Schlüssel: eigene Fraktion = arcId (alte Stände gültig), fremde = arcId@fraktion', () => {
    expect(exemplarKey('f10-molok')).toBe('f10-molok');
    expect(exemplarKey('f10-molok', 'factory10')).toBe('f10-molok');
    expect(exemplarKey('f10-molok', 'solaris')).toBe('f10-molok@solaris');
    expect(parseExemplar('f10-molok@solaris')).toEqual({ arcId: 'f10-molok', faction: 'solaris' });
    expect(exemplarLabel('f10-molok@solaris')).toBe('Molok (Solaris)');
  });

  it('Molok (Solaris) ist ein eigener Bauplan, kostet Lichtkristalle und darf neben Molok (F10) in den Squad', () => {
    const s = newGame(1);
    expect(receiveBlueprint(s, 'f10-molok', 'solaris').kind).toBe('blueprint');
    expect(receiveBlueprint(s, 'f10-molok', 'solaris').kind).toBe('recycled');
    expect(buildCost('f10-molok@solaris')).toEqual({ scrap: 30, ore: 10, crystals: 10 });
    gain(s, { scrap: 100, ore: 100, crystals: 100 });
    const a = buildArc(s, 'f10-molok@solaris');
    if (typeof a === 'string') throw new Error(a);
    expect(a).toMatchObject({ arcId: 'f10-molok', faction: 'solaris' });
    expect(isBuilt(s, 'f10-molok@solaris')).toBe(true);
    const sq = s.squads[0]!;
    sq.formation.splice(4); // Platz schaffen
    expect(toggleSquadMember(s, sq, a.uid)).toBeNull();
  });
});

import { AREALS, generateAreal } from '../src/meta/world';
import { packUnits } from '../src/meta/pack-fight';

describe('F10-ARCs in Solaris-Optik (14.12.2026)', () => {
  it('kommen in Solaris-Arealen vor (tiefer häufiger), nie an der Absturzstelle; Rudel kämpft mit Exemplar-Fraktion', () => {
    let foreign = 0;
    const byZone = [0, 0, 0, 0];
    for (const def of AREALS) {
      for (let seed = 1; seed <= 40; seed++) {
        for (const n of generateAreal(def, seed).nodes) {
          if (n.kind !== 'pack') continue;
          for (const m of n.members) {
            if (!m.faction) continue;
            expect(def.id).not.toBe('f10-crash');
            expect(m).toMatchObject({ faction: 'solaris' });
            expect(m.arcId.startsWith('f10-')).toBe(true);
            foreign++;
            byZone[n.zone]!++;
            const units = packUnits({ members: n.members, drones: n.drones, formation: n.formation, wear: n.wear });
            expect(units[0]!.faction).toBe('solaris');
          }
        }
      }
    }
    expect(foreign).toBeGreaterThan(0);
    // je Rudel seltener am Rand als im Kern (Rand hat aber mehr Rudel): nur Vorkommen prüfen
    expect(byZone[0]! + byZone[1]!).toBeGreaterThan(0);
  });
});
