const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..'); const types = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.error(e.message)); await p.goto(`http://127.0.0.1:${server.address().port}/src/index.html`); await p.waitForFunction('window.ready===true');
  const t = +process.argv[2]; fs.mkdirSync(root + '/build/dbg', { recursive: true });
  await p.evaluate(([s,y,lz])=>{const [x,z]=s.split(",");window.DBX=+x;window.DBZ=+z;if(y){window.DBY=+y;window.DBLZ=+lz;}}, [process.argv[4]||"7,0",process.env.DBY,process.env.DBLZ]); for (const v of (process.argv[3]||"0,1,2,3").split(",").map(Number)) { const u = await p.evaluate(([t, v]) => window.debugHands(t, v), [t, v]); fs.writeFileSync(`${root}/build/dbg/v${v}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
  await b.close(); server.close(); })();
