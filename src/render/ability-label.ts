// Ansage einer Fähigkeit im Kampf (16.12.2026, Lesbarkeit): Name der Fähigkeit steigt kurz über dem ARC auf,
// mit einem Streifen in der Farbe der Wirkung (siehe ability-fx.js). Nur Darstellung.
import * as THREE from 'three';
import { hex } from '../design/palette';

const SHOW_MS = 1400;
const texCache = new Map<string, { tex: THREE.CanvasTexture; aspect: number }>();

function labelTexture(text: string, col: THREE.Color): { tex: THREE.CanvasTexture; aspect: number } {
  const key = `${text}|${col.getHexString()}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const H = 64;
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  const font = '800 34px "Atkinson Hyperlegible", system-ui, sans-serif';
  g.font = font;
  const w = Math.ceil(g.measureText(text).width) + 44;
  c.width = w;
  c.height = H;
  const ink = '#' + hex('ink').toString(16).padStart(6, '0');
  g.fillStyle = '#ffffff';
  g.strokeStyle = ink;
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(3, 3, w - 6, H - 6, 12);
  g.fill();
  g.stroke();
  g.fillStyle = '#' + col.getHexString();
  g.fillRect(8, 10, 10, H - 20);
  g.font = font;
  g.fillStyle = ink;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText(text, 26, H / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const out = { tex, aspect: w / H };
  texCache.set(key, out);
  return out;
}

interface Label {
  sprite: THREE.Sprite;
  start: number;
  follow: THREE.Object3D;
  y: number;
}

export class AbilityLabels {
  private live: Label[] = [];
  constructor(private scene: THREE.Scene) {}

  /** Name über `follow` (Einheit) in Höhe y anzeigen; ältere Ansage derselben Einheit verschwindet. */
  show(text: string, col: THREE.Color, follow: THREE.Object3D, y: number, wallMs: number): void {
    this.drop((l) => l.follow === follow);
    const { tex, aspect } = labelTexture(text, col);
    const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true });
    const sprite = new THREE.Sprite(mat);
    const h = 0.46;
    sprite.scale.set(h * aspect, h, 1);
    sprite.renderOrder = 30;
    this.scene.add(sprite);
    this.live.push({ sprite, start: wallMs, follow, y });
  }

  update(wallMs: number): void {
    this.drop((l) => wallMs - l.start > SHOW_MS || !l.follow.visible);
    for (const l of this.live) {
      const k = (wallMs - l.start) / SHOW_MS;
      l.follow.getWorldPosition(l.sprite.position);
      l.sprite.position.y += l.y + 0.25 * Math.min(1, k * 3);
      l.sprite.material.opacity = k < 0.75 ? Math.min(1, k * 8) : 1 - (k - 0.75) / 0.25;
    }
  }

  clear(): void {
    this.drop(() => true);
  }

  private drop(pred: (l: Label) => boolean): void {
    this.live = this.live.filter((l) => {
      if (!pred(l)) return true;
      this.scene.remove(l.sprite);
      l.sprite.material.dispose();
      return false;
    });
  }
}
