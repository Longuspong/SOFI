import { describe, expect, it } from 'vitest';
import { ACT1_EXPLORE, ACT1_STORY, arealById, arealOpen, OUTPOST, storyProgress } from '../src/meta/act';
import { newGame } from '../src/meta/state';
import { AREALS, arealPool } from '../src/meta/world';
import { STORY_NODES } from '../src/render/storymap/storymap.js';
import { arcById } from '../src/data/index';

describe('Akt-Karte Solaria', () => {
  it('Story-Knoten und Exploration-Zugänge passen zur Karte und zu den Arealen', () => {
    expect(STORY_NODES.map((n) => n.id)).toEqual([...ACT1_STORY]);
    for (const id of Object.values(ACT1_EXPLORE)) expect(AREALS.some((a) => a.id === id)).toBe(true);
    expect(ACT1_STORY[OUTPOST]).toBe('outpost');
    // ältere Spielstände ohne Story-Stand: Außenposten erreicht (freier Flug wie bisher)
    expect(storyProgress(newGame(1))).toBe(OUTPOST);
  });
  it('Neues Spiel mit Tutorial: Hangar leer, Story beim Frachter, alle Explorationen zu', () => {
    const s = newGame(1, { tutorial: true });
    expect(s.arcs).toEqual([]);
    expect(s.squads.every((q) => q.formation.length === 0)).toBe(true);
    expect(ACT1_STORY[storyProgress(s)]).toBe('freighter');
    for (const id of Object.values(ACT1_EXPLORE)) expect(arealOpen(s, arealById(id))).toBe(false);
  });
  it('Freischaltung: Absturzstelle ab dem Außenposten, Solaris-Areale nacheinander', () => {
    const s = newGame(1);
    expect(arealOpen(s, arealById('f10-crash'))).toBe(true);
    expect(arealOpen(s, arealById('sol-1'))).toBe(true);
    expect(arealOpen(s, arealById('sol-2'))).toBe(false);
    s.unlocked.solaris = 2;
    expect(arealOpen(s, arealById('sol-2'))).toBe(true);
  });
  it('Absturzstelle: hauptsächlich Factory-10-ARCs, alle F10-ARCs inkl. Rotor', () => {
    const pool = arealPool(arealById('f10-crash'));
    for (const id of ['f10-molok', 'f10-kingx', 'f10-kaliber', 'f10-hysterio', 'f10-trombus', 'f10-rotor', 'f10-saboto']) expect(pool).toContain(id);
    const f10 = pool.filter((id) => arcById(id).faction === 'factory10').length;
    expect(f10).toBeGreaterThan(pool.length / 2);
  });
});
