/* ============================================================
   Lesbarkeit der Fähigkeiten (16.12.2026, Nutzer: „alle Fähigkeiten brauchen eine gut lesbare Animation“).
   Gemeinsame Ebene über der Modell-Animation (defs/*.js): kennt die Art der Fähigkeit aus der Simulation
   (X.abKind, Werte in X.abDef) und die tatsächlich Betroffenen (X.abFoes, X.abFriends, aus den Ereignissen
   desselben Schritts). Zeigt
   - Ansage: Aufleuchten des ARCs und ein Ring in der Farbe der Wirkung (immer),
   - Flächen mit dem echten Radius (Wellen, dauerhafte Ringe für Wirkdauern),
   - jedes getroffene Ziel (Treffer, Schild, Reparatur, Provokation als Linie zum Verursacher),
   - Drehungen (Rundum-Fähigkeiten): der ganze Körper dreht sich, Funkenkreis im Radius.
   Die Körperbewegung je ARC (Ausholen, Stoß, Strahl) bleibt im Modell. Nur Darstellung.
   ============================================================ */
import { PAL, V, W, clamp, ease, easeOut } from './kit.js';

const TAU = Math.PI * 2;
const F = 1 / 1000; // Milli-Felder → Welt-Einheiten

/** Farbe der Wirkung je Art (Schaden/Debuff rot, Schild blau, Reparatur grün, Buff gelb, Puls violett). */
const COL = {
  punchPush: 'ready', wreckingSpin: 'ready', spinAttack: 'fire', spinVulnerable: 'danger', stunStrike: 'electro', selfShield: 'shield',
  nextAttackPerfect: 'ready', scatterFire: 'danger', beam: 'fire', fanBeam: 'fire',
  sealShield: 'shield', sparkScreen: 'shield', strikeVulnerable: 'danger', bladeSpin: 'virus',
  lockout: 'f10', radioSilence: 'f10', rootDown: 'sol', reelIn: 'danger', thornWhip: 'danger',
  focalPoint: 'boost', sunStrike: 'fire', chain: 'electro', sowing: 'repair', burstHeal: 'repair',
  wither: 'time', pulsate: 'time', infest: 'virus', mildew: 'virus',
};
/** Rundum-Fähigkeiten: der ganze ARC dreht sich (Umdrehungen, Dauer s). */
const SPIN = { wreckingSpin: [2, 1.1], spinAttack: [2, .6], spinVulnerable: [2, .6], bladeSpin: [3, .6] };
/** Mindestdauer der Darstellung je Art (s), falls das Modell früher fertig ist. */
const DUR = { beam: 3.4, fanBeam: 3.4, sowing: .9, rootDown: 4, focalPoint: 3, sparkScreen: 1.2, radioSilence: 1, mildew: 1, thornWhip: 1, pulsate: 1, burstHeal: 1 };

export const abilityColor = (kind) => PAL[COL[kind] ?? 'ready'];

const groundAt = (p) => V(p.x, 0, p.z);
const mid = (t) => t.g.position.clone().add(V(0, (t.h ?? 1) * .5, 0));
/** Kreis am Boden als (dauerhafte, jedes Bild neu gesetzte) Linie. */
function circle(X, key, c, r, col, width, alpha, n = 48, arc = 1, a0 = 0) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = a0 + i / n * TAU * arc; pts.push(V(c.x + Math.cos(a) * r, .03, c.z + Math.sin(a) * r)); }
  X.FX.line(pts, col, width, 1, key, alpha);
}
/** Treffer auf einem Ziel deutlich zeigen. */
function mark(X, t, col, n = 10) {
  const p = mid(t);
  X.FX.flash(p, PAL.light, .16, .18); X.FX.sparks(p, [col, PAL.light], n, 1.4); X.hit(t, col, 1);
}
/** Mittelpunkt der Betroffenen (z. B. Aufplatzen, Mehltau), sonst der ARC selbst. */
function centroid(X, list) {
  if (!list.length) return X.self();
  const c = V(0, 0, 0); for (const t of list) c.add(t.g.position); return groundAt(c.multiplyScalar(1 / list.length));
}

/** Beim Auslösen (einmal). */
export function abilityStart(X) {
  const kind = X.abKind, a = X.abDef || {}, col = abilityColor(kind), self = X.self();
  X.flash = 1;
  X.FX.wave(self, col, .9, .45);
  X.FX.flash(self.clone().add(V(0, .7, 0)), col.clone().lerp(W, .4), .35, .25);
  const sp = SPIN[kind];
  if (sp) X.spinFx = { t: 0, turns: sp[0], dur: sp[1] };
  // Provokation: Linie von jedem Provozierten zum Verursacher
  if (kind === 'wreckingSpin' || kind === 'rootDown' || kind === 'reelIn') X.abTaunt = true;
}

/**
 * Jedes Bild während der Fähigkeit. t = Zeit seit dem Auslösen (s). Liefert true, solange noch etwas zu zeigen ist.
 */
export function abilityTick(X, t, dt) {
  const kind = X.abKind; if (!kind) return false;
  const a = X.abDef || {}, col = abilityColor(kind), st = X.state, H = st.abHit, self = X.self();
  const foes = X.abFoes || [], friends = X.abFriends || [];
  const once = (k) => (H['fx_' + k] ? false : (H['fx_' + k] = true));
  const r = (a.radius ?? 0) * F;
  // Drehung des ganzen Körpers mit Funkenkreis im Radius
  if (X.spinFx) {
    const s = X.spinFx; s.t += dt;
    const k = clamp(s.t / s.dur);
    X.spinY = easeOut(k) * s.turns * TAU;
    if (k < 1 && r > 0) {
      const ang = X.facing + X.spinY;
      for (let i = 0; i < 2; i++) {
        const aa = ang + i * Math.PI, p = V(self.x + Math.sin(aa) * r * .85, .35, self.z + Math.cos(aa) * r * .85);
        X.FX.sparks(p, [col, PAL.light], 2, .9, .6);
      }
      circle(X, 'spinring', self, r, col, 3, .7 * (1 - k));
    }
    if (k >= 1) { X.spinFx = null; X.spinY = 0; }
  }
  switch (kind) {
    case 'wreckingSpin': case 'spinAttack': case 'spinVulnerable': case 'bladeSpin': case 'thornWhip': case 'radioSilence': {
      // Fläche um den ARC: Welle im echten Radius, Treffer auf allen Betroffenen
      const at = kind === 'thornWhip' ? .45 : .12;
      if (t >= at && once('area')) {
        X.FX.wave(self, col, Math.max(r, .6), .6);
        for (const f of foes) {
          mark(X, f, col, kind === 'spinAttack' ? 14 : 10);
          if (kind === 'thornWhip') X.FX.zap(X.hitPoint(f), self.clone().add(V(0, .4, 0)), PAL.danger, 3, .35, .05, 5);
          if (kind === 'radioSilence') X.FX.zap(self.clone().add(V(0, .6, 0)), mid(f), PAL.f10, 3, .4, .12, 7);
          if (kind === 'spinVulnerable' || kind === 'bladeSpin') X.FX.wave(groundAt(f.g.position), PAL.danger, .5, .4);
        }
        if (kind === 'spinVulnerable') for (let i = 0; i < foes.length; i++) X.FX.motes(self.clone().add(V(0, .6, 0)), PAL.repair, 3, .2, .8);
      }
      if (r > 0 && kind !== 'wreckingSpin' && kind !== 'spinAttack' && kind !== 'spinVulnerable' && kind !== 'bladeSpin' && t < .8) circle(X, 'area', self, r, col, 2.5, .8 * (1 - t / .8));
      break;
    }
    case 'sparkScreen': {
      if (once('area')) {
        X.FX.wave(self, PAL.shield, r, .7);
        for (const f of friends) { X.FX.sparks(mid(f), [PAL.shield, PAL.boost, PAL.light], 8, 1.1); X.FX.line([self.clone().add(V(0, .6, 0)), mid(f)], PAL.shield, 3, .4); }
      }
      if (t < 1.2) circle(X, 'area', self, r, PAL.shield, 2.5, .8 * (1 - t / 1.2));
      break;
    }
    case 'sealShield': case 'selfShield': {
      const tg = friends[0] || X.shieldTarget;
      if (tg && once('mark')) { X.FX.wave(groundAt(tg.g.position), PAL.shield, .9, .6); X.FX.sparks(mid(tg), [PAL.shield, PAL.light], 10, 1.1); }
      break;
    }
    case 'burstHeal': {
      if (once('area')) {
        const c = centroid(X, friends);
        X.abAt = c; X.FX.wave(c, PAL.repair, Math.max(r, .6), .7);
        X.FX.flash(c.clone().add(V(0, .5, 0)), PAL.repair, .35, .25);
        for (const f of friends) { X.FX.motes(mid(f), PAL.repair, 8, .3, 1.1); X.hit(f, PAL.repair, 1); }
      }
      if (X.abAt && t < 1) circle(X, 'area', X.abAt, r, PAL.repair, 2.5, .8 * (1 - t));
      break;
    }
    case 'sowing': {
      // Die Fläche selbst zeichnet die Arena (Zonen der Simulation); hier: Samenflug dorthin
      if (once('seeds') && X.abAt) {
        const from = self.clone().add(V(0, .8, 0));
        for (let i = 0; i < 6; i++) {
          const aa = i / 6 * TAU, to = X.abAt.clone().add(V(Math.cos(aa) * r * .6, .05, Math.sin(aa) * r * .6));
          X.FX.bolt(from, to, { col: PAL.repair, speed: 5, size: .05, len: 1.4, arc: 1.2, hit: p => X.FX.motes(p, PAL.repair, 3, .1, .5) });
        }
      }
      break;
    }
    case 'pulsate': {
      if (once('area')) {
        X.FX.wave(self, PAL.time, r, 1);
        for (const f of friends) { X.FX.line([self.clone().add(V(0, .8, 0)), mid(f)], PAL.time, 3, .5); X.FX.motes(mid(f), PAL.time, 5, .25, .7); X.hit(f, PAL.time, 1); }
      }
      break;
    }
    case 'mildew': {
      if (t >= .4 && once('area')) {
        const c = foes.length ? centroid(X, foes) : X.target() ? groundAt(X.target().g.position) : self;
        X.abAt = c; X.FX.wave(c, PAL.virus, Math.max(r, .6), .8);
        for (let i = 0; i < 10; i++) { const aa = i / 10 * TAU; X.FX.puff(c.clone().add(V(Math.cos(aa) * r * .5, .3, Math.sin(aa) * r * .5)), V(Math.cos(aa) * .3, .25, Math.sin(aa) * .3), .9); }
        for (const f of foes) mark(X, f, PAL.virus);
      }
      if (X.abAt && t < 1) circle(X, 'area', X.abAt, r, PAL.virus, 2.5, .8 * (1 - t));
      break;
    }
    case 'rootDown': {
      // Provokationsradius bleibt für die Wirkdauer sichtbar
      const d = (a.durationMs ?? 4000) / 1000, tr = (a.tauntRadius ?? 0) * F;
      if (t < d && tr > 0) { const k = Math.min(1, t * 4, (d - t) * 3); circle(X, 'taunt', self, tr * (.9 + .1 * Math.min(1, t * 4)), a.mode === 'reflect' ? PAL.danger : PAL.sol, 3, .85 * k, 40); }
      break;
    }
    case 'focalPoint': {
      const d = (a.durationMs ?? 3000) / 1000;
      if (t < d) { circle(X, 'buff', self, .75 + .05 * Math.sin(t * 12), PAL.boost, 3, .9 * Math.min(1, (d - t) * 3)); if (Math.random() < dt * 12) X.FX.motes(self.clone().add(V(0, .3, 0)), PAL.boost, 1, .4, .9); }
      break;
    }
    case 'nextAttackPerfect': case 'sunStrike': case 'wither': case 'infest': case 'lockout': case 'strikeVulnerable': case 'punchPush': case 'stunStrike': {
      // Einzelziel: Zielmarke (schrumpfender Ring) bis zum Treffer
      const tg = foes[0] || X.abTarget || X.target(), until = kind === 'nextAttackPerfect' ? 1.6 : kind === 'sunStrike' ? .55 : kind === 'punchPush' ? .58 : .35;
      if (tg && t < until) { const k = t / until; circle(X, 'aim', groundAt(tg.g.position), (tg.w ?? .5) * (1.9 - .7 * ease(k)), col, 3, .95, 32, .82, t * 6); }
      break;
    }
    case 'beam': case 'fanBeam': {
      // Wirkbereich am Boden, solange der Strahl brennt: Linie (Dauerschnitt) bzw. Fächer (Brennfächer)
      const tg = X.target(); if (!tg || t > (a.durationMs ?? 3000) / 1000 + .4) break;
      const k = Math.min(1, t * 3), dir = groundAt(tg.g.position).sub(self); dir.y = 0;
      if (dir.lengthSq() < 1e-6) break;
      dir.normalize();
      if (kind === 'beam') {
        const len = (a.length ?? 16000) * F, w = (a.width ?? 400) * F / 2, n = V(-dir.z, 0, dir.x);
        const p0 = self.clone().addScaledVector(n, w), p1 = self.clone().addScaledVector(n, -w);
        X.FX.line([p0, p0.clone().addScaledVector(dir, len)].map(p => p.setY(.03)), col, 2, 1, 'edgeA', .6 * k);
        X.FX.line([p1, p1.clone().addScaledVector(dir, len)].map(p => p.setY(.03)), col, 2, 1, 'edgeB', .6 * k);
      } else {
        const rr = (a.range ?? 3000) * F, half = (a.angleDeg ?? 90) / 2 * Math.PI / 180, a0 = Math.atan2(dir.z, dir.x) - half;
        const pts = [self.clone().setY(.03)];
        for (let i = 0; i <= 16; i++) { const aa = a0 + i / 16 * half * 2; pts.push(V(self.x + Math.cos(aa) * rr, .03, self.z + Math.sin(aa) * rr)); }
        pts.push(self.clone().setY(.03));
        X.FX.line(pts, col, 2.5, 1, 'fan', .7 * k);
      }
      break;
    }
    case 'scatterFire': {
      // Streufeuer: kurz Linien auf alle Ziele in Reichweite (so viele Schüsse folgen)
      if (once('fan')) {
        const from = X.world('muzzle');
        for (const f of X.abSpread || []) X.FX.line([from, X.hitPoint(f)], PAL.danger, 1.5, .5, null, .6);
      }
      break;
    }
  }
  // Provokation: rote Linie von jedem Provozierten zum Verursacher
  if (X.abTaunt && t < .9) foes.forEach((f, i) => X.FX.line([mid(f), self.clone().add(V(0, .7, 0))], PAL.danger, 2, 1, 'taunt' + i, .8 * (1 - t / .9)));
  return t < (DUR[kind] ?? .4) || !!X.spinFx;
}
