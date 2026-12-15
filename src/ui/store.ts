// Spielstände im Browser (localStorage). Kein Backend.
// Drei Speicherplätze (Startbildschirm, Nutzer 15.12.2026): Platz 1 frisch (Test), Platz 2 der bisherige Spielstand
// (gleicher Schlüssel wie früher, wird also übernommen), Platz 3 beim Außenposten mit jedem ARC (Test).
// Ein Stand, der nicht gelesen werden kann, wird nie überschrieben, sondern vorher unter eigenem Schlüssel gesichert.
import { loadSave, newGame, SAVE_KEY, serialize, type GameState } from '../meta/state';
import { freshSave, outpostSave } from '../meta/mock-saves';

/** Hinweis für den Spieler nach dem Laden (z. B. gesicherter alter Stand), sonst null. */
export let loadNotice: string | null = null;

export const SLOT_COUNT = 3;
/** Schlüssel je Platz; Platz 2 (Index 1) ist der bisherige Spielstand. */
const SLOT_KEYS = [`${SAVE_KEY}-slot1`, SAVE_KEY, `${SAVE_KEY}-slot3`];
const LAST_SLOT_KEY = 'arc-autobattler-last-slot';
/** Art des Platzes: frisch und Außenposten sind vorgefertigt (Zurücksetzen stellt sie wieder her). */
export type SlotKind = 'fresh' | 'own' | 'outpost';
export const SLOT_KINDS: SlotKind[] = ['fresh', 'own', 'outpost'];

/** Gewählter Platz; vorher wird nichts gespeichert. */
let slot: number | null = null;
let state: GameState = newGame(1, { tutorial: true }); // Platzhalter bis zur Wahl auf dem Startbildschirm

function freshSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0x7fffffff)) >>> 0;
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // privater Modus o. Ä.
  }
}
function write(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Vorgefertigter Stand eines Platzes (null = eigener Platz ohne Vorlage). */
function mockFor(i: number): GameState | null {
  const k = SLOT_KINDS[i];
  if (k === 'fresh') return freshSave(freshSeed());
  if (k === 'outpost') return outpostSave(freshSeed());
  return null;
}

/** Fehlende vorgefertigte Plätze anlegen (beim ersten Start). */
export function ensureSlots(): void {
  for (let i = 0; i < SLOT_COUNT; i++) {
    if (read(SLOT_KEYS[i]!) !== null) continue;
    const m = mockFor(i);
    if (m) write(SLOT_KEYS[i]!, serialize(m));
  }
}

export type SlotPreview = { kind: SlotKind; state: GameState | null; broken: 'newer' | 'unreadable' | null };

/** Inhalt eines Platzes für den Startbildschirm (ohne ihn zu laden). */
export function previewSlot(i: number): SlotPreview {
  const raw = read(SLOT_KEYS[i]!);
  if (!raw) return { kind: SLOT_KINDS[i]!, state: null, broken: null };
  const r = loadSave(raw);
  return r.ok ? { kind: SLOT_KINDS[i]!, state: r.state, broken: null } : { kind: SLOT_KINDS[i]!, state: null, broken: r.reason };
}

/** Zuletzt gespielter Platz (für die Hervorhebung), sonst null. */
export function lastSlot(): number | null {
  const v = Number(read(LAST_SLOT_KEY));
  return Number.isInteger(v) && v >= 0 && v < SLOT_COUNT && read(LAST_SLOT_KEY) !== null ? v : null;
}

/** Platz wählen und laden; leerer Platz = neues Spiel mit Tutorial. */
export function chooseSlot(i: number): void {
  slot = i;
  write(LAST_SLOT_KEY, String(i));
  loadNotice = null;
  const raw = read(SLOT_KEYS[i]!);
  if (!raw) {
    state = mockFor(i) ?? newGame(freshSeed(), { tutorial: true });
    save();
    return;
  }
  const r = loadSave(raw);
  if (r.ok) {
    state = r.state;
    return;
  }
  const key = `${SLOT_KEYS[i]}-backup-${new Date().toISOString().replace(/[:.]/g, '-')}`;
  loadNotice = write(key, raw)
    ? r.reason === 'newer'
      ? 'Der Spielstand stammt aus einer neueren Version. Er wurde gesichert, hier startet ein neues Spiel.'
      : 'Der Spielstand konnte nicht gelesen werden. Er wurde gesichert, hier startet ein neues Spiel.'
    : 'Der Spielstand konnte nicht gelesen und nicht gesichert werden.';
  state = newGame(freshSeed(), { tutorial: true });
  save();
}

/**
 * Platz zurücksetzen (Startbildschirm): vorgefertigte Plätze bekommen ihre Vorlage neu, der eigene Platz wird geleert
 * (danach beginnt er mit einem neuen Spiel).
 */
export function resetSlot(i: number): void {
  const m = mockFor(i);
  try {
    if (m) localStorage.setItem(SLOT_KEYS[i]!, serialize(m));
    else localStorage.removeItem(SLOT_KEYS[i]!);
  } catch {
    /* nicht möglich: bleibt wie er ist */
  }
}

export const game = (): GameState => state;
export const currentSlot = (): number | null => slot;

export function save(): void {
  if (slot === null) return; // noch kein Platz gewählt
  write(SLOT_KEYS[slot]!, serialize(state));
}

/** Neues Spiel im aktuellen Platz: mit Tutorial (Frachter) oder ohne (Testaufstellung im freien Flug). */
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
