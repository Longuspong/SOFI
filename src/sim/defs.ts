// Spieldaten-Typen (datengetrieben). Begriffe nach docs/glossar.md.
// Einheiten intern: Längen in Milli-Feldern (1 Feld = 1000), Zeiten in ms,
// Prozentwerte in Promille (1000 = 100 %), Rüstung/Shieldgate in Prozentpunkten.
//
// Aufbau eines ARCs [FEST, 9.12.2026] (game-design 5.2): Typ-Passive + ARC-Passive + Signaturwaffe und
// Waffenvariante mit je eigener aktiver Fähigkeit. Battleframes sind verworfen (10.12.2026): Werte je ARC.

export type ArcClass = 'frontliner' | 'dps' | 'support' | 'specialist';
export type Faction = 'factory10' | 'solaris';
export type DamageType = 'kinetic' | 'energy';
export type Element = 'fire' | 'terra' | 'electro';
export interface ElementDef {
  element: Element;
  /** Elementarwert je Treffer (100 = eine Auslösung). */
  power: number;
}

/**
 * Waffe eines ARCs. Seit der Waffenwahl (13.12.2026, docs/waffenwahl.md) trägt jeder ARC fest seine
 * 'signature'. 'variant' ist die verworfene Waffe: nicht mehr im Spiel, bleibt nur als Material für die
 * Keynodes des Skilltrees (Akt 2) und für Tests/Werkzeuge.
 */
export type WeaponSlot = 'signature' | 'variant';

/** Zustellart (Angriffsprofil). */
export type Delivery = 'melee' | 'bolt' | 'bullet' | 'laser' | 'beam' | 'mortar';

export type Pulse =
  | { kind: 'attack'; n: number }
  | { kind: 'time'; ms: number }
  | { kind: 'combat'; perHitDealt: number; perHitTaken: number; trigger: number };

/** Form eines Angriffs: Einzelziel, Linie (Lancer), Fläche um den Einschlag oder Kegel vor dem Angreifer. */
export type AttackShape =
  | { kind: 'single' }
  | { kind: 'line'; width: number }
  | { kind: 'circle'; radius: number }
  | { kind: 'cone'; angleDeg: number };

/**
 * Waffenfähigkeiten (einzige aktive Fähigkeit, 5.2). animMs = Dauer der Fähigkeits-Animation (ms): so lange greift
 * der ARC nicht an, bewegt sich nicht und sammelt keinen Puls (5.3). element = eigenes Element der Fähigkeit (Kombo).
 */
export type AbilityDef = { animMs?: number; element?: ElementDef } & (
  // Molok
  | { kind: 'punchPush'; damage: number; pushDistance: number } // Stanzschlag: Einzelschlag + Stoß
  | { kind: 'wreckingSpin'; radius: number; damage: number; tauntMs: number } // Abrissbirne: rundum + Provokation
  // Kingx
  | { kind: 'spinAttack'; radius: number; damage: number; seriesPm: number; seriesMax: number; seriesDecayMs: number } // Drehangriff
  | { kind: 'spinVulnerable'; radius: number; damage: number; vulnStacks: number; repairPerHit: number } // Rundumschlag
  // Kaliber
  | { kind: 'nextAttackPerfect' } // Präzisionsschuss
  | { kind: 'scatterFire'; shotGapMs: number } // Streufeuer: je ein Schuss auf jedes Ziel in Reichweite
  // Hysterio
  | { kind: 'beam'; durationMs: number; tickMs: number; damage: number; width: number; length: number } // Dauerschnitt (Länge in Milli-Feldern)
  | { kind: 'fanBeam'; durationMs: number; tickMs: number; damage: number; range: number; angleDeg: number } // Brennfächer
  // Trombus
  | { kind: 'sealShield'; amount: number; shieldgate: number; durationMs: number } // Abdichten
  | { kind: 'sparkScreen'; radius: number; amount: number; moveSpeedPm: number; durationMs: number } // Funkenschirm
  // Rotor
  | { kind: 'strikeVulnerable'; damage: number; vulnStacks: number } // Zentrifugalschlag
  | { kind: 'bladeSpin'; radius: number; damage: number } // Verwundumschlag (Leakage)
  // Saboto
  | { kind: 'lockout'; damage: number; repairLockMs: number; vulnStacks: number } // Lockout
  | { kind: 'radioSilence'; radius: number; damage: number; repairLockMs: number } // Funkstille
  // Baobab
  | { kind: 'rootDown'; durationMs: number; tauntRadius: number; mode: 'store' | 'reflect'; sharePm: number } // Wurzeln schlagen / Dornenschild
  // Tendril
  | { kind: 'reelIn'; pullDistance: number; tauntMs: number } // Einholen
  | { kind: 'thornWhip'; radius: number; damage: number; vulnStacks: number } // Dornenpeitsche
  // Zenith
  | { kind: 'focalPoint'; durationMs: number; attackSpeedPm: number } // Brennpunkt
  | { kind: 'sunStrike'; damage: number; perHeatPm: number } // Sonnenschlag: Aufheizen × perHeatPm/1000 als Verstärkung
  // Flare
  | { kind: 'chain'; damage: number; jumps: number; jumpRange: number; firstBuildup: number } // Sonnenkette
  // Chlora
  | { kind: 'sowing'; radius: number; durationMs: number; tickMs: number; amount: number } // Aussaat: Regeneration in der Fläche
  | { kind: 'burstHeal'; radius: number; amount: number } // Aufplatzen
  // Bloom
  | { kind: 'wither'; damage: number; pulseTakePm: number; repairLockMs: number } // Verwelken
  | { kind: 'pulsate'; radius: number; pulsePm: number; powerPm: number; durationMs: number } // Pulsieren
  // Distolio
  | { kind: 'infest'; damage: number } // Befall: EMP am Einzelziel
  | { kind: 'mildew'; radius: number; damage: number } // Mehltau: Buffs entfernen in der Fläche
  // Drohnen (13.12.2026): Sonderaktion per Timepuls
  | { kind: 'stunStrike'; damage: number; stunMs: number } // Schützer F10: Schlag mit kurzem Stun
  | { kind: 'selfShield'; amount: number } // Schützer Solaris: kleiner Eigenschild
);

/** Typ-Passiven (immer passiv; gelten für den Typ in allen Fraktionen). */
export type PassiveDef =
  | { kind: 'hardening'; perHitPm: number; maxPm: number; decayMs: number } // Bulwark: Verhärtung
  | { kind: 'bloodrush'; maxDamagePm: number; maxAttackSpeedPm: number } // Berserker: Blutrausch
  | { kind: 'firstShotPerfect' } // Sniper: Zielerfassung
  | { kind: 'focusing'; perExtraPm: number; maxPm: number } // Lancer: Bündelung
  | { kind: 'shieldWall'; radius: number; sharePm: number } // Bastion: Schutzwall
  | { kind: 'binding'; boostPm: number } // Warden: Bindung
  | { kind: 'heatUp'; perSecondPm: number; maxPm: number } // Heliostat: Aufheizen
  | { kind: 'conduction'; perStatus: number; maxExtra: number } // Conduit: Leitung
  | { kind: 'fieldCare'; sharePm: number } // Sustainer: Feldversorgung
  | { kind: 'teamSpirit'; selfSharePm: number } // Enhancer: Teamgeist
  | { kind: 'aftermath'; remainingPm: number } // Suppressor: Nachwirkung
  | { kind: 'none' }; // Drohnen: keine Passive

/** ARC-Passiven [FEST, 9.12.2026]: zweite Passive, nur dieser ARC, mit jeder Waffe. */
export type ArcPassiveDef =
  | { kind: 'loadSharing'; maxBoostPm: number; range: number } // Molok: Lastverteilung
  | { kind: 'pounce'; range: number; speedPm: number; durationMs: number; selfDamagePm: number } // Kingx: Anspringen
  | { kind: 'hedgeSniper'; stackMs: number; maxStacks: number; kineticPm: number; attackSpeedFlat: number } // Kaliber: Heckenschütze
  | { kind: 'cutOpen'; corrosionPerTick: number } // Hysterio: Aufschneiden
  | { kind: 'shieldByNeed'; thresholdPm: number; maxBonusPm: number } // Trombus: Schild nach Bedarf
  | { kind: 'attackSpeedAura'; radius: number; valuePm: number } // Rotor: Aura +Attackspeed
  | { kind: 'shortCircuit'; slowPm: number } // Saboto: Kurzschluss
  | { kind: 'rootNet'; radius: number } // Baobab: Wurzelnetz
  | { kind: 'holdFast'; ms: number } // Tendril: Festhalten
  | { kind: 'emberCore'; multiplierPm: number } // Zenith: Glutkern
  | { kind: 'charging'; extraBuildup: number } // Flare: Aufladung
  | { kind: 'trefoil'; every: number } // Chlora: Dreiblatt
  | { kind: 'pulseCharge'; intervalMs: number; radius: number; attack: number; timeMs: number; combat: number } // Bloom
  | { kind: 'thistleBud'; delayMs: number; radius: number; damage: number; terra: number } // Distolio: Distelknospe
  | { kind: 'none' }; // Drohnen: keine ARC-Passive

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
  | { kind: 'behindFront' } // hinter der Frontlinie
  | { kind: 'nearAllies' }; // nah an den meisten Verbündeten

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
  /** Kingx Trennschleifer: Reparatur bei Kill-Beteiligung (5.5). */
  killAssistRepair?: number;
  /** Zenith Brennglas: Aufheizen bleibt beim Zielwechsel erhalten, bis es entladen wird. */
  keepHeat?: boolean;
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

/** Grundwerte je ARC [FEST, 11.12.2026] (ersetzen die Battleframes). */
export interface ArcStats {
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
  stats: ArcStats;
  arcPassive: ArcPassiveDef;
  weapons: Record<WeaponSlot, WeaponDef>;
  /** Abweichendes Verhalten innerhalb des Typs (z. B. Rotor kämpft vorn, Bloom in der Mitte). */
  movement?: MovementDef;
  /** Abweichende Zielwahl der Fähigkeit (Saboto: zuletzt reparierter Gegner, Distolio: meister Schild). */
  abilityTarget?: 'lastRepaired' | 'mostShield';
  /** Drohne (13.12.2026): Art; nicht fangbar, kein Rebond, eigenes (Platzhalter-)Modell. */
  drone?: DroneKind;
  /** Kleinere Darstellung im Kampf (Drohnen). */
  modelScale?: number;
}

/** Drohnen-Arten (13.12.2026, ideen.md): Nahkampf, Fernkampf, Schützer, Reparatur. */
export type DroneKind = 'melee' | 'ranged' | 'guard' | 'repair';

/** Werte eines ARCs aus der Tabelle „Grundwerte je ARC“: Integrität, Schild-Anteil (%), Rüstung, Recovery, Tempo, Power (‰). */
export function stats(integrity: number, spPct: number, armor: number, recovery: number, speed: number, power = 1000): ArcStats {
  return { integrity, spShare: spPct * 10, armor, recovery, speed, power };
}
