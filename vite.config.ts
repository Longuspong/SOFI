import { defineConfig, type Plugin } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Offline (Review A5): erzeugt beim Bauen `sw.js` mit der Liste aller Dateien des Builds.
 * Der Service Worker legt sie beim Installieren ab; jeder Build hat eine eigene Version,
 * dadurch erkennt der Browser neue Fassungen (Hinweis „Neue Version“ im Spiel).
 */
function serviceWorker(): Plugin {
  return {
    name: 'xarc-service-worker',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = new Set<string>(['./']);
      for (const name of Object.keys(bundle)) if (!name.endsWith('.map')) files.add('./' + name);
      const pub = path.resolve(__dirname, 'public');
      for (const name of fs.readdirSync(pub)) files.add('./' + name);
      const version = Date.now().toString(36);
      const tpl = fs.readFileSync(path.resolve(__dirname, 'src/sw-template.js'), 'utf8');
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: tpl.replace('__VERSION__', version).replace('__FILES__', JSON.stringify([...files].sort())),
      });
    },
  };
}

export default defineConfig({
  plugins: [serviceWorker()],
  // Zwei Seiten: das Spiel und die ARC-Galerie (Review C5)
  build: { rollupOptions: { input: { main: path.resolve(__dirname, 'index.html'), galerie: path.resolve(__dirname, 'galerie.html'), portraets: path.resolve(__dirname, 'portraets.html'), animationen: path.resolve(__dirname, 'animationen.html'), monarc: path.resolve(__dirname, 'monarc.html') } } },
});
