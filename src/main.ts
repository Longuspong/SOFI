// Kampf-Prototyp: Aufstellung per Ziehen und Ablegen, dann Simulation im festen Takt, Darstellung interpoliert.
import { canRebond, createBattle, hexToPos, step, TICK_MS, triggerRebond, type Battle, type Placement } from './sim/battle';
import type { Battleframe } from './sim/defs';
import { autoFormation } from './sim/formation';
import { squadOf, type SquadName } from './data/squads';
import { ArenaView } from './render/arena-view';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>('view');
const view = new ArenaView(canvas);
const clock = $('clock');
const result = $('result');
const framesSel = $<HTMLSelectElement>('frames');
const matchSel = $<HTMLSelectElement>('matchup');
const rebondBtn = $<HTMLButtonElement>('rebond');
const startBtn = $<HTMLButtonElement>('start');
const autoBtn = $<HTMLButtonElement>('auto');

let mode: 'deploy' | 'fight' = 'deploy';
let mine: Placement[] = [];
let theirs: Placement[] = [];
let seed = Date.now() >>> 0;
let battle: Battle;
let speed = 1;
let acc = 0;
let last = performance.now();

const CELLS: { col: number; row: number }[] = [];
for (let row = 0; row < 3; row++) for (let col = 0; col < (row % 2 ? 6 : 7); col++) CELLS.push({ col, row });

function rebuild(): void {
  // Gegner gilt im Prototyp als wildes Rudel (Aufstellung sichtbar, Rebond möglich)
  battle = createBattle({ seed, wild: true, sides: [mine, theirs] });
  view.setBattle(battle);
}

function newMatch(): void {
  const [f0, f1] = framesSel.value.split('-') as [Battleframe, Battleframe];
  const [s0, s1] = matchSel.value.split('-') as [SquadName, SquadName];
  mine = squadOf(s0, f0);
  theirs = squadOf(s1, f1);
  seed = Date.now() >>> 0;
  enterDeploy();
}

function enterDeploy(): void {
  mode = 'deploy';
  result.textContent = 'Aufstellung: ARCs ziehen';
  view.setDeployGrid(true);
  rebuild();
}

function startFight(): void {
  if (mode !== 'deploy') return;
  rebuild(); // frischer Kampf mit der aktuellen Aufstellung
  mode = 'fight';
  acc = 0;
  result.textContent = '';
  view.setDeployGrid(false);
}

// ---------- Ziehen und Ablegen ----------
let dragIdx = -1;
canvas.addEventListener('pointerdown', (e) => {
  if (mode !== 'deploy') return;
  const p = view.pickGround(e.clientX, e.clientY);
  if (!p) return;
  let best = -1;
  let bestD = 700; // Greifradius in Milli-Feldern
  battle.units.forEach((u, i) => {
    if (u.side !== 0) return;
    const d = Math.hypot(u.x - p.x, u.y - p.y);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  if (best < 0) return;
  dragIdx = best;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (dragIdx < 0) return;
  const p = view.pickGround(e.clientX, e.clientY);
  if (!p) return;
  const u = battle.units[dragIdx]!;
  u.x = p.x;
  u.y = Math.min(p.y, 3600);
  view.syncPositions();
});
canvas.addEventListener('pointerup', () => {
  if (dragIdx < 0) return;
  const u = battle.units[dragIdx]!;
  let cell = CELLS[0]!;
  let bestD = Infinity;
  for (const c of CELLS) {
    const pos = hexToPos(0, c.col, c.row);
    const d = Math.hypot(pos.x - u.x, pos.y - u.y);
    if (d < bestD) {
      bestD = d;
      cell = c;
    }
  }
  // Einheiten-Index = Index in "mine" (Seite 0 kommt zuerst); belegtes Feld → tauschen
  const moving = mine[dragIdx]!;
  const other = mine.find((m) => m !== moving && m.col === cell.col && m.row === cell.row);
  if (other) {
    other.col = moving.col;
    other.row = moving.row;
  }
  moving.col = cell.col;
  moving.row = cell.row;
  dragIdx = -1;
  rebuild();
});

// ---------- Bedienung ----------
startBtn.addEventListener('click', startFight);
autoBtn.addEventListener('click', () => {
  if (mode !== 'deploy') return;
  mine = autoFormation(mine.map(({ arc, frame }) => ({ arc, frame })));
  rebuild();
});
$('restart').addEventListener('click', newMatch);
framesSel.addEventListener('change', newMatch);
matchSel.addEventListener('change', newMatch);
rebondBtn.addEventListener('click', () => triggerRebond(battle));
$('speed').addEventListener('click', (e) => {
  speed = speed === 1 ? 2 : 1;
  (e.currentTarget as HTMLButtonElement).textContent = `${speed}×`;
});

function frame(now: number): void {
  const dt = Math.min(250, now - last);
  last = now;
  if (mode === 'fight') {
    acc += dt * speed;
    while (acc >= TICK_MS && !battle.outcome) {
      view.beforeStep();
      step(battle);
      acc -= TICK_MS;
    }
    if (battle.outcome) {
      acc = TICK_MS;
      const off = battle.units.filter((u) => u.shutDown).length;
      result.textContent = (battle.outcome === 'victory' ? 'Sieg' : 'Niederlage') + (off ? ` · ${off} abgeschaltet` : '');
    }
  } else acc = TICK_MS;
  clock.textContent = `${(battle.ms / 1000).toFixed(1)} s${battle.ms >= battle.meltdownStartMs ? ' · Kernschmelze' : ''}`;
  rebondBtn.disabled = mode !== 'fight' || !canRebond(battle);
  startBtn.style.display = mode === 'deploy' ? '' : 'none';
  autoBtn.style.display = mode === 'deploy' ? '' : 'none';
  rebondBtn.style.display = mode === 'fight' ? '' : 'none';
  view.render(Math.min(1, acc / TICK_MS), now);
  requestAnimationFrame(frame);
}

newMatch();
requestAnimationFrame(frame);
