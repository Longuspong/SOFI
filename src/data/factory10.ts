// Factory-10-ARCs des MVP. Werte aus docs/werteblaetter-factory10.md ([ENTWURF], Platzhalter).
// Nicht im Werteblatt festgelegte Zahlen (Vorlauf, Projektiltempo, Kollisionsradius) sind
// Umsetzungs-Platzhalter und mit "PH" markiert.
import type { ArcDef, TypeDef } from '../sim/defs';
import { dmg, frames } from './frames';

// ---------- Typen ----------

export const BULWARK: TypeDef = {
  id: 'bulwark',
  name: 'Bulwark',
  arcClass: 'frontliner',
  radius: 675, // PH: groß
  passive: { kind: 'hardening', perHitPm: 30, maxPm: 450, decayMs: 2000 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'holdNoYield' },
};

export const BERSERKER: TypeDef = {
  id: 'berserker',
  name: 'Berserker',
  arcClass: 'frontliner',
  radius: 570,
  // PH: "bis +60 % Schaden/Angriffstempo" → je ca. +26,5 % (zusammen ×1,6)
  passive: { kind: 'bloodrush', maxDamagePm: 265, maxAttackSpeedPm: 265 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'advance' },
};

export const SNIPER: TypeDef = {
  id: 'sniper',
  name: 'Sniper',
  arcClass: 'dps',
  radius: 495,
  passive: { kind: 'firstShotPerfect' },
  targeting: { kind: 'classPriority', order: ['support', 'specialist', 'dps', 'frontliner'] },
  movement: { kind: 'maxRange' },
};

export const LANCER: TypeDef = {
  id: 'lancer',
  name: 'Lancer',
  arcClass: 'dps',
  radius: 495,
  passive: { kind: 'focusing', perExtraPm: 100, maxPm: 400 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'maxRange' }, // PH: Linien-Positionierung folgt später
};

export const SHIELDER: TypeDef = {
  id: 'shielder',
  name: 'Shielder',
  arcClass: 'support',
  radius: 525,
  passive: { kind: 'periodicShield', intervalMs: 5000, amount: 70 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'behindFront' },
};

export const TEMPO: TypeDef = {
  id: 'tempo',
  name: 'Tempo',
  arcClass: 'support',
  radius: 495,
  passive: { kind: 'attackSpeedAura', radius: 2500, valuePm: 150 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'nearAllies' },
};

// ---------- ARCs ----------

export const MOLOK: ArcDef = {
  id: 'f10-molok',
  name: 'Molok',
  faction: 'factory10',
  type: BULWARK,
  frames: frames([3000, 85, 45, 1000], [2500, 100, 35, 1000], [2100, 120, 20, 1000]),
  weapon: {
    id: 'stanzhammer',
    name: 'Stanzhammer',
    damageType: 'kinetic',
    delivery: 'melee',
    range: 1000,
    attackSpeed: 40,
    damage: dmg(25),
    windupMs: 300, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'combat', perHitDealt: 10, perHitTaken: 5, trigger: 100 },
    ability: { kind: 'slam', radius: 1500, damage: dmg(40), tauntMs: 2000, animMs: 1500 }, // Stanzschlag-Animation 1,5 s
  },
};

export const KINGX: ArcDef = {
  id: 'f10-kingx',
  name: 'Kingx',
  faction: 'factory10',
  type: BERSERKER,
  frames: frames([2400, 95, 35, 1000], [2000, 110, 25, 1000], [1700, 130, 10, 1000]),
  weapon: {
    id: 'trennschleifer',
    name: 'Trennschleifer',
    damageType: 'kinetic',
    delivery: 'melee',
    range: 1000,
    attackSpeed: 75,
    damage: dmg(25),
    windupMs: 200, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'attack', n: 5 },
    ability: { kind: 'overdrive', durationMs: 4000, attackSpeedPm: 500, hpCostPm: 80, animMs: 400 },
    trait: { kind: 'pounce', range: 5000, speedPm: 4000, durationMs: 1200 }, // PH
  },
};

export const KALIBER: ArcDef = {
  id: 'f10-kaliber',
  name: 'Kaliber',
  faction: 'factory10',
  type: SNIPER,
  frames: frames([1250, 110, 25, 850], [1000, 120, 10, 1000], [800, 130, 5, 1200]),
  weapon: {
    id: 'bolzengewehr',
    name: 'Bolzengewehr',
    damageType: 'kinetic',
    delivery: 'bullet',
    range: 7000, // Richtwert Sniper 7 (6.12.2026)
    attackSpeed: 30,
    damage: dmg(170),
    penetration: 20,
    windupMs: 400, // PH
    projectileSpeed: 30000, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'attack', n: 4 },
    ability: { kind: 'nextAttackPerfect', animMs: 900 },
  },
};

export const HYSTERIO: ArcDef = {
  id: 'f10-hysterio',
  name: 'Hysterio',
  faction: 'factory10',
  type: LANCER,
  frames: frames([1250, 110, 25, 850], [1000, 120, 10, 1000], [800, 130, 5, 1200]),
  weapon: {
    id: 'schneidlaser',
    name: 'Schneidlaser',
    damageType: 'energy',
    delivery: 'laser',
    range: 5000, // Richtwert Energie-DPS 5 (6.12.2026)
    attackSpeed: 50,
    damage: dmg(30),
    windupMs: 0,
    buildupMs: 400,
    shape: { kind: 'line', width: 400 }, // PH: Linienbreite
    element: { element: 'fire', power: 25 },
    pulse: { kind: 'time', ms: 8000 },
    ability: { kind: 'beam', durationMs: 3000, tickMs: 500, damage: dmg(40), width: 400 },
  },
};

export const TROMBUS: ArcDef = {
  id: 'f10-trombus',
  name: 'Trombus',
  faction: 'factory10',
  type: SHIELDER,
  frames: frames([2100, 110, 30, 900], [1750, 120, 20, 1000], [1500, 130, 5, 1200]),
  weapon: {
    id: 'nietpistole',
    name: 'Nietpistole',
    damageType: 'kinetic',
    delivery: 'bolt',
    range: 3000, // Richtwert Support 3 (6.12.2026)
    attackSpeed: 100,
    damage: dmg(30),
    windupMs: 150, // PH
    projectileSpeed: 12000, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'time', ms: 10000 },
    ability: { kind: 'sealShield', amount: 180, shieldgate: 20, durationMs: 4000, animMs: 1200 },
    trait: { kind: 'shieldByNeed', maxBonusPm: 500 }, // PH
  },
};

export const ROTOR: ArcDef = {
  id: 'f10-rotor',
  name: 'Rotor',
  faction: 'factory10',
  type: TEMPO,
  frames: frames([2100, 110, 30, 900], [1750, 120, 20, 1000], [1500, 135, 5, 1200]),
  weapon: {
    id: 'schnellnagler',
    name: 'Schnellnagler',
    damageType: 'kinetic',
    delivery: 'bolt',
    range: 3000, // Richtwert Support 3 (6.12.2026)
    attackSpeed: 150,
    damage: dmg(20),
    windupMs: 100, // PH
    projectileSpeed: 12000, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'attack', n: 6 },
    ability: { kind: 'turbo', radius: 3000, durationMs: 4000, attackSpeedPm: 250, moveSpeedPm: 300, animMs: 400 },
  },
};

export const FACTORY10: ArcDef[] = [MOLOK, KINGX, KALIBER, HYSTERIO, TROMBUS, ROTOR];
