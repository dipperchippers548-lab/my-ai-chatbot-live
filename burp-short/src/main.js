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
  const dt = T - (u.lastT ?? -9); u.lastT = T; const k = snap || !(dt > 0 && dt < .3) || !u.cur ? 1 : 1 - Math.exp(-dt * 26);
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
    cur.brk = /[.,!?]["']?$|\.\.\.$/.test(w.w); });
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

for (const k of ['madopen', 'puff', 'smug', 'scream', 'smugtalk', 'tiredtalk', 'calmtalk', 'happytalk', 'blink', 'ko', 'ahh']) delete FACES[k];   // regenerate every face in the Semi style
const HERO = { ...DALE, skin: SK, pants: 0x2a3a5a, shoe: 0xf4f4f4, sole: 0xd8d8d8 };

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
function outdoor(sc, ground = 0x6cc85a) { sky3(sc); sc.fog = new THREE.Fog(0xcfeeff, 40, 120); lights(sc, { ground: 0x7ab85a, hemi: 1.3, keyI: 2.6, pos: [6, 10, 8], size: 18 }); sc.add(at(mesh(new THREE.BoxGeometry(300, .2, 300), ground), 0, -.1, 0)); }

// ===================== "Why You Can't Burp on a First Date" (Semi-style, captions only) =====================
const CRUSH = { skin: 0xc98a64, hair: 0x2a1a14, top: 0xe84a6a, top2: 0xd83a5a, pants: 0x2a2a44, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0xc98a64, lashes: true };
const WAITER = { skin: 0x8a5a3a, hair: 0x16121a, top: 0xf8f8fa, top2: 0xf8f8fa, pants: 0x16161c, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x16161c, sleeves: true };
const MGR = { skin: 0xf0c8a0, hair: 0x8a8a94, top: 0x1c1c24, top2: 0x1c1c24, pants: 0x1c1c24, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x1c1c24, kind: 'cardigan' };
const MOMB = { ...MOM };

// ---------- character extras ----------
function longHair(p, col = CRUSH.hair) { const g = new THREE.Group(); g.position.set(0, .5, -.12); p.userData.head.add(g); const b = mesh(new THREE.BoxGeometry(.58, .7, .16), col); b.position.set(0, -.32, -.06); g.add(b); for (const s of [-1, 1]) g.add(at(mesh(new THREE.BoxGeometry(.1, .58, .26), col), s * .27, -.28, .08)); p.userData.hairG = g; return g; }
function bowTie(p, col = 0x16121a) { const g = new THREE.Group(); g.position.set(0, .58, .14); p.userData.torso.add(g); for (const s of [-1, 1]) { const c = mesh(new THREE.ConeGeometry(.045, .08, 4), col); c.rotation.z = s * Math.PI / 2; c.position.x = s * .04; g.add(c); } return g; }
function vestOn(p, col = 0x16161c) { const v = mesh(new THREE.CylinderGeometry(.205, .175, .5, 10), col); v.scale.z = .74; v.position.y = .27; p.userData.torso.add(v); const s = mesh(new THREE.BoxGeometry(.08, .5, .02), WAITER.top); s.position.set(0, .3, .15); p.userData.torso.add(s); return v; }
function mustache(p) { const m = mesh(new THREE.BoxGeometry(.2, .05, .04), 0x6a6a74); m.position.set(0, .17, .29); p.userData.head.add(m); }
function cheeksOn(p) { const cs = [-1, 1].map(s => { const c = mesh(new THREE.SphereGeometry(.1, 10, 8), p.userData.skinCol || SK); c.position.set(s * .19, .17, .17); c.scale.setScalar(.01); p.userData.head.add(c); return c; }); return k => cs.forEach(c => { c.visible = k > .02; c.scale.setScalar(.01 + k); }); }
function bellyOn(p) { const b = mesh(new THREE.SphereGeometry(.21, 14, 10), HERO.top); b.position.set(0, .3, .04); p.userData.torso.add(b); const s = mesh(new THREE.SphereGeometry(.2, 14, 10), SK); s.position.set(0, .08, .04); p.userData.torso.add(s);
  return k => { b.visible = k > .02; b.scale.set(1 + k * .9, 1 + k * .6, .75 + k * 1.5); b.position.z = .04 + k * .2; s.visible = k > .55; const q = Math.max(0, k - .55) / .45; s.scale.set(1 + k * .85, .5 + q * .6, .75 + k * 1.4); s.position.set(0, .08 - q * .02, .04 + k * .19); }; }
function sodaB(full = 1) { const g = new THREE.Group(); const gl = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .26, 12), new THREE.MeshStandardMaterial({ color: 0xc8e8d8, transparent: true, opacity: .45, roughness: .1 })); gl.position.y = .13; g.add(gl);
  const liq = mesh(new THREE.CylinderGeometry(.058, .058, .24, 12), 0x5a2210); liq.position.y = .12; g.add(liq); const lb = scrCard(.21, .08, (c, w, h) => { c.fillStyle = '#e8323a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * .72}px Nunito`; c.textAlign = 'center'; c.fillText('SODA', w / 2, h * .78); }, 128);
  const band = mesh(new THREE.CylinderGeometry(.067, .067, .08, 12), 0xe8323a); band.position.y = .13; g.add(band); lb.position.set(0, .13, .068); g.add(lb); g.add(at(mesh(new THREE.CylinderGeometry(.025, .065, .1, 12), 0xc8e8d8), 0, .31, 0)); g.add(at(mesh(new THREE.CylinderGeometry(.028, .028, .03, 10), 0xe8323a), 0, .37, 0));
  g.userData.fill = k => { liq.visible = k > .02; liq.scale.y = Math.max(.02, k); liq.position.y = .01 + .12 * Math.max(.02, k); }; g.userData.fill(full); return g; }
function inHand(p, obj, i = 1, off = [0, -.32, .04]) { p.userData.arms[i].userData.elbow.add(obj); obj.position.set(...off); return obj; }
function seatP(p, x, z, ry, y = .05) { p.position.set(x, y, z); p.rotation.y = ry; p.userData.seatY = y; return p; }
function sitNow(p) { sitP(p); p.position.y = p.userData.seatY ?? .05; }
function lookP(p, tg, amt = 1) { p.updateMatrixWorld(true); const w = p.getWorldPosition(V()); let yaw = Math.atan2(tg.x - w.x, tg.z - w.z) - p.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); p.userData.head.rotation.y = clamp(yaw * .65 * amt, -1.1, 1.1); p.userData.torso.rotation.y += clamp(yaw * .35 * amt, -.6, .6); }
function faceCam(p, { d = 1.05, side = .2, up = -.02, fov = 40, t = 0, shake = .003, down = .04, yaw = 0 } = {}) { const c = HP(p), ry = p.rotation.y + yaw, f = V(Math.sin(ry), 0, Math.cos(ry)), r = V(Math.cos(ry), 0, -Math.sin(ry)); const P = c.clone().addScaledVector(f, d).addScaledVector(r, side); camAt(P.x, P.y + up, P.z, c.x, c.y - down, c.z, fov, t, shake); }
function eatArm(p, t, i = 0, on = true) { const q = on ? Math.abs(Math.sin(t * 3.2 + i * 1.7)) : .3; return { armR: [-.5 - q * .5, 0, -.1], elbowR: -1.5 - q * .4, armL: [-.4, 0, .15], elbowL: -1.2 }; }
function babyP(o) { const p = person(o); p.scale.setScalar(.5); p.userData.head.scale.multiplyScalar(1.55); return p; }

// ---------- props ----------
function dineTable(x, z, num = 0, sc) { const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g); const cloth = mesh(new THREE.CylinderGeometry(.6, .66, .52, 20), 0xf8f6f0); cloth.position.y = .51; g.add(cloth);
  const top = mesh(new THREE.CylinderGeometry(.6, .6, .03, 20), 0xffffff); top.position.y = .785; g.add(top); const cnd = mesh(new THREE.CylinderGeometry(.022, .022, .16, 8), 0xf4ead0); cnd.position.set(.4, .88, 0); g.add(cnd); const fl = flame(.5); fl.position.set(.4, .96, 0); g.add(fl); g.userData.flame = fl; g.userData.cnd = cnd;
  for (const s of [-1, 1]) { const pl = mesh(new THREE.CylinderGeometry(.14, .11, .02, 16), 0xffffff); pl.position.set(0, .81, s * .34); g.add(pl); const fd = mesh(new THREE.IcosahedronGeometry(.06, 1), [0xd88a3a, 0x6ab84a][(s + 1) / 2]); fd.scale.y = .6; fd.position.set(0, .84, s * .34); g.add(fd);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(.035, .03, .12, 10), new THREE.MeshStandardMaterial({ color: 0xd8f0ff, transparent: true, opacity: .5 })); gl.position.set(s * .2, .86, s * .22); g.add(gl); }
  if (num) { const tc = scrCard(.16, .14, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#16121a'; c.font = `900 ${h * .8}px Nunito`; c.textAlign = 'center'; c.fillText(String(num), w / 2, h * .82); }, 96); tc.position.set(.28, .87, 0); tc.rotation.y = Math.PI / 2; g.add(tc); const tc2 = tc.clone(); tc2.rotation.y = -Math.PI / 2; tc2.position.x = .279; g.add(tc2); g.userData.card = tc; }
  return g; }
function dineChair(sc, x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sc.add(g); g.add(at(mesh(new THREE.BoxGeometry(.44, .05, .42), 0x6a3a20), 0, .45, 0)); g.add(at(mesh(new THREE.BoxGeometry(.44, .55, .05), 0x6a3a20), 0, .74, -.2)); for (const [a, b] of [[-.19, -.18], [.19, -.18], [-.19, .18], [.19, .18]]) g.add(at(mesh(new THREE.BoxGeometry(.04, .45, .04), 0x5a3018), a, .22, b)); return g; }
function chandelier() { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.015, .015, 1.4, 6), 0xc8a050), 0, .75, 0)); const r = mesh(new THREE.TorusGeometry(.42, .035, 8, 24), 0xd8b050); r.rotation.x = Math.PI / 2; g.add(r);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(at(mesh(new THREE.CylinderGeometry(.02, .02, .1, 6), 0xf4ead0), Math.cos(a) * .42, .07, Math.sin(a) * .42)); const b = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), basic(0xfff0b0)); b.position.set(Math.cos(a) * .42, .15, Math.sin(a) * .42); g.add(b); const cr = mesh(new THREE.OctahedronGeometry(.04, 0), 0xd8f0ff); cr.scale.y = 2; cr.position.set(Math.cos(a + .4) * .36, -.1, Math.sin(a + .4) * .36); g.add(cr); }
  g.add(at(mesh(new THREE.SphereGeometry(.12, 10, 8), 0xd8b050), 0, 0, 0)); return g; }
function highChair(sc, x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sc.add(g); for (const [a, b] of [[-.18, -.16], [.18, -.16], [-.18, .16], [.18, .16]]) g.add(at(mesh(new THREE.CylinderGeometry(.02, .02, .76, 6), 0xf4f4f4), a, .38, b)); g.add(at(mesh(new THREE.BoxGeometry(.36, .05, .32), 0xf2b630), 0, .77, 0)); g.add(at(mesh(new THREE.BoxGeometry(.36, .4, .04), 0xf2b630), 0, .98, -.16)); g.add(at(mesh(new THREE.BoxGeometry(.4, .03, .2), 0xf4f4f4), 0, 1.0, .22)); return g; }
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
function weekCal() { return scrCard(1.7, 1.05, (g, w, h, mode = 0) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8423a'; g.fillRect(0, 0, w, h * .24); g.fillStyle = '#fff'; g.font = `900 ${h * .15}px Nunito`; g.textAlign = 'center'; g.fillText('THIS WEEK', w / 2, h * .175);
  const bw = w / 7; DAYS.forEach((d, i) => { const x = i * bw; g.strokeStyle = '#c8ccd8'; g.lineWidth = 3; g.strokeRect(x + 3, h * .27, bw - 6, h * .68); g.fillStyle = '#16121a'; g.font = `900 ${h * .075}px Nunito`; g.fillText(d, x + bw / 2, h * .37); });
  g.strokeStyle = '#16121a'; g.lineWidth = 7; g.beginPath(); g.moveTo(10, h * .48); g.lineTo(bw - 10, h * .85); g.moveTo(bw - 10, h * .48); g.lineTo(10, h * .85); g.stroke();
  const hx = 4 * bw + bw / 2, hy = h * .62, s = mode ? 1.25 : 1; g.fillStyle = '#e8427a'; g.save(); g.translate(hx, hy); g.scale(s, s); g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-40, -8, -18, -34, 0, -14); g.bezierCurveTo(18, -34, 40, -8, 0, 22); g.fill(); g.restore();
  g.fillStyle = '#e8427a'; g.font = `900 ${h * .085}px Nunito`; g.fillText('DATE', hx, h * .82); g.fillText('#2', hx, h * .91);
  if (mode === 2) { g.strokeStyle = '#3a8ad8'; g.lineWidth = 8; g.beginPath(); g.moveTo(bw * .9, h * .2 + h * .02); g.quadraticCurveTo(w * .4, h * .02, hx - 10, h * .22); g.stroke(); } }, 512); }
function dayCard(day) { return scrCard(1.0, .42, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8423a'; g.textAlign = 'center'; let f = h * .55; g.font = `900 ${f}px Nunito`; const m = g.measureText(day).width; if (m > w * .88) { f *= w * .88 / m; g.font = `900 ${f}px Nunito`; } g.fillText(day, w / 2, h / 2 + f * .36); }, 384); }

// ---------- sets ----------
const NIGHT_T = ctex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a1a4a'); gr.addColorStop(.7, '#6a4a8a'); gr.addColorStop(1, '#e8806a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const bx = i * 58 - 10, bh = 60 + hash(i) * 90; g.fillStyle = ['#2a2a44', '#33334f', '#26263c'][i % 3]; g.fillRect(bx, h - bh, 54, bh); g.fillStyle = '#f2d27a'; for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if (hash(i * 31 + r * 7 + c) > .45 && h - bh + 10 + r * 22 < h - 10) g.fillRect(bx + 8 + c * 16, h - bh + 10 + r * 22, 8, 10); } });
function restaurant({ boarded = false } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x2a1418); lights(sc, { sky: 0xfff0e0, ground: 0x6a3a2a, hemi: 1.25, key: 0xffe0b8, keyI: 2.2, pos: [2, 6, 5], fill: 0xffc89a, fillI: .6, size: 9 });
  const ft = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#7a4426' : '#6e3c20'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 173) % w, i * 64, 3, 64); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshLambertMaterial({ map: ft })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
  const WALL = 0x8a2a3a, WZ = -4;
  for (const [x, w] of [[-4.45, 2.1], [-1.3, 1.0], [1.3, 1.0], [4.45, 2.1]]) sc.add(at(mesh(new THREE.BoxGeometry(w, 4.2, .2), WALL), x, 2.1, WZ));
  sc.add(at(mesh(new THREE.BoxGeometry(11, .8, .2), WALL), 0, .4, WZ)); sc.add(at(mesh(new THREE.BoxGeometry(11, 1.4, .2), WALL), 0, 3.5, WZ));
  for (const s of [-1, 1]) sc.add(at(mesh(new THREE.BoxGeometry(.2, 4.2, 14), WALL), s * 5.4, 2.1, 2.5)); sc.add(at(mesh(new THREE.BoxGeometry(11, .9, .24), 0x4a2418), 0, .45, WZ + .05));
  for (const s of [-1, 1]) sc.add(at(mesh(new THREE.BoxGeometry(.24, .9, 14), 0x4a2418), s * 5.3, .45, 2.5));
  const out_ = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshBasicMaterial({ map: NIGHT_T })); out_.position.set(0, 4, -12); sc.add(out_);
  const panes = [], boards = []; for (const x of [-2.6, 0, 2.6]) { const pn = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.9), new THREE.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: .28, roughness: .05 })); pn.position.set(x, 1.75, WZ); sc.add(pn); panes.push(pn);
    sc.add(at(mesh(new THREE.BoxGeometry(.06, 1.9, .24), 0xe8d8b8), x, 1.75, WZ)); sc.add(at(mesh(new THREE.BoxGeometry(1.6, .06, .24), 0xe8d8b8), x, 1.75, WZ));
    if (boarded) for (let k = 0; k < 3; k++) { const b = mesh(new THREE.BoxGeometry(1.9, .22, .05), 0xc8a070); b.position.set(x, 1.1 + k * .6, WZ + .14); b.rotation.z = (k - 1) * .25 + hash(x + k) * .1; sc.add(b); boards.push(b); } }
  const sgn = sign3(2.6, .5, '#2a0e14', '#f2c86a', ['CHEZ FANCY'], 512); sgn.position.set(0, 3.3, WZ + .11); sc.add(sgn);
  for (const x of [-3.9, 3.9]) { const fr = mesh(new THREE.BoxGeometry(.9, .7, .05), 0xd8b050); fr.position.set(x, 2.3, WZ + .12); sc.add(fr); const pc = new THREE.Mesh(new THREE.PlaneGeometry(.78, .58), basic(x < 0 ? 0x3a6a8a : 0xd88a3a)); pc.position.set(x, 2.3, WZ + .15); sc.add(pc); }
  const tabs = {}, spots = { hero: [0, 0], t2: [-2.4, -2.0], t6: [2.4, -2.0], t3: [-2.6, 1.5], t4: [2.6, 1.5], t7: [-1.3, 3.2], t8: [1.4, 3.3] };
  for (const [k, [x, z]] of Object.entries(spots)) tabs[k] = dineTable(x, z, k === 't6' ? 6 : 0, sc);
  dineChair(sc, 0, .62, Math.PI); dineChair(sc, 0, -.62, 0);
  const diners = []; let n = 0; for (const k of ['t2', 't6', 't3', 't4', 't7', 't8']) { const [x, z] = spots[k]; for (const s of [-1, 1]) { if (k === 't3' && s === 1) continue; dineChair(sc, x + s * .62, z, -s * Math.PI / 2); const p = adult(person(guy(n + 1)), 1); seatP(p, x + s * .62, z, -s * Math.PI / 2); sc.add(p); diners.push(p); n++; } }
  const ch = chandelier(); ch.position.set(spots.t6[0], 3.05, spots.t6[1]); sc.add(ch); const ch2 = chandelier(); ch2.position.set(-2.4, 3.05, -2.0); sc.add(ch2); const ch3 = chandelier(); ch3.position.set(0, 3.1, .8); sc.add(ch3);
  return { sc, panes, tabs, diners, ch, spots, boards, sgn }; }
function addCouple(S, { belly = 0, candle = false } = {}) { if (!candle && S.tabs && S.tabs.hero) { S.tabs.hero.userData.flame.visible = false; S.tabs.hero.userData.cnd.visible = false; } const h = person(HERO), c = person(CRUSH); longHair(c); S.sc.add(h, c); seatP(h, 0, .62, Math.PI); seatP(c, 0, -.62, 0); const B = bellyOn(h), K = cheeksOn(h); B(belly); return { h, c, B, K }; }
function facade({ boarded = false } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sky3(sc, '#1a1a4a', '#e8806a'); lights(sc, { sky: 0xb8c8ff, ground: 0x4a4a5a, hemi: 1.1, key: 0xffd8b0, keyI: 1.6, pos: [3, 8, 9], size: 14 });
  sc.add(at(mesh(new THREE.BoxGeometry(60, .2, 30), 0x3a3a44), 0, -.1, 0)); sc.add(at(mesh(new THREE.BoxGeometry(60, .06, 3.2), 0x9a9aa4), 0, .03, 1.1)); sc.add(at(mesh(new THREE.BoxGeometry(60, .08, .2), 0xb8b8c0), 0, .04, 2.7));
  const bd = mesh(new THREE.BoxGeometry(10, 5.2, 5), 0x8a2a3a); bd.position.set(0, 2.6, -3); sc.add(bd); sc.add(at(mesh(new THREE.BoxGeometry(10.4, .3, 5.4), 0x4a1a22), 0, 5.3, -3));
  for (const [x, c] of [[-10.5, 0x5a6a8a], [10.5, 0x6a5a4a]]) { sc.add(at(mesh(new THREE.BoxGeometry(10.6, 7, 5), c), x, 3.5, -3.2)); for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), basic(hash(x + r * 3 + i) > .4 ? 0xf2d27a : 0x2a2a3a)); w.position.set(x - 3 + i * 3, 2 + r * 2.6, -.69); sc.add(w); } }
  const wins = [], holes = []; for (const x of [-3.2, -.6]) { const hl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.9), basic(0xf2b46a)); hl.position.set(x, 1.9, -.49); sc.add(hl); holes.push(hl); const w = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.9), new THREE.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: .45, roughness: .05, metalness: .2 })); w.position.set(x, 1.9, -.47); sc.add(w); wins.push(w);
    sc.add(at(mesh(new THREE.BoxGeometry(2.4, .12, .2), 0xe8d8b8), x, .9, -.45)); if (boarded) for (let k = 0; k < 3; k++) { const b = mesh(new THREE.BoxGeometry(2.5, .26, .06), 0xc8a070); b.position.set(x, 1.3 + k * .6, -.4); b.rotation.z = (k - 1) * .22; sc.add(b); } }
  sc.add(at(mesh(new THREE.BoxGeometry(1.2, 2.3, .08), 0x4a2418), 2.6, 1.15, -.46)); const aw = mesh(new THREE.BoxGeometry(1.8, .1, 1.0), 0xe8423a); aw.position.set(2.6, 2.6, 0); aw.rotation.x = .25; sc.add(aw);
  const sgn = sign3(5.2, .9, '#2a0e14', '#f2c86a', ['CHEZ FANCY'], 640); sgn.position.set(0, 3.8, -.46); sc.add(sgn);
  if (boarded) { const bs = sign3(.9, 1.1, '#fffef4', '#e8423a', [['NOW', .2], ['OPEN', .24], ['AGAIN', .22]], 256); bs.position.set(1.4, .7, 1.2); bs.rotation.x = -.15; sc.add(bs); }
  for (const x of [-5.5, 5.5]) { sc.add(at(mesh(new THREE.CylinderGeometry(.06, .08, 3.4, 8), 0x2a2a34), x, 1.7, 2.4)); const l = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), basic(0xfff0b0)); l.position.set(x, 3.45, 2.4); sc.add(l); }
  return { sc, wins, holes }; }
function ruins() { const sc = new THREE.Scene(); window.__sc = sc; sky3(sc, '#141436', '#d8705a'); lights(sc, { sky: 0xb8c8ff, ground: 0x4a4a5a, hemi: 1.15, key: 0xffd8b0, keyI: 1.8, pos: [3, 9, 6], size: 14 });
  sc.add(at(mesh(new THREE.BoxGeometry(80, .2, 80), 0x3a3a44), 0, -.1, 0)); const slab = mesh(new THREE.BoxGeometry(10, .1, 8), 0x8a8a90); slab.position.set(0, .05, 0); sc.add(slab);
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), basic(0x2a2a2e, { transparent: true, opacity: .7 })); scorch.rotation.x = -Math.PI / 2; scorch.position.y = .11; sc.add(scorch);
  for (const [x, c] of [[-11, 0x5a6a8a], [11, 0x6a5a4a], [0, 0x4a5a6a]]) { const z = x === 0 ? -12 : -2; sc.add(at(mesh(new THREE.BoxGeometry(x === 0 ? 14 : 10, 7, 5), c), x, 3.5, z)); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), basic(hash(x + r * 5 + i) > .35 ? 0xf2d27a : 0x2a2a3a)); w.position.set(x - 4 + i * 2.6, 2 + r * 2.6, z + 2.51); if (x === 0) sc.add(w); else { w.position.set(x + (x < 0 ? 5.01 : -5.01), 2 + r * 2.6, z - 1.5 + i * 1.2); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; sc.add(w); } } }
  for (let i = 0; i < 40; i++) { const a = hash(i) * 6.28, r = 2.6 + hash(i + 5) * 4; const d = mesh(new THREE.BoxGeometry(.2 + hash(i + 2) * .5, .08 + hash(i + 3) * .2, .2 + hash(i + 4) * .4), [0x8a2a3a, 0x6e3c20, 0xf8f6f0, 0xe8d8b8, 0x4a2418][i % 5]); d.position.set(Math.cos(a) * r, .14, Math.sin(a) * r * .8); d.rotation.set(hash(i + 6), hash(i + 7) * 3, hash(i + 8)); sc.add(d); }
  const sgn = sign3(2.6, .5, '#2a0e14', '#f2c86a', ['CHEZ FANCY'], 512); sgn.position.set(2.6, .2, 2.4); sgn.rotation.set(-1.25, 0, .35); sc.add(sgn);
  const tb = dineTable(0, 0, 0, sc); tb.userData.flame.visible = false; dineChair(sc, 0, .62, Math.PI); dineChair(sc, 0, -.62, 0); return { sc, tb }; }
function kitchen(day, cx = 0) { const sc = roomLP(0xf4e0b0, 0xc8a07a, 0xf4e0b0); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0xeed6a0), -3.4, 2, 0));
  const tb = new THREE.Group(); tb.position.set(0, 0, -.8); sc.add(tb); tb.add(at(mesh(new THREE.BoxGeometry(1.6, .06, .9), 0xb87a4a), 0, .76, 0)); for (const [a, b] of [[-.7, -.38], [.7, -.38], [-.7, .38], [.7, .38]]) tb.add(at(mesh(new THREE.BoxGeometry(.06, .76, .06), 0x8a5a34), a, .38, b));
  const fr = mesh(new THREE.BoxGeometry(.9, 2.1, .7), 0xf4f4f8); fr.position.set(2.4, 1.05, -2.1); sc.add(fr); sc.add(at(mesh(new THREE.BoxGeometry(.04, .5, .04), 0x9aa0ac), 2.05, 1.4, -1.74));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .9), basic(0x9ad8ff)); win.position.set(-1.6, 2.1, -2.48); sc.add(win); sc.add(at(mesh(new THREE.BoxGeometry(1.25, 1.05, .04), 0xf4f0e8), -1.6, 2.1, -2.5));
  const dc = day ? dayCard(day) : null; if (dc) { dc.position.set(cx, 2.4, -2.48); sc.add(dc); }
  return { sc, tb, dc }; }
function heroRoom() { const sc = roomLP(0xa8c8e8, 0x8a6a4a, 0xa8c8e8); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0x98b8d8), -3.4, 2, 0)); const bed = new THREE.Group(); bed.position.set(-2.0, 0, -1.3); sc.add(bed); bed.add(at(mesh(new THREE.BoxGeometry(1.2, .45, 2.0), 0x3a6ad8), 0, .22, 0)); bed.add(at(mesh(new THREE.BoxGeometry(1.2, .12, .4), 0xf4f4f4), 0, .5, -.75));
  const cal = weekCal(); cal.position.set(.9, 2.0, -2.48); sc.add(cal); const plan = sign3(.8, 1.0, '#fffef4', '#16121a', [['THE PLAN', .15], ['NO', .15], ['BURPS', .15], ['TILL', .13], ['DATE #2', .15]], 256); plan.position.set(-.6, 2.0, -2.48); sc.add(plan);
  for (let i = 0; i < 3; i++) sc.add(at(mesh(new THREE.BoxGeometry(.05, .05, .05), 0xe8423a), -.6 + (i - 1) * .3, 2.52, -2.46)); return { sc, cal, plan }; }

// ===================== SHOTS (voice clock) =====================
// 0 "You're on a first date with your crush," - candlelit two-shot, waiter crossing, diners eating
shot(0, 1.84, () => { const S = restaurant(), C = addCouple(S, { candle: true }), sd = sodaB(.8), w = adult(person(WAITER)); vestOn(w); bowTie(w); S.sc.add(w); inHand(C.h, sd, 1);
  const tray = mesh(new THREE.CylinderGeometry(.28, .28, .02, 16), 0xc8c8d0); w.add(tray); tray.position.set(.32, 1.62, .1);
  return t => { C.c.setFace('happy'); pose(C.c, { armL: [-.5, 0, .15], elbowL: -1.2, armR: [-.5, 0, -.15], elbowR: -1.2 }); sitNow(C.c); C.h.setFace('calm'); const k = ss(.2, .9, t); pose(C.h, { armR: [-.5 - k * .9, 0, -.1], elbowR: -1.4 - k * .7, armL: [-.4, 0, .15], elbowL: -1.2 }); sitNow(C.h);
    S.diners.forEach((p, i) => { pose(p, eatArm(p, t, i)); p.setFace(i % 2 ? 'happy' : 'calm'); sitNow(p); }); w.position.set(lerp(-3.6, -.6, t / 1.3), 0, -1.5); w.rotation.y = Math.PI / 2; w.setFace('calm'); pose(w, { walk: t * 11, armR: [-2.9, 0, .3], elbowR: -.3 });
    camAt(lerp(4.1, 3.7, t / 1.3), 1.3, .1, 0, 1.08, 0, 50, t, .004); }; });
// 1 "...and you burp so fucking loud" - close on him: puff, then BURP, candle blows out, napkin flies
shot(1.84, 3.6, () => { const S = restaurant(), C = addCouple(S, { candle: true }), rg = ring3(S.sc), rg2 = ring3(S.sc), nap = parts(S.sc, 6, i => mesh(new THREE.BoxGeometry(.14, .01, .14), 0xf8f8fa)); const T0 = L(2.3, 1.84);
  return t => { const b = t > T0, q = t - T0; C.h.setFace(b ? (q < .45 ? 'scream' : 'shock') : 'puff'); C.K(b ? 0 : ss(0, T0, t) * .9); pose(C.h, { lean: b && q < .45 ? -.22 : 0, headTilt: 0, armL: [-.4, 0, .15], elbowL: -1.2, armR: [-.4, 0, -.15], elbowR: -1.2, snap: b && q < .05 }); sitNow(C.h); if (b && q < .45) C.h.userData.head.rotation.x = -.35;
    C.c.setFace(b ? 'shock' : 'happy'); pose(C.c, { lean: b ? -.15 : 0, armL: [-.5, 0, .15], elbowL: -1.2, armR: [-.5, 0, -.15], elbowR: -1.2, snap: b && q < .05 }); sitNow(C.c); if (C.c.userData.hairG) C.c.userData.hairG.rotation.x = b ? -.5 * Math.exp(-q * 2) : 0;
    S.tabs.hero.userData.flame.visible = !b; const m = HP(C.h).add(V(0, -.08, -.1)); ringUpd(rg, T0, t, m, 1.6, m.clone().add(V(0, 0, -1))); ringUpd(rg2, T0 + .12, t, m, 2.4, m.clone().add(V(0, 0, -1))); burstUpd(nap, T0, t, V(0, .82, .2), V(2, 2.5, 2), 3, 3);
    faceCam(C.h, { d: 1.15, side: -.25, fov: 42, t, shake: b ? .04 * Math.exp(-q * 4) + .003 : .003 }); }; });
// 2 "...the whole restaurant goes quiet." - every diner turned, frozen, staring at him
shot(3.6, 5.3, () => { const S = restaurant(), C = addCouple(S);
  return t => { const hp = HP(C.h); C.h.setFace('worried'); pose(C.h, { armL: [-.4, 0, .15], elbowL: -1.2, armR: [-.4, 0, -.15], elbowR: -1.2 }); sitNow(C.h); C.c.setFace('shock'); pose(C.c, {}); sitNow(C.c);
    S.diners.forEach((p, i) => { pose(p, { armR: [-1.0, 0, -.1], elbowR: -1.7, armL: [-.4, 0, .15], elbowL: -1.2, snap: true }); sitNow(p); p.setFace('shock'); lookP(p, hp); });
    camAt(.75, 1.32, -1.9, 0, 1.15, 1.4, 50, t, .003); }; });
// 3 "A waiter drops a tray." - plates hit the floor and shatter
shot(5.3, 7.1, () => { const S = restaurant(), w = adult(person(WAITER)); vestOn(w); bowTie(w); S.sc.add(w); w.position.set(-1.2, 0, -1.0); w.rotation.y = .5; const T0 = L(6.25, 5.3), TH = L(6.55, 5.3);
  const tray = new THREE.Group(); S.sc.add(tray); tray.add(mesh(new THREE.CylinderGeometry(.3, .3, .02, 16), 0xc8c8d0)); const pls = [0, 1, 2].map(i => { const p = new THREE.Group(); p.add(mesh(new THREE.CylinderGeometry(.12, .1, .02, 14), 0xffffff)); p.add(at(mesh(new THREE.IcosahedronGeometry(.06, 1), [0xd88a3a, 0x6ab84a, 0xe8423a][i]), 0, .03, 0)); S.sc.add(p); return p; });
  const sh = parts(S.sc, 36, i => mesh(new THREE.TetrahedronGeometry(.03 + hash(i) * .04, 0), i % 3 ? 0xffffff : 0xd88a3a)); const base = V(-1.0, 1.62, -.75);
  return t => { const d = Math.max(0, t - T0); w.setFace(d > 0 ? 'shock' : 'calm'); pose(w, d > 0 ? { armR: [-2.4, 0, .5], elbowR: -.4, armL: [-1.6, 0, -.4], elbowL: -.6, lean: -.1 } : { armR: [-2.9, 0, .3], elbowR: -.3 });
    const y = base.y - 4.9 * d * d; tray.position.set(base.x + d * .5, Math.max(.02, y), base.z + d * .3); tray.rotation.set(d * 3, 0, d * 2);
    pls.forEach((p, i) => { const yy = base.y + .04 - 4.9 * (d * 1.1) ** 2 + d * (i - 1) * .6; p.position.set(base.x + (i - 1) * .16 + d * (i - 1) * .7, yy, base.z + d * .5); p.rotation.set(d * (4 + i), 0, d * (3 - i)); p.visible = yy > .03; });
    burstUpd(sh, TH, t, i => V(base.x + ((i % 3) - 1) * .4, .05, base.z + .4), V(2.5, 2.2, 2.5), 6, 2);
    const c = HP(w); camAt(c.x + .9, 1.25, c.z + 2.4, c.x + .2, .95, c.z, 52, t, t > TH ? .03 * Math.exp(-(t - TH) * 4) + .003 : .003); }; });
// 4 "A baby starts crying." - high chair, tears flying
shot(7.1, 8.5, () => { const S = restaurant(); highChair(S.sc, -1.9, 1.5, Math.PI / 2); const b = babyP({ ...guy(3), hair: 0x6a4a2a, top: 0xf8c8e8, top2: 0xf8c8e8, pants: 0xf8c8e8 }); S.sc.add(b); b.position.set(-1.9, .57, 1.5); b.rotation.y = Math.PI / 2;
  const tears = [...Array(16)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), basic(0x6ac8ff)); S.sc.add(m); return m; });
  return t => { b.setFace('scream'); pose(b, { armL: [-2.6, 0, .6], armR: [-2.6, 0, -.6], elbowL: -.4, elbowR: -.4 }); sitP(b); b.userData.body.position.y += Math.abs(Math.sin(t * 14)) * .05; b.userData.head.rotation.z = Math.sin(t * 9) * .12;
    const e = HP(b); tears.forEach((m, i) => { const q = (t * 2.2 + i / 8) % 1, s = i % 2 ? 1 : -1; m.position.set(e.x + q * .1, e.y + .02 + q * .25 - q * q * .7, e.z + s * (.06 + q * .45)); });
    camAt(e.x + 1.4, e.y - .05, e.z - .15, e.x, e.y - .12, e.z, 42, t, .006); }; });
// 5 "Your crush just stares at you." - deadpan stare, slow push
shot(8.5, 10.5, () => { const S = restaurant(), C = addCouple(S), fk = mesh(new THREE.BoxGeometry(.015, .18, .01), 0xc8c8d0); inHand(C.c, fk, 1, [0, -.36, .05]);
  return t => { C.c.setFace('stare'); pose(C.c, { armR: [-1.0, 0, -.1], elbowR: -1.6, armL: [-.4, 0, .15], elbowL: -1.2 }); sitNow(C.c); C.c.userData.head.rotation.y = 0; C.h.setFace('worried'); pose(C.h, {}); sitNow(C.h);
    faceCam(C.c, { d: lerp(1.25, .95, t / 1.4), side: .18, fov: 42, t }); }; });
// 6 "So you, being a funkin' genius," - smug, soda bottle comes up into frame
shot(10.5, 12.8, () => { const S = restaurant(), C = addCouple(S), sd = sodaB(1); inHand(C.h, sd, 1);
  return t => { const k = ss(.6, 1.2, t); C.h.setFace('smug'); pose(C.h, { armR: [-.5 - k * .9, 0, -.15], elbowR: -1.3 - k * .5, armL: [-.4, 0, .15], elbowL: -1.2 }); sitNow(C.h); C.c.setFace('stare'); pose(C.c, {}); sitNow(C.c);
    faceCam(C.h, { d: 1.05, side: -.15, fov: 40, t }); }; });
// 7 "...chug a whole soda" - head back, bottle upside down, level dropping
shot(12.8, 14.0, () => { const S = restaurant(), C = addCouple(S), sd = sodaB(1); inHand(C.h, sd, 1, [0, -.34, .02]);
  return t => { C.h.setFace('puff'); pose(C.h, { armR: [-2.5, 0, .2], elbowR: -1.3, armL: [-.4, 0, .15], elbowL: -1.2, lean: -.2 }); sitNow(C.h); C.h.userData.head.rotation.x = -.55; sd.rotation.x = Math.PI * .85; sd.userData.fill(1 - ss(0, .8, t)); C.K(ss(.2, .8, t) * .4);
    C.c.setFace('stare'); pose(C.c, {}); sitNow(C.c); const c = HP(C.h); camAt(c.x + 1.5, c.y - .05, c.z + .1, c.x, c.y - .05, c.z, 44, t, .004); }; });
// 8 "...so you can do it again and make it look like a talent." - stands up, arms out, cheeks filling
shot(14.0, 16.8, () => { const S = restaurant(), C = addCouple(S); C.h.position.set(0, 0, 1.05); C.h.rotation.y = 0;
  return t => { const k = ss(.1, .5, t), p = ss(1.0, 1.9, t); C.h.setFace(p > .2 ? 'puff' : 'smug'); pose(C.h, { armL: [-.3, 0, lerp(.12, 1.2, k)], armR: [-.3, 0, lerp(-.12, -1.2, k)], elbowL: -.2, elbowR: -.2 }); C.K(p * .9); C.B(p * .15);
    C.c.setFace('stare'); pose(C.c, {}); sitNow(C.c); S.diners.forEach((d, i) => { pose(d, { armL: [-.4, 0, .15], elbowL: -1.2, armR: [-.4, 0, -.15], elbowR: -1.2 }); sitNow(d); d.setFace('stare'); lookP(d, HP(C.h)); });
    camAt(0, 1.4, lerp(3.3, 3.0, t / 1.9), 0, 1.3, -.5, 52, t, .004); }; });
// 9 "BURP!" - the shockwave: diners blown back, every window behind him blows out
shot(16.8, 18.0, () => { const S = restaurant(), C = addCouple(S), rg = [0, 1, 2].map(() => ring3(S.sc)), bl = blast(S.sc, 26, 0xeaf4d8), gs = shards3(S.sc, 90); C.h.position.set(0, 0, 1.05); C.h.rotation.y = 0; const T0 = L(16.93, 16.8), TG = L(17.75, 16.8);
  return t => { const b = t > T0, q = Math.max(0, t - T0); C.h.setFace(b ? 'scream' : 'puff'); C.K(b ? 0 : .9); C.B(.15); pose(C.h, { armL: [-.3, 0, 1.2], armR: [-.3, 0, -1.2], elbowL: -.2, elbowR: -.2, lean: b ? -.3 : 0, snap: true }); if (b) C.h.userData.head.rotation.x = -.4;
    C.c.setFace(b ? 'shock' : 'stare'); pose(C.c, { lean: b ? -.35 : 0, armL: [-2.4, 0, .5], armR: [-2.4, 0, -.5], snap: true }); sitNow(C.c); if (C.c.userData.hairG) C.c.userData.hairG.rotation.x = b ? -.9 : 0;
    S.diners.forEach((d, i) => { pose(d, b ? { lean: -.35, armL: [-2.6, 0, .6], armR: [-2.6, 0, -.6], snap: true } : {}); sitNow(d); d.setFace(b ? 'shock' : 'stare'); lookP(d, HP(C.h)); });
    const m = HP(C.h); rg.forEach((r, i) => ringUpd(r, T0 + i * .12, t, m, 4 + i * 2, m.clone().add(V(0, 0, 1))));
    S.panes.forEach(p => p.visible = t < TG); burstUpd(gs, TG, t, i => V((i % 3 - 1) * 2.6 + (hash(i) - .5) * 1.5, 1 + hash(i + 1) * 1.6, -3.9), V(3, 2.5, 5), 6, 3); gs.forEach(g => { if (g.visible) g.position.z = Math.min(g.position.z, -3.9) - 0; });
    camAt(0, 1.45, 4.4, 0, 1.4, -1.5, 56, t, b ? .09 * Math.exp(-q * 3) + .004 : .004); }; });
// 10 "Every window in the place shatters." - outside: glass raining onto the sidewalk
shot(18.0, 19.8, () => { const S = facade(), gs = shards3(S.sc, 140), pd = adult(person(guy(5))); S.sc.add(pd); pd.position.set(-2.9, 0, 1.9); pd.rotation.y = Math.PI / 2;
  return t => { S.wins.forEach(w => w.visible = false); burstUpd(gs, -.15, t, i => V((i % 2 ? -3.2 : -.6) + (hash(i) - .5) * 2.2, 1.2 + hash(i + 1) * 1.6, -.45), V(2.5, 1.5, 4.5), 2.6, 3); gs.forEach(g => { g.scale.setScalar(1.8); if (g.position.y < .08) g.position.y = .08; });
    pd.setFace('shock'); pose(pd, { lean: -.2, armL: [-2.6, 0, .4], armR: [-2.6, 0, -.4] }); lookP(pd, V(-2, 1.5, -.5));
    camAt(lerp(-1.4, -1.6, t / 1.3), 1.5, 8.2, -1.6, 2.1, -.5, 52, t, .004); }; });
// 11 "The chandelier falls on table six." - crash, the two diners leap back
shot(19.8, 21.9, () => { const S = restaurant(), cr = parts(S.sc, 50, i => mesh(new THREE.OctahedronGeometry(.03 + hash(i) * .03, 0), i % 4 ? 0xd8f0ff : 0xd8b050)), bl = blast(S.sc, 14, 0xf0e8e0); const T0 = L(20.5, 19.8), TH = L(20.85, 19.8), [tx, tz] = S.spots.t6, d6 = S.diners.slice(2, 4);
  return t => { const y = t < T0 ? 3.05 : Math.max(.85, 3.05 - 9 * (t - T0) ** 2); S.ch.position.y = y; const hit = t > TH; S.ch.rotation.z = hit ? .35 : 0; S.ch.rotation.x = hit ? -.2 : 0; S.tabs.t6.rotation.z = hit ? .12 : 0; S.tabs.t6.position.y = hit ? -.12 : 0;
    burstUpd(cr, TH, t, V(tx, .95, tz), V(3, 2.5, 3), 6, 3); blastUpd(bl, TH, t, V(tx, .9, tz), .5);
    S.diners.forEach((d, i) => { const six = d6.includes(d); pose(d, six && t > T0 + .05 ? { lean: -.4, armL: [-2.6, 0, .6], armR: [-2.6, 0, -.6], snap: true } : eatArm(d, t, i, !six)); sitNow(d); d.setFace(six && t > T0 ? 'scream' : 'calm'); if (six && t > T0) { d.position.x += (d.position.x - tx) * .4; } });
    camAt(tx - .1, 1.5, tz + 2.9, tx, 1.55, tz, 56, t, hit ? .05 * Math.exp(-(t - TH) * 4) + .004 : .004); }; });
// 12 "'Sir. You need to leave.'" - the manager, bobbing, pointing at the door
shot(21.9, 23.9, () => { const S = restaurant(), m = adult(person(MGR)); bowTie(m, 0xe8423a); mustache(m); S.sc.add(m); m.position.set(1.0, 0, 1.4); m.rotation.y = -.35;
  return t => { m.setFace('mad'); pose(m, { armR: [-1.5, 0, .6], elbowR: -.1, armL: [0, 0, .12] }); talkBob(m, true); const c = HP(m); camAt(c.x - .55, c.y - .12, c.z + 1.6, c.x - .05, c.y - .3, c.z, 44, t, .004); }; });
// 13 "Fuck." / 14 "I know." - outside on the sidewalk, glass everywhere
const sidewalkGlass = sc => { for (let i = 0; i < 60; i++) { const g = mesh(new THREE.TetrahedronGeometry(.03 + hash(i) * .05, 0), 0xbfe8ff); g.position.set((hash(i + 1) - .5) * 6 - 1.5, .07, hash(i + 2) * 2.2); g.rotation.set(i, i * 2, 0); sc.add(g); } };
shot(23.9, 25.1, () => { const S = facade(), h = person(HERO); sidewalkGlass(S.sc); S.sc.add(h); h.position.set(-1.4, .06, 1.2); bellyOn(h)(0);
  return t => { S.wins.forEach(w => w.visible = false); pose(h, {}); h.setFace('worried'); faceCam(h, { d: 1.1, side: .2, fov: 40, t }); }; });
shot(25.1, 26.0, () => { const S = facade(), h = person(HERO); sidewalkGlass(S.sc); S.sc.add(h); h.position.set(-1.4, .06, 1.2);
  return t => { S.wins.forEach(w => w.visible = false); pose(h, {}); h.setFace('tired'); faceCam(h, { d: 1.0, side: -.45, fov: 40, t }); }; });
// 15 "So you make a plan." - bedroom wall: THE PLAN
shot(26.0, 27.3, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(.2, 0, -1.6); h.rotation.y = -.3; const mk = mesh(new THREE.CylinderGeometry(.018, .018, .14, 8), 0xe8423a); inHand(h, mk, 0, [0, -.33, .04]);
  return t => { h.setFace('smug'); pose(h, { armL: [-2.2, 0, .1], elbowL: -.5 }); camAt(-.1, 1.65, .9, -.25, 1.75, -2.4, 46, t, .004); }; });
// 16 "You'll hold in every single burp" - hand clamped over mouth, cheeks bulging
shot(27.3, 29.2, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(.2, 0, -1.4); const K = cheeksOn(h);
  return t => { const q = Math.max(0, Math.sin(t * 5)); h.setFace('puff'); K(.5 + q * .4); pose(h, { armR: [-1.45, -.3, -.95], elbowR: -1.75 }); h.userData.body.position.x = Math.sin(t * 40) * .006 * q; faceCam(h, { d: 1.05, side: .15, fov: 40, t }); }; });
// 17 "...until the second date, so it's perfect." - the calendar: heart on FRI
shot(29.2, 31.3, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(1.95, 0, -1.7); h.rotation.y = -.5; S.cal.userData.draw(1);
  return t => { h.setFace('happy'); pose(h, { armR: [-1.0, 0, -.1], armL: [-2.0, 0, .6], elbowL: -.3 }); camAt(lerp(1.1, 1.0, t / 1.5), 1.75, lerp(1.4, 1.15, t / 1.5), 1.05, 1.85, -2.48, 50, t, .004); }; });
// 18 "Genius." / 19 "Wait." "Fuck."
shot(31.3, 32.4, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(.2, 0, -1.4);
  return t => { pose(h, {}); h.setFace('smug'); faceCam(h, { d: 1.0, side: .25, fov: 40, t }); }; });
shot(32.4, 33.8, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(.2, 0, -1.4); const TF = L(33.15, 32.4);
  return t => { pose(h, {}); h.setFace(t < TF ? 'shock' : 'worried'); if (t < TF) faceCam(h, { d: .95, side: -.1, fov: 40, t }); else faceCam(h, { d: 1.0, side: -.5, fov: 40, t }); }; });
// 20 "The second date is in a week." - calendar, arrow from MON to FRI
shot(33.8, 35.5, () => { const S = heroRoom(); S.cal.userData.draw(2);
  return t => camAt(.9, 2.0, lerp(1.0, .8, t / 1.2), .9, 2.0, -2.48, 50, t, .004); });
// 21 "Perfect." - smug, tiny cheek bulge already
shot(35.5, 36.3, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(.2, 0, -1.4); const K = cheeksOn(h);
  return t => { pose(h, {}); h.setFace('smug'); K(.25); faceCam(h, { d: .9, side: .1, fov: 40, t }); }; });
// 22 "Monday, you hold one in." - breakfast, the burp tries to escape
shot(36.3, 37.8, () => { const S = kitchen('MONDAY'), h = person(HERO); S.sc.add(h); seatP(h, 0, -1.62, 0); dineChair(S.sc, 0, -1.62, 0); const K = cheeksOn(h), B = bellyOn(h); const bowl = mesh(new THREE.CylinderGeometry(.12, .08, .08, 14), 0xf4f4f4); bowl.position.set(0, .83, -1.05); S.sc.add(bowl); const TB = L(37.0, 36.3);
  return t => { B(.15); const b = t > TB; K(b ? .9 : .1); h.setFace(b ? 'puff' : 'calm'); pose(h, b ? { armR: [-1.45, -.3, -.95], elbowR: -1.75, armL: [-.5, 0, .15], elbowL: -1.2, snap: true } : { armR: [-.6, 0, -.1], elbowR: -1.5, armL: [-.5, 0, .15], elbowL: -1.2 }); sitNow(h);
    camAt(.2, 1.6, .9, 0, 1.75, -1.8, 50, t, .004); }; });
// 23 "Tuesday, three sodas." - chugging, two empties on the table
shot(37.8, 39.4, () => { const S = kitchen('TUESDAY'), h = person(HERO); S.sc.add(h); dineChair(S.sc, 0, -1.62, 0); seatP(h, 0, -1.62, 0); const K = cheeksOn(h), B = bellyOn(h), sd = sodaB(1); inHand(h, sd, 1, [0, -.34, .02]);
  const em = [0, 1].map(i => { const e = sodaB(0); e.position.set(-.4 + i * .22, .79, -1.0); if (i) { e.rotation.z = Math.PI / 2; e.position.y = .86; } S.sc.add(e); return e; });
  return t => { B(.4); K(.3); h.setFace('puff'); pose(h, { armR: [-2.5, 0, .2], elbowR: -1.3, lean: -.2 }); sitNow(h); h.userData.head.rotation.x = -.5; sd.rotation.x = Math.PI * .85; sd.userData.fill(1 - ss(0, 1.1, t));
    camAt(.3, 1.6, .9, 0, 1.75, -1.8, 50, t, .004); }; });
// 24 "Wednesday, your shirt stops fitting." - belly bursts out of the hoodie
shot(39.4, 41.6, () => { const S = kitchen('WEDNESDAY', .45), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, -1.0); const K = cheeksOn(h), B = bellyOn(h);
  return t => { const k = .55 + ss(.3, .9, t) * .3; B(k); K(.6); h.setFace(t > .7 ? 'shock' : 'puff'); pose(h, { armL: [-.2, 0, .5 + k * .3], armR: [-.2, 0, -.5 - k * .3], lean: .1 }); h.userData.head.rotation.x = t > .7 ? .3 : 0;
    camAt(.55, 1.7, 2.3, .45, 1.55, -1.0, 50, t, .004); }; });
// 25 "Thursday," - he floats up off the kitchen floor
shot(41.6, 42.9, () => { const S = kitchen('THURSDAY', -.35), h = person(HERO); S.sc.add(h); h.position.set(.6, 0, -1.0); const K = cheeksOn(h), B = bellyOn(h);
  return t => { B(1); K(.8); h.setFace('puff'); pose(h, { armL: [-.2, 0, 1.0], armR: [-.2, 0, -1.0], kneeL: .3, kneeR: .5 }); h.position.y = ss(0, 1.0, t) * .9 + Math.sin(t * 3) * .03; h.rotation.z = Math.sin(t * 2) * .05;
    camAt(.1, 1.75, 2.8, .1, 1.75, -1.0, 52, t, .004); }; });
// 26 "...your mom asks why you're floating." - mom looking up, bobbing; his sneakers dangle above
shot(42.9, 44.4, () => { const S = kitchen('THURSDAY'), m = adult(person(MOMB)), h = person(HERO); S.sc.add(m, h); m.position.set(-.3, 0, -.6); m.rotation.y = .4; h.position.set(.4, 1.15, -1.1); const K = cheeksOn(h), B = bellyOn(h);
  return t => { B(1); K(.8); h.setFace('puff'); pose(h, { armL: [-.2, 0, 1.0], armR: [-.2, 0, -1.0], kneeL: .3, kneeR: .5 }); h.position.y = 1.15 + Math.sin(t * 3) * .03;
    m.setFace('worried'); pose(m, { armL: [-.4, 0, .2], elbowL: -1.6, armR: [0, 0, -.5], elbowR: -1.2 }); talkBob(m, true); m.userData.head.rotation.x = -.45;
    const c = HP(m); camAt(c.x - .5, c.y - .35, c.z + 1.8, c.x + .15, c.y + .25, c.z, 50, t, .004); }; });
// 27 "Friday. Same restaurant." - boarded-up windows, he waddles to the door
shot(44.4, 46.1, () => { const S = facade({ boarded: true }), h = person(HERO); S.sc.add(h); const K = cheeksOn(h), B = bellyOn(h);
  return t => { B(1); K(.7); h.setFace('puff'); h.position.set(lerp(-2.4, -.4, t / 1.2), 0, 1.3); h.rotation.y = Math.PI / 2; pose(h, { walk: t * 9, armL: [-.2, 0, .9], armR: [-.2, 0, -.9] }); h.rotation.z = Math.sin(t * 9) * .08;
    camAt(-.9, 1.6, 7.6, -.9, 2.0, -.5, 52, t, .004); }; });
// 28 "Your crush smiles and says," - two-shot again, his belly shoving the table
shot(46.1, 47.9, () => { const S = restaurant({ boarded: true }), C = addCouple(S, { belly: 1 }); S.panes.forEach(p => p.visible = false); C.h.position.z = .78; S.tabs.hero.position.z = -.08;
  return t => { C.K(.7); C.h.setFace('puff'); pose(C.h, { armL: [-.3, 0, .6], armR: [-.3, 0, -.6] }); sitNow(C.h); C.c.setFace('happy'); pose(C.c, { armL: [-.5, 0, .15], elbowL: -1.2, armR: [-.5, 0, -.15], elbowR: -1.2 }); sitNow(C.c);
    S.diners.forEach((p, i) => { pose(p, eatArm(p, t, i)); p.setFace('calm'); sitNow(p); }); camAt(lerp(4.1, 3.8, t / 1.3), 1.3, .1, 0, 1.08, 0, 50, t, .004); }; });
// 29 "'Just promise me you won't burp.'" - crush close-up, bobbing, sweet
shot(47.9, 49.8, () => { const S = restaurant({ boarded: true }), C = addCouple(S, { belly: 1 }); S.panes.forEach(p => p.visible = false);
  return t => { C.c.setFace('happy'); pose(C.c, { armL: [-.5, 0, .15], elbowL: -1.2, armR: [-.5, 0, -.15], elbowR: -1.2 }); sitNow(C.c); talkBob(C.c, true); C.h.setFace('puff'); pose(C.h, {}); sitNow(C.h); faceCam(C.c, { d: 1.05, side: .2, fov: 40, t }); }; });
// 30 "You open your mouth to say 'I promise.'" - cheeks huge, trembling, mouth starts to open
shot(49.8, 52.3, () => { const S = restaurant({ boarded: true }), C = addCouple(S, { belly: 1 }); S.panes.forEach(p => p.visible = false); const TO = L(51.25, 49.8);
  return t => { const o = t > TO; C.K(o ? .7 : .9); C.h.setFace(o ? 'ahh' : 'puff'); pose(C.h, { armL: [-.3, 0, .6], armR: [-.3, 0, -.6] }); sitNow(C.h); const tr = ss(0, 1.6, t); C.h.userData.body.position.x = Math.sin(t * 50) * .008 * tr; C.c.setFace('happy'); pose(C.c, {}); sitNow(C.c);
    faceCam(C.h, { d: lerp(1.15, .8, ss(0, 1.7, t)), side: -.12, fov: 40, t, shake: .003 + tr * .006 }); }; });
// 31 "BOOM!" - the whole restaurant goes
shot(52.3, 53.05, () => { const S = restaurant({ boarded: true }), C = addCouple(S, { belly: 1 }), bl = blast(S.sc, 50, 0xfff4d8), rg = [0, 1, 2].map(() => ring3(S.sc)), deb = parts(S.sc, 70, i => mesh(new THREE.BoxGeometry(.1 + hash(i) * .3, .05 + hash(i + 1) * .2, .1 + hash(i + 2) * .3), [0x8a2a3a, 0x6e3c20, 0xf8f6f0, 0xc8a070][i % 4])); S.panes.forEach(p => p.visible = false); const T0 = L(52.37, 52.3);
  return t => { const q = Math.max(0, t - T0); C.h.setFace('scream'); C.K(0); C.B(1 - ss(0, .2, q)); pose(C.h, { lean: -.35, armL: [-.3, 0, 1.2], armR: [-.3, 0, -1.2], snap: true }); sitNow(C.h); C.h.userData.head.rotation.x = -.45; C.c.setFace('shock'); pose(C.c, { lean: -.4, snap: true }); sitNow(C.c); if (C.c.userData.hairG) C.c.userData.hairG.rotation.x = -1.1;
    S.diners.forEach(d => { d.visible = q < .08; pose(d, {}); sitNow(d); }); const m = HP(C.h); blastUpd(bl, T0, t, m, 2.6, V(0, .4, 0), 2); rg.forEach((r, i) => ringUpd(r, T0 + i * .08, t, V(0, 1.2, .3), 8 + i * 4, V(0, 9, .3))); burstUpd(deb, T0, t, i => V((hash(i) - .5) * 2.5, .6 + hash(i + 3) * 1.2, (hash(i + 4) - .5) * 2.5), V(9, 7, 9), 4, 3);
    camAt(5.2, 1.7, 3.0, 0, 1.3, 0, 56, t, .16 * Math.exp(-q * 2.5) + .01); }; });
// 32 "The whole restaurant goes quiet." - same two-shot as the opener... but the restaurant is gone
shot(53.05, 54.9, () => { const S = ruins(), C = addCouple(S, { belly: 0 }), sm = puffs(S.sc, 20, 0x8a8a90, .5);
  return t => { C.h.setFace('calm'); pose(C.h, { armL: [-.4, 0, .15], elbowL: -1.2, armR: [-.4, 0, -.15], elbowR: -1.2 }); sitNow(C.h); C.c.setFace('stare'); pose(C.c, { armL: [-.5, 0, .15], elbowL: -1.2, armR: [-.5, 0, -.15], elbowR: -1.2 }); sitNow(C.c); C.c.userData.hairG.rotation.x = -1.2;
    puffsUpd(sm, V(0, .4, -2.5), t, 2.2, 2.6, .45, .25); camAt(lerp(4.1, 3.7, t / 1.3), 1.3, .1, 0, 1.08, 0, 50, t, .003); }; });
// 33 "Mostly because there's no restaurant anymore." - crane up: an empty lot, one table, the sign in the dirt
shot(54.9, 56.9, () => { const S = ruins(), C = addCouple(S, { belly: 0 }), sm = puffs(S.sc, 26, 0x8a8a90, .45);
  return t => { C.h.setFace('calm'); pose(C.h, {}); sitNow(C.h); C.c.setFace('stare'); pose(C.c, {}); sitNow(C.c); C.c.userData.hairG.rotation.x = -1.2; puffsUpd(sm, V(0, .3, 0), t, 3, 4, .4, .2);
    const k = ss(0, 1.5, t); camAt(lerp(2.5, 3.5, k), lerp(3.5, 9, k), lerp(6.5, 10.5, k), 0, .6, 0, 56, t, .004); }; });
// 34 "Fucking genius." - grinning in the rubble
shot(56.9, 999, () => { const S = ruins(), C = addCouple(S, { belly: 0 });
  return t => { C.h.setFace('happy'); pose(C.h, { armL: [-.4, 0, .15], elbowL: -1.2, armR: [-.4, 0, -.15], elbowR: -1.2 }); sitNow(C.h); C.c.setFace('stare'); pose(C.c, {}); sitNow(C.c); C.c.userData.hairG.rotation.x = -1.2;
    faceCam(C.h, { d: 1.1 - t * .05, side: .22, fov: 40, t }); }; });

// ===================== RENDER (captions only) =====================
window.__BLEEPS = [];
const built = new Map();
function renderAt(t) { window.__T = t; let i = SH.findIndex((s, k) => t >= s.a && (k + 1 >= SH.length || t < SH[k + 1].a)); if (i < 0) i = 0; const s = SH[i];
  if (!built.has(i)) { for (const k of [...built.keys()]) if (k < i - 1) built.delete(k); const up = s.build(); built.set(i, { up, sc: window.__sc }); }
  const B = built.get(i); B.up(t - s.a); renderer.render(B.sc, cam); og.filter = 'saturate(1.12) contrast(1.04)'; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none'; caption(t); }
window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .9); };
window.renderFrame = i => { renderAt(i / FPS); return out.toDataURL('image/jpeg', .92); };
window.frameCount = NF; window.ready = true;
