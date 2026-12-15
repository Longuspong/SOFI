// Drohnen wilder Rudel – eigene Modelle (14.12.2026, Nutzer: „nicht ARC-Replikate, eigene Optik“).
// Drohnen sind keine Läufer mit Armen wie ARCs, sondern Geräte: Krabbler, Schwebekörper, Kettenfahrzeug,
// Käfer, Samenkapsel, Panzertier, Pollenknolle. Gebaut für die schlanke Kampfstufe: wenige, große Teile
// (≥ 0,09 Feld), klare Silhouette, Fraktionsfarbe (Akzent) als größte Fläche nach der Hülle.
//   Factory 10: kantige Blöcke, Rotoren, Ketten, Sägeblatt, Schweißarm – „zusammengebastelt“.
//   Solaris:    Drehkörper und Blätter – Käfer, Samenkapsel, Borkenpanzer, Blütenknolle.
// Bauart (kind) = Rolle in der Simulation: melee, ranged, guard, repair (src/data/drones.ts).
import { PAL, LED_OFF, V, M, W, XZ, WEAPONS, block, prism, lathe, ball, torus, slab, leaf, clamp, rnd } from '../kit.js';

const PULSE = { kind: 'time', max: 4, start: 0 };
const TAU = Math.PI * 2;

/* ---------- Waffenmodule (nur Wirkung; die Teile baut der Körper) ---------- */
function boltWeapon(id, name, col, root) {
  WEAPONS[id] = {
    name, mountLabel: 'Rumpf', aim: root ? 'shoulder' : 'none', root, speed: 60,
    build() { },
    fire(X, t) {
      const mz = X.world('muzzle'), hp = X.hitPoint(t), c = col();
      X.FX.flash(mz, c, .08, .1);
      X.FX.bolt(mz, hp, { col: c, speed: 12, size: .035, len: 1.4, hit: p => { X.hit(t, c, .6); X.FX.sparks(p, [c, PAL.light], 5, 1); } });
    },
  };
}
function meleeWeapon(id, name, col) {
  WEAPONS[id] = {
    name, mountLabel: 'Rumpf', aim: 'none', speed: 60,
    build() { },
    fire(X, t) {
      X.lunge = 0;
      const hp = X.hitPoint(t), c = col();
      X.FX.sparks(hp, [c, PAL.light, PAL.f10], 7, 1.2);
      X.FX.flash(hp, c, .08, .1);
      X.hit(t, c, .7);
    },
  };
}
boltWeapon('drone-f10-ranged', 'Bastelflinte', () => PAL.f10, 'gun');
boltWeapon('drone-sol-ranged', 'Bastelflinte', () => PAL.sol, 'pod');
boltWeapon('drone-f10-repair', 'Schweißdüse', () => PAL.repair, 'torch');
boltWeapon('drone-sol-repair', 'Schildflicker', () => PAL.shield, null);
meleeWeapon('drone-f10-melee', 'Schrottklinge', () => PAL.fire);
meleeWeapon('drone-sol-melee', 'Schrottklinge', () => PAL.sol);
meleeWeapon('drone-f10-guard', 'Schrottklinge', () => PAL.f10);
meleeWeapon('drone-sol-guard', 'Schrottklinge', () => PAL.sol);

/* ---------- gemeinsame Abläufe ---------- */
const self = X => X.self().add(V(0, .4, 0));
/** Fähigkeit nach Rolle: schwerer Treffer, Betäubung, Eigenschild, Reparatur. */
function abilityFor(kind, sol) {
  return (X, t) => {
    const st = X.state, tg = X.target();
    if (!st.abHit.go) {
      st.abHit.go = true; X.flash = .35;
      if (kind === 'melee' || kind === 'ranged') {
        if (tg) { const hp = X.hitPoint(tg), c = kind === 'melee' ? PAL.fire : sol ? PAL.sol : PAL.f10;
          if (kind === 'ranged') X.FX.bolt(X.world('muzzle'), hp, { col: c, speed: 10, size: .07, len: 2, hit: p => { X.hit(tg, c, 1); X.FX.sparks(p, [c, PAL.light], 12, 1.6); X.FX.flash(p, PAL.light, .18, .2); } });
          else { X.lunge = 0; X.FX.sparks(hp, [c, PAL.light], 14, 1.8); X.FX.flash(hp, PAL.light, .18, .2); X.hit(tg, c, 1); } }
      } else if (kind === 'guard') {
        if (sol) X.FX.shell(self(X), .55, PAL.shield, .9);
        else if (tg) { const hp = X.hitPoint(tg); X.lunge = 0; X.FX.wave(hp, PAL.electro, .8, .5); X.FX.zap(self(X), hp, PAL.electro, 4, .3, .12, 6); X.hit(tg, PAL.electro, 1); }
      } else {
        const c = sol ? PAL.shield : PAL.repair;
        X.FX.wave(X.self(), c, sol ? 1 : 2.5, .7); X.FX.sparks(self(X), [c, PAL.light], 10, 1);
      }
    }
    return t < .5;
  };
}
/** Pulsleuchten-Kranz (4 Stück) auf einem Segment. */
function pulseRing(ctx, s, y, r, rot = [0, 0, 0]) {
  for (let i = 0; i < PULSE.max; i++) {
    const a = (i + .5) / PULSE.max * TAU;
    ctx.led(s, 'pulse', [Math.sin(a) * r, y, Math.cos(a) * r], [.05, .05, .05], rot);
  }
}
/** Schweben: sanftes Auf und Ab. */
const hover = (h, amp = .03, f = 2.6) => (P, X) => { P.hipY += Math.sin(X.T * f + h) * amp; };
/** Ausfall beim Nahangriff: Körper kurz nach vorn. */
function lungePose(P, X, k = .14) {
  if (X.lunge == null) return;
  X.lunge += X.dt;
  const u = X.lunge / .3;
  if (u > 1) { X.lunge = null; X.Z.S.hips.obj.position.z = 0; return; }
  P.hip[0] += Math.sin(u * Math.PI) * .25;
  X.Z.S.hips.obj.position.z = Math.sin(u * Math.PI) * k;
}
/** Beinchen bei Bewegung schwingen (Krabbler, Käfer, Panzertier). */
function legWiggle(X, names, amp = .45) {
  const S = X.Z.S, w = X.state.walk ? 1 : 0;
  names.forEach((n, i) => { const s = S[n]; if (!s) return; s.obj.rotation.x = s.base.r.x + Math.sin(X.T * 14 + (i % 2) * Math.PI) * amp * w; });
}
const base = (kind, faction, extra) => ({
  id: `drone-${faction}-${kind}`, faction: faction === 'f10' ? 'f10' : 'sol', type: 'Drohne', klass: kind, weapon: `drone-${faction}-${kind}`, v2: true,
  pulse: PULSE, abilityName: 'Drohnenschlag', drone: true,
  targets: [{ kind: 'enemy', x: 0, z: 1.6 }], view: { at: [0, .35, .6], span: 3 }, ring: .72,
  ability: abilityFor(kind, faction === 'sol'),
  ...extra,
});

/* ================= Factory 10 ================= */

/** Nahkampf: Sägekrabbler – flacher Kasten auf vier Krabbenbeinen, vorn ein großes Kreissägeblatt. */
const f10Melee = base('melee', 'f10', {
  name: 'Nahkampf-Drohne', note: 'Sägekrabbler: Kasten auf vier Beinen, Kreissäge vorn.',
  build(ctx) {
    const { seg, H, FR, RC, A, CH } = ctx;
    const hips = seg('hips', null, [0, .3, 0]);
    hips.soup.add(block({ w: .5, h: .2, d: .56, col: H, c: .03, tw: .85, td: .9 }));
    hips.soup.add(block({ w: .42, h: .08, d: .46, col: A, c: .02 }), M([0, .13, -.02]));
    hips.soup.add(block({ w: .26, h: .14, d: .16, col: FR, c: .02 }), M([0, .12, .24]));
    ctx.glow(hips, 'eye', block({ w: .16, h: .05, d: .04, col: ctx.Wt, c: .005, lines: false }), M([0, .14, .33]));
    pulseRing(ctx, hips, .175, .14);
    for (const [x, z, n] of [[-1, 1, 'legFL'], [1, 1, 'legFR'], [-1, -1, 'legBL'], [1, -1, 'legBR']]) {
      const l = seg(n, hips, [x * .24, 0, z * .18], [0, 0, -x * .5]);
      l.soup.add(block({ w: .26, h: .09, d: .1, col: FR, c: .02 }), M([x * .12, 0, 0]));
      const sh = seg(n + 's', l, [x * .24, 0, 0], [0, 0, x * 1.4]);
      sh.soup.add(block({ w: .1, h: .3, d: .1, col: RC, c: .02, tw: .5, td: .5 }), M([0, -.14, 0]));
    }
    // Sägearm mit Blatt (dreht)
    const arm = seg('arm', hips, [0, .04, .28]);
    arm.soup.add(block({ w: .12, h: .1, d: .22, col: FR, c: .02 }), M([0, 0, .1]));
    const saw = seg('saw', arm, [0, 0, .28]);
    saw.soup.add(prism({ r: .2, h: .035, n: 10, col: CH }), M([0, 0, 0], [0, 0, Math.PI / 2]));
    saw.soup.add(prism({ r: .1, h: .05, n: 8, col: A }), M([0, 0, 0], [0, 0, Math.PI / 2]));
    ctx.anchor(saw, 'muzzle', [0, 0, 0]);
  },
  pose(P, X) { lungePose(P, X); },
  update(X, dt) {
    const s = X.Z.S.saw; s.obj.rotation.x += dt * (X.state.auto ? 22 : 4);
    legWiggle(X, ['legFL', 'legBR', 'legFR', 'legBL']);
    (X.Z.leds.eye || []).forEach(l => l.mat.color.copy(PAL.fire).lerp(W, .3 * Math.abs(Math.sin(X.T * 3))));
  },
});

/** Fernkampf: Rotorschütze – schwebende Scheibe unter einem großen Rotorring, darunter ein Lauf auf Kardan. */
const f10Ranged = base('ranged', 'f10', {
  name: 'Fernkampf-Drohne', note: 'Rotorschütze: Schwebescheibe mit Rotorring, Lauf darunter.',
  build(ctx) {
    const { seg, H, FR, RC, A, CH } = ctx;
    const hips = seg('hips', null, [0, .62, 0]);
    hips.soup.add(lathe({ prof: [[0, -.18], [.24, -.16], [.33, -.04], [.32, .08], [.18, .16], [0, .17]], n: 10, col: H, cols: [FR, H, H, A, A, A] }));
    hips.soup.add(torus(.36, .48, .11, FR, { n: 12 }), M([0, .06, 0]));
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; hips.soup.add(block({ w: .16, h: .09, d: .2, col: RC, c: .015 }), M([Math.sin(a) * .34, .06, Math.cos(a) * .34], [0, a, 0])); }
    const rot = seg('rotor', hips, [0, .14, 0]);
    rot.soup.add(block({ w: .82, h: .05, d: .17, col: CH, c: .015 }));
    rot.soup.add(block({ w: .17, h: .05, d: .82, col: CH, c: .015 }));
    rot.soup.add(prism({ r: .08, h: .08, n: 8, col: A }), M([0, .02, 0]));
    pulseRing(ctx, hips, .02, .33);
    const gun = seg('gun', hips, [0, -.2, .04]);
    gun.soup.add(block({ w: .26, h: .2, d: .28, col: FR, c: .03 }));
    gun.soup.add(prism({ r: .07, h: .3, n: 6, col: RC }), M([0, 0, .22], XZ));
    gun.soup.add(prism({ r: .095, h: .12, n: 6, col: A }), M([0, 0, .34], XZ));
    ctx.glow(gun, 'eye', ball(.06, ctx.Wt, 6), M([0, .1, .12]));
    ctx.anchor(gun, 'muzzle', [0, 0, .42]);
  },
  pose: hover(0),
  update(X, dt) {
    X.Z.S.rotor.obj.rotation.y += dt * 30;
    (X.Z.leds.eye || []).forEach(l => l.mat.color.copy(PAL.f10));
  },
});

/** Schützer: Rammbock – Kettenfahrzeug mit großem Rammschild in Fraktionsfarbe. */
const f10Guard = base('guard', 'f10', {
  name: 'Schützer-Drohne', note: 'Rammbock: Kettenfahrzeug mit großem Rammschild vorn.',
  build(ctx) {
    const { seg, H, FR, RC, A } = ctx;
    const hips = seg('hips', null, [0, .18, 0]);
    for (const x of [-1, 1]) {
      hips.soup.add(block({ w: .16, h: .24, d: .7, col: RC, c: .06 }), M([x * .27, 0, 0]));
      for (const z of [-.24, 0, .24]) hips.soup.add(prism({ r: .1, h: .17, n: 6, col: FR }), M([x * .27, -.02, z], [0, 0, Math.PI / 2]));
    }
    const body = seg('torso', hips, [0, .2, -.04]);
    body.soup.add(block({ w: .44, h: .3, d: .5, col: H, c: .03, tw: .85, td: .85 }));
    body.soup.add(block({ w: .22, h: .14, d: .2, col: FR, c: .02 }), M([0, .2, -.08]));
    ctx.glow(body, 'eye', block({ w: .14, h: .045, d: .04, col: ctx.Wt, c: .005, lines: false }), M([0, .22, .03]));
    pulseRing(ctx, body, .16, .17);
    // Rammschild: groß, leicht gewölbt, Fraktionsfarbe mit Rahmen
    const ram = seg('ram', body, [0, -.02, .34], [-.12, 0, 0]);
    ram.soup.add(block({ w: .76, h: .46, d: .07, col: FR, c: .03, tw: .8 }));
    ram.soup.add(block({ w: .62, h: .34, d: .05, col: A, c: .02, tw: .82 }), M([0, 0, .04]));
    ram.soup.add(block({ w: .14, h: .14, d: .05, col: RC, c: .02 }), M([0, 0, .08], [0, 0, Math.PI / 4]));
    ctx.anchor(ram, 'muzzle', [0, 0, .12]);
  },
  pose(P, X) { lungePose(P, X, .2); },
  update(X) { (X.Z.leds.eye || []).forEach(l => l.mat.color.copy(PAL.f10)); },
});

/** Reparatur: Schweißhelfer – Kugelrumpf mit zwei Seitenrotoren, vorn ein Schweißarm mit Leuchtspitze. */
const f10Repair = base('repair', 'f10', {
  name: 'Reparatur-Drohne', note: 'Schweißhelfer: Kugelrumpf, zwei Seitenrotoren, Schweißarm.',
  build(ctx) {
    const { seg, H, FR, RC, A, CH } = ctx;
    const hips = seg('hips', null, [0, .6, 0]);
    hips.soup.add(ball(.29, H, 10), M([0, 0, 0], [0, 0, 0], [1.05, .9, 1]));
    hips.soup.add(torus(.27, .32, .12, A, { n: 12 }), M([0, .02, 0]));
    pulseRing(ctx, hips, .1, .29);
    for (const x of [-1, 1]) {
      hips.soup.add(block({ w: .3, h: .11, d: .14, col: FR, c: .02 }), M([x * .36, .06, 0]));
      hips.soup.add(torus(.13, .2, .1, RC, { n: 10 }), M([x * .52, .08, 0]));
      const r = seg('rotor' + (x < 0 ? 'L' : 'R'), hips, [x * .52, .15, 0]);
      r.soup.add(block({ w: .34, h: .04, d: .1, col: CH, c: .01 }));
    }
    // Schweißkreuz (Reparatur-Zeichen) oben
    hips.soup.add(block({ w: .2, h: .07, d: .07, col: PAL.repair, c: .015 }), M([0, .27, 0]));
    hips.soup.add(block({ w: .07, h: .07, d: .2, col: PAL.repair, c: .015 }), M([0, .27, 0]));
    const torch = seg('torch', hips, [0, -.1, .2]);
    torch.soup.add(block({ w: .16, h: .15, d: .24, col: FR, c: .03 }), M([0, 0, .1]));
    torch.soup.add(prism({ r: .06, r2: .09, h: .14, n: 6, col: RC }), M([0, 0, .27], XZ));
    ctx.glow(torch, 'tip', ball(.055, ctx.Wt, 6), M([0, 0, .36]));
    ctx.anchor(torch, 'muzzle', [0, 0, .39]);
  },
  pose: hover(1.3, .035, 2.2),
  update(X, dt) {
    X.Z.S.rotorL.obj.rotation.y += dt * 28; X.Z.S.rotorR.obj.rotation.y -= dt * 28;
    (X.Z.leds.tip || []).forEach(l => l.mat.color.copy(PAL.repair).lerp(W, .5 * Math.abs(Math.sin(X.T * 12))));
  },
});

/* ================= Solaris ================= */

/** Nahkampf: Dornkäfer – gewölbter Panzer mit Mittelnaht, vorn ein langes Dornhorn, sechs kurze Beinchen. */
const solMelee = base('melee', 'sol', {
  name: 'Nahkampf-Drohne', note: 'Dornkäfer: gewölbter Panzer, langes Dornhorn.',
  build(ctx) {
    const { seg, H, FR, RC, A, AD } = ctx;
    const hips = seg('hips', null, [0, .26, 0]);
    hips.soup.add(lathe({ prof: [[0, -.1], [.22, -.08], [.28, 0], [.24, .12], [.14, .2], [0, .23]], n: 12, col: A, cols: [RC, A, A, A, AD, AD], sz: 1.35 }));
    hips.soup.add(block({ w: .05, h: .05, d: .66, col: FR, c: .01 }), M([0, .2, 0], [.0, 0, 0]));
    pulseRing(ctx, hips, .1, .26);
    const head = seg('head', hips, [0, .02, .36]);
    head.soup.add(lathe({ prof: [[0, -.08], [.12, -.05], [.13, .03], [.08, .09], [0, .1]], n: 10, col: H }), M([0, 0, 0]));
    head.soup.add(lathe({ prof: [[.09, 0], [.05, .25], [0, .44]], n: 6, col: PAL.light, cols: [H, PAL.light, PAL.light] }), M([0, .06, .04], [1.35, 0, 0]));
    ctx.glow(head, 'eye', ball(.035, ctx.Wt, 6), M([-.07, .03, .1]));
    ctx.glow(head, 'eye', ball(.035, ctx.Wt, 6), M([.07, .03, .1]));
    ctx.anchor(head, 'muzzle', [0, .2, .4]);
    const legs = [];
    for (const z of [-.2, 0, .2]) for (const x of [-1, 1]) {
      const n = `leg${legs.length}`; legs.push(n);
      const l = seg(n, hips, [x * .24, -.06, z], [0, 0, -x * .6]);
      l.soup.add(block({ w: .2, h: .06, d: .06, col: FR, c: .015, tw: .6 }), M([x * .1, -.02, 0]));
    }
  },
  pose(P, X) { lungePose(P, X, .18); },
  update(X) {
    legWiggle(X, ['leg0', 'leg1', 'leg2', 'leg3', 'leg4', 'leg5'], .5);
    (X.Z.leds.eye || []).forEach(l => l.mat.color.copy(PAL.light));
  },
});

/** Fernkampf: Samenkapsel – schwebende Kapsel mit drei Blattflügeln, die Spitze ist der Lauf. Die ganze Kapsel zielt. */
const solRanged = base('ranged', 'sol', {
  name: 'Fernkampf-Drohne', note: 'Samenkapsel: schwebende Kapsel mit drei Blattflügeln, zielt mit der Spitze.',
  build(ctx) {
    const { seg, H, FR, RC, A, AD } = ctx;
    const hips = seg('hips', null, [0, .62, 0]);
    ctx.glow(hips, 'float', torus(.14, .21, .03, ctx.Wt, { n: 10 }), M([0, -.5, 0]));
    const pod = seg('pod', hips, [0, 0, 0]);
    pod.soup.add(lathe({ prof: [[0, -.28], [.17, -.22], [.25, -.05], [.23, .12], [.13, .27], [0, .34]], n: 10, col: H, cols: [FR, H, H, A, A, AD] }), M([0, 0, 0], XZ));
    pod.soup.add(torus(.22, .27, .07, FR, { n: 10 }), M([0, 0, .02], XZ));
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * TAU + Math.PI / 2;
      pod.soup.add(leaf(.4, .28, .04, i ? A : AD, { rib: false }), M([Math.cos(a) * .17, Math.sin(a) * .17, -.12], [0, 0, a - Math.PI / 2]).multiply(M([0, 0, 0], [-1.8, 0, 0])));
    }
    for (let i = 0; i < PULSE.max; i++) { const a = (i + .5) / PULSE.max * TAU; ctx.led(pod, 'pulse', [Math.cos(a) * .24, Math.sin(a) * .24, .07], [.06, .06, .06]); }
    ctx.glow(pod, 'tip', ball(.07, ctx.Wt, 6), M([0, 0, .34]));
    ctx.anchor(pod, 'muzzle', [0, 0, .4]);
  },
  pose: hover(.7, .04, 2),
  update(X) {
    (X.Z.leds.tip || []).forEach(l => l.mat.color.copy(PAL.sol).lerp(W, .3));
    (X.Z.leds.float || []).forEach(l => l.mat.color.copy(PAL.sol).lerp(W, .4 + .3 * Math.sin(X.T * 3)));
  },
});

/** Schützer: Borkenpanzer – Panzertier mit gewölbtem Schalenpanzer aus Borkenringen, kurzer Kopf, Stummelbeine. */
const solGuard = base('guard', 'sol', {
  name: 'Schützer-Drohne', note: 'Borkenpanzer: Panzertier mit Borkenringen.',
  build(ctx) {
    const { seg, H, FR, RC, A, AD } = ctx;
    const hips = seg('hips', null, [0, .2, 0]);
    // Schale aus vier Bändern (abwechselnd Borke und Fraktionsgrün), vorn und hinten tiefer
    const bands = 4;
    for (let i = 0; i < bands; i++) {
      const z = (i - (bands - 1) / 2) * .17, r = .34 - Math.abs(i - (bands - 1) / 2) * .04;
      hips.soup.add(lathe({ prof: [[r, 0], [r * .96, .2], [r * .6, .36], [0, .42]], n: 12, col: i % 2 ? A : H, cols: [FR, i % 2 ? A : H, i % 2 ? AD : H, i % 2 ? AD : H], sx: 1, sz: .3 }), M([0, -.02, z]));
    }
    pulseRing(ctx, hips, .36, .1);
    const head = seg('head', hips, [0, .02, .36]);
    head.soup.add(lathe({ prof: [[0, -.1], [.1, -.06], [.12, .04], [.07, .1], [0, .11]], n: 8, col: FR }), M([0, 0, .02], XZ));
    ctx.glow(head, 'eye', ball(.03, ctx.Wt, 6), M([-.06, .05, .08]));
    ctx.glow(head, 'eye', ball(.03, ctx.Wt, 6), M([.06, .05, .08]));
    ctx.anchor(head, 'muzzle', [0, 0, .16]);
    for (const [x, z, n] of [[-1, 1, 'legFL'], [1, 1, 'legFR'], [-1, -1, 'legBL'], [1, -1, 'legBR']]) {
      const l = seg(n, hips, [x * .22, -.04, z * .2]);
      l.soup.add(prism({ r: .07, r2: .06, h: .16, n: 6, col: RC }), M([0, -.08, 0]));
    }
  },
  pose(P, X) { lungePose(P, X, .14); },
  update(X) {
    legWiggle(X, ['legFL', 'legBR', 'legFR', 'legBL'], .35);
    (X.Z.leds.eye || []).forEach(l => l.mat.color.copy(PAL.light));
  },
});

/** Reparatur: Pollenknolle – schwebende Blütenknolle mit Blattkragen, oben eine leuchtende Pollenkugel. */
const solRepair = base('repair', 'sol', {
  name: 'Reparatur-Drohne', note: 'Pollenknolle: Blütenknolle mit Blattkragen und leuchtender Pollenkugel.',
  build(ctx) {
    const { seg, H, FR, RC, A, AD } = ctx;
    const hips = seg('hips', null, [0, .52, 0]);
    hips.soup.add(lathe({ prof: [[0, -.26], [.13, -.23], [.25, -.1], [.28, .03], [.21, .14], [.14, .18]], n: 10, col: H, cols: [FR, H, H, H, A, A] }));
    hips.soup.add(torus(.24, .29, .07, FR, { n: 10 }), M([0, -.04, 0]));
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; hips.soup.add(leaf(.3, .22, .035, i % 2 ? A : AD, { rib: false }), M([Math.sin(a) * .19, .08, Math.cos(a) * .19], [0, a, 0]).multiply(M([0, 0, 0], [-.6, 0, 0]))); }
    pulseRing(ctx, hips, -.06, .27);
    for (const x of [-1, 1]) hips.soup.add(block({ w: .06, h: .2, d: .06, col: FR, c: .01 }), M([x * .07, .26, 0], [0, 0, -x * .3]));
    const top = seg('pollen', hips, [0, .34, 0]);
    ctx.glow(top, 'pollen', ball(.15, ctx.Wt, 8));
    ctx.anchor(top, 'muzzle', [0, 0, .08]);
  },
  pose: hover(2.1, .03, 2.4),
  update(X) {
    const k = .5 + .5 * Math.sin(X.T * 4);
    (X.Z.leds.pollen || []).forEach(l => l.mat.color.copy(PAL.shield).lerp(W, .2 + .3 * k));
    if (Math.random() < X.dt * 2) X.FX.motes?.(X.world('muzzle'), PAL.shield, 1, .15, .4);
  },
});

export default [f10Melee, solMelee, f10Ranged, solRanged, f10Guard, solGuard, f10Repair, solRepair];
