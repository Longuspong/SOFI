import { FACTORY10 } from './factory10';
import { SOLARIS } from './solaris';
import type { ArcDef } from '../sim/defs';

export const ALL_ARCS: ArcDef[] = [...FACTORY10, ...SOLARIS];
export { FACTORY10, SOLARIS };
