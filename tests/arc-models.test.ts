// ARC-Modelle: jeder ARC hat ein Referenzmodell, das sich in allen Bauformen des Baukastens baut und das Budget hält.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ARC_MODELS, buildArcModel, buildStaticArc } from '../src/render/arcs/index.js';
import { ALL_ARCS } from '../src/data/index';
import { FRAMING } from '../src/render/arc-portrait-framing';
import { existsSync } from 'node:fs';

const FRAMES = ['heavy', 'balanced', 'assault'] as const;

describe('ARC-Modelle', () => {
  it('jeder ARC der Spieldaten hat ein Modell', () => {
    for (const a of ALL_ARCS) expect(ARC_MODELS[a.id], a.id).toBeDefined();
  });

  // Regel (Nutzer, 16.12.2026): jeder ARC braucht Detailstufe (LOD0), Kampfstufe (LOD1) und Profilbild.
  it('jeder ARC hat Detailstufe, Kampfstufe und Profilbild (Bildausschnitt + PNG in docs/profilbilder)', () => {
    for (const a of ALL_ARCS) {
      const def = ARC_MODELS[a.id]!;
      expect(buildArcModel(def, 'balanced', 0).stats.tris, `${a.id} Detailstufe`).toBeGreaterThan(0);
      expect(buildArcModel(def, 'balanced', 1).stats.tris, `${a.id} Kampfstufe`).toBeGreaterThan(0);
      const fr = FRAMING[a.id];
      expect(fr, `${a.id}: Eintrag in FRAMING (src/render/arc-portrait-framing.ts)`).toBeDefined();
      const g = buildStaticArc(def, 'balanced', null, { lod: 0, focus: fr!.focus });
      expect(g.userData.focus, `${a.id}: Gesicht ${fr!.focus.join(', ')} gibt es im Modell nicht`).toBeDefined();
      expect(existsSync(`docs/profilbilder/${a.id}.png`), `${a.id}: docs/profilbilder/${a.id}.png fehlt (npm run profilbilder)`).toBe(true);
    }
  });

  it('Kampfstufe bleibt im Budget (≤ 4 k Dreiecke je ARC, Stilfassung 2, tech-and-style 7)', () => {
    for (const id of Object.keys(ARC_MODELS)) {
      for (const f of FRAMES) {
        const z = buildArcModel(ARC_MODELS[id]!, f, 1);
        expect(z.stats.tris, `${id} ${f}`).toBeLessThanOrEqual(4000);
        // Untergrenze fängt leere Modelle ab. Drohnen (14.12.2026) und Rotor „Kreisel“ (15.12.2026) sind bewusst
        // schlichte Formen mit wenigen großen Teilen.
        expect(z.stats.tris, `${id} ${f}`).toBeGreaterThan(id.startsWith('drone-') ? 150 : 500);
      }
    }
  });

  it('Hangarstufe baut mit mehr Detail', () => {
    for (const id of Object.keys(ARC_MODELS)) {
      const lod0 = buildArcModel(ARC_MODELS[id]!, 'balanced', 0).stats.tris;
      const lod1 = buildArcModel(ARC_MODELS[id]!, 'balanced', 1).stats.tris;
      // Stilfassung 2: die Kampfstufe behält Fasen und rundere Drehkörper, daher ist der Abstand kleiner
      expect(lod0, id).toBeGreaterThan(lod1 * (id.startsWith('drone-') ? 1 : 1.5));
    }
  });

  it('Sohlen stehen auf dem Boden (y ≈ 0; Schweber wie Flare knapp darüber)', () => {
    for (const id of Object.keys(ARC_MODELS)) {
      const z = buildArcModel(ARC_MODELS[id]!, 'balanced', 1);
      z.model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(z.model);
      expect(box.min.y, id).toBeGreaterThan(-0.15);
      expect(box.min.y, id).toBeLessThan(id.startsWith('drone-') ? 0.6 : 0.15); // Schwebe-Drohnen schweben höher
    }
  });

  it('schlanke Kampfstufe: weniger Teile, keine Umrisse je Teil (14.12.2026)', () => {
    for (const id of Object.keys(ARC_MODELS)) {
      const full = buildArcModel(ARC_MODELS[id]!, 'balanced', 1);
      const slim = buildArcModel(ARC_MODELS[id]!, 'balanced', 1, { slim: true });
      expect(slim.stats.tris, id).toBeLessThanOrEqual(full.stats.tris);
      expect(slim.stats.tris, id).toBeGreaterThan(100);
      let outlines = 0;
      slim.model.traverse((o) => { if ((o as THREE.Mesh).isMesh && (o as THREE.Mesh).renderOrder === 1) outlines++; });
      expect(outlines, id).toBe(0);
    }
  });

  it('Kartenmodell (unbewegt) baut ohne Fehler', () => {
    for (const id of Object.keys(ARC_MODELS)) expect(buildStaticArc(ARC_MODELS[id]!, 'heavy', new THREE.Color(1, 0.5, 0)).children.length).toBeGreaterThan(1);
  });
});
