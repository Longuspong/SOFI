// Kampfsimulator (Tab Einstellungen): Teams, Arena, Begegnungsart und Gegnerart frei wählbar.
// Zum Ausprobieren von Kampfformen [ENTWURF]; keine Belohnung, kein Einfluss auf den Spielstand.
import type { AiMode, Placement } from '../sim/battle';
import type { WeaponSlot } from '../sim/defs';
import { autoFormation } from '../sim/formation';
import { RECT_ARENA, roundArena, withObstacles, type ArenaDef, type ArenaShape, type Encounter } from '../sim/arena';
import { arcById } from '../data/index';
import { presetById, TEAM_PRESETS } from '../data/presets';
import { h } from './dom';

/** Waffe der Teams: Signatur, Variante oder abwechselnd (Battleframe-Schalter verworfen, 10.12.2026). */
export type WeaponPick = WeaponSlot | 'mixed';
export interface SimConfig {
  mine: string;
  mineCount: number;
  mineWeapon: WeaponPick;
  enemy: string;
  enemyCount: number;
  enemyWeapon: WeaponPick;
  /** Wildes Rudel (Verschleiß, Zaun, Rebond) oder Mutterschiff (volle Stärke, Aufstellung blind). */
  wild: boolean;
  wearPct: number;
  shape: ArenaShape;
  size: number;
  obstacles: number;
  encounter: Encounter;
  /** KI-Prototyp (12.12.2026): alt = Zielregeln je Typ; natürlich = eine Regel für alle, Notwehr, Kiten. */
  ai: AiMode;
  /** Schadensfaktor in ‰ (nur Simulator), um kürzere Kämpfe anzusehen. */
  damagePm: number;
}

const KEY = 'arc-sim-config-v5';
const DEFAULTS: SimConfig = {
  mine: 'f10',
  mineCount: 3,
  mineWeapon: 'signature',
  enemy: 'sol',
  enemyCount: 3,
  enemyWeapon: 'signature',
  wild: true,
  wearPct: 30,
  shape: 'hex',
  size: 13,
  obstacles: 0,
  encounter: 'frontal',
  ai: 'natural',
  damagePm: 1000,
};

let cfg: SimConfig = load();
function load(): SimConfig {
  try {
    return { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<SimConfig>) };
  } catch {
    return { ...DEFAULTS };
  }
}
function store(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(cfg));
  } catch {
    /* egal */
  }
}

export const ENCOUNTER_NAMES: Record<Encounter, string> = {
  frontal: 'Frontal',
  ueberfall: 'Überfall',
  zange: 'Zange',
  hinterhalt: 'Hinterhalt',
  gemenge: 'Gemenge',
};
const ENCOUNTER_INFO: Record<Encounter, string> = {
  frontal: 'Du unten, Gegner oben – wie bisher.',
  ueberfall: 'Das Rudel ahnt nichts: seine Aufstellung zeigt weg, die Backline steht dir am nächsten.',
  zange: 'Dein Squad ist geteilt und kommt von links und rechts.',
  hinterhalt: 'Du stehst in der Mitte, der Gegner rundherum.',
  gemenge: 'Beide Seiten abwechselnd in Tortenstücken – sofort Nahkontakt.',
};
const SHAPE_NAMES: Record<ArenaShape, string> = { rect: 'Rechteck', circle: 'Kreis', hex: 'Sechseck' };
const WEAPONS: [WeaponPick, string][] = [['signature', 'Feste Waffe'], ['variant', 'Verworfene (Vergleich)'], ['mixed', 'Gemischt']];

function team(presetId: string, count: number, weapon: WeaponPick, wearPm: number): Placement[] {
  const ids = presetById(presetId).arcs.slice(0, Math.max(1, Math.min(5, count)));
  const list = ids.map((id, i) => ({ arc: arcById(id), weapon: weapon === 'mixed' ? (i % 2 ? 'variant' : 'signature') as WeaponSlot : weapon }));
  return autoFormation(list).map((p) => ({ ...p, wearPm })); // Verschleiß: −x % Integrität und Schaden (13.12.2026)
}

export function simArena(c: SimConfig, seed: number): ArenaDef {
  const base: ArenaDef = c.shape === 'rect' ? { ...RECT_ARENA, fence: c.wild } : roundArena(c.shape, c.size * 1000, c.encounter, c.wild);
  return withObstacles({ ...base, encounter: c.encounter }, seed, c.obstacles);
}

export interface SimFight {
  mine: Placement[];
  enemy: Placement[];
  wild: boolean;
  blind: boolean;
  arena: ArenaDef;
  title: string;
  ai: AiMode;
  damagePm: number;
}

export function buildSimFight(c: SimConfig = cfg): SimFight {
  const seed = (Date.now() & 0xffff) >>> 0;
  return {
    mine: team(c.mine, c.mineCount, c.mineWeapon, 0),
    enemy: team(c.enemy, c.enemyCount, c.enemyWeapon, c.wild ? c.wearPct * 10 : 0),
    wild: c.wild,
    blind: !c.wild,
    arena: simArena(c, seed),
    title: `Sim · KI ${c.ai === 'natural' ? 'natürlich' : 'alt'}`,
    ai: c.ai,
    damagePm: c.damagePm,
  };
}

// ---------- Oberfläche ----------

function seg<T extends string | number | boolean>(label: string, options: [T, string][], value: T, set: (v: T) => void, rerender: () => void): HTMLElement {
  return h(
    'div',
    { class: 'sim-row' },
    h('div', { class: 'sim-label' }, label),
    h(
      'div',
      { class: 'seg wrap' },
      ...options.map(([v, text]) =>
        h('button', { class: v === value ? 'active' : '', onclick: () => (set(v), store(), rerender()) }, text),
      ),
    ),
  );
}

function teamBlock(title: string, preset: string, count: number, weapon: WeaponPick, set: (p: Partial<SimConfig>) => void, rerender: () => void): HTMLElement {
  const sel = h('select', { onchange: (e: Event) => (set({ [title === 'Du' ? 'mine' : 'enemy']: (e.target as HTMLSelectElement).value }), store(), rerender()) });
  for (const p of TEAM_PRESETS) {
    const o = h('option', { value: p.id }, p.name);
    if (p.id === preset) o.selected = true;
    sel.append(o);
  }
  const names = presetById(preset)
    .arcs.slice(0, count)
    .map((id, i) => {
      const slot: WeaponSlot = weapon === 'mixed' ? (i % 2 ? 'variant' : 'signature') : weapon;
      return `${arcById(id).name} (${arcById(id).weapons[slot].name})`;
    })
    .join(', ');
  const key = title === 'Du' ? 'mine' : 'enemy';
  return h(
    'div',
    { class: 'card sim-team' },
    h('div', { class: 'grow' },
      h('div', { class: 'title' }, title),
      sel,
      seg('Anzahl', [1, 2, 3, 4, 5].map((n) => [n, String(n)] as [number, string]), count, (v) => set({ [`${key}Count`]: v }), rerender),
      seg('Waffe', WEAPONS, weapon, (v) => set({ [`${key}Weapon`]: v }), rerender),
      h('div', { class: 'sub' }, names),
    ),
  );
}

let expOpen = false;

export function simulatorView(start: (f: SimFight) => void, rerender: () => void): Node[] {
  const c = cfg;
  const set = (p: Partial<SimConfig>) => (cfg = { ...cfg, ...p });
  const out: Node[] = [
    h('p', { class: 'muted' }, 'Testkämpfe ohne Belohnung. Alles hier ist zum Ausprobieren und ändert deinen Spielstand nicht.'),
    teamBlock('Du', c.mine, c.mineCount, c.mineWeapon, set, rerender),
    teamBlock('Gegner', c.enemy, c.enemyCount, c.enemyWeapon, set, rerender),
    seg('KI (Prototyp)', [['natural', 'Natürlich'], ['classic', 'Alt']] as [AiMode, string][], c.ai, (v) => set({ ai: v }), rerender),
    h(
      'p',
      { class: 'muted' },
      c.ai === 'natural'
        ? 'Natürlich: Alle nehmen den nächsten Gegner und bleiben dran. Wehren sich, wenn ein Nahkämpfer sie angreift. Fernkämpfer und Supports weichen vor Nahkämpfern zurück.'
        : 'Alt: Zielregel je Typ, in Reichweite stehen bleiben.',
    ),
    seg('Schaden', [[1000, '×1'], [2000, '×2'], [3000, '×3']] as [number, string][], c.damagePm, (v) => set({ damagePm: v }), rerender),
    seg('Gegnerart', [[true, 'Wildes Rudel'], [false, 'Mutterschiff']], c.wild, (v) => set({ wild: v }), rerender),
  ];
  if (c.wild) {
    out.push(seg('Verschleiß', [0, 15, 30, 45, 60].map((n) => [n, `${n} %`] as [number, string]), c.wearPct, (v) => set({ wearPct: v }), rerender));
  } else out.push(h('p', { class: 'muted' }, 'Mutterschiff: volle Stärke, gegnerische Aufstellung bleibt bis zum Start verborgen, kein Rebond.'));
  out.push(
    seg('Arena', (['hex', 'rect'] as ArenaShape[]).map((s) => [s, SHAPE_NAMES[s]] as [ArenaShape, string]), c.shape, (v) => set({ shape: v }), rerender),
  );
  if (c.shape !== 'rect') out.push(seg('Größe (Felder)', [12, 13, 14, 16].map((n) => [n, String(n)] as [number, string]), c.size, (v) => set({ size: v }), rerender));
  out.push(seg('Hindernisse', [[0, 'Keine'], [3, 'Wenige'], [6, 'Viele']], c.obstacles, (v) => set({ obstacles: v }), rerender));
  // Experimentell (Review C4): bleibt zum Ausprobieren, wird nicht weiterentwickelt und kommt nicht ins Spiel
  const exp = h(
    'details',
    { class: 'sim-exp', ontoggle: (e: Event) => (expOpen = (e.target as HTMLDetailsElement).open) },
    h('summary', {}, 'Experimentell'),
    h('p', { class: 'muted' }, 'Nur zum Ausprobieren, nicht Teil des Spiels.'),
    seg('Kreisarena', [[false, 'Aus'], [true, 'An']], c.shape === 'circle', (v) => set({ shape: v ? 'circle' : 'hex' }), rerender),
    seg('Begegnung', (Object.keys(ENCOUNTER_NAMES) as Encounter[]).map((e) => [e, ENCOUNTER_NAMES[e]] as [Encounter, string]), c.encounter, (v) => set({ encounter: v }), rerender),
    h('p', { class: 'muted' }, ENCOUNTER_INFO[c.encounter]),
  ) as HTMLDetailsElement;
  exp.open = expOpen || c.shape === 'circle' || c.encounter !== 'frontal';
  out.push(exp);
  out.push(h('div', { class: 'row', style: 'justify-content:center;margin-top:8px' }, h('button', { class: 'primary', onclick: () => start(buildSimFight(cfg)) }, 'Kampf starten')));
  return out;
}
