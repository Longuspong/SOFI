// Solaris-ARCs des MVP. Werte aus docs/werteblaetter-solaris.md ([ENTWURF], Platzhalter).
// Nicht im Werteblatt festgelegte Zahlen sind Umsetzungs-Platzhalter ("PH").
import type { ArcDef, TypeDef } from '../sim/defs';
import { dmg, frames } from './frames';

// ---------- Typen ----------

export const BASTION: TypeDef = {
  id: 'bastion',
  name: 'Bastion',
  arcClass: 'frontliner',
  radius: 460, // PH: sehr breit
  passive: { kind: 'shieldWall', radius: 2000, sharePm: 250 }, // PH: Radius 2 Felder
  targeting: { kind: 'nearest' },
  movement: { kind: 'advance' }, // PH: "zwischen Gegner und Backline" folgt später
};

export const WARDEN: TypeDef = {
  id: 'warden',
  name: 'Warden',
  arcClass: 'frontliner',
  radius: 380,
  passive: { kind: 'binding', boostPm: 200 },
  targeting: { kind: 'dangerousMelee' },
  movement: { kind: 'advance' },
};

export const HELIOSTAT: TypeDef = {
  id: 'heliostat',
  name: 'Heliostat',
  arcClass: 'dps',
  radius: 340,
  passive: { kind: 'heatUp', perSecondPm: 50, maxPm: 400 },
  targeting: { kind: 'mostIntegrity' },
  movement: { kind: 'maxRange' },
};

export const CONDUIT: TypeDef = {
  id: 'conduit',
  name: 'Conduit',
  arcClass: 'dps',
  radius: 320,
  passive: { kind: 'conduction', perStatus: 1, maxExtra: 3 },
  targeting: { kind: 'mostClustered', radius: 2000 },
  movement: { kind: 'maxRange' },
};

export const MEDIC: TypeDef = {
  id: 'medic',
  name: 'Medic',
  arcClass: 'support',
  radius: 340,
  passive: { kind: 'periodicRepair', intervalMs: 4000, amount: 60 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'behindFront' },
};

export const PULSAR: TypeDef = {
  id: 'pulsar',
  name: 'Pulsar',
  arcClass: 'support',
  radius: 360,
  passive: { kind: 'pulseCharge', intervalMs: 6000, radius: 3000, attack: 1, timeMs: 1000, combat: 10 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'nearAllies' },
};

// ---------- ARCs ----------

export const BAOBAB: ArcDef = {
  id: 'sol-baobab',
  name: 'Baobab',
  faction: 'solaris',
  type: BASTION,
  frames: frames([3000, 85, 45, 1000], [2500, 100, 35, 1000], [2100, 120, 20, 1000]),
  weapon: {
    id: 'schildstoss',
    name: 'Schildstoß',
    damageType: 'energy',
    delivery: 'melee',
    range: 1000,
    attackSpeed: 40,
    damage: dmg(25),
    windupMs: 300, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'time', ms: 9000 },
    ability: { kind: 'rootDown', durationMs: 4000, sharePm: 500, damageReductionPm: 250, animMs: 400 },
  },
};

export const TENDRIL: ArcDef = {
  id: 'sol-tendril',
  name: 'Tendril',
  faction: 'solaris',
  type: WARDEN,
  frames: frames([2800, 95, 40, 1000], [2400, 110, 30, 1000], [2000, 130, 15, 1000]),
  weapon: {
    id: 'rankenhaken',
    name: 'Rankenhaken',
    damageType: 'kinetic',
    delivery: 'melee',
    range: 2000,
    attackSpeed: 50,
    damage: dmg(20),
    windupMs: 250, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'attack', n: 4 },
    ability: { kind: 'reelIn', pullDistance: 3000, tauntMs: 3000, animMs: 1300 },
  },
};

export const ZENITH: ArcDef = {
  id: 'sol-zenith',
  name: 'Zenith',
  faction: 'solaris',
  type: HELIOSTAT,
  frames: frames([1250, 110, 25, 850], [1000, 120, 10, 1000], [800, 130, 5, 1200]),
  weapon: {
    id: 'sonnenstrahl',
    name: 'Sonnenstrahl',
    damageType: 'energy',
    delivery: 'beam',
    range: 5000,
    attackSpeed: 150,
    damage: dmg(25),
    windupMs: 0,
    shape: { kind: 'single' },
    element: { element: 'fire', power: 15 },
    pulse: { kind: 'time', ms: 10000 },
    ability: { kind: 'focalPoint', durationMs: 3000, attackSpeedPm: 500, animMs: 550 },
  },
};

export const FLARE: ArcDef = {
  id: 'sol-flare',
  name: 'Flare',
  faction: 'solaris',
  type: CONDUIT,
  frames: frames([1150, 110, 20, 900], [900, 120, 10, 1050], [700, 130, 0, 1300]),
  weapon: {
    id: 'lichtbogenwerfer',
    name: 'Lichtbogenwerfer',
    damageType: 'energy',
    delivery: 'bolt',
    range: 5000,
    attackSpeed: 60,
    damage: dmg(30),
    windupMs: 150, // PH
    projectileSpeed: 14000, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'time', ms: 7000 },
    ability: { kind: 'chain', damage: dmg(80), jumps: 2, jumpRange: 2000, animMs: 1000 },
  },
};

export const CHLORA: ArcDef = {
  id: 'sol-chlora',
  name: 'Chlora',
  faction: 'solaris',
  type: MEDIC,
  frames: frames([2100, 110, 30, 900], [1750, 120, 20, 1000], [1500, 130, 5, 1200]),
  weapon: {
    id: 'photonenpistole',
    name: 'Photonenpistole',
    damageType: 'energy',
    delivery: 'bolt',
    range: 3000, // Richtwert Support 3 (6.12.2026)
    attackSpeed: 100,
    damage: dmg(30),
    windupMs: 150, // PH
    projectileSpeed: 14000, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'attack', n: 5 },
    ability: { kind: 'photosynthesis', multiplierPm: 1500, animMs: 1000 },
  },
};

export const BLOOM: ArcDef = {
  id: 'sol-bloom',
  name: 'Bloom',
  faction: 'solaris',
  type: PULSAR,
  frames: frames([2100, 110, 30, 900], [1750, 120, 20, 1000], [1500, 130, 5, 1200]),
  weapon: {
    id: 'pollenwerfer',
    name: 'Pollenwerfer',
    damageType: 'kinetic',
    delivery: 'bolt',
    range: 3000, // Richtwert Support 3 (6.12.2026)
    attackSpeed: 120,
    damage: dmg(25),
    windupMs: 150, // PH
    projectileSpeed: 12000, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'attack', n: 6 },
    ability: { kind: 'bloom', animMs: 800 },
  },
};

export const SOLARIS: ArcDef[] = [BAOBAB, TENDRIL, ZENITH, FLARE, CHLORA, BLOOM];
