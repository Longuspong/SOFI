// Startbildschirm (Nutzer 15.12.2026): drei Spielstände zur Wahl. Je Platz: Name des Monarc, aktueller Squad als
// Porträts, gesamte Spielzeit, neuester Story-Knoten. Platz 1 und 3 sind vorgefertigt (frisch / Außenposten).
import { ACT1_STORY, storyProgress } from '../meta/act';
import { tutorialTeam } from '../meta/freighter-fight';
import { ownedArc, type GameState } from '../meta/state';
import { FREIGHTER } from '../meta/world';
import { arcById } from '../data/index';
import { arcPortrait } from '../render/arc-portrait';
import { STORY_NODES } from '../render/storymap/storymap.js';
import { closeModal, h, openModal } from './dom';
import { lastSlot, previewSlot, resetSlot, SLOT_COUNT, type SlotKind, type SlotPreview } from './store';

const KIND_LABEL: Record<SlotKind, string> = { fresh: 'Frisch · Test', own: 'Eigener Spielstand', outpost: 'Außenposten · Test' };

let root: HTMLElement | null = null;
let onPick: (slot: number) => void = () => {};

/** Spielzeit lesbar: „0 min“, „47 min“, „2 h 05 min“. */
export function playTimeText(ms: number): string {
  const min = Math.floor(ms / 60000);
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`;
}

/** Aktueller Squad als ARC-IDs (im Tutorial vor dem Absturz: das übernommene Tutorial-Team). */
export function squadArcs(s: GameState): string[] {
  const sq = s.squads[s.activeSquad];
  const own = (sq?.formation ?? []).map((f) => ownedArc(s, f.uid)?.arcId).filter((id): id is string => !!id).slice(0, s.hangar);
  if (own.length || s.tutorialDone) return own;
  return tutorialTeam(s.areals[FREIGHTER.id]?.picks ?? {}).map((t) => t.arcId);
}

/** Neuester Story-Knoten (Name wie auf der Akt-Karte). */
export function storyName(s: GameState): string {
  const id = ACT1_STORY[storyProgress(s)];
  return STORY_NODES.find((n) => n.id === id)?.name ?? id ?? '–';
}

function portrait(arcId: string): Node {
  const pic = arcPortrait(arcId, 52, 52);
  const name = arcById(arcId).name;
  return h('span', { class: 'slot-pic', title: name, 'aria-label': name }, pic ?? h('b', {}, name.slice(0, 2)));
}

function slotCard(i: number, p: SlotPreview, last: boolean): HTMLElement {
  const s = p.state;
  const head = h('div', { class: 'slot-head' }, h('span', { class: 'slot-no' }, `Spielstand ${i + 1}`), h('span', { class: 'slot-kind' }, KIND_LABEL[p.kind]), last ? h('span', { class: 'slot-last' }, 'zuletzt') : null);
  let body: Node[];
  if (p.broken) body = [h('p', { class: 'muted' }, p.broken === 'newer' ? 'Stammt aus einer neueren Version.' : 'Nicht lesbar – wird beim Öffnen gesichert, dann startet ein neues Spiel.')];
  else if (!s) body = [h('div', { class: 'slot-name' }, 'Leer'), h('p', { class: 'muted' }, 'Neues Spiel – beginnt mit dem Tutorial im Frachter.')];
  else {
    const arcs = squadArcs(s);
    body = [
      h('div', { class: 'slot-name' }, s.nickname ?? 'Noch ohne Namen'),
      h('div', { class: 'slot-squad' }, ...(arcs.length ? arcs.map(portrait) : [h('span', { class: 'muted' }, 'Noch keine ARCs')])),
      h('div', { class: 'slot-meta' }, h('span', {}, `Story: ${storyName(s)}`), h('span', {}, `Spielzeit ${playTimeText(s.playMs ?? 0)}`)),
    ];
  }
  const play = h('button', { class: 'primary', onclick: () => pick(i) }, !s ? 'Neues Spiel' : (s.playMs ?? 0) > 0 ? 'Fortsetzen' : 'Spielen');
  const reset = h('button', { class: 'small', onclick: () => confirmReset(i, p.kind) }, p.kind === 'own' ? 'Löschen' : 'Zurücksetzen');
  return h('div', { class: `card slot${last ? ' last' : ''}` }, head, ...body, h('div', { class: 'slot-actions' }, p.kind === 'own' && !s && !p.broken ? null : reset, play));
}

function confirmReset(i: number, kind: SlotKind): void {
  openModal(
    h('h3', {}, kind === 'own' ? `Spielstand ${i + 1} löschen?` : `Spielstand ${i + 1} zurücksetzen?`),
    h('p', {}, kind === 'own' ? 'Der Spielstand geht verloren; danach ist der Platz leer.' : `Der Platz bekommt wieder seinen Ausgangsstand (${KIND_LABEL[kind]}). Fortschritte darin gehen verloren.`),
    h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Abbrechen'), h('button', { class: 'primary', onclick: () => (closeModal(), resetSlot(i), draw()) }, kind === 'own' ? 'Löschen' : 'Zurücksetzen')),
  );
}

function pick(i: number): void {
  root?.remove();
  root = null;
  onPick(i);
}

function draw(): void {
  if (!root) return;
  const last = lastSlot();
  const list = root.querySelector('.slots')!;
  list.replaceChildren(...Array.from({ length: SLOT_COUNT }, (_, i) => slotCard(i, previewSlot(i), i === last)));
}

/** Startbildschirm zeigen; nach der Wahl ruft er pick(slot) auf und verschwindet. */
export function openStart(pickSlot: (slot: number) => void): void {
  onPick = pickSlot;
  root = h('section', { id: 'start', class: 'mode' },
    h('header', { class: 'start-head' }, h('h1', {}, 'xARC'), h('p', { class: 'muted' }, 'Spielstand wählen')),
    h('div', { class: 'slots' }),
  );
  document.body.append(root);
  draw();
}
