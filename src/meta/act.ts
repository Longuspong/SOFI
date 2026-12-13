// Akt-Karte (story.md 7b): eine Karte je Planet bzw. Akt mit Story-Knoten, Orten und Exploration-Zugängen.
// Hier nur die Spiellogik (welcher Zugang führt in welches Areal, was ist offen); die Lage der Knoten
// und das Bild baut src/render/storymap/storymap.js.
import type { GameState } from './state';
import { AREALS, arealsOf, type ArealDef } from './world';

/** Story-Knoten Akt 1 in Reihenfolge (Index = Fortschritt). Gleiche IDs wie in storymap.js. */
export const ACT1_STORY = ['freighter', 'crash', 'outpost', 'alpha7', 'road', 'hegra', 'lab', 'radar', 'trail', 'cave'] as const;
export type StoryNodeId = (typeof ACT1_STORY)[number];

/**
 * Stand der Story im Spiel [PH, 13.12.2026]: Die Story-Missionen gibt es noch nicht. Das Spiel spielt im freien Flug
 * nach dem Außenposten (Schiff repariert, Fangen frei), deshalb gilt der Außenposten als erreicht.
 */
export const STORY_PROGRESS: number = ACT1_STORY.indexOf('outpost');

/** Exploration-Zugänge der Akt-Karte Solaria → Areal-ID. */
export const ACT1_EXPLORE: Record<string, string> = {
  absturzstelle: 'f10-crash',
  lichtung: 'sol-1',
  wurzelhain: 'sol-2',
  sonnenfeld: 'sol-3',
};

export const arealById = (id: string): ArealDef => {
  const a = AREALS.find((x) => x.id === id);
  if (!a) throw new Error(`Unbekanntes Areal ${id}`);
  return a;
};

/** Ist ein Areal offen? Exploration öffnet ab dem Außenposten; Ketten-Areale zusätzlich nach dem vorherigen Kern. */
export function arealOpen(s: GameState, def: ArealDef): boolean {
  if (STORY_PROGRESS < ACT1_STORY.indexOf('outpost')) return false;
  if (def.unlock === 'outpost') return true;
  const i = arealsOf(def.faction).filter((a) => a.unlock === 'chain').indexOf(def);
  return i < (s.unlocked[def.faction] ?? 0);
}

/** Warum ein Areal noch zu ist (Text für die Karte). */
export function lockedReason(def: ArealDef): string {
  if (def.unlock === 'outpost') return 'öffnet nach dem Außenposten';
  return 'gesperrt – Kern des vorherigen Areals befreien';
}
