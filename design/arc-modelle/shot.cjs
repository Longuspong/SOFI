// Prüft die gebauten Seiten im Headless-Browser (Playwright) und macht Screenshots.
// Vorher bauen mit lokaler Three.js-Adresse:
//   python3 design/arc-modelle/build.py --three /three.js
//   node design/arc-modelle/shot.cjs arc-galerie.html '[{"click":"button[data-set=\"ver:neu\"]"},{"wait":800},{"shot":"galerie"}]'
// THREE_FILE zeigt auf die Three.js-Moduldatei (Standard: node_modules/three/build/three.module.min.js).
// Screenshots landen in design/arc-modelle/dist/shots/. Konsolenfehler werden ausgegeben.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const DIST = path.join(__dirname, 'dist');
const THREE_FILE = process.env.THREE_FILE || path.join(__dirname, '..', '..', 'node_modules', 'three', 'build', 'three.module.min.js');
(async () => {
  const [page = 'arc-galerie.html', actsJson = '[]'] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +(process.env.W || 1300), height: +(process.env.H || 800) }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await p.route('http://arc.test/**', r => {
    const u = new URL(r.request().url()).pathname;
    const file = u === '/three.js' ? THREE_FILE : path.join(DIST, u);
    r.fulfill({ body: fs.readFileSync(file), contentType: file.endsWith('.js') ? 'text/javascript' : 'text/html' });
  });
  await p.goto('http://arc.test/' + page);
  await p.waitForTimeout(2500);
  fs.mkdirSync(path.join(DIST, 'shots'), { recursive: true });
  for (const a of JSON.parse(actsJson)) {
    if (a.click) await p.click(a.click);
    if (a.eval) await p.evaluate(a.eval);
    if (a.wait) await p.waitForTimeout(a.wait);
    if (a.shot) await p.screenshot({ path: path.join(DIST, 'shots', a.shot + '.png') });
  }
  console.log(errs.length ? errs.slice(0, 10).join('\n') : 'keine Konsolenfehler');
  await b.close();
})();
