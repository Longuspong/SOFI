// Kleine DOM-Helfer (keine Bibliothek).
export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

type Attrs = Record<string, string | number | boolean | ((e: Event) => void) | undefined>;
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: (Node | string | null | false)[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (typeof v === 'function') el.addEventListener(k.replace(/^on/, ''), v);
    else if (k === 'class') el.className = String(v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
  for (const c of kids) if (c !== null && c !== false) el.append(c);
  return el;
}

const modal = () => $('modal');
export function openModal(...content: (Node | string)[]): void {
  const sheet = modal().querySelector('.sheet')!;
  sheet.replaceChildren(...content);
  delete modal().dataset.locked;
  modal().hidden = false;
}
/** Wie openModal, aber Tippen daneben schließt nicht (Schritte, die man nicht überspringen darf, z. B. Nickname). */
export function openLockedModal(...content: (Node | string)[]): void {
  openModal(...content);
  modal().dataset.locked = '1';
}
export function closeModal(): void {
  modal().hidden = true;
}

let toastTimer = 0;
export function toast(text: string): void {
  const t = $('toast');
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (t.hidden = true), 2200);
}
