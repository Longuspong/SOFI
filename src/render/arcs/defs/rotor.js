// Rotor – Referenzmodell aus dem ARC-Designsystem (Seite „Rotor“) · Stilfassung 2, Look abgenommen.
// Nah am Designsystem gehalten; Stellen, die im Spiel der Simulation folgen, sind mit „Spiel:“ markiert.
import * as THREE from 'three';
import {
  PAL, LED_OFF, V, M, W, XZ, DETAIL, WEAPONS, block, prism, decal, stripes, sevenSeg, hexEmblem, cable, glow, bolt,
  lathe, ball, torus, slab, leafPts, leaf, sunEmblem, heatCol, clamp, ease, easeIn, easeOut, lerp, rnd,
  f10Leg, f10Arm, solLeg, solArm,
} from '../kit.js';

/* Waffenmodul „Schnellnagler“ (Rotor · Tempo) – Anbaupunkt: rechte Hand (Einhandmodul) */
WEAPONS.schnellnagler = {
  name: 'Schnellnagler', mountLabel: 'rechte Hand', aim: 'armR', speed: 150,
  build(ctx, m) {
    const { H, FR, RC, A, CH } = ctx, mt = m.handR;
    const g = ctx.seg('nailer', mt.seg, mt.p, mt.r), s = g.soup;
    s.add(block({ w: .05, h: .09, d: .05, col: RC, c: .008 }), M([0, -.05, -.02], [-.25, 0, 0]));
    s.add(block({ w: .07, h: .07, d: .22, tw: .9, col: H, c: .012 }), M([0, .03, .05]));
    s.add(block({ w: .05, h: .03, d: .12, col: A, c: .006 }), M([0, .075, .06]));
    s.add(block({ w: .04, h: .04, d: .08, tw: .7, col: FR, c: .008 }), M([0, .02, .2]));
    s.add(prism({ r: .012, h: .05, n: 6, col: CH }), M([0, .02, .25], XZ));
    // Trommelmagazin seitlich (dreht bei jedem Schuss weiter)
    const d = ctx.seg('drum', g, [-.06, .02, .03]);
    d.soup.add(prism({ r: .07, h: .045, n: 12, col: FR, c: .006, cap: A }), M([0, 0, 0], [0, 0, Math.PI / 2]));
    if (DETAIL) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; d.soup.add(prism({ r: .008, h: .05, n: 5, col: CH }), M([0, Math.cos(a) * .05, Math.sin(a) * .05], [0, 0, Math.PI / 2])); }
    for (let i = 0; i < ctx.def.pulse.max; i++) { const a = i / ctx.def.pulse.max * Math.PI * 2; ctx.led(d, 'pulse', [-.024, Math.cos(a) * .045, Math.sin(a) * .045], [.006, .018, .018], [a, 0, 0]); }
    if (DETAIL) { s.add(stripes(.14, .03, .018, A, PAL.ink), M([.0355, .03, .06], [0, Math.PI / 2, 0])); s.add(sevenSeg('6', .035, PAL.ink), M([.0355, .03, -.04], [0, Math.PI / 2, 0])); }
    ctx.anchor(g, 'muzzle', [0, .02, .28]);
  },
  fire(X, t) {
    const mz = X.world('muzzle');
    X.FX.flash(mz, PAL.light, .05, .06);
    X.FX.bolt(mz, X.hitPoint(t).add(V(rnd(-.05, .05), rnd(-.06, .06), 0)), { col: PAL.chrome, speed: 16, size: .018, len: 3, hit: p => { X.hit(t, PAL.light, .6); X.FX.sparks(p, [PAL.chrome, PAL.light], 3, .8); } });
    X.drumKick = 1;
  },
  update(X, dt) { const d = X.Z.S.drum; if (!d) return; X.drumKick = Math.max(0, (X.drumKick ?? 0) - dt * 10); d.obj.rotation.x -= dt * 2 + X.drumKick * dt * 18; },
};

/* Läuferbein: Oberschenkel nach vorn, Schienbein nach hinten, langer Mittelfuß, Zehenkralle */
function digiLeg(ctx, sd, o) {
  const { seg, anchor, H, FR, RC, A, F } = ctx, L = sd > 0 ? 'L' : 'R', w = o.w, lt = o.lt, ls = o.ls, lm = o.lm;
  const th = seg('thigh' + L, ctx.S.hips, [sd * o.x, -.04, 0], [-.6, 0, 0]);
  { const s = th.soup;
    s.add(block({ w, h: lt, d: w * 1.1, col: FR, c: .02 }), M([0, -lt * .5, 0]));
    s.add(block({ w: w * 1.3, h: lt * .8, d: w * .5, tw: .8, col: H, c: .02 }), M([0, -lt * .45, w * .62]));
    if (F.extra) s.add(block({ w: w * .25, h: lt * .6, d: w, col: A, c: .012 }), M([sd * w * .72, -lt * .45, 0]));
    s.add(prism({ r: w * .55, h: w * 1.3, n: 10, col: RC, c: .012 }), M([0, -lt, 0], [0, 0, Math.PI / 2]));
    if (DETAIL) s.add(stripes(w * .9, .035, .022, A, PAL.ink), M([0, -lt * .25, w * .875]));
  }
  anchor(th, 'kneeA' + L, [0, -lt * .35, -w * .6]);
  const sh = seg('shin' + L, th, [0, -lt, 0], [1.35, 0, 0]);
  { const s = sh.soup;
    s.add(block({ w: w * .85, h: ls, d: w * .8, tw: .8, col: FR, c: .02 }), M([0, -ls * .5, 0]));
    s.add(block({ w: w * 1.1, h: ls * .75, d: w * .45, tw: .7, col: H, c: .02 }), M([0, -ls * .42, -w * .5]));
    s.add(block({ w: w * .9, h: w * .5, d: w * .5, col: A, c: .012 }), M([0, -.02, -w * .55], [-.3, 0, 0]));
    if (DETAIL && o.num) s.add(sevenSeg(o.num, .05, PAL.ink), M([0, -ls * .42, -w * .73], [0, Math.PI, 0]));
    s.add(prism({ r: w * .42, h: w * 1.1, n: 8, col: RC, c: .01 }), M([0, -ls, 0], [0, 0, Math.PI / 2]));
  }
  anchor(sh, 'kneeB' + L, [0, -ls * .55, w * .45]);
  ctx.pistons.push({ a: 'kneeA' + L, b: 'kneeB' + L, r: w * .14, rr: w * .08, hl: lt * .3 });
  const ft = seg('foot' + L, sh, [0, -ls, 0], [-1.05, 0, 0]);
  { const s = ft.soup;
    s.add(block({ w: w * .7, h: lm, d: w * .6, col: FR, c: .015 }), M([0, -lm * .5, 0]));
    s.add(block({ w: w * .9, h: lm * .6, d: w * .3, col: H, c: .012 }), M([0, -lm * .45, w * .38]));
    // Zehen flach am Boden (Gesamtwinkel der Kette ≈ -0,3)
    for (const x of [-1, 0, 1]) s.add(block({ w: w * .38, h: .045, d: .17, td: .5, col: x ? FR : H, c: .01 }), M([x * w * .42, -lm - .02, .07], [.3, x * .25, 0]));
    s.add(block({ w: w * .4, h: .04, d: .09, td: .4, col: RC, c: .008 }), M([0, -lm - .01, -.06], [.3, 0, 0]));
  }
  anchor(ft, 'sole' + L, [0, -lm - .05, .02]);
}
/* ARC – Rotor (Factory 10 · Tempo · Support): schlanker Läufer, Schwungrad auf dem Rücken dreht im Takt */
export default {
  id: 'f10-rotor',
  name: 'Rotor', code: 'F10-06', faction: 'f10', type: 'Tempo', klass: 'Support', weapon: 'schnellnagler', v2: true, size: [.9, .92, .9],
  abilityName: 'Turbo',
  slim: { scale: { wheel: 1.6 } }, // Erkennungsteil Kampf (14.12.2026): Schwungrad
  pulse: { kind: 'attack', max: 6, start: 2 },
  targets: [{ kind: 'enemy', x: .4, z: 3.0 }, { kind: 'ally', x: -1.4, z: .9 }, { kind: 'ally', x: 1.3, z: 1.2 }],
  view: { at: [0, .8, .9], span: 4.4 }, stride: 1.2,
  note: 'Aura: +15 % Attackspeed für alle Verbündeten im Umkreis von 2,5 Feldern. Das Schwungrad dreht im Takt der Angriffe; Turbo gibt 4 s +25 % Attackspeed und +30 % Tempo.',
  states: [{ key: 'aura', type: 'toggle', label: 'Aura', value: true, parse: v => v === 'true', opts: [['true', 'Sichtbar'], ['false', 'Aus']], fmt: v => v ? '+15 % Attackspeed' : '' }],
  build(ctx) {
    const { seg, anchor, H, FR, RC, A, F } = ctx;
    const hips = seg('hips', null, [0, 1, 0]);
    { const s = hips.soup;
      s.add(block({ w: .32, h: .14, d: .22, tw: 1.05, col: FR, c: .022 }));
      s.add(block({ w: .18, h: .14, d: .04, tw: 1.3, col: H, c: .012 }), M([0, -.09, .13], [.2, 0, Math.PI]));
      for (const x of [-1, 1]) { s.add(prism({ r: .065, h: .07, n: 10, col: RC, c: .01 }), M([x * .17, -.03, 0], [0, 0, Math.PI / 2])); s.add(block({ w: .03, h: .16, d: .16, col: A, c: .008 }), M([x * .21, -.08, 0], [0, 0, x * .12])); }
    }
    for (const sd of [1, -1]) digiLeg(ctx, sd, { x: .17, w: .1, lt: .36, ls: .4, lm: .3, num: sd > 0 ? '06' : null });
    const torso = seg('torso', hips, [0, .07, 0], [.1, 0, 0]);
    { const s = torso.soup;
      s.add(prism({ r: .1, h: .14, n: 10, col: RC, c: .012 }), M([0, .06, 0]));
      if (DETAIL) for (let i = 0; i < 3; i++) s.add(prism({ r: .11, h: .016, n: 10, col: FR }), M([0, .02 + i * .04, 0]));
      s.add(block({ w: .28, h: .2, d: .2, tw: 1.25, col: FR, c: .022 }), M([0, .23, 0]));
      s.add(block({ w: .4, h: .26, d: .26, tw: 1.05, td: .92, col: H, c: .04 }), M([0, .44, 0]));
      s.add(block({ w: .26, h: .14, d: .035, tw: 1.15, col: H, c: .012 }), M([0, .45, .14], [-.1, 0, 0]));
      if (DETAIL) { s.add(hexEmblem(.04), M([.08, .48, .16], [-.1, 0, 0])); s.add(sevenSeg('06', .04, PAL.ink), M([-.08, .48, .16], [-.1, 0, 0])); s.add(stripes(.3, .03, .02, A, PAL.ink), M([0, .31, .127], [-.06, 0, 0])); }
      else s.add(hexEmblem(.04), M([.08, .48, .16], [-.1, 0, 0]));
      s.add(block({ w: .24, h: .05, d: .18, col: FR, c: .015 }), M([0, .6, 0]));
      s.add(prism({ r: .045, h: .1, n: 8, col: RC }), M([0, .63, .02]));
      for (const x of [-1, 1]) s.add(block({ w: .13, h: .05, d: .2, tw: .8, col: x > 0 ? A : H, c: .012 }), M([x * .25, .56, 0], [0, 0, -x * .3]));
      // Lager für das Schwungrad
      s.add(block({ w: .26, h: .3, d: .1, col: FR, c: .018 }), M([0, .46, -.17]));
      s.add(prism({ r: .06, h: .16, n: 10, col: RC, c: .006 }), M([0, .5, -.26], XZ));
      if (DETAIL) cable(s, [[.1, .52, -.18], [.18, .58, -.08], [.2, .54, .03]], .014, PAL.ink);
      if (F.fins) for (const x of [-1, 1]) s.add(block({ w: .018, h: .22, d: .14, oz: -.08, col: H, c: .006 }), M([x * .14, .3, -.2], [-.6, 0, x * .3]));
    }
    // Schwungrad (Typ-Aufbau): Kranz mit Speichen, Leuchtsegmente am Rand
    const wheel = seg('wheel', torso, [0, .5, -.34]);
    { const s = wheel.soup;
      s.add(prism({ r: .46, h: .06, n: 24, col: H, c: .008, cap: FR }), M([0, 0, 0], XZ));
      s.add(prism({ r: .37, h: .066, n: 24, col: RC }), M([0, 0, 0], XZ));
      s.add(prism({ r: .09, h: .1, n: 10, col: FR, c: .008, cap: A }), M([0, 0, 0], XZ));
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; s.add(block({ w: .06, h: .3, d: .04, col: FR, c: .008 }), M([Math.cos(a) * .22, Math.sin(a) * .22, 0], [0, 0, a - Math.PI / 2])); s.add(block({ w: .05, h: .05, d: .07, col: A, c: .008 }), M([Math.cos(a) * .37, Math.sin(a) * .37, 0], [0, 0, a - Math.PI / 2])); }
      if (DETAIL) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; s.add(decal([[[[-.03, .39], [.03, .39], [.03, .45], [-.03, .45]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]), i % 2 ? A : PAL.ink]], .0305)); }
    }
    for (let i = 0; i < 6; i++) { const a = (i + .5) / 6 * Math.PI * 2; ctx.glow(wheel, 'rim', block({ w: .09, h: .03, d: .012, col: ctx.Wt, c: 0, lines: false }), M([Math.cos(a) * .415, Math.sin(a) * .415, -.036], [0, 0, a - Math.PI / 2])); }
    const head = seg('head', torso, [0, .64, .03]);
    { const s = head.soup;
      s.add(block({ w: .17, h: .15, d: .22, tw: .8, td: .75, oz: -.03, col: H, c: .02 }), M([0, .07, 0]));
      s.add(block({ w: .15, h: .045, d: .03, col: RC, c: .006 }), M([0, .07, .11]));
      s.add(glow(block({ w: .12, h: .014, d: .01, col: PAL.light, c: .002, lines: false })), M([0, .07, .126]));
      s.add(block({ w: .03, h: .04, d: .26, td: .4, oz: -.05, col: A, c: .008 }), M([0, .15, -.04]));
    }
    for (const sd of [1, -1]) f10Arm(ctx, sd, { pos: [.27, .5, 0], w: .09, la: .3, lf: .3, rz: .1 });
    ctx.mount(ctx.S.handR, 'handR', [0, -.07, .015], [Math.PI / 2, 0, 0], { plate: false });
    ctx.idleHandY = .7;
  },
  scene(X) {
    X.aura = X.make(s => { for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = a0 + Math.PI / 24; s.add(decal([[[[Math.cos(a0) * 2.42, Math.sin(a0) * 2.42], [Math.cos(a1) * 2.42, Math.sin(a1) * 2.42], [Math.cos(a1) * 2.5, Math.sin(a1) * 2.5], [Math.cos(a0) * 2.5, Math.sin(a0) * 2.5]], W]], 0), M([0, .01, 0], [-Math.PI / 2, 0, 0])); } }, { glow: true, col: PAL.boost, range: true }); // Spiel: Reichweite in Feldern, skaliert nicht mit
  },
  ability(X, t) {
    X.speed = 1.25;
    if (!X.state.abHit.go) { X.state.abHit.go = true; X.FX.wave(X.self(), PAL.boost, 3, .8); X.flash = .15; X.targets.filter(t => t.kind === 'ally').forEach(a => X.hit(a, PAL.boost, 1)); }
    if (Math.random() < X.dt * 20) X.targets.filter(t => t.kind === 'ally').forEach(a => X.FX.motes(a.g.position.clone().add(V(0, .4, 0)), PAL.boost, 1, .25, 1.2));
    return t < 4;
  },
  pose(P, X) { if (P.aimK) { P.torso[1] -= .2; P.arm.L[0] -= .2; P.fore.L -= .5; } if (X.state.ab >= 0) P.torso[0] += .06; },
  update(X, dt) {
    const st = X.state, turbo = st.ab >= 0, w = X.Z.S.wheel;
    // dreht im Takt: Schub bei jedem Angriff, im Turbo dauerhaft schnell
    X.wv = lerp(X.wv ?? 2, (st.auto ? 7 : 2) * (st.aura ? 1.15 : 1) * (turbo ? 3 : 1), 1 - Math.exp(-dt * 3));
    w.obj.rotation.z -= dt * (X.wv + (st.atk < .1 ? 6 : 0));
    (X.Z.leds.rim || []).forEach((l, i) => l.mat.color.copy(turbo ? PAL.boost : st.aura ? PAL.boost.clone().lerp(LED_OFF, .45) : LED_OFF).lerp(W, turbo ? (Math.sin(X.T * 14 + i) * .5 + .5) * .35 : 0));
    X.aura.visible = st.aura && st.module; X.aura.scale.setScalar(1 + (turbo ? .2 * clamp(X.abT * 3) : 0)); X.aura.rotation.y += dt * (turbo ? .8 : .15);
    X.aura.userData.mat.color.copy(PAL.boost).lerp(PAL.ground, turbo ? 0 : .35);
  },
};
