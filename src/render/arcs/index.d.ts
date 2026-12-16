// Typisierte Schnittstelle des ARC-Modellbaukastens (Umsetzung in JavaScript, nah am Designsystem).
import type * as THREE from 'three';
/** Darstellungs-Bauform der Modelle (Battleframes im Spiel verworfen, 10.12.2026; im Kampf immer 'balanced'). */
export type Battleframe = 'heavy' | 'balanced' | 'assault';

export interface ArcModelDef {
  id: string;
  name: string;
  faction: 'f10' | 'sol';
  weapon: string;
  pulse: { kind: 'attack' | 'time' | 'combat'; max: number; start?: number };
  /** Optional: Reaktionen auf Ereignisse der Simulation (Schildgabe, Reparatur, Puls-Ladung). */
  give?: (X: ArcRigContext, amount: number, big?: boolean) => void;
  repair?: (X: ArcRigContext, k: number) => void;
  bloom?: (X: ArcRigContext) => void;
  /** Erkennungsteil der schlanken Kampfstufe (14.12.2026): Segmente vergrößern bzw. Zusatzteile bauen. */
  slim?: { scale?: Record<string, number | [number, number, number]>; build?: (ctx: unknown) => void };
}

/** Ziel- oder Partner-Stellvertreter: g.position = Weltposition am Boden. */
export interface ArcProxy {
  kind: 'enemy' | 'ally' | 'unit';
  g: THREE.Object3D;
  hy: number;
  /** Höhe und halbe Breite des Modells in Grundhaltung (Welt-Einheiten). */
  h?: number;
  w?: number;
  rig: ArcRig | null;
}

/** Laufzeit-Kontext eines Modells (siehe runtime.js); Felder je Modell frei. */
export interface ArcRigContext {
  state: Record<string, unknown>;
  [key: string]: unknown;
}

export interface ArcRigInput {
  walk: boolean;
  /** Tempo über Grund (Felder/s), steuert den Schritt-Takt. Ohne Angabe: fester Takt. */
  speed?: number;
  /** Laufrichtung relativ zur Blickrichtung: vor (+1) / zurück (−1) und seitlich (−1 … +1). */
  moveFwd?: number;
  moveSide?: number;
  /** Beim Gehen weiter zielen (Fernkampf, der beim Zurückweichen schießt). */
  aimWhileWalking?: boolean;
  target: ArcProxy | null;
  targets: ArcProxy[];
  /** Pulsstand 0 … def.pulse.max */
  pulse: number;
  ready: boolean;
  states: Record<string, number | boolean>;
  /** Ausholen des nächsten Angriffs (0..1, 0 = keins). */
  windup?: number;
}

export interface ArcFX {
  begin(): void;
  end(dt: number): void;
  /** Linie durch Weltpunkte; key = dauerhafte Linie (jedes Bild neu setzen). */
  line(pts: THREE.Vector3[], col: THREE.Color, width?: number, dur?: number, key?: string | null, alpha?: number): void;
  motes(pos: THREE.Vector3, col: THREE.Color, n?: number, spread?: number, rise?: number): void;
}
/** Farbe der Wirkung einer Fähigkeit (ability-fx.js). */
export function abilityColor(kind: string): THREE.Color;

export class ArcRig {
  /** o.scale: Darstellungsgröße (1 = Referenzgröße). */
  /** o.skin: false = Teile einzeln zeichnen (nur für Vergleiche). */
  constructor(def: ArcModelDef, frame: Battleframe, o: { fx: ArcFX; scene: THREE.Scene; lod?: 0 | 1; scale?: number; skin?: boolean; slim?: boolean });
  readonly def: ArcModelDef;
  readonly root: THREE.Group;
  /** Modell, Bodenring und Zusatzobjekte, skaliert mit o.scale. */
  readonly body: THREE.Group;
  readonly proxy: ArcProxy;
  readonly X: ArcRigContext;
  facing: number;
  hitFlash: number;
  attach(scene: THREE.Scene): void;
  detach(): void;
  setVisible(v: boolean): void;
  setTeamColor(c: THREE.Color): void;
  fire(target: ArcProxy | null, opts?: { perfect?: boolean }): void;
  /** Fähigkeit aus der Simulation; kind = AbilityDef.kind, info siehe ability-fx.js. */
  ability(kind?: string | null, info?: { def?: object; foes?: ArcProxy[]; friends?: ArcProxy[]; at?: THREE.Vector3 | null; spread?: ArcProxy[] }): void;
  update(dt: number, input: ArcRigInput): void;
}

export function makeProxy(kind: ArcProxy['kind']): ArcProxy;
export function createFX(scene: THREE.Scene): ArcFX;
export const ARC_MODELS: Record<string, ArcModelDef>;
export const U: { uRes: { value: THREE.Vector2 }; uTime: { value: number } };
export const outlineMat: THREE.RawShaderMaterial & { uniforms: { uW: { value: number } } };
export const PAL: Record<string, THREE.Color>;
export function buildArcModel(def: ArcModelDef, frame: Battleframe, lod: 0 | 1, opts?: { slim?: boolean }): { model: THREE.Group; stats: { tris: number; parts: number } };
/** Unbewegtes Modell (Kampfstufe) ohne Bodenschatten, optional mit Bodenring in Teamfarbe. */
/** Unbewegter ARC (Karte); Teile je Material zusammengefügt. `merge: false` nur für Vergleiche. */
/** `lod`: 0 = Hangar (groß, Porträt), 1 = Kampf (Standard). `focus`: Segmente/Leuchten/Anbaupunkte, deren Umgebungsbox
 *  (Raum des ARCs) als `userData.focus` (THREE.Box3) mitkommt – für Porträts. */
export function buildStaticArc(def: ArcModelDef, frame: Battleframe, ring?: THREE.Color | null, opts?: { merge?: boolean; lod?: 0 | 1; focus?: string[] }): THREE.Group;
