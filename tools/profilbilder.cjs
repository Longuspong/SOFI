// ARC-Profilbilder als PNG ins Repo (16.12.2026): docs/profilbilder/<arc-id>.png (320 × 320) und uebersicht.png.
// Quelle ist dieselbe Funktion wie im Spiel (src/render/arc-portrait.ts, Bildausschnitt in arc-portrait-framing.ts),
// gerendert über die Prüfseite /portraets.html. Nach jeder Änderung an Modell oder Bildausschnitt neu erzeugen:
//
//   npm run profilbilder
//
// Braucht Playwright mit Chromium (im Cloud-Container vorinstalliert).
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs', 'profilbilder');
const PORT = 5298;
const URL = `http://localhost:${PORT}/`;

function waitForServer(ms) {
  const end = Date.now() + ms;
  return new Promise((res, rej) => {
    const tick = () =>
      fetch(URL)
        .then(() => res())
        .catch(() => (Date.now() > end ? rej(new Error('Dev-Server startet nicht')) : setTimeout(tick, 300)));
    tick();
  });
}

(async () => {
  const server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort', '--bypass-lock'], { cwd: ROOT, stdio: 'ignore', detached: true });
  try {
    await waitForServer(30000);
    fs.mkdirSync(OUT, { recursive: true });
    const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist'] });
    const p = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.error('Seitenfehler:', e.message));
    await p.goto(`${URL}portraets.html?size=160`);
    await p.waitForSelector('body[data-ready]', { timeout: 120000 });
    const shots = await p.$$eval('#grid .p', (els) => els.map((el) => ({ id: el.dataset.id, url: el.querySelector('canvas').toDataURL('image/png') })));
    for (const s of shots) {
      fs.writeFileSync(path.join(OUT, `${s.id}.png`), Buffer.from(s.url.split(',')[1], 'base64'));
      console.log(`✓ ${s.id}.png`);
    }
    const b = await (await p.$('#grid')).boundingBox();
    await p.screenshot({ path: path.join(OUT, 'uebersicht.png'), clip: { x: b.x - 8, y: b.y - 8, width: b.width + 16, height: b.height + 16 } });
    console.log('✓ uebersicht.png');
    await browser.close();
  } finally {
    try {
      process.kill(-server.pid);
    } catch {
      server.kill();
    }
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
