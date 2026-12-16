// Bildausschnitt der ARC-Profilbilder (15.12.2026), getrennt vom Zeichnen, damit Tests ihn ohne Grafik prüfen können.
// Regel: Jeder ARC braucht Detailstufe (Hangar, LOD0), Kampfstufe (LOD1) und ein Profilbild (Eintrag hier +
// PNG in docs/profilbilder/), siehe tech-and-style 7 und tests/arc-models.test.ts.
/**
 * Bildausschnitt je ARC: welche Teile das „Gesicht“ sind (Segmente, Leuchten oder Anbaupunkte des Modells),
 * Blickwinkel von vorn (yaw > 0 = Kamera rechts vom ARC, Bogenmaß), Neigung von oben (pitch) und Rand (pad,
 * 1 = Gesicht füllt das Bild). Nicht jeder ARC hat einen Kopf (Regel 14.12.2026): dann das Teil, an dem man ihn
 * erkennt (Kuppel, Sonnenscheibe, Laserkopf, Distelkugel).
 */
export interface Framing {
  focus: string[];
  yaw?: number;
  pitch?: number;
  pad?: number;
  /** Verschiebung des Bildmittelpunkts in Anteilen der Gesichtshöhe (+ = höher). */
  dy?: number;
}
export const FRAMING: Record<string, Framing> = {
  'f10-molok': { focus: ['head'], pad: 1.7, dy: -0.15 },
  'f10-kingx': { focus: ['head'], pad: 1.8, dy: -0.1 },
  'f10-kaliber': { focus: ['head'], pad: 1.7, yaw: 0.3, dy: -0.1 },
  'f10-hysterio': { focus: ['hips', 'laserYoke'], yaw: 0.6, pitch: 0.35, pad: 1.0 },
  'f10-trombus': { focus: ['dish', 'gunT'], yaw: 0.5, pad: 1.1 },
  'f10-rotor': { focus: ['torso'], pad: 1.7, dy: -0.1 },
  'f10-saboto': { focus: ['torso'], pad: 1.1, dy: 0.15 },
  'sol-zenith': { focus: ['gun'], yaw: 0.45, pitch: 0.2, pad: 1.6 },
  'sol-baobab': { focus: ['head'], pad: 2.6, dy: -0.25 },
  'sol-tendril': { focus: ['head'], pad: 2.6, dy: -0.2 },
  'sol-flare': { focus: ['head'], pad: 2.4, dy: -0.15 },
  'sol-chlora': { focus: ['head'], pad: 1.7 },
  'sol-bloom': { focus: ['head'], pad: 2.8, dy: -0.15 },
  'sol-distolio': { focus: ['torso'], pad: 1.3 },
};
export const DEFAULT_FRAMING: Framing = { focus: ['head'] };
