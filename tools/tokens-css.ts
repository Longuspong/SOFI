// Erzeugt src/design/tokens.css aus src/design/tokens.json (Quelle: ARC-Designsystem).
// Aufruf: npm run tokens
import { readFileSync, writeFileSync } from 'node:fs';

const t = JSON.parse(readFileSync('src/design/tokens.json', 'utf8'));
const ref = (v: string) => v.replace(/\{([\w-]+)\}/g, 'var(--$1)');
const out: string[] = [
  '/* Automatisch erzeugt aus tokens.json (npm run tokens) – nicht von Hand ändern. */',
  ':root {',
];
for (const c of t.color.tokens) out.push(`  --${c.name}: ${ref(c.value)};`);
for (const [k, v] of Object.entries(t.type.families)) out.push(`  --font-${k}: ${v};`);
for (const g of ['spacing', 'radius', 'cut', 'shadow', 'stroke']) for (const c of t[g].tokens) out.push(`  --${c.name}: ${c.value};`);
out.push('}', '');
writeFileSync('src/design/tokens.css', out.join('\n'));
console.log('tokens.css geschrieben');
