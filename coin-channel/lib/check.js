// node check.js player.html fromSec toSec out.jpg  -> contact sheet of each scene's final frame + cue report
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [, , html, a, b, out] = process.argv;
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(html)); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => { const s = document.getElementById('s'); s.setAttribute('width', 1280); s.setAttribute('height', 720); });
  const rep = await p.evaluate(() => sceneReport());
  const miss = await p.evaluate(() => MISSING_CUES);
  const list = rep.filter(([s]) => s >= +a && s < +b);
  console.log('scenes', list.length, 'missing cues', JSON.stringify(miss));
  list.forEach(([s, e, at]) => console.log(s.toFixed(2), (e - s).toFixed(2), at));
  const tiles = [];
  for (const [s, e] of list) { const t = Math.max(s, e - 0.12); await p.evaluate(t => renderAt(t), t); tiles.push([t, (await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64')]); }
  const cols = 3, w = 420, h = 236; const rows = Math.ceil(tiles.length / cols);
  await p.setViewportSize({ width: cols * w, height: rows * h });
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px);background:#000">${tiles.map(([t, d]) => `<div style="position:relative"><img src="data:image/jpeg;base64,${d}" style="width:${w}px;height:${h}px;display:block"><b style="position:absolute;left:4px;top:2px;color:red;font:14px sans-serif;background:#fff">${t.toFixed(1)}</b></div>`).join('')}</body>`);
  console.log('missing after render', JSON.stringify(await (async () => { const pg = await br.newPage(); await pg.goto('file://' + path.resolve(html)); await pg.evaluate(() => document.fonts.ready); return pg.evaluate(([a, b]) => { for (let t = a; t < b; t += 0.25) renderAt(t); return MISSING_CUES; }, [+a, +b]); })()));
  await p.screenshot({ path: out, fullPage: true }); console.log('errors', JSON.stringify(errs.slice(0, 5)));
  await br.close();
})();
