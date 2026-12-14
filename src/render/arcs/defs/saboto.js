// Saboto (Factory 10 · Suppressor · Support) – eigenes Modell (14.12.2026, Entwurf Claude nach werteblaetter-factory10.md):
// schlanker Fabrik-Techniker-Bot, Absperrband-Schärpe, Werkzeuggürtel, Kappe mit Schirm.
// Erkennungsteil: hoher Störsender-Mast auf dem Rücken (Antennen-Querstreben, blinkende Spitze).
// Waffe „Sperrnieter“ (kinetisch, Attackpuls 5): Nietpistole mit Schloss-Magazin; Lockout = Sperrniete mit Schloss-Ring.
import {
  PAL, LED_OFF, M, XZ, DETAIL, WEAPONS, block, prism, stripes, sevenSeg, hexEmblem, cable, glow, bolt, torus, clamp,
  f10Leg, f10Arm,
} from '../kit.js';

/* Waffenmodul „Sperrnieter“ (Saboto · Suppressor) – Anbaupunkt: rechte Hand */
WEAPONS.sperrnieter = {
  name: 'Sperrnieter', mountLabel: 'rechte Hand', aim: 'armR', speed: 90,
  build(ctx, m) {
    const { H, FR, RC, A, CH } = ctx, mt = m.handR;
    const g = ctx.seg('riveter', mt.seg, mt.p, mt.r), s = g.soup;
    s.add(block({ w: .06, h: .1, d: .06, col: RC, c: .01 }), M([0, -.06, -.02], [-.2, 0, 0]));
    s.add(block({ w: .1, h: .11, d: .24, tw: .9, col: H, c: .018 }), M([0, .03, .05]));
    // Schloss-Magazin oben: Bügel + Kasten in Gelb
    s.add(block({ w: .1, h: .08, d: .1, col: A, c: .012 }), M([0, .12, .02]));
    s.add(torus(.025, .04, .02, FR, { n: 8 }), M([0, .17, .02], [0, Math.PI / 2, 0]));
    if (DETAIL) { s.add(stripes(.2, .04, .024, A, PAL.ink), M([.0505, .03, .05], [0, Math.PI / 2, 0])); bolt(s, [-.0505, .06, -.02], [0, 0, Math.PI / 2], .015); }
    s.add(prism({ r: .03, h: .12, n: 8, col: FR, c: .006 }), M([0, .02, .22], XZ));
    s.add(prism({ r: .045, h: .03, n: 8, col: RC }), M([0, .02, .28], XZ));
    for (let i = 0; i < ctx.def.pulse.max; i++) ctx.led(g, 'pulse', [-.0505, .07, -.03 + i * .03], [.006, .016, .02]);
    ctx.anchor(g, 'muzzle', [0, .02, .3]);
  },
  fire(X, t) {
    const mz = X.world('muzzle');
    X.FX.flash(mz, PAL.light, .07, .08);
    X.FX.bolt(mz, X.hitPoint(t), { col: PAL.chrome, speed: 12, size: .03, len: 2, hit: p => { X.hit(t, PAL.light, .7); X.FX.sparks(p, [PAL.chrome, PAL.f10, PAL.ink], 6, 1); } });
  },
};

/* ARC – Saboto (Factory 10 · Suppressor · Support) */
export default {
  id: 'f10-saboto',
  name: 'Saboto', code: 'F10-10', faction: 'f10', type: 'Suppressor', klass: 'Support', weapon: 'sperrnieter', v2: true, size: [.88, .96, .88],
  abilityName: 'Lockout',
  pulse: { kind: 'attack', max: 5, start: 1 },
  targets: [{ kind: 'enemy', x: .4, z: 3.0 }, { kind: 'enemy', x: -1, z: 2.6 }],
  view: { at: [0, .9, .8], span: 4.2 },
  note: 'Lockout: Sperrniete – Reparaturblockade + 1 Stapel Verwundbar. Kurzschluss: Gegner mit Reparaturblockade laden ihren Puls 30 % langsamer.',
  build(ctx) {
    const { seg, anchor, H, FR, RC, A } = ctx;
    const hips = seg('hips', null, [0, 1, 0]);
    { const s = hips.soup;
      s.add(block({ w: .36, h: .16, d: .26, tw: 1.08, col: FR, c: .025 }));
      // Werkzeuggürtel: Taschen rundherum
      s.add(block({ w: .42, h: .06, d: .3, col: RC, c: .012 }), M([0, .06, 0]));
      for (const [x, z] of [[-.2, .1], [.2, .1], [0, .16]]) s.add(block({ w: .1, h: .1, d: .07, col: H, c: .012 }), M([x, .02, z]));
      if (DETAIL) s.add(block({ w: .03, h: .12, d: .03, col: ctx.CH, c: .004 }), M([.21, .08, -.08], [.3, 0, 0]));
    }
    for (const sd of [1, -1]) f10Leg(ctx, sd, { x: .2, w: .11, lt: .4, ls: .4, num: sd > 0 ? '10' : null });
    const torso = seg('torso', hips, [0, .08, 0], [.08, 0, 0]);
    { const s = torso.soup;
      s.add(prism({ r: .13, h: .12, n: 10, col: RC, c: .012 }), M([0, .05, 0]));
      s.add(block({ w: .4, h: .4, d: .28, tw: 1.12, td: .95, col: H, c: .05 }), M([0, .32, 0]));
      // Absperrband als Schärpe quer über die Brust (Gelb/Tinte), Erkennungszeichen von vorn
      s.add(block({ w: .52, h: .09, d: .3, col: A, c: .01 }), M([0, .32, .005], [0, 0, .62]));
      if (DETAIL) s.add(stripes(.5, .07, .04, A, PAL.ink), M([0, .32, .16], [0, 0, .62]));
      else s.add(stripes(.5, .07, .06, A, PAL.ink), M([0, .32, .16], [0, 0, .62]));
      if (DETAIL) { s.add(hexEmblem(.04), M([.12, .44, .145])); s.add(sevenSeg('10', .04, PAL.ink), M([-.12, .18, .14])); }
      s.add(block({ w: .3, h: .06, d: .24, col: FR, c: .015 }), M([0, .55, 0]));
      for (const x of [-1, 1]) s.add(block({ w: .14, h: .08, d: .24, tw: .8, col: x > 0 ? A : H, c: .018 }), M([x * .26, .5, 0], [0, 0, -x * .25]));
      // Rückenkasten (Sender) mit Kabeln
      s.add(block({ w: .28, h: .3, d: .14, col: FR, c: .02 }), M([0, .36, -.2]));
      s.add(block({ w: .2, h: .2, d: .04, col: RC, c: .008 }), M([0, .36, -.28]));
      if (DETAIL) { cable(s, [[.1, .48, -.22], [.18, .4, -.1], [.2, .3, .0]], .018, PAL.ink); bolt(s, [-.09, .26, -.276]); bolt(s, [.09, .26, -.276]); }
    }
    for (let i = 0; i < 4; i++) ctx.led(torso, 'jam', [-.06 + i * .04, .44, -.302], [.025, .025, .01]);
    // Erkennungsteil: Störsender-Mast (hoch, mit drei Querstreben und blinkender Spitze)
    const mast = seg('mast', torso, [.05, .5, -.22], [-.12, 0, -.08]);
    { const s = mast.soup;
      s.add(prism({ r: .035, h: .95, n: 6, col: FR, c: .005 }), M([0, .47, 0]));
      s.add(prism({ r: .07, h: .08, n: 8, col: RC }), M([0, .02, 0]));
      [[.4, .44], [.62, .34], [.82, .24]].forEach(([y, w], i) => {
        s.add(block({ w, h: .035, d: .035, col: i === 1 ? A : FR, c: .004 }), M([0, y, 0]));
        for (const x of [-1, 1]) s.add(block({ w: .03, h: .09, d: .03, col: RC, c: .003 }), M([x * w / 2, y - .03, 0]));
      });
      s.add(block({ w: .12, h: .1, d: .12, col: A, c: .012 }), M([0, .2, 0]));
    }
    ctx.glow(mast, 'tip', prism({ r: .045, h: .07, n: 8, col: ctx.Wt }), M([0, .98, 0]));
    anchor(mast, 'jammer', [0, 1, 0]);
    const head = seg('head', torso, [0, .58, .03]);
    { const s = head.soup;
      s.add(block({ w: .22, h: .16, d: .2, tw: .9, td: .9, col: H, c: .025 }), M([0, .08, 0]));
      // Kappe mit Schirm (Techniker), Schirm in Gelb
      s.add(block({ w: .24, h: .06, d: .22, col: FR, c: .015 }), M([0, .18, -.01]));
      s.add(block({ w: .22, h: .025, d: .12, tw: .85, col: A, c: .006 }), M([0, .155, .14], [.15, 0, 0]));
      s.add(block({ w: .19, h: .05, d: .03, col: RC, c: .006 }), M([0, .085, .1]));
      for (const x of [-1, 1]) s.add(prism({ r: .04, h: .04, n: 8, col: RC, cap: FR }), M([x * .12, .08, 0], [0, 0, Math.PI / 2]));
    }
    head.soup.add(glow(block({ w: .14, h: .016, d: .01, col: PAL.light, c: .003, lines: false })), M([0, .085, .117]));
    for (const sd of [1, -1]) f10Arm(ctx, sd, { pos: [.3, .5, 0], w: .1, la: .3, lf: .3, rz: .12 });
    ctx.mount(ctx.S.handR, 'handR', [0, -.08, .02], [Math.PI / 2, 0, 0], { plate: false });
    ctx.idleHandY = .7;
  },
  ability(X, t) {
    const st = X.state, tg = X.abTarget || X.target();
    if (!st.abHit.go) {
      st.abHit.go = true; X.flash = .2;
      if (tg) {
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
  pose(P, X) { if (P.aimK) P.torso[1] -= .15; },
  update(X) {
    const st = X.state, k = st.ab >= 0 ? 1 : 0;
    const blink = (Math.sin(X.T * (k ? 18 : 4)) > 0) ? 1 : .25;
    (X.Z.leds.tip || []).forEach(l => l.mat.color.copy(LED_OFF).lerp(PAL.danger, blink));
    (X.Z.leds.jam || []).forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(PAL.f10, clamp(Math.sin(X.T * 6 - i) * .5 + .5) * (.4 + .6 * k)));
  },
};

