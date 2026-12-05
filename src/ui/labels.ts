// Anzeigenamen (Werteblätter). Nur Darstellung.
import type { AbilityDef, ArcClass, Battleframe, PassiveDef } from '../sim/defs';
import { RESOURCE_KEYS, RESOURCE_NAMES, type Resources } from '../meta/state';

export const CLASS_NAMES: Record<ArcClass, string> = { frontliner: 'Frontliner', dps: 'DPS', support: 'Support', specialist: 'Specialist' };
export const FRAME_NAMES: Record<Battleframe, string> = { heavy: 'Heavy', balanced: 'Balanced', assault: 'Assault' };
export const ABILITY_NAMES: Record<AbilityDef['kind'], string> = {
  slam: 'Stanzschlag',
  overdrive: 'Überdrehen',
  nextAttackPerfect: 'Präzisionsschuss',
  beam: 'Dauerschnitt',
  sealShield: 'Abdichten',
  turbo: 'Turbo',
  rootDown: 'Wurzeln schlagen',
  reelIn: 'Einholen',
  focalPoint: 'Brennpunkt',
  chain: 'Sonnenkette',
  photosynthesis: 'Photosynthese',
  bloom: 'Erblühen',
};
export const PASSIVE_NAMES: Record<PassiveDef['kind'], string> = {
  hardening: 'Verhärtung',
  bloodrush: 'Blutrausch',
  firstShotPerfect: 'Zielerfassung',
  focusing: 'Bündelung',
  periodicShield: 'Schildgabe',
  attackSpeedAura: 'Taktgeber',
  shieldWall: 'Schutzwall',
  binding: 'Bindung',
  heatUp: 'Aufheizen',
  conduction: 'Leitung',
  periodicRepair: 'Reparatur',
  pulseCharge: 'Pulsladung',
};

export function costText(c: Partial<Resources>): string {
  return RESOURCE_KEYS.filter((k) => c[k]).map((k) => `${c[k]} ${RESOURCE_NAMES[k]}`).join(' · ') || '–';
}
