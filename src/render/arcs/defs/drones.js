// Drohnen wilder Rudel – PLATZHALTER-MODELLE (13.12.2026).
// Nutzen vorerst Körper bestehender ARCs derselben Fraktion und werden in der Arena kleiner gezeigt
// (ArcDef.modelScale). Eigene „zusammengebastelte“, fraktionsgebundene Drohnen-Modelle folgen (Claude-Design-Sitzung).
import kingx from './kingx.js';
import kaliber from './kaliber.js';
import molok from './molok.js';
import trombus from './trombus.js';
import tendril from './tendril.js';
import zenith from './zenith.js';
import baobab from './baobab.js';
import chlora from './chlora.js';

const KINDS = [
  ['melee', 'Nahkampf-Drohne', kingx, tendril],
  ['ranged', 'Fernkampf-Drohne', kaliber, zenith],
  ['guard', 'Schützer-Drohne', molok, baobab],
  ['repair', 'Reparatur-Drohne', trombus, chlora],
];

export default KINDS.flatMap(([kind, name, f10, sol]) => [
  { ...f10, id: `drone-f10-${kind}`, name, placeholder: true, note: `Platzhalter (${f10.name}-Körper).` },
  { ...sol, id: `drone-sol-${kind}`, name, placeholder: true, note: `Platzhalter (${sol.name}-Körper).` },
]);
