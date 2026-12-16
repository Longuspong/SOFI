// ARC-Modelle: Einstieg für das Spiel. Ordnet jede ARC-ID ihrem Referenzmodell zu.
import molok from './defs/molok.js';
import kingx from './defs/kingx.js';
import kaliber from './defs/kaliber.js';
import hysterio from './defs/hysterio.js';
import trombus from './defs/trombus.js';
import rotor from './defs/rotor.js';
import zenith from './defs/zenith.js';
import baobab from './defs/baobab.js';
import tendril from './defs/tendril.js';
import flare from './defs/flare.js';
import chlora from './defs/chlora.js';
import bloom from './defs/bloom.js';
import saboto from './defs/saboto.js';
import distolio from './defs/distolio.js';
import drones from './defs/drones.js';

export const ARC_MODELS = Object.fromEntries([molok, kingx, kaliber, hysterio, trombus, rotor, saboto, zenith, baobab, tendril, flare, chlora, bloom, distolio, ...drones].map((d) => [d.id, d]));
export { ArcRig, makeProxy, buildStaticArc } from './runtime.js';
export { createFX } from './fx.js';
export { abilityColor } from './ability-fx.js';
export { U, outlineMat, PAL, buildArcModel } from './kit.js';
