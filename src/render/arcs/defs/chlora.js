// Chlora – Solaris · Medic · Support. Modell „Fächerkopf“ nach dem Konzeptbild des Nutzers (15.12.2026, ersetzt das
// Referenzmodell aus dem Designsystem): kleiner Läufer mit Kugelkopf (ein Auge), großem Blattfächer hinter dem Kopf
// (Erkennungszeichen, darf nicht wegfallen), knubbeligen Beinen und Samenkanone am rechten Unterarm.
// Stellen, die im Spiel der Simulation folgen, sind mit „Spiel:“ markiert.
import * as THREE from 'three';
import { PAL, LED_OFF, V, M, XZ, DETAIL, WEAPONS, block, lathe, ball, torus, leaf, slab, clamp, lerp } from '../kit.js';

const TAU = Math.PI * 2;
const C = h => new THREE.Color(h);
const CREAM = C('#f4e6c2'), CREAM_D = C('#dcc89c'), GOLD = C('#e8b52e'), GOLD_D = C('#b9831c');
const GRAPH = C('#3b3b3e'), GRAPH_D = C('#27272a'), LEAF = C('#5e9e33'), LEAF_D = C('#3f7424'), RIM = C('#e9c42c');
const VEIN = C('#ffe14a'), SEED = C('#ffd23a');

/* Waffenmodul „Samenkanone“ (Chlora): im rechten Unterarm verbaut; schießt leuchtende Samen.
   Spiel: steht für beide Waffen (Samenschleuder, Kapselwerfer). */
WEAPONS.samenkanone = {
  name: 'Samenkanone', mountLabel: 'rechter Unterarm', aim: 'armR', speed: 60,
  build() { },
  fire(X, t) {
    const mz = X.world('muzzle'), hp = X.hitPoint(t);
    X.FX.flash(mz, SEED, .1, .1);
    X.FX.bolt(mz, hp, { col: SEED, speed: 9, size: .065, len: 1.2, hit: p => { X.hit(t, SEED, .8); X.FX.sparks(p, [SEED, PAL.sol], 7, 1.1); } });
    X.kick = 1;
  },
};

function limb(s, len, r0, r1, col) { s.add(lathe({ prof: [[r1, -len], [r1 * 1.12, -len * .8], [r0 * 1.05, -len * .25], [r0, 0]], n: 10, col }), M([0, 0, 0])); }

export default {
  id: 'sol-chlora',
  name: 'Chlora', code: 'SOL-05', faction: 'sol', type: 'Medic', klass: 'Support', weapon: 'samenkanone', v2: true, size: [.95, .95, .95],
  abilityName: 'Photosynthese',
  slim: { scale: { fan: 1.25, head: 1.15 } }, // Erkennungsteile Kampf: Blattfächer, Kugelkopf
  pulse: { kind: 'attack', max: 5, start: 1 },
  targets: [{ kind: 'enemy', x: .5, z: 3.0 }, { kind: 'ally', x: -1.2, z: 1.5 }, { kind: 'ally', x: 1.1, z: 1.0 }],
  view: { at: [0, .75, .9], span: 4.2 }, live: true,
  note: 'Alle 4 s repariert Chlora den Verbündeten mit dem niedrigsten Leben (60 Reparatur, Überschuss wird kleiner Schild). Photosynthese löst das sofort mit 1,5-facher Menge aus.',
  states: [{ key: 'rep', label: 'Reparatur in', type: 'info', fmt: (v, X) => `${Math.max(0, 4 - (X.rep ?? 0)).toFixed(1)} s` }],
  build(ctx) {
    const { seg, anchor } = ctx;
    const hips = seg('hips', null, [0, .38, 0]);
    hips.soup.add(lathe({ prof: [[.1, -.1], [.19, -.07], [.2, .02], [.15, .07]], n: 10, col: GRAPH }));
    // Beine: kurz und knubbelig – dicke Kugelschenkel, runde Stiefel, große runde Füße
    for (const sd of [1, -1]) {
      const L = sd > 0 ? 'L' : 'R';
      const th = seg('thigh' + L, hips, [sd * .14, -.05, 0], [0, 0, sd * .05]);
      th.soup.add(ball(.115, GRAPH, 10), M([0, -.05, 0], [0, 0, 0], [1, 1.05, 1]));
      th.soup.add(ball(.085, CREAM, 10), M([0, -.1, .06], [0, 0, 0], [1, .9, .7]));
      const sh = seg('shin' + L, th, [0, -.13, 0], [.08, 0, 0]);
      sh.soup.add(lathe({ prof: [[.1, -.12], [.125, -.09], [.13, -.04], [.11, .0], [.07, .03]], n: 12, col: CREAM, cols: [CREAM_D, CREAM, CREAM] }));
      sh.soup.add(torus(.11, .135, .03, GOLD, { n: 12 }), M([0, -.1, 0]));
      sh.soup.add(block({ w: .06, h: .05, d: .02, col: GOLD, c: .005 }), M([0, -.05, .125], [-.1, 0, 0]));
      const ft = seg('foot' + L, sh, [0, -.13, 0]);
      ft.soup.add(lathe({ prof: [[0, -.06], [.12, -.06], [.135, -.03], [.1, .01], [0, .025]], n: 12, col: GRAPH_D, sz: 1.3 }), M([0, 0, .03]));
      for (const x of [-.05, .05]) ft.soup.add(ball(.045, GRAPH_D, 6), M([x, -.04, .15]));
      anchor(ft, 'sole' + L, [0, -.06, 0]);
    }
    // Rumpf: Creme-Tonne, grüne Brustplatte, goldene Blüte mit Leuchtkern
    const torso = seg('torso', hips, [0, .05, 0]);
    { const s = torso.soup;
      s.add(lathe({ prof: [[.13, 0], [.2, .06], [.23, .18], [.2, .3], [.12, .34]], n: 12, col: CREAM, cols: [CREAM_D, CREAM, CREAM, CREAM_D] }), M([0, 0, 0], [0, 0, 0], [1, 1, .85]));
      s.add(slab([[-.14, -.09], [.14, -.09], [.12, .08], [0, .12], [-.12, .08]], .03, { col: LEAF, c: .006 }), M([0, .2, .17], [-.12, 0, 0]));
      s.add(torus(.035, .075, .03, GOLD, { n: 10 }), M([0, .19, .2], [Math.PI / 2 - .12, 0, 0]));
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; s.add(leaf(.07, .045, .015, GOLD, { rib: false }), M([Math.sin(a) * .06, .19 + Math.cos(a) * .06, .2], [-.12, 0, -a])); }
      s.add(lathe({ prof: [[.05, 0], [.09, .03], [.08, .07]], n: 10, col: GRAPH }), M([0, .33, 0]));
      // Rückenträger des Fächers
      s.add(block({ w: .2, h: .2, d: .1, col: GRAPH, c: .02 }), M([0, .26, -.17]));
    }
    ctx.glow(torso, 'core', ball(.035, ctx.Wt, 6), M([0, .19, .22]));
    // Kopf: große Kugel, ein Auge, Blattspross
    const head = seg('head', torso, [0, .36, .01]);
    { const s = head.soup;
      s.add(lathe({ prof: [[0, -.02], [.17, .02], [.25, .14], [.24, .28], [.15, .38], [0, .41]], n: DETAIL ? 18 : 12, col: CREAM, cols: [CREAM_D, CREAM, CREAM, CREAM] }));
      s.add(torus(.075, .125, .06, GRAPH_D, { n: 14 }), M([0, .19, .235], XZ));
      s.add(leaf(.13, .08, .02, LEAF, { rib: false }), M([0, .39, 0], [-.15, 0, 0]));
      s.add(leaf(.08, .05, .02, GOLD, { rib: false }), M([0, .385, .02], [.5, 0, 0]));
      for (const sd of [1, -1]) s.add(leaf(.12, .07, .02, LEAF, { rib: false }), M([sd * .2, .3, .02], [0, 0, -sd * 1.0]));
      s.add(leaf(.1, .07, .02, LEAF, { rib: false }), M([-.17, .1, .12], [0, -.6, 2.2]));
    }
    ctx.glow(head, 'eye', ball(.072, ctx.Wt, 10), M([0, .19, .2], [0, 0, 0], [1, 1, .75]));
    // Blattfächer: sieben große Blätter hinter dem Kopf, grün mit gelbem Rand und leuchtenden Adern
    const fan = seg('fan', torso, [0, .3, -.2], [-.12, 0, 0]);
    fan.soup.add(lathe({ prof: [[0, -.04], [.08, -.03], [.09, .03], [0, .04]], n: 10, col: GOLD }), M([0, 0, 0], XZ));
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * .36, len = .92 - Math.abs(i - 3) * .07, wid = .44 - Math.abs(i - 3) * .02;
      const b = seg('fan' + i, fan, [0, 0, -.03 - Math.abs(i - 3) * .015], [0, 0, a]);
      b.soup.add(leaf(len, wid, .02, LEAF_D, { rib: false }), M([0, .05, -.03]));
      b.soup.add(leaf(len * 1.05, wid * 1.14, .012, RIM, { rib: false }), M([0, .025, -.016]));
      b.soup.add(leaf(len, wid, .03, i % 2 ? LEAF_D : LEAF, { rib: false }), M([0, .05, 0]));
      ctx.glow(b, 'fan', block({ w: .032, h: len * .78, d: .01, col: ctx.Wt, c: 0, lines: false }), M([0, .05 + len * .42, .02]));
      if (DETAIL) for (const sd of [1, -1]) for (const u of [.35, .55, .74]) {
        const w = wid * (u < .6 ? .3 : .22);
        ctx.glow(b, 'vein', block({ w: w, h: .024, d: .01, col: ctx.Wt, c: 0, lines: false }), M([sd * w * .45, .05 + len * u + w * .25, .02], [0, 0, sd * .55]));
      }
    }
    anchor(fan, 'fanTop', [0, .6, 0]);
    // Arme: goldene Schulterkugel, Creme-Oberarm, Graphit-Unterarm
    const LA = .17, LF = .17;
    for (const sd of [1, -1]) {
      const L = sd > 0 ? 'L' : 'R';
      const arm = seg('arm' + L, torso, [sd * .25, .25, 0], [.1, 0, sd * .2]);
      arm.soup.add(ball(.085, GOLD, 10));
      arm.soup.add(lathe({ prof: [[.06, -LA], [.075, -LA * .7], [.08, -LA * .3], [.07, 0]], n: 10, col: CREAM }));
      const fa = seg('fore' + L, arm, [0, -LA, 0], [-.5, 0, 0]);
      fa.soup.add(ball(.06, GRAPH_D, 8));
      limb(fa.soup, LF, .07, .065, sd > 0 ? GRAPH : CREAM);
      if (sd < 0) fa.soup.add(torus(.07, .09, .035, LEAF, { n: 10 }), M([0, -LF * .55, 0]));
      const hand = seg('hand' + L, fa, [0, -LF, 0]);
      if (sd > 0) {
        // Klauenhand mit goldenen Spitzen
        hand.soup.add(block({ w: .1, h: .07, d: .1, col: GRAPH, c: .015 }), M([0, -.03, 0]));
        for (const x of [-.03, .03]) hand.soup.add(lathe({ prof: [[.022, 0], [.02, -.05], [0, -.08]], n: 6, col: GOLD }), M([x, -.06, .03], [.4, 0, 0]));
        hand.soup.add(lathe({ prof: [[.02, 0], [.018, -.04], [0, -.065]], n: 6, col: GOLD }), M([-.05, -.05, -.02], [-.3, 0, .3]));
      } else {
        // Samenkanone: Goldlauf mit Blütenmündung, Leuchtkern, Puls am Rand
        const s = hand.soup;
        s.add(lathe({ prof: [[.075, .02], [.09, -.03], [.085, -.1], [.1, -.13]], n: 12, col: GOLD, cols: [GOLD_D, GOLD, GOLD] }));
        s.add(torus(.08, .12, .035, GOLD, { n: 12 }), M([0, -.14, 0]));
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; s.add(leaf(.09, .06, .016, i % 2 ? GOLD_D : GOLD, { rib: false }), M([Math.sin(a) * .1, -.14, Math.cos(a) * .1], [0, a, 0]).multiply(M([0, 0, 0], [Math.PI / 2 + .5, 0, 0]))); }
        for (let i = 0; i < ctx.def.pulse.max; i++) { const a = i / ctx.def.pulse.max * TAU; ctx.led(hand, 'pulse', [Math.sin(a) * .095, -.06, Math.cos(a) * .095], [.025, .025, .025]); }
        ctx.glow(hand, 'seed', lathe({ prof: [[0, -.01], [.06, -.005], [.065, 0]], n: 12, col: ctx.Wt, lines: false }), M([0, -.15, 0]));
        anchor(hand, 'muzzle', [0, -.2, 0]);
      }
    }
    ctx.arm = { a: LA, b: LF + .16 };
    ctx.idleHandY = .5;
  },
  // Passive: alle 4 s Reparaturstrahl zum Verbündeten mit dem niedrigsten Leben (Vorschau: abwechselnd)
  tick(X, dt) {
    X.rep = (X.rep ?? 1.5) + dt;
    if (X.rep >= 4 && X.state.module) { X.rep = 0; this.repair(X, 1); }
    if (X.beamT > 0) { X.beamT -= dt; const p = X.world('fanTop'), q = X.hitPoint(X.repT); const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(p.clone().lerp(q, u).add(V(0, Math.sin(u * Math.PI) * .4, 0))); } X.FX.line(pts, PAL.repair, X.big ? 6 : 4, 1, 'rep'); }
    X.state.uiTick = (X.state.uiTick ?? 0) + dt; if (X.state.uiTick > .2) { X.state.uiTick = 0; X.uiSync(); }
  },
  repair(X, k) {
    // Spiel: Ziel aus der Simulation (Reparatur-Ereignis)
    const a = X.repTarget || X.targets.find(t => t.kind === 'ally'); if (!a) return; X.repT = a; X.beamT = .6; X.big = k > 1; X.fanKick = 1;
    X.hit(a, PAL.repair, 1); X.FX.motes(a.g.position.clone().add(V(0, .5, 0)), PAL.repair, k > 1 ? 10 : 5, .3, 1);
    X.FX.shell(a.g.position.clone().add(V(0, .45, 0)), k > 1 ? .5 : .4, PAL.shield, k > 1 ? 1.4 : .8, a.g);
  },
  ability(X, t) {
    // Aussaat: Samen fliegen in die Fläche (ability-fx.js, Fläche zeichnet die Arena); Aufplatzen: Heilstoß auf die Getroffenen
    if (!X.state.abHit.go) { X.state.abHit.go = true; X.fanKick = 1; if (X.abKind !== 'sowing') this.repair(X, 1.5); X.flash = .2; }
    return t < 1;
  },
  pose(P, X) {
    if (P.aimK) { P.torso[1] -= .2; P.arm.L[0] -= .2; P.fore.L -= .5; }
    P.head[0] += Math.sin(X.T * 1.7) * .03;
  },
  update(X, dt) {
    const st = X.state, open = Math.max(st.ab >= 0 ? 1 : 0, X.fanKick ?? 0);
    X.fanKick = Math.max(0, (X.fanKick ?? 0) - dt * 1.5);
    X.fanO = lerp(X.fanO ?? 0, open, 1 - Math.exp(-dt * 8));
    X.kick = Math.max(0, (X.kick ?? 0) - dt * 4);
    for (let i = 0; i < 7; i++) {
      const b = X.Z.S['fan' + i];
      b.obj.rotation.z = b.base.r.z * (1 + X.fanO * .45) + Math.sin(X.T * 1.4 + i) * .02;
      b.obj.rotation.x = -X.fanO * .2;
    }
    const breathe = .55 + .25 * Math.sin(X.T * 2) + X.fanO * .4;
    (X.Z.leds.fan || []).forEach((l, i) => l.mat.color.copy(VEIN).lerp(PAL.light, X.fanO * .5).lerp(LED_OFF, (1 - clamp((X.rep ?? 0) / 4 * 7 - i)) * .55));
    (X.Z.leds.vein || []).forEach(l => l.mat.color.copy(LED_OFF).lerp(VEIN, clamp(breathe)));
    (X.Z.leds.eye || []).forEach(l => l.mat.color.copy(VEIN).lerp(PAL.light, .2 + X.fanO * .5));
    (X.Z.leds.core || []).forEach(l => l.mat.color.copy(VEIN).lerp(PAL.light, .3 + .3 * Math.sin(X.T * 3)));
    (X.Z.leds.seed || []).forEach(l => l.mat.color.copy(SEED).lerp(PAL.light, X.kick));
  },
};
