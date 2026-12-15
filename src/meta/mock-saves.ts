// Vorgefertigte Spielstände für den Startbildschirm (Nutzer 15.12.2026): Platz 1 frisch (Tutorial), Platz 3 beim
// Außenposten mit jedem ARC einmal. Zum Testen; „Zurücksetzen“ stellt sie wieder her. Reine Spiellogik.
import { ALL_ARCS } from '../data/index';
import { OUTPOST } from './act';
import { autoSlots, HANGAR, newGame, SQUAD_SLOTS, type GameState } from './state';

/** Platz 1: frisches Spiel, beginnt im Frachter (Tutorial). */
export function freshSave(seed: number): GameState {
  return newGame(seed, { tutorial: true });
}

/** Nickname des Test-Spielstands beim Außenposten (PH). */
export const OUTPOST_SAVE_NAME = 'Testpilot';

/**
 * Platz 3: beim Außenposten (Tutorial durch, freier Flug, Fangen offen), jeder ARC von Akt 1 einmal im Hangar
 * (eigene Fraktion). Squad A = je Rolle ein ARC (Frontliner, DPS, Support zuerst), aufgefüllt bis zu den Hangar-Plätzen;
 * Squad B/C = die übrigen ARCs.
 */
export function outpostSave(seed: number): GameState {
  const s = newGame(seed, { tutorial: true });
  s.story = OUTPOST;
  s.tutorialDone = true;
  s.nickname = OUTPOST_SAVE_NAME;
  for (const a of ALL_ARCS) s.arcs.push({ uid: s.nextUid++, arcId: a.id });
  const order = ['f10-molok', 'f10-kaliber', 'f10-trombus', 'sol-baobab', 'sol-zenith'];
  const uidOf = (id: string) => s.arcs.find((a) => a.arcId === id)!.uid;
  const first = order.map(uidOf);
  const rest = s.arcs.map((a) => a.uid).filter((u) => !first.includes(u));
  const groups = [first, rest.slice(0, HANGAR), rest.slice(HANGAR, HANGAR * 2)];
  for (let i = 0; i < SQUAD_SLOTS; i++) s.squads[i]!.formation = autoSlots(s, groups[i] ?? []);
  return s;
}
