// Leitungs-Rätsel als 2D-Overlay (game-design 3.1, 15.12.2026). Darstellung wie im Prototyp
// (docs/prototypen/leitungsraetsel.html); Logik in src/meta/conduit.ts.
import {
  canRotate,
  CONDUIT_TILE,
  grow,
  placePiece,
  powered,
  rotateCell,
  rotMask,
  status,
  targetsOn,
  tickConduit,
  conduitTimeLeft,
  type ConduitCell,
  type ConduitGrid,
  type ConduitPuzzle,
} from '../meta/conduit';
import { h, openModal } from './dom';

const SVG = 'http://www.w3.org/2000/svg';
const CHAIN = ['#ff8a3d', '#4fd1ff', '#ff5fa2', '#c7f25a'];
const f = (v: number) => Math.round(v * 10) / 10;

/** Medium je Fraktion: Factory 10 Strom, Solaris Kühlflüssigkeit. */
export const CONDUIT_NAMES = {
  solaris: { med: 'Kühlflüssigkeit', src: 'Wurzel', tgt: 'Blüten', locks: 'Knospen' },
  factory10: { med: 'Strom', src: 'Generator', tgt: 'Verbraucher', locks: 'Schlösser' },
} as const;

const geo = (g: ConduitGrid) => {
  const hex = g.shape === 'hex';
  const t = hex ? CONDUIT_TILE.hex - 2 : CONDUIT_TILE.square / 2 - 3;
  const ed = hex ? (CONDUIT_TILE.hex * Math.sqrt(3)) / 2 : CONDUIT_TILE.square / 2;
  const ang = hex ? [0, 60, 120, 180, 240, 300] : [-90, 0, 90, 180];
  return { t, ed, ang, step: 360 / g.n };
};

function tile(g: ConduitGrid, t: number, cls: string): string {
  if (g.shape === 'square') return `<rect class="${cls}" x="${-t}" y="${-t}" width="${2 * t}" height="${2 * t}" rx="6"/>`;
  const p: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = ((60 * i - 30) * Math.PI) / 180;
    p.push(`${f(Math.cos(a) * t)},${f(Math.sin(a) * t)}`);
  }
  return `<polygon class="${cls}" points="${p.join(' ')}"/>`;
}

function pipes(g: ConduitGrid, m: number): string {
  const { ed, ang } = geo(g);
  const w = g.shape === 'square' ? 16 : 13;
  let a = '';
  let b = '';
  for (let d = 0; d < g.n; d++) {
    if (!((m >> d) & 1)) continue;
    const r = (ang[d]! * Math.PI) / 180;
    const x = f(Math.cos(r) * ed);
    const y = f(Math.sin(r) * ed);
    a += `<line class="cas" x1="0" y1="0" x2="${x}" y2="${y}" stroke-width="${w + 6}"/>`;
    b += `<line class="core" x1="0" y1="0" x2="${x}" y2="${y}" stroke-width="${w}"/><line class="fl" x1="0" y1="0" x2="${x}" y2="${y}" stroke-width="${f(w * 0.35)}"/>`;
  }
  return a + b + (m ? `<circle class="hub" r="${f(w * 0.72)}"/>` : '');
}

export interface ConduitOptions {
  title: string;
  sub: string;
  /** Text unter dem Brett (Regeln kurz). */
  hint?: string;
  /** Am Ende (gelöst, Zeit abgelaufen oder aufgegeben). */
  onEnd: (won: boolean) => void;
}

/** Rätsel im Modal öffnen. Das Modal bleibt offen; onEnd entscheidet, was danach kommt. */
export function openConduit(p: ConduitPuzzle, o: ConduitOptions): void {
  const g = p.grid;
  const { t, step } = geo(g);
  let sel: number | null = null;
  let over = false;
  const fresh = new Set<ConduitCell>(grow(p));

  const svg = document.createElementNS(SVG, 'svg');
  svg.classList.add('cd-board');
  const cl = [...g.cells.values()];
  const pad = t + 4;
  const xs = cl.map((c) => c.cx);
  const ys = cl.map((c) => c.cy);
  const x0 = Math.min(...xs) - pad;
  const y0 = Math.min(...ys) - pad;
  svg.setAttribute('viewBox', `${f(x0)} ${f(y0)} ${f(Math.max(...xs) + pad - x0)} ${f(Math.max(...ys) + pad - y0)}`);
  const clock = h('b', {});
  const mmss = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  const bar = h('i', {});
  const got = h('b', {});
  const tray = h('div', { class: 'cd-tray' });
  const fac = p.faction === 'solaris' ? 'sol' : 'f10';

  const cellSvg = (c: ConduitCell): string => {
    let inner = '';
    let cls: string = c.kind;
    if (c.kind === 'block') inner = tile(g, t, 'tl') + `<path class="ht" d="M${f(-t * 0.35)},${f(-t * 0.35)}L${f(t * 0.35)},${f(t * 0.35)}M${f(t * 0.35)},${f(-t * 0.35)}L${f(-t * 0.35)},${f(t * 0.35)}"/>`;
    else if (c.kind === 'src') inner = tile(g, t, 'tl') + pipes(g, c.sol) + `<circle class="srcdot" r="${f(t * 0.42)}"/>`;
    else if (c.seed && c.base === null) {
      // Samen: Form klein als Hinweis, der Stamm zeigt nach unten
      cls = 'seed';
      inner = tile(g, t - 2, 'tl') + `<g class="badge" transform="translate(0 ${f(-t * 0.12)}) scale(.42)">${pipes(g, rotMask(c.sol, 2 - c.par, g.n))}</g><ellipse class="seedk" cx="0" cy="${f(t * 0.5)}" rx="9" ry="6"/>`;
    } else if (c.kind === 'slot' && c.base === null) {
      cls += ' open' + (sel !== null ? ' target' : '');
      inner = tile(g, t - 2, 'tl') + '<path class="plus" d="M-9,0H9M0,-9V9"/>';
    } else {
      if (c.seed) cls = 'grown' + (fresh.has(c) ? ' new' : '');
      else if (c.kind === 'slot') cls += ' fill';
      const col = c.links ? CHAIN[c.chain! % CHAIN.length] : '';
      inner =
        tile(g, t, 'tl') +
        `<g class="rot" style="transform:rotate(${c.rot * step}deg)"><g class="gr">${pipes(g, c.base ?? 0)}${c.links ? `<circle class="gear" r="${f(t * 0.62)}" stroke="${col}"/>` : ''}</g></g>`;
      if (c.kind === 'tgt') inner += `<circle class="rcv" r="${f(t * 0.36)}"/>`;
    }
    return `<g class="cell ${cls}" data-k="${c.key}" transform="translate(${f(c.cx)} ${f(c.cy)})">${inner}</g>`;
  };
  const cogs = (): string => {
    let s = '';
    for (const ch of p.chains)
      for (let i = 0; i + 1 < ch.length; i++) {
        const a = ch[i]!;
        const b = ch[i + 1]!;
        s += `<circle class="cog" cx="${f((a.cx + b.cx) / 2)}" cy="${f((a.cy + b.cy) / 2)}" r="8" stroke="${CHAIN[a.chain! % CHAIN.length]}" pointer-events="none"/>`;
      }
    return s;
  };
  const drawTray = () => {
    tray.hidden = p.faction === 'solaris';
    const vb = g.shape === 'square' ? '-34 -34 68 68' : '-36 -36 72 72';
    tray.replaceChildren(
      h('span', {}, 'Ablage'),
      ...(p.tray.length
        ? p.tray.map((m, i) => {
            const b = h('button', { 'aria-pressed': String(sel === i), 'aria-label': `Stück ${i + 1}`, onclick: () => ((sel = sel === i ? null : i), draw()) });
            b.innerHTML = `<svg viewBox="${vb}"><g class="cell">${tile(g, t, 'tl')}${pipes(g, m)}</g></svg>`;
            return b;
          })
        : [h('em', {}, 'leer')]),
    );
  };
  const update = () => {
    const on = powered(p);
    svg.querySelectorAll<SVGGElement>('.cell').forEach((el) => el.classList.toggle('on', on.has(g.cells.get(el.dataset.k!)!)));
    const left = conduitTimeLeft(p);
    clock.textContent = mmss(left);
    bar.style.width = `${(100 * (p.timeS * 1000 - p.elapsedMs)) / (p.timeS * 1000)}%`;
    bar.classList.toggle('warn', left <= 20);
    got.textContent = `${targetsOn(p, on)}/${p.targets.length}`;
    const st = status(p);
    if (st !== 'playing' && !over) {
      over = true;
      // kurz zeigen, dass alles fließt bzw. die Zeit um ist
      window.setTimeout(() => o.onEnd(st === 'won'), st === 'won' ? 700 : 350);
    }
  };
  const draw = () => {
    svg.innerHTML = cl.map(cellSvg).join('') + cogs();
    fresh.clear();
    drawTray();
    update();
  };

  svg.addEventListener('click', (e) => {
    if (over) return;
    const el = (e.target as Element).closest<SVGGElement>('.cell');
    const c = el && g.cells.get(el.dataset.k!);
    if (!c) return;
    if (sel !== null && c.kind === 'slot' && !c.seed) {
      if (placePiece(p, sel, c)) {
        sel = null;
        draw();
      }
      return;
    }
    if (!canRotate(c)) return;
    const moved = rotateCell(p, c);
    for (const m of moved) {
      const r = svg.querySelector<SVGGElement>(`.cell[data-k="${m.key}"] .rot`);
      if (r) r.style.transform = `rotate(${m.rot * step}deg)`;
    }
    const grown = grow(p);
    if (grown.length || p.faction === 'solaris') {
      grown.forEach((x) => fresh.add(x));
      draw();
    } else update();
  });

  // Uhr: läuft über requestAnimationFrame; je Bild höchstens 250 ms, damit Zeit im Hintergrund nicht zählt
  let last = performance.now();
  const frame = (now: number) => {
    if (over) return;
    tickConduit(p, Math.min(250, now - last));
    last = now;
    update();
    if (!over) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  const giveUp = h('button', { onclick: () => !over && ((over = true), o.onEnd(false)) }, 'Aufgeben');
  openModal(
    h('div', { class: `conduit ${fac}` },
      h('div', { class: 'cd-head' }, h('h3', {}, o.title), h('span', {}, o.sub)),
      h('div', { class: 'cd-stats' }, h('span', {}, 'Zeit ', clock), h('span', {}, 'Ziele ', got)),
      h('div', { class: 'cd-bar' }, bar),
      svg as unknown as HTMLElement,
      tray,
      o.hint ? h('p', { class: 'muted cd-hint' }, o.hint) : null,
      h('div', { class: 'actions' }, giveUp),
    ),
  );
  draw();
}

/** Kurzregeln je Fraktion (unter dem Brett). */
export function conduitHint(p: ConduitPuzzle): string {
  return p.faction === 'solaris'
    ? 'Tippen dreht eine Kachel. Samen wachsen von selbst, sobald eine versorgte Leitung in sie zeigt; der Stamm zeigt zur Saft-Seite.'
    : 'Tippen dreht eine Kachel; farbig umrandete Kacheln hängen an einer Zahnrad-Kette und drehen ihre Partner mit. Stück aus der Ablage wählen, dann Lücke antippen.';
}
