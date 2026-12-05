const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..');
const server = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.woff2') ? 'font/woff2' : 'text/html' }); fs.createReadStream(f).pipe(r); });
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: 2560, height: 2600 } });
  p.on('pageerror', e => console.error(e.message)); await p.goto(`http://127.0.0.1:${server.address().port}/src/banner.html`); await p.waitForFunction('window.ready===true');
  const u=await p.evaluate(()=>document.querySelectorAll('canvas')[1].toDataURL('image/png')); fs.writeFileSync(root+'/out/banner.png',Buffer.from(u.split(',')[1],'base64')); await b.close(); server.close(); })();
