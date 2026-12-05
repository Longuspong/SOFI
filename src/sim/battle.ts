// Headless-Kampfsimulation (deterministisch, fester Zeitschritt). Regeln: docs/game-design.md Kap. 5.
// Keine Grafik, kein DOM. Ganzzahlige Rechnung; Leben/Schild intern in Milli-Punkten.
import type { ArcClass, ArcDef, Battleframe, DamageType, FrameStats, WeaponDef } from './defs';
import { Rng } from './rng';

export const TICK_MS = 50; // 20 Schritte pro Sekunde (5.6)
export const ARENA_W = 7000; // längliche Arena 7 × 14 Felder (3.3)
export const ARENA_H = 14000;
export const MELTDOWN_START_MS = 90_000;
export const TIME_LIMIT_MS = 300_000;

const CAP_ARMOR = 50;
const CAP_SHIELDGATE = 50;
const CAP_DR_PM = 500;
const CAP_ATTACK_SPEED = 300;
const CAP_SLOW_PM = -500;
const OVERSHIELD_PM = 500;
const CONTROL_IMMUNITY_MS = 5000;
const BUILDUP_DECAY_DELAY_MS = 3000;
// Burnout (5.4, Werte Platzhalter)
const BURNOUT_TICK_MS = 250;
const BURNOUT_TICK_DAMAGE = 4; // PH: "kleiner fester Wert"
const BURNOUT_ADD_MS = 4000;
const BURNOUT_MAX_MS = 8000;
const BURNOUT_FIRE_BOOST_PM = 200;
// Schildregeneration (5.4): Verzögerung = 400 ÷ Recovery s, Rate = 6 % max SP × Recovery ÷ 100 je s
const REGEN_DELAY_CONST = 400_000;

export type Side = 0 | 1;

export interface Placement {
  arc: ArcDef;
  frame: Battleframe;
  /** Hexfeld der Aufstellung: Spalte 0..6 (ungerade Reihen 0..5), Reihe 0 = vorn. */
  col: number;
  row: number;
}

export type OperatorInput = { ms: number; kind: 'rebond' };

/** Rebond-Impuls (3.2): Schwelle der Integrität in Promille (Platzhalter, Doc: 20–30 %). */
export const REBOND_THRESHOLD_PM = 300;

export interface BattleSetup {
  seed: number;
  /** Gegner (Seite 1) ist ein wildes Rudel → Rebond-Impuls möglich. */
  wild?: boolean;
  /** Operator-Eingaben für Replays (auf den Schritt genau, 5.6). */
  inputs?: OperatorInput[];
  sides: [Placement[], Placement[]];
}

type StatKey = 'attackSpeed' | 'moveSpeed' | 'shieldgate';

interface Buff {
  key: string;
  stat: StatKey;
  /** Promille bei attackSpeed/moveSpeed, Prozentpunkte bei shieldgate. */
  value: number;
  untilMs: number;
}

export interface Unit {
  id: number;
  side: Side;
  def: ArcDef;
  frame: Battleframe;
  stats: FrameStats;
  arcClass: ArcClass;
  radius: number;
  x: number;
  y: number;
  maxHp: number;
  maxSp: number;
  /** Milli-Punkte. */
  hp: number;
  sp: number;
  alive: boolean;
  /** Vom Rebond-Impuls abgeschaltet (gilt als ausgeschaltet, kann gefangen werden). */
  shutDown: boolean;
  targetId: number | null;
  attackProgress: number;
  windup: { endMs: number; targetId: number } | null;
  channel: { endMs: number; nextTickMs: number } | null;
  pulseCount: number;
  pulseTimerMs: number;
  pulseCharge: number;
  abilityReady: boolean;
  nextAttackPerfect: boolean;
  lastShotTargetId: number | null;
  lastDamageMs: number;
  buffs: Buff[];
  auraAttackSpeedPm: number;
  hardeningPm: number;
  hardeningLastHitMs: number;
  taunt: { byId: number; untilMs: number } | null;
  tauntImmuneUntilMs: number;
  fireBuildup: number;
  fireBuildupLastMs: number;
  burnout: { untilMs: number; nextTickMs: number; ownerId: number } | null;
  periodicTimerMs: number;
  // Auswertung
  damageDealt: number;
  statusDamageDealt: number;
  kills: number;
}

export type BattleEvent =
  | { t: 'fire'; ms: number; attackerId: number; targetId: number; impactMs: number; perfect: boolean }
  | { t: 'hit'; ms: number; attackerId: number; targetId: number; shield: number; hp: number; perfect: boolean }
  | { t: 'status'; ms: number; targetId: number; amount: number; kind: 'burnout' | 'meltdown' }
  | { t: 'ability'; ms: number; unitId: number; kind: string }
  | { t: 'death'; ms: number; unitId: number }
  | { t: 'rebond'; ms: number; shutDownIds: number[] };

interface Impact {
  atMs: number;
  attackerId: number;
  targetId: number;
  dirX: number;
  dirY: number;
  /** Anzahl Volltreffer auf diesem Angriff (je +100 %). */
  perfectCount: number;
}

interface Hit {
  attacker: Unit;
  target: Unit;
  damage: number;
  damageType: DamageType;
  boostPm: number;
  penetration: number;
  shieldbreaker: number;
  fire: number;
  perfect: boolean;
  isBasic: boolean;
  tauntMs: number;
}

export type Outcome = 'victory' | 'defeat';

export interface Battle {
  ms: number;
  rng: Rng;
  units: Unit[];
  impacts: Impact[];
  events: BattleEvent[];
  outcome: Outcome | null;
  wild: boolean;
  /** Alle Operator-Eingaben (Replay = Seed + Aufstellungen + Eingaben). */
  inputs: OperatorInput[];
}

// ---------- Hilfen ----------

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
}

function edgeDist(a: Unit, b: Unit): number {
  return dist(a.x, a.y, b.x, b.y) - a.radius - b.radius;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function hexToPos(side: Side, col: number, row: number): { x: number; y: number } {
  const x = 500 + col * 1000 + (row % 2 === 1 ? 500 : 0);
  const yFront = 3000 - row * 866;
  return { x, y: side === 0 ? yFront : ARENA_H - yFront };
}

function buffSum(u: Unit, stat: StatKey): number {
  // Gleicher Schlüssel: nur der stärkste wirkt (5.5, Stapelart 2); verschiedene addieren sich.
  const best = new Map<string, number>();
  for (const b of u.buffs) {
    if (b.stat !== stat) continue;
    const cur = best.get(b.key);
    if (cur === undefined || b.value > cur) best.set(b.key, b.value);
  }
  let s = 0;
  for (const v of best.values()) s += v;
  return s;
}

function addBuff(u: Unit, key: string, stat: StatKey, value: number, untilMs: number): void {
  // Erneuern (Stapelart 3): gleicher Schlüssel und gleicher Wert wird ersetzt.
  u.buffs = u.buffs.filter((b) => !(b.key === key && b.stat === stat));
  u.buffs.push({ key, stat, value, untilMs });
}

function scaledByPower(u: Unit, v: number): number {
  return Math.trunc((v * u.stats.power) / 1000);
}

export function attackSpeedOf(u: Unit): number {
  let pct = buffSum(u, 'attackSpeed') + u.auraAttackSpeedPm;
  const p = u.def.type.passive;
  if (p.kind === 'bloodrush') pct += Math.trunc((p.maxAttackSpeedPm * missingHpPm(u)) / 1000);
  pct = Math.max(pct, CAP_SLOW_PM);
  return Math.min(CAP_ATTACK_SPEED, Math.trunc((u.def.weapon.attackSpeed * (1000 + pct)) / 1000));
}

function moveSpeedOf(u: Unit): number {
  const pct = Math.max(buffSum(u, 'moveSpeed'), CAP_SLOW_PM);
  return Math.trunc((u.stats.speed * (1000 + pct)) / 1000);
}

function missingHpPm(u: Unit): number {
  return 1000 - Math.trunc((u.hp * 1000) / (u.maxHp * 1000));
}

function hpPm(u: Unit): number {
  return Math.trunc(u.hp / u.maxHp);
}

function spPm(u: Unit): number {
  return u.maxSp === 0 ? 1000 : Math.trunc(u.sp / u.maxSp);
}

// ---------- Aufbau ----------

export function createBattle(setup: BattleSetup): Battle {
  const units: Unit[] = [];
  let id = 0;
  for (const side of [0, 1] as const) {
    for (const p of setup.sides[side]) {
      const stats = p.arc.frames[p.frame];
      const maxSp = Math.trunc((stats.integrity * stats.spShare) / 1000);
      const maxHp = stats.integrity - maxSp;
      const pos = hexToPos(side, p.col, p.row);
      const w = p.arc.weapon;
      units.push({
        id: id++,
        side,
        def: p.arc,
        frame: p.frame,
        stats,
        arcClass: p.arc.type.arcClass,
        radius: p.arc.type.radius,
        x: pos.x,
        y: pos.y,
        maxHp,
        maxSp,
        hp: maxHp * 1000,
        sp: maxSp * 1000,
        alive: true,
        shutDown: false,
        targetId: null,
        attackProgress: 0,
        windup: null,
        channel: null,
        pulseCount: 0,
        pulseTimerMs: w.pulse.kind === 'time' ? w.pulse.ms : 0,
        pulseCharge: 0,
        abilityReady: false,
        nextAttackPerfect: false,
        lastShotTargetId: null,
        lastDamageMs: -1_000_000,
        buffs: [],
        auraAttackSpeedPm: 0,
        hardeningPm: 0,
        hardeningLastHitMs: 0,
        taunt: null,
        tauntImmuneUntilMs: 0,
        fireBuildup: 0,
        fireBuildupLastMs: 0,
        burnout: null,
        periodicTimerMs: p.arc.type.passive.kind === 'periodicShield' ? p.arc.type.passive.intervalMs : 0,
        damageDealt: 0,
        statusDamageDealt: 0,
        kills: 0,
      });
    }
  }
  return {
    ms: 0,
    rng: new Rng(setup.seed),
    units,
    impacts: [],
    events: [],
    outcome: null,
    wild: setup.wild ?? false,
    inputs: [...(setup.inputs ?? [])].sort((p, q) => p.ms - q.ms),
  };
}

/** Kann der Rebond-Impuls in diesem Kampf noch ausgelöst werden? */
export function canRebond(b: Battle): boolean {
  return b.wild && !b.outcome && !b.inputs.some((i) => i.kind === 'rebond');
}

/** Operator löst den Rebond-Impuls aus; wirkt zu Beginn des nächsten Schritts. */
export function triggerRebond(b: Battle): boolean {
  if (!canRebond(b)) return false;
  b.inputs.push({ ms: b.ms, kind: 'rebond' });
  return true;
}

function applyInputs(b: Battle, now: number): void {
  for (const inp of b.inputs) {
    if (inp.ms !== now || inp.kind !== 'rebond' || !b.wild) continue;
    const ids: number[] = [];
    for (const u of b.units) {
      if (!u.alive || u.side !== 1) continue;
      const integrity = (u.maxHp + u.maxSp) * 1000;
      if ((u.hp + u.sp) * 1000 <= integrity * REBOND_THRESHOLD_PM) {
        u.alive = false;
        u.shutDown = true;
        u.windup = null;
        u.channel = null;
        ids.push(u.id);
      }
    }
    b.events.push({ t: 'rebond', ms: now, shutDownIds: ids });
  }
}

function byId(b: Battle, id: number | null): Unit | null {
  if (id === null) return null;
  const u = b.units[id];
  return u && u.alive ? u : null;
}

// ---------- Zielwahl (5.6) ----------

const CLASS_RANK_DEFAULT: ArcClass[] = ['frontliner', 'dps', 'support', 'specialist'];

function chooseTarget(b: Battle, u: Unit): number | null {
  if (u.taunt) {
    const t = byId(b, u.taunt.byId);
    if (t) return t.id;
  }
  const tg = u.def.type.targeting;
  const order = tg.kind === 'classPriority' ? tg.order : CLASS_RANK_DEFAULT;
  let best: Unit | null = null;
  let bestKey: [number, number, number, number] | null = null;
  for (const e of b.units) {
    if (!e.alive || e.side === u.side) continue;
    const classRank = tg.kind === 'classPriority' ? order.indexOf(e.arcClass) : 0;
    const key: [number, number, number, number] = [
      classRank,
      Math.trunc(edgeDist(u, e)),
      hpPm(e),
      e.id, // feste Reihenfolge nach Aufstellungsplatz
    ];
    if (!bestKey || lexLess(key, bestKey)) {
      best = e;
      bestKey = key;
    }
  }
  return best ? best.id : null;
}

function lexLess(a: number[], b: number[]): boolean {
  for (let i = 0; i < a.length; i++) {
    const x = a[i]!;
    const y = b[i]!;
    if (x !== y) return x < y;
  }
  return false;
}

// ---------- Schritt ----------

export function step(b: Battle): void {
  if (b.outcome) return;
  const now = b.ms;
  const hits: Hit[] = [];

  applyInputs(b, now);
  expireAndAuras(b, now);
  phaseTargetsAndMove(b, now);
  phaseAttacks(b, now, hits);
  phaseImpacts(b, now, hits);
  const hitTaken = applyHits(b, now, hits);
  applyHitEffects(b, now, hits);
  phaseStatuses(b, now, hitTaken);
  phaseSupport(b, now);
  phaseDeaths(b, now, hits);

  b.ms += TICK_MS;
  const alive0 = b.units.some((u) => u.alive && u.side === 0);
  const alive1 = b.units.some((u) => u.alive && u.side === 1);
  if (!alive1 && alive0) b.outcome = 'victory';
  else if (!alive0) b.outcome = 'defeat'; // Gleichstand zählt gegen den Spieler
  else if (b.ms >= TIME_LIMIT_MS) b.outcome = 'defeat';
}

export function runToEnd(b: Battle): Outcome {
  while (!b.outcome) step(b);
  return b.outcome;
}

function expireAndAuras(b: Battle, now: number): void {
  for (const u of b.units) {
    if (!u.alive) continue;
    u.buffs = u.buffs.filter((x) => x.untilMs > now);
    if (u.taunt && (u.taunt.untilMs <= now || !byId(b, u.taunt.byId))) {
      u.taunt = null;
      u.tauntImmuneUntilMs = now + CONTROL_IMMUNITY_MS;
      u.targetId = null; // Neubewertung bei Ende der Provokation
    }
    u.auraAttackSpeedPm = 0;
  }
  // Auren: nur die stärkste wirkt
  for (const src of b.units) {
    const p = src.def.type.passive;
    if (!src.alive || p.kind !== 'attackSpeedAura') continue;
    const v = scaledByPower(src, p.valuePm);
    for (const a of b.units) {
      if (!a.alive || a.side !== src.side) continue;
      if (dist(a.x, a.y, src.x, src.y) <= p.radius) a.auraAttackSpeedPm = Math.max(a.auraAttackSpeedPm, v);
    }
  }
}

function phaseTargetsAndMove(b: Battle, now: number): void {
  for (const u of b.units) {
    if (!u.alive) continue;
    if (!byId(b, u.targetId)) u.targetId = chooseTarget(b, u);
    if (u.windup || u.channel) continue;
    const goal = moveGoal(b, u);
    if (!goal) continue;
    const d = dist(u.x, u.y, goal.x, goal.y);
    const want = d - goal.stopAt;
    if (want <= 0) continue;
    const stepLen = Math.min(want, Math.trunc((moveSpeedOf(u) * TICK_MS) / 100));
    u.x += Math.trunc(((goal.x - u.x) * stepLen) / d);
    u.y += Math.trunc(((goal.y - u.y) * stepLen) / d);
  }
  resolveCollisions(b);
  void now;
}

function moveGoal(b: Battle, u: Unit): { x: number; y: number; stopAt: number } | null {
  const t = byId(b, u.targetId);
  const range = u.def.weapon.range;
  const inRange = t !== null && edgeDist(u, t) <= range;
  const chase = t ? { x: t.x, y: t.y, stopAt: range - 100 + u.radius + t.radius } : null;
  const mv = u.def.type.movement;
  if (mv.kind === 'behindFront' || mv.kind === 'nearAllies') {
    if (inRange) return null;
    const allies = b.units.filter(
      (a) => a.alive && a.side === u.side && a.id !== u.id && (mv.kind === 'nearAllies' || a.arcClass === 'frontliner'),
    );
    if (allies.length === 0) return chase;
    let sx = 0;
    let sy = 0;
    for (const a of allies) {
      sx += a.x;
      sy += a.y;
    }
    const back = mv.kind === 'behindFront' ? 1500 : 0;
    const ax = Math.trunc(sx / allies.length);
    const ay = Math.trunc(sy / allies.length) + (u.side === 0 ? -back : back);
    if (dist(u.x, u.y, ax, ay) > 600) return { x: ax, y: ay, stopAt: 300 };
    return chase;
  }
  if (inRange) return null;
  return chase;
}

function resolveCollisions(b: Battle): void {
  const alive = b.units.filter((u) => u.alive);
  for (let iter = 0; iter < 3; iter++) {
    for (let i = 0; i < alive.length; i++) {
      for (let j = i + 1; j < alive.length; j++) {
        const a = alive[i]!;
        const c = alive[j]!;
        let dx = c.x - a.x;
        let dy = c.y - a.y;
        let d = Math.sqrt(dx * dx + dy * dy);
        const min = a.radius + c.radius;
        if (d >= min) continue;
        if (d === 0) {
          dx = 1;
          dy = 0;
          d = 1;
        }
        const overlap = Math.ceil(min - d);
        const aFixed = a.def.type.movement.kind === 'holdNoYield';
        const cFixed = c.def.type.movement.kind === 'holdNoYield';
        let wa = 500;
        if (aFixed && !cFixed) wa = 0;
        else if (cFixed && !aFixed) wa = 1000;
        const pa = Math.trunc((overlap * wa) / 1000);
        const pc = overlap - pa;
        a.x -= Math.trunc((dx * pa) / d);
        a.y -= Math.trunc((dy * pa) / d);
        c.x += Math.trunc((dx * pc) / d);
        c.y += Math.trunc((dy * pc) / d);
      }
    }
    for (const u of alive) {
      u.x = clamp(u.x, u.radius, ARENA_W - u.radius);
      u.y = clamp(u.y, u.radius, ARENA_H - u.radius);
    }
  }
}

// ---------- Angriffe und Fähigkeiten ----------

function phaseAttacks(b: Battle, now: number, hits: Hit[]): void {
  for (const u of b.units) {
    if (!u.alive) continue;
    const w = u.def.weapon;

    // Pulse fortschreiben (Timepuls läuft unabhängig vom Attackspeed)
    if (w.pulse.kind === 'time' && !u.abilityReady && !u.channel) {
      u.pulseTimerMs -= TICK_MS;
      if (u.pulseTimerMs <= 0) u.abilityReady = true;
    }

    // Kanalisierte Fähigkeit (Dauerschnitt)
    if (u.channel) {
      if (now >= u.channel.nextTickMs) {
        const t = byId(b, u.targetId);
        if (t && w.ability.kind === 'beam') {
          lineHits(b, u, t.x - u.x, t.y - u.y, w.range, w.ability.width, w.ability.damage, w, false, false, hits);
        }
        u.channel.nextTickMs += w.ability.kind === 'beam' ? w.ability.tickMs : 1000;
      }
      if (now >= u.channel.endMs) u.channel = null;
      continue;
    }

    // Fähigkeit auslösen, sobald kein Angriff läuft (kein Animation-Cancel, 5.3)
    if (u.abilityReady && !u.windup && tryCastAbility(b, u, now, hits)) {
      u.abilityReady = false;
      if (w.pulse.kind === 'time') u.pulseTimerMs = w.pulse.ms;
      b.events.push({ t: 'ability', ms: now, unitId: u.id, kind: w.ability.kind });
      if (u.channel) continue;
    }

    // Normaler Angriff
    if (u.windup) {
      if (now >= u.windup.endMs) {
        const t = byId(b, u.windup.targetId);
        u.windup = null;
        if (t && edgeDist(u, t) <= w.range + 500) fire(b, u, t, now);
        // Ziel tot → Angriff bricht ab, Volltreffer bleibt erhalten (5.4)
      }
      continue;
    }
    u.attackProgress = Math.min(100_000, u.attackProgress + TICK_MS * attackSpeedOf(u));
    const t = byId(b, u.targetId);
    if (t && u.attackProgress >= 100_000 && edgeDist(u, t) <= w.range) {
      u.attackProgress -= 100_000;
      u.windup = { endMs: now + w.windupMs, targetId: t.id };
      if (w.windupMs === 0) {
        u.windup = null;
        fire(b, u, t, now);
      }
    }
  }
}

function fire(b: Battle, u: Unit, t: Unit, now: number): void {
  const w = u.def.weapon;
  let perfectCount = 0;
  if (u.def.type.passive.kind === 'firstShotPerfect' && u.lastShotTargetId !== t.id) perfectCount++;
  if (u.nextAttackPerfect) {
    perfectCount++;
    u.nextAttackPerfect = false;
  }
  u.lastShotTargetId = t.id;
  let travel = 0;
  const d = Math.max(0, edgeDist(u, t));
  if (w.delivery === 'laser') travel = w.buildupMs ?? 0;
  else if (w.delivery !== 'melee' && w.projectileSpeed) travel = Math.trunc((d * 1000) / w.projectileSpeed);
  const atMs = now + travel;
  b.impacts.push({ atMs, attackerId: u.id, targetId: t.id, dirX: t.x - u.x, dirY: t.y - u.y, perfectCount });
  b.events.push({ t: 'fire', ms: now, attackerId: u.id, targetId: t.id, impactMs: atMs, perfect: perfectCount > 0 });
}

function tryCastAbility(b: Battle, u: Unit, now: number, hits: Hit[]): boolean {
  const a = u.def.weapon.ability;
  const w = u.def.weapon;
  switch (a.kind) {
    case 'slam': {
      const targets = b.units.filter(
        (e) => e.alive && e.side !== u.side && dist(u.x, u.y, e.x, e.y) <= a.radius + e.radius,
      );
      if (targets.length === 0) return false;
      for (const e of targets) hits.push(mkHit(u, e, a.damage, w.damageType, 0, 0, false, false, a.tauntMs));
      return true;
    }
    case 'overdrive': {
      const t = byId(b, u.targetId);
      if (!t || edgeDist(u, t) > w.range) return false;
      addBuff(u, 'overdrive', 'attackSpeed', a.attackSpeedPm, now + a.durationMs);
      const cost = Math.trunc((u.hp * a.hpCostPm) / 1000);
      u.hp = Math.max(1000, u.hp - cost); // nie tödlich
      return true;
    }
    case 'nextAttackPerfect':
      u.nextAttackPerfect = true;
      return true;
    case 'beam': {
      const t = byId(b, u.targetId);
      if (!t || edgeDist(u, t) > w.range) return false;
      u.channel = { endMs: now + a.durationMs, nextTickMs: now };
      return true;
    }
    case 'sealShield': {
      let best: Unit | null = null;
      for (const al of b.units) {
        if (!al.alive || al.side !== u.side) continue;
        if (!best || spPm(al) < spPm(best)) best = al;
      }
      if (!best) return false;
      giveShield(best, scaledByPower(u, a.amount));
      addBuff(best, 'seal', 'shieldgate', scaledByPower(u, a.shieldgate), now + a.durationMs);
      return true;
    }
    case 'turbo': {
      for (const al of b.units) {
        if (!al.alive || al.side !== u.side || dist(u.x, u.y, al.x, al.y) > a.radius) continue;
        addBuff(al, 'turbo', 'attackSpeed', scaledByPower(u, a.attackSpeedPm), now + a.durationMs);
        addBuff(al, 'turbo', 'moveSpeed', scaledByPower(u, a.moveSpeedPm), now + a.durationMs);
      }
      return true;
    }
  }
}

function giveShield(u: Unit, amount: number): void {
  const cap = u.maxSp * (1000 + OVERSHIELD_PM);
  u.sp = Math.min(cap, u.sp + amount * 1000);
}

function mkHit(
  a: Unit,
  t: Unit,
  damage: number,
  damageType: DamageType,
  boostPm: number,
  fire: number,
  perfect: boolean,
  isBasic: boolean,
  tauntMs = 0,
): Hit {
  const w = a.def.weapon;
  return {
    attacker: a,
    target: t,
    damage,
    damageType,
    boostPm,
    penetration: isBasic ? (w.penetration ?? 0) : 0,
    shieldbreaker: isBasic ? (w.shieldbreaker ?? 0) : 0,
    fire,
    perfect,
    isBasic,
    tauntMs,
  };
}

/** Alle Gegner in einer Linie ab dem Angreifer (Lancer). */
function lineHits(
  b: Battle,
  u: Unit,
  dx: number,
  dy: number,
  range: number,
  width: number,
  damage: number,
  w: WeaponDef,
  isBasic: boolean,
  perfect: boolean,
  hits: Hit[],
  perfectCount = 0,
): number {
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const reach = range + u.radius;
  const victims: { e: Unit; along: number }[] = [];
  for (const e of b.units) {
    if (!e.alive || e.side === u.side) continue;
    const rx = e.x - u.x;
    const ry = e.y - u.y;
    const along = (rx * dx + ry * dy) / len;
    if (along < 0 || along > reach + e.radius) continue;
    const perp = Math.abs(rx * dy - ry * dx) / len;
    if (perp <= width / 2 + e.radius) victims.push({ e, along: Math.trunc(along) });
  }
  victims.sort((p, q) => p.along - q.along || p.e.id - q.e.id);
  const p = u.def.type.passive;
  const focus = p.kind === 'focusing' ? Math.min(p.maxPm, p.perExtraPm * Math.max(0, victims.length - 1)) : 0;
  for (const { e } of victims) {
    hits.push(
      mkHit(u, e, damage, w.damageType, focus + perfectCount * 1000, w.element?.power ?? 0, perfect, isBasic),
    );
  }
  return victims.length;
}

function phaseImpacts(b: Battle, now: number, hits: Hit[]): void {
  const due = b.impacts.filter((i) => i.atMs <= now);
  if (due.length === 0) return;
  b.impacts = b.impacts.filter((i) => i.atMs > now);
  for (const imp of due) {
    const a = b.units[imp.attackerId]!;
    const w = a.def.weapon;
    const pc = imp.perfectCount;
    let n = 0;
    if (w.shape.kind === 'line') {
      if (!a.alive) continue;
      n = lineHits(b, a, imp.dirX, imp.dirY, w.range, w.shape.width, w.damage, w, true, pc > 0, hits, pc);
    } else {
      const t = byId(b, imp.targetId);
      if (!t) continue; // Ziel tot → verpufft
      const k = w.hitsPerAttack ?? 1;
      for (let i = 0; i < k; i++) {
        hits.push(mkHit(a, t, w.damage, w.damageType, pc * 1000, w.element?.power ?? 0, pc > 0, true));
      }
      n = 1;
    }
    // Attackpuls zählt Angriffe, die mindestens ein Ziel treffen
    if (n > 0 && w.pulse.kind === 'attack' && a.alive && !a.abilityReady) {
      a.pulseCount++;
      if (a.pulseCount >= w.pulse.n) {
        a.pulseCount = 0;
        a.abilityReady = true;
      }
    }
  }
}

// ---------- Schaden (5.4) ----------

function damageBoostPm(h: Hit): number {
  let boost = h.boostPm;
  const p = h.attacker.def.type.passive;
  if (p.kind === 'bloodrush') boost += Math.trunc((p.maxDamagePm * missingHpPm(h.attacker)) / 1000);
  if (h.fire > 0 && h.target.burnout) boost += BURNOUT_FIRE_BOOST_PM;
  return boost;
}

/** Wendet alle Treffer an (Momentaufnahme: Werte vom Schrittbeginn). Liefert Treffer je Ziel. */
function applyHits(b: Battle, now: number, hits: Hit[]): Map<number, number> {
  const taken = new Map<number, number>();
  // Momentaufnahme der Verteidigungswerte
  const snap = new Map<number, { armor: number; shieldgate: number; dr: number }>();
  for (const u of b.units) {
    if (!u.alive) continue;
    snap.set(u.id, {
      armor: u.stats.armor,
      shieldgate: Math.min(CAP_SHIELDGATE, buffSum(u, 'shieldgate')),
      dr: Math.min(CAP_DR_PM, u.hardeningPm),
    });
  }
  for (const h of hits) {
    const t = h.target;
    const s = snap.get(t.id);
    if (!s) continue;
    // 1. Rohschaden in Milli
    let r = h.damage * h.attacker.stats.power; // = Schaden × Power(‰) → Milli
    r = Math.trunc((r * (1000 + damageBoostPm(h))) / 1000);
    // 2. Allgemeine Reduktion
    r = Math.trunc((r * (1000 - s.dr)) / 1000);
    // 3. Schild
    const armor = Math.min(CAP_ARMOR, Math.max(0, s.armor - h.penetration));
    const gate = Math.max(0, s.shieldgate - h.shieldbreaker);
    const fS = h.damageType === 'kinetic' ? 800 : 1000 - gate * 10;
    const fL = h.damageType === 'kinetic' ? 1000 - armor * 10 : 800;
    let shieldPart = 0;
    let hpPart = 0;
    const shieldWant = Math.trunc((r * fS) / 1000);
    if (shieldWant <= t.sp) {
      shieldPart = shieldWant;
    } else {
      shieldPart = t.sp;
      const used = fS > 0 ? Math.trunc((t.sp * 1000) / fS) : r;
      hpPart = Math.trunc(((r - used) * fL) / 1000);
    }
    // Rundung einmal pro Treffer, abrunden, mindestens 1. Bricht der Schild, nimmt er den Rest ganz.
    const breaks = shieldWant > t.sp;
    let spLoss = breaks ? t.sp : Math.trunc(shieldPart / 1000) * 1000;
    let hpLoss = Math.trunc(hpPart / 1000) * 1000;
    if (spLoss + hpLoss < 1000) {
      if (t.sp >= 1000) spLoss = 1000;
      else hpLoss = 1000;
    }
    t.sp -= spLoss;
    t.hp -= hpLoss;
    const sd = Math.trunc(spLoss / 1000);
    const hd = hpLoss / 1000;
    t.lastDamageMs = now;
    const total = sd + hd;
    h.attacker.damageDealt += total;
    taken.set(t.id, (taken.get(t.id) ?? 0) + 1);
    b.events.push({
      t: 'hit',
      ms: now,
      attackerId: h.attacker.id,
      targetId: t.id,
      shield: sd,
      hp: hd,
      perfect: h.perfect,
    });
  }
  return taken;
}

function applyHitEffects(b: Battle, now: number, hits: Hit[]): void {
  for (const h of hits) {
    const a = h.attacker;
    const t = h.target;
    // Combatpuls: eigener Treffer +x, erlittener Treffer +y
    const pa = a.def.weapon.pulse;
    if (pa.kind === 'combat' && a.alive && !a.abilityReady) {
      a.pulseCharge += pa.perHitDealt;
      if (a.pulseCharge >= pa.trigger) {
        a.pulseCharge = 0;
        a.abilityReady = true;
      }
    }
    if (t.hp <= 0) continue; // Effekte auf das tote Ziel lösen nicht aus
    const pt = t.def.weapon.pulse;
    if (pt.kind === 'combat' && !t.abilityReady) {
      t.pulseCharge += pt.perHitTaken;
      if (t.pulseCharge >= pt.trigger) {
        t.pulseCharge = 0;
        t.abilityReady = true;
      }
    }
    const tp = t.def.type.passive;
    if (tp.kind === 'hardening') {
      t.hardeningPm = Math.min(tp.maxPm, t.hardeningPm + tp.perHitPm);
      t.hardeningLastHitMs = now;
    }
    if (h.fire > 0) {
      t.fireBuildup += h.fire;
      t.fireBuildupLastMs = now;
      while (t.fireBuildup >= 100) {
        t.fireBuildup -= 100;
        const base = t.burnout && t.burnout.untilMs > now ? t.burnout.untilMs : now;
        const until = Math.min(now + BURNOUT_MAX_MS, base + BURNOUT_ADD_MS);
        t.burnout = { untilMs: until, nextTickMs: t.burnout?.nextTickMs ?? now + BURNOUT_TICK_MS, ownerId: a.id };
      }
    }
    if (h.tauntMs > 0 && !t.taunt && t.tauntImmuneUntilMs <= now) {
      t.taunt = { byId: a.id, untilMs: now + h.tauntMs };
      t.targetId = a.id;
      t.windup = null;
    }
  }
  void b;
}

// ---------- Stati, Kernschmelze ----------

function statusDamage(b: Battle, now: number, t: Unit, amountMilli: number, src: Unit | null, kind: 'burnout' | 'meltdown'): void {
  let rest = amountMilli;
  const s = Math.min(t.sp, rest);
  t.sp -= s;
  rest -= s;
  t.hp -= rest;
  t.lastDamageMs = now;
  if (src) src.statusDamageDealt += Math.trunc(amountMilli / 1000);
  if (src) src.damageDealt += Math.trunc(amountMilli / 1000);
  b.events.push({ t: 'status', ms: now, targetId: t.id, amount: Math.trunc(amountMilli / 1000), kind });
}

function phaseStatuses(b: Battle, now: number, _taken: Map<number, number>): void {
  for (const u of b.units) {
    if (!u.alive) continue;
    const p = u.def.type.passive;
    if (p.kind === 'hardening' && u.hardeningPm > 0 && now - u.hardeningLastHitMs >= p.decayMs) u.hardeningPm = 0;
    if (u.fireBuildup > 0 && now - u.fireBuildupLastMs >= BUILDUP_DECAY_DELAY_MS) {
      u.fireBuildup = Math.max(0, u.fireBuildup - 10); // zerfällt zügig (PH)
    }
    if (u.burnout) {
      while (u.burnout && u.burnout.nextTickMs <= now && u.burnout.nextTickMs <= u.burnout.untilMs) {
        statusDamage(b, now, u, BURNOUT_TICK_DAMAGE * 1000, b.units[u.burnout.ownerId] ?? null, 'burnout');
        u.burnout.nextTickMs += BURNOUT_TICK_MS;
      }
      if (u.burnout.untilMs <= now) u.burnout = null;
    }
    if (now >= MELTDOWN_START_MS) {
      // PH-Kurve: 1 %/s ab 90 s, +0,2 %-Punkte je Sekunde
      const ratePm = 10 + 2 * Math.trunc((now - MELTDOWN_START_MS) / 1000);
      const hpLoss = Math.trunc((u.maxHp * ratePm * TICK_MS) / 1000);
      const spLoss = Math.trunc((u.maxSp * ratePm * TICK_MS) / 1000);
      u.sp = Math.max(0, u.sp - spLoss);
      u.hp -= hpLoss;
      u.lastDamageMs = now;
      if (hpLoss > 0) b.events.push({ t: 'status', ms: now, targetId: u.id, amount: Math.trunc(hpLoss / 1000), kind: 'meltdown' });
    }
  }
}

// ---------- Reparatur und Schild ----------

function phaseSupport(b: Battle, now: number): void {
  for (const u of b.units) {
    if (!u.alive || u.hp <= 0) continue;
    const p = u.def.type.passive;
    if (p.kind === 'periodicShield') {
      u.periodicTimerMs -= TICK_MS;
      if (u.periodicTimerMs <= 0) {
        u.periodicTimerMs += p.intervalMs;
        let best: Unit | null = null;
        for (const prefFront of [true, false]) {
          for (const al of b.units) {
            if (!al.alive || al.hp <= 0 || al.side !== u.side) continue;
            if (prefFront && al.arcClass !== 'frontliner') continue;
            if (!best || spPm(al) < spPm(best)) best = al;
          }
          if (best) break;
        }
        if (best) giveShield(best, scaledByPower(u, p.amount));
      }
    }
    // Schildregeneration (Overshield regeneriert nicht)
    const rec = u.stats.recovery;
    if (u.sp < u.maxSp * 1000 && now - u.lastDamageMs >= Math.trunc(REGEN_DELAY_CONST / rec)) {
      const perTick = Math.trunc((u.maxSp * rec * 3) / 100); // 6 % × rec/100 je s → Milli je 50 ms
      u.sp = Math.min(u.maxSp * 1000, u.sp + perTick);
    }
  }
}

function phaseDeaths(b: Battle, now: number, hits: Hit[]): void {
  for (const u of b.units) {
    if (!u.alive || u.hp > 0) continue;
    u.alive = false;
    u.hp = 0;
    u.windup = null;
    u.channel = null;
    b.events.push({ t: 'death', ms: now, unitId: u.id });
    // Alle Angreifer, die im tödlichen Schritt trafen, bekommen den Kill
    const killers = new Set<number>();
    for (const h of hits) if (h.target.id === u.id) killers.add(h.attacker.id);
    for (const k of killers) b.units[k]!.kills++;
  }
}
