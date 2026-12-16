// Rotor (Factory 10 · Enhancer · Support) – Modell „Kreisel“ (Vorschlag Runde 9 vom 14.12.2026, vom Nutzer am
// 15.12.2026 ins Spiel übernommen; ersetzt den Läufer mit Schwungrad auf dem Rücken): der ganze Körper ist das
// Schwungrad, eine Scheibe mit gelbem Rand auf einer Spitze, oben eine Kuppel mit Sehschlitz. Dreht schneller, je
// voller der Attackpuls; Nahkampf und Zentrifugalschlag als Rammstoß. Waffe im Körper (keine sichtbare Waffe).
import { PAL, LED_OFF, V, W, M, DETAIL, WEAPONS, block, prism, lathe, ball, decal, sevenSeg, clamp, lerp, ease, easeIn } from '../kit.js';

const TAU = Math.PI * 2;

/* Waffenmodul „Schwungrad“ (Nahkampf, Attackpuls 6): der Kreisel rammt das Ziel; Teile baut der Körper.
   Angriff (Nutzer 16.12.2026): dreht hoch wie ein Kampfkreisel, schießt zum Ziel vor und prallt wieder zurück. */
WEAPONS.schwungrad = {
  name: 'Schwungrad', mountLabel: 'Körper', aim: 'none', speed: 60,
  build() { },
  fire(X, t) { startDash(X, t, { dur: .5, col: PAL.boost, sparks: 10, k: .8 }); },
};

/**
 * Vorstoß des Kreisels: hinaus zum Ziel (beschleunigt), Aufprall bei 40 %, zurück an den Platz (abbremsend).
 * Der Körper (Segment hips) bewegt sich im Raum des Modells; die Einheit selbst bleibt, wo die Simulation sie hat.
 */
function startDash(X, t, o) { if (t) X.dash = { t: 0, tgt: t, hit: false, ...o }; }
const _p = V(0, 0, 0);
function dashPose(X) {
  const hips = X.Z.S.hips.obj, d = X.dash;
  if (!d) { hips.position.x = 0; hips.position.z = 0; return 0; }
  d.t += X.dt;
  const u = d.t / d.dur;
  if (u >= 1 || !d.tgt) { X.dash = null; hips.position.x = 0; hips.position.z = 0; return 0; }
  // Ziel im Raum des Modells; Abstand bis zur Berührung (eigener Rand + halbe Breite des Ziels)
  const par = hips.parent, sc = par.getWorldScale(_p).x;
  const L = par.worldToLocal(d.tgt.g.position.clone());
  const dist = Math.hypot(L.x, L.z), reach = Math.max(0, dist - (.46 + (d.tgt.w ?? .45) / sc * .9));
  const k = u < .4 ? easeIn(u / .4) : 1 - ease((u - .4) / .6);
  if (dist > 1e-4) { hips.position.x = L.x / dist * reach * k; hips.position.z = L.z / dist * reach * k; }
  if (!d.hit && u >= .4) {
    d.hit = true;
    const hp = X.hitPoint(d.tgt);
    X.FX.sparks(hp, [d.col, PAL.light, PAL.f10], d.sparks, 1.6);
    X.FX.flash(hp, d.col, .12 * (d.big ? 2 : 1), .14);
    X.hit(d.tgt, d.col, d.k);
    if (d.big) { X.FX.wave(V(hp.x, 0, hp.z), d.col, .9, .45); X.FX.sparks(hp, [PAL.danger, PAL.light], 14, 2.2); }
  }
  // Schleifspur am Boden, solange er unterwegs ist
  if (k > .1 && Math.random() < X.dt * 40) { hips.getWorldPosition(_p); _p.y = .05; X.FX.sparks(_p, [PAL.boost, PAL.light], 1, .8, .4); }
  return k;
}

export default {
  id: 'f10-rotor',
  name: 'Rotor', code: 'F10-06', faction: 'f10', type: 'Enhancer', klass: 'Support', weapon: 'schwungrad', v2: true, size: [1.15, 1.15, 1.15],
  abilityName: 'Zentrifugalschlag',
  // Erkennungsteil Kampf: die Scheibe ist der Körper, gelber Rand und Kuppel sind groß genug
  pulse: { kind: 'attack', max: 6, start: 2 },
  targets: [{ kind: 'enemy', x: .3, z: 1.4 }, { kind: 'ally', x: -1.4, z: .9 }, { kind: 'ally', x: 1.3, z: 1.2 }],
  view: { at: [0, .6, .9], span: 4.0 },
  note: 'Aura: +15 % Attackspeed für alle Verbündeten im Umkreis von 2,5 Feldern. Der Kreisel dreht schneller, je voller der Attackpuls; Zentrifugalschlag: Rammstoß mit Verwundbar.',
  states: [{ key: 'aura', type: 'toggle', label: 'Aura', value: true, parse: v => v === 'true', opts: [['true', 'Sichtbar'], ['false', 'Aus']], fmt: v => v ? '+15 % Attackspeed' : '' }],
  build(ctx) {
    const { seg, H, FR, RC, A } = ctx;
    const hips = seg('hips', null, [0, .5, 0]);
    // Scheibe auf der Spitze (dreht als Ganzes), gelber Rand, Leuchtsegmente zeigen den Attackpuls
    const wheel = seg('wheel', hips, [0, 0, 0]);
    { const s = wheel.soup;
      s.add(lathe({ prof: [[0, -.5], [.05, -.44], [.16, -.24], [.36, -.08], [.46, -.03], [.46, .05], [.3, .12], [0, .14]], n: 16, col: H, cols: [RC, FR, H, A, A, H, H] }));
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; s.add(block({ w: .12, h: .05, d: .2, col: i % 2 ? PAL.ink : A, c: .006 }), M([Math.sin(a) * .38, .07, Math.cos(a) * .38], [0, a, 0])); }
      for (let i = 0; i < ctx.def.pulse.max; i++) { const a = i / ctx.def.pulse.max * TAU; ctx.led(wheel, 'rim', [Math.sin(a) * .465, .01, Math.cos(a) * .465], [.06, .05, .06], [0, a, 0]); }
    }
    // Kuppel mit Sehschlitz (dreht nicht mit, schaut zum Ziel), Antenne mit Leuchtspitze
    const dome = seg('torso', hips, [0, .12, 0]);
    { const s = dome.soup;
      s.add(lathe({ prof: [[.24, 0], [.24, .08], [.18, .2], [.08, .26], [0, .27]], n: 12, col: FR, cols: [FR, H, H, H] }));
      s.add(block({ w: .26, h: .06, d: .06, col: RC, c: .008 }), M([0, .13, .19], [-.3, 0, 0]));
      if (DETAIL) s.add(sevenSeg('06', .05, PAL.ink), M([0, .16, -.19], [.3, Math.PI, 0]));
      s.add(prism({ r: .02, h: .26, n: 5, col: FR }), M([.08, .36, -.06]));
    }
    ctx.glow(dome, 'eye', block({ w: .2, h: .025, d: .01, col: ctx.Wt, c: .003, lines: false }), M([0, .13, .224], [-.3, 0, 0]));
    ctx.glow(dome, 'tip', ball(.035, ctx.Wt, 6), M([.08, .5, -.06]));
    ctx.anchor(dome, 'muzzle', [0, .1, .3]);
  },
  scene(X) {
    X.aura = X.make(s => { for (let i = 0; i < 24; i++) { const a0 = i / 24 * Math.PI * 2, a1 = a0 + Math.PI / 24; s.add(decal([[[[Math.cos(a0) * 2.42, Math.sin(a0) * 2.42], [Math.cos(a1) * 2.42, Math.sin(a1) * 2.42], [Math.cos(a1) * 2.5, Math.sin(a1) * 2.5], [Math.cos(a0) * 2.5, Math.sin(a0) * 2.5]], W]], 0), M([0, .01, 0], [-Math.PI / 2, 0, 0])); } }, { glow: true, col: PAL.boost, range: true }); // Spiel: Reichweite in Feldern, skaliert nicht mit
  },
  ability(X, t) {
    // Zentrifugalschlag: großer Vorstoß aufs Ziel (Verwundbar, rot); Verwundumschlag: Wirbel an Ort und Stelle
    // (die Drehung des ganzen Körpers und der Funkenkreis kommen aus ability-fx.js)
    const tg = X.abFoes?.[0] || X.abTarget || X.target();
    if (!X.state.abHit.go) {
      X.state.abHit.go = true; X.flash = .3;
      if (X.abKind !== 'bladeSpin') startDash(X, tg, { dur: .75, col: PAL.danger, sparks: 18, k: 1, big: true });
    }
    return t < .8;
  },
  pose(P, X) {
    const st = X.state, k = st.pulse / X.Z.ctx.def.pulse.max;
    const dk = dashPose(X);
    const v = 6 + 10 * k + (st.ab >= 0 ? 14 : 0) + (X.dash ? 30 : 0);
    X.wv = lerp(X.wv ?? v, v, 1 - Math.exp(-X.dt * (X.dash ? 12 : 4)));
    X.spin = (X.spin ?? 0) + X.dt * X.wv; X.Z.S.wheel.obj.rotation.y = X.spin;
    // Kreisel taumelt leicht, beim Fahren stärker nach vorn geneigt
    // beim Vorstoß kippt er nach vorn und taumelt schneller (Kampfkreisel)
    const wob = 1 + dk * 2;
    P.hip[0] = Math.sin(X.T * 3 * wob) * .05 * wob + (st.walk ? .12 : 0) + dk * .22; P.hip[2] = Math.cos(X.T * 3 * wob) * .05 * wob;
  },
  update(X, dt) {
    const st = X.state, k = st.pulse / X.Z.ctx.def.pulse.max, ab = st.ab >= 0;
    (X.Z.leds.rim || []).forEach((l, i) => l.mat.color.copy(LED_OFF).lerp(PAL.boost, (i + 1) / X.Z.ctx.def.pulse.max <= k + 1e-6 || ab ? 1 : .12).lerp(W, ab ? (Math.sin(X.T * 14 + i) * .5 + .5) * .35 : 0));
    (X.Z.leds.eye || []).forEach(l => l.mat.color.copy(PAL.light).lerp(PAL.boost, ab ? .8 : .2));
    (X.Z.leds.tip || []).forEach(l => l.mat.color.copy(LED_OFF).lerp(PAL.boost, Math.sin(X.T * 6) > 0 ? 1 : .2));
    X.aura.visible = st.aura && st.module; X.aura.scale.setScalar(1 + (ab ? .2 * clamp(X.abT * 3) : 0)); X.aura.rotation.y += dt * (ab ? .8 : .15);
    X.aura.userData.mat.color.copy(PAL.boost).lerp(PAL.ground, ab ? 0 : .35);
  },
};
