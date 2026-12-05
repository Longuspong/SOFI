// Aufstellung als Hexraster (SVG): 3 Reihen, 7/6/7 Felder (3.3). Antippen: ARC wählen, dann Zielfeld.
import type { ArcClass } from '../sim/defs';

export interface CellUnit {
  key: string | number;
  col: number;
  row: number;
  label: string;
  cls: ArcClass;
}

const R = 26; // Hex-Radius in px
const W = Math.sqrt(3) * R;

export function cellCenter(col: number, row: number, flip: boolean): { x: number; y: number } {
  const x = W / 2 + 6 + col * W + (row % 2 === 1 ? W / 2 : 0);
  // Reihe 0 = vorn (zum Gegner): bei eigener Seite oben im Bild, beim Gegner (flip) unten
  const r = flip ? 2 - row : row;
  const y = R + 6 + r * R * 1.5;
  return { x, y };
}

const CLS_COLOR: Record<ArcClass, string> = { frontliner: '#e0a64a', dps: '#ff6b6b', support: '#6fd2a8', specialist: '#b28cff' };

export function formationSvg(
  units: CellUnit[],
  opts: { enemy?: boolean; selected?: string | number | null; onCell?: (col: number, row: number) => void } = {},
): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  const width = W * 7 + 12;
  const height = R * 2 + R * 3 + 12;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.classList.add('formation');
  const hex = (cx: number, cy: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      return `${(cx + R * Math.cos(a)).toFixed(1)},${(cy + R * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < (row % 2 ? 6 : 7); col++) {
      const c = cellCenter(col, row, !!opts.enemy);
      const poly = document.createElementNS(NS, 'polygon');
      poly.setAttribute('points', hex(c.x, c.y));
      poly.classList.add('cell');
      if (opts.enemy) poly.classList.add('enemy');
      const u = units.find((x) => x.col === col && x.row === row);
      if (u && opts.selected != null && u.key === opts.selected) poly.classList.add('pick');
      if (opts.onCell) poly.addEventListener('click', () => opts.onCell!(col, row));
      svg.append(poly);
      if (u) {
        const dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('cx', String(c.x));
        dot.setAttribute('cy', String(c.y));
        dot.setAttribute('r', String(R * 0.62));
        dot.setAttribute('fill', '#11151c');
        dot.setAttribute('stroke', CLS_COLOR[u.cls]);
        dot.setAttribute('stroke-width', '2.5');
        dot.style.pointerEvents = 'none';
        svg.append(dot);
        const t = document.createElementNS(NS, 'text');
        t.setAttribute('x', String(c.x));
        t.setAttribute('y', String(c.y));
        t.textContent = u.label;
        svg.append(t);
      }
    }
  }
  return svg;
}
