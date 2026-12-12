// Headless-Kampfsimulation (deterministisch, fester Zeitschritt). Regeln: docs/game-design.md Kap. 5.
// Keine Grafik, kein DOM. Ganzzahlige Rechnung; Leben/Schild intern in Milli-Punkten.
import type { ArcClass, ArcDef, Battleframe, DamageType, ElementDef, FrameStats, PassiveDef, TargetingDef, WeaponDef } from './defs';
import { Rng } from './rng';
import { contain, edgeClearance, losBlocked, RECT_ARENA, slotPos, type ArenaDef } from './arena';

export const TICK_MS = 50; // 20 Schritte pro Sekunde (5.6)
export const ARENA_W = RECT_ARENA.w; // längliche Arena (3.3)
export const ARENA_H = RECT_ARENA.h;
export const MELTDOWN_START_MS = 120_000; // 5.6: 120 s (vorher 90 s)
/** Sicherheitsgrenze nach Beginn der Kernschmelze (die Kurve beendet jeden Kampf deutlich früher). */
export const TIME_LIMIT_AFTER_MELTDOWN_MS = 180_000;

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
// Terra (5.4, ENTWURF 7.12.2026): Stapel, bei 3 Stapeln Beben = 8 % max. Leben direkt aufs Leben + Erschütterung
const TERRA_STACKS_FOR_QUAKE = 3;
const TERRA_STACK_MS = 4000; // PH: Standarddauer, jeder neue Stapel erneuert
const TERRA_QUAKE_PM = 80; // 8 % des max. Lebens
const TERRA_IMMUNE_MS = 5000;
/** Werte der Elementar-Stati für die Balancing-Tabelle (tools/werte-export.ts). */
export const STATUS_WERTE = {
  buildupDecayDelayMs: BUILDUP_DECAY_DELAY_MS,
  buildupDecayPerTick: 10,
  tickMs: TICK_MS,
  burnoutTickMs: BURNOUT_TICK_MS,
  burnoutTickDamage: BURNOUT_TICK_DAMAGE,
  burnoutAddMs: BURNOUT_ADD_MS,
  burnoutMaxMs: BURNOUT_MAX_MS,
  burnoutFireBoostPm: BURNOUT_FIRE_BOOST_PM,
  terraStacksForQuake: TERRA_STACKS_FOR_QUAKE,
  terraStackMs: TERRA_STACK_MS,
  terraQuakePm: TERRA_QUAKE_PM,
  terraImmuneMs: TERRA_IMMUNE_MS,
};
// Schildregeneration (5.4): Verzögerung = 800 ÷ Recovery s, Rate = 3 % max SP × Recovery ÷ 100 je s
const REGEN_DELAY_CONST = 800_000;
const REGEN_RATE_PM = 30; // 3 % je s

export type Side = 0 | 1;
export type StatusDamageKind = 'burnout' | 'meltdown' | 'quake';

export interface Placement {
  arc: ArcDef;
  frame: Battleframe;
  /** Hexfeld der Aufstellung: Spalte 0..6 (ungerade Reihen 0..5), Reihe 0 = vorn. */
  col: number;
  row: number;
  /** Leben zu Kampfbeginn in Promille des Maximums (Verschleiß, Abnutzung im Einsatz). Standard 1000. */
  hpPm?: number;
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
  /** Nur für Balancing-Versuche: anderer Beginn der Kernschmelze. */
  meltdownStartMs?: number;
  /** Arena (Form, Hindernisse, Zaun, Begegnungsart). Standard: längliche Arena 7 × 14, frontal. */
  arena?: ArenaDef;
  /**
   * KI [Prototyp 12.12.2026, nur Simulator]: 'classic' = Zielregeln je Typ, Stehenbleiben in Reichweite (bisher).
   * 'natural' = eine Zielregel für alle (nächster Gegner, Ziel wird gehalten), Notwehr, Fernkämpfer kiten.
   */
  ai?: AiMode;
  /** Nur Simulator: Schaden skalieren (‰, 1000 = normal), um kürzere Kämpfe anzusehen. */
  damagePm?: number;
  sides: [Placement[], Placement[]];
}

export type AiMode = 'classic' | 'natural';

/** Gebrochen (Rüstung 0) nach Verschieben gegen den Zaun oder auf einen anderen ARC, Dauer in ms (PH). */
export const BROKEN_MS = 4000;

type StatKey = 'attackSpeed' | 'moveSpeed' | 'shieldgate' | 'damageReduction' | 'wallShare';

interface Buff {
  key: string;
  stat: StatKey;
  /** Promille (attackSpeed, moveSpeed, damageReduction, wallShare), Prozentpunkte bei shieldgate. */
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
  /** Bis hierhin (ms) läuft die Fähigkeits-Animation: kein Angriff, keine Bewegung, kein Attack- oder Combatpuls (5.3). */
  abilityAnimUntilMs: number;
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
  terraBuildup: number;
  terraBuildupLastMs: number;
  /** Terra-Stapel (bis 3) und bis wann sie halten. */
  terraStacks: number;
  terraStacksUntilMs: number;
  /** Nach einem Beben: bis dahin keine Terra-Belastung und kein neues Beben. */
  quakeImmuneUntilMs: number;
  periodicTimerMs: number;
  /** Kann bis dahin nicht verschoben werden (Wurzeln schlagen). */
  rootedUntilMs: number;
  /** Gebrochen bis dahin: Rüstung 0. */
  brokenUntilMs: number;
  /** Heliostat: Ziel und Beginn des Aufheizens. */
  heatTargetId: number | null;
  heatStartMs: number;
  /** Warden: Partner der Bindung (nächster ARC bei der Aufstellung). */
  bindPartnerId: number | null;
  /** Waffenmerkmal pounce: Sprung auf einen verschobenen Gegner (Ziel und Ende). */
  pounce: { targetId: number; untilMs: number } | null;
  /** Natürliche KI: läuft gerade auf ihr Ziel zu und hört erst ein Stück innerhalb der Reichweite auf (Hysterese). */
  closing: boolean;
  // Auswertung
  repairDone: number;
  shieldGiven: number;
  damageDealt: number;
  statusDamageDealt: number;
  kills: number;
}

export type BattleEvent =
  | { t: 'fire'; ms: number; attackerId: number; targetId: number; impactMs: number; perfect: boolean }
  | { t: 'hit'; ms: number; attackerId: number; targetId: number; shield: number; hp: number; perfect: boolean }
  | { t: 'status'; ms: number; targetId: number; amount: number; kind: StatusDamageKind }
  | { t: 'stagger'; ms: number; targetId: number }
  | { t: 'ability'; ms: number; unitId: number; kind: string }
  | { t: 'death'; ms: number; unitId: number }
  | { t: 'rebond'; ms: number; shutDownIds: number[] }
  | { t: 'redirect'; ms: number; fromId: number; toId: number; amount: number }
  | { t: 'chain'; ms: number; attackerId: number; targetIds: number[] }
  | { t: 'repair'; ms: number; sourceId: number; targetId: number; amount: number }
  | { t: 'pull'; ms: number; sourceId: number; targetId: number }
  | { t: 'pounce'; ms: number; sourceId: number; targetId: number }
  | { t: 'broken'; ms: number; targetId: number }
  | { t: 'shield'; ms: number; sourceId: number; targetId: number; amount: number };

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
  terra: number;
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
  meltdownStartMs: number;
  arena: ArenaDef;
  ai: AiMode;
  damagePm: number;
}

// ---------- Hilfen ----------

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.sqrt((ax - bx) * (ax - bx) + (ay - by) * (ay - by));
}

function edgeDist(a: Unit, b: Unit): number {
  return dist(a.x, a.y, b.x, b.y) - a.radius - b.radius;
}


/** Hexfeld → Position in der Standard-Arena (7 × 14, frontal). */
export function hexToPos(side: Side, col: number, row: number): { x: number; y: number } {
  return slotPos(RECT_ARENA, side, col, row);
}

/** Kann u sein Ziel jetzt angreifen? Reichweite und – für Fernkampf – freie Sichtlinie (Hindernisse). */
function inReach(b: Battle, u: Unit, t: Unit): boolean {
  if (edgeDist(u, t) > u.def.weapon.range) return false;
  if (u.def.weapon.delivery === 'melee' || b.arena.obstacles.length === 0) return true;
  return !losBlocked(b.arena, u.x, u.y, t.x, t.y);
}

/** Hindernisse und Arena-Rand: Einheit hinausschieben bzw. zurückhalten. */
function confine(b: Battle, u: Unit): void {
  for (const o of b.arena.obstacles) {
    const need = o.r + u.radius;
    const dx = u.x - o.x;
    const dy = u.y - o.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d >= need) continue;
    if (d === 0) {
      u.x = o.x + need;
      continue;
    }
    u.x = o.x + Math.ceil((dx * need) / d);
    u.y = o.y + Math.ceil((dy * need) / d);
  }
  const p = contain(b.arena, u.x, u.y, u.radius);
  u.x = p.x;
  u.y = p.y;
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

/** Bedarf für Schildgaben (Waffenmerkmal shieldByNeed): das Schwächere aus Leben und Schild in Promille. */
function needPm(u: Unit): number {
  return Math.min(hpPm(u), Math.min(1000, spPm(u)));
}

/** Ziel einer Schildgabe: ohne Merkmal das mit dem geringsten Schild in %, mit shieldByNeed das mit dem geringsten Bedarf-Wert. */
function shieldKey(giver: Unit, al: Unit): number {
  return giver.def.weapon.trait?.kind === 'shieldByNeed' ? needPm(al) : spPm(al);
}

/** Menge einer Schildgabe: Power, bei shieldByNeed zusätzlich bis +maxBonusPm je nach Bedarf des Ziels. */
function shieldAmount(giver: Unit, target: Unit, base: number): number {
  const v = scaledByPower(giver, base);
  const tr = giver.def.weapon.trait;
  if (tr?.kind !== 'shieldByNeed') return v;
  return Math.trunc((v * (1000 + Math.trunc((tr.maxBonusPm * (1000 - needPm(target))) / 1000))) / 1000);
}

// ---------- Aufbau ----------

export function createBattle(setup: BattleSetup): Battle {
  const arena = setup.arena ?? RECT_ARENA;
  const units: Unit[] = [];
  let id = 0;
  for (const side of [0, 1] as const) {
    const n = setup.sides[side].length;
    for (const [i, p] of setup.sides[side].entries()) {
      const stats = p.arc.frames[p.frame];
      const maxSp = Math.trunc((stats.integrity * stats.spShare) / 1000);
      const maxHp = stats.integrity - maxSp;
      const raw = slotPos(arena, side, p.col, p.row, { i, n });
      const pos = contain(arena, raw.x, raw.y, p.arc.type.radius);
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
        hp: Math.max(1000, Math.trunc((maxHp * 1000 * Math.min(1000, p.hpPm ?? 1000)) / 1000)),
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
        abilityAnimUntilMs: 0,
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
        terraBuildup: 0,
        terraBuildupLastMs: 0,
        terraStacks: 0,
        terraStacksUntilMs: 0,
        quakeImmuneUntilMs: 0,
        periodicTimerMs: 'intervalMs' in p.arc.type.passive ? p.arc.type.passive.intervalMs : 0,
        rootedUntilMs: 0,
        brokenUntilMs: 0,
        heatTargetId: null,
        heatStartMs: 0,
        bindPartnerId: null,
        pounce: null,
        closing: false,
        repairDone: 0,
        shieldGiven: 0,
        damageDealt: 0,
        statusDamageDealt: 0,
        kills: 0,
      });
    }
  }
  // Warden-Bindung: nächster ARC bei der Aufstellung; bei Gleichstand der weiter vorne (3.3)
  for (const w of units) {
    if (w.def.type.passive.kind !== 'binding') continue;
    let best: Unit | null = null;
    let bestKey: number[] | null = null;
    for (const a of units) {
      if (a.side !== w.side || a.id === w.id) continue;
      const front = w.side === 0 ? -a.y : a.y;
      const key = [Math.trunc(dist(a.x, a.y, w.x, w.y)), front, a.id];
      if (!bestKey || lexLess(key, bestKey)) {
        best = a;
        bestKey = key;
      }
    }
    w.bindPartnerId = best ? best.id : null;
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
    meltdownStartMs: setup.meltdownStartMs ?? MELTDOWN_START_MS,
    arena,
    ai: setup.ai ?? 'classic',
    damagePm: setup.damagePm ?? 1000,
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

function chooseTarget(b: Battle, u: Unit): number | null {
  if (u.taunt) {
    const t = byId(b, u.taunt.byId);
    if (t) return t.id;
  }
  const tg = u.def.type.targeting;
  let best: Unit | null = null;
  let bestKey: number[] | null = null;
  for (const e of b.units) {
    if (!e.alive || e.side === u.side) continue;
    // Typ-Regel zuerst, dann Grundregel: nächster, niedrigstes Leben in %, feste Reihenfolge
    const key = [
      ...(b.ai === 'natural' ? [] : targetPriority(b, tg, e)),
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

/** Gefährlichkeit = Waffen-Rohschaden pro 100 s (Schaden × Treffer × Attackspeed × Power). */
function danger(u: Unit): number {
  const w = u.def.weapon;
  return Math.trunc((w.damage * (w.hitsPerAttack ?? 1) * w.attackSpeed * u.stats.power) / 1000);
}

function targetPriority(b: Battle, tg: TargetingDef, e: Unit): number[] {
  switch (tg.kind) {
    case 'nearest':
      return [];
    case 'classPriority':
      return [tg.order.indexOf(e.arcClass)];
    case 'dangerousMelee':
      return [e.def.weapon.delivery === 'melee' ? 0 : 1, -danger(e)];
    case 'mostIntegrity':
      return [-(e.maxHp + e.maxSp)];
    case 'mostClustered': {
      let n = 0;
      for (const o of b.units) if (o.alive && o.side === e.side && o.id !== e.id && edgeDist(o, e) <= tg.radius) n++;
      return [-n];
    }
  }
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
  else if (b.ms >= b.meltdownStartMs + TIME_LIMIT_AFTER_MELTDOWN_MS) b.outcome = 'defeat';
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
      if (dist(a.x, a.y, src.x, src.y) <= p.radius + src.radius) a.auraAttackSpeedPm = Math.max(a.auraAttackSpeedPm, v);
    }
  }
}

function phaseTargetsAndMove(b: Battle, now: number): void {
  // Momentaufnahme: alle wählen Ziel und Schritt anhand der Positionen vom Schrittbeginn,
  // erst danach wird bewegt. So hat keine Seite einen Vorteil durch die Reihenfolge.
  for (const u of b.units) {
    if (u.alive && !byId(b, u.targetId)) u.targetId = chooseTarget(b, u);
  }
  if (b.ai === 'natural' && now % RETARGET_EVERY_MS === 0) {
    const next = b.units.map((u) => (u.alive ? naturalRetarget(b, u) : null));
    b.units.forEach((u, i) => {
      if (next[i] !== null && next[i] !== undefined) u.targetId = next[i]!;
    });
  }
  const moves: { u: Unit; dx: number; dy: number }[] = [];
  for (const u of b.units) {
    if (!u.alive || u.windup || u.channel || now < u.abilityAnimUntilMs) continue;
    const goal = moveGoal(b, u);
    if (!goal) continue;
    const d = dist(u.x, u.y, goal.x, goal.y);
    const want = d - goal.stopAt;
    if (want <= 0) continue;
    const stepLen = Math.min(want, Math.trunc((moveSpeedOf(u) * TICK_MS * (goal.speedPm ?? 1000)) / 100_000));
    const dir = steer(b, u, goal.x, goal.y, d);
    moves.push({ u, dx: Math.trunc(dir.x * stepLen), dy: Math.trunc(dir.y * stepLen) });
  }
  for (const m of moves) {
    m.u.x += m.dx;
    m.u.y += m.dy;
  }
  resolveCollisions(b, now);
}

/**
 * Richtung (Einheitsvektor) zum Ziel; liegt ein Hindernis im Weg, entlang seiner Tangente ausweichen
 * (zur Seite, auf der das Ziel liegt; bei Gleichstand links). Ohne Hindernisse: gerade Linie.
 */
function steer(b: Battle, u: Unit, gx: number, gy: number, d: number): { x: number; y: number } {
  const dx = (gx - u.x) / d;
  const dy = (gy - u.y) / d;
  let block: { x: number; y: number; r: number } | null = null;
  let bestT = Infinity;
  for (const o of b.arena.obstacles) {
    const need = o.r + u.radius + 60;
    const t = (o.x - u.x) * dx + (o.y - u.y) * dy; // Abstand entlang des Wegs
    if (t <= 0 || t > d + o.r) continue;
    const perp = Math.abs((o.x - u.x) * dy - (o.y - u.y) * dx);
    if (perp >= need) continue;
    if (t < bestT) {
      bestT = t;
      block = o;
    }
  }
  if (!block) return { x: dx, y: dy };
  const vx = u.x - block.x;
  const vy = u.y - block.y;
  const vl = Math.sqrt(vx * vx + vy * vy) || 1;
  // Tangenten: (−vy, vx) und (vy, −vx); die zum Ziel zeigende wählen
  let tx = -vy / vl;
  let ty = vx / vl;
  if (tx * dx + ty * dy < 0) {
    tx = -tx;
    ty = -ty;
  }
  // leicht nach außen, damit der ARC nicht am Felsen klebt
  const ox = tx + (vx / vl) * 0.25;
  const oy = ty + (vy / vl) * 0.25;
  const ol = Math.sqrt(ox * ox + oy * oy);
  return { x: ox / ol, y: oy / ol };
}

/** Gefahr: ein Gegner, der diesen ARC als Ziel hat, steht näher als 2 Felder (Kante zu Kante, PH). */
const DANGER_DIST = 2000;

function nearestThreat(b: Battle, u: Unit): Unit | null {
  let best: Unit | null = null;
  let bestD = DANGER_DIST + 1;
  for (const e of b.units) {
    if (!e.alive || e.side === u.side || e.targetId !== u.id) continue;
    const d = edgeDist(u, e);
    if (d < bestD || (d === bestD && best !== null && e.id < best.id)) {
      best = e;
      bestD = d;
    }
  }
  return best;
}
/** Rückwärtsgehen mit halbem Tempo (PH). */
const RETREAT_SPEED_PM = 500;

/**
 * Ein Gegner wurde verschoben (gezogen oder gestoßen):
 * - Landet er am Zaun oder auf einem anderen ARC, ist er Gebrochen (Rüstung 0, BROKEN_MS).
 * - ARCs der anderen Seite mit Waffenmerkmal pounce in Reichweite springen sofort auf ihn (Kingx).
 *   Provozierte ARCs bleiben bei ihrem Provokateur.
 */
function onDisplaced(b: Battle, moved: Unit, now: number): void {
  const atFence = b.arena.fence && edgeClearance(b.arena, moved.x, moved.y) <= moved.radius;
  const onArc = b.units.some((o) => o.alive && o.id !== moved.id && dist(o.x, o.y, moved.x, moved.y) < o.radius + moved.radius);
  if (atFence || onArc) {
    moved.brokenUntilMs = now + BROKEN_MS; // erneuern
    b.events.push({ t: 'broken', ms: now, targetId: moved.id });
  }
  for (const k of b.units) {
    const tr = k.def.weapon.trait;
    if (!k.alive || k.side === moved.side || tr?.kind !== 'pounce' || k.taunt || k.channel) continue;
    if (edgeDist(k, moved) > tr.range) continue;
    k.targetId = moved.id;
    k.windup = null;
    k.pounce = { targetId: moved.id, untilMs: now + tr.durationMs };
    b.events.push({ t: 'pounce', ms: now, sourceId: k.id, targetId: moved.id });
  }
}

// ---------- Natürliche KI [Prototyp 12.12.2026, nur Simulator] ----------

/** Zielprüfung alle 0,5 s: wirkt wie eine kurze Reaktionszeit und hält Zielwechsel lesbar (PH). */
const RETARGET_EVERY_MS = 500;
/** Nahkampfnähe: so nah (Kante zu Kante) muss ein angreifender Nahkämpfer sein, um Notwehr bzw. Kiten auszulösen (PH). */
const PRESS_DIST = 1200;
/** Kiten mit 75 % Tempo: Nahkämpfer holen auf, aber der Fernkämpfer gewinnt Schüsse (PH). */
const KITE_SPEED_PM = 750;

/**
 * Neues Ziel oder null (Ziel bleibt). Gleiche Regel für alle ARCs:
 * 1. Notwehr: Greift mich ein Nahkämpfer aus Nahkampfnähe an und mein Ziel greift nicht mich an, wehre ich mich.
 *    (Zwei Frontliner im Duell bleiben also beieinander.)
 * 2. Mein Ziel ist außer Reichweite, ein anderer Gegner aber in Reichweite: den nehme ich.
 * Provokation und Sprünge haben Vorrang und werden nicht unterbrochen.
 */
function naturalRetarget(b: Battle, u: Unit): number | null {
  if (u.taunt || u.pounce || u.windup || u.channel) return null;
  const t = byId(b, u.targetId);
  if (!t || t.targetId !== u.id) {
    let att: Unit | null = null;
    let attD = PRESS_DIST + 1;
    for (const e of b.units) {
      if (!e.alive || e.side === u.side || e.targetId !== u.id || e.def.weapon.delivery !== 'melee') continue;
      const d = edgeDist(u, e);
      if (d < attD || (d === attD && att !== null && e.id < att.id)) {
        att = e;
        attD = d;
      }
    }
    if (att && att.id !== u.targetId) return att.id;
  }
  if (t && !inReach(b, u, t)) {
    let best: Unit | null = null;
    let bestD = Infinity;
    for (const e of b.units) {
      if (!e.alive || e.side === u.side || e.id === t.id || !inReach(b, u, e)) continue;
      const d = edgeDist(u, e);
      if (d < bestD) {
        best = e;
        bestD = d;
      }
    }
    if (best) return best.id;
  }
  return null;
}

/**
 * Fernkämpfer und Supports weichen zurück, wenn ein Nahkämpfer sie angreift und auf Nahkampfnähe heran ist.
 * Am Zaun gleiten sie seitlich weg (die Seite, die weiter vom Angreifer wegführt). Sonst null: stehen bleiben.
 */
function kiteGoal(b: Battle, u: Unit): { x: number; y: number; stopAt: number; speedPm: number } | null {
  let th: Unit | null = null;
  let thD = PRESS_DIST + 1;
  for (const e of b.units) {
    if (!e.alive || e.side === u.side || e.targetId !== u.id || e.def.weapon.delivery !== 'melee') continue;
    const d = edgeDist(u, e);
    if (d < thD || (d === thD && th !== null && e.id < th.id)) {
      th = e;
      thD = d;
    }
  }
  if (!th) return null;
  const cd = Math.max(1, dist(u.x, u.y, th.x, th.y));
  const ax = (u.x - th.x) / cd;
  const ay = (u.y - th.y) / cd;
  const candidates = [
    { x: ax, y: ay },
    { x: ax * 0.3 - ay, y: ay * 0.3 + ax },
    { x: ax * 0.3 + ay, y: ay * 0.3 - ax },
  ];
  let best: { x: number; y: number } | null = null;
  let bestScore = -Infinity;
  for (const c of candidates) {
    const g = contain(b.arena, u.x + Math.trunc(c.x * 1200), u.y + Math.trunc(c.y * 1200), u.radius);
    const moved = dist(u.x, u.y, g.x, g.y);
    if (moved < 300) continue;
    // Abstand zum Angreifer danach; der gerade Rückzug gewinnt bei Gleichstand
    const score = dist(g.x, g.y, th.x, th.y) + (c === candidates[0] ? 200 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = g;
    }
  }
  if (!best) return null;
  return { x: best.x, y: best.y, stopAt: 0, speedPm: KITE_SPEED_PM };
}

function moveGoal(b: Battle, u: Unit): { x: number; y: number; stopAt: number; speedPm?: number } | null {
  if (u.pounce) {
    const pt = byId(b, u.pounce.targetId);
    const tr = u.def.weapon.trait;
    if (!pt || b.ms >= u.pounce.untilMs || u.taunt || tr?.kind !== 'pounce' || edgeDist(u, pt) <= 100) u.pounce = null;
    else return { x: pt.x, y: pt.y, stopAt: u.radius + pt.radius + 50, speedPm: tr.speedPm };
  }
  const t = byId(b, u.targetId);
  const range = u.def.weapon.range;
  const inRange = t !== null && inReach(b, u, t);
  // Natürliche KI: nicht an der Reichweitengrenze stehen bleiben, sondern ein Stück hineingehen.
  // Sonst läuft das Ziel ein paar Zentimeter weg, der ARC macht einen Mini-Schritt, setzt neu an usw. (Hysterese, PH)
  const into = b.ai === 'natural' ? Math.max(100, Math.min(700, Math.trunc(range * 0.3))) : 100;
  const chase = t ? { x: t.x, y: t.y, stopAt: range - into + u.radius + t.radius } : null;
  const mv = u.def.type.movement;
  if (b.ai === 'natural' && u.def.weapon.delivery !== 'melee') {
    const k = kiteGoal(b, u);
    if (k) return k;
  }
  if (mv.kind === 'behindFront' || mv.kind === 'nearAllies') {
    if (inRange) return null;
    const allies = b.units.filter(
      (a) => a.alive && a.side === u.side && a.id !== u.id && (mv.kind === 'nearAllies' || a.arcClass === 'frontliner'),
    );
    if (allies.length === 0) return chase;
    let sx = 0;
    let sy = 0;
    for (const a of allies) {
      sx += a.x - u.x; // relativ zur eigenen Position: rundet für beide Seiten gleich (Spiegelsymmetrie)
      sy += a.y - u.y;
    }
    const back = mv.kind === 'behindFront' ? 1500 : 0;
    const ax = u.x + Math.trunc(sx / allies.length);
    const ay = u.y + Math.trunc(sy / allies.length) + (u.side === 0 ? -back : back);
    if (dist(u.x, u.y, ax, ay) > 600) return { x: ax, y: ay, stopAt: 300 };
    return chase;
  }
  if (mv.kind === 'maxRange' && t !== null && b.ai !== 'natural') {
    // Weicht nur bei Gefahr zurück: ein Gegner, der diesen ARC angreift, ist auf Nahkampfnähe heran.
    // Nicht weiter, als das eigene Ziel in Reichweite bleibt (lässt sich nicht beliebig zurückdrängen).
    const threat = nearestThreat(b, u);
    if (threat && edgeDist(u, t) < range - 300) {
      const cd = Math.max(1, dist(u.x, u.y, threat.x, threat.y));
      const g = contain(b.arena, u.x + Math.trunc(((u.x - threat.x) * 1000) / cd), u.y + Math.trunc(((u.y - threat.y) * 1000) / cd), u.radius);
      const gx = g.x;
      const gy = g.y;
      if (dist(u.x, u.y, gx, gy) > 50) return { x: gx, y: gy, stopAt: 0, speedPm: RETREAT_SPEED_PM };
    }
  }
  if (b.ai === 'natural' && chase && t) {
    // Einmal losgelaufen, geht der ARC bis ein Stück in die Reichweite hinein, statt an der Grenze zu zappeln.
    if (!inRange) u.closing = true;
    else if (dist(u.x, u.y, t.x, t.y) <= chase.stopAt + 20) u.closing = false;
    return u.closing ? chase : null;
  }
  if (inRange) return null;
  return chase;
}

function resolveCollisions(b: Battle, now: number): void {
  // Je Durchlauf: alle Überlappungen aus denselben Positionen berechnen, dann gemeinsam auflösen
  // (unabhängig von der Reihenfolge der Paare; symmetrische Rundung).
  const alive = b.units.filter((u) => u.alive);
  const fixed = (u: Unit) => u.def.type.movement.kind === 'holdNoYield' || u.rootedUntilMs > now;
  for (let iter = 0; iter < 3; iter++) {
    const push = new Map<Unit, { x: number; y: number }>();
    const add = (u: Unit, x: number, y: number) => {
      const p = push.get(u) ?? { x: 0, y: 0 };
      p.x += x;
      p.y += y;
      push.set(u, p);
    };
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
          dx = a.side === 0 ? 1 : -1; // deterministisch, nicht von der Paar-Reihenfolge abhängig
          dy = 0;
          d = 1;
        }
        const overlap = Math.ceil(min - d);
        const aFixed = fixed(a);
        const cFixed = fixed(c);
        const half = Math.ceil(overlap / 2);
        const pa = aFixed && !cFixed ? 0 : cFixed && !aFixed ? overlap : half;
        const pc = cFixed && !aFixed ? 0 : aFixed && !cFixed ? overlap : half;
        add(a, -Math.trunc((dx * pa) / d), -Math.trunc((dy * pa) / d));
        add(c, Math.trunc((dx * pc) / d), Math.trunc((dy * pc) / d));
      }
    }
    if (push.size === 0) break;
    for (const [u, p] of push) {
      u.x += p.x;
      u.y += p.y;
      confine(b, u);
    }
  }
  if (b.arena.obstacles.length || b.arena.shape !== 'rect') for (const u of alive) confine(b, u);
}

// ---------- Angriffe und Fähigkeiten ----------

/** Effekte, die andere Einheiten verschieben oder umlenken: erst nach der Angriffsphase. */
const deferred: (() => void)[] = [];

function phaseAttacks(b: Battle, now: number, hits: Hit[]): void {
  deferred.length = 0;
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
      const ch = u.channel as Unit['channel']; // von tryCastAbility gesetzt (Strahl)
      u.abilityAnimUntilMs = now + (w.ability.animMs ?? (ch ? ch.endMs - now : 0));
      b.events.push({ t: 'ability', ms: now, unitId: u.id, kind: w.ability.kind });
      if (u.channel) continue;
    }

    // Während der Fähigkeits-Animation wird nicht angegriffen; ein verstärkter Angriff (Kaliber) folgt erst danach (5.3)
    if (now < u.abilityAnimUntilMs) continue;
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
    if (t && u.attackProgress >= 100_000 && inReach(b, u, t)) {
      u.attackProgress -= 100_000;
      u.windup = { endMs: now + w.windupMs, targetId: t.id };
      if (w.windupMs === 0) {
        u.windup = null;
        fire(b, u, t, now);
      }
    }
  }
  for (const f of deferred) f();
  deferred.length = 0;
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
  if (u.heatTargetId !== t.id) {
    u.heatTargetId = t.id; // Aufheizen verfällt bei Zielwechsel
    u.heatStartMs = now;
  }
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
        (e) => e.alive && e.side !== u.side && dist(u.x, u.y, e.x, e.y) <= a.radius + u.radius + e.radius,
      );
      if (targets.length === 0) return false;
      for (const e of targets) hits.push(mkHit(u, e, a.damage, w.damageType, 0, a.element, false, false, a.tauntMs));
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
        if (!best || shieldKey(u, al) < shieldKey(u, best)) best = al;
      }
      if (!best) return false;
      const amount = shieldAmount(u, best, a.amount);
      giveShield(best, amount);
      u.shieldGiven += amount;
      b.events.push({ t: 'shield', ms: now, sourceId: u.id, targetId: best.id, amount });
      addBuff(best, 'seal', 'shieldgate', scaledByPower(u, a.shieldgate), now + a.durationMs);
      return true;
    }
    case 'turbo': {
      for (const al of b.units) {
        if (!al.alive || al.side !== u.side || dist(u.x, u.y, al.x, al.y) > a.radius + u.radius) continue;
        addBuff(al, 'turbo', 'attackSpeed', scaledByPower(u, a.attackSpeedPm), now + a.durationMs);
        addBuff(al, 'turbo', 'moveSpeed', scaledByPower(u, a.moveSpeedPm), now + a.durationMs);
      }
      return true;
    }
    case 'rootDown': {
      const t = byId(b, u.targetId);
      if (!t || edgeDist(u, t) > w.range + 1000) return false; // erst im Kampf
      u.rootedUntilMs = now + a.durationMs;
      addBuff(u, 'root', 'wallShare', a.sharePm, now + a.durationMs);
      addBuff(u, 'root', 'damageReduction', a.damageReductionPm, now + a.durationMs);
      return true;
    }
    case 'reelIn': {
      let pick: Unit | null = null;
      let pickKey: number[] | null = null;
      for (const e of b.units) {
        if (!e.alive || e.side === u.side) continue;
        const key = [...targetPriority(b, { kind: 'dangerousMelee' }, e), Math.trunc(edgeDist(u, e)), e.id];
        if (!pickKey || lexLess(key, pickKey)) {
          pick = e;
          pickKey = key;
        }
      }
      if (!pick) return false;
      const d = dist(u.x, u.y, pick.x, pick.y);
      const move = Math.min(a.pullDistance, Math.max(0, d - u.radius - pick.radius - 50));
      const dx = d > 0 ? Math.trunc(((pick.x - u.x) * move) / d) : 0;
      const dy = d > 0 ? Math.trunc(((pick.y - u.y) * move) / d) : 0;
      const target = pick;
      // Erst nach der Angriffsphase anwenden: sonst sähen später verarbeitete Einheiten
      // den Zug schon im selben Schritt (Reihenfolge-Vorteil einer Seite).
      deferred.push(() => {
        if (!target.alive) return;
        target.x -= dx;
        target.y -= dy;
        target.windup = null; // verschoben → Neubewertung (5.6)
        target.targetId = null;
        applyTaunt(target, u, a.tauntMs, now);
        onDisplaced(b, target, now);
      });
      b.events.push({ t: 'pull', ms: now, sourceId: u.id, targetId: pick.id });
      return true;
    }
    case 'focalPoint': {
      const t = byId(b, u.targetId);
      if (!t || edgeDist(u, t) > w.range) return false;
      const p = u.def.type.passive;
      u.heatTargetId = t.id;
      u.heatStartMs = now - (p.kind === 'heatUp' ? Math.ceil(p.maxPm / p.perSecondPm) * 1000 : 0);
      addBuff(u, 'focal', 'attackSpeed', a.attackSpeedPm, now + a.durationMs);
      return true;
    }
    case 'chain': {
      const t = byId(b, u.targetId);
      if (!t || edgeDist(u, t) > w.range) return false;
      const p = u.def.type.passive;
      let jumps = a.jumps;
      if (p.kind === 'conduction') {
        const withStatus = b.units.filter((e) => e.alive && e.side !== u.side && (e.burnout || e.taunt || e.terraStacks > 0)).length;
        jumps += Math.min(p.maxExtra, withStatus * p.perStatus);
      }
      const chain = [t];
      let last = t;
      for (let j = 0; j < jumps; j++) {
        let next: Unit | null = null;
        let nextKey: number[] | null = null;
        for (const e of b.units) {
          if (!e.alive || e.side === u.side || chain.includes(e) || edgeDist(last, e) > a.jumpRange) continue;
          const key = [Math.trunc(edgeDist(last, e)), Math.trunc(edgeDist(u, e)), e.id];
          if (!nextKey || lexLess(key, nextKey)) {
            next = e;
            nextKey = key;
          }
        }
        if (!next) break;
        chain.push(next);
        last = next;
      }
      for (const e of chain) hits.push(mkHit(u, e, a.damage, w.damageType, 0, a.element, false, false));
      b.events.push({ t: 'chain', ms: now, attackerId: u.id, targetIds: chain.map((e) => e.id) });
      return true;
    }
    case 'photosynthesis': {
      const p = u.def.type.passive;
      if (p.kind !== 'periodicRepair') return false;
      return periodicRepair(b, u, Math.trunc((p.amount * a.multiplierPm) / 1000), now);
    }
    case 'bloom': {
      const p = u.def.type.passive;
      if (p.kind !== 'pulseCharge') return false;
      chargePulses(b, u, p);
      return true;
    }
  }
}

function applyTaunt(t: Unit, by: Unit, ms: number, now: number): void {
  if (t.taunt || t.tauntImmuneUntilMs > now) return;
  t.taunt = { byId: by.id, untilMs: now + ms };
  t.targetId = by.id;
  t.windup = null;
}

/** Medic: repariert den Verbündeten mit dem niedrigsten Leben in %; Überschuss wird Schild. */
function periodicRepair(b: Battle, u: Unit, amount: number, now: number): boolean {
  let best: Unit | null = null;
  for (const al of b.units) {
    if (!al.alive || al.hp <= 0 || al.side !== u.side) continue;
    if (!best || hpPm(al) < hpPm(best)) best = al;
  }
  if (!best) return false;
  const total = scaledByPower(u, amount) * 1000;
  const heal = Math.min(total, best.maxHp * 1000 - best.hp);
  best.hp += heal;
  const over = total - heal;
  if (over > 0) giveShield(best, Math.trunc(over / 1000));
  u.repairDone += Math.trunc(heal / 1000);
  u.shieldGiven += Math.trunc(over / 1000);
  b.events.push({ t: 'repair', ms: now, sourceId: u.id, targetId: best.id, amount: Math.trunc(total / 1000) });
  return true;
}

/** Pulsar: lädt die Pulse von Verbündeten im Radius (sich selbst eingeschlossen). */
function chargePulses(b: Battle, u: Unit, p: Extract<PassiveDef, { kind: 'pulseCharge' }>): void {
  for (const al of b.units) {
    if (!al.alive || al.side !== u.side || dist(u.x, u.y, al.x, al.y) > p.radius + u.radius || al.abilityReady) continue;
    const pulse = al.def.weapon.pulse;
    if (pulse.kind === 'attack') {
      if (b.ms < al.abilityAnimUntilMs) continue;
      al.pulseCount += p.attack;
      if (al.pulseCount >= pulse.n) {
        al.pulseCount = 0;
        al.abilityReady = true;
      }
    } else if (pulse.kind === 'time') {
      al.pulseTimerMs -= p.timeMs;
      if (al.pulseTimerMs <= 0) al.abilityReady = true;
    } else if (b.ms >= al.abilityAnimUntilMs) {
      al.pulseCharge += p.combat;
      if (al.pulseCharge >= pulse.trigger) {
        al.pulseCharge = 0;
        al.abilityReady = true;
      }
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
  elem: ElementDef | undefined,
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
    fire: elem?.element === 'fire' ? elem.power : 0,
    terra: elem?.element === 'terra' ? elem.power : 0,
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
      mkHit(u, e, damage, w.damageType, focus + perfectCount * 1000, w.element, perfect, isBasic),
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
      // Einmal geschossen, trifft der Schuss – auch wenn der Schütze inzwischen zerstört ist.
      n = lineHits(b, a, imp.dirX, imp.dirY, w.range, w.shape.width, w.damage, w, true, pc > 0, hits, pc);
    } else {
      const t = byId(b, imp.targetId);
      if (!t) continue; // Ziel tot → verpufft
      const k = w.hitsPerAttack ?? 1;
      for (let i = 0; i < k; i++) {
        hits.push(mkHit(a, t, w.damage, w.damageType, pc * 1000, w.element, pc > 0, true));
      }
      n = 1;
    }
    // Attackpuls zählt Angriffe, die mindestens ein Ziel treffen
    if (n > 0 && w.pulse.kind === 'attack' && a.alive && !a.abilityReady && now >= a.abilityAnimUntilMs) {
      a.pulseCount++;
      if (a.pulseCount >= w.pulse.n) {
        a.pulseCount = 0;
        a.abilityReady = true;
      }
    }
  }
}

// ---------- Schaden (5.4) ----------

function damageBoostPm(b: Battle, h: Hit, now: number): number {
  let boost = h.boostPm;
  const a = h.attacker;
  const p = a.def.type.passive;
  if (p.kind === 'bloodrush') boost += Math.trunc((p.maxDamagePm * missingHpPm(a)) / 1000);
  if (p.kind === 'heatUp' && a.heatTargetId === h.target.id) {
    boost += Math.min(p.maxPm, p.perSecondPm * Math.trunc((now - a.heatStartMs) / 1000));
  }
  if (h.fire > 0 && h.target.burnout) boost += BURNOUT_FIRE_BOOST_PM;
  // Warden-Bindung: Partner trifft Ziele, die den Warden angreifen (nur der stärkste wirkt)
  let bind = 0;
  for (const w of b.units) {
    const wp = w.def.type.passive;
    if (!w.alive || w.side !== a.side || wp.kind !== 'binding' || w.bindPartnerId !== a.id) continue;
    if (h.target.targetId === w.id) bind = Math.max(bind, scaledByPower(w, wp.boostPm));
  }
  return boost + bind;
}

interface Defense {
  armor: number;
  shieldgate: number;
  dr: number;
}

/**
 * Zieht Rohschaden (Milli, nach Verstärkungen) von Schild und Leben ab (Schritte 2–4 der Formel 5.4).
 * Rundung einmal am Ende, abrunden, mindestens 1. Liefert abgezogene ganze Punkte.
 */
function dealRaw(t: Unit, raw: number, type: DamageType, pen: number, sb: number, d: Defense): { sd: number; hd: number } {
  const r = Math.trunc((raw * (1000 - d.dr)) / 1000);
  const armor = Math.min(CAP_ARMOR, Math.max(0, d.armor - pen));
  const gate = Math.max(0, d.shieldgate - sb);
  const fS = type === 'kinetic' ? 800 : 1000 - gate * 10;
  const fL = type === 'kinetic' ? 1000 - armor * 10 : 800;
  let hpPart = 0;
  const shieldWant = Math.trunc((r * fS) / 1000);
  const breaks = shieldWant > t.sp;
  if (breaks) {
    const used = fS > 0 ? Math.trunc((t.sp * 1000) / fS) : r;
    hpPart = Math.trunc(((r - used) * fL) / 1000);
  }
  // Bricht der Schild, nimmt er den Rest ganz; Rohschaden läuft ohne doppelte Reduktion über.
  let spLoss = breaks ? t.sp : Math.trunc(shieldWant / 1000) * 1000;
  let hpLoss = Math.trunc(hpPart / 1000) * 1000;
  if (spLoss + hpLoss < 1000) {
    if (t.sp >= 1000) spLoss = 1000;
    else hpLoss = 1000;
  }
  t.sp -= spLoss;
  t.hp -= hpLoss;
  return { sd: Math.trunc(spLoss / 1000), hd: hpLoss / 1000 };
}

/** Bastion, die Schaden für t übernimmt (Schutzwall), und ihr Anteil in Promille. */
function shieldWallFor(b: Battle, t: Unit): { wall: Unit; share: number } | null {
  let best: { wall: Unit; share: number } | null = null;
  for (const w of b.units) {
    const p = w.def.type.passive;
    if (!w.alive || w.hp <= 0 || w.side !== t.side || w.id === t.id || p.kind !== 'shieldWall') continue;
    if (dist(w.x, w.y, t.x, t.y) > p.radius + w.radius + t.radius) continue;
    const share = Math.max(p.sharePm, maxBuff(w, 'wallShare'));
    if (!best || share > best.share) best = { wall: w, share };
  }
  return best;
}

function maxBuff(u: Unit, stat: StatKey): number {
  let m = 0;
  for (const x of u.buffs) if (x.stat === stat && x.value > m) m = x.value;
  return m;
}

/** Wendet alle Treffer an (Momentaufnahme: Werte vom Schrittbeginn). Liefert Treffer je Ziel. */
function applyHits(b: Battle, now: number, hits: Hit[]): Map<number, number> {
  const taken = new Map<number, number>();
  const snap = new Map<number, Defense>();
  for (const u of b.units) {
    if (!u.alive) continue;
    snap.set(u.id, {
      armor: u.brokenUntilMs > now ? 0 : u.stats.armor, // Gebrochen: Rüstung 0
      shieldgate: Math.min(CAP_SHIELDGATE, buffSum(u, 'shieldgate')),
      dr: Math.min(CAP_DR_PM, u.hardeningPm + buffSum(u, 'damageReduction')),
    });
  }
  const boosts = hits.map((h) => damageBoostPm(b, h, now));
  hits.forEach((h, i) => {
    const t = h.target;
    const d = snap.get(t.id);
    if (!d) return;
    // 1. Rohschaden in Milli: Schaden × Power(‰) × (1 + Verstärkungen)
    let raw = Math.trunc((h.damage * h.attacker.stats.power * (1000 + boosts[i]!)) / 1000);
    if (b.damagePm !== 1000) raw = Math.trunc((raw * b.damagePm) / 1000);
    // Schutzwall: Anteil geht auf die Bastion (umgeleiteter Schaden ist kein Treffer, 5.5)
    const wall = shieldWallFor(b, t);
    if (wall) {
      const wd = snap.get(wall.wall.id);
      const moved = Math.trunc((raw * wall.share) / 1000);
      raw -= moved;
      if (wd && moved > 0) {
        const r = dealRaw(wall.wall, moved, h.damageType, h.penetration, h.shieldbreaker, wd);
        wall.wall.lastDamageMs = now;
        h.attacker.damageDealt += r.sd + r.hd;
        b.events.push({ t: 'redirect', ms: now, fromId: t.id, toId: wall.wall.id, amount: r.sd + r.hd });
      }
    }
    const { sd, hd } = dealRaw(t, raw, h.damageType, h.penetration, h.shieldbreaker, d);
    t.lastDamageMs = now;
    h.attacker.damageDealt += sd + hd;
    taken.set(t.id, (taken.get(t.id) ?? 0) + 1);
    b.events.push({ t: 'hit', ms: now, attackerId: h.attacker.id, targetId: t.id, shield: sd, hp: hd, perfect: h.perfect });
  });
  return taken;
}

function applyHitEffects(b: Battle, now: number, hits: Hit[]): void {
  for (const h of hits) {
    const a = h.attacker;
    const t = h.target;
    // Combatpuls: eigener Treffer +x, erlittener Treffer +y
    const pa = a.def.weapon.pulse;
    if (pa.kind === 'combat' && a.alive && !a.abilityReady && now >= a.abilityAnimUntilMs) {
      a.pulseCharge += pa.perHitDealt;
      if (a.pulseCharge >= pa.trigger) {
        a.pulseCharge = 0;
        a.abilityReady = true;
      }
    }
    if (t.hp <= 0) continue; // Effekte auf das tote Ziel lösen nicht aus
    const pt = t.def.weapon.pulse;
    if (pt.kind === 'combat' && !t.abilityReady && now >= t.abilityAnimUntilMs) {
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
    if (h.terra > 0 && now >= t.quakeImmuneUntilMs) {
      t.terraBuildup += h.terra;
      t.terraBuildupLastMs = now;
      while (t.terraBuildup >= 100 && now >= t.quakeImmuneUntilMs) {
        t.terraBuildup -= 100;
        t.terraStacks++;
        t.terraStacksUntilMs = now + TERRA_STACK_MS;
        if (t.terraStacks >= TERRA_STACKS_FOR_QUAKE) quake(b, now, t, a);
      }
    }
    if (h.tauntMs > 0) applyTaunt(t, a, h.tauntMs, now);
  }
}

/**
 * Terra-Beben: 8 % des max. Lebens als Statusschaden direkt aufs Leben (am Schild vorbei), dazu
 * Erschütterung; verbraucht Stapel und Belastung, danach 5 s immun.
 */
function quake(b: Battle, now: number, t: Unit, src: Unit): void {
  t.terraStacks = 0;
  t.terraBuildup = 0;
  t.quakeImmuneUntilMs = now + TERRA_IMMUNE_MS;
  statusDamage(b, now, t, Math.trunc((t.maxHp * 1000 * TERRA_QUAKE_PM) / 1000), src, 'quake', true);
  stagger(b, now, t);
}

/** Erschütterung: bricht alles ab, was gerade läuft – Ausholen, Strahl, Fähigkeits-Animation, Sprung. */
function stagger(b: Battle, now: number, t: Unit): void {
  t.windup = null;
  t.channel = null;
  t.attackProgress = 0;
  t.pounce = null;
  if (t.abilityAnimUntilMs > now) t.abilityAnimUntilMs = now;
  b.events.push({ t: 'stagger', ms: now, targetId: t.id });
}

// ---------- Stati, Kernschmelze ----------

function statusDamage(b: Battle, now: number, t: Unit, amountMilli: number, src: Unit | null, kind: StatusDamageKind, pierce = false): void {
  let rest = b.damagePm === 1000 ? amountMilli : Math.trunc((amountMilli * b.damagePm) / 1000);
  const s = pierce ? 0 : Math.min(t.sp, rest);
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
    if (u.terraBuildup > 0 && now - u.terraBuildupLastMs >= BUILDUP_DECAY_DELAY_MS) u.terraBuildup = Math.max(0, u.terraBuildup - 10);
    if (u.terraStacks > 0 && now >= u.terraStacksUntilMs) u.terraStacks = 0;
    if (u.burnout) {
      while (u.burnout && u.burnout.nextTickMs <= now && u.burnout.nextTickMs <= u.burnout.untilMs) {
        statusDamage(b, now, u, BURNOUT_TICK_DAMAGE * 1000, b.units[u.burnout.ownerId] ?? null, 'burnout');
        u.burnout.nextTickMs += BURNOUT_TICK_MS;
      }
      if (u.burnout.untilMs <= now) u.burnout = null;
    }
    if (now >= b.meltdownStartMs) {
      // PH-Kurve: 1 %/s ab Beginn, +0,2 %-Punkte je Sekunde
      const ratePm = 10 + 2 * Math.trunc((now - b.meltdownStartMs) / 1000);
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
            if (!best || shieldKey(u, al) < shieldKey(u, best)) best = al;
          }
          if (best) break;
        }
        if (best) {
          const amount = shieldAmount(u, best, p.amount);
          giveShield(best, amount);
          u.shieldGiven += amount;
          b.events.push({ t: 'shield', ms: now, sourceId: u.id, targetId: best.id, amount });
        }
      }
    }
    if (p.kind === 'periodicRepair' || p.kind === 'pulseCharge') {
      u.periodicTimerMs -= TICK_MS;
      if (u.periodicTimerMs <= 0) {
        u.periodicTimerMs += p.intervalMs;
        if (p.kind === 'periodicRepair') periodicRepair(b, u, p.amount, now);
        else chargePulses(b, u, p);
      }
    }
    // Schildregeneration (Overshield regeneriert nicht)
    const rec = u.stats.recovery;
    if (u.sp < u.maxSp * 1000 && now - u.lastDamageMs >= Math.trunc(REGEN_DELAY_CONST / rec)) {
      const perTick = Math.trunc((u.maxSp * REGEN_RATE_PM * rec * TICK_MS) / 100_000); // Milli je Schritt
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
