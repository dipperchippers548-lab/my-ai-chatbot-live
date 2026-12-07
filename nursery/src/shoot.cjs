// node src/shoot.cjs sheet out.jpg   |  node src/shoot.cjs closeup out.jpg
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..'); const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage(); page.on('console', m => console.log('[page]', m.text())); page.on('pageerror', e => { console.error('[pageerror]', e.message); process.exit(1); });
  await page.goto(`http://127.0.0.1:${server.address().port}/src/sheet.html`); await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
  const t0 = Date.now(); const [mode, file, arg] = process.argv.slice(2);
  const u = mode === 'sheet' ? await page.evaluate(() => window.render()) : await page.evaluate(a => window.closeup(a ? JSON.parse(a) : { mouth: 'grin', open: .8 }), arg);
  fs.writeFileSync(file, Buffer.from(u.split(',')[1], 'base64')); console.log('saved', file, ((Date.now() - t0) / 1000).toFixed(1) + 's');
  await browser.close(); server.close();
})();
