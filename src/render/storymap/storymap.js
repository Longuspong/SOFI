/* ============================================================
   Story-Karte Akt 1 (Solaria) in 3D [ENTWURF, 11.12.2026]
   Die Tafel des Operators als schwebende Landschaft: unten die Absturzstelle,
   oben die Höhle. Story-Knoten, Orte und Exploration-Zugänge liegen auf dem Gelände,
   Wege sind harte Ink-Linien (erledigt) oder gestrichelt (offen).
   Nur Darstellung; Namen sind Arbeitsnamen, Spieltexte später auf Englisch.
   ============================================================ */
import * as THREE from 'three';
import {
  PAL, V, M, Soup, finalize, makeToonMaterial, setDetail, setMaterialMap, lineGeometry, lineMaterial,
  block, prism, lathe, ball, leaf, torus, cable, glow, sevenSeg, sunEmblem, hexEmblem,
} from '../arcs/kit.js';
import { ARC_MODELS } from '../arcs/index.js';
import { buildStaticArc } from '../arcs/runtime.js';
import { buildShip, SHIP_COL as S } from '../ships/shipkit.js';
import { SHIPS } from '../ships/index.js';
import { TERRAIN, rng, noise2 } from '../areal3d/areal.js';

/* Knoten in Story-Reihenfolge. kind: story (nummeriert), place (Ort ohne Kampf) */
export const STORY_NODES = [
  { id: 'freighter', kind: 'story', n: '1', name: 'Freighter', x: -17, z: 49, sky: 15, text: 'Tutorial an Bord, Kampf gegen das Schiffssystem. Bruchlandung.' },
  { id: 'crash', kind: 'story', n: '2', name: 'Crash Site', x: -10, z: 36, text: 'Funkkontakt, Weg durch wilde Rudel zum Außenposten. Nach dem Außenposten öffnet daneben die Exploration Absturzstelle.' },
  { id: 'outpost', kind: 'place', name: 'Outpost', x: 9, z: 23, text: 'Fangen freigeschaltet, Schiff repariert: ab hier freier Flug und Exploration. Die Solaris schicken zurück zur Absturzstelle.' },
  { id: 'alpha7', kind: 'story', n: '3', name: 'Alpha Seven', x: -5, z: 12, text: 'Angriff auf den Außenposten, Kämpfe hintereinander, Gegenangriff. Der Söldnerträger zieht ab.' },
  { id: 'road', kind: 'story', n: '4', name: 'Road', x: 7, z: -3, text: 'Weg nach Hegrakolios. Ruinen-Eingang angedeutet, Schiffskampf gegen den Harpunier.' },
  { id: 'hegra', kind: 'place', name: 'Hegrakolios', x: -3, z: -20, text: 'Rahrion, Dialog. Die Wurzelarche liegt über der Stadt.' },
  { id: 'lab', kind: 'story', n: '5', name: 'Lab Samples', x: -19, z: -29, text: 'Auftrag für Rahrion, frei in der Reihenfolge mit 6.' },
  { id: 'radar', kind: 'story', n: '6', name: 'Radar Data', x: 15, z: -30, text: 'Auftrag für Rahrion, frei in der Reihenfolge mit 5.' },
  { id: 'trail', kind: 'story', n: '7', name: 'Alpha Trail', x: 2, z: -42, text: 'Alpha-Rudel. Der Alpha läuft sichtbar aus dem Bild.' },
  { id: 'cave', kind: 'story', n: '8', name: 'Cave', x: -3, z: -57, text: 'Der Alpha wird gestellt; Kisten von Factory 10. Ende Akt 1.' },
];
/* Wege: [von, nach, Zwischenpunkte] */
const ROUTES = [
  ['freighter', 'crash', 'fall'], ['crash', 'outpost'], ['outpost', 'alpha7'], ['alpha7', 'road'], ['road', 'hegra'],
  ['hegra', 'lab'], ['hegra', 'radar'], ['hegra', 'trail'], ['trail', 'cave'],
];
/* Exploration-Zugänge, offen ab dem Außenposten. f10: Absturzstelle (übrige F10-ARCs des Frachters), Nebenknoten der Story-Absturzstelle */
const EXPLORE = [
  { key: 'absturzstelle', name: 'Crash Site', x: -24, z: 31, f10: true, link: 'crash' },
  { key: 'lichtung', name: 'Lichtung', x: 25, z: 30 },
  { key: 'wurzelhain', name: 'Wurzelhain', x: -25, z: -8 },
  { key: 'sonnenfeld', name: 'Sonnenfeld', x: 24, z: -46 },
];
const NODE = Object.fromEntries(STORY_NODES.map((n, i) => [n.id, { ...n, i }]));

/** Insel-Umriss: abgerundetes Band, unten breit, oben schmaler (Berge) */
function outline(z) { const u = Math.min(1, Math.abs((z + 2) / 62)); return (33 + Math.sin(z * .09) * 2) * Math.pow(1 - Math.pow(u, 3), 1 / 3); }

export function buildStoryMap(o = {}) {
  const D = (o.lod ?? 0) === 0;
  const root = new THREE.Group();
  const n1 = noise2(91), n2 = noise2(17), R = rng(4242);
  const inside = (x, z) => z > -64 && z < 60 && Math.abs(x) < outline(z) * (1 + (n2(z * .08, x > 0 ? 3 : 7) - .5) * .14);
  // Höhe: Hügel, nach oben steigend, Gebirge hinter der Höhle, Senke an der Absturzstelle
  const H = (x, z) => {
    let h = (n1(x * .07, z * .07) - .5) * 2.4 + (n1(x * .2 + 5, z * .2) - .5) * .5;
    h += Math.max(0, -z - 30) * .07;
    const dc = Math.hypot(x + 10, z - 36); if (dc < 6) h -= (1 - dc / 6) * 1.2;
    const dm = Math.hypot(x + 3, z + 64); if (dm < 16) h += Math.pow(1 - dm / 16, 1.5) * 9;
    return h;
  };
  // Gebiete als ruhige Flächen
  const region = (x, z) => {
    const w = (n2(x * .06, z * .06) - .5) * 8, zz = z + w;
    if (zz > 30) return Math.hypot(x + 10, z - 36) < 9 ? TERRAIN.scrap : TERRAIN.moss;
    if (zz > 5) return TERRAIN.grass;
    if (zz > -12) return TERRAIN.rock;
    if (zz > -26) return TERRAIN.glowfield;
    if (zz > -48) return TERRAIN.grove;
    return TERRAIN.cliff;
  };

  // Modelle zuerst (sie setzen die Detailstufe selbst)
  const ships = [];
  const addShip = (id, state, x, z, y, s, yaw) => { const sh = buildShip(SHIPS[id], { lod: 1, state }); sh.root.scale.setScalar(s * .7); sh.root.position.set(x, y, z); sh.root.rotation.y = yaw; ships.push(sh); return sh; };
  const kielSky = addShip('kiel', 'docked', NODE.freighter.x, NODE.freighter.z, 0, .75, .5);
  const kielCrash = addShip('kiel', 'damaged', NODE.crash.x - 3, NODE.crash.z + 1, 0, .6, -.6);
  addShip('lichtsegler', undefined, NODE.outpost.x + 5, NODE.outpost.z - 1, 0, .55, 2.2);
  addShip('soeldnertraeger', undefined, -24, 12, 0, .5, -1.9);
  addShip('harpunier', undefined, 19, -4, 0, .5, -2.6);
  addShip('wurzelarche', undefined, NODE.hegra.x + 7, NODE.hegra.z - 6, 0, .95, .4);
  const alpha = buildStaticArc(ARC_MODELS['sol-baobab'], 'heavy', new THREE.Color(PAL.enemy));
  const pack = ['sol-tendril', 'sol-flare'].map((id, i) => buildStaticArc(ARC_MODELS[id], i ? 'assault' : 'balanced', new THREE.Color(PAL.enemy)));

  setDetail(D); setMaterialMap(new Map([[S.wood, 2], [S.woodDark, 2], [TERRAIN.cliffDark, 1], [S.stone, 1], [S.stoneLight, 1]]));
  const toon = makeToonMaterial({ gloss: 0, phase: 0 }), toonGloss = makeToonMaterial({ gloss: .6, phase: 0 });
  const soups = { ground: new Soup(), rocks: new Soup(), flora: new Soup(), props: new Soup(), glow: new Soup() };
  const up = V(0, 1, 0);

  /* --- Boden: Gebietsfarbe über die Nachbarschaft gemittelt, damit die Grenzen weich verlaufen --- */
  const BL = 3.2, OFF = [[0, 0, 2], [BL, 0, 1], [-BL, 0, 1], [0, BL, 1], [0, -BL, 1], [BL * .7, BL * .7, .7], [-BL * .7, -BL * .7, .7], [BL * .7, -BL * .7, .7], [-BL * .7, BL * .7, .7]];
  const soft = (x, z) => { const c = new THREE.Color(0, 0, 0); let w = 0; for (const [dx, dz, wt] of OFF) { const r = region(x + dx, z + dz); c.r += r.r * wt; c.g += r.g * wt; c.b += r.b * wt; w += wt; } return c.multiplyScalar(1 / w); };
  const cell = D ? 1.25 : 2;
  for (let x = -40; x < 40; x += cell) for (let z = -66; z < 62; z += cell) {
    const x1 = x + cell, z1 = z + cell;
    for (const tri of [[[x, z], [x1, z], [x1, z1]], [[x, z], [x1, z1], [x, z1]]]) {
      const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cz = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      if (!inside(cx, cz)) continue;
      soups.ground.add({ outline: false, polys: [{ pts: tri.map(([px, pz]) => V(px, H(px, pz), pz)), col: soft(cx, cz), emit: 0, line: false, dir: up }] });
    }
  }
  /* --- Klippenrand: Umriss abtasten --- */
  const rim = [];
  const zs = []; for (let z = -63.5; z <= 59.5; z += 1.5) if (inside(0, z)) zs.push(z);
  for (const z of zs) { let x = 0; while (inside(x + .25, z)) x += .25; rim.push([x, z]); }
  for (const z of zs.slice().reverse()) { let x = 0; while (inside(x - .25, z)) x -= .25; rim.push([x, z]); }
  const rimLines = [];
  for (let i = 0; i < rim.length; i++) {
    const [ax, az] = rim[i], [bx, bz] = rim[(i + 1) % rim.length], ya = H(ax, az), yb = H(bx, bz), d = 5 + Math.sin(i * 1.3) * 1.5;
    soups.rocks.add({ polys: [{ pts: [V(ax, ya, az), V(bx, yb, bz), V(bx * .9, yb - d, bz * .95), V(ax * .9, ya - d, az * .95)], col: i % 3 ? TERRAIN.cliff : TERRAIN.cliffDark, emit: 0, line: false, dir: V(ax, 0, az * .3).normalize() }] });
    soups.rocks.add({ polys: [{ pts: [V(ax * .9, ya - d, az * .95), V(bx * .9, yb - d, bz * .95), V(bx * .5, yb - d - 4, bz * .8), V(ax * .5, ya - d - 4, az * .8)], col: TERRAIN.cliffDark, emit: 0, line: false, dir: V(ax, -1, az * .3).normalize() }] });
    rimLines.push(ax, ya + .03, az, bx, yb + .03, bz);
  }

  /* --- Helfer --- */
  // Fels am tiefsten Punkt seiner Grundfläche verankern und nach unten verlängern: kein Schweben am Hang
  const boulder = (x, z, r, h, col = TERRAIN.rock, o = {}) => {
    const d = r * (1.3 + R() * .5), y0 = H(x, z); let lo = y0;
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; lo = Math.min(lo, H(x + Math.cos(a) * r * .9, z + Math.sin(a) * Math.max(r, d / 2) * .9)); }
    const hh = h * .9 + (y0 - lo) + h * .1;
    soups.rocks.add(block({ w: r * 2, h: hh, d, tw: o.tw ?? .45 + R() * .3, td: o.td ?? .4 + R() * .35, ox: o.ox ?? (R() - .5) * r * .5, oz: o.oz ?? (R() - .5) * r * .5, col, c: o.c ?? (D ? .14 : 0) }), M([x, lo - h * .1 + hh / 2, z], [(R() - .5) * .3, R() * 6, (R() - .5) * .3]));
  };
  /* Gipfel: spitzer, schiefer Hauptblock und ein bis zwei Vorgipfel daneben; ab und zu ein hoher Zacken */
  const peak = (x, z, r, h, col = TERRAIN.rock) => {
    const tall = R() < .2 ? 1.5 : 1; r *= 1.3;
    boulder(x, z, r, h * (1 + R() * .45) * tall, col, { c: D ? .05 : 0, tw: .08 + R() * .16, td: .1 + R() * .2, ox: (R() - .5) * r * .7, oz: (R() - .5) * r * .7 });
    const nS = 1 + (R() < .55 ? 1 : 0);
    for (let i = 0; i < nS; i++) {
      const a = R() * Math.PI * 2, d = r * (.7 + R() * .4);
      boulder(x + Math.cos(a) * d, z + Math.sin(a) * d, r * (.5 + R() * .25), h * (.45 + R() * .35), TERRAIN.cliffDark, { c: D ? .05 : 0, tw: .15 + R() * .25, td: .15 + R() * .25 });
    }
  };
  const tree = (x, z, s) => {
    const y = H(x, z), hh = (1.2 + R() * 1.4) * s;
    soups.flora.add(prism({ r: .16 * s, r2: .1 * s, h: hh, n: 6, col: S.woodDark }), M([x, y + hh / 2, z]));
    const c = [S.leaf, S.leafLight, S.leafDark, TERRAIN.grove][Math.floor(R() * 4)];
    if (R() < .5) soups.flora.add(lathe({ prof: [[0, 0], [1.0 * s, .25 * s], [.8 * s, .9 * s], [.35 * s, 1.4 * s], [0, 1.6 * s]], n: D ? 7 : 5, col: c }), M([x, y + hh * .8, z], [0, R() * 6, 0]));
    else soups.flora.add(ball(.75 * s, c, D ? 7 : 5), M([x, y + hh + .3 * s, z]));
  };
  const crystal = (x, z, col, s = 1) => { const y = H(x, z); for (let k = 0; k < 3; k++) { const hh = (.8 + R() * 1.2) * s; soups.glow.add(glow(prism({ r: .18 * s, r2: 0, h: hh, n: 5, col })), M([x + (R() - .5) * .8 * s, y + hh * .4, z + (R() - .5) * .8 * s], [(R() - .5) * .6, R() * 6, (R() - .5) * .6])); } };
  const scrap = (x, z, s = 1) => { const y = H(x, z), cols = [S.f10Steel, PAL.f10, S.f10Hull, S.rust, PAL.recess]; for (let k = 0; k < 5; k++) { const w = (.4 + R() * .7) * s; soups.props.add(block({ w, h: w * .6, d: w * .9, col: cols[k % 5], c: .04 }), M([x + (R() - .5) * 1.6 * s, y + .2 + k * .1, z + (R() - .5) * 1.6 * s], [R(), R() * 6, R()])); } };
  const hut = (x, z, s = 1) => {
    const y = H(x, z);
    soups.props.add(prism({ r: 1.1 * s, r2: 1.0 * s, h: .9 * s, n: 8, col: S.stoneLight, c: .05 }), M([x, y + .45 * s, z]));
    soups.props.add(lathe({ prof: [[1.25 * s, 0], [1.05 * s, .5 * s], [.5 * s, 1.0 * s], [0, 1.15 * s]], n: 8, col: S.onyx }), M([x, y + .9 * s, z]));
    soups.glow.add(glow(block({ w: .35 * s, h: .5 * s, d: .1, col: PAL.light })), M([x, y + .4 * s, z + 1.05 * s]));
  };
  const tower = (x, z, h, s = 1) => {
    const y = H(x, z);
    soups.props.add(prism({ r: .9 * s, r2: .7 * s, h, n: 6, col: S.stone, c: .06 }), M([x, y + h / 2, z]));
    soups.props.add(torus(.6 * s, 1.0 * s, .25, S.solFrame, { n: 6 }), M([x, y + h, z]));
    soups.flora.add(leaf(1.4 * s, .55 * s, .05, S.leaf, { rib: false }), M([x, y + h + .1, z], [0, R() * 6, .5]));
    soups.glow.add(glow(ball(.25 * s, PAL.light, 6)), M([x, y + h + .55 * s, z]));
  };

  /* --- Gebiete ausstatten --- */
  for (let x = -36; x < 36; x += D ? 2.4 : 3.6) for (let z = -62; z < 58; z += D ? 2.4 : 3.6) {
    const px = x + (R() - .5) * 2, pz = z + (R() - .5) * 2;
    if (!inside(px, pz) || Math.abs(px) > outline(pz) - 2) continue;
    if (STORY_NODES.some(n => Math.hypot(n.x - px, n.z - pz) < 5.5) || EXPLORE.some(e => Math.hypot(e.x - px, e.z - pz) < 4)) continue;
    if (Math.abs(px - pathX(pz)) < 2.2) continue;
    const c = region(px + (R() - .5) * 6, pz + (R() - .5) * 6), u = R();
    if (c === TERRAIN.moss) { if (u < .16) tree(px, pz, .9); else if (u < .2) boulder(px, pz, .5, .8); }
    else if (c === TERRAIN.scrap) { if (u < .25) scrap(px, pz, .8); }
    else if (c === TERRAIN.grass) { if (u < .22) tree(px, pz, 1); }
    else if (c === TERRAIN.rock) { if (u < .3) boulder(px, pz, .7 + R() * .6, 1.2 + R() * 1.6); else if (u < .36) tree(px, pz, .8); }
    else if (c === TERRAIN.glowfield) { if (u < .1) crystal(px, pz, PAL.electro, .8); else if (u < .2) tree(px, pz, .8); }
    else if (c === TERRAIN.grove) { if (u < .5) tree(px, pz, 1.1 + R() * .5); }
    else if (u < .3) peak(px, pz, 1.2 + R(), 2.4 + R() * 2.5, R() < .5 ? S.stoneLight : TERRAIN.rock);
  }
  // Pfad-Schätzung zum Freihalten: grob die Hauptlinie der Story
  function pathX(z) { const L = ['crash', 'outpost', 'alpha7', 'road', 'hegra', 'trail', 'cave'].map(k => NODE[k]); for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if (z <= a.z && z >= b.z) return a.x + (b.x - a.x) * (z - a.z) / (b.z - a.z); } return 999; }

  /* --- Orte und Bauten --- */
  // Absturzstelle: Trümmerschneise
  for (let k = 0; k < 6; k++) scrap(NODE.crash.x - 6 + k * 1.3, NODE.crash.z + 4 - k * .4, .7);
  // Außenposten: Hütten, Lichtmasten, Zaun aus Blattplatten
  for (let k = 0; k < 5; k++) { const a = k * 1.25 + .3; hut(NODE.outpost.x + Math.cos(a) * 4.2, NODE.outpost.z + Math.sin(a) * 3.4, .8 + (k % 2) * .2); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, x = NODE.outpost.x + Math.cos(a) * 7, z = NODE.outpost.z + Math.sin(a) * 6; if (k % 4 === 3) continue; soups.flora.add(leaf(1.6, .6, .06, k % 2 ? S.leaf : S.leafDark, { rib: false }), M([x, H(x, z) + .05, z], [0, -a, 1.2])); }
  // Alpha Seven: Gefechtsfeld mit Kratern und Schutt
  for (let k = 0; k < 4; k++) { const x = NODE.alpha7.x + (R() - .5) * 8, z = NODE.alpha7.z + (R() - .5) * 6; soups.props.add(torus(.7, 1.2, .25, TERRAIN.cliffDark, { n: 7 }), M([x, H(x, z) + .05, z])); }
  // Straße: Ruinen-Eingang (Bogen) am Wegrand
  { const x = NODE.road.x + 6, z = NODE.road.z - 2, y = H(x, z);
    for (const sd of [-1, 1]) soups.props.add(block({ w: .8, h: 3, d: .8, col: S.stone, c: .06 }), M([x + sd * 1.3, y + 1.5, z]));
    soups.props.add(block({ w: 3.6, h: .7, d: 1, col: S.stoneLight, c: .06 }), M([x, y + 3.2, z], [0, 0, .12]));
    soups.props.add(block({ w: 1.8, h: 2.4, d: .2, col: PAL.recess }), M([x, y + 1.2, z - .3])); }
  // Hegrakolios: Türme auf Terrassen
  { const c = NODE.hegra; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + .2, r = 3.2 + (k % 2) * 1.6; tower(c.x + Math.cos(a) * r, c.z + Math.sin(a) * r, 2.5 + (k % 3) * 1.2); }
    soups.props.add(torus(2, 2.6, .6, S.stone, { n: 8 }), M([c.x, H(c.x, c.z) + .3, c.z])); soups.flora.add(ball(1.4, S.leaf, 8), M([c.x, H(c.x, c.z) + 1.4, c.z])); }
  // Labor und Radar
  { const c = NODE.lab, y = H(c.x, c.z); soups.props.add(lathe({ prof: [[2, 0], [1.9, .8], [1.2, 1.7], [0, 2.1]], n: 8, col: S.onyx }), M([c.x - 2.5, y, c.z])); soups.glow.add(glow(torus(1.9, 2.05, .15, PAL.electro, { n: 8 })), M([c.x - 2.5, y + .5, c.z])); }
  { const c = NODE.radar, y = H(c.x, c.z), x = c.x + 3; soups.props.add(prism({ r: .25, h: 4, n: 6, col: S.f10Steel }), M([x, y + 2, c.z])); soups.props.add(lathe({ prof: [[0, 0], [1.4, .5], [1.6, .7]], n: 8, col: S.f10Hull }), M([x, y + 4, c.z], [.7, 0, 0])); soups.glow.add(glow(ball(.2, PAL.player, 6)), M([x, y + 4.4, c.z + .3])); }
  // Höhle: Felsmaul mit Kisten von Factory 10
  { const c = NODE.cave, y = H(c.x, c.z - 4);
    soups.rocks.add(block({ w: 9, h: 6, d: 5, tw: .55, td: .6, col: TERRAIN.cliffDark, c: .2 }), M([c.x, y + 1.5, c.z - 5]));
    soups.props.add(lathe({ prof: [[0, 0], [1.6, 0], [1.6, 1.6], [1.1, 2.6], [0, 3]], n: 6, col: PAL.ink }), M([c.x, y - .3, c.z - 2.4], [Math.PI / 2, 0, 0], [1, .6, 1]));
    for (let k = 0; k < 3; k++) { const x = c.x - 3 + k * 2.6, z = c.z + 1 + (k % 2), yy = H(x, z); soups.props.add(block({ w: 1.1, h: .9, d: 1.1, col: PAL.f10, c: .05 }), M([x, yy + .45, z], [0, k, 0])); soups.props.add(block({ w: 1.15, h: .2, d: 1.15, col: S.f10Dark }), M([x, yy + .6, z], [0, k, 0])); } }

  /* --- Statische Linien: Inselrand --- */
  const add = (soup, mat, shadow = false) => { const g = new THREE.Group(); finalize(soup, g, { mat, shadow }); root.add(g); return g; };
  add(soups.ground, toon); add(soups.rocks, toon); add(soups.flora, toon); add(soups.props, toonGloss); add(soups.glow, toon);
  const rl = new THREE.Mesh(lineGeometry(rimLines), lineMaterial(PAL.ink, 2)); rl.frustumCulled = false; root.add(rl);
  setMaterialMap(null); setDetail(true);
  let tris = Object.values(soups).reduce((n, s) => n + s.tris, 0);

  /* --- Schiffe und ARCs platzieren --- */
  for (const sh of ships) {
    const p = sh.root.position, sky = sh === kielSky ? NODE.freighter.sky : sh === kielCrash ? 0 : 9 + (p.z < -10 ? 5 : 0);
    p.y = H(p.x, p.z) + sky; if (sky && sh.ring) sh.ring.visible = false; root.add(sh.root); tris += sh.tris;
  }
  const ax = NODE.trail.x + 7, az = NODE.trail.z - 4;
  alpha.position.set(ax, H(ax, az), az); alpha.scale.setScalar(2.1); alpha.rotation.y = 2.6; root.add(alpha);
  pack.forEach((m, i) => { const x = NODE.road.x - 7 + i * 1.6, z = NODE.road.z + 3; m.position.set(x, H(x, z), z); m.scale.setScalar(1.1); m.rotation.y = 1 + i; root.add(m); });

  /* --- Fortschritt: Knoten und Wege (wird bei jedem Wechsel neu gebaut) --- */
  const marks = new THREE.Group(); root.add(marks);
  let cur = 0, pulse = [];
  const nodeY = n => (n.sky ? H(n.x, n.z) + n.sky - 2.2 : H(n.x, n.z));
  /** progress = Index des aktuellen Story-Knotens; state[key] = 'open' | 'locked' | 'freed' je Exploration-Zugang (sonst offen ab Außenposten) */
  function buildMarks(progress, state = null) {
    cur = progress;
    marks.children.slice().forEach(c => { marks.remove(c); c.traverse(o => o.geometry && o.geometry.dispose()); });
    pulse = [];
    setDetail(D);
    const sp = new Soup(), sg = new Soup(), solid = [], dashed = [], fall = [];
    const st = n => (n.i < cur ? 'done' : n.i === cur ? 'cur' : 'locked');
    for (const n of Object.values(NODE)) {
      const s = st(n), y = nodeY(n);
      const col = s === 'done' ? PAL.ink : s === 'cur' ? PAL.player : S.stoneLight;
      if (n.kind === 'story') {
        sp.add(prism({ r: 2.3, r2: 2.1, h: 1.2, n: 6, col: S.ivory, c: .08 }), M([n.x, y + .6, n.z]));
        sp.add(prism({ r: 1.8, h: .25, n: 6, col }), M([n.x, y + 1.3, n.z]));
        sg.add(sevenSeg(n.n, 1.9, s === 'locked' ? PAL.ink : PAL.light), M([n.x, y + 1.45, n.z], [-Math.PI / 2, 0, 0]));
      } else {
        sp.add(block({ w: 2.4, h: 2.4, d: 2.4, col: s === 'locked' ? S.stoneLight : PAL.sol, c: .14 }), M([n.x, y + 4.2, n.z], [Math.PI / 4, 0, Math.atan(Math.SQRT1_2)]));
        sp.add(prism({ r: .2, h: 2.6, n: 6, col: S.solFrame }), M([n.x, y + 1.3, n.z]));
      }
      if (s === 'cur') { const g = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 22, 6, 1, true), new THREE.MeshBasicMaterial({ color: PAL.player, transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide })); g.position.set(n.x, y + 10, n.z); marks.add(g); pulse.push(g); }
    }
    // Exploration-Zugänge: offen ab dem Außenposten (Index 2)
    for (const e of EXPLORE) {
      const y = H(e.x, e.z), open = state?.[e.key] ? state[e.key] !== 'locked' : cur >= 2, freed = state?.[e.key] === 'freed';
      if (freed) sg.add(glow(torus(1.0, 1.25, .12, PAL.ready, { n: 12 })), M([e.x, y + .35, e.z]));
      sp.add(torus(1.5, 1.9, .3, open ? PAL.sol : S.stoneLight, { n: 12 }), M([e.x, y + .15, e.z]));
      sp.add(prism({ r: .12, h: 2.6, n: 6, col: S.solFrame }), M([e.x, y + 1.3, e.z]));
      if (e.f10) {
        // F10-Kiste statt Blatt: hier laufen die Factory-10-ARCs des Frachters
        sp.add(block({ w: 1.3, h: 1, d: 1, col: open ? S.oldF10 : S.stoneLight, c: .1 }), M([e.x, y + 2.9, e.z], [0, .5, .25]));
        sp.add(block({ w: 1.36, h: .18, d: 1.06, col: S.f10Dark, c: 0 }), M([e.x, y + 2.9, e.z], [0, .5, .25]));
      } else sp.add(leaf(1.3, .7, .05, open ? S.leaf : S.stoneLight, { rib: false }), M([e.x, y + 2.3, e.z], [0, 0, -1.3]));
      if (e.link) {
        // kurzer Nebenweg zum Story-Knoten: gestrichelt, solange offen
        const A = NODE[e.link];
        for (let i = 0; i < 16; i += 2) {
          const p = k => { const u = .12 + k / 16 * .76, x = A.x + (e.x - A.x) * u, z = A.z + (e.z - A.z) * u; return [x, H(x, z) + .25, z]; };
          dashed.push(...p(i), ...p(i + 1));
        }
      }
      for (let i = 0; i < 16; i += 2) { const a = i / 16 * Math.PI * 2, b = (i + 1) / 16 * Math.PI * 2; dashed.push(e.x + Math.cos(a) * 2.6, y + .1, e.z + Math.sin(a) * 2.6, e.x + Math.cos(b) * 2.6, y + .1, e.z + Math.sin(b) * 2.6); }
    }
    // Wege
    for (const [a, b, kind] of ROUTES) {
      const A = NODE[a], B = NODE[b], done = B.i <= cur && A.i < cur;
      const pts = [];
      const steps = 24;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps, bend = Math.sin(u * Math.PI) * (kind === 'fall' ? 0 : 2.5) * (A.i % 2 ? 1 : -1);
        const dx = B.z - A.z, dz = -(B.x - A.x), l = Math.hypot(dx, dz) || 1;
        const x = A.x + (B.x - A.x) * u + dx / l * bend, z = A.z + (B.z - A.z) * u + dz / l * bend;
        const y = kind === 'fall' ? nodeY(A) + (H(x, z) + 1 - nodeY(A)) * (u * u) : H(x, z) + .25;
        pts.push([x, y, z]);
      }
      const target = kind === 'fall' ? fall : done ? solid : dashed;
      for (let i = 0; i < steps; i++) { if (target !== solid && i % 2) continue; target.push(...pts[i], ...pts[i + 1]); }
    }
    finalize(sp, marks, { mat: toonGloss }); finalize(sg, marks, { mat: toon });
    for (const [L, col, w] of [[solid, PAL.ink, 5], [dashed, PAL.ink, 3], [fall, PAL.enemy, 4]]) { if (!L.length) continue; const m = new THREE.Mesh(lineGeometry(L), lineMaterial(col, w)); m.frustumCulled = false; marks.add(m); }
    setDetail(true);
  }
  buildMarks(o.progress ?? 0, o.explore ?? null);

  return {
    root, tris, nodes: STORY_NODES, explore: EXPLORE,
    nodePos: id => { const n = NODE[id]; return n ? new THREE.Vector3(n.x, nodeY(n) + 1, n.z) : null; },
    explorePos: key => { const e = EXPLORE.find(x => x.key === key); return e ? new THREE.Vector3(e.x, H(e.x, e.z) + 1, e.z) : null; },
    height: H,
    setProgress: buildMarks,
    update: (t, dt) => { ships.forEach(s => s.update(t, dt)); pulse.forEach(g => (g.material.opacity = .16 + .1 * Math.sin(t * 3))); },
  };
}
