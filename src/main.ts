// MVP: Hauptmenü (5 Tabs) → Sternkarte → Akt-Karte → Areal (Insel) → Kampf gegen wilde Rudel.
import { battleTick, openBattle } from './ui/battle-screen';
import { hideMenu, hooks, initTabs, render, showMenu } from './ui/menus';
import { enterAreal, initTerrain, terrainTick } from './ui/terrain-screen';
import { actMapTick, closeActMap, initActMap, openActMap } from './ui/actmap-screen';
import { chooseSlot, ensureSlots, game, loadNotice, save } from './ui/store';
import { openStart } from './ui/start-screen';
import { freighterOpen, OUTPOST, storyProgress } from './meta/act';
import { FREIGHTER } from './meta/world';
import { toast } from './ui/dom';
import { debugFrame } from './render/debug-stats';
import { initServiceWorker } from './ui/update';

initTabs();
// Aus dem Areal zurück auf die Akt-Karte (dort lag der Zugang)
initTerrain(() => openActMap());
initActMap(() => showMenu('map'));

hooks.openActMap = () => {
  hideMenu();
  openActMap();
};
hooks.enterAreal = (def) => {
  hideMenu();
  closeActMap();
  enterAreal(def);
};
hooks.startTutorial = () => {
  hideMenu();
  closeActMap();
  enterAreal(FREIGHTER);
};
hooks.simFight = (f) => {
  hideMenu();
  openBattle({ ...f, rebondReady: f.wild, onEnd: () => showMenu('settings') });
};

// Auf dem Handy feuert beforeunload oft nicht (App-Wechsel, Tab im Hintergrund beendet): zusätzlich beim Verstecken speichern.
window.addEventListener('beforeunload', save);
window.addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') save();
});
// Startbildschirm: Spielstand wählen (drei Plätze, 15.12.2026); erst danach läuft das Spiel
ensureSlots();
let playing = false;
openStart((slot) => {
  chooseSlot(slot);
  save();
  playing = true;
  // Neues Spiel bzw. Tutorial noch nicht durch: direkt in den Frachter (Story beginnt dort), sonst Hauptmenü
  if (storyProgress(game()) < OUTPOST && freighterOpen(game())) hooks.startTutorial();
  else {
    showMenu('map');
    render();
  }
  if (loadNotice) toast(loadNotice);
});
initServiceWorker();

/** Spielzeit zählen (nur sichtbar und nach der Wahl), alle 30 s sichern. */
let sinceSave = 0;
function countPlay(dt: number): void {
  if (!playing || document.visibilityState !== 'visible') return;
  const s = game();
  s.playMs = (s.playMs ?? 0) + dt;
  if ((sinceSave += dt) >= 30000) {
    sinceSave = 0;
    save();
  }
}

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(250, now - last);
  last = now;
  battleTick(now, dt);
  terrainTick(now, dt);
  actMapTick(now, dt);
  debugFrame(now, dt);
  countPlay(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
