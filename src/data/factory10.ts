// Factory-10-ARCs des MVP. Werte aus docs/werteblaetter-factory10.md ([ENTWURF], Platzhalter).
// Nicht im Werteblatt festgelegte Zahlen (Vorlauf, Projektiltempo, Kollisionsradius) sind
// Umsetzungs-Platzhalter und mit "PH" markiert.
import type { ArcDef, Battleframe, FrameStats, TypeDef } from '../sim/defs';

/** Fester Kern der Battleframes (4.1): SP-Anteil und Recovery. */
const CORE: Record<Battleframe, { spShare: number; recovery: number }> = {
  heavy: { spShare: 200, recovery: 65 },
  balanced: { spShare: 400, recovery: 100 },
  assault: { spShare: 600, recovery: 200 },
};

type FrameRow = [integrity: number, speed: number, armor: number, power: number];

function frames(h: FrameRow, b: FrameRow, a: FrameRow): Record<Battleframe, FrameStats> {
  const mk = (f: Battleframe, r: FrameRow): FrameStats => ({
    integrity: r[0],
    speed: r[1],
    armor: r[2],
    power: r[3],
    ...CORE[f],
  });
  return { heavy: mk('heavy', h), balanced: mk('balanced', b), assault: mk('assault', a) };
}

// ---------- Typen ----------

export const BULWARK: TypeDef = {
  id: 'bulwark',
  name: 'Bulwark',
  arcClass: 'frontliner',
  radius: 450, // PH: groß
  passive: { kind: 'hardening', perHitPm: 30, maxPm: 450, decayMs: 2000 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'holdNoYield' },
};

export const BERSERKER: TypeDef = {
  id: 'berserker',
  name: 'Berserker',
  arcClass: 'frontliner',
  radius: 380,
  // PH: "bis +60 % Schaden/Angriffstempo" → je ca. +26,5 % (zusammen ×1,6)
  passive: { kind: 'bloodrush', maxDamagePm: 265, maxAttackSpeedPm: 265 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'advance' },
};

export const SNIPER: TypeDef = {
  id: 'sniper',
  name: 'Sniper',
  arcClass: 'dps',
  radius: 330,
  passive: { kind: 'firstShotPerfect' },
  targeting: { kind: 'classPriority', order: ['support', 'specialist', 'dps', 'frontliner'] },
  movement: { kind: 'maxRange' },
};

export const LANCER: TypeDef = {
  id: 'lancer',
  name: 'Lancer',
  arcClass: 'dps',
  radius: 330,
  passive: { kind: 'focusing', perExtraPm: 100, maxPm: 400 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'maxRange' }, // PH: Linien-Positionierung folgt später
};

export const SHIELDER: TypeDef = {
  id: 'shielder',
  name: 'Shielder',
  arcClass: 'support',
  radius: 350,
  passive: { kind: 'periodicShield', intervalMs: 5000, amount: 120 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'behindFront' },
};

export const TEMPO: TypeDef = {
  id: 'tempo',
  name: 'Tempo',
  arcClass: 'support',
  radius: 330,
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
    damage: 25,
    windupMs: 300, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'combat', perHitDealt: 10, perHitTaken: 5, trigger: 100 },
    ability: { kind: 'slam', radius: 1500, damage: 40, tauntMs: 2000 },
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
    damage: 20,
    windupMs: 200, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'attack', n: 5 },
    ability: { kind: 'overdrive', durationMs: 4000, attackSpeedPm: 500, hpCostPm: 80 },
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
    range: 7000,
    attackSpeed: 30,
    damage: 170,
    penetration: 20,
    windupMs: 400, // PH
    projectileSpeed: 30000, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'attack', n: 4 },
    ability: { kind: 'nextAttackPerfect' },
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
    range: 6000,
    attackSpeed: 50,
    damage: 30,
    windupMs: 0,
    buildupMs: 400,
    shape: { kind: 'line', width: 400 }, // PH: Linienbreite
    element: { element: 'fire', power: 25 },
    pulse: { kind: 'time', ms: 8000 },
    ability: { kind: 'beam', durationMs: 3000, tickMs: 500, damage: 40, width: 400 },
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
    range: 4000,
    attackSpeed: 100,
    damage: 30,
    windupMs: 150, // PH
    projectileSpeed: 12000, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'time', ms: 10000 },
    ability: { kind: 'sealShield', amount: 300, shieldgate: 20, durationMs: 4000 },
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
    range: 4000,
    attackSpeed: 150,
    damage: 20,
    windupMs: 100, // PH
    projectileSpeed: 12000, // PH
    shape: { kind: 'single' },
    pulse: { kind: 'attack', n: 6 },
    ability: { kind: 'turbo', radius: 3000, durationMs: 4000, attackSpeedPm: 250, moveSpeedPm: 300 },
  },
};

export const FACTORY10: ArcDef[] = [MOLOK, KINGX, KALIBER, HYSTERIO, TROMBUS, ROTOR];
