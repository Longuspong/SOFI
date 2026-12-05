// MVP: Hauptmenü (5 Tabs) → Sternkarte → Areal → Terrain → Kampf gegen wilde Rudel.
import { squadOf } from './data/squads';
import { battleTick, openBattle } from './ui/battle-screen';
import { hideMenu, hooks, initTabs, render, showMenu } from './ui/menus';
import { enterAreal, initTerrain, terrainTick } from './ui/terrain-screen';
import { save } from './ui/store';

initTabs();
initTerrain(() => showMenu('map'));

hooks.enterAreal = (def) => {
  hideMenu();
  enterAreal(def);
};
hooks.testFight = (a, b) => {
  hideMenu();
  openBattle({
    mine: squadOf(a, 'balanced'), // Simulator: volle 6er-Squads
    enemy: squadOf(b, 'balanced'),
    wild: true,
    rebondReady: true,
    title: 'Simulator',
    onEnd: () => showMenu('ship'),
  });
};

window.addEventListener('beforeunload', save);
save(); // neuer Spielstand sofort sichern
showMenu('map');
render();

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(250, now - last);
  last = now;
  battleTick(now, dt);
  terrainTick(now, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
