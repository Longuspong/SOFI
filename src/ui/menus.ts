// Hauptmenü mit 5 Tabs (game-design 10): Karte, Squad, Sammlung, Lager, Schiff.
import type { Battleframe, Faction } from '../sim/defs';
import { arcById, ALL_ARCS } from '../data/index';
import { REBOND_COOLDOWN_FIGHTS } from '../meta/catch';
import {
  autoSlots,
  blueprintKey,
  ownedArc,
  RESOURCE_KEYS,
  RESOURCE_NAMES,
  toggleSquadMember,
  type GameState,
  type OwnedArc,
} from '../meta/state';
import {
  CACHE_NAMES,
  canAfford,
  canRecycleWithBlueprint,
  openCache,
  RARITY_NAMES,
  rebuild,
  rebuildCost,
  recycleBlueprint,
  recycleWreck,
  recycleYield,
  repairCost,
  repairWreck,
  BLUEPRINT_RECYCLE,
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
import { ABILITY_NAMES, CLASS_NAMES, costText, FRAME_NAMES, PASSIVE_NAMES } from './labels';
import { simulatorView, type SimFight } from './simulator';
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

const FRAMES: Battleframe[] = ['heavy', 'balanced', 'assault'];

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
  const owned = [...s.arcs].sort((a, b) => a.arcId.localeCompare(b.arcId) || a.frame.localeCompare(b.frame));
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
        const el = card(`${arcLabel(a.arcId)} · ${FRAME_NAMES[a.frame]}`, h('span', {}, clsChip(a.arcId), ' ', arcById(a.arcId).type.name), h('button', {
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

function arcDetail(s: GameState, a: OwnedArc): void {
  const def = arcById(a.arcId);
  const w = def.weapon;
  const st = def.frames[a.frame];
  const rows: Node[] = [
    h('h3', {}, `${def.name} · ${FRAME_NAMES[a.frame]}`),
    h('div', {}, clsChip(a.arcId), ' ', `${def.type.name} · ${def.faction === 'factory10' ? 'Factory 10' : 'Solaris'}`),
    h('p', {}, `Integrität ${st.integrity} · Tempo ${st.speed} · Rüstung ${st.armor} · Power ${(st.power / 10).toFixed(0)} % · Recovery ${st.recovery}`),
    h('p', {}, `Passive: ${PASSIVE_NAMES[def.type.passive.kind]}`),
    h('p', {}, `Waffe: ${w.name} · ${w.damageType === 'kinetic' ? 'kinetisch' : 'Energie'} · Reichweite ${w.range / 1000} · Attackspeed ${w.attackSpeed} · ${w.damage} Schaden · Fähigkeit ${ABILITY_NAMES[w.ability.kind]}`),
    h('h2', {}, 'Umbau'),
  ];
  const cost = rebuildCost(a.arcId);
  for (const f of FRAMES) {
    if (f === a.frame) continue;
    const n = s.blueprints[blueprintKey(a.arcId, f)] ?? 0;
    rows.push(
      card(
        `→ ${FRAME_NAMES[f]}`,
        n ? `Bauplan ×${n} · Kosten ${costText(cost)}` : 'Bauplan fehlt',
        h('button', {
          class: 'small',
          disabled: !n || !canAfford(s, cost),
          onclick: () => {
            const err = rebuild(s, a.uid, f);
            if (err) toast(err);
            else {
              toast(`${def.name} umgebaut: ${FRAME_NAMES[f]}`);
              save();
              closeModal();
              render();
            }
          },
        }, 'Umbauen'),
      ),
    );
  }
  rows.push(h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Schließen')));
  openModal(...rows);
}

function recycleDialog(s: GameState, uid: number): void {
  const w = s.wrecks.find((x) => x.uid === uid)!;
  const withBp = canRecycleWithBlueprint(s, w.arcId, w.frame);
  const doIt = (bp: boolean) => {
    const r = recycleWreck(s, uid, bp);
    if (typeof r === 'string') toast(r);
    else toast(`Recycelt: ${costText(r)}${bp ? ' + Bauplan' : ''}`);
    save();
    closeModal();
    render();
  };
  openModal(
    h('h3', {}, `${arcLabel(w.arcId)} · ${FRAME_NAMES[w.frame]} recyceln`),
    card('Bauplan + Ressourcen', withBp ? `Bauplan ${arcLabel(w.arcId)} ${FRAME_NAMES[w.frame]} + ${costText(recycleYield(w.arcId, false))}` : 'Diesen Battleframe besitzt du schon', h('button', { class: 'small', disabled: !withBp, onclick: () => doIt(true) }, 'Wählen')),
    card('Nur Ressourcen (+50 %)', costText(recycleYield(w.arcId, true)), h('button', { class: 'small', onclick: () => doIt(false) }, 'Wählen')),
    h('div', { class: 'actions' }, h('button', { onclick: closeModal }, 'Abbrechen')),
  );
}

function collectionTab(s: GameState): Node[] {
  const out: Node[] = [];
  out.push(h('h2', {}, `Wracks (${s.wrecks.length})`));
  if (!s.wrecks.length) out.push(h('p', { class: 'muted' }, 'Noch keine Wracks. Gewinne Kämpfe gegen wilde Rudel – mit dem Rebond-Impuls steigt die Fangchance.'));
  out.push(
    h(
      'div',
      { class: 'list' },
      ...s.wrecks.map((w) => {
        const cost = repairCost(w.arcId);
        return card(`Wrack: ${arcLabel(w.arcId)} · ${FRAME_NAMES[w.frame]}`, h('span', {}, clsChip(w.arcId), ` Reparatur: ${costText(cost)}`),
          h('button', {
            class: 'small primary',
            disabled: !canAfford(s, cost),
            onclick: () => {
              const r = repairWreck(s, w.uid);
              if (typeof r === 'string') toast(r);
              else toast(`${arcLabel(r.arcId)} repariert – jetzt in der Sammlung`);
              save();
              render();
            },
          }, 'Reparieren'),
          h('button', { class: 'small', onclick: () => recycleDialog(s, w.uid) }, 'Recyceln'));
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
        .map((a) => card(`${arcLabel(a.arcId)} · ${FRAME_NAMES[a.frame]}`, h('span', {}, clsChip(a.arcId), ' ', arcById(a.arcId).type.name), h('button', { class: 'small', onclick: () => arcDetail(s, a) }, 'Details'))),
    ),
  );
  const missing = ALL_ARCS.filter((a) => !ownedIds.has(a.id));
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
            h('div', { class: 'list' }, ...r.map((x) => card(x.kind === 'resources' ? costText(x.cost) : `Bauplan: ${arcLabel(x.arcId)} · ${FRAME_NAMES[x.frame]}`, RARITY_NAMES[x.rarity]))),
            h('div', { class: 'actions' }, h('button', { class: 'primary', onclick: () => (closeModal(), render()) }, 'Einlagern')),
          );
        },
      }, 'Öffnen')),
    )),
  );
  const bps = Object.entries(s.blueprints);
  out.push(h('h2', {}, `Baupläne (${bps.reduce((a, [, n]) => a + n, 0)})`));
  if (!bps.length) out.push(h('p', { class: 'muted' }, 'Baupläne bekommst du beim Recyceln von Wracks oder aus Caches. Mit Bauplan + Ressourcen baust du einen ARC in der Sammlung um.'));
  out.push(
    h('div', { class: 'list' }, ...bps.map(([k, n]) => {
      const [arcId, frame] = k.split(':') as [string, Battleframe];
      return card(`${arcLabel(arcId)} · ${FRAME_NAMES[frame]} ×${n}`, `Recyceln: ${costText(BLUEPRINT_RECYCLE)}`, h('button', {
        class: 'small',
        onclick: () => {
          const err = recycleBlueprint(s, k);
          if (err) toast(err);
          save();
          render();
        },
      }, 'Recyceln'));
    })),
  );
  out.push(h('p', { class: 'muted' }, 'Shop (Wracks und Baupläne verkaufen) folgt später.'));
  return out;
}

// ---------- Schiff ----------

function shipTab(s: GameState): Node[] {
  const cd = s.catch.rebondCooldown;
  return [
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
