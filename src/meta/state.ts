// Spielstand (Meta-Game, game-design 3.2 und 10): rein, serialisierbar, ohne DOM.
// Gespeichert wird im Browser (kein Backend, tech-and-style 5).
import type { Faction } from '../sim/defs';
import { Rng } from '../sim/rng';
import { colsFromCenter, rowCells } from '../sim/arena';
import { arcById } from '../data/index';
import { exemplarKey } from './exemplar';
import { initialCatchState, REBOND_COOLDOWN_FIGHTS, type CatchState } from './catch';

export type ResourceKey = 'scrap' | 'ore' | 'parts' | 'crystals' | 'cores';
export const RESOURCE_KEYS: ResourceKey[] = ['scrap', 'ore', 'parts', 'crystals', 'cores'];
export const RESOURCE_NAMES: Record<ResourceKey, string> = {
  scrap: 'Schrott',
  ore: 'Erz',
  parts: 'Bauteile',
  crystals: 'Lichtkristalle',
  // Energiekern (14.12.2026): Ressource aus der Kern-Herausforderung; verbraucht erst ab Akt 2 (Upgrade-System)
  cores: 'Energiekerne',
};
/** Fraktionsressource je Fraktion (Platzhalter, game-design 10). */
export const FACTION_RESOURCE: Record<Faction, ResourceKey> = { factory10: 'parts', solaris: 'crystals' };

export type Resources = Record<ResourceKey, number>;
export type CacheTier = 'normal' | 'large' | 'deluxe';

/** Gebauter ARC (3.2): jeden ARC besitzt man nur einmal. */
export interface OwnedArc {
  uid: number;
  arcId: string;
  /** Fraktion des Exemplars, nur wenn sie von der des ARCs abweicht (z. B. Molok in Solaris-Optik, 14.12.2026). */
  faction?: Faction;
  // Keine Waffenwahl mehr: jeder ARC trägt fest seine Waffe (Waffenwahl 13.12.2026).
}
export interface LootCache {
  uid: number;
  faction: Faction;
  tier: CacheTier;
}
export interface FormationSlot {
  uid: number;
  col: number;
  row: number;
}
export interface Squad {
  name: string;
  /** Aufstellung der ARCs (uid → Hexfeld). Reihenfolge = Squad. */
  formation: FormationSlot[];
}
export interface ArealProgress {
  /** Erkundung (neuer Durchgang = neues Terrain). */
  run: number;
  cleared: string[];
  collected: string[];
  /**
   * Areal befreit: der erste Energiekern wurde geholt (14.12.2026). Öffnet das nächste Areal der Kette.
   * Story-Areale geben danach statt des Energiekerns einen großen Loot-Cache, Explorationen jedes Mal einen Energiekern.
   */
  freed?: boolean;
  /** Leitungs-Rätsel (15.12.2026): entschlüsselte Caches dieses Durchgangs (der Traktorstrahl darf sie holen). */
  opened?: string[];
  /** Verschlüsselte Caches, deren Rätsel in diesem Durchgang gescheitert ist (bleiben zu). */
  sealed?: string[];
  /**
   * Frachter (Tutorial, 15.12.2026): übernommene ARCs je Station (Rolle → arcId). Optionales Feld, daher keine neue
   * Spielstand-Version. Die Tutorial-Kämpfe nutzen diese ARCs, nicht das Aufgebot.
   */
  picks?: Partial<Record<'frontliner' | 'support' | 'dps', string>>;
  /** Frachter: schon gezeigte Durchsagen (IDs aus src/data/freighter-script.ts), jede nur einmal je Durchgang. */
  seen?: string[];
  /** Kern-Rätsel: Zahl der gescheiterten Versuche in diesem Durchgang (jeder Versuch ist ein neues Rätsel). */
  conduitTries?: number;
}

/**
 * Einsatz [ENTWURF]: ein Flug in ein Areal. Das Leben der ARCs bleibt zwischen den Kämpfen beschädigt
 * (der Schild lädt sich voll auf); ausgefallene ARCs fehlen bis zur Rückkehr. Repariert wird erst im Hangar.
 */
export interface Mission {
  arealId: string;
  /** Leben je ARC (uid) in Promille; fehlt = voll. */
  hp: Record<number, number>;
  /** Ausgefallene ARCs (uid). */
  down: number[];
  /** Position des Schiffs im Terrain (Welt-Einheiten). */
  ship: { x: number; z: number } | null;
  /**
   * Reparatur-Naniten (13.12.2026): Vorrat an Integrität für den ganzen Einsatz; reparieren nach jedem Kampf
   * automatisch verletzte ARCs, bis der Vorrat leer ist. Fehlt in älteren Ständen → beim ersten Zugriff voll.
   */
  nanites?: number;
  nanitesMax?: number;
}

export interface GameState {
  version: 6;
  /** Grund-Seed des Spielstands; jeder Meta-Zufall nutzt seed + nonce. */
  seed: number;
  nonce: number;
  nextUid: number;
  arcs: OwnedArc[];
  /** Baupläne noch nicht gebauter ARCs (arcId, je ARC höchstens einer). */
  blueprints: string[];
  resources: Resources;
  caches: LootCache[];
  squads: Squad[];
  activeSquad: number;
  /** Hangar-Plätze = Einsatz-Aufgebot (so viele ARCs fliegen mit, 4.2). Fest HANGAR (14.12.2026). */
  hangar: number;
  /** Laufender Einsatz oder null (im Hangar). */
  mission: Mission | null;
  catch: CatchState;
  fights: number;
  /** Freigeschaltete Areale je Fraktion (Anzahl, ab dem ersten). */
  unlocked: Partial<Record<Faction, number>>;
  areals: Record<string, ArealProgress>;
  storyRead: number;
  /** Name, den sich der Monarc im Tutorial gibt (Frachter, 15.12.2026). Optional, Spielstand bleibt v6. */
  nickname?: string;
  /**
   * Story-Stand (Index in ACT1_STORY, src/meta/act.ts; Tutorial Schritt 7, 15.12.2026). Fehlt in älteren Ständen =
   * Außenposten erreicht (freier Flug wie bisher). Ein neues Spiel mit Tutorial beginnt bei 0 (Frachter).
   */
  story?: number;
  /** Gesamte Spielzeit in Millisekunden (Startbildschirm, 15.12.2026). Optional, Spielstand bleibt v6. */
  playMs?: number;
  /** Frachter (Tutorial) durchgespielt: der Frachter ist einmalig (danach Absturzstelle). Optional, Spielstand bleibt v6. */
  tutorialDone?: boolean;
}

export const START_ARCS: string[] = ['f10-molok', 'f10-kingx', 'f10-kaliber', 'f10-hysterio', 'f10-trombus'];
/**
 * Hangar-Plätze: fest 5, wachsen nicht mehr (Nutzer 14.12.2026; bisher +1 je befreitem Kern bis 10).
 * Das Schiff wird stattdessen je Akt mit einem Modul der Fraktion aufgerüstet (ab Akt 2, docs/ideen.md).
 */
export const HANGAR = 5;
export const SQUAD_SLOTS = 3;

/**
 * Neuer Spielstand. Mit tutorial (Standard im Spiel, 15.12.2026): Hangar leer, Story-Stand Frachter; die Start-ARCs
 * sind die drei im Frachter übernommenen (finishFreighter). Ohne tutorial: Testaufstellung START_ARCS im freien Flug
 * nach dem Außenposten (Tests, „Neues Spiel ohne Tutorial“ in den Einstellungen).
 */
export function newGame(seed: number, opts: { tutorial?: boolean } = {}): GameState {
  const s: GameState = {
    version: 6,
    seed: seed >>> 0,
    nonce: 0,
    nextUid: 1,
    arcs: [],
    blueprints: [],
    resources: { scrap: 0, ore: 0, parts: 0, crystals: 0, cores: 0 },
    caches: [],
    squads: [],
    activeSquad: 0,
    hangar: HANGAR,
    mission: null,
    catch: initialCatchState(),
    fights: 0,
    unlocked: { solaris: 1 },
    areals: {},
    storyRead: 0,
  };
  if (opts.tutorial) {
    s.story = 0;
    for (let i = 0; i < SQUAD_SLOTS; i++) s.squads.push({ name: `Squad ${String.fromCharCode(65 + i)}`, formation: [] });
    return s;
  }
  for (const arcId of START_ARCS) s.arcs.push({ uid: s.nextUid++, arcId });
  const uids = s.arcs.map((a) => a.uid);
  for (let i = 0; i < SQUAD_SLOTS; i++) s.squads.push({ name: `Squad ${String.fromCharCode(65 + i)}`, formation: autoSlots(s, uids) });
  return s;
}

/** Zufall für Meta-Ereignisse: deterministisch je Spielstand und Ereignis. */
export function metaRng(s: GameState): Rng {
  return new Rng((s.seed ^ Math.imul(++s.nonce, 0x9e3779b1)) >>> 0);
}

export function newUid(s: GameState): number {
  return s.nextUid++;
}

export const ownedArc = (s: GameState, uid: number): OwnedArc | undefined => s.arcs.find((a) => a.uid === uid);

/** Exemplar schon gebaut? (jedes Exemplar nur einmal, 3.2; Schlüssel aus exemplarKey). */
export const isBuilt = (s: GameState, key: string): boolean => s.arcs.some((a) => exemplarKey(a.arcId, a.faction) === key);
/** Fraktion eines eigenen ARCs (Exemplar). */
export const arcFaction = (a: OwnedArc): Faction => a.faction ?? arcById(a.arcId).faction;

/** Automatische Aufstellung (3.3) für eine Liste eigener ARCs. */
export function autoSlots(s: GameState, uids: number[]): FormationSlot[] {
  const rowOf = { frontliner: 0, support: 1, specialist: 1, dps: 2 } as const;
  const used = new Set<string>();
  const out: FormationSlot[] = [];
  for (const uid of uids) {
    const a = ownedArc(s, uid);
    if (!a) continue;
    let row: number = rowOf[arcById(a.arcId).type.arcClass];
    for (let t = 0; t < 3; t++, row = (row + 1) % 3) {
      const col = colsFromCenter(row).find((c) => !used.has(`${c},${row}`));
      if (col !== undefined) {
        used.add(`${col},${row}`);
        out.push({ uid, col, row });
        break;
      }
    }
  }
  return out;
}

/** Ein freies Hexfeld im eigenen Aufstellungsbereich. */
export function freeCell(formation: FormationSlot[]): { col: number; row: number } | null {
  for (const row of [0, 1, 2]) {
    for (const col of colsFromCenter(row)) {
      if (!formation.some((f) => f.col === col && f.row === row)) return { col, row };
    }
  }
  return null;
}

/** ARC zum Squad hinzufügen oder entfernen. Jeder ARC (Typ × Fraktion) höchstens einmal im Squad (7.3). */
export function toggleSquadMember(s: GameState, squad: Squad, uid: number): string | null {
  const i = squad.formation.findIndex((f) => f.uid === uid);
  if (i >= 0) {
    squad.formation.splice(i, 1);
    return null;
  }
  const a = ownedArc(s, uid);
  if (!a) return 'Unbekannter ARC';
  if (squad.formation.length >= s.hangar) return `Hangar voll (${s.hangar} Plätze)`;
  // Jedes Exemplar nur einmal; von jeder Fraktion darf ein Exemplar desselben ARCs mit (7.3)
  if (squad.formation.some((f) => { const o = ownedArc(s, f.uid); return o?.arcId === a.arcId && arcFaction(o) === arcFaction(a); })) return 'Dieser ARC ist schon im Squad';
  const cell = freeCell(squad.formation);
  if (!cell) return 'Kein freies Feld';
  squad.formation.push({ uid, ...cell });
  return null;
}

// ---------- Speichern ----------

export const SAVE_KEY = 'arc-autobattler-save-v1';

export function serialize(s: GameState): string {
  return JSON.stringify(s);
}

/** Aktuelle Version des Spielstand-Formats. Bei jeder Änderung am Format: erhöhen und eine Migration ergänzen. */
export const SAVE_VERSION = 6;

/**
 * Migrationen: MIGRATIONS[v] macht aus einem Stand der Version v einen der Version v + 1.
 * Beispiel: `2: (s) => ({ ...s, version: 3, storySeen: [] })`.
 */
export const MIGRATIONS: Record<number, (s: any) => any> = {
  // 7.12.2026: Aufstellung 5/4/5 statt 7/6/7 Felder. Spalten rücken eine nach innen; was dann
  // außerhalb liegt oder doppelt belegt wäre, kommt auf das nächste freie Feld.
  1: (s) => {
    for (const sq of s.squads ?? []) {
      const old: { uid: number; col: number; row: number }[] = sq.formation ?? [];
      const out: { uid: number; col: number; row: number }[] = [];
      const taken = (col: number, row: number) => out.some((f) => f.col === col && f.row === row);
      const rest: typeof old = [];
      for (const f of old) {
        const col = f.col - 1;
        if (col >= 0 && col < rowCells(f.row) && !taken(col, f.row)) out.push({ ...f, col });
        else rest.push(f);
      }
      for (const f of rest) {
        const cell = freeCell(out);
        if (cell) out.push({ ...f, ...cell });
      }
      sq.formation = out;
    }
    return { ...s, version: 2 };
  },
  // 12.12.2026: Battleframes, Wracks und Mehrfachbesitz verworfen (3.2). Je ARC bleibt der erste
  // Eintrag (gewählte Waffe: Signatur); Doppelte verlassen Squads und Einsatz. Wracks und Baupläne
  // noch nicht gebauter ARCs werden zu Bauplänen, alle anderen verfallen.
  2: (s) => {
    if (!Array.isArray(s.arcs)) throw new Error('Spielstand ohne ARCs');
    const arcs: { uid: number; arcId: string }[] = s.arcs;
    const keep = new Map<string, number>();
    for (const a of arcs) if (!keep.has(a.arcId)) keep.set(a.arcId, a.uid);
    const kept = new Set(keep.values());
    const out = { ...s, version: 3 };
    out.arcs = arcs.filter((a) => kept.has(a.uid)).map((a) => ({ uid: a.uid, arcId: a.arcId, weapon: 'signature', variantUnlocked: false })); // Stand v3; v5 entfernt die Felder wieder
    for (const sq of out.squads ?? []) sq.formation = (sq.formation ?? []).filter((f: { uid: number }) => kept.has(f.uid));
    if (out.mission) {
      const hp: Record<number, number> = {};
      for (const [k, v] of Object.entries(out.mission.hp ?? {})) if (kept.has(Number(k))) hp[Number(k)] = v as number;
      out.mission = { ...out.mission, hp, down: (out.mission.down ?? []).filter((u: number) => kept.has(u)) };
    }
    const bps = new Set<string>();
    for (const w of s.wrecks ?? []) bps.add(w.arcId);
    for (const k of Object.keys(s.blueprints ?? {})) bps.add(k.split(':')[0]!);
    out.blueprints = [...bps].filter((id) => !keep.has(id));
    delete out.wrecks;
    return out;
  },
  // 13.12.2026: Areale sind runde Inseln (game-design 3.1). Besiegte Rudel und eingesammelte Funde
  // gehören zum alten Rechteck-Gelände und werden zurückgesetzt; befreite Kerne und Durchläufe bleiben.
  // Ein laufender Einsatz bleibt (Leben, Ausfälle), das Schiff startet wieder am Einstieg.
  3: (s) => {
    const areals: Record<string, any> = {};
    for (const [id, p] of Object.entries<any>(s.areals ?? {})) areals[id] = { ...p, cleared: [], collected: [] };
    return { ...s, version: 4, areals, mission: s.mission ? { ...s.mission, ship: null } : null };
  },
  // 13.12.2026: eine feste Waffe je ARC (docs/waffenwahl.md). Waffenwahl und freigeschaltete Varianten entfallen.
  4: (s) => ({ ...s, version: 5, arcs: (s.arcs ?? []).map((a: any) => ({ uid: a.uid, arcId: a.arcId })) }),
  // 14.12.2026: Energiekern als Ressource (Bestand 0; befreite Areale bleiben befreit, Kerne gibt es nicht nachträglich).
  // Hangar fest 5 Plätze: Squads mit mehr ARCs behalten die ersten fünf.
  5: (s) => ({
    ...s,
    version: 6,
    resources: { ...s.resources, cores: 0 },
    hangar: 5,
    squads: (s.squads ?? []).map((sq: any) => ({ ...sq, formation: (sq.formation ?? []).slice(0, 5) })),
  }),
};

export type LoadResult =
  | { ok: true; state: GameState; migratedFrom: number | null }
  | { ok: false; reason: 'unreadable' | 'newer' };

/** Liest einen Spielstand und bringt ihn auf die aktuelle Version. Überschreibt nie etwas. */
export function loadSave(json: string, migrations = MIGRATIONS, target = SAVE_VERSION): LoadResult {
  let s: any;
  try {
    s = JSON.parse(json);
  } catch {
    return { ok: false, reason: 'unreadable' };
  }
  if (!s || typeof s !== 'object' || !Number.isInteger(s.version) || s.version < 1) return { ok: false, reason: 'unreadable' };
  if (s.version > target) return { ok: false, reason: 'newer' };
  const from = s.version as number;
  try {
    while (s.version < target) {
      const m = migrations[s.version];
      if (!m) return { ok: false, reason: 'unreadable' };
      s = m(s);
    }
  } catch {
    return { ok: false, reason: 'unreadable' };
  }
  if (!Array.isArray(s.arcs)) return { ok: false, reason: 'unreadable' };
  s.mission ??= null; // ältere Stände der Version 1
  if (s.mission && !('ship' in s.mission)) s.mission = null;
  // Kapsel-Fang (13.12.2026): keine Fangchance mehr, Abklingzeit höchstens 7 Kämpfe
  s.catch = { rebondCooldown: Math.max(0, Math.min(REBOND_COOLDOWN_FIGHTS, Number(s.catch?.rebondCooldown) || 0)) };
  return { ok: true, state: s as GameState, migratedFrom: from === target ? null : from };
}

export function deserialize(json: string): GameState | null {
  const r = loadSave(json);
  return r.ok ? r.state : null;
}
