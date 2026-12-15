// Welt des MVP: Sternkarte, Fraktionen, Areale und prozedurale Terrains (game-design 3.1, 10).
// Rein und deterministisch (Seed). Positionen im Terrain in Welt-Einheiten (keine Simulation).
import type { DroneKind, Faction } from '../sim/defs';
import { Rng } from '../sim/rng';
import { droneCore, droneExtras } from '../data/drones';
import { ALL_ARCS } from '../data/index';
import type { GameState } from './state';
import { ENCOUNTERS, encounterPool, type EncounterTable, type EncounterWhere, type NearKind } from '../data/encounters';
import { shipFleet, type EnemyShip } from './ship-fight';
import { LOCKED_CACHE_PM } from './conduit';
import { islandBlocked, planIsland, type IslandLayoutKey, type IslandPlan, type SectionKey } from './island';
import { securityKinds } from './freighter-fight';
import { deckBlocked, planFreighter, unchosenOf, FREIGHTER_CORE_LINE, FREIGHTER_FIGHTS, FREIGHTER_FINDS, FREIGHTER_STATIONS, type DeckPlan, type FreighterPicks, type StationRole } from './freighter';

export interface FactionInfo {
  id: Faction;
  name: string;
  /** Lage auf der Sternkarte (0..1). */
  x: number;
  y: number;
  playable: boolean;
  note: string;
}

export const FACTIONS: FactionInfo[] = [
  { id: 'factory10', name: 'Factory 10', x: 0.3, y: 0.72, playable: false, note: 'Heimat deiner ARCs. Areale folgen nach dem MVP.' },
  { id: 'solaris', name: 'Solaris', x: 0.68, y: 0.3, playable: true, note: 'Wilde Solaris-Rudel streifen durch die Areale.' },
];

export type TerrainKind = 'meadow' | 'grove' | 'dunes' | 'deck';

/**
 * Zonen eines Areals [ENTWURF]: Rand → Mitte → Tiefe → Kern. Je tiefer, desto frischer die Rudel
 * (weniger Verschleiß), desto größer und desto mehr Beute. Bergkämme trennen die Zonen.
 */
export type Zone = 0 | 1 | 2 | 3;
export const ZONE_NAMES = ['Rand', 'Mitte', 'Tiefe', 'Kern'] as const;
/** Beute-Faktor je Zone (Promille, PH). */
export const ZONE_LOOT_PM = [1000, 1500, 2000, 3000] as const;

export interface ArealDef {
  id: string;
  faction: Faction;
  name: string;
  terrain: TerrainKind;
  /**
   * Insel-Bauplan: Abschnitte und Kern-Typ (game-design 3.1, 11.12.2026); 'frachter' = festes Deck des Tutorials
   * (lineares Story-Areal, src/meta/freighter.ts).
   */
  layout: IslandLayoutKey | 'frachter';
  /**
   * Freischaltung: 'chain' = nach dem Kern des vorherigen Areals derselben Fraktion,
   * 'outpost' = sobald die Story den Außenposten erreicht hat (Exploration Absturzstelle, story.md 7b),
   * 'story' = über den Story-Knoten der Akt-Karte (Story-Areale).
   */
  unlock: 'chain' | 'outpost' | 'story';
  /**
   * Art des Areals (story.md 7b; Energiekern 14.12.2026): 'exploration' = bei jedem Durchgang ein Energiekern;
   * 'story' = nur beim ersten Mal ein Energiekern, danach am Kern ein großer Loot-Cache.
   * Alle Areale im Spiel sind bisher Explorationen; Story-Areale gibt es noch nicht.
   */
  kind: 'story' | 'exploration';
  /** Welche ARCs wo vorkommen (3.1): Grundgewichte und Ortsregeln, gepflegt in src/data/encounters.ts. */
  encounters: EncounterTable;
  /**
   * Rudel = 1 ARC + Drohnen (13.12.2026). Je Zone (Rand, Mitte, Tiefe, Kern): Zahl der Drohnen [min, max]
   * und Chance (‰) auf einen zweiten ARC (2-ARC-Rudel eher später im Spiel bzw. tief im Ring). PH.
   */
  pack: { drones: [[number, number], [number, number], [number, number], [number, number]]; twoArcPm: [number, number, number, number] };
  /**
   * Verschleiß wilder ARCs je Zone in % (Rand, Mitte, Tiefe, Kern): −x % maximale Integrität und Schaden.
   * Nutzer 13.12.2026: höchstens 30 %, am Kern mindestens 5 %. Zwischenstufen PH.
   */
  wear: [number, number, number, number];
  /**
   * Fremde Exemplare (14.12.2026, Nutzer): mit dieser Chance je Zone (‰; Rand, Mitte, Tiefe, Kern) ist der erste ARC
   * eines Rudels ein ARC der Fraktion `from` in der Optik der Areal-Fraktion (mit deren Trait). PH.
   */
  foreign?: { from: Faction; chancePm: [number, number, number, number] };
  /**
   * Kern-Herausforderung statt des Kern-Rudels (Akt 1): 'waves' = Wellenrudel (14.12.2026, src/meta/wave-fight.ts),
   * 'ship' = Schiffskampf gegen den Harpunier (14.12.2026, src/meta/ship-fight.ts),
   * 'conduit' = Leitungs-Rätsel im Sechseck an der Konsole vor dem Kernstück (15.12.2026, src/meta/conduit.ts).
   */
  coreChallenge?: 'waves' | 'ship' | 'conduit';
  /** Patrouillen: so viele Piratenschiffe (Schrottkutter) kreuzen in der Tiefe (Schiffskampf, 14.12.2026, PH). */
  patrols?: number;
}

/** Höchstens so viele ARCs je Seite in einem Kampf [ENTWURF: 5, Schiffskampf]. */
export const FIGHT_MAX = 5;
/** Rudelkampf: höchstens so viele eigene ARCs (13.12.2026: 3 gegen Rudel). */
export const PACK_SQUAD = 3;
/** Verschleiß je Zone (PH, Nutzer 13.12.2026: max. 30 %, Kern min. 5 %). */
const WEAR: ArealDef['wear'] = [30, 20, 10, 5];
/** Standard-Rudelprofil (PH): Rand 3, Mitte 3–4, Tiefe 4–5, Kern 5 Drohnen. */
const PACK_DRONES: ArealDef['pack']['drones'] = [[3, 3], [3, 4], [4, 5], [5, 5]];

/** Solaris-Areale: selten F10-ARCs in Solaris-Optik, tiefer häufiger (Rand 3 %, Mitte 6 %, Tiefe 10 %, Kern 15 %; PH). */
const SOLARIS_F10: ArealDef['foreign'] = { from: 'factory10', chancePm: [30, 60, 100, 150] };

export const AREALS: ArealDef[] = [
  {
    id: 'sol-1',
    faction: 'solaris',
    name: 'Lichtung',
    terrain: 'meadow',
    layout: 'lichtung',
    unlock: 'chain',
    kind: 'exploration',
    coreChallenge: 'conduit',
    encounters: ENCOUNTERS['sol-1']!,
    pack: { drones: PACK_DRONES, twoArcPm: [0, 0, 0, 0] },
    wear: WEAR,
    foreign: SOLARIS_F10,
  },
  {
    id: 'sol-2',
    faction: 'solaris',
    name: 'Wurzelhain',
    terrain: 'grove',
    layout: 'wurzelhain',
    unlock: 'chain',
    kind: 'exploration',
    encounters: ENCOUNTERS['sol-2']!,
    pack: { drones: PACK_DRONES, twoArcPm: [0, 0, 0, 500] },
    wear: WEAR,
    foreign: SOLARIS_F10,
    patrols: 1,
  },
  {
    id: 'sol-3',
    faction: 'solaris',
    name: 'Sonnenfeld',
    terrain: 'dunes',
    layout: 'sonnenfeld',
    unlock: 'chain',
    kind: 'exploration',
    encounters: ENCOUNTERS['sol-3']!,
    pack: { drones: PACK_DRONES, twoArcPm: [0, 0, 200, 1000] },
    wear: WEAR,
    foreign: SOLARIS_F10,
    patrols: 1,
    // Am Kernstück liegt der Harpunier: Schiffskampf als Kern-Herausforderung (14.12.2026)
    coreChallenge: 'ship',
  },
  {
    // Exploration Absturzstelle (story.md 7b): F10-ARCs des Frachters, fangbar ab dem Außenposten.
    // Fraktion Factory 10: Beute und Caches wie bei F10. Größen, Verschleiß und Kern [PH, 13.12.2026].
    id: 'f10-crash',
    faction: 'factory10',
    name: 'Absturzstelle',
    terrain: 'meadow',
    layout: 'absturzstelle',
    unlock: 'outpost',
    kind: 'exploration',
    encounters: ENCOUNTERS['f10-crash']!,
    pack: { drones: PACK_DRONES, twoArcPm: [0, 0, 0, 0] },
    wear: WEAR,
    // Am Frachterwrack kommt das Kern-Rudel in drei Wellen (14.12.2026)
    coreChallenge: 'waves',
  },
];

/**
 * Frachter (Tutorial, story.md Akt 1 Schritt 1): lineares Story-Areal, nur einmal spielbar, kein Energiekern (F1).
 * Bewusst nicht in AREALS (das sind die Insel-Areale der Akt-Karte). Rudel-Werte ungenutzt (Kämpfe fest, freighter.ts).
 */
export const FREIGHTER: ArealDef = {
  id: 'freighter',
  faction: 'factory10',
  name: 'Frachter',
  terrain: 'deck',
  layout: 'frachter',
  unlock: 'story',
  kind: 'story',
  encounters: { base: { 'f10-kaliber': 1 }, rules: [] },
  pack: { drones: [[2, 2], [2, 2], [2, 2], [2, 2]], twoArcPm: [0, 0, 0, 0] },
  wear: [0, 0, 0, 0],
};

/** Story-Areale (bisher nur der Frachter). */
export const STORY_AREALS: ArealDef[] = [FREIGHTER];

/** Rudel eines Areals für die Anzeige: ARCs (1 oder 2) und Drohnen (kleinste, größte Zahl). */
export function packSizeInfo(def: ArealDef): { arcsMax: number; dronesMin: number; dronesMax: number } {
  const d = def.pack.drones;
  return {
    arcsMax: def.pack.twoArcPm.some((x) => x > 0) ? 2 : 1,
    dronesMin: Math.min(...d.map((x) => x[0])),
    dronesMax: Math.max(...d.map((x) => x[1])),
  };
}

export const arealsOf = (f: Faction): ArealDef[] => AREALS.filter((a) => a.faction === f);

/** Areale sind runde Inseln (Radius ISLAND_RAD um (0, 0)), siehe src/meta/island.ts. */
export { ISLAND_RAD } from './island';

/** ARC eines wilden Rudels (trägt seine feste Waffe). */
export interface PackMember {
  arcId: string;
  /** Fraktion des Exemplars, wenn sie von der des ARCs abweicht (F10-ARC in Solaris-Optik, 14.12.2026). */
  faction?: Faction;
}
/** Drohne eines Rudels; lead = Index des ARCs in members, den sie begleitet (ihre Werte: 35 % von ihm). */
export interface PackDrone {
  kind: DroneKind;
  lead: number;
}
/** Aufstellung eines Rudels in der Arena (13.12.2026): quer übers Feld, zusammen in einer Ecke, rundherum. */
export type PackFormation = 'spread' | 'corner' | 'surround';
export const PACK_FORMATIONS: readonly PackFormation[] = ['spread', 'corner', 'surround'];
interface NodeBase {
  id: string;
  x: number;
  z: number;
  zone: Zone;
  /** Liegt auf einem freien Platz (3.1): im Slice ein normaler Fund, später Events, Rätsel usw. */
  slot?: boolean;
}
/**
 * Rolle eines Rudels [ENTWURF]: guard = hält einen Pass oder eine Engstelle (versperrt den Weg),
 * roam = streift im offenen Gelände umher (optional), core = Kern-Rudel.
 */
export type PackRole = 'guard' | 'roam' | 'core';
export type TerrainNode = NodeBase &
  (
    | {
        kind: 'pack';
        members: PackMember[];
        drones: PackDrone[];
        formation: PackFormation;
        /** Verschleiß der ARCs in % (Drohnen haben keinen) */ wear: number;
        /** Kern-Rudel (Alpha) */ alpha: boolean;
        role: PackRole;
        /**
         * Security-Sperre des Frachters (Tutorial): members bleibt leer, die Drohnen begleiten keinen ARC
         * (Werte eines gedachten F10-Durchschnitts-ARCs). 'dps' = Drohne nach dem gewählten DPS.
         */
        security?: ('guard' | 'repair' | 'dps')[];
        /** Bodenkampf im Frachter: ARC = der nicht gewählte ARC dieser Rolle (bis zur Wahl Platzhalter in members). */
        unchosen?: StationRole;
        /** Frachter: hinter einer geschlossenen Schranke (sieht das Schiff nicht, nicht anfliegbar). */
        gated?: boolean;
        /** Blickrichtung (Bogenmaß um die Hochachse; 0 = zum Landeplatz). */
        heading: number;
        /**
         * Gegnerisches Mutterschiff statt eines Rudels (Schiffskampf, 14.12.2026): members = seine 5 ARCs, keine Drohnen.
         * Kommt wie ein Rudel näher; vor dem Kampf fragt das Spiel „Kampf“ oder „Abdrehen“.
         */
        ship?: EnemyShip;
      }
    | { kind: 'scrap'; amount: number }
    | { kind: 'ore'; amount: number }
    | {
        kind: 'cache';
        tier: 'normal' | 'large';
        /** Verschlüsselter Cache (15.12.2026): erst nach einem Quadrat-Leitungs-Rätsel; gescheitert = für den Durchgang zu. */
        locked?: boolean;
      }
    /**
     * Konsole des Kern-Rätsels (Leitungs-Rätsel im Sechseck, 15.12.2026): steht anstelle des Kern-Rudels vor dem
     * Kernstück. Schiff fliegt hin, das Rätsel öffnet sich; gelöst = Kern-Herausforderung geschafft.
     */
    | { kind: 'conduit' }
    /**
     * Energiekern (14.12.2026): schwebt sichtbar über dem Kernstück. Erst nach der Kern-Herausforderung
     * (Kern-Rudel bzw. Wellenrudel besiegt) holt ihn der Traktorstrahl.
     */
    | { kind: 'energyCore' }
    /**
     * Kernleitung im Kernsektor des Frachters (Tutorial Schritt 7): Verteiler an der Leitung zum Reaktor. Nach Saboto
     * und der letzten Durchsage fliegt das Schiff hin, die ARCs kappen sie → Absturz.
     */
    | { kind: 'coreLine' }
    /** Übernahme-Station im Frachter (Tutorial): zwei Kapseln mit je einem ARC der Rolle. */
    | {
        kind: 'station';
        role: StationRole;
        options: [string, string];
        /** Übernommener ARC (seine Kapsel ist offen und leer), sonst noch keine Wahl. */
        picked?: string;
      }
  );

interface ArealMapBase {
  def: ArealDef;
  seed: number;
  nodes: TerrainNode[];
  /** Einstieg (Insel: am äußeren Ring; Deck: Andockplatz): dort parkt das Schiff. */
  start: { x: number; z: number };
}
/** Insel-Areal (Exploration). */
export interface IslandMap extends ArealMapBase {
  /** Die Insel: Umriss, Bergringe, Pässe, Abschnitte, Fluss (rein aus dem Seed). */
  plan: IslandPlan;
}
/** Deck-Areal (Frachter, Tutorial): fest gebaute Räume und Gänge. */
export interface DeckMap extends ArealMapBase {
  deck: DeckPlan;
}
export type ArealMap = IslandMap | DeckMap;

export function arealSeed(s: GameState, def: ArealDef): number {
  const run = s.areals[def.id]?.run ?? 0;
  let h = s.seed ^ 0x51ed27;
  for (const ch of def.id) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return (h + Math.imul(run, 0x9e3779b1)) >>> 0;
}

/** Alle ARCs, die in einem Areal vorkommen können (für Anzeige und Tests). */
export const arealPool = (def: ArealDef): string[] => encounterPool(def.encounters);

/** Ort eines Rudels, gegen den die Regeln der Begegnungstabelle geprüft werden. */
export interface EncounterPlace {
  zone: Zone;
  role: PackRole;
  section: SectionKey | 'K' | null;
  /** Abstand zum nächsten Ort dieser Art (Infinity, wenn es keinen gibt). */
  dist(kind: NearKind): number;
}

export function whereMatches(w: EncounterWhere, at: EncounterPlace): boolean {
  if (w.zones && !w.zones.includes(at.zone)) return false;
  if (w.roles && !w.roles.includes(at.role)) return false;
  if (w.sections && !(at.section && at.section !== 'K' && w.sections.includes(at.section))) return false;
  if (w.near && !w.near.some((n) => at.dist(n.kind) <= n.within)) return false;
  return true;
}

/** Gewichte je ARC an einem Ort: Grundgewichte, dann alle passenden Regeln (siehe src/data/encounters.ts). */
export function encounterWeights(t: EncounterTable, at: EncounterPlace): Map<string, number> {
  let w = new Map(Object.entries(t.base));
  for (const r of t.rules) {
    if (!whereMatches(r.where, at)) continue;
    if (r.mode === 'replace') w = new Map(Object.entries(r.weights));
    else for (const [id, x] of Object.entries(r.weights)) w.set(id, (w.get(id) ?? 0) + x);
  }
  for (const [id, x] of w) if (!(x > 0)) w.delete(id);
  return w;
}

/** ARCs eines Rudels (13.12.2026): einer, mit der Zonen-Chance des Areals ein zweiter (anderer); gewichtet nach Ort. */
export function rollPack(rng: Rng, def: ArealDef, at: EncounterPlace): PackMember[] {
  const size = rng.int(1000) < def.pack.twoArcPm[at.zone] ? 2 : 1;
  // Gewichtet ziehen ohne Zurücklegen (Gewichte in Tausendsteln, damit der Zufall ganzzahlig bleibt)
  const pool = [...encounterWeights(def.encounters, at)].map(([id, x]) => [id, Math.max(1, Math.round(x * 1000))] as const);
  const chosen: string[] = [];
  while (chosen.length < size && pool.length) {
    let r = rng.int(pool.reduce((a, [, x]) => a + x, 0));
    const k = pool.findIndex(([, x]) => (r -= x) < 0);
    chosen.push(pool.splice(k, 1)[0]![0]);
  }
  if (!chosen.length) throw new Error(`Areal ${def.id}: keine ARCs für diesen Ort (Begegnungstabelle prüfen)`);
  return chosen.map((arcId) => ({ arcId }));
}

/**
 * Drohnen eines Rudels: jeder ARC bringt seinen festen Kern mit (DRONE_CORE in src/data/drones.ts), die übrigen
 * Plätze bis zur Zahl der Zone werden aus den Arten gewürfelt, die seinem Kern fehlen, verteilt auf die ARCs.
 */
export function rollDrones(rng: Rng, def: ArealDef, zone: Zone, members: PackMember[]): PackDrone[] {
  const [lo, hi] = def.pack.drones[zone];
  const want = lo + rng.int(hi - lo + 1);
  const out: PackDrone[] = [];
  members.forEach((m, lead) => {
    for (const kind of droneCore(m.arcId)) out.push({ kind, lead });
  });
  // Gewürfelte Plätze: Arten, die im Kern des jeweiligen ARCs fehlen, in gewürfelter Reihenfolge
  const extras = members.map((m) => {
    const e = droneExtras(m.arcId);
    return rng.int(2) === 0 ? e : [...e].reverse();
  });
  for (let i = 0; out.length < want; i++) {
    const lead = i % members.length;
    const e = extras[lead]!;
    out.push({ kind: e[Math.floor(i / members.length) % e.length]!, lead });
  }
  return out;
}

/** Revier eines Rudels (Welt-Einheiten): hier kommt das Schiff nicht vorbei, solange es nicht besiegt ist. */
export const REVIER = 3;
/** Traktorstrahl / Bergbaulaser: Reichweite zum Einsammeln (Welt-Einheiten). */
export const COLLECT_RANGE = 4.5;
/** Abstand des Energiekerns von der Mitte des Kernstücks (Welt-Einheiten): innerhalb des Sperrkreises (5), in Traktorreichweite. */
export const ENERGY_CORE_OFFSET = 3;
/**
 * Sichtweite eines Rudels (vom Revier-Mittelpunkt): darin bemerkt es das Schiff und kommt näher [ENTWURF].
 * 15.12.2026 (Nutzer, Playtest): um 50 % erhöht, 7,5 → 11,25.
 */
export const SIGHT = 11.25;
/** Abstands-Maß beim Verteilen der Rudel und Funde: die alte Sichtweite, damit die Inseln gleich bleiben. */
const PLACE_SIGHT = 7.5;
/** So weit folgt ein Rudel dem Schiff höchstens (vom Revier-Mittelpunkt). */
export const LEASH = 5;
/** Erreicht ein Rudel das Schiff auf diesen Abstand, kommt es zum Kampf. */
export const CONTACT = 2.2;
/** Tempo eines Rudels, das auf das Schiff zukommt (Welt-Einheiten je s; Schiff: 9). */
export const APPROACH_SPEED = 2.4;
/** Tempo des Schiffs im Terrain (Welt-Einheiten je s, PH; 13.12.2026 von 9 auf 12 für die größere Insel). */
export const SHIP_SPEED = 12;
/** Abstand für die Sperre „ohne Kontakt kommt man nicht vorbei“: so weit greift ein Rudel, das das Schiff sieht. */
export const CONTACT_REACH = LEASH + CONTACT;

/** Zahl umherstreifender Rudel je Zone (Rand, Mitte, Tiefe; PH). */
const ROAM_PER_ZONE = [4, 3, 3];
/** Funde je Zone (ohne freien Platz; PH). */
const FINDS_PER_ZONE = [4, 4, 4];
/** Fundarten je Abschnitt (Gewichte Schrott / Erz / Cache): Schrottsenke viel Schrott, Felsgarten viel Erz. */
const FIND_WEIGHTS: Record<SectionKey, [number, number, number]> = {
  L: [4, 4, 2],
  F: [4, 4, 2],
  X: [8, 1, 1],
  R: [1, 8, 1],
  W: [3, 3, 4],
  S: [3, 3, 4],
};

/**
 * Areal als runde Insel (game-design 3.1, 11.12.2026): Einstieg am äußeren Ring, Bergringe trennen die Zonen,
 * in jedem Pass (3 / 2 / 1) steht ein Wächter-Rudel quer zum Weg. Je Zone streifen Rudel umher, dazu Funde
 * (Art je nach Abschnitt) und ein freier Platz mit einem normalen Fund. Im Kern das Kern-Rudel vor dem Kernstück.
 */
export function generateAreal(def: ArealDef, seed: number): IslandMap {
  const rng = new Rng(seed);
  const rnd = () => rng.int(10_000) / 10_000;
  const layout = def.layout;
  if (layout === 'frachter') throw new Error('Der Frachter ist kein Insel-Areal (generateMap)');
  const plan = planIsland(seed, layout);
  const start = { x: plan.entry.x, z: plan.entry.z };
  const nodes: TerrainNode[] = [];
  let nid = 0;
  // Rudel bekommen ihre ARCs erst, wenn alle Funde liegen (Regeln wie „bei Schrott“ brauchen die Umgebung)
  const pack = (x: number, z: number, role: PackRole, heading: number, zone: Zone) => {
    const wear = def.wear[zone];
    nodes.push({ id: `p${nid++}`, x, z, zone, kind: 'pack', members: [], drones: [], formation: 'spread', wear, alpha: role === 'core', role, heading });
  };
  const resource = (x: number, z: number, zone: Zone, o: { big?: boolean; slot?: boolean } = {}) => {
    const mul = ZONE_LOOT_PM[zone] / 1000;
    const sec = plan.sectionAt(x, z);
    const w: [number, number, number] = sec && sec !== 'K' ? FIND_WEIGHTS[sec] : [1, 1, 1];
    let r = rng.int(w[0] + w[1] + w[2]);
    const id = `r${nid++}`;
    const extra = o.slot ? { slot: true } : {};
    if (o.big || r >= w[0] + w[1]) nodes.push({ id, x, z, zone, kind: 'cache', tier: o.big || zone >= 2 ? 'large' : 'normal', ...extra });
    else if ((r -= w[0]) < 0) nodes.push({ id, x, z, zone, kind: 'scrap', amount: Math.round((10 + rng.int(11)) * mul), ...extra });
    else nodes.push({ id, x, z, zone, kind: 'ore', amount: Math.round((12 + rng.int(9)) * mul), ...extra });
  };
  // Wächter in jedem Pass: Ring k trennt Zone k-1 (außen) und k; Blick nach außen, Reihe quer zum Weg
  plan.passes.forEach((list, i) => {
    const k = i + 1;
    for (const a of list) {
      const p = plan.at(k, a, 1);
      const c = plan.center(k);
      pack(p.x, p.z, 'guard', Math.atan2(p.x - c.x, p.z - c.z), (k - 1) as Zone);
    }
  });
  // Kern-Rudel zwischen Kern-Pass und Kernstück, Blick zum Pass
  const corePass = plan.passes[2]![0]!;
  const cp = plan.at(3, corePass, 0.55);
  const cc = plan.center(3);
  pack(cp.x, cp.z, 'core', Math.atan2(cp.x - cc.x, cp.z - cc.z), 3);
  // Energiekern über dem Kernstück, an der Seite zum Kern-Rudel (vom Rand des Sperrkreises erreicht ihn der Traktorstrahl)
  {
    const dl = Math.hypot(cp.x - cc.x, cp.z - cc.z) || 1;
    const f = ENERGY_CORE_OFFSET / dl;
    nodes.push({ id: 'e0', x: cc.x + (cp.x - cc.x) * f, z: cc.z + (cp.z - cc.z) * f, zone: 3, kind: 'energyCore' });
  }
  /** Freier Punkt in Zone k: nicht im Fels, weg vom Einstieg, Abstand zu Rudeln (packGap) und Funden. */
  const free = (k: Zone, packGap: number) => {
    const c = plan.center(k);
    const maxR = plan.radii[k]! * plan.RAD * 1.15;
    for (let t = 0; t < 200; t++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * maxR;
      const x = c.x + Math.cos(a) * r;
      const z = c.z + Math.sin(a) * r;
      if (plan.zoneOf(x, z) !== k) continue;
      if (blockedAt({ plan }, x, z, 3)) continue;
      if (Math.hypot(x - start.x, z - start.z) < 16) continue;
      if (nodes.some((n) => Math.hypot(n.x - x, n.z - z) < (n.kind === 'pack' ? packGap : 5))) continue;
      return { x, z };
    }
    return null;
  };
  for (const k of [0, 1, 2] as Zone[]) {
    for (let i = 0; i < ROAM_PER_ZONE[k]!; i++) {
      const p = free(k, PLACE_SIGHT * 2 + 2);
      if (p) pack(p.x, p.z, 'roam', rnd() * Math.PI * 2, k);
    }
  }
  for (const k of [0, 1, 2] as Zone[]) {
    for (let i = 0; i < FINDS_PER_ZONE[k]!; i++) {
      const q = free(k, PLACE_SIGHT + 2);
      // tiefere Zonen: der erste Fund ist ein großer Cache
      if (q) resource(q.x, q.z, k, { big: k > 0 && i === 0 });
    }
    const sl = free(k, PLACE_SIGHT + 2);
    if (sl) resource(sl.x, sl.z, k, { slot: true });
  }
  // Kern: zwei Funde im Schutz des Kern-Rudels
  for (let i = 0; i < 2; i++) {
    const q = free(3, 4.5);
    if (q) resource(q.x, q.z, 3);
  }
  // Fremde Exemplare mit eigenem Zufall, damit die übrigen Würfe des Areals gleich bleiben
  const frng = new Rng(seed ^ 0x6f7e1);
  for (const n of nodes) {
    if (n.kind !== 'pack') continue;
    n.members = rollPack(rng, def, placeOf(plan, nodes, start, n));
    if (def.foreign && frng.int(1000) < def.foreign.chancePm[n.zone]) {
      const pool = ALL_ARCS.filter((a) => a.faction === def.foreign!.from);
      n.members[0] = { arcId: pool[frng.int(pool.length)]!.id, faction: def.faction };
    }
    n.drones = rollDrones(rng, def, n.zone, n.members);
    n.formation = PACK_FORMATIONS[rng.int(PACK_FORMATIONS.length)]!;
  }
  // Mutterschiffe (Schiffskampf, 14.12.2026) mit eigenem Zufall: Harpunier am Kern, Schrottkutter in der Tiefe
  const srng = new Rng(seed ^ 0x5a1f3);
  const toShip = (n: Extract<TerrainNode, { kind: 'pack' }>, ship: EnemyShip) => {
    n.ship = ship;
    n.members = shipFleet(srng.int(0x7fffffff), ship);
    n.drones = [];
  };
  if (def.coreChallenge === 'ship') {
    const core = nodes.find((n) => n.kind === 'pack' && n.alpha);
    if (core?.kind === 'pack') toShip(core, 'harpunier');
  }
  // Leitungs-Rätsel (15.12.2026): Konsole statt Kern-Rudel (gleiche ID; die Würfe oben bleiben gleich)
  if (def.coreChallenge === 'conduit') {
    const i = nodes.findIndex((n) => n.kind === 'pack' && n.alpha);
    const c = nodes[i]!;
    nodes[i] = { id: c.id, x: c.x, z: c.z, zone: c.zone, kind: 'conduit' };
  }
  // Verschlüsselte Caches mit eigenem Zufall: ein Teil der normalen Caches ist mit einem Quadrat-Rätsel gesichert
  const lrng = new Rng(seed ^ 0xc0de5);
  for (const n of nodes) if (n.kind === 'cache' && n.tier === 'normal' && lrng.int(1000) < LOCKED_CACHE_PM) n.locked = true;
  const roamDeep = nodes.filter((n): n is Extract<TerrainNode, { kind: 'pack' }> => n.kind === 'pack' && n.role === 'roam' && n.zone === 2);
  for (const n of roamDeep.slice(0, def.patrols ?? 0)) toShip(n, 'schrottkutter');
  return { def, seed, plan, nodes, start };
}

/**
 * Frachter (Tutorial): festes Deck, Stationen, Sperren und Funde aus src/meta/freighter.ts. Alle Sperren sind
 * Wächter (versperren den Gang); Saboto ist die Kern-Herausforderung (alpha). Kein Energiekern (F1, 15.12.2026).
 */
export function generateFreighter(def: ArealDef, seed: number, picks: FreighterPicks = {}): DeckMap {
  const deck = planFreighter(picks);
  const gated = new Set(deck.gates.filter((g) => !g.open).map((g) => g.fightId));
  const nodes: TerrainNode[] = [];
  const facing = Math.PI; // Blick zum Ladedeck (−z), dem Schiff entgegen
  for (const st of FREIGHTER_STATIONS) {
    const picked = picks[st.role];
    nodes.push({ id: st.id, x: st.x, z: st.z, zone: 0, kind: 'station', role: st.role, options: st.options, ...(picked ? { picked } : {}) });
  }
  FREIGHTER_FIGHTS.forEach((f, i) => {
    const zone = Math.min(3, Math.floor(i / 2)) as Zone;
    const base = { id: f.id, x: f.x, z: f.z, zone, kind: 'pack' as const, formation: 'spread' as const, wear: 0, role: 'guard' as const, heading: facing };
    if (f.kind === 'security') nodes.push({ ...base, members: [], drones: securityKinds(f.drones, picks).map((kind) => ({ kind, lead: -1 })), alpha: false, security: f.drones, ...(gated.has(f.id) ? { gated: true } : {}) });
    else if (f.kind === 'ground') {
      // Bodenkampf: der nicht gewählte ARC der Rolle (F3); bis zur Wahl der Platzhalter
      const arcId = unchosenOf(f.unchosen, picks) ?? f.placeholder;
      nodes.push({ ...base, members: [{ arcId }], drones: droneCore(arcId).map((kind) => ({ kind, lead: 0 })), alpha: false, unchosen: f.unchosen });
    }
    else nodes.push({ ...base, members: [{ arcId: f.arcId }], drones: droneCore(f.arcId).map((kind) => ({ kind, lead: 0 })), alpha: true, role: 'core' });
  });
  for (const f of FREIGHTER_FINDS) {
    if (f.kind === 'cache') nodes.push({ id: f.id, x: f.x, z: f.z, zone: 1, kind: 'cache', tier: 'normal', locked: true });
    else nodes.push({ id: f.id, x: f.x, z: f.z, zone: 1, kind: 'scrap', amount: f.amount ?? 10 });
  }
  nodes.push({ id: FREIGHTER_CORE_LINE.id, x: FREIGHTER_CORE_LINE.x, z: FREIGHTER_CORE_LINE.z, zone: 3, kind: 'coreLine' });
  return { def, seed, deck, nodes, start: { ...deck.entry } };
}

/** Karte eines Areals: Insel (Exploration) oder Deck (Frachter; picks = übernommene ARCs des Tutorials). */
export function generateMap(def: ArealDef, seed: number, picks?: FreighterPicks): ArealMap {
  return def.layout === 'frachter' ? generateFreighter(def, seed, picks) : generateAreal(def, seed);
}

/** Ort eines Rudels für die Begegnungsregeln: Zone, Rolle, Abschnitt und Abstände zu Funden, Fluss, Pässen, Kern, Einstieg. */
export function placeOf(plan: IslandPlan, nodes: TerrainNode[], start: { x: number; z: number }, n: Extract<TerrainNode, { kind: 'pack' }>): EncounterPlace {
  const d = (x: number, z: number) => Math.hypot(x - n.x, z - n.z);
  const passes = plan.passes.flatMap((list, i) => list.map((a) => plan.at(i + 1, a, 1)));
  const riverDist = () => {
    let m = Infinity;
    for (let i = 0; i + 1 < plan.river.length; i++) {
      const a = plan.river[i]!;
      const b = plan.river[i + 1]!;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const t = Math.max(0, Math.min(1, ((n.x - a.x) * dx + (n.z - a.z) * dz) / (dx * dx + dz * dz || 1)));
      m = Math.min(m, d(a.x + dx * t, a.z + dz * t));
    }
    return m;
  };
  return {
    zone: n.zone,
    role: n.role,
    section: plan.sectionAt(n.x, n.z),
    dist: (kind) => {
      if (kind === 'river') return riverDist();
      if (kind === 'pass') return Math.min(...passes.map((p) => d(p.x, p.z)));
      if (kind === 'core') return d(plan.center(3).x, plan.center(3).z);
      if (kind === 'entry') return d(start.x, start.z);
      const list = nodes.filter((o) => (kind === 'slot' ? o.slot : o.kind === kind));
      return list.length ? Math.min(...list.map((o) => d(o.x, o.z))) : Infinity;
    },
  };
}

// ---------- Freier Flug: Hindernisse und Wegsuche ----------

/** Kann das Schiff hier nicht hin (außerhalb, Bergring, Fluss, Kernstück; im Deck: Wand, Kiste, Reaktor)? margin = Platz für das Schiff. */
export function blockedAt(map: Pick<IslandMap, 'plan'> | Pick<DeckMap, 'deck'>, x: number, z: number, margin = 0.7): boolean {
  return 'deck' in map ? deckBlocked(map.deck, x, z, margin) : islandBlocked(map.plan, x, z, margin);
}

/** Statisches Raster (1 Feld = 1 Welt-Einheit, Ursprung ox/oz) für die Wegsuche. */
export interface Nav {
  w: number;
  h: number;
  ox: number;
  oz: number;
  blocked: Uint8Array;
}
export function buildNav(map: ArealMap): Nav {
  let ox: number;
  let oz: number;
  let w: number;
  let h: number;
  if ('deck' in map) {
    const b = map.deck.bounds;
    ox = Math.floor(b.x0) - 2;
    oz = Math.floor(b.z0) - 2;
    w = Math.ceil(b.x1) + 2 - ox;
    h = Math.ceil(b.z1) + 2 - oz;
  } else {
    const ext = Math.ceil(map.plan.RAD * 1.2);
    w = ext * 2;
    h = ext * 2;
    ox = -ext;
    oz = -ext;
  }
  const blocked = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) blocked[j * w + i] = blockedAt(map, ox + i + 0.5, oz + j + 0.5) ? 1 : 0;
  return { w, h, ox, oz, blocked };
}

const unbeaten = (map: ArealMap, done: Set<string>) => map.nodes.filter((n) => n.kind === 'pack' && !done.has(n.id));

/**
 * Weg im freien Flug von from nach to. Hindernisse werden umflogen (reach = Abstand, bis zu dem „angekommen“ gilt;
 * null = kein Weg). Reviere unbesiegter Rudel (7.12.2026: sie sperren nicht mehr):
 * - 'avoid' (Standard): Weg darf hindurch, wird aber möglichst außen herum gelegt (Durchschlängeln geht durch Antippen).
 * - 'block': Reviere sind gesperrt (für Tests der Areal-Erzeugung: Pässe und Engstellen sind bewacht).
 * - 'ignore': Reviere zählen gar nicht.
 */
export function findPath(
  map: ArealMap,
  nav: Nav,
  from: { x: number; z: number },
  to: { x: number; z: number },
  done: Set<string>,
  opts: { reach?: number; packs?: 'avoid' | 'block' | 'ignore'; /** Sperrradius im Modus 'block' (Standard REVIER) */ blockR?: number } = {},
): { x: number; z: number }[] | null {
  const mode = opts.packs ?? 'avoid';
  const packs = mode === 'ignore' ? [] : unbeaten(map, done);
  const W = nav.w;
  const cellOf = (p: { x: number; z: number }) => Math.max(0, Math.min(W - 1, Math.floor(p.x - nav.ox))) + Math.max(0, Math.min(nav.h - 1, Math.floor(p.z - nav.oz))) * W;
  const cx0 = (c: number) => nav.ox + (c % W) + 0.5;
  const cz0 = (c: number) => nav.oz + Math.floor(c / W) + 0.5;
  const inRevier = (c: number, r: number) => {
    const x = cx0(c);
    const z = cz0(c);
    return packs.some((n) => Math.hypot(n.x - x, n.z - z) < r);
  };
  const free = (c: number) => !nav.blocked[c] && (mode !== 'block' || !inRevier(c, opts.blockR ?? REVIER));
  /** Umweg-Kosten im Revier (und knapp davor), damit der Weg möglichst außen herum führt */
  const AVOID_COST = 8;
  const danger = (c: number) => mode === 'avoid' && inRevier(c, REVIER + 0.5);
  const s = cellOf(from);
  const reach = opts.reach ?? 0.8;
  const goal = (c: number) => Math.hypot(cx0(c) - to.x, cz0(c) - to.z) <= Math.max(reach, 0.75);
  const dist = new Float64Array(W * nav.h).fill(Infinity);
  const prev = new Int32Array(W * nav.h).fill(-1);
  dist[s] = 0;
  // Dijkstra mit Binärheap (Raster etwa 240 × 240)
  const heap: [number, number][] = [[0, s]];
  const push = (d: number, c: number) => {
    heap.push([d, c]);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p]![0] <= heap[i]![0]) break;
      [heap[p], heap[i]] = [heap[i]!, heap[p]!];
      i = p;
    }
  };
  const pop = (): [number, number] => {
    const top = heap[0]!;
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && heap[l]![0] < heap[m]![0]) m = l;
        if (r < heap.length && heap[r]![0] < heap[m]![0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i]!, heap[m]!];
        i = m;
      }
    }
    return top;
  };
  let found = -1;
  while (heap.length) {
    const [cd, c] = pop();
    if (cd > dist[c]!) continue;
    if (goal(c)) {
      found = c;
      break;
    }
    const cx = c % W;
    const cz = Math.floor(c / W);
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const nx = cx + dx;
        const nz = cz + dz;
        if (nx < 0 || nz < 0 || nx >= W || nz >= nav.h) continue;
        const n = nz * W + nx;
        if (!free(n)) continue;
        if (dx && dz && (!free(cz * W + nx) || !free(nz * W + cx))) continue; // keine Ecken schneiden
        const nd = dist[c]! + (dx && dz ? Math.SQRT2 : 1) * (danger(n) ? AVOID_COST : 1);
        if (nd < dist[n]!) {
          dist[n] = nd;
          prev[n] = c;
          push(nd, n);
        }
      }
  }
  if (found < 0) return null;
  const cells: number[] = [];
  for (let c = found; c !== -1; c = prev[c]!) cells.unshift(c);
  const pts = cells.map((c) => ({ x: cx0(c), z: cz0(c) }));
  pts[0] = { ...from };
  if (goal(cellOf(to)) && free(cellOf(to))) pts[pts.length - 1] = { ...to };
  // Glätten: Punkte überspringen, solange die gerade Linie frei ist
  const clear = (a: { x: number; z: number }, b: { x: number; z: number }) => {
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    const n = Math.ceil(d / 0.4);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const c = cellOf({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
      if (!free(c) || danger(c)) return false; // Glätten nicht durch Reviere
    }
    return true;
  };
  const out = [pts[0]!];
  let i = 0;
  while (i < pts.length - 1) {
    let j = pts.length - 1;
    while (j > i + 1 && !clear(pts[i]!, pts[j]!)) j--;
    out.push(pts[j]!);
    i = j;
  }
  return out;
}

export const packCount = (map: ArealMap): number => map.nodes.filter((n) => n.kind === 'pack').length;
/** ID der Kern-Herausforderung: Kern-Rudel, Harpunier, Wellenrudel oder Rätsel-Konsole. */
export const coreId = (map: ArealMap): string => map.nodes.find((n) => (n.kind === 'pack' && n.alpha) || n.kind === 'conduit')!.id;
/** ID des Energiekerns eines Areals ('' im Frachter: dort gibt es keinen, F1). */
export const energyCoreId = (map: ArealMap): string => map.nodes.find((n) => n.kind === 'energyCore')?.id ?? '';
