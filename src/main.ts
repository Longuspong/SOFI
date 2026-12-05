// Kampf-Prototyp: F10-Squad gegen F10-Squad, Simulation im festen Takt, Darstellung interpoliert.
import { canRebond, createBattle, step, TICK_MS, triggerRebond, type Battle, type Placement } from './sim/battle';
import type { Battleframe } from './sim/defs';
import { HYSTERIO, KALIBER, KINGX, MOLOK, ROTOR, TROMBUS } from './data/factory10';
import { ArenaView } from './render/arena-view';

const squad = (frame: Battleframe): Placement[] => [
  { arc: MOLOK, frame, col: 2, row: 0 },
  { arc: KINGX, frame, col: 4, row: 0 },
  { arc: TROMBUS, frame, col: 2, row: 1 },
  { arc: ROTOR, frame, col: 3, row: 1 },
  { arc: KALIBER, frame, col: 2, row: 2 },
  { arc: HYSTERIO, frame, col: 4, row: 2 },
];

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const view = new ArenaView($<HTMLCanvasElement>('view'));
const clock = $('clock');
const result = $('result');
const framesSel = $<HTMLSelectElement>('frames');
let battle: Battle;
let speed = 1;
let acc = 0;
let last = performance.now();

function start(): void {
  const [f0, f1] = framesSel.value.split('-') as [Battleframe, Battleframe];
  // Gegner gilt im Prototyp als wildes Rudel, damit der Rebond-Impuls testbar ist
  battle = createBattle({ seed: Date.now() >>> 0, wild: true, sides: [squad(f0), squad(f1)] });
  view.setBattle(battle);
  acc = 0;
  result.textContent = '';
}

$('restart').addEventListener('click', start);
const rebondBtn = $<HTMLButtonElement>('rebond');
rebondBtn.addEventListener('click', () => triggerRebond(battle));
framesSel.addEventListener('change', start);
$('speed').addEventListener('click', (e) => {
  speed = speed === 1 ? 2 : 1;
  (e.currentTarget as HTMLButtonElement).textContent = `${speed}×`;
});

function frame(now: number): void {
  acc += Math.min(250, now - last) * speed;
  last = now;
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
  rebondBtn.disabled = !canRebond(battle);
  clock.textContent = `${(battle.ms / 1000).toFixed(1)} s${battle.ms >= 90_000 ? ' · Kernschmelze' : ''}`;
  view.render(Math.min(1, acc / TICK_MS), now);
  requestAnimationFrame(frame);
}

start();
requestAnimationFrame(frame);
