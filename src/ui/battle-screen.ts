// Kampf-Screen: Aufstellung (Ziehen und Ablegen, Antippen = Details), Landung (Show), Kampf im festen Takt.
import { canRebond, createBattle, step, TICK_MS, triggerRebond, type Battle, type Placement, type Unit } from '../sim/battle';
import { contain, RECT_ARENA, slotPos, type ArenaDef } from '../sim/arena';
import { autoFormation } from '../sim/formation';
import { ArenaView } from '../render/arena-view';
import { $, h } from './dom';
import { ABILITY_NAMES, CLASS_NAMES, FRAME_NAMES, PASSIVE_NAMES } from './labels';

export interface BattleEnd {
  battle: Battle;
  usedRebond: boolean;
  retreated: boolean;
}
export interface BattleRequest {
  mine: Placement[];
  enemy: Placement[];
  wild: boolean;
  /** Operator-Fähigkeit verfügbar (Abklingzeit 0). */
  rebondReady: boolean;
  title: string;
  /** Arena (Standard: längliche Arena 7 × 14, frontal). */
  arena?: ArenaDef;
  /** Wildes Verhalten: Flucht unter 30 % (Simulator-Versuch). */
  flee?: boolean;
  /** Gegnerische Aufstellung verborgen (Mutterschiff, 3.3). */
  blind?: boolean;
  onFormation?: (mine: Placement[]) => void;
  onEnd: (r: BattleEnd) => void;
}

const CELLS: { col: number; row: number }[] = [];
for (let row = 0; row < 3; row++) for (let col = 0; col < (row % 2 ? 6 : 7); col++) CELLS.push({ col, row });

let view: ArenaView | null = null;
let req: BattleRequest | null = null;
let battle: Battle;
let mode: 'deploy' | 'landing' | 'fight' | 'done' = 'deploy';
let mine: Placement[] = [];
// Gewähltes Kampftempo bleibt gemerkt (Einstellung, nicht Teil des Spielstands).
const SPEED_KEY = 'xarc-battle-speed';
let speed = (() => {
  try {
    return localStorage.getItem(SPEED_KEY) === '2' ? 2 : 1;
  } catch {
    return 1;
  }
})();
let acc = 0;
let selected: number | null = null;
let endShownAt = 0;

const canvas = () => $<HTMLCanvasElement>('view');

function rebuild(): void {
  battle = createBattle({ seed: 1, wild: req!.wild, arena: req!.arena ?? RECT_ARENA, flee: req!.flee, sides: [mine, req!.enemy] });
  view!.setBattle(battle);
  view!.select(selected);
}

export function openBattle(r: BattleRequest): void {
  if (!view) {
    view = new ArenaView(canvas());
    view.animSpeed = speed;
    setupInput();
  }
  req = r;
  mine = r.mine.map((p) => ({ ...p }));
  mode = 'deploy';
  selected = null;
  acc = 0;
  $('battle').hidden = false;
  view.hideEnemy = !!r.blind;
  view.resize();
  view.setDeployGrid(true);
  rebuild();
  $('result').textContent = `${r.title} · Aufstellung: ARCs ziehen`;
  $('unit-info').hidden = true;
}

function startFight(): void {
  if (mode !== 'deploy') return;
  req!.onFormation?.(mine);
  rebuild();
  mode = 'landing';
  view!.setDeployGrid(false);
  view!.startLanding(performance.now());
  $('result').textContent = 'Landung … (antippen zum Überspringen)';
}

function finish(retreated: boolean): void {
  const r = req!;
  $('battle').hidden = true;
  req = null;
  r.onEnd({ battle, usedRebond: battle.inputs.some((i) => i.kind === 'rebond'), retreated });
}

function setupInput(): void {
  const c = canvas();
  let dragIdx = -1;
  let downAt: { x: number; y: number } | null = null;
  let moved = false;
  c.addEventListener('pointerdown', (e) => {
    downAt = { x: e.clientX, y: e.clientY };
    moved = false;
    if (mode === 'landing') {
      view!.skipLanding();
      return;
    }
    if (mode !== 'deploy') return;
    const p = view!.pickGround(e.clientX, e.clientY);
    if (!p) return;
    let best = -1;
    let bestD = 700;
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
    c.setPointerCapture(e.pointerId);
  });
  c.addEventListener('pointermove', (e) => {
    if (downAt && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 10) moved = true;
    if (dragIdx < 0 || !moved) return;
    const p = view!.pickGround(e.clientX, e.clientY);
    if (!p) return;
    const u = battle.units[dragIdx]!;
    const c = contain(battle.arena, p.x, p.y, u.radius);
    u.x = c.x;
    u.y = c.y;
    view!.syncPositions();
  });
  c.addEventListener('pointerup', (e) => {
    const wasTap = !moved;
    downAt = null;
    if (wasTap) {
      dragIdx = -1;
      if (mode !== 'landing') {
        selected = view!.pickUnit(e.clientX, e.clientY);
        if (mode === 'deploy' && req?.blind && selected !== null && battle.units[selected]?.side === 1) selected = null;
        view!.select(selected);
      }
      if (mode === 'deploy') rebuild();
      return;
    }
    if (dragIdx < 0) return;
    const u = battle.units[dragIdx]!;
    let cell = CELLS[0]!;
    let bestD = Infinity;
    for (const cc of CELLS) {
      const pos = slotPos(battle.arena, 0, cc.col, cc.row);
      const d = Math.hypot(pos.x - u.x, pos.y - u.y);
      if (d < bestD) {
        bestD = d;
        cell = cc;
      }
    }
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

  $('b-start').addEventListener('click', startFight);
  $('b-auto').addEventListener('click', () => {
    if (mode !== 'deploy') return;
    mine = autoFormation(mine.map(({ arc, frame }) => ({ arc, frame })));
    rebuild();
  });
  $('b-rebond').addEventListener('click', () => {
    if (mode === 'fight' && req?.rebondReady) triggerRebond(battle);
  });
  $('b-speed').textContent = `${speed}×`;
  $('b-speed').addEventListener('click', (e) => {
    speed = speed === 1 ? 2 : 1;
    if (view) view.animSpeed = speed;
    (e.currentTarget as HTMLButtonElement).textContent = `${speed}×`;
    try {
      localStorage.setItem(SPEED_KEY, String(speed));
    } catch {
      /* egal */
    }
  });
  $('b-leave').addEventListener('click', () => {
    if (mode === 'deploy') {
      req?.onFormation?.(mine);
      finish(true);
    } else if (mode === 'done') finish(false);
  });
}

function pct(a: number, b: number): number {
  return b > 0 ? Math.max(0, Math.min(100, (a / b) * 100)) : 0;
}

// Das HUD wird nur angefasst, wenn sich ein angezeigter Wert ändert (vorher 60× pro Sekunde neu gebaut).
let infoKey = '';
const shown = new Map<string, string>();
function setText(id: string, text: string): void {
  if (shown.get(id) === text) return;
  shown.set(id, text);
  $(id).textContent = text;
}
function setFlag(el: HTMLElement & { disabled?: boolean }, prop: 'hidden' | 'disabled', v: boolean): void {
  if (el[prop] !== v) el[prop] = v;
}

function renderInfo(u: Unit | undefined): void {
  const box = $('unit-info');
  if (!u) {
    setFlag(box, 'hidden', true);
    infoKey = '';
    return;
  }
  setFlag(box, 'hidden', false);
  const d = u.def;
  const w = d.weapon;
  const hp = Math.max(0, Math.ceil(u.hp / 1000));
  const sp = Math.max(0, Math.ceil(u.sp / 1000));
  const pulse = w.pulse;
  const pulseText =
    u.abilityReady ? 'bereit' : pulse.kind === 'attack' ? `Attackpuls ${pulse.n}` : pulse.kind === 'time' ? `Timepuls ${pulse.ms / 1000} s` : `Combatpuls ${u.pulseCharge}/${pulse.trigger}`;
  const state = u.alive ? '' : u.shutDown ? ' · abgeschaltet' : ' · zerstört';
  const key = `${u.id}|${hp}|${sp}|${u.maxHp}|${u.maxSp}|${pulseText}|${state}|${u.frame}`;
  if (key === infoKey) return;
  infoKey = key;
  box.replaceChildren(
    h('h3', {}, `${d.name} `, h('span', { class: `chip cls-${d.type.arcClass}` }, CLASS_NAMES[d.type.arcClass]), ' ', h('span', { class: 'chip' }, FRAME_NAMES[u.frame]), u.side === 1 ? ' · Gegner' : ''),
    h('div', { class: 'muted' }, `${d.type.name} · Passive: ${PASSIVE_NAMES[d.type.passive.kind]}`),
    h('div', {}, `Leben ${hp}/${u.maxHp} · Schild ${sp}/${u.maxSp}${state}`),
    h('div', { class: 'bar' }, h('i', { style: `width:${pct(u.sp / 1000, u.maxSp)}%;background:var(--shield)` })),
    h('div', { class: 'bar' }, h('i', { style: `width:${pct(u.hp / 1000, u.maxHp)}%;background:${u.side ? 'var(--team-enemy)' : 'var(--team-player)'}` })),
    h('div', {}, `${w.name} · ${w.damageType === 'kinetic' ? 'kinetisch' : 'Energie'} · Reichweite ${w.range / 1000} · Attackspeed ${w.attackSpeed} · ${w.damage} Schaden`),
    h('div', {}, `Fähigkeit ${ABILITY_NAMES[w.ability.kind]} – ${pulseText}`),
  );
}

export function battleTick(now: number, dt: number): void {
  if (!req || !view) return;
  if (mode === 'landing' && view.landingDone(now)) {
    mode = 'fight';
    acc = 0;
    $('result').textContent = req.title;
  }
  if (mode === 'fight') {
    acc += dt * speed;
    while (acc >= TICK_MS && !battle.outcome) {
      view.beforeStep();
      step(battle);
      acc -= TICK_MS;
    }
    if (battle.outcome) {
      mode = 'done';
      endShownAt = now;
      acc = TICK_MS;
      const off = battle.units.filter((u) => u.shutDown).length;
      $('result').textContent = (battle.outcome === 'victory' ? 'Sieg' : 'Niederlage') + (off ? ` · ${off} abgeschaltet` : '');
    }
  } else acc = TICK_MS;
  if (mode === 'done' && now - endShownAt > 1800) {
    finish(false);
    return;
  }
  setText('clock', `${(battle.ms / 1000).toFixed(1)} s${battle.ms >= battle.meltdownStartMs ? ' · Kernschmelze' : ''}`);
  const rb = $<HTMLButtonElement>('b-rebond');
  setFlag(rb, 'hidden', !req.wild || (mode !== 'fight' && mode !== 'landing'));
  setFlag(rb, 'disabled', mode !== 'fight' || !req.rebondReady || !canRebond(battle));
  setText('b-rebond', req.rebondReady ? 'Rebond' : 'Rebond (lädt)');
  setFlag($('b-start'), 'hidden', mode !== 'deploy');
  setFlag($('b-auto'), 'hidden', mode !== 'deploy');
  setFlag($('b-leave'), 'hidden', mode !== 'deploy');
  setText('b-leave', 'Zurück');
  renderInfo(selected === null ? undefined : battle.units[selected]);
  view.render(Math.min(1, acc / TICK_MS), now);
}
