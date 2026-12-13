// Battleframes sind verworfen (10.12.2026): Werte stehen je ARC (stats() in sim/defs.ts).
// Hier bleibt nur der globale Schadensfaktor.

/**
 * Globaler Schadensfaktor auf die Werteblatt-Zahlen (Entscheidung 5.12.2026: Schaden leicht erhöhen, +20 %).
 * Die Werteblätter bleiben die Quelle; hier wird nur einheitlich skaliert.
 */
export const DAMAGE_SCALE_PM = 1200;
export const dmg = (n: number): number => Math.round((n * DAMAGE_SCALE_PM) / 1000);
