// Funkbox für Durchsagen und Sätze (Tutorial Schritt 4): unten eine Platte mit Sprecher und Text,
// der Text läuft Zeichen für Zeichen ein. Antippen (überall) zeigt erst den ganzen Satz, dann den nächsten.
// Solange die Box offen ist, ruht die Karte (terrainTick) und Tippen fliegt nicht.
import type { ScriptLine } from '../data/freighter-script';
import { h } from './dom';

/** Zeichen je Sekunde beim Einlaufen (PH). */
const CHARS_PER_S = 45;
const SPEAKERS: Record<ScriptLine['who'], string> = { freighter: 'Frachter · Bordcomputer', monarc: 'Monarc' };

/** Name des Monarc in der Funkbox (Nickname aus dem Tutorial); leer = „Monarc“. */
export function setMonarcName(name: string | undefined): void {
  SPEAKERS.monarc = name ? `${name} · Monarc` : 'Monarc';
}

let layer: HTMLElement | null = null;
let queue: { line: ScriptLine; done?: () => void }[] = [];
let shown = 0;
let timer = 0;
let full = '';
let textEl: HTMLElement;
let whoEl: HTMLElement;
let boxEl: HTMLElement;

function ensure(): void {
  if (layer) return;
  whoEl = h('div', { class: 'comm-who' });
  textEl = h('div', { class: 'comm-text' });
  boxEl = h('div', { class: 'comm-box' }, whoEl, textEl, h('div', { class: 'comm-next', 'aria-hidden': 'true' }, '▼'));
  layer = h('div', { id: 'comm', hidden: true, role: 'dialog', 'aria-live': 'polite' }, boxEl);
  layer.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    advance();
  });
  document.body.append(layer);
}

function show(line: ScriptLine): void {
  full = line.text;
  shown = 0;
  whoEl.textContent = SPEAKERS[line.who];
  boxEl.className = `comm-box who-${line.who}`;
  textEl.textContent = '';
  clearInterval(timer);
  timer = window.setInterval(() => {
    shown = Math.min(full.length, shown + 1);
    textEl.textContent = full.slice(0, shown);
    if (shown >= full.length) clearInterval(timer);
  }, 1000 / CHARS_PER_S);
}

function advance(): void {
  if (shown < full.length) {
    shown = full.length;
    textEl.textContent = full;
    clearInterval(timer);
    return;
  }
  const cur = queue.shift();
  if (queue.length) show(queue[0]!.line);
  else {
    layer!.hidden = true;
    clearInterval(timer);
  }
  cur?.done?.();
}

/** Sätze nacheinander zeigen; done kommt nach dem letzten (auch wenn schon andere in der Warteschlange stehen). */
export function say(lines: readonly ScriptLine[], done?: () => void): void {
  ensure();
  if (!lines.length) {
    done?.();
    return;
  }
  const wasEmpty = queue.length === 0;
  lines.forEach((line, i) => queue.push({ line, done: i === lines.length - 1 ? done : undefined }));
  if (wasEmpty) {
    layer!.hidden = false;
    show(queue[0]!.line);
  }
}

/** Ist gerade eine Funkbox offen? */
export const commOpen = (): boolean => !!layer && !layer.hidden;
