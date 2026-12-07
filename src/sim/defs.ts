// Spieldaten-Typen (datengetrieben). Begriffe nach docs/glossar.md.
// Einheiten intern: Längen in Milli-Feldern (1 Feld = 1000), Zeiten in ms,
// Prozentwerte in Promille (1000 = 100 %), Rüstung/Shieldgate in Prozentpunkten.

export type ArcClass = 'frontliner' | 'dps' | 'support' | 'specialist';
export type Battleframe = 'heavy' | 'balanced' | 'assault';
export type Faction = 'factory10' | 'solaris';
export type DamageType = 'kinetic' | 'energy';
export type Element = 'fire' | 'terra';
export interface ElementDef {
  element: Element;
  /** Elementarwert je Treffer (100 = eine Auslösung). */
  power: number;
}

/** Zustellart (Angriffsprofil). */
export type Delivery = 'melee' | 'bolt' | 'bullet' | 'laser' | 'beam' | 'mortar';

export type Pulse =
  | { kind: 'attack'; n: number }
  | { kind: 'time'; ms: number }
  | { kind: 'combat'; perHitDealt: number; perHitTaken: number; trigger: number };

/** Form eines Angriffs: Einzelziel, Linie (Lancer) oder Fläche um den Einschlag. */
export type AttackShape =
  | { kind: 'single' }
  | { kind: 'line'; width: number }
  | { kind: 'circle'; radius: number };

/** Waffenfähigkeiten (einzige aktive Fähigkeit, 5.2). */
/** Fähigkeit; animMs = Dauer der Fähigkeits-Animation (ms): so lange greift der ARC nicht an, bewegt sich nicht und sammelt keinen Attack- oder Combatpuls (5.3). */
export type AbilityDef = ({ animMs?: number; /** Eigenes Element der Fähigkeit (Kombo, z. B. Terra 300 = Beben sofort). */ element?: ElementDef }) & (
  | { kind: 'slam'; radius: number; damage: number; tauntMs: number }
  | { kind: 'overdrive'; durationMs: number; attackSpeedPm: number; hpCostPm: number }
  | { kind: 'nextAttackPerfect' }
  | { kind: 'beam'; durationMs: number; tickMs: number; damage: number; width: number }
  | { kind: 'sealShield'; amount: number; shieldgate: number; durationMs: number }
  | { kind: 'turbo'; radius: number; durationMs: number; attackSpeedPm: number; moveSpeedPm: number }
  | { kind: 'rootDown'; durationMs: number; sharePm: number; damageReductionPm: number }
  | { kind: 'reelIn'; pullDistance: number; tauntMs: number }
  | { kind: 'focalPoint'; durationMs: number; attackSpeedPm: number }
  | { kind: 'chain'; damage: number; jumps: number; jumpRange: number }
  | { kind: 'photosynthesis'; multiplierPm: number }
  | { kind: 'bloom' });

/** Typ-Passiven (immer passiv). */
export type PassiveDef =
  | { kind: 'hardening'; perHitPm: number; maxPm: number; decayMs: number }
  | { kind: 'bloodrush'; maxDamagePm: number; maxAttackSpeedPm: number }
  | { kind: 'firstShotPerfect' }
  | { kind: 'focusing'; perExtraPm: number; maxPm: number }
  | { kind: 'periodicShield'; intervalMs: number; amount: number }
  | { kind: 'attackSpeedAura'; radius: number; valuePm: number }
  | { kind: 'shieldWall'; radius: number; sharePm: number }
  | { kind: 'binding'; boostPm: number }
  | { kind: 'heatUp'; perSecondPm: number; maxPm: number }
  | { kind: 'conduction'; perStatus: number; maxExtra: number }
  | { kind: 'periodicRepair'; intervalMs: number; amount: number }
  | { kind: 'pulseCharge'; intervalMs: number; radius: number; attack: number; timeMs: number; combat: number };

/**
 * Waffenmerkmal [ENTWURF, 6.12.2026]: zweite, an die Waffe gebundene Identitätsmechanik zusätzlich zur
 * Typ-Passive. Knüpft an Waffe oder Fähigkeit an und erlaubt Synergien.
 * - pounce (Kingx): wird ein Gegner in Reichweite verschoben (gezogen oder gestoßen), springt der ARC sofort auf ihn.
 * - shieldByNeed (Trombus): Schildgaben gehen an das Ziel mit der geringsten Integrität (Leben ODER Schild in %)
 *   und werden umso größer, je weniger es hat (bis +maxBonusPm).
 */
export type WeaponTrait =
  | { kind: 'pounce'; range: number; speedPm: number; durationMs: number }
  | { kind: 'shieldByNeed'; maxBonusPm: number };

export type TargetingDef =
  | { kind: 'nearest' }
  | { kind: 'classPriority'; order: ArcClass[] }
  | { kind: 'dangerousMelee' } // Warden: gefährlichster Nahkämpfer, sonst gefährlichster Gegner
  | { kind: 'mostIntegrity' } // Heliostat: meiste max. Integrität
  | { kind: 'mostClustered'; radius: number }; // Conduit: meiste Gegner in Sprungweite

export type MovementDef =
  | { kind: 'advance' } // auf Reichweite an das Ziel
  | { kind: 'holdNoYield' } // Bulwark: weicht nie (wird nicht verschoben)
  | { kind: 'maxRange' } // bleibt auf maximaler Reichweite
  | { kind: 'behindFront' } // Shielder: hinter der Frontlinie
  | { kind: 'nearAllies' }; // Tempo: nah an den meisten Verbündeten

export interface WeaponDef {
  id: string;
  name: string;
  damageType: DamageType;
  delivery: Delivery;
  /** Reichweite in Milli-Feldern, gemessen von Rand zu Rand der Kollisionskreise. */
  range: number;
  /** Angriffe pro 100 s. */
  attackSpeed: number;
  damage: number;
  hitsPerAttack?: number;
  penetration?: number;
  shieldbreaker?: number;
  /** Vorlauf (Ausholen) in ms. */
  windupMs: number;
  /** Projektiltempo in Milli-Feldern pro s (Fernkampf). */
  projectileSpeed?: number;
  /** Aufbauzeit (Laser) in ms. */
  buildupMs?: number;
  shape: AttackShape;
  element?: ElementDef;
  pulse: Pulse;
  ability: AbilityDef;
  trait?: WeaponTrait;
}

export interface TypeDef {
  id: string;
  name: string;
  arcClass: ArcClass;
  /** Kollisionsradius in Milli-Feldern (vom Typ, 3.3). */
  radius: number;
  passive: PassiveDef;
  targeting: TargetingDef;
  movement: MovementDef;
}

export interface FrameStats {
  integrity: number;
  /** Bewegungstempo, 100 = 1 Feld/s. */
  speed: number;
  armor: number;
  /** Power in Promille (1000 = ×1,0). */
  power: number;
  /** Anteil SP an der Integrität in Promille. */
  spShare: number;
  recovery: number;
}

export interface ArcDef {
  id: string;
  name: string;
  faction: Faction;
  type: TypeDef;
  weapon: WeaponDef;
  frames: Record<Battleframe, FrameStats>;
}
