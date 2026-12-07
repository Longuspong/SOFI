// MVP: Hauptmenü (5 Tabs) → Sternkarte → Areal → Terrain → Kampf gegen wilde Rudel.
import { battleTick, openBattle } from './ui/battle-screen';
import { hideMenu, hooks, initTabs, render, showMenu } from './ui/menus';
import { enterAreal, initTerrain, terrainTick } from './ui/terrain-screen';
import { loadNotice, save } from './ui/store';
import { toast } from './ui/dom';
import { debugFrame } from './render/debug-stats';
import { initServiceWorker } from './ui/update';

initTabs();
initTerrain(() => showMenu('map'));

hooks.enterAreal = (def) => {
  hideMenu();
  enterAreal(def);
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
save(); // neuer Spielstand sofort sichern
showMenu('map');
render();
if (loadNotice) toast(loadNotice);
initServiceWorker();

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(250, now - last);
  last = now;
  battleTick(now, dt);
  terrainTick(now, dt);
  debugFrame(now, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
