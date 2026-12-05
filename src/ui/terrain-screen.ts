// Terrain-Screen: Areal erkunden, Ressourcen sammeln, Rudel ansehen und bekämpfen.
import type { Placement } from '../sim/battle';
import { autoFormation } from '../sim/formation';
import { arcById } from '../data/index';
import { addCache, applyFight, gain, type FightRewards } from '../meta/economy';
import { ownedArc, type GameState } from '../meta/state';
import { AREALS, arealSeed, arealsOf, generateAreal, type ArealDef, type ArealMap, type TerrainNode } from '../meta/world';
import { TerrainView } from '../render/terrain-view';
import { openBattle } from './battle-screen';
import { $, closeModal, h, openModal, toast } from './dom';
import { formationSvg } from './formation';
import { CLASS_NAMES, costText, FRAME_NAMES } from './labels';
import { resourceBar } from './menus';
import { game, save } from './store';

let view: TerrainView | null = null;
let map: ArealMap | null = null;
let active = false;
let onLeave: () => void = () => {};

export function initTerrain(leave: () => void): void {
  onLeave = leave;
  $('t-back').addEventListener('click', () => leaveTerrain());
  const canvas = $<HTMLCanvasElement>('terrain-view');
  canvas.addEventListener('pointerup', (e) => {
    if (!active || !view || !$('modal').hidden) return;
    const p = view.pick(e.clientX, e.clientY);
    if (!p) return;
    view.flyTo(p.x, p.z, p.node);
    $('t-hint').hidden = true;
  });
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__terrain = () => view;
}

function progress(s: GameState, def: ArealDef) {
  return (s.areals[def.id] ??= { run: 0, cleared: [], collected: [] });
}

export function enterAreal(def: ArealDef): void {
  const s = game();
  if (!view) {
    view = new TerrainView($<HTMLCanvasElement>('terrain-view'));
    view.onArrive = (n) => arrive(n);
  }
  const p = progress(s, def);
  map = generateAreal(def, arealSeed(s, def));
  view.setMap(map, new Set([...p.cleared, ...p.collected]), map.start);
  showTerrain();
}

function showTerrain(): void {
  active = true;
  $('terrain').hidden = false;
  view!.resize();
  refreshHud();
}

function leaveTerrain(): void {
  active = false;
  $('terrain').hidden = true;
  onLeave();
}

function refreshHud(): void {
  const s = game();
  const def = map!.def;
  const p = progress(s, def);
  $('t-title').textContent = `${def.name} · Rudel ${Math.min(p.cleared.length, def.packs)}/${def.packs}`;
  $('t-res').replaceChildren(resourceBar(s));
}

function arrive(n: TerrainNode): void {
  const s = game();
  const def = map!.def;
  const p = progress(s, def);
  if (n.kind === 'scrap') {
    gain(s, { scrap: n.amount });
    p.collected.push(n.id);
    view!.removeNode(n.id);
    toast(`Schrott-Stapel aufgesammelt: +${n.amount} Schrott`);
  } else if (n.kind === 'ore') {
    gain(s, { ore: n.amount });
    p.collected.push(n.id);
    view!.removeNode(n.id);
    toast(`Das Schiff baut Erz ab: +${n.amount} Erz`);
  } else if (n.kind === 'cache') {
    addCache(s, def.faction, 'normal');
    p.collected.push(n.id);
    view!.removeNode(n.id);
    toast('Loot-Cache gefunden – öffnen im Lager');
  } else {
    showPack(n);
    return;
  }
  save();
  refreshHud();
}

function packPlacements(n: Extract<TerrainNode, { kind: 'pack' }>): Placement[] {
  return autoFormation(n.members.map((m) => ({ arc: arcById(m.arcId), frame: m.frame })));
}

function showPack(n: Extract<TerrainNode, { kind: 'pack' }>): void {
  const enemy = packPlacements(n);
  const types = new Set(n.members.map((m) => m.arcId)).size;
  openModal(
    h('h3', {}, `Wildes Rudel · ${n.members.length} ARCs`),
    h('p', { class: 'muted' }, types === 1 ? 'Monotyp-Rudel' : `Gemischt aus ${types} Typen`),
    h('div', { class: 'list' }, ...enemy.map((e) => h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, `${e.arc.name} · ${FRAME_NAMES[e.frame]}`), h('div', { class: 'sub' }, h('span', { class: `chip cls-${e.arc.type.arcClass}` }, CLASS_NAMES[e.arc.type.arcClass]), ` ${e.arc.type.name}`))))),
    h('p', { class: 'muted' }, 'Aufstellung des Rudels (unten = vorn):'),
    formationSvg(enemy.map((e, i) => ({ key: i, col: e.col, row: e.row, label: e.arc.name.slice(0, 5), cls: e.arc.type.arcClass })), { enemy: true }),
    h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Weiterfliegen'), h('button', { class: 'primary', onclick: () => (closeModal(), fight(n, enemy)) }, 'Kampf')),
  );
}

function squadPlacements(s: GameState): Placement[] {
  const sq = s.squads[s.activeSquad]!;
  return sq.formation.map((f) => {
    const a = ownedArc(s, f.uid)!;
    return { arc: arcById(a.arcId), frame: a.frame, col: f.col, row: f.row };
  });
}

function fight(n: Extract<TerrainNode, { kind: 'pack' }>, enemy: Placement[]): void {
  const s = game();
  const sq = s.squads[s.activeSquad]!;
  if (sq.formation.length === 0) {
    toast('Dein aktiver Squad ist leer (Tab Squad)');
    return;
  }
  active = false;
  $('terrain').hidden = true;
  openBattle({
    mine: squadPlacements(s),
    enemy,
    wild: true,
    rebondReady: s.catch.rebondCooldown === 0,
    title: `${map!.def.name} · Rudel`,
    onFormation: (mine) => {
      mine.forEach((m, i) => {
        const slot = sq.formation[i];
        if (slot) {
          slot.col = m.col;
          slot.row = m.row;
        }
      });
      save();
    },
    onEnd: ({ battle, usedRebond, retreated }) => {
      if (retreated) {
        showTerrain();
        return;
      }
      const won = battle.outcome === 'victory';
      const packRefs = n.members.map((m) => ({ ...m }));
      const shutDown = battle.units.filter((u) => u.side === 1 && u.shutDown).map((u) => ({ arcId: u.def.id, frame: u.frame }));
      const rewards = applyFight(s, { won, usedRebond, faction: map!.def.faction, pack: packRefs, shutDown });
      const def = map!.def;
      const p = progress(s, def);
      let unlockedNow: ArealDef | null = null;
      if (won) {
        p.cleared.push(n.id);
        view!.removeNode(n.id);
        if (p.cleared.length >= def.packs) {
          const list = arealsOf(def.faction);
          const idx = list.indexOf(def);
          const cur = s.unlocked[def.faction] ?? 1;
          if (idx + 1 < list.length && cur < idx + 2) {
            s.unlocked[def.faction] = idx + 2;
            unlockedNow = list[idx + 1]!;
          }
        }
      }
      save();
      showTerrain();
      showResult(won, battle.ms, rewards, shutDown.length, unlockedNow, p.cleared.length >= def.packs && won);
    },
  });
}

function showResult(won: boolean, ms: number, r: FightRewards, shut: number, unlocked: ArealDef | null, arealDone: boolean): void {
  const s = game();
  const lines: Node[] = [h('h3', {}, won ? 'Sieg' : 'Niederlage'), h('p', { class: 'muted' }, `Kampfdauer ${(ms / 1000).toFixed(0)} s${shut ? ` · ${shut} ARCs abgeschaltet` : ''}`)];
  if (won) {
    lines.push(h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, 'Rudel-Beute'), h('div', { class: 'sub' }, costText(r.loot)))));
    if (r.cache) lines.push(h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, 'Loot-Cache (Normal)'), h('div', { class: 'sub' }, 'Öffnen im Lager'))));
    for (const w of r.wrecks)
      lines.push(h('div', { class: 'card selected' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, `Wrack gefangen: ${arcById(w.arcId).name} · ${FRAME_NAMES[w.frame]}`), h('div', { class: 'sub' }, 'In der Sammlung reparieren oder recyceln'))));
    if (!r.wrecks.length) lines.push(h('p', { class: 'muted' }, `Kein Fang (Chance war ${(r.chanceBeforePm / 10).toFixed(0)} %${shut ? ' ×3 je abgeschaltetem ARC' : ''}). Nächste Chance: ${(s.catch.chancePm / 10).toFixed(0)} %.`));
  } else lines.push(h('p', {}, 'Das Rudel bleibt im Terrain. Passe Squad oder Aufstellung an und versuche es erneut.'));
  if (s.catch.rebondCooldown > 0) lines.push(h('p', { class: 'muted' }, `Rebond-Impuls lädt: noch ${s.catch.rebondCooldown} Kämpfe.`));
  if (arealDone) lines.push(h('p', {}, `Areal befreit!${unlocked ? ` Neues Areal: ${unlocked.name}.` : ''}`));
  lines.push(h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: () => (closeModal(), refreshHud()) }, 'Weiter')));
  openModal(...lines);
}

export function terrainTick(now: number, dt: number): void {
  if (active && view) view.render(dt, now);
}

export const ALL_AREALS = AREALS;
