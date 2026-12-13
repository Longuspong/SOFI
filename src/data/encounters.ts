// Begegnungen mit wilden Rudeln je Areal (game-design 3.1): welche ARCs wo vorkommen.
// Reine Daten, damit sie ohne Code-Änderung angepasst werden können. Ausgewertet in src/meta/world.ts (rollPack).
//
// So entsteht ein Rudel:
//   1. Gewichte = `base` des Areals (jeder ARC mit Gewicht > 0 kann überall vorkommen).
//   2. Jede Regel, deren `where` zum Ort des Rudels passt, wirkt auf die Gewichte:
//      mode 'add' (Standard): Gewichte werden addiert (ARC kommt dort häufiger vor, auch wenn er sonst fehlt);
//      mode 'replace': nur die Gewichte der Regel gelten (dort kommen ausschließlich diese ARCs vor).
//      Mehrere passende Regeln wirken nacheinander in der Reihenfolge der Liste.
//   3. Aus den Gewichten werden 1–3 verschiedene ARCs gezogen (je nach Rudelgröße, etwa ein Drittel Monotyp),
//      die Größe kommt aus dem Größenprofil des Areals (`sizeWeights` in world.ts).
//
// Beispiel: „Rotor findet man fast immer bei Schrott, weil er Motoren liebt“ =
//   { id: 'rotor-schrott', note: 'Rotor liebt Motoren', where: { near: [{ kind: 'scrap', within: 12 }] }, weights: { 'f10-rotor': 6 } }
import type { SectionKey } from '../meta/island';

export type Zone = 0 | 1 | 2 | 3;
export type PackRole = 'guard' | 'roam' | 'core';
/** Orte, an deren Nähe eine Regel hängen kann. */
export type NearKind = 'scrap' | 'ore' | 'cache' | 'slot' | 'river' | 'pass' | 'core' | 'entry';

/** Wo eine Regel greift. Alle angegebenen Bedingungen müssen passen; fehlende Bedingungen gelten immer. */
export interface EncounterWhere {
  /** Zonen: 0 Rand, 1 Mitte, 2 Tiefe, 3 Kern */
  zones?: Zone[];
  /** Abschnitt am Ort des Rudels (L Lichtung, F Flussaue, X Schrottsenke, R Felsgarten, W Wurzelgeflecht, S Sonnenfeld) */
  sections?: SectionKey[];
  /** Rolle des Rudels: Wächter im Pass, umherstreifend, Kern-Rudel */
  roles?: PackRole[];
  /** In der Nähe von … (Abstand in Welt-Einheiten; mindestens einer der Einträge muss passen) */
  near?: { kind: NearKind; within: number }[];
}

export interface EncounterRule {
  id: string;
  /** Begründung in der Welt (Lore), z. B. „Rotor liebt Motoren“. Wird nicht im Spiel angezeigt. */
  note: string;
  where: EncounterWhere;
  /** Gewicht je ARC-ID */
  weights: Record<string, number>;
  mode?: 'add' | 'replace';
}

export interface EncounterTable {
  /** Grundgewichte je ARC-ID (überall im Areal) */
  base: Record<string, number>;
  rules: EncounterRule[];
}

/**
 * Tabellen je Areal-ID. Stand 13.12.2026: die Solaris-Areale mit den bisherigen Vorräten (alle Gewicht 1), noch ohne
 * Regeln; die Absturzstelle mit F10-ARCs und den Rotor-Regeln als Beispiel.
 * Regeln und Gewichte sind Inhalte [ENTWURF]: bitte hier pflegen und in docs/entscheidungen.md begründen.
 */
export const ENCOUNTERS: Record<string, EncounterTable> = {
  'sol-1': {
    base: { 'sol-tendril': 1, 'sol-chlora': 1, 'sol-bloom': 1, 'sol-flare': 1 },
    rules: [],
  },
  'sol-2': {
    base: { 'sol-baobab': 1, 'sol-tendril': 1, 'sol-chlora': 1, 'sol-zenith': 1 },
    rules: [],
  },
  'sol-3': {
    base: { 'sol-baobab': 1, 'sol-tendril': 1, 'sol-zenith': 1, 'sol-flare': 1, 'sol-chlora': 1, 'sol-bloom': 1 },
    rules: [],
  },
  // Exploration Absturzstelle (story.md 7b, 11.12.2026): die übrigen Factory-10-ARCs des Frachters laufen hier wild
  // herum, alle F10-ARCs inkl. Rotor. Gewichte und Regeln [PH, 13.12.2026], Beispiele des Nutzers.
  'f10-crash': {
    base: {
      'f10-molok': 3, 'f10-kingx': 3, 'f10-kaliber': 3, 'f10-hysterio': 3, 'f10-trombus': 3, 'f10-rotor': 1, 'f10-saboto': 3,
      // „hauptsächlich F10“: wenige Solaris aus der Umgebung
      'sol-tendril': 1, 'sol-chlora': 1,
    },
    rules: [
      { id: 'rotor-schrott', note: 'Rotor liebt Motoren: man findet ihn fast immer bei Schrotthaufen', where: { near: [{ kind: 'scrap', within: 14 }] }, weights: { 'f10-rotor': 12 } },
      { id: 'rotor-schrottsenke', note: 'Rotor liebt Motoren: in der Schrottsenke liegen die meisten Trümmer', where: { sections: ['X'] }, weights: { 'f10-rotor': 4 } },
    ],
  },
};

/** Alle ARCs, die in einem Areal überhaupt vorkommen können (Grundgewicht oder eine Regel > 0). */
export function encounterPool(t: EncounterTable): string[] {
  const ids = new Set<string>();
  for (const [id, w] of Object.entries(t.base)) if (w > 0) ids.add(id);
  for (const r of t.rules) for (const [id, w] of Object.entries(r.weights)) if (w > 0) ids.add(id);
  return [...ids];
}
