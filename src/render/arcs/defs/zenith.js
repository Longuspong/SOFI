// Zenith – Solaris · Heliostat · DPS. Modell „Laufgeschütz“ nach dem Konzeptbild des Nutzers (15.12.2026, ersetzt das
// Referenzmodell aus dem Designsystem): kein Humanoid – Topf-Rumpf auf vier kurzen, kräftigen Spinnenbeinen, Blätter aus
// dem Topf, ein Gelenkhals trägt die Sonnenscheibe. Die Scheibe ist die Waffe (Linse in der Mitte, zielt), die acht
// sechseckigen Glühblätter zeigen das Aufheizen (je 5 % ein Blatt), zehn Segmente auf dem Goldrand den Timepuls.
import * as THREE from 'three';
import { PAL, LED_OFF, V, M, XZ, DETAIL, WEAPONS, block, prism, lathe, ball, torus, leaf, slab, heatCol, clamp, ease } from '../kit.js';

const TAU = Math.PI * 2, PETALS = 8;
const C = h => new THREE.Color(h);
const CREAM = C('#f4e6c2'), CREAM_D = C('#dcc89c'), GOLD = C('#e8b52e'), GOLD_D = C('#b9831c');
const GRAPH = C('#3b3b3e'), GRAPH_D = C('#27272a'), LEAF = C('#5e9e33'), LEAF_D = C('#3f7424');
const W = new THREE.Color(1, 1, 1);

/* Waffenmodul „Linsenkanone“: die Sonnenscheibe selbst (Seg „gun“, zielt); Teile baut der Körper. */
WEAPONS.linsenkanone = {
  name: 'Linsenkanone', mountLabel: 'Sonnenscheibe', aim: 'shoulder', root: 'gun', speed: 100,
  build() { },
  // Dauerstrahl: jeder Angriff aus der Simulation hält den Strahl kurz an
  fire(X) { X.beamUntil = X.T + .45; },
};

function strut(s, a, b, w, d, col) {
  const A = V(...a), B = V(...b), dir = B.clone().sub(A), len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize());
  s.add(block({ w, h: len, d, col, c: .01 }), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), q, V(1, 1, 1)));
}
const hexPts = (w, h) => [[0, 0], [w * .5, h * .18], [w * .5, h * .78], [0, h], [-w * .5, h * .78], [-w * .5, h * .18]];
function sunDisc(ctx, parent, pos) {
  const head = ctx.seg('gun', parent, pos);
  const s = head.soup;
  s.add(lathe({ prof: [[0, -.16], [.16, -.14], [.26, -.07], [.29, 0]], n: 16, col: GOLD_D, cols: [GRAPH, GOLD_D, GOLD] }), M([0, 0, 0], [Math.PI / 2, 0, 0]));
  s.add(torus(.24, .32, .07, GOLD, { n: 16, cols: [GOLD_D, GOLD] }), M([0, 0, .01], XZ));
  s.add(prism({ r: .25, h: .02, n: 16, col: GRAPH }), M([0, 0, .0], XZ));
  s.add(torus(.15, .2, .05, GOLD_D, { n: 16 }), M([0, 0, .035], XZ));
  if (DETAIL) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; s.add(block({ w: .05, h: .04, d: .05, col: GOLD_D, c: .006 }), M([Math.sin(a) * .3, Math.cos(a) * .3, -.03], [0, 0, -a])); }
  ctx.glow(head, 'lens', ball(.15, ctx.Wt, 12), M([0, 0, .02], [0, 0, 0], [1, 1, .55]));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU, p = ctx.seg('petal' + i, head, [Math.sin(a) * .31, Math.cos(a) * .31, .0], [0, 0, -a]);
    p.soup.add(slab(hexPts(.26, .38), .04, { col: GOLD, c: .008 }), M([0, .01, -.02]));
    ctx.glow(p, 'heat', slab(hexPts(.19, .28), .01, { col: ctx.Wt, c: 0 }), M([0, .055, .006]));
  }
  // Timepuls: zehn Segmente vorn auf dem Goldrand
  for (let i = 0; i < ctx.def.pulse.max; i++) { const a = (i + .5) / ctx.def.pulse.max * TAU; ctx.led(head, 'pulse', [Math.sin(a) * .28, Math.cos(a) * .28, .05], [.05, .025, .012], [0, 0, -a]); }
  ctx.anchor(head, 'muzzle', [0, 0, .1]);
  return head;
}
const bolt = (s, p, r = .045) => { s.add(prism({ r, h: .03, n: 8, col: GOLD, c: .006 }), M(p, [0, 0, Math.PI / 2])); s.add(block({ w: .012, h: r * 1.6, d: r * .3, col: GOLD_D, c: 0 }), M([p[0] + .017 * Math.sign(p[0] || 1), p[1], p[2]])); };
export default {
  id: 'sol-zenith',
  name: 'Zenith', code: 'SOL-07', faction: 'sol', type: 'Heliostat', klass: 'DPS', weapon: 'linsenkanone', v2: true, size: [1, 1, 1],
  slim: { scale: { gun: 1.2 } }, // Erkennungsteil Kampf: Sonnenscheibe
  abilityName: 'Brennpunkt',
  pulse: { kind: 'time', max: 10, start: 0 },
  states: [{ key: 'heat', value: 0 }],
  build(ctx) {
    const { seg, anchor } = ctx;
    const hips = seg('hips', null, [0, .4, 0]);
    // Topf: breite Creme-Schale mit Goldband, Erde oben
    { const s = hips.soup;
      s.add(lathe({ prof: [[0, -.18], [.2, -.17], [.34, -.08], [.4, .05], [.39, .16], [.35, .18]], n: 16, col: CREAM, cols: [CREAM_D, CREAM, CREAM, CREAM] }));
      s.add(torus(.37, .41, .04, GOLD, { n: 16 }), M([0, .12, 0]));
      s.add(prism({ r: .34, h: .02, n: 16, col: GRAPH_D }), M([0, .17, 0]));
      s.add(lathe({ prof: [[.2, -.17], [.25, -.24], [0, -.25]], n: 12, col: GRAPH }));
    }
    // vier kurze, kräftige Spinnenbeine: dicke Graphit-Gelenke, Creme-Schenkel, große grüne Panzerplatte, Goldklauen
    const legs = [];
    for (let i = 0; i < 4; i++) {
      const a = (i + .5) / 4 * TAU, n = 'leg' + i;
      const l = seg(n, hips, [Math.sin(a) * .33, -.04, Math.cos(a) * .33], [0, a, 0]);
      { const s = l.soup;
        s.add(ball(.12, GRAPH_D, 10));
        strut(s, [0, 0, 0], [0, .14, .26], .17, .16, CREAM);
        s.add(block({ w: .2, h: .2, d: .06, col: LEAF, c: .02 }), M([0, .1, .16], [-1.05, 0, 0]).multiply(M([0, 0, .07])));
        s.add(ball(.115, GRAPH_D, 10), M([0, .14, .26]));
        bolt(s, [.1, .14, .26], .06); bolt(s, [-.1, .14, .26], .06);
        strut(s, [0, .14, .26], [0, -.3, .38], .22, .19, CREAM);
        s.add(block({ w: .25, h: .32, d: .09, tw: .75, col: LEAF, c: .03 }), M([0, -.04, .4], [-.27, 0, 0]));
        s.add(block({ w: .1, h: .13, d: .03, col: GOLD, c: .008 }), M([0, -.2, .45], [-.27, 0, 0]));
        s.add(block({ w: .2, h: .08, d: .18, col: GRAPH, c: .02 }), M([0, -.3, .38]));
        for (const r of [-.55, 0, .55]) s.add(lathe({ prof: [[.045, 0], [.04, .07], [0, .14]], n: 6, col: GOLD }), M([Math.sin(r) * .07, -.33, .38 + Math.cos(r) * .05], [0, r, 0]).multiply(M([0, 0, 0], [Math.PI / 2 + .3, 0, 0])));
        s.add(lathe({ prof: [[.04, 0], [0, .1]], n: 6, col: GOLD }), M([0, -.33, .32], [-Math.PI / 2 - .3, 0, 0]));
      }
      legs.push(n);
    }
    ctx.legs = legs;
    // Blätter aus dem Topf, Gelenkhals hinten
    const torso = seg('torso', hips, [0, .17, 0]);
    { const s = torso.soup;
      for (const [x, z, ry, k] of [[.12, .05, Math.PI / 2 + .1, 1], [-.12, .05, -Math.PI / 2 - .1, 1], [.1, -.08, Math.PI / 2 + .9, .8], [-.1, -.08, -Math.PI / 2 - .9, .8], [0, .1, 0, .7]]) {
        s.add(leaf(.5 * k, .2 * k, .02, LEAF, { rib: LEAF_D }), M([x, 0, z], [0, ry, 0]).multiply(M([0, 0, 0], [.8, 0, 0])));
      }
      s.add(block({ w: .2, h: .16, d: .2, col: GRAPH, c: .02 }), M([0, .04, -.14]));
      bolt(s, [.11, .1, -.14], .06); bolt(s, [-.11, .1, -.14], .06);
    }
    // Hals in zwei Gliedern (Seg, damit er beim Zielen mitnickt)
    const neck = seg('neck', torso, [0, .1, -.14], [-.15, 0, 0]);
    { const s = neck.soup;
      strut(s, [0, 0, 0], [0, .46, 0], .14, .12, CREAM);
      s.add(block({ w: .05, h: .3, d: .02, col: GRAPH, c: .004 }), M([0, .24, .055]));
      s.add(ball(.075, GRAPH_D, 8), M([0, .47, 0]));
      bolt(s, [.07, .47, 0], .06); bolt(s, [-.07, .47, 0], .06);
    }
    const neck2 = seg('neck2', neck, [0, .47, 0], [.75, 0, 0]);
    { const s = neck2.soup;
      strut(s, [0, 0, 0], [0, .32, 0], .12, .11, CREAM);
      s.add(ball(.06, GRAPH_D, 8), M([0, .33, 0]));
    }
    sunDisc(ctx, neck2, [0, .36, .1]);
  },
  scene(X) { X.emberT = 0; X.beamUntil = -1; },
  // Brennpunkt: Bündeln 0,55 s, dann 3 s dicker Strahl, Ausklingen bis 4,15 s
  ability(X, t) {
    if (t >= .55 && !X.state.abHit.ignite) {
      X.state.abHit.ignite = true;
      const tg = X.abTarget || X.target();
      if (tg) {
        const p = X.hitPoint(tg); X.FX.wave(V(p.x, 0, p.z), PAL.fire, 1.6, .8); X.FX.sparks(p, [PAL.electro, PAL.fire], 24, 1.8);
        // Sonnenschlag (16.12.2026): ein einzelner, gewaltiger Einschlag statt Dauerstrahl
        if (X.abKind === 'sunStrike') { X.FX.flash(p, PAL.light, .55, .3); X.FX.wave(V(p.x, 0, p.z), PAL.boost, 1, .5); X.FX.sparks(p, [PAL.boost, PAL.light, PAL.fire], 30, 2.6); X.hit(tg, PAL.fire, 1); }
      }
      X.flash = .8;
    }
    return t < (X.abKind === 'sunStrike' ? 1.3 : 4.15);
  },
  pose(P, X) {
    const S = X.Z.S, st = X.state, t = st.ab, w = st.walk ? 1 : 0;
    const end = X.abKind === 'sunStrike' ? .9 : 3.55; X.abEnd = end;
    const thick = t >= .55 && t < end ? 1 : 0;
    X.thick = thick; X.beamOn = thick || X.T < X.beamUntil;
    // Spinnenbeine staksen versetzt; beim dicken Strahl stemmt er sich in den Boden
    X.Z.ctx.legs.forEach((n, i) => { const s = S[n]; s.obj.rotation.x = s.base.r.x + Math.sin(X.T * 12 + i * 1.6) * .22 * w - thick * .06; s.obj.position.y = s.base.p.y + Math.max(0, Math.sin(X.T * 12 + i * 1.6)) * .03 * w; });
    P.hipY += Math.sin(X.T * 24) * .008 * w - thick * .03;
    S.neck.obj.rotation.x = S.neck.base.r.x + Math.sin(X.T * 1.2) * .04 - thick * .08;
  },
  update(X, dt) {
    const S = X.Z.S, st = X.state, T = X.T, t = st.ab;
    const end = X.abEnd ?? 3.55, focus = t < 0 ? 0 : t < .55 ? ease(t / .55) : t < end ? 1 : 1 - ease(clamp((t - end) / .4));
    const thick = X.thick, beamOn = X.beamOn;
    // Spiel: Aufheizen aus der Simulation (0–40 %); Brennpunkt heizt sofort voll auf
    const heat = Math.max(st.heat ?? 0, 40 * focus), hk = heat / 40;
    // Blätter bündeln beim Brennpunkt nach vorn
    for (let i = 0; i < PETALS; i++) { const p = S['petal' + i]; p.obj.rotation.x = -focus * .35 + Math.sin(T * 2 + i) * .02 * (1 - focus); }
    if (beamOn) { const g = S.gun.obj; g.position.addScaledVector(V(0, 0, -1).applyQuaternion(g.quaternion), (thick ? .014 : .006) * (.5 + .5 * Math.sin(T * (thick ? 70 : 45)))); }
    // Glühblätter: je 5 % Aufheizen ein Blatt mehr (hell → Gelb → Feuerrot), kalt = gedämpftes Gold
    const hn = Math.round(heat / 5), hc = heatCol(hk), full = hn >= PETALS, cold = GOLD.clone().lerp(LED_OFF, .45);
    (X.Z.leds.heat || []).forEach((l, i) => { l.mat.color.copy(i < hn ? hc : cold); if (full) l.mat.color.lerp(W, (Math.sin(T * 6 + i * .7) * .5 + .5) * .25); });
    const flick = beamOn ? (Math.sin(T * (thick ? 60 : 30)) * .5 + .5) : 0;
    (X.Z.leds.lens || []).forEach(l => l.mat.color.copy(PAL.light).lerp(hc, .35 + .65 * Math.max(hk, beamOn ? .5 : 0)).lerp(W, flick * .3));
    // Strahl mit Glut am Ziel (während der Fähigkeit: deren Ziel aus der Simulation)
    const tg = (st.ab >= 0 && X.abTarget) || X.target();
    if (beamOn && tg) {
      const a = X.world('muzzle'), b = X.hitPoint(tg);
      const r = (thick ? (X.abKind === 'sunStrike' ? .13 : .062) : .03) * (1 + .18 * Math.sin(T * (thick ? 55 : 35)));
      X.FX.beam(0, a, b, r, hc, PAL.light.clone().lerp(W, .5));
      X.FX.flash(a, PAL.light.clone().lerp(hc, .3), (thick ? .2 : .12) * (1 + .25 * Math.sin(T * 40)), .05);
      X.emberT -= dt;
      if (X.emberT <= 0) { X.emberT = thick ? .02 : .06; X.FX.sparks(b, [Math.random() < .5 ? PAL.electro : PAL.fire], 1, .9); }
    }
  },
};
