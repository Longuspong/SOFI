// Frachter (Tutorial, story.md Akt 1 Schritt 1; Skript-Gerüst docs/tutorial-frachter.md).
// Lineares Story-Areal: fest gebautes Deck statt runder Insel. Räume und Gänge liegen hintereinander entlang +z,
// vom Ladedeck (unten im Bild) bis zum Kernsektor (oben). Rein und deterministisch, keine Darstellung:
// das Bild baut src/render/deck3d.ts aus genau diesem Plan, Flug und Kontakt laufen wie in den Inseln.
// Koordinaten: Welt-Einheiten (Kiel im Terrain gut 5 lang), Abschnitte A0–A5 wie im Skript-Gerüst.

/** Rechteck in Welt-Einheiten (x0 < x1, z0 < z1). */
export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** Raum oder Gang des Decks; name = Abschnitt im Skript-Gerüst. */
export interface DeckRoom extends Rect {
  id: string;
  name: string;
  /** Gang (schmal, mit Sperre) oder Raum. */
  corridor: boolean;
}

/** Rolle einer Übernahme-Station (Tutorial-Reihenfolge DPS → Frontliner → Support, Nutzer 15.12.2026; bisher Frontliner → Support → DPS). */
export type StationRole = 'frontliner' | 'support' | 'dps';

export interface DeckPlan {
  rooms: DeckRoom[];
  /** Frachtkisten und Säulen: blockieren den Flug (und sind Kulisse). */
  obstacles: (Rect & { kind: 'crate' | 'pillar' })[];
  /** Reaktor mit dem Energiekern des Frachters (Kernsektor, A5); Kreis, nicht befliegbar. */
  reactor: { x: number; z: number; r: number };
  /** Andockplatz des Kiel (A0): hier startet das Schiff. */
  entry: { x: number; z: number };
  /** Ausdehnung aller Räume (für Wegsuche und Kamera). */
  bounds: Rect;
  /** Schranken vor den Security-Sperren: zu, bis an der Station davor ein ARC übernommen ist. */
  gates: DeckGate[];
}

/**
 * Schranke quer über einen Gang vor einer Security-Sperre [Nutzer 15.12.2026: „Erst nach der Kapselwahl die Schranken
 * zur Security-Drohne öffnen“]. Geschlossen blockiert sie den Flug, und die Drohnen dahinter sehen das Schiff nicht.
 */
export interface DeckGate extends Rect {
  id: string;
  /** Diese Rolle muss übernommen sein (Station direkt davor). */
  role: StationRole;
  /** Der Kampf hinter der Schranke. */
  fightId: string;
  open: boolean;
}

/** Freier Saum an den Wänden (Welt-Einheiten): so nah fliegt das Schiff nicht heran. */
export const DECK_WALL_MARGIN = 1.2;

const room = (id: string, name: string, x0: number, x1: number, z0: number, z1: number, corridor = false): DeckRoom => ({ id, name, x0, x1, z0, z1, corridor });
const box = (kind: 'crate' | 'pillar', x: number, z: number, w: number, d: number) => ({ kind, x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });

/**
 * Das Deck des Frachters [ENTWURF, Vorschlag Claude 15.12.2026, angenommen „Schlauch aus Decks“].
 * Gänge sind 9 Einheiten breit: eine Sperre in der Mitte deckt sie mit Sichtweite und Leine ganz ab
 * (ohne Kontakt kommt man nicht vorbei, wie die Pass-Wächter der Inseln). Maße PH.
 */
export function planFreighter(picks: FreighterPicks = {}): DeckPlan {
  const rooms: DeckRoom[] = [
    room('a0', 'Ladedeck', -14, 14, -112, -86),
    room('g1', 'Gang', -4.5, 4.5, -86, -74, true),
    room('a1', 'Station 1', -12, 12, -74, -56),
    room('g2', 'Gang · Sperre 1', -4.5, 4.5, -56, -42, true),
    room('a2', 'Station 2', -12, 12, -42, -24),
    room('g3', 'Gang · Sperre 2', -4.5, 4.5, -24, -10, true),
    room('a3', 'Station 3', -12, 12, -10, 8),
    room('g4', 'Gang · Sperre 3', -4.5, 4.5, 8, 22, true),
    room('a4', 'Frachtraum vorn', -20, 20, 22, 48),
    room('g5', 'Ladeschleuse', -5, 5, 48, 58, true),
    room('a4b', 'Frachtraum hinten', -20, 20, 58, 84),
    room('g6', 'Schott', -5, 5, 84, 94, true),
    room('a5', 'Kernsektor', -16, 16, 94, 122),
  ];
  const obstacles: DeckPlan['obstacles'] = [
    // Ladedeck: Kisten an den Seiten, die Mitte bleibt für den Kiel frei
    box('crate', -10.5, -108, 4, 4), box('crate', 10.5, -108, 4, 4), box('crate', -10.5, -90, 4, 4),
    // Frachtraum vorn: zwei Kistenreihen bilden Gassen
    box('crate', -12, 30, 6, 5), box('crate', 12, 34, 6, 5), box('crate', -7, 42, 4, 4), box('crate', 15, 44, 5, 4),
    // Frachtraum hinten
    box('crate', -13, 66, 6, 6), box('crate', 11, 64, 5, 5), box('crate', 0, 72, 6, 4), box('crate', -14, 79, 5, 4),
    // Kernsektor: Säulen um den Reaktor
    box('pillar', -10, 104, 2.5, 2.5), box('pillar', 10, 104, 2.5, 2.5), box('pillar', -10, 116, 2.5, 2.5), box('pillar', 10, 116, 2.5, 2.5),
  ];
  const xs = rooms.flatMap((r) => [r.x0, r.x1]);
  const zs = rooms.flatMap((r) => [r.z0, r.z1]);
  // Schranken kurz hinter dem Anfang der Sperren-Gänge (Raumseite, frei vom Bodenstreifen), quer über die ganze Breite (dünn, PH)
  const gate = (id: string, z: number, role: StationRole, fightId: string): DeckGate => ({ id, x0: -4.5, x1: 4.5, z0: z - 0.3, z1: z + 0.3, role, fightId, open: !!picks[role] });
  const gates = [gate('t1', -53.5, 'dps', 'f1'), gate('t2', -21.5, 'frontliner', 'f2'), gate('t3', 10.5, 'support', 'f3')];
  return {
    rooms,
    obstacles,
    gates,
    reactor: { x: 0, z: 113, r: 4.5 },
    entry: { x: 0, z: -100 },
    bounds: { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) },
  };
}

const inRect = (r: Rect, x: number, z: number, m: number) => x >= r.x0 + m && x <= r.x1 - m && z >= r.z0 + m && z <= r.z1 - m;

/** Liegt der Punkt mit Abstand m im Deck? Übergänge zwischen Raum und Gang zählen (Vereinigung der Rechtecke). */
export function inDeck(P: DeckPlan, x: number, z: number, m = 0): boolean {
  // Abstand m zur Wand: alle vier Nachbarpunkte müssen im Deck liegen (sonst wäre der Saum an Übergängen zu breit)
  const inside = (px: number, pz: number) => P.rooms.some((r) => inRect(r, px, pz, 0));
  return inside(x, z) && (m <= 0 || (inside(x - m, z) && inside(x + m, z) && inside(x, z - m) && inside(x, z + m) && inside(x - m * 0.7, z - m * 0.7) && inside(x + m * 0.7, z - m * 0.7) && inside(x - m * 0.7, z + m * 0.7) && inside(x + m * 0.7, z + m * 0.7)));
}

/** Kann das Schiff hier nicht hin? Außerhalb des Decks bzw. an der Wand, in einer Kiste oder Säule, im Reaktor. */
export function deckBlocked(P: DeckPlan, x: number, z: number, margin = 0.7): boolean {
  if (!inDeck(P, x, z, DECK_WALL_MARGIN + margin)) return true;
  const hit = (o: Rect) => x > o.x0 - margin && x < o.x1 + margin && z > o.z0 - margin && z < o.z1 + margin;
  if (P.obstacles.some(hit) || P.gates.some((g) => !g.open && hit(g))) return true;
  return Math.hypot(x - P.reactor.x, z - P.reactor.z) < P.reactor.r + margin;
}

/** Raum bzw. Gang an einem Punkt (für Anzeige), sonst null. */
export function deckRoomAt(P: DeckPlan, x: number, z: number): DeckRoom | null {
  return P.rooms.find((r) => inRect(r, x, z, 0)) ?? null;
}

/** Übernahme-Stationen: Lage und die zwei ARCs je Rolle (story.md K1, Nutzer 13./15.12.2026). */
export const FREIGHTER_STATIONS: { id: string; x: number; z: number; role: StationRole; options: [string, string] }[] = [
  { id: 's1', x: 7, z: -65, role: 'dps', options: ['f10-kaliber', 'f10-hysterio'] },
  { id: 's2', x: -7, z: -33, role: 'frontliner', options: ['f10-molok', 'f10-kingx'] },
  { id: 's3', x: 7, z: -1, role: 'support', options: ['f10-trombus', 'f10-rotor'] },
];

/**
 * Kämpfe auf dem Weg, in Reihenfolge [Nutzer 15.12.2026 + Vorschläge Claude, angenommen]:
 * - Sperren 1–3: Security-Drohnen, spiegeln die eigene Aufstellung (1 → 2 → 3) in Stations-Reihenfolge
 *   DPS → Frontliner → Support (Nutzer 15.12.2026): erst die Schadens-Drohne, dann Schützer, dann Reparatur.
 *   Die Schadens-Drohne richtet sich nach dem gewählten DPS (Hysterio → Nahkampf, Kaliber → Fernkampf), daher 'dps'.
 * - Frachtraum: zwei Bodenkämpfe, je 1 ARC + 2 Drohnen; der ARC ist der nicht gewählte DPS bzw. Frontliner
 *   (bis zur Wahl Platzhalter Kaliber bzw. Molok).
 * - Kernsektor: Saboto + Drohnen (Endgegner).
 */
export type FreighterFight =
  | { id: string; x: number; z: number; kind: 'security'; drones: ('guard' | 'repair' | 'dps')[] }
  | { id: string; x: number; z: number; kind: 'ground'; unchosen: StationRole; placeholder: string }
  | { id: string; x: number; z: number; kind: 'boss'; arcId: string };

export const FREIGHTER_FIGHTS: FreighterFight[] = [
  { id: 'f1', x: 0, z: -49, kind: 'security', drones: ['dps'] },
  { id: 'f2', x: 0, z: -17, kind: 'security', drones: ['dps', 'guard'] },
  { id: 'f3', x: 0, z: 15, kind: 'security', drones: ['dps', 'guard', 'repair'] },
  { id: 'f4', x: 0, z: 53, kind: 'ground', unchosen: 'dps', placeholder: 'f10-kaliber' },
  { id: 'f5', x: 0, z: 89, kind: 'ground', unchosen: 'frontliner', placeholder: 'f10-molok' },
  { id: 'f6', x: 0, z: 102, kind: 'boss', arcId: 'f10-saboto' },
];

/** Übernommene ARCs je Rolle (Tutorial). */
export type FreighterPicks = Partial<Record<StationRole, string>>;

/** Der nicht gewählte ARC einer Station (Gegner im Frachtraum, F3); null, solange nicht gewählt. */
export function unchosenOf(role: StationRole, picks: FreighterPicks): string | null {
  const st = FREIGHTER_STATIONS.find((s) => s.role === role)!;
  const pick = picks[role];
  return pick ? (st.options.find((o) => o !== pick) ?? null) : null;
}

/**
 * Wie viele ARCs braucht man vor diesem Kampf? Sperre 1 erst nach Station 1 (DPS), Sperre 2 nach Station 2 (Frontliner),
 * ab Sperre 3 alle drei (Kampfgröße 1 → 2 → 3, Nutzer 15.12.2026).
 */
export function picksNeeded(fightId: string): number {
  const i = FREIGHTER_FIGHTS.findIndex((f) => f.id === fightId);
  return Math.min(3, i + 1);
}

/**
 * Kernleitung (Schritt 7): Verteiler vorn links am Reaktor, auf der Leitung zur Säule (−10, 104). Erst nach Saboto
 * (f6) anfliegbar. Lage PH.
 */
export const FREIGHTER_CORE_LINE = { id: 'kl', x: -6, z: 107 } as const;

/** Optionaler verschlüsselter Cache im Frachtraum (F7, Quadrat-Rätsel) und Schrott (F8). */
export const FREIGHTER_FINDS: { id: string; x: number; z: number; kind: 'cache' | 'scrap'; amount?: number }[] = [
  { id: 'c1', x: -16.5, z: 38, kind: 'cache' },
  { id: 'r1', x: 16, z: 27, kind: 'scrap', amount: 12 },
  { id: 'r2', x: 16, z: 76, kind: 'scrap', amount: 12 },
];
