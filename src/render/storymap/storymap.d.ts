// Typisierte Schnittstelle der Akt-Karte (Umsetzung in JavaScript, storymap.js).
import type * as THREE from 'three';

export interface StoryNode {
  id: string;
  kind: 'story' | 'place';
  n?: string;
  name: string;
  x: number;
  z: number;
  sky?: number;
  text: string;
}
export interface ExploreNode {
  key: string;
  name: string;
  x: number;
  z: number;
  f10?: boolean;
  link?: string;
}
export type ExploreState = Record<string, 'open' | 'locked' | 'freed'>;
export interface StoryMapModel {
  root: THREE.Group;
  tris: number;
  nodes: StoryNode[];
  explore: ExploreNode[];
  nodePos(id: string): THREE.Vector3 | null;
  explorePos(key: string): THREE.Vector3 | null;
  height(x: number, z: number): number;
  setProgress(progress: number, explore?: ExploreState | null): void;
  update(t: number, dt: number): void;
}
export const STORY_NODES: StoryNode[];
export function buildStoryMap(o?: { lod?: 0 | 1; progress?: number; explore?: ExploreState | null }): StoryMapModel;
