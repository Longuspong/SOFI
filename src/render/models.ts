// Parametrische Low-Poly-Modelle der ARCs (tech-and-style 7): Körper vom Typ, Waffe als eigenes Modul
// an einem festen Anbaupunkt, Battleframe über Größe und Oberfläche, Team über den Bodenring.
import * as THREE from 'three';
import { hex } from '../design/palette';
import type { Battleframe, Faction } from '../sim/defs';

export const TEAM_COLORS = [hex('team-player'), hex('team-enemy')] as const;
const FACTION_ACCENT: Record<Faction, number> = { factory10: hex('faction-f10'), solaris: hex('faction-solaris') };
const BODY_BASE: Record<Battleframe, number> = { heavy: hex('frame-heavy'), balanced: hex('frame-balanced'), assault: hex('frame-assault') };

const gradient = (() => {
  const data = new Uint8Array([90, 170, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
})();

const outlineMat = new THREE.MeshBasicMaterial({ color: hex('ink'), side: THREE.BackSide });

export interface ArcModel {
  root: THREE.Group;
  body: THREE.Group;
  spinner: THREE.Object3D | null;
  materials: THREE.MeshToonMaterial[];
  ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
}

function toon(color: number, frame: Battleframe): THREE.MeshToonMaterial {
  const m = new THREE.MeshToonMaterial({ color, gradientMap: gradient });
  if (frame === 'assault') {
    m.transparent = true;
    m.opacity = 0.82;
    m.emissive = new THREE.Color(0x1f6b60);
  } else if (frame === 'balanced') {
    m.emissive = new THREE.Color(0x1a1d22);
  }
  m.userData.baseEmissive = m.emissive.getHex();
  return m;
}

function part(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  const hull = new THREE.Mesh(geo, outlineMat);
  hull.scale.setScalar(1.08);
  mesh.add(hull);
  parent.add(mesh);
  return mesh;
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cyl = (r: number, h: number, seg = 6) => new THREE.CylinderGeometry(r, r, h, seg);

/** Baut ein ARC-Modell. Vorne = −Z (Blickrichtung wird zur Laufzeit gedreht). */
export function buildArc(typeId: string, faction: Faction, frame: Battleframe, side: 0 | 1, radius: number): ArcModel {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const bodyMat = toon(BODY_BASE[frame], frame);
  const accentMat = toon(FACTION_ACCENT[faction], frame);
  const weaponMat = toon(hex('model-frame'), 'heavy');
  const materials = [bodyMat, accentMat];
  let spinner: THREE.Object3D | null = null;

  // Bodenring: Teamfarbe hat immer Vorrang (Kap. 9)
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.85, radius, 24),
    new THREE.MeshBasicMaterial({ color: TEAM_COLORS[side] }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  root.add(ring);

  const legs = (w: number, h: number) => {
    part(body, box(0.14, h, 0.16), bodyMat, -w, h / 2, 0);
    part(body, box(0.14, h, 0.16), bodyMat, w, h / 2, 0);
  };

  switch (typeId) {
    case 'bulwark': {
      legs(0.2, 0.28);
      part(body, box(0.72, 0.5, 0.5), bodyMat, 0, 0.55, 0);
      part(body, box(0.42, 0.14, 0.56), accentMat, -0.38, 0.85, 0); // großer Schulterpanzer
      part(body, box(0.14, 0.4, 0.14), bodyMat, 0.44, 0.55, 0);
      part(body, box(0.3, 0.22, 0.22), weaponMat, 0.44, 0.32, -0.12); // Stanzhammer am rechten Arm
      break;
    }
    case 'berserker': {
      legs(0.14, 0.34);
      const torso = part(body, box(0.42, 0.42, 0.32), bodyMat, 0, 0.6, -0.05);
      torso.rotation.x = -0.35; // vorgebeugt
      part(body, box(0.3, 0.06, 0.05), accentMat, 0, 0.62, 0.12); // Abluftschlitze
      for (const s of [-1, 1]) {
        part(body, box(0.1, 0.46, 0.1), bodyMat, s * 0.3, 0.45, -0.1);
        const disc = part(body, cyl(0.16, 0.04, 8), weaponMat, s * 0.36, 0.28, -0.22);
        disc.rotation.z = Math.PI / 2;
      }
      break;
    }
    case 'sniper': {
      // kniend
      part(body, box(0.14, 0.18, 0.34), bodyMat, -0.12, 0.09, 0.05);
      part(body, box(0.14, 0.3, 0.14), bodyMat, 0.12, 0.15, -0.05);
      part(body, box(0.3, 0.36, 0.22), bodyMat, 0, 0.45, 0);
      part(body, box(0.16, 0.12, 0.16), accentMat, 0, 0.7, -0.02); // Zielsensor
      part(body, box(0.06, 0.06, 0.95), weaponMat, 0.12, 0.5, -0.4); // langes Zweihandgewehr
      break;
    }
    case 'lancer': {
      legs(0.1, 0.45);
      part(body, box(0.3, 0.5, 0.22), bodyMat, 0, 0.7, 0);
      for (const z of [0.1, 0.18]) part(body, box(0.34, 0.3, 0.03), accentMat, 0, 0.72, z); // Kühlrippen
      const laser = part(body, cyl(0.07, 0.5, 6), weaponMat, 0.22, 1.0, -0.12);
      laser.rotation.x = Math.PI / 2; // Schultermodul
      break;
    }
    case 'shielder': {
      legs(0.12, 0.3);
      part(body, box(0.38, 0.38, 0.28), bodyMat, 0, 0.5, 0);
      part(body, cyl(0.13, 0.42, 8), accentMat, 0, 0.55, 0.22); // Schildprojektor (Rückentank)
      part(body, box(0.1, 0.14, 0.26), weaponMat, 0.26, 0.42, -0.14); // Nietpistole
      break;
    }
    case 'tempo': {
      legs(0.1, 0.38);
      part(body, box(0.3, 0.38, 0.22), bodyMat, 0, 0.58, 0);
      const wheel = part(body, cyl(0.2, 0.06, 10), accentMat, 0, 0.62, 0.17); // Schwungrad
      wheel.rotation.x = Math.PI / 2;
      spinner = wheel;
      part(body, box(0.1, 0.12, 0.22), weaponMat, 0.22, 0.45, -0.12); // Schnellnagler
      break;
    }
    // Solaris: runde, gewachsene Formen, Kollektoren, Ranken
    case 'bastion': {
      part(body, cyl(0.12, 0.3, 6), bodyMat, -0.2, 0.15, 0); // Wurzelfüße
      part(body, cyl(0.12, 0.3, 6), bodyMat, 0.2, 0.15, 0);
      part(body, cyl(0.36, 0.55, 8), bodyMat, 0, 0.55, 0); // Stamm
      const crown = part(body, new THREE.ConeGeometry(0.5, 0.25, 8), accentMat, 0, 0.95, 0); // Blätterkrone
      crown.rotation.y = 0.3;
      part(body, box(0.08, 0.5, 0.42), weaponMat, -0.42, 0.5, -0.05); // Schildplatte am linken Arm
      break;
    }
    case 'warden': {
      legs(0.1, 0.42);
      const torso = part(body, cyl(0.16, 0.55, 6), bodyMat, 0, 0.7, 0);
      torso.rotation.x = -0.2; // gebogene Haltung
      part(body, cyl(0.06, 0.5, 5), accentMat, -0.08, 0.75, 0.16); // Rankenbündel
      part(body, cyl(0.06, 0.5, 5), accentMat, 0.08, 0.75, 0.16);
      const vine = part(body, cyl(0.04, 0.7, 5), weaponMat, 0.26, 0.55, -0.3); // Rankenhaken
      vine.rotation.x = Math.PI / 2.4;
      break;
    }
    case 'heliostat': {
      legs(0.1, 0.4);
      part(body, cyl(0.16, 0.45, 8), bodyMat, 0, 0.65, 0);
      const disc = part(body, cyl(0.28, 0.04, 12), accentMat, 0, 0.95, 0.12); // Kollektorscheibe
      disc.rotation.x = Math.PI / 2.3;
      const lens = part(body, cyl(0.12, 0.3, 8), weaponMat, 0, 0.6, -0.3); // Linsenkanone
      lens.rotation.x = Math.PI / 2;
      break;
    }
    case 'conduit': {
      legs(0.09, 0.38);
      part(body, cyl(0.14, 0.4, 8), bodyMat, 0, 0.6, 0);
      const coil = part(body, new THREE.TorusGeometry(0.2, 0.04, 4, 10), accentMat, 0, 0.82, 0); // Spulenkranz
      coil.rotation.x = Math.PI / 2;
      part(body, cyl(0.05, 0.25, 6), weaponMat, 0.22, 0.5, -0.15); // Emitter
      break;
    }
    case 'medic': {
      legs(0.11, 0.3);
      part(body, cyl(0.18, 0.38, 8), bodyMat, 0, 0.5, 0);
      for (const r of [-0.5, 0, 0.5]) {
        const leaf = part(body, box(0.18, 0.32, 0.02), accentMat, Math.sin(r) * 0.2, 0.68, 0.2); // Blattfächer
        leaf.rotation.z = r;
      }
      part(body, box(0.08, 0.1, 0.2), weaponMat, 0.24, 0.42, -0.12);
      break;
    }
    case 'pulsar': {
      part(body, new THREE.SphereGeometry(0.3, 8, 6), bodyMat, 0, 0.42, 0); // rundlicher Körper, schwebend
      const bloom = part(body, new THREE.ConeGeometry(0.22, 0.25, 6, 1, true), accentMat, 0, 0.8, 0.05); // Blütenkelch
      bloom.rotation.x = Math.PI;
      spinner = bloom;
      part(body, box(0.1, 0.1, 0.24), weaponMat, 0.28, 0.38, -0.14);
      break;
    }
    default:
      part(body, box(0.4, 0.6, 0.4), bodyMat, 0, 0.3, 0);
  }

  const scale = frame === 'heavy' ? 1.12 : frame === 'assault' ? 0.92 : 1.0;
  body.scale.setScalar(scale);
  return { root, body, spinner, materials, ring };
}
