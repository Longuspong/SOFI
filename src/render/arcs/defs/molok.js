// Molok – Referenzmodell aus dem ARC-Designsystem (Seite „Molok“), Look abgenommen.
// Im Designsystem steht Molok noch außerhalb des gemeinsamen Baukastens; hier ist er auf ihn umgestellt
// (Stanzhammer als Waffenmodul am rechten Unterarm). Körper, Teile und Maße sind unverändert übernommen.
// Der normale Hammerschlag ist im Designsystem nicht vorgeführt; er ist hier eine kurze Variante des Stanzschlags.
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, DETAIL, WEAPONS, block, prism, stripes, sevenSeg, hexEmblem, cable, glow, bolt,
  clamp, ease, easeIn, rnd,
} from '../kit.js';

const PLATES = { heavy: 4, balanced: 3, assault: 2 };

/* Waffenmodul „Stanzhammer“ (Molok · Bulwark) – Anbaupunkt: rechter Unterarm */
WEAPONS.stanzhammer = {
  name: 'Stanzhammer', mountLabel: 'rechter Unterarm', aim: 'none', speed: 45,
  build(ctx, m) {
    const { H, FR, RC, A: Y, CH } = ctx;
    const fa = m.foreR.seg, s = fa.soup;
    s.add(block({ w: .26, h: .12, d: .28, col: FR, c: .025 }), M([0, -.05, 0]));
    s.add(block({ w: .36, h: .34, d: .36, tw: .92, td: .92, col: Y, c: .04 }), M([0, -.28, 0]));
    if (DETAIL) {
      s.add(stripes(.3, .05, .03, Y, PAL.ink), M([0, -.15, .171], [0, 0, 0]));
      s.add(block({ w: .24, h: .1, d: .02, col: RC, c: .006, lines: false }), M([0, -.3, .171]));
      s.add(sevenSeg('M-07', .045, PAL.ink), M([.181, -.25, 0], [0, Math.PI / 2, 0]));
      for (const x of [-.14, .14]) for (const y of [-.16, -.4]) bolt(s, [x, y, .168]);
      cable(s, [[.12, -.05, -.12], [.2, -.2, -.2], [.16, -.38, -.18]], .022, PAL.ink);
    }
    s.add(prism({ r: .12, h: .22, n: 10, col: FR, c: .02 }), M([0, -.54, 0]));
    if (DETAIL) for (const x of [-1, 1]) s.add(prism({ r: .03, h: .26, n: 6, col: RC }), M([x * .17, -.56, -.1]));
    for (let i = 0; i < 5; i++) ctx.led(fa, 'pulse', [-.12 + i * .06, -.3, .185], [.045, .055, .014]);
    const ram = ctx.seg('ram', fa, [0, -.66, 0]);
    { const r = ram.soup;
      r.add(prism({ r: .065, h: .26, n: 10, col: CH, c: .008 }), M([0, .1, 0]));
      for (const x of [-1, 1]) r.add(prism({ r: .024, h: .42, n: 6, col: CH }), M([x * .19, .15, 0]));
      r.add(block({ w: .52, h: .3, d: .46, tw: .9, td: .9, col: FR, c: .045, top: H }), M([0, -.12, 0]));
      r.add(block({ w: .46, h: .06, d: .4, col: RC, c: .015 }), M([0, -.3, 0]));
      if (DETAIL) {
        for (const z of [-.13, 0, .13]) r.add(block({ w: .46, h: .03, d: .05, col: CH, c: .006 }), M([0, -.345, z]));
        for (const x of [-1, 1]) r.add(stripes(.38, .16, .05, Y, PAL.ink), M([x * .241, -.12, 0], [0, x * Math.PI / 2, 0]));
        r.add(stripes(.42, .14, .05, Y, PAL.ink), M([0, -.12, .222]));
        for (const x of [-.2, .2]) for (const y of [-.04, -.21]) bolt(r, [x, y, .218]);
      } else for (const x of [-1, 1]) r.add(stripes(.38, .16, .05, Y, PAL.ink), M([x * .241, -.12, 0], [0, x * Math.PI / 2, 0]));
    }
    ctx.anchor(ram, 'impact', [0, -.36, 0]);
  },
  fire(X) { X.swingHit = false; },
  update(X) {
    const st = X.state, t = X.target();
    if (t && st.auto && !X.swingHit && st.atk > .16 && st.atk < .6) {
      X.swingHit = true;
      const p = X.world('impact');
      X.hit(t, PAL.light, 1); X.FX.flash(p, PAL.light, .14, .12); X.FX.sparks(p, [PAL.f10, PAL.light, PAL.ink], 10, 1.2);
    }
  },
};

export default {
  id: 'f10-molok',
  name: 'Molok', code: 'F10-07', faction: 'f10', type: 'Bulwark', klass: 'Frontliner', weapon: 'stanzhammer',
  abilityName: 'Stanzschlag',
  pulse: { kind: 'combat', max: 5, start: 0 },
  states: [{ key: 'hard', value: 0 }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A: Y, CH, F } = ctx;
    const plates = PLATES[F.key];
    /* --- Becken --- */
    const hips = seg('hips', null, [0, .78, 0]);
    { const s = hips.soup;
      s.add(block({ w: .62, h: .26, d: .44, tw: 1.06, col: FR, c: .04 }));
      s.add(block({ w: .44, h: .18, d: .08, tw: 1.1, col: H, c: .025 }), M([0, .02, .23], [.12, 0, 0]));
      s.add(block({ w: .5, h: .16, d: .06, col: FR, c: .02 }), M([0, -.06, -.23]));
      for (const x of [-1, 1]) s.add(prism({ r: .125, h: .14, n: 10, col: RC, c: .02 }), M([x * .33, -.04, 0], [0, 0, Math.PI / 2]));
      // Lendenplatte vorn mit Warnstreifen
      s.add(block({ w: .3, h: .22, d: .05, tw: 1.35, col: H, c: .02 }), M([0, -.2, .26], [.22, 0, Math.PI]));
      if (DETAIL) s.add(stripes(.26, .05, .03, Y, PAL.ink), M([0, -.27, .277], [.22, 0, 0]));
      bolt(s, [-.11, -.13, .285], [Math.PI / 2 + .22, 0, 0]); bolt(s, [.11, -.13, .285], [Math.PI / 2 + .22, 0, 0]);
      if (plates > 2) for (const x of [-1, 1]) {
        s.add(block({ w: .05, h: F.extra ? .3 : .24, d: F.extra ? .34 : .28, ty: 0, col: H, c: .02 }), M([x * .43, -.17, .02], [0, 0, x * .18]));
        bolt(s, [x * .462, -.1, .1], [0, 0, Math.PI / 2 + x * .18]); bolt(s, [x * .462, -.1, -.06], [0, 0, Math.PI / 2 + x * .18]);
      }
      s.add(block({ w: .36, h: .2, d: .05, col: FR, c: .02 }), M([0, -.18, -.24], [-.15, 0, 0]));
    }

    /* --- Beine --- */
    for (const sd of [1, -1]) {
      const L = sd > 0 ? 'L' : 'R';
      const th = seg('thigh' + L, hips, [sd * .33, -.04, 0], [-.08, 0, 0]);
      { const s = th.soup;
        s.add(block({ w: .2, h: .36, d: .22, col: FR, c: .03 }), M([0, -.2, 0]));
        s.add(block({ w: .27, h: .28, d: .09, tw: 1.12, col: H, c: .03 }), M([0, -.18, .13], [-.05, 0, 0]));
        s.add(block({ w: .07, h: .3, d: .25, col: H, c: .025 }), M([sd * .14, -.19, 0]));
        if (F.extra) s.add(block({ w: .05, h: .2, d: .2, col: Y, c: .02 }), M([sd * .19, -.17, 0]));
        if (DETAIL) s.add(stripes(.16, .045, .026, Y, PAL.ink), M([0, -.08, .178], [-.05, 0, 0]));
        bolt(s, [sd * .178, -.08, .08], [0, 0, Math.PI / 2]); bolt(s, [sd * .178, -.3, .08], [0, 0, Math.PI / 2]);
        s.add(prism({ r: .11, h: .28, n: 10, col: RC, c: .02 }), M([0, -.39, 0], [0, 0, Math.PI / 2]));
        if (DETAIL) s.add(prism({ r: .06, h: .3, n: 8, col: FR, c: .01 }), M([0, -.39, 0], [0, 0, Math.PI / 2]));
      }
      anchor(th, 'kneeA' + L, [0, -.1, -.13]);
      const sh = seg('shin' + L, th, [0, -.39, 0], [.16, 0, 0]);
      { const s = sh.soup;
        s.add(block({ w: .22, h: .28, d: .22, col: FR, c: .03 }), M([0, -.15, -.02]));
        s.add(block({ w: .31, h: .3, d: .13, tw: .82, col: H, c: .035 }), M([0, -.15, .1], [-.06, 0, 0]));
        s.add(block({ w: .2, h: .14, d: .09, tw: .7, col: Y, c: .025 }), M([0, .01, .16], [.45, 0, 0]));
        if (F.extra) for (const x of [-1, 1]) s.add(block({ w: .05, h: .24, d: .2, col: H, c: .02 }), M([x * .17, -.15, .02], [0, 0, -x * .06]));
        if (DETAIL) { s.add(sevenSeg('07', .07, PAL.ink), M([0, -.14, .169], [-.06, 0, 0])); bolt(s, [-.1, -.26, .16], [Math.PI / 2 - .06, 0, 0]); bolt(s, [.1, -.26, .16], [Math.PI / 2 - .06, 0, 0]); }
        s.add(prism({ r: .085, h: .26, n: 8, col: RC, c: .015 }), M([0, -.29, 0], [0, 0, Math.PI / 2]));
      }
      anchor(sh, 'kneeB' + L, [0, -.2, -.14]);
      ctx.pistons.push({ a: 'kneeA' + L, b: 'kneeB' + L, r: .032, rr: .018, hl: .14 });
      const ft = seg('foot' + L, sh, [0, -.29, 0], [-.08, 0, 0]);
      { const s = ft.soup;
        s.add(block({ w: .3, h: .1, d: .44, tw: .86, td: .84, col: FR, c: .03 }), M([0, -.02, .07]));
        s.add(block({ w: .26, h: .05, d: .28, tw: .9, td: .9, col: H, c: .02 }), M([0, .055, .04]));
        for (const x of [-1, 1]) {
          s.add(block({ w: .13, h: .08, d: .15, tw: .9, col: FR, c: .02 }), M([x * .075, -.035, .33], [.12, 0, 0]));
          s.add(block({ w: .12, h: .04, d: .1, col: H, c: .012 }), M([x * .075, .015, .32], [.3, 0, 0]));
        }
        s.add(block({ w: .2, h: .08, d: .1, col: RC, c: .02 }), M([0, -.03, -.18]));
        s.add(block({ w: .05, h: .1, d: .18, col: H, c: .015 }), M([sd * .14, .04, 0]));
      }
    }

    /* --- Rumpf --- */
    const torso = seg('torso', hips, [0, .13, 0]);
    { const s = torso.soup;
      s.add(prism({ r: .23, h: .14, n: 12, col: RC, c: .02 }), M([0, .05, 0]));
      if (DETAIL) for (let i = 0; i < 3; i++) s.add(prism({ r: .245, h: .02, n: 12, col: FR }), M([0, .01 + i * .04, 0]));
      s.add(block({ w: .74, h: .28, d: .5, tw: 1.08, col: FR, c: .04 }), M([0, .23, -.02]));
      s.add(block({ w: .88, h: .46, d: .62, tw: 1.12, td: 1.02, col: H, c: .07 }), M([0, .55, 0]));
      // Bauchlamellen
      if (DETAIL) for (let i = 0; i < 3; i++) s.add(block({ w: .5 - i * .04, h: .05, d: .06, col: FR, c: .012 }), M([0, .29 - i * .065, .245 - i * .01], [.25, 0, 0]));
      // Brustpanzer vorn
      s.add(block({ w: .62, h: .28, d: F.extra ? .08 : .05, tw: 1.1, col: H, c: .03 }), M([0, .6, .32]));
      if (DETAIL) {
        s.add(block({ w: .28, h: .14, d: .03, col: RC, c: .01, lines: false }), M([0, .5, .355]));
        for (let i = 0; i < 4; i++) s.add(block({ w: .26, h: .018, d: .03, col: FR, c: .004 }), M([0, .45 + i * .032, .37], [.3, 0, 0]));
        s.add(hexEmblem(.075), M([.2, .63, .35 + (F.extra ? .015 : 0)]));
        s.add(sevenSeg('07', .09, PAL.ink), M([-.2, .63, .35 + (F.extra ? .015 : 0)]));
        s.add(stripes(.6, .05, .032, Y, PAL.ink), M([0, .335, .311]));
        for (const x of [-.27, .27]) for (const y of [.5, .72]) bolt(s, [x, y, .35 + (F.extra ? .015 : 0)]);
      } else s.add(hexEmblem(.075), M([.2, .63, .35 + (F.extra ? .015 : 0)]));
      // Kragen, Hals
      s.add(block({ w: .56, h: .08, d: .42, col: FR, c: .025 }), M([0, .82, .02]));
      s.add(prism({ r: .1, h: .12, n: 8, col: RC }), M([0, .86, .08]));
      // Rückenaggregat
      s.add(block({ w: .64, h: .48, d: .26, tw: .9, col: FR, c: .04 }), M([0, .58, -.42]));
      s.add(block({ w: .52, h: .36, d: .04, col: H, c: .015 }), M([0, .6, -.56]));
      if (DETAIL) for (let i = 0; i < 6; i++) s.add(block({ w: .018, h: .28, d: .09, col: RC, c: .004 }), M([-.2 + i * .08, .6, -.61]));
      for (const x of [-1, 1]) {
        s.add(prism({ r: .065, r2: .058, h: .38, n: 8, col: FR, c: .012 }), M([x * .2, .88, -.47], [-.28, 0, 0]));
        s.add(prism({ r: .078, h: .05, n: 8, col: RC, cap: PAL.ink, c: .01 }), M([x * .2, 1.06, -.525], [-.28, 0, 0]));
        if (DETAIL) s.add(prism({ r: .074, h: .025, n: 8, col: Y }), M([x * .2, .97, -.5], [-.28, 0, 0]));
        anchor(torso, 'stack' + x, [x * .2, 1.09, -.535]);
        s.add(prism({ r: .15, h: .1, n: 10, col: RC, c: .02 }), M([x * .5, .66, 0], [0, 0, Math.PI / 2]));
      }
      if (F.fins) for (const x of [-1, 1]) s.add(block({ w: .03, h: .36, d: .22, ox: 0, oz: -.12, col: H, c: .01 }), M([x * .24, .7, -.62], [-.5, 0, x * .2]));
      if (DETAIL) {
        cable(s, [[.3, .78, -.42], [.42, .86, -.3], [.52, .78, -.16]], .025, PAL.ink);
        cable(s, [[-.3, .78, -.42], [-.42, .86, -.3], [-.52, .78, -.16]], .025, PAL.ink);
        cable(s, [[.16, .36, -.32], [.26, .26, -.18], [.3, .2, 0]], .02, FR);
      }
    }
    // Verhärtungs-LEDs: 15 Stufen à 3 % auf der Kragenkante
    for (let i = 0; i < 15; i++) ctx.led(torso, 'hard', [-.231 + i * .033, .82, .235], [.024, .03, .012]);

    /* --- Kopf --- */
    const head = seg('head', torso, [0, .88, .1]);
    { const s = head.soup;
      s.add(block({ w: .34, h: .21, d: .3, tw: .88, td: .9, col: H, c: .035 }), M([0, .1, 0]));
      s.add(block({ w: .26, h: .09, d: .04, col: RC, c: .01 }), M([0, .1, .15]));
      s.add(glow(block({ w: .2, h: .024, d: .02, col: PAL.light, c: .004, lines: false })), M([0, .1, .168]));
      s.add(block({ w: .38, h: .05, d: .13, tw: .9, col: FR, c: .015 }), M([0, .19, .1], [.28, 0, 0]));
      s.add(block({ w: .06, h: .07, d: .3, td: .7, col: Y, c: .015 }), M([0, .235, -.02]));
      for (const x of [-1, 1]) {
        s.add(block({ w: .05, h: .14, d: .18, col: FR, c: .015 }), M([x * .17, .06, .05]));
        s.add(prism({ r: .055, h: .06, n: 8, col: RC, cap: FR }), M([x * .2, .11, -.03], [0, 0, Math.PI / 2]));
      }
      s.add(block({ w: .2, h: .06, d: .1, col: FR, c: .015 }), M([0, .0, .12]));
      if (DETAIL) {
        s.add(prism({ r: .009, h: .28, n: 5, col: FR }), M([.13, .32, -.1], [0, 0, -.15]));
        s.add(glow(block({ w: .03, h: .03, d: .03, col: PAL.light, c: .006, lines: false })), M([.15, .46, -.1]));
        for (let i = 0; i < 3; i++) s.add(block({ w: .012, h: .06, d: .02, col: PAL.ink, c: 0, lines: false }), M([-.06 + i * .06, .1, .171]));
      }
    }
    // Kinnschild (schließt mit der Verhärtung)
    const chin = seg('chin', torso, [0, .8, .3]);
    chin.soup.add(block({ w: .42, h: .2, d: .05, tw: 1.18, col: H, c: .02 }), M([0, .1, 0]));
    chin.soup.add(stripes(.36, .045, .028, Y, PAL.ink), M([0, .16, .026]));
    if (DETAIL) { bolt(chin.soup, [-.17, .05, .026]); bolt(chin.soup, [.17, .05, .026]); }

    /* --- Schulterpanzer (Typ-Aufbau Bulwark) --- */
    for (const sd of [1, -1]) {
      const L = sd > 0 ? 'L' : 'R';
      const sh = seg('shoulder' + L, torso, [sd * .5, .8, 0]);
      sh.soup.add(block({ w: .2, h: .1, d: .3, col: FR, c: .02 }), M([sd * .06, -.02, 0]));
      for (let i = 0; i < plates; i++) {
        const p = seg('plate' + L + i, sh, [sd * .04, .02 - i * .02, 0]);
        const w = .52 - i * .05, d = .66 - i * .06;
        p.soup.add(block({ w, h: .07, d, tw: .86, td: .92, col: i === 0 ? Y : H, c: .03 }), M([sd * w * .42, 0, 0]));
        if (DETAIL) {
          p.soup.add(block({ w: .05, h: .03, d: d * .8, col: RC, c: .008 }), M([sd * w * .16, .045, 0]));
          if (i === 0) {
            p.soup.add(sevenSeg(sd > 0 ? 'F10' : '07', .075, PAL.ink), M([sd * w * .5, .036, 0], [-Math.PI / 2, 0, Math.PI / 2]));
            for (const z of [-.24, .24]) bolt(p.soup, [sd * w * .76, .04, z], [0, 0, 0]);
          }
          if (i === plates - 1) p.soup.add(stripes(d * .7, .045, .028, Y, PAL.ink), M([sd * (w * .84 + .002), -.0, 0], [0, sd * Math.PI / 2, 0]));
        }
        p.i = i; p.sd = sd;
      }
    }

    /* --- Arme --- */
    for (const sd of [1, -1]) {
      const L = sd > 0 ? 'L' : 'R';
      const arm = seg('arm' + L, torso, [sd * .6, .66, 0], [-.12, 0, sd * .1]);
      { const s = arm.soup;
        s.add(prism({ r: .13, h: .18, n: 10, col: RC, c: .02 }), M([sd * .02, 0, 0], [0, 0, Math.PI / 2]));
        s.add(block({ w: .21, h: .32, d: .23, col: FR, c: .03 }), M([sd * .04, -.2, 0]));
        s.add(block({ w: .25, h: .24, d: .09, tw: 1.1, col: H, c: .025 }), M([sd * .05, -.2, .11]));
        s.add(block({ w: .07, h: .26, d: .22, col: H, c: .02 }), M([sd * .16, -.2, 0]));
        s.add(prism({ r: .1, h: .27, n: 10, col: RC, c: .02 }), M([sd * .04, -.4, 0], [0, 0, Math.PI / 2]));
        if (DETAIL) bolt(s, [sd * .197, -.12, 0], [0, 0, Math.PI / 2]);
      }
      anchor(arm, 'armA' + L, [sd * .04, -.1, -.13]);
      const fa = seg('fore' + L, arm, [sd * .04, -.4, 0], [-.62, 0, 0]);
      anchor(fa, 'armB' + L, [0, -.1, -.17]);
      ctx.pistons.push({ a: 'armA' + L, b: 'armB' + L, r: .03, rr: .016, hl: .12 });
      if (sd < 0) {
        ctx.mount(fa, 'foreR', [0, 0, 0], [0, 0, 0], { plate: false });
      } else {
        const s = fa.soup;
        s.add(block({ w: .2, h: .32, d: .2, col: FR, c: .03 }), M([0, -.16, 0]));
        s.add(block({ w: .06, h: .44, d: .38, tw: 1, td: .86, col: H, c: .025 }), M([sd * .14, -.18, .02]));
        s.add(block({ w: .03, h: .4, d: .05, col: Y, c: .01 }), M([sd * .17, -.18, .2]));
        if (DETAIL) {
          s.add(stripes(.3, .05, .03, Y, PAL.ink), M([sd * .171, -.36, .02], [0, sd * Math.PI / 2, 0]));
          for (const y of [-.04, -.3]) bolt(s, [sd * .171, y, -.1], [0, 0, Math.PI / 2]);
          s.add(prism({ r: .08, h: .22, n: 8, col: RC }), M([0, -.34, 0], [0, 0, Math.PI / 2]));
        }
        const hand = seg('hand' + L, fa, [0, -.36, 0]);
        hand.soup.add(block({ w: .19, h: .12, d: .17, col: FR, c: .025 }), M([0, -.05, 0]));
        for (const z of [-1, 1]) {
          const f = seg('finger' + L + z, hand, [0, -.1, z * .055]);
          f.soup.add(block({ w: .14, h: .13, d: .05, tw: .7, col: RC, c: .015 }), M([0, -.06, 0]));
          f.soup.add(block({ w: .1, h: .06, d: .06, col: H, c: .012 }), M([0, -.14, z * .015], [z * .3, 0, 0]));
        }
      }
    }
  },
  scene(X) { X.puffT = 0; },
  // Stanzschlag: Ausholen 0–0,45 s, Schlag 0,45–0,58 s, Erholen bis 1,5 s
  ability(X, t) {
    // Rundumschwung (Abrissbirne, 16.12.2026): Arm weit zur Seite, Molok dreht sich zweimal (Drehung, Funkenkreis,
    // Treffer und Provokation: ability-fx.js)
    if (X.abKind === 'wreckingSpin') {
      if (!X.state.abHit.go) { X.state.abHit.go = true; X.flash = .4; }
      if (Math.random() < X.dt * 20) X.FX.puff(X.world('impact').setY(.1), V(0, .3, 0), .8);
      return t < 1.2;
    }
    if (t >= .58 && !X.state.abHit.impact) {
      X.state.abHit.impact = true;
      const p = X.world('impact'); p.y = 0;
      X.FX.wave(p, PAL.ready, 1.5, .7); X.FX.flash(p.clone().setY(.15), PAL.light, .3, .2);
      X.FX.sparks(p.clone().setY(.1), [PAL.frame, PAL.recess, PAL.steel], 18, 2.2);
      X.FX.sparks(p.clone().setY(.1), [PAL.ready, PAL.light], 10, 1.6);
      X.flash = 1;
    }
    return t < 1.5;
  },
  pose(P, X) {
    const st = X.state;
    let armRX = 0, foreRX = 0, lean = 0, crouch = 0;
    if (st.ab >= 0 && X.abKind === 'wreckingSpin') {
      const k = Math.min(1, st.ab * 6, Math.max(0, 1.2 - st.ab) * 5);
      P.arm.R[2] = (P.arm.R[2] ?? 0) - 1.3 * k; armRX += -.4 * k; lean = -.1 * k; crouch = .05 * k;
    } else if (st.ab >= 0) {
      const t = st.ab;
      if (t < .45) { const k = ease(t / .45); armRX += -2.1 * k; foreRX += .35 * k; lean = -.16 * k; crouch = .02 * k; }
      else if (t < .58) { const k = easeIn((t - .45) / .13); armRX += -2.1 + 2.55 * k; foreRX += .35 - .55 * k; lean = -.16 + .44 * k; crouch = .02 + .1 * k; }
      else { const k = ease(clamp((t - .7) / .8)); armRX += .45 * (1 - k); foreRX += -.2 * (1 - k); lean = .28 * (1 - k); crouch = .12 * (1 - k); }
    } else if (st.auto && st.module) {
      // normaler Hammerschlag: kurzes Ausholen und Zustoßen
      const t = st.atk;
      if (t < .14) { const k = ease(t / .14); armRX += -1.1 * k; foreRX += .2 * k; lean = -.06 * k; }
      else if (t < .2) { const k = easeIn((t - .14) / .06); armRX += -1.1 + 1.4 * k; foreRX += .2 - .35 * k; lean = -.06 + .16 * k; crouch = .04 * k; }
      else { const k = ease(clamp((t - .2) / .45)); armRX += .3 * (1 - k); foreRX += -.15 * (1 - k); lean = .1 * (1 - k); crouch = .04 * (1 - k); }
    }
    X.ramY = X.abKind !== 'wreckingSpin' && st.ab >= .45 && st.ab < 1.5 ? -.16 * (st.ab < .58 ? easeIn((st.ab - .45) / .13) : 1 - ease(clamp((st.ab - .7) / .8))) : 0;
    P.hipY -= crouch;
    P.torso[0] += lean;
    P.head[0] += -lean * .6; if (st.ab >= 0) P.head[1] = 0;
    P.leg.L[0] -= crouch * 2.2; P.leg.R[0] -= crouch * 2.2;
    P.leg.L[1] += crouch * 3.6; P.leg.R[1] += crouch * 3.6;
    P.leg.L[2] -= crouch * .28; P.leg.R[2] -= crouch * .28;
    P.arm.R[0] += armRX; P.fore.R += foreRX;
    P.fore.L += Math.sin(X.T * 1.3) * .03;
  },
  update(X, dt) {
    const S = X.Z.S, st = X.state;
    S.ram.obj.position.y = S.ram.base.p.y + (X.ramY ?? 0);
    // Greifer öffnet/schließt langsam
    const g = (Math.sin(X.T * .9) * .5 + .5) * .25;
    S['fingerL1'].obj.rotation.x = S['fingerL1'].base.r.x + g; S['fingerL-1'].obj.rotation.x = S['fingerL-1'].base.r.x - g;
    // Verhärtung: Platten fächern nach unten-vorn, Kinnschild hebt sich, LEDs
    const h = clamp(st.hard / 45);
    for (const k in S) if (k.startsWith('plate')) {
      const p = S[k], i = p.i, sd = p.sd;
      const open = -(.1 + i * .05), closed = -(.38 + i * .3);
      p.obj.rotation.set(h * (.22 + i * .08), sd * h * (.62 - i * .06), sd * (open + (closed - open) * h));
      p.obj.position.x = p.base.p.x + sd * h * (.05 + i * .03);
      p.obj.position.z = p.base.p.z + h * (.08 + i * .04);
      p.obj.position.y = p.base.p.y - i * .015 * (1 - h);
    }
    S.chin.obj.rotation.x = S.chin.base.r.x + 1.35 * (1 - h);
    const hn = Math.round(st.hard / 3);
    (X.Z.leds.hard || []).forEach((l, i) => l.mat.color.copy(i < hn ? PAL.f10 : LED_OFF).lerp(W, i < hn ? .15 : 0));
    // Abgas aus den Auspuffen
    X.puffT -= dt;
    if (X.puffT <= 0) {
      X.puffT = st.ab >= 0 ? .05 : .22;
      const sx = Math.random() < .5 ? 1 : -1;
      X.FX.puff(X.world('stack' + sx), V(rnd(-.05, .05), .45 + rnd(0, .2), -.15 - rnd(0, .1)).applyAxisAngle(V(0, 1, 0), X.Z.model.rotation.y), X.Z.frame.scale[0]);
    }
  },
};
