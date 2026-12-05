// Farben des ARC-Designsystems als Zahlen für three.js und als CSS-Strings für SVG.
// Einzige Quelle: tokens.json (wie tokens.css). Nur Darstellung.
import tokens from './tokens.json';

const raw = new Map<string, string>(tokens.color.tokens.map((t) => [t.name, t.value]));

function resolve(name: string): string {
  let v = raw.get(name);
  for (let i = 0; v && v.startsWith('{') && i < 4; i++) v = raw.get(v.slice(1, -1));
  if (!v || !v.startsWith('#')) throw new Error(`Token ${name} ist keine Hex-Farbe`);
  return v;
}

/** Farbe als CSS-Hexstring, z. B. css('ink') → '#1f2a44'. */
export const css = (name: string): string => resolve(name);
/** Farbe als Zahl für three.js, z. B. hex('ink') → 0x1f2a44. */
export const hex = (name: string): number => parseInt(resolve(name).slice(1), 16);
