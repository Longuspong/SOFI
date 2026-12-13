// Screenshot-Vergleich im Handyformat (Review C6).
// Macht feste Bilder der wichtigsten Ansichten und vergleicht sie mit den Referenzbildern.
//
//   npm run shots            vergleichen (Abweichung > Schwelle = Fehler)
//   npm run shots -- --update Referenzbilder neu schreiben (nach gewollten Änderungen)
//
// Deterministisch: feste Uhr (Playwright clock), Math.random mit festem Seed, fester Spielstand.
// Braucht Playwright mit Chromium (im Cloud-Container vorinstalliert). Die Referenzbilder gelten
// nur für dieselbe Umgebung (Software-Grafik im Container), nicht für echte Grafikkarten.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const BASE = path.join(ROOT, 'tests', 'screens');
const OUT = path.join(ROOT, 'test-results', 'screens');
const PORT = 5299;
const URL = `http://localhost:${PORT}/`;
const update = process.argv.includes('--update');
const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
const THRESHOLD = 0.002; // Anteil abweichender Pixel, ab dem ein Bild als verändert gilt

const SCENES = {
  karte: async (p) => {
    await p.click('button[data-tab="map"]');
  },
  squad: async (p) => {
    await p.click('button[data-tab="squad"]');
  },
  aktkarte: async (p, step) => {
    await p.click('button[data-tab="map"]');
    await clickText(p, step, /Akt-Karte/);
    await step(2500); // Schiff fliegt zur Fraktion, dann Akt-Karte
  },
  areal: async (p, step) => {
    await p.click('button[data-tab="map"]');
    await clickText(p, step, /Akt-Karte/);
    await step(2500); // Schiff fliegt zur Fraktion, dann Akt-Karte
    await p.click('#a-list');
    await step(300);
    await clickText(p, step, /Einsatz/, '#modal button');
    await step(2000);
  },
  aufstellung: async (p, step) => {
    await openSim(p, step);
  },
  kampf: async (p, step) => {
    await openSim(p, step);
    await p.click('#b-start');
    await step(5000);
  },
};

async function openSim(p, step) {
  await p.click('button[data-tab="settings"]');
  await step(100);
  await clickText(p, step, /^5$/);
  await clickText(p, step, /Kampf starten/);
  await step(500);
}

async function clickText(p, step, re, sel = '#m-body button') {
  const labels = await p.$$eval(sel, (bs) => bs.map((b) => b.textContent));
  const i = labels.findIndex((t) => re.test(t ?? ''));
  if (i < 0) throw new Error(`Kein Button ${re} (gefunden: ${labels.join(' | ')})`);
  await (await p.$$(sel))[i].click();
  await step(300);
}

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
  // Eigene Prozessgruppe, damit beim Beenden auch der von npx gestartete Vite-Prozess endet
  const server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort', '--bypass-lock'], { cwd: ROOT, stdio: 'ignore', detached: true });
  let failed = 0;
  try {
    await waitForServer(30000);
    fs.mkdirSync(OUT, { recursive: true });
    fs.mkdirSync(BASE, { recursive: true });
    const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist'] });
    const cmp = await browser.newPage();
    for (const [name, run] of Object.entries(SCENES)) {
      if (only && only !== name) continue;
      const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 });
      const p = await ctx.newPage();
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      await p.clock.install({ time: new Date('2026-12-07T12:00:00Z') });
      await p.clock.pauseAt(new Date('2026-12-07T12:00:01Z')); // Zeit läuft nur über step()
      await p.addInitScript(() => {
        let s = 0x2f6e2b1;
        Math.random = () => ((s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0) / 4294967296);
        try {
          localStorage.clear();
        } catch {
          /* egal */
        }
      });
      const step = async (ms) => {
        for (let t = 0; t < ms; t += 50) await p.clock.runFor(50);
      };
      await p.goto(URL);
      await step(500);
      await run(p, step);
      await step(200);
      const file = path.join(OUT, `${name}.png`);
      await p.screenshot({ path: file });
      await ctx.close();
      if (errors.length) {
        console.log(`✗ ${name}: Fehler auf der Seite: ${errors.join('; ')}`);
        failed++;
        continue;
      }
      const base = path.join(BASE, `${name}.png`);
      if (update || !fs.existsSync(base)) {
        fs.copyFileSync(file, base);
        console.log(`• ${name}: Referenz geschrieben`);
        continue;
      }
      const ratio = await cmp.evaluate(
        async ([a, b]) => {
          const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
          const [ia, ib] = await Promise.all([load(a), load(b)]);
          if (ia.width !== ib.width || ia.height !== ib.height) return 1;
          const c = document.createElement('canvas');
          c.width = ia.width;
          c.height = ia.height;
          const g = c.getContext('2d');
          g.drawImage(ia, 0, 0);
          const da = g.getImageData(0, 0, c.width, c.height).data;
          g.drawImage(ib, 0, 0);
          const db = g.getImageData(0, 0, c.width, c.height).data;
          let n = 0;
          for (let i = 0; i < da.length; i += 4) {
            if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 24) n++;
          }
          return n / (da.length / 4);
        },
        ['data:image/png;base64,' + fs.readFileSync(base).toString('base64'), 'data:image/png;base64,' + fs.readFileSync(file).toString('base64')],
      );
      const ok = ratio <= THRESHOLD;
      if (!ok) failed++;
      console.log(`${ok ? '✓' : '✗'} ${name}: ${(ratio * 100).toFixed(3)} % der Pixel abweichend`);
    }
    await browser.close();
  } finally {
    try {
      process.kill(-server.pid);
    } catch {
      server.kill();
    }
  }
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
