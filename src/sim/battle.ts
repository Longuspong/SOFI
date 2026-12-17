// Headless-Kampfsimulation (deterministisch, fester Zeitschritt). Regeln: docs/game-design.md Kap. 5.
// Keine Grafik, kein DOM. Ganzzahlige Rechnung; Leben/Schild intern in Milli-Punkten.
// Stand 12.12.2026: Typ-Passive + ARC-Passive + zwei Waffen je ARC (5.2), Werte je ARC (Battleframes verworfen).
import type { ArcClass, ArcDef, ArcStats, DamageType, Faction, MovementDef, TargetingDef, WeaponDef, WeaponSlot } from './defs';
import { SERIES_BONUS_PM, SERIES_SPARE_PARTS_PM, SOLARIS_UNITE_SHIELD_PM, SOLARIS_UNITE_TARGETS, sideTraits, stageOf, type TraitInfo } from './traits';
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
/** Puls voll: laufender Angriff bzw. Schritt endet, dann steht der ARC so lange still, bevor die Fähigkeit auslöst (5.3, PH, 17.12.2026). */
export const ABILITY_PAUSE_MS = 400;
const BUILDUP_DECAY_DELAY_MS = 3000;
// Burnout (5.4, Werte Platzhalter)
const BURNOUT_TICK_MS = 250;
const BURNOUT_TICK_DAMAGE = 4; // PH: "kleiner fester Wert"
const BURNOUT_ADD_MS = 4000;
const BURNOUT_MAX_MS = 8000;
const BURNOUT_FIRE_BOOST_PM = 200;
// Terra (5.4): Stapel, bei 3 Stapeln Beben = 8 % max. Leben direkt aufs Leben + Erschütterung (½ Feld Stoß, ENTWURF 8.12.)
const TERRA_STACKS_FOR_QUAKE = 3;
const TERRA_STACK_MS = 4000; // PH: Standarddauer, jeder neue Stapel erneuert
const TERRA_QUAKE_PM = 80; // 8 % des max. Lebens
const TERRA_IMMUNE_MS = 5000;
const TERRA_PUSH = 500; // ½ Feld vom Auslöser weg
// Overload (5.4, ENTWURF; Werte PH): Kettenblitz, x % max. Leben je Stapel
const OVERLOAD_PM_PER_STACK = 30; // 3 %
const OVERLOAD_MAX_CONSUME = 5;
const OVERLOAD_COOLDOWN_MS = 1000;
const OVERLOAD_JUMPS = 3;
const OVERLOAD_JUMP_RANGE = 2000;
const OVERLOAD_CHAIN_BUILDUP = 20;
const OVERLOAD_STACK_MS = 4000; // PH: Standarddauer
// Nicht elementare Stati (5.4)
const VULN_PM_PER_STACK = 100; // +10 % je Stapel [FEST, 10.12.2026]
const VULN_MAX = 5;
const VULN_MS = 4000;
const CORROSION_PER_STACK = 5;
const CORROSION_MAX = 10;
const CORROSION_DECAY_MS = 4000;
const LEAKAGE_SHARE_PM = 500; // 50 % des Rohschadens
const LEAKAGE_MS = 3000;
const LEAKAGE_TICK_MS = 500;
const EMP_MS = 7000;
const EMP_LOSS_PM = 500; // 50 % der max. SP …
const EMP_LOSS_MIN = 50; // … oder 50 SP, je nachdem, was mehr ist
// Kill-Beteiligung [FEST, 11.12.2026; Werte PH]
const ASSIST_WINDOW_MS = 3000;
const ASSIST_SHARE_PM = 250;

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
  terraPush: TERRA_PUSH,
  overloadPmPerStack: OVERLOAD_PM_PER_STACK,
  overloadMaxConsume: OVERLOAD_MAX_CONSUME,
  overloadCooldownMs: OVERLOAD_COOLDOWN_MS,
  overloadJumps: OVERLOAD_JUMPS,
  overloadChainBuildup: OVERLOAD_CHAIN_BUILDUP,
  vulnPmPerStack: VULN_PM_PER_STACK,
  vulnMax: VULN_MAX,
  vulnMs: VULN_MS,
  corrosionPerStack: CORROSION_PER_STACK,
  leakageSharePm: LEAKAGE_SHARE_PM,
  leakageMs: LEAKAGE_MS,
  empMs: EMP_MS,
  assistWindowMs: ASSIST_WINDOW_MS,
  assistSharePm: ASSIST_SHARE_PM,
};
// Schildregeneration (5.4): Verzögerung = 800 ÷ Recovery s, Rate = 3 % max SP × Recovery ÷ 100 je s
const REGEN_DELAY_CONST = 800_000;
const REGEN_RATE_PM = 30; // 3 % je s

export type Side = 0 | 1;
export type StatusDamageKind = 'burnout' | 'meltdown' | 'quake' | 'leakage' | 'overload' | 'reflect';

export interface Placement {
  arc: ArcDef;
  /** Getragene Waffe; Standard: Signaturwaffe. */
  weapon?: WeaponSlot;
  /** Hexfeld der Aufstellung: Spalte (ungerade Reihen eine weniger), Reihe 0 = vorn. */
  col: number;
  row: number;
  /** Leben zu Kampfbeginn in Promille des Maximums (Abnutzung im Einsatz). Standard 1000. */
  hpPm?: number;
  /** Verschleiß (13.12.2026): −x ‰ maximale Integrität und −x ‰ Schaden. Standard 0. */
  wearPm?: number;
  /** Freie Position (Milli-Felder), ersetzt col/row (freies Setzen, Rudel-Aufstellungen). */
  x?: number;
  y?: number;
  /** Wellenkampf: Welle dieser Einheit (0 = von Anfang an; 1, 2 … kommen nacheinander). */
  wave?: number;
  /** Fraktion des Exemplars (Optik und Trait, game-design 4.1); Standard: die des ARCs. */
  faction?: Faction;
}

export type OperatorInput = { ms: number; kind: 'rebond' };

/** Rebond-Impuls (3.2): Schwelle der Integrität in Promille (Platzhalter, Doc: 20–30 %). */
export const REBOND_THRESHOLD_PM = 300;
/**
 * Kapsel-Fang (Nutzer 14.12.2026): Gesamtchance P = Grund + Anteil fehlendes Leben unter der Schwelle (L: 0 bei 30 %,
 * 1 bei 0 % Integrität) + Anteil Kampfstatus (K: eigene verbleibende Integrität / beider Seiten). PH-Werte in ‰.
 */
export const CAPSULE_BASE_PM = 200;
export const CAPSULE_LIFE_PM = 500;
export const CAPSULE_STATUS_PM = 300;
/** Drei Ruckler, je dieser Abstand (ms); jeder würfelt die Kubikwurzel von P, damit P ehrlich bleibt. */
export const CAPSULE_SHAKES = 3;
export const CAPSULE_SHAKE_MS = 600;
/** Nach dem Aufplatzen: kurze Erholung/Befreiung, dann kämpft der ARC weiter (PH). */
export const CAPSULE_RECOVER_MS = 700;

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
  /** Wellenkampf: Pause zwischen zwei Wellen (ms); in der Pause steht die Simulation (auch der Timepuls). */
  waveBreakMs?: number;
  /**
   * Kernschmelze an (Standard) oder aus. Nutzer 14.12.2026: nur noch im Schiffskampf; Rudel- und Wellenkämpfe
   * laufen ohne. Dann endet ein festgefahrener Kampf nach PACK_TIME_LIMIT_MS mit 'retreat' (Rudel zieht sich zurück).
   */
  meltdown?: boolean;
  /**
   * Fraktions-Traits je Seite (game-design 7.2, 14.12.2026): eigener Squad und Mutterschiffe ja, wilde Rudel nie.
   * Standard: aus (Simulator und Balancing-Werkzeuge vergleichen ARCs ohne Traits).
   */
  traits?: [boolean, boolean];
  sides: [Placement[], Placement[]];
}

export type AiMode = 'classic' | 'natural';

/** Gebrochen (Rüstung 0), Dauer in ms (PH). */
export const BROKEN_MS = 4000;

type StatKey = 'attackSpeed' | 'moveSpeed' | 'shieldgate' | 'damageReduction' | 'power';

/** Zeitlich begrenzter Buff (wird von „Buffs entfernen“ getroffen; Auren und Passiven nicht). */
interface Buff {
  key: string;
  stat: StatKey;
  /** Promille (attackSpeed, moveSpeed, damageReduction, power), Prozentpunkte bei shieldgate. */
  value: number;
  untilMs: number;
}

/** Debuff mit Besitzer (für Nachwirkung und Distelknospe). */
export interface OwnedDebuff {
  untilMs: number;
  ownerId: number;
}

export interface Unit {
  id: number;
  side: Side;
  def: ArcDef;
  /** Fraktion des Exemplars (Trait, Optik). */
  faction: Faction;
  weaponSlot: WeaponSlot;
  weapon: WeaponDef;
  stats: ArcStats;
  arcClass: ArcClass;
  movement: MovementDef;
  radius: number;
  x: number;
  y: number;
  maxHp: number;
  maxSp: number;
  /** Milli-Punkte. */
  hp: number;
  sp: number;
  alive: boolean;
  /** Kapsel-Fang gelungen: die Kapsel ist mit dem ARC vom Feld geflogen (gefangen). */
  shutDown: boolean;
  /** Wellenkampf: Welle, auf die diese Einheit noch wartet (0 = auf dem Feld bzw. keine Welle). */
  reserveWave: number;
  /** Steckt gerade in einer Fangkapsel (vom Feld genommen, bis zum Ergebnis). */
  capsule: { resolveMs: number; success: boolean } | null;
  targetId: number | null;
  attackProgress: number;
  windup: { endMs: number; targetId: number; heal: boolean } | null;
  /** Kanalisierte Fähigkeit (Dauerschnitt, Brennfächer): Richtung wird bei Zielverlust gehalten. */
  channel: { endMs: number; nextTickMs: number; dirX: number; dirY: number } | null;
  /** Streufeuer: ausstehende Schüsse. */
  burst: { ids: number[]; nextMs: number; gapMs: number } | null;
  /** Puls-Fortschritt in Einheiten von pulseMax (Attackpuls: Segmente × 1000, Timepuls: ms, Combatpuls: Ladung × 1000). */
  pulse: number;
  /** Puls-Gutschrift nach dem eigenen Fähigkeits-Einsatz (Teamgeist-Anteil bei Pulsieren). */
  pulseAfterCast: number;
  /** Bis hierhin (ms) läuft die Fähigkeit: kein Angriff, keine Bewegung, kein Puls (5.3). */
  abilityAnimUntilMs: number;
  abilityReady: boolean;
  /** Puls voll und Fähigkeit möglich: bis dahin kurze Pause vor dem Auslösen (keine Bewegung, kein Angriff); 0 = keine. */
  abilityPauseUntilMs: number;
  /** Anzahl Fähigkeits-Einsätze (Dreiblatt). */
  abilityCasts: number;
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
  electroBuildup: number;
  electroBuildupLastMs: number;
  overloadStacks: number;
  overloadUntilMs: number;
  overloadOwnerId: number;
  /** Frühester nächster Kettenblitz von diesem Ziel (höchstens einer je Sekunde). */
  overloadNextMs: number;
  /** Verwundbar: gemeinsamer Stapel; davon von Suppressoren angelegt (springen mit Nachwirkung). */
  vuln: { stacks: number; untilMs: number; supStacks: number; supOwnerId: number } | null;
  corrosion: { stacks: number; lastMs: number } | null;
  /** Gebrochen bis dahin: Rüstung 0. */
  brokenUntilMs: number;
  /** Gebrochen kam von der Korrosion: verbraucht am Ende die Korrosions-Stapel. */
  brokenFromCorrosion: boolean;
  leakage: { poolMilli: number; untilMs: number; nextTickMs: number; ownerId: number } | null;
  emp: OwnedDebuff | null;
  repairLock: OwnedDebuff | null;
  /** Festhalten (Tendril): bis dahin steht der Puls still. */
  pulseHoldUntilMs: number;
  periodicTimerMs: number;
  /** Kann bis dahin nicht verschoben werden (Wurzeln schlagen, Blockhaltung). */
  rootedUntilMs: number;
  /** Wurzeln schlagen / Dornenschild: gespeicherter Schaden (Milli) gesamt und je Angreifer. */
  root: { mode: 'store' | 'reflect'; sharePm: number; stored: number; byAttacker: Map<number, number> } | null;
  /** Heliostat: Ziel und Beginn des Aufheizens. */
  heatTargetId: number | null;
  heatStartMs: number;
  /** Warden: Partner der Bindung (nächster ARC bei der Aufstellung). */
  bindPartnerId: number | null;
  /** Anspringen: Sprung auf einen verschobenen Gegner (Ziel und Ende). */
  pounce: { targetId: number; untilMs: number } | null;
  /** Stun (Drohnen-Schützer): bis dahin keine Bewegung, kein Angriff, kein Puls. */
  stunUntilMs: number;
  /** Schaden in Promille (Verschleiß). */
  dmgPm: number;
  /** Heckenschütze: seit wann der ARC nicht bewegt wurde. */
  stillSinceMs: number;
  /** Drehangriff: Serie je Ziel. */
  series: Map<number, { stacks: number; lastMs: number }>;
  /** Zuletzt durch Reparatur Leben erhalten (Saboto zielt darauf). */
  lastRepairedMs: number;
  /** Kill-Beteiligung: je Angreifer letzter Treffer/Status und Schaden gesamt (5.5). */
  contrib: Map<number, { lastMs: number; damage: number }>;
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
  | { t: 'fire'; ms: number; attackerId: number; targetId: number; impactMs: number; perfect: boolean; heal?: boolean }
  | { t: 'hit'; ms: number; attackerId: number; targetId: number; shield: number; hp: number; perfect: boolean }
  | { t: 'status'; ms: number; targetId: number; amount: number; kind: StatusDamageKind }
  | { t: 'stagger'; ms: number; targetId: number }
  | { t: 'ability'; ms: number; unitId: number; kind: string }
  | { t: 'death'; ms: number; unitId: number }
  | { t: 'rebond'; ms: number; shutDownIds: number[] }
  /** Kapsel um einen ARC: shakes = bestandene Ruckler; success = fliegt weg, sonst platzt sie bei resolveMs auf. */
  | { t: 'capsule'; ms: number; unitId: number; chancePm: number; shakes: number; success: boolean; resolveMs: number }
  | { t: 'capsuleEnd'; ms: number; unitId: number; success: boolean }
  /** Wellenkampf: Pause beginnt (nächste Welle nach pauseMs) bzw. Welle index (0-basiert) betritt das Feld. */
  | { t: 'waveBreak'; ms: number; next: number; total: number; pauseMs: number }
  | { t: 'wave'; ms: number; index: number; total: number }
  | { t: 'redirect'; ms: number; fromId: number; toId: number; amount: number }
  | { t: 'chain'; ms: number; attackerId: number; targetIds: number[] }
  | { t: 'bolt'; ms: number; ownerId: number; targetIds: number[] }
  | { t: 'repair'; ms: number; sourceId: number; targetId: number; amount: number }
  | { t: 'pull'; ms: number; sourceId: number; targetId: number }
  | { t: 'push'; ms: number; sourceId: number; targetId: number }
  | { t: 'pounce'; ms: number; sourceId: number; targetId: number }
  | { t: 'broken'; ms: number; targetId: number }
  | { t: 'shield'; ms: number; sourceId: number; targetId: number; amount: number }
  /** Fraktions-Trait hat gewirkt (Solaris Unite: Schild; Serienfertigung Stufe 3: Ersatzteile). */
  | { t: 'trait'; ms: number; side: Side; faction: Faction; targetIds: number[]; amount: number }
  | { t: 'purge'; ms: number; sourceId: number; targetId: number; count: number }
  | { t: 'jump'; ms: number; fromId: number; toId: number; ownerId: number }
  | { t: 'bud'; ms: number; ownerId: number; x: number; y: number; burst: boolean };

interface Impact {
  atMs: number;
  attackerId: number;
  targetId: number;
  dirX: number;
  dirY: number;
  /** Anzahl Volltreffer auf diesem Angriff (je +100 %). */
  perfectCount: number;
  /** Heilschuss (Feldversorgung): Menge in Punkten. */
  heal?: number;
  /** Schuss aus einer Fähigkeit (Streufeuer): lädt keinen Puls. */
  noPulse?: boolean;
}

/** Wirkungen eines Treffers außer Schaden (werden nach dem Schaden angewandt, 5.5). */
interface HitFx {
  tauntMs?: number;
  vuln?: number;
  repairLockMs?: number;
  leakage?: boolean;
  emp?: boolean;
  hold?: boolean;
  corrosion?: number;
  purge?: boolean;
  pulseTakePm?: number;
}

interface Hit {
  attacker: Unit;
  target: Unit;
  damage: number;
  damageType: DamageType;
  /** Verstärkungen aus der Quelle (ohne Volltreffer). */
  boostPm: number;
  /** Volltreffer-Anteil (+1000 je Volltreffer). */
  perfectPm: number;
  penetration: number;
  shieldbreaker: number;
  fire: number;
  terra: number;
  electro: number;
  isBasic: boolean;
  fx: HitFx;
  /** Rohschaden (Milli) mit Verstärkungen, ohne Volltreffer (für Leakage); gesetzt in applyHits. */
  rawNoPerfect?: number;
}

/** Aussaat: Regeneration in der Fläche. */
interface Zone {
  ownerId: number;
  side: Side;
  x: number;
  y: number;
  radius: number;
  untilMs: number;
  nextTickMs: number;
  tickMs: number;
  amount: number;
}

/** Distelknospe: bleibt am Boden und platzt nach kurzer Zeit. */
interface Bud {
  ownerId: number;
  side: Side;
  x: number;
  y: number;
  atMs: number;
}

/** 'retreat': Kampf ohne Kernschmelze lief ins Zeitlimit, das Rudel zieht sich zurück (kein Sieg, keine Niederlage). */
export type Outcome = 'victory' | 'defeat' | 'retreat';

export interface Battle {
  ms: number;
  rng: Rng;
  units: Unit[];
  impacts: Impact[];
  zones: Zone[];
  buds: Bud[];
  events: BattleEvent[];
  outcome: Outcome | null;
  wild: boolean;
  /** Alle Operator-Eingaben (Replay = Seed + Aufstellungen + Eingaben). */
  inputs: OperatorInput[];
  meltdownStartMs: number;
  arena: ArenaDef;
  ai: AiMode;
  damagePm: number;
  /** Wellenkampf: laufende Welle (0 = erste), Zahl der Wellen, Restpause (ms; > 0 = Pause, Simulation steht). */
  wave: number;
  waves: number;
  pauseLeftMs: number;
  waveBreakMs: number;
  /** Abstand Kampfbeginn → Kernschmelze; startet je Welle neu. */
  meltdownDelayMs: number;
  /** Kernschmelze aktiv? Ohne: Zeitlimit bis limitAtMs (startet je Welle neu), dann 'retreat'. */
  meltdown: boolean;
  limitAtMs: number;
  /** Aktive Fraktions-Traits je Seite (leer = keine Traits). */
  traits: [TraitInfo[], TraitInfo[]];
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
function inReach(b: Battle, u: Unit, t: Unit, range = u.weapon.range): boolean {
  if (edgeDist(u, t) > range) return false;
  if (u.weapon.delivery === 'melee' || b.arena.obstacles.length === 0) return true;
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
  // Erneuern (Stapelart 3): gleicher Schlüssel wird ersetzt.
  u.buffs = u.buffs.filter((b) => !(b.key === key && b.stat === stat));
  u.buffs.push({ key, stat, value, untilMs });
}

/** Power inkl. Buffs (Pulsieren addiert +50 % zum Faktor, 11.12.2026). */
export function powerOf(u: Unit): number {
  return Math.max(0, u.stats.power + buffSum(u, 'power'));
}

function scaledByPower(u: Unit, v: number): number {
  return Math.trunc((v * powerOf(u)) / 1000);
}

/** Teamgeist-Anteil (Promille) eines Enhancers, sonst 0. */
function teamSpiritPm(u: Unit): number {
  const p = u.def.type.passive;
  return p.kind === 'teamSpirit' ? p.selfSharePm : 0;
}

/** Heckenschütze: Stapel aus der Zeit ohne Bewegung. */
function hedgeStacks(u: Unit, now: number): number {
  const p = u.def.arcPassive;
  if (p.kind !== 'hedgeSniper') return 0;
  return Math.min(p.maxStacks, Math.trunc((now - u.stillSinceMs) / p.stackMs));
}

export function attackSpeedOf(u: Unit, now = 0): number {
  let pct = buffSum(u, 'attackSpeed') + u.auraAttackSpeedPm;
  const p = u.def.type.passive;
  if (p.kind === 'bloodrush') pct += Math.trunc((p.maxAttackSpeedPm * missingHpPm(u)) / 1000);
  pct = Math.max(pct, CAP_SLOW_PM);
  const ap = u.def.arcPassive;
  const flat = ap.kind === 'hedgeSniper' ? hedgeStacks(u, now) * ap.attackSpeedFlat : 0;
  // (Grundwert + fest) × (1 + Prozent), 5.7
  return Math.min(CAP_ATTACK_SPEED, Math.trunc(((u.weapon.attackSpeed + flat) * (1000 + pct)) / 1000));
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

/** Integrität = Leben + Schild zusammen in Promille (10.12.2026). */
function integrityPm(u: Unit): number {
  return Math.min(1000, Math.trunc((u.hp + u.sp) / (u.maxHp + u.maxSp)));
}

/** Gesamtmaß eines Pulses (Attackpuls: Segmente × 1000, Timepuls: ms, Combatpuls: Ladung × 1000). */
export function pulseMax(w: WeaponDef): number {
  const p = w.pulse;
  return p.kind === 'attack' ? p.n * 1000 : p.kind === 'time' ? p.ms : p.trigger * 1000;
}

/** Puls-Fortschritt 0 … 1000 (für Anzeige). */
export function pulseFractionPm(u: Unit): number {
  if (u.abilityReady) return 1000;
  return Math.min(1000, Math.trunc((u.pulse * 1000) / pulseMax(u.weapon)));
}

/** Kurzschluss (Saboto): Gegner mit Reparaturblockade laden 30 % langsamer, solange ein Saboto der anderen Seite lebt. */
function shortCircuitPm(b: Battle, u: Unit, now: number): number {
  if (!u.repairLock || u.repairLock.untilMs <= now) return 0;
  let slow = 0;
  for (const s of b.units) {
    const p = s.def.arcPassive;
    if (s.alive && s.side !== u.side && p.kind === 'shortCircuit') slow = Math.max(slow, p.slowPm);
  }
  return slow;
}

/**
 * Puls laden. Steht still bei Fähigkeit (Animation/Wirkdauer, 5.3) und Festhalten; Kurzschluss verlangsamt
 * (Stillstand schlägt Verlangsamen, 5.5).
 */
function addPulse(b: Battle, u: Unit, amount: number, now: number): void {
  if (!u.alive || u.abilityReady || amount <= 0) return;
  if (now < u.abilityAnimUntilMs || u.channel || now < u.pulseHoldUntilMs || now < u.stunUntilMs) return;
  const slow = shortCircuitPm(b, u, now);
  const add = slow > 0 ? Math.trunc((amount * (1000 - slow)) / 1000) : amount;
  u.pulse += add;
  if (u.pulse >= pulseMax(u.weapon)) {
    u.pulse = 0;
    u.abilityReady = true;
  }
}

/** Verwelken: nimmt einmalig einen Anteil des Pulses (Attackpuls: Segmente, aufgerundet), wirkt immer sofort. */
function takePulse(u: Unit, sharePm: number): void {
  const max = pulseMax(u.weapon);
  let cur = u.abilityReady ? max : u.pulse;
  u.abilityReady = false;
  u.abilityPauseUntilMs = 0;
  if (u.weapon.pulse.kind === 'attack') {
    const seg = Math.trunc(cur / 1000);
    cur -= Math.ceil((seg * sharePm) / 1000) * 1000;
  } else cur -= Math.ceil((cur * sharePm) / 1000);
  u.pulse = Math.max(0, cur);
}

/** Kill-Beteiligung: Treffer oder Status (5.5). */
function touch(t: Unit, a: Unit, now: number, damage = 0): void {
  if (a.side === t.side) return;
  const c = t.contrib.get(a.id) ?? { lastMs: now, damage: 0 };
  c.lastMs = now;
  c.damage += damage;
  t.contrib.set(a.id, c);
}

function repairBlocked(u: Unit, now: number): boolean {
  return !!u.repairLock && u.repairLock.untilMs > now;
}

function empActive(u: Unit, now: number): boolean {
  return !!u.emp && u.emp.untilMs > now;
}

/** Schildgabe (Überschuss wird Overshield bis +50 %). Blockiert durch EMP und Reparaturblockade. Liefert gegebene Punkte. */
function giveShield(u: Unit, amount: number, now: number): number {
  if (amount <= 0 || empActive(u, now) || repairBlocked(u, now)) return 0;
  const cap = u.maxSp * (1000 + OVERSHIELD_PM);
  const before = u.sp;
  u.sp = Math.min(cap, u.sp + amount * 1000);
  return Math.trunc((u.sp - before) / 1000);
}

/** Reparatur (Leben). Blockiert durch Reparaturblockade. Liefert reparierte Punkte. */
function repair(u: Unit, amount: number, now: number): number {
  if (amount <= 0 || repairBlocked(u, now) || !u.alive || u.hp <= 0) return 0;
  const heal = Math.min(amount * 1000, u.maxHp * 1000 - u.hp);
  u.hp += heal;
  if (heal > 0) u.lastRepairedMs = now;
  return Math.trunc(heal / 1000);
}

/** Omnireparatur: repariert Leben und Schild zugleich, nur bereits entstandenen Schaden (kein Overshield). */
function omniRepair(u: Unit, amount: number, now: number): number {
  if (amount <= 0 || repairBlocked(u, now)) return 0;
  let rest = amount * 1000;
  const h = Math.min(rest, u.maxHp * 1000 - u.hp);
  u.hp += h;
  rest -= h;
  let s = 0;
  if (!empActive(u, now)) {
    s = Math.max(0, Math.min(rest, u.maxSp * 1000 - u.sp));
    u.sp += s;
  }
  if (h > 0) u.lastRepairedMs = now;
  return Math.trunc((h + s) / 1000);
}

/** Schild nach Bedarf (Trombus): unter der Schwelle linear bis +maxBonus bei 0 % Integrität. */
function shieldAmount(giver: Unit, target: Unit, base: number): number {
  const v = scaledByPower(giver, base);
  const p = giver.def.arcPassive;
  if (p.kind !== 'shieldByNeed') return v;
  const integ = integrityPm(target);
  if (integ >= p.thresholdPm) return v;
  const bonus = Math.trunc((p.maxBonusPm * (p.thresholdPm - integ)) / p.thresholdPm);
  return Math.trunc((v * (1000 + bonus)) / 1000);
}

// ---------- Aufbau ----------

export function createBattle(setup: BattleSetup): Battle {
  const arena = setup.arena ?? RECT_ARENA;
  const units: Unit[] = [];
  let id = 0;
  const traits: [TraitInfo[], TraitInfo[]] = [
    setup.traits?.[0] ? sideTraits(setup.sides[0]) : [],
    setup.traits?.[1] ? sideTraits(setup.sides[1]) : [],
  ];
  for (const side of [0, 1] as const) {
    const n = setup.sides[side].length;
    const seriesPm = SERIES_BONUS_PM[stageOf(traits[side], 'factory10')];
    for (const [i, p] of setup.sides[side].entries()) {
      const faction = p.faction ?? p.arc.faction;
      const wear = Math.max(0, Math.min(900, p.wearPm ?? 0));
      // Serienfertigung (F10-Trait): + ‰ Integrität und Schaden für F10-Exemplare
      const bonus = faction === 'factory10' && !p.arc.drone ? seriesPm : 0;
      const integrity = Math.trunc((Math.trunc((p.arc.stats.integrity * (1000 - wear)) / 1000) * (1000 + bonus)) / 1000);
      const stats = wear || bonus ? { ...p.arc.stats, integrity } : p.arc.stats;
      const maxSp = Math.trunc((stats.integrity * stats.spShare) / 1000);
      const maxHp = stats.integrity - maxSp;
      const raw = p.x !== undefined && p.y !== undefined ? { x: p.x, y: p.y } : slotPos(arena, side, p.col, p.row, { i, n });
      const pos = contain(arena, raw.x, raw.y, p.arc.type.radius);
      const slot = p.weapon ?? 'signature';
      const w = p.arc.weapons[slot];
      const ap = p.arc.arcPassive;
      units.push({
        id: id++,
        side,
        def: p.arc,
        faction,
        weaponSlot: slot,
        weapon: w,
        stats,
        arcClass: p.arc.type.arcClass,
        movement: p.arc.movement ?? p.arc.type.movement,
        radius: p.arc.type.radius,
        x: pos.x,
        y: pos.y,
        maxHp,
        maxSp,
        hp: Math.max(1000, Math.trunc((maxHp * 1000 * Math.min(1000, p.hpPm ?? 1000)) / 1000)),
        sp: maxSp * 1000,
        alive: !(p.wave && p.wave > 0), // spätere Wellen warten außerhalb
        shutDown: false,
        capsule: null,
        reserveWave: p.wave ?? 0,
        targetId: null,
        attackProgress: 0,
        windup: null,
        channel: null,
        burst: null,
        pulse: 0,
        pulseAfterCast: 0,
        abilityAnimUntilMs: 0,
        abilityReady: false,
        abilityPauseUntilMs: 0,
        abilityCasts: 0,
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
        electroBuildup: 0,
        electroBuildupLastMs: 0,
        overloadStacks: 0,
        overloadUntilMs: 0,
        overloadOwnerId: -1,
        overloadNextMs: 0,
        vuln: null,
        corrosion: null,
        brokenUntilMs: 0,
        brokenFromCorrosion: false,
        leakage: null,
        emp: null,
        repairLock: null,
        pulseHoldUntilMs: 0,
        periodicTimerMs: ap.kind === 'pulseCharge' ? ap.intervalMs : 0,
        rootedUntilMs: 0,
        root: null,
        heatTargetId: null,
        heatStartMs: 0,
        bindPartnerId: null,
        pounce: null,
        stunUntilMs: 0,
        dmgPm: Math.trunc(((1000 - wear) * (1000 + bonus)) / 1000),
        stillSinceMs: 0,
        series: new Map(),
        lastRepairedMs: -1,
        contrib: new Map(),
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
      if (a.side !== w.side || a.id === w.id || a.reserveWave > 0) continue;
      const front = w.side === 0 ? -a.y : a.y;
      const key = [Math.trunc(dist(a.x, a.y, w.x, w.y)), front, a.id];
      if (!bestKey || lexLess(key, bestKey)) {
        best = a;
        bestKey = key;
      }
    }
    w.bindPartnerId = best ? best.id : null;
  }
  const events: BattleEvent[] = [];
  for (const side of [0, 1] as const) solarisUnite(units, side, stageOf(traits[side], 'solaris'), events);
  return {
    ms: 0,
    rng: new Rng(setup.seed),
    units,
    impacts: [],
    zones: [],
    buds: [],
    events,
    outcome: null,
    wild: setup.wild ?? false,
    inputs: [...(setup.inputs ?? [])].sort((p, q) => p.ms - q.ms),
    meltdownStartMs: setup.meltdown === false ? NO_MELTDOWN_MS : (setup.meltdownStartMs ?? MELTDOWN_START_MS),
    arena,
    ai: setup.ai ?? 'classic',
    damagePm: setup.damagePm ?? 1000,
    wave: 0,
    waves: 1 + Math.max(0, ...units.map((u) => u.reserveWave)),
    pauseLeftMs: 0,
    waveBreakMs: setup.waveBreakMs ?? WAVE_BREAK_MS,
    meltdownDelayMs: setup.meltdownStartMs ?? MELTDOWN_START_MS,
    meltdown: setup.meltdown !== false,
    limitAtMs: setup.meltdown === false ? PACK_TIME_LIMIT_MS : NO_MELTDOWN_MS,
    traits,
  };
}

/**
 * Solaris Unite (Solaris-Trait): zu Kampfbeginn bekommt der Solaris-ARC mit dem wenigsten Leben einen Schild
 * (Stufe 3: die zwei schwächsten). Gleichstand: der weiter hinten steht (größter Abstand zum nächsten Gegner), dann kleinere ID.
 */
function solarisUnite(units: Unit[], side: Side, stage: 0 | 1 | 2 | 3, events: BattleEvent[]): void {
  if (!stage) return;
  const foes = units.filter((u) => u.side !== side && u.alive);
  const near = (u: Unit) => Math.min(Number.MAX_SAFE_INTEGER, ...foes.map((f) => Math.trunc(dist(u.x, u.y, f.x, f.y))));
  const list = units
    .filter((u) => u.side === side && u.alive && u.faction === 'solaris' && !u.def.drone)
    .map((u) => ({ u, key: [u.hp, -near(u), u.id] }))
    .sort((a, b) => (lexLess(a.key, b.key) ? -1 : 1))
    .slice(0, SOLARIS_UNITE_TARGETS[stage]);
  const ids: number[] = [];
  let total = 0;
  for (const { u } of list) {
    const amount = Math.trunc((u.stats.integrity * SOLARIS_UNITE_SHIELD_PM[stage]) / 1000);
    const cap = u.maxSp * (1000 + OVERSHIELD_PM);
    const before = u.sp;
    u.sp = Math.min(cap, u.sp + amount * 1000);
    const given = Math.trunc((u.sp - before) / 1000);
    ids.push(u.id);
    total += given;
    events.push({ t: 'shield', ms: 0, sourceId: u.id, targetId: u.id, amount: given });
  }
  if (ids.length) events.push({ t: 'trait', ms: 0, side, faction: 'solaris', targetIds: ids, amount: total });
}

/** Serienfertigung Stufe 3: Ein F10-ARC fällt aus → die übrigen F10-ARCs seiner Seite reparieren kurz (Ersatzteile). */
function seriesSpareParts(b: Battle, dead: Unit, now: number): void {
  if (dead.faction !== 'factory10' || dead.def.drone || stageOf(b.traits[dead.side], 'factory10') < 3) return;
  const ids: number[] = [];
  let total = 0;
  for (const u of b.units) {
    if (u === dead || u.side !== dead.side || !u.alive || u.faction !== 'factory10' || u.def.drone) continue;
    const got = repair(u, Math.trunc((u.maxHp * SERIES_SPARE_PARTS_PM) / 1000), now);
    if (got > 0) {
      ids.push(u.id);
      total += got;
      b.events.push({ t: 'repair', ms: now, sourceId: dead.id, targetId: u.id, amount: got });
    }
  }
  if (ids.length) b.events.push({ t: 'trait', ms: now, side: dead.side, faction: 'factory10', targetIds: ids, amount: total });
}

/** Kein Beginn: Kernschmelze bzw. Zeitlimit tritt nie ein. */
const NO_MELTDOWN_MS = Number.MAX_SAFE_INTEGER;
/** Rudel- und Wellenkampf ohne Kernschmelze: nach so vielen ms (je Welle) zieht sich das Rudel zurück (PH, Nutzer 14.12.2026). */
export const PACK_TIME_LIMIT_MS = 240_000;

/** Wellenkampf: Pause zwischen den Wellen (PH, Nutzer 14.12.2026: ja, Timepuls läuft in der Pause nicht). */
export const WAVE_BREAK_MS = 4000;

/** Nächste Welle aufs Feld: ihre Einheiten werden lebendig; die Kernschmelze startet neu. */
function startNextWave(b: Battle): void {
  const next = Math.min(...b.units.filter((u) => u.reserveWave > 0).map((u) => u.reserveWave));
  if (!Number.isFinite(next)) return;
  for (const u of b.units) {
    if (u.reserveWave !== next) continue;
    u.reserveWave = 0;
    u.alive = true;
  }
  b.wave = next;
  if (b.meltdown) b.meltdownStartMs = b.ms + b.meltdownDelayMs;
  else b.limitAtMs = b.ms + PACK_TIME_LIMIT_MS;
  b.events.push({ t: 'wave', ms: b.ms, index: next, total: b.waves });
}

/** Wilder ARC (keine Drohne) unter der Rebond-Schwelle: kann in eine Kapsel gepackt werden. */
export function catchable(u: Unit): boolean {
  return u.alive && u.side === 1 && !u.def.drone && (u.hp + u.sp) * 1000 <= (u.maxHp + u.maxSp) * 1000 * REBOND_THRESHOLD_PM;
}

/** Ist der Rebond-Impuls in diesem Kampf noch verfügbar (unabhängig vom Ziel)? */
export function rebondAvailable(b: Battle): boolean {
  return b.wild && !b.outcome && !b.inputs.some((i) => i.kind === 'rebond');
}

/**
 * Gesamtchance des Kapsel-Fangs für einen wilden ARC (‰): je weniger Integrität unter der Schwelle und je besser
 * der Kampfstatus (eigene verbleibende Integrität im Verhältnis zu beiden Seiten, Drohnen eingerechnet), desto höher.
 */
export function catchChancePm(b: Battle, u: Unit): number {
  const integ = (x: Unit) => Math.max(0, x.hp) + Math.max(0, x.sp);
  const maxI = (u.maxHp + u.maxSp) * 1000;
  const pm = Math.min(1000, Math.trunc((integ(u) * 1000) / Math.max(1, maxI)));
  const life = Math.max(0, Math.min(1000, Math.trunc(((REBOND_THRESHOLD_PM - pm) * 1000) / REBOND_THRESHOLD_PM)));
  let own = 0;
  let all = 0;
  for (const x of b.units) {
    if (!x.alive) continue;
    all += integ(x);
    if (x.side === 0) own += integ(x);
  }
  const status = all > 0 ? Math.trunc((own * 1000) / all) : 0;
  return Math.min(1000, CAPSULE_BASE_PM + Math.trunc((CAPSULE_LIFE_PM * life) / 1000) + Math.trunc((CAPSULE_STATUS_PM * status) / 1000));
}

/** Kann der Rebond-Impuls jetzt ausgelöst werden? Nur mit mindestens einem ARC unter der Schwelle (Kapsel-Fang). */
export function canRebond(b: Battle): boolean {
  return rebondAvailable(b) && b.units.some(catchable);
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
    // Chancen vor dem Einpacken bestimmen (Kampfstatus mit allen Einheiten)
    const targets = b.units.filter(catchable).map((u) => ({ u, chancePm: catchChancePm(b, u) }));
    for (const { u, chancePm } of targets) {
      // Kapsel-Fang: drei Ruckler, jeder mit der Kubikwurzel der Gesamtchance (Drohnen sind nicht fangbar)
      const perShake = Math.round(Math.cbrt(chancePm / 1000) * 1000);
      let shakes = 0;
      while (shakes < CAPSULE_SHAKES && b.rng.int(1000) < perShake) shakes++;
      const success = shakes === CAPSULE_SHAKES;
      const resolveMs = now + CAPSULE_SHAKE_MS * (success ? CAPSULE_SHAKES : shakes + 1);
      u.alive = false; // in der Kapsel: vom Feld genommen
      u.capsule = { resolveMs, success };
      u.windup = null;
      u.channel = null;
      u.burst = null;
      ids.push(u.id);
      b.events.push({ t: 'capsule', ms: now, unitId: u.id, chancePm, shakes, success, resolveMs });
    }
    b.events.push({ t: 'rebond', ms: now, shutDownIds: ids });
  }
  resolveCapsules(b, now, false);
}

/** Kapseln auflösen: gelungen → gefangen (vom Feld); misslungen → ARC kommt nach kurzer Erholung zurück. */
function resolveCapsules(b: Battle, now: number, force: boolean): void {
  for (const u of b.units) {
    const c = u.capsule;
    if (!c || (!force && now < c.resolveMs)) continue;
    u.capsule = null;
    if (c.success) u.shutDown = true;
    else {
      u.alive = true;
      u.stunUntilMs = Math.max(u.stunUntilMs, now + CAPSULE_RECOVER_MS);
      u.targetId = null;
      u.attackProgress = 0;
    }
    b.events.push({ t: 'capsuleEnd', ms: now, unitId: u.id, success: c.success });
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
  const w = u.weapon;
  return Math.trunc((w.damage * (w.hitsPerAttack ?? 1) * w.attackSpeed * u.stats.power) / 1000);
}

function targetPriority(b: Battle, tg: TargetingDef, e: Unit): number[] {
  switch (tg.kind) {
    case 'nearest':
      return [];
    case 'classPriority':
      return [tg.order.indexOf(e.arcClass)];
    case 'dangerousMelee':
      return [e.weapon.delivery === 'melee' ? 0 : 1, -danger(e)];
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
  // Wellenpause: die Simulation steht (kein Timepuls, keine Abläufe), nur die Pause läuft ab
  if (b.pauseLeftMs > 0) {
    b.pauseLeftMs -= TICK_MS;
    if (b.pauseLeftMs <= 0) {
      b.pauseLeftMs = 0;
      startNextWave(b);
    }
    return;
  }
  const now = b.ms;
  const hits: Hit[] = [];
  displacedQueue.length = 0;

  applyInputs(b, now);
  expireAndAuras(b, now);
  phaseTargetsAndMove(b, now);
  phaseAttacks(b, now, hits);
  phaseBuds(b, now, hits);
  phaseImpacts(b, now, hits);
  const hitTaken = applyHits(b, now, hits);
  applyHitEffects(b, now, hits);
  phaseStatuses(b, now, hitTaken);
  flushDisplaced(b, now); // Verschiebungen durch Beben
  phaseSupport(b, now);
  phaseDeaths(b, now, hits);

  b.ms += TICK_MS;
  const alive0 = b.units.some((u) => u.alive && u.side === 0);
  // ARC in einer ruckelnden Kapsel zählt noch (er kann aufplatzen und weiterkämpfen)
  const alive1 = b.units.some((u) => (u.alive || u.capsule) && u.side === 1);
  const reserve = b.units.some((u) => u.reserveWave > 0 && u.side === 1);
  if (!alive1 && alive0 && reserve) {
    // Welle geschlagen: Pause, dann kommt die nächste
    b.pauseLeftMs = b.waveBreakMs;
    b.events.push({ t: 'waveBreak', ms: b.ms, next: b.wave + 1, total: b.waves, pauseMs: b.waveBreakMs });
    if (b.waveBreakMs <= 0) startNextWave(b);
  } else if (!alive1 && alive0) b.outcome = 'victory';
  else if (!alive0) b.outcome = 'defeat'; // Gleichstand zählt gegen den Spieler
  else if (b.meltdown && b.ms >= b.meltdownStartMs + TIME_LIMIT_AFTER_MELTDOWN_MS) b.outcome = 'defeat';
  else if (!b.meltdown && b.ms >= b.limitAtMs) b.outcome = 'retreat';
  // Kampf vorbei, Kapsel ruckelt noch: Ergebnis steht schon fest (Würfe beim Auslösen)
  if (b.outcome) resolveCapsules(b, b.ms, true);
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
    if (u.root && now >= u.rootedUntilMs) endRoot(b, u, now);
    u.auraAttackSpeedPm = 0;
  }
  // Auren: nur die stärkste wirkt. Teamgeist: gibt der Enhancer die Aura an andere, erhält er selbst +50 % (stapelt).
  for (const src of b.units) {
    const p = src.def.arcPassive;
    if (!src.alive || p.kind !== 'attackSpeedAura') continue;
    const v = scaledByPower(src, p.valuePm);
    let others = 0;
    for (const a of b.units) {
      if (!a.alive || a.side !== src.side) continue;
      if (dist(a.x, a.y, src.x, src.y) > p.radius + src.radius) continue;
      a.auraAttackSpeedPm = Math.max(a.auraAttackSpeedPm, v);
      if (a.id !== src.id) others++;
    }
    const ts = teamSpiritPm(src);
    if (ts > 0 && others > 0) src.auraAttackSpeedPm = Math.max(src.auraAttackSpeedPm, v + Math.trunc((v * ts) / 1000));
  }
}

/** Ende von Wurzeln schlagen: gespeicherten Schaden als Omnireparatur bzw. Dornenschild an die Angreifer zurück. */
function endRoot(b: Battle, u: Unit, now: number): void {
  const r = u.root!;
  u.root = null;
  if (r.mode === 'store') {
    const amount = Math.trunc(Math.trunc((r.stored * r.sharePm) / 1000) / 1000);
    const done = omniRepair(u, amount, now);
    u.repairDone += done;
    if (done > 0) b.events.push({ t: 'repair', ms: now, sourceId: u.id, targetId: u.id, amount: done });
  } else {
    const ids = [...r.byAttacker.keys()].sort((p, q) => p - q);
    for (const id of ids) {
      const a = byId(b, id);
      if (!a) continue;
      const back = Math.trunc((r.byAttacker.get(id)! * r.sharePm) / 1000);
      if (back >= 1000) statusDamage(b, now, a, back, u, 'reflect');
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
    if (!u.alive || u.windup || u.channel || u.burst || u.abilityPauseUntilMs > 0 || now < u.abilityAnimUntilMs || now < u.stunUntilMs) continue;
    const goal = moveGoal(b, u);
    if (!goal) continue;
    const d = dist(u.x, u.y, goal.x, goal.y);
    const want = d - goal.stopAt;
    if (want <= 0) continue;
    const stepLen = Math.min(want, Math.trunc((moveSpeedOf(u) * TICK_MS * (goal.speedPm ?? 1000)) / 100_000));
    if (stepLen <= 0) continue;
    const dir = steer(b, u, goal.x, goal.y, d);
    moves.push({ u, dx: Math.trunc(dir.x * stepLen), dy: Math.trunc(dir.y * stepLen) });
  }
  for (const m of moves) {
    m.u.x += m.dx;
    m.u.y += m.dy;
    if (m.dx !== 0 || m.dy !== 0) m.u.stillSinceMs = now; // Heckenschütze: Bewegung löscht alle Stapel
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
 * Ein ARC wurde verschoben (gezogen, gestoßen, Erschütterung). Ausgewertet erst, wenn alle Verschiebungen
 * des Schritts feststehen (flushDisplaced), damit keine Seite einen Reihenfolge-Vorteil hat:
 * - Heckenschütze: Verschieben zählt als Bewegung (alle Stapel weg).
 * - Landet er am Zaun oder auf einem anderen ARC, ist er Gebrochen (Rüstung 0, BROKEN_MS).
 * - Gegner mit der ARC-Passive Anspringen (Kingx) in Reichweite springen auf ihn.
 */
function onDisplaced(b: Battle, moved: Unit, now: number): void {
  moved.stillSinceMs = now;
  const atFence = b.arena.fence && edgeClearance(b.arena, moved.x, moved.y) <= moved.radius;
  const onArc = b.units.some((o) => o.alive && o.id !== moved.id && dist(o.x, o.y, moved.x, moved.y) < o.radius + moved.radius);
  if (atFence || onArc) {
    moved.brokenUntilMs = Math.max(moved.brokenUntilMs, now + BROKEN_MS); // erneuern
    b.events.push({ t: 'broken', ms: now, targetId: moved.id });
  }
}

/** In diesem Schritt verschobene ARCs; Anspringen wird erst ausgewertet, wenn alle Verschiebungen feststehen. */
const displacedQueue: Unit[] = [];

/**
 * Danach Anspringen (Kingx): springt auf den nächsten verschobenen Gegner in Reichweite (bei Gleichstand kleinere id).
 * Erst nach allen Verschiebungen des Schritts ausgewertet, damit keine Seite einen Reihenfolge-Vorteil hat
 * (sonst bricht ein späterer Stoß auf Kingx einen Sprung der einen Seite ab, auf der anderen nicht).
 * Je Sprung Selbstschaden (Anteil des aktuellen Lebens, nie tödlich). Provozierte ARCs bleiben bei ihrem Provokateur.
 */
function flushDisplaced(b: Battle, now: number): void {
  if (displacedQueue.length === 0) return;
  for (const m of displacedQueue) onDisplaced(b, m, now);
  for (const k of b.units) {
    const tr = k.def.arcPassive;
    if (!k.alive || tr.kind !== 'pounce' || k.taunt || k.channel || k.burst) continue;
    let best: Unit | null = null;
    let bestD = 0;
    for (const m of displacedQueue) {
      if (!m.alive || m.side === k.side) continue;
      const d = edgeDist(k, m);
      if (d > tr.range) continue;
      if (!best || d < bestD || (d === bestD && m.id < best.id)) {
        best = m;
        bestD = d;
      }
    }
    if (!best) continue;
    k.targetId = best.id;
    k.windup = null;
    k.pounce = { targetId: best.id, untilMs: now + tr.durationMs };
    const cost = Math.trunc((k.hp * tr.selfDamagePm) / 1000);
    k.hp = Math.max(1000, k.hp - cost); // nie tödlich
    b.events.push({ t: 'pounce', ms: now, sourceId: k.id, targetId: best.id });
  }
  displacedQueue.length = 0;
}

/** Verschiebt t um (dx, dy), sofern es nicht verwurzelt ist; danach Zaun/Hindernis und onDisplaced. */
function displace(b: Battle, t: Unit, dx: number, dy: number, now: number): boolean {
  if (!t.alive || t.rootedUntilMs > now) return false;
  t.x += dx;
  t.y += dy;
  confine(b, t);
  t.windup = null; // verschoben → Neubewertung (5.6)
  t.targetId = null;
  t.pounce = null;
  if (!displacedQueue.includes(t)) displacedQueue.push(t);
  return true;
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
  if (u.taunt || u.pounce || u.windup || u.channel || u.burst) return null;
  const t = byId(b, u.targetId);
  if (!t || t.targetId !== u.id) {
    let att: Unit | null = null;
    let attD = PRESS_DIST + 1;
    for (const e of b.units) {
      if (!e.alive || e.side === u.side || e.targetId !== u.id || e.weapon.delivery !== 'melee') continue;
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
    if (!e.alive || e.side === u.side || e.targetId !== u.id || e.weapon.delivery !== 'melee') continue;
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
    const tr = u.def.arcPassive;
    if (!pt || b.ms >= u.pounce.untilMs || u.taunt || tr.kind !== 'pounce' || edgeDist(u, pt) <= 100) u.pounce = null;
    else return { x: pt.x, y: pt.y, stopAt: u.radius + pt.radius + 50, speedPm: tr.speedPm };
  }
  const t = byId(b, u.targetId);
  const range = u.weapon.range;
  const inRange = t !== null && inReach(b, u, t);
  // Natürliche KI: nicht an der Reichweitengrenze stehen bleiben, sondern ein Stück hineingehen.
  // Sonst läuft das Ziel ein paar Zentimeter weg, der ARC macht einen Mini-Schritt, setzt neu an usw. (Hysterese, PH)
  const into = b.ai === 'natural' ? Math.max(100, Math.min(700, Math.trunc(range * 0.3))) : 100;
  const chase = t ? { x: t.x, y: t.y, stopAt: range - into + u.radius + t.radius } : null;
  const mv = u.movement;
  if (b.ai === 'natural' && u.weapon.delivery !== 'melee') {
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
  const fixed = (u: Unit) => u.movement.kind === 'holdNoYield' || u.rootedUntilMs > now;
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

/** Feldversorgung: Heilschuss = halber Rohschaden der Waffe × Power, ohne Verstärkungen. */
function healShotAmount(u: Unit): number {
  const p = u.def.type.passive;
  if (p.kind !== 'fieldCare') return 0;
  const w = u.weapon;
  return Math.trunc(Math.trunc((w.damage * (w.hitsPerAttack ?? 1) * p.sharePm) / 1000) * powerOf(u) / 1000);
}

/**
 * Feldversorgung (Sustainer): Verbündeter in Waffenreichweite, dem mindestens so viel fehlt, wie der Heilschuss bringt
 * (kinetisch: Leben, Energie: Schild bis zum Maximum); bei mehreren die geringste Integrität in %. Sonst null.
 */
function healTarget(b: Battle, u: Unit, now: number): Unit | null {
  const amount = healShotAmount(u);
  if (amount <= 0) return null;
  const energy = u.weapon.damageType === 'energy';
  let best: Unit | null = null;
  for (const al of b.units) {
    if (!al.alive || al.side !== u.side || al.id === u.id || !inReach(b, u, al)) continue;
    if (repairBlocked(al, now) || (energy && empActive(al, now))) continue;
    const give = energy ? shieldAmount(u, al, amount) : amount;
    const missing = energy ? al.maxSp * 1000 - al.sp : al.maxHp * 1000 - al.hp;
    if (missing < give * 1000) continue;
    if (!best || integrityPm(al) < integrityPm(best) || (integrityPm(al) === integrityPm(best) && al.id < best.id)) best = al;
  }
  return best;
}

function phaseAttacks(b: Battle, now: number, hits: Hit[]): void {
  deferred.length = 0;
  for (const u of b.units) {
    if (!u.alive) continue;
    const w = u.weapon;
    if (now < u.stunUntilMs) continue; // Stun: kein Angriff, kein Puls

    // Timepuls läuft unabhängig vom Attackspeed und erst nach dem Ende der Fähigkeit (5.3)
    if (w.pulse.kind === 'time') addPulse(b, u, TICK_MS, now);

    // Kanalisierte Fähigkeit (Dauerschnitt, Brennfächer)
    if (u.channel) {
      if (now >= u.channel.nextTickMs) {
        const t = byId(b, u.targetId);
        if (t) {
          u.channel.dirX = t.x - u.x;
          u.channel.dirY = t.y - u.y;
        }
        const a = w.ability;
        if (a.kind === 'beam') {
          const range = a.length;
          lineHits(b, u, u.channel.dirX, u.channel.dirY, range, a.width, a.damage, false, 0, hits, cutOpenFx(u));
          u.channel.nextTickMs += a.tickMs;
        } else if (a.kind === 'fanBeam') {
          coneHits(b, u, u.channel.dirX, u.channel.dirY, a.range, a.angleDeg, a.damage, false, 0, hits, cutOpenFx(u));
          u.channel.nextTickMs += a.tickMs;
        } else u.channel.nextTickMs += 1000;
      }
      if (now >= u.channel.endMs) u.channel = null;
      continue;
    }

    // Streufeuer: ausstehende Schüsse (nach der Animation)
    if (u.burst) {
      if (now >= u.abilityAnimUntilMs && now >= u.burst.nextMs) {
        const id = u.burst.ids.shift()!;
        const t = byId(b, id);
        if (t && inReach(b, u, t)) fire(b, u, t, now, { extraPerfect: t.id !== u.targetId ? 1 : 0, noPulse: true, keepTarget: true });
        u.burst.nextMs = now + u.burst.gapMs;
        if (u.burst.ids.length === 0) u.burst = null;
      }
      continue;
    }

    // Puls voll (5.3, 17.12.2026): erst endet der laufende Angriff (Ausholen bis zum Auslösen) bzw. Schritt,
    // dann steht der ARC kurz still (ABILITY_PAUSE_MS), erst dann löst die Fähigkeit aus (kein Animation-Cancel)
    if (u.abilityReady && !u.windup && u.abilityPauseUntilMs === 0 && canCastAbility(b, u, now)) {
      u.abilityPauseUntilMs = now + ABILITY_PAUSE_MS;
    }
    if (u.abilityPauseUntilMs > 0 && now < u.abilityPauseUntilMs) continue;
    const pauseDone = u.abilityPauseUntilMs > 0;
    u.abilityPauseUntilMs = 0;
    if (u.abilityReady && pauseDone && tryCastAbility(b, u, now, hits)) {
      u.abilityReady = false;
      u.pulse = u.pulseAfterCast;
      u.pulseAfterCast = 0;
      u.abilityCasts++;
      const ch = u.channel as Unit['channel']; // von tryCastAbility gesetzt (Strahl)
      const a = w.ability;
      // Gesperrt für die Animation bzw. Wirkdauer (Blockhaltung, Strahl)
      const lock = a.kind === 'rootDown' ? a.durationMs : (a.animMs ?? (ch ? ch.endMs - now : 0));
      u.abilityAnimUntilMs = now + lock;
      b.events.push({ t: 'ability', ms: now, unitId: u.id, kind: a.kind });
      if (u.channel || u.burst) continue;
    }

    // Während der Fähigkeits-Animation wird nicht angegriffen; ein verstärkter Angriff (Kaliber) folgt erst danach (5.3)
    if (now < u.abilityAnimUntilMs) continue;
    // Normaler Angriff (bzw. Heilschuss)
    if (u.windup) {
      if (now >= u.windup.endMs) {
        const t = byId(b, u.windup.targetId);
        const heal = u.windup.heal;
        u.windup = null;
        if (t && edgeDist(u, t) <= w.range + 500) {
          if (heal) fireHeal(b, u, t, now);
          else fire(b, u, t, now);
        }
        // Ziel tot → Angriff bricht ab, Volltreffer bleibt erhalten (5.4)
      }
      continue;
    }
    u.attackProgress = Math.min(100_000, u.attackProgress + TICK_MS * attackSpeedOf(u, now));
    if (u.attackProgress < 100_000) continue;
    const ally = healTarget(b, u, now);
    const t = ally ?? byId(b, u.targetId);
    if (t && (ally || inReach(b, u, t))) {
      u.attackProgress -= 100_000;
      u.windup = { endMs: now + w.windupMs, targetId: t.id, heal: !!ally };
      if (w.windupMs === 0) {
        u.windup = null;
        if (ally) fireHeal(b, u, t, now);
        else fire(b, u, t, now);
      }
    }
  }
  for (const f of deferred) f();
  deferred.length = 0;
  flushDisplaced(b, now);
}

function travelMs(u: Unit, t: Unit): number {
  const w = u.weapon;
  const d = Math.max(0, edgeDist(u, t));
  if (w.delivery === 'laser') return w.buildupMs ?? 0;
  if (w.delivery !== 'melee' && w.projectileSpeed) return Math.trunc((d * 1000) / w.projectileSpeed);
  return 0;
}

function fire(b: Battle, u: Unit, t: Unit, now: number, o: { extraPerfect?: number; noPulse?: boolean; keepTarget?: boolean } = {}): void {
  let perfectCount = o.extraPerfect ?? 0;
  if (!o.keepTarget) {
    if (u.def.type.passive.kind === 'firstShotPerfect' && u.lastShotTargetId !== t.id) perfectCount++;
    if (u.nextAttackPerfect) {
      perfectCount++;
      u.nextAttackPerfect = false;
    }
    u.lastShotTargetId = t.id;
    if (u.heatTargetId !== t.id) {
      // Aufheizen verfällt bei Zielwechsel; Brennglas behält es, bis es entladen wird
      if (!u.weapon.keepHeat || u.heatTargetId === null) u.heatStartMs = now;
      u.heatTargetId = t.id;
    }
  }
  const atMs = now + travelMs(u, t);
  b.impacts.push({ atMs, attackerId: u.id, targetId: t.id, dirX: t.x - u.x, dirY: t.y - u.y, perfectCount, noPulse: o.noPulse });
  b.events.push({ t: 'fire', ms: now, attackerId: u.id, targetId: t.id, impactMs: atMs, perfect: perfectCount > 0 });
}

/** Heilschuss (Feldversorgung): fliegt wie ein Angriff, bringt nur Reparatur bzw. Schildgabe. */
function fireHeal(b: Battle, u: Unit, t: Unit, now: number): void {
  const atMs = now + travelMs(u, t);
  b.impacts.push({ atMs, attackerId: u.id, targetId: t.id, dirX: t.x - u.x, dirY: t.y - u.y, perfectCount: 0, heal: healShotAmount(u) });
  b.events.push({ t: 'fire', ms: now, attackerId: u.id, targetId: t.id, impactMs: atMs, perfect: false, heal: true });
}

/** Aufschneiden (Hysterio): jeder Tick der Fähigkeit legt Korrosion an. */
function cutOpenFx(u: Unit): HitFx {
  const p = u.def.arcPassive;
  return p.kind === 'cutOpen' ? { corrosion: p.corrosionPerTick } : {};
}

/** Festhalten (Tendril): mit einer Fähigkeit getroffene Gegner sammeln keinen Puls. */
function holdFx(u: Unit): HitFx {
  return u.def.arcPassive.kind === 'holdFast' ? { hold: true } : {};
}

/** Gegner im Kreis um (x, y), sortiert: am nächsten am Mittelpunkt, dann feste Reihenfolge (5.4). */
function enemiesInCircle(b: Battle, u: Unit, x: number, y: number, radius: number): Unit[] {
  return b.units
    .filter((e) => e.alive && e.side !== u.side && dist(x, y, e.x, e.y) <= radius + e.radius)
    .sort((p, q) => Math.trunc(dist(x, y, p.x, p.y)) - Math.trunc(dist(x, y, q.x, q.y)) || p.id - q.id);
}

function alliesInCircle(b: Battle, u: Unit, x: number, y: number, radius: number): Unit[] {
  return b.units.filter((a) => a.alive && a.hp > 0 && a.side === u.side && dist(x, y, a.x, a.y) <= radius + a.radius);
}

/** Ziel der Fähigkeit: aktuelles Ziel in Reichweite; Saboto/Distolio mit eigener Vorliebe. */
function abilityTarget(b: Battle, u: Unit, now: number): Unit | null {
  const cur = byId(b, u.targetId);
  const pref = u.def.abilityTarget;
  if (pref) {
    let best: Unit | null = null;
    for (const e of b.units) {
      if (!e.alive || e.side === u.side || !inReach(b, u, e)) continue;
      if (pref === 'lastRepaired') {
        if (e.lastRepairedMs < 0) continue;
        if (!best || e.lastRepairedMs > best.lastRepairedMs || (e.lastRepairedMs === best.lastRepairedMs && e.id < best.id)) best = e;
      } else if (!best || e.sp > best.sp || (e.sp === best.sp && e.id < best.id)) best = e;
    }
    if (best) return best;
  }
  void now;
  return cur && inReach(b, u, cur) ? cur : null;
}

/**
 * Könnte die Fähigkeit jetzt wirken? Gleiche Bedingungen wie tryCastAbility, ohne etwas zu verändern
 * (startet die Pause vor dem Auslösen nur, wenn danach voraussichtlich etwas passiert).
 */
function canCastAbility(b: Battle, u: Unit, now: number): boolean {
  const a = u.weapon.ability;
  const w = u.weapon;
  const anyInReach = () => b.units.some((e) => e.alive && e.side !== u.side && inReach(b, u, e));
  const cur = () => {
    const t = byId(b, u.targetId);
    return !!t && edgeDist(u, t) <= w.range;
  };
  switch (a.kind) {
    case 'punchPush':
    case 'stunStrike':
    case 'strikeVulnerable':
    case 'lockout':
    case 'radioSilence':
    case 'wither':
    case 'infest':
    case 'mildew':
      return !!abilityTarget(b, u, now);
    case 'wreckingSpin':
    case 'spinAttack':
    case 'spinVulnerable':
    case 'bladeSpin':
    case 'thornWhip':
      return enemiesInCircle(b, u, u.x, u.y, a.radius + u.radius).length > 0;
    case 'scatterFire':
    case 'sunStrike':
      return anyInReach();
    case 'beam':
    case 'fanBeam':
    case 'focalPoint':
    case 'chain':
      return cur();
    case 'rootDown': {
      const t = byId(b, u.targetId);
      return !!t && edgeDist(u, t) <= w.range + 1000;
    }
    case 'sealShield':
      return b.units.some((al) => al.alive && al.side === u.side && !empActive(al, now) && !repairBlocked(al, now));
    case 'reelIn':
      return b.units.some((e) => e.alive && e.side !== u.side);
    case 'nextAttackPerfect':
    case 'sparkScreen':
    case 'selfShield':
    case 'sowing':
    case 'burstHeal':
    case 'pulsate':
      return true;
  }
}

/** Verwendet die Fähigkeit. Liefert false, wenn sie gerade nicht sinnvoll wirken kann (Puls bleibt voll). */
function tryCastAbility(b: Battle, u: Unit, now: number, hits: Hit[]): boolean {
  const a = u.weapon.ability;
  const w = u.weapon;
  const mk = (t: Unit, damage: number, fx: HitFx = {}, boostPm = 0) => mkHit(u, t, damage, w.damageType, boostPm, a.element, false, fx);
  switch (a.kind) {
    case 'punchPush': {
      // Stanzschlag: Einzelschlag auf das Ziel und Stoß von Molok weg
      const t = abilityTarget(b, u, now);
      if (!t) return false;
      hits.push(mk(t, a.damage));
      const d = dist(u.x, u.y, t.x, t.y) || 1;
      const dx = Math.trunc(((t.x - u.x) * a.pushDistance) / d);
      const dy = Math.trunc(((t.y - u.y) * a.pushDistance) / d);
      deferred.push(() => {
        if (displace(b, t, dx, dy, now)) b.events.push({ t: 'push', ms: now, sourceId: u.id, targetId: t.id });
      });
      return true;
    }
    case 'wreckingSpin': {
      const targets = enemiesInCircle(b, u, u.x, u.y, a.radius + u.radius);
      if (targets.length === 0) return false;
      for (const e of targets) hits.push(mk(e, a.damage, { tauntMs: a.tauntMs }));
      return true;
    }
    case 'spinAttack': {
      const targets = enemiesInCircle(b, u, u.x, u.y, a.radius + u.radius);
      if (targets.length === 0) return false;
      for (const e of targets) {
        // Serie je Ziel: nur Drehangriffe bauen sie auf; Zielwechsel löscht sie nicht, sie verfällt nach Zeit
        const s = u.series.get(e.id);
        const stacks = s && now - s.lastMs <= a.seriesDecayMs ? s.stacks : 0;
        hits.push(mk(e, a.damage, {}, stacks * a.seriesPm));
        u.series.set(e.id, { stacks: Math.min(a.seriesMax, stacks + 1), lastMs: now });
      }
      return true;
    }
    case 'spinVulnerable': {
      const targets = enemiesInCircle(b, u, u.x, u.y, a.radius + u.radius);
      if (targets.length === 0) return false;
      for (const e of targets) hits.push(mk(e, a.damage, { vuln: a.vulnStacks }));
      const done = repair(u, scaledByPower(u, a.repairPerHit * targets.length), now);
      u.repairDone += done;
      if (done > 0) b.events.push({ t: 'repair', ms: now, sourceId: u.id, targetId: u.id, amount: done });
      return true;
    }
    case 'nextAttackPerfect':
      u.nextAttackPerfect = true;
      return true;
    case 'scatterFire': {
      // je ein Schuss auf jedes verschiedene Ziel in Reichweite, das aktuelle zuerst
      const cur = byId(b, u.targetId);
      const ids = b.units
        .filter((e) => e.alive && e.side !== u.side && inReach(b, u, e))
        .sort((p, q) => (p.id === cur?.id ? -1 : q.id === cur?.id ? 1 : Math.trunc(edgeDist(u, p)) - Math.trunc(edgeDist(u, q)) || p.id - q.id))
        .map((e) => e.id);
      if (ids.length === 0) return false;
      u.burst = { ids, nextMs: now, gapMs: a.shotGapMs };
      return true;
    }
    case 'beam':
    case 'fanBeam': {
      const t = byId(b, u.targetId);
      if (!t || edgeDist(u, t) > w.range) return false;
      u.channel = { endMs: now + a.durationMs, nextTickMs: now, dirX: t.x - u.x, dirY: t.y - u.y };
      return true;
    }
    case 'sealShield': {
      // Abdichten: Verbündeter mit der geringsten Integrität in % (auch Trombus selbst)
      let best: Unit | null = null;
      for (const al of b.units) {
        if (!al.alive || al.side !== u.side || empActive(al, now) || repairBlocked(al, now)) continue;
        if (!best || integrityPm(al) < integrityPm(best)) best = al;
      }
      if (!best) return false;
      const given = giveShield(best, shieldAmount(u, best, a.amount), now);
      u.shieldGiven += given;
      b.events.push({ t: 'shield', ms: now, sourceId: u.id, targetId: best.id, amount: given });
      addBuff(best, 'seal', 'shieldgate', scaledByPower(u, a.shieldgate), now + a.durationMs);
      return true;
    }
    case 'sparkScreen': {
      for (const al of alliesInCircle(b, u, u.x, u.y, a.radius + u.radius)) {
        const given = giveShield(al, shieldAmount(u, al, a.amount), now);
        u.shieldGiven += given;
        if (given > 0) b.events.push({ t: 'shield', ms: now, sourceId: u.id, targetId: al.id, amount: given });
        addBuff(al, 'spark', 'moveSpeed', scaledByPower(u, a.moveSpeedPm), now + a.durationMs);
      }
      return true;
    }
    case 'stunStrike': {
      const t = abilityTarget(b, u, now);
      if (!t) return false;
      hits.push(mk(t, a.damage));
      deferred.push(() => {
        if (!t.alive) return;
        stagger(b, now, t);
        t.stunUntilMs = Math.max(t.stunUntilMs, now + a.stunMs);
      });
      return true;
    }
    case 'selfShield': {
      const given = giveShield(u, a.amount, now);
      u.shieldGiven += given;
      b.events.push({ t: 'shield', ms: now, sourceId: u.id, targetId: u.id, amount: given });
      return true;
    }
    case 'strikeVulnerable': {
      const t = abilityTarget(b, u, now);
      if (!t) return false;
      hits.push(mk(t, a.damage, { vuln: a.vulnStacks }));
      return true;
    }
    case 'bladeSpin': {
      const targets = enemiesInCircle(b, u, u.x, u.y, a.radius + u.radius);
      if (targets.length === 0) return false;
      for (const e of targets) hits.push(mk(e, a.damage, { leakage: true }));
      return true;
    }
    case 'lockout': {
      const t = abilityTarget(b, u, now);
      if (!t) return false;
      hits.push(mk(t, a.damage, { repairLockMs: a.repairLockMs, vuln: a.vulnStacks }));
      return true;
    }
    case 'radioSilence': {
      const t = abilityTarget(b, u, now);
      if (!t) return false;
      for (const e of enemiesInCircle(b, u, t.x, t.y, a.radius)) hits.push(mk(e, a.damage, { repairLockMs: a.repairLockMs }));
      return true;
    }
    case 'rootDown': {
      const t = byId(b, u.targetId);
      if (!t || edgeDist(u, t) > w.range + 1000) return false; // erst im Kampf
      u.rootedUntilMs = now + a.durationMs;
      u.root = { mode: a.mode, sharePm: a.sharePm, stored: 0, byAttacker: new Map() };
      u.windup = null;
      // Provokation im Radius für die ganze Dauer der Fähigkeit
      for (const e of enemiesInCircle(b, u, u.x, u.y, a.tauntRadius + u.radius)) {
        applyTaunt(e, u, a.durationMs, now);
        touch(e, u, now);
      }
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
        displace(b, target, -dx, -dy, now);
        applyTaunt(target, u, a.tauntMs, now);
        applyHold(u, target, now);
        touch(target, u, now);
      });
      b.events.push({ t: 'pull', ms: now, sourceId: u.id, targetId: pick.id });
      return true;
    }
    case 'thornWhip': {
      const targets = enemiesInCircle(b, u, u.x, u.y, a.radius + u.radius);
      if (targets.length === 0) return false;
      for (const e of targets) hits.push(mk(e, a.damage, { vuln: a.vulnStacks, ...holdFx(u) }));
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
    case 'sunStrike': {
      // Sonnenschlag: verbraucht das ganze Aufheizen für einen schweren Strahl auf das Ziel mit der wenigsten Integrität
      let t: Unit | null = null;
      for (const e of b.units) {
        if (!e.alive || e.side === u.side || !inReach(b, u, e)) continue;
        if (!t || e.hp + e.sp < t.hp + t.sp || (e.hp + e.sp === t.hp + t.sp && e.id < t.id)) t = e;
      }
      if (!t) return false;
      const heat = heatPm(u, null, now);
      hits.push(mk(t, a.damage, {}, Math.trunc((heat * a.perHeatPm) / 1000)));
      u.heatStartMs = now;
      return true;
    }
    case 'chain': {
      const t = byId(b, u.targetId);
      if (!t || edgeDist(u, t) > w.range) return false;
      const p = u.def.type.passive;
      let jumps = a.jumps;
      if (p.kind === 'conduction') {
        const withStatus = b.units.filter((e) => e.alive && e.side !== u.side && hasStatus(e, now)).length;
        jumps += Math.min(p.maxExtra, withStatus * p.perStatus);
      }
      const chain = chainFrom(b, u.side, t, jumps, a.jumpRange, u);
      const ap = u.def.arcPassive;
      const extra = ap.kind === 'charging' ? ap.extraBuildup : 0;
      const el = w.element?.element ?? 'electro';
      chain.forEach((e, i) => {
        const h = mk(e, a.damage);
        const load = (i === 0 ? a.firstBuildup : 0) + extra; // 100 nur auf dem ersten Ziel (S16)
        if (el === 'fire') h.fire += load;
        else if (el === 'terra') h.terra += load;
        else h.electro += load;
        hits.push(h);
      });
      b.events.push({ t: 'chain', ms: now, attackerId: u.id, targetIds: chain.map((e) => e.id) });
      return true;
    }
    case 'sowing':
    case 'burstHeal': {
      // Mittelpunkt: Verbündeter mit dem geringsten Leben in % in Reichweite (sonst Chlora selbst)
      let c: Unit = u;
      for (const al of b.units) {
        if (!al.alive || al.side !== u.side || edgeDist(u, al) > w.range) continue;
        if (hpPm(al) < hpPm(c)) c = al;
      }
      const mult = trefoilMult(u);
      if (a.kind === 'sowing') {
        b.zones.push({
          ownerId: u.id,
          side: u.side,
          x: c.x,
          y: c.y,
          radius: a.radius,
          untilMs: now + a.durationMs,
          nextTickMs: now + a.tickMs,
          tickMs: a.tickMs,
          amount: scaledByPower(u, a.amount) * mult,
        });
      } else {
        for (const al of alliesInCircle(b, u, c.x, c.y, a.radius)) {
          const done = repair(al, scaledByPower(u, a.amount) * mult, now);
          u.repairDone += done;
          if (done > 0) b.events.push({ t: 'repair', ms: now, sourceId: u.id, targetId: al.id, amount: done });
        }
      }
      return true;
    }
    case 'wither': {
      const t = abilityTarget(b, u, now);
      if (!t) return false;
      hits.push(mk(t, a.damage, { pulseTakePm: a.pulseTakePm, repairLockMs: a.repairLockMs }));
      return true;
    }
    case 'pulsate': {
      // Verbündete im Radius (ohne Bloom): +50 % Puls und +50 % Power; Bloom nur über Teamgeist
      let others = 0;
      for (const al of alliesInCircle(b, u, u.x, u.y, a.radius + u.radius)) {
        if (al.id === u.id) continue;
        others++;
        addPulse(b, al, Math.trunc((pulseMax(al.weapon) * scaledByPower(u, a.pulsePm)) / 1000), now);
        addBuff(al, 'pulsate', 'power', scaledByPower(u, a.powerPm), now + a.durationMs);
      }
      const ts = teamSpiritPm(u);
      if (ts > 0 && others > 0) {
        const pulsePm = Math.trunc((scaledByPower(u, a.pulsePm) * ts) / 1000);
        u.pulseAfterCast = Math.trunc((pulseMax(w) * pulsePm) / 1000);
        addBuff(u, 'pulsate', 'power', Math.trunc((scaledByPower(u, a.powerPm) * ts) / 1000), now + a.durationMs);
      }
      return true;
    }
    case 'infest': {
      const t = abilityTarget(b, u, now);
      if (!t) return false;
      hits.push(mk(t, a.damage, { emp: true }));
      return true;
    }
    case 'mildew': {
      const t = abilityTarget(b, u, now);
      if (!t) return false;
      for (const e of enemiesInCircle(b, u, t.x, t.y, a.radius)) hits.push(mk(e, a.damage, { purge: true }));
      return true;
    }
  }
}

/** Dreiblatt (Chlora): jede dritte Fähigkeit wirkt doppelt. abilityCasts zählt erst nach dem Einsatz hoch. */
function trefoilMult(u: Unit): number {
  const p = u.def.arcPassive;
  return p.kind === 'trefoil' && (u.abilityCasts + 1) % p.every === 0 ? 2 : 1;
}

/** Kette nach der Regel für springenden Schaden (5.4): nächster am zuletzt Getroffenen, dann am Angreifer. */
function chainFrom(b: Battle, sourceSide: Side, start: Unit, jumps: number, range: number, origin: { x: number; y: number }): Unit[] {
  const chain = [start];
  let last = start;
  for (let j = 0; j < jumps; j++) {
    let next: Unit | null = null;
    let nextKey: number[] | null = null;
    for (const e of b.units) {
      if (!e.alive || e.side === sourceSide || chain.includes(e) || edgeDist(last, e) > range) continue;
      const key = [Math.trunc(edgeDist(last, e)), Math.trunc(dist(origin.x, origin.y, e.x, e.y)), e.id];
      if (!nextKey || lexLess(key, nextKey)) {
        next = e;
        nextKey = key;
      }
    }
    if (!next) break;
    chain.push(next);
    last = next;
  }
  return chain;
}

/** Trägt der ARC einen Statuseffekt (Leitung, Conduit)? */
function hasStatus(e: Unit, now: number): boolean {
  return (
    !!e.burnout ||
    e.terraStacks > 0 ||
    e.overloadStacks > 0 ||
    !!e.vuln ||
    !!e.corrosion ||
    !!e.leakage ||
    empActive(e, now) ||
    repairBlocked(e, now) ||
    e.brokenUntilMs > now
  );
}

function applyTaunt(t: Unit, by: Unit, ms: number, now: number): void {
  if (t.taunt || t.tauntImmuneUntilMs > now) return;
  t.taunt = { byId: by.id, untilMs: now + ms };
  t.targetId = by.id;
  t.windup = null;
}

/** Festhalten: Puls steht still; ein neuer Treffer setzt die Dauer zurück, stapelt nicht. */
function applyHold(src: Unit, t: Unit, now: number): void {
  const p = src.def.arcPassive;
  if (p.kind === 'holdFast') t.pulseHoldUntilMs = now + p.ms;
}

/** Bloom: lädt die Pulse von Verbündeten im Radius (sich selbst eingeschlossen; Teamgeist: selbst ×1,5). */
function chargePulses(b: Battle, u: Unit, now: number): void {
  const p = u.def.arcPassive;
  if (p.kind !== 'pulseCharge') return;
  const amountFor = (al: Unit) => {
    const pulse = al.weapon.pulse;
    const raw = pulse.kind === 'attack' ? p.attack * 1000 : pulse.kind === 'time' ? p.timeMs : p.combat * 1000;
    return scaledByPower(u, raw);
  };
  const list = alliesInCircle(b, u, u.x, u.y, p.radius + u.radius);
  const others = list.filter((al) => al.id !== u.id).length;
  for (const al of list) {
    let v = amountFor(al);
    if (al.id === u.id && others > 0) v += Math.trunc((v * teamSpiritPm(u)) / 1000);
    addPulse(b, al, v, now);
  }
}

function mkHit(a: Unit, t: Unit, damage: number, damageType: DamageType, boostPm: number, elem: { element: string; power: number } | undefined, isBasic: boolean, fx: HitFx = {}, perfectPm = 0): Hit {
  const w = a.weapon;
  return {
    attacker: a,
    target: t,
    damage,
    damageType,
    boostPm,
    perfectPm,
    penetration: isBasic ? (w.penetration ?? 0) : 0,
    shieldbreaker: isBasic ? (w.shieldbreaker ?? 0) : 0,
    fire: elem?.element === 'fire' ? elem.power : 0,
    terra: elem?.element === 'terra' ? elem.power : 0,
    electro: elem?.element === 'electro' ? elem.power : 0,
    isBasic,
    fx,
  };
}

/** Alle Gegner in einer Linie ab dem Angreifer (Lancer). Bündelung: +10 % je weiterem Ziel. */
function lineHits(b: Battle, u: Unit, dx: number, dy: number, range: number, width: number, damage: number, isBasic: boolean, perfectCount: number, hits: Hit[], fx: HitFx = {}): number {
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
  pushAreaHits(u, victims.map((v) => v.e), damage, isBasic, perfectCount, hits, fx);
  return victims.length;
}

/** Alle Gegner in einem Kegel vor dem Angreifer (Plasmabrenner, Brennfächer). */
function coneHits(b: Battle, u: Unit, dx: number, dy: number, range: number, angleDeg: number, damage: number, isBasic: boolean, perfectCount: number, hits: Hit[], fx: HitFx = {}): number {
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const cosHalf = Math.cos(((angleDeg / 2) * Math.PI) / 180);
  const victims: { e: Unit; d: number }[] = [];
  for (const e of b.units) {
    if (!e.alive || e.side === u.side) continue;
    const ed = edgeDist(u, e);
    if (ed > range) continue;
    const rx = e.x - u.x;
    const ry = e.y - u.y;
    const rl = Math.sqrt(rx * rx + ry * ry) || 1;
    const cos = (rx * dx + ry * dy) / (rl * len);
    // Kegel mit Rand: ein ARC zählt, wenn sein Kollisionskreis den Kegel berührt
    const slack = Math.min(1, e.radius / rl);
    if (cos + slack < cosHalf && ed > 0) continue;
    victims.push({ e, d: Math.trunc(ed) });
  }
  victims.sort((p, q) => p.d - q.d || p.e.id - q.e.id);
  pushAreaHits(u, victims.map((v) => v.e), damage, isBasic, perfectCount, hits, fx);
  return victims.length;
}

function pushAreaHits(u: Unit, victims: Unit[], damage: number, isBasic: boolean, perfectCount: number, hits: Hit[], fx: HitFx): void {
  const p = u.def.type.passive;
  const focus = p.kind === 'focusing' ? Math.min(p.maxPm, p.perExtraPm * Math.max(0, victims.length - 1)) : 0;
  const elem = u.weapon.element; // auch Fähigkeits-Ticks (Dauerschnitt) legen die Belastung der Waffe an (Werteblatt)
  for (const e of victims) hits.push(mkHit(u, e, damage, u.weapon.damageType, focus, elem, isBasic, { ...fx }, perfectCount * 1000));
}

/** Distelknospen platzen: Schaden + Terra-Belastung an alle Gegner im Radius. */
function phaseBuds(b: Battle, now: number, hits: Hit[]): void {
  if (b.buds.length === 0) return;
  const due = b.buds.filter((x) => x.atMs <= now);
  b.buds = b.buds.filter((x) => x.atMs > now);
  for (const bud of due) {
    const owner = b.units[bud.ownerId]!;
    const p = owner.def.arcPassive;
    if (p.kind !== 'thistleBud') continue;
    b.events.push({ t: 'bud', ms: now, ownerId: owner.id, x: bud.x, y: bud.y, burst: true });
    for (const e of b.units) {
      if (!e.alive || e.side === bud.side || dist(bud.x, bud.y, e.x, e.y) > p.radius + e.radius) continue;
      const h = mkHit(owner, e, p.damage, owner.weapon.damageType, 0, undefined, false);
      h.terra = p.terra;
      hits.push(h);
    }
  }
}

function spawnBud(b: Battle, ownerId: number, x: number, y: number, now: number): void {
  const owner = b.units[ownerId];
  const p = owner?.def.arcPassive;
  if (!owner || p?.kind !== 'thistleBud') return;
  b.buds.push({ ownerId, side: owner.side, x, y, atMs: now + p.delayMs });
  b.events.push({ t: 'bud', ms: now, ownerId, x, y, burst: false });
}

function phaseImpacts(b: Battle, now: number, hits: Hit[]): void {
  const due = b.impacts.filter((i) => i.atMs <= now);
  if (due.length === 0) return;
  b.impacts = b.impacts.filter((i) => i.atMs > now);
  for (const imp of due) {
    const a = b.units[imp.attackerId]!;
    const w = a.weapon;
    const pc = imp.perfectCount;
    let n = 0;
    if (imp.heal !== undefined) {
      // Heilschuss: kinetisch → Reparatur, Energie → Schildgabe (Überschuss Overshield)
      const t = byId(b, imp.targetId);
      if (!t) continue;
      if (w.damageType === 'energy') {
        const given = giveShield(t, shieldAmount(a, t, imp.heal), now);
        a.shieldGiven += given;
        if (given > 0) b.events.push({ t: 'shield', ms: now, sourceId: a.id, targetId: t.id, amount: given });
      } else {
        const done = repair(t, imp.heal, now);
        a.repairDone += done;
        if (done > 0) b.events.push({ t: 'repair', ms: now, sourceId: a.id, targetId: t.id, amount: done });
      }
      // zählt als Angriff (Attackpuls) bzw. eigener Treffer (Combatpuls)
      if (w.pulse.kind === 'attack') addPulse(b, a, 1000, now);
      else if (w.pulse.kind === 'combat') addPulse(b, a, w.pulse.perHitDealt * 1000, now);
      continue;
    }
    if (w.shape.kind === 'line') {
      // Einmal geschossen, trifft der Schuss – auch wenn der Schütze inzwischen zerstört ist.
      n = lineHits(b, a, imp.dirX, imp.dirY, w.range, w.shape.width, w.damage, true, pc, hits);
    } else if (w.shape.kind === 'cone') {
      n = coneHits(b, a, imp.dirX, imp.dirY, w.range, w.shape.angleDeg, w.damage, true, pc, hits);
    } else if (w.shape.kind === 'circle') {
      // Flächenschaden um den Einschlag (Mörser explodiert auch, wenn das Ziel tot ist)
      const t = b.units[imp.targetId]!;
      const victims = enemiesInCircle(b, a, t.x, t.y, w.shape.radius);
      for (const e of victims) hits.push(mkHit(a, e, w.damage, w.damageType, 0, w.element, true, {}, pc * 1000));
      n = victims.length;
    } else {
      const t = byId(b, imp.targetId);
      if (!t) continue; // Ziel tot → verpufft
      const k = w.hitsPerAttack ?? 1;
      for (let i = 0; i < k; i++) hits.push(mkHit(a, t, w.damage, w.damageType, 0, w.element, true, {}, pc * 1000));
      n = 1;
    }
    // Attackpuls zählt Angriffe, die mindestens ein Ziel treffen
    if (n > 0 && !imp.noPulse && w.pulse.kind === 'attack') addPulse(b, a, 1000, now);
  }
}

// ---------- Schaden (5.4) ----------

/** Aufheizen (Heliostat) in Promille; target null = unabhängig vom Ziel (Brennglas, Sonnenschlag). */
function heatPm(u: Unit, target: Unit | null, now: number): number {
  const p = u.def.type.passive;
  if (p.kind !== 'heatUp' || u.heatTargetId === null) return 0;
  if (target && !u.weapon.keepHeat && u.heatTargetId !== target.id) return 0;
  return Math.min(p.maxPm, p.perSecondPm * Math.trunc((now - u.heatStartMs) / 1000));
}

function heatMax(u: Unit): number {
  const p = u.def.type.passive;
  return p.kind === 'heatUp' ? p.maxPm : Infinity;
}

/** Lastverteilung (Molok): Verstärkung für Molok und seinen nächsten Verbündeten (≤ range), je Verhärtungs-Stapel. */
function loadSharingPm(b: Battle, a: Unit): number {
  let best = 0;
  for (const m of b.units) {
    const lp = m.def.arcPassive;
    const hp = m.def.type.passive;
    if (!m.alive || m.side !== a.side || lp.kind !== 'loadSharing' || hp.kind !== 'hardening' || m.hardeningPm <= 0) continue;
    let ok = m.id === a.id;
    if (!ok) {
      let near: Unit | null = null;
      let nearD = Infinity;
      for (const o of b.units) {
        if (!o.alive || o.side !== m.side || o.id === m.id) continue;
        const d = edgeDist(m, o);
        if (d < nearD || (d === nearD && near !== null && o.id < near.id)) {
          near = o;
          nearD = d;
        }
      }
      ok = near?.id === a.id && nearD <= lp.range;
    }
    if (ok) best = Math.max(best, Math.trunc((lp.maxBoostPm * m.hardeningPm) / hp.maxPm));
  }
  return best;
}

function damageBoostPm(b: Battle, h: Hit, now: number): number {
  let boost = h.boostPm;
  const a = h.attacker;
  const p = a.def.type.passive;
  if (p.kind === 'bloodrush') boost += Math.trunc((p.maxDamagePm * missingHpPm(a)) / 1000);
  boost += heatPm(a, h.target, now);
  if (h.fire > 0 && h.target.burnout) boost += BURNOUT_FIRE_BOOST_PM;
  // Warden-Bindung: Partner trifft Ziele, die den Warden angreifen (nur der stärkste wirkt)
  let bind = 0;
  for (const w of b.units) {
    const wp = w.def.type.passive;
    if (!w.alive || w.side !== a.side || wp.kind !== 'binding' || w.bindPartnerId !== a.id) continue;
    if (h.target.targetId === w.id) bind = Math.max(bind, scaledByPower(w, wp.boostPm));
  }
  boost += bind;
  if (h.damageType === 'kinetic') {
    boost += loadSharingPm(b, a);
    const ap = a.def.arcPassive;
    if (ap.kind === 'hedgeSniper') boost += hedgeStacks(a, now) * ap.kineticPm;
  }
  // Verwundbar: +10 % erlittener Schaden je Stapel, additiv zu den Verstärkungen
  if (h.target.vuln) boost += h.target.vuln.stacks * VULN_PM_PER_STACK;
  return boost;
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
    if (!best || p.sharePm > best.share) best = { wall: w, share: p.sharePm };
  }
  return best;
}

/** Wurzelnetz (Baobab): während seiner Fähigkeit gehen Normalangriffe auf Verbündete im Radius auf ihn. */
function rootNetFor(b: Battle, t: Unit, now: number): Unit | null {
  let best: Unit | null = null;
  for (const w of b.units) {
    const p = w.def.arcPassive;
    if (!w.alive || w.hp <= 0 || w.side !== t.side || w.id === t.id || p.kind !== 'rootNet' || !w.root || w.rootedUntilMs <= now) continue;
    if (dist(w.x, w.y, t.x, t.y) > p.radius + w.radius + t.radius) continue;
    if (!best || w.id < best.id) best = w;
  }
  return best;
}

function armorOf(u: Unit, now: number): number {
  if (u.brokenUntilMs > now) return 0; // Gebrochen: Rüstung 0, Rüstungs-Buffs wirken nicht
  return Math.max(0, u.stats.armor - (u.corrosion ? u.corrosion.stacks * CORROSION_PER_STACK : 0));
}

/** Wendet alle Treffer an (Momentaufnahme: Werte vom Schrittbeginn). Liefert Treffer je Ziel. */
function applyHits(b: Battle, now: number, hits: Hit[]): Map<number, number> {
  const taken = new Map<number, number>();
  const snap = new Map<number, Defense>();
  for (const u of b.units) {
    if (!u.alive) continue;
    snap.set(u.id, {
      armor: armorOf(u, now),
      shieldgate: Math.min(CAP_SHIELDGATE, buffSum(u, 'shieldgate')),
      dr: Math.min(CAP_DR_PM, u.hardeningPm + buffSum(u, 'damageReduction')),
    });
  }
  // Wurzelnetz: umgeleitete Normalangriffe treffen Baobab gegen seine Abwehr, als hätte man ihn direkt angegriffen
  for (const h of hits) {
    if (!h.isBasic) continue;
    const net = rootNetFor(b, h.target, now);
    if (net) {
      b.events.push({ t: 'redirect', ms: now, fromId: h.target.id, toId: net.id, amount: 0 });
      h.target = net;
    }
  }
  const boosts = hits.map((h) => damageBoostPm(b, h, now));
  hits.forEach((h, i) => {
    const t = h.target;
    const d = snap.get(t.id);
    if (!d || h.damage <= 0) return;
    const pow = powerOf(h.attacker);
    // 1. Rohschaden in Milli: Schaden × Power(‰) × (1 + Verstärkungen)
    const dm = h.attacker.dmgPm;
    let raw = Math.trunc((Math.trunc((h.damage * dm) / 1000) * pow * (1000 + boosts[i]! + h.perfectPm)) / 1000);
    let rawNp = Math.trunc((Math.trunc((h.damage * dm) / 1000) * pow * (1000 + boosts[i]!)) / 1000);
    if (b.damagePm !== 1000) {
      raw = Math.trunc((raw * b.damagePm) / 1000);
      rawNp = Math.trunc((rawNp * b.damagePm) / 1000);
    }
    h.rawNoPerfect = Math.max(0, rawNp);
    raw = Math.max(0, raw);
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
        touch(wall.wall, h.attacker, now, r.sd + r.hd);
        storeRoot(wall.wall, h.attacker, r.sd + r.hd);
        b.events.push({ t: 'redirect', ms: now, fromId: t.id, toId: wall.wall.id, amount: r.sd + r.hd });
      }
    }
    const { sd, hd } = dealRaw(t, raw, h.damageType, h.penetration, h.shieldbreaker, d);
    t.lastDamageMs = now;
    h.attacker.damageDealt += sd + hd;
    touch(t, h.attacker, now, sd + hd);
    storeRoot(t, h.attacker, sd + hd);
    taken.set(t.id, (taken.get(t.id) ?? 0) + 1);
    b.events.push({ t: 'hit', ms: now, attackerId: h.attacker.id, targetId: t.id, shield: sd, hp: hd, perfect: h.perfectPm > 0 });
  });
  return taken;
}

/** Wurzeln schlagen speichert erlittenen Schaden (gesamt und je Angreifer). */
function storeRoot(t: Unit, a: Unit | null, points: number): void {
  if (!t.root || points <= 0) return;
  t.root.stored += points * 1000;
  if (a && a.side !== t.side) t.root.byAttacker.set(a.id, (t.root.byAttacker.get(a.id) ?? 0) + points * 1000);
}

const isSuppressor = (u: Unit) => u.def.type.passive.kind === 'aftermath';

function applyVuln(t: Unit, a: Unit, n: number, now: number, untilMs = now + VULN_MS): void {
  const v = t.vuln ?? { stacks: 0, untilMs, supStacks: 0, supOwnerId: -1 };
  v.stacks = Math.min(VULN_MAX, v.stacks + n);
  v.untilMs = Math.max(v.untilMs, untilMs); // ein neuer Stapel erneuert alle
  if (isSuppressor(a)) {
    v.supStacks = Math.min(v.stacks, v.supStacks + n);
    v.supOwnerId = a.id;
  }
  t.vuln = v;
}

function applyRepairLock(t: Unit, a: Unit, ms: number, now: number): void {
  const until = now + ms;
  if (!t.repairLock || t.repairLock.untilMs < until) t.repairLock = { untilMs: until, ownerId: a.id };
}

function applyEmp(b: Battle, t: Unit, a: Unit, now: number, ms = EMP_MS, drain = true): void {
  if (drain) {
    // Abzug ist kein Schaden (kein Verwundbar, kein Überlauf, kein Kill), setzt aber die Regenerations-Verzögerung zurück
    const loss = Math.max(Math.trunc((t.maxSp * EMP_LOSS_PM) / 1000), EMP_LOSS_MIN) * 1000;
    t.sp = Math.max(0, t.sp - loss);
    t.lastDamageMs = now;
  }
  t.emp = { untilMs: now + ms, ownerId: a.id };
  void b;
}

function applyCorrosion(b: Battle, t: Unit, n: number, now: number): void {
  const c = t.corrosion ?? { stacks: 0, lastMs: now };
  c.stacks = Math.min(CORROSION_MAX, c.stacks + n);
  c.lastMs = now;
  t.corrosion = c;
  // Korrosion hat die Rüstung aufgebraucht → Gebrochen (verbraucht am Ende die Stapel)
  if (t.brokenUntilMs <= now && t.stats.armor - c.stacks * CORROSION_PER_STACK <= 0) {
    t.brokenUntilMs = now + BROKEN_MS;
    t.brokenFromCorrosion = true;
    b.events.push({ t: 'broken', ms: now, targetId: t.id });
  }
}

function addElectro(t: Unit, owner: Unit, amount: number, now: number): void {
  if (amount <= 0 || !t.alive) return;
  t.electroBuildup += amount;
  t.electroBuildupLastMs = now;
  while (t.electroBuildup >= 100) {
    t.electroBuildup -= 100;
    t.overloadStacks++;
    t.overloadUntilMs = now + OVERLOAD_STACK_MS;
    t.overloadOwnerId = owner.id;
  }
}

function applyHitEffects(b: Battle, now: number, hits: Hit[]): void {
  for (const h of hits) {
    const a = h.attacker;
    const t = h.target;
    // Combatpuls: eigener Treffer +x, erlittener Treffer +y
    const pa = a.weapon.pulse;
    if (pa.kind === 'combat') addPulse(b, a, pa.perHitDealt * 1000, now);
    if (t.hp <= 0) continue; // Effekte auf das tote Ziel lösen nicht aus
    const pt = t.weapon.pulse;
    if (pt.kind === 'combat') addPulse(b, t, pt.perHitTaken * 1000, now);
    const tp = t.def.type.passive;
    if (tp.kind === 'hardening') {
      t.hardeningPm = Math.min(tp.maxPm, t.hardeningPm + tp.perHitPm);
      t.hardeningLastHitMs = now;
    }
    let fire = h.fire;
    const ap = a.def.arcPassive;
    // Glutkern (Zenith): voll aufgeheizt → doppelte Feuer-Belastung
    if (fire > 0 && ap.kind === 'emberCore' && heatPm(a, t, now) >= heatMax(a)) fire = Math.trunc((fire * ap.multiplierPm) / 1000);
    if (fire > 0) {
      t.fireBuildup += fire;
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
    addElectro(t, a, h.electro, now);
    const fx = h.fx;
    if (fx.tauntMs) applyTaunt(t, a, fx.tauntMs, now);
    if (fx.vuln) applyVuln(t, a, fx.vuln, now);
    if (fx.repairLockMs) applyRepairLock(t, a, fx.repairLockMs, now);
    if (fx.emp) applyEmp(b, t, a, now);
    if (fx.hold) applyHold(a, t, now);
    if (fx.corrosion) applyCorrosion(b, t, fx.corrosion, now);
    if (fx.pulseTakePm) takePulse(t, fx.pulseTakePm);
    if (fx.leakage && h.rawNoPerfect) {
      // Leakage: 50 % des Rohschadens (mit Verstärkungen, ohne Volltreffer) in einen gemeinsamen Vorrat, Dauer zurück auf 3 s
      const add = Math.trunc((h.rawNoPerfect * LEAKAGE_SHARE_PM) / 1000);
      const l = t.leakage ?? { poolMilli: 0, untilMs: now, nextTickMs: now + LEAKAGE_TICK_MS, ownerId: a.id };
      l.poolMilli += add;
      l.untilMs = now + LEAKAGE_MS;
      l.ownerId = a.id;
      t.leakage = l;
    }
    if (fx.purge && t.buffs.length > 0) {
      // Buffs entfernen: alle zeitlich begrenzten Buffs; Auren, Passiven und Schild bleiben
      const count = t.buffs.length;
      t.buffs = [];
      b.events.push({ t: 'purge', ms: now, sourceId: a.id, targetId: t.id, count });
    }
  }
}

/**
 * Terra-Beben: 8 % des max. Lebens als Statusschaden direkt aufs Leben (am Schild vorbei), dazu
 * Erschütterung (bricht alles ab und stößt ½ Feld vom Auslöser weg); verbraucht Stapel und Belastung, danach 5 s immun.
 */
function quake(b: Battle, now: number, t: Unit, src: Unit): void {
  t.terraStacks = 0;
  t.terraBuildup = 0;
  t.quakeImmuneUntilMs = now + TERRA_IMMUNE_MS;
  statusDamage(b, now, t, Math.trunc((t.maxHp * 1000 * TERRA_QUAKE_PM) / 1000), src, 'quake', true);
  stagger(b, now, t);
  const d = dist(src.x, src.y, t.x, t.y);
  if (d > 0 && t.hp > 0) displace(b, t, Math.trunc(((t.x - src.x) * TERRA_PUSH) / d), Math.trunc(((t.y - src.y) * TERRA_PUSH) / d), now);
}

/** Erschütterung: bricht alles ab, was gerade läuft – Ausholen, Strahl, Fähigkeits-Animation, Sprung. */
function stagger(b: Battle, now: number, t: Unit): void {
  t.windup = null;
  t.channel = null;
  t.burst = null;
  t.attackProgress = 0;
  t.pounce = null;
  t.abilityPauseUntilMs = 0;
  if (t.abilityAnimUntilMs > now) t.abilityAnimUntilMs = now;
  b.events.push({ t: 'stagger', ms: now, targetId: t.id });
}

// ---------- Stati, Kernschmelze ----------

function statusDamage(b: Battle, now: number, t: Unit, amountMilli: number, src: Unit | null, kind: StatusDamageKind, pierce = false): void {
  let rest = b.damagePm === 1000 ? amountMilli : Math.trunc((amountMilli * b.damagePm) / 1000);
  if (t.vuln) rest = Math.trunc((rest * (1000 + t.vuln.stacks * VULN_PM_PER_STACK)) / 1000); // Verwundbar gilt für jeden Schaden
  const s = pierce ? 0 : Math.min(t.sp, rest);
  t.sp -= s;
  rest -= s;
  t.hp -= rest;
  t.lastDamageMs = now;
  const pts = Math.trunc((s + rest) / 1000);
  if (src) {
    src.statusDamageDealt += pts;
    src.damageDealt += pts;
    touch(t, src, now, pts);
  }
  storeRoot(t, null, pts);
  b.events.push({ t: 'status', ms: now, targetId: t.id, amount: pts, kind });
}

function phaseStatuses(b: Battle, now: number, _taken: Map<number, number>): void {
  for (const u of b.units) {
    if (!u.alive) continue;
    const p = u.def.type.passive;
    if (p.kind === 'hardening' && u.hardeningPm > 0 && now - u.hardeningLastHitMs >= p.decayMs) u.hardeningPm = 0;
    if (u.fireBuildup > 0 && now - u.fireBuildupLastMs >= BUILDUP_DECAY_DELAY_MS) u.fireBuildup = Math.max(0, u.fireBuildup - 10); // zerfällt zügig (PH)
    if (u.terraBuildup > 0 && now - u.terraBuildupLastMs >= BUILDUP_DECAY_DELAY_MS) u.terraBuildup = Math.max(0, u.terraBuildup - 10);
    if (u.electroBuildup > 0 && now - u.electroBuildupLastMs >= BUILDUP_DECAY_DELAY_MS) u.electroBuildup = Math.max(0, u.electroBuildup - 10);
    if (u.terraStacks > 0 && now >= u.terraStacksUntilMs) u.terraStacks = 0;
    if (u.overloadStacks > 0 && now >= u.overloadUntilMs) u.overloadStacks = 0;
    if (u.burnout) {
      while (u.burnout && u.burnout.nextTickMs <= now && u.burnout.nextTickMs <= u.burnout.untilMs) {
        statusDamage(b, now, u, BURNOUT_TICK_DAMAGE * 1000, b.units[u.burnout.ownerId] ?? null, 'burnout');
        u.burnout.nextTickMs += BURNOUT_TICK_MS;
      }
      if (u.burnout.untilMs <= now) u.burnout = null;
    }
    if (u.leakage) {
      const l = u.leakage;
      while (l.nextTickMs <= now && l.poolMilli > 0) {
        const left = Math.max(1, Math.trunc((l.untilMs - l.nextTickMs) / LEAKAGE_TICK_MS) + 1);
        const amount = Math.trunc(l.poolMilli / left);
        l.poolMilli -= amount;
        if (amount > 0) statusDamage(b, now, u, amount, b.units[l.ownerId] ?? null, 'leakage');
        l.nextTickMs += LEAKAGE_TICK_MS;
      }
      if (l.untilMs <= now || l.poolMilli <= 0) u.leakage = null;
    }
    // Korrosion: alle weg nach 4 s ohne neuen Stapel (nicht während Gebrochen); Gebrochen aus Korrosion verbraucht sie
    if (u.brokenFromCorrosion && u.brokenUntilMs <= now) {
      u.brokenFromCorrosion = false;
      u.corrosion = null;
    }
    if (u.corrosion && u.brokenUntilMs <= now && now - u.corrosion.lastMs >= CORROSION_DECAY_MS) u.corrosion = null;
    // Ablaufende Debuffs: Distelknospe, wenn sie Distolio gehören
    if (u.vuln && u.vuln.untilMs <= now) {
      if (u.vuln.supStacks > 0) spawnBud(b, u.vuln.supOwnerId, u.x, u.y, now);
      u.vuln = null;
    }
    if (u.emp && u.emp.untilMs <= now) {
      spawnBud(b, u.emp.ownerId, u.x, u.y, now);
      u.emp = null;
    }
    if (u.repairLock && u.repairLock.untilMs <= now) {
      spawnBud(b, u.repairLock.ownerId, u.x, u.y, now);
      u.repairLock = null;
    }
    if (now >= b.meltdownStartMs) {
      // PH-Kurve: 1 %/s ab Beginn, +0,2 %-Punkte je Sekunde
      const ratePm = 10 + 2 * Math.trunc((now - b.meltdownStartMs) / 1000);
      const vm = u.vuln ? 1000 + u.vuln.stacks * VULN_PM_PER_STACK : 1000;
      const hpLoss = Math.trunc((Math.trunc((u.maxHp * ratePm * TICK_MS) / 1000) * vm) / 1000);
      const spLoss = Math.trunc((Math.trunc((u.maxSp * ratePm * TICK_MS) / 1000) * vm) / 1000);
      u.sp = Math.max(0, u.sp - spLoss);
      u.hp -= hpLoss;
      u.lastDamageMs = now;
      if (hpLoss > 0) b.events.push({ t: 'status', ms: now, targetId: u.id, amount: Math.trunc(hpLoss / 1000), kind: 'meltdown' });
    }
  }
  // Overload: Kettenblitz verbraucht bis zu 5 Stapel; je Ziel höchstens ein Blitz pro Sekunde.
  // Die Ketten-Belastung legt erst nach allen Blitzen dieses Schritts an: Folge-Blitze starten im nächsten Schritt.
  const sources = b.units.filter((u) => u.alive && u.hp > 0 && u.overloadStacks > 0 && now >= u.overloadNextMs);
  const loads: { t: Unit; owner: Unit }[] = [];
  for (const src of sources) {
    const owner = b.units[src.overloadOwnerId];
    if (!owner) continue;
    const n = Math.min(OVERLOAD_MAX_CONSUME, src.overloadStacks);
    src.overloadStacks -= n;
    src.overloadNextMs = now + OVERLOAD_COOLDOWN_MS;
    const chain = chainFrom(b, owner.side, src, OVERLOAD_JUMPS, OVERLOAD_JUMP_RANGE, src);
    for (const e of chain) {
      if (!e.alive || e.hp <= 0) continue;
      statusDamage(b, now, e, Math.trunc((e.maxHp * 1000 * n * OVERLOAD_PM_PER_STACK) / 1000), owner, 'overload');
      if (e.id !== src.id) loads.push({ t: e, owner }); // außer beim ARC, von dem der Blitz ausgeht
    }
    b.events.push({ t: 'bolt', ms: now, ownerId: owner.id, targetIds: chain.map((e) => e.id) });
  }
  for (const l of loads) if (l.t.hp > 0) addElectro(l.t, l.owner, OVERLOAD_CHAIN_BUILDUP, now);
}

// ---------- Reparatur und Schild ----------

function phaseSupport(b: Battle, now: number): void {
  // Aussaat: Regeneration in der Fläche
  for (const z of b.zones) {
    while (z.nextTickMs <= now && z.nextTickMs <= z.untilMs) {
      const owner = b.units[z.ownerId]!;
      for (const al of b.units) {
        if (!al.alive || al.hp <= 0 || al.side !== z.side || dist(z.x, z.y, al.x, al.y) > z.radius + al.radius) continue;
        const done = repair(al, z.amount, now);
        owner.repairDone += done;
        if (done > 0) b.events.push({ t: 'repair', ms: now, sourceId: owner.id, targetId: al.id, amount: done });
      }
      z.nextTickMs += z.tickMs;
    }
  }
  b.zones = b.zones.filter((z) => z.untilMs > now);
  for (const u of b.units) {
    if (!u.alive || u.hp <= 0) continue;
    const ap = u.def.arcPassive;
    if (ap.kind === 'pulseCharge') {
      u.periodicTimerMs -= TICK_MS;
      if (u.periodicTimerMs <= 0) {
        u.periodicTimerMs += ap.intervalMs;
        chargePulses(b, u, now);
      }
    }
    // Schildregeneration (Overshield regeneriert nicht; EMP: keine Regeneration)
    const rec = u.stats.recovery;
    if (u.sp < u.maxSp * 1000 && !empActive(u, now) && now - u.lastDamageMs >= Math.trunc(REGEN_DELAY_CONST / rec)) {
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
    u.burst = null;
    b.events.push({ t: 'death', ms: now, unitId: u.id });
    seriesSpareParts(b, u, now);
    // Alle Angreifer, die im tödlichen Schritt trafen, bekommen den Kill
    const killers = new Set<number>();
    for (const h of hits) if (h.target.id === u.id) killers.add(h.attacker.id);
    for (const k of killers) b.units[k]!.kills++;
    // Kill-Beteiligung (5.5): letzte 3 s getroffen/Status angelegt oder ≥ 25 % max. Integrität Schaden; Killer immer
    const need = Math.trunc(((u.maxHp + u.maxSp) * ASSIST_SHARE_PM) / 1000);
    const ids = new Set<number>(killers);
    for (const [id, c] of u.contrib) if (now - c.lastMs <= ASSIST_WINDOW_MS || c.damage >= need) ids.add(id);
    for (const id of [...ids].sort((p, q) => p - q)) {
      const k = b.units[id]!;
      const amount = k.weapon.killAssistRepair;
      if (!k.alive || k.hp <= 0 || !amount) continue;
      const done = repair(k, scaledByPower(k, amount), now);
      k.repairDone += done;
      if (done > 0) b.events.push({ t: 'repair', ms: now, sourceId: k.id, targetId: k.id, amount: done });
    }
    aftermath(b, u, now);
  }
}

/**
 * Nachwirkung (Suppressor): Stirbt ein Gegner mit Debuffs von Suppressoren, springen alle diese Debuffs mit halber
 * Restdauer auf den nächsten Gegner (vom sterbenden Ziel aus). Distelknospe: Distolio-Debuffs hinterlassen eine Knospe.
 */
function aftermath(b: Battle, u: Unit, now: number): void {
  const jumps: { kind: 'lock' | 'emp' | 'vuln'; ownerId: number; untilMs: number; stacks: number }[] = [];
  if (u.repairLock && u.repairLock.untilMs > now && isSuppressor(b.units[u.repairLock.ownerId]!))
    jumps.push({ kind: 'lock', ownerId: u.repairLock.ownerId, untilMs: u.repairLock.untilMs, stacks: 0 });
  if (u.emp && u.emp.untilMs > now && isSuppressor(b.units[u.emp.ownerId]!)) jumps.push({ kind: 'emp', ownerId: u.emp.ownerId, untilMs: u.emp.untilMs, stacks: 0 });
  if (u.vuln && u.vuln.supStacks > 0 && u.vuln.untilMs > now) jumps.push({ kind: 'vuln', ownerId: u.vuln.supOwnerId, untilMs: u.vuln.untilMs, stacks: u.vuln.supStacks });
  if (jumps.length === 0) return;
  let next: Unit | null = null;
  let nextD = Infinity;
  for (const o of b.units) {
    if (!o.alive || o.hp <= 0 || o.side !== u.side || o.id === u.id) continue;
    const d = dist(u.x, u.y, o.x, o.y);
    if (d < nextD || (d === nextD && next !== null && o.id < next.id)) {
      next = o;
      nextD = d;
    }
  }
  for (const j of jumps) {
    const owner = b.units[j.ownerId]!;
    const p = owner.def.type.passive;
    spawnBud(b, j.ownerId, u.x, u.y, now);
    if (!next || p.kind !== 'aftermath') continue;
    const ms = Math.trunc(((j.untilMs - now) * p.remainingPm) / 1000);
    if (ms <= 0) continue;
    if (j.kind === 'lock') applyRepairLock(next, owner, ms, now);
    else if (j.kind === 'emp') applyEmp(b, next, owner, now, ms, false);
    else applyVuln(next, owner, j.stacks, now, now + ms);
    touch(next, owner, now);
    b.events.push({ t: 'jump', ms: now, fromId: u.id, toId: next.id, ownerId: owner.id });
  }
}
