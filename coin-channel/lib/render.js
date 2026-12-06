// node render.js page.html out.png width height [scale]
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [, , html, out, w = 1280, h = 720, s = 1] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +s });
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(html)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  await p.screenshot({ path: out }); await b.close();
})();
