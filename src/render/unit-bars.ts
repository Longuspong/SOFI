// Leisten über einem ARC im Kampf (Skizze des Nutzers, 7.12.2026, ENTWURF):
// oben eine Integritätsleiste fester Länge – links Leben (Spieler blau, Gegner rot) mit Strichen je
// HP_PER_TICK Leben, rechts der Schild (immer hellblau), Anteile im Verhältnis von max. HP zu max. SP.
// Overshield = Rahmen um die Schild-Leiste, der sich mittig links beginnend nach oben und unten und dann
// nach rechts füllt. Zustände sitzen oben auf der HP-Leiste (Elemente mit Stapelzahl, „!“ für Kontrolle).
// Darunter der Puls. Rahmen mit Fasen oben links und unten rechts wie die Bedienelemente.
// Nur Darstellung; die Werte kommen aus der Simulation. Die Gruppe dreht sich immer zur Kamera.
import * as THREE from 'three';
import { hex } from '../design/palette';
import { catchable, pulseFractionPm, REBOND_THRESHOLD_PM, type Unit } from '../sim/battle';

/** Leben je Strich in der HP-Leiste (Wunsch des Nutzers: 250). */
export const HP_PER_TICK = 250;
/** Jeder wievielte Strich ist voll hoch (alle 1 000 Leben). */
const TICKS_MAJOR = Math.max(1, Math.round(1000 / HP_PER_TICK));

const W = 1.05; // Gesamtbreite der Integritätsleiste (Welt-Einheiten = Felder)
const H = 0.12; // Höhe der Integritätsleiste
const B = 0.018; // Rahmenstärke
const CUT = 0.042; // Fase
const SPLIT = 0.03; // Lücke zwischen HP und Schild
const OS = 0.026; // Stärke des Overshield-Rahmens
const OS_GAP = 0.016;
const PH = 0.065; // Höhe der Pulsleiste
const ROW_GAP = 0.026;
const SEG_GAP = 0.018;
const ICON = 0.2;

const PLANE = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0); // Ursprung am linken Rand
const PLANE_C = new THREE.PlaneGeometry(1, 1); // Ursprung in der Mitte
const COL = {
  ink: hex('ink'),
  ground: hex('ground'),
  empty: hex('ink-muted'),
  white: hex('pulse-attack'),
  shield: hex('shield'),
  time: hex('pulse-time'),
  ready: hex('perfect-hit'),
  player: hex('team-player'),
  enemy: hex('danger'), // Wunsch des Nutzers: Gegner-HP rot (der Bodenring bleibt in Teamfarbe)
  fire: hex('element-fire'),
  terra: hex('element-terra'),
  broken: hex('danger'),
};

type Mat = THREE.MeshBasicMaterial;
function mesh(geo: THREE.BufferGeometry, color: number, order: number): THREE.Mesh<THREE.BufferGeometry, Mat> {
  // alle Teile „durchsichtig“ (Deckkraft 1), damit three.js sie streng nach renderOrder zeichnet
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false, transparent: true }));
  m.renderOrder = order;
  m.frustumCulled = false;
  return m;
}

/** Rechteck mit Fase an einer Ecke (tl = oben links, br = unten rechts), Ursprung in der Mitte. */
function chamfered(w: number, h: number, cut: number, corner: 'tl' | 'br' | 'none'): THREE.ShapeGeometry {
  const x0 = -w / 2;
  const x1 = w / 2;
  const y0 = -h / 2;
  const y1 = h / 2;
  const s = new THREE.Shape();
  if (corner === 'tl') {
    s.moveTo(x0, y1 - cut);
    s.lineTo(x0 + cut, y1);
  } else s.moveTo(x0, y1);
  s.lineTo(x1, y1);
  if (corner === 'br') {
    s.lineTo(x1, y0 + cut);
    s.lineTo(x1 - cut, y0);
  } else s.lineTo(x1, y0);
  s.lineTo(x0, y0);
  s.closePath();
  return new THREE.ShapeGeometry(s);
}

/** Dreieck für die innere Fase (Ecke bei 0,0; Schenkel nach +x und −y bzw. −x und +y). */
function cornerTri(size: number, corner: 'tl' | 'br'): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  const p = corner === 'tl' ? [0, 0, 0, 0, -size, 0, size, 0, 0] : [0, 0, 0, 0, size, 0, -size, 0, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return g;
}

/** HP-Leiste als Shader: Füllung, leerer Rest und die Striche je HP_PER_TICK Leben. */
function hpMaterial(col: number, maxHp: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uFill: { value: 1 },
      uCol: { value: new THREE.Color(col) },
      uEmpty: { value: new THREE.Color(COL.empty) },
      uInk: { value: new THREE.Color(COL.ink) },
      uStep: { value: HP_PER_TICK / Math.max(1, maxHp) },
      uMajor: { value: TICKS_MAJOR },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uFill, uStep, uMajor; uniform vec3 uCol, uEmpty, uInk; varying vec2 vUv;
      void main(){
        vec3 c = vUv.x <= uFill ? uCol : uEmpty;
        float t = vUv.x / uStep;
        float k = floor(t + 0.5);
        float px = fwidth(vUv.x);
        float d = abs(vUv.x - k * uStep);
        bool major = mod(k, uMajor) < 0.5;
        float h = major ? 1.0 : 0.62;
        if (k > 0.5 && k * uStep < 0.999 && d < px * 0.55 && vUv.y < h) c = mix(c, uInk, 0.85);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    depthTest: false,
    depthWrite: false,
    transparent: true,
  });
}

// ---------- Zustands-Symbole (Canvas-Texturen, einmal je Art und Zahl) ----------
const iconCache = new Map<string, THREE.Texture>();
function iconTexture(kind: 'fire' | 'terra' | 'cc' | 'broken', n = 0): THREE.Texture {
  const key = `${kind}${n}`;
  let t = iconCache.get(key);
  if (t) return t;
  const S = 64;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  const ink = '#' + COL.ink.toString(16).padStart(6, '0');
  g.lineJoin = 'round';
  if (kind === 'cc') {
    g.beginPath();
    g.moveTo(S / 2, 5);
    g.lineTo(S - 5, S - 7);
    g.lineTo(5, S - 7);
    g.closePath();
    g.fillStyle = '#' + COL.ready.toString(16).padStart(6, '0');
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = ink;
    g.stroke();
    g.fillStyle = ink;
    g.font = '900 38px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.fillText('!', S / 2, S - 14);
  } else if (kind === 'broken') {
    // Gebrochen: Raute mit Riss (Rüstung 0)
    g.beginPath();
    g.moveTo(S / 2, 5);
    g.lineTo(S - 5, S / 2);
    g.lineTo(S / 2, S - 5);
    g.lineTo(5, S / 2);
    g.closePath();
    g.fillStyle = '#' + COL.broken.toString(16).padStart(6, '0');
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = ink;
    g.stroke();
    g.beginPath();
    g.moveTo(S / 2 + 4, 12);
    g.lineTo(S / 2 - 6, S / 2 - 2);
    g.lineTo(S / 2 + 6, S / 2 + 4);
    g.lineTo(S / 2 - 3, S - 12);
    g.lineWidth = 5;
    g.strokeStyle = '#ffffff';
    g.stroke();
  } else {
    g.beginPath();
    g.arc(S / 2, S / 2, S / 2 - 4, 0, Math.PI * 2);
    g.fillStyle = '#' + COL[kind].toString(16).padStart(6, '0');
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = ink;
    g.stroke();
    g.font = '900 40px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 6;
    g.strokeText(String(n), S / 2, S / 2 + 2);
    g.fillStyle = '#ffffff';
    g.fillText(String(n), S / 2, S / 2 + 2);
  }
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  iconCache.set(key, t);
  return t;
}

export class UnitBars {
  readonly group = new THREE.Group();
  private readonly hpMat: THREE.ShaderMaterial;
  private readonly shieldFill: THREE.Mesh<THREE.BufferGeometry, Mat>;
  private readonly shieldFrame: THREE.Object3D[] = [];
  private readonly shieldBg: THREE.Mesh<THREE.BufferGeometry, Mat>;
  private readonly osSegs: { m: THREE.Mesh<THREE.BufferGeometry, Mat>; len: number; place: (f: number) => void }[][] = [];
  private readonly osLen: number;
  private readonly pulse: THREE.Mesh<THREE.BufferGeometry, Mat>;
  private readonly segs: THREE.Mesh<THREE.BufferGeometry, Mat>[] = [];
  private readonly icons: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  private readonly readyCol = new THREE.Color(COL.ready);
  private readonly kindCol: THREE.Color;
  private readonly halo: THREE.Mesh<THREE.BufferGeometry, Mat>;
  private readonly spW: number;
  private wasReady = false;
  private glowUntil = 0;
  /** „!“ nach Verschieben (Heranziehen, Rückstoß) bis zu dieser Wandzeit. */
  private ccUntil = 0;
  /** Kapsel-Fang: Marke bei 30 % der Integrität (nur wilde ARCs). */
  private catchMark: THREE.Mesh<THREE.BufferGeometry, Mat> | null = null;

  constructor(
    private readonly u: Unit,
    side: number,
    catchMark = false,
  ) {
    const g = this.group;
    const p = u.weapon.pulse;
    const total = Math.max(1, u.maxHp + u.maxSp);
    const hpW = Math.max(0.12, ((W - SPLIT) * u.maxHp) / total);
    const spW = W - SPLIT - hpW;
    this.spW = spW;
    const x0 = -W / 2;
    const spX = x0 + hpW + SPLIT;
    const yP = -H / 2 - OS - OS_GAP - ROW_GAP - PH / 2;

    // --- HP: Rahmen mit Fase oben links, Shader-Füllung, innere Fase
    const hpFrame = mesh(chamfered(hpW + 2 * B, H + 2 * B, CUT, 'tl'), COL.ink, 20);
    hpFrame.position.set(x0 + hpW / 2, 0, 0);
    this.hpMat = hpMaterial(side === 0 ? COL.player : COL.enemy, u.maxHp);
    const hp = new THREE.Mesh(PLANE, this.hpMat);
    hp.renderOrder = 22;
    hp.frustumCulled = false;
    hp.position.set(x0, 0, 0);
    hp.scale.set(hpW, H, 1);
    const hpCut = mesh(cornerTri(CUT - B * 0.4, 'tl'), COL.ink, 23);
    hpCut.position.set(x0, H / 2, 0);
    g.add(hpFrame, hp, hpCut);

    // --- Schild: leerer Platz, Füllung, Rahmen (verschwindet bei leerem Schild)
    this.shieldBg = mesh(PLANE, COL.empty, 21);
    this.shieldBg.position.set(spX, 0, 0);
    this.shieldBg.scale.set(spW, H, 1);
    const spFrame = mesh(chamfered(spW + 2 * B, H + 2 * B, CUT, 'none'), COL.ink, 20);
    spFrame.position.set(spX + spW / 2, 0, 0);
    this.shieldFrame.push(spFrame);
    this.shieldFill = mesh(PLANE, COL.shield, 22);
    this.shieldFill.position.set(spX, 0, 0);
    g.add(spFrame, this.shieldBg, this.shieldFill);

    // --- Overshield: zwei Hälften (oben, unten), je linke Halbkante → lange Kante → rechte Halbkante
    const d = B + OS_GAP + OS / 2;
    const left = spX - d;
    const right = spX + spW + d;
    const half = H / 2 + d;
    const ww = right - left;
    this.osLen = half + ww + half;
    for (const dir of [1, -1]) {
      const parts: { m: THREE.Mesh<THREE.BufferGeometry, Mat>; len: number; place: (f: number) => void }[] = [];
      const vl = mesh(PLANE_C, COL.ink, 24);
      const hz = mesh(PLANE_C, COL.ink, 24);
      const vr = mesh(PLANE_C, COL.ink, 24);
      parts.push({ m: vl, len: half, place: (f) => { vl.scale.set(OS, half * f + OS / 2, 1); vl.position.set(left, (dir * half * f) / 2, 0); } });
      parts.push({ m: hz, len: ww, place: (f) => { hz.scale.set(ww * f + OS / 2, OS, 1); hz.position.set(left + (ww * f) / 2, dir * half, 0); } });
      parts.push({ m: vr, len: half, place: (f) => { vr.scale.set(OS, half * f + OS / 2, 1); vr.position.set(right, dir * (half - (half * f) / 2), 0); } });
      for (const q of parts) g.add(q.m);
      this.osSegs.push(parts);
    }

    // --- Puls: Rahmen mit Fase unten rechts
    const white = p.kind !== 'time';
    const pFrame = mesh(chamfered(W + 2 * B, PH + 2 * B, CUT * 0.8, 'br'), COL.ink, 20);
    pFrame.position.set(0, yP, 0);
    const pulseBg = mesh(PLANE, white ? COL.empty : COL.ground, 21);
    pulseBg.position.set(x0, yP, 0);
    pulseBg.scale.set(W, PH, 1);
    this.kindCol = new THREE.Color(white ? COL.white : COL.time);
    this.halo = mesh(PLANE_C, COL.ready, 19);
    this.halo.position.set(0, yP, 0);
    this.halo.scale.set(W + 2 * B + 0.14, PH + 2 * B + 0.1, 1);
    this.halo.visible = false;
    this.pulse = mesh(PLANE, 0, 22);
    this.pulse.position.set(x0, yP, 0);
    const pCut = mesh(cornerTri(CUT * 0.8 - B * 0.4, 'br'), COL.ink, 25);
    pCut.position.set(W / 2, yP - PH / 2, 0);
    g.add(this.halo, pFrame, pulseBg, this.pulse, pCut);
    if (p.kind === 'attack') {
      const n = p.n;
      const sw = (W - SEG_GAP * (n - 1)) / n;
      for (let i = 0; i < n; i++) {
        const s = mesh(PLANE, COL.white, 23);
        s.position.set(x0 + i * (sw + SEG_GAP), yP, 0);
        s.scale.set(sw, PH, 1);
        g.add(s);
        this.segs.push(s);
      }
      for (let i = 1; i < n; i++) {
        const dv = mesh(PLANE, COL.ink, 24);
        dv.position.set(x0 + i * (sw + SEG_GAP) - SEG_GAP, yP, 0);
        dv.scale.set(SEG_GAP, PH, 1);
        g.add(dv);
      }
    }

    // --- Kapsel-Fang: gelbe Marke bei 30 % der Integrität (Leben + Schild), über die Leiste hinaus
    if (catchMark) {
      const m = mesh(PLANE_C, COL.ready, 26);
      m.position.set(x0 + ((W - SPLIT) * REBOND_THRESHOLD_PM) / 1000, 0, 0);
      m.scale.set(0.035, H + 0.12, 1);
      g.add(m);
      this.catchMark = m;
    }

    // --- Zustands-Symbole: oben auf der HP-Leiste, links beginnend
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(PLANE_C, new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false }));
      m.renderOrder = 30;
      m.frustumCulled = false;
      m.position.set(x0 + 0.02 + ICON / 2 + i * (ICON + 0.012), H / 2 + B * 0.5, 0);
      m.scale.set(ICON, ICON, 1);
      m.visible = false;
      g.add(m);
      this.icons.push(m);
    }
  }

  /** Verschoben (Heranziehen, Rückstoß): „!“ kurz zeigen. */
  control(wallMs: number, ms = 700): void {
    this.ccUntil = Math.max(this.ccUntil, wallMs + ms);
  }

  update(camera: THREE.Camera, wallMs: number, simMs: number): void {
    const u = this.u;
    this.group.quaternion.copy(camera.quaternion);
    // Leben
    this.hpMat.uniforms.uFill!.value = Math.max(0, Math.min(1, u.hp / 1000 / Math.max(1, u.maxHp)));
    // Schild und Overshield (bis +50 % der max. SP)
    const sp = u.sp / 1000;
    const spF = u.maxSp > 0 ? Math.max(0, Math.min(1, sp / u.maxSp)) : 0;
    const osF = u.maxSp > 0 ? Math.max(0, Math.min(1, (sp - u.maxSp) / (u.maxSp * 0.5))) : 0;
    const hasShield = spF > 0.001;
    this.shieldFill.visible = hasShield;
    this.shieldFill.scale.set(Math.max(0.0001, this.spW * spF), H, 1);
    for (const f of this.shieldFrame) f.visible = hasShield;
    this.shieldBg.material.opacity = hasShield ? 1 : 0.35;
    for (const half of this.osSegs) {
      let rest = osF * this.osLen;
      for (const q of half) {
        const f = Math.max(0, Math.min(1, rest / q.len));
        rest -= q.len;
        q.m.visible = f > 0.001;
        if (q.m.visible) q.place(f);
      }
    }
    // Kapsel-Fang: Marke pulsiert, sobald der ARC fangbar ist
    if (this.catchMark) {
      const can = catchable(u);
      const k = can ? 1.35 + 0.35 * Math.sin(wallMs / 80) : 1;
      this.catchMark.scale.set(0.035 * k, (H + 0.12) * k, 1);
    }
    // Zustände
    const st: THREE.Texture[] = [];
    if (u.burnout && u.burnout.untilMs > simMs) st.push(iconTexture('fire', 1));
    if (u.terraStacks > 0) st.push(iconTexture('terra', u.terraStacks));
    if (u.brokenUntilMs > simMs) st.push(iconTexture('broken'));
    if ((u.taunt && u.taunt.untilMs > simMs) || wallMs < this.ccUntil) st.push(iconTexture('cc'));
    this.icons.forEach((m, i) => {
      const t = st[i];
      m.visible = !!t && u.alive;
      if (t && m.material.map !== t) {
        m.material.map = t;
        m.material.needsUpdate = true;
      }
    });
    // Puls
    const p = u.weapon.pulse;
    if (this.wasReady && !u.abilityReady) this.glowUntil = wallMs + 450;
    this.wasReady = u.abilityReady;
    const ready = u.abilityReady || wallMs < this.glowUntil;
    const blink = 0.75 + 0.25 * Math.sin(wallMs / 90);
    if (p.kind !== 'time') {
      const glow = u.abilityReady ? 0.55 + 0.45 * Math.sin(wallMs / 70) ** 2 : ready ? (this.glowUntil - wallMs) / 450 : 0;
      this.halo.visible = glow > 0.01;
      this.halo.material.opacity = glow;
    }
    if (p.kind === 'attack') {
      this.pulse.visible = false;
      this.segs.forEach((s, i) => (s.visible = ready || i < Math.trunc(u.pulse / 1000)));
      return;
    }
    let f: number;
    if (ready) f = 1;
    else f = pulseFractionPm(u) / 1000;
    this.pulse.visible = f > 0.001;
    this.pulse.scale.set(Math.max(0.0001, W * f), PH, 1);
    this.pulse.position.x = p.kind === 'time' ? W / 2 - W * f : -W / 2;
    if (ready && p.kind === 'time') this.pulse.material.color.copy(this.readyCol).multiplyScalar(blink);
    else this.pulse.material.color.copy(this.kindCol);
  }
}
