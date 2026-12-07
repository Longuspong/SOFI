// Terrain-Screen: Einsatz in einem Areal. Frei fliegen, Ressourcen sammeln; Rudel, die das Schiff sehen, kommen näher → Kampf.
// Abnutzung (ENTWURF): Leben bleibt zwischen den Kämpfen beschädigt, ausgefallene ARCs fehlen bis zum Hangar.
import type { Placement } from '../sim/battle';
import { autoFormation } from '../sim/formation';
import { roundArena, withObstacles, type ArenaDef } from '../sim/arena';
import { arcById } from '../data/index';
import { addCache, applyFight, gain, type FightRewards } from '../meta/economy';
import { endMission, hpPmOf, isDown, ready, recordFight, roster, startMission, suggestFighters } from '../meta/mission';
import { MAX_HANGAR, ownedArc, type GameState } from '../meta/state';
import {
  AREALS,
  arealSeed,
  arealsOf,
  blockedAt,
  buildNav,
  coreId,
  FIGHT_MAX,
  findPath,
  generateAreal,
  packCount,
  REVIER,
  SIGHT,
  ZONE_LOOT_PM,
  ZONE_NAMES,
  type ArealDef,
  type ArealMap,
  type Nav,
  type TerrainNode,
} from '../meta/world';
import { TerrainView } from '../render/terrain-view';
import { openBattle } from './battle-screen';
import { $, closeModal, h, openModal, toast } from './dom';
import { formationSvg } from './formation';
import { CLASS_NAMES, costText, FRAME_NAMES } from './labels';
import { resourceBar } from './menus';
import { game, save } from './store';

type PackNode = Extract<TerrainNode, { kind: 'pack' }>;

let view: TerrainView | null = null;
let map: ArealMap | null = null;
let active = false;
let nav: Nav | null = null;
let onLeave: () => void = () => {};

export function initTerrain(leave: () => void): void {
  onLeave = leave;
  $('t-back').addEventListener('click', () => shipMenu());
  const canvas = $<HTMLCanvasElement>('terrain-view');
  let down: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }));
  canvas.addEventListener('pointerup', (e) => {
    if (!active || !view || !$('modal').hidden) return;
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) return;
    const p = view.pick(e.clientX, e.clientY);
    if (p) goTo(p.x, p.z, p.node);
  });
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__terrain = { goTo, map: () => map, view: () => view };
}

function progress(s: GameState, def: ArealDef) {
  return (s.areals[def.id] ??= { run: 0, cleared: [], collected: [] });
}
function done(s: GameState): Set<string> {
  const p = progress(s, map!.def);
  return new Set([...p.cleared, ...p.collected]);
}

export function enterAreal(def: ArealDef): void {
  const s = game();
  if (!view) {
    view = new TerrainView($<HTMLCanvasElement>('terrain-view'));
    view.onArrive = (n) => arrive(n);
    view.onCollect = (n) => collect(n);
    view.onContact = (n) => contact(n);
  }
  if (!s.mission || s.mission.arealId !== def.id) startMission(s, def.id);
  progress(s, def);
  map = generateAreal(def, arealSeed(s, def));
  nav = buildNav(map);
  view.setMap(map, done(s), s.mission!.ship ?? map.start);
  save();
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

function returnToHangar(): void {
  const s = game();
  const hurt = roster(s).some((uid) => isDown(s, uid) || hpPmOf(s, uid) < 1000);
  endMission(s);
  save();
  leaveTerrain();
  toast(hurt ? 'Zurück im Hangar – alle ARCs repariert' : 'Zurück im Hangar');
}

function refreshHud(): void {
  const s = game();
  const def = map!.def;
  const p = progress(s, def);
  const packs = map!.nodes.filter((n) => n.kind === 'pack');
  const beaten = packs.filter((n) => p.cleared.includes(n.id)).length;
  $('t-title').textContent = `${def.name} · Rudel ${beaten}/${packs.length}${p.cleared.includes(coreId(map!)) ? ' · befreit' : ''}`;
  $('t-res').replaceChildren(resourceBar(s));
  const r = roster(s);
  $('t-back').textContent = `Schiff · ${ready(s).length}/${r.length} bereit`;
}

/** Schiff-Menü im Areal: Zustand der ARCs im Einsatz, Rückkehr zum Hangar. */
function shipMenu(): void {
  const s = game();
  const rows = roster(s).map((uid) => {
    const a = ownedArc(s, uid);
    if (!a) return h('span', {});
    const def = arcById(a.arcId);
    const down = isDown(s, uid);
    const pm = down ? 0 : hpPmOf(s, uid);
    const el = h(
      'div',
      { class: `card${down ? ' locked' : ''}` },
      h(
        'div',
        { class: 'grow' },
        h('div', { class: 'title' }, `${def.name} · ${FRAME_NAMES[a.frame]}`),
        h('div', { class: 'sub' }, h('span', { class: `chip cls-${def.type.arcClass}` }, CLASS_NAMES[def.type.arcClass]), down ? ' ausgefallen' : ` Leben ${Math.round(pm / 10)} %`),
        down ? null : h('i', { class: 'hpbar wide' }, h('i', { style: `width:${pm / 10}%` })),
      ),
    );
    return el;
  });
  openModal(
    h('h3', {}, 'Schiff · Einsatz'),
    h('p', { class: 'muted' }, 'Leben bleibt im Einsatz beschädigt, der Schild lädt sich voll auf. Repariert wird erst im Hangar – der Fortschritt im Areal bleibt.'),
    h('div', { class: 'list' }, ...rows),
    h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Weiterfliegen'), h('button', { class: 'primary', onclick: () => (closeModal(), returnToHangar()) }, 'Zum Hangar')),
  );
}

/** Freier Flug: Ziel antippen. Bergkämme, Flüsse und Reviere unbesiegter Rudel werden umflogen. */
function goTo(x: number, z: number, node: TerrainNode | null): void {
  const s = game();
  const from = view!.shipXZ;
  const d = done(s);
  if (node && node.kind === 'pack') {
    // Bis an den Rand des Reviers, dann Rudel ansehen
    const path = findPath(map!, nav!, from, node, d, { reach: REVIER + 1.3 });
    if (!path) {
      toast('Kein Weg dorthin – ein anderes Rudel versperrt den Pass');
      return;
    }
    $('t-hint').hidden = true;
    view!.flyRoute(path, node);
    return;
  }
  // Ziel in einem Hindernis: auf den nächsten freien Punkt ausweichen
  let tx = x;
  let tz = z;
  if (blockedAt(map!, tx, tz)) {
    let best: { x: number; z: number } | null = null;
    for (let r = 0.5; r <= 4 && !best; r += 0.5)
      for (let a = 0; a < 16 && !best; a++) {
        const px = x + Math.cos((a / 16) * Math.PI * 2) * r;
        const pz = z + Math.sin((a / 16) * Math.PI * 2) * r;
        if (!blockedAt(map!, px, pz)) best = { x: px, z: pz };
      }
    if (!best) return;
    tx = best.x;
    tz = best.z;
  }
  const path = findPath(map!, nav!, from, { x: tx, z: tz }, d);
  if (!path) {
    const around = findPath(map!, nav!, from, { x: tx, z: tz }, d, { ignorePacks: true });
    toast(around ? 'Ein Rudel versperrt den Weg – stell dich dem Kampf oder flieg woanders hin' : 'Da kommt das Schiff nicht hin');
    return;
  }
  $('t-hint').hidden = true;
  view!.flyRoute(path, null);
}

function arrive(n: TerrainNode | null): void {
  const s = game();
  s.mission!.ship = view!.shipXZ;
  save();
  // Bei einem Rudel: stehen bleiben – es hat das Schiff gesehen und kommt heran (Sichtweite)
}

/** Ein Rudel hat das Schiff erreicht: kämpfen oder abdrehen. */
function contact(n: TerrainNode): void {
  if (n.kind !== 'pack') return;
  const s = game();
  s.mission!.ship = view!.shipXZ;
  save();
  showPack(n, true);
}

/** Abdrehen: aus der Sichtweite des Rudels fliegen; es lässt das Schiff dabei kurz in Ruhe. */
function retreat(n: PackNode): void {
  const from = view!.shipXZ;
  let dx = from.x - n.x;
  let dz = from.z - n.z;
  const d = Math.hypot(dx, dz) || 1;
  dx /= d;
  dz /= d;
  const d2 = done(game());
  view!.ignore(n.id, 6);
  for (const turn of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, Math.PI]) {
    const c = Math.cos(turn);
    const sn = Math.sin(turn);
    const rx = dx * c - dz * sn;
    const rz = dx * sn + dz * c;
    const tx = n.x + rx * (SIGHT + 2.5);
    const tz = n.z + rz * (SIGHT + 2.5);
    if (blockedAt(map!, tx, tz)) continue;
    const path = findPath(map!, nav!, from, { x: tx, z: tz }, d2);
    if (path) {
      view!.flyRoute(path, null);
      return;
    }
  }
}

/** Traktorstrahl bzw. Bergbaulaser hat eine Ressource eingesammelt. */
function collect(n: TerrainNode): void {
  const s = game();
  const def = map!.def;
  const p = progress(s, def);
  if (n.kind === 'scrap') {
    gain(s, { scrap: n.amount });
    toast(`Traktorstrahl: +${n.amount} Schrott`);
  } else if (n.kind === 'ore') {
    gain(s, { ore: n.amount });
    toast(`Bergbaulaser: +${n.amount} Erz`);
  } else if (n.kind === 'cache') {
    addCache(s, def.faction, n.tier);
    toast(`${n.tier === 'large' ? 'Großer ' : ''}Loot-Cache an Bord – öffnen im Lager`);
  } else return;
  p.collected.push(n.id);
  s.mission!.ship = view!.shipXZ;
  save();
  refreshHud();
}

function packPlacements(n: PackNode): Placement[] {
  const hpPm = 1000 - n.wear * 10;
  return autoFormation(n.members.map((mb) => ({ arc: arcById(mb.arcId), frame: mb.frame }))).map((p) => ({ ...p, hpPm }));
}

function wearText(n: PackNode): string {
  if (n.wear === 0) return 'intakt – volle Stärke';
  return `Verschleiß ${n.wear} % – das Rudel startet mit ${100 - n.wear} % Leben`;
}

function showPack(n: PackNode, met = false): void {
  const enemy = packPlacements(n);
  const types = new Set(n.members.map((m) => m.arcId)).size;
  const size = Math.min(FIGHT_MAX, n.members.length);
  openModal(
    h('h3', {}, `${n.alpha ? 'Kern-Rudel' : 'Wildes Rudel'} · ${n.members.length} ARCs`),
    h('p', { class: 'muted' }, `${ZONE_NAMES[n.zone]} · ${types === 1 ? 'Monotyp-Rudel' : `gemischt aus ${types} Typen`} · Beute ×${ZONE_LOOT_PM[n.zone] / 1000}`),
    h('div', { class: `wear wear-${n.wear >= 40 ? 'high' : n.wear >= 15 ? 'mid' : n.wear > 0 ? 'low' : 'none'}` }, h('i', { style: `width:${100 - n.wear}%` }), h('span', {}, wearText(n))),
    h('div', { class: 'list' }, ...enemy.map((e) => h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, `${e.arc.name} · ${FRAME_NAMES[e.frame]}`), h('div', { class: 'sub' }, h('span', { class: `chip cls-${e.arc.type.arcClass}` }, CLASS_NAMES[e.arc.type.arcClass]), ` ${e.arc.type.name}`))))),
    h('p', { class: 'muted' }, 'Aufstellung des Rudels (unten = vorn):'),
    formationSvg(enemy.map((e, i) => ({ key: i, col: e.col, row: e.row, label: e.arc.name.slice(0, 5), cls: e.arc.type.arcClass })), { enemy: true }),
    h('p', { class: 'muted' }, met ? 'Das Rudel hat dich gestellt. Kämpfen oder abdrehen?' : 'Kommst du in Sichtweite, bemerkt dich das Rudel und kommt heran.'),
    h(
      'div',
      { class: 'actions' },
      met ? h('button', { onclick: () => (closeModal(), retreat(n)) }, 'Abdrehen') : h('button', { onclick: closeModal }, 'Weiterfliegen'),
      h('button', { class: 'primary', onclick: () => pickFighters(n, enemy, size, met) }, `Kampf (${size} gegen ${n.members.length})`),
    ),
  );
}

/** Kämpfer wählen: so viele wie das Rudel groß ist (höchstens 5), aus den einsatzbereiten ARCs. */
function pickFighters(n: PackNode, enemy: Placement[], size: number, met = false): void {
  const s = game();
  if (ready(s).length === 0) {
    toast('Keine einsatzbereiten ARCs – zurück zum Hangar');
    return;
  }
  const picked = new Set(suggestFighters(s, size));
  const draw = () => {
    const rows = roster(s).map((uid) => {
      const a = ownedArc(s, uid)!;
      const def = arcById(a.arcId);
      const down = isDown(s, uid);
      const pm = hpPmOf(s, uid);
      const on = picked.has(uid);
      const el = h(
        'div',
        { class: `card${on ? ' selected' : ''}${down ? ' locked' : ''}` },
        h(
          'div',
          { class: 'grow' },
          h('div', { class: 'title' }, `${def.name} · ${FRAME_NAMES[a.frame]}`),
          h('div', { class: 'sub' }, h('span', { class: `chip cls-${def.type.arcClass}` }, CLASS_NAMES[def.type.arcClass]), down ? ' ausgefallen' : ` Leben ${Math.round(pm / 10)} %`),
          down ? null : h('i', { class: 'hpbar wide' }, h('i', { style: `width:${pm / 10}%` })),
        ),
        h('button', {
          class: on ? 'small' : 'small primary',
          disabled: down || (!on && picked.size >= size),
          onclick: () => {
            if (on) picked.delete(uid);
            else picked.add(uid);
            draw();
          },
        }, on ? 'Raus' : 'Rein'),
      );
      return el;
    });
    openModal(
      h('h3', {}, `Kämpfer wählen (${picked.size}/${size})`),
      h('p', { class: 'muted' }, 'Leben bleibt im Einsatz beschädigt, der Schild lädt sich voll auf. Repariert wird erst im Hangar.'),
      h('div', { class: 'list' }, ...rows),
      h('div', { class: 'actions' }, h('button', { onclick: () => showPack(n, met) }, 'Zurück'), h('button', { class: 'primary', disabled: picked.size === 0, onclick: () => (closeModal(), fight(n, enemy, [...picked])) }, 'Aufstellen')),
    );
  };
  draw();
}

/** Arena gegen wilde Rudel: Kreis oder Sechseck mit Elektrozaun des Mutterschiffs (3.3, ENTWURF). */
/** Rudelkämpfe: Sechseck, 9 Felder lang (ENTWURF, 6.12.2026). */
const PACK_ARENA_SIZE = 9_000;

function packArena(n: PackNode): ArenaDef {
  const def = map!.def;
  const base = roundArena('hex', PACK_ARENA_SIZE, 'frontal', true);
  let h2 = map!.seed;
  for (const ch of n.id) h2 = Math.imul(h2 ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return withObstacles(base, h2, def.terrain === 'grove' ? 3 : def.terrain === 'dunes' ? 2 : 0);
}

function fight(n: PackNode, enemy: Placement[], uids: number[]): void {
  const s = game();
  const sq = s.squads[s.activeSquad]!;
  const fielded = uids.map((uid) => sq.formation.find((f) => f.uid === uid)!).filter(Boolean);
  const mine: Placement[] = fielded.map((f) => {
    const a = ownedArc(s, f.uid)!;
    return { arc: arcById(a.arcId), frame: a.frame, col: f.col, row: f.row, hpPm: hpPmOf(s, f.uid) };
  });
  active = false;
  $('terrain').hidden = true;
  openBattle({
    mine,
    enemy,
    wild: true,
    flee: true, // wilde ARCs fliehen unter 30 % Integrität (Review C4)
    arena: packArena(n),
    rebondReady: s.catch.rebondCooldown === 0,
    title: `${map!.def.name} · ${n.alpha ? 'Kern-Rudel' : 'Rudel'}`,
    onFormation: (placed) => {
      placed.forEach((m, i) => {
        const slot = fielded[i];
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
        retreat(n);
        return;
      }
      const won = battle.outcome === 'victory';
      // Abnutzung übernehmen (Seite 0 in Reihenfolge der Kämpfer)
      const mineUnits = battle.units.filter((u) => u.side === 0);
      recordFight(
        s,
        mineUnits.map((u, i) => ({ uid: fielded[i]!.uid, alive: u.alive, hpPm: Math.trunc((Math.max(0, u.hp) * 1000) / (u.maxHp * 1000)) })),
      );
      const packRefs = n.members.map((m) => ({ ...m }));
      const shutDown = battle.units.filter((u) => u.side === 1 && u.shutDown).map((u) => ({ arcId: u.def.id, frame: u.frame }));
      const rewards = applyFight(s, {
        won,
        usedRebond,
        faction: map!.def.faction,
        pack: packRefs,
        shutDown,
        lootPm: ZONE_LOOT_PM[n.zone],
        bonusCache: n.alpha ? 'large' : undefined,
      });
      const def = map!.def;
      const p = progress(s, def);
      let unlockedNow: ArealDef | null = null;
      let freedNow = false;
      let hangarUp = false;
      if (won) {
        p.cleared.push(n.id);
        view!.removeNode(n.id);
        s.mission!.ship = view!.shipXZ;
        if (n.alpha && !p.freed) {
          p.freed = true;
          freedNow = true;
          if (s.hangar < MAX_HANGAR) {
            s.hangar++;
            hangarUp = true;
          }
          const list = arealsOf(def.faction);
          const idx = list.indexOf(def);
          const cur = s.unlocked[def.faction] ?? 1;
          if (idx + 1 < list.length && cur < idx + 2) {
            s.unlocked[def.faction] = idx + 2;
            unlockedNow = list[idx + 1]!;
          }
        }
      }
      const wiped = ready(s).length === 0;
      save();
      if (wiped) {
        endMission(s);
        save();
        leaveTerrain();
        showResult(won, battle.ms, rewards, shutDown.length, { unlocked: unlockedNow, freed: freedNow, hangarUp, wiped: true });
        return;
      }
      showTerrain();
      if (!won) retreat(n); // verloren: das Schiff zieht sich aus der Sichtweite zurück
      showResult(won, battle.ms, rewards, shutDown.length, { unlocked: unlockedNow, freed: freedNow, hangarUp, wiped: false });
    },
  });
}

function showResult(
  won: boolean,
  ms: number,
  r: FightRewards,
  shut: number,
  o: { unlocked: ArealDef | null; freed: boolean; hangarUp: boolean; wiped: boolean },
): void {
  const s = game();
  const lines: Node[] = [h('h3', {}, won ? 'Sieg' : 'Niederlage'), h('p', { class: 'muted' }, `Kampfdauer ${(ms / 1000).toFixed(0)} s${shut ? ` · ${shut} ARCs abgeschaltet` : ''}`)];
  if (won) {
    lines.push(h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, 'Rudel-Beute'), h('div', { class: 'sub' }, costText(r.loot)))));
    if (r.cache) lines.push(h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, `Loot-Cache (${r.cache === 'large' ? 'Groß' : 'Normal'})`), h('div', { class: 'sub' }, 'Öffnen im Lager'))));
    for (const w of r.wrecks)
      lines.push(h('div', { class: 'card selected' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, `Wrack gefangen: ${arcById(w.arcId).name} · ${FRAME_NAMES[w.frame]}`), h('div', { class: 'sub' }, 'In der Sammlung reparieren oder recyceln'))));
    if (!r.wrecks.length) lines.push(h('p', { class: 'muted' }, `Kein Fang (Chance war ${(r.chanceBeforePm / 10).toFixed(0)} %${shut ? ' ×3 je abgeschaltetem ARC' : ''}). Nächste Chance: ${(s.catch.chancePm / 10).toFixed(0)} %.`));
  } else lines.push(h('p', {}, 'Das Rudel bleibt und versperrt den Weg. Kehre zum Hangar zurück und komm mit reparierten ARCs oder Verstärkung wieder.'));
  if (s.catch.rebondCooldown > 0) lines.push(h('p', { class: 'muted' }, `Rebond-Impuls lädt: noch ${s.catch.rebondCooldown} Kämpfe.`));
  if (o.freed) lines.push(h('p', {}, `Kern befreit – das Areal gehört dir!${o.unlocked ? ` Neues Areal: ${o.unlocked.name}.` : ''}${o.hangarUp ? ` Hangar +1 (jetzt ${s.hangar} Plätze).` : ''}`));
  if (o.wiped) lines.push(h('p', {}, 'Alle ARCs ausgefallen – das Schiff kehrt zum Hangar zurück. Dort wird alles repariert.'));
  lines.push(h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: () => (closeModal(), active && refreshHud()) }, 'Weiter')));
  openModal(...lines);
}

export function terrainTick(now: number, dt: number): void {
  if (active && view) {
    view.paused = !$('modal').hidden; // Menü offen: Rudel warten
    view.render(dt, now);
  }
}

export const ALL_AREALS = AREALS;
export { packCount };
