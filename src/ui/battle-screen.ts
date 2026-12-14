// Kampf-Screen: Aufstellung (Ziehen und Ablegen, Antippen = Details), Landung (Show), Kampf im festen Takt.
import { canRebond, catchable, catchChancePm, rebondAvailable, createBattle, step, TICK_MS, triggerRebond, type AiMode, type Battle, type Placement, type Unit } from '../sim/battle';
import { contain, DEPLOY_CELLS, RECT_ARENA, slotPos, type ArenaDef } from '../sim/arena';
import { autoFormation } from '../sim/formation';
import { canPlaceAt, PLACE_GAP } from '../meta/pack-fight';
import { ArenaView } from '../render/arena-view';
import { $, h, toast } from './dom';
import type { ArcDef, Faction, WeaponSlot } from '../sim/defs';
import { sideTraits, TRAIT_NAMES, traitEffectText } from '../sim/traits';
import { FACTION_NAMES } from '../meta/exemplar';
import { abilityName, ARC_PASSIVE_NAMES, CLASS_NAMES, PASSIVE_NAMES } from './labels';

export interface BattleEnd {
  battle: Battle;
  usedRebond: boolean;
  retreated: boolean;
  /** Schlüssel der eigenen Kämpfer in Reihenfolge der eigenen Einheiten (nur mit roster). */
  keys: number[];
}
/** ARC aus dem Aufgebot, der in der Aufstellung gestellt werden kann (Rudelkämpfe, 7.12.2026). */
export interface RosterArc {
  key: number;
  arc: ArcDef;
  /** Fraktion des Exemplars (Trait, Optik); Standard: die des ARCs. */
  faction?: Faction;
  weapon?: WeaponSlot;
  hpPm: number;
  /** bevorzugtes Feld (aus der Squad-Formation) */
  col: number;
  row: number;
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
  /** Gegnerische Aufstellung verborgen (Mutterschiff, 3.3). */
  blind?: boolean;
  /** Mutterschiff des Gegners (Modell-ID, src/render/ships); ohne Angabe bei Nicht-Rudeln der Harpunier. */
  enemyShip?: string;
  /** Nur Simulator: KI-Prototyp und Schadensfaktor (siehe BattleSetup). */
  ai?: AiMode;
  damagePm?: number;
  /** Aufgebot: Kämpfer werden in der Aufstellung gewählt (unten die Leiste). mine wird dann aus fielded gebaut. */
  roster?: RosterArc[];
  fielded?: number[];
  /** höchstens so viele eigene ARCs auf dem Feld */
  fieldMax?: number;
  /**
   * Freies Setzen (Rudelkämpfe, 13.12.2026): eigene ARCs überall in der Arena setzen, mit reserviertem Platz (Kollisionskreis,
   * auch gegenüber Gegnern, 14.12.2026); nichts ist vorplatziert und ein gesetzter ARC bleibt stehen (nicht umkehrbar).
   */
  free?: boolean;
  /** Wellenkampf: Pause zwischen den Wellen (ms, siehe BattleSetup.waveBreakMs). */
  waveBreakMs?: number;
  /** Kernschmelze (Standard an; Nutzer 14.12.2026: nur im Schiffskampf). Ohne: Zeitlimit, dann zieht sich das Rudel zurück. */
  meltdown?: boolean;
  /** Kein Kapsel-Fang in diesem Kampf (Wellenkampf, 14.12.2026). */
  noCatch?: boolean;
  /** Kein Zurück aus der Aufstellung (vom Rudel gestellt). */
  locked?: boolean;
  /** Fraktions-Traits je Seite (game-design 7.2): eigener Squad ja, wilde Rudel nie. Standard aus (Simulator). */
  traits?: [boolean, boolean];
  /**
   * Schiffskampf (14.12.2026): abwechselnd und sichtbar setzen, der Gegner beginnt (enemy bleibt dann leer).
   * Liefert den nächsten gegnerischen ARC zu den schon gesetzten Einheiten (null = alle gesetzt).
   */
  enemyTurn?: (placed: { x: number; y: number; radius: number; side: 0 | 1 }[], count: number) => Placement | null;
  onFormation?: (mine: Placement[], keys: number[]) => void;
  onEnd: (r: BattleEnd) => void;
}

const CELLS = DEPLOY_CELLS;

let view: ArenaView | null = null;
let req: BattleRequest | null = null;
let battle: Battle;
let mode: 'deploy' | 'landing' | 'fight' | 'done' = 'deploy';
let mine: Placement[] = [];
/** Gegnerische Aufstellung (beim abwechselnden Setzen wächst sie Zug um Zug). */
let enemy: Placement[] = [];
/** Schlüssel je Eintrag in mine (nur mit roster) */
let keys: number[] = [];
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
/** Freies Setzen: angetippter ARC der Leiste, der beim nächsten Tippen aufs Feld gesetzt wird. */
let armed: number | null = null;

const canvas = () => $<HTMLCanvasElement>('view');

function rebuild(): void {
  battle = createBattle({ seed: 1, wild: req!.wild, arena: req!.arena ?? RECT_ARENA, ai: req!.ai, damagePm: req!.damagePm, waveBreakMs: req!.waveBreakMs, meltdown: req!.meltdown, traits: req!.traits, sides: [mine, enemy] });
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
  enemy = r.enemyTurn ? [] : r.enemy;
  if (r.roster) {
    keys = [];
    mine = [];
    for (const k of r.fielded ?? []) addToField(k, null);
  } else {
    keys = [];
    mine = r.mine.map((p) => ({ ...p }));
  }
  mode = 'deploy';
  selected = null;
  armed = null;
  acc = 0;
  $('battle').hidden = false;
  view.hideEnemy = !!r.blind;
  view.rebondArmed = r.wild && r.rebondReady && !r.noCatch;
  // Kampf gegen ein Mutterschiff: in Akt 1 nur der Harpunier (Rogue, game-design 4.2)
  view.setEnemyShip(r.wild ? null : (r.enemyShip ?? 'harpunier'));
  view.freeDeploy = !!r.free;
  view.resize();
  view.setDeployGrid(!r.free);
  enemyMoves(false);
  rebuild();
  renderBench();
  $('result').textContent = r.enemyTurn
    ? `${r.title} · abwechselnd setzen: du bist dran (endgültig)`
    : r.free
      ? `${r.title} · ARCs frei setzen (endgültig)`
      : `${r.title} · Aufstellung: ARCs ziehen`;
  $('unit-info').hidden = true;
}

/** Gesetzte Einheiten beider Seiten (für Kollision und die gegnerische Setz-Regel). */
function placedUnits(): { x: number; y: number; radius: number; side: 0 | 1 }[] {
  const of = (ps: Placement[], side: 0 | 1) => ps.filter((p) => p.x !== undefined).map((p) => ({ x: p.x!, y: p.y!, radius: p.arc.type.radius, side }));
  return [...of(mine, 0), ...of(enemy, 1)];
}

/**
 * Abwechselndes Setzen (Schiffskampf): der Gegner setzt einen ARC; all = alle übrigen (der Spieler setzt nichts mehr).
 */
function enemyMoves(all: boolean): void {
  const turn = req?.enemyTurn;
  if (!turn) return;
  do {
    const p = turn(placedUnits(), enemy.length);
    if (!p) return;
    enemy.push(p);
  } while (all);
}

/** Kann der Spieler noch einen ARC setzen? */
function canStillPlace(): boolean {
  const r = req!;
  return mine.length < (r.fieldMax ?? 5) && !!r.roster?.some((x) => !keys.includes(x.key));
}

function startFight(): void {
  if (mode !== 'deploy') return;
  if (mine.length === 0) {
    toast('Stell mindestens einen ARC auf');
    return;
  }
  enemyMoves(true); // Schiffskampf: der Gegner setzt seine übrigen ARCs
  req!.onFormation?.(mine, keys);
  $('bench').hidden = true;
  rebuild();
  mode = 'landing';
  view!.freeDeploy = false;
  view!.setDeployGrid(false);
  view!.startLanding(performance.now());
  $('result').textContent = 'Landung … (antippen zum Überspringen)';
}

function finish(retreated: boolean): void {
  const r = req!;
  $('battle').hidden = true;
  req = null;
  $('bench').hidden = true;
  r.onEnd({ battle, usedRebond: battle.inputs.some((i) => i.kind === 'rebond'), retreated, keys: [...keys] });
}

// ---------- Aufgebot in der Aufstellung (Rudelkämpfe) ----------

function nearestCell(x: number, y: number): { col: number; row: number } {
  let cell = CELLS[0]!;
  let bestD = Infinity;
  for (const cc of CELLS) {
    const pos = slotPos(battle.arena, 0, cc.col, cc.row);
    const d = Math.hypot(pos.x - x, pos.y - y);
    if (d < bestD) {
      bestD = d;
      cell = cc;
    }
  }
  return cell;
}

/** ARC aus dem Aufgebot aufs Feld stellen. cell = Zielfeld (sonst sein bevorzugtes bzw. das erste freie). Belegtes Feld: tauscht. */
function addToField(key: number, cell: { col: number; row: number } | null): boolean {
  const ra = req?.roster?.find((x) => x.key === key);
  if (!ra || keys.includes(key)) return false;
  const free = (c: { col: number; row: number }) => !mine.some((m) => m.col === c.col && m.row === c.row);
  if (cell) {
    const occ = mine.findIndex((m) => m.col === cell.col && m.row === cell.row);
    if (occ >= 0) {
      mine.splice(occ, 1, { arc: ra.arc, faction: ra.faction, weapon: ra.weapon, col: cell.col, row: cell.row, hpPm: ra.hpPm });
      keys.splice(occ, 1, key);
      return true;
    }
  }
  const max = req?.fieldMax ?? 5;
  if (mine.length >= max) {
    // Feld voll: angetippten eigenen ARC ersetzen, bei 1 gegen 1 den einzigen
    const sel = selected !== null && battle.units[selected]?.side === 0 ? selected : max === 1 ? 0 : -1;
    if (sel < 0 || !mine[sel]) {
      toast(`Feld voll (${max}) – erst einen ARC antippen, dann tauschen, oder einen auf die Leiste ziehen`);
      return false;
    }
    const m = mine[sel]!;
    mine.splice(sel, 1, { arc: ra.arc, faction: ra.faction, weapon: ra.weapon, col: m.col, row: m.row, hpPm: ra.hpPm });
    keys.splice(sel, 1, key);
    return true;
  }
  const want = cell ?? { col: ra.col, row: ra.row };
  const c = free(want) && CELLS.some((x) => x.col === want.col && x.row === want.row) ? want : CELLS.find(free)!;
  mine.push({ arc: ra.arc, faction: ra.faction, weapon: ra.weapon, col: c.col, row: c.row, hpPm: ra.hpPm });
  keys.push(key);
  return true;
}

/** Freies Setzen: ARC aus dem Aufgebot an (x, y) stellen, wenn dort Platz ist. Nicht umkehrbar. */
function placeFree(key: number, x: number, y: number): boolean {
  const ra = req?.roster?.find((r) => r.key === key);
  if (!ra || keys.includes(key)) return false;
  const max = req?.fieldMax ?? 3;
  if (mine.length >= max) {
    toast(`Feld voll (${max})`);
    return false;
  }
  const r = ra.arc.type.radius;
  // nur, was schon im Feld steht (Wellenkampf: spätere Wellen warten außerhalb)
  if (!canPlaceAt(battle.arena, battle.units.filter((u) => u.alive), Math.trunc(x), Math.trunc(y), r)) {
    const nearEnemy = battle.units.some((u) => u.alive && u.side === 1 && Math.hypot(u.x - x, u.y - y) < u.radius + r + PLACE_GAP);
    toast(nearEnemy ? 'Zu nah am Gegner' : 'Kein Platz hier');
    return false;
  }
  mine.push({ arc: ra.arc, faction: ra.faction, weapon: ra.weapon, col: 0, row: 0, x: Math.trunc(x), y: Math.trunc(y), hpPm: ra.hpPm });
  keys.push(key);
  armed = null;
  // Schiffskampf: Gegner ist am Zug (setzt der Spieler nichts mehr, setzt er alle übrigen)
  enemyMoves(!canStillPlace());
  return true;
}

function removeFromField(i: number): void {
  mine.splice(i, 1);
  keys.splice(i, 1);
  selected = null;
}

/** Traits der eigenen Kämpfer (game-design 7.2): Name, Stufe, Mitglieder (Adapter), Wirkung. */
function traitLine(ps: Placement[]): string {
  const t = sideTraits(ps);
  if (!t.length) return 'Traits: –';
  return 'Traits: ' + t.map((x) => `${TRAIT_NAMES[x.faction]} ${x.stage ? `Stufe ${x.stage}` : 'aus'} (${x.members}${x.adapter ? ` + ${x.adapter} Adapter` : ''}): ${traitEffectText(x.faction, x.stage)}`).join(' · ');
}

/** Leiste unten: ARCs des Aufgebots, die nicht auf dem Feld stehen. Antippen = aufs Feld, Ziehen = auf ein Feld. */
function renderBench(): void {
  const bench = $('bench');
  const r = req;
  if (!r?.roster || mode !== 'deploy') {
    bench.hidden = true;
    return;
  }
  bench.hidden = false;
  const max = r.fieldMax ?? 5;
  const off = r.roster.filter((x) => !keys.includes(x.key));
  const hint = !off.length || mine.length >= max ? '' : r.free ? (armed !== null ? ' · jetzt aufs Feld tippen' : ' · antippen, dann aufs Feld tippen (endgültig)') : ' · antippen oder aufs Feld ziehen';
  bench.replaceChildren(
    h('div', { class: 'bench-title' }, `Auf dem Feld ${mine.length}/${max}`, hint),
    ...(r.traits?.[0] ? [h('div', { class: 'bench-title muted' }, traitLine(mine))] : []),
    ...(r.traits?.[1] && enemy.length
      ? [h('div', { class: 'bench-title muted' }, 'Gegner-Traits: ' + (sideTraits(enemy).filter((t) => t.stage > 0).map((t) => `${TRAIT_NAMES[t.faction]} Stufe ${t.stage}`).join(' · ') || '–'))]
      : []),
    h(
      'div',
      { class: 'bench-row' },
      ...off.map((x) =>
        h(
          'button',
          { class: `bench-arc${armed === x.key ? ' armed' : ''}`, 'data-key': String(x.key) },
          h('span', {}, x.faction && x.faction !== x.arc.faction ? `${x.arc.name} (${FACTION_NAMES[x.faction]})` : x.arc.name),
          h('i', { class: 'hpbar' }, h('i', { style: `width:${x.hpPm / 10}%` })),
        ),
      ),
    ),
  );
}

function setupBench(): void {
  const bench = $('bench');
  let drag: { key: number; x: number; y: number; moved: boolean } | null = null;
  bench.addEventListener('pointerdown', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.bench-arc');
    if (!b || mode !== 'deploy') return;
    drag = { key: Number(b.dataset.key), x: e.clientX, y: e.clientY, moved: false };
    b.setPointerCapture(e.pointerId);
  });
  bench.addEventListener('pointermove', (e) => {
    if (drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) drag.moved = true;
  });
  bench.addEventListener('pointerup', (e) => {
    const d = drag;
    drag = null;
    if (!d || mode !== 'deploy') return;
    let ok = false;
    if (req?.free) {
      if (!d.moved) {
        armed = armed === d.key ? null : d.key;
        renderBench();
        return;
      }
      if (!bench.contains(document.elementFromPoint(e.clientX, e.clientY))) {
        const p = view!.pickGround(e.clientX, e.clientY);
        if (p) ok = placeFree(d.key, p.x, p.y);
      }
    } else if (!d.moved) ok = addToField(d.key, null);
    else if (!bench.contains(document.elementFromPoint(e.clientX, e.clientY))) {
      const p = view!.pickGround(e.clientX, e.clientY);
      if (p) ok = addToField(d.key, nearestCell(p.x, p.y));
    }
    if (ok) {
      rebuild();
      renderBench();
    }
  });
}

function setupInput(): void {
  setupBench();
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
    if (mode !== 'deploy' || req?.free) return; // freies Setzen: gesetzte ARCs bleiben stehen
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
      if (mode === 'deploy' && req?.free && armed !== null) {
        const p = view!.pickGround(e.clientX, e.clientY);
        if (p && placeFree(armed, p.x, p.y)) {
          rebuild();
          renderBench();
        }
        return;
      }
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
    // Mit Aufgebot: auf die Leiste gezogen = vom Feld nehmen
    if (req?.roster && $('bench').contains(document.elementFromPoint(e.clientX, e.clientY))) {
      removeFromField(dragIdx);
      dragIdx = -1;
      rebuild();
      renderBench();
      return;
    }
    const cell = nearestCell(u.x, u.y);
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
    // Abnutzung (hpPm) bleibt erhalten; Reihenfolge und Schlüssel ändern sich nicht
    mine = autoFormation(mine.map(({ arc, weapon }) => ({ arc, weapon }))).map((p, i) => ({ ...p, hpPm: mine[i]!.hpPm }));
    rebuild();
  });
  $('b-rebond').addEventListener('click', () => {
    if (mode === 'fight' && req?.rebondReady && !req.noCatch) triggerRebond(battle);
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
      if (req?.locked) return;
      req?.onFormation?.(mine, keys);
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
  const w = u.weapon;
  const hp = Math.max(0, Math.ceil(u.hp / 1000));
  const sp = Math.max(0, Math.ceil(u.sp / 1000));
  const pulse = w.pulse;
  const pulseText =
    u.abilityReady ? 'bereit' : pulse.kind === 'attack' ? `Attackpuls ${pulse.n}` : pulse.kind === 'time' ? `Timepuls ${pulse.ms / 1000} s` : `Combatpuls ${Math.trunc(u.pulse / 1000)}/${pulse.trigger}`;
  const state = u.alive ? '' : u.shutDown ? ' · abgeschaltet' : ' · zerstört';
  const key = `${u.id}|${hp}|${sp}|${u.maxHp}|${u.maxSp}|${pulseText}|${state}|${u.weaponSlot}`;
  if (key === infoKey) return;
  infoKey = key;
  box.replaceChildren(
    h('h3', {}, `${d.name} `, h('span', { class: `chip cls-${d.type.arcClass}` }, CLASS_NAMES[d.type.arcClass]), ' ', h('span', { class: 'chip' }, w.name), u.side === 1 ? ' · Gegner' : ''),
    h('div', { class: 'muted' }, `${d.type.name} · ${PASSIVE_NAMES[d.type.passive.kind]} · ${ARC_PASSIVE_NAMES[d.arcPassive.kind]}`),
    h('div', {}, `Leben ${hp}/${u.maxHp} · Schild ${sp}/${u.maxSp}${state}`),
    h('div', { class: 'bar' }, h('i', { style: `width:${pct(u.sp / 1000, u.maxSp)}%;background:var(--shield)` })),
    h('div', { class: 'bar' }, h('i', { style: `width:${pct(u.hp / 1000, u.maxHp)}%;background:${u.side ? 'var(--team-enemy)' : 'var(--team-player)'}` })),
    h('div', {}, `${w.name} · ${w.damageType === 'kinetic' ? 'kinetisch' : 'Energie'} · Reichweite ${w.range / 1000} · Attackspeed ${w.attackSpeed} · ${w.damage} Schaden`),
    h('div', {}, `Fähigkeit ${abilityName(w)} – ${pulseText}`),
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
      $('result').textContent = (battle.outcome === 'victory' ? 'Sieg' : battle.outcome === 'retreat' ? 'Das Rudel zieht sich zurück' : 'Niederlage') + (off ? ` · ${off} abgeschaltet` : '');
    }
  } else acc = TICK_MS;
  if (mode === 'done' && now - endShownAt > 1800) {
    finish(false);
    return;
  }
  // ohne Kernschmelze: die letzten 30 s bis zum Rückzug des Rudels anzeigen
  const left = battle.limitAtMs - battle.ms;
  const limitText = !battle.meltdown && left <= 30_000 && left > 0 ? ` · Rückzug in ${Math.ceil(left / 1000)} s` : '';
  setText('clock', `${(battle.ms / 1000).toFixed(1)} s${battle.ms >= battle.meltdownStartMs ? ' · Kernschmelze' : ''}${limitText}`);
  // Wellenkampf: laufende Welle bzw. Pause bis zur nächsten
  if (mode === 'fight' && battle.waves > 1) {
    const t =
      battle.pauseLeftMs > 0
        ? `Welle ${battle.wave + 1}/${battle.waves} geschlagen · nächste in ${Math.ceil(battle.pauseLeftMs / 1000)} s`
        : `${req.title} · Welle ${battle.wave + 1}/${battle.waves}`;
    if ($('result').textContent !== t) $('result').textContent = t;
  }
  const rb = $<HTMLButtonElement>('b-rebond');
  setFlag(rb, 'hidden', !req.wild || !!req.noCatch || (mode !== 'fight' && mode !== 'landing'));
  const canCatch = mode === 'fight' && req.rebondReady && !req.noCatch && canRebond(battle);
  setFlag(rb, 'disabled', !canCatch);
  rb.classList.toggle('catch-ready', canCatch);
  // Chance des besten Ziels am Knopf (Lesbarkeit, 14.12.2026)
  let best = -1;
  if (canCatch) for (const u of battle.units) if (catchable(u)) best = Math.max(best, catchChancePm(battle, u));
  setText('b-rebond', !req.rebondReady ? 'Kapsel (lädt)' : !rebondAvailable(battle) ? 'Kapsel geworfen' : best >= 0 ? `Kapsel ${Math.round(best / 10)} %` : 'Kapsel');
  setFlag($('b-start'), 'hidden', mode !== 'deploy');
  setFlag($('b-auto'), 'hidden', mode !== 'deploy' || !!req.free);
  setFlag($('b-leave'), 'hidden', mode !== 'deploy' || !!req.locked);
  setText('b-leave', 'Zurück');
  renderInfo(selected === null ? undefined : battle.units[selected]);
  view.render(Math.min(1, acc / TICK_MS), now);
}
