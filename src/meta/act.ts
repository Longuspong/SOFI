// Akt-Karte (story.md 7b): eine Karte je Planet bzw. Akt mit Story-Knoten, Orten und Exploration-Zugängen.
// Hier nur die Spiellogik (welcher Zugang führt in welches Areal, was ist offen); die Lage der Knoten
// und das Bild baut src/render/storymap/storymap.js.
import type { GameState } from './state';
import { AREALS, arealsOf, type ArealDef } from './world';

/** Story-Knoten Akt 1 in Reihenfolge (Index = Fortschritt). Gleiche IDs wie in storymap.js. */
export const ACT1_STORY = ['freighter', 'crash', 'outpost', 'alpha7', 'road', 'hegra', 'lab', 'radar', 'trail', 'cave'] as const;
export type StoryNodeId = (typeof ACT1_STORY)[number];

/** Index des Außenpostens: ab hier sind die Exploration-Zugänge offen und das Fangen frei. */
export const OUTPOST = ACT1_STORY.indexOf('outpost');

/**
 * Stand der Story im Spiel (15.12.2026): aus dem Spielstand (GameState.story). Ältere Stände ohne Feld gelten als
 * „Außenposten erreicht“ (freier Flug wie bisher). Story-Missionen nach dem Frachter gibt es noch nicht: nach dem
 * Absturz springt der Stand auf den Außenposten [PH, bis Absturzstelle und Außenposten als Missionen im Spiel sind].
 */
export function storyProgress(s: GameState): number {
  return s.story ?? OUTPOST;
}

/** Ist der Frachter (Tutorial) noch spielbar? Einmalig: nach dem Absturz nicht mehr (story.md 7b). */
export function freighterOpen(s: GameState): boolean {
  return !s.tutorialDone;
}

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
  if (storyProgress(s) < OUTPOST) return false;
  if (def.unlock === 'outpost') return true;
  const i = arealsOf(def.faction).filter((a) => a.unlock === 'chain').indexOf(def);
  return i < (s.unlocked[def.faction] ?? 0);
}

/** Warum ein Areal noch zu ist (Text für die Karte). */
export function lockedReason(def: ArealDef): string {
  if (def.unlock === 'outpost') return 'öffnet nach dem Außenposten';
  return 'gesperrt – Kern des vorherigen Areals befreien';
}
