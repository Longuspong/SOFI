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
    return newGame(freshSeed(), { tutorial: true }); // privater Modus o. Ä.
  }
  if (!raw) return newGame(freshSeed(), { tutorial: true });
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
  return newGame(freshSeed(), { tutorial: true });
}

export const game = (): GameState => state;

export function save(): void {
  try {
    localStorage.setItem(SAVE_KEY, serialize(state));
  } catch {
    /* Speichern nicht möglich: Spiel läuft trotzdem */
  }
}

/** Neues Spiel: mit Tutorial (Frachter) oder ohne (Testaufstellung im freien Flug). */
export function resetGame(tutorial = true): void {
  state = newGame(freshSeed(), { tutorial });
  save();
}

/** Spielstand als Datei herunterladen (Backup, Gerätewechsel). */
export function exportSave(): void {
  save();
  const blob = new Blob([serialize(state)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `xarc-spielstand-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Prüft eine Spielstand-Datei. Ersetzt den laufenden Stand nur bei Erfolg (dann gespeichert). */
export function importSave(text: string): string | null {
  const r = loadSave(text);
  if (!r.ok) return r.reason === 'newer' ? 'Die Datei stammt aus einer neueren Version des Spiels.' : 'Die Datei ist kein lesbarer Spielstand.';
  state = r.state;
  save();
  return null;
}
