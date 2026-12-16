// Trombus (Factory 10 · Sustainer · Support) – Modell „Schildwagen“ (Vorschlag Runde 9 vom 14.12.2026, vom Nutzer
// am 15.12.2026 ins Spiel übernommen; ersetzt den Läufer mit Rückentank): Kettenfahrzeug ohne Oberkörper, vorn ein
// kleiner Photonen-Turm (zielt), hinten auf hohem Mast die große gelbe Projektorschale, von der die Schilde springen.
import { PAL, LED_OFF, V, M, XZ, DETAIL, WEAPONS, block, prism, stripes, sevenSeg, hexEmblem, ball, torus, clamp } from '../kit.js';

/* Waffenmodul „Photonenpistole“ (Energie): im Turm verbaut; Teile baut der Körper, der Turm zielt. */
WEAPONS.photonenpistole = {
  name: 'Photonenpistole', mountLabel: 'Turm', aim: 'shoulder', root: 'gunT', speed: 60,
  build() { },
  fire(X, t) {
    const mz = X.world('muzzle'), hp = X.hitPoint(t);
    X.FX.flash(mz, PAL.shield, .09, .1);
    X.FX.bolt(mz, hp, { col: PAL.shield, speed: 14, size: .05, len: 1.4, hit: p => { X.hit(t, PAL.shield, .8); X.FX.sparks(p, [PAL.shield, PAL.light], 7, 1.1); } });
    X.kick = 1;
  },
};

export default {
  id: 'f10-trombus',
  name: 'Trombus', code: 'F10-02', faction: 'f10', type: 'Sustainer', klass: 'Support', weapon: 'photonenpistole', v2: true, size: [1, 1, 1],
  abilityName: 'Abdichten',
  slim: { scale: { dish: 1.15 } }, // Erkennungsteil Kampf: große gelbe Projektorschale auf dem Mast
  pulse: { kind: 'time', max: 10, start: 4 },
  targets: [{ kind: 'enemy', x: .5, z: 3.0 }, { kind: 'ally', x: -1.1, z: 1.7 }],
  view: { at: [-.2, .7, .9], span: 4.0 },
  note: 'Alle 5 s springt von der Projektorschale dem Frontliner mit dem geringsten Schild 70 Schildgabe (Strahl + Hülle). Abdichten: 180 Schildgabe und 4 s Shieldgate.',
  live: true,
  states: [{ key: 'tank', label: 'Schildgabe in', type: 'info', fmt: (v, X) => `${Math.max(0, 5 - (X.tank ?? 0)).toFixed(1)} s` }],
  build(ctx) {
    const { seg, H, FR, RC, A } = ctx;
    const hips = seg('hips', null, [0, .2, 0]);
    // Wanne auf zwei Ketten
    { const s = hips.soup;
      for (const sd of [-1, 1]) {
        s.add(block({ w: .16, h: .24, d: .78, tw: 1, td: .85, col: RC, c: .03 }), M([sd * .26, -.06, 0]));
        s.add(block({ w: .18, h: .05, d: .7, col: FR, c: .008 }), M([sd * .26, .08, 0]));
        for (const z of [-.26, 0, .26]) s.add(prism({ r: .08, h: .18, n: 8, col: FR }), M([sd * .26, -.08, z], [0, 0, Math.PI / 2]));
      }
      s.add(block({ w: .44, h: .2, d: .66, tw: .92, td: .9, col: H, c: .035 }), M([0, .12, 0]));
      s.add(block({ w: .46, h: .06, d: .2, col: A, c: .008 }), M([0, .12, .26]));
      s.add(stripes(.42, .05, .03, A, PAL.ink), M([0, .12, .361]));
      if (DETAIL) { s.add(hexEmblem(.05), M([.12, .23, .1], [-Math.PI / 2, 0, 0])); s.add(sevenSeg('02', .05, PAL.ink), M([-.12, .23, .1], [-Math.PI / 2, 0, 0])); }
      // liegender Tank hinten (Schildvorrat)
      s.add(prism({ r: .13, h: .4, n: 10, col: FR, c: .01 }), M([0, .3, -.2], [0, 0, Math.PI / 2]));
    }
    // Manometer: drei Segmente zählen die 5 s bis zur nächsten Schildgabe
    for (let i = 0; i < 3; i++) ctx.led(hips, 'tank', [-.12 + i * .12, .43, -.2], [.06, .02, .06]);
    // Photonen-Turm vorn (zielt)
    const gun = seg('gunT', hips, [0, .26, .16]);
    { const s = gun.soup;
      s.add(prism({ r: .1, h: .06, n: 8, col: FR }), M([0, -.02, 0]));
      s.add(block({ w: .14, h: .1, d: .18, col: H, c: .012 }), M([0, .04, .02]));
      s.add(prism({ r: .03, h: .16, n: 6, col: RC }), M([0, .04, .16], XZ));
    }
    ctx.glow(gun, 'photon', prism({ r: .025, h: .01, n: 6, col: ctx.Wt }), M([0, .04, .245], XZ));
    for (let i = 0; i < 5; i++) ctx.led(gun, 'pulse', [-.071, .07, -.05 + i * .025], [.006, .018, .016]);
    for (let i = 5; i < ctx.def.pulse.max; i++) ctx.led(gun, 'pulse', [.071, .07, -.05 + (i - 5) * .025], [.006, .018, .016]);
    ctx.anchor(gun, 'muzzle', [0, .04, .25]);
    // Mast und Projektorschale hinten
    const mast = seg('torso', hips, [0, .3, -.2]);
    mast.soup.add(prism({ r: .05, h: .6, n: 6, col: FR }), M([0, .3, 0]));
    mast.soup.add(block({ w: .12, h: .08, d: .12, col: A, c: .008 }), M([0, .3, 0]));
    const dish = seg('dish', mast, [0, .64, 0], [-.4, 0, 0]);
    { const s = dish.soup;
      s.add(prism({ r: .1, r2: .5, h: .12, n: 14, col: A, c: .01, cap: RC }));
      s.add(prism({ r: .52, h: .04, n: 14, col: A, c: .006 }), M([0, .07, 0]));
      s.add(prism({ r: .03, h: .28, n: 6, col: FR }), M([0, .18, 0]));
    }
    ctx.glow(dish, 'dish', torus(.32, .4, .03, ctx.Wt, { n: 14 }), M([0, .1, 0]));
    ctx.glow(dish, 'dish', ball(.05, ctx.Wt, 6), M([0, .33, 0]));
    ctx.anchor(dish, 'emitter', [0, .34, 0]);
  },
  scene(X) { X.tank = 3; },
  tick(X, dt) {
    X.tank = (X.tank ?? 0) + dt;
    if (X.tank >= 5 && X.state.module) { X.tank = 0; this.give(X, 70); }
  },
  give(X, amount, big) {
    // Spiel: Ziel aus der Simulation (Schildgabe-Ereignis)
    const ally = X.shieldTarget || X.targets.find(t => t.kind === 'ally'); if (!ally) return;
    const a = X.world('emitter'), b = X.hitPoint(ally).add(V(0, .1, 0));
    const mid = a.clone().lerp(b, .5).add(V(0, .5, 0)), pts = [];
    for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push(a.clone().lerp(mid, k).lerp(mid.clone().lerp(b, k), k)); }
    X.FX.line(pts, PAL.shield, big ? 6 : 3.5, .5);
    // Spiel: Hülle umschließt den ganzen ARC (Höhe und Breite aus dem Modell) und wandert mit ihm
    const h = ally.h ?? 1.3, r = Math.max(.42, (ally.w ?? .45) * 1.15) * (big ? 1.12 : 1), ry = h * .56 * (big ? 1.08 : 1);
    X.FX.shell(ally.g.position.clone().setY(h / 2), r, big ? PAL.shield : PAL.overshield, big ? 4 : 1.1, ally.g, { ry, y: h / 2 });
    X.hit(ally, PAL.shield, 1); X.FX.flash(a, PAL.shield, .1, .2);
  },
  ability(X, t) {
    if (!X.state.abHit.go) {
      X.state.abHit.go = true; X.flash = .2;
      // Funkenschirm (16.12.2026): Schild an alle Verbündeten im Radius (Ziele aus der Simulation), sonst Abdichten am Einzelziel
      if (X.abKind === 'sparkScreen' && X.abFriends?.length) { const keep = X.shieldTarget; for (const f of X.abFriends) { X.shieldTarget = f; this.give(X, 80, false); } X.shieldTarget = keep; }
      else { this.give(X, 180, true); X.FX.wave(X.shieldTarget ? X.shieldTarget.g.position : X.self(), PAL.shield, 1, .6); }
    }
    return t < 1.2;
  },
  pose(P, X) {
    X.Z.S.dish.obj.rotation.y = Math.sin(X.T * .7) * .4;
    P.hipY += X.state.walk ? Math.sin(X.T * 20) * .006 : 0;
  },
  update(X) {
    const Z = X.Z;
    (Z.leds.dish || []).forEach(l => l.mat.color.copy(LED_OFF).lerp(PAL.shield, .4 + .6 * clamp((X.tank ?? 0) / 5)).lerp(PAL.light, .15 + .1 * Math.sin(X.T * 3)));
    (Z.leds.photon || []).forEach(l => l.mat.color.copy(PAL.shield).lerp(PAL.light, .5 * Math.max(.4, X.kick ?? 0)));
    (Z.leds.tank || []).forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(PAL.shield, clamp((X.tank ?? 0) - i * 1.5)));
    X.kick = Math.max(0, (X.kick ?? 0) - X.dt * 3);
  },
};
