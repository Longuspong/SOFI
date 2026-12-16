// Distolio (Solaris · Suppressor · Support) – Modell „Distelkugel“ (Vorschlag Runde 9 vom 14.12.2026, vom Nutzer
// am 15.12.2026 ins Spiel übernommen; ersetzt den humanoiden Distel-Bot): eine stachelige grüne Kugel rollt über den
// Boden, obendrauf sitzt fest der violette Distelschopf mit Hüllblättern und drei Sporensäcken.
// Waffe „Saugdorn“ (Energie, Attackpuls 5): schießt aus dem Schopf; Befall = EMP (Schild aus).
import * as THREE from 'three';
import { PAL, LED_OFF, V, M, DETAIL, WEAPONS, prism, lathe, ball, torus, clamp, lerp } from '../kit.js';

const TAU = Math.PI * 2;
/** Distelviolett (Modellfarbe, kein Token im Designsystem; Nutzer: „violette Distelblüten“). */
const THISTLE = new THREE.Color('#8f5bc4'), THISTLE_D = THISTLE.clone().lerp(PAL.ink, .35);
const LEAF = PAL.sol.clone(), LEAF_D = PAL.sol.clone().lerp(PAL.ink, .3);

/* Waffenmodul „Saugdorn“: im Distelschopf verbaut; Teile baut der Körper. */
WEAPONS.saugdorn = {
  name: 'Saugdorn', mountLabel: 'Distelschopf', aim: 'none', speed: 90,
  build() { },
  fire(X, t) {
    const mz = X.world('muzzle'), hp = X.hitPoint(t);
    X.FX.zap(mz, hp, THISTLE, 2.5, .12, .06, 5);
    X.FX.bolt(mz, hp, { col: THISTLE, speed: 12, size: .035, len: 1.6, hit: p => { X.hit(t, THISTLE, .7); X.FX.sparks(p, [THISTLE, PAL.sol], 5, .9); } });
    X.sacKick = 1;
  },
};

export default {
  id: 'sol-distolio',
  name: 'Distolio', code: 'SOL-10', faction: 'sol', type: 'Suppressor', klass: 'Support', weapon: 'saugdorn', v2: true, size: [1, 1, 1],
  slim: { scale: { torso: 1.15 } }, // Erkennungsteil Kampf: violetter Distelschopf auf der Stachelkugel
  abilityName: 'Befall',
  pulse: { kind: 'attack', max: 5, start: 1 },
  targets: [{ kind: 'enemy', x: .4, z: 3.0 }, { kind: 'enemy', x: -1, z: 2.6 }],
  view: { at: [0, .9, .8], span: 4.2 },
  note: 'Befall: EMP – Schild aus, keine Schildgabe. Distelknospe: läuft ein Debuff aus oder springt weiter, platzt am Boden nach 1,5 s eine Knospe (Radius 1, Schaden + 40 Terra).',
  build(ctx) {
    const { seg, H, FR } = ctx;
    const hips = seg('hips', null, [0, .36, 0]);
    const rollS = seg('roll', hips, [0, 0, 0]);
    { const s = rollS.soup;
      s.add(ball(.34, LEAF, 12));
      // Stacheln rundum (Fibonacci-Kugel)
      const n = DETAIL ? 34 : 22;
      for (let i = 0; i < n; i++) {
        const y = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
        const d = V(Math.cos(a) * r, y, Math.sin(a) * r), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d);
        s.add(prism({ r: .035, r2: .004, h: .16, n: 5, col: i % 3 ? LEAF_D : H }), new THREE.Matrix4().compose(d.clone().multiplyScalar(.38), q, V(1, 1, 1)));
      }
      s.add(torus(.33, .36, .06, FR, { n: 14 }), M([0, 0, 0], [0, 0, Math.PI / 2]));
    }
    // Schopf (bleibt oben): Hüllblätter, violette Blüte, Sporensäcke
    const tuft = seg('torso', hips, [0, .3, 0]);
    { const s = tuft.soup;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; s.add(prism({ r: .04, r2: .005, h: .26, n: 5, col: LEAF_D }), M([Math.sin(a) * .1, .06, Math.cos(a) * .1], [Math.cos(a) * 1.0, 0, -Math.sin(a) * 1.0]).multiply(M([0, .12, 0]))); }
      s.add(lathe({ prof: [[0, -.02], [.12, .02], [.15, .12], [.11, .26], [0, .3]], n: 10, col: LEAF_D }));
      s.add(lathe({ prof: [[.1, .24], [.16, .32], [.18, .44], [.12, .5], [0, .52]], n: 10, col: THISTLE, cols: [THISTLE_D, THISTLE, THISTLE, THISTLE] }));
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; s.add(prism({ r: .02, r2: .005, h: .16, n: 4, col: i % 2 ? THISTLE : THISTLE_D }), M([Math.sin(a) * .13, .5, Math.cos(a) * .13], [Math.cos(a) * .6, 0, -Math.sin(a) * .6]).multiply(M([0, .07, 0]))); }
    }
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; ctx.glow(tuft, 'spore', ball(.05, ctx.Wt, 6), M([Math.sin(a) * .16, .16, Math.cos(a) * .16])); }
    for (let i = 0; i < ctx.def.pulse.max; i++) { const a = i / ctx.def.pulse.max * TAU; ctx.led(tuft, 'pulse', [Math.sin(a) * .155, .36, Math.cos(a) * .155], [.03, .03, .03]); }
    ctx.anchor(tuft, 'muzzle', [0, .56, .04]);
  },
  ability(X, t) {
    const st = X.state, tg = X.abTarget || X.target();
    if (!st.abHit.go) {
      st.abHit.go = true; X.flash = .2;
      if (X.abKind === 'mildew') {
        // Mehltau (16.12.2026): Sporenballen fliegt in die Fläche (Wolke und Treffer: ability-fx.js)
        const to = X.abFoes?.length ? X.hitPoint(X.abFoes[0]) : tg ? X.hitPoint(tg) : null;
        if (to) X.FX.bolt(X.world('muzzle'), to, { col: THISTLE, speed: 8, size: .1, len: 1.1, arc: .8 });
      } else if (tg) {
        const hp = X.hitPoint(tg);
        X.FX.zap(X.world('muzzle'), hp, THISTLE, 5, .4, .14, 8);
        X.FX.wave(tg.g.position, THISTLE, 1, .6);
        X.FX.sparks(hp, [THISTLE, PAL.shield, PAL.light], 14, 1.4);
        X.hit(tg, THISTLE, 1);
      }
    }
    if (tg && X.abKind !== 'mildew' && st.abHit.go && !st.abHit.b && t > .25) { st.abHit.b = true; X.FX.shell(tg.g.position.clone().setY((tg.h ?? 1.2) / 2), .5, THISTLE, .5, tg.g); }
    return t < 1;
  },
  pose(P, X) {
    const S = X.Z.S, w = X.rollK = lerp(X.rollK ?? 0, X.state.walk ? 1 : 0, 1 - Math.exp(-X.dt * 6));
    X.rollA = (X.rollA ?? 0) + X.dt * 7 * w; S.roll.obj.rotation.x = X.rollA;
    P.hipY += Math.abs(Math.sin(X.rollA * 2)) * .02 * w;
    P.torso[0] = Math.sin(X.T * 2) * .05; P.torso[2] = Math.sin(X.T * 1.6) * .05;
  },
  update(X) {
    const k = X.state.pulse / X.Z.ctx.def.pulse.max;
    (X.Z.leds.spore || []).forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(THISTLE, clamp(k * 3 - i) * (.6 + .4 * Math.sin(X.T * 4 + i))).lerp(PAL.light, Math.max(X.state.ab >= 0 ? .4 : 0, X.sacKick ?? 0)));
    X.sacKick = Math.max(0, (X.sacKick ?? 0) - X.dt * 4);
  },
};
