// Hauptmenü mit 5 Tabs (game-design 10): Karte, Squad, Sammlung, Lager, Schiff.
import type { Faction, WeaponDef } from '../sim/defs';
import { arcById, ALL_ARCS } from '../data/index';
import { REBOND_COOLDOWN_FIGHTS } from '../meta/catch';
import { sideTraits, TRAIT_NAMES, traitEffectText } from '../sim/traits';
import { exemplarKey, exemplarLabel, FACTION_NAMES, parseExemplar } from '../meta/exemplar';
import {
  arcFaction,
  autoSlots,
  ownedArc,
  RESOURCE_KEYS,
  RESOURCE_NAMES,
  toggleSquadMember,
  type GameState,
  type OwnedArc,
} from '../meta/state';
import {
  CACHE_NAMES,
  buildArc,
  buildCost,
  canAfford,
  openCache,
  RARITY_NAMES,
} from '../meta/economy';
import { arealPool, arealSeed, coreId, FACTIONS, PACK_SQUAD, generateAreal, packSizeInfo, type ArealDef } from '../meta/world';
import { arealOpen, lockedReason } from '../meta/act';

/** Rudelgrößen eines Areals, damit man das Einsatz-Aufgebot darauf abstimmen kann. */
function sizeText(a: ArealDef): string {
  const i = packSizeInfo(a);
  return `Rudel: ${i.arcsMax > 1 ? '1–2 ARCs' : '1 ARC'} + ${i.dronesMin}–${i.dronesMax} Drohnen`;
}
import { endMission } from '../meta/mission';
import { $, closeModal, h, openModal, toast } from './dom';
import { formationSvg, type CellUnit } from './formation';
import { abilityName, ARC_PASSIVE_NAMES, CLASS_NAMES, costText, PASSIVE_NAMES } from './labels';
import { simulatorView, type SimFight } from './simulator';
import { KIEL_STATE, shipSnapshot } from '../render/ship-preview';
import { arcPortrait } from '../render/arc-portrait';
import { currentSlot, exportSave, game, importSave, resetGame, save } from './store';

export type Tab = 'map' | 'squad' | 'collection' | 'storage' | 'ship' | 'settings';
let tab: Tab = 'map';
let mapView: 'stars' | 'story' = 'stars';
let shipAt: Faction = 'factory10';
let pickedUid: number | null = null;
let lastTab: Tab | null = null;

/** Wird von main.ts gesetzt: Areal betreten, Testkampf starten. */
export const hooks = {
  enterAreal: (_def: ArealDef) => {},
  simFight: (_f: SimFight) => {},
  /** Akt-Karte eines Planeten öffnen (bisher nur Solaria, Akt 1). */
  openActMap: () => {},
  /** Neues Spiel: direkt in den Frachter (Tutorial). */
  startTutorial: () => {},
};

export function showMenu(t: Tab = tab): void {
  tab = t;
  $('menu').hidden = false;
  render();
}
export function hideMenu(): void {
  $('menu').hidden = true;
}

export function resourceBar(s: GameState): HTMLElement {
  return h('span', { class: 'res' }, ...RESOURCE_KEYS.map((k) => h('span', {}, `${RESOURCE_NAMES[k]} ${s.resources[k]}`)));
}

export function render(): void {
  const s = game();
  document.querySelectorAll<HTMLButtonElement>('#tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  $('m-res').replaceChildren(resourceBar(s));
  const body = $('m-body');
  const titles: Record<Tab, string> = { map: 'Sternkarte', squad: 'Squad', collection: 'Sammlung', storage: 'Lager', ship: 'Schiff', settings: 'Einstellungen' };
  $('m-title').textContent = titles[tab];
  const keep = tab === lastTab ? body.scrollTop : 0;
  lastTab = tab;
  body.replaceChildren(
    ...(tab === 'map'
      ? mapTab(s)
      : tab === 'squad'
        ? squadTab(s)
        : tab === 'collection'
          ? collectionTab(s)
          : tab === 'storage'
            ? storageTab(s)
            : tab === 'ship'
              ? shipTab(s)
              : settingsTab(s)),
  );
  body.scrollTop = keep;
}

export function initTabs(): void {
  document.querySelectorAll<HTMLButtonElement>('#tabs button').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.tab === 'map' && tab === 'map') mapView = 'stars';
      showMenu(b.dataset.tab as Tab);
    }),
  );
  $('modal').addEventListener('click', (e) => {
    if (e.target === $('modal') && !$('modal').dataset.locked) closeModal();
  });
}

/** Anzeige eines Exemplars bzw. Bauplans (Schlüssel aus exemplarKey): „Molok“ oder „Molok (Solaris)“. */
const arcLabel = (key: string) => exemplarLabel(key);
const ownedLabel = (a: OwnedArc) => exemplarLabel(exemplarKey(a.arcId, a.faction));
const clsChip = (arcId: string) => {
  const c = arcById(arcId).type.arcClass;
  return h('span', { class: `chip cls-${c}` }, CLASS_NAMES[c]);
};

// ---------- Karte: Sternkarte, Fraktion (Areal-Menü), Story ----------

function mapTab(s: GameState): Node[] {
  if (mapView === 'story') return storyView(s);
  const map = h('div', { id: 'starmap' });
  let seed = 7;
  for (let i = 0; i < 60; i++) {
    seed = (seed * 16807) % 2147483647;
    const x = seed % 1000;
    seed = (seed * 16807) % 2147483647;
    map.append(h('i', { class: 'star', style: `left:${x / 10}%;top:${(seed % 1000) / 10}%` }));
  }
  const ship = h('div', { class: 'ship' });
  const place = (f: Faction) => {
    const info = FACTIONS.find((x) => x.id === f)!;
    ship.style.left = `${info.x * 100}%`;
    ship.style.top = `${info.y * 100 - 9}%`;
  };
  for (const f of FACTIONS) {
    const color = f.id === 'factory10' ? 'var(--faction-f10)' : 'var(--faction-solaris)';
    map.append(
      h(
        'button',
        {
          class: 'faction',
          style: `left:${f.x * 100}%;top:${f.y * 100}%`,
          onclick: () => {
            shipAt = f.id;
            place(f.id);
            if (!f.playable) {
              toast(`${f.name}: ${f.note}`);
              return;
            }
            window.setTimeout(() => hooks.openActMap(), 1250);
          },
        },
        h('span', { class: 'planet', style: `background:${color}` }),
        h('b', {}, f.name),
        h('span', { class: 'muted', style: 'font-size:12px' }, f.playable ? 'Akt-Karte' : 'gesperrt'),
      ),
    );
  }
  map.append(ship);
  place(shipAt);
  return [
    map,
    h('p', { class: 'muted' }, 'Fraktion antippen – das Schiff fliegt hin.'),
    h('div', { class: 'list' }, card('Story', `Kapitel ${Math.min(s.storyRead + 1, STORY.length)} von ${STORY.length}`, h('button', { onclick: () => ((mapView = 'story'), render()) }, 'Öffnen'))),
  ];
}

function card(title: string, sub: string | Node, ...right: Node[]): HTMLElement {
  return h('div', { class: 'card' }, h('div', { class: 'grow' }, h('div', { class: 'title' }, title), h('div', { class: 'sub' }, sub)), ...right);
}

/** Profilbild eines ARCs (Gesicht aus dem Hangar-Modell, 15.12.2026); ohne Grafik der Anfangsbuchstabe. */
function face(arcId: string, size = 48): HTMLElement {
  const img = arcPortrait(arcId, size, size) ?? h('span', {}, arcById(arcId).name.slice(0, 1));
  return h('div', { class: 'face', style: `width:${size}px;height:${size}px` }, img);
}

/** ARC-Karte: wie card, mit Profilbild vorn. */
function arcCard(arcId: string, title: string, sub: string | Node, ...right: Node[]): HTMLElement {
  const el = card(title, sub, ...right);
  el.prepend(face(arcId));
  return el;
}

/**
 * Karte eines Exploration-Areals (Akt-Karte): Stand, Rudelgrößen, Einsatz bzw. Fortsetzen, Neu erkunden.
 * refresh: nach „Neu erkunden“ die Ansicht neu aufbauen.
 */
export function arealCard(s: GameState, a: ArealDef, refresh: () => void): HTMLElement {
  const p = s.areals[a.id];
  const open = arealOpen(s, a);
  const m = generateAreal(a, arealSeed(s, a));
  const packIds = m.nodes.filter((n) => n.kind === 'pack').map((n) => n.id);
  const cleared = packIds.filter((id) => p?.cleared.includes(id)).length;
  const done = !!p?.cleared.includes(coreId(m));
  const inMission = s.mission?.arealId === a.id;
  const right: Node[] = [];
  if (open) right.push(h('button', { class: 'primary', onclick: () => (closeModal(), hooks.enterAreal(a)) }, inMission ? 'Fortsetzen' : 'Einsatz'));
  if (open && done)
    right.push(
      h('button', {
        class: 'small',
        onclick: () => {
          s.areals[a.id] = { run: (p?.run ?? 0) + 1, cleared: [], collected: [], freed: p?.freed };
          if (s.mission?.arealId === a.id) endMission(s);
          save();
          toast(`${a.name}: neues Terrain erkundet`);
          refresh();
        },
      }, 'Neu erkunden'),
    );
  const pool = arealPool(a).map((id) => arcById(id).name).join(', ');
  const el = card(
    a.name,
    open
      ? `Rudel besiegt ${cleared}/${packIds.length} · ${sizeText(a)}${p?.freed ? ' · befreit' : ''}${a.kind === 'exploration' ? ' · Energiekern bei jedem Durchgang' : p?.freed ? ' · am Kern: großer Cache' : ''}${inMission ? ' · Einsatz läuft' : ''} · ARCs: ${pool}`
      : lockedReason(a),
    ...right,
  );
  if (!open) el.classList.add('locked');
  return el;
}

// Story-Menü: Inhalt ist Platzhalter (Story noch nicht geschrieben).
const STORY: { title: string; text: string }[] = [
  {
    title: 'Funkstille',
    text: 'Über Solaris sind ganze Rudel von ARCs verstummt: Ihre Verbindung zum Mutterschiff ist abgerissen, sie streifen ziellos umher und sammeln, was sie finden. Dein Schiff ist das erste, das sich hinunterwagt.',
  },
  { title: 'Wurzelwerk', text: 'Im Wurzelhain stehen die Rudel dichter. Jemand – oder etwas – hält sie zusammen.' },
  { title: 'Sonnenfeld', text: 'Auf dem Sonnenfeld kreuzen sich die Spuren aller Rudel. Hier muss das Signal herkommen.' },
];

function storyView(s: GameState): Node[] {
  const unlocked = Math.max(1, s.unlocked.solaris ?? 1);
  return [
    h('div', { class: 'row' }, h('button', { onclick: () => ((mapView = 'stars'), render()) }, '← Sternkarte'), h('h2', { style: 'margin:0' }, 'Story')),
    h('p', { class: 'muted' }, 'Platzhalter – die Story wird später geschrieben.'),
    h(
      'div',
      { class: 'list' },
      ...STORY.map((c, i) => {
        const open = i < unlocked;
        const el = card(
          `Kapitel ${i + 1}: ${open ? c.title : '???'}`,
          open ? c.text : `Wird mit Areal ${i + 1} freigeschaltet.`,
        );
        if (!open) el.classList.add('locked');
        else s.storyRead = Math.max(s.storyRead, i + 1);
        return el;
      }),
    ),
  ];
}

// ---------- Squad ----------

function squadTab(s: GameState): Node[] {
  const sq = s.squads[s.activeSquad]!;
  const units: CellUnit[] = sq.formation.map((f) => {
    const a = ownedArc(s, f.uid)!;
    const def = arcById(a.arcId);
    return { key: f.uid, col: f.col, row: f.row, label: def.name.slice(0, 5), cls: def.type.arcClass };
  });
  const svg = formationSvg(units, {
    selected: pickedUid,
    onCell: (col, row) => {
      const at = sq.formation.find((f) => f.col === col && f.row === row);
      if (pickedUid === null) {
        pickedUid = at ? at.uid : null;
      } else {
        const moving = sq.formation.find((f) => f.uid === pickedUid)!;
        if (at && at !== moving) {
          at.col = moving.col;
          at.row = moving.row;
        }
        moving.col = col;
        moving.row = row;
        pickedUid = null;
        save();
      }
      render();
    },
  });
  const seg = h(
    'div',
    { class: 'seg' },
    ...s.squads.map((q, i) =>
      h('button', { class: i === s.activeSquad ? 'active' : '', onclick: () => ((s.activeSquad = i), (pickedUid = null), save(), render()) }, q.name),
    ),
  );
  const owned = [...s.arcs].sort((a, b) => a.arcId.localeCompare(b.arcId));
  return [
    seg,
    h('p', { class: 'muted' }, `Einsatz-Aufgebot: ${sq.formation.length}/${s.hangar} Hangar-Plätze fliegen mit. Gegen Rudel stehen höchstens ${PACK_SQUAD} im Kampf, frei gesetzt. Formation wird je Squad gespeichert.`),
    h('h2', {}, 'Traits'),
    ...squadTraits(s, sq),
    h('h2', {}, 'Aufstellung'),
    h('p', { class: 'muted' }, 'Oben = vorn (Richtung Gegner). ARC antippen, dann Zielfeld antippen.'),
    svg,
    h(
      'div',
      { class: 'row', style: 'justify-content:center;margin-top:8px' },
      h('button', { onclick: () => ((sq.formation = autoSlots(s, sq.formation.map((f) => f.uid))), save(), render()) }, 'Automatisch aufstellen'),
    ),
    h('h2', {}, 'ARCs'),
    h(
      'div',
      { class: 'list' },
      ...owned.map((a) => {
        const inSquad = sq.formation.some((f) => f.uid === a.uid);
        const el = arcCard(a.arcId, `${ownedLabel(a)} · ${weaponOf(a).name}`, h('span', {}, clsChip(a.arcId), ' ', arcById(a.arcId).type.name), h('button', {
          class: inSquad ? 'small' : 'small primary',
          onclick: () => {
            const err = toggleSquadMember(s, sq, a.uid);
            if (err) toast(err);
            save();
            render();
          },
        }, inSquad ? 'Entfernen' : 'Hinzufügen'));
        if (inSquad) el.classList.add('selected');
        return el;
      }),
    ),
  ];
}

/**
 * Fraktions-Traits des Squads (game-design 7.2, 14.12.2026): Stufen ab 2 / 3 (auch 4) / 5 verschiedenen ARCs.
 * Im Kampf zählen nur die ARCs auf dem Feld (Rudelkampf: 3).
 */
function squadTraits(s: GameState, sq: { formation: { uid: number }[] }): Node[] {
  const members = sq.formation.map((f) => ownedArc(s, f.uid)).filter((a): a is OwnedArc => !!a).map((a) => ({ arc: arcById(a.arcId), faction: arcFaction(a) }));
  const t = sideTraits(members);
  const out: Node[] = [h('p', { class: 'muted' }, 'Wirken ab 2 ARCs einer Fraktion, stärker ab 3, höchste Stufe ab 5. Im Kampf zählen nur die ARCs auf dem Feld (gegen Rudel 3). Jeder F10-ARC zählt als ½ für den stärksten anderen Trait. Zahlen sind Platzhalter.')];
  for (const x of t)
    out.push(card(`${TRAIT_NAMES[x.faction]} · ${x.stage ? `Stufe ${x.stage}` : 'aus'}`, `${FACTION_NAMES[x.faction]}: ${x.members} ARC${x.members === 1 ? '' : 's'}${x.adapter ? ` + ${x.adapter} Adapter` : ''} – ${traitEffectText(x.faction, x.stage)}`));
  return out;
}

// ---------- Sammlung ----------

const weaponOf = (a: OwnedArc): WeaponDef => arcById(a.arcId).weapons.signature;

function weaponText(w: WeaponDef): string {
  return `${w.name} · ${w.damageType === 'kinetic' ? 'kinetisch' : 'Energie'} · Reichweite ${w.range / 1000} · Attackspeed ${w.attackSpeed} · ${w.damage} Schaden · Fähigkeit ${abilityName(w)}`;
}

function arcDetail(s: GameState, a: OwnedArc): void {
  const def = arcById(a.arcId);
  const st = def.stats;
  const rows: Node[] = [
    h('div', { class: 'arc-head' }, face(a.arcId, 96), h('h3', {}, ownedLabel(a))),
    h('div', {}, clsChip(a.arcId), ' ', `${def.type.name} · ${FACTION_NAMES[arcFaction(a)]}${a.faction ? ` (Exemplar; ARC aus ${FACTION_NAMES[def.faction]})` : ''}`),
    h('p', {}, `Integrität ${st.integrity} · Tempo ${st.speed} · Rüstung ${st.armor} · Power ${(st.power / 10).toFixed(0)} % · Recovery ${st.recovery}`),
    h('p', {}, `Typ-Passive: ${PASSIVE_NAMES[def.type.passive.kind]} · ARC-Passive: ${ARC_PASSIVE_NAMES[def.arcPassive.kind]}`),
    h('h2', {}, 'Waffe'),
  ];
  // Eine feste Waffe je ARC (Waffenwahl 13.12.2026).
  const w = def.weapons.signature;
  rows.push(card(w.name, weaponText(w)));
  rows.push(h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Schließen')));
  openModal(...rows);
}

function collectionTab(s: GameState): Node[] {
  const out: Node[] = [];
  out.push(h('h2', {}, `Baupläne (${s.blueprints.length})`));
  if (!s.blueprints.length) out.push(h('p', { class: 'muted' }, 'Noch keine Baupläne. Gewinne Kämpfe gegen wilde Rudel – mit dem Rebond-Impuls steigt die Chance auf den Bauplan des abgeschalteten ARCs. Den Bauplan eines ARCs, den du schon hast, teilt der Fang direkt in Ressourcen auf.'));
  out.push(
    h(
      'div',
      { class: 'list' },
      ...s.blueprints.map((key) => {
        const cost = buildCost(key);
        return arcCard(parseExemplar(key).arcId, `Bauplan: ${arcLabel(key)}`, h('span', {}, clsChip(parseExemplar(key).arcId), ` Bauen: ${costText(cost)}`),
          h('button', {
            class: 'small primary',
            disabled: !canAfford(s, cost),
            onclick: () => {
              const r = buildArc(s, key);
              if (typeof r === 'string') toast(r);
              else toast(`${ownedLabel(r)} gebaut – jetzt einsetzbar`);
              save();
              render();
            },
          }, 'Bauen'));
      }),
    ),
  );
  out.push(h('h2', {}, `ARCs (${s.arcs.length})`));
  const ownedIds = new Set(s.arcs.map((a) => exemplarKey(a.arcId, a.faction)));
  out.push(
    h(
      'div',
      { class: 'list' },
      ...[...s.arcs]
        .sort((a, b) => exemplarKey(a.arcId, a.faction).localeCompare(exemplarKey(b.arcId, b.faction)))
        .map((a) => arcCard(a.arcId, `${ownedLabel(a)} · ${weaponOf(a).name}`, h('span', {}, clsChip(a.arcId), ' ', arcById(a.arcId).type.name), h('button', { class: 'small', onclick: () => arcDetail(s, a) }, 'Details'))),
    ),
  );
  const missing = ALL_ARCS.filter((a) => !ownedIds.has(a.id) && !s.blueprints.includes(a.id));
  if (missing.length) {
    out.push(h('h2', {}, 'Noch nicht gefunden'));
    out.push(h('div', { class: 'list' }, ...missing.map((a) => {
      const el = arcCard(a.id, a.name, h('span', {}, clsChip(a.id), ` ${a.type.name} · ${a.faction === 'factory10' ? 'Factory 10' : 'Solaris'}`));
      el.classList.add('locked');
      return el;
    })));
  }
  return out;
}

// ---------- Lager ----------

function storageTab(s: GameState): Node[] {
  const out: Node[] = [h('h2', {}, 'Ressourcen')];
  out.push(h('div', { class: 'list' }, ...RESOURCE_KEYS.map((k) => card(RESOURCE_NAMES[k], k === 'scrap' ? 'Schrott-Stapel, Rudel-Beute, Recyceln' : k === 'ore' ? 'Abbau mit dem Schiff' : k === 'parts' ? 'Fraktionsressource Factory 10' : k === 'crystals' ? 'Fraktionsressource Solaris' : 'Am Kernstück jedes Areals nach der Kern-Herausforderung; gebraucht ab Akt 2 (Upgrade-System)', h('b', {}, String(s.resources[k]))))));
  out.push(h('h2', {}, `Loot-Caches (${s.caches.length})`));
  if (!s.caches.length) out.push(h('p', { class: 'muted' }, 'Caches findest du im Terrain oder als Drop von Rudeln.'));
  out.push(
    h('div', { class: 'list' }, ...s.caches.map((c) =>
      card(`${CACHE_NAMES[c.tier]}-Cache`, c.faction === 'solaris' ? 'Solaris' : 'Factory 10', h('button', {
        class: 'small primary',
        onclick: () => {
          const r = openCache(s, c.uid);
          save();
          if (typeof r === 'string') return toast(r);
          openModal(
            h('h3', {}, `${CACHE_NAMES[c.tier]}-Cache geöffnet`),
            h('div', { class: 'list' }, ...r.map((x) => card(x.kind === 'resources' ? costText(x.cost) : x.result?.kind === 'recycled' ? `Bauplan ${arcLabel(x.result?.key ?? x.arcId)} recycelt: ${costText(x.result.cost)}` : `Bauplan: ${arcLabel(x.result?.key ?? x.arcId)}`, RARITY_NAMES[x.rarity]))),
            h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: () => (closeModal(), render()) }, 'Einlagern')),
          );
        },
      }, 'Öffnen')),
    )),
  );
  out.push(h('h2', {}, `Baupläne (${s.blueprints.length})`));
  out.push(h('p', { class: 'muted' }, s.blueprints.length ? `${s.blueprints.map(arcLabel).join(', ')} – bauen in der Sammlung.` : 'Baupläne bekommst du beim Fang oder aus Caches.'));
  out.push(h('p', { class: 'muted' }, 'Shop folgt später.'));
  return out;
}

// ---------- Schiff ----------

function shipTab(s: GameState): Node[] {
  const cd = s.catch.rebondCooldown;
  const w = Math.min(380, window.innerWidth - 32);
  const img = shipSnapshot('kiel', KIEL_STATE, w, Math.round(w * 0.62));
  return [
    h('div', { class: 'ship-preview' }, img ?? h('p', { class: 'muted' }, 'Vorschau nicht verfügbar')),
    h('p', { class: 'muted' }, 'Kiel (Arbeitstitel) – Prototyp-Träger für Monarcs, nach der Bruchlandung im Außenposten mit Solaris-Teilen geflickt.'),
    h('h2', {}, 'Operator-Fähigkeit'),
    card('Rebond-Impuls (Kapsel-Fang)', cd === 0 ? 'Bereit. Im Rudelkampf: wilde ARCs unter 30 % Integrität (gelbe Marke an der Leiste) werden in eine Kapsel gepackt und sicher gefangen. Danach müssen die Drohnen besiegt werden.' : `Lädt: noch ${cd} von ${REBOND_COOLDOWN_FIGHTS} Kämpfen (ein Schiffskampf zählt doppelt).`),
    h('h2', {}, 'Hangar'),
    card('Hangar-Plätze', `${s.hangar} – so viele ARCs nimmst du in einen Einsatz mit.`),
    h('h2', {}, 'Anpassung'),
    card('Lackierung', 'kommt später', h('button', { class: 'small', disabled: true }, 'Ändern')),
    card('Emblem', 'kommt später', h('button', { class: 'small', disabled: true }, 'Ändern')),
  ];
}

// ---------- Einstellungen ----------

function pickImportFile(): void {
  const input = h('input', { type: 'file', accept: '.json,application/json' }) as HTMLInputElement;
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    const text = await file.text();
    openModal(
      h('h3', {}, 'Spielstand laden?'),
      h('p', {}, `„${file.name}“ ersetzt den aktuellen Spielstand. Tipp: vorher exportieren.`),
      h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Abbrechen'), h('button', {
        onclick: () => {
          const err = importSave(text);
          closeModal();
          if (err) toast(err);
          else {
            toast('Spielstand geladen.');
            mapView = 'stars';
            render();
          }
        },
      }, 'Laden')),
    );
  };
  input.click();
}

function settingsTab(s: GameState): Node[] {
  return [
    h('h2', {}, 'Kampfsimulator'),
    ...simulatorView((f) => hooks.simFight(f), render),
    h('h2', {}, 'Spielstand'),
    h('p', { class: 'muted' }, `Spielstand ${(currentSlot() ?? 0) + 1} · Kämpfe: ${s.fights} · gespeichert im Browser. Exportieren sichert ihn als Datei (Backup, anderes Gerät).`),
    h('button', {
      onclick: () =>
        openModal(
          h('h3', {}, 'Spielstand zurücksetzen?'),
          h('p', {}, 'Alle Fortschritte gehen verloren. Ein neues Spiel beginnt mit dem Tutorial im Frachter; ohne Tutorial startest du mit der Testaufstellung (fünf Factory-10-ARCs) im freien Flug.'),
          h('div', { class: 'actions' },
            h('button', { onclick: closeModal }, 'Abbrechen'),
            h('button', { onclick: () => (resetGame(false), closeModal(), (mapView = 'stars'), render()) }, 'Ohne Tutorial'),
            h('button', { class: 'primary', onclick: () => (resetGame(true), closeModal(), (mapView = 'stars'), hooks.startTutorial()) }, 'Mit Tutorial')),
        ),
    }, 'Zurücksetzen'),
    h('button', { onclick: () => (save(), location.reload()) }, 'Spielstand wechseln'),
    h('button', { onclick: exportSave }, 'Exportieren'),
    h('button', { onclick: pickImportFile }, 'Importieren'),
  ];
}
