// Parametrische Low-Poly-Modelle der ARCs (tech-and-style 7): Körper vom Typ, Waffe als eigenes Modul
// an einem festen Anbaupunkt, Battleframe über Größe und Oberfläche, Team über den Bodenring.
import * as THREE from 'three';
import type { Battleframe, Faction } from '../sim/defs';

export const TEAM_COLORS = [0x3aa0ff, 0xff4a4a] as const;
const FACTION_ACCENT: Record<Faction, number> = { factory10: 0xf2a33a, solaris: 0xf5d94a };
const BODY_BASE: Record<Battleframe, number> = { heavy: 0x6b7480, balanced: 0x9aa6b4, assault: 0x7fd3ff };

const gradient = (() => {
  const data = new Uint8Array([90, 170, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
})();

const outlineMat = new THREE.MeshBasicMaterial({ color: 0x0b0e13, side: THREE.BackSide });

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
    m.emissive = new THREE.Color(0x1d6a9a);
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
  const weaponMat = toon(0x2d333b, 'heavy');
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
    default:
      part(body, box(0.4, 0.6, 0.4), bodyMat, 0, 0.3, 0);
  }

  const scale = frame === 'heavy' ? 1.12 : frame === 'assault' ? 0.92 : 1.0;
  body.scale.setScalar(scale);
  return { root, body, spinner, materials, ring };
}
