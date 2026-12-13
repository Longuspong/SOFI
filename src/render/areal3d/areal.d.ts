// Typisierte Schnittstelle der Insel-Darstellung (Umsetzung in JavaScript, areal.js).
import type * as THREE from 'three';
import type { IslandPlan, XZ } from '../../meta/island';

/** Plan für die Darstellung: Insel aus island.ts plus (optional) Beispiel-Inhalte und freie Plätze. */
export interface ArealRenderPlan extends IslandPlan {
  packs: unknown[];
  finds: unknown[];
  slots: XZ[];
  /** Ort der Lichtsäule (Kern-Rudel); sonst neben dem Kernstück. */
  corePos?: XZ;
}
export interface ArealModel {
  root: THREE.Group;
  /** Boden (zum Antippen). */
  ground: THREE.Group;
  height(x: number, z: number): number;
  /** Lichtsäule über dem Kern-Rudel. */
  pillar: THREE.Mesh;
  tris: number;
  update(t: number, dt: number): void;
}
export function buildAreal(P: ArealRenderPlan, o?: { lod?: 0 | 1; tile?: number; content?: boolean; ship?: boolean; clear?: XZ[] }): ArealModel;
export function arealHeight(P: IslandPlan): (x: number, z: number) => number;
export function planAreal(seed: number, arealKey?: string): ArealRenderPlan;
export const TERRAIN: Record<string, THREE.Color>;
