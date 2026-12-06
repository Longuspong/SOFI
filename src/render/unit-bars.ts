// Leisten über einem ARC im Kampf: oben der Schild, darunter das Leben (zwei getrennte Balken), unten der Puls.
// Nur Darstellung; die Werte kommen aus der Simulation. Die Gruppe dreht sich immer zur Kamera.
import * as THREE from 'three';
import { hex } from '../design/palette';
import type { Unit } from '../sim/battle';

const W = 0.8; // Breite der Leisten (Felder)
const B = 0.022; // Rahmen
const H_LIFE = 0.085;
const H_SHIELD = 0.055;
const H_PULSE = 0.055;
const GAP = 0.018;
const SEG_GAP = 0.018;

const WHITE = new THREE.Color(0xffffff);
const PLANE = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0); // Ursprung am linken Rand
const COL = {
  ink: hex('ink'),
  ground: hex('ground'),
  empty: hex('ink-muted'),
  white: hex('pulse-attack'), // Attack- und Combatpuls: weiß
  shield: hex('shield'),
  time: hex('pulse-time'),
  ready: hex('perfect-hit'),
};

function bar(color: number, order: number): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
  // alle Teile „durchsichtig“ (Deckkraft 1), damit three.js sie streng nach renderOrder zeichnet (Lichtschein hinter dem Rahmen)
  const m = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false, transparent: true }));
  m.renderOrder = order;
  m.frustumCulled = false;
  return m;
}

export class UnitBars {
  readonly group = new THREE.Group();
  private readonly life: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly shield: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly pulse: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly segs: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = [];
  private readonly readyCol = new THREE.Color(COL.ready);
  private readonly kindCol: THREE.Color;
  /** Leuchten um die Pulsleiste, wenn sie voll ist (Attack- und Combatpuls). */
  private readonly halo: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  /** Fähigkeit ausgelöst: volle Leiste leuchtet noch kurz nach (Wandzeit in ms). */
  private wasReady = false;
  private glowUntil = 0;

  constructor(
    private readonly u: Unit,
    teamColor: THREE.Color,
  ) {
    const g = this.group;
    const p = u.def.weapon.pulse;
    const hTot = H_SHIELD + GAP + H_LIFE + GAP + H_PULSE + 2 * B;
    const yShield = hTot / 2 - B - H_SHIELD / 2;
    const yLife = yShield - H_SHIELD / 2 - GAP - H_LIFE / 2;
    const yPulse = -hTot / 2 + B + H_PULSE / 2;
    const frame = bar(COL.ink, 20);
    frame.position.set(-W / 2 - B, 0, 0);
    frame.scale.set(W + 2 * B, hTot, 1);
    // Attack- und Combatpuls füllen sich weiß auf dunklem Grund; der Timepuls lila auf hellem Grund
    const white = p.kind !== 'time';
    const pulseBg = bar(white ? COL.empty : COL.ground, 21);
    pulseBg.position.set(-W / 2, yPulse, 0);
    pulseBg.scale.set(W, H_PULSE, 1);
    // leere Hintergründe für Schild und Leben (fehlender Anteil sichtbar)
    const shieldBg = bar(COL.empty, 21);
    shieldBg.position.set(-W / 2, yShield, 0);
    shieldBg.scale.set(W, H_SHIELD, 1);
    const lifeBg = bar(COL.empty, 21);
    lifeBg.position.set(-W / 2, yLife, 0);
    lifeBg.scale.set(W, H_LIFE, 1);
    g.add(shieldBg, lifeBg);
    this.life = bar(0, 22);
    this.life.material.color.copy(teamColor);
    this.life.position.set(-W / 2, yLife, 0);
    this.shield = bar(COL.shield, 22);
    this.shield.position.set(-W / 2, yShield, 0);
    this.kindCol = new THREE.Color(white ? COL.white : COL.time);
    this.halo = bar(COL.ready, 19);
    this.halo.position.set(-W / 2 - B - 0.08, yPulse, 0);
    this.halo.scale.set(W + 2 * B + 0.16, H_PULSE + 2 * B + 0.12, 1);
    this.halo.visible = false;
    g.add(this.halo);
    this.pulse = bar(0, 22);
    this.pulse.position.set(-W / 2, yPulse, 0);
    g.add(frame, pulseBg, this.life, this.shield, this.pulse);
    // Attackpuls: ein Segment je Angriff, durch Rahmenfarbe getrennt
    if (p.kind === 'attack') {
      const n = p.n;
      const sw = (W - SEG_GAP * (n - 1)) / n;
      for (let i = 0; i < n; i++) {
        const s = bar(COL.white, 23);
        s.position.set(-W / 2 + i * (sw + SEG_GAP), yPulse, 0);
        s.scale.set(sw, H_PULSE, 1);
        g.add(s);
        this.segs.push(s);
      }
      for (let i = 1; i < n; i++) {
        const d = bar(COL.ink, 22);
        d.position.set(-W / 2 + i * (sw + SEG_GAP) - SEG_GAP, yPulse, 0);
        d.scale.set(SEG_GAP, H_PULSE, 1);
        g.add(d);
      }
    }
  }

  setTeamColor(c: THREE.Color): void {
    this.life.material.color.copy(c);
  }

  update(camera: THREE.Camera, wallMs: number): void {
    const u = this.u;
    this.group.quaternion.copy(camera.quaternion);
    // Zwei getrennte Balken: Leben in Prozent der max. HP, Schild in Prozent der max. SP.
    // Overshield (bis +50 %) wird auf die volle Breite gedeckelt und leicht heller gezeigt.
    const hpF = Math.max(0, Math.min(1, u.hp / 1000 / Math.max(1, u.maxHp)));
    const spRaw = u.maxSp > 0 ? Math.max(0, u.sp / 1000 / u.maxSp) : 0;
    const spF = Math.min(1, spRaw);
    this.life.scale.set(Math.max(0.0001, W * hpF), H_LIFE, 1);
    this.shield.scale.set(Math.max(0.0001, W * spF), H_SHIELD, 1);
    this.shield.visible = spF > 0.001;
    this.shield.material.color.setHex(COL.shield);
    if (spRaw > 1.001) this.shield.material.color.lerp(WHITE, 0.55);
    // Puls
    const p = u.def.weapon.pulse;
    // Voll = bereit: die Leiste leuchtet auf, bis die Fähigkeit auslöst, und klingt danach kurz aus
    if (this.wasReady && !u.abilityReady) this.glowUntil = wallMs + 450;
    this.wasReady = u.abilityReady;
    const ready = u.abilityReady || wallMs < this.glowUntil;
    const blink = 0.75 + 0.25 * Math.sin(wallMs / 90);
    if (p.kind !== 'time') {
      // Attack- und Combatpuls: weiße Füllung, bei voller Leiste ein gelber Lichtschein um die Leiste
      const glow = u.abilityReady ? 0.55 + 0.45 * Math.sin(wallMs / 70) ** 2 : ready ? (this.glowUntil - wallMs) / 450 : 0;
      this.halo.visible = glow > 0.01;
      this.halo.material.opacity = glow;
    }
    if (p.kind === 'attack') {
      this.pulse.visible = false;
      this.segs.forEach((s, i) => (s.visible = ready || i < u.pulseCount));
      return;
    }
    let f: number;
    if (ready) f = 1;
    else if (p.kind === 'time') f = Math.max(0, Math.min(1, 1 - u.pulseTimerMs / p.ms)); // füllt sich von rechts nach links
    else f = Math.max(0, Math.min(1, u.pulseCharge / p.trigger)); // füllt sich von links nach rechts
    this.pulse.visible = f > 0.001;
    this.pulse.scale.set(Math.max(0.0001, W * f), H_PULSE, 1);
    // Timepuls wächst vom rechten Rand nach links, die anderen vom linken Rand nach rechts
    this.pulse.position.x = p.kind === 'time' ? W / 2 - W * f : -W / 2;
    if (ready && p.kind === 'time') this.pulse.material.color.copy(this.readyCol).multiplyScalar(blink);
    else this.pulse.material.color.copy(this.kindCol);
  }
}
