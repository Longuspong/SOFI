import { FACTORY10 } from './factory10';
import { SOLARIS } from './solaris';
import type { ArcDef } from '../sim/defs';

export const ALL_ARCS: ArcDef[] = [...FACTORY10, ...SOLARIS];
export { FACTORY10, SOLARIS };

export const ARC_BY_ID: Map<string, ArcDef> = new Map(ALL_ARCS.map((a) => [a.id, a]));
export const arcById = (id: string): ArcDef => {
  const a = ARC_BY_ID.get(id);
  if (!a) throw new Error(`Unbekannter ARC: ${id}`);
  return a;
};
