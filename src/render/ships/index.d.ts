// Typisierte Schnittstelle der Mutterschiff-Modelle (Umsetzung in JavaScript, src/render/ships).
import type * as THREE from 'three';

export interface ShipDef {
  id: string;
  name: string;
  faction: 'f10' | 'sol' | 'rogue';
  ring: 'player' | 'enemy' | 'ally';
  hover?: number;
  states?: { key: string; label: string }[];
}
export interface ShipModel {
  root: THREE.Group;
  body: THREE.Group;
  ring: THREE.Group;
  tris: number;
  radius: number;
  size: THREE.Vector3;
  update(t: number, dt: number): void;
}
export const SHIPS: Record<string, ShipDef>;
export function buildShip(def: ShipDef, o?: { lod?: 0 | 1; state?: string }): ShipModel;
export function shipRing(radius: number, kind: 'player' | 'enemy' | 'ally'): THREE.Group;
