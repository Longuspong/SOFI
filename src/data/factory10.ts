// Factory-10-ARCs des MVP. Werte aus docs/werteblaetter-factory10.md.
// Grundwerte je ARC [FEST, 11.12.2026]. Alle Waffen- und Fähigkeitswerte, die das Werteblatt offen lässt
// („Werte offen, Nutzer/Excel“), sind Umsetzungs-Platzhalter und mit "PH" markiert.
import { stats, type ArcDef, type TypeDef } from '../sim/defs';
import { dmg } from './frames';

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

/** Sustainer [FEST, 9.12.2026]: Feldversorgung, Heilschüsse um die Hälfte des Rohschadens. */
export const SUSTAINER: TypeDef = {
  id: 'sustainer',
  name: 'Sustainer',
  arcClass: 'support',
  radius: 525,
  passive: { kind: 'fieldCare', sharePm: 500 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'behindFront' },
};

/** Enhancer [FEST, 10.12.2026]: Teamgeist, Buffs an andere zu 50 % auch an sich selbst. */
export const ENHANCER: TypeDef = {
  id: 'enhancer',
  name: 'Enhancer',
  arcClass: 'support',
  radius: 495,
  passive: { kind: 'teamSpirit', selfSharePm: 500 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'nearAllies' },
};

/** Suppressor [FEST, 11.12.2026]: Nachwirkung, Debuffs springen beim Tod mit halber Restdauer weiter. */
export const SUPPRESSOR: TypeDef = {
  id: 'suppressor',
  name: 'Suppressor',
  arcClass: 'support',
  radius: 510,
  passive: { kind: 'aftermath', remainingPm: 500 },
  targeting: { kind: 'nearest' },
  movement: { kind: 'behindFront' }, // hintere Reihe (11.12.2026)
};

// ---------- ARCs ----------

export const MOLOK: ArcDef = {
  id: 'f10-molok',
  name: 'Molok',
  faction: 'factory10',
  type: BULWARK,
  stats: stats(2800, 20, 45, 65, 90),
  arcPassive: { kind: 'loadSharing', maxBoostPm: 250, range: 3000 }, // Lastverteilung: +25 % kinetisch bei voller Verhärtung
  weapons: {
    signature: {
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
      // Stanzschlag [FEST, 9.12.2026]: Einzelschlag + Stoß 1–1,5 Felder; Schaden PH
      ability: { kind: 'punchPush', damage: dmg(60), pushDistance: 1250, animMs: 1500 },
    },
    variant: {
      id: 'abrissbirne',
      name: 'Abrissbirne',
      damageType: 'kinetic',
      delivery: 'melee',
      range: 1000,
      attackSpeed: 40, // PH
      damage: dmg(25), // PH
      windupMs: 300, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'combat', perHitDealt: 10, perHitTaken: 5, trigger: 100 }, // PH
      // Rundum-Schaden + Provokation (der frühere Stanzschlag)
      ability: { kind: 'wreckingSpin', radius: 1500, damage: dmg(40), tauntMs: 2000, animMs: 1500 },
    },
  },
};

export const KINGX: ArcDef = {
  id: 'f10-kingx',
  name: 'Kingx',
  faction: 'factory10',
  type: BERSERKER,
  stats: stats(2200, 25, 30, 75, 110),
  // Anspringen [FEST, 9.12.2026]; Selbstschaden je Sprung 5 % des aktuellen Lebens (PH)
  arcPassive: { kind: 'pounce', range: 5000, speedPm: 4000, durationMs: 1200, selfDamagePm: 50 },
  weapons: {
    signature: {
      id: 'trennschleifer',
      name: 'Trennschleifer',
      damageType: 'kinetic',
      delivery: 'melee',
      range: 1000,
      attackSpeed: 75,
      damage: dmg(25),
      windupMs: 200, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'attack', n: 3 },
      // Drehangriff: rundum; Serie je Ziel +15 % je Stapel, max. 5, verfällt nach 4 s (PH)
      ability: { kind: 'spinAttack', radius: 1500, damage: dmg(30), seriesPm: 150, seriesMax: 5, seriesDecayMs: 4000, animMs: 400 },
      killAssistRepair: 120, // Sustain bei Kill-Beteiligung (PH)
    },
    variant: {
      id: 'poliermaschine',
      name: 'Poliermaschine',
      damageType: 'kinetic',
      delivery: 'melee',
      range: 1000,
      attackSpeed: 75,
      damage: dmg(20), // PH: Schaden gedrosselt
      windupMs: 200, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'attack', n: 3 },
      // Rundumschlag: Verwundbar an alle Getroffenen, kleine Reparatur je getroffenem Gegner (PH)
      ability: { kind: 'spinVulnerable', radius: 1500, damage: dmg(15), vulnStacks: 1, repairPerHit: 30, animMs: 400 },
    },
  },
};

export const KALIBER: ArcDef = {
  id: 'f10-kaliber',
  name: 'Kaliber',
  faction: 'factory10',
  type: SNIPER,
  stats: stats(950, 30, 15, 80, 110),
  // Heckenschütze [FEST, 9.12.2026; Werte PH]
  arcPassive: { kind: 'hedgeSniper', stackMs: 2000, maxStacks: 3, kineticPm: 100, attackSpeedFlat: 10 },
  weapons: {
    signature: {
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
    variant: {
      id: 'repetiergewehr',
      name: 'Repetiergewehr',
      damageType: 'kinetic',
      delivery: 'bullet',
      range: 7000,
      attackSpeed: 60, // PH: mehr Attackspeed
      damage: dmg(80), // PH: weniger Schaden je Schuss
      windupMs: 250, // PH
      projectileSpeed: 30000, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'attack', n: 6 },
      ability: { kind: 'scatterFire', shotGapMs: 150, animMs: 900 }, // Streufeuer; Abstand der Schüsse PH
    },
  },
};

export const HYSTERIO: ArcDef = {
  id: 'f10-hysterio',
  name: 'Hysterio',
  faction: 'factory10',
  type: LANCER,
  stats: stats(1000, 35, 15, 90, 115),
  arcPassive: { kind: 'cutOpen', corrosionPerTick: 1 }, // Aufschneiden: Korrosion je Fähigkeits-Tick
  weapons: {
    signature: {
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
      // Dauerschnitt [FEST, 9.12.2026]: durch alle Gegner bis zum Arenarand
      ability: { kind: 'beam', durationMs: 3000, tickMs: 500, damage: dmg(40), width: 400, length: 16000 }, // Länge 16 Felder (13.12.2026, ersetzt „bis zum Arenarand“)
    },
    variant: {
      id: 'plasmabrenner',
      name: 'Plasmabrenner',
      damageType: 'energy',
      delivery: 'laser',
      range: 3000, // PH: Kegel, ca. 3 Felder
      attackSpeed: 50, // PH
      damage: dmg(30), // PH
      windupMs: 0,
      buildupMs: 300, // PH
      shape: { kind: 'cone', angleDeg: 60 }, // PH
      element: { element: 'fire', power: 25 }, // PH
      pulse: { kind: 'time', ms: 8000 }, // PH
      // Brennfächer: breiter, schwenkender Schnitt über den Kegel (PH)
      ability: { kind: 'fanBeam', durationMs: 3000, tickMs: 500, damage: dmg(35), range: 3000, angleDeg: 90 },
    },
  },
};

export const TROMBUS: ArcDef = {
  id: 'f10-trombus',
  name: 'Trombus',
  faction: 'factory10',
  type: SUSTAINER,
  stats: stats(1800, 50, 20, 150, 110),
  // Schild nach Bedarf [FEST, 10.12.2026; Werte PH]: unter 50 % Integrität linear bis +50 %
  arcPassive: { kind: 'shieldByNeed', thresholdPm: 500, maxBonusPm: 500 },
  weapons: {
    signature: {
      id: 'photonenpistole',
      name: 'Photonenpistole',
      damageType: 'energy',
      delivery: 'bolt',
      range: 3000, // Richtwert Support 3 (6.12.2026)
      attackSpeed: 100,
      damage: dmg(30),
      windupMs: 150, // PH
      projectileSpeed: 12000, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'time', ms: 10000 },
      ability: { kind: 'sealShield', amount: 180, shieldgate: 20, durationMs: 4000, animMs: 1200 },
    },
    variant: {
      id: 'phasenschweisser',
      name: 'Phasenschweißer',
      damageType: 'energy',
      delivery: 'bolt',
      range: 3000,
      attackSpeed: 100, // PH
      damage: dmg(20), // PH
      windupMs: 150, // PH
      projectileSpeed: 12000, // PH
      shape: { kind: 'circle', radius: 1000 }, // PH: Flächenwaffe
      pulse: { kind: 'time', ms: 10000 }, // PH
      // Funkenschirm [FEST, 10.12.2026]: kleiner Schild an alle um ihn herum + 4 s Lauftempo (Werte PH, Trombus eingeschlossen)
      ability: { kind: 'sparkScreen', radius: 2500, amount: 80, moveSpeedPm: 300, durationMs: 4000, animMs: 1200 },
    },
  },
};

export const ROTOR: ArcDef = {
  id: 'f10-rotor',
  name: 'Rotor',
  faction: 'factory10',
  type: ENHANCER,
  stats: stats(1900, 35, 25, 90, 130),
  arcPassive: { kind: 'attackSpeedAura', radius: 2500, valuePm: 150 }, // Aura +15 % Attackspeed
  movement: { kind: 'advance' }, // Frontliner-Support (11.12.2026)
  weapons: {
    signature: {
      id: 'schwungrad',
      name: 'Schwungrad',
      damageType: 'kinetic',
      delivery: 'melee',
      range: 1000,
      attackSpeed: 80, // PH
      damage: dmg(25), // PH
      windupMs: 200, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'attack', n: 6 },
      ability: { kind: 'strikeVulnerable', damage: dmg(45), vulnStacks: 1, animMs: 400 }, // Zentrifugalschlag (Schaden PH)
    },
    variant: {
      id: 'klingenrad',
      name: 'Klingenrad',
      damageType: 'kinetic',
      delivery: 'melee',
      range: 1000,
      attackSpeed: 80, // PH
      damage: dmg(22), // PH
      windupMs: 200, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'attack', n: 6 },
      ability: { kind: 'bladeSpin', radius: 1500, damage: dmg(30), animMs: 400 }, // Verwundumschlag (Werte PH)
    },
  },
};

export const SABOTO: ArcDef = {
  id: 'f10-saboto',
  name: 'Saboto',
  faction: 'factory10',
  type: SUPPRESSOR,
  stats: stats(1600, 30, 25, 90, 110),
  arcPassive: { kind: 'shortCircuit', slowPm: 300 }, // Kurzschluss: Puls lädt 30 % langsamer unter Reparaturblockade
  abilityTarget: 'lastRepaired',
  weapons: {
    signature: {
      id: 'sperrnieter',
      name: 'Sperrnieter',
      damageType: 'kinetic',
      delivery: 'bolt',
      range: 3000,
      attackSpeed: 100, // PH
      damage: dmg(25), // PH
      windupMs: 150, // PH
      projectileSpeed: 12000, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'attack', n: 5 },
      ability: { kind: 'lockout', damage: dmg(30), repairLockMs: 4000, vulnStacks: 1, animMs: 600 }, // Werte PH
    },
    variant: {
      id: 'stoersender',
      name: 'Störsender',
      damageType: 'kinetic',
      delivery: 'bolt',
      range: 3000,
      attackSpeed: 100, // PH
      damage: dmg(25), // PH
      windupMs: 150, // PH
      projectileSpeed: 12000, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'time', ms: 8000 },
      ability: { kind: 'radioSilence', radius: 2000, damage: dmg(15), repairLockMs: 2500, animMs: 600 }, // kürzere Blockade (PH)
    },
  },
};

export const FACTORY10: ArcDef[] = [MOLOK, KINGX, KALIBER, HYSTERIO, TROMBUS, ROTOR, SABOTO];
