// Drohnen wilder Rudel (Konzept 13.12.2026, docs/ideen.md „Drohnen“). Werte sind Platzhalter (PH);
// das Balancing macht der Nutzer.
//
// - Vier Arten: Nahkampf, Fernkampf, Schützer, Reparatur. Fraktionsgebunden (Optik, Schadensart, Reparatur:
//   Solaris repariert Schild, Factory 10 die Hülle/das Leben).
// - Kein Trait, keine Passive; ein Normalangriff und per Timepuls eine Sonderaktion.
// - Werte ≈ 35 % des ARCs, den sie begleiten (nach dessen Verschleiß: je frischer der ARC, desto stärker die
//   Drohnen); Schützer mehr Integrität, weniger Schaden. Drohnen selbst haben keinen Verschleiß.
import type { AbilityDef, ArcClass, ArcDef, DroneKind, Faction, MovementDef, TypeDef, WeaponDef } from '../sim/defs';

/** Anteil an Integrität und Schaden des begleitenden ARCs (‰, Nutzer 13.12.2026: 35 %). */
export const DRONE_SHARE_PM = 350;
/** Abweichungen je Art (‰ des Anteils): [Integrität, Schaden]. Schützer: mehr Integrität, weniger Schaden (PH). */
const KIND_SCALE: Record<DroneKind, [number, number]> = {
  melee: [1000, 1000],
  ranged: [850, 1000],
  guard: [1400, 600],
  repair: [900, 500],
};
/** Timepuls der Sonderaktion (PH). */
export const DRONE_PULSE_MS = 8000;
/** Kollisionsradius (PH, ARCs 495–675). */
const DRONE_RADIUS = 380;

export const DRONE_NAMES: Record<DroneKind, string> = {
  melee: 'Nahkampf-Drohne',
  ranged: 'Fernkampf-Drohne',
  guard: 'Schützer-Drohne',
  repair: 'Reparatur-Drohne',
};

const CLASS: Record<DroneKind, ArcClass> = { melee: 'dps', ranged: 'dps', guard: 'frontliner', repair: 'support' };
const MOVE: Record<DroneKind, MovementDef> = {
  melee: { kind: 'advance' },
  ranged: { kind: 'maxRange' },
  guard: { kind: 'advance' },
  repair: { kind: 'behindFront' },
};
const SPEED: Record<DroneKind, number> = { melee: 130, ranged: 110, guard: 100, repair: 110 };
const ATTACK_SPEED: Record<DroneKind, number> = { melee: 80, ranged: 60, guard: 50, repair: 60 };
const RANGE: Record<DroneKind, number> = { melee: 1000, ranged: 4000, guard: 1000, repair: 3000 };

function droneType(kind: DroneKind): TypeDef {
  return {
    id: `drone-${kind}`,
    name: DRONE_NAMES[kind],
    arcClass: CLASS[kind],
    radius: DRONE_RADIUS,
    passive: { kind: 'none' },
    targeting: { kind: 'nearest' },
    movement: MOVE[kind],
  };
}

/** Schaden pro Sekunde einer Waffe (Werte-Einheiten), ohne Power. */
const dps = (w: WeaponDef): number => (w.damage * (w.hitsPerAttack ?? 1) * w.attackSpeed) / 100;

/**
 * Drohne zu einem ARC. wearPm = Verschleiß des begleitenden ARCs: die Drohne nimmt 35 % seiner
 * verschlissenen Werte, hat aber selbst keinen Verschleiß. sharePm: anderer Anteil (Security-Drohnen im Frachter).
 */
export function makeDrone(kind: DroneKind, faction: Faction, base: ArcDef, wearPm = 0, sharePm = DRONE_SHARE_PM): ArcDef {
  const keep = 1000 - Math.max(0, Math.min(900, wearPm));
  const [intK, dmgK] = KIND_SCALE[kind];
  const integrity = Math.max(100, Math.round((base.stats.integrity * keep * sharePm * intK) / 1e9));
  const baseDps = (dps(base.weapons.signature) * keep) / 1000;
  const myDps = (baseDps * sharePm * dmgK) / 1e6;
  const as = ATTACK_SPEED[kind];
  const damage = Math.max(1, Math.round((myDps * 100) / as));
  const sol = faction === 'solaris';
  const ability: AbilityDef =
    kind === 'melee' || kind === 'ranged'
      ? { kind: 'strikeVulnerable', damage: damage * 3, vulnStacks: 0, animMs: 500 } // schwerer Angriff (PH ×3)
      : kind === 'guard'
        ? sol
          ? { kind: 'selfShield', amount: Math.round(integrity * 0.15), animMs: 400 } // kleiner Eigenschild (PH 15 %)
          : { kind: 'stunStrike', damage: damage * 2, stunMs: 1000, animMs: 500 } // kurzer Stun (PH 1 s)
        : sol
          ? { kind: 'sealShield', amount: Math.round(integrity * 0.3), shieldgate: 0, durationMs: 0, animMs: 500 } // Schild-Reparatur
          : { kind: 'burstHeal', radius: 2500, amount: Math.round(integrity * 0.25), animMs: 500 }; // Hüllen-Reparatur
  const weapon: WeaponDef = {
    id: `drone-${kind}`,
    name: kind === 'repair' ? (sol ? 'Schildflicker' : 'Schweißdüse') : kind === 'ranged' ? 'Bastelflinte' : 'Schrottklinge',
    damageType: sol ? 'energy' : 'kinetic',
    delivery: kind === 'ranged' || kind === 'repair' ? 'bolt' : 'melee',
    range: RANGE[kind],
    attackSpeed: as,
    damage,
    windupMs: 200,
    projectileSpeed: kind === 'ranged' || kind === 'repair' ? 11000 : undefined,
    shape: { kind: 'single' },
    pulse: { kind: 'time', ms: DRONE_PULSE_MS },
    ability,
  };
  return {
    id: droneId(kind, faction),
    name: DRONE_NAMES[kind],
    faction,
    type: droneType(kind),
    stats: { integrity, spShare: sol ? 500 : 300, armor: Math.round(base.stats.armor / 2), recovery: 100, speed: SPEED[kind], power: 1000 },
    arcPassive: { kind: 'none' },
    weapons: { signature: weapon, variant: weapon },
    drone: kind,
    modelScale: 1, // eigene Drohnen-Modelle (14.12.2026) sind schon in Drohnengröße gebaut; nur Darstellung
  };
}

/**
 * Fester Drohnen-Kern je ARC (Nutzer 13.12.2026, Vorschlag angenommen): die Drohnen füllen die Rollen, die dem
 * ARC fehlen. Fehlt ein Eintrag (neuer ARC), gilt DEFAULT_CORE.
 */
export const DEFAULT_CORE: readonly DroneKind[] = ['melee', 'guard'];
export const DRONE_CORE: Record<string, readonly DroneKind[]> = {
  // Frontliner tanken selbst: ihnen fehlen Schaden aus der Distanz und Heilung
  'f10-molok': ['ranged', 'repair'],
  'f10-kingx': ['ranged', 'repair'],
  'sol-tendril': ['ranged', 'repair'],
  'sol-baobab': ['ranged', 'repair'],
  // DPS brauchen Schutz vorn
  'f10-kaliber': ['melee', 'guard'],
  'f10-hysterio': ['melee', 'guard'],
  'sol-zenith': ['melee', 'guard'],
  'sol-flare': ['melee', 'guard'],
  // Sustainer heilen selbst: ihnen fehlen Front und Schaden
  'f10-trombus': ['melee', 'guard'],
  'sol-chlora': ['melee', 'guard'],
  // Enhancer verstärken: sie brauchen Schadensträger
  'f10-rotor': ['melee', 'ranged'],
  'sol-bloom': ['melee', 'ranged'],
  // Suppressoren schwächen aus der Mitte: Deckung und Druck
  'f10-saboto': ['guard', 'ranged'],
  'sol-distolio': ['guard', 'ranged'],
};
const ALL_KINDS: readonly DroneKind[] = ['melee', 'ranged', 'guard', 'repair'];
/** Arten, die im Kern eines ARCs fehlen (für die gewürfelten Plätze). */
export const droneExtras = (arcId: string): DroneKind[] => ALL_KINDS.filter((k) => !droneCore(arcId).includes(k));
export const droneCore = (arcId: string): readonly DroneKind[] => DRONE_CORE[arcId] ?? DEFAULT_CORE;

/** ID (und Modell-ID) einer Drohne: Art und Fraktion. */
export const droneId = (kind: DroneKind, faction: Faction): string => `drone-${faction === 'solaris' ? 'sol' : 'f10'}-${kind}`;
