// Akt-Karte Solaria (story.md 7b): Story-Knoten von unten (Absturz) nach oben (Höhle), Exploration-Zugänge seitlich.
// Exploration führt in die Insel-Areale; Story-Missionen gibt es noch nicht (Stand siehe STORY_PROGRESS).
import { ACT1_EXPLORE, ACT1_STORY, arealById, arealOpen, STORY_PROGRESS } from '../meta/act';
import { ActMapView, type ActPick } from '../render/actmap-view';
import { STORY_NODES, type ExploreState } from '../render/storymap/storymap.js';
import { $, closeModal, h, openModal } from './dom';
import { arealCard, hooks, resourceBar } from './menus';
import { FREIGHTER } from '../meta/world';
import { game } from './store';

let view: ActMapView | null = null;
let active = false;
let onBack: () => void = () => {};

function exploreState(): ExploreState {
  const s = game();
  const out: ExploreState = {};
  for (const [key, id] of Object.entries(ACT1_EXPLORE)) {
    const def = arealById(id);
    out[key] = !arealOpen(s, def) ? 'locked' : s.areals[id]?.freed ? 'freed' : 'open';
  }
  return out;
}

export function initActMap(back: () => void): void {
  onBack = back;
  $('a-back').addEventListener('click', () => {
    closeActMap();
    onBack();
  });
  $('a-list').addEventListener('click', () => showList());
}

export function openActMap(): void {
  const s = game();
  if (!view) {
    view = new ActMapView($<HTMLCanvasElement>('actmap-view'), STORY_PROGRESS, exploreState());
    view.onPick = (p) => showNode(p);
    $('actmap-view').addEventListener('pointerdown', () => ($('a-hint').hidden = true), { once: true });
    view.focus({ kind: 'story', id: ACT1_STORY[STORY_PROGRESS]! });
  } else view.setState(STORY_PROGRESS, exploreState());
  // Läuft ein Einsatz, steht die Karte auf seinem Zugang
  const running = Object.entries(ACT1_EXPLORE).find(([, id]) => id === s.mission?.arealId);
  if (running) view.focus({ kind: 'explore', key: running[0] });
  $('a-title').textContent = 'Solaria · Akt 1';
  $('a-res').replaceChildren(resourceBar(s));
  $('actmap').hidden = false;
  active = true;
}

export function closeActMap(): void {
  active = false;
  $('actmap').hidden = true;
}

/** Alle Exploration-Areale als Liste (auch ohne die Karte zu treffen). */
function showList(): void {
  const s = game();
  openModal(
    h('h3', {}, 'Exploration · Solaria'),
    h('div', { class: 'list' }, ...Object.values(ACT1_EXPLORE).map((id) => arealCard(s, arealById(id), showList))),
    h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Zurück')),
  );
}

function showNode(p: ActPick): void {
  const s = game();
  if (p.kind === 'explore') {
    const def = arealById(ACT1_EXPLORE[p.key]!);
    const refresh = () => showNode(p);
    openModal(
      h('h3', {}, `Exploration · ${def.name}`),
      h('p', { class: 'muted' }, def.id === 'f10-crash' ? 'Hier laufen die übrigen Factory-10-ARCs des Frachters als wilde Rudel herum.' : 'Wilde Solaris-Rudel streifen durch das Areal.'),
      h('div', { class: 'list' }, arealCard(s, def, refresh)),
      h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Zurück')),
    );
    return;
  }
  const n = STORY_NODES.find((x) => x.id === p.id)!;
  const i = ACT1_STORY.indexOf(p.id as (typeof ACT1_STORY)[number]);
  const state = i < STORY_PROGRESS ? 'erledigt' : i === STORY_PROGRESS ? 'aktueller Ort' : 'noch nicht erreicht';
  openModal(
    h('h3', {}, `${n.n ? `${n.n}. ` : ''}${n.name}`),
    h('p', { class: 'muted' }, `${n.kind === 'story' ? 'Story-Mission' : 'Ort ohne Kampf'} · ${state}`),
    h('p', {}, n.text),
    h('p', { class: 'muted' }, p.id === 'freighter'
      ? `Tutorial im Aufbau: Der Frachter ist als Karte begehbar (Stationen, Sperren, Kernsektor), Übernehmen und Kämpfe folgen Schritt für Schritt. Vorerst mit deinem jetzigen Aufgebot.${s.mission && s.mission.arealId !== FREIGHTER.id ? ' Ein laufender Einsatz endet dabei.' : ''}`
      : 'Story-Missionen sind noch nicht im Spiel; das Spiel beginnt vorerst nach dem Außenposten (freier Flug, Fangen).'),
    h('div', { class: 'actions' },
      h('button', { onclick: closeModal }, 'Zurück'),
      p.id === 'freighter' ? h('button', { class: 'primary', onclick: () => (closeModal(), hooks.enterAreal(FREIGHTER)) }, s.mission?.arealId === FREIGHTER.id ? 'Fortsetzen' : 'Frachter betreten') : null),
  );
}

export function actMapTick(_now: number, dt: number): void {
  if (active && view) view.render(dt);
}

export function actMapActive(): boolean {
  return active;
}
