// Anzeigenamen (Werteblätter). Nur Darstellung.
import type { AbilityDef, ArcClass, ArcPassiveDef, PassiveDef, WeaponDef, WeaponSlot } from '../sim/defs';
import { RESOURCE_KEYS, RESOURCE_NAMES, type Resources } from '../meta/state';

export const CLASS_NAMES: Record<ArcClass, string> = { frontliner: 'Frontliner', dps: 'DPS', support: 'Support', specialist: 'Specialist' };
export const SLOT_NAMES: Record<WeaponSlot, string> = { signature: 'Signaturwaffe', variant: 'Variante' };
export const ABILITY_NAMES: Record<AbilityDef['kind'], string> = {
  punchPush: 'Stanzschlag',
  stunStrike: 'Betäubungsschlag',
  selfShield: 'Eigenschild',
  wreckingSpin: 'Rundumschwung',
  spinAttack: 'Drehangriff',
  spinVulnerable: 'Rundumschlag',
  nextAttackPerfect: 'Präzisionsschuss',
  scatterFire: 'Streufeuer',
  beam: 'Dauerschnitt',
  fanBeam: 'Brennfächer',
  sealShield: 'Abdichten',
  sparkScreen: 'Funkenschirm',
  strikeVulnerable: 'Zentrifugalschlag',
  bladeSpin: 'Verwundumschlag',
  lockout: 'Lockout',
  radioSilence: 'Funkstille',
  rootDown: 'Wurzeln schlagen',
  reelIn: 'Einholen',
  thornWhip: 'Dornenpeitsche',
  focalPoint: 'Brennpunkt',
  sunStrike: 'Sonnenschlag',
  chain: 'Sonnenkette',
  sowing: 'Aussaat',
  burstHeal: 'Aufplatzen',
  wither: 'Verwelken',
  pulsate: 'Pulsieren',
  infest: 'Befall',
  mildew: 'Mehltau',
};
/** Name der Fähigkeit einer Waffe (Dornenschild nutzt dieselbe Mechanik wie Wurzeln schlagen). */
export function abilityName(w: WeaponDef): string {
  const a = w.ability;
  if (a.kind === 'rootDown' && a.mode === 'reflect') return 'Dornenschild';
  return ABILITY_NAMES[a.kind];
}
export const PASSIVE_NAMES: Record<PassiveDef['kind'], string> = {
  none: '–',
  hardening: 'Verhärtung',
  bloodrush: 'Blutrausch',
  firstShotPerfect: 'Zielerfassung',
  focusing: 'Bündelung',
  shieldWall: 'Schutzwall',
  binding: 'Bindung',
  heatUp: 'Aufheizen',
  conduction: 'Leitung',
  fieldCare: 'Feldversorgung',
  teamSpirit: 'Teamgeist',
  aftermath: 'Nachwirkung',
};
export const ARC_PASSIVE_NAMES: Record<ArcPassiveDef['kind'], string> = {
  none: '–',
  loadSharing: 'Lastverteilung',
  pounce: 'Anspringen',
  hedgeSniper: 'Heckenschütze',
  cutOpen: 'Aufschneiden',
  shieldByNeed: 'Schild nach Bedarf',
  attackSpeedAura: 'Taktgeber',
  shortCircuit: 'Kurzschluss',
  rootNet: 'Wurzelnetz',
  holdFast: 'Festhalten',
  emberCore: 'Glutkern',
  charging: 'Aufladung',
  trefoil: 'Dreiblatt',
  pulseCharge: 'Pulsladung',
  thistleBud: 'Distelknospe',
};

export function costText(c: Partial<Resources>): string {
  return RESOURCE_KEYS.filter((k) => c[k]).map((k) => `${c[k]} ${RESOURCE_NAMES[k]}`).join(' · ') || '–';
}
