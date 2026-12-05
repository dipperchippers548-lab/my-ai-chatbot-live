// "Why Castles Wore Wet Cow Skins" - 2D bean-head cartoon cards in a saturated 3D world (Ricks Clips style study).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const W = 1080, H = 1920, FPS = 30;
await document.fonts.load('70px "Archivo Black"');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.localClippingEnabled = true; renderer.setClearColor(0x000000, 0);
const out = document.getElementById('out'); out.width = W; out.height = H; const og = out.getContext('2d');
const bc = document.createElement('canvas'); bc.width = 270; bc.height = 480; const bg2 = bc.getContext('2d');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const pop = x => x <= 0 ? 0.0001 : Math.min(1, x / .1) * (1 + .25 * Math.exp(-x * 6) * Math.sin(x * 22));
const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const rep = (t, x, y) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };
// ---------- materials ----------
const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (c, map = null) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, map });
const INK = new THREE.Color(0x1e1418);
const inkMat = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { px: { value: 3.0 }, res: { value: new THREE.Vector2(W, H) }, col: { value: INK } },
  vertexShader: 'uniform float px; uniform vec2 res; void main(){ vec4 c = projectionMatrix * modelViewMatrix * vec4(position,1.); vec3 n = normalize(normalMatrix * normal); vec2 cn = (projectionMatrix * vec4(n,0.)).xy; float l = length(cn); if (l > 1e-5) cn /= l; c.xy += cn * px * 2. / res * c.w; gl_Position = c; }',
  fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor = vec4(col,1.); }' });
const add = (p, geo, m, x = 0, y = 0, z = 0, ink = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (ink) o.add(new THREE.Mesh(geo, inkMat)); p.add(o); return o; };
const rb = (w, h, d, r = .06) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001));
// ---------- textures ----------
const noiseFill = (g, w, h, n, a, seed = 3) => { const r = rng(seed); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${r() * a})`; g.fillRect(r() * w, r() * h, 2 + r() * 10, 1 + r() * 4); } };
const stoneT = ctex(512, 512, (g) => { g.fillStyle = '#6f665d'; g.fillRect(0, 0, 512, 512); const r = rng(11);
  for (let y = 0; y < 512; y += 64) { let x = (y / 64) % 2 ? -50 : 0; while (x < 512) { const w = 90 + r() * 60; const v = 150 + r() * 30 | 0; g.fillStyle = `rgb(${v + 12},${v + 4},${v - 10})`; g.fillRect(x + 4, y + 4, w - 8, 56); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x + 4, y + 4, w - 8, 8); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(x + 4, y + 50, w - 8, 10); x += w; } }
  noiseFill(g, 512, 512, 1600, .08); });
const plankT = ctex(512, 512, (g) => { const r = rng(5); for (let x = 0; x < 512; x += 64) { const v = 120 + r() * 25 | 0; g.fillStyle = `rgb(${v + 20},${v - 20},${v - 60})`; g.fillRect(x, 0, 64, 512); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 0, 5, 512); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(60,30,10,.18)'; g.fillRect(x + 10 + r() * 40, r() * 512, 2, 40 + r() * 80); } }
  for (const y of [90, 420]) { g.fillStyle = '#3b3a40'; g.fillRect(0, y, 512, 34); g.fillStyle = '#9a9aa4'; for (let x = 24; x < 512; x += 64) { g.beginPath(); g.arc(x, y + 17, 6, 0, 7); g.fill(); } } });
const grassT = ctex(256, 256, (g) => { g.fillStyle = '#6aa83c'; g.fillRect(0, 0, 256, 256); const r = rng(9); for (let i = 0; i < 700; i++) { g.strokeStyle = r() < .5 ? 'rgba(40,90,20,.35)' : 'rgba(170,220,90,.35)'; g.lineWidth = 2; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 6, y - 6 - r() * 8); g.stroke(); } });
const dirtT = ctex(256, 256, (g) => { g.fillStyle = '#9a7650'; g.fillRect(0, 0, 256, 256); noiseFill(g, 256, 256, 900, .18, 4); const r = rng(2); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(70,50,30,.35)'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 4 + r() * 8, 2 + r() * 4, 0, 0, 7); g.fill(); } });
const mudT = ctex(512, 512, (g) => { g.fillStyle = '#5a3c26'; g.fillRect(0, 0, 512, 512); const r = rng(8); for (let i = 0; i < 18; i++) { const x = r() * 512, y = r() * 512; g.fillStyle = 'rgba(40,28,20,.6)'; g.beginPath(); g.ellipse(x, y, 30 + r() * 60, 14 + r() * 30, r() * 3, 0, 7); g.fill(); g.fillStyle = 'rgba(170,200,230,.35)'; g.beginPath(); g.ellipse(x + 6, y - 4, 18 + r() * 30, 5 + r() * 8, r() * 3, 0, 7); g.fill(); } noiseFill(g, 512, 512, 900, .15, 6); });
function hideBlob(g, cx, cy, rx, ry, seed, base) { const r = rng(seed); g.save(); g.beginPath(); const N = 22, pts = [];
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, k = .78 + r() * .3 + (i % 5 === 0 ? .18 : 0); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  g.moveTo(...pts[0]); for (let i = 1; i <= N; i++) { const p = pts[i % N], q = pts[(i - 1) % N]; g.quadraticCurveTo(q[0], q[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.closePath();
  g.fillStyle = base; g.fill(); g.clip();
  for (let i = 0; i < 6; i++) { g.fillStyle = r() < .6 ? '#2a1f1c' : '#6a4026'; g.beginPath(); g.ellipse(cx + (r() - .5) * rx * 1.6, cy + (r() - .5) * ry * 1.6, rx * (.15 + r() * .25), ry * (.12 + r() * .22), r() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(40,30,40,.28)'; g.fillRect(cx - rx * 1.2, cy - ry * 1.2, rx * 2.4, ry * 2.4); // wet darkening
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { const x = cx + (r() - .5) * rx * 1.3; g.beginPath(); g.moveTo(x, cy - ry * .8); g.quadraticCurveTo(x + 10, cy, x - 6, cy + ry * .6); g.stroke(); }
  g.restore(); g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i <= N; i++) { const p = pts[i % N], q = pts[(i - 1) % N]; g.quadraticCurveTo(q[0], q[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.closePath(); g.strokeStyle = '#271923'; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#c8c4be'; for (let i = 0; i < N; i += 2) { const [x, y] = pts[i]; g.beginPath(); g.arc(lerp(x, cx, .08), lerp(y, cy, .08), 5, 0, 7); g.fill(); g.strokeStyle = '#271923'; g.lineWidth = 2; g.stroke(); } }
const gateHideT = ctex(1024, 1200, (g) => { g.clearRect(0, 0, 1024, 1200); const r = rng(21); const bases = ['#e8dccb', '#9a6a40', '#d9c8b0', '#7a4c2c', '#efe4d4'];
  let k = 0; for (let y = 140; y < 1200; y += 300) for (let x = 150; x < 1024; x += 300) { hideBlob(g, x + (r() - .5) * 60, y + (r() - .5) * 50, 210, 190, 30 + k, bases[k % bases.length]); k++; }
  g.strokeStyle = 'rgba(150,200,240,.5)'; g.lineWidth = 4; for (let i = 0; i < 40; i++) { const x = r() * 1024, y = r() * 1150; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 20 + r() * 40); g.stroke(); } });
const oneHideT = ctex(512, 512, (g) => { g.fillStyle = '#b89a78'; g.fillRect(0, 0, 512, 512); hideBlob(g, 256, 256, 220, 200, 77, '#e0d2be'); });
const stripeT = (a, b, n = 8) => ctex(256, 64, g => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 256 / n, 0, 256 / n, 64); } });
const radial = (stops, s = 128) => ctex(s, s, g => { const rg = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); stops.forEach(([o, c]) => rg.addColorStop(o, c)); g.fillStyle = rg; g.fillRect(0, 0, s, s); });
const glowT = radial([[0, 'rgba(255,210,140,1)'], [.25, 'rgba(255,150,60,.55)'], [1, 'rgba(255,90,20,0)']]);
const flameT = ctex(128, 160, g => { g.translate(64, 100); for (const [s, c] of [[1, 'rgba(255,90,20,.85)'], [.72, 'rgba(255,160,40,.95)'], [.42, 'rgba(255,240,170,1)']]) { g.beginPath(); g.moveTo(0, -95 * s); g.bezierCurveTo(40 * s, -40 * s, 55 * s, 10 * s, 50 * s, 30 * s); g.bezierCurveTo(42 * s, 60 * s, -42 * s, 60 * s, -50 * s, 30 * s); g.bezierCurveTo(-55 * s, 10 * s, -40 * s, -40 * s, 0, -95 * s); g.fillStyle = c; g.fill(); } });
const puffT = ctex(128, 128, g => { const r = rng(4); for (let i = 0; i < 7; i++) { const x = 64 + (r() - .5) * 40, y = 64 + (r() - .5) * 30, rr = 26 + r() * 20; const rg = g.createRadialGradient(x, y, 0, x, y, rr); rg.addColorStop(0, 'rgba(255,255,255,.75)'); rg.addColorStop(.6, 'rgba(255,255,255,.45)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); } });
const sparkT = radial([[0, 'rgba(255,255,230,1)'], [.3, 'rgba(255,200,80,.9)'], [1, 'rgba(255,120,20,0)']], 32);
const starT = ctex(64, 64, g => { g.translate(32, 32); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 5 : 30; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
const dropT = ctex(32, 32, g => { g.fillStyle = '#9fd6ff'; g.beginPath(); g.arc(16, 16, 12, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(12, 12, 4, 0, 7); g.fill(); });
const mudDropT = ctex(32, 32, g => { g.fillStyle = '#4a3020'; g.beginPath(); g.arc(16, 16, 13, 0, 7); g.fill(); });
const stinkT = ctex(64, 256, g => { g.lineCap = 'round'; for (const [w, c] of [[16, '#271923'], [8, '#8fd04a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(32, 240); for (let y = 240; y > 16; y -= 8) g.lineTo(32 + Math.sin(y / 22) * 16, y); g.stroke(); } });
const flyT = ctex(32, 32, g => { g.fillStyle = 'rgba(220,230,255,.8)'; g.beginPath(); g.ellipse(10, 10, 8, 5, -.5, 0, 7); g.ellipse(22, 10, 8, 5, .5, 0, 7); g.fill(); g.fillStyle = '#16121a'; g.beginPath(); g.arc(16, 18, 6, 0, 7); g.fill(); });
const signT = (text, w = 1024, h = 300, fg = '#3a2214') => ctex(w, h, g => { g.fillStyle = '#271923'; g.beginPath(); g.roundRect(0, 0, w, h, 34); g.fill(); g.fillStyle = '#c8955a'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 26); g.fill();
  g.strokeStyle = 'rgba(90,50,20,.25)'; g.lineWidth = 6; for (let y = 40; y < h; y += 46) { g.beginPath(); g.moveTo(30, y); g.lineTo(w - 30, y); g.stroke(); }
  let px = 170; do { g.font = px + 'px "Archivo Black"'; px -= 6; } while (g.measureText(text).width > w - 120); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 8); });
// ---------- 2D character cards ----------
const PLUM = '#271923', SKIN = '#F2E9E9';
const FACES = { neutral: { eyes: 'lid', brow: 0, mouth: 'line' }, determined: { eyes: 'lid', brow: .3, mouth: 'line' }, smug: { eyes: 'lidlow', brow: 'one', mouth: 'smirk' },
  shock: { eyes: 'ring', brow: -.3, by: -16, mouth: 'o' }, happy: { eyes: 'arc', brow: -.1, mouth: 'smile' }, laugh: { eyes: 'closed', brow: -.2, by: -6, mouth: 'grin' },
  angry: { eyes: 'lid', brow: .55, mouth: 'frown' }, disgust: { eyes: 'squint', brow: .4, mouth: 'wavy' }, worried: { eyes: 'lid', brow: -.45, mouth: 'wavy', sweat: true },
  talk: { eyes: 'lid', brow: .15, mouth: 'open' }, panic: { eyes: 'ring', brow: -.5, by: -18, mouth: 'scream', sweat: true }, chew: { eyes: 'arc', brow: 0, mouth: 'chew' } };
function drawPerson(o) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 1280; const g = c.getContext('2d'); g.lineJoin = g.lineCap = 'round';
  const cx = 320, hy = 300, hr = 158, tips = {};
  const st = (w = 12, col = PLUM) => { g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  // legs
  const step = o.step || 0;
  for (const s of [-1, 1]) { const fx = cx + s * 58 + s * step * 26; g.beginPath(); g.moveTo(cx + s * 46, 760); g.lineTo(fx, 1222); st(15); g.beginPath(); g.ellipse(fx + s * 14, 1230, 30, 15, 0, 0, 7); g.fillStyle = PLUM; g.fill(); }
  // torso (bean)
  const torso = () => { g.beginPath(); g.moveTo(cx, 425); g.bezierCurveTo(cx + 85, 425, cx + 125, 480, cx + 138, 600); g.bezierCurveTo(cx + 152, 725, cx + 112, 808, cx, 808); g.bezierCurveTo(cx - 112, 808, cx - 152, 725, cx - 138, 600); g.bezierCurveTo(cx - 125, 480, cx - 85, 425, cx, 425); g.closePath(); };
  torso(); g.fillStyle = o.top; g.fill(); g.save(); torso(); g.clip(); costume(g, o, cx); const lg = g.createLinearGradient(cx - 150, 0, cx + 150, 0); lg.addColorStop(0, 'rgba(255,255,255,.10)'); lg.addColorStop(.55, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = lg; g.fillRect(0, 400, 640, 420); if (o.soot) soot(g, cx, 620, 7); g.restore(); torso(); st(12);
  // head
  g.beginPath(); g.arc(cx, hy, hr, 0, 7); g.fillStyle = o.skin || SKIN; g.fill();
  g.save(); g.beginPath(); g.arc(cx, hy, hr, 0, 7); g.clip(); const rg = g.createRadialGradient(cx - 50, hy - 70, 40, cx, hy, hr + 10); rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(1, 'rgba(110,70,100,.16)'); g.fillStyle = rg; g.fillRect(0, 0, 640, 640);
  if (o.hair) { g.fillStyle = o.hair; g.beginPath(); g.moveTo(cx - hr - 10, hy - 10); g.quadraticCurveTo(cx - hr + 20, hy - 90, cx - 40, hy - 92); g.quadraticCurveTo(cx + 60, hy - 100, cx + hr + 10, hy - 30); g.lineTo(cx + hr + 10, hy - hr - 20); g.lineTo(cx - hr - 10, hy - hr - 20); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 5; g.stroke(); }
  if (o.soot) soot(g, cx, hy, 6); g.restore(); g.beginPath(); g.arc(cx, hy, hr, 0, 7); st(12);
  face(g, o, cx, hy, hr);
  hat(g, o, cx, hy, hr);
  // arms on top, props in hands
  for (const s of [-1, 1]) { const a = s < 0 ? o.armL : o.armR, prop = s < 0 ? o.propL : o.propR; const sx = cx + s * 118, sy = 520; let hx, hy2;
    if (a && typeof a === 'object') { hx = a.x; hy2 = a.y; } else { const an = a ?? .18; hx = sx + s * Math.sin(an) * 250; hy2 = sy + Math.cos(an) * 250; }
    if (prop) drawProp(g, prop, sx, sy, hx, hy2, s, tips, o);
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(hx, hy2); st(13); g.beginPath(); g.arc(hx, hy2, 17, 0, 7); g.fillStyle = PLUM; g.fill(); tips[s < 0 ? 'Lh' : 'Rh'] = [hx, hy2]; }
  if (o.dust) { g.fillStyle = 'rgba(80,70,70,.6)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(cx - 60 + i * 40, 1180 + (i % 2) * 20, 22, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.tips = tips; return t;
}
function soot(g, x, y, n) { const r = rng(n * 13); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(45,35,35,${.35 + r() * .3})`; g.beginPath(); g.ellipse(x + (r() - .5) * 220, y + (r() - .5) * 200, 18 + r() * 40, 10 + r() * 24, r() * 3, 0, 7); g.fill(); } }
function costume(g, o, cx) {
  const r = rng(3);
  if (o.pattern === 'mail') { for (let y = 440, row = 0; y < 820; y += 20, row++) for (let x = (row % 2) * 13; x < 640; x += 26) { g.beginPath(); g.arc(x, y, 13, 0, Math.PI); g.strokeStyle = 'rgba(40,40,55,.5)'; g.lineWidth = 3; g.stroke(); } }
  if (o.pattern === 'leather') { g.setLineDash([10, 10]); g.strokeStyle = 'rgba(40,20,10,.55)'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 78, 470); g.lineTo(cx + s * 92, 800); g.stroke(); } g.setLineDash([]);
    g.beginPath(); g.moveTo(cx - 52, 425); g.lineTo(cx + 52, 425); g.lineTo(cx, 535); g.closePath(); g.fillStyle = '#ecdfc4'; g.fill(); g.strokeStyle = PLUM; g.lineWidth = 6; g.stroke();
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(60,30,10,.18)'; g.beginPath(); g.ellipse(cx + (r() - .5) * 260, 450 + r() * 350, 8 + r() * 20, 4 + r() * 10, r() * 3, 0, 7); g.fill(); } }
  if (o.tabard) { g.fillStyle = o.tabard; g.fillRect(cx - 64, 420, 128, 400); g.strokeStyle = PLUM; g.lineWidth = 6; g.strokeRect(cx - 64, 420, 128, 400);
    if (o.emblem === 'tower') { g.fillStyle = '#f2c230'; g.beginPath(); g.arc(cx, 575, 38, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = PLUM; g.fillRect(cx - 14, 556, 28, 36); g.fillRect(cx - 20, 550, 10, 10); g.fillRect(cx - 5, 550, 10, 10); g.fillRect(cx + 10, 550, 10, 10); }
    if (o.emblem === 'slash') { g.save(); g.beginPath(); g.rect(cx - 64, 420, 128, 400); g.clip(); g.strokeStyle = '#1a1418'; g.lineWidth = 34; g.beginPath(); g.moveTo(cx - 90, 470); g.lineTo(cx + 90, 760); g.stroke(); g.restore(); } }
  if (o.pattern === 'robe') { g.fillStyle = '#f4efe6'; g.fillRect(cx - 34, 420, 68, 400); g.beginPath(); g.ellipse(cx, 440, 150, 48, 0, 0, 7); g.fill(); g.fillStyle = '#1a1418'; for (let i = 0; i < 26; i++) { const x = i < 12 ? cx + (r() - .5) * 52 : cx + (r() - .5) * 270, y = i < 12 ? 470 + r() * 330 : 410 + r() * 60; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 12); g.lineTo(x + 4, y + 12); g.fill(); }
    g.strokeStyle = PLUM; g.lineWidth = 5; g.strokeRect(cx - 34, 480, 68, 360); g.fillStyle = '#f2c230'; g.fillRect(cx - 150, 680, 300, 26); g.strokeRect(cx - 150, 680, 300, 26); }
  if (o.pattern === 'advisor') { g.strokeStyle = '#6a3a8a'; g.lineWidth = 40; g.beginPath(); g.moveTo(cx - 150, 450); g.lineTo(cx + 150, 790); g.stroke(); g.strokeStyle = '#f2c230'; g.lineWidth = 11; g.setLineDash([16, 7]); g.beginPath(); g.arc(cx, 440, 100, .45, Math.PI - .45); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#f2c230'; g.beginPath(); g.arc(cx, 545, 20, 0, 7); g.fill(); g.strokeStyle = PLUM; g.lineWidth = 5; g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(cx - 70, 600 + i * 50, 9, 0, 7); g.fill(); } }
  if (o.belt) { g.fillStyle = o.belt; g.fillRect(cx - 160, 690, 320, 30); g.fillStyle = '#d8b040'; g.fillRect(cx - 18, 686, 36, 38); g.strokeStyle = PLUM; g.lineWidth = 5; g.strokeRect(cx - 18, 686, 36, 38); }
}
function face(g, o, cx, hy, hr) {
  const f = FACES[o.face] || FACES.neutral, ey = hy + 18, blink = o.blink && ['lid', 'lidlow'].includes(f.eyes);
  for (const s of [-1, 1]) { const x = cx + s * 58; g.fillStyle = PLUM; g.strokeStyle = PLUM;
    const e = blink ? 'blink' : f.eyes;
    if (e === 'lid' || e === 'lidlow') { const lo = e === 'lidlow' ? 10 : 0; g.beginPath(); g.ellipse(x, ey - 6 + lo, 23, e === 'lidlow' ? 20 : 30, 0, 0, Math.PI); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x - 33, ey - 7 + lo); g.quadraticCurveTo(x, ey - 13 + lo, x + 33, ey - 7 + lo); g.lineWidth = 10; g.stroke(); }
    if (e === 'blink') { g.beginPath(); g.moveTo(x - 30, ey + 4); g.quadraticCurveTo(x, ey + 12, x + 30, ey + 4); g.lineWidth = 10; g.stroke(); }
    if (e === 'ring') { g.beginPath(); g.arc(x, ey, 33, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 9; g.stroke(); g.fillStyle = PLUM; g.beginPath(); g.arc(x, ey + 5, 11, 0, 7); g.fill(); }
    if (e === 'arc') { g.beginPath(); g.arc(x, ey + 12, 22, Math.PI + .15, -.15); g.lineWidth = 10; g.stroke(); }
    if (e === 'closed') { g.beginPath(); g.moveTo(x - 26, ey + 8); g.lineTo(x, ey - 12); g.lineTo(x + 26, ey + 8); g.lineWidth = 10; g.stroke(); }
    if (e === 'squint') { g.beginPath(); g.moveTo(x - s * 24, ey - 15); g.lineTo(x + s * 18, ey); g.lineTo(x - s * 24, ey + 15); g.lineWidth = 10; g.stroke(); }
    // tapered brow
    let b = f.brow, by = ey - 58 + (f.by || 0); if (b === 'one') { b = s < 0 ? -.3 : .15; by += s < 0 ? -14 : 4; }
    const xi = x - s * 28, xo = x + s * 36, yi = by + b * 34, yo = by - b * 16;
    g.beginPath(); g.moveTo(xo, yo - 4); g.quadraticCurveTo((xo + xi) / 2, Math.min(yi, yo) - 12, xi, yi - 8); g.lineTo(xi, yi + 8); g.quadraticCurveTo((xo + xi) / 2, Math.min(yi, yo) + 4, xo, yo + 4); g.closePath(); g.fillStyle = PLUM; g.fill(); }
  const my = hy + 98; g.strokeStyle = PLUM; g.fillStyle = PLUM; g.lineWidth = 9; g.beginPath(); const m = f.mouth;
  if (m === 'line') { g.moveTo(cx - 17, my); g.lineTo(cx + 17, my); g.stroke(); }
  if (m === 'smirk') { g.moveTo(cx - 22, my + 2); g.quadraticCurveTo(cx + 4, my + 9, cx + 28, my - 9); g.stroke(); }
  if (m === 'o') { g.ellipse(cx, my + 2, 12, 16, 0, 0, 7); g.fill(); }
  if (m === 'open') { g.ellipse(cx, my + 2, 22, 15, 0, 0, 7); g.fill(); }
  if (m === 'smile') { g.arc(cx, my - 16, 26, .35, Math.PI - .35); g.stroke(); }
  if (m === 'frown') { g.arc(cx, my + 20, 22, Math.PI + .45, -.45); g.stroke(); }
  if (m === 'wavy') { g.moveTo(cx - 26, my); g.quadraticCurveTo(cx - 13, my - 10, cx, my); g.quadraticCurveTo(cx + 13, my + 10, cx + 26, my); g.stroke(); }
  if (m === 'chew') { g.ellipse(cx + 8, my, 18, 10, .2, 0, 7); g.fill(); }
  if (m === 'grin' || m === 'scream') { if (m === 'grin') { g.moveTo(cx - 40, my - 14); g.lineTo(cx + 40, my - 14); g.quadraticCurveTo(cx + 38, my + 46, cx, my + 46); g.quadraticCurveTo(cx - 38, my + 46, cx - 40, my - 14); } else g.ellipse(cx, my + 12, 26, 36, 0, 0, 7); g.fill(); g.fillStyle = '#d4505a'; g.beginPath(); g.ellipse(cx, my + (m === 'grin' ? 30 : 34), 19, 10, 0, 0, 7); g.fill(); }
  if (o.stache) { g.lineWidth = 16; g.strokeStyle = PLUM; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx, my - 24); g.bezierCurveTo(cx + s * 24, my - 36, cx + s * 56, my - 28, cx + s * 64, my - 12); g.quadraticCurveTo(cx + s * 70, my - 2, cx + s * 56, my - 4); g.stroke(); } }
  if (o.goatee) { g.beginPath(); g.moveTo(cx - 18, my + 20); g.lineTo(cx + 18, my + 20); g.lineTo(cx + 2, my + 66); g.closePath(); g.fillStyle = PLUM; g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 34, my - 16); g.quadraticCurveTo(cx, my - 30, cx + 34, my - 16); g.stroke(); }
  if (f.sweat || o.sweat) { g.beginPath(); const x = cx + 118, y = hy - 70; g.moveTo(x, y - 34); g.quadraticCurveTo(x + 26, y + 4, x, y + 14); g.quadraticCurveTo(x - 26, y + 4, x, y - 34); g.fillStyle = '#8fd0f0'; g.fill(); g.lineWidth = 6; g.stroke(); }
}
function hat(g, o, cx, hy, hr) {
  const out = (w = 11) => { g.strokeStyle = PLUM; g.lineWidth = w; g.stroke(); };
  if (o.hat === 'cap') { g.beginPath(); g.moveTo(cx - hr - 16, hy - 40); g.bezierCurveTo(cx - hr + 10, hy - 235, cx + hr - 30, hy - 225, cx + hr + 70, hy - 160); g.lineTo(cx + hr + 10, hy - 50); g.quadraticCurveTo(cx, hy - 22, cx - hr - 16, hy - 40); g.closePath(); g.fillStyle = '#3d8a3a'; g.fill(); out();
    g.beginPath(); g.moveTo(cx - hr - 16, hy - 40); g.quadraticCurveTo(cx, hy - 22, cx + hr + 10, hy - 50); g.lineTo(cx + hr + 4, hy - 82); g.quadraticCurveTo(cx, hy - 58, cx - hr - 10, hy - 74); g.closePath(); g.fillStyle = '#2c6a2a'; g.fill(); out(8);
    g.save(); g.translate(cx + 40, hy - 150); g.rotate(-.9); g.beginPath(); g.ellipse(0, -70, 22, 85, 0, 0, 7); g.fillStyle = '#d8402e'; g.fill(); out(7); g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -140); out(4); g.restore(); }
  if (o.hat === 'crown') { g.beginPath(); g.moveTo(cx - 118, hy - 100); g.lineTo(cx - 128, hy - 220); g.lineTo(cx - 64, hy - 160); g.lineTo(cx, hy - 245); g.lineTo(cx + 64, hy - 160); g.lineTo(cx + 128, hy - 220); g.lineTo(cx + 118, hy - 100); g.closePath(); const lg = g.createLinearGradient(cx - 120, 0, cx + 120, 0); lg.addColorStop(0, '#ffd84a'); lg.addColorStop(1, '#d89a1a'); g.fillStyle = lg; g.fill(); out();
    for (const [x, y, c] of [[cx - 60, hy - 122, '#d8283a'], [cx, hy - 122, '#2f7ad8'], [cx + 60, hy - 122, '#d8283a']]) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fillStyle = c; g.fill(); out(5); } for (const [x, y] of [[cx - 128, hy - 220], [cx, hy - 245], [cx + 128, hy - 220]]) { g.beginPath(); g.arc(x, y, 12, 0, 7); g.fillStyle = '#ffd84a'; g.fill(); out(5); } }
  if (o.hat === 'tall') { g.beginPath(); g.moveTo(cx - 118, hy - 112); g.lineTo(cx - 92, hy - 285); g.quadraticCurveTo(cx, hy - 300, cx + 92, hy - 285); g.lineTo(cx + 118, hy - 112); g.closePath(); g.fillStyle = '#4a2a6a'; g.fill(); out(); g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(cx - 113, hy - 150); g.lineTo(cx + 113, hy - 150); g.lineTo(cx + 110, hy - 176); g.lineTo(cx - 110, hy - 176); g.closePath(); g.fill(); out(6);
    g.beginPath(); g.ellipse(cx, hy - 110, 178, 34, 0, 0, 7); g.fillStyle = '#3a1f56'; g.fill(); out(); if (o.smoke) { g.fillStyle = 'rgba(70,60,60,.7)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(cx - 20 + i * 18, hy - 310 - i * 26, 22 + i * 4, 0, 7); g.fill(); } } }
  if (o.hat === 'kettle') { g.beginPath(); g.ellipse(cx, hy - 62, hr + 4, 118, 0, Math.PI, 0); g.closePath(); g.fillStyle = '#a3abb6'; g.fill(); out(); g.beginPath(); g.ellipse(cx, hy - 62, hr + 74, 30, 0, 0, 7); g.fillStyle = '#8a929e'; g.fill(); out(); g.beginPath(); g.ellipse(cx - 40, hy - 130, 60, 30, -.3, Math.PI + .3, -.2); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 8; g.stroke(); }
  if (o.hat === 'iron') { g.beginPath(); g.ellipse(cx, hy - 52, hr + 8, 150, 0, Math.PI, 0); g.closePath(); g.fillStyle = '#4c505c'; g.fill(); out(); g.fillStyle = '#3a3c46'; g.fillRect(cx - hr - 8, hy - 70, 2 * hr + 16, 26); g.strokeStyle = PLUM; g.lineWidth = 8; g.strokeRect(cx - hr - 8, hy - 70, 2 * hr + 16, 26);
    g.beginPath(); g.moveTo(cx - 11, hy - 50); g.lineTo(cx + 11, hy - 50); g.lineTo(cx + 9, hy + 50); g.lineTo(cx - 9, hy + 50); g.closePath(); g.fillStyle = '#4c505c'; g.fill(); out(7); g.beginPath(); g.moveTo(cx - 16, hy - 196); g.lineTo(cx, hy - 250); g.lineTo(cx + 16, hy - 196); g.closePath(); g.fill(); out(7); }
}
function drawProp(g, p, sx, sy, hx, hy, s, tips, o) {
  const dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const line = (x0, y0, x1, y1, w, c) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = PLUM; g.lineWidth = w + 9; g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
  if (p === 'hammer') { const ex = hx + ux * 120, ey = hy + uy * 120; line(hx - ux * 20, hy - uy * 20, ex, ey, 13, '#9a6a34'); g.save(); g.translate(ex, ey); g.rotate(Math.atan2(uy, ux)); g.beginPath(); g.roundRect(-20, -44, 40, 88, 8); g.fillStyle = '#6e7480'; g.fill(); g.strokeStyle = PLUM; g.lineWidth = 8; g.stroke(); g.restore(); }
  if (p === 'sword') { line(hx, hy, hx + ux * 230, hy + uy * 230, 16, '#dfe5ee'); line(hx - uy * 34, hy + ux * 34, hx + uy * 34, hy - ux * 34, 10, '#c8a040'); }
  if (p === 'brush') { const ex = hx + ux * 150, ey = hy + uy * 150; line(hx - ux * 20, hy - uy * 20, ex, ey, 10, '#b88a50'); g.save(); g.translate(ex, ey); g.rotate(Math.atan2(uy, ux)); g.beginPath(); g.roundRect(0, -26, 54, 52, 10); g.fillStyle = '#5a2c0c'; g.fill(); g.strokeStyle = PLUM; g.lineWidth = 7; g.stroke(); g.restore(); }
  if (p === 'farrow' || p === 'arrow') { const ex = hx + ux * 200, ey = hy + uy * 200; line(hx - ux * 40, hy - uy * 40, ex, ey, 7, '#a87a44'); g.beginPath(); g.moveTo(ex + ux * 30, ey + uy * 30); g.lineTo(ex - uy * 14, ey + ux * 14); g.lineTo(ex + uy * 14, ey - ux * 14); g.closePath(); g.fillStyle = '#4c505c'; g.fill(); g.strokeStyle = PLUM; g.lineWidth = 5; g.stroke(); tips[s < 0 ? 'L' : 'R'] = [ex + ux * 20, ey + uy * 20];
    if (p === 'farrow') { g.save(); g.translate(ex + ux * 22, ey + uy * 22); for (const [k, c] of [[1, '#ff6a1a'], [.65, '#ffc23a'], [.35, '#fff3b0']]) { g.beginPath(); g.moveTo(0, -70 * k); g.quadraticCurveTo(34 * k, -10 * k, 0, 26 * k); g.quadraticCurveTo(-34 * k, -10 * k, 0, -70 * k); g.fillStyle = c; g.fill(); } g.restore(); } }
  if (p === 'torch') { line(hx, hy + 30, hx + s * 20, hy - 130, 16, '#8a5a2a'); g.beginPath(); g.ellipse(hx + s * 20, hy - 140, 24, 18, 0, 0, 7); g.fillStyle = '#5a3a20'; g.fill(); g.strokeStyle = PLUM; g.lineWidth = 6; g.stroke(); tips[s < 0 ? 'L' : 'R'] = [hx + s * 20, hy - 160]; }
  if (p === 'leg') { g.save(); g.translate(hx, hy); g.rotate(s * -.6); line(0, 0, 0, -60, 16, '#f4efe6'); g.beginPath(); g.ellipse(0, -110, 46, 60, 0, 0, 7); g.fillStyle = '#b8642a'; g.fill(); g.strokeStyle = PLUM; g.lineWidth = 8; g.stroke(); g.restore(); }
  if (p === 'bucket' || p === 'pour') { const tilt = p === 'pour' ? -s * 1.25 : 0; g.save(); g.translate(hx, hy); g.rotate(tilt);
    g.beginPath(); g.arc(0, 40, 50, Math.PI, 0); g.strokeStyle = PLUM; g.lineWidth = 7; g.stroke();
    g.beginPath(); g.moveTo(-58, 40); g.lineTo(58, 40); g.lineTo(46, 150); g.lineTo(-46, 150); g.closePath(); g.fillStyle = '#9a6a3a'; g.fill(); g.strokeStyle = PLUM; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#4a4c56'; g.fillRect(-55, 62, 110, 12); g.fillRect(-49, 124, 98, 12); g.beginPath(); g.ellipse(0, 42, 54, 12, 0, 0, 7); g.fillStyle = '#6ab8f0'; g.fill(); g.lineWidth = 5; g.stroke(); g.restore();
    const rx = hx + Math.cos(tilt) * (-s * 58) - Math.sin(tilt) * 40, ry = hy + Math.sin(tilt) * (-s * 58) + Math.cos(tilt) * 40; tips[s < 0 ? 'L' : 'R'] = [rx, ry]; }
}
const texCache = new Map();
const personTex = (o) => { const k = JSON.stringify(o); if (!texCache.has(k)) texCache.set(k, drawPerson(o)); return texCache.get(k); };
const allActors = [];
function actor(look, scale = 1) {
  const g = new THREE.Group(); g.userData.isActor = true; g.visible = false;
  const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .35, side: THREE.DoubleSide }); mat.userData.actor = true;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(.95 * scale, 1.9 * scale), mat); plane.geometry.translate(0, .95 * scale, 0); g.add(plane);
  const shM = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false }); shM.userData.actor = true;
  const sh = new THREE.Mesh(new THREE.CircleGeometry(.3 * scale, 20), shM); sh.rotation.x = -Math.PI / 2; sh.position.y = .03; sh.scale.set(1.4, 1, 1); g.add(sh);
  const q = v => v && typeof v === 'object' ? { x: Math.round(v.x), y: Math.round(v.y) } : Math.round((v ?? .18) * 20) / 20;
  const A = { g, plane, sh, scale, look, p: {}, seed: allActors.length * 1.37, tips: {},
    pose(p) { A.p = p; return A; },
    at(x, y, z) { g.position.set(x, y, z); g.visible = true; return A; },
    draw(t, cam, tint) { const p = A.p, o = { ...look, ...p, armL: q(p.armL), armR: q(p.armR) }; if (!p.noBlink && ((t + A.seed) % 3.1) < .1) o.blink = true; delete o.noBlink;
      if (p.talk) { o.face = Math.floor(t * 9 + A.seed) % 2 ? 'talk' : (p.face || 'neutral'); delete o.talk; }
      const tx = personTex(o); if (mat.map !== tx) { mat.map = tx; mat.needsUpdate = true; } A.tips = tx.userData.tips; mat.color.setHex(tint);
      const wp = new THREE.Vector3(); g.getWorldPosition(wp); plane.rotation.y = Math.atan2(cam.position.x - wp.x, cam.position.z - wp.z) - g.rotation.y;
      plane.scale.y = 1 + .012 * Math.sin(t * 3 + A.seed); sh.visible = !p.noShadow; },
    pt(px, py) { plane.updateMatrixWorld(); return plane.localToWorld(new THREE.Vector3((px / 640 - .5) * .95 * scale, (1 - py / 1280) * 1.9 * scale, .01)); } };
  allActors.push(A); return A;
}
const LOOK = {
  hero: { top: '#8b5a2b', pattern: 'leather', belt: '#3b2416', hat: 'cap' },
  lord: { top: '#b0263a', pattern: 'robe', hat: 'crown', hair: '#c8c4c0', stache: true },
  advisor: { top: '#1f7a80', pattern: 'advisor', hat: 'tall', goatee: true },
  soldier: { top: '#9aa1ab', pattern: 'mail', tabard: '#2f5aa8', emblem: 'tower', belt: '#3b2416', hat: 'kettle' },
  enemy: { top: '#4a4e58', pattern: 'mail', tabard: '#b8302a', emblem: 'slash', belt: '#1a1418', hat: 'iron' } };
// ---------- particles (stateless: position is a function of time, so any frame renders alone) ----------
function emitter(scene, tex, n, { add: additive = false, color = 0xffffff, life = 1, seed = 1, f }) {
  const R = rng(seed * 7919 + 3), list = [];
  for (let i = 0; i < n; i++) { const m = new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !additive }); const s = new THREE.Sprite(m); s.visible = false; s.userData.r = [R(), R(), R(), R(), R(), R()]; scene.add(s); list.push(s); }
  const E = { set(t, k = 1, c = {}) { list.forEach((s, i) => { const r = s.userData.r; if (i >= n * k) { s.visible = false; return; } const age = ((t / life) * (.8 + .4 * r[0]) + r[1]) % 1; const p = f(i, age, r, c); if (!p) { s.visible = false; return; }
      s.visible = true; s.position.set(p.x, p.y, p.z); s.scale.set(p.s * (p.sx || 1), p.s, 1); s.material.opacity = p.a ?? 1; s.material.rotation = p.rot || 0; if (p.col !== undefined) s.material.color.setHex(p.col); }); },
    hide() { list.forEach(s => s.visible = false); } };
  (scene.userData.emitters ||= []).push(E); return E;
}
const fadeIO = (age, a = .15) => Math.min(1, age / a) * (1 - age);
function fire(scene, n, seed) {
  const body = emitter(scene, flameT, n, { life: .55, seed, f: (i, age, r, c) => ({ x: c.x + (r[2] - .5) * c.w, y: c.y + age * c.h + (r[3] - .5) * c.w * .2, z: c.z + (r[4] - .5) * c.d, s: c.s * (1 - age * .55) * (.7 + .5 * r[5]), sx: .8, a: fadeIO(age, .12) }) });
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); glow.visible = false; scene.add(glow);
  return { set(t, k, c) { if (k <= 0) { body.hide(); glow.visible = false; return; } body.set(t, k, c); glow.visible = true; glow.position.set(c.x, c.y + c.h * .3, c.z + .05); const gs = (c.glow || c.s * 4) * (.92 + .08 * Math.sin(t * 23 + seed)) * Math.sqrt(k); glow.scale.set(gs, gs, 1); glow.material.opacity = c.ga ?? .8; },
    hide() { body.hide(); glow.visible = false; } };
}
const smokeE = (scene, n, seed, col = 0x4a4440) => emitter(scene, puffT, n, { color: col, life: 3.2, seed, f: (i, age, r, c) => ({ x: c.x + (r[2] - .5) * c.w + (c.drift || 0) * age, y: c.y + age * c.h, z: c.z + (r[3] - .5) * c.d, s: c.s * (.5 + age * 1.6), a: (c.a ?? .8) * fadeIO(age, .1), rot: r[4] * 6 + age }) });
// ---------- world ----------
const smooth = (a, b, x) => ss(a, b, x);
const nz = (x, z) => Math.sin(x * .13 + z * .07) * Math.cos(z * .11 - x * .05) * 1.3 + Math.sin(x * .31 + 1.3) * Math.sin(z * .27 + .4) * .45;
const Hh = (x, z) => { let h = 0; h -= 14 * smooth(5, 46, z); h += 26 * smooth(85, 150, z); h += 14 * smooth(-34, -120, z); h += 9 * smooth(26, 80, Math.abs(x)); const inside = Math.abs(x) < 22 && z > -32 && z < 7; return h + (inside ? 0 : nz(x, z) * smooth(0, 1, (Math.abs(x) - 18) / 6 + Math.max(0, z - 7) / 4 + Math.max(0, -z - 32) / 4)); };
const roadX = z => z > 6 ? Math.sin((z - 6) * .07) * 5 : 0;
const TOD = {
  day: { sky: ['#1f6fd8', '#6fb0f0', '#d4ecfa'], sun: [0xfff2dc, 2.6], sunPos: [25, 40, 30], amb: [0xbfd2ff, .9], fog: ['#cfe3f5', 80, 330], tint: 0xffffff, win: '#2a2430' },
  night: { sky: ['#050a24', '#13245a', '#34498a'], sun: [0x9fb6ff, 1.1], sunPos: [-30, 40, 40], amb: [0x5060a8, .8], fog: ['#1a2a5e', 45, 260], tint: 0x9aa6dc, win: '#ffcf6a', night: true },
  sunrise: { sky: ['#2c3f86', '#e2806e', '#ffd07a'], sun: [0xffb070, 1.55], sunPos: [-40, 18, 60], amb: [0xb49ccc, .75], fog: ['#f2b083', 60, 300], tint: 0xffdcc4, win: '#4a3030', sunDisk: true },
  smoke: { sky: ['#5a5a62', '#8a8584', '#a49c92'], sun: [0xffd0a0, 1.6], sunPos: [-10, 10, 80], amb: [0xb0a8a0, .9], fog: ['#7a746e', 4, 34], tint: 0xa8a29c, win: '#3a3030' } };
function buildWorld() {
  const s = new THREE.Scene(); const ws = { s };
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() } };
  ws.sky = new THREE.Mesh(new THREE.SphereGeometry(380, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top,mid,bot; varying vec3 vp; void main(){ float h = vp.y; vec3 c = h > .12 ? mix(mid, top, smoothstep(.12,.7,h)) : mix(bot, mid, smoothstep(-.05,.12,h)); gl_FragColor = vec4(c,1.);\n#include <colorspace_fragment>\n}' })); ws.sky.renderOrder = -10; s.add(ws.sky); ws.skyU = skyU;
  const sp = []; const r0 = rng(99); for (let i = 0; i < 500; i++) { const a = r0() * 6.28, e = .15 + r0() * 1.3; sp.push(Math.cos(a) * Math.cos(e) * 360, Math.sin(e) * 360, Math.sin(a) * Math.cos(e) * 360); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); ws.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 })); s.add(ws.stars);
  ws.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, g => { const rg = g.createRadialGradient(128, 128, 30, 128, 128, 128); rg.addColorStop(0, 'rgba(220,230,255,.9)'); rg.addColorStop(.36, 'rgba(160,180,255,.25)'); rg.addColorStop(1, 'rgba(120,140,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f4f2e4'; g.beginPath(); g.arc(128, 128, 40, 0, 7); g.fill(); g.fillStyle = 'rgba(180,180,160,.5)'; g.beginPath(); g.arc(116, 118, 9, 0, 7); g.arc(140, 140, 6, 0, 7); g.fill(); }), fog: false, depthWrite: false })); ws.moon.scale.set(90, 90, 1); ws.moon.position.set(-60, 120, 280); s.add(ws.moon);
  ws.sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: ctex(256, 256, g => { const rg = g.createRadialGradient(128, 128, 20, 128, 128, 128); rg.addColorStop(0, 'rgba(255,250,220,1)'); rg.addColorStop(.25, 'rgba(255,220,140,.9)'); rg.addColorStop(.35, 'rgba(255,170,90,.35)'); rg.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256); }), fog: false, depthWrite: false, blending: THREE.AdditiveBlending })); ws.sun.scale.set(150, 150, 1); s.add(ws.sun);
  ws.hemi = new THREE.HemisphereLight(0xffffff, 0x5a4a3a, .6); s.add(ws.hemi); ws.amb = new THREE.AmbientLight(0xffffff, .5); s.add(ws.amb);
  ws.dir = new THREE.DirectionalLight(0xffffff, 2); s.add(ws.dir); s.add(ws.dir.target);
  ws.torchLights = [[-2.3, 5.4, 2.4], [2.3, 5.4, 2.4], [0, 7.6, -.5]].map(p => { const l = new THREE.PointLight(0xff9a40, 0, 10, 2); l.position.set(...p); s.add(l); return l; });
  // terrain
  const tg = new THREE.PlaneGeometry(420, 420, 210, 210); tg.rotateX(-Math.PI / 2); const pa = tg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setY(i, Hh(pa.getX(i), pa.getZ(i))); tg.computeVertexNormals();
  add(s, tg, toon(0xffffff, rep(grassT, 70, 70)), 0, 0, 0, false);
  const rd = new THREE.PlaneGeometry(4, 64, 1, 64); rd.rotateX(-Math.PI / 2); const ra = rd.attributes.position; for (let i = 0; i < ra.count; i++) { const z = ra.getZ(i) + 34, x = ra.getX(i) + roadX(z); ra.setXYZ(i, x, Hh(x, z) + .06, z); } rd.computeVertexNormals(); add(s, rd, toon(0xffffff, rep(dirtT, 1, 16)), 0, 0, 0, false);
  const mud = add(s, new THREE.CircleGeometry(4.2, 32), toon(0xffffff, mudT), 0, .08, 3.6, false); mud.rotation.x = -Math.PI / 2; mud.scale.set(1.3, .75, 1);
  const court = add(s, new THREE.PlaneGeometry(27, 25), toon(0xd8c8a8, rep(dirtT, 6, 6)), 0, .04, -13.5, false); court.rotation.x = -Math.PI / 2;
  // castle
  const st = (w, h) => toon(0xffffff, rep(stoneT, Math.max(1, w / 3), Math.max(1, h / 3)));
  const box = (w, h, d, x, y, z, m) => add(s, rb(w, h, d, .08), m || st(w, h), x, y, z);
  const merlons = (x0, x1, y, z, step = 1.5) => { for (let x = x0; x <= x1 + .01; x += step) box(.85, 1.0, .55, x, y + .5, z, st(1, 1)); };
  for (const sd of [-1, 1]) { box(9.2, 6, 2, sd * 9.4, 3, 0); merlons(sd > 0 ? 5.4 : -13.6, sd > 0 ? 13.6 : -5.4, 6, .75); box(2, 6, 26, sd * 14, 3, -13); merlons(-24, -2, 6, 0); }
  box(30, 6, 2, 0, 3, -26);
  for (const sd of [-1, 1]) { box(3, 9, 4, sd * 3.4, 4.5, 0); for (const [dx, dz] of [[-1, 1.7], [0, 1.7], [1, 1.7]]) box(.8, 1.0, .5, sd * 3.4 + dx * 1.05, 9.5, dz); for (const dz of [0, -1.3]) box(.5, 1.0, .8, sd * 3.4 + sd * 1.25, 9.5, dz);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(.6, 1.1), new THREE.MeshBasicMaterial({ color: 0x2a2430 })); win.position.set(sd * 3.4, 6.4, 2.02); s.add(win); (ws.wins ||= []).push(win); }
  box(3.8, 2.4, 2.6, 0, 5.8, 0); merlons(-1.4, 1.4, 7, 1.05, 1.4);
  ws.gate = add(s, rb(3.8, 4.6, .3, .04), toon(0xffffff, plankT), 0, 2.3, .85);
  const hg = new THREE.PlaneGeometry(4.6, 5.3, 24, 24); const ha = hg.attributes.position; for (let i = 0; i < ha.count; i++) { const x = ha.getX(i), y = ha.getY(i); ha.setZ(i, Math.sin(x * 3.1) * Math.cos(y * 2.3) * .06 + Math.sin(x * 7 + y * 5) * .03); } hg.computeVertexNormals();
  ws.hides = new THREE.Mesh(hg, new THREE.MeshPhongMaterial({ map: gateHideT, transparent: true, alphaTest: .3, shininess: 60, specular: 0x4a4a4a, side: THREE.DoubleSide })); ws.hides.position.set(0, 2.55, 1.13); s.add(ws.hides);
  // torches on the gatehouse
  for (const sd of [-1, 1]) { add(s, new THREE.CylinderGeometry(.07, .05, .7, 8), toon(0x5a3a20), sd * 2.3, 5.1, 2.25); }
  ws.torchFires = [[-2.3, 5.5, 2.25], [2.3, 5.5, 2.25], [-8, 6.7, .7], [8, 6.7, .7]].map((p, i) => ({ p, f: fire(s, 7, 40 + i) }));
  // round towers
  const roundTower = (x, z, h, roof) => { const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g); const body = add(g, new THREE.CylinderGeometry(2.3, 2.5, h, 28), toon(0xffffff, rep(stoneT, 4, h / 3)), 0, h / 2, 0);
    const rf = add(g, new THREE.ConeGeometry(2.9, 4.2, 28), toon(roof), 0, h + 2.1, 0); const pole = add(g, new THREE.CylinderGeometry(.05, .05, 2, 6), toon(0x3a3030), 0, h + 5, 0); const flag = add(g, new THREE.PlaneGeometry(1.5, .8), toon(roof === 0x2f5aa8 ? 0xf2c230 : 0xd83a3a), .78, h + 5.5, 0, false); flag.material.side = THREE.DoubleSide;
    for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.5, .9), new THREE.MeshBasicMaterial({ color: 0x2a2430 })); const a = .2 + i * 1.1; w.position.set(Math.sin(a) * 2.38, h * .45 + i * 2.2, Math.cos(a) * 2.38); w.rotation.y = a; g.add(w); (ws.wins ||= []).push(w); }
    return { g, body, rf, pole, flag, h }; };
  ws.tL = roundTower(-12.5, 3.5, 11, 0x2f5aa8);
  ws.tR = roundTower(12.5, 3.5, 13, 0x8a3ab8);
  ws.tarPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const tarMat = new THREE.MeshPhongMaterial({ color: 0x6a3812, map: rep(stoneT, 4, 4), specular: 0x5a4028, shininess: 30, clippingPlanes: [ws.tarPlane] });
  ws.tar = new THREE.Mesh(new THREE.CylinderGeometry(2.34, 2.54, 13.02, 28), tarMat); ws.tar.position.set(12.5, 6.5, 3.5); s.add(ws.tar);
  ws.charMat = toon(0x3a3030, rep(stoneT, 4, 4));
  ws.charred = new THREE.Mesh(new THREE.CylinderGeometry(2.36, 2.56, 13.04, 28), ws.charMat); ws.charred.position.copy(ws.tar.position); ws.charred.add(new THREE.Mesh(ws.charred.geometry, inkMat)); s.add(ws.charred);
  const scaf = new THREE.Group(); scaf.position.set(12.5, 0, 3.5); s.add(scaf); const wood = toon(0x9a6a3a); for (const [x, z] of [[-1.2, 2.6], [1.2, 2.6], [-1.2, 3.6], [1.2, 3.6]]) add(scaf, new THREE.CylinderGeometry(.08, .08, 4.2, 6), wood, x, 2.1, z); add(scaf, rb(2.8, .15, 1.3), wood, 0, 3.4, 3.1); ws.scaf = scaf;
  ws.fancy = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .75), new THREE.MeshBasicMaterial({ map: signT('FANCIEST TOWER'), transparent: true })); ws.fancy.position.set(9.3, 1.5, 7.6); ws.fancy.rotation.y = -.25; s.add(ws.fancy); add(s, new THREE.CylinderGeometry(.06, .06, 1.6, 6), wood, 9.3, .8, 7.55);
  ws.shoe = new THREE.Group(); ws.shoe.position.set(0, 5.05, 1.55); s.add(ws.shoe); const sb = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .8), new THREE.MeshBasicMaterial({ map: signT('SHOE SHOP'), transparent: true })); sb.position.y = -.45; ws.shoe.add(sb); for (const x of [-1, 1]) add(ws.shoe, new THREE.CylinderGeometry(.015, .015, .5, 4), toon(0x222222), x, .05, 0, false);
  // keep + houses
  box(12, 10, 8, 0, 5, -20); merlons(-5.5, 5.5, 10, -16.2, 1.6);
  for (const [x, z] of [[-6, -16], [6, -16], [-6, -24], [6, -24]]) { add(s, new THREE.CylinderGeometry(1.5, 1.6, 13, 20), toon(0xffffff, rep(stoneT, 3, 4)), x, 6.5, z); add(s, new THREE.ConeGeometry(1.9, 3, 20), toon(0x2f5aa8), x, 14.5, z); }
  for (const [x, z, c] of [[-10, -9, 0xd85a3a], [-10, -15, 0x3a8ad8], [10, -12, 0xd8a03a], [10, -18, 0x5aa85a]]) { box(4, 3.2, 4.5, x, 1.6, z, toon(0xe8dcc4)); const roof = add(s, new THREE.ConeGeometry(3.4, 2.2, 4), toon(c), x, 4.3, z); roof.rotation.y = Math.PI / 4; roof.scale.z = 1.2; }
  // courtyard props
  ws.well = new THREE.Group(); ws.well.position.set(-3.5, 0, -8); s.add(ws.well); add(ws.well, new THREE.CylinderGeometry(1, 1.05, 1, 20), toon(0xffffff, rep(stoneT, 2, 1)), 0, .5, 0); for (const x of [-.9, .9]) add(ws.well, new THREE.CylinderGeometry(.07, .07, 2.2, 6), wood, x, 1.6, 0); const wr = add(ws.well, new THREE.ConeGeometry(1.5, .9, 4), toon(0xb84a2a), 0, 3, 0); wr.rotation.y = Math.PI / 4;
  ws.pile = new THREE.Group(); ws.pile.position.set(-7.5, 0, -6); s.add(ws.pile); const hm = toon(0xffffff, oneHideT); const pr = rng(5); for (let i = 0; i < 7; i++) { const h = add(ws.pile, new THREE.SphereGeometry(1, 20, 12), hm, (pr() - .5) * 1.4, .12 + i * .16, (pr() - .5) * 1.2); h.scale.set(1.3 - i * .08, .14, 1.0 - i * .05); h.rotation.y = pr() * 3; }
  ws.grind = new THREE.Group(); ws.grind.position.set(4, 0, -7); s.add(ws.grind); for (const z of [-.3, .3]) add(ws.grind, rb(.15, 1.1, .15), wood, 0, .55, z); ws.wheel = add(ws.grind, new THREE.CylinderGeometry(.6, .6, .2, 24), toon(0xb0a898, rep(stoneT, 1, 1)), 0, 1.1, 0); ws.wheel.rotation.x = Math.PI / 2;
  for (const [x, z] of [[6, -9], [6.8, -9.4], [-9.5, -4], [9.2, -5]]) add(s, new THREE.CylinderGeometry(.45, .4, 1, 14), toon(0x9a6a3a, rep(plankT, 1, 1)), x, .5, z);
  const bk = () => { const g = new THREE.Group(); add(g, new THREE.CylinderGeometry(.32, .26, .5, 14), toon(0x9a6a3a), 0, .25, 0); const w = new THREE.Mesh(new THREE.CircleGeometry(.29, 14), new THREE.MeshBasicMaterial({ color: 0x5aa8e0 })); w.rotation.x = -Math.PI / 2; w.position.y = .45; g.add(w); s.add(g); return g; };
  ws.buckets = [bk(), bk(), bk()]; ws.buckets[0].position.set(-5.6, 0, -5.4); ws.buckets[1].position.set(-2.2, 0, -7.2); ws.buckets[2].position.set(1.4, 7, .2);
  ws.ladder = new THREE.Group(); s.add(ws.ladder); for (const x of [-.32, .32]) { const rl = add(ws.ladder, new THREE.CylinderGeometry(.05, .05, 4.6, 6), wood, x, 2.3, 0); } for (let i = 0; i < 9; i++) add(ws.ladder, new THREE.CylinderGeometry(.035, .035, .64, 6), wood, 0, .4 + i * .5, 0).rotation.z = Math.PI / 2; ws.ladder.position.set(1.45, 0, 2.3); ws.ladder.rotation.x = -.22;
  // trees, rocks
  const tr = rng(17), treeM = [toon(0x3f8a3a), toon(0x2f7a3a), toon(0x5a9a3a)], trunkM = toon(0x6a4a2a);
  for (let i = 0; i < 90; i++) { const x = (tr() - .5) * 220, z = -100 + tr() * 230; if (Math.abs(x) < 26 && z > -36 && z < 10) continue; if (Math.abs(x - roadX(z)) < 5 && z > 0 && z < 66) continue; if (Math.abs(x) < 22 && z > 44 && z < 70) continue;
    const y = Hh(x, z), k = .8 + tr() * 1.1; add(s, new THREE.CylinderGeometry(.18 * k, .24 * k, 1.4 * k, 6), trunkM, x, y + .7 * k, z); add(s, new THREE.SphereGeometry(1.3 * k, 10, 8), treeM[i % 3], x, y + 2.2 * k, z).scale.y = 1.15; }
  // clouds
  ws.clouds = new THREE.Group(); s.add(ws.clouds); const cr = rng(31); for (let i = 0; i < 14; i++) { const g = new THREE.Group(); for (const [dx, dy, r] of [[-1.2, 0, 1], [0, .45, 1.35], [1.3, 0, 1.05], [.4, -.2, .9]]) add(g, new THREE.SphereGeometry(r, 14, 10), toon(0xffffff), dx, dy, 0, false); const a = cr() * 6.28, d = 160 + cr() * 120; g.position.set(Math.cos(a) * d, 40 + cr() * 50, Math.sin(a) * d); g.scale.setScalar(8 + cr() * 8); g.scale.y *= .6; ws.clouds.add(g); }
  // enemy camp
  const tent = (x, z, a, b) => { const y = Hh(x, z); const t = add(s, new THREE.ConeGeometry(1.9, 2.8, 10, 1, true), new THREE.MeshToonMaterial({ map: stripeT(a, b), gradientMap: grad, side: THREE.DoubleSide }), x, y + 1.3, z); return t; };
  [[-9, 52], [-4, 58], [3, 55], [9, 51], [12, 59], [-13, 59], [6, 62], [-1, 63]].forEach(([x, z], i) => tent(x, z, '#c8342a', i % 2 ? '#f4efe6' : '#2a1f22'));
  ws.campFires = [[-6, 49], [5, 49], [0, 57]].map(([x, z], i) => { const y = Hh(x, z); add(s, rb(1, .25, .3), toon(0x5a3a20), x, y + .12, z); return { p: [x, y + .3, z], f: fire(s, 9, 70 + i) }; });
  for (const [x, z] of [[-11, 47], [11, 47]]) { const y = Hh(x, z); add(s, new THREE.CylinderGeometry(.06, .06, 4, 6), toon(0x3a3030), x, y + 2, z); add(s, new THREE.PlaneGeometry(1.4, 2), toon(0xb8302a), x + .72, y + 3.1, z, false).material.side = THREE.DoubleSide; }
  // crowd of enemy sprites in the camp (static cards)
  ws.crowd = []; const ccr = rng(41); const enemyTex = [personTex({ ...LOOK.enemy, face: 'angry', armR: 2.6, propR: 'farrow' }), personTex({ ...LOOK.enemy, face: 'angry', armR: .4, propR: 'sword' }), personTex({ ...LOOK.enemy, face: 'neutral' })];
  for (let i = 0; i < 26; i++) { const x = (ccr() - .5) * 30, z = 45 + ccr() * 14; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: enemyTex[i % 3], alphaTest: .35 })); sp.center.set(.5, 0); sp.scale.set(.95 * 1.05, 1.9 * 1.05, 1); sp.position.set(x, Hh(x, z), z); s.add(sp); ws.crowd.push(sp); }
  ws.archTex = enemyTex[0];
  // arrows
  const arrowGeo = new THREE.CylinderGeometry(.03, .03, 1.2, 5); arrowGeo.rotateX(Math.PI / 2);
  ws.swarm = new THREE.InstancedMesh(arrowGeo, toon(0x3a2418), 180); ws.swarm.frustumCulled = false; s.add(ws.swarm);
  const swR = rng(53); ws.swarmData = [...Array(180)].map(() => ({ sx: (swR() - .5) * 26, sz: 48 + swR() * 10, ex: (swR() - .5) * 9, ey: 1 + swR() * 5, ez: swR() < .6 ? 1.3 : -6 - swR() * 10, t0: swR() * .9, T: 2.0 + swR() * .5, apex: 16 + swR() * 8 }));
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(180 * 3), 3));
  ws.swarmFl = new THREE.Points(fg, new THREE.PointsMaterial({ map: flameT, size: 1.1, transparent: true, depthWrite: false, fog: false })); ws.swarmFl.frustumCulled = false; s.add(ws.swarmFl);
  ws.swarmGl = new THREE.Points(fg, new THREE.PointsMaterial({ map: glowT, size: 3.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: .7 })); ws.swarmGl.frustumCulled = false; s.add(ws.swarmGl);
  const mkArrow = () => { const g = new THREE.Group(); add(g, new THREE.CylinderGeometry(.03, .03, 1.1, 6), toon(0x8a5a2a), 0, 0, 0); const hd = add(g, new THREE.ConeGeometry(.07, .18, 6), toon(0x4c505c), 0, -.6, 0); hd.rotation.x = Math.PI; for (const a of [0, Math.PI / 2]) { const fl = add(g, new THREE.PlaneGeometry(.14, .26), toon(0xd83a3a), 0, .45, 0, false); fl.rotation.y = a; fl.material.side = THREE.DoubleSide; } s.add(g); g.visible = false; return g; };
  const sr = rng(61); ws.stuck = [...Array(14)].map((_, i) => ({ g: mkArrow(), x: (sr() - .5) * 3.6, y: .9 + sr() * 3.8, t: 39.3 + i * .07 + sr() * .05, fl: new THREE.Sprite(new THREE.SpriteMaterial({ map: flameT, transparent: true, depthWrite: false })) }));
  ws.stuck.forEach(a => { s.add(a.fl); a.fl.visible = false; });
  ws.stray = mkArrow(); ws.strayFire = fire(s, 10, 91);
  ws.falling = [...Array(6)].map(() => mkArrow());
  // hay cart
  ws.cart = new THREE.Group(); s.add(ws.cart); add(ws.cart, rb(2.2, .5, 3, .05), toon(0xffffff, rep(plankT, 1, 1)), 0, .9, 0); for (const [x, z] of [[-1.15, -.9], [1.15, -.9], [-1.15, .9], [1.15, .9]]) { const w = add(ws.cart, new THREE.CylinderGeometry(.5, .5, .14, 16), toon(0x5a3a20), x, .5, z); w.rotation.z = Math.PI / 2; }
  ws.hay = add(ws.cart, new THREE.SphereGeometry(1, 18, 12), toon(0xe8c24a), 0, 1.4, 0); ws.hay.scale.set(1.05, .7, 1.45); for (const z of [-1.4, 1.4]) add(ws.cart, new THREE.CylinderGeometry(.05, .05, 1.6, 6), wood, 0, .9, z + Math.sign(z) * .9).rotation.x = Math.PI / 2;
  ws.cartFire = fire(s, 26, 101); ws.cartSmoke = smokeE(s, 22, 103, 0x3a3434); ws.bigSmoke = smokeE(s, 40, 105, 0x5a5654);
  ws.towerFire = fire(s, 46, 111); ws.towerFireTop = fire(s, 30, 113); ws.towerSmoke = smokeE(s, 40, 115, 0x2e2a2a);
  ws.gateSteam = emitter(s, puffT, 40, { color: 0xffffff, life: 2.2, seed: 121, f: (i, age, r, c) => ({ x: (r[2] - .5) * 4.2, y: .6 + r[3] * 4.4 + age * c.h, z: 1.4 + age * .8, s: .6 + age * 2.2, a: c.a * fadeIO(age, .15), rot: r[4] * 6 }) });
  ws.sparkles = emitter(s, starT, 16, { add: true, life: 1.1, seed: 131, f: (i, age, r) => { const a = r[2] * 6.28 * .35 - .6; return { x: 12.5 + Math.sin(a) * 2.5, y: 1 + r[3] * 12, z: 3.5 + Math.cos(a) * 2.5, s: 1.1 * Math.sin(Math.PI * age), a: 1, rot: age } } });
  ws.stinkGate = emitter(s, stinkT, 12, { life: 2.4, seed: 141, f: (i, age, r, c) => ({ x: c.x + (r[2] - .5) * c.w, y: c.y + age * 2.6, z: c.z + (r[3] - .5) * c.d, s: .9, sx: .3, a: fadeIO(age, .25), rot: Math.sin(age * 6 + r[4] * 6) * .2 }) });
  ws.flies = emitter(s, flyT, 8, { life: 1.6, seed: 151, f: (i, age, r, c) => { const a = age * 6.28 * (r[2] < .5 ? 1 : -1) + r[3] * 6; return { x: c.x + Math.cos(a) * (.5 + r[4] * .6), y: c.y + .4 + Math.sin(a * 2) * .25 + r[5] * .6, z: c.z + Math.sin(a) * (.5 + r[4] * .5), s: .16 } } });
  ws.pourE = emitter(s, dropT, 26, { life: .5, seed: 161, f: (i, age, r, c) => ({ x: c.x + (r[2] - .5) * .12 + c.vx * age, y: c.y - 6 * age * age * c.fall, z: c.z + (r[3] - .5) * .12 + (c.vz || 0) * age, s: .1 + r[4] * .07 }) });
  ws.sparks = emitter(s, sparkT, 22, { add: true, life: .35, seed: 171, f: (i, age, r, c) => ({ x: c.x + (r[2] - .3) * 2.2 * age, y: c.y + (r[3] * 1.4 - 1.5 * age) * age, z: c.z + (r[4] - .5) * age, s: .08 * (1 - age) }) });
  ws.splats = emitter(s, mudDropT, 18, { life: .6, seed: 181, f: (i, age, r, c) => ({ x: c.x + (r[2] - .5) * 2.6 * age, y: c.y + (1.6 * age - 3.4 * age * age) + .05, z: c.z + (r[3] - .5) * 1.4 * age, s: .1 + r[4] * .1 }) });
  ws.dust = emitter(s, puffT, 8, { color: 0xe8dccc, life: .5, seed: 191, f: (i, age, r, c) => ({ x: c.x + (r[2] - .5) * .5 * age, y: c.y + (r[3] - .3) * .4 * age, z: c.z + .1, s: .15 + age * .4, a: (1 - age) * .8 }) });
  ws.boilSteamWorld = null;
  ws.actors = { hero: actor(LOOK.hero), lord: actor(LOOK.lord), adv: actor(LOOK.advisor), s1: actor(LOOK.soldier), s2: actor(LOOK.soldier), s3: actor(LOOK.soldier), e1: actor(LOOK.enemy), e2: actor(LOOK.enemy), e3: actor(LOOK.enemy) };
  Object.values(ws.actors).forEach(a => s.add(a.g));
  ws.tint = 0xffffff;
  ws.apply = (o = {}) => { const st = { tod: 'day', tar: 0, chimney: false, sign: 0, camp: true, crowd: true, ...o }; const T = TOD[st.tod]; ws.tint = T.tint; ws.todName = st.tod;
    skyU.top.value.set(T.sky[0]); skyU.mid.value.set(T.sky[1]); skyU.bot.value.set(T.sky[2]); s.fog = new THREE.Fog(T.fog[0], T.fog[1], T.fog[2]);
    ws.dir.color.setHex(T.sun[0]); ws.dir.intensity = T.sun[1]; ws.dir.position.set(...T.sunPos); ws.dir.target.position.set(0, 0, 0); ws.amb.color.setHex(T.amb[0]); ws.amb.intensity = T.amb[1]; ws.hemi.intensity = T.night ? .25 : .55;
    ws.stars.visible = ws.moon.visible = !!T.night; ws.sun.visible = !!T.sunDisk; ws.sun.position.set(-20, 22 + (o.sunUp || 0) * 10, 330); ws.clouds.visible = !T.night && st.tod !== 'smoke';
    ws.wins.forEach(w => w.material.color.set(T.win)); ws.torchLights.forEach(l => l.intensity = T.night ? 2.5 : 0);
    ws.tarPlane.constant = st.tar * 13.1; ws.tar.visible = st.tar > 0 && !st.chimney; ws.charred.visible = st.chimney; ws.tR.rf.visible = ws.tR.pole.visible = ws.tR.flag.visible = !st.chimney; ws.tR.body.visible = !st.chimney;
    ws.shoe.visible = st.sign > 0; ws.shoe.scale.setScalar(Math.max(.001, st.sign)); ws.scaf.visible = st.tar < 1 || o.scaf; ws.fancy.visible = !!o.fancy;
    ws.crowd.forEach(c => c.visible = st.crowd); ws.ladder.visible = !!o.ladder; ws.cart.visible = false; ws.stray.visible = false; ws.falling.forEach(a => a.visible = false);
    ws.stuck.forEach(a => { a.g.visible = false; a.fl.visible = false; }); ws.swarm.visible = ws.swarmFl.visible = ws.swarmGl.visible = false;
    (s.userData.emitters || []).forEach(e => e.hide()); [...ws.torchFires.map(t => t.f), ...ws.campFires.map(c => c.f), ws.cartFire, ws.towerFire, ws.towerFireTop, ws.strayFire].forEach(f => f.hide());
    Object.values(ws.actors).forEach(a => { a.g.visible = false; a.g.rotation.set(0, 0, 0); });
    ws.st = st; };
  ws.common = (t) => { const T = TOD[ws.todName]; if (T.night || ws.todName === 'sunrise') ws.torchFires.forEach(({ p, f }) => f.set(t, 1, { x: p[0], y: p[1], z: p[2], w: .2, d: .2, h: .5, s: .35, glow: 2.2, ga: T.night ? .9 : .5 }));
    if (ws.st.camp) ws.campFires.forEach(({ p, f }) => f.set(t, 1, { x: p[0], y: p[1], z: p[2], w: .6, d: .4, h: 1.2, s: .8, glow: 5, ga: T.night ? .9 : .6 }));
    if (ws.st.chimney) { ws.towerSmoke.set(t, 1, { x: 12.5, y: 13, z: 3.5, w: 2.4, d: 2.4, h: 26, s: 4, a: .85, drift: 8 }); ws.towerFireTop.set(t, .4, { x: 12.5, y: 12.4, z: 3.5, w: 3.2, d: 3.2, h: 1.6, s: 1.4, glow: 10, ga: .6 }); } };
  ws.swarmAt = (tt) => { ws.swarm.visible = ws.swarmFl.visible = ws.swarmGl.visible = true; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), fwd = new THREE.Vector3(0, 0, 1), pa = ws.swarmFl.geometry.attributes.position;
    ws.swarmData.forEach((d, i) => { const u = (tt - 36.4 - d.t0) / d.T; if (u < 0 || u > 1) { m.makeScale(0, 0, 0); ws.swarm.setMatrixAt(i, m); pa.setXYZ(i, 0, -999, 0); return; }
      const sy = Hh(d.sx, d.sz) + 1.6, p = new THREE.Vector3(lerp(d.sx, d.ex, u), lerp(sy, d.ey, u) + 4 * d.apex * u * (1 - u), lerp(d.sz, d.ez, u)); const v = new THREE.Vector3(d.ex - d.sx, d.ey - sy + 4 * d.apex * (1 - 2 * u), d.ez - d.sz).normalize();
      q.setFromUnitVectors(fwd, v); m.compose(p, q, new THREE.Vector3(1, 1, 1)); ws.swarm.setMatrixAt(i, m); pa.setXYZ(i, p.x - v.x * .6, p.y - v.y * .6 + .1, p.z - v.z * .6); });
    ws.swarm.instanceMatrix.needsUpdate = true; pa.needsUpdate = true; };
  ws.stuckAt = (tt, flames = true) => { ws.stuck.forEach(a => { if (tt < a.t) return; a.g.visible = true; a.g.position.set(a.x + .3, a.y + .25, 1.5); a.g.rotation.set(-1.15, 0, -.25 + a.x * .05);
    const age = tt - a.t; const k = flames ? clamp(1 - age / 1.2) : 0; a.fl.visible = k > .02; a.fl.position.set(a.x, a.y + .15, 1.25); a.fl.scale.set(.35 * k * (.9 + .1 * Math.sin(tt * 30 + a.x * 9)), .45 * k, 1); }); };
  return ws;
}
const WORLD = buildWorld();
const A = WORLD.actors;
// ---------- cup + candle scene ----------
function buildCup() {
  const s = new THREE.Scene(); const cs = { s };
  const bgT = ctex(16, 512, g => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2a1a26'); gr.addColorStop(1, '#6a3a2a'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); });
  const bgm = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ map: bgT, side: THREE.BackSide, fog: false })); s.add(bgm);
  const wall = add(s, new THREE.PlaneGeometry(30, 14), toon(0x7a4a3a, rep(stoneT, 8, 4)), 0, 5, -5, false);
  s.add(new THREE.AmbientLight(0xffd0b0, .55)); const k = new THREE.DirectionalLight(0xffe0c0, 1.3); k.position.set(4, 6, 5); s.add(k); cs.candleL = new THREE.PointLight(0xffa040, 3, 8, 2); cs.candleL.position.set(.5, .9, 1.2); s.add(cs.candleL);
  add(s, rb(9, .3, 5, .05), toon(0xffffff, rep(plankT, 3, 2)), 0, -.15, 0);
  add(s, new THREE.CylinderGeometry(.2, .22, .8, 20), toon(0xf4ead0), 0, .4, 0); add(s, new THREE.CylinderGeometry(.03, .03, .1, 6), toon(0x222222), 0, .84, 0, false); add(s, new THREE.CylinderGeometry(.38, .42, .08, 20), toon(0xc8a040), 0, .04, 0);
  cs.flame = fire(s, 16, 201);
  const cupT = ctex(512, 256, g => { g.fillStyle = '#f8f6f0'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#d83a3a'; g.fillRect(0, 60, 512, 40); g.fillRect(0, 120, 512, 12); g.fillStyle = 'rgba(0,0,0,.05)'; for (let x = 0; x < 512; x += 32) g.fillRect(x, 0, 3, 256); });
  cs.cup = new THREE.Group(); cs.cup.position.set(0, 1.2, 0); s.add(cs.cup);
  const wallM = new THREE.MeshToonMaterial({ map: cupT, gradientMap: grad, side: THREE.DoubleSide }); const cw = new THREE.Mesh(new THREE.CylinderGeometry(.62, .46, 1.15, 32, 1, true), wallM); cw.position.y = .575; cs.cup.add(cw); cw.add(new THREE.Mesh(cw.geometry, inkMat));
  add(cs.cup, new THREE.CircleGeometry(.46, 32), toon(0xf0ece0), 0, .005, 0, false).rotation.x = Math.PI / 2;
  const rim = add(cs.cup, new THREE.TorusGeometry(.62, .025, 8, 40), toon(0xf8f6f0), 0, 1.15, 0, false); rim.rotation.x = Math.PI / 2;
  cs.water = add(cs.cup, new THREE.CircleGeometry(.6, 32), toon(0x4aa0e8), 0, 1.0, 0, false); cs.water.rotation.x = -Math.PI / 2;
  cs.hand = add(s, new THREE.SphereGeometry(.14, 16, 12), new THREE.MeshBasicMaterial({ color: 0x271923 }), .66, 1.85, .05, false);
  cs.arm = add(s, new THREE.CylinderGeometry(.045, .045, 4, 8), new THREE.MeshBasicMaterial({ color: 0x271923 }), 1.6, 3.4, .3, false); cs.arm.lookAt(.66, 1.85, .05); cs.arm.rotateX(Math.PI / 2); cs.arm.position.set((0.66 + 2.6) / 2, (1.85 + 5) / 2, .05);
  { const d = new THREE.Vector3(2.6 - .66, 5 - 1.85, 0); cs.arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); cs.arm.scale.y = d.length() / 4; }
  cs.bubbles = emitter(s, ctex(32, 32, g => { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(16, 16, 11, 0, 7); g.stroke(); }), 30, { life: .45, seed: 211, f: (i, age, r, c) => { const a = r[2] * 6.28, d = Math.sqrt(r[3]) * .5; return { x: Math.cos(a) * d, y: 2.22, z: Math.sin(a) * d, s: (.04 + r[4] * .08) * (.4 + age), a: 1 - age } } });
  cs.steam = emitter(s, puffT, 18, { color: 0xffffff, life: 1.8, seed: 221, f: (i, age, r, c) => ({ x: (r[2] - .5) * .8 + Math.sin(age * 4 + r[3] * 6) * .2, y: 2.3 + age * 1.8, z: (r[3] - .5) * .6, s: .3 + age * .8, a: c.a * fadeIO(age, .2) }) });
  // thermometer board
  const thT = ctex(768, 1280, g => { g.fillStyle = '#271923'; g.beginPath(); g.roundRect(0, 0, 768, 1280, 50); g.fill(); g.fillStyle = '#f4ead6'; g.beginPath(); g.roundRect(14, 14, 740, 1252, 40); g.fill();
    const y = v => 1120 - v / 260 * 960; g.fillStyle = '#fff'; g.strokeStyle = '#271923'; g.lineWidth = 12; g.beginPath(); g.roundRect(118, 110, 64, 1030, 32); g.fill(); g.stroke(); g.beginPath(); g.arc(150, 1150, 62, 0, 7); g.fillStyle = '#e03a3a'; g.fill(); g.stroke();
    g.fillStyle = '#271923'; for (let v = 0; v <= 250; v += 25) g.fillRect(190, y(v) - 3, v % 50 ? 22 : 40, 6);
    g.setLineDash([26, 16]); g.strokeStyle = '#e03a3a'; g.lineWidth = 10; g.beginPath(); g.moveTo(40, y(233)); g.lineTo(728, y(233)); g.stroke(); g.setLineDash([]); g.strokeStyle = '#2f6ad8'; g.beginPath(); g.moveTo(190, y(100)); g.lineTo(728, y(100)); g.stroke();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = '58px "Archivo Black"'; g.fillStyle = '#e03a3a'; g.fillText('PAPER BURNS', 250, y(233) + 80); g.font = '76px "Archivo Black"'; g.fillText('233°C', 250, y(233) + 160);
    g.font = '58px "Archivo Black"'; g.fillStyle = '#2f6ad8'; g.fillText('WATER BOILS', 250, y(100) - 100); g.font = '76px "Archivo Black"'; g.fillText('100°C', 250, y(100) - 22); });
  cs.board = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.5), new THREE.MeshBasicMaterial({ map: thT, transparent: true })); cs.board.position.set(-2.1, 2.2, -.4); cs.board.rotation.y = .25; s.add(cs.board);
  cs.merc = new THREE.Mesh(new THREE.PlaneGeometry(.1, 1), new THREE.MeshBasicMaterial({ color: 0xe03a3a })); cs.merc.geometry.translate(0, .5, 0); cs.board.add(cs.merc); cs.merc.position.set(-1.05 + 2.1 * 150 / 768, 0, .01);
  cs.mercAt = v => { const y0 = 1120, y1 = 1120 - v / 260 * 960; cs.merc.scale.y = Math.max(.001, (y0 - y1) / 1280 * 3.5 + (1280 - 1150 - 160) / 1280 * 0) + .0; cs.merc.position.y = -1.75 + 3.5 * (1 - 1120 / 1280); cs.merc.scale.y = Math.max(.001, (y0 - y1) / 1280 * 3.5); };
  cs.apply = () => { s.userData.emitters.forEach(e => e.hide()); };
  return cs;
}
const CUP = buildCup();
// ---------- shots ----------
const shots = []; const shot = (t0, t1, o) => shots.push({ t0, t1, ...o });
const newCam = (fov = 60) => new THREE.PerspectiveCamera(fov, W / H, .05, 800);
const look = (cam, p, q, roll = 0) => { cam.position.set(...p); cam.up.set(0, 1, 0); cam.lookAt(...q); if (roll) cam.rotateZ(roll); };
const shake = (cam, t, a) => { cam.position.x += Math.sin(t * 91) * a; cam.position.y += Math.cos(t * 73) * a; };
const gy = (x, z) => Hh(x, z);
const C = newCam(60);
const drawActors = (t, cam, ...as) => as.forEach(a => a.draw(t, cam, WORLD.tint));
const wshot = (t0, t1, o) => shot(t0, t1, { scene: WORLD.s, cam: C, ...o });
// 1 He nailed wet cow skins (hammer hits at .20 .52 .86)
wshot(0, 1.6, { blur: 5, update(tl, t) { WORLD.apply({ ladder: true }); WORLD.common(t);
  const hits = [.2, .52, .86]; let arm = 1.3, sh = 0; for (const h of hits) { const d = t - h; if (d > -.16 && d < 0) arm = lerp(1.3, 2.7, ss(-.16, -.08, d)) - (d > -.08 ? lerp(0, 1.4, ss(-.08, 0, d)) : 0); if (d >= 0 && d < .12) { sh = .05 * (1 - d / .12); } }
  A.hero.pose({ face: 'determined', armR: arm, propR: 'hammer', armL: { x: 470, y: 600 } }).at(1.25, 1.25, 2.05); drawActors(t, C, A.hero);
  hits.forEach(h => { if (t >= h && t < h + .5) WORLD.dust.set(t - h, 1, { x: 1.95, y: 2.95, z: 1.35 }); });
  look(C, [2.4, 2.1, 4.5 - tl * .25], [1.15, 2.9, 1.5], -.06); C.fov = 62; C.updateProjectionMatrix(); shake(C, t, sh); } });
// 2 all over the castle gate
wshot(1.6, 3.08, { blur: 0, update(tl, t) { WORLD.apply({ ladder: true }); WORLD.common(t); A.hero.pose({ face: 'neutral', armR: 1.4, propR: 'hammer' }).at(1.25, 1.25, 2.05); A.s1.pose({ face: 'neutral' }).at(-6, 6, .2); A.s2.pose({ face: 'neutral', armR: .5 }).at(6.5, 6, .2); drawActors(t, C, A.hero, A.s1, A.s2);
  const k = ss(0, 1.5, tl); look(C, [lerp(1.5, 3, k), lerp(2.2, 4, k), lerp(9, 21, k)], [0, lerp(3, 4.2, k), 0]); C.fov = 58; C.updateProjectionMatrix(); } });
// 3 an army camped at the bottom of the hill
wshot(3.08, 5.65, { blur: 0, bloom: .15, update(tl, t) { WORLD.apply(); WORLD.common(t); A.s1.pose({ face: 'worried', armR: 1.6 }).at(-6.4, 6, .2); A.s2.pose({ face: 'shock' }).at(-7.9, 6, .3); drawActors(t, C, A.s1, A.s2);
  look(C, [-7.2 + tl * .1, 8.1, -2.6], [-3, -6 + tl * .5, 48], .04); C.fov = 64; C.updateProjectionMatrix(); } });
// 4 every single one of their arrows
wshot(5.65, 7.4, { blur: 7, bloom: .2, update(tl, t) { WORLD.apply(); WORLD.common(t); const x = -4.6, z = 48.2, y = gy(x, z); A.e1.pose({ face: 'angry', armR: lerp(.9, 1.35, ss(.2, 1.2, tl)), propR: 'arrow' }).at(x, y, z); drawActors(t, C, A.e1);
  look(C, [x + 1.6, y + 1.5, z - 3.6 + tl * .35], [x - .4, y + 1.2, z + 1], -.05); C.fov = 55; C.updateProjectionMatrix(); } });
// 5 is on fire
wshot(7.4, 9.4, { blur: 3, bloom: .35, update(tl, t) { WORLD.apply({ crowd: false }); WORLD.common(t); const lit = t > 8.5; const xs = [-.75, .55, -.1]; [A.e1, A.e2, A.e3].forEach((a, i) => { const x = xs[i] + roadX(47), z = 46.3 + i * .9; a.pose({ face: 'angry', armR: 2.55, propR: lit ? 'farrow' : 'arrow' }).at(x, gy(x, z), z); });
  drawActors(t, C, A.e1, A.e2, A.e3); look(C, [roadX(47) - .6, gy(0, 43) + 1.4, 43.4 + tl * .3], [roadX(47) + .2, gy(0, 47) + 1.9, 47.5], .1); C.fov = 62; C.updateProjectionMatrix();
  if (lit) [A.e1, A.e2, A.e3].forEach((a, i) => { const tp = a.tips.R; if (!tp) return; const p = a.pt(tp[0], tp[1]); WORLD.torchFires[i].f.set(t, 1, { x: p.x, y: p.y, z: p.z, w: .1, d: .1, h: .4, s: .4 * ss(8.5, 8.75, t), glow: 2.2, ga: .7 }); }); } });
// 6 while everyone else sharpens swords
wshot(9.4, 11.4, { blur: 6, update(tl, t) { WORLD.apply(); WORLD.common(t); WORLD.wheel.rotation.y = t * 9; A.s1.pose({ face: 'smug', armR: { x: 560, y: 650 }, propR: 'sword' }).at(4.75, 0, -6.4); A.s2.pose({ face: 'happy', armL: .4, propL: 'sword' }).at(3.05, 0, -6.4); drawActors(t, C, A.s1, A.s2);
  WORLD.sparks.set(t, 1, { x: 4.35, y: 1.15, z: -6.75 }); look(C, [3.9 - tl * .15, 1.1, -2.7], [3.9, 1.4, -7]); C.fov = 60; C.updateProjectionMatrix(); } });
// 7a hauling buckets of water
wshot(11.4, 13.2, { blur: 6, update(tl, t) { WORLD.apply(); WORLD.common(t); const x = lerp(-.8, -3.8, tl / 1.8); A.hero.pose({ face: 'determined', armL: .3, armR: .3, propL: 'bucket', propR: 'bucket', step: Math.floor(t * 6) % 2 ? 1 : -1 }).at(x, Math.abs(Math.sin(t * 9.4)) * .06, -6.2); drawActors(t, C, A.hero);
  look(C, [x + .3, 1.2, -3.7], [x - .2, 1.3, -6.5]); C.fov = 58; C.updateProjectionMatrix(); } });
// 7b to a pile of smelly cow hides
wshot(13.2, 15.72, { blur: 4, update(tl, t) { WORLD.apply(); WORLD.common(t); A.hero.pose({ face: 'neutral', armR: 1.9, propR: 'pour', armL: .3, propL: 'bucket' }).at(-5.6, 0, -4.4); drawActors(t, C, A.hero);
  const tp = A.hero.tips.R; if (tp) { const p = A.hero.pt(tp[0], tp[1]); WORLD.pourE.set(t, 1, { x: p.x, y: p.y, z: p.z, vx: -.5, fall: .55 }); }
  WORLD.stinkGate.set(t, 1, { x: -7.5, y: 1.1, z: -6, w: 2.2, d: 1.6 }); WORLD.flies.set(t, 1, { x: -7.5, y: 1, z: -6 });
  look(C, [-4.4 + tl * .15, 1.4, -2.6 - tl * .2], [-7.2, .9, -6], -.05); C.fov = 60; C.updateProjectionMatrix(); } });
// 8 The lord holds his nose
wshot(15.72, 17.45, { blur: 8, update(tl, t) { WORLD.apply(); WORLD.common(t); A.lord.pose({ face: 'disgust', armR: { x: 320, y: 395 }, armL: .2 }).at(-.6, gy(-.6, 6.2), 6.2); drawActors(t, C, A.lord);
  WORLD.stinkGate.set(t, 1, { x: .4, y: .8, z: 4, w: 2.5, d: 1.5 });
  look(C, [-.1, 1.4, 9.0 - tl * .3], [-.6, 1.5, 6]); C.fov = 50; C.updateProjectionMatrix(); } });
// 9 "Are we defending a castle or opening a shoe shop?"
wshot(17.45, 20.72, { blur: 2, update(tl, t) { const sg = t > 19.7 ? pop(t - 19.7) : 0; WORLD.apply({ sign: sg }); WORLD.common(t);
  A.lord.pose({ face: 'angry', talk: t < 20.5, armL: 2.3 + Math.sin(t * 6) * .15 }).at(-.55, gy(-.55, 5.6), 5.6); A.hero.pose({ face: 'neutral', armR: .2, propR: 'bucket' }).at(.75, gy(.75, 5.3), 5.3); drawActors(t, C, A.lord, A.hero);
  look(C, [.1, 1.2, 10.2 - tl * .4], [0, 2.8, 2]); C.fov = 58; C.updateProjectionMatrix(); } });
// 10 Even the lord's advisor laughs
wshot(20.72, 22.62, { blur: 8, update(tl, t) { WORLD.apply({ sign: 1 }); WORLD.common(t); const b = Math.abs(Math.sin(t * 11)) * .05; A.adv.pose({ face: 'laugh', armL: { x: 150, y: 640 }, armR: { x: 490, y: 640 }, noBlink: true }).at(2.6, b + gy(2.6, 6.4), 6.4); A.adv.g.rotation.z = Math.sin(t * 11) * .04; drawActors(t, C, A.adv);
  look(C, [3.0, 1.5, 9.3 - tl * .3], [2.6, 1.7, 6.2], .05); C.fov = 50; C.updateProjectionMatrix(); } });
// 11 and paints his own tower with shiny pine tar
wshot(22.62, 25.47, { blur: 0, update(tl, t) { const k = ss(22.8, 25.4, t); WORLD.apply({ tar: k }); WORLD.common(t); A.adv.pose({ face: 'happy', armR: 2.3 + Math.sin(t * 8) * .35, propR: 'brush' }).at(12.4, 3.48, 6.6); drawActors(t, C, A.adv);
  look(C, [10.4 + tl * .2, 2.4, 11.8], [12.4, 5.4 - tl * .2, 5], -.08); C.fov = 64; C.updateProjectionMatrix(); } });
// 12 so it's the fanciest tower in the kingdom
wshot(25.47, 28.19, { blur: 2, update(tl, t) { WORLD.apply({ tar: 1, fancy: true }); WORLD.common(t); WORLD.sparkles.set(t, 1); A.adv.pose({ face: 'smug', armL: 2.6, armR: .3 }).at(10.4, gy(10.4, 8.4), 8.4); drawActors(t, C, A.adv);
  look(C, [8.2 + tl * .2, .5, 13.2 - tl * .25], [12.2, 7.5, 3.5], .06); C.fov = 66; C.updateProjectionMatrix(); } });
// 13 That night, pouring water on the skins every hour
wshot(28.19, 31.57, { blur: 3, bloom: .45, update(tl, t) { WORLD.apply({ tod: 'night', tar: 1 }); WORLD.common(t); A.hero.pose({ face: 'neutral', armR: 1.7, propR: 'pour' }).at(.3, 7, 1.15); drawActors(t, C, A.hero);
  const tp = A.hero.tips.R; if (tp) { const p = A.hero.pt(tp[0], tp[1]); WORLD.pourE.set(t, 1, { x: p.x, y: p.y, z: p.z + .1, vx: .3, vz: .2, fall: 1.6 }); }
  WORLD.gateSteam.set(t, .25, { h: .6, a: .25 }); look(C, [1.5 - tl * .1, 6.1, 4.7], [.3, 7.7, 1], .05); C.fov = 60; C.updateProjectionMatrix(); } });
// 14 while the whole castle complains about the smell
wshot(31.57, 35.23, { blur: 5, bloom: .4, update(tl, t) { WORLD.apply({ tod: 'night', tar: 1 }); WORLD.common(t); A.s1.pose({ face: 'disgust', armR: { x: 320, y: 395 } }).at(6.4, 6, .1); A.s2.pose({ face: 'angry', armL: 2.5, talk: true }).at(7.8, 6, -.2); A.lord.pose({ face: 'disgust', armL: { x: 320, y: 395 } }).at(9.2, 6, .1);
  drawActors(t, C, A.s1, A.s2, A.lord); WORLD.stinkGate.set(t, 1, { x: 6.5, y: 6.4, z: 1.6, w: 4, d: 1 });
  look(C, [4.0 + tl * .2, 7.6, 3.4], [8.2, 7, -.2], -.05); C.fov = 58; C.updateProjectionMatrix(); } });
// 15 At sunrise
wshot(35.23, 36.4, { blur: 0, bloom: .4, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1, sunUp: tl }); WORLD.common(t); look(C, [0, 7.8, 4], [0, 2 + tl * .6, 60]); C.fov = 60; C.updateProjectionMatrix(); } });
// 16 a thousand flaming arrows come over the hill
wshot(36.4, 38.95, { blur: 0, bloom: .5, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1, sunUp: 1.2 }); WORLD.common(t); WORLD.swarmAt(t); look(C, [1.5, 1.3, 9], [-1, 8, 40], .1); shake(C, t, .03 + .05 * ss(0, 2.4, tl)); C.fov = 70; C.updateProjectionMatrix(); } });
// 17 They hit the gate
wshot(38.95, 40.12, { blur: 0, bloom: .35, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); WORLD.swarmAt(t); WORLD.stuckAt(t); look(C, [1.2, 2.6, 8.5 - tl * .5], [0, 2.7, 1]); shake(C, t, t > 39.3 && t < 39.8 ? .06 : 0); C.fov = 56; C.updateProjectionMatrix(); } });
// 18 sizzle
wshot(40.12, 40.88, { blur: 0, bloom: .3, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); WORLD.stuckAt(t); const a = WORLD.stuck[3]; WORLD.gateSteam.set(t, .5, { h: 1.2, a: .5 });
  look(C, [a.x + 1.3, a.y + .5, 3.7], [a.x + .1, a.y + .15, 1.2]); C.fov = 50; C.updateProjectionMatrix(); } });
// 19 and drop into the mud
wshot(40.88, 42.71, { blur: 3, bloom: .2, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); WORLD.stuckAt(t, false);
  WORLD.falling.forEach((a, i) => { const t0 = 41.05 + i * .13, u = clamp((t - t0) / .45); a.visible = t > t0 - .3; const x = -1.4 + i * .6, y = lerp(2.4 + (i % 3) * .5, .15, u * u); a.position.set(x, y, 1.6 + u * .5); a.rotation.set(u > .99 ? -1.2 : -.6 - u * .6, 0, (i - 3) * .2); if (t > t0 + .45 && t < t0 + 1.05) WORLD.splats.set(t - t0 - .45, .3, { x, y: .1, z: 2.1 }); });
  A.hero.pose({ face: 'smug', armL: { x: 160, y: 560 } }).at(-.4, 7, 1.0); drawActors(t, C, A.hero); look(C, [.6, .5, 8.2], [0, 3.6, 1.4]); C.fov = 64; C.updateProjectionMatrix(); } });
// 20 So the enemy rolls a cart of burning hay right up against it
wshot(42.71, 46.1, { blur: 0, bloom: .45, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); WORLD.stuckAt(t, false); const k = ss(42.8, 45.85, t), z = lerp(15, 3.3, k), y = gy(0, z); WORLD.cart.visible = true; WORLD.cart.position.set(roadX(z) * .3, y, z); WORLD.cart.rotation.x = -Math.atan2(gy(0, z + .5) - gy(0, z - .5), 1);
  [A.e1, A.e2, A.e3].forEach((a, i) => { const ez = z + 2.1 + (i % 2) * .3, ex = -.9 + i * .9; a.pose({ face: 'angry', armL: 1.6, armR: 1.6, step: Math.floor(t * 5 + i) % 2 ? 1 : -1 }).at(ex, gy(ex, ez), ez); }); drawActors(t, C, A.e1, A.e2, A.e3);
  const boom = ss(45.85, 46.0, t); WORLD.cartFire.set(t, 1, { x: WORLD.cart.position.x, y: y + 1.6, z, w: 1.6, d: 2.4, h: 1.6 + boom * 2, s: 1.0 + boom * .9, glow: 7 + boom * 6 });
  WORLD.cartSmoke.set(t, 1, { x: WORLD.cart.position.x, y: y + 2.4, z, w: 1.2, d: 1.6, h: 5, s: 1.4, a: .7, drift: -1 });
  look(C, [4.8 - tl * .4, gy(4, z + 2) + 1.2, z + 6.4], [0, y + 1.6, z - 1.5], -.08); shake(C, t, t > 45.85 ? .1 * Math.exp(-(t - 45.85) * 6) : .012); C.fov = 64; C.updateProjectionMatrix(); } });
// 21 Smoke everywhere
wshot(46.1, 47.46, { blur: 0, bloom: .2, update(tl, t) { WORLD.apply({ tod: 'smoke', tar: 1 }); WORLD.common(t); WORLD.cart.visible = true; WORLD.cart.position.set(0, gy(0, 3.3), 3.3); WORLD.cartFire.set(t, 1, { x: 0, y: 1.6, z: 3.3, w: 1.6, d: 2.4, h: 3, s: 1.6, glow: 10 });
  WORLD.bigSmoke.set(t, 1, { x: 0, y: .5, z: 6, w: 9, d: 8, h: 6, s: 3.2, a: .75, drift: 2 }); A.e1.pose({ face: 'worried', armL: { x: 320, y: 420 } }).at(-1.1, gy(-1, 7.4), 7.4); A.e2.pose({ face: 'panic', armR: 2.6, armL: 2.6 }).at(1.4, gy(1.4, 8.4), 8.4); drawActors(t, C, A.e1, A.e2);
  look(C, [.3, gy(0, 12) + 1.6, 12 - tl * .5], [0, 1.8, 3]); C.fov = 60; C.updateProjectionMatrix(); } });
// 22 But the gate just steams like a kettle
wshot(47.46, 50.92, { blur: 0, bloom: .3, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); WORLD.stuckAt(t, false); WORLD.cart.visible = true; WORLD.cart.position.set(0, gy(0, 3.3), 3.3); WORLD.cartFire.set(t, 1 - ss(47.5, 50.9, t) * .6, { x: 0, y: 1.6, z: 3.3, w: 1.6, d: 2.4, h: 2.4, s: 1.3, glow: 8 });
  const kettle = ss(49.4, 49.7, t); WORLD.gateSteam.set(t, 1, { h: 2 + kettle * 2, a: .65 + kettle * .25 }); A.hero.pose({ face: 'smug', armL: { x: 150, y: 560 }, armR: .3, propR: 'bucket' }).at(-.3, 7, 1.0); drawActors(t, C, A.hero);
  look(C, [2.2 - tl * .15, 3.2 + tl * .2, 11.5 - tl * .5], [0, 4.6, 1], .04); C.fov = 58; C.updateProjectionMatrix(); } });
// 23 Then one stray arrow
const strayPos = (t) => { const u = clamp((t - 50.7) / 1.75), S = [2, gy(2, 48) + 2, 48], E = [12.3, 8.2, 5.85]; return [lerp(S[0], E[0], u), lerp(S[1], E[1], u) + 4 * 14 * u * (1 - u), lerp(S[2], E[2], u), u, S, E]; };
wshot(50.92, 52.4, { blur: 0, bloom: .4, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); const [x, y, z, u, S, E] = strayPos(t); const v = new THREE.Vector3(E[0] - S[0], E[1] - S[1] + 4 * 14 * (1 - 2 * u), E[2] - S[2]).normalize();
  WORLD.stray.visible = true; WORLD.stray.position.set(x, y, z); WORLD.stray.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), v); WORLD.strayFire.set(t, 1, { x: x - v.x * .55, y: y - v.y * .55, z: z - v.z * .55, w: .1, d: .1, h: .25, s: .45, glow: 2.4 });
  look(C, [x - v.x * 2.6 + .9, y - v.y * 2.6 + .5, z - v.z * 2.6], [x + v.x * 2, y + v.y * 2, z + v.z * 2], .12); C.fov = 55; C.updateProjectionMatrix(); } });
// 24 lands on the advisor's shiny tower
wshot(52.4, 53.62, { blur: 0, bloom: .4, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); const [x, y, z] = strayPos(Math.min(t, 52.45)); WORLD.stray.visible = true; WORLD.stray.position.set(x, y, z); WORLD.stray.rotation.set(-1.2, 0, .3);
  const g = ss(52.45, 53.6, t); WORLD.strayFire.set(t, 1, { x: 12.3, y: 8.1, z: 6.0, w: .3 + g, d: .2, h: .6 + g, s: .45 + g * .5, glow: 3 + g * 3 }); look(C, [14.2, 7.0, 10.2 - tl * .4], [12.3, 8.1, 5.8]); shake(C, t, t > 52.45 && t < 52.7 ? .05 : 0); C.fov = 52; C.updateProjectionMatrix(); } });
// 25 the advisor sees it (tower catches at 54.26)
wshot(53.62, 54.87, { blur: 6, bloom: .55, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); const b = ss(54.2, 54.45, t);
  WORLD.towerFire.set(t, .25 + b * .75, { x: 12.5, y: 1 + b, z: 4.8, w: 4.4, d: 1.2, h: 3 + b * 9, s: 1.4 + b * 1.4, glow: 10 + b * 16, ga: .8 }); WORLD.towerSmoke.set(t, b, { x: 12.5, y: 8, z: 3.5, w: 3, d: 3, h: 18, s: 3, a: .7, drift: 6 });
  A.adv.pose({ face: t > 54.2 ? 'panic' : 'shock', armL: t > 54.2 ? 2.7 : .3, armR: t > 54.2 ? 2.7 : .3, noBlink: true }).at(9.6, gy(9.6, 10.6), 10.6); drawActors(t, C, A.adv); { const g0 = gy(9.6, 10.6); look(C, [10.3, 1.5 + g0, 13.8 - tl * .3], [9.75, 2.1 + g0, 10.4]); }; shake(C, t, t > 54.26 ? .08 * Math.exp(-(t - 54.26) * 4) : 0); C.fov = 52; C.updateProjectionMatrix(); } });
// 26-28 the paper cup
const cupShot = (t0, t1, camF, boil, board) => shot(t0, t1, { scene: CUP.s, cam: C, blur: 0, bloom: .22, update(tl, t) { CUP.apply(); CUP.flame.set(t, 1, { x: 0, y: .92, z: 0, w: .08, d: .08, h: .32, s: .32, glow: 1.6, ga: .55 }); CUP.candleL.intensity = 3 + Math.sin(t * 20) * .5;
  const bk = typeof boil === 'function' ? boil(t) : boil; CUP.bubbles.set(t, bk); CUP.steam.set(t, Math.max(.15, bk), { a: .55 }); CUP.board.visible = board; if (board) CUP.mercAt(lerp(60, 100, ss(61.3, 62.3, t)) + (t > 62.3 ? Math.sin(t * 30) * 1.2 : 0)); camF(tl, t); C.updateProjectionMatrix(); } });
cupShot(54.87, 58.42, (tl) => { look(C, [1.8 - tl * .1, 1.9, 4.2 - tl * .2], [0, 1.4, 0], -.04); C.fov = 50; }, .1, false);
cupShot(58.42, 61.19, (tl) => { look(C, [.9, 3.1, 1.9 - tl * .15], [0, 1.9, 0]); C.fov = 50; }, t => ss(58.5, 59.0, t), false);
cupShot(61.19, 63.85, (tl) => { look(C, [-.5, 2.2, 6.2 - tl * .2], [-1.0, 2.0, 0]); C.fov = 55; }, 1, true);
// 29 A soaking wet skin works the same way
wshot(63.85, 66.53, { blur: 0, bloom: .2, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); WORLD.stuckAt(80, false); WORLD.pourE.set(t, .6, { x: .4, y: 4.9, z: 1.5, vx: 0, fall: 1.2 }); WORLD.gateSteam.set(t, .4, { h: 1, a: .4 });
  A.hero.pose({ face: 'happy', armL: 2.0 }).at(1.6, 0, 2.3); drawActors(t, C, A.hero); look(C, [1.9 + tl * .2, 2.0, 6.8 - tl * .35], [.8, 2.4, 1.2], -.05); C.fov = 56; C.updateProjectionMatrix(); } });
// 30 Fire can't heat it enough to catch
wshot(66.53, 68.51, { blur: 4, bloom: .3, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); A.e1.pose({ face: t > 67.4 ? 'worried' : 'angry', armR: { x: 590, y: 520 }, propR: 'torch' }).at(-.9, 0, 2.15); drawActors(t, C, A.e1);
  const tp = A.e1.tips.R; if (tp) { const p = A.e1.pt(tp[0], tp[1]); WORLD.strayFire.set(t, 1, { x: p.x, y: p.y, z: p.z, w: .15, d: .1, h: .35, s: .45, glow: 2.4 }); WORLD.gateSteam.set(t, .5, { h: 1, a: .6 }); }
  look(C, [-2.4, 1.9, 5.7 - tl * .3], [-.4, 2.0, 1.3], .06); C.fov = 52; C.updateProjectionMatrix(); } });
// 31 Pine tar, on the other hand, is basically a torch
wshot(68.51, 72.12, { blur: 0, bloom: .55, update(tl, t) { WORLD.apply({ tod: 'sunrise', tar: 1 }); WORLD.common(t); WORLD.towerFire.set(t, 1, { x: 12.5, y: 1, z: 4.8, w: 4.6, d: 2, h: 13, s: 2.8, glow: 26, ga: .8 }); WORLD.towerFireTop.set(t, 1, { x: 12.5, y: 14, z: 3.5, w: 3, d: 3, h: 4, s: 3, glow: 18 });
  WORLD.towerSmoke.set(t, 1, { x: 12.5, y: 14, z: 3.5, w: 3, d: 3, h: 24, s: 4, a: .85, drift: 8 }); const x = lerp(10.6, 8.0, tl / 3.6), zz = lerp(9.6, 13.5, tl / 3.6); A.adv.pose({ face: 'panic', armL: 2.8, armR: 2.8, step: Math.floor(t * 8) % 2 ? 1 : -1, smoke: true, noBlink: true }).at(x, Math.abs(Math.sin(t * 13)) * .12 + gy(x, zz), zz); drawActors(t, C, A.adv);
  look(C, [7.4, gy(7.4, 17.6) + 1.3, 17.6], [11.5, 5, 3.5], -.07); C.fov = 64; C.updateProjectionMatrix(); } });
// 32 So by lunch, the smelly gate is still standing
wshot(72.12, 74.96, { blur: 0, update(tl, t) { WORLD.apply({ tar: 1, chimney: true }); WORLD.common(t); WORLD.stuckAt(80, false); WORLD.stinkGate.set(t, 1, { x: 0, y: 1.5, z: 2.2, w: 3.5, d: .8 }); WORLD.gateSteam.set(t, .15, { h: .6, a: .3 });
  A.hero.pose({ face: 'chew', armR: 2.0, propR: 'leg' }).at(-.2, 7, 1.0); drawActors(t, C, A.hero); look(C, [1.4 - tl * .2, 3.6, 9.8 - tl * .5], [0, 5.3, 1]); C.fov = 58; C.updateProjectionMatrix(); } });
// 33 and the fanciest tower in the kingdom is a chimney
wshot(74.96, 79, { blur: 3, update(tl, t) { WORLD.apply({ tar: 1, chimney: true, fancy: true }); WORLD.common(t); A.adv.pose({ face: 'shock', soot: true, smoke: true, armL: .25, armR: .25, noBlink: true }).at(10.2, gy(10.2, 10.2), 10.2); drawActors(t, C, A.adv);
  look(C, [7.8 + tl * .15, 1.0 + gy(10.2, 10.2), 14.6 - tl * .5], [11.6, 8, 3.5], .05); C.fov = 66; C.updateProjectionMatrix(); } });
// ---------- compositing: blurred world + sharp characters, bloom, grade ----------
function collectWorldMats(s) { const set = new Set(); s.traverse(o => { if ((o.isMesh || o.isSprite || o.isPoints || o.isInstancedMesh) && o.material && !o.material.userData.actor) set.add(o.material); }); return set; }
function composite(S) {
  const s = S.scene, cam = S.cam; cam.updateMatrixWorld();
  if (s === WORLD.s) { WORLD.sky.position.copy(cam.position); [WORLD.sun, WORLD.moon, WORLD.stars].forEach(o => { if (!o.userData.base) o.userData.base = o.position.clone(); o.position.copy(o.userData.base).add(cam.position); }); }
  og.globalCompositeOperation = 'source-over'; og.globalAlpha = 1; og.filter = 'none'; og.fillStyle = '#000'; og.fillRect(0, 0, W, H);
  const grade = 'saturate(1.12) contrast(1.04)';
  if (S.blur) {
    const actorsOn = allActors.filter(a => a.g.visible); actorsOn.forEach(a => a.g.visible = false); renderer.render(s, cam);
    og.filter = grade; og.drawImage(renderer.domElement, 0, 0); og.filter = `blur(${S.blur}px) ${grade}`; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none';
    actorsOn.forEach(a => a.g.visible = true); const mats = collectWorldMats(s); mats.forEach(m => m.colorWrite = false); renderer.render(s, cam); mats.forEach(m => m.colorWrite = true);
    og.filter = grade; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none';
  } else { renderer.render(s, cam); og.filter = grade; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none'; }
  if (S.bloom) { bg2.filter = 'brightness(.62) contrast(4.2) saturate(1.5) blur(7px)'; bg2.clearRect(0, 0, 270, 480); bg2.drawImage(out, 0, 0, 270, 480); bg2.filter = 'none'; og.globalCompositeOperation = 'screen'; og.globalAlpha = S.bloom; og.drawImage(bc, 0, 0, W, H); og.globalAlpha = 1; og.globalCompositeOperation = 'source-over'; }
  const vg = og.createRadialGradient(W / 2, H * .48, H * .32, W / 2, H * .5, H * .72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,5,20,.32)'); og.fillStyle = vg; og.fillRect(0, 0, W, H);
}
// ---------- captions: 1-3 words, white Archivo Black with a thin black outline + soft shadow, baseline 71.6% ----------
let chunks = [];
function buildChunks(words) { const cs = []; let cur = null;
  words.forEach((w, i) => { const brk = !cur || cur.ws.length >= 3 || /[,.?!"]$/.test(cur.ws[cur.ws.length - 1].w) || (cur.ws.map(x => x.w).join(' ') + ' ' + w.w).length > 15 || w.s - cur.ws[cur.ws.length - 1].e > .3;
    if (brk) { cur = { ws: [w] }; cs.push(cur); } else cur.ws.push(w); });
  const F = new Set('the a an of to at in on and or but so is it its his their with over into by than like up every that they he he\'s are we'.split(' '));
  for (let i = 0; i < cs.length - 1; i++) { const c = cs[i]; while (c.ws.length > 1 && F.has(c.ws[c.ws.length - 1].w.toLowerCase())) cs[i + 1].ws.unshift(c.ws.pop()); }
  cs.forEach(c => c.s = c.ws[0].s); cs.forEach((c, i) => { c.e = cs[i + 1] ? cs[i + 1].s : c.ws[c.ws.length - 1].e + .4; c.text = c.ws.map(x => x.w).join(' '); }); return cs; }
function drawCaption(t) { const c = chunks.find(c => t >= c.s - .04 && t < c.e - .04); if (!c) return; og.save(); let px = 70; og.font = px + 'px "Archivo Black"'; while (og.measureText(c.text).width > 980) { px -= 3; og.font = px + 'px "Archivo Black"'; }
  og.textAlign = 'center'; og.textBaseline = 'alphabetic'; og.lineJoin = 'round'; og.shadowColor = 'rgba(0,0,0,.6)'; og.shadowBlur = 10; og.shadowOffsetX = 4; og.shadowOffsetY = 5; og.lineWidth = 8; og.strokeStyle = '#0c0a0e'; og.strokeText(c.text, W / 2, 1375); og.shadowColor = 'transparent'; og.fillStyle = '#ffffff'; og.fillText(c.text, W / 2, 1375); og.restore(); }
function renderAt(t) { const S = shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1]; S.update(t - S.t0, t); composite(S); drawCaption(t); }
window.dbg = { shots, WORLD, C, renderer }; window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .92); };
const cutInfo = await (await fetch('/build/cuts.json')).json(); const DUR = 78.42;
const toOriginal = tc => { let t = tc * (cutInfo.speed || 1); for (const [a, b] of cutInfo.cuts) { if (t >= a) t += b - a; else break; } return Math.min(t, DUR - .001); };
window.renderFrame = i => window.renderTime(toOriginal((i + .5) / FPS)); window.frameCount = Math.round(cutInfo.duration * FPS);
chunks = buildChunks(await (await fetch('/build/words.json')).json()); window.captionChunks = chunks; window.ready = true;
