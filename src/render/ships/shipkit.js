/* ============================================================
   Mutterschiff-Baukasten [ENTWURF, 11.12.2026]
   Mutterschiffe entstehen mit demselben Bauteil-Kit wie die ARCs (kit.js):
   gefaste Blöcke, Prismen, Drehkörper, Blätter, Abziehbilder, Toon-Shader mit Umriss
   und Kantenlinien. Keine Dateien, keine Texturen.
   Ein Schiff = Rumpf-Segmente (starr) + bewegte Teile (Schüssel, Scheibe, Flügel …).
   Zwei Detailstufen wie bei den ARCs: 0 = Hangar (alles Detail), 1 = Karte.
   Nur Darstellung.
   ============================================================ */
import * as THREE from 'three';
import {
  PAL, V, M, Soup, finalize, makeToonMaterial, setDetail, setMaterialMap, lineGeometry, lineMaterial,
  block, prism, lathe, glow,
} from '../arcs/kit.js';

export const C = (h) => new THREE.Color(h);

/* Werkstoff-Farben der Schiffe (Vorschlag, noch keine Tokens) */
export const SHIP_COL = {
  // Factory 10 (Monarc): wie die F10-ARCs in Stilfassung 2
  f10Hull: C('#bcc6d3'), f10Steel: C('#7e8796'), f10Dark: C('#5d6676'),
  // Solaris: Holz, Stein, Onyx, Elfenbein, Blatt
  wood: C('#d3a56d'), woodDark: C('#9b7247'), stone: C('#aaa494'), stoneLight: C('#c9c2ae'),
  onyx: C('#4f6f60'), ivory: C('#efe3c8'), solFrame: C('#55463a'), solRecess: C('#3a2f27'),
  leaf: C('#3a9e63'), leafLight: C('#6cc08a'), leafDark: C('#2a7a4b'),
  // Rogue: Rost, alter Senf, Beuteteile, Knochenweiß
  rust: C('#a07843'), rustDark: C('#6e5230'), rustLight: C('#c49a62'), oldF10: C('#c9a54a'),
  bone: C('#e9dfc6'), slate: C('#454e63'), slateTop: C('#5a6478'), slateDark: C('#2f3647'),
};

/** Werkstoff-Codes des Toon-Shaders: 1 Stein, 2 Holz, 3 Onyx */
const MATS = new Map([[SHIP_COL.wood, 2], [SHIP_COL.woodDark, 2], [SHIP_COL.stone, 1], [SHIP_COL.stoneLight, 1], [SHIP_COL.onyx, 3]]);

/* Bodenring unter dem Schiff: Teamfarbe (Spieler, Gegner) oder gestrichelt in Ink (verbündet) */
export function shipRing(radius, kind) {
  const g = new THREE.Group();
  const r0 = radius, r1 = radius * 1.07;
  const col = kind === 'player' ? PAL.player : kind === 'enemy' ? PAL.enemy : PAL.ink;
  const mat = new THREE.MeshBasicMaterial({ color: col });
  const segs = kind === 'ally' ? 18 : 3, gap = kind === 'ally' ? .07 : .08, step = Math.PI * 2 / segs;
  const wid = kind === 'ally' ? (r1 - r0) * .55 : (r1 - r0);
  const L = [];
  for (let k = 0; k < segs; k++) {
    const a0 = k * step + gap, a1 = (k + 1) * step - gap;
    const m = new THREE.Mesh(new THREE.RingGeometry(r0, r0 + wid, 24, 1, a0, a1 - a0), mat);
    m.rotation.x = -Math.PI / 2; m.position.y = .01; m.renderOrder = 1; g.add(m);
    if (kind !== 'ally') {
      for (const rr of [r0, r0 + wid]) for (let i = 0; i < 24; i++) { const a = a0 + (a1 - a0) * i / 24, b = a0 + (a1 - a0) * (i + 1) / 24; L.push(Math.cos(a) * rr, .012, -Math.sin(a) * rr, Math.cos(b) * rr, .012, -Math.sin(b) * rr); }
      for (const a of [a0, a1]) L.push(Math.cos(a) * r0, .012, -Math.sin(a) * r0, Math.cos(a) * (r0 + wid), .012, -Math.sin(a) * (r0 + wid));
    }
  }
  if (L.length) { const l = new THREE.Mesh(lineGeometry(L), lineMaterial(PAL.ink, 2)); l.frustumCulled = false; l.renderOrder = 2; g.add(l); }
  return g;
}

/**
 * Baut ein Schiff aus seiner Definition.
 * @param def  { id, name, ring: 'player'|'enemy'|'ally', hover, gloss, states?, build(ctx) }
 * @param o    { lod: 0|1, state }
 */
export function buildShip(def, o = {}) {
  const lod = o.lod ?? 0, state = o.state ?? def.states?.[0]?.key ?? 'normal';
  const toon = makeToonMaterial({ gloss: def.gloss ?? .5, phase: 0 });
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const segs = [], anim = [];
  let tris = 0;
  const pre = def.prepare ? def.prepare({ lod, state }) : null; // z. B. ARC-Modelle bauen, bevor die Detailstufe gesetzt wird
  setDetail(lod === 0); setMaterialMap(MATS);
  const ctx = {
    lod, state, D: lod === 0, pre, body,
    /** starres Teil; parent = anderes Teil oder null (Rumpf) */
    part(name, parent = null, pos = [0, 0, 0], rot = [0, 0, 0]) {
      const s = { name, soup: new Soup(), obj: new THREE.Group() };
      s.obj.position.set(...pos); s.obj.rotation.set(...rot);
      (parent ? parent.obj : body).add(s.obj); segs.push(s); return s;
    },
    /** leuchtende Teile (unbeleuchtet, Farbe bleibt) */
    glow,
    /** Animation je Bild: fn(t, dt) */
    anim(fn) { anim.push(fn); },
    M, V, block, prism, lathe,
  };
  def.build(ctx);
  for (const s of segs) { finalize(s.soup, s.obj, { mat: toon }); tris += s.soup.tris; }
  setMaterialMap(null); setDetail(true);
  body.position.y = def.hover ?? 1.4;
  // Bodenring aus der Grundfläche
  const box = new THREE.Box3().setFromObject(body), size = box.getSize(V(0, 0, 0));
  const radius = Math.max(size.x, size.z) * .5 * (def.ringScale ?? .95);
  const ring = shipRing(radius, def.ring); root.add(ring);
  if (state === 'docked') ring.visible = false;
  const base = body.position.y;
  anim.push((t) => { body.position.y = base + Math.sin(t * 1.1) * (state === 'damaged' || state === 'docked' ? 0 : .06); });
  return { root, body, ring, toon, tris, radius, size, update: (t, dt) => anim.forEach(f => f(t, dt)) };
}

/* ---------- Bausteine, die mehrere Schiffe nutzen ---------- */

/** Triebwerk entlang -z: Sechskant-Düse mit leuchtendem Kern und Kühlrippen */
export function engine(ctx, s, p, r, o = {}) {
  const { M } = ctx, col = o.col ?? SHIP_COL.f10Steel, dark = o.dark ?? PAL.recess, D = ctx.D;
  const X = [Math.PI / 2, 0, 0];
  s.soup.add(prism({ r: r * 1.12, r2: r, h: r * 1.6, n: 6, col, c: .03, a0: 0 }), M([p[0], p[1], p[2]], X));
  s.soup.add(prism({ r: r * .9, h: r * .5, n: 6, col: dark, a0: 0 }), M([p[0], p[1], p[2] - r * .9], X));
  s.soup.add(glow(prism({ r: r * .66, h: r * .3, n: 6, col: o.glow ?? PAL.light, a0: 0 })), M([p[0], p[1], p[2] - r * 1.1], X));
  if (D) for (let i = 0; i < 3; i++) s.soup.add(prism({ r: r * 1.2, h: r * .08, n: 6, col: dark, a0: 0 }), M([p[0], p[1], p[2] + r * (.5 - i * .35)], X));
}

/** Schwebedüse nach unten mit Leuchtscheibe */
export function hoverPad(ctx, s, p, r, o = {}) {
  const { M } = ctx;
  s.soup.add(prism({ r, r2: r * .8, h: r * .7, n: 8, col: o.col ?? SHIP_COL.f10Steel, c: .02 }), M(p));
  s.soup.add(prism({ r: r * .82, h: r * .2, n: 8, col: PAL.recess }), M([p[0], p[1] - r * .42, p[2]]));
  s.soup.add(glow(prism({ r: r * .6, h: r * .1, n: 8, col: o.glow ?? PAL.light })), M([p[0], p[1] - r * .55, p[2]]));
}

/** Balken (Block) von Punkt a nach Punkt b */
export function strut(s, a, b, w, col, o = {}) {
  const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  const m = new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), q, V(1, 1, 1));
  s.soup.add(o.round ? prism({ r: w / 2, h: L, n: o.n ?? 6, col }) : block({ w, h: L, d: o.d ?? w, col, c: o.c ?? .02 }), m);
}

/** Rauchwürfel (kantige Abgaswölkchen) als animierte Gruppe */
export function smoke(ctx, parent, p, n = 5, o = {}) {
  const parts = [];
  for (let i = 0; i < n; i++) {
    const s = ctx.part('smoke' + i + '_' + p.join(), parent, p);
    const sz = (o.size ?? .32) * (.7 + (i % 3) * .2);
    s.soup.add(block({ w: sz, h: sz, d: sz, col: o.col ?? PAL.smoke, c: .03 }));
    parts.push({ s, k: i / n });
  }
  ctx.anim((t) => {
    for (const { s, k } of parts) {
      const u = (t * .25 + k) % 1;
      s.obj.position.set(p[0] + Math.sin(k * 9) * .3 * u, p[1] + u * 2.2, p[2] - u * .8);
      s.obj.scale.setScalar(.4 + u * 1.1); s.obj.rotation.set(u * 2 + k, u * 3, 0);
      s.obj.visible = u < .92;
    }
  });
}
