// Terrain-Screen: Einsatz in einem Areal. Frei fliegen, Ressourcen sammeln; Rudel, die das Schiff sehen, kommen näher → Kampf.
// Abnutzung (ENTWURF): Leben bleibt zwischen den Kämpfen beschädigt, ausgefallene ARCs fehlen bis zum Hangar.
import { packArena, packPlacements } from '../meta/pack-fight';
import { breakOffCost, nextEnemyPlacement, setOrder, SHIP_DELUXE_PM, SHIP_FIGHT_SIZE, SHIP_LOOT_PM, SHIP_NAMES } from '../meta/ship-fight';
import { sideTraits, TRAIT_NAMES } from '../sim/traits';
import { crashWaves, WAVE_PAUSE_MS, waveArena, wavePlacements } from '../meta/wave-fight';
import { arcById } from '../data/index';
import { addCache, addCost, applyFight, gain, PACK_LOOT_PER_ARC, PACK_LOOT_PER_DRONE, type Cost, type FightRewards } from '../meta/economy';
import { endMission, hpPmOf, isDown, nanitesOf, ready, recordFight, repairWithNanites, roster, spendNanites, startMission, type NaniteRepair } from '../meta/mission';
import { arcPortrait } from '../render/arc-portrait';
import { HANGAR, metaRng, ownedArc, type CacheTier, type GameState } from '../meta/state';
import { exemplarLabel } from '../meta/exemplar';
import { takeEnergyCore, type EnergyCoreResult } from '../meta/energy-core';
import { CONDUIT_CORE_SIZE, CONDUIT_TIME_S, conduitFailCost, conduitSeed, conduitSquareSize, generateConduit } from '../meta/conduit';
import { CONDUIT_NAMES, conduitHint, openConduit } from './conduit-screen';
import {
  AREALS,
  arealSeed,
  arealsOf,
  blockedAt,
  buildNav,
  COLLECT_RANGE,
  coreId,
  energyCoreId,
  PACK_SQUAD,
  findPath,
  generateMap,
  packCount,
  REVIER,
  SIGHT,
  STORY_AREALS,
  FREIGHTER,
  ZONE_LOOT_PM,
  type ArealDef,
  type ArealMap,
  type Nav,
  type TerrainNode,
} from '../meta/world';
import { TerrainView } from '../render/terrain-view';
import { FREIGHTER_CORE_LINE, FREIGHTER_FIGHTS, picksNeeded, type FreighterPicks, type StationRole } from '../meta/freighter';
import { freighterArena, securityKinds, securityPlacements, tutorialTeam } from '../meta/freighter-fight';
import { openBattle, type RosterArc } from './battle-screen';
import { beatsFor, type ScriptTrigger } from '../data/freighter-script';
import { commOpen, say, setMonarcName } from './comm';
import { finishFreighter } from '../meta/tutorial';
import { $, closeModal, h, openLockedModal, openModal, toast } from './dom';
import { abilityName, ARC_PASSIVE_NAMES, CLASS_NAMES, costText, PASSIVE_NAMES } from './labels';
import { resourceBar } from './menus';
import { game, save } from './store';

type PackNode = Extract<TerrainNode, { kind: 'pack' }>;
type CacheNode = Extract<TerrainNode, { kind: 'cache' }>;

let view: TerrainView | null = null;
let map: ArealMap | null = null;
let active = false;
let nav: Nav | null = null;
let onLeave: () => void = () => {};

export function initTerrain(leave: () => void): void {
  onLeave = leave;
  $('t-back').addEventListener('click', () => { if (!commOpen() && !crashing) shipMenu(); });
  const canvas = $<HTMLCanvasElement>('terrain-view');
  let down: { x: number; y: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }));
  canvas.addEventListener('pointerup', (e) => {
    if (!active || !view || !$('modal').hidden) return;
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) return;
    const p = view.pick(e.clientX, e.clientY);
    if (p) goTo(p.x, p.z, p.node);
  });
  if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__terrain = { goTo, map: () => map, view: () => view, state: () => game(), save, enter: (id: string) => { const d = [...AREALS, ...STORY_AREALS].find((a) => a.id === id); if (d) enterAreal(d); } };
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
    // Energiekern: erst nach der Kern-Herausforderung (Kern-Rudel, Wellenrudel, Harpunier bzw. Kern-Rätsel geschafft);
    // verschlüsselter Cache: erst nach seinem Leitungs-Rätsel
    view.canCollect = (n) => {
      const p = progress(game(), map!.def);
      if (n.kind === 'energyCore') return p.cleared.includes(coreId(map!));
      if (n.kind === 'cache' && n.locked) return !!p.opened?.includes(n.id);
      return true;
    };
  }
  if (!s.mission || s.mission.arealId !== def.id) startMission(s, def.id);
  progress(s, def);
  map = generateMap(def, arealSeed(s, def), progress(s, def).picks);
  nav = buildNav(map);
  // Gespeicherte Position nicht mehr flugfähig (z. B. Areal neu erzeugt): zurück zum Einstieg
  const at = s.mission!.ship;
  view.setMap(map, done(s), at && !blockedAt(map, at.x, at.z) ? at : map.start);
  save();
  showTerrain();
  if (def.layout === 'frachter') freighterIntro();
  else view.setDocked(false, true);
}

/** Längster Nickname (Zeichen, PH). */
const NICK_MAX = 16;

/**
 * Anfang des Frachters (Tutorial Schritt 5, Skript A0): Kurzschluss → Nickname → Schiffs-Check → Durchsage 1 → Abdocken.
 * Bis zum Abdocken ist der Kiel angedockt und fliegt nicht; danach (gemerkt als seen 'undock') startet er frei.
 */
function freighterIntro(): void {
  const s = game();
  setMonarcName(s.nickname);
  const p = progress(s, FREIGHTER);
  if (p.seen?.includes('undock')) {
    view!.setDocked(false, true);
    beat('enter'); // nur falls noch nicht gesehen
    return;
  }
  view!.setDocked(true);
  $('t-hint').hidden = true; // Bedienhinweis erst nach dem Abdocken (liegt sonst unter der Funkbox)
  glitch(() =>
    beat('wake', () =>
      nicknamePrompt(() =>
        shipCheck(() =>
          beat('checked', () =>
            beat('enter', () => {
              view!.setDocked(false);
              (p.seen ??= []).push('undock');
              save();
              $('t-hint').hidden = false;
              toast('Abgedockt – Ziel antippen, das Schiff fliegt hin');
            }),
          ),
        ),
      ),
    ),
  );
}

/** Kurzschluss: der Bildschirm flackert (1,2 s), dann geht es weiter. */
function glitch(then: () => void): void {
  const el = h('div', { class: 'glitch' });
  document.body.append(el);
  setTimeout(() => {
    el.remove();
    then();
  }, 1200);
}

/** Nickname eingeben (Skript A0, vor dem Schiffs-Check, Nutzer 15.12.2026). */
function nicknamePrompt(then: () => void): void {
  const s = game();
  const input = h('input', { type: 'text', maxlength: NICK_MAX, placeholder: 'Name', value: s.nickname ?? '', 'aria-label': 'Name des Monarc', autocomplete: 'off', class: 'nick' }) as HTMLInputElement;
  const ok = h('button', { class: 'primary' }, 'Bestätigen') as HTMLButtonElement;
  const check = () => (ok.disabled = input.value.trim().length === 0);
  input.addEventListener('input', check);
  check();
  const confirm = () => {
    const name = input.value.trim().slice(0, NICK_MAX);
    if (!name) return;
    s.nickname = name;
    setMonarcName(name);
    save();
    closeModal();
    then();
  };
  ok.addEventListener('click', confirm);
  input.addEventListener('keydown', (e) => e.key === 'Enter' && confirm());
  openLockedModal(h('h3', {}, 'Wer bist du?'), h('p', { class: 'muted' }, `Gib dir einen Namen (höchstens ${NICK_MAX} Zeichen).`), input, h('div', { class: 'actions' }, ok));
  setTimeout(() => input.focus(), 50);
}

/**
 * Schiffs-Check des Kiel (Skript A0): Punkte erscheinen nacheinander und werden abgehakt. Hangar 0/5 und die
 * Rebond-Antenne (offline, F6: Fangen lernt man am Außenposten) sind die beiden roten Punkte.
 */
function shipCheck(then: () => void): void {
  const items: [string, string, boolean][] = [
    ['Naniten', 'Versorgung durch den Frachter', true],
    ['Triebwerke', 'bereit', true],
    ['Traktorstrahl', 'bereit', true],
    ['Hangar', `0 / ${HANGAR} · keine ARCs an Bord`, false],
    ['Rebond-Antenne', 'offline', false],
  ];
  const rows = items.map(([name, note, ok], i) =>
    h('div', { class: `chk ${ok ? 'ok' : 'bad'}`, style: `--i:${i}` }, h('span', { class: 'mark', 'aria-label': ok ? 'in Ordnung' : 'Fehler' }, ok ? '✓' : '✗'), h('b', {}, name), h('span', { class: 'muted' }, note)),
  );
  const next = h('button', { class: 'primary', onclick: () => (closeModal(), then()) }, 'Weiter') as HTMLButtonElement;
  next.style.animationDelay = `${items.length * 0.45}s`;
  next.classList.add('chk-next');
  openLockedModal(h('h3', {}, 'Schiffs-Check · Kiel'), h('div', { class: 'checklist' }, ...rows), h('div', { class: 'actions' }, next));
}

/**
 * Frachter (Tutorial Schritt 4): Durchsagen und Sätze zu einem Auslöser zeigen (jede einmal je Durchgang, gemerkt in
 * ArealProgress.seen); then danach bzw. sofort, wenn nichts zu sagen ist.
 */
function beat(on: ScriptTrigger, then?: () => void): void {
  const s = game();
  if (map?.def.layout !== 'frachter') {
    then?.();
    return;
  }
  const p = progress(s, map.def);
  const beats = beatsFor(on, p.seen ?? []);
  for (const b of beats) if (!b.repeat) (p.seen ??= []).push(b.id);
  if (beats.length) save();
  say(beats.flatMap((b) => b.lines), then);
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
  if (map?.def.layout === 'frachter') {
    endMission(s);
    save();
    leaveTerrain();
    toast('Frachter verlassen – der Fortschritt bleibt');
    return;
  }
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
  const coreTaken = p.collected.includes(energyCoreId(map!));
  const challengeDone = p.cleared.includes(coreId(map!));
  if (def.layout === 'frachter') {
    const team = Object.values(p.picks ?? {}).map((id) => arcById(id).name);
    $('t-title').textContent = lineReady(s) ? 'Frachter · Kernsektor · Kernleitung kappen' : `Frachter · Kämpfe ${beaten}/${packs.length} · Team: ${team.join(', ') || '–'}`;
  }
  else $('t-title').textContent = `${def.name} · Rudel ${beaten}/${packs.length}${coreTaken ? ' · Energiekern geholt' : challengeDone ? ' · Energiekern frei' : ''}`;
  $('t-res').replaceChildren(resourceBar(s));
  const r = roster(s);
  // Frachter: es kämpft nur das Tutorial-Team, immer voll repariert
  $('t-back').textContent = def.layout === 'frachter' ? `Schiff · Team ${Object.keys(p.picks ?? {}).length}/3` : `Schiff · ${ready(s).length}/${r.length} bereit`;
}

function nanitePct(s: GameState): number {
  const [n, max] = nanitesOf(s);
  return Math.round((n * 100) / Math.max(1, max));
}

/** Schiff-Menü im Areal: Zustand der ARCs im Einsatz, Rückkehr zum Hangar. */
function shipMenu(): void {
  const s = game();
  // Frachter (Tutorial): das Tutorial-Team statt des Aufgebots; Naniten unbegrenzt
  if (map!.def.layout === 'frachter') {
    const team = tutorialTeam(picksOf(s));
    openModal(
      h('h3', {}, 'Schiff · Frachter'),
      h('p', { class: 'muted' }, 'Die Naniten des Frachters reparieren dein Team nach jedem Kampf vollständig. Der Fortschritt im Frachter bleibt, wenn du ihn verlässt.'),
      h('div', { class: 'list' }, ...(team.length
        ? team.map((t) => {
          const def = arcById(t.arcId);
          return h('div', { class: 'card' }, h('div', { class: 'grow' },
            h('div', { class: 'title' }, `${def.name} · ${def.weapons.signature.name}`),
            h('div', { class: 'sub' }, h('span', { class: `chip cls-${def.type.arcClass}` }, CLASS_NAMES[def.type.arcClass]), ' Leben 100 %')));
        })
        : [h('p', {}, 'Noch keine ARCs an Bord. Übernimm an der Station einen.')])),
      h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Weiterfliegen'), h('button', { class: 'primary', onclick: () => (closeModal(), returnToHangar()) }, 'Frachter verlassen')),
    );
    return;
  }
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
        h('div', { class: 'title' }, `${def.name} · ${def.weapons.signature.name}`),
        h('div', { class: 'sub' }, h('span', { class: `chip cls-${def.type.arcClass}` }, CLASS_NAMES[def.type.arcClass]), down ? ' ausgefallen' : ` Leben ${Math.round(pm / 10)} %`),
        down ? null : h('i', { class: 'hpbar wide' }, h('i', { style: `width:${pm / 10}%` })),
      ),
    );
    return el;
  });
  openModal(
    h('h3', {}, 'Schiff · Einsatz'),
    h('p', { class: 'muted' }, `Leben bleibt im Einsatz beschädigt, der Schild lädt sich voll auf. Nach jedem Kampf reparieren die Naniten verletzte ARCs, solange der Vorrat reicht (noch ${nanitePct(s)} %). Ausgefallene ARCs und den Rest repariert der Hangar – der Fortschritt im Areal bleibt.`),
    h('div', { class: 'list' }, ...rows),
    h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Weiterfliegen'), h('button', { class: 'primary', onclick: () => (closeModal(), returnToHangar()) }, 'Zum Hangar')),
  );
}

/** Freier Flug: Ziel antippen. Bergkämme und Flüsse werden umflogen; Reviere unbesiegter Rudel möglichst auch,
 *  sie sperren aber nicht (7.12.2026: mit Tempo zwischen Rudeln durchschlängeln). */
function goTo(x: number, z: number, node: TerrainNode | null): void {
  if (view!.docked || crashing) return; // Frachter: noch angedockt (Intro) bzw. Absturz läuft
  const s = game();
  const from = view!.shipXZ;
  const d = done(s);
  if (node && node.kind === 'energyCore' && !view!.canCollect(node)) toast('Der Energiekern ist noch geschützt – erst die Kern-Herausforderung schaffen');
  // Leitungs-Rätsel: zur Konsole bzw. zum verschlüsselten Cache fliegen, dort öffnet sich das Rätsel
  if (node && (node.kind === 'conduit' || (node.kind === 'cache' && node.locked && !view!.canCollect(node)))) {
    if (node.kind === 'cache' && progress(s, map!.def).sealed?.includes(node.id)) {
      toast('Dieser Cache bleibt in diesem Durchgang verschlüsselt');
      return;
    }
    const path = findPath(map!, nav!, from, node, d, { reach: COLLECT_RANGE - 1 });
    if (!path) {
      toast('Da kommt das Schiff nicht hin');
      return;
    }
    $('t-hint').hidden = true;
    view!.flyRoute(path, node);
    return;
  }
  // Übernahme-Station (Tutorial): hinfliegen, dort öffnet sich die Station
  if (node && node.kind === 'station') {
    const path = findPath(map!, nav!, from, node, d, { reach: 3 });
    if (!path) {
      toast('Da kommt das Schiff nicht hin');
      return;
    }
    $('t-hint').hidden = true;
    view!.flyRoute(path, node);
    return;
  }
  // Kernleitung (Schritt 7): erst nach Saboto
  if (node && node.kind === 'coreLine') {
    if (!lineReady(s)) {
      toast('Der Kernsektor ist noch bewacht.');
      return;
    }
    const path = findPath(map!, nav!, from, node, d, { reach: 3 });
    if (!path) {
      toast('Da kommt das Schiff nicht hin');
      return;
    }
    $('t-hint').hidden = true;
    view!.flyRoute(path, node);
    return;
  }
  if (node && node.kind === 'pack' && node.gated) {
    toast('Die Schranke ist zu. Übernimm zuerst an der Station einen ARC.');
    return;
  }
  if (node && node.kind === 'pack') {
    // Bis an den Rand des Reviers, dann Rudel ansehen
    const path = findPath(map!, nav!, from, node, d, { reach: REVIER + 1.3 });
    if (!path) {
      toast('Da kommt das Schiff nicht hin');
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
    toast('Da kommt das Schiff nicht hin');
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
  if (n?.kind === 'conduit') coreConduit(n);
  else if (n?.kind === 'station') stationPrompt(n);
  else if (n?.kind === 'coreLine' && lineReady(s) && !crashing) coreLinePrompt();
  else if (n?.kind === 'cache' && n.locked && !view!.canCollect(n)) cachePrompt(n);
}

/**
 * Kern-Rätsel (Leitungs-Rätsel im Sechseck, 15.12.2026): gelöst = Kern-Herausforderung geschafft, der Energiekern
 * ist frei. Zeit abgelaufen (oder aufgegeben) = Naniten-Abzug (PH) und sofort ein neues Rätsel. Reicht der
 * Vorrat nicht mehr für einen Versuch, geht es erst nach der Rückkehr zum Hangar weiter.
 */
function coreConduit(n: TerrainNode, confirmed = false): void {
  const s = game();
  const def = map!.def;
  const p = progress(s, def);
  if (p.cleared.includes(n.id)) return;
  const [nan, max] = nanitesOf(s);
  const cost = conduitFailCost(max);
  const costPct = Math.round((cost * 100) / Math.max(1, max));
  if (nan < cost) {
    openModal(
      h('h3', {}, 'Naniten reichen nicht'),
      h('p', {}, `Ein Versuch am Kern-Rätsel riskiert ${costPct} % der Naniten, im Vorrat sind noch ${nanitePct(s)} %. Kehre zum Hangar zurück und komm mit vollem Vorrat wieder.`),
      h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: closeModal }, 'OK')),
    );
    return;
  }
  const N = CONDUIT_NAMES[def.faction];
  // Erst fragen (Nutzer 15.12.2026: nicht unvorbereitet ins Rätsel); nach dem Scheitern direkt das neue Rätsel
  if (!confirmed) {
    openModal(
      h('h3', {}, `${def.name} · Kern-Rätsel`),
      h('p', {}, `${N.med} vom ${N.src} aus leiten, bis alle ${N.tgt} versorgt sind. Zeit ${mmss(CONDUIT_TIME_S.hex)} min, Züge frei. Läuft die Zeit ab, kostet das ${costPct} % der Naniten; danach kommt sofort ein neues Rätsel.`),
      h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Weiterfliegen'), h('button', { class: 'primary', onclick: () => (closeModal(), coreConduit(n, true)) }, 'Rätsel starten')),
    );
    return;
  }
  const puzzle = generateConduit('hex', CONDUIT_CORE_SIZE, conduitSeed(map!.seed, n.id, p.conduitTries ?? 0), def.faction);
  openConduit(puzzle, {
    title: `${def.name} · Kern-Rätsel`,
    sub: `${N.src} → alle ${N.tgt} mit ${N.med} versorgen`,
    hint: `${conduitHint(puzzle)} Scheitern kostet ${costPct} % der Naniten.`,
    onEnd: (won) => {
      if (won) {
        p.cleared.push(n.id);
        view!.removeNode(n.id);
        save();
        refreshHud();
        openModal(
          h('h3', {}, 'Kern-Herausforderung geschafft'),
          h('p', {}, `${N.med} erreicht alle ${N.tgt}. Der Energiekern über dem Kernstück ist frei – flieg hin, der Traktorstrahl holt ihn.`),
          h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: closeModal }, 'Weiter')),
        );
        return;
      }
      const used = spendNanites(s, cost);
      p.conduitTries = (p.conduitTries ?? 0) + 1;
      save();
      refreshHud();
      const again = nanitesOf(s)[0] >= cost;
      openModal(
        h('h3', {}, 'Zeit abgelaufen'),
        h('p', {}, `Naniten −${Math.round((used * 100) / Math.max(1, max))} % (Vorrat jetzt ${nanitePct(s)} %). ${again ? 'Sofort folgt ein neu erzeugtes Rätsel.' : 'Für einen weiteren Versuch reicht der Vorrat nicht – erst zurück zum Hangar.'}`),
        h('div', { class: 'actions' },
          h('button', { onclick: closeModal }, again ? 'Später' : 'OK'),
          again ? h('button', { class: 'primary', onclick: () => (closeModal(), coreConduit(n, true)) }, 'Neues Rätsel') : null),
      );
    },
  });
}

const mmss = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

/**
 * Am verschlüsselten Cache: erst fragen, ob das Rätsel jetzt starten soll (Nutzer 15.12.2026: wer den Cache übersieht
 * oder unvorbereitet ist, soll ihn nicht verlieren). „Weiterfliegen“ lässt ihn verschlüsselt liegen; antippen fragt erneut.
 */
function cachePrompt(n: CacheNode): void {
  const N = CONDUIT_NAMES[map!.def.faction];
  openModal(
    h('h3', {}, 'Verschlüsselter Cache'),
    h('p', {}, `Ein Leitungs-Rätsel sichert diesen Loot-Cache: ${N.med} vom ${N.src} aus leiten, bis alle ${N.locks} versorgt sind. Zeit ${mmss(CONDUIT_TIME_S.square)} min, Züge frei. Nur ein Versuch je Durchgang – scheitert er, bleibt der Cache zu.`),
    h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Weiterfliegen'), h('button', { class: 'primary', onclick: () => (closeModal(), cacheConduit(n)) }, 'Rätsel starten')),
  );
}

/**
 * Verschlüsselter Cache (Leitungs-Rätsel im Quadrat, 15.12.2026): gelöst = der Traktorstrahl holt ihn;
 * gescheitert = keine Strafe, aber für diesen Durchgang zu (kein zweiter Versuch).
 */
function cacheConduit(n: CacheNode): void {
  const s = game();
  const def = map!.def;
  const p = progress(s, def);
  if (p.sealed?.includes(n.id) || p.opened?.includes(n.id)) return;
  const N = CONDUIT_NAMES[def.faction];
  const puzzle = generateConduit('square', conduitSquareSize(n.zone), conduitSeed(map!.seed, n.id, 0), def.faction);
  openConduit(puzzle, {
    title: 'Verschlüsselter Cache',
    sub: `${N.src} → alle ${N.locks} (${N.med})`,
    hint: `${conduitHint(puzzle)} Nur ein Versuch je Durchgang.`,
    onEnd: (won) => {
      if (won) (p.opened ??= []).push(n.id);
      else (p.sealed ??= []).push(n.id);
      save();
      closeModal();
      toast(won ? 'Cache entschlüsselt – der Traktorstrahl holt ihn' : 'Der Cache bleibt in diesem Durchgang verschlüsselt');
    },
  });
}

const ROLE_NAMES: Record<StationRole, string> = { frontliner: 'Frontliner', support: 'Support', dps: 'DPS' };

/** Übernommene ARCs des Tutorials (Frachter). */
function picksOf(s: GameState): FreighterPicks {
  return (progress(s, FREIGHTER).picks ??= {});
}

/**
 * Übernahme-Station im Frachter (Tutorial, Schritt 2, Nutzer 15.12.2026): zwei Kapseln mit je einem ARC.
 * Antippen öffnet die Kapsel und zeigt die Details; „Übernehmen“ bestätigt, oder man tippt die andere Kapsel an.
 * Übernommene ARCs gehören zum Tutorial-Team (ArealProgress.picks), nicht zum Aufgebot.
 */
function stationPrompt(n: Extract<TerrainNode, { kind: 'station' }>): void {
  const s = game();
  if (n.picked) {
    openModal(
      h('h3', {}, `Station · ${ROLE_NAMES[n.role]}`),
      h('p', {}, `${arcById(n.picked).name} ist an Bord. Die zweite Kapsel bleibt verschlossen.`),
      h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: closeModal }, 'Weiter')),
    );
    return;
  }
  let chosen: string | null = null;
  const detail = h('div', { class: 'takeover-detail' }, h('p', { class: 'muted' }, 'Tippe eine Kapsel an, um sie zu öffnen.'));
  const confirm = h('button', { class: 'primary', disabled: true }, 'Übernehmen') as HTMLButtonElement;
  const pods = n.options.map((id) => {
    const def = arcById(id);
    const pic = arcPortrait(id, 112, 112, true);
    const pod = h('button', { class: 'pod', 'aria-label': def.name }, pic ?? h('span', {}, '?'), h('b', {}, def.name)) as HTMLButtonElement;
    pod.addEventListener('click', () => {
      chosen = id;
      for (const p of pods) p.classList.toggle('open', p === pod);
      confirm.disabled = false;
      confirm.textContent = `${def.name} übernehmen`;
      detail.replaceChildren(...arcInfo(id));
    });
    return pod;
  });
  confirm.addEventListener('click', () => {
    if (!chosen) return;
    picksOf(s)[n.role] = chosen;
    closeModal();
    // Karte neu: Kapsel offen, Gegner im Frachtraum = der nicht gewählte ARC (F3)
    map = generateMap(map!.def, map!.seed, picksOf(s));
    nav = buildNav(map); // Schranke offen: neue Wege
    view!.setMap(map, done(s), view!.shipXZ);
    s.mission!.ship = view!.shipXZ;
    save();
    refreshHud();
    toast(`${arcById(chosen).name} übernommen · die Schranke öffnet sich`);
    beat(`pick:${n.role}`);
  });
  openModal(
    h('h3', {}, `Station · ${ROLE_NAMES[n.role]}`),
    h('p', {}, `Zwei Kapseln, ein ${ROLE_NAMES[n.role]}. Nur einen kannst du übernehmen.`),
    h('div', { class: 'pods' }, ...pods),
    detail,
    h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Später'), confirm),
  );
}

/** Details eines ARCs in der Kapsel: Klasse, Typ, Grundwerte, Passiven, Waffe (wie in der Sammlung). */
function arcInfo(id: string): Node[] {
  const def = arcById(id);
  const st = def.stats;
  const w = def.weapons.signature;
  return [
    h('div', {}, h('span', { class: `chip cls-${def.type.arcClass}` }, CLASS_NAMES[def.type.arcClass]), ` ${def.type.name}`),
    h('p', {}, `Integrität ${st.integrity} · Tempo ${st.speed} · Rüstung ${st.armor} · Power ${(st.power / 10).toFixed(0)} %`),
    h('p', {}, `Typ-Passive: ${PASSIVE_NAMES[def.type.passive.kind]} · ARC-Passive: ${ARC_PASSIVE_NAMES[def.arcPassive.kind]}`),
    h('p', {}, `Waffe: ${w.name} (${w.damageType === 'kinetic' ? 'kinetisch' : 'Energie'}, Reichweite ${w.range / 1000}) · Fähigkeit ${abilityName(w)}`),
  ];
}

/**
 * Sperre ohne genug ARCs (Rückfallebene; die Schranken lassen das eigentlich nicht zu): Hinweis, das Schiff dreht ab.
 */
function teamMissing(n: PackNode): void {
  const need = picksNeeded(n.id);
  const have = Object.keys(picksOf(game())).length;
  openModal(
    h('h3', {}, n.security ? 'Security-Sperre' : 'Gesperrt'),
    h('p', {}, have === 0 ? 'Ohne ARCs an Bord kommst du hier nicht vorbei. Übernimm zuerst an der Station einen ARC.' : `Dafür brauchst du ${need} ARCs an Bord. Übernimm an der Station den nächsten.`),
    h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: () => (closeModal(), retreat(n)) }, 'Zurück')),
  );
}

/** Titel eines Frachter-Kampfs (Sperre, Frachtraum, Kernsektor). */
function freighterFightTitle(n: PackNode): string {
  const i = FREIGHTER_FIGHTS.findIndex((f) => f.id === n.id);
  if (n.security) return `Frachter · Security-Sperre ${i + 1}`;
  if (n.alpha) return `Frachter · Kernsektor · ${arcById(n.members[0]!.arcId).name}`;
  return `Frachter · Frachtraum · ${arcById(n.members[0]!.arcId).name}`;
}

/**
 * Kampf im Frachter (Tutorial Schritt 3 und 6, 15.12.2026), für alle sechs Kämpfe gleich: nur das Tutorial-Team
 * (ArealProgress.picks), immer voll repariert (Naniten unbegrenzt), freies Setzen in der Arena mit Frachtkisten (F4),
 * kein Fang (Rebond-Antenne offline, F6), keine Kernschmelze.
 * Gegner: Security-Drohnen (Sperren 1–3) bzw. ein Rudel aus 1 ARC + Drohnen (Frachtraum: der nicht gewählte ARC, F3;
 * Kernsektor: Saboto), ohne Verschleiß.
 * Sieg: Weg frei, Schrott (F8). Niederlage: sofort nochmal, voll repariert (F2). Zeitlimit (240 s): der Gegner zieht sich
 * zurück, der Weg ist frei, keine Beute (das Tutorial hängt nie fest).
 */
function tutorialFight(n: PackNode): void {
  const s = game();
  const picks = picksOf(s);
  const team = tutorialTeam(picks);
  const seed = packSeed(n);
  const arena = freighterArena(seed);
  const enemy = n.security ? securityPlacements(securityKinds(n.security, picks), arena) : packPlacements(n, arena, seed ^ 0x9e37);
  const rosterArcs: RosterArc[] = team.map((t, i) => ({ key: i, arc: arcById(t.arcId), hpPm: 1000, col: i, row: 0 }));
  active = false;
  $('terrain').hidden = true;
  openBattle({
    mine: [],
    enemy,
    roster: rosterArcs,
    fielded: [],
    fieldMax: team.length,
    free: true,
    locked: true,
    wild: true,
    noCatch: true, // Rebond-Antenne offline (F6)
    traits: [true, false],
    arena,
    meltdown: false,
    rebondReady: false,
    title: freighterFightTitle(n),
    onEnd: ({ battle, retreated }) => {
      showTerrain();
      if (retreated) {
        retreat(n);
        return;
      }
      const won = battle.outcome === 'victory';
      const timeout = battle.outcome === 'retreat';
      if (won || timeout) {
        let loot: Cost = {};
        if (won) {
          for (let i = 0; i < n.members.length; i++) loot = addCost(loot, PACK_LOOT_PER_ARC('factory10'));
          for (let i = 0; i < n.drones.length; i++) loot = addCost(loot, PACK_LOOT_PER_DRONE);
          gain(s, loot);
        }
        progress(s, map!.def).cleared.push(n.id);
        view!.removeNode(n.id);
        s.mission!.ship = view!.shipXZ;
        save();
        const foe = n.security ? 'Die Drohnen ziehen' : `${arcById(n.members[0]!.arcId).name} zieht`;
        openModal(
          h('h3', {}, won ? 'Sieg' : `${foe} sich zurück`),
          h('p', { class: 'muted' }, `Kampfdauer ${(battle.ms / 1000).toFixed(0)} s`),
          won ? h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, 'Beute'), h('div', { class: 'sub' }, costText(loot)))) : h('p', {}, 'Der Weg ist frei.'),
          h('p', { class: 'muted' }, 'Die Naniten des Frachters reparieren dein Team vollständig.'),
          h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: () => (closeModal(), refreshHud(), beat(`clear:${n.id}`, () => n.alpha && toast('Flieg zur Kernleitung am Reaktor und kappe sie'))) }, 'Weiter')),
        );
        return;
      }
      // Niederlage: sofort wiederholen, voll repariert (F2); erst der Satz des Monarc
      beat('defeat', () => openModal(
        h('h3', {}, 'Niederlage'),
        h('p', {}, 'Die Naniten des Frachters reparieren dein Team vollständig. Versuch es gleich noch einmal, vielleicht mit einer anderen Aufstellung.'),
        h('div', { class: 'actions' },
          h('button', { onclick: () => (closeModal(), retreat(n)) }, 'Zurück'),
          h('button', { class: 'primary', onclick: () => (closeModal(), tutorialFight(n)) }, 'Nochmal')),
      ));
    },
  });
}

/** Kernleitung anfliegbar: Saboto (Kernsektor, letzter Kampf) ist besiegt. */
function lineReady(s: GameState): boolean {
  return map?.def.layout === 'frachter' && progress(s, FREIGHTER).cleared.includes(FREIGHTER_FIGHTS[FREIGHTER_FIGHTS.length - 1]!.id);
}

/**
 * Kernleitung (Tutorial Schritt 7, Skript A5): der Monarc hält den Befehl „Cut its power supply“ für seinen. Kappen
 * beschädigt den Energiekern → Alarm, Durchsage „Core failure“, Absturz.
 */
function coreLinePrompt(): void {
  openModal(
    h('h3', {}, 'Kernleitung'),
    h('p', {}, 'Die Leitung führt vom Reaktor zum Kern. Hier zieht der Eindringling seine Energie ab – sagt jedenfalls der Bordcomputer.'),
    h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Später'), h('button', { class: 'primary', onclick: () => (closeModal(), cutCoreLine()) }, 'Leitung kappen')),
  );
}

/** Absturz läuft (Kernleitung gekappt): keine Eingaben mehr im Frachter, nichts doppelt. */
let crashing = false;

function cutCoreLine(): void {
  if (crashing) return;
  crashing = true;
  view!.cutCoreLine();
  const alarm = h('div', { class: 'alarm' });
  document.body.append(alarm);
  setTimeout(() => beat('cut', () => crash(alarm)), 900);
}

/**
 * Absturz (Schritt 7): Bild wackelt und wird schwarz, dann Bruchlandung auf Solaria. Das Tutorial-Team kommt in den
 * Hangar, der Frachter ist erledigt (einmalig), weiter auf der Akt-Karte.
 */
function crash(alarm: HTMLElement): void {
  const s = game();
  const fade = h('div', { class: 'crash-fade' });
  document.body.append(fade);
  $('terrain').classList.add('shake');
  setTimeout(() => {
    const team = tutorialTeam(picksOf(s));
    const r = finishFreighter(s);
    save();
    $('terrain').classList.remove('shake');
    alarm.remove();
    crashing = false;
    leaveTerrain(); // zurück auf die Akt-Karte
    openLockedModal(
      h('h3', {}, 'Bruchlandung auf Solaria'),
      h('p', {}, 'Der Frachter ist abgestürzt. Der Kiel hat es überstanden, und dein Team auch.'),
      h('div', { class: 'list' }, ...team.map((t) => {
        const def = arcById(t.arcId);
        return h('div', { class: 'card' }, h('div', { class: 'grow' },
          h('div', { class: 'title' }, def.name),
          h('div', { class: 'sub' }, h('span', { class: `chip cls-${def.type.arcClass}` }, CLASS_NAMES[def.type.arcClass]), r.owned.includes(t.arcId) ? ' war schon im Hangar' : ' jetzt im Hangar')));
      })),
      h('p', { class: 'muted' }, 'Absturzstelle und Außenposten sind als Missionen noch nicht im Spiel. Es geht vorerst im freien Flug nach dem Außenposten weiter: Exploration und Fangen sind offen.'),
      h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: closeModal }, 'Weiter')),
    );
    // Schwarz bleibt kurz stehen, dann blendet die Akt-Karte hinter der Meldung auf
    fade.classList.add('out');
    requestAnimationFrame(() => requestAnimationFrame(() => fade.classList.add('gone')));
    setTimeout(() => fade.remove(), 2200);
  }, 2400);
}

/** Ein Rudel hat das Schiff erreicht: sofort Kampf, kein Abdrehen (7.12.2026). */
function contact(n: TerrainNode): void {
  if (n.kind !== 'pack') return;
  const s = game();
  s.mission!.ship = view!.shipXZ;
  save();
  if (map!.def.layout === 'frachter') {
    beat(`contact:${n.id}`, () => {
      if (Object.keys(picksOf(s)).length >= picksNeeded(n.id)) tutorialFight(n);
      else teamMissing(n);
    });
    return;
  }
  if (ready(s).length === 0) return; // kann nicht vorkommen: ohne Einsatzbereite endet der Einsatz
  if (n.ship) shipPrompt(n);
  else fight(n);
}

/**
 * Schiffskampf (14.12.2026): vor dem Kontakt mit einem Mutterschiff fragt das Spiel. Kampf (zeigt die 5 gegnerischen
 * ARCs) oder Abdrehen: vor einer Patrouille kostet das 10 % des Naniten-Vorrats (PH), vom Harpunier (Kern) kostenlos.
 */
function shipPrompt(n: PackNode): void {
  const s = game();
  const ship = n.ship!;
  const [nan, max] = nanitesOf(s);
  const cost = n.alpha ? 0 : breakOffCost(nan, max);
  const traits = sideTraits(n.members.map((m) => ({ arc: arcById(m.arcId), faction: m.faction })))
    .filter((t) => t.stage > 0)
    .map((t) => `${TRAIT_NAMES[t.faction]} Stufe ${t.stage}`);
  openModal(
    h('h3', {}, `${SHIP_NAMES[ship]} in Sicht`),
    h('p', {}, n.alpha ? 'Der Harpunier bewacht den Energiekern. Schiffskampf 5 gegen 5: ihr setzt abwechselnd, der Gegner beginnt.' : 'Ein Piratenschiff hält auf euch zu. Schiffskampf 5 gegen 5: ihr setzt abwechselnd, der Gegner beginnt.'),
    h('div', { class: 'list' }, ...n.members.map((m) => {
      const d = arcById(m.arcId);
      return h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, d.name), h('div', { class: 'sub' }, h('span', { class: `chip cls-${d.type.arcClass}` }, CLASS_NAMES[d.type.arcClass]), ` ${d.faction === 'solaris' ? 'Solaris' : 'Factory 10'}`)));
    })),
    h('p', { class: 'muted' }, `Volle Stärke · Traits: ${traits.join(', ') || '–'} · Kernschmelze · kein Fang`),
    h(
      'div',
      { class: 'actions' },
      h('button', {
        onclick: () => {
          closeModal();
          if (cost > 0) s.mission!.nanites = nan - cost;
          save();
          retreat(n);
          toast(n.alpha ? 'Abgedreht' : `Abgedreht · Naniten −${Math.round((cost * 100) / Math.max(1, max))} %`);
        },
      }, n.alpha ? 'Später' : `Abdrehen (−${Math.round((cost * 100) / Math.max(1, max))} % Naniten)`),
      h('button', { class: 'primary', onclick: () => (closeModal(), shipFight(n)) }, 'Kampf'),
    ),
  );
}

/** Schiffskampf: 5 gegen 5, abwechselnd sichtbar setzen, Kernschmelze an, Traits auf beiden Seiten, kein Fang. */
function shipFight(n: PackNode): void {
  const s = game();
  const def = map!.def;
  const seed = packSeed(n);
  const arena = packArena(seed, def.terrain === 'grove' ? 3 : def.terrain === 'dunes' ? 2 : 0);
  const order = setOrder(n.members);
  const roster: RosterArc[] = ready(s).map((uid) => {
    const a = ownedArc(s, uid)!;
    return { key: uid, arc: arcById(a.arcId), faction: a.faction, hpPm: hpPmOf(s, uid), col: 0, row: 0 };
  });
  active = false;
  $('terrain').hidden = true;
  openBattle({
    mine: [],
    enemy: [],
    enemyTurn: (placed, count) => nextEnemyPlacement(arena, order, placed, count, seed ^ 0x2c1b),
    roster,
    fielded: [],
    fieldMax: SHIP_FIGHT_SIZE,
    free: true,
    locked: true,
    wild: false,
    traits: [true, true],
    arena,
    enemyShip: n.ship,
    rebondReady: false,
    title: `${def.name} · ${SHIP_NAMES[n.ship!]}`,
    onEnd: ({ battle, keys }) => {
      const won = battle.outcome === 'victory';
      const mineUnits = battle.units.filter((u) => u.side === 0);
      recordFight(s, mineUnits.map((u, i) => ({ uid: keys[i]!, alive: u.alive, hpPm: Math.trunc((Math.max(0, u.hp) * 1000) / (u.maxHp * 1000)) })));
      // Sieg: viel Beute, Chance auf Deluxe-Cache; der Harpunier (Kern) bringt sonst einen großen Cache
      let bonus: CacheTier | undefined;
      if (won) bonus = metaRng(s).int(1000) < SHIP_DELUXE_PM ? 'deluxe' : n.alpha ? 'large' : undefined;
      const rewards = applyFight(s, {
        won,
        usedRebond: false,
        ship: true,
        faction: def.faction,
        pack: n.members,
        captured: [],
        lootPm: Math.round((ZONE_LOOT_PM[n.zone] * SHIP_LOOT_PM) / 1000),
        bonusCache: bonus,
      });
      const p = progress(s, def);
      const coreFree = won && n.alpha;
      if (won) {
        p.cleared.push(n.id);
        view!.removeNode(n.id);
        s.mission!.ship = view!.shipXZ;
      }
      lastBurst = [];
      const wiped = ready(s).length === 0;
      const repair = wiped ? null : repairWithNanites(s);
      save();
      if (wiped) {
        endMission(s);
        save();
        leaveTerrain();
        showResult(won, battle.ms, rewards, 0, { coreFree, wiped: true, ship: SHIP_NAMES[n.ship!] });
        return;
      }
      showTerrain();
      if (!won) retreat(n); // Niederlage: das eigene Schiff dreht ab, das gegnerische bleibt
      showResult(won, battle.ms, rewards, 0, { coreFree, wiped: false, ship: SHIP_NAMES[n.ship!] }, () => {
        if (repair) showNanites(repair);
      });
    },
  });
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
    // Verschlüsselte Caches enthalten vorerst einen normalen Cache (Inhalt OFFEN, game-design 3.1)
    addCache(s, def.faction, n.tier);
    toast(`${n.locked ? 'Entschlüsselter ' : n.tier === 'large' ? 'Großer ' : ''}Loot-Cache an Bord – öffnen im Lager`);
  } else if (n.kind === 'energyCore') {
    const r = takeEnergyCore(s, def);
    p.collected.push(n.id);
    s.mission!.ship = view!.shipXZ;
    save();
    refreshHud();
    showEnergyCore(r);
    return;
  } else return;
  p.collected.push(n.id);
  s.mission!.ship = view!.shipXZ;
  save();
  refreshHud();
}

/** Der Traktorstrahl hat den Energiekern (bzw. den großen Cache an seiner Stelle) geholt. */
function showEnergyCore(r: EnergyCoreResult): void {
  const s = game();
  const lines: Node[] = [];
  if (r.kind === 'cache') {
    lines.push(h('h3', {}, 'Großer Loot-Cache'), h('p', {}, 'Den Energiekern dieses Areals hast du schon. Am Kern lag diesmal ein großer Loot-Cache – öffnen im Lager.'));
  } else {
    lines.push(h('h3', {}, 'Energiekern geborgen'), h('p', {}, `+1 Energiekern (jetzt ${s.resources.cores}). Energiekerne brauchst du später für das Upgrade-System.`));
    if (r.freed) lines.push(h('p', {}, `Areal befreit!${r.unlocked ? ` Neues Areal: ${r.unlocked.name}.` : ''}`));
  }
  lines.push(h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: closeModal }, 'Weiter')));
  openModal(...lines);
}

/** Seed eines Rudels für Arena und Aufstellung (deterministisch aus Areal-Seed und Rudel-ID). */
function packSeed(n: PackNode): number {
  let h2 = map!.seed;
  for (const ch of n.id) h2 = Math.imul(h2 ^ ch.charCodeAt(0), 0x01000193) >>> 0;
  return h2;
}

/** Kampf gegen ein Rudel: direkt in die Aufstellung; die Kämpfer werden dort aus dem Aufgebot gestellt (7.12.2026). */
function fight(n: PackNode): void {
  const s = game();
  const sq = s.squads[s.activeSquad]!;
  const seed = packSeed(n);
  // Wellenrudel (14.12.2026): Kern der Absturzstelle, drei Wellen im Gelände ums Wrack, ohne Zaun, ohne Fang
  const m = map!;
  const waves = n.alpha && m.def.coreChallenge === 'waves' && 'plan' in m ? crashWaves(m, n, seed ^ 0x51ed) : null;
  const arena = waves ? waveArena(map!, n) : packArena(seed, map!.def.terrain === 'grove' ? 3 : map!.def.terrain === 'dunes' ? 2 : 0);
  const enemy = waves ? wavePlacements(waves, arena, seed ^ 0x9e37) : packPlacements(n, arena, seed ^ 0x9e37);
  const size = PACK_SQUAD;
  const slotOf = (uid: number) => sq.formation.find((f) => f.uid === uid)!;
  const roster: RosterArc[] = ready(s).map((uid) => {
    const a = ownedArc(s, uid)!;
    const f = slotOf(uid);
    return { key: uid, arc: arcById(a.arcId), faction: a.faction, hpPm: hpPmOf(s, uid), col: f.col, row: f.row };
  });
  active = false;
  $('terrain').hidden = true;
  openBattle({
    mine: [],
    enemy,
    roster,
    fielded: [],
    fieldMax: size,
    free: true,
    locked: true,
    wild: true,
    traits: [true, false], // eigener Squad mit Fraktions-Traits, wildes Rudel ohne (7.2)
    arena,
    waveBreakMs: waves ? WAVE_PAUSE_MS : undefined,
    noCatch: !!waves,
    meltdown: false, // Kernschmelze nur im Schiffskampf (Nutzer 14.12.2026)
    rebondReady: s.catch.rebondCooldown === 0,
    title: `${map!.def.name} · ${waves ? 'Wellenrudel' : n.alpha ? 'Kern-Rudel' : 'Rudel'}`,
    onFormation: (placed, keys) => {
      if (placed.some((m) => m.x !== undefined)) return; // freies Setzen: Squad-Formation bleibt
      // Gestellte Felder in die Squad-Formation übernehmen (belegte Felder tauschen)
      placed.forEach((m, i) => {
        const slot = slotOf(keys[i]!);
        const other = sq.formation.find((f) => f !== slot && f.col === m.col && f.row === m.row);
        if (other) {
          other.col = slot.col;
          other.row = slot.row;
        }
        slot.col = m.col;
        slot.row = m.row;
      });
      save();
    },
    onEnd: ({ battle, usedRebond, retreated, keys }) => {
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
        mineUnits.map((u, i) => ({ uid: keys[i]!, alive: u.alive, hpPm: Math.trunc((Math.max(0, u.hp) * 1000) / (u.maxHp * 1000)) })),
      );
      // Beute je ARC und Drohne (Wellenrudel: alle Wellen; ARC A kommt nur einmal)
      const packRefs = waves ? waves.filter((w) => w.withArc).map((w) => ({ arcId: w.arcId })) : n.members.map((m) => ({ ...m }));
      // Kapsel-Fang: per Rebond-Impuls eingepackte ARCs (sicher, auch bei Niederlage)
      const captured = battle.units.filter((u) => u.side === 1 && u.shutDown).map((u) => ({ arcId: u.def.id, faction: u.faction }));
      const rewards = applyFight(s, {
        won,
        usedRebond,
        faction: map!.def.faction,
        pack: packRefs,
        drones: waves ? waves.reduce((a, w) => a + w.drones.length, 0) : n.drones.length,
        captured,
        lootPm: ZONE_LOOT_PM[n.zone],
        bonusCache: n.alpha ? 'large' : undefined,
      });
      const def = map!.def;
      const p = progress(s, def);
      // Kern-Herausforderung geschafft: der Energiekern ist frei (holen per Traktorstrahl, 14.12.2026)
      const coreFree = won && n.alpha;
      if (won) {
        p.cleared.push(n.id);
        view!.removeNode(n.id);
        s.mission!.ship = view!.shipXZ;
      }
      const wiped = ready(s).length === 0;
      // aufgeplatzte Kapseln für die Ergebnisanzeige
      lastBurst = battle.events
        .filter((e): e is Extract<typeof e, { t: 'capsule' }> => e.t === 'capsule' && !e.success)
        .map((e) => ({ name: battle.units[e.unitId]!.def.name, chancePm: e.chancePm }));
      // Naniten reparieren nach jedem Kampf automatisch die verletzten ARCs (13.12.2026)
      const repair = wiped ? null : repairWithNanites(s);
      save();
      if (wiped) {
        endMission(s);
        save();
        leaveTerrain();
      showResult(won, battle.ms, rewards, captured.length, { coreFree, wiped: true });
        return;
      }
      showTerrain();
      const fled = battle.outcome === 'retreat';
      // verloren: das Schiff zieht sich aus der Sichtweite zurück; Zeitlimit: das Rudel zieht sich zurück (Schiff bleibt)
      if (fled) view!.ignore(n.id, 6);
      else if (!won) retreat(n);
      showResult(won, battle.ms, rewards, captured.length, { coreFree, wiped: false, fled }, () => {
        if (repair) showNanites(repair);
      });
    },
  });
}

function showResult(
  won: boolean,
  ms: number,
  r: FightRewards,
  shut: number,
  o: { coreFree: boolean; wiped: boolean; fled?: boolean; /** Schiffskampf: Name des gegnerischen Schiffs */ ship?: string },
  after?: () => void,
): void {
  const s = game();
  const lines: Node[] = [h('h3', {}, won ? 'Sieg' : o.fled ? 'Das Rudel zieht sich zurück' : 'Niederlage'), h('p', { class: 'muted' }, `Kampfdauer ${(ms / 1000).toFixed(0)} s${shut ? ` · ${shut} ${shut === 1 ? 'ARC' : 'ARCs'} in der Kapsel` : ''}`)];
  // Kapsel-Fang: sicher, sobald die Kapsel gestartet ist (auch bei Niederlage)
  for (const c of r.catches)
    lines.push(
      h('div', { class: 'card selected' }, h('div', { class: 'grow' },
        h('div', { class: 'title' }, c.kind === 'blueprint' ? `Bauplan gefangen: ${exemplarLabel(c.key)}` : `Bauplan recycelt: ${exemplarLabel(c.key)}`),
        h('div', { class: 'sub' }, c.kind === 'blueprint' ? 'In der Sammlung bauen' : `Schon vorhanden – aufgeteilt in ${costText(c.cost)}`))),
    );
  if (won) {
    lines.push(h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, o.ship ? `Beute aus dem ${o.ship}` : 'Rudel-Beute'), h('div', { class: 'sub' }, costText(r.loot)))));
    if (r.cache) lines.push(h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, `Loot-Cache (${r.cache === 'deluxe' ? 'Deluxe' : r.cache === 'large' ? 'Groß' : 'Normal'})`), h('div', { class: 'sub' }, 'Öffnen im Lager'))));
    if (!o.ship && !r.catches.length && !lastBurst.length) lines.push(h('p', { class: 'muted' }, 'Kein Fang: Fangen geht nur per Kapsel (Rebond-Impuls), wenn ein wilder ARC unter 30 % Integrität ist.'));
  } else if (o.ship) lines.push(h('p', {}, `Euer Schiff dreht ab. Der ${o.ship} bleibt – komm mit reparierten ARCs oder Verstärkung wieder.`));
  else lines.push(h('p', {}, 'Das Rudel bleibt und versperrt den Weg. Kehre zum Hangar zurück und komm mit reparierten ARCs oder Verstärkung wieder.'));
  for (const f of lastBurst) lines.push(h('p', {}, `Kapsel aufgeplatzt: ${f.name} (Chance war ${Math.round(f.chancePm / 10)} %). Der Rebond-Impuls bleibt geladen.`));
  if (s.catch.rebondCooldown > 0) lines.push(h('p', { class: 'muted' }, `Rebond-Impuls lädt: noch ${s.catch.rebondCooldown} Kämpfe.`));
  if (o.coreFree && !o.wiped) lines.push(h('p', {}, 'Kern-Herausforderung geschafft! Der Energiekern über dem Kernstück ist frei – flieg hin, der Traktorstrahl holt ihn.'));
  if (o.wiped) lines.push(h('p', {}, 'Alle ARCs ausgefallen – das Schiff kehrt zum Hangar zurück. Dort wird alles repariert.'));
  lines.push(h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: () => (closeModal(), active && (refreshHud(), after?.())) }, 'Weiter')));
  openModal(...lines);
}

/** Im letzten Kampf aufgeplatzte Kapseln (für die Ergebnisanzeige). */
let lastBurst: { name: string; chancePm: number }[] = [];
let nanitesTimer = 0;
/** Oben rechts: Kopf jedes reparierten ARCs mit seiner Integritätsleiste, darunter der sich leerende Naniten-Vorrat. */
export function showNanites(r: NaniteRepair): void {
  const s = game();
  const box = $('t-nanites');
  const fills: [HTMLElement, number][] = [];
  const bar = (fromPm: number, toPm: number) => {
    const i = h('i', { style: `width:${fromPm / 10}%` });
    fills.push([i, toPm / 10]);
    return h('div', { class: 'nbar' }, i);
  };
  const rows = r.arcs.map((a) => {
    const id = ownedArc(s, a.uid)?.arcId ?? '';
    const name = id ? arcById(id).name : '?';
    const head = arcPortrait(id, 34, 34) ?? h('span', {}, name.slice(0, 1));
    return h('div', { class: 'row', title: name }, h('div', { class: 'head' }, head), bar(a.fromPm, a.toPm));
  });
  const pool = h('div', { class: 'pool' }, h('div', {}, `Naniten ${Math.round((r.after * 100) / Math.max(1, r.max))} %`), bar((r.before * 1000) / Math.max(1, r.max), (r.after * 1000) / Math.max(1, r.max)));
  box.replaceChildren(...rows, pool);
  box.classList.remove('fade');
  box.hidden = false;
  void box.offsetWidth; // Startbreite übernehmen, dann animieren
  requestAnimationFrame(() => fills.forEach(([el, w]) => (el.style.width = `${w}%`)));
  clearTimeout(nanitesTimer);
  nanitesTimer = window.setTimeout(() => {
    box.classList.add('fade');
    nanitesTimer = window.setTimeout(() => (box.hidden = true), 450);
  }, 3600);
}

export function terrainTick(now: number, dt: number): void {
  if (active && view) {
    view.paused = !$('modal').hidden || commOpen(); // Menü oder Funkbox offen: Rudel warten
    view.render(dt, now);
  }
}

export const ALL_AREALS = AREALS;
export { packCount };
