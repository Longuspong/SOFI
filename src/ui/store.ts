// Spielstand im Browser (localStorage). Kein Backend.
// Ein Stand, der nicht gelesen werden kann, wird nie überschrieben, sondern vorher unter eigenem Schlüssel gesichert.
import { loadSave, newGame, SAVE_KEY, serialize, type GameState } from '../meta/state';

/** Hinweis für den Spieler nach dem Laden (z. B. gesicherter alter Stand), sonst null. */
export let loadNotice: string | null = null;

let state: GameState = load();

function freshSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
}

function load(): GameState {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(SAVE_KEY);
  } catch {
    return newGame(freshSeed()); // privater Modus o. Ä.
  }
  if (!raw) return newGame(freshSeed());
  const r = loadSave(raw);
  if (r.ok) return r.state;
  const key = `${SAVE_KEY}-backup-${new Date().toISOString().replace(/[:.]/g, '-')}`;
  try {
    localStorage.setItem(key, raw);
    loadNotice =
      r.reason === 'newer'
        ? 'Der Spielstand stammt aus einer neueren Version. Er wurde gesichert, hier startet ein neues Spiel.'
        : 'Der Spielstand konnte nicht gelesen werden. Er wurde gesichert, hier startet ein neues Spiel.';
  } catch {
    loadNotice = 'Der Spielstand konnte nicht gelesen und nicht gesichert werden.';
  }
  return newGame(freshSeed());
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
  state = newGame(freshSeed());
  save();
}
