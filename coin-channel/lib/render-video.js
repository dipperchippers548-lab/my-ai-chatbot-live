// node render-video.js player.html out.mp4 startSec endSec audio.mp3 [fps] [stillsDir]
const { chromium } = require('playwright'); const path = require('path'); const { spawn } = require('child_process'); const fs = require('fs');
(async () => {
  const [, , html, out, a, b, audio, fpsArg = 30, stills] = process.argv; const fps = +fpsArg, t0 = +a, t1 = +b;
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve(html)); await p.evaluate(() => document.fonts.ready);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-ss', String(t0), '-t', String(t1 - t0), '-i', audio,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round((t1 - t0) * fps);
  if (stills) fs.mkdirSync(stills, { recursive: true });
  for (let i = 0; i < n; i++) {
    const t = t0 + i / fps;
    await p.evaluate(t => renderAt(t), t);
    const buf = await p.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (stills && i % fps === 0) fs.writeFileSync(`${stills}/t${t.toFixed(1)}.jpg`, buf);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close(); console.log('done', n, 'frames');
})();
