// Hysterio (Factory 10 · Lancer · DPS) – neues Modell „Schneidskorpion“ (14.12.2026, Nutzer: Runde 8, Variante B).
// Weniger humanoid (entscheidungen.md 12./13.12.2026): flacher Panzerleib auf sechs Beinen, der Schwanz biegt sich
// über den Rücken und trägt den Laserkopf (Lancer = Stachel). Kühlrippen auf den Schwanzgliedern glühen beim Feuern.
// Die Waffe ist in den Körper eingebaut; Schuss und Dauerschnitt wie bisher (Energiekugel, oranger Dauerstrahl).
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, XZ, DETAIL, WEAPONS, block, prism, decal, stripes, sevenSeg, hexEmblem, cable, glow, bolt,
  lathe, ball, torus, slab, leafPts, leaf, sunEmblem, heatCol, clamp, ease, easeIn, easeOut, lerp, rnd,
  f10Leg, f10Arm, solLeg, solArm,
} from '../kit.js';

// Spiel: Laserfarbe Orange (Feuer → Electro), damit sich der Strahl vom Rot der Gegner abhebt
const ORANGE = PAL.fire.clone().lerp(PAL.electro, .45);

/* Waffe „Schneidlaser“ (Hysterio · Lancer) – im Schwanz eingebaut: die Teile baut der Körper (Segment laserYoke) */
WEAPONS.schneidlaser = {
  name: 'Schneidlaser', mountLabel: 'Schwanzspitze', aim: 'shoulder', root: 'laserYoke', speed: 50, recoil: .02,
  build() { },
  // Normaler Schuss (Spiel): Energiekugel. Die Linse lädt während der Aufbauzeit (0,4 s) eine Kugel an der Mündung,
  // die dann schnell zum Ziel fliegt; wer in der Linie getroffen wird, entscheidet die Simulation.
  // Dauerschnitt: dicker Dauerstrahl in Orange (statt Rot), ohne Bodenlinie.
  fire(X) { X.laser = { t: 0, dur: .45, tick: 0, w: .022 }; },
  update(X, dt) {
    const L = X.laser, lens = X.Z.leds.lens || [];
    const lit = L ? clamp(L.t / .3) : 0;
    lens.forEach(l => l.mat.color.copy(PAL.chrome).lerp(ORANGE, lit).lerp(W, lit * (Math.sin(X.T * 40) * .5 + .5) * .3));
    if (!L) return;
    L.t += dt;
    const mz = X.world('muzzle'), t0 = X.target(); if (!t0) { X.laser = null; return; }
    let end = X.hitPoint(t0);
    // Fähigkeit (16.12.2026): Dauerschnitt schneidet als Linie über das Ziel hinaus (Länge aus der Simulation),
    // Brennfächer schwenkt den Strahl im Fächer hin und her (Winkel und Reichweite aus der Simulation)
    if (L.sustain && X.abDef) {
      const a = X.abDef, dir = end.clone().sub(mz); dir.y = 0; dir.normalize();
      if (X.abKind === 'fanBeam') {
        const half = (a.angleDeg ?? 90) / 2 * Math.PI / 180, ang = Math.sin(Math.max(0, L.t - .4) * 2.4) * half;
        dir.applyAxisAngle(V(0, 1, 0), ang);
        end = mz.clone().addScaledVector(dir, (a.range ?? 3000) / 1000); end.y = Math.max(.15, end.y - .4);
      } else if (X.abKind === 'beam') { end = mz.clone().addScaledVector(dir, (a.length ?? 16000) / 1000); end.y = mz.y * .5; }
    }
    if (!L.sustain) {
      // Aufladen: Kugel wächst an der Mündung
      if (L.t < .3) X.FX.flash(mz, L.t < .15 ? ORANGE : PAL.light, .03 + .07 * (L.t / .3), .05);
      else if (!L.fired) {
        L.fired = L.t;
        X.FX.flash(mz, PAL.light, .1, .08);
        const sp = Math.max(8, mz.distanceTo(end) / .1);
        X.FX.bolt(mz, end, { col: ORANGE, speed: sp, size: .09, len: 1.3, hit: p => {
          X.hit(t0, ORANGE, 1); X.FX.flash(p, PAL.light, .14, .1); X.FX.sparks(p, [ORANGE, PAL.electro, PAL.light], 9, 1.2);
        } });
        X.FX.bolt(mz, end, { col: PAL.light, speed: sp, size: .05, len: 1.2 });
        X.shake(.15);
      }
    } else if (L.t >= .4) {
      X.FX.beam(0, mz, end, L.w * (1 + .15 * Math.sin(X.T * 50)), ORANGE, PAL.light, { outline: false });
      X.FX.flash(end, PAL.light, .2, .06);
      if (!L.fired || (L.t - L.fired) >= .5) {
        L.fired = L.t;
        X.hit(t0, ORANGE, 1); X.FX.sparks(end, [ORANGE, PAL.electro, PAL.light], 8, 1.2);
        for (const f of X.abFoes || []) X.FX.sparks(X.hitPoint(f), [ORANGE, PAL.light], 6, 1.1);
        X.flash = .15; X.shake(.2);
      }
    }
    if (L.t > L.dur) X.laser = null;
  },
};

/** Strebe zwischen zwei Punkten (Quader entlang a→b). */
function strut(s, a, b, w, d, col) {
  const A = V(...a), B = V(...b), dir = B.clone().sub(A), len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize());
  s.add(block({ w, h: len, d, col, c: .01 }), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5), q, V(1, 1, 1)));
}

/* ARC – Hysterio (Factory 10 · Lancer · DPS): Schneidskorpion */
export default {
  id: 'f10-hysterio',
  name: 'Hysterio', code: 'F10-08', faction: 'f10', type: 'Lancer', klass: 'DPS', weapon: 'schneidlaser', v2: true, size: [1, 1, 1],
  abilityName: 'Dauerschnitt',
  slim: { scale: { laserYoke: 1.8 } }, // Erkennungsteil Kampf: Laserkopf an der Schwanzspitze (im Bau schon ×1,45)
  pulse: { kind: 'time', max: 8, start: 3 },
  targets: [{ kind: 'enemy', x: .15, z: 2.0 }, { kind: 'enemy', x: .3, z: 2.9 }, { kind: 'enemy', x: .45, z: 3.8 }, { kind: 'enemy', x: .6, z: 4.7 }],
  view: { at: [0, .7, 1.4], span: 4.6 },
  note: 'Bündelung: jeder weitere Gegner in der Linie verstärkt jeden Treffer um 10 % (höchstens +40 %). Der Normalangriff ist eine Energiekugel aus dem Schwanz, der Dauerschnitt ein dicker Strahl. Abstände verkürzt (Reichweite 5).',
  states: [{ key: 'line', label: 'Gegner in Linie', min: 1, max: 4, step: 1, value: 3, thumb: 'element-fire', fmt: v => `${v} · Bündelung +${Math.min(40, (v - 1) * 10)} %` }],
  build(ctx) {
    const { seg, H, FR, RC, A } = ctx;
    const hips = seg('hips', null, [0, .36, 0]);
    { const s = hips.soup;
      s.add(block({ w: .5, h: .2, d: .36, tw: .85, td: .9, col: H, c: .03 }), M([0, .02, .22]));   // Vorderschild
      s.add(block({ w: .56, h: .22, d: .3, tw: .85, col: H, c: .03 }), M([0, .03, -.08]));
      s.add(block({ w: .42, h: .18, d: .26, tw: .8, col: H, c: .03 }), M([0, .02, -.34]));
      s.add(block({ w: .6, h: .08, d: .9, col: RC, c: .01 }), M([0, -.1, -.04]));
      s.add(block({ w: .12, h: .05, d: .8, col: A, c: .006 }), M([0, .15, -.06]));
      if (DETAIL) s.add(stripes(.4, .05, .03, A, PAL.ink), M([0, .02, .395], [-.15, 0, 0]));
      // Stirn: Kühlgitter und zwei Sensoraugen
      s.add(block({ w: .36, h: .1, d: .06, col: RC, c: .008 }), M([0, .0, .41]));
      for (const x of [-1, 1]) s.add(glow(block({ w: .07, h: .04, d: .02, col: PAL.light, c: .004, lines: false })), M([x * .11, .03, .445]));
      // Stützklauen vorn (keine Scheren, flache Kufen)
      for (const x of [-1, 1]) { strut(s, [x * .2, -.05, .38], [x * .26, -.2, .62], .07, .1, FR); s.add(block({ w: .1, h: .05, d: .14, col: A, c: .008 }), M([x * .26, -.24, .64])); }
    }
    // sechs Beine: Oberglied hoch nach außen, Unterglied steil zum Boden
    const legs = [];
    [[.12, .35], [-.1, .5], [-.3, .3]].forEach(([z, sp], i) => {
      for (const sd of [1, -1]) {
        const n = `leg${i}${sd > 0 ? 'L' : 'R'}`, L = seg(n, hips, [sd * .26, -.02, z], [0, 0, 0]);
        strut(L.soup, [0, 0, 0], [sd * .2, .08, sp * .2], .08, .09, FR);
        strut(L.soup, [sd * .2, .08, sp * .2], [sd * .36, -.36, sp * .35], .07, .08, H);
        L.soup.add(block({ w: .06, h: .04, d: .06, col: RC, c: .005 }), M([sd * .36, -.37, sp * .35]));
        legs.push(n);
      }
    });
    ctx.legs = legs;
    // Schwanz: vier Glieder, biegt sich nach vorn über den Rücken
    let par = hips; const rot = [-.45, .55, .65, .55], len = [.3, .28, .26, .22];
    for (let i = 0; i < 4; i++) {
      const t = seg(`tail${i}`, par, i ? [0, len[i - 1], 0] : [0, .1, -.42], [rot[i], 0, 0]), s = t.soup, r = .11 - i * .015;
      s.add(prism({ r, r2: r * .85, h: len[i], n: 6, col: H, c: .01 }), M([0, len[i] / 2, 0]));
      s.add(prism({ r: r * 1.1, h: .04, n: 6, col: i % 2 ? A : FR }), M([0, .02, 0]));
      s.add(block({ w: .03, h: len[i] * .8, d: .12, col: FR, c: .004 }), M([0, len[i] / 2, -r]));
      ctx.glow(t, 'fin', block({ w: .036, h: len[i] * .7, d: .012, col: ctx.Wt, c: 0, lines: false }), M([0, len[i] / 2, -r - .065]));
      par = t;
    }
    // Laserkopf an der Schwanzspitze (zielt)
    const y = seg('laserYoke', par, [0, len[3] + .06, 0]);
    { const s = y.soup;
      s.add(block({ w: .16, h: .15, d: .3, tw: .8, td: .85, col: H, c: .018 }), M([0, 0, .03]));
      s.add(block({ w: .18, h: .03, d: .24, col: A, c: .006 }), M([0, .09, .02]));
      s.add(prism({ r: .07, h: .12, n: 8, col: FR, c: .006 }), M([0, 0, .22], XZ));
      s.add(torus(.07, .1, .04, RC, { n: 10 }), M([0, 0, .28], XZ));
    }
    ctx.glow(y, 'lens', prism({ r: .065, h: .01, n: 10, col: ctx.Wt }), M([0, 0, .285], XZ));
    for (let i = 0; i < ctx.def.pulse.max; i++) ctx.led(y, 'pulse', [-.081, .03, -.08 + i * .022], [.006, .016, .016]);
    ctx.anchor(y, 'muzzle', [0, 0, .31]);
    y.obj.scale.setScalar(1.45);
  },
  onState(X) { let n = 0; X.targets.forEach(t => { if (t.kind === 'enemy') t.g.visible = n++ < X.state.line; }); },
  ability(X, t) {
    if (!X.laser || !X.laser.sustain) X.laser = { t: .0, dur: 3.4, sustain: true, w: X.abKind === 'fanBeam' ? .06 : .08 };
    return t < 3.45;
  },
  pose(P, X) {
    const S = X.Z.S, w = X.state.walk ? 1 : 0;
    X.Z.ctx.legs.forEach((n, i) => { const s = S[n]; s.obj.rotation.y = Math.sin(X.T * 12 + (i % 2) * Math.PI + (i >> 1) * 1.3) * .35 * w; s.obj.rotation.x = Math.max(0, Math.sin(X.T * 12 + (i % 2) * Math.PI + (i >> 1) * 1.3)) * -.25 * w; });
    // Schwanz wippt; beim Dauerschnitt steif und zitternd
    const k = X.laser?.sustain ? 0 : 1;
    for (let i = 0; i < 4; i++) { const s = S[`tail${i}`]; s.obj.rotation.x = s.base.r.x + Math.sin(X.T * 1.8 + i * .6) * .04 * k + (k ? 0 : Math.sin(X.T * 40) * .01); }
  },
  update(X) {
    const st = X.state, heat = X.laser ? (X.laser.sustain ? 1 : clamp(X.laser.t / .55) * .6) : 0;
    X.fin = lerp(X.fin ?? 0, heat, 1 - Math.exp(-X.dt * (heat > (X.fin ?? 0) ? 6 : 1.2)));
    (X.Z.leds.fin || []).forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(heatCol(clamp(X.fin)), clamp(X.fin * 1.4 - Math.abs(i - 2) * .12)));
  },
};
