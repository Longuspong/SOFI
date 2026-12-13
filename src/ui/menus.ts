// Hauptmenü mit 5 Tabs (game-design 10): Karte, Squad, Sammlung, Lager, Schiff.
import type { Faction, WeaponDef, WeaponSlot } from '../sim/defs';
import { arcById, ALL_ARCS } from '../data/index';
import { REBOND_COOLDOWN_FIGHTS } from '../meta/catch';
import {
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
  setWeapon,
  unlockVariant,
  variantUnlockCost,
} from '../meta/economy';
import { arealSeed, arealsOf, coreId, FACTIONS, FIGHT_MAX, generateAreal, packSizeInfo, type ArealDef } from '../meta/world';

/** Rudelgrößen eines Areals, damit man das Einsatz-Aufgebot darauf abstimmen kann. */
function sizeText(a: ArealDef): string {
  const i = packSizeInfo(a);
  return `Rudel ${i.min}–${i.max} ARCs, meist ${i.typical}`;
}
import { endMission } from '../meta/mission';
import { $, closeModal, h, openModal, toast } from './dom';
import { formationSvg, type CellUnit } from './formation';
import { abilityName, ARC_PASSIVE_NAMES, CLASS_NAMES, costText, PASSIVE_NAMES, SLOT_NAMES } from './labels';
import { simulatorView, type SimFight } from './simulator';
import { KIEL_STATE, shipSnapshot } from '../render/ship-preview';
import { exportSave, game, importSave, resetGame, save } from './store';

export type Tab = 'map' | 'squad' | 'collection' | 'storage' | 'ship' | 'settings';
let tab: Tab = 'map';
let mapView: 'stars' | 'faction' | 'story' = 'stars';
let faction: Faction = 'solaris';
let shipAt: Faction = 'factory10';
let pickedUid: number | null = null;
let lastTab: Tab | null = null;

/** Wird von main.ts gesetzt: Areal betreten, Testkampf starten. */
export const hooks = {
  enterAreal: (_def: ArealDef) => {},
  simFight: (_f: SimFight) => {},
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
    if (e.target === $('modal')) closeModal();
  });
}

const arcLabel = (arcId: string) => arcById(arcId).name;
const clsChip = (arcId: string) => {
  const c = arcById(arcId).type.arcClass;
  return h('span', { class: `chip cls-${c}` }, CLASS_NAMES[c]);
};

// ---------- Karte: Sternkarte, Fraktion (Areal-Menü), Story ----------

function mapTab(s: GameState): Node[] {
  if (mapView === 'story') return storyView(s);
  if (mapView === 'faction') return arealMenu(s);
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
            faction = f.id;
            window.setTimeout(() => {
              mapView = 'faction';
              render();
            }, 1250);
          },
        },
        h('span', { class: 'planet', style: `background:${color}` }),
        h('b', {}, f.name),
        h('span', { class: 'muted', style: 'font-size:12px' }, f.playable ? 'Areale' : 'gesperrt'),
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

function arealMenu(s: GameState): Node[] {
  const info = FACTIONS.find((f) => f.id === faction)!;
  const unlocked = s.unlocked[faction] ?? 0;
  const list = arealsOf(faction).map((a, i) => {
    const p = s.areals[a.id];
    const open = i < unlocked;
    const m = generateAreal(a, arealSeed(s, a));
    const packIds = m.nodes.filter((n) => n.kind === 'pack').map((n) => n.id);
    const cleared = packIds.filter((id) => p?.cleared.includes(id)).length;
    const done = !!p?.cleared.includes(coreId(m));
    const inMission = s.mission?.arealId === a.id;
    const right: Node[] = [];
    if (open) right.push(h('button', { class: 'primary', onclick: () => hooks.enterAreal(a) }, inMission ? 'Fortsetzen' : 'Einsatz'));
    if (open && done)
      right.push(
        h('button', {
          class: 'small',
          onclick: () => {
            s.areals[a.id] = { run: (p?.run ?? 0) + 1, cleared: [], collected: [], freed: p?.freed };
            if (s.mission?.arealId === a.id) endMission(s);
            save();
            toast(`${a.name}: neues Terrain erkundet`);
            render();
          },
        }, 'Neu erkunden'),
      );
    const el = card(
      `${i + 1}. ${a.name}`,
      open
        ? `Rudel besiegt ${cleared}/${packIds.length} · ${sizeText(a)}${done ? ' · Kern befreit' : ''}${inMission ? ' · Einsatz läuft' : ''}`
        : 'gesperrt – Kern des vorherigen Areals befreien',
      ...right,
    );
    if (!open) el.classList.add('locked');
    return el;
  });
  return [
    h('div', { class: 'row' }, h('button', { onclick: () => ((mapView = 'stars'), render()) }, '← Sternkarte'), h('h2', { style: 'margin:0' }, info.name)),
    h('p', { class: 'muted' }, info.note),
    h('div', { class: 'list' }, ...list),
  ];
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
    h('p', { class: 'muted' }, `Einsatz-Aufgebot: ${sq.formation.length}/${s.hangar} Hangar-Plätze fliegen mit. Im Kampf stehen höchstens ${FIGHT_MAX} – so viele, wie das Rudel groß ist. Formation wird je Squad gespeichert.`),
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
        const el = card(`${arcLabel(a.arcId)} · ${weaponOf(a).name}`, h('span', {}, clsChip(a.arcId), ' ', arcById(a.arcId).type.name), h('button', {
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

// ---------- Sammlung ----------

const weaponOf = (a: OwnedArc): WeaponDef => arcById(a.arcId).weapons[a.weapon];

function weaponText(w: WeaponDef): string {
  return `${w.name} · ${w.damageType === 'kinetic' ? 'kinetisch' : 'Energie'} · Reichweite ${w.range / 1000} · Attackspeed ${w.attackSpeed} · ${w.damage} Schaden · Fähigkeit ${abilityName(w)}`;
}

function arcDetail(s: GameState, a: OwnedArc): void {
  const def = arcById(a.arcId);
  const st = def.stats;
  const rows: Node[] = [
    h('h3', {}, def.name),
    h('div', {}, clsChip(a.arcId), ' ', `${def.type.name} · ${def.faction === 'factory10' ? 'Factory 10' : 'Solaris'}`),
    h('p', {}, `Integrität ${st.integrity} · Tempo ${st.speed} · Rüstung ${st.armor} · Power ${(st.power / 10).toFixed(0)} % · Recovery ${st.recovery}`),
    h('p', {}, `Typ-Passive: ${PASSIVE_NAMES[def.type.passive.kind]} · ARC-Passive: ${ARC_PASSIVE_NAMES[def.arcPassive.kind]}`),
    h('h2', {}, 'Waffe'),
  ];
  const slots: WeaponSlot[] = ['signature', 'variant'];
  for (const slot of slots) {
    const w = def.weapons[slot];
    const locked = slot === 'variant' && !a.variantUnlocked;
    const chosen = a.weapon === slot;
    let btn: HTMLElement;
    if (locked) {
      const cost = variantUnlockCost(a.arcId);
      btn = h('button', {
        class: 'small primary',
        disabled: !canAfford(s, cost),
        onclick: () => {
          const err = unlockVariant(s, a.uid);
          if (err) return toast(err);
          toast(`${w.name} freigeschaltet`);
          save();
          closeModal();
          arcDetail(s, a);
        },
      }, 'Freischalten');
    } else {
      btn = h('button', {
        class: chosen ? 'small' : 'small primary',
        disabled: chosen,
        onclick: () => {
          const err = setWeapon(s, a.uid, slot);
          if (err) return toast(err);
          save();
          closeModal();
          render();
          arcDetail(s, a);
        },
      }, chosen ? 'Gewählt' : 'Wählen');
    }
    const sub = locked ? `${weaponText(w)} · Freischalten: ${costText(variantUnlockCost(a.arcId))}` : weaponText(w);
    const el = card(`${SLOT_NAMES[slot]}: ${w.name}`, sub, btn);
    if (chosen) el.classList.add('selected');
    if (locked) el.classList.add('locked');
    rows.push(el);
  }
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
      ...s.blueprints.map((arcId) => {
        const cost = buildCost(arcId);
        return card(`Bauplan: ${arcLabel(arcId)}`, h('span', {}, clsChip(arcId), ` Bauen: ${costText(cost)}`),
          h('button', {
            class: 'small primary',
            disabled: !canAfford(s, cost),
            onclick: () => {
              const r = buildArc(s, arcId);
              if (typeof r === 'string') toast(r);
              else toast(`${arcLabel(r.arcId)} gebaut – jetzt einsetzbar`);
              save();
              render();
            },
          }, 'Bauen'));
      }),
    ),
  );
  out.push(h('h2', {}, `ARCs (${s.arcs.length})`));
  const ownedIds = new Set(s.arcs.map((a) => a.arcId));
  out.push(
    h(
      'div',
      { class: 'list' },
      ...[...s.arcs]
        .sort((a, b) => a.arcId.localeCompare(b.arcId))
        .map((a) => card(`${arcLabel(a.arcId)} · ${weaponOf(a).name}`, h('span', {}, clsChip(a.arcId), ' ', arcById(a.arcId).type.name), h('button', { class: 'small', onclick: () => arcDetail(s, a) }, 'Details'))),
    ),
  );
  const missing = ALL_ARCS.filter((a) => !ownedIds.has(a.id) && !s.blueprints.includes(a.id));
  if (missing.length) {
    out.push(h('h2', {}, 'Noch nicht gefunden'));
    out.push(h('div', { class: 'list' }, ...missing.map((a) => {
      const el = card(a.name, h('span', {}, clsChip(a.id), ` ${a.type.name} · ${a.faction === 'factory10' ? 'Factory 10' : 'Solaris'}`));
      el.classList.add('locked');
      return el;
    })));
  }
  return out;
}

// ---------- Lager ----------

function storageTab(s: GameState): Node[] {
  const out: Node[] = [h('h2', {}, 'Ressourcen')];
  out.push(h('div', { class: 'list' }, ...RESOURCE_KEYS.map((k) => card(RESOURCE_NAMES[k], k === 'scrap' ? 'Schrott-Stapel, Rudel-Beute, Recyceln' : k === 'ore' ? 'Abbau mit dem Schiff' : k === 'parts' ? 'Fraktionsressource Factory 10' : 'Fraktionsressource Solaris', h('b', {}, String(s.resources[k]))))));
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
            h('div', { class: 'list' }, ...r.map((x) => card(x.kind === 'resources' ? costText(x.cost) : x.result?.kind === 'recycled' ? `Bauplan ${arcLabel(x.arcId)} recycelt: ${costText(x.result.cost)}` : `Bauplan: ${arcLabel(x.arcId)}`, RARITY_NAMES[x.rarity]))),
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
    card('Rebond-Impuls', cd === 0 ? 'Bereit. Wilde ARCs unter 30 % Integrität werden abgeschaltet statt zerstört (Fangchance ×3).' : `Lädt: noch ${cd} von ${REBOND_COOLDOWN_FIGHTS} Kämpfen`),
    card('Fangchance', `${(s.catch.chancePm / 10).toFixed(0)} % je gewonnenem Kampf gegen ein Rudel (+2 Prozentpunkte je Kampf ohne Fang)`),
    h('h2', {}, 'Hangar'),
    card('Hangar-Plätze', `${s.hangar} von 10 – so viele ARCs nimmst du in einen Einsatz mit. +1 für jeden befreiten Areal-Kern.`),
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
    h('p', { class: 'muted' }, `Kämpfe: ${s.fights} · gespeichert im Browser. Exportieren sichert ihn als Datei (Backup, anderes Gerät).`),
    h('button', {
      onclick: () =>
        openModal(
          h('h3', {}, 'Spielstand zurücksetzen?'),
          h('p', {}, 'Alle Fortschritte gehen verloren.'),
          h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Abbrechen'), h('button', { onclick: () => (resetGame(), closeModal(), (mapView = 'stars'), render()) }, 'Zurücksetzen')),
        ),
    }, 'Zurücksetzen'),
    h('button', { onclick: exportSave }, 'Exportieren'),
    h('button', { onclick: pickImportFile }, 'Importieren'),
  ];
}
