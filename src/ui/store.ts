// Spielstand im Browser (localStorage). Kein Backend.
import { deserialize, newGame, SAVE_KEY, serialize, type GameState } from '../meta/state';

let state: GameState = load();

function load(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const s = raw ? deserialize(raw) : null;
    if (s) return s;
  } catch {
    /* privater Modus o. Ä. */
  }
  return newGame((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0);
}

export const game = (): GameState => state;

export function save(): void {
  try {
    localStorage.setItem(SAVE_KEY, serialize(state));
  } catch {
    /* Speichern nicht möglich: Spiel läuft trotzdem */
  }
}

export function resetGame(): void {
  state = newGame((Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0);
  save();
}
