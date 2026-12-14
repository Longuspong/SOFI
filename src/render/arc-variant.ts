// Modell eines Exemplars (game-design 4.1, 14.12.2026): gleiche Form, Material und Farbpalette der Fraktion.
// Ein F10-ARC in Solaris-Optik nutzt dasselbe Modell mit faction 'sol' (Holz/Grün statt Metall/Grau).
import type { Faction } from '../sim/defs';
import { ARC_MODELS, type ArcModelDef } from './arcs/index.js';

const KIT_FACTION: Record<Faction, ArcModelDef['faction']> = { factory10: 'f10', solaris: 'sol' };
const cache = new Map<string, ArcModelDef>();

/** Modell-Definition für ARC id in der Optik der Fraktion (ohne Fraktion bzw. gleiche Fraktion: das Original). */
export function arcModelFor(id: string, faction?: Faction): ArcModelDef | undefined {
  const def = ARC_MODELS[id];
  if (!def || !faction || KIT_FACTION[faction] === def.faction) return def;
  const key = `${id}@${faction}`;
  let v = cache.get(key);
  if (!v) {
    // v2 = Grundfarbe/Material je Fraktion (Solaris Holz, F10 Metall) auch für ältere Modelle, nicht nur die Akzente
    v = { ...def, faction: KIT_FACTION[faction], v2: true } as ArcModelDef;
    cache.set(key, v);
  }
  return v;
}
