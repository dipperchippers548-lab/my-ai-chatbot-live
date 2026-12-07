// "You Haven't Washed Your Hoodie in a Year" - smooth-shaded 3D short with soft studio lighting (Semi-style look).
import * as THREE from '/node_modules/three/build/three.module.js';
const W = 1080, H = 1920;
await document.fonts.load('900 96px Nunito');
const out = document.getElementById('out'); out.width = W; out.height = H; const og = out.getContext('2d');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.18;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .62, metalness: 0 });   // smooth shading, soft highlights
const mesh = (g, c) => { const m = new THREE.Mesh(g, mat(c)); m.castShadow = m.receiveShadow = true; return m; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
// jittered low-poly geometry so nothing looks perfectly smooth
function lowpoly(g, amt = .03, seed = 1) { amt *= .3; const p = g.attributes.position, map = new Map(); let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280 - .5;
  for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); if (!map.has(k)) map.set(k, [r() * amt, r() * amt, r() * amt]); const d = map.get(k); p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]); } g.computeVertexNormals(); return g; }

// ---------- FACE (drawn on a canvas, swapped per expression) ----------
const FACES = {};
function faceTex(e) { if (FACES[e]) return FACES[e]; return FACES[e] = semiFace(e); }
// Semi-style face: small square black eyes, thick straight brows, tiny mouth
function semiFace(e) { return ctex(256, 256, (g, w, h) => {
  const ink = '#16121a', br = '#3a2418'; g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = 8;
  const eye = (x, y, ww = 20, hh = 26) => { g.fillStyle = ink; g.fillRect(x - ww / 2, y - hh / 2, ww, hh); };
  const brow = (x, y, a, len = 46) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = br; g.fillRect(-len / 2, -7, len, 14); g.restore(); };
  const B = { calm: 0, shock: -.15, worried: .35, tired: -.1, mad: -.45, happy: -.08, smug: -.25, scream: -.5, puff: -.4, madopen: -.45, ko: 0, ahh: .2, choo: -.3 }[e.replace('talk', '')] ?? 0;
  const by = e.startsWith('shock') || e === 'scream' ? 66 : 80;
  brow(90, by, B); brow(166, by, -B);
  if (e === 'happy' || e === 'happytalk') { g.beginPath(); g.moveTo(76, 120); g.lineTo(104, 120); g.moveTo(152, 120); g.lineTo(180, 120); g.stroke(); }
  else if (e === 'ko') { for (const x of [90, 166]) { g.beginPath(); g.moveTo(x - 12, 106); g.lineTo(x + 12, 130); g.moveTo(x + 12, 106); g.lineTo(x - 12, 130); g.stroke(); } }
  else if (e === 'tired' || e === 'tiredtalk' || e === 'blink') { g.beginPath(); g.moveTo(78, 120); g.lineTo(102, 120); g.moveTo(154, 120); g.lineTo(178, 120); g.stroke(); }
  else if (e.startsWith('smug')) { eye(90, 122, 20, 14); eye(166, 122, 20, 14); }
  else if (e === 'puff' || e === 'choo') { g.beginPath(); g.moveTo(76, 112); g.lineTo(104, 126); g.moveTo(180, 112); g.lineTo(152, 126); g.stroke(); }
  else if (e.startsWith('shock') || e === 'scream') { eye(90, 118, 22, 32); eye(166, 118, 22, 32); }
  else eye(90, 118);
  g.fillStyle = ink;
  const talk = e.endsWith('talk'), m = e.replace('talk', '');
  if (m === 'shock' || m === 'ahh') { g.beginPath(); g.ellipse(128, 196, 12, 16, 0, 0, 7); g.fill(); }
  else if (m === 'scream' || m === 'madopen' || m === 'choo') { g.beginPath(); g.ellipse(128, 196, 24, 20, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(108, 180, 40, 8); }
  else if (m === 'happy') { g.fillStyle = '#fff'; g.fillRect(96, 180, 64, 20); g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(96, 180, 64, 20); g.beginPath(); g.moveTo(128, 180); g.lineTo(128, 200); g.stroke(); }
  else if (m === 'smug') { g.beginPath(); g.moveTo(108, 196); g.quadraticCurveTo(136, 206, 156, 186); g.stroke(); }
  else if (m === 'worried') { g.beginPath(); g.moveTo(110, 200); g.quadraticCurveTo(128, 190, 146, 200); g.stroke(); }
  else if (m === 'puff') { g.beginPath(); g.ellipse(128, 194, 8, 6, 0, 0, 7); g.fill(); }
  else if (m === 'ko') { g.beginPath(); g.moveTo(110, 196); g.lineTo(146, 196); g.stroke(); }
  else { g.beginPath(); g.moveTo(114, 196); g.lineTo(142, 196); g.stroke(); }
  if (talk) { g.fillStyle = ink; g.beginPath(); g.ellipse(128, 198, 14, 10, 0, 0, 7); g.fill(); } }); }

// ---------- CHARACTER: chunky low-poly "kid" (big head, tapered hoodie, big sneakers) ----------
const DALE = { skin: 0xf0b48a, hair: 0xd8632a, top: 0xf2b630, top2: 0xd8962a, pants: 0x3f7a4a, shoe: 0xe8423a, sole: 0xf4f4f0, sock: 0xf4f4f0, kind: 'hoodie' };
const MOM = { skin: 0xc98a64, hair: 0x2a1a14, top: 0x8a5ac8, top2: 0x6a40a8, pants: 0x2a2a44, shoe: 0x2a2a34, sole: 0xe8e0d8, sock: 0x2a2a44, kind: 'cardigan', bun: true, lashes: true };
// ---------- CHARACTER: Semi-style proportions (tall body, long limbs, small angular head), smooth shading ----------
const HEAD_S = .5;   // head is built in the old big-head coordinates, then scaled down, so every helper offset still lines up
function person(o) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const legs = [-1, 1].map(s => { const L = new THREE.Group(); L.position.set(s * .1, .9, 0); body.add(L);
    L.add(at(mesh(new THREE.CylinderGeometry(.085, .075, .44, 8), o.pants), 0, -.2, 0));
    const K = new THREE.Group(); K.position.y = -.42; L.add(K); L.userData.knee = K;
    K.add(at(mesh(new THREE.CylinderGeometry(.072, .062, .42, 8), o.kind === 'shorts' ? o.skin : o.pants), 0, -.2, 0));
    const sh = new THREE.Group(); sh.position.set(0, -.43, .04); K.add(sh); sh.add(at(mesh(new THREE.BoxGeometry(.13, .08, .27), o.shoe), 0, .02, 0)); sh.add(at(mesh(new THREE.BoxGeometry(.135, .03, .28), o.sole), 0, -.03, 0)); return L; });
  const torso = new THREE.Group(); torso.position.y = .9; body.add(torso);
  const tg = new THREE.CylinderGeometry(.2, .17, .62, 10); const chest = mesh(tg, o.top); chest.scale.z = .72; chest.position.y = .31; torso.add(chest);
  const sho = mesh(new THREE.SphereGeometry(.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), o.top); sho.scale.set(1, .3, .72); sho.position.y = .62; torso.add(sho);
  if (o.kind === 'hoodie') { torso.add(at(mesh(new THREE.BoxGeometry(.2, .1, .04), o.top2), 0, .18, .135)); const hood = mesh(new THREE.TorusGeometry(.1, .04, 6, 12), o.top2); hood.rotation.x = Math.PI / 2 + .3; hood.position.set(0, .66, -.04); torso.add(hood);
    for (const s of [-1, 1]) torso.add(at(mesh(new THREE.CylinderGeometry(.008, .008, .13, 4), 0xf4f4f0), s * .04, .5, .14)); }
  if (o.kind === 'cardigan') torso.add(at(mesh(new THREE.BoxGeometry(.04, .55, .03), 0xf4ead8), 0, .3, .13));
  const longSleeve = o.kind === 'hoodie' || o.kind === 'cardigan' || o.sleeves;
  const arms = [-1, 1].map(s => { const A = new THREE.Group(); A.position.set(s * .25, .56, 0); torso.add(A);
    A.add(at(mesh(new THREE.CylinderGeometry(.062, .055, .32, 8), o.top), 0, -.14, 0));
    const E = new THREE.Group(); E.position.y = -.3; A.add(E); A.userData.elbow = E;
    E.add(at(mesh(new THREE.CylinderGeometry(.052, .045, .28, 8), longSleeve ? o.top : o.skin), 0, -.13, 0));
    const hand = mesh(new THREE.SphereGeometry(.052, 10, 8), o.skin); hand.scale.set(.8, 1.1, .7); hand.position.y = -.3; E.add(hand); A.rotation.z = s * .08; A.userData.hand = hand; return A; });
  const head = new THREE.Group(); head.position.y = .62; head.scale.setScalar(HEAD_S); torso.add(head);
  head.add(at(mesh(new THREE.CylinderGeometry(.1, .11, .14, 8), o.skin), 0, 0, 0));
  // angular head: a few flat planes, but smooth-shaded
  const sg = new THREE.SphereGeometry(.3, 14, 10); const skull = mesh(sg, o.skin); skull.scale.set(.88, 1.12, .92); skull.position.y = .29; head.add(skull);
    for (const s of [-1, 1]) head.add(at(mesh(new THREE.SphereGeometry(.055, 6, 5), o.skin), s * .26, .27, 0));
  const nose = mesh(new THREE.IcosahedronGeometry(.045, 0), o.skin); nose.scale.set(.8, 1.3, 1); nose.position.set(0, .24, .29); head.add(nose);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), new THREE.MeshBasicMaterial({ map: faceTex('calm'), transparent: true })); face.position.set(0, .28, .272); head.add(face);
  if (o.kind === 'hoodie') { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, c = mesh(new THREE.ConeGeometry(.09, .22, 5), o.hair); c.position.set(Math.cos(a) * .15, .58, Math.sin(a) * .13 - .03); c.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); head.add(c); }
    const top = mesh(new THREE.SphereGeometry(.26, 10, 6), o.hair); top.scale.set(1.0, .5, 1.0); top.position.set(0, .52, -.04); head.add(top);
    const tuft = mesh(new THREE.ConeGeometry(.07, .26, 5), o.hair); tuft.position.set(.03, .74, .02); tuft.rotation.z = -.4; head.add(tuft); }
  else { const cap = mesh(new THREE.SphereGeometry(.28, 10, 6, 0, Math.PI * 2, 0, Math.PI * .55), o.hair); cap.scale.set(.95, .75, .98); cap.position.set(0, .43, -.03); head.add(cap);
    const fr = mesh(new THREE.BoxGeometry(.44, .08, .1), o.hair); fr.position.set(0, .5, .2); fr.rotation.x = -.3; head.add(fr);
    if (o.bun) head.add(at(mesh(new THREE.SphereGeometry(.12, 8, 6), o.hair), 0, .66, -.12));
    if (o.lashes) for (const s of [-1, 1]) head.add(at(mesh(new THREE.BoxGeometry(.08, .32, .22), o.hair), s * .25, .32, -.08)); }
  root.userData = { body, torso, arms, legs, head, face, seed: Math.random() * 10 };
  root.setFace = e => { root.userData.faceKey = e; face.material.map = faceTex(e); };
  return root;
}
FACES.blink = ctex(256, 256, g => { g.strokeStyle = '#16121a'; g.lineWidth = 9; g.lineCap = 'round'; for (const x of [88, 168]) { g.beginPath(); g.arc(x, 112, 16, .15 * Math.PI, .85 * Math.PI); g.stroke(); } g.fillStyle = '#3a2216'; g.fillRect(64, 82, 48, 12); g.fillRect(144, 82, 48, 12); g.beginPath(); g.moveTo(110, 186); g.lineTo(146, 186); g.stroke(); });
const BLINKABLE = new Set(['calm', 'happy', 'smug', 'worried', 'tired', 'mad', 'determined']);
// Natural motion layer: two-joint limbs, poses ease toward their targets (no snapping), walk cycle with knee bend, arm swing,
// bounce and twist, plus breathing, weight shift, a slow head drift and blinks. Pass snap:true for deliberately sudden moves.
function pose(p, { armL = [0, 0, .12], armR = [0, 0, -.12], lean = 0, headTilt = 0, walk = 0, elbowL, elbowR, kneeL = 0, kneeR = 0, snap = false } = {}) {
  const u = p.userData, T = window.__T ?? 0, sd = u.seed || 0, walking = walk !== 0;
  const defL = armL[0] === 0 && armL[1] === 0 && Math.abs(armL[2] - .12) < 1e-6, defR = armR[0] === 0 && armR[1] === 0 && Math.abs(armR[2] + .12) < 1e-6;
  const sw = Math.sin(walk), tgt = {
    aL: [armL[0] + (walking && defL ? sw * .55 : 0), armL[1], armL[2]], aR: [armR[0] + (walking && defR ? -sw * .55 : 0), armR[1], armR[2]],
    eL: elbowL ?? (walking ? -.35 - Math.max(0, sw) * .4 : -.22), eR: elbowR ?? (walking ? -.35 - Math.max(0, -sw) * .4 : -.22),
    lL: walking ? sw * .55 : 0, lR: walking ? -sw * .55 : 0, kL: kneeL + (walking ? Math.max(0, -Math.cos(walk)) * .7 : 0), kR: kneeR + (walking ? Math.max(0, Math.cos(walk)) * .7 : 0),
    lean, tilt: headTilt };
  const dt = T - (u.lastT ?? -9); u.lastT = T; const k = snap || !(dt > 0 && dt < .3) || !u.cur ? 1 : 1 - Math.exp(-dt * 13);
  if (!u.cur || k === 1) u.cur = JSON.parse(JSON.stringify(tgt)); else { const c = u.cur; for (const key of Object.keys(tgt)) { if (Array.isArray(tgt[key])) tgt[key].forEach((v, i) => c[key][i] += (v - c[key][i]) * k); else c[key] += (tgt[key] - c[key]) * k; } }
  const c = u.cur; u.arms[0].rotation.set(...c.aL); u.arms[1].rotation.set(...c.aR); u.arms[0].userData.elbow.rotation.x = c.eL; u.arms[1].userData.elbow.rotation.x = c.eR;
  u.legs[0].rotation.x = c.lL; u.legs[1].rotation.x = c.lR; u.legs[0].userData.knee.rotation.x = c.kL; u.legs[1].userData.knee.rotation.x = c.kR;
  u.torso.rotation.x = c.lean; u.torso.rotation.y = walking ? Math.sin(walk) * .12 : Math.sin(T * .6 + sd) * .04; u.head.rotation.z = c.tilt + Math.sin(T * .9 + sd) * .03;
  u.head.rotation.y = Math.sin(T * .5 + sd * 2) * .07; u.head.rotation.x = Math.sin(T * 1.3 + sd) * .025;
  u.torso.scale.set(1, 1 + Math.sin(T * 2.4 + sd) * .012, 1);                                                                        // breathing
  u.body.position.y = walking ? Math.abs(Math.cos(walk)) * .045 : 0; u.body.rotation.z = walking ? Math.sin(walk) * .03 : Math.sin(T * .8 + sd) * .015;   // bounce / weight shift
  if (BLINKABLE.has(u.faceKey) && ((T * .29 + sd) % 1) < .035) u.face.material.map = faceTex('blink');
}


// ---------- SET: living room ----------
function livingRoom() { const sc = new THREE.Scene(); sc.background = new THREE.Color(0xbfe4d8);
  sc.add(new THREE.HemisphereLight(0xffffff, 0xd8c8b0, 1.6)); const k = new THREE.DirectionalLight(0xfff0dc, 2.0); k.position.set(2.5, 5, 4); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); k.shadow.bias = -.0005; sc.add(k);
  const fl = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c8875a' : '#bd7c50'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 173) % w, i * 64, 3, 64); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(3, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshLambertMaterial({ map: fl })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const wall = mesh(new THREE.BoxGeometry(12, 4, .2), 0x9fd4c4); wall.position.set(0, 2, -2.5); sc.add(wall); sc.add(at(mesh(new THREE.BoxGeometry(12, .2, .25), 0xf4f0e8), 0, .1, -2.38));
  const side = mesh(new THREE.BoxGeometry(.2, 4, 8), 0xb2dccf); side.position.set(-3.2, 2, 1.2); sc.add(side);
  // window
  sc.add(at(mesh(new THREE.BoxGeometry(1.3, 1.1, .1), 0xf4f0e8), 1.6, 2.0, -2.38)); const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .9), new THREE.MeshBasicMaterial({ color: 0x8fd0ff })); sky.position.set(1.6, 2.0, -2.32); sc.add(sky); sc.add(at(mesh(new THREE.BoxGeometry(.05, .9, .03), 0xf4f0e8), 1.6, 2.0, -2.3));
  // couch
  const couch = new THREE.Group(); couch.position.set(1.5, 0, -1.8); sc.add(couch); couch.add(at(mesh(lowpoly(new THREE.BoxGeometry(1.9, .45, .8, 3, 1, 2), .03, 60), 0xe86a5a), 0, .3, 0)); couch.add(at(mesh(lowpoly(new THREE.BoxGeometry(1.9, .55, .25, 3, 1, 1), .03, 61), 0xd85a4a), 0, .75, -.3)); for (const s of [-1, 1]) couch.add(at(mesh(new THREE.BoxGeometry(.25, .7, .8), 0xd85a4a), s * .95, .4, 0));
  // pedestal + vase
  const ped = new THREE.Group(); ped.position.set(-1.2, 0, -1.5); sc.add(ped); ped.add(at(mesh(new THREE.CylinderGeometry(.22, .26, .9, 6), 0xf4f0e8), 0, .45, 0));
  const vase = mesh(new THREE.LatheGeometry([V(0, 0, 0), V(.12, .02, 0), V(.2, .18, 0), V(.17, .38, 0), V(.08, .5, 0), V(.1, .6, 0)].map(v => new THREE.Vector2(v.x, v.y)), 7), 0x3a6ad8); vase.position.y = .9; ped.add(vase);
  const band = mesh(new THREE.CylinderGeometry(.205, .205, .05, 7), 0xf2c230); band.position.y = 1.1; ped.add(band);
  // picture frames + clock
  for (const [x, c] of [[-2.0, 0xf2c230], [-.5, 0xe86a5a]]) { sc.add(at(mesh(new THREE.BoxGeometry(.6, .45, .05), 0x5a3a24), x, 2.3, -2.38)); const p = new THREE.Mesh(new THREE.PlaneGeometry(.5, .35), new THREE.MeshBasicMaterial({ color: c })); p.position.set(x, 2.3, -2.35); sc.add(p); }
  sc.add(at(mesh(new THREE.BoxGeometry(2.2, .06, 1.3), 0x6a9ad8), .2, .01, -.2));
  window.__sc = sc; return { scene: sc, vase, ped };
}


// ---------- Semi-style lighting rig: warm key with soft shadows, cool fill, bright sky/ground bounce ----------
function lights(sc, { sky = 0xffffff, ground = 0xd8c8b0, hemi = 1.25, key = 0xfff0dc, keyI = 2.6, pos = [2.5, 5.5, 4], fill = 0xbcd8ff, fillI = .7, size = 6 } = {}) {
  sc.add(new THREE.HemisphereLight(sky, ground, hemi)); const k = new THREE.DirectionalLight(key, keyI); k.position.set(...pos); k.castShadow = true; k.shadow.mapSize.set(2048, 2048);
  Object.assign(k.shadow.camera, { left: -size, right: size, top: size, bottom: -size, far: 40 }); k.shadow.bias = -.0004; k.shadow.normalBias = .02; k.shadow.radius = 4; sc.add(k);
  const f = new THREE.DirectionalLight(fill, fillI); f.position.set(-pos[0] * 1.2, pos[1] * .6, pos[2] * .4); sc.add(f); return k; }
// ===================== TIMING =====================
const FPS = 30;
const CI = await (await fetch('/build/cuts.json')).json(), WORDS = await (await fetch('/build/words.json')).json(), MOUTH = await (await fetch('/build/mouth.json')).json();
const F = t => (t - CI.cuts.reduce((s, [a, b]) => s + (t > a ? Math.min(t, b) - a : 0), 0)) / CI.speed + (CI.offset || 0);     // voice clock -> final clock
const DUR = CI.duration, NF = Math.ceil(DUR * FPS);
const lvl = t => { const i = Math.round(t * MOUTH.rate); return i >= 0 && i < MOUTH.level.length ? MOUTH.level[i] : 0; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const pop = x => x <= 0 ? 0 : Math.min(1, x / .07) * (1 + .3 * Math.exp(-x * 9) * Math.cos(x * 24));
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const noise1 = t => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };

// captions: 1-3 words, break on punctuation / gaps
const CAP = []; { let cur = null;
  WORDS.forEach((w, i) => { const s = F(w.s), e = F(w.e), txt = w.w.replace(/\.\.\.|[.,]/g, '').toUpperCase();
    if (!cur || cur.n >= 3 || cur.brk || s - cur.e > .25) { cur = { s, e, text: txt, n: 1 }; CAP.push(cur); } else { cur.text += ' ' + txt; cur.e = e; cur.n++; }
    cur.brk = /[.,!?]$|\.\.\.$/.test(w.w); });
  CAP.forEach((c, i) => c.end = i + 1 < CAP.length ? CAP[i + 1].s : DUR); }
window.captionChunks = CAP;

// ===================== EXTRA FACES / PROPS =====================
const _ft = faceTex;
FACES.madopen = ctex(256, 256, (g) => { g.drawImage(_ft('mad').image, 0, 0); g.fillStyle = '#f0b48a'; g.fillRect(96, 176, 64, 24); g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 190, 24, 16, 0, 0, 7); g.fill(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, 198, 13, 6, 0, 0, 7); g.fill(); });
const MUD = { ...DALE, skin: 0xa0704a, hair: 0x6a4428, top: 0x8a6a3a, top2: 0x6a4a28, pants: 0x4a3a24, shoe: 0x7a4a2a, sock: 0x8a6a4a };
const vaseGeo = new THREE.LatheGeometry([[0, 0], [.12, .02], [.2, .18], [.17, .38], [.08, .5], [.1, .6]].map(([x, y]) => new THREE.Vector2(x, y)), 7);
function newVase(col = 0x3a6ad8) { const g = new THREE.Group(); g.add(mesh(vaseGeo, col)); const band = mesh(new THREE.CylinderGeometry(.205, .205, .05, 7), 0xf2c230); band.position.y = .2; g.add(band); return g; }
function shards(sc, n, cx, cz, col = 0x3a6ad8, seed = 1) { const a = []; for (let i = 0; i < n; i++) { const s = mesh(lowpoly(new THREE.TetrahedronGeometry(.06 + hash(i + seed) * .07, 0), .02, i + seed), i % 4 ? col : 0xf2c230); s.userData.v = V((hash(i * 3 + seed) - .5) * 3, 1 + hash(i * 5 + seed) * 2, (hash(i * 7 + seed) - .5) * 2.2); s.userData.home = V(cx + (hash(i * 11 + seed) - .5) * 1.4, .04, cz + (hash(i * 13 + seed) - .5) * 1.0); sc.add(s); a.push(s); } return a; }
function burst(a, x0, y0, z0, k) { a.forEach((s, i) => { const h = s.userData.home, kk = ss(0, 1, k); s.position.set(lerp(x0, h.x, kk), Math.max(.04, y0 + s.userData.v.y * k * .6 - 3 * k * k) * (1 - kk) + .04 * kk, lerp(z0, h.z, kk)); s.rotation.set(i + k * 9, i * 2 + k * 6, k * 4); }); }
function tv(sc, x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sc.add(g); g.add(at(mesh(new THREE.BoxGeometry(1.3, .6, .5), 0x6a4a34), 0, .3, 0)); g.add(at(mesh(new THREE.BoxGeometry(1.2, .72, .08), 0x1c1c24), 0, 1.0, 0));
  const ok = ctex(256, 160, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4ab8ff'); gr.addColorStop(1, '#a8f0a0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23a'; c.beginPath(); c.arc(190, 40, 22, 0, 7); c.fill(); });
  const bad = ctex(256, 160, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ddd'; c.lineWidth = 3; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(100, 70); let x = 100, y = 70; for (let k = 0; k < 4; k++) { x += Math.cos(i * .52) * 30 + (hash(i * 9 + k) - .5) * 30; y += Math.sin(i * .52) * 24 + (hash(i * 5 + k) - .5) * 20; c.lineTo(x, y); } c.stroke(); } });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .62), new THREE.MeshBasicMaterial({ map: ok })); scr.position.set(0, 1.0, .045); g.add(scr); g.userData.crack = on => { scr.material.map = on ? bad : ok; }; return g; }
function phone() { const g = new THREE.Group(); g.add(mesh(new THREE.BoxGeometry(.16, .3, .025), 0x1c1c24)); const s = new THREE.Mesh(new THREE.PlaneGeometry(.14, .27), new THREE.MeshBasicMaterial({ color: 0x8fd0ff })); s.position.z = .014; g.add(s); return g; }
function tube(col) { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(.04, .05, .2, 6), col)); g.add(at(mesh(new THREE.ConeGeometry(.03, .08, 6), 0xf4f4f0), 0, .14, 0)); return g; }
function shovel() { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.025, .025, 1.1, 5), 0x8a5a34), 0, .55, 0)); g.add(at(mesh(new THREE.BoxGeometry(.24, .3, .03), 0x9aa0ac), 0, -.1, 0)); g.add(at(mesh(new THREE.BoxGeometry(.2, .05, .05), 0x2a2a34), 0, 1.12, 0)); return g; }
function carMesh(col = 0xe8423a) { const g = new THREE.Group(); g.add(at(mesh(lowpoly(new THREE.BoxGeometry(1.8, .5, 3.4, 2, 1, 3), .04, 90), col), 0, .55, 0)); g.add(at(mesh(lowpoly(new THREE.BoxGeometry(1.6, .5, 1.8, 2, 1, 2), .04, 91), col), 0, 1.05, -.2));
  for (const z of [.71, -1.11]) { const wdw = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .38), new THREE.MeshLambertMaterial({ color: 0x9ad8ff })); wdw.position.set(0, 1.07, z); if (z < 0) wdw.rotation.y = Math.PI; g.add(wdw); }
  for (const [x, z] of [[-.9, 1.1], [.9, 1.1], [-.9, -1.1], [.9, -1.1]]) { const w = mesh(new THREE.CylinderGeometry(.32, .32, .25, 8), 0x1c1c24); w.rotation.z = Math.PI / 2; w.position.set(x, .32, z); g.add(w); }
  for (const s of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(.3, .12, .05), new THREE.MeshBasicMaterial({ color: 0xfff2b0 })), s * .6, .6, 1.71)); return g; }

// ---------- outdoor yard with a hole (depth animates) ----------
function yard() { const sc = new THREE.Scene(); sc.background = new THREE.Color(0x8fd0ff); sc.fog = new THREE.Fog(0x8fd0ff, 18, 40);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x7ac86a, 1.5)); const k = new THREE.DirectionalLight(0xfff0dc, 2.1); k.position.set(3, 7, 4); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, far: 30 }); k.shadow.bias = -.0005; sc.add(k);
  const G = 0x6cc85a, HO = .65;   // hole half-size
  for (const [x, z, w, d] of [[0, -6 - HO, 30, 12], [0, 6 + HO, 30, 12], [-7.5 - HO, 0, 15, 2 * HO], [7.5 + HO, 0, 15, 2 * HO]]) { const b = mesh(new THREE.BoxGeometry(w, .3, d), G); b.position.set(x, -.15, z); sc.add(b); }
  const D = 9; for (const [x, z, w, d] of [[0, -HO - .05, 2 * HO + .2, .1], [0, HO + .05, 2 * HO + .2, .1], [-HO - .05, 0, .1, 2 * HO], [HO + .05, 0, .1, 2 * HO]]) { for (let L = 0; L < 6; L++) { const b = mesh(new THREE.BoxGeometry(w, D / 6, d), [0x8a5a34, 0x7a4a2a, 0x6a3e24, 0x5a3420, 0x4a2a1a, 0x3a2216][L]); b.position.set(x, -.3 - (L + .5) * D / 6, z); b.receiveShadow = true; b.castShadow = false; sc.add(b); } }
  const bottom = mesh(new THREE.BoxGeometry(2 * HO, .1, 2 * HO), 0x5a3420); sc.add(bottom); const setDepth = d => bottom.position.y = -d - .05;
  const piles = [0, 1].map(i => { const p = mesh(lowpoly(new THREE.IcosahedronGeometry(.6, 1), .08, 70 + i), 0x8a5a34); p.position.set(i ? 1.6 : -1.7, -.1, i ? -.4 : .3); sc.add(p); return p; });
  // house + fence in the background
  sc.add(at(mesh(new THREE.BoxGeometry(6, 3, 3), 0xf4e4c8), -1, 1.5, -7)); const roof = mesh(new THREE.ConeGeometry(4.6, 1.6, 4), 0xc8504a); roof.rotation.y = Math.PI / 4; roof.position.set(-1, 3.8, -7); roof.scale.z = .6; sc.add(roof);
  for (let i = 0; i < 6; i++) { const wd = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshLambertMaterial({ color: 0x9ad8ff })); wd.position.set(-3 + (i % 3) * 2, 1.4, -5.49); if (i < 3) sc.add(wd); }
  for (let i = -12; i <= 12; i++) { sc.add(at(mesh(new THREE.BoxGeometry(.18, 1.1, .08), 0xf4f0e8), i * .55, .55, -4.5)); } sc.add(at(mesh(new THREE.BoxGeometry(14, .1, .06), 0xf4f0e8), 0, .85, -4.48)); sc.add(at(mesh(new THREE.BoxGeometry(14, .1, .06), 0xf4f0e8), 0, .35, -4.48));
  for (const [x, z, s] of [[4.5, -3, 1.2], [-5, -2.6, 1], [6, 2, 1.4]]) { sc.add(at(mesh(new THREE.CylinderGeometry(.12, .16, 1.4, 5), 0x7a4a2a), x, .7, z)); sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.8 * s, 0), .1, x * 10), 0x4aa84a), x, 1.9, z)); }
  window.__sc = sc; return { scene: sc, setDepth, piles, HO }; }

// ===================== HUD =====================
function caption(t) { const c = CAP.find(c => t >= c.s - .02 && t < c.end); if (!c) return; const k = pop(t - c.s + .02), y = H * .62; og.save(); og.translate(W / 2, y); og.scale(.9 + .1 * k, .9 + .1 * k);
  const txt = c.text.replace(/FUCK/g, 'F***'); og.font = '900 80px Nunito'; og.textAlign = 'center'; og.lineJoin = 'round'; let lines = [txt]; const ws = txt.split(' ');
  if (ws.length > 1 && og.measureText(txt).width > W * .62) { const m = ws.length > 2 ? 2 : 1; lines = [ws.slice(0, m).join(' '), ws.slice(m).join(' ')]; }   // Semi-style: stack into two lines
  lines.forEach((l, i) => { const yy = (i - (lines.length - 1) / 2) * 84; og.lineWidth = 18; og.strokeStyle = '#000'; og.strokeText(l, 0, yy); og.fillStyle = '#ffd23a'; og.fillText(l, 0, yy); }); og.restore(); }
let TIMER = null;    // [start final-time, start secs, zero final-time]
function timerHud(t) { if (!TIMER) return; const [t0, s0, t1] = TIMER; if (t < t0) return; const left = Math.max(0, Math.round(s0 * (1 - clamp((t - t0) / (t1 - t0)) ** 1.15))); const k = pop(t - t0), x = W / 2, y = 230, red = left === 0 && Math.floor(t * 6) % 2;
  og.save(); og.translate(x, y); og.scale(k, k); og.fillStyle = red ? '#ffffff' : '#e8423a'; og.beginPath(); og.roundRect(-200, -72, 400, 128, 32); og.fill(); og.fillStyle = red ? '#e8423a' : '#fff'; og.textAlign = 'center'; og.font = '900 40px Nunito'; og.fillText('MOM HOME IN', 0, -24); og.font = '900 66px Nunito'; og.fillText(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, 0, 38); og.restore(); }
function notif(t, t0, t1, who, msg) { if (t < t0 || t > t1) return; const k = ss(t0, t0 + .15, t) * (1 - ss(t1 - .12, t1, t)), y = 380 - (1 - k) * 260; og.save(); og.globalAlpha = k;
  og.fillStyle = 'rgba(255,255,255,.97)'; og.beginPath(); og.roundRect(90, y, W - 180, 150, 36); og.fill(); og.fillStyle = '#e8427a'; og.beginPath(); og.arc(170, y + 75, 42, 0, 7); og.fill(); og.fillStyle = '#fff'; og.font = '900 44px Nunito'; og.textAlign = 'center'; og.fillText('♥', 170, y + 90);
  og.textAlign = 'left'; og.fillStyle = '#888'; og.font = '900 34px Nunito'; og.fillText(who, 240, y + 60); og.fillStyle = '#16121a'; og.font = '900 46px Nunito'; og.fillText(msg, 240, y + 112); og.restore(); }
function bang(t, t0, txt, col = '#ffd23a', x = W / 2, y = H * .3, rot = -.08) { const d = t - t0; if (d < 0 || d > .7) return; const k = pop(d), a = 1 - ss(.5, .7, d); og.save(); og.globalAlpha = a; og.translate(x, y); og.rotate(rot); og.scale(k * 1.0, k * 1.0); og.font = '900 150px Nunito'; og.textAlign = 'center'; og.lineJoin = 'round'; og.lineWidth = 26; og.strokeStyle = '#16121a'; og.strokeText(txt, 0, 0); og.fillStyle = col; og.fillText(txt, 0, 0); og.restore(); }
function shopCard(t, t0, t1, stage) { if (t < t0 || t > t1) return; const k = pop(t - t0), cx = W * .66, cy = H * .36; og.save(); og.translate(cx, cy); og.scale(k * .82, k * .82);
  og.fillStyle = '#1c1c24'; og.beginPath(); og.roundRect(-230, -330, 460, 660, 54); og.fill(); og.fillStyle = '#f4f6fa'; og.beginPath(); og.roundRect(-205, -300, 410, 600, 34); og.fill();
  og.fillStyle = '#3a6ad8'; og.beginPath(); og.moveTo(-50, -150); og.lineTo(50, -150); og.lineTo(70, -40); og.lineTo(30, 30); og.lineTo(-30, 30); og.lineTo(-70, -40); og.closePath(); og.fill(); og.fillStyle = '#f2c230'; og.fillRect(-66, -70, 132, 16);
  og.textAlign = 'center'; og.fillStyle = '#16121a'; og.font = '900 44px Nunito'; og.fillText('FANCY VASE', 0, 100); og.fillStyle = '#2a8a3a'; og.font = '900 40px Nunito'; og.fillText('$49.99', 0, 150);
  if (stage(t) === 0) { og.fillStyle = '#f2b630'; og.beginPath(); og.roundRect(-150, 190, 300, 80, 40); og.fill(); og.fillStyle = '#16121a'; og.font = '900 40px Nunito'; og.fillText('BUY NOW', 0, 244); }
  else { og.fillStyle = '#e8423a'; og.font = '900 34px Nunito'; og.fillText('Arriving in', 0, 205); og.fillText('3-5 business days', 0, 250); } og.restore(); }

// ===================== SHOTS (voice clock) =====================
const SH = [];
function shot(o0, o1, build) { SH.push({ a: F(o0), b: o1 >= 900 ? DUR + 1 : F(o1), o0, build }); }
const cam = new THREE.PerspectiveCamera(42, W / H, .05, 80);
function camAt(px, py, pz, tx, ty, tz, fov = 42, t = 0, shake = .012) { cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(px + noise1(t * .7) * shake, py + noise1(t * .6 + 9) * shake, pz); cam.lookAt(tx + noise1(t * .5 + 3) * shake * .5, ty, tz); }
const idle = (p, t, extra = {}) => { pose(p, extra); p.userData.body.position.y = Math.sin(t * 2.2) * .008; p.userData.head.rotation.x = Math.sin(t * 1.3) * .03; };
const L = (o, o0) => F(o) - F(o0);   // event time relative to shot start

// ===================== "You Get Hiccups During the Biggest Test of Your Life" =====================
FACES.puff = ctex(256, 256, g => { g.strokeStyle = '#16121a'; g.lineWidth = 9; g.lineCap = 'round'; for (const x of [88, 168]) { g.beginPath(); g.moveTo(x - 18, 118); g.lineTo(x + 18, 112); g.stroke(); } g.fillStyle = '#3a2216'; g.save(); g.translate(88, 86); g.rotate(.3); g.fillRect(-24, -6, 48, 12); g.restore(); g.save(); g.translate(168, 86); g.rotate(-.3); g.fillRect(-24, -6, 48, 12); g.restore(); g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 188, 14, 6, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,120,110,.6)'; g.beginPath(); g.arc(58, 160, 26, 0, 7); g.arc(198, 160, 26, 0, 7); g.fill(); });
FACES.smug = ctex(256, 256, g => { const eye = (x) => { g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(x, 120, 17, 12, 0, 0, 7); g.fill(); g.fillStyle = '#f0b48a'; g.fillRect(x - 20, 100, 40, 12); }; eye(88); eye(168); g.fillStyle = '#3a2216'; g.fillRect(64, 84, 48, 12); g.save(); g.translate(168, 78); g.rotate(-.25); g.fillRect(-24, -6, 48, 12); g.restore(); g.strokeStyle = '#16121a'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(104, 186); g.quadraticCurveTo(136, 200, 160, 176); g.stroke(); });
FACES.scream = ctex(256, 256, g => { g.drawImage(faceTex('shock').image, 0, 0); g.fillStyle = '#f0b48a'; g.fillRect(100, 160, 56, 60); g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 194, 28, 30, 0, 0, 7); g.fill(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, 210, 16, 9, 0, 0, 7); g.fill(); });
const TEACH = { skin: 0xe8b890, hair: 0x9a9aa4, top: 0x3a8a5a, top2: 0x2a6a44, pants: 0x3a3a4a, shoe: 0x2a2a34, sole: 0xe8e0d8, sock: 0x3a3a4a, kind: 'cardigan', bun: true };
const PRIN = { skin: 0xc98a64, hair: 0x1a1414, top: 0x2a3a6a, top2: 0x1a2a4a, pants: 0x2a2a3a, shoe: 0x16121a, sole: 0x3a3a3a, sock: 0x2a2a3a, kind: 'cardigan' };
const BUDDY = { ...DALE, hair: 0x1a1414, top: 0x3a6ad8, top2: 0x2a4aa8, pants: 0x2a2a3a, shoe: 0xf4f4f0 };
const KID = i => ({ ...DALE, skin: [0xf0b48a, 0xc98a64, 0x8a5a3a, 0xf4c8a0, 0xd8a070][i % 5], hair: [0x2a1a14, 0xd8a84a, 0x6a3a1a, 0x1a1414, 0xa8401a][(i * 3) % 5], top: [0xe8423a, 0x3aa86a, 0x8a5ac8, 0x3a8ad8, 0xf2b630, 0xff8ab8][i % 6], top2: 0x2a2a34, pants: [0x2a3a6a, 0x3a3a44, 0x5a4a3a][i % 3], shoe: [0xf4f4f0, 0x2a2a34, 0xe8423a][i % 3], kind: i % 3 === 1 ? 'cardigan' : 'hoodie', bun: i % 6 === 1 });
function sitP(p) { p.userData.legs.forEach(l => { l.rotation.x = -1.45; if (l.userData.knee) l.userData.knee.rotation.x = 1.45; }); p.userData.body.position.y = -.48; }
function tintSkin(p, from, to, k) { if (!p.userData.skinM) { p.userData.skinM = []; p.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHex() === from) { o.material = o.material.clone(); p.userData.skinM.push(o.material); } }); } const c = new THREE.Color(from).lerp(new THREE.Color(to), k); p.userData.skinM.forEach(m => m.color.copy(c)); }
function chairDesk(sc, x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g); g.add(at(mesh(new THREE.BoxGeometry(.9, .06, .6), 0xd8b080), 0, .8, -.42)); for (const [a, b] of [[-.4, -.68], [.4, -.68], [-.4, -.16], [.4, -.16]]) g.add(at(mesh(new THREE.BoxGeometry(.05, .8, .05), 0x6a6a74), a, .4, b));
  g.add(at(mesh(new THREE.BoxGeometry(.5, .05, .45), 0x3a6ad8), 0, .45, .05)); g.add(at(mesh(new THREE.BoxGeometry(.5, .5, .05), 0x3a6ad8), 0, .72, .28)); for (const [a, b] of [[-.22, -.15], [.22, -.15], [-.22, .25], [.22, .25]]) g.add(at(mesh(new THREE.BoxGeometry(.04, .45, .04), 0x6a6a74), a, .22, b));
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(.3, .4), new THREE.MeshLambertMaterial({ map: PAPER })); paper.rotation.x = -Math.PI / 2; paper.position.set(0, .835, -.42); g.add(paper); g.userData.paper = paper; return g; }
const PAPER = ctex(128, 170, (g, w, h) => { g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.fillStyle = '#16121a'; g.font = '900 16px Nunito'; g.textAlign = 'center'; g.fillText('FINAL EXAM', w / 2, 22); g.fillStyle = '#9a9aa4'; for (let i = 0; i < 9; i++) g.fillRect(14, 36 + i * 14, w - 28 - (i % 3) * 18, 4); g.strokeStyle = '#e8423a'; g.lineWidth = 3; g.beginPath(); g.arc(w - 22, h - 22, 14, 0, 7); g.stroke(); });
const APLUS = ctex(128, 170, (g, w, h) => { g.drawImage(PAPER.image, 0, 0); g.fillStyle = '#e8423a'; g.font = '900 54px Nunito'; g.textAlign = 'center'; g.fillText('A+', w / 2, h * .72); });
function classroom() { const sc = new THREE.Scene(); sc.background = new THREE.Color(0xf4ead0); sc.add(new THREE.HemisphereLight(0xffffff, 0xd8c8a8, 1.7)); const k = new THREE.DirectionalLight(0xfff0dc, 1.8); k.position.set(3, 6, 4); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); k.shadow.bias = -.0005; sc.add(k);
  const fl = ctex(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#e8e0cc' : '#d8ccb0'; g.fillRect(x * 32, y * 32, 32, 32); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(4, 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshLambertMaterial({ map: fl })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  sc.add(at(mesh(new THREE.BoxGeometry(14, 3.6, .2), 0xf2d8a0), 0, 1.8, -4.5)); for (const s of [-1, 1]) sc.add(at(mesh(new THREE.BoxGeometry(.2, 3.6, 14), 0xf2d8a0), s * 4.2, 1.8, 0)); sc.add(at(mesh(new THREE.BoxGeometry(14, .9, .22), 0x8a5a34), 0, .45, -4.42));
  const board = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.5), new THREE.MeshLambertMaterial({ map: ctex(512, 184, (g, w, h) => { g.fillStyle = '#2a4a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f4e8'; g.font = '900 44px Nunito'; g.textAlign = 'center'; g.fillText('FINAL EXAM', w / 2, 70); g.font = '900 34px Nunito'; g.fillText('NO TALKING. NO SOUNDS.', w / 2, 130); g.strokeStyle = '#8a6a3a'; g.lineWidth = 14; g.strokeRect(0, 0, w, h); }) })); board.position.set(0, 2.0, -4.38); sc.add(board);
  const clock = new THREE.Group(); clock.position.set(2.6, 2.6, -4.37); sc.add(clock); clock.add(new THREE.Mesh(new THREE.CircleGeometry(.32, 20), new THREE.MeshLambertMaterial({ color: 0xf4f4f0 }))); const ring = new THREE.Mesh(new THREE.RingGeometry(.3, .35, 20), new THREE.MeshLambertMaterial({ color: 0x2a2a34 })); clock.add(ring); const hand = new THREE.Mesh(new THREE.PlaneGeometry(.025, .26), new THREE.MeshBasicMaterial({ color: 0xe8423a })); hand.geometry.translate(0, .12, 0); hand.position.z = .01; clock.add(hand); clock.add(at(new THREE.Mesh(new THREE.PlaneGeometry(.035, .18), new THREE.MeshBasicMaterial({ color: 0x16121a })), 0, .08, .008)); clock.userData.hand = hand;
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshBasicMaterial({ color: 0x9ad8ff })); w.position.set(s * 4.09, 2.0, -1.5); w.rotation.y = -s * Math.PI / 2; sc.add(w); }
  // ceiling tiles (the hero's tile pops out)
  const tiles = []; for (let x = -4; x < 4.2; x += .7) for (let z = -4.4; z < 4; z += .7) { const t = mesh(new THREE.BoxGeometry(.66, .06, .66), 0xf4f4ec); t.position.set(x + .35, 3.6, z + .35); sc.add(t); tiles.push(t); }
  const tdesk = new THREE.Group(); tdesk.position.set(-1.6, 0, -3.4); sc.add(tdesk); tdesk.add(at(mesh(new THREE.BoxGeometry(1.6, .8, .7), 0x8a5a34), 0, .4, 0)); tdesk.add(at(mesh(new THREE.BoxGeometry(.3, .25, .2), 0xe8423a), .5, .92, 0));
  const desks = [], kids = []; let n = 0; for (const z of [-1.7, -.3, 1.1, 2.5]) for (const x of [-2.6, -1.3, 0, 1.3, 2.6]) { if (x === 0 && z === -1.7) { desks.push(null); continue; } const d = chairDesk(sc, x, z); desks.push(d); if (!(x === 0 && z === -.3)) { const kd = person(KID(n++)); kd.position.set(x, 0, z + .05); kd.rotation.y = Math.PI; sc.add(kd); kids.push(kd); } }
  window.__sc = sc; return { scene: sc, desks, kids, tiles, clock, hero: desks[7] }; }
const HX = 0, HZ = -.3;
function kidsIdle(C, t, turn = 0) { C.kids.forEach((kd, i) => { pose(kd, { armL: [-1.1, 0, .3], armR: [-1.2 + Math.sin(t * 9 + i) * .05 * (1 - turn), 0, -.3], lean: .25 * (1 - turn) }); sitP(kd); kd.userData.head.rotation.y = turn * (kd.position.x > 0 ? -1 : 1) * Math.min(1.3, Math.atan2(Math.abs(kd.position.x), Math.max(.3, HZ - kd.position.z + 1.5)) + .4) * (kd.position.z > HZ ? 0 : 1) + turn * (kd.position.z > HZ ? Math.PI * .85 * (kd.position.x >= 0 ? -1 : 1) : 0); kd.setFace(turn > .5 ? (i % 3 ? 'shock' : 'mad') : 'calm'); }); }
function heroAt(C, extra = {}, face = 'calm') { let h = C.heroP; if (!h) { h = C.heroP = person(DALE); h.position.set(HX, 0, HZ + .05); h.rotation.y = Math.PI; C.scene.add(h); } h.setFace(face); return h; }
// HUD bits for this format: shockwave rings around a world point, speech bubbles
const _v = new THREE.Vector3(); function scr(p) { _v.copy(p).project(cam); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; }
const RINGS = []; function ring(t, t0, pos, big = 1) { const d = t - t0; if (d < 0 || d > .6) return; const [x, y] = scr(pos); og.save(); og.strokeStyle = '#ffffff'; og.lineWidth = 10; for (let i = 0; i < 3; i++) { const k = d / .6 - i * .15; if (k <= 0) continue; og.globalAlpha = Math.max(0, 1 - k); og.beginPath(); og.ellipse(x, y, (60 + k * 420) * big, (24 + k * 170) * big, 0, 0, 7); og.stroke(); } og.restore(); }
function bubble(t, t0, t1, txt, x, y, col = '#ffffff') { if (t < t0 || t > t1) return; const k = pop(t - t0); og.save(); og.translate(x, y); og.scale(k, k); og.font = '900 84px Nunito'; const w = og.measureText(txt).width + 80; if (w > W - 60) og.scale((W - 60) / w, (W - 60) / w); og.fillStyle = col; og.strokeStyle = '#16121a'; og.lineWidth = 10; og.beginPath(); og.roundRect(-w / 2, -70, w, 120, 50); og.fill(); og.stroke(); og.beginPath(); og.moveTo(-30, 46); og.lineTo(-60, 110); og.lineTo(10, 48); og.closePath(); og.fill(); og.stroke(); og.fillStyle = '#16121a'; og.textAlign = 'center'; og.fillText(txt, 0, 18); og.restore(); }
const HICS = [9.49, 15.23, 22.13, 27.34, 31.79];
let HERO_WP = null;   // hero chest in world space, for rings

function roomLP(wall = 0xd8e8f4, floor = 0xc8a07a, bg = 0xd8e8f4) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(bg); sc.add(new THREE.HemisphereLight(0xffffff, 0xd8c8b0, 1.7)); const k = new THREE.DirectionalLight(0xfff0dc, 1.8); k.position.set(2.5, 5, 4); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); k.shadow.bias = -.0005; sc.add(k);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshLambertMaterial({ color: floor })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl); sc.add(at(mesh(new THREE.BoxGeometry(14, 4, .2), wall), 0, 2, -2.6)); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), wall), -3.2, 2, 0)); sc.add(at(mesh(new THREE.BoxGeometry(14, .16, .25), 0xf4f0e8), 0, .08, -2.45)); return sc; }
// ===================== "Why Some People Fumble During a Job Interview" =====================
const SK = 0xf0b48a;
const SUITGUY = { skin: SK, hair: 0xd8632a, top: 0x2a3a6a, top2: 0x22305a, pants: 0x2a3a6a, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x2a3a6a, kind: 'cardigan' };
const BOSS = { skin: SK, hair: SK, top: 0x7a7a86, top2: 0x6a6a76, pants: 0x4a4a54, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x4a4a54, kind: 'cardigan' };
function adult(p, s = 1.06) { p.scale.setScalar(s); return p; }
// faces: talking versions (open mouth) for lip sync
const openMouth = (base, col = '#f0b48a') => ctex(256, 256, g => { g.drawImage(faceTex(base).image || base.image, 0, 0); g.fillStyle = col; g.fillRect(92, 166, 72, 40); g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 186, 22, 15, 0, 0, 7); g.fill(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, 194, 13, 6, 0, 0, 7); g.fill(); });
FACES.smugtalk = ctex(256, 256, g => { g.drawImage(FACES.smug.image, 0, 0); g.fillStyle = '#f0b48a'; g.fillRect(92, 166, 72, 40); g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 186, 22, 15, 0, 0, 7); g.fill(); });
FACES.tiredtalk = openMouth('tired'); FACES.calmtalk = openMouth('calm'); FACES.happytalk = ctex(256, 256, g => { g.drawImage(faceTex('happy').image, 0, 0); });
const talking = () => lvl(window.__T) >= 2;
const tf = (p, base) => p.setFace(talking() && FACES[base + 'talk'] ? base + 'talk' : base);
// --- wardrobe ---
// our funkin' genius kid's spiky orange hair, combed down a bit for the interview
const HAIR = 0xd8632a;
function cleanSpikes(p) { const hd = p.userData.head; [...hd.children].forEach(c => { if (c.isMesh && c.material.color && c.material.color.getHex() === HAIR) hd.remove(c); });
  const base = mesh(lowpoly(new THREE.IcosahedronGeometry(.25, 1), .02, 44), HAIR); base.scale.set(1.1, .55, 1.02); base.position.set(0, .42, -.05); hd.add(base);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, c = mesh(lowpoly(new THREE.ConeGeometry(.08, .15, 4), .01, 30 + i), HAIR); c.position.set(Math.cos(a) * .15, .5, Math.sin(a) * .13 - .05); c.rotation.set(Math.sin(a) * .5 - .5, 0, -Math.cos(a) * .5); hd.add(c); }
  const tuft = mesh(new THREE.ConeGeometry(.055, .16, 4), HAIR); tuft.position.set(-.06, .6, .08); tuft.rotation.set(.5, 0, .9); hd.add(tuft);   // neat little front flick, combed to the side
  return p; }
function dressHero(p) { cleanSpikes(p); const T = p.userData.torso; const tie = new THREE.Group(); tie.position.set(0, .38, -.255); T.add(tie); tie.add(at(mesh(new THREE.BoxGeometry(.09, .07, .04), 0xe8323a), 0, .12, 0)); tie.add(at(mesh(new THREE.ConeGeometry(.07, .32, 4), 0xe8323a), 0, -.07, 0)); tie.children[1].rotation.x = Math.PI;
  const belly = mesh(lowpoly(new THREE.IcosahedronGeometry(.13, 1), .01, 3), SK); belly.scale.set(1, .55, .45); belly.position.set(0, .06, .22); T.add(belly);
  for (const s of [-1, 1]) T.add(at(mesh(new THREE.BoxGeometry(.012, .3, .012), 0xf4ead8), s * .12, .3, .23));
  const btn = mesh(new THREE.CylinderGeometry(.03, .03, .012, 8), 0xd8b060); btn.rotation.x = Math.PI / 2; btn.position.set(0, .2, .25); T.add(btn); p.userData.btn = btn; p.userData.tie = tie; return p; }
function dressBoss(p) { const H_ = p.userData.head, T = p.userData.torso; const g = new THREE.Group(); g.position.set(0, .3, .29); H_.add(g); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(.065, .014, 5, 12), 0x16121a); r.position.x = s * .08; g.add(r); } g.add(at(mesh(new THREE.BoxGeometry(.05, .014, .014), 0x16121a), 0, 0, 0));
    for (const s of [-1, 1]) H_.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.08, 0), .02, 8 + s), 0x9a9a9a), s * .27, .33, -.04));
  T.add(at(mesh(new THREE.BoxGeometry(.08, .06, .03), 0x2a5ad8), 0, .52, .245)); const tie = mesh(new THREE.ConeGeometry(.06, .34, 4), 0x2a5ad8); tie.rotation.x = Math.PI; tie.position.set(0, .3, .25); T.add(tie); return adult(p); }
// --- office set ---
function card3(w, h, draw, pw = 256) { const ph = Math.round(pw * h / w), c = document.createElement('canvas'); c.width = pw; c.height = ph; const g = c.getContext('2d'); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: T }));
  m.userData.draw = (...a) => { g.clearRect(0, 0, pw, ph); draw(g, pw, ph, ...a); T.needsUpdate = true; }; m.userData.draw(0); return m; }
function officeChair() { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.04, .04, .32, 6), 0x2a2a2a), 0, .2, 0)); for (let i = 0; i < 5; i++) { const l = mesh(new THREE.BoxGeometry(.04, .03, .32), 0x2a2a2a); l.rotation.y = i * 1.256; l.position.y = .03; g.add(l); }
  g.add(at(mesh(lowpoly(new THREE.BoxGeometry(.56, .12, .52, 2, 1, 2), .02, 6), 0x16161e), 0, .42, 0)); g.add(at(mesh(lowpoly(new THREE.BoxGeometry(.56, .7, .1, 2, 2, 1), .02, 7), 0x16161e), 0, .85, -.26)); return g; }
function woodChair() { const g = new THREE.Group(); g.add(at(mesh(new THREE.BoxGeometry(.5, .06, .46), 0xb87a4a), 0, .44, 0)); for (const [x, z] of [[-.21, -.19], [.21, -.19], [-.21, .19], [.21, .19]]) g.add(at(mesh(new THREE.BoxGeometry(.05, .44, .05), 0x9a6238), x, .22, z));
  g.add(at(mesh(new THREE.BoxGeometry(.5, .5, .05), 0xb87a4a), 0, .72, .21)); return g; }
function office() { const sc = roomLP(0xcfdcea, 0x7a8a9a, 0xcfdcea); sc.children.find(o => o.isHemisphereLight).intensity = 1.5;
  // carpet tiles
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const t = new THREE.Mesh(new THREE.PlaneGeometry(.98, .98), new THREE.MeshLambertMaterial({ color: (i + j) % 2 ? 0x6a7a8a : 0x748494 })); t.rotation.x = -Math.PI / 2; t.position.set(-2.5 + i, .004, -2 + j); t.receiveShadow = true; sc.add(t); }
  const desk = new THREE.Group(); desk.position.set(0, 0, -.75); sc.add(desk); desk.add(at(mesh(lowpoly(new THREE.BoxGeometry(1.8, .08, .82, 3, 1, 2), .01, 2), 0x8a5a34), 0, .74, 0)); desk.add(at(mesh(new THREE.BoxGeometry(1.76, .62, .05), 0x7a4a2a), 0, .4, .37)); for (const s of [-1, 1]) desk.add(at(mesh(new THREE.BoxGeometry(.05, .7, .78), 0x7a4a2a), s * .86, .35, 0));
  const lap = new THREE.Group(); lap.position.set(.42, .78, -.85); sc.add(lap); lap.add(mesh(new THREE.BoxGeometry(.42, .02, .3), 0x9aa0ac)); const scrn = mesh(new THREE.BoxGeometry(.42, .28, .015), 0x9aa0ac); scrn.position.set(0, .14, .15); scrn.rotation.x = -.25; lap.add(scrn); const disp = new THREE.Mesh(new THREE.PlaneGeometry(.38, .24), new THREE.MeshBasicMaterial({ color: 0x8fd0ff })); disp.position.set(0, .14, .14); disp.rotation.set(-.25, Math.PI, 0); lap.add(disp);
  const mug = new THREE.Group(); mug.position.set(-.55, .78, -.62); sc.add(mug); mug.add(at(mesh(new THREE.CylinderGeometry(.06, .055, .13, 10), 0xf4f4f0), 0, .065, 0)); const hdl = mesh(new THREE.TorusGeometry(.035, .012, 5, 10), 0xf4f4f0); hdl.position.set(.07, .07, 0); mug.add(hdl); mug.add(at(new THREE.Mesh(new THREE.CircleGeometry(.052, 10), new THREE.MeshLambertMaterial({ color: 0x4a2a14 })), 0, .12, 0)); mug.children[2].rotation.x = -Math.PI / 2;
  const plate = card3(.4, .1, (g, w, h, s) => { g.fillStyle = s ? '#d8b060' : '#2a2a30'; g.fillRect(0, 0, w, h); g.fillStyle = s ? '#16121a' : '#e8c870'; g.font = `900 ${h * .55}px Nunito`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s ? 'THE BOSS' : 'HIRING MGR', w / 2, h * .55); }); plate.position.set(0, .84, -.36); plate.rotation.x = -.3; sc.add(plate); sc.add(at(mesh(new THREE.BoxGeometry(.42, .02, .08), 0x2a2a30), 0, .79, -.38));
  const pad = card3(.26, .34, (g, w, h, k) => { g.fillStyle = '#fff8c0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9ac0e0'; g.lineWidth = 2; for (let y = 40; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = '#e8323a'; g.fillRect(28, 0, 3, h);
    if (k > 0) { g.save(); g.beginPath(); g.rect(0, 0, w * Math.min(1, k * 1.3), h); g.clip(); g.fillStyle = '#16121a'; g.font = '900 150px Nunito'; g.textAlign = 'center'; g.fillText('NO', w / 2, h * .62); g.restore(); } if (k > .85) { g.strokeStyle = '#e8323a'; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, h * .5, w * .44, 0, 7); g.stroke(); } }, 256);
  pad.rotation.x = -Math.PI / 2; pad.rotation.z = .2; pad.position.set(-.1, .785, -.95); sc.add(pad);
  const pen = mesh(new THREE.CylinderGeometry(.008, .008, .16, 6), 0x2a5ad8); pen.rotation.z = Math.PI / 2; pen.position.set(.08, .8, -.95); sc.add(pen);
  const bc = officeChair(); bc.position.set(0, 0, -1.5); sc.add(bc); const hc = woodChair(); hc.position.set(0, 0, .3); sc.add(hc);
  // back wall: door, window with skyline, poster, clock; side: filing cabinet, plant, water cooler
  const doorPiv = new THREE.Group(); doorPiv.position.set(-2.4, 0, -2.45); sc.add(doorPiv); const door = mesh(new THREE.BoxGeometry(.95, 2.1, .06), 0x8a5a34); door.position.set(.475, 1.05, 0); doorPiv.add(door); doorPiv.add(at(mesh(new THREE.SphereGeometry(.04, 6, 4), 0xd8b060), .85, 1.0, .05));
  sc.add(at(new THREE.Mesh(new THREE.PlaneGeometry(.95, 2.1), new THREE.MeshBasicMaterial({ color: 0x2a2a34 })), -1.925, 1.05, -2.48));
  sc.add(at(mesh(new THREE.BoxGeometry(1.6, 1.2, .08), 0xf4f0e8), 1.3, 1.85, -2.47)); const city = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.05), new THREE.MeshBasicMaterial({ map: ctex(256, 192, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6ab8ff'); gr.addColorStop(1, '#c8e8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const bw = 20 + hash(i) * 20, bh = 60 + hash(i + 2) * 100, x = i * 28; g.fillStyle = ['#7a8aa8', '#8a9ab8', '#6a7a98'][i % 3]; g.fillRect(x, h - bh, bw, bh); g.fillStyle = '#d8e8ff'; for (let y = h - bh + 8; y < h - 6; y += 14) for (let xx = x + 4; xx < x + bw - 4; xx += 8) g.fillRect(xx, y, 4, 6); } }) })); city.position.set(1.3, 1.85, -2.42); sc.add(city); sc.add(at(mesh(new THREE.BoxGeometry(.06, 1.1, .1), 0xf4f0e8), 1.3, 1.85, -2.4));
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(.6, .8), new THREE.MeshLambertMaterial({ map: ctex(150, 200, (g, w, h) => { g.fillStyle = '#2a3a6a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c230'; g.beginPath(); g.arc(w / 2, 80, 34, 0, 7); g.fill(); g.fillStyle = '#16121a'; g.beginPath(); g.arc(w / 2 - 12, 74, 5, 0, 7); g.arc(w / 2 + 12, 74, 5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 20px Nunito'; g.textAlign = 'center'; g.fillText('HANG IN', w / 2, 150); g.fillText('THERE', w / 2, 175); }) })); poster.position.set(-.6, 1.9, -2.48); sc.add(poster);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(.2, 20), new THREE.MeshLambertMaterial({ map: ctex(128, 128, (g, w) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#16121a'; g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.moveTo(64, 64); g.lineTo(92, 64); g.stroke(); }) })); clk.position.set(.25, 2.75, -2.48); sc.add(clk);
  const cab = mesh(new THREE.BoxGeometry(.5, 1.2, .55), 0x8a92a0); cab.position.set(-3.0 + .35, .6, -1.6); sc.add(cab); for (let i = 0; i < 3; i++) sc.add(at(mesh(new THREE.BoxGeometry(.14, .03, .03), 0xd8d8e0), -2.65 + .26, .3 + i * .38, -1.6));
  sc.add(at(mesh(new THREE.CylinderGeometry(.2, .16, .4, 8), 0xc8603a), 2.4, .2, -2.0)); for (let i = 0; i < 8; i++) { const lf = mesh(new THREE.ConeGeometry(.08, .7, 4), 0x3a9a4a); lf.position.set(2.4, .65, -2.0); lf.rotation.set(Math.cos(i) * .6, i, Math.sin(i * 1.7) * .6); sc.add(lf); }
  for (let i = 0; i < 3; i++) sc.add(at(mesh(new THREE.BoxGeometry(.32, .04, .24), [0xf4f4f0, 0xe8e8d8, 0xf4f4f0][i]), -.55, .79 + i * .04, -1.0));
  return { sc, mug, lap, plate, pad, pen, bc, hc, doorPiv, disp }; }
const SEAT = .07;   // y offset for someone sitting on these chairs
const bossSit = (S, b) => { b.position.set(0, SEAT + .02, -1.5); b.rotation.y = 0; };
const heroSit = (S, h) => { h.position.set(0, SEAT, .3); h.rotation.y = Math.PI; };
function sweat(sc, n = 10) { return [...Array(n)].map(() => { const d = mesh(new THREE.SphereGeometry(.03, 6, 5), 0x7ac8ff); d.scale.y = 1.4; sc.add(d); return d; }); }
function sweatUp(ds, h, t, k = 1) { h.updateMatrixWorld(true); ds.forEach((d, i) => { const q = (t * (1.2 + k) + hash(i)) % 1, side = i % 2 ? 1 : -1; const p = h.userData.head.localToWorld(V(side * (.22 + q * .15), .5 - q * .1, .05)); d.position.set(p.x, p.y - q * q * 1.2, p.z); d.visible = i < 3 + k * 7; }); }
const HP = p => { p.updateMatrixWorld(true); return p.userData.head.localToWorld(V(0, .3, .2)); };

// ===================== "You Slipped on a Wet Floor at Work" =====================
CAP.forEach(c => { c.text = c.text.replace(/\bASS+\b/g, 'A**').replace(/A{4,}H+/g, 'AHHHH').replace(/Y{4,}/g, 'YYY').replace(/E{4,}/g, 'EEE').replace(/S{4,}/g, 'SSS'); });
const GKID = { ...DALE, skin: SK, top: 0x3a8ad8, top2: 0x2a6ab8 };      // our funkin' genius kid, messy spiky hair and all
function nameTag(p) { const t = new THREE.Mesh(new THREE.PlaneGeometry(.14, .08), new THREE.MeshBasicMaterial({ map: ctex(140, 80, g => { g.fillStyle = '#e8323a'; g.fillRect(0, 0, 140, 24); g.fillStyle = '#fff'; g.fillRect(0, 24, 140, 56); g.fillStyle = '#fff'; g.font = '900 16px Nunito'; g.textAlign = 'center'; g.fillText('HELLO', 70, 18); g.fillStyle = '#16121a'; g.font = '900 26px Nunito'; g.fillText('genius', 70, 62); }) })); t.position.set(-.1, .4, .255); p.userData.torso.add(t); return p; }
const kid = () => nameTag(person(GKID));
// --- props ---
const billT = ctex(200, 92, (g, w, h) => { g.fillStyle = '#9ad08a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a6a3a'; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#5a9a5a'; g.beginPath(); g.ellipse(w / 2, h / 2, 26, 32, 0, 0, 7); g.fill(); g.fillStyle = '#1a4a2a'; g.font = '900 30px Nunito'; g.fillText('100', 12, 36); g.textAlign = 'right'; g.fillText('100', w - 12, h - 12); });
function bill(s = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.3 * s, .14 * s), new THREE.MeshLambertMaterial({ map: billT, side: THREE.DoubleSide })); return m; }
function handPos(p, i = 1) { p.updateMatrixWorld(true); return p.userData.arms[i].userData.hand.getWorldPosition(V()); }
function holdBill(sc, p, i = 1) { const b = bill(); sc.add(b); return () => { b.position.copy(handPos(p, i)).add(V(0, .06, .06)); b.rotation.set(-.3, p.rotation.y, .1); }; }
const signT = ctex(180, 260, (g, w, h) => { g.fillStyle = '#ffd21a'; g.fillRect(0, 0, w, h); g.fillStyle = '#16121a'; g.font = '900 30px Nunito'; g.textAlign = 'center'; g.fillText('CAUTION', w / 2, 44); g.fillRect(14, 56, w - 28, 5);
  g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = '#16121a'; g.beginPath(); g.arc(98, 92, 13, 0, 7); g.fill(); g.beginPath(); g.moveTo(92, 108); g.lineTo(70, 150); g.moveTo(84, 124); g.lineTo(120, 112); g.moveTo(84, 124); g.lineTo(52, 118); g.moveTo(70, 150); g.lineTo(104, 166); g.lineTo(124, 150); g.moveTo(70, 150); g.lineTo(46, 176); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(30, 186); g.quadraticCurveTo(90, 176, 150, 186); g.stroke(); g.font = '900 28px Nunito'; g.fillText('WET', w / 2, 220); g.fillText('FLOOR', w / 2, 250); });
function wetSign() { const g = new THREE.Group(); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.36, .55), new THREE.MeshLambertMaterial({ map: signT, side: THREE.DoubleSide })); p.position.set(0, .27, s * .08); p.rotation.x = s * .28; if (s < 0) p.rotation.y = Math.PI; p.castShadow = true; g.add(p); } g.add(at(mesh(new THREE.BoxGeometry(.38, .04, .06), 0xe8b81a), 0, .55, 0)); return g; }
function puddle(sc, x, z, r = .7) { const p = new THREE.Mesh(new THREE.CircleGeometry(r, 18), new THREE.MeshPhongMaterial({ color: 0x9ad8ff, transparent: true, opacity: .55, shininess: 120, specular: 0xffffff })); p.rotation.x = -Math.PI / 2; p.position.set(x, .006, z); p.scale.set(1.3, 1, 1); sc.add(p); return p; }
function capHat(p, col = 0xe8323a) { const g = new THREE.Group(); g.position.set(0, .48, -.02); p.userData.head.add(g); g.add(mesh(new THREE.SphereGeometry(.32, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), col)); g.add(at(mesh(new THREE.BoxGeometry(.32, .03, .26), col), 0, .02, .3)); return g; }
function shadesOn(p) { const g = new THREE.Group(); g.position.set(0, .32, .28); p.userData.head.add(g); for (const s of [-1, 1]) g.add(at(mesh(new THREE.BoxGeometry(.16, .08, .03), 0x16121a), s * .09, 0, 0)); g.add(at(mesh(new THREE.BoxGeometry(.05, .02, .02), 0x16121a), 0, .02, 0)); return g; }
function specsOn(p) { const g = new THREE.Group(); g.position.set(0, .3, .29); p.userData.head.add(g); for (const s of [-1, 1]) { const r = mesh(new THREE.TorusGeometry(.06, .012, 5, 12), 0xc8a050); r.position.x = s * .08; g.add(r); } return g; }
// --- the cast of people who feel bad for you ---
const CAST = {
  janitor: { o: { skin: 0xc98a64, hair: 0x2a1a14, top: 0x3a7a9a, top2: 0x2a6a8a, pants: 0x3a7a9a, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x3a7a9a, kind: 'cardigan' }, dress: p => { capHat(p, 0x2a5a7a); } },
  mailman: { o: { skin: 0xf0c8a0, hair: 0x8a5a2a, top: 0x5a7ac8, top2: 0x4a6ab8, pants: 0x2a3a6a, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x2a3a6a, kind: 'cardigan' }, dress: p => { capHat(p, 0x2a3a6a); p.userData.torso.add(at(mesh(new THREE.BoxGeometry(.3, .26, .12), 0x8a5a34), .2, .15, .2)); } },
  pizza: { o: { skin: 0xe8b890, hair: 0x16121a, top: 0xe8323a, top2: 0xc8282a, pants: 0x2a2a34, shoe: 0x16121a, sole: 0xf4f4f0, sock: 0xf4f4f0, kind: 'cardigan' }, dress: p => { capHat(p, 0xe8323a); } },
  grandma: { o: { ...MOM, skin: 0xf0c8a8, hair: 0xe0e0e8, top: 0xc87ab8, top2: 0xa85a98, pants: 0x6a5a7a }, dress: p => { specsOn(p); } },
  dude: { o: { skin: 0x8a5a3a, hair: 0x16121a, top: 0x3ab86a, top2: 0x2a985a, pants: 0x3a3a44, shoe: 0xf4f4f0, sole: 0xe8323a, sock: 0xf4f4f0, kind: 'cardigan' }, dress: p => { shadesOn(p); } },
  co1: { o: { skin: 0xd89a70, hair: 0x5a3a1a, top: 0xf2b630, top2: 0xd8962a, pants: 0x3a3a54, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x3a3a54, kind: 'cardigan', bun: true, lashes: true } },
  co2: { o: { skin: 0xf0c8a0, hair: 0x16121a, top: 0x8a5ac8, top2: 0x6a40a8, pants: 0x2a2a34, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x2a2a34, kind: 'cardigan' } },
  co3: { o: { skin: 0x8a5a3a, hair: 0x16121a, top: 0x3ab8a8, top2: 0x2a9888, pants: 0x4a4a54, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x4a4a54, kind: 'cardigan' }, dress: p => specsOn(p) } };
function npc(k) { const c = CAST[k], p = adult(person(c.o)); if (c.dress) c.dress(p); return p; }
// --- sets ---
function workBath() { const sc = roomLP(0xcfe8ec, 0xe8ecf0, 0xcfe8ec);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 8; j++) { const t = new THREE.Mesh(new THREE.PlaneGeometry(.49, .49), new THREE.MeshLambertMaterial({ color: (i + j) % 2 ? 0xf4f6f8 : 0xc8d0d8 })); t.rotation.x = -Math.PI / 2; t.position.set(-2.75 + i * .5, .003, -2.25 + j * .5); t.receiveShadow = true; sc.add(t); }
  for (let i = 0; i < 3; i++) { const x = -2.4 + i * .9; sc.add(at(mesh(new THREE.BoxGeometry(.05, 1.9, 1.3), 0x6a9ac8), x - .45, 1.05, -1.9)); const d = mesh(new THREE.BoxGeometry(.8, 1.7, .05), 0x7aaad8); d.position.set(x, 1.0, -1.25); sc.add(d); sc.add(at(mesh(new THREE.SphereGeometry(.03, 6, 4), 0xc8ccd8), x + .3, 1.0, -1.22)); }
  sc.add(at(mesh(new THREE.BoxGeometry(.05, 1.9, 1.3), 0x6a9ac8), .3, 1.05, -1.9));
  sc.add(at(mesh(new THREE.BoxGeometry(1.8, .12, .55), 0xe8e4dc), 1.55, .85, -2.25)); for (const x of [1.1, 2.0]) { sc.add(at(mesh(new THREE.CylinderGeometry(.18, .14, .1, 10), 0xf4f4f8), x, .92, -2.2)); sc.add(at(mesh(new THREE.CylinderGeometry(.02, .02, .2, 6), 0xc8ccd8), x, 1.0, -2.42)); }
  const mir = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .9), new THREE.MeshPhongMaterial({ color: 0xc8e0f0, shininess: 90 })); mir.position.set(1.55, 1.65, -2.49); sc.add(mir); sc.add(at(mesh(new THREE.BoxGeometry(.35, .3, .2), 0xd8dce4), 2.75, 1.4, -2.4));
  const door = mesh(new THREE.BoxGeometry(.95, 2.1, .06), 0x8a6a4a); door.position.set(-3.08, 1.05, .6); door.rotation.y = Math.PI / 2; sc.add(door); const sign = wetSign(); sign.position.set(.1, 0, -.4); sign.rotation.y = .4; sc.add(sign); puddle(sc, .1, -.2, .75);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(.18, 20), new THREE.MeshLambertMaterial({ map: ctex(128, 128, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#16121a'; g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 104); g.moveTo(64, 64); g.lineTo(64, 20); g.stroke(); }) })); clk.position.set(-1.2, 2.55, -2.49); sc.add(clk);
  return { sc, sign }; }
function street() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x8fd0ff); sc.fog = new THREE.Fog(0x8fd0ff, 16, 40); sc.add(new THREE.HemisphereLight(0xffffff, 0x9a9a9a, 1.6)); const k = new THREE.DirectionalLight(0xfff0dc, 1.8); k.position.set(3, 7, 5); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); sc.add(k);
  sc.add(at(mesh(new THREE.BoxGeometry(40, .1, 40), 0x4a4a54), 0, -.05, 0)); sc.add(at(mesh(new THREE.BoxGeometry(40, .14, 4), 0xc8c8cc), 0, .02, -1.0)); for (let i = -8; i < 9; i++) sc.add(at(mesh(new THREE.BoxGeometry(.9, .01, .12), 0xf2c230), i * 2, .01, 2.3));
  const cols = [0xe8a07a, 0x7ab8e8, 0xf2d27a, 0xb88ad8, 0x8ad8a0, 0xe87a8a]; for (let i = 0; i < 8; i++) { const h = 3 + hash(i) * 4, b = mesh(new THREE.BoxGeometry(2.6, h, 2), cols[i % 6]); b.position.set(-9 + i * 2.7, h / 2, -4.2); sc.add(b); for (let r = 0; r < Math.floor(h / 1.1); r++) for (const dx of [-.6, .6]) sc.add(at(new THREE.Mesh(new THREE.PlaneGeometry(.5, .6), new THREE.MeshLambertMaterial({ color: 0x9ad8ff })), -9 + i * 2.7 + dx, .9 + r * 1.1, -3.19)); }
  const bs = new THREE.Group(); bs.position.set(2.6, 0, -2.2); sc.add(bs); bs.add(at(mesh(new THREE.BoxGeometry(2.2, .08, 1), 0x3a6ad8), 0, 2.2, 0)); for (const x of [-1, 1]) bs.add(at(mesh(new THREE.BoxGeometry(.08, 2.2, .08), 0xc8ccd8), x, 1.1, .4)); bs.add(at(mesh(new THREE.BoxGeometry(1.6, .08, .4), 0x8a5a34), 0, .5, -.2));
  const bsign = new THREE.Mesh(new THREE.PlaneGeometry(.6, .3), new THREE.MeshBasicMaterial({ map: ctex(120, 60, g => { g.fillStyle = '#3a6ad8'; g.fillRect(0, 0, 120, 60); g.fillStyle = '#fff'; g.font = '900 34px Nunito'; g.textAlign = 'center'; g.fillText('BUS', 60, 44); }) })); bsign.position.set(-1.0, 2.55, .45); bs.add(bsign); bs.add(at(mesh(new THREE.BoxGeometry(.06, 2.6, .06), 0xc8ccd8), -1.0, 1.3, .5));
  for (const [x, z] of [[-4.5, -2.3], [6, -2.3]]) { sc.add(at(mesh(new THREE.CylinderGeometry(.1, .14, 1.4, 5), 0x7a4a2a), x, .7, z)); sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.8, 0), .1, x * 10), 0x4aa84a), x, 1.9, z)); }
  return { sc }; }
// lying flat on your back (face up), legs kicking
function layDown(p, x, z, ry = 0, y = .26) { p.position.set(x, y, z); p.rotation.set(-Math.PI / 2, 0, 0); p.rotation.order = 'YXZ'; p.rotation.y = ry; }
const stars3 = sc => [...Array(5)].map(() => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.06, 0), new THREE.MeshBasicMaterial({ color: 0xffd23a })); sc.add(s); return s; });
function lieCam(h, t, back = .75, up = 1.0, side = .25, fov = 46, sh = .01) { const hp = HP(h), a = V(hp.x - h.position.x, 0, hp.z - h.position.z).normalize(), r = V(-a.z, 0, a.x); camAt(hp.x + a.x * back + r.x * side, hp.y + up, hp.z + a.z * back + r.z * side, hp.x - a.x * .15, hp.y - .05, hp.z - a.z * .15, fov, t, sh); }
function lieCamF(h, t, d = 1.4, up = 1.5, side = .2, fov = 44, sh = .01) { const hp = HP(h), a = V(hp.x - h.position.x, 0, hp.z - h.position.z).normalize(), r = V(-a.z, 0, a.x); camAt(hp.x - a.x * d + r.x * side, hp.y + up, hp.z - a.z * d + r.z * side, hp.x - a.x * .2, hp.y, hp.z - a.z * .2, fov, t, sh); }
function spinStars(st, c, t) { st.forEach((s, i) => { const a = t * 4 + i / st.length * 6.28; s.position.set(c.x + Math.cos(a) * .35, c.y + .15 + Math.sin(t * 8 + i) * .03, c.z + Math.sin(a) * .35); s.rotation.y = t * 5; }); }

// ---------- generic bits ----------
function flame(s = 1) { const g = new THREE.Group(); const o = new THREE.Mesh(new THREE.ConeGeometry(.08 * s, .28 * s, 10), new THREE.MeshBasicMaterial({ color: 0xff7a1a })); o.position.y = .14 * s; g.add(o); const i_ = new THREE.Mesh(new THREE.ConeGeometry(.045 * s, .16 * s, 10), new THREE.MeshBasicMaterial({ color: 0xffe25a })); i_.position.set(0, .09 * s, .02 * s); g.add(i_); return g; }
function puffs(sc, n = 14, col = 0x9ac85a, op = .45) { return [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); sc.add(m); return m; }); }
function puffsUpd(ps, c, t, rise = 1.0, rad = .35, op = .45, speed = .5) { ps.forEach((m, i) => { const q = (t * speed + hash(i)) % 1, a = i * 2.4 + t; m.position.set(c.x + Math.cos(a) * rad * (.5 + q), c.y + q * rise, c.z + Math.sin(a) * rad * (.5 + q) * .6); m.scale.setScalar(.6 + q * 1.4); m.material.opacity = op * Math.sin(q * Math.PI); }); }
function bulb() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff27a }))); g.add(at(mesh(new THREE.CylinderGeometry(.05, .05, .08, 12), 0x9aa0ac), 0, -.14, 0)); g.add(new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: .25 }))); return g; }
function sparkles(sc, n = 10, col = 0xffffff) { return [...Array(n)].map(() => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.05, 0), new THREE.MeshBasicMaterial({ color: col })); s.scale.y = 2.2; sc.add(s); return s; }); }
function sparkUpd(sp, c, t, r = .55) { sp.forEach((s, i) => { const q = (t * 1.3 + hash(i)) % 1, a = hash(i + 4) * 6.28; const side = i % 2 ? 1 : -1; s.position.set(c.x + side * r * (.75 + hash(i + 1) * .6), c.y + (hash(i + 2) - .4) * r * 1.6, c.z + Math.sin(a) * r * .4 - .1); s.scale.setScalar(Math.sin(q * Math.PI) * 1.2); s.scale.y *= 2.2; s.rotation.y = t * 3; }); }
// ballistic particle burst: parts(sc, n, make) -> burstUpd(ps, t0, t, origin fn)
function parts(sc, n, make) { return [...Array(n)].map((_, i) => { const m = make(i); m.userData.v = V((hash(i * 3 + 1) - .5), hash(i * 5 + 2), (hash(i * 7 + 3) - .5)); sc.add(m); m.visible = false; return m; }); }
function burstUpd(ps, t0, t, org, sp = V(3, 3, 3), grav = 5, life = 9) { ps.forEach((m, i) => { const d = t - t0 - hash(i + 9) * .05; m.visible = d > 0 && d < life; if (!m.visible) return; const o = typeof org === 'function' ? org(i) : org, v = m.userData.v; m.position.set(o.x + v.x * sp.x * d, o.y + v.y * sp.y * d - grav * d * d, o.z + v.z * sp.z * d); m.rotation.set(d * 9 + i, d * 7, i); }); }
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function scrCard(w, h, draw, pw = 256) { const ph = Math.round(pw * h / w), c = document.createElement('canvas'); c.width = pw; c.height = ph; const g = c.getContext('2d'); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T }));
  m.userData.draw = (...a) => { g.clearRect(0, 0, pw, ph); draw(g, pw, ph, ...a); T.needsUpdate = true; }; m.userData.draw(1); return m; }
function dimScene(sc, k, bg0, bg1 = 0x0a0e1c) { sc.traverse(o => { if (o.isLight) { if (o.userData.i0 === undefined) o.userData.i0 = o.intensity; if (!o.userData.keep) o.intensity = o.userData.i0 * (1 - k * .88); } }); sc.background = new THREE.Color(bg0).lerp(new THREE.Color(bg1), k); }


// ===================== "Why Your Arm Is Illegal" (Semi-style characters + staging, captions only) =====================
for (const k of ['madopen', 'puff', 'smug', 'scream', 'smugtalk', 'tiredtalk', 'calmtalk', 'happytalk', 'blink', 'ko', 'ahh']) delete FACES[k];   // regenerate every face in the Semi style
const HERO = { ...DALE, skin: SK, pants: 0x2a3a5a, shoe: 0xf4f4f4, sole: 0xd8d8d8 };
const DOC = { skin: 0xf0c8a0, hair: 0x5a3a24, top: 0xf8f8fa, top2: 0xe8e8ee, pants: 0x3a4a6a, shoe: 0x3a2a24, sole: 0x2a2020, sock: 0x3a4a6a, kind: 'cardigan' };
const COP = { skin: 0xc98a64, hair: 0x16121a, top: 0x1e2a4a, top2: 0x1e2a4a, pants: 0x1e2a4a, shoe: 0x111114, sole: 0x222226, sock: 0x1e2a4a, sleeves: true };
const GUY = { skin: 0xf0c8a0, hair: 0x6a4a2a, top: 0x3a8ad8, top2: 0x3a8ad8, pants: 0x2a3a5a, shoe: 0xf4f4f4, sole: 0xd8d8d8, sock: 0x2a3a5a };
function docDress(p) { const c = mesh(new THREE.BoxGeometry(.44, .5, .32), 0xf8f8fa); c.position.set(0, -.2, 0); p.userData.torso.add(c); c.scale.z = .9; return p; }
function copDress(p) { const h = mesh(new THREE.SphereGeometry(.34, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x111118); h.position.set(0, .46, -.02); h.scale.set(1, .9, 1.05); p.userData.head.add(h);
  const v = new THREE.Mesh(new THREE.PlaneGeometry(.5, .16), new THREE.MeshStandardMaterial({ color: 0x223344, roughness: .1, metalness: .4, transparent: true, opacity: .6 })); v.position.set(0, .42, .3); p.userData.head.add(v);
  p.userData.torso.add(at(mesh(new THREE.BoxGeometry(.42, .4, .3), 0x111118), 0, .36, 0)); const b = scrCard(.22, .07, (g, w, h) => { g.fillStyle = '#111118'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 ${h * .8}px Nunito`; g.textAlign = 'center'; g.fillText('POLICE', w / 2, h * .82); }, 128); b.position.set(0, .45, .152); p.userData.torso.add(b); return p; }
function shield(p) { const s = new THREE.Group(); const m = mesh(new THREE.BoxGeometry(.62, 1.05, .04), 0x14141a); s.add(m); const t = scrCard(.5, .14, (g, w, h) => { g.fillStyle = '#14141a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 ${h * .78}px Nunito`; g.textAlign = 'center'; g.fillText('POLICE', w / 2, h * .8); }, 256); t.position.set(0, .2, .022); s.add(t);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(.4, .14), new THREE.MeshStandardMaterial({ color: 0x8ab0d0, transparent: true, opacity: .5 })); w.position.set(0, .4, .022); s.add(w); p.add(s); s.position.set(0, .95, .38); return s; }


// ---------- motion helpers ----------
// NPC speech: whole body bobs with the voice level (no mouth movement)
function talkBob(p, on = true) { if (!on) return; const l = lvl(window.__T); p.userData.body.position.y += l * .06; p.userData.torso.rotation.x += l * .08; }
// pop an arm off a person: hides theirs, returns a world-space copy to throw around
function detachArm(sc, p, i) { p.updateMatrixWorld(true); const A = p.userData.arms[i], c = A.clone(true); A.getWorldPosition(c.position); A.getWorldQuaternion(c.quaternion); c.scale.copy(p.scale); c.userData = { elbow: c.children[1], hand: c.children[1].children[1] }; sc.add(c); c.visible = false; return c; }
function aimArm(c, dir) { c.quaternion.setFromUnitVectors(V(0, -1, 0), dir.clone().normalize()); }
// one-shot smoke blast
function blast(sc, n = 16, col = 0xf2f2f2) { return [...Array(n)].map((_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.16, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: .95, depthWrite: false })); m.userData.d = V(hash(i * 3) - .5, hash(i * 5) - .35, hash(i * 7) - .5).normalize(); m.visible = false; sc.add(m); return m; }); }
function blastUpd(b, t0, t, org, size = 1, dir = V(0, 0, 0), life = 1.6) { b.forEach((m, i) => { const d = t - t0; m.visible = d > 0 && d < life; if (!m.visible) return; const k = 1 - Math.exp(-d * 5); m.position.copy(org).addScaledVector(m.userData.d, k * size * (.5 + hash(i) * .7)).addScaledVector(dir, k * size); m.scale.setScalar(size * (1 + k * 2.4) * (.6 + hash(i + 2) * .6)); m.material.opacity = .95 * Math.max(0, 1 - d / life); }); }
function ring3(sc, col = 0xffffff) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 6, 40), basic(col, { transparent: true, opacity: .8, depthWrite: false })); r.visible = false; sc.add(r); return r; }
function ringUpd(r, t0, t, org, size = 3, face = null) { const d = t - t0; r.visible = d > 0 && d < .6; if (!r.visible) return; r.position.copy(org); if (face) r.lookAt(face); r.scale.setScalar(.2 + d / .6 * size); r.material.opacity = .8 * (1 - d / .6); }
function shards3(sc, n = 40, col = 0xbfe8ff) { return parts(sc, n, i => { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(.04 + hash(i) * .06, 0), new THREE.MeshStandardMaterial({ color: col, roughness: .1, metalness: .3, transparent: true, opacity: .85 })); return m; }); }
function trail(sc, n = 30, col = 0xeeeeee) { return [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.18, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: .8, depthWrite: false })); m.visible = false; sc.add(m); return m; }); }
function trailUpd(tr, pathAt, t, t0, span = .8) { tr.forEach((m, i) => { const tt_ = t - (i / tr.length) * span; m.visible = tt_ > t0 && t > t0; if (!m.visible) return; m.position.copy(pathAt(tt_)); const age = t - tt_; m.scale.setScalar(1 + age * 4); m.material.opacity = .8 * (1 - i / tr.length); }); }
function sky3(sc, top = '#4aa8ff', bot = '#cfeeff') { sc.background = ctex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
function sign3(w, h, bg, fg, lines, pw = 512) { return scrCard(w, h, (g, W_, H_) => { g.fillStyle = bg; g.fillRect(0, 0, W_, H_); g.fillStyle = fg; g.textAlign = 'center'; const n = lines.length; lines.forEach((l, i) => { const [txt, sz] = Array.isArray(l) ? l : [l, .7 / n]; g.font = `900 ${H_ * sz}px Nunito`; g.fillText(txt, W_ / 2, H_ * ((i + .5) / n) + H_ * sz * .36); }); }, pw); }
function rolledShirt(col = 0xe8423a) { const m = mesh(new THREE.CylinderGeometry(.07, .07, .3, 10), col); m.rotation.z = Math.PI / 2; const g = new THREE.Group(); g.add(m); for (const s of [-1, 1]) { const b = mesh(new THREE.TorusGeometry(.07, .012, 6, 12), 0xf4f4f4); b.rotation.y = Math.PI / 2; b.position.x = s * .1; g.add(b); } return g; }
function swellArms(p, k) { p.userData.arms.forEach(A => { A.children[0].scale.set(1 + k * 2.6, 1 + k * .25, 1 + k * 2.6); A.userData.elbow.children[0].scale.set(1 + k * 3.0, 1 + k * .2, 1 + k * 3.0); }); }
const SKIN_K = [0xf0c8a0, 0xc98a64, 0x8a5a3a, 0xf4d0b0, 0xd8a070, 0x6a4028];
const TOPS = [0xe8423a, 0x3a8ad8, 0x3ab86a, 0xf2b630, 0x8a5ac8, 0xf4f4f4, 0x2a2a34, 0xff8a3a, 0x5ac8e8, 0xe86aa8];
function guy(i) { return { skin: SKIN_K[i % 6], hair: [0x2a1a14, 0x6a4a2a, 0xd8a84a, 0x16121a, 0xa8401a][(i * 3) % 5], top: TOPS[i % 10], top2: TOPS[i % 10], pants: [0x2a3a5a, 0x3a3a44, 0x5a4a3a, 0x2a2a34][i % 4], shoe: 0xf4f4f4, sole: 0xd8d8d8, sock: 0x2a3a5a, bun: i % 3 === 1, lashes: i % 3 === 1 }; }
const CREW = { skin: 0x8a5a3a, hair: 0x16121a, top: 0x2a2a34, top2: 0x2a2a34, pants: 0x2a2a34, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x2a2a34 };
function crewDress(p) { p.userData.torso.add(at(mesh(new THREE.BoxGeometry(.42, .36, .3), 0xf2d23a), 0, .38, 0)); const c = mesh(new THREE.SphereGeometry(.3, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0xe8423a); c.position.set(0, .46, 0); p.userData.head.add(c); const b = mesh(new THREE.BoxGeometry(.3, .03, .2), 0xe8423a); b.position.set(0, .47, .3); p.userData.head.add(b); return p; }
function megaphone(p) { const m = mesh(new THREE.CylinderGeometry(.1, .04, .26, 12, 1, true), 0xf4f4f4); m.material.side = THREE.DoubleSide; m.rotation.x = Math.PI / 2; p.userData.arms[1].userData.hand.add(m); m.position.set(0, -.02, .14); return m; }

// ---------- sets ----------
function outdoor(sc, ground = 0x6cc85a) { sky3(sc); sc.fog = new THREE.Fog(0xcfeeff, 40, 120); lights(sc, { ground: 0x7ab85a, hemi: 1.3, keyI: 2.6, pos: [6, 10, 8], size: 18 }); sc.add(at(mesh(new THREE.BoxGeometry(300, .2, 300), ground), 0, -.1, 0)); }
const xrayT = ctex(300, 400, (g, w, h) => { g.fillStyle = '#0e1a2e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#dff0ff'; g.lineCap = 'round';
  g.lineWidth = 26; g.beginPath(); g.moveTo(150, 30); g.lineTo(140, 190); g.stroke(); g.lineWidth = 18; g.beginPath(); g.moveTo(130, 200); g.lineTo(120, 340); g.moveTo(152, 200); g.lineTo(148, 340); g.stroke();
  g.fillStyle = '#dff0ff'; g.beginPath(); g.arc(140, 195, 18, 0, 7); g.fill(); for (let i = 0; i < 5; i++) { g.fillRect(105 + i * 12, 345, 9, 40 - Math.abs(i - 2) * 5); }
  for (const [x, y, r] of [[90, 80, -.3], [205, 120, .4], [90, 250, .2], [200, 280, -.4]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#e8423a'; g.fillRect(-14, -34, 28, 52); g.fillStyle = '#f2c230'; g.fillRect(-14, 18, 28, 16); g.restore(); }
  g.fillStyle = '#fff'; g.font = '900 22px Nunito'; g.fillText('R', 14, 30); });
function clinicExam() { const sc = roomLP(0xdcecf0, 0xd8d4cc, 0xdcecf0); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0xdcecf0), 3.4, 2, 0));
  const bed = new THREE.Group(); bed.position.set(-.5, 0, -1.3); sc.add(bed); bed.add(at(mesh(new THREE.BoxGeometry(1.8, .7, .75), 0x6a8aa8), 0, .35, 0)); bed.add(at(mesh(new THREE.BoxGeometry(1.8, .1, .75), 0x9ab8d0), 0, .75, 0)); bed.add(at(mesh(new THREE.BoxGeometry(.7, .02, .76), 0xf8f8fa), 0, .81, 0));
  const xb = new THREE.Group(); xb.position.set(.15, 1.95, -2.48); sc.add(xb); xb.add(mesh(new THREE.BoxGeometry(.78, 1.0, .06), 0xe8ecf0)); const xp = new THREE.Mesh(new THREE.PlaneGeometry(.66, .88), new THREE.MeshBasicMaterial({ map: xrayT })); xp.position.z = .035; xb.add(xp);
  const sk = sign3(.5, .7, '#ffffff', '#3a6ad8', [['THE', .14], ['BONE', .2], ['DOCTOR', .16]], 256); sk.position.set(-1.3, 2.0, -2.48); sc.add(sk);
  sc.add(at(mesh(new THREE.BoxGeometry(.9, 1.0, .5), 0xf4f4f8), 2.6, .5, -2.1)); sc.add(at(mesh(new THREE.BoxGeometry(.9, .04, .5), 0xc8ccd8), 2.6, 1.02, -2.1));
  const door = mesh(new THREE.BoxGeometry(1.0, 2.1, .06), 0xa87a54); door.position.set(3.29, 1.05, -.6); door.rotation.y = Math.PI / 2; sc.add(door);
  return { sc, bed }; }
function waitingRoom() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0xe4eef0); lights(sc, { hemi: 1.5, keyI: 2.0, pos: [3, 7, 5], size: 9 });
  const tt = ctex(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#f4f2ec' : '#2f7a5a'; g.fillRect(x * 64, y * 64, 64, 64); } }); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(4, 4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ map: tt, roughness: .5 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
  // back wall with a big window (the cops leave through it)
  for (const [x, w] of [[-5.1, 5.8], [5.1, 5.8]]) sc.add(at(mesh(new THREE.BoxGeometry(w, 4, .2), 0xdcecf0), x, 2, -3));
  sc.add(at(mesh(new THREE.BoxGeometry(4.4, .9, .2), 0xdcecf0), 0, .45, -3)); sc.add(at(mesh(new THREE.BoxGeometry(4.4, .8, .2), 0xdcecf0), 0, 3.6, -3));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.3), new THREE.MeshStandardMaterial({ color: 0x9ad8ff, transparent: true, opacity: .35, roughness: .05 })); glass.position.set(0, 2.05, -3); sc.add(glass);
  const out_ = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshBasicMaterial({ map: ctex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5ab0ff'); gr.addColorStop(1, '#d8f0ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#7ab85a'; g.fillRect(0, h * .62, w, h); g.fillStyle = '#5a5a64'; g.fillRect(0, h * .72, w, h * .1); for (let i = 0; i < 6; i++) { g.fillStyle = ['#c8a07a', '#e8d8b8', '#a8b8c8'][i % 3]; g.fillRect(i * 46, h * .3 - (i % 3) * 8, 38, h * .32 + (i % 3) * 8); } }) })); out_.position.set(0, 3, -9); sc.add(out_);
  for (const x of [-1.1, 1.1]) sc.add(at(mesh(new THREE.BoxGeometry(.08, 2.3, .22), 0xf4f4f8), x, 2.05, -3));
  sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 16), 0xd0e4ea), -4.2, 2, 0)); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 16), 0xd0e4ea), 4.2, 2, 0));
  // reception desk + chairs
  const desk = new THREE.Group(); desk.position.set(2.6, 0, -1.6); sc.add(desk); desk.add(at(mesh(new THREE.BoxGeometry(1.8, 1.05, .6), 0xf4f4f8), 0, .52, 0)); desk.add(at(mesh(new THREE.BoxGeometry(1.9, .05, .7), 0x2f7a5a), 0, 1.07, 0));
  const rs = sign3(1.3, .32, '#2f7a5a', '#ffffff', ['RECEPTION'], 256); rs.position.set(2.6, 2.6, -2.88); sc.add(rs);
  for (let i = 0; i < 5; i++) { const c = new THREE.Group(); c.position.set(-3.4, 0, -2 + i * .75); c.rotation.y = Math.PI / 2; sc.add(c); c.add(at(mesh(new THREE.BoxGeometry(.6, .08, .55), 0x3a6ad8), 0, .45, 0)); c.add(at(mesh(new THREE.BoxGeometry(.6, .55, .08), 0x3a6ad8), 0, .72, -.26)); for (const [x, z] of [[-.25, -.22], [.25, -.22], [-.25, .22], [.25, .22]]) c.add(at(mesh(new THREE.CylinderGeometry(.02, .02, .45, 4), 0x9aa0ac), x, .22, z)); }
  const plant = new THREE.Group(); plant.position.set(-3.6, 0, -2.6); sc.add(plant); plant.add(at(mesh(new THREE.CylinderGeometry(.22, .18, .45, 10), 0xe8e0d0), 0, .22, 0)); plant.add(at(mesh(new THREE.IcosahedronGeometry(.42, 1), 0x3aa84a), 0, .8, 0));
  const door = new THREE.Group(); door.position.set(-1.6, 0, 4.0); sc.add(door);
  return { sc, glass, desk }; }
function clinicExt() { const sc = new THREE.Scene(); window.__sc = sc; outdoor(sc); sc.add(at(mesh(new THREE.BoxGeometry(60, .03, 5), 0x5a5a64), 0, .02, 5)); sc.add(at(mesh(new THREE.BoxGeometry(60, .03, 2.4), 0xc8c8cc), 0, .03, 1.6));
  const b = mesh(new THREE.BoxGeometry(16, 6, 6), 0xe8e0d0); b.position.set(0, 3, -3.4); sc.add(b); sc.add(at(mesh(new THREE.BoxGeometry(16.4, .3, 6.4), 0x9ab8c8), 0, 6.1, -3.4));
  const wins = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), new THREE.MeshStandardMaterial({ color: 0x9ad8ff, roughness: .05, metalness: .2 })); w.position.set(-6 + i * 3, 1.8 + r * 2.4, -.39); sc.add(w); wins.push(w); }
  const sg = sign3(5, .9, '#ffffff', '#2f7a5a', ['ARM & BONE CLINIC'], 640); sg.position.set(0, 5.5, -.38); sc.add(sg);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.6), basic(0x2a3238)); hole.position.set(0, 1.8, -.385); hole.visible = false; sc.add(hole);
  for (const [x, z] of [[-9, 0], [9, 0]]) { sc.add(at(mesh(new THREE.CylinderGeometry(.15, .2, 1.6, 6), 0x7a4a2a), x, .8, z)); sc.add(at(mesh(new THREE.IcosahedronGeometry(1.1, 1), 0x4aa84a), x, 2.3, z)); }
  const car = carMesh(0x3a6ad8); car.position.set(5, 0, 5); car.rotation.y = Math.PI / 2; sc.add(car);
  return { sc, mid: wins[2], hole }; }
function stadium({ empty = false, jumbo = ['HALFTIME', ''] } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sky3(sc, '#3a9cff', '#d8f0ff'); lights(sc, { ground: 0x5aa84a, hemi: 1.35, keyI: 2.6, pos: [8, 14, 10], size: 22 });
  const ft = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#4fa83e' : '#5cb84a'; g.fillRect(0, i * 64, w, 64); } g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.strokeRect(20, 20, w - 40, h - 40); g.beginPath(); g.moveTo(20, h / 2); g.lineTo(w - 20, h / 2); g.stroke(); g.beginPath(); g.arc(w / 2, h / 2, 60, 0, 7); g.stroke(); });
  const fld = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: ft, roughness: .9 })); fld.rotation.x = -Math.PI / 2; fld.receiveShadow = true; sc.add(fld);
  const stands = [crowdStand(sc, { z: -13, empty }), crowdStand(sc, { z: 13, facing: Math.PI, empty, seed: 7 })];
  for (const z of [-12.55, 12.55]) for (let i = 0; i < 10; i++) { const ad = mesh(new THREE.BoxGeometry(6, .8, .1), [0x2a4ad8, 0xe8423a, 0xf4f4f4, 0x2a2a34][i % 4]); ad.position.set(-27 + i * 6, .4, z); sc.add(ad); }
  const jb = new THREE.Group(); jb.position.set(0, 0, -26); sc.add(jb); jb.add(at(mesh(new THREE.BoxGeometry(.6, 13, .6), 0x5a5a64), -5, 6.5, 0)); jb.add(at(mesh(new THREE.BoxGeometry(.6, 13, .6), 0x5a5a64), 5, 6.5, 0)); jb.add(at(mesh(new THREE.BoxGeometry(13, 6.6, .5), 0x16161c), 0, 15, 0));
  const scr = scrCard(12.4, 6, (g, w, h, a = jumbo[0], b = jumbo[1]) => { g.fillStyle = '#05060a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23a'; g.textAlign = 'center'; g.font = `900 ${h * .26}px Nunito`; g.fillText(a, w / 2, h * (b ? .44 : .6)); if (b) { g.fillStyle = '#ff4a3a'; g.font = `900 ${h * .2}px Nunito`; g.fillText(b, w / 2, h * .76); } }, 620); scr.position.set(0, 15, .27); jb.add(scr); scr.userData.draw(jumbo[0], jumbo[1]);
  const pod = new THREE.Group(); pod.position.set(0, 0, 0); sc.add(pod); pod.add(at(mesh(new THREE.CylinderGeometry(.7, .8, .4, 16), 0xe8423a), 0, .2, 0)); pod.add(at(mesh(new THREE.CylinderGeometry(.72, .72, .05, 16), 0xf4f4f4), 0, .41, 0));
  const tun = new THREE.Group(); tun.position.set(-7, 0, -12.6); sc.add(tun); tun.add(at(mesh(new THREE.BoxGeometry(3.6, 3, .4), 0x3a3a44), 0, 1.5, 0)); const dl = mesh(new THREE.BoxGeometry(1.1, 2.3, .08), 0x8a8a94), dr = dl.clone(); dl.position.set(-.56, 1.15, .24); dr.position.set(.56, 1.15, .24); tun.add(dl, dr); const ts = sign3(2.4, .4, '#16161c', '#ffd23a', ['PLAYERS'], 256); ts.position.set(0, 2.7, .21); tun.add(ts);
  return { sc, stands, scr, pod, tun, dl, dr }; }
function crowdStand(sc, { z = -13, x0 = -30, x1 = 30, rows = 16, facing = 0, empty = false, seed = 0 } = {}) {
  const g = new THREE.Group(); g.position.z = z; g.rotation.y = facing; sc.add(g);
  for (let r = 0; r < rows; r++) g.add(at(mesh(new THREE.BoxGeometry(x1 - x0 + 2, .6 + r * .5, .9), r % 2 ? 0x8a929c : 0x9aa2ac), 0, (.6 + r * .5) / 2, -r * .9));
  g.add(at(mesh(new THREE.BoxGeometry(x1 - x0 + 2, .6 + rows * .5 + 2, .5), 0x7a828c), 0, (.6 + rows * .5 + 2) / 2, -rows * .9 - .2));
  if (empty) return { g, n: 0 };
  const nx = Math.floor((x1 - x0) / .52), n = nx * rows, bm = new THREE.InstancedMesh(new THREE.BoxGeometry(.34, .46, .26), new THREE.MeshStandardMaterial({ roughness: .8 }), n), hm = new THREE.InstancedMesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshStandardMaterial({ roughness: .7 }), n);
  const M = new THREE.Matrix4(), C = new THREE.Color(), base = []; let k = 0;
  for (let r = 0; r < rows; r++) for (let i = 0; i < nx; i++) { const x = x0 + i * .52 + (r % 2) * .26 + (hash(k + seed) - .5) * .08, y = .6 + r * .5, zz = -r * .9; base.push([x, y, zz]);
    M.makeTranslation(x, y + .23, zz); bm.setMatrixAt(k, M); bm.setColorAt(k, C.setHex(TOPS[Math.floor(hash(k * 3 + seed) * 10)])); M.makeTranslation(x, y + .58, zz); hm.setMatrixAt(k, M); hm.setColorAt(k, C.setHex(SKIN_K[Math.floor(hash(k * 7 + seed) * 6)])); k++; }
  bm.castShadow = false; g.add(bm, hm); return { g, bm, hm, n, base }; }
function cheer(st, t, amp = .25) { if (!st.n) return; const M = new THREE.Matrix4(); st.base.forEach(([x, y, z], k) => { const j = Math.max(0, Math.sin(t * 11 + hash(k) * 6.3)) * amp; M.makeTranslation(x, y + .23 + j, z); st.bm.setMatrixAt(k, M); M.makeTranslation(x, y + .58 + j, z); st.hm.setMatrixAt(k, M); }); st.bm.instanceMatrix.needsUpdate = st.hm.instanceMatrix.needsUpdate = true; }
function canada() { const sc = new THREE.Scene(); window.__sc = sc; outdoor(sc, 0xf4f8fc); sky3(sc, '#8ab8e8', '#eef4fa'); sc.fog = new THREE.Fog(0xeef4fa, 20, 70);
  for (let i = 0; i < 26; i++) { const x = (hash(i) - .5) * 40, z = -6 - hash(i + 3) * 30; if (Math.abs(x) < 3 && z > -9) continue; const tr = new THREE.Group(); tr.position.set(x, 0, z); sc.add(tr); for (let k = 0; k < 3; k++) tr.add(at(mesh(new THREE.ConeGeometry(1.1 - k * .3, 1.4, 8), 0x2a6a4a), 0, 1.2 + k * .8, 0)); tr.add(at(mesh(new THREE.ConeGeometry(.5, .5, 8), 0xf4f8fc), 0, 3.2, 0)); }
  const sg = new THREE.Group(); sg.position.set(-1.4, 0, -2.5); sc.add(sg); for (const x of [-1, 1]) sg.add(at(mesh(new THREE.CylinderGeometry(.07, .07, 2.4, 6), 0x6a4a2a), x * 1.1, 1.2, 0));
  const b = scrCard(2.8, 1.3, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8232a'; g.fillRect(0, 0, w * .2, h); g.fillRect(w * .8, 0, w * .2, h); g.fillStyle = '#d8232a'; g.textAlign = 'center'; g.font = `900 ${h * .17}px Nunito`; g.fillText('WELCOME TO', w / 2, h * .38); g.font = `900 ${h * .3}px Nunito`; g.fillText('CANADA', w / 2, h * .74); }, 512); b.position.set(0, 2.0, .08); sg.add(b);
  const moose = new THREE.Group(); moose.position.set(3.5, 0, -6); moose.rotation.y = -.6; sc.add(moose); moose.add(at(mesh(new THREE.BoxGeometry(1.8, .9, .7), 0x5a3a24), 0, 1.6, 0)); moose.add(at(mesh(new THREE.BoxGeometry(.5, .5, .5), 0x5a3a24), 1.1, 2.0, 0)); for (const [x, z] of [[-.7, -.25], [-.7, .25], [.7, -.25], [.7, .25]]) moose.add(at(mesh(new THREE.CylinderGeometry(.08, .08, 1.2, 6), 0x4a2a1a), x, .6, z)); for (const s of [-1, 1]) moose.add(at(mesh(new THREE.BoxGeometry(.1, .4, .6), 0xd8c8a0), 1.2, 2.45, s * .35));
  return { sc }; }
function homeRoom() { const sc = roomLP(0xf0dca8, 0xb87a4a, 0xf0dca8); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0xf0dca8), 3.4, 2, 0));
  const couch = new THREE.Group(); couch.position.set(0, 0, -1.6); sc.add(couch); couch.add(at(mesh(new THREE.BoxGeometry(2.2, .45, .9), 0x7a3a24), 0, .32, 0)); couch.add(at(mesh(new THREE.BoxGeometry(2.2, .7, .25), 0x6a3020), 0, .8, -.38)); for (const s of [-1, 1]) couch.add(at(mesh(new THREE.BoxGeometry(.25, .6, .9), 0x6a3020), s * 1.1, .5, 0));
  const cal = scrCard(.7, .8, (g, w, h, m = 0) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8423a'; g.fillRect(0, 0, w, h * .3); g.fillStyle = '#fff'; g.font = `900 ${h * .2}px Nunito`; g.textAlign = 'center'; g.fillText(['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'TUE'][m] || 'JAN', w / 2, h * .23); g.fillStyle = '#c8ccd8'; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) g.fillRect(w * .08 + c * w * .145, h * .38 + r * h * .14, w * .1, h * .09); }, 200);
  cal.position.set(1.4, 2.0, -2.48); sc.add(cal); cal.userData.draw(0);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .9), basic(0x9ad8ff)); win.position.set(-1.4, 2.0, -2.48); sc.add(win);
  const boxes = [...Array(16)].map((_, i) => { const b = mesh(new THREE.BoxGeometry(.5, .06, .5), 0xd8b070); b.position.set(i % 2 ? -1.6 : 1.6, .03 + Math.floor(i / 2) * .065, -1.4); b.rotation.y = hash(i) * .4; sc.add(b); return b; });
  return { sc, cal, boxes, couch }; }
function satScene() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x04050c); sc.add(new THREE.AmbientLight(0x404060, 1)); const k = new THREE.DirectionalLight(0xffffff, 3); k.position.set(-6, 3, 5); sc.add(k);
  const pos = []; for (let i = 0; i < 1500; i++) { const v = V(hash(i) - .5, hash(i + 1e3) - .5, hash(i + 2e3) - .5).normalize().multiplyScalar(60); pos.push(v.x, v.y, v.z); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sc.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .25 })));
  const earth = new THREE.Group(); earth.position.set(0, -9, -4); sc.add(earth); earth.add(mesh(new THREE.IcosahedronGeometry(7, 4), 0x2a6ad8)); for (let i = 0; i < 22; i++) { const v = V(hash(i * 3) - .5, hash(i * 5) - .2, hash(i * 7) - .5).normalize(), c = mesh(new THREE.IcosahedronGeometry(1.2 + hash(i) * 1.4, 1), i % 6 ? 0x4ab84a : 0xf4f4f0); c.position.copy(v.multiplyScalar(6.6)); c.scale.set(1, 1, .4); c.lookAt(0, 0, 0); earth.add(c); }
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(7.4, 32, 24), basic(0x7ac8ff, { transparent: true, opacity: .18, depthWrite: false })));
  const sat = new THREE.Group(); sc.add(sat); sat.add(mesh(new THREE.BoxGeometry(.5, .5, .7), 0xd8b040)); for (const s of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(1.3, .02, .5), 0x2a4ad8); p.position.x = s * .95; sat.add(p); } const dish = mesh(new THREE.SphereGeometry(.25, 12, 6, 0, 6.3, 0, 1.2), 0xf4f4f4); dish.position.y = .35; sat.add(dish);
  return { sc, earth, sat }; }
function tvRoom() { const sc = roomLP(0xc8d8e8, 0x8a6a4a, 0xc8d8e8); const tv = new THREE.Group(); tv.position.set(0, 1.4, -2.4); sc.add(tv); tv.add(mesh(new THREE.BoxGeometry(2.4, 1.4, .1), 0x16161c));
  const s = scrCard(2.25, 1.27, (g, w, h) => { g.fillStyle = '#1a2a4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 14; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w / 2, h * .55, 30 + i * 34, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h * .55, 10, 0, 7); g.fill(); g.strokeStyle = '#ff4a3a'; g.lineWidth = 16; g.beginPath(); g.moveTo(w / 2 - 80, h * .1); g.lineTo(w / 2 + 80, h * .6); g.stroke(); g.fillStyle = '#fff'; g.font = `900 ${h * .13}px Nunito`; g.textAlign = 'center'; g.fillText('NO INTERNET', w / 2, h * .85); }, 512); s.position.z = .06; tv.add(s);
  sc.add(at(mesh(new THREE.BoxGeometry(2.6, .5, .5), 0x5a3a24), 0, .25, -2.2));
  const couch = new THREE.Group(); couch.position.set(0, 0, .6); sc.add(couch); couch.add(at(mesh(new THREE.BoxGeometry(2.6, .45, .9), 0x3a6a8a), 0, .32, 0)); couch.add(at(mesh(new THREE.BoxGeometry(2.6, .7, .25), 0x2a5a7a), 0, .8, .38));
  return { sc }; }
function handTruck() { const g = new THREE.Group(); for (const s of [-1, 1]) g.add(at(mesh(new THREE.CylinderGeometry(.03, .03, 1.9, 8), 0xe8423a), s * .3, 1.0, -.12)); g.add(at(mesh(new THREE.BoxGeometry(.7, .04, .35), 0x9aa0ac), 0, .06, .08)); for (let i = 0; i < 4; i++) g.add(at(mesh(new THREE.BoxGeometry(.62, .03, .03), 0xe8423a), 0, .5 + i * .4, -.12));
  for (const s of [-1, 1]) { const w = mesh(new THREE.CylinderGeometry(.16, .16, .08, 14), 0x1c1c24); w.rotation.z = Math.PI / 2; w.position.set(s * .38, .16, -.18); g.add(w); } g.add(at(mesh(new THREE.BoxGeometry(.62, .1, .1), 0x2a2a34), 0, 1.92, -.12)); return g; }
function strap(g, y) { g.add(at(mesh(new THREE.BoxGeometry(.66, .08, .5), 0x2a2a34), 0, y, .06)); }

// ===================== SHOTS (voice clock) =====================
// 0 "You raise your hand to ask the specialist a question," - X-ray of an arm full of shotgun shells, hand going up
shot(0, 2.75, () => { const S = clinicExam(), h = person(HERO), d = docDress(adult(person(DOC))); S.sc.add(h, d); h.position.set(-.55, .38, -1.05); h.rotation.y = .25; d.position.set(.5, 0, -.5); d.rotation.y = -.9;
  const clip = mesh(new THREE.BoxGeometry(.22, .3, .02), 0xc89a5a); d.userData.arms[1].userData.hand.add(clip); clip.position.set(0, -.05, .1);
  return t => { const k = ss(.2, .9, t); pose(h, { armR: [-3.0 * k, 0, -.15], elbowR: -.1 }); sitP(h); h.position.y = .38; h.setFace('calm'); pose(d, { armR: [-.5, 0, .2], elbowR: -1.4 }); d.setFace('calm');
    camAt(lerp(.1, .05, t / 1.7), 1.5, lerp(2.3, 2.05, t / 1.7), .05, 1.45, -1.3, 52, t, .004); }; });
// 1 "...and your arm shoots off so fucking hard..." - BING, the raised arm launches off the shoulder
shot(2.75, 4.9, () => { const S = clinicExam(), h = person(HERO), d = docDress(adult(person(DOC))), bl = blast(S.sc, 18), rg = ring3(S.sc); S.sc.add(h, d); h.position.set(-.55, .38, -1.05); h.rotation.y = .25; d.position.set(.55, 0, -.3); d.rotation.y = -.9; let arm = null; const T0 = L(3.05, 2.75);
  return t => { pose(h, { armR: [-3.0, 0, -.15], elbowR: -.1, lean: t > T0 ? .12 : 0, snap: t > T0 }); sitP(h); h.position.y = .38; h.setFace(t < T0 ? 'calm' : 'shock'); pose(d, { armR: [-1.0, 0, .2], elbowR: -1.1, lean: t > T0 ? -.25 : 0 }); d.setFace(t < T0 ? 'calm' : 'shock');
    if (t > T0 && !arm) { arm = detachArm(S.sc, h, 1); arm.visible = true; } if (arm) { const q = t - T0; arm.position.y += 0; const o = arm.userData.o || (arm.userData.o = arm.position.clone()); arm.position.set(o.x + q * 9, o.y + q * 3.5, o.z - q * 4); aimArm(arm, V(-.9, -.35, .45)); arm.rotation.z += q * 0; }
    h.updateMatrixWorld(true); const sh = h.userData.torso.localToWorld(V(.25, .56, 0)); blastUpd(bl, T0, t, sh, .35, V(.6, .4, -.3)); ringUpd(rg, T0, t, sh, 1.4, cam.position);
    camAt(.25, 1.5, 1.6, -.35, 1.35, -1.1, 50, t, t > T0 ? .03 * Math.exp(-(t - T0) * 3) + .004 : .004); }; });
// 2 "...it goes through three walls." - side track: arm punches through wall after wall
shot(4.9, 6.6, () => { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0xdcecf0); lights(sc, { hemi: 1.5, keyI: 2.2, pos: [2, 6, 6], size: 12 }); sc.add(at(mesh(new THREE.BoxGeometry(40, .1, 8), 0xd8d4cc), 0, -.05, 0)); sc.add(at(mesh(new THREE.BoxGeometry(40, 4, .2), 0xdcecf0), 0, 2, -2));
  const cols = [0xdcecf0, 0xf2e4c8, 0xd8f0d8], walls = [0, 1, 2].map(i => { const g = new THREE.Group(); g.position.x = -1 + i * 3.2; sc.add(g); const c = cols[i]; g.add(at(mesh(new THREE.BoxGeometry(.2, 4, 1.6), c), 0, 2, -1.1)); g.add(at(mesh(new THREE.BoxGeometry(.2, 4, 1.6), c), 0, 2, 1.1)); g.add(at(mesh(new THREE.BoxGeometry(.2, 1.1, .6), c), 0, .55, 0)); g.add(at(mesh(new THREE.BoxGeometry(.2, 2.3, .6), c), 0, 2.85, 0)); const plug = mesh(new THREE.BoxGeometry(.2, .6, .6), c); plug.position.set(0, 1.4, 0); g.add(plug); g.userData.plug = plug; return g; });
  const art = new THREE.Group(); sc.add(art); const H_ = person(HERO); const A = H_.userData.arms[1]; art.add(A); A.position.set(0, 0, 0); A.scale.setScalar(1.5); aimArm(A, V(1, 0, 0));
  const debris = walls.map((w, i) => parts(sc, 18, j => mesh(new THREE.BoxGeometry(.08 + hash(j) * .1, .06, .08), cols[i]))), puffsW = walls.map(() => blast(sc, 10, 0xe8e4dc));
  const vm = new THREE.Group(); vm.position.set(8.6, 0, -.9); sc.add(vm); vm.add(at(mesh(new THREE.BoxGeometry(1, 2, .8), 0xe8423a), 0, 1, 0)); vm.add(at(new THREE.Mesh(new THREE.PlaneGeometry(.6, 1.2), basic(0x2a2a34)), -.1, 1.2, .41)); const cans = parts(sc, 16, j => mesh(new THREE.CylinderGeometry(.04, .04, .12, 8), [0xe8423a, 0x3a8ad8, 0xf2b630][j % 3]));
  return t => { const x = -4 + t * 9.5; art.position.set(x, 1.4, 0); art.rotation.x = t * 8;
    walls.forEach((w, i) => { const hitT = (w.position.x + 4) / 9.5; w.userData.plug.visible = t < hitT; burstUpd(debris[i], hitT, t, V(w.position.x + .1, 1.4, 0), V(3, 3, 2.5), 6, 3); blastUpd(puffsW[i], hitT, t, V(w.position.x + .15, 1.4, 0), .5, V(.4, 0, 0)); });
    const vt = (8.6 + 4) / 9.5; burstUpd(cans, vt, t, V(8.3, 1.3, -.4), V(3, 4, 3), 7, 3);
    camAt(Math.min(x, 7.6) - .4, 1.5, 2.9, Math.min(x, 7.6) - .1, 1.4, -.2, 50, t, .006); }; });
// 3 "The whole clinic hits the floor." - top-down, everyone face down on the checker tiles
shot(6.6, 8.7, () => { const S = waitingRoom(), ppl = [...Array(8)].map((_, i) => { const p = adult(person(guy(i))); S.sc.add(p); return p; }); const spots = [[-1.6, -1.2, .3], [-.4, -1.8, -.2], [.9, -1.1, .5], [-1.0, .1, -.4], [.4, .3, 1.8], [1.6, .9, -.2], [-1.9, 1.3, .6], [.1, 1.6, 2.6]];
  return t => { ppl.forEach((p, i) => { const [x, z, r] = spots[i], k = ss(0, .35 + hash(i) * .25, t); p.setFace('shock'); pose(p, { armL: [-3.0, 0, .3], armR: [-3.0, 0, -.3], elbowL: -.6, elbowR: -.6 }); p.position.set(x, lerp(0, .14, k), z); p.rotation.order = 'YXZ'; p.rotation.set(lerp(0, Math.PI / 2, k), r, 0); });
    camAt(0, 7.5, .6, 0, 0, 0, 50, t, .004); }; });
// 4 "Someone calls 911." - receptionist dials behind the desk
shot(8.7, 10.6, () => { const S = waitingRoom(), r = adult(person({ ...guy(1), top: 0x8a5ac8, top2: 0x8a5ac8 })), ph = mesh(new THREE.BoxGeometry(.07, .15, .02), 0x16161c); S.sc.add(r); r.position.set(2.6, 0, -2.25); r.userData.arms[1].userData.hand.add(ph); ph.position.set(0, -.05, .05);
  const pplL = [0, 1, 2].map(i => { const p = adult(person(guy(i + 4))); S.sc.add(p); p.position.set(.8 + i * .7, .14, -.4 - i * .3); p.rotation.order = 'YXZ'; p.rotation.set(Math.PI / 2, .3 * i, 0); return p; });
  return t => { r.setFace('shock'); pose(r, { armR: [-2.5, 0, -.5], elbowR: -2.2, armL: [-.3, 0, .2] }); talkBob(r, t > .3); pplL.forEach(p => { p.setFace('shock'); pose(p, { armL: [-3, 0, .3], armR: [-3, 0, -.3] }); });
    const c = HP(r); camAt(c.x - .7, c.y - .05, c.z + 1.9, c.x - .1, c.y - .3, c.z, 46, t, .004); }; });
// 5 "Four cops come through the door with riot shields." - they burst in, shields up
shot(10.6, 13.65, () => { const S = waitingRoom(), cops = [0, 1, 2, 3].map(i => { const c = copDress(adult(person(COP))); shield(c); S.sc.add(c); return c; });
  return t => { cops.forEach((c, i) => { const k = ss(i * .12, .9 + i * .12, t); c.position.set(-1.65 + i * 1.1, 0, lerp(-6, -1.4, k)); c.setFace('mad'); pose(c, { walk: k < 1 ? t * 12 + i : 0, armL: [-1.3, 0, .2], armR: [-1.3, 0, -.2], elbowL: -1.0, elbowR: -1.0 }); });
    camAt(0, 1.5, 4.6, 0, 1.3, -1.5, 50, t, .006); }; });
// 6 "'Put your hands behind your fucking back, dummy.'" - the lead cop says it, bobbing
shot(13.65, 16.8, () => { const S = waitingRoom(), cops = [0, 1, 2, 3].map(i => { const c = copDress(adult(person(COP))); shield(c); S.sc.add(c); c.position.set(-1.65 + i * 1.1, 0, -1.4); return c; });
  return t => { cops.forEach((c, i) => { c.setFace('mad'); pose(c, { armL: [-1.3, 0, .2], armR: [-1.3, 0, -.2], elbowL: -1.0, elbowR: -1.0 }); if (i === 1) talkBob(c, true); }); const c = HP(cops[1]); camAt(c.x + .2, c.y - .15, c.z + 2.0, c.x + .1, c.y - .35, c.z, 44, t, .004); }; });
// 7 "So you, being a funkin' genius," - close on him, one arm short
shot(16.8, 19.4, () => { const S = waitingRoom(), h = person(HERO); S.sc.add(h); h.position.set(0, 0, 1.2); h.userData.arms[1].visible = false;
  return t => { pose(h, {}); h.setFace('smug'); const c = HP(h); camAt(c.x, c.y - .1, c.z + 1.0 - t * .05, c.x, c.y - .15, c.z, 40, t, .003); }; });
// 8 "...put your other hand behind your back." - back to the cops, hand goes back
shot(19.4, 21.75, () => { const S = waitingRoom(), h = person(HERO), cops = [0, 1, 2, 3].map(i => { const c = copDress(adult(person(COP))); shield(c); S.sc.add(c); c.position.set(-1.65 + i * 1.1, 0, -1.4); return c; }); S.sc.add(h); h.position.set(0, 0, .6); h.userData.arms[1].visible = false;
  return t => { const k = ss(.2, 1.0, t); pose(h, { armL: [lerp(0, .8, k), 0, lerp(.08, .5, k)], elbowL: lerp(-.22, -1.4, k) }); h.setFace('calm'); cops.forEach(c => { c.setFace('mad'); pose(c, { armL: [-1.3, 0, .2], armR: [-1.3, 0, -.2], elbowL: -1.0, elbowR: -1.0 }); });
    camAt(.3, 1.45, 3.6, 0, 1.25, -.4, 46, t, .004); }; });
// 9 "BING!" - it fires backwards into the shields, four cops fly through the window
shot(21.75, 22.7, () => { const S = waitingRoom(), h = person(HERO), cops = [0, 1, 2, 3].map(i => { const c = copDress(adult(person(COP))); shield(c); S.sc.add(c); c.position.set(-1.65 + i * 1.1, 0, -1.4); return c; }), bl = blast(S.sc, 20), sh = shards3(S.sc, 60); S.sc.add(h); h.position.set(0, 0, .6); h.userData.arms[1].visible = false; let arm = null; const T0 = L(21.82, 21.75);
  return t => { const q = Math.max(0, t - T0); pose(h, { armL: [.8, 0, .5], elbowL: -1.4, lean: t > T0 ? .25 : 0, snap: true }); h.setFace(t > T0 ? 'shock' : 'calm'); if (t > T0 && !arm) { arm = detachArm(S.sc, h, 0); arm.visible = true; arm.userData.o = arm.position.clone(); } if (arm) { arm.position.copy(arm.userData.o).add(V(0, .1, -q * 14)); aimArm(arm, V(0, 0, -1)); arm.visible = q < .4; }
    cops.forEach((c, i) => { const d = Math.max(0, q - .06); c.position.set(-1.65 + i * 1.1 + (i - 1.5) * d * 1.2, d * 2.0, -1.4 - d * 9); c.rotation.x = -d * 4; c.setFace(d > 0 ? 'shock' : 'mad'); pose(c, d > 0 ? { armL: [-2.8, 0, .6], armR: [-2.8, 0, -.6], snap: true } : { armL: [-1.3, 0, .2], armR: [-1.3, 0, -.2], elbowL: -1, elbowR: -1 }); c.visible = c.position.z > -3.5; });
    S.glass.visible = q < .2; burstUpd(sh, T0 + .2, t, i => V((hash(i) - .5) * 4.4, 1 + hash(i + 1) * 2.2, -3), V(3, 2, 6), 6, 2); h.updateMatrixWorld(true); blastUpd(bl, T0, t, h.userData.torso.localToWorld(V(0, .3, -.3)), .55, V(0, 0, -.6));
    camAt(.3, 1.45, 3.9, 0, 1.4, -.8, 52, t, t > T0 ? .06 * Math.exp(-q * 4) + .004 : .004); }; });
// 10 "It goes off like a fucking shotgun." - side view: smoke still hanging, shields scattered, he's armless
shot(22.7, 25.1, () => { const S = waitingRoom(), h = person(HERO), sm = puffs(S.sc, 22, 0xf2f2f2, .55); S.sc.add(h); h.position.set(0, 0, .6); h.rotation.y = -.25; h.userData.arms.forEach(a => a.visible = false);
  const shs = [0, 1, 2].map(i => { const s = new THREE.Group(); s.add(mesh(new THREE.BoxGeometry(.62, 1.05, .04), 0x14141a)); s.position.set(-1.4 + i * 1.3, .04, -1.6 - i * .2); s.rotation.set(-Math.PI / 2, 0, hash(i) * 2); S.sc.add(s); return s; });
  return t => { pose(h, {}); h.setFace('shock'); h.updateMatrixWorld(true); puffsUpd(sm, h.userData.torso.localToWorld(V(0, .4, -.4)), t, .8, .5, .55, .35); const c = HP(h); camAt(c.x + .9, c.y - .3, c.z + 2.2, c.x, c.y - .5, c.z - .3, 46, t, .004); }; });
// 11 "All four cops go out the window." - outside: four cops and their shields land on the lawn
shot(25.1, 27.8, () => { const S = clinicExt(), cops = [0, 1, 2, 3].map(i => { const c = copDress(adult(person(COP))); const s = shield(c); S.sc.add(c); c.userData.sh = s; return c; }), sh = shards3(S.sc, 50);
  return t => { S.mid.visible = false; S.hole.visible = true; cops.forEach((c, i) => { const d = Math.max(0, t - i * .07), fly = d < .7; c.position.set(-.6 + i * .5 + (i - 1.5) * d * 1.3, fly ? 1.8 + d * 2.2 - d * d * 7.5 : .15, fly ? -.3 + d * 4.5 : 2.85 + (i % 2) * .4); c.rotation.order = 'YXZ'; c.rotation.set(fly ? -d * 6 : -Math.PI / 2, 0, 0); c.userData.sh.visible = fly; c.setFace('ko'); pose(c, { armL: [-2.8, 0, .6], armR: [-2.8, 0, -.6] }); });
    burstUpd(sh, 0, t, i => V((hash(i) - .5) * 2, 1.8 + (hash(i + 1) - .5) * 1.4, -.3), V(3, 2, 4), 7, 2); camAt(lerp(1.6, 1.1, t / 1.9), 1.6, 7.2, 0, 1.3, .8, 50, t, .005); }; });
// 12 "Fuck." / "I know." - two close-ups, no arms at all
shot(27.8, 29.75, () => { const S = waitingRoom(), h = person(HERO); S.sc.add(h); h.position.set(0, 0, .6); h.userData.arms.forEach(a => a.visible = false); const TK = L(28.75, 27.8);
  return t => { pose(h, {}); h.setFace(t < TK ? 'worried' : 'tired'); const c = HP(h); if (t < TK) camAt(c.x + .2, c.y - .05, c.z + 1.1, c.x, c.y - .12, c.z, 40, t, .003); else camAt(c.x - .45, c.y - .08, c.z + 1.0, c.x, c.y - .12, c.z, 40, t, .003); }; });
// 13 "Your arms grow back by Tuesday." - calendar says TUE, arms sprout out of his sleeves
shot(29.75, 32.15, () => { const S = homeRoom(), h = person(HERO); S.sc.add(h); h.position.set(0, 0, -.6); S.cal.userData.draw(7);
  return t => { const k = ss(.3, 1.4, t); h.userData.arms.forEach(a => a.scale.set(1, Math.max(.01, k), 1)); pose(h, { armL: [0, 0, .25], armR: [0, 0, -.25] }); h.setFace(k < 1 ? 'shock' : 'happy'); camAt(.5, 1.5, 2.6, .5, 1.45, -1.4, 46, t, .004); }; });
// 14 "So you get a job as the fucking T-shirt cannon at the stadium." - on the red podium, packed stadium
shot(32.15, 35.85, () => { const S = stadium(), h = person(HERO), sh = rolledShirt(); S.sc.add(h); h.position.set(0, .43, 0); h.userData.arms[1].userData.hand.add(sh); sh.position.set(0, -.08, .05);
  return t => { cheer(S.stands[0], t, .12); h.setFace('smug'); pose(h, { armR: [-1.9, 0, -.2], elbowR: -.3 }); const k = ss(0, 3.4, t); camAt(lerp(-1.6, -.8, k), 1.6, lerp(6.2, 5, k), 0, 2.2, -4, 50, t, .004); }; });
// 15 "'Ready. Aim. Fire.'" - stadium crew guy with a megaphone, bobbing
shot(35.85, 38.1, () => { const S = stadium(), c = crewDress(adult(person(CREW))); megaphone(c); S.sc.add(c); c.position.set(2.4, 0, 1.2); c.rotation.y = -.5;
  return t => { cheer(S.stands[0], t, .08); c.setFace('mad'); pose(c, { armR: [-1.3, -.6, -.1], elbowR: -1.6, armL: [-2.6 * ss(1.4, 1.7, t), 0, .3] }); talkBob(c, true); const p = HP(c); camAt(p.x - .9, p.y - .2, p.z + 2.8, p.x, p.y - .4, p.z, 46, t, .004); }; });
// 16 "You flex." - aims the shirt at the sky
shot(38.1, 38.92, () => { const S = stadium(), h = person(HERO), sh = rolledShirt(); S.sc.add(h); h.position.set(0, .43, 0); h.userData.arms[1].userData.hand.add(sh); sh.position.set(0, -.08, .05);
  return t => { cheer(S.stands[0], t, .1); h.setFace('mad'); pose(h, { armR: [-2.6, 0, -.3], elbowR: -.1, armL: [-.4, 0, 1.4], elbowL: -2.2, snap: true }); const c = HP(h); camAt(c.x + .5, c.y - .3, c.z + 1.6, c.x, c.y - .2, c.z, 44, t, .004); }; });
// 17 "BING!" - arm and shirt rocket out of the stadium, crowd jumps
shot(38.92, 40.25, () => { const S = stadium(), h = person(HERO), sh = rolledShirt(), bl = blast(S.sc, 18), tr = trail(S.sc, 26); S.sc.add(h); h.position.set(0, .43, 0); let arm = null;
  return t => { cheer(S.stands[0], t, .35); h.setFace(t > .05 ? 'shock' : 'mad'); pose(h, { armR: [-2.6, 0, -.3], elbowR: -.1, armL: [-.4, 0, 1.4], elbowL: -2.2, snap: true }); if (!arm) { arm = detachArm(S.sc, h, 1); arm.visible = true; arm.userData.hand.add(sh); sh.position.set(0, -.08, .05); arm.userData.o = arm.position.clone(); }
    const P = tt_ => arm.userData.o.clone().add(V(-tt_ * 3, tt_ * 22, -tt_ * 16)); arm.position.copy(P(t)); aimArm(arm, V(-.15, 1, -.7)); trailUpd(tr, P, t, 0, .5); blastUpd(bl, 0, t, arm.userData.o, .5, V(0, .5, 0));
    camAt(2.2, 1.0, 6, -.5, 4 + t * 4, -6, 56, t, .05 * Math.exp(-t * 3) + .004); }; });
// 18 "The shirt lands in fucking Canada." - right on a guy's head, under the welcome sign
shot(40.25, 42.85, () => { const S = canada(), g = adult(person({ ...guy(3), top: 0xd8232a, top2: 0xd8232a, sleeves: true })), sh = rolledShirt(); S.sc.add(g, sh); g.position.set(.7, 0, -1.0); g.rotation.y = -.3; const beanie = mesh(new THREE.SphereGeometry(.3, 12, 6, 0, 6.3, 0, 1.6), 0x2a5ad8); beanie.position.set(0, .46, 0); g.userData.head.add(beanie);
  return t => { const k = ss(0, .55, t); g.updateMatrixWorld(true); const hp = g.userData.head.localToWorld(V(0, .75, 0)); sh.position.copy(hp.clone().add(V(-2 * (1 - k), 6 * (1 - k), 1 * (1 - k)))); sh.rotation.set(t * (k < 1 ? 14 : 0), 0, .3); g.setFace(k < 1 ? 'calm' : 'shock'); pose(g, { armL: [0, 0, .2], armR: [0, 0, -.2], snap: true }); g.userData.head.rotation.z = k >= 1 ? -.15 : 0;
    camAt(-.2, 1.6, 4.6, -.1, 1.55, -1.8, 50, t, k >= 1 && t < .75 ? .03 : .004); }; });
// 19 "Genius." - smug on the podium
shot(42.85, 43.98, () => { const S = stadium(), h = person(HERO); S.sc.add(h); h.position.set(0, .43, 0); h.userData.arms[1].visible = false;
  return t => { cheer(S.stands[0], t, .1); h.setFace('smug'); pose(h, {}); const c = HP(h); camAt(c.x + .35, c.y - .1, c.z + 1.2, c.x, c.y - .15, c.z, 40, t, .003); }; });
// 20 "Wait. Fuck." - push in, flat
shot(43.98, 45.72, () => { const S = stadium(), h = person(HERO); S.sc.add(h); h.position.set(0, .43, 0); h.userData.arms[1].visible = false; const TF = L(45.03, 43.98);
  return t => { h.setFace(t < TF ? 'calm' : 'shock'); pose(h, {}); const c = HP(h), z = t < TF ? ss(0, .3, t) * .2 : .2 + ss(TF, TF + .12, t) * .45; camAt(c.x + .1, c.y - .08, c.z + lerp(1.3, .55, z), c.x, c.y - .12, c.z, 40, t, .003); }; });
// 21 "The next game isn't for six months." - jumbotron, empty seats
shot(45.72, 48.55, () => { const S = stadium({ empty: true, jumbo: ['NEXT GAME', 'IN 6 MONTHS'] }), h = person(HERO); S.sc.add(h); h.position.set(0, 0, -3); h.rotation.y = Math.PI; h.userData.arms[1].visible = false;
  return t => { pose(h, {}); h.setFace('shock'); h.userData.head.rotation.x = -.35; const k = ss(0, 2.8, t); camAt(lerp(-.6, -.2, k), 1.3, lerp(3.2, 2.5, k), 0, lerp(5, 9, k), -20, 54, t, .004); }; });
// 22 "Perfect." - big toothy grin
shot(48.55, 49.5, () => { const S = stadium({ empty: true, jumbo: ['NEXT GAME', 'IN 6 MONTHS'] }), h = person(HERO); S.sc.add(h); h.position.set(0, 0, -3); h.userData.arms[1].visible = false;
  return t => { h.setFace('happy'); pose(h, {}); const c = HP(h); camAt(c.x - .25, c.y - .08, c.z + 1.0, c.x, c.y - .12, c.z, 40, t, .003); }; });
// 23 "The longer you hold it, the harder it shoots." - arms locked, shaking, going red
shot(49.5, 52.7, () => { const S = homeRoom(), h = person(HERO); S.sc.add(h); h.position.set(0, 0, -.5);
  return t => { const k = ss(0, 3, t); pose(h, { armL: [0, 0, .06], armR: [0, 0, -.06] }); h.userData.arms.forEach((a, i) => { a.rotation.z += Math.sin(t * 60 + i) * .02 * k; }); swellArms(h, k * .25); h.setFace('puff'); tintSkin(h, SK, 0xe85a4a, k * .5); camAt(.2, 1.4, 2.7 - k * .3, 0, 1.3, -.5, 46, t, .004 + k * .004); }; });
// 24 "So you don't move your arms for six fucking months." - couch, calendar flipping, pizza boxes stacking
shot(52.7, 56.05, () => { const S = homeRoom(), h = person(HERO); S.sc.add(h); h.position.set(0, .07, -1.55);
  return t => { const k = ss(0, 3.1, t), m = Math.min(6, Math.floor(k * 7)); if (S.cal.userData.m !== m) { S.cal.userData.draw(m); S.cal.userData.m = m; } S.boxes.forEach((b, i) => b.visible = i < k * 16); pose(h, { armL: [0, 0, .08], armR: [0, 0, -.08] }); sitP(h); h.position.y = .07; swellArms(h, .25 + k * .35); h.setFace('puff'); tintSkin(h, SK, 0xe85a4a, .4);
    camAt(lerp(.6, .3, k), 1.5, lerp(2.8, 2.4, k), .3, 1.4, -1.6, 48, t, .004); }; });
// 25 "You eat cereal with your face." - face-down in the bowl, milk flying
shot(56.05, 58.65, () => { const S = homeRoom(), h = person(HERO), tb = new THREE.Group(), milk = parts(S.sc, 26, i => new THREE.Mesh(new THREE.SphereGeometry(.025, 6, 5), basic(0xf8f8f4))); S.sc.add(h, tb); tb.position.set(0, 0, .2); tb.add(at(mesh(new THREE.BoxGeometry(1.2, .06, .8), 0xc8955a), 0, .9, 0)); for (const [x, z] of [[-.5, -.3], [.5, -.3], [-.5, .3], [.5, .3]]) tb.add(at(mesh(new THREE.CylinderGeometry(.03, .03, .9, 6), 0x8a5a34), x, .45, z));
  const bowl = mesh(new THREE.SphereGeometry(.16, 16, 8, 0, 6.3, Math.PI / 2, Math.PI / 2), 0xf4f4f4); bowl.material.side = THREE.DoubleSide; bowl.position.set(0, 1.08, .25); tb.add(bowl); const box = sign3(.22, .32, '#f2b630', '#e8423a', [['FLAKES', .2]], 128); box.position.set(.38, 1.09, .05); tb.add(box);
  h.position.set(0, 0, -.55); swellArms(h, .5);
  return t => { const dip = (Math.sin(t * 9) + 1) / 2; pose(h, { lean: .55 + dip * .25, armL: [0, 0, .08], armR: [0, 0, -.08] }); h.setFace('puff'); tintSkin(h, SK, 0xe85a4a, .4); burstUpd(milk, Math.floor(t * 9 / 6.28) * 6.28 / 9 + .25, t, V(0, 1.12, .45), V(1.5, 1.5, 1.5), 5, .5); camAt(1.3, 1.35, 1.7, 0, 1.05, -.1, 46, t, .004); }; });
// 26 "Your arms swell up like fucking watermelons." - standing, enormous arms
shot(58.65, 61.95, () => { const S = homeRoom(), h = person(HERO); S.sc.add(h); h.position.set(0, 0, -.6);
  return t => { const k = ss(0, 2.5, t); pose(h, { armL: [0, 0, .35 + k * .3], armR: [0, 0, -.35 - k * .3] }); swellArms(h, .6 + k * 1.2); h.setFace('puff'); tintSkin(h, SK, 0xe85a4a, .45); camAt(.2, 1.4, 3.4, 0, 1.2, -.6, 48, t, .004); }; });
// 27 "They roll you into the stadium on a fucking dolly." - strapped to a hand truck, two crew pushing
shot(61.95, 65.1, () => { const S = stadium(), d = handTruck(), h = person(HERO), crew = [0, 1].map(() => { const c = crewDress(adult(person(CREW))); S.sc.add(c); return c; }); S.sc.add(d); d.add(h); h.position.set(0, .08, .12); strap(d, .9); strap(d, 1.35); swellArms(h, 1.8);
  return t => { cheer(S.stands[0], t, .18); const x = lerp(-7, -1, ss(0, 3.0, t)); d.position.set(x, 0, -9 + (x + 7) * 1.2); d.rotation.set(-.35, .6, 0); pose(h, { armL: [0, 0, .7], armR: [0, 0, -.7] }); h.setFace('puff'); tintSkin(h, SK, 0xe85a4a, .45);
    crew.forEach((c, i) => { c.position.set(x - .9 - i * .2, 0, d.position.z - 1.0 + i * .6); c.rotation.y = .6; c.setFace('tired'); pose(c, { walk: t * 8 + i * 3, armL: [-1.2, 0, .1], armR: [-1.2, 0, -.1] }); });
    camAt(x + 2.0, 1.5, d.position.z + 3.6, x + .1, 1.3, d.position.z, 48, t, .005); }; });
// 28 "Six months later." - packed stadium, GAME DAY on the screen
shot(65.1, 66.55, () => { const S = stadium({ jumbo: ['GAME DAY', ''] }), h = person(HERO); S.sc.add(h); h.position.set(0, .43, 0); swellArms(h, 1.8);
  return t => { cheer(S.stands[0], t, .3); pose(h, { armL: [0, 0, .7], armR: [0, 0, -.7] }); h.setFace('puff'); tintSkin(h, SK, 0xe85a4a, .45); camAt(-4 + t, 3, 14, 0, 5, -12, 52, t, .004); }; });
// 29 "'Ready. Aim. Fire.'" - same crew guy, same framing (callback)
shot(66.55, 68.45, () => { const S = stadium({ jumbo: ['GAME DAY', ''] }), c = crewDress(adult(person(CREW))); megaphone(c); S.sc.add(c); c.position.set(2.4, 0, 1.2); c.rotation.y = -.5;
  return t => { cheer(S.stands[0], t, .08); c.setFace('mad'); pose(c, { armR: [-1.3, -.6, -.1], elbowR: -1.6, armL: [-2.6 * ss(1.2, 1.5, t), 0, .3] }); talkBob(c, true); const p = HP(c); camAt(p.x - .9, p.y - .2, p.z + 2.8, p.x, p.y - .4, p.z, 46, t, .004); }; });
// 30 "You flex." - huge arms up
shot(68.45, 69.62, () => { const S = stadium({ jumbo: ['GAME DAY', ''] }), h = person(HERO); S.sc.add(h); h.position.set(0, .43, 0); swellArms(h, 1.8);
  return t => { cheer(S.stands[0], t, .1); pose(h, { armL: [-2.9, 0, .5], armR: [-2.9, 0, -.5], elbowL: -.2, elbowR: -.2, snap: true }); h.setFace('mad'); tintSkin(h, SK, 0xe85a4a, .5); const c = HP(h); camAt(c.x + 2.2, c.y - .3, c.z + 3.0, c.x, c.y + .2, c.z, 50, t, .01); }; });
// 31 "BOOM!" - the big one
shot(69.62, 70.5, () => { const S = stadium({ jumbo: ['GAME DAY', ''] }), h = person(HERO), bl = blast(S.sc, 40), rg = ring3(S.sc); S.sc.add(h); h.position.set(0, .43, 0); swellArms(h, 1.8); let arms = null;
  return t => { cheer(S.stands[0], t, .5); pose(h, { armL: [-2.9, 0, .5], armR: [-2.9, 0, -.5], elbowL: -.2, elbowR: -.2, lean: -.2, snap: true }); h.setFace('shock'); if (!arms) { arms = [0, 1].map(i => { const a = detachArm(S.sc, h, i); a.visible = true; a.userData.o = a.position.clone(); return a; }); }
    arms.forEach((a, i) => { a.position.copy(a.userData.o).add(V((i - .5) * t * 2, t * 30, 0)); aimArm(a, V((i - .5) * .1, 1, 0)); }); h.updateMatrixWorld(true); const o = h.userData.torso.localToWorld(V(0, .7, 0)); blastUpd(bl, 0, t, o, 1.6, V(0, .6, 0)); ringUpd(rg, 0, t, V(0, .5, 0), 9, V(0, 10, 0));
    camAt(0, 1.8, 7.5, 0, 2.2, 0, 58, t, .15 * Math.exp(-t * 2.5) + .01); }; });
// 32 "Both arms go off like a fucking missile." - two smoke trails climbing out of the stadium
shot(70.5, 73.4, () => { const S = stadium({ jumbo: ['GAME DAY', ''] }), trs = [trail(S.sc, 40), trail(S.sc, 40)], H_ = person(HERO), arms = [0, 1].map(i => { const a = H_.userData.arms[i]; a.scale.set(1.6, 1.2, 1.6); S.sc.add(a); return a; });
  return t => { cheer(S.stands[0], t, .3); arms.forEach((a, i) => { const P = tt_ => V((i - .5) * (2 + tt_ * 2) + Math.sin(tt_ * 3 + i) * .8, 4 + tt_ * 14, -tt_ * 3); a.position.copy(P(t)); aimArm(a, V(0, 1, 0)); trailUpd(trs[i], P, t, -1, 1.4); }); camAt(0, 1.4, 9, 0, 6 + t * 9, -4, 60, t, .006); }; });
// 33 "They knock a satellite out of orbit." - space: arm hits the satellite, it spins off
shot(73.4, 75.72, () => { const S = satScene(), H_ = person(HERO), a = H_.userData.arms[1], tr = trail(S.sc, 30, 0xdddddd); a.scale.set(1.6, 1.2, 1.6); S.sc.add(a); const TH = .7;
  return t => { const P = tt_ => V(-1.2 + tt_ * .6, -4 + tt_ * 5.7, 0); const hit = t > TH, q = Math.max(0, t - TH); a.position.copy(P(Math.min(t, TH) + q * .6)); aimArm(a, V(.1, 1, 0)); trailUpd(tr, P, Math.min(t, TH + q * .6), -1, .8);
    S.sat.position.set(0 + q * 4, 0 + q * 2.5, 0); S.sat.rotation.set(q * 9, q * 6, .4 + q * 5); camAt(0, -.6, 6, 0, -.3, 0, 50, t, hit ? .05 * Math.exp(-q * 3) + .004 : .004); }; });
// 34 "The whole country loses Wi-Fi." - family on the couch, TV says NO INTERNET
shot(75.72, 77.95, () => { const S = tvRoom(), ppl = [0, 1, 2].map(i => { const p = (i === 1 ? adult : (x => x))(person(guy(i + 2))); S.sc.add(p); p.position.set(-.8 + i * .8, .07, .6); p.rotation.y = Math.PI; return p; });
  return t => { ppl.forEach((p, i) => { pose(p, { armL: [0, 0, .2], armR: i === 1 ? [-1.2, 0, -.2] : [0, 0, -.2], elbowR: i === 1 ? -1 : -.22 }); sitP(p); p.position.y = .07; p.setFace('mad'); }); camAt(.2, 1.95, 3.8, 0, 1.25, -2.3, 46, t, .004); }; });
// 35 "Four cops come through the door." - stadium tunnel doors fly open, shields up (callback to shot 5)
shot(77.95, 80.3, () => { const S = stadium({ jumbo: ['GAME DAY', ''] }), cops = [0, 1, 2, 3].map(i => { const c = copDress(adult(person(COP))); shield(c); S.sc.add(c); return c; });
  return t => { cheer(S.stands[0], t, .1); const o = ss(0, .25, t); S.dl.position.x = -.56 - o * .9; S.dr.position.x = .56 + o * .9; cops.forEach((c, i) => { const k = ss(i * .12, 1.0 + i * .12, t); c.position.set(-7 - 1.6 + i * 1.05, 0, lerp(-12.4, -8.5, k)); c.setFace('mad'); pose(c, { walk: k < 1 ? t * 12 + i : 0, armL: [-1.3, 0, .2], armR: [-1.3, 0, -.2], elbowL: -1.0, elbowR: -1.0 }); });
    camAt(-7, 1.5, -3.6, -7, 1.4, -10, 50, t, .006); }; });
// 36 "'Put your hands behind your fucking back.'" - lead cop again, bobbing (callback to shot 6)
shot(80.3, 83.25, () => { const S = stadium({ jumbo: ['GAME DAY', ''] }), cops = [0, 1, 2, 3].map(i => { const c = copDress(adult(person(COP))); shield(c); S.sc.add(c); c.position.set(-1.65 + i * 1.1, 0, 1.6); return c; });
  return t => { cheer(S.stands[0], t, .06); cops.forEach((c, i) => { c.setFace('mad'); pose(c, { armL: [-1.3, 0, .2], armR: [-1.3, 0, -.2], elbowL: -1.0, elbowR: -1.0 }); if (i === 1) talkBob(c, true); }); const c = HP(cops[1]); camAt(c.x + .2, c.y - .15, c.z + 2.0, c.x + .1, c.y - .35, c.z, 44, t, .004); }; });
// 37 "You don't have any." - over the shoulder: two empty sleeves facing a wall of shields
shot(83.25, 84.75, () => { const S = stadium({ jumbo: ['GAME DAY', ''] }), h = person(HERO), cops = [0, 1, 2, 3].map(i => { const c = copDress(adult(person(COP))); shield(c); S.sc.add(c); c.position.set(-1.65 + i * 1.1, 0, 1.6); return c; }); S.sc.add(h); h.position.set(0, 0, 4.1); h.rotation.y = Math.PI; h.userData.arms.forEach(a => a.visible = false);
  return t => { pose(h, {}); h.userData.torso.rotation.z = Math.sin(t * 5) * .06; h.setFace('calm'); cops.forEach(c => { c.setFace('shock'); pose(c, { armL: [-1.3, 0, .2], armR: [-1.3, 0, -.2], elbowL: -1.0, elbowR: -1.0 }); }); camAt(.6, 1.7, 6.2, 0, 1.35, 2.4, 48, t, .004); }; });
// 38 "Fucking genius." - grinning
shot(84.75, 999, () => { const S = stadium({ jumbo: ['GAME DAY', ''] }), h = person(HERO); S.sc.add(h); h.position.set(0, 0, 4.1); h.userData.arms.forEach(a => a.visible = false);
  return t => { cheer(S.stands[0], t, .1); pose(h, {}); h.setFace('happy'); const c = HP(h); camAt(c.x + .15 - t * .05, c.y - .08, c.z + 1.05 - t * .08, c.x, c.y - .12, c.z, 40, t, .003); }; });

// ===================== RENDER (captions only) =====================
window.__BLEEPS = [];
const built = new Map();
function renderAt(t) { window.__T = t; let i = SH.findIndex((s, k) => t >= s.a && (k + 1 >= SH.length || t < SH[k + 1].a)); if (i < 0) i = 0; const s = SH[i];
  if (!built.has(i)) { for (const k of [...built.keys()]) if (k < i - 1) built.delete(k); const up = s.build(); built.set(i, { up, sc: window.__sc }); }
  const B = built.get(i); B.up(t - s.a); renderer.render(B.sc, cam); og.filter = 'saturate(1.12) contrast(1.04)'; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none'; caption(t); }
window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .9); };
window.renderFrame = i => { renderAt(i / FPS); return out.toDataURL('image/jpeg', .92); };
window.frameCount = NF; window.ready = true;
