// Solaris-ARCs des MVP. Werte aus docs/werteblaetter-solaris.md.
// Grundwerte je ARC [FEST, 11.12.2026]. Offene Waffen- und Fähigkeitswerte sind Umsetzungs-Platzhalter ("PH").
import { stats, type ArcDef, type TypeDef } from '../sim/defs';
import { dmg } from './frames';
import { ENHANCER, SUPPRESSOR, SUSTAINER } from './factory10';

// ---------- Typen ----------

export const BASTION: TypeDef = {
  id: 'bastion',
  name: 'Bastion',
  arcClass: 'frontliner',
  radius: 690, // PH: sehr breit
  passive: { kind: 'shieldWall', radius: 2000, sharePm: 250 }, // PH: Radius 2 Felder
  targeting: { kind: 'nearest' },
  movement: { kind: 'advance' }, // PH: "zwischen Gegner und Backline" folgt später
};

export const WARDEN: TypeDef = {
  id: 'warden',
  name: 'Warden',
  arcClass: 'frontliner',
  radius: 570,
  passive: { kind: 'binding', boostPm: 200 },
  targeting: { kind: 'dangerousMelee' },
  movement: { kind: 'advance' },
};

export const HELIOSTAT: TypeDef = {
  id: 'heliostat',
  name: 'Heliostat',
  arcClass: 'dps',
  radius: 510,
  passive: { kind: 'heatUp', perSecondPm: 50, maxPm: 400 },
  targeting: { kind: 'mostIntegrity' },
  movement: { kind: 'maxRange' },
};

export const CONDUIT: TypeDef = {
  id: 'conduit',
  name: 'Conduit',
  arcClass: 'dps',
  radius: 480,
  passive: { kind: 'conduction', perStatus: 1, maxExtra: 3 },
  targeting: { kind: 'mostClustered', radius: 2000 },
  movement: { kind: 'maxRange' },
};

// ---------- ARCs ----------

export const BAOBAB: ArcDef = {
  id: 'sol-baobab',
  name: 'Baobab',
  faction: 'solaris',
  type: BASTION,
  stats: stats(2700, 50, 30, 150, 90),
  arcPassive: { kind: 'rootNet', radius: 3000 }, // Wurzelnetz: während der Fähigkeit Normalangriffe auf Verbündete umleiten
  weapons: {
    // Feste Waffe (Waffenwahl 13.12.2026): die bisherige Variante; die verworfene Waffe bleibt als Keynode-Material
    signature: {
      id: 'dornenschild',
      name: 'Dornenschild',
      damageType: 'energy',
      delivery: 'melee',
      range: 1000,
      attackSpeed: 40, // PH
      damage: dmg(25), // PH
      windupMs: 300, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'time', ms: 10000 }, // PH
      // Dornenschild: jeder Angreifer bekommt 50 % seines Schadens zurück
      ability: { kind: 'rootDown', durationMs: 4000, tauntRadius: 1500, mode: 'reflect', sharePm: 500, animMs: 400 },
    },
    variant: {
      id: 'blattschild',
      name: 'Blattschild',
      damageType: 'energy',
      delivery: 'melee',
      range: 1000,
      attackSpeed: 40,
      damage: dmg(25),
      windupMs: 300, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'time', ms: 10000 },
      // Wurzeln schlagen [FEST, 9.12.2026]: Provokation 1,5, Blockhaltung, 50 % speichern → Omnireparatur (Dauer PH)
      ability: { kind: 'rootDown', durationMs: 4000, tauntRadius: 1500, mode: 'store', sharePm: 500, animMs: 400 },
    },
  },
};

export const TENDRIL: ArcDef = {
  id: 'sol-tendril',
  name: 'Tendril',
  faction: 'solaris',
  type: WARDEN,
  stats: stats(2300, 40, 25, 100, 115),
  arcPassive: { kind: 'holdFast', ms: 3000 }, // Festhalten: mit der Fähigkeit getroffene Gegner sammeln 3 s keinen Puls
  weapons: {
    signature: {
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
    variant: {
      id: 'dornenpeitsche',
      name: 'Dornenpeitsche',
      damageType: 'kinetic',
      delivery: 'melee',
      range: 2000,
      attackSpeed: 50, // PH
      damage: dmg(20), // PH
      windupMs: 250, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'attack', n: 4 }, // PH
      // alle Gegner in 3 Feldern, Verwundbar, kein Ziehen, keine Provokation (Schaden PH)
      ability: { kind: 'thornWhip', radius: 3000, damage: dmg(25), vulnStacks: 1, animMs: 1300 },
    },
  },
};

export const ZENITH: ArcDef = {
  id: 'sol-zenith',
  name: 'Zenith',
  faction: 'solaris',
  type: HELIOSTAT,
  stats: stats(1000, 50, 10, 150, 120),
  arcPassive: { kind: 'emberCore', multiplierPm: 2000 }, // Glutkern: voll aufgeheizt doppelte Feuer-Belastung
  weapons: {
    signature: {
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
    variant: {
      id: 'brennglas',
      name: 'Brennglas',
      damageType: 'energy',
      delivery: 'beam',
      range: 5000,
      attackSpeed: 50, // PH: langsamer, schwerer Normalangriff
      damage: dmg(70), // PH
      windupMs: 0,
      shape: { kind: 'single' },
      element: { element: 'fire', power: 15 }, // PH
      pulse: { kind: 'time', ms: 10000 }, // PH
      keepHeat: true,
      // Sonnenschlag: verbraucht das Aufheizen; +40 % Aufheizen × 5 = +200 % → ×3 (PH)
      ability: { kind: 'sunStrike', damage: dmg(80), perHeatPm: 5000, animMs: 550 },
    },
  },
};

export const FLARE: ArcDef = {
  id: 'sol-flare',
  name: 'Flare',
  faction: 'solaris',
  type: CONDUIT,
  stats: stats(850, 55, 5, 175, 125, 1050),
  arcPassive: { kind: 'charging', extraBuildup: 40 }, // Aufladung: +40 Belastung je Fähigkeitstreffer
  weapons: {
    signature: {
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
      element: { element: 'electro', power: 0 }, // Normalangriff ohne Belastung (Werteblatt nennt nur die Fähigkeit)
      pulse: { kind: 'attack', n: 4 },
      ability: { kind: 'chain', damage: dmg(80), jumps: 2, jumpRange: 2000, firstBuildup: 100, animMs: 1000 },
    },
    variant: {
      id: 'erdungsstab',
      name: 'Erdungsstab',
      damageType: 'energy',
      delivery: 'bolt',
      range: 5000,
      attackSpeed: 60,
      damage: dmg(30),
      windupMs: 150, // PH
      projectileSpeed: 14000, // PH
      shape: { kind: 'single' },
      element: { element: 'terra', power: 0 },
      pulse: { kind: 'attack', n: 4 },
      ability: { kind: 'chain', damage: dmg(80), jumps: 2, jumpRange: 2000, firstBuildup: 100, animMs: 1000 },
    },
  },
};

export const CHLORA: ArcDef = {
  id: 'sol-chlora',
  name: 'Chlora',
  faction: 'solaris',
  type: SUSTAINER,
  stats: stats(1750, 50, 15, 150, 115),
  arcPassive: { kind: 'trefoil', every: 3 }, // Dreiblatt: jede dritte Fähigkeit wirkt doppelt
  weapons: {
    signature: {
      id: 'samenschleuder',
      name: 'Samenschleuder',
      damageType: 'kinetic',
      delivery: 'bolt',
      range: 2000,
      attackSpeed: 100, // PH
      damage: dmg(25), // PH
      windupMs: 150, // PH
      projectileSpeed: 12000, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'time', ms: 5000 },
      // Aussaat: Regeneration in der Fläche, viel Reparatur über Zeit (Werte PH: 8 × 20 = 160 je Verbündetem)
      ability: { kind: 'sowing', radius: 2000, durationMs: 4000, tickMs: 500, amount: 20, animMs: 1000 },
    },
    variant: {
      id: 'kapselwerfer',
      name: 'Kapselwerfer',
      damageType: 'kinetic',
      delivery: 'mortar',
      range: 2000,
      attackSpeed: 100, // PH
      damage: dmg(25), // PH
      windupMs: 150, // PH
      projectileSpeed: 9000, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'time', ms: 5000 },
      // Aufplatzen: Burst-Heilung in der Fläche, etwas weniger als die Regeneration (PH)
      ability: { kind: 'burstHeal', radius: 2000, amount: 130, animMs: 1000 },
    },
  },
};

export const BLOOM: ArcDef = {
  id: 'sol-bloom',
  name: 'Bloom',
  faction: 'solaris',
  type: ENHANCER,
  stats: stats(1700, 55, 15, 175, 115),
  arcPassive: { kind: 'pulseCharge', intervalMs: 6000, radius: 3000, attack: 1, timeMs: 1000, combat: 10 },
  weapons: {
    // Feste Waffe (Waffenwahl 13.12.2026): die bisherige Variante; die verworfene Waffe bleibt als Keynode-Material
    signature: {
      id: 'knollenmoerser',
      name: 'Knollenmörser',
      damageType: 'kinetic',
      delivery: 'mortar',
      range: 3000, // PH
      attackSpeed: 60, // PH
      damage: dmg(35), // PH
      windupMs: 200, // PH
      projectileSpeed: 7000, // PH
      shape: { kind: 'circle', radius: 1000 }, // PH
      pulse: { kind: 'time', ms: 10000 },
      // Pulsieren [FEST, 11.12.2026]: Verbündete im Radius 5 (ohne Bloom) +50 % Puls und 5 s +50 % Power
      ability: { kind: 'pulsate', radius: 5000, pulsePm: 500, powerPm: 500, durationMs: 5000, animMs: 800 },
    },
    variant: {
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
      pulse: { kind: 'time', ms: 10000 },
      // Verwelken [FEST, 10./11.12.2026]: Schaden (PH) + 50 % Puls weg + 4 s Reparaturblockade
      ability: { kind: 'wither', damage: dmg(40), pulseTakePm: 500, repairLockMs: 4000, animMs: 800 },
    },
  },
};

export const DISTOLIO: ArcDef = {
  id: 'sol-distolio',
  name: 'Distolio',
  faction: 'solaris',
  type: SUPPRESSOR,
  stats: stats(1550, 50, 15, 150, 115),
  // Distelknospe [FEST, 11.12.2026]: bleibt am Boden, platzt nach 1,5 s, Radius 1, Schaden (PH) + 40 Terra
  arcPassive: { kind: 'thistleBud', delayMs: 1500, radius: 1000, damage: dmg(40), terra: 40 },
  abilityTarget: 'mostShield',
  weapons: {
    signature: {
      id: 'saugdorn',
      name: 'Saugdorn',
      damageType: 'energy',
      delivery: 'bolt',
      range: 3000,
      attackSpeed: 100, // PH
      damage: dmg(25), // PH
      windupMs: 150, // PH
      projectileSpeed: 12000, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'attack', n: 5 },
      ability: { kind: 'infest', damage: dmg(30), animMs: 600 }, // Befall: EMP am Einzelziel (Schaden PH)
    },
    variant: {
      id: 'sporenwolke',
      name: 'Sporenwolke',
      damageType: 'energy',
      delivery: 'bolt',
      range: 3000,
      attackSpeed: 100, // PH
      damage: dmg(25), // PH
      windupMs: 150, // PH
      projectileSpeed: 12000, // PH
      shape: { kind: 'single' },
      pulse: { kind: 'time', ms: 8000 },
      ability: { kind: 'mildew', radius: 2000, damage: dmg(15), animMs: 600 }, // Mehltau: Buffs entfernen (Schaden PH)
    },
  },
};

export const SOLARIS: ArcDef[] = [BAOBAB, TENDRIL, ZENITH, FLARE, CHLORA, BLOOM, DISTOLIO];
