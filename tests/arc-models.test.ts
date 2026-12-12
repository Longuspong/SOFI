// ARC-Modelle: jeder ARC hat ein Referenzmodell, das sich in allen Bauformen des Baukastens baut und das Budget hält.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ARC_MODELS, buildArcModel, buildStaticArc } from '../src/render/arcs/index.js';
import { ALL_ARCS } from '../src/data/index';

const FRAMES = ['heavy', 'balanced', 'assault'] as const;

describe('ARC-Modelle', () => {
  it('jeder ARC der Spieldaten hat ein Modell', () => {
    for (const a of ALL_ARCS) expect(ARC_MODELS[a.id], a.id).toBeDefined();
  });

  it('Kampfstufe bleibt im Budget (≤ 4 k Dreiecke je ARC, Stilfassung 2, tech-and-style 7)', () => {
    for (const id of Object.keys(ARC_MODELS)) {
      for (const f of FRAMES) {
        const z = buildArcModel(ARC_MODELS[id]!, f, 1);
        expect(z.stats.tris, `${id} ${f}`).toBeLessThanOrEqual(4000);
        expect(z.stats.tris, `${id} ${f}`).toBeGreaterThan(800);
      }
    }
  });

  it('Hangarstufe baut mit mehr Detail', () => {
    for (const id of Object.keys(ARC_MODELS)) {
      const lod0 = buildArcModel(ARC_MODELS[id]!, 'balanced', 0).stats.tris;
      const lod1 = buildArcModel(ARC_MODELS[id]!, 'balanced', 1).stats.tris;
      // Stilfassung 2: die Kampfstufe behält Fasen und rundere Drehkörper, daher ist der Abstand kleiner
      expect(lod0, id).toBeGreaterThan(lod1 * 1.5);
    }
  });

  it('Sohlen stehen auf dem Boden (y ≈ 0; Schweber wie Flare knapp darüber)', () => {
    for (const id of Object.keys(ARC_MODELS)) {
      const z = buildArcModel(ARC_MODELS[id]!, 'balanced', 1);
      z.model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(z.model);
      expect(box.min.y, id).toBeGreaterThan(-0.15);
      expect(box.min.y, id).toBeLessThan(0.15);
    }
  });

  it('Kartenmodell (unbewegt) baut ohne Fehler', () => {
    for (const id of Object.keys(ARC_MODELS)) expect(buildStaticArc(ARC_MODELS[id]!, 'heavy', new THREE.Color(1, 0.5, 0)).children.length).toBeGreaterThan(1);
  });
});
