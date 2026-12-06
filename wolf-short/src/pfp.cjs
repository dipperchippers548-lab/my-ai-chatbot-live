const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..');
const server = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(f).pipe(r); });
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  p.on('pageerror', e => console.error(e.message)); await p.goto(`http://127.0.0.1:${server.address().port}/src/pfp.html`); await p.waitForFunction('window.ready===true');
  await p.screenshot({ path: root + '/out/pfp.png' }); await b.close(); server.close(); })();
