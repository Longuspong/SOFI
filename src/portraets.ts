// Prüfseite der ARC-Profilbilder (15.12.2026): alle Gesichter aus dem Hangar-Modell, groß und in HUD-Größe.
// Aufruf: /portraets.html. Nicht Teil des Spiels.
import { arcPortrait } from './render/arc-portrait';
import { ARC_MODELS } from './render/arcs/index.js';

const ORDER = ['f10-molok', 'f10-kingx', 'f10-kaliber', 'f10-hysterio', 'f10-trombus', 'f10-rotor', 'f10-saboto', 'sol-zenith', 'sol-baobab', 'sol-tendril', 'sol-flare', 'sol-chlora', 'sol-bloom', 'sol-distolio'];
const size = Number(new URLSearchParams(location.search).get('size') ?? 128);
const grid = document.getElementById('grid')!;
const small = document.getElementById('small')!;
for (const id of ORDER) {
  const big = arcPortrait(id, size, size);
  const box = document.createElement('div');
  box.className = 'p';
  box.dataset.id = id;
  if (big) box.append(big);
  const label = document.createElement('div');
  label.textContent = ARC_MODELS[id]?.name ?? id;
  box.append(label);
  grid.append(box);
  const s = arcPortrait(id, 34, 34);
  if (s) small.append(s);
}
document.body.dataset.ready = '1';
