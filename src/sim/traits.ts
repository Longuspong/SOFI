// Fraktions-Traits mit Stufen (game-design 7.2, Nutzer 14.12.2026). Rein und deterministisch.
// - Stufen nach Zahl verschiedener ARCs der Fraktion im Squad: ab 2 → Stufe 1, ab 3 (auch 4) → Stufe 2, ab 5 → Stufe 3.
// - Traits hat der eigene Squad in jedem Kampf und gegnerische Mutterschiffe; wilde Rudel nie (BattleSetup.traits).
// - Drohnen zählen nicht. Alle Zahlen sind Platzhalter (PH); die Werte legt der Nutzer beim Balancing fest.
import type { ArcDef, Faction } from './defs';

/** Stufe 0 (keine Wirkung) bis 3 (höchste). */
export type TraitStage = 0 | 1 | 2 | 3;

/** Stufe aus der Zahl der Mitglieder: 2 → 1, 3 und 4 → 2, ab 5 → 3. */
export function traitStage(members: number): TraitStage {
  return members >= 5 ? 3 : members >= 3 ? 2 : members >= 2 ? 1 : 0;
}
/** Kleinste Mitgliederzahl je Stufe (für die Anzeige). */
export const STAGE_MIN = [0, 2, 3, 5] as const;

/** Solaris Unite: Schild zu Kampfbeginn in ‰ der maximalen Integrität des Ziels, je Stufe (PH). */
export const SOLARIS_UNITE_SHIELD_PM = [0, 150, 250, 250] as const;
/** Solaris Unite: so viele schwächste Solaris-ARCs bekommen den Schild, je Stufe (Stufe 3: zwei). */
export const SOLARIS_UNITE_TARGETS = [0, 1, 1, 2] as const;
/** F10 Serienfertigung: + ‰ auf Integrität und Schaden aller F10-ARCs, je Stufe (PH: X = 5 %). */
export const SERIES_BONUS_PM = [0, 50, 100, 150] as const;
/** F10 Serienfertigung Stufe 3: fällt ein F10-ARC aus, reparieren die übrigen F10-ARCs so viel ‰ ihres max. Lebens (PH). */
export const SERIES_SPARE_PARTS_PM = 100;

export interface TraitInfo {
  faction: Faction;
  /** Verschiedene ARCs dieser Fraktion (ohne Adapter). */
  members: number;
  /** Mitglieder inkl. Adapter (½ je F10-ARC, abgerundet) – nur für den stärksten Nicht-F10-Trait. */
  effective: number;
  stage: TraitStage;
  /** Adapter-Anteil, der hier mitzählt. */
  adapter: number;
}

export interface TraitMember {
  arc: ArcDef;
  /** Fraktion des Exemplars (Optik und Trait); Standard: die des ARCs. */
  faction?: Faction;
}

/**
 * Traits einer Seite. Für Traits zählen nur verschiedene ARCs (je Fraktion), Drohnen nie.
 * Adapter (F10): jeder F10-ARC zählt als ½ Mitglied für den stärksten anderen Fraktions-Trait, abgerundet.
 * Stärkster = meiste eigene Mitglieder; Gleichstand: Reihenfolge der Fraktionsnamen (deterministisch).
 */
export function sideTraits(members: TraitMember[]): TraitInfo[] {
  const byFaction = new Map<Faction, Set<string>>();
  for (const m of members) {
    if (m.arc.drone) continue;
    const f = m.faction ?? m.arc.faction;
    if (!byFaction.has(f)) byFaction.set(f, new Set());
    byFaction.get(f)!.add(m.arc.id);
  }
  const f10 = byFaction.get('factory10')?.size ?? 0;
  const others = [...byFaction.entries()]
    .filter(([f]) => f !== 'factory10')
    .sort((a, b) => b[1].size - a[1].size || (a[0] < b[0] ? -1 : 1));
  const strongest = others[0]?.[0];
  const out: TraitInfo[] = [];
  for (const [f, set] of [...byFaction.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const adapter = f === strongest ? Math.floor(f10 / 2) : 0;
    const effective = set.size + adapter;
    out.push({ faction: f, members: set.size, effective, stage: traitStage(effective), adapter });
  }
  return out;
}

export const stageOf = (traits: TraitInfo[], f: Faction): TraitStage => traits.find((t) => t.faction === f)?.stage ?? 0;

/** Namen der Traits (Anzeige). */
export const TRAIT_NAMES: Record<Faction, string> = { factory10: 'Serienfertigung', solaris: 'Solaris Unite' };

/** Kurzbeschreibung der Wirkung einer Stufe (Anzeige; Zahlen PH). */
export function traitEffectText(f: Faction, stage: TraitStage): string {
  if (stage === 0) return 'keine Wirkung (ab 2 ARCs)';
  if (f === 'solaris') {
    const pct = SOLARIS_UNITE_SHIELD_PM[stage] / 10;
    return stage === 3 ? `die zwei schwächsten Solaris-ARCs bekommen ${pct} % Schild` : `der schwächste Solaris-ARC bekommt ${pct} % Schild`;
  }
  const pct = SERIES_BONUS_PM[stage] / 10;
  return `F10-ARCs +${pct} % Integrität und Schaden${stage === 3 ? `; fällt einer aus, reparieren die übrigen ${SERIES_SPARE_PARTS_PM / 10} %` : ''}`;
}
