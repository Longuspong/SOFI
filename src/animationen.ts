// Prüfseite der Kampf-Animationen (16.12.2026): ein ARC (oder eine Drohne) mit Waffe nach Wahl im echten Kampf,
// Fähigkeit auf Knopfdruck oder alle 4 s, Zeitlupe. Aufruf: /animationen.html (?arc=f10-kingx&slot=variant&speed=0.5).
// Nicht Teil des Spiels: die Seite setzt den Puls des geprüften ARCs direkt.
import { ArenaView } from './render/arena-view';
import { createBattle, step, TICK_MS, type Battle, type Placement } from './sim/battle';
import { roundArena } from './sim/arena';
import { ALL_ARCS, arcById } from './data/index';
import { makeDrone, DRONE_NAMES } from './data/drones';
import type { ArcDef, WeaponSlot } from './sim/defs';
import { abilityName } from './ui/labels';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const qs = new URLSearchParams(location.search);
const DRONES = ['melee', 'ranged', 'guard', 'repair'] as const;
const arcSel = $<HTMLSelectElement>('arc');
for (const a of ALL_ARCS) arcSel.append(new Option(a.name, a.id));
for (const f of ['factory10', 'solaris'] as const) for (const k of DRONES) arcSel.append(new Option(`${DRONE_NAMES[k]} (${f === 'solaris' ? 'Solaris' : 'F10'})`, `drone:${k}:${f}`));
arcSel.value = qs.get('arc') ?? 'f10-kingx';
const slotSel = $<HTMLSelectElement>('slot');
slotSel.value = qs.get('slot') ?? 'signature';
const speedSel = $<HTMLSelectElement>('speed');
speedSel.value = qs.get('speed') ?? '1';
const auto = $<HTMLInputElement>('auto');

function pick(): ArcDef {
  const v = arcSel.value;
  if (!v.startsWith('drone:')) return arcById(v);
  const [, k, f] = v.split(':') as [string, (typeof DRONES)[number], 'factory10' | 'solaris'];
  return makeDrone(k, f, arcById(f === 'solaris' ? 'sol-baobab' : 'f10-molok'));
}

const view = new ArenaView($<HTMLCanvasElement>('view'));
let battle: Battle;
let lastForce = 0;
function restart(): void {
  const me = pick();
  const slot = slotSel.value as WeaponSlot;
  const allies: Placement[] = [
    { arc: me, weapon: slot, col: 1, row: 1 },
    { arc: arcById('f10-molok'), col: 0, row: 0, hpPm: 500 },
    { arc: arcById('f10-kaliber'), col: 2, row: 1, hpPm: 500 },
  ];
  const enemies: Placement[] = [
    { arc: arcById('sol-baobab'), col: 1, row: 0 },
    { arc: arcById('sol-tendril'), col: 0, row: 0 },
    { arc: arcById('sol-zenith'), col: 2, row: 1 },
  ];
  battle = createBattle({ seed: 7, arena: roundArena('hex', 11000, 'frontal', true), ai: 'natural', damagePm: 150, meltdown: false, sides: [allies, enemies] });
  view.setBattle(battle);
  view.resize();
  lastForce = 0;
  $('info').textContent = `${me.name} · ${me.weapons[slot].name} · Fähigkeit ${abilityName(me.weapons[slot])}`;
}
function force(): void {
  const u = battle.units[0];
  if (u && u.alive && !u.abilityReady) { u.abilityReady = true; u.pulse = 0; }
  lastForce = battle.ms;
}
for (const el of [arcSel, slotSel]) el.addEventListener('change', restart);
$('restart').addEventListener('click', restart);
$('now').addEventListener('click', force);
restart();

let acc = 0;
let prev = performance.now();
let clock = 0;
function advance(dt: number, now: number): void {
  const sp = Number(speedSel.value);
  view.animSpeed = sp;
  acc += dt * sp;
  while (acc >= TICK_MS) {
    if (battle.outcome) restart();
    if (auto.checked && battle.ms - lastForce >= 4000) force();
    view.beforeStep();
    step(battle);
    acc -= TICK_MS;
  }
  view.render(Math.min(1, acc / TICK_MS), now);
}
function frame(now: number): void {
  advance(Math.min(100, now - prev), now);
  prev = now;
  requestAnimationFrame(frame);
}
// ?manual: keine eigene Uhr; Bilder für Prüfläufe mit window.advanceMs(ms) in 1/60-s-Schritten
if (qs.has('manual')) (window as unknown as { advanceMs: (ms: number) => void }).advanceMs = (ms: number) => {
  for (let t = 0; t < ms; t += 1000 / 60) { clock += 1000 / 60; advance(1000 / 60, clock); }
};
else requestAnimationFrame(frame);
document.body.dataset.ready = '1';
