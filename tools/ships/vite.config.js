// Bündel für die Schiffsvorschau im Design-Canvas (nicht Teil des Spiels)
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  publicDir: false,
  build: {
    outDir: fileURLToPath(new URL('../../test-results/ships', import.meta.url)),
    emptyOutDir: true,
    minify: true,
    lib: { entry: fileURLToPath(new URL('./viewer.js', import.meta.url)), name: 'ShipViewerBundle', formats: ['iife'], fileName: () => 'ship-viewer.js' },
  },
});
