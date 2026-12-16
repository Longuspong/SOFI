// Saboto (Factory 10 · Suppressor · Support) – Modell „Einrad-Saboteur“ (14.12.2026, Nutzer: Runde 8, Variante B).
// Weniger humanoid (entscheidungen.md 12./13.12.2026): Schaltschrank auf einem großen Rad, Zyklopen-Visier,
// Absperrband als Gurt, hoher Störsender-Mast hinten (blinkende Spitze). Lehnt sich beim Fahren vor.
// Waffe „Sperrnieter“ (kinetisch, Attackpuls 5) ist eingebaut: kurze Nietdüse unter dem Visier; Lockout wie bisher.
import * as THREE from 'three';
import { PAL, LED_OFF, V, M, XZ, DETAIL, WEAPONS, block, prism, stripes, sevenSeg, hexEmblem, clamp, lerp } from '../kit.js';

const TAU = Math.PI * 2;
/** Strebe zwischen zwei Punkten (Quader entlang a→b). */
function strut(s, a, b, w, d, col) {
  const A = V(...a), B = V(...b), dir = B.clone().sub(A), len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize());
  s.add(block({ w, h: len, d, col, c: .01 }), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), q, V(1, 1, 1)));
}

/* Waffe „Sperrnieter“ (Saboto · Suppressor) – eingebaute Nietdüse (Segment riveter, baut der Körper) */
WEAPONS.sperrnieter = {
  name: 'Sperrnieter', mountLabel: 'Nietdüse', aim: 'shoulder', root: 'riveter', speed: 90,
  build() { },
  fire(X, t) {
    const mz = X.world('muzzle');
    X.FX.flash(mz, PAL.light, .07, .08);
    X.FX.bolt(mz, X.hitPoint(t), { col: PAL.chrome, speed: 12, size: .03, len: 2, hit: p => { X.hit(t, PAL.light, .7); X.FX.sparks(p, [PAL.chrome, PAL.f10, PAL.ink], 6, 1); } });
  },
};

/* ARC – Saboto (Factory 10 · Suppressor · Support) */
export default {
  id: 'f10-saboto',
  name: 'Saboto', code: 'F10-10', faction: 'f10', type: 'Suppressor', klass: 'Support', weapon: 'sperrnieter', v2: true, size: [1, 1, 1],
  abilityName: 'Lockout',
  pulse: { kind: 'attack', max: 5, start: 1 },
  targets: [{ kind: 'enemy', x: .4, z: 3.0 }, { kind: 'enemy', x: -1, z: 2.6 }],
  view: { at: [0, .8, .8], span: 4.2 },
  note: 'Lockout: Sperrniete – Reparaturblockade + 1 Stapel Verwundbar. Kurzschluss: Gegner mit Reparaturblockade laden ihren Puls 30 % langsamer.',
  build(ctx) {
    const { seg, H, FR, RC, A } = ctx;
    const hips = seg('hips', null, [0, .34, 0]);
    const wheel = seg('wheel', hips, [0, 0, 0]);
    { const s = wheel.soup, R = [0, 0, Math.PI / 2];
      s.add(prism({ r: .34, h: .2, n: 14, col: RC, c: .01 }), M([0, 0, 0], R));
      s.add(prism({ r: .24, h: .22, n: 12, col: FR, c: .008 }), M([0, 0, 0], R));
      s.add(prism({ r: .1, h: .26, n: 8, col: A, c: .006 }), M([0, 0, 0], R));
      for (let i = 0; i < 4; i++) s.add(block({ w: .24, h: .05, d: .04, col: H, c: .004 }), M([0, Math.sin(i / 4 * TAU) * .17, Math.cos(i / 4 * TAU) * .17], [i / 4 * TAU, 0, 0]));
    }
    // Gabel + Schrank
    for (const x of [-1, 1]) strut(hips.soup, [x * .16, 0, 0], [x * .2, .38, -.02], .06, .1, FR);
    const body = seg('torso', hips, [0, .4, 0]);
    { const s = body.soup;
      s.add(block({ w: .5, h: .62, d: .42, tw: .92, td: .9, col: H, c: .05 }), M([0, .32, 0]));
      s.add(block({ w: .54, h: .08, d: .46, col: FR, c: .015 }), M([0, .02, 0]));
      s.add(block({ w: .48, h: .06, d: .4, col: FR, c: .015 }), M([0, .65, 0]));
      // Absperrband als Gurt rundherum
      s.add(block({ w: .53, h: .1, d: .45, col: A, c: .008 }), M([0, .24, 0]));
      s.add(stripes(.5, .08, .05, A, PAL.ink), M([0, .24, .226]));
      if (DETAIL) s.add(stripes(.5, .08, .05, A, PAL.ink), M([0, .24, -.226], [0, Math.PI, 0]));
      // Zyklopen-Visier
      s.add(block({ w: .36, h: .12, d: .05, col: RC, c: .01 }), M([0, .48, .2]));
      if (DETAIL) { s.add(hexEmblem(.045), M([.15, .36, .21])); s.add(sevenSeg('10', .045, PAL.ink), M([-.15, .36, .21])); }
      // Rückenkasten
      s.add(block({ w: .3, h: .34, d: .12, col: FR, c: .02 }), M([0, .38, -.26]));
      for (const x of [-1, 1]) s.add(block({ w: .06, h: .22, d: .2, col: x > 0 ? A : FR, c: .01 }), M([x * .27, .4, 0]));
    }
    ctx.glow(body, 'eye', block({ w: .26, h: .04, d: .02, col: ctx.Wt, c: .004, lines: false }), M([0, .48, .228]));
    for (let i = 0; i < 4; i++) ctx.led(body, 'jam', [-.09 + i * .06, .5, -.322], [.04, .04, .01]);
    for (let i = 0; i < ctx.def.pulse.max; i++) ctx.led(body, 'pulse', [-.24 - .006, .5 - i * .06, .1], [.01, .04, .05]);
    const mast = seg('mast', body, [.12, .66, -.24], [-.15, 0, -.08]);
    { const s = mast.soup;
      s.add(prism({ r: .035, h: .9, n: 6, col: FR, c: .005 }), M([0, .45, 0]));
      [[.38, .42], [.6, .32], [.8, .22]].forEach(([y, w], i) => s.add(block({ w, h: .04, d: .04, col: i === 1 ? A : FR, c: .004 }), M([0, y, 0])));
    }
    ctx.glow(mast, 'tip', prism({ r: .05, h: .08, n: 8, col: ctx.Wt }), M([0, .94, 0]));
    ctx.anchor(mast, 'jammer', [0, .96, 0]);
    // Nietdüse (zielt) unter dem Visier
    const gun = seg('riveter', body, [0, .3, .2]);
    { const s = gun.soup;
      s.add(block({ w: .16, h: .12, d: .14, col: FR, c: .012 }), M([0, 0, .02]));
      s.add(prism({ r: .05, h: .16, n: 8, col: RC, c: .006 }), M([0, 0, .14], XZ));
      s.add(prism({ r: .07, h: .04, n: 8, col: A }), M([0, 0, .22], XZ));
    }
    ctx.anchor(gun, 'muzzle', [0, 0, .25]);
  },
  ability(X, t) {
    const st = X.state, tg = X.abTarget || X.target();
    if (!st.abHit.go) {
      st.abHit.go = true; X.flash = .2;
      if (X.abKind === 'radioSilence') {
        // Funkstille (16.12.2026): Störsender sendet rundum (Wellen; Blitze auf die Getroffenen: ability-fx.js)
        const j = X.world('jammer'); X.FX.flash(j, PAL.f10, .25, .2); X.FX.wave(X.self(), PAL.ink, ((X.abDef?.radius ?? 2000) / 1000) * .6, .5);
      } else if (tg) {
        const mz = X.world('muzzle'), hp = X.hitPoint(tg);
        X.FX.flash(mz, PAL.f10, .12, .12);
        X.FX.bolt(mz, hp, { col: PAL.f10, speed: 10, size: .06, len: 1.6, hit: p => {
          X.hit(tg, PAL.danger, 1); X.FX.sparks(p, [PAL.f10, PAL.ink, PAL.light], 12, 1.4);
          X.FX.wave(tg.g.position, PAL.danger, .7, .6);
          X.FX.zap(X.world('jammer'), p, PAL.f10, 2, .3, .1, 6);
        } });
      }
    }
    return t < 1;
  },
  pose(P, X) {
    const S = X.Z.S, w = X.lean = lerp(X.lean ?? 0, X.state.walk ? 1 : 0, 1 - Math.exp(-X.dt * 5));
    P.torso[0] += .22 * w + Math.sin(X.T * 2.3) * .02; // beim Fahren vorlehnen
    X.spin = (X.spin ?? 0) + X.dt * 8 * w; S.wheel.obj.rotation.x = X.spin;
    S.mast.obj.rotation.z = S.mast.base.r.z + Math.sin(X.T * 3.1) * .05;
  },
  update(X) {
    (X.Z.leds.eye || []).forEach(l => l.mat.color.copy(PAL.light).lerp(PAL.danger, X.state.ab >= 0 ? .7 : .15));
    const st = X.state, k = st.ab >= 0 ? 1 : 0;
    const blink = (Math.sin(X.T * (k ? 18 : 4)) > 0) ? 1 : .25;
    (X.Z.leds.tip || []).forEach(l => l.mat.color.copy(LED_OFF).lerp(PAL.danger, blink));
    (X.Z.leds.jam || []).forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(PAL.f10, clamp(Math.sin(X.T * 6 - i) * .5 + .5) * (.4 + .6 * k)));
  },
};

