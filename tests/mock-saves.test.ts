import { describe, expect, it } from 'vitest';
import { freshSave, outpostSave, OUTPOST_SAVE_NAME } from '../src/meta/mock-saves';
import { ACT1_EXPLORE, ACT1_STORY, arealById, arealOpen, freighterOpen, storyProgress } from '../src/meta/act';
import { ALL_ARCS } from '../src/data/index';
import { loadSave, serialize } from '../src/meta/state';
import { playTimeText } from '../src/ui/start-screen';

describe('Vorgefertigte Spielstände (Startbildschirm)', () => {
  it('Platz 1: frisch, Tutorial im Frachter, leerer Hangar', () => {
    const s = freshSave(3);
    expect(s.arcs).toHaveLength(0);
    expect(ACT1_STORY[storyProgress(s)]).toBe('freighter');
    expect(freighterOpen(s)).toBe(true);
  });

  it('Platz 3: Außenposten, jeder ARC einmal, Squad A je Rolle, Explorationen offen, Frachter erledigt', () => {
    const s = outpostSave(3);
    expect(ACT1_STORY[storyProgress(s)]).toBe('outpost');
    expect(s.nickname).toBe(OUTPOST_SAVE_NAME);
    expect(s.arcs.map((a) => a.arcId).sort()).toEqual(ALL_ARCS.map((a) => a.id).sort());
    expect(new Set(s.arcs.map((a) => a.arcId)).size).toBe(s.arcs.length);
    expect(s.squads[0]!.formation).toHaveLength(5);
    const inSquads = s.squads.flatMap((q) => q.formation.map((f) => f.uid));
    expect(new Set(inSquads).size).toBe(s.arcs.length); // alle ARCs genau einmal auf die drei Squads verteilt
    expect(freighterOpen(s)).toBe(false);
    expect(arealOpen(s, arealById(ACT1_EXPLORE.lichtung!))).toBe(true);
    const r = loadSave(serialize(s));
    expect(r.ok).toBe(true);
  });

  it('Spielzeit lesbar', () => {
    expect(playTimeText(0)).toBe('0 min');
    expect(playTimeText(47 * 60000 + 5000)).toBe('47 min');
    expect(playTimeText(125 * 60000)).toBe('2 h 05 min');
  });
});
