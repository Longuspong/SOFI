// Exemplare je Fraktion (game-design 4.1, Nutzer 13./14.12.2026): Ein ARC kann in mehreren Fraktionen vorkommen,
// z. B. Molok (Factory 10) und Molok (Solaris). Die Fraktion bestimmt Material/Farbe und Trait; Identität bleibt.
// Schlüssel eines Exemplars: arcId für die eigene Fraktion des ARCs, sonst „arcId@fraktion“ (alte Spielstände bleiben gültig).
import type { Faction } from '../sim/defs';
import { arcById } from '../data/index';

export const FACTION_NAMES: Record<Faction, string> = { factory10: 'Factory 10', solaris: 'Solaris' };

export function exemplarKey(arcId: string, faction?: Faction): string {
  return !faction || faction === arcById(arcId).faction ? arcId : `${arcId}@${faction}`;
}

export function parseExemplar(key: string): { arcId: string; faction: Faction } {
  const [arcId, f] = key.split('@') as [string, Faction | undefined];
  return { arcId, faction: f ?? arcById(arcId).faction };
}

/** Fremdes Exemplar (nicht die eigene Fraktion des ARCs)? */
export const isForeign = (key: string): boolean => key.includes('@');

/** Anzeige: „Molok“ bzw. „Molok (Solaris)“. */
export function exemplarLabel(key: string): string {
  const { arcId, faction } = parseExemplar(key);
  const name = arcById(arcId).name;
  return isForeign(key) ? `${name} (${FACTION_NAMES[faction]})` : name;
}
