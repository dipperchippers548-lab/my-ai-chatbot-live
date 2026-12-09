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

// ===================== "Why You Can't Leave the Bathroom at a Party" (Semi-style, captions only) =====================
const BRO = { skin: 0xc98a64, hair: 0x16121a, top: 0x3ab86a, top2: 0x2a9a5a, pants: 0x3a3a44, shoe: 0xf4f4f4, sole: 0xd8d8d8, sock: 0x3a3a44 };
const STINK = 0x8ad83a, LAV = 0xb48ae8;

// ---------- helpers ----------
function cheeksOn(p) { const cs = [-1, 1].map(s => { const c = mesh(new THREE.SphereGeometry(.1, 10, 8), SK); c.position.set(s * .19, .17, .17); c.scale.setScalar(.01); p.userData.head.add(c); return c; }); return k => cs.forEach(c => { c.visible = k > .02; c.scale.setScalar(.01 + k); }); }
function inHand(p, obj, i = 1, off = [0, -.32, .04]) { p.userData.arms[i].userData.elbow.add(obj); obj.position.set(...off); return obj; }
function seatP(p, x, z, ry, y = .05) { p.position.set(x, y, z); p.rotation.y = ry; p.userData.seatY = y; return p; }
function sitNow(p) { sitP(p); p.position.y = p.userData.seatY ?? .05; }
function lookP(p, tg, amt = 1) { p.updateMatrixWorld(true); const w = p.getWorldPosition(V()); let yaw = Math.atan2(tg.x - w.x, tg.z - w.z) - p.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); p.userData.head.rotation.y = clamp(yaw * .65 * amt, -1.1, 1.1); p.userData.torso.rotation.y += clamp(yaw * .35 * amt, -.6, .6); }
function faceCam(p, { d = 1.05, side = .2, up = -.02, fov = 40, t = 0, shake = .003, down = .04, yaw = 0 } = {}) { const c = HP(p), ry = p.rotation.y + yaw, f = V(Math.sin(ry), 0, Math.cos(ry)), r = V(Math.cos(ry), 0, -Math.sin(ry)); const P = c.clone().addScaledVector(f, d).addScaledVector(r, side); camAt(P.x, P.y + up, P.z, c.x, c.y - down, c.z, fov, t, shake); }
const NOSE = { armR: [-1.45, -.3, -.95], elbowR: -1.75 };          // hand over the face (holding nose / mouth)
function faint(p, k) { p.rotation.order = 'YXZ'; p.rotation.x = -k * Math.PI / 2; p.position.y = k * .16; }
function cloud(sc, n, col, op = .55, r = .22) { return [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: op, depthWrite: false })); sc.add(m); return m; }); }
// slow churning cloud filling a box
function cloudUpd(cs, t, box, k = 1, col = null) { cs.forEach((m, i) => { const a = t * (.3 + hash(i) * .4) + i; m.position.set(box.x0 + (box.x1 - box.x0) * hash(i * 3), box.y0 + (box.y1 - box.y0) * hash(i * 5) + Math.sin(a) * .08, box.z0 + (box.z1 - box.z0) * hash(i * 7)); m.position.x += Math.cos(a * 1.3) * .1; m.scale.setScalar((.8 + hash(i + 2) * 1.2) * k); m.visible = k > .02; if (col !== null) m.material.color.setHex(col); }); }
function sprayCan() { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.045, .045, .2, 12), LAV), 0, .1, 0)); g.add(at(mesh(new THREE.CylinderGeometry(.03, .045, .04, 12), 0xf4f4f4), 0, .22, 0)); g.add(at(mesh(new THREE.BoxGeometry(.02, .025, .02), 0xf4f4f4), 0, .25, .02));
  const lb = scrCard(.14, .07, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a5ac8'; c.font = `900 ${h * .62}px Nunito`; c.textAlign = 'center'; c.fillText('FRESH', w / 2, h * .74); }, 128); lb.position.set(0, .1, .047); g.add(lb); return g; }
function sprayUpd(ps, o, dir, t, on = true, spread = .25, len = 1.2) { ps.forEach((m, i) => { const q = (t * 2.6 + hash(i)) % 1; m.visible = on; if (!on) return; const j = V(hash(i * 3) - .5, hash(i * 5) - .5, hash(i * 7) - .5).multiplyScalar(spread * q * 2); m.position.copy(o).addScaledVector(dir, q * len).add(j); m.scale.setScalar(.3 + q * 1.6); m.material.opacity = .6 * (1 - q); }); }
const CLOCK = hr => (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, w * .46, 0, 7); g.fill(); g.strokeStyle = '#16121a'; g.lineWidth = w * .05; g.stroke(); g.fillStyle = '#16121a'; g.font = `900 ${h * .13}px Nunito`; g.textAlign = 'center';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), w / 2 + Math.sin(a) * w * .35, h / 2 - Math.cos(a) * h * .35 + h * .045); }
  g.lineCap = 'round'; const ha = (hr % 12) / 12 * Math.PI * 2; g.lineWidth = w * .045; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(ha) * w * .22, h / 2 - Math.cos(ha) * h * .22); g.stroke(); g.lineWidth = w * .03; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h / 2 - h * .34); g.stroke(); g.fillStyle = '#e8423a'; g.beginPath(); g.arc(w / 2, h / 2, w * .04, 0, 7); g.fill(); };
function bottle(col, face = false) { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.05, .055, .2, 10), col), 0, .1, 0)); g.add(at(mesh(new THREE.CylinderGeometry(.025, .025, .05, 8), 0xf4f4f4), 0, .23, 0));
  if (face) { const f = scrCard(.08, .08, (c, w, h) => { c.fillStyle = '#16121a'; c.fillRect(w * .22, h * .25, w * .12, h * .2); c.fillRect(w * .66, h * .25, w * .12, h * .2); c.lineWidth = w * .08; c.strokeStyle = '#16121a'; c.beginPath(); c.arc(w / 2, h * .5, w * .22, .2, Math.PI - .2); c.stroke(); }, 64); f.material.transparent = true; f.position.set(0, .11, .056); g.add(f); } return g; }
function spider() { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(.05, 10, 8), 0x16121a)); g.add(at(mesh(new THREE.SphereGeometry(.035, 8, 6), 0x16121a), 0, .06, 0)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const l = mesh(new THREE.BoxGeometry(.09, .008, .008), 0x16121a); l.position.set(s * .07, (i - 1.5) * .025, 0); l.rotation.z = s * (i - 1.5) * .3; g.add(l); }
  for (const s of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.012, 6, 4), basic(0xffffff)), s * .015, .07, .03)); return g; }

// ---------- sets ----------
const TILE = ctex(256, 256, (g, w, h) => { g.fillStyle = '#e4f4f2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8ccc8'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }); TILE.wrapS = TILE.wrapT = THREE.RepeatWrapping; TILE.repeat.set(6, 4);
const FTILE = ctex(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#f4f4f0' : '#3a6a8a'; g.fillRect(x * 32, y * 32, 32, 32); } }); FTILE.wrapS = FTILE.wrapT = THREE.RepeatWrapping; FTILE.repeat.set(3, 3);
function bathroom({ hr = 8 } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0xd8ecea); lights(sc, { hemi: 1.45, keyI: 1.9, pos: [1.5, 5, 4], size: 5 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshLambertMaterial({ map: FTILE })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
  const wm = new THREE.MeshLambertMaterial({ map: TILE }); const bw = new THREE.Mesh(new THREE.BoxGeometry(4, 3.2, .2), wm); bw.position.set(0, 1.6, -1.7); sc.add(bw); const lw = new THREE.Mesh(new THREE.BoxGeometry(.2, 3.2, 5), wm); lw.position.set(-1.7, 1.6, .8); sc.add(lw); const rw = new THREE.Mesh(new THREE.BoxGeometry(.2, 3.2, 5), wm); rw.position.set(1.7, 1.6, .8); sc.add(rw);
  // toilet
  const tl = new THREE.Group(); tl.position.set(.1, 0, -1.25); sc.add(tl); tl.add(at(mesh(new THREE.CylinderGeometry(.18, .14, .38, 14), 0xffffff), 0, .19, .08)); const seat = mesh(new THREE.TorusGeometry(.19, .045, 8, 20), 0xffffff); seat.rotation.x = Math.PI / 2; seat.position.set(0, .41, .1); tl.add(seat); tl.add(at(mesh(new THREE.BoxGeometry(.42, .42, .18), 0xffffff), 0, .62, -.2)); tl.add(at(mesh(new THREE.BoxGeometry(.06, .03, .04), 0xc8c8d0), .16, .78, -.1));
  // sink + mirror
  const sk = new THREE.Group(); sk.position.set(1.05, 0, -1.4); sc.add(sk); sk.add(at(mesh(new THREE.CylinderGeometry(.06, .08, .78, 10), 0xffffff), 0, .39, 0)); sk.add(at(mesh(new THREE.BoxGeometry(.55, .1, .4), 0xffffff), 0, .82, .02)); const mr = new THREE.Mesh(new THREE.PlaneGeometry(.5, .6), new THREE.MeshStandardMaterial({ color: 0xc8e4f0, roughness: .05, metalness: .5 })); mr.position.set(1.05, 1.45, -1.59); sc.add(mr);
  // tub (left)
  const tub = new THREE.Group(); tub.position.set(-1.22, 0, -.65); sc.add(tub); tub.add(at(mesh(new THREE.BoxGeometry(.8, .5, 1.8), 0xffffff), 0, .25, 0)); tub.add(at(mesh(new THREE.BoxGeometry(.62, .05, 1.62), 0xbfe0f0), 0, .48, 0));
  
  // shampoo shelf over the tub
  const shelf = new THREE.Group(); shelf.position.set(-1.55, 1.05, -.9); sc.add(shelf); shelf.add(mesh(new THREE.BoxGeometry(.2, .03, .9), 0xf4f4f4)); const bots = [0xe8423a, 0xf2b630, 0x3a8ad8, 0x3ab86a].map((c, i) => { const b = bottle(c, true); b.position.set(0, .015, -.33 + i * .22); b.rotation.y = Math.PI / 2; shelf.add(b); return b; });
  // clock + window + towel
  const clk = scrCard(.42, .42, CLOCK(hr), 256); clk.material.transparent = true; clk.position.set(.1, 2.15, -1.59); sc.add(clk); clk.userData.draw = (h_) => { const c = clk.material.map.image.getContext('2d'); c.clearRect(0, 0, 256, 256); CLOCK(h_)(c, 256, 256); clk.material.map.needsUpdate = true; }; clk.userData.draw(hr);
  const wn = new THREE.Mesh(new THREE.PlaneGeometry(.5, .4), basic(0x1a1a4a)); wn.position.set(-.8, 2.2, -1.59); sc.add(wn);
  sc.add(at(mesh(new THREE.BoxGeometry(.35, .5, .04), 0xe86a8a), 1.58, 1.3, -1.1));
  // door on the right wall
  const door = new THREE.Group(); door.position.set(1.6, 0, .9); sc.add(door); const dp = mesh(new THREE.BoxGeometry(.05, 2.05, .85), 0xf4f0e8); dp.position.set(0, 1.04, -.42); door.add(dp); const kn = mesh(new THREE.SphereGeometry(.04, 8, 6), 0xd8b050); kn.position.set(-.05, 1.0, -.75); door.add(kn);
  const spd = spider(); spd.position.set(-1.59, 1.7, -.2); spd.rotation.y = Math.PI / 2; sc.add(spd);
  return { sc, tl, tub, bots, clk, door, spd, shelf }; }
function hallway({ banner = false } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x2a1e3a); lights(sc, { sky: 0xffe8ff, ground: 0x5a3a6a, hemi: 1.3, key: 0xfff0dc, keyI: 1.9, pos: [2, 5, 5], fill: 0xd8a8ff, fillI: .7, size: 8 });
  const ft = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#b8804a' : '#ac7442'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, i * 64, w, 3); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshLambertMaterial({ map: ft })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
  for (const x of [-5.22, 5.22]) sc.add(at(mesh(new THREE.BoxGeometry(9.56, 3.4, .2), 0x6a8ad8), x, 1.7, -1.1)); sc.add(at(mesh(new THREE.BoxGeometry(.9, 1.3, .2), 0x6a8ad8), 0, 2.75, -1.1)); sc.add(at(mesh(new THREE.BoxGeometry(20, .14, .24), 0xf4f0e8), 0, .07, -.98));
  // bathroom door (hinge on the left)
  for (const x of [-.48, .48]) sc.add(at(mesh(new THREE.BoxGeometry(.08, 2.2, .26), 0xf4f0e8), x, 1.1, -1.0)); sc.add(at(mesh(new THREE.BoxGeometry(1.04, .08, .26), 0xf4f0e8), 0, 2.14, -1.0)); const dark = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), basic(0xbfe4dc)); dark.position.set(0, 1.5, -2.4); sc.add(dark);
  const door = new THREE.Group(); door.position.set(-.44, 0, -.92); sc.add(door); const dp = mesh(new THREE.BoxGeometry(.88, 2.04, .05), 0xffffff); dp.position.set(.44, 1.06, 0); door.add(dp); door.add(at(mesh(new THREE.SphereGeometry(.04, 8, 6), 0xd8b050), .78, 1.0, .05));
  const bs = sign3(.5, .16, '#3a6a8a', '#ffffff', ['BATHROOM'], 256); bs.position.set(.44, 1.65, .03); door.add(bs);
  // party dressing: string lights, balloons, banner
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 4), basic([0xff5a7a, 0xffd23a, 0x5ad8ff, 0x8aff7a][i % 4])); b.position.set(-6 + i * .3, 2.95 - Math.abs(Math.sin(i * .5)) * .2, -.98); sc.add(b); }
  const balloons = []; for (const [x, c] of [[-2.2, 0xe8423a], [-1.8, 0x3a8ad8], [2.9, 0xf2b630], [3.3, 0xe86aa8], [-2.5, 0x3ab86a]]) { const g = new THREE.Group(); g.position.set(x, 2.3 + hash(x) * .4, -.85); const bl = mesh(new THREE.SphereGeometry(.18, 12, 10), c); bl.scale.y = 1.15; g.add(bl); g.add(at(mesh(new THREE.CylinderGeometry(.004, .004, .8, 4), 0xf4f4f4), 0, -.55, 0)); sc.add(g); balloons.push(g); }
  if (banner) { const bn = sign3(1.7, .4, '#ff5a7a', '#ffffff', ['PARTY TILL 12AM'], 512); bn.position.set(2.3, 2.4, -.99); sc.add(bn); }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(.9, .12), basic(STINK, { transparent: true, opacity: 0 })); glow.position.set(0, .06, -.88); sc.add(glow);
  return { sc, door, balloons, glow }; }
function partyGuest(i) { const p = adult(person(guy(i + 2)), 1); const cup = mesh(new THREE.CylinderGeometry(.04, .03, .11, 10), 0xe8323a); inHand(p, cup, 1, [0, -.34, .05]); return p; }
function lineUp(S, n = 6) { return [...Array(n)].map((_, i) => { const p = partyGuest(i); S.sc.add(p); p.position.set(.9 + i * .62, 0, -.35); p.rotation.y = -Math.PI / 2; return p; }); }
function houseExt() { const sc = new THREE.Scene(); window.__sc = sc; sky3(sc, '#121238', '#5a4a8a'); lights(sc, { sky: 0x9aa8ff, ground: 0x2a3a2a, hemi: 1.0, key: 0xc8d0ff, keyI: 1.3, pos: [4, 9, 8], size: 14 });
  sc.add(at(mesh(new THREE.BoxGeometry(80, .2, 80), 0x3a6a3a), 0, -.1, 0)); sc.add(at(mesh(new THREE.BoxGeometry(80, .05, 3), 0x3a3a44), 0, .02, 6));
  const h = mesh(new THREE.BoxGeometry(7, 4.4, 5), 0xe8d8b8); h.position.set(0, 2.2, -2); sc.add(h); const rf = mesh(new THREE.ConeGeometry(5.4, 2.2, 4), 0x8a3a3a); rf.rotation.y = Math.PI / 4; rf.scale.z = .75; rf.position.set(0, 5.5, -2); sc.add(rf);
  const wins = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { if (r === 0 && i === 1) continue; const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), new THREE.MeshBasicMaterial({ color: 0xf2d27a })); w.position.set(-2.2 + i * 2.2, 1.4 + r * 2.0, .51); sc.add(w); wins.push(w); sc.add(at(mesh(new THREE.BoxGeometry(1.25, .08, .1), 0xf4f0e8), -2.2 + i * 2.2, .86 + r * 2.0, .52)); }
  sc.add(at(mesh(new THREE.BoxGeometry(1.0, 2.0, .08), 0x6a3a24), 0, 1.0, .52));
  for (const x of [-6, 6.5]) { sc.add(at(mesh(new THREE.CylinderGeometry(.15, .2, 1.6, 6), 0x5a3a24), x, .8, -1)); sc.add(at(mesh(new THREE.IcosahedronGeometry(1.2, 1), 0x2a5a2a), x, 2.3, -1)); }
  return { sc, wins }; }
function heli() { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(.8, 14, 10), 0x3a6ad8); b.scale.set(1.3, .8, .8); g.add(b); g.add(at(mesh(new THREE.CylinderGeometry(.12, .2, 2.2, 8), 0x3a6ad8), -1.9, .1, 0)); g.children[1].rotation.z = Math.PI / 2;
  const win = mesh(new THREE.SphereGeometry(.5, 12, 8), 0x9ad8ff); win.position.set(.55, .1, 0); win.scale.set(.8, .7, 1.2); g.add(win); const rot = new THREE.Group(); rot.position.y = .75; g.add(rot); for (let i = 0; i < 2; i++) { const bl = mesh(new THREE.BoxGeometry(4, .03, .18), 0x2a2a34); bl.rotation.y = i * Math.PI / 2; rot.add(bl); }
  for (const s of [-1, 1]) g.add(at(mesh(new THREE.BoxGeometry(1.8, .05, .05), 0x2a2a34), 0, -.75, s * .45));
  const lb = scrCard(1.1, .35, (c, w, h) => { c.fillStyle = '#3a6ad8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * .78}px Nunito`; c.textAlign = 'center'; c.fillText('NEWS 9', w / 2, h * .8); }, 256); lb.position.set(-.2, -.05, .66); g.add(lb);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 7, 20, 1, true), basic(0xfff4b0, { transparent: true, opacity: .18, depthWrite: false, side: THREE.DoubleSide })); beam.position.set(0, -3.8, 0); g.add(beam); g.userData.rot = rot; g.userData.beam = beam; return g; }
function newsRoom() { const sc = roomLP(0xe8c8a8, 0x8a6a4a, 0xe8c8a8); const tv = new THREE.Group(); tv.position.set(0, 1.45, -2.4); sc.add(tv); tv.add(mesh(new THREE.BoxGeometry(2.4, 1.4, .1), 0x16161c));
  const s = scrCard(2.25, 1.27, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#121238'); gr.addColorStop(1, '#5a4a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d8b8'; g.fillRect(w * .32, h * .35, w * .36, h * .36); g.fillStyle = '#8a3a3a'; g.beginPath(); g.moveTo(w * .28, h * .36); g.lineTo(w * .5, h * .16); g.lineTo(w * .72, h * .36); g.fill();
    g.fillStyle = 'rgba(138,216,58,.75)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(w * (.3 + hash(i) * .4), h * (.2 + hash(i + 3) * .45), w * (.05 + hash(i + 5) * .05), 0, 7); g.fill(); }
    g.fillStyle = '#e8232a'; g.fillRect(0, h * .74, w, h * .26); g.fillStyle = '#fff'; g.font = `900 ${h * .1}px Nunito`; g.textAlign = 'left'; g.fillText('BREAKING NEWS', w * .03, h * .84); g.font = `900 ${h * .085}px Nunito`; g.fillText('MYSTERY SMELL SPREADS ACROSS CITY', w * .03, h * .95); }, 640); s.position.z = .06; tv.add(s);
  sc.add(at(mesh(new THREE.BoxGeometry(2.6, .5, .5), 0x5a3a24), 0, .25, -2.2)); const couch = new THREE.Group(); couch.position.set(0, 0, .6); sc.add(couch); couch.add(at(mesh(new THREE.BoxGeometry(2.6, .45, .9), 0x3a6a8a), 0, .32, 0)); couch.add(at(mesh(new THREE.BoxGeometry(2.6, .7, .25), 0x2a5a7a), 0, .8, .38));
  return { sc }; }

// ===================== SHOTS (voice clock) =====================
const BOX_BATH = { x0: -1.5, x1: 1.5, y0: .2, y1: 2.6, z0: -1.5, z1: -.35 };
function onToilet(S, extra = {}, face = 'calm') { const h = person(HERO); S.sc.add(h); seatP(h, .1, -1.08, 0, .02); return h; }
// 0 "You're at a house party," - hallway party, guests dancing, he heads for the bathroom
shot(0, 1.25, () => { const S = hallway({ banner: true }), g = [0, 1, 2, 3, 4].map(i => { const p = partyGuest(i); S.sc.add(p); p.position.set([-1.5, -1.0, .9, 1.4, 2.1][i], 0, [.4, .9, .5, .1, .8][i]); p.rotation.y = [.6, .3, -.4, -.2, -.6][i]; return p; }), h = person(HERO); S.sc.add(h);
  return t => { g.forEach((p, i) => { const b = Math.abs(Math.sin(t * 7 + i)); pose(p, { armL: [-2.6 * b, 0, .5], armR: [-1.2, 0, -.2], elbowR: -1.3 }); p.userData.body.position.y = b * .08; p.setFace(i % 2 ? 'happy' : 'smug'); });
    h.position.set(lerp(-.8, -.1, t / 1.0), 0, lerp(.5, -.3, t / 1.0)); h.rotation.y = Math.PI * .8; pose(h, { walk: t * 10 }); h.setFace('worried'); camAt(.2, 1.5, 4.6, 0, 1.3, -.5, 52, t, .004); }; });
// 1 "...and you take a shit so fucking big" - on the toilet (pants on), straining, stink lines
shot(1.25, 3.4, () => { const S = bathroom(), h = onToilet(S), K = cheeksOn(h), st = cloud(S.sc, 10, STINK, .45, .12);
  return t => { const k = ss(.2, 1.3, t); h.setFace(t > 1.2 ? 'shock' : 'puff'); K(t > 1.2 ? 0 : k * .8); pose(h, { armL: [-.4, 0, .3], elbowL: -1.3, armR: [-.4, 0, -.3], elbowR: -1.3, lean: .15 }); sitNow(h); h.userData.body.position.x = Math.sin(t * 45) * .006 * k;
    puffsUpd(st, V(.1, .9, -1.0), t, 1.0, .35, .45 * ss(1.1, 1.4, t), .6); faceCam(h, { d: 1.4, side: .25, fov: 44, t, shake: t > 1.2 ? .02 * Math.exp(-(t - 1.2) * 4) + .003 : .003 }); }; });
// 2 "...the toilet groans." - the whole toilet shudders
shot(3.4, 4.7, () => { const S = bathroom(), h = onToilet(S);
  return t => { const w = Math.sin(t * 30) * .03 * (1 - ss(.6, .9, t)); S.tl.rotation.z = w; S.tl.position.x = .1 + w * .3; h.rotation.z = w; h.setFace('worried'); pose(h, { armL: [-.4, 0, .3], elbowL: -1.3, armR: [-.4, 0, -.3], elbowR: -1.3 }); sitNow(h);
    camAt(.9, .9, .7, .1, .55, -1.2, 48, t, .004); }; });
// 3 "It smells like a dead raccoon ate another dead raccoon." - green cloud fills the room
shot(4.7, 7.5, () => { const S = bathroom(), h = onToilet(S), cl = cloud(S.sc, 40, STINK, .4, .3);
  return t => { h.setFace('tired'); pose(h, { ...NOSE, armL: [-.4, 0, .3], elbowL: -1.3 }); sitNow(h); cloudUpd(cl, t, BOX_BATH, ss(0, 1.5, t)); camAt(.4, 1.5, 2.2, .1, 1.1, -1.1, 50, t, .004); }; });
// 4 "And there's a line outside the door." - hallway queue, legs crossed, someone dancing in place
shot(7.5, 8.95, () => { const S = hallway(), ln = lineUp(S);
  return t => { ln.forEach((p, i) => { pose(p, i % 2 ? { kneeL: .3 + Math.abs(Math.sin(t * 8 + i)) * .3, armL: [-.2, 0, .5], armR: [-.2, 0, -.5] } : { armR: [-1.2, 0, -.2], elbowR: -1.3 }); p.setFace(i % 3 ? 'worried' : 'mad'); p.userData.body.position.y = i % 2 ? Math.abs(Math.sin(t * 8 + i)) * .03 : 0; });
    camAt(lerp(1.6, 1.9, t / 1.0), 1.5, 4.4, 1.6, 1.25, -.5, 50, t, .004); }; });
// 5 "'Bro, hurry up!'" - bro pounds the door, bobbing
shot(8.95, 11.1, () => { const S = hallway(), b = adult(person(BRO), 1.08); capHat(b, 0xe8423a); S.sc.add(b); b.position.set(.55, 0, -.3); b.rotation.y = -Math.PI / 2 - .3; const ln = lineUp(S).slice(1); ln.forEach((p, i) => p.position.x += .5);
  return t => { const kn = t < .65 ? Math.abs(Math.sin(t * 15)) : 0; b.setFace('mad'); pose(b, { armR: [-1.6 - kn * .4, 0, .2], elbowR: -.6, armL: [-.2, 0, .3], snap: kn > 0 }); talkBob(b, t > .55); ln.forEach(p => { pose(p, {}); p.setFace('worried'); });
    const c = HP(b); camAt(c.x + .45, c.y - .15, c.z + 1.8, c.x - .15, c.y - .3, c.z, 46, t, .004); }; });
// 6 "If you open that door, everyone will know." - hand on the knob, sweating
shot(11.1, 13.7, () => { const S = bathroom(), h = person(HERO), cl = cloud(S.sc, 30, STINK, .35, .3); S.sc.add(h); h.position.set(1.05, 0, .5); h.rotation.y = Math.PI / 2;
  return t => { h.setFace('worried'); pose(h, { armR: [-1.2, 0, .1], elbowR: -.4 }); cloudUpd(cl, t, BOX_BATH); faceCam(h, { d: 1.35, side: .1, fov: 44, t, yaw: -1.15 }); }; });
// 7 "So you, being a funkin' genius," - smug, holds up the air freshener
shot(13.7, 15.9, () => { const S = bathroom(), h = person(HERO), cl = cloud(S.sc, 30, STINK, .35, .3), can = sprayCan(); S.sc.add(h); h.position.set(.5, 0, .2); inHand(h, can, 1, [0, -.36, .03]);
  return t => { const k = ss(.6, 1.1, t); h.setFace('smug'); pose(h, { armR: [-.3 - k * 1.3, 0, -.15], elbowR: -.4 - k * .9 }); cloudUpd(cl, t, BOX_BATH); faceCam(h, { d: 1.15, side: .2, fov: 42, t }); }; });
// 8 "...spray the whole can of air freshener." - spraying, purple mist
shot(15.9, 18.1, () => { const S = bathroom(), h = person(HERO), cl = cloud(S.sc, 30, STINK, .35, .3), can = sprayCan(), sp = cloud(S.sc, 26, LAV, .6, .06); S.sc.add(h); h.position.set(.5, 0, .2); inHand(h, can, 1, [0, -.36, .03]);
  return t => { h.setFace('mad'); pose(h, { armR: [-2.0, 0, -.1], elbowR: -.3 }); cloudUpd(cl, t, BOX_BATH); h.updateMatrixWorld(true); const o = can.localToWorld(V(0, .26, .03)); sprayUpd(sp, o, V(-.6, .3, -.3).normalize(), t, t > .4, .2, 1.2); const c = HP(h); camAt(c.x + .9, c.y - .1, c.z + 1.8, c.x - .2, c.y - .05, c.z - .2, 46, t, .004); }; });
// 9 "PUSSSS!" - both hands, spraying everywhere, screen fills purple
shot(18.1, 19.0, () => { const S = bathroom(), h = person(HERO), can = sprayCan(), sp = cloud(S.sc, 70, LAV, .7, .1); S.sc.add(h); h.position.set(.5, 0, .2); inHand(h, can, 1, [0, -.36, .03]);
  return t => { h.setFace('scream'); pose(h, { armR: [-2.4 + Math.sin(t * 20) * .4, 0, -.2 + Math.cos(t * 17) * .3], elbowR: -.2, lean: -.1 }); h.updateMatrixWorld(true); const o = can.localToWorld(V(0, .26, .03)); const d = V(Math.sin(t * 9), .4, -.6 + Math.cos(t * 7) * .5).normalize(); sprayUpd(sp, o, d, t, true, .5, 2.2);
    const c = HP(h); camAt(c.x + .5, c.y - .2, c.z + 1.6, c.x, c.y - .1, c.z, 48, t, .03); }; });
// 10 "Now it smells like lavender and shit." - half purple, half green, he's gagging
shot(19.0, 20.9, () => { const S = bathroom(), h = person(HERO), a = cloud(S.sc, 26, STINK, .4, .3), b = cloud(S.sc, 26, LAV, .4, .3); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { h.setFace('tired'); pose(h, { ...NOSE }); cloudUpd(a, t, { ...BOX_BATH, x1: 0 }); cloudUpd(b, t + 3, { ...BOX_BATH, x0: 0 }); faceCam(h, { d: 1.6, side: .1, fov: 46, t }); }; });
// 11 "The cloud turns green." - everything goes toxic green
shot(20.9, 22.4, () => { const S = bathroom(), h = person(HERO), a = cloud(S.sc, 40, LAV, .42, .32); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { const k = ss(.1, .6, t); const c = new THREE.Color(LAV).lerpHSL(new THREE.Color(0x5aff3a), k).getHex(); h.setFace(k > .5 ? 'shock' : 'tired'); pose(h, { ...NOSE }); cloudUpd(a, t, BOX_BATH, 1, c); faceCam(h, { d: 1.7, side: -.2, fov: 48, t }); }; });
// 12 "It leaks under the door," - hallway floor: green creeping out from under the door
shot(22.4, 23.5, () => { const S = hallway(), cl = cloud(S.sc, 24, 0x5aff3a, .55, .1), ln = lineUp(S);
  return t => { S.glow.material.opacity = .8; ln.forEach(p => { pose(p, {}); p.setFace('worried'); }); cl.forEach((m, i) => { const q = (t * .7 + hash(i)) % 1; m.position.set((hash(i * 3) - .5) * .9, .05 + q * .25, -.88 + q * (.6 + hash(i) * .5)); m.scale.setScalar(.6 + q * 2.4); m.material.opacity = .55 * (1 - q * .6); });
    camAt(.5, .35, 1.4, 0, .2, -.9, 48, t, .004); }; });
// 13 "...and the whole line passes out." - dominoes
shot(23.5, 25.2, () => { const S = hallway(), ln = lineUp(S), cl = cloud(S.sc, 30, 0x5aff3a, .4, .3); const T0 = L(24.15, 23.5);
  return t => { cloudUpd(cl, t, { x0: -.6, x1: 4.2, y0: .2, y1: 1.6, z0: -.9, z1: .3 }, ss(0, .4, t)); ln.forEach((p, i) => { const k = ss(T0 + i * .09, T0 + i * .09 + .22, t); p.setFace(k > 0 ? 'ko' : 'shock'); pose(p, { armL: [-.2, 0, .5], armR: [-.2, 0, -.5] }); faint(p, k); });
    camAt(2.0, 1.4, 4.8, 2.0, .8, -.4, 52, t, .004); }; });
// 14 "Fuck." / 15 "I know."
shot(25.2, 26.2, () => { const S = bathroom(), h = person(HERO), cl = cloud(S.sc, 30, 0x5aff3a, .3, .3); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('worried'); cloudUpd(cl, t, { ...BOX_BATH, z1: -.4 }); faceCam(h, { d: 1.05, side: .2, fov: 40, t }); }; });
shot(26.2, 27.0, () => { const S = bathroom(), h = person(HERO), cl = cloud(S.sc, 30, 0x5aff3a, .3, .3); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('tired'); cloudUpd(cl, t, { ...BOX_BATH, z1: -.4 }); faceCam(h, { d: 1.0, side: -.45, fov: 40, t }); }; });
// 16 "So you make a plan." - taps his head
shot(27.0, 28.25, () => { const S = bathroom(), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, { armR: [-2.5, 0, -.5], elbowR: -1.6 }); h.setFace('smug'); faceCam(h, { d: 1.2, side: .25, fov: 42, t }); }; });
// 17 "You'll just wait in here until everyone goes home." - lounging in the tub, clock says 8
shot(28.25, 30.55, () => { const S = bathroom({ hr: 8 }), h = person(HERO); S.sc.add(h); h.position.set(-1.2, .28, -.4); h.rotation.y = Math.PI * .02;
  return t => { pose(h, { armL: [-2.8, 0, .4], elbowL: -2.2, armR: [-2.8, 0, -.4], elbowR: -2.2 }); sitP(h); h.position.y = .28; h.userData.torso.rotation.x = -.35; h.setFace('happy'); camAt(.2, 1.45, 1.3, -1.15, 1.05, -.45, 50, t, .004); }; });
// 18 "Genius." / 19 "Wait." / 20 "Fuck."
shot(30.55, 31.55, () => { const S = bathroom(), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('smug'); faceCam(h, { d: 1.0, side: .25, fov: 40, t }); }; });
shot(31.55, 32.2, () => { const S = bathroom(), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('shock'); faceCam(h, { d: .95, side: -.1, fov: 40, t }); }; });
shot(32.2, 33.0, () => { const S = bathroom(), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('worried'); faceCam(h, { d: 1.0, side: -.5, fov: 40, t }); }; });
// 21 "The party doesn't end until midnight." - the banner; passed-out line still on the floor, party still going
shot(33.0, 35.0, () => { const S = hallway({ banner: true }), ln = lineUp(S), g = [0, 1, 2].map(i => { const p = partyGuest(i + 7); S.sc.add(p); p.position.set(2.0 + i * .8, 0, .9); p.rotation.y = -.2; return p; });
  return t => { ln.forEach(p => { pose(p, { armL: [-.2, 0, .5], armR: [-.2, 0, -.5] }); p.setFace('ko'); faint(p, 1); }); g.forEach((p, i) => { const b = Math.abs(Math.sin(t * 7 + i)); pose(p, { armL: [-2.6 * b, 0, .5], armR: [-1.2, 0, -.2], elbowR: -1.3 }); p.userData.body.position.y = b * .08; p.setFace('happy'); });
    camAt(2.3, 1.7, lerp(4.4, 4.0, t / 1.4), 2.3, 1.75, -1.0, 50, t, .004); }; });
// 22 "Perfect." / 23 "More time for the smell to fade."
shot(35.0, 35.85, () => { const S = bathroom(), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('smug'); faceCam(h, { d: .9, side: .1, fov: 40, t }); }; });
shot(35.85, 37.5, () => { const S = bathroom({ hr: 8 }), h = person(HERO), cl = cloud(S.sc, 30, 0x5aff3a, .3, .3); S.sc.add(h); h.position.set(-1.2, .28, -.4);
  return t => { pose(h, { armL: [-2.8, 0, .4], elbowL: -2.2, armR: [-1.6 + Math.sin(t * 9) * .3, 0, -.3], elbowR: -1.4 }); sitP(h); h.position.y = .28; h.userData.torso.rotation.x = -.35; h.setFace('calm'); cloudUpd(cl, t, BOX_BATH, 1 - ss(0, 1.5, t) * .6); camAt(.2, 1.45, 1.3, -1.15, 1.05, -.45, 50, t, .004); }; });
// 24 "Nine o'clock, you count the tiles." - clock 9, pointing at tiles
shot(37.5, 39.45, () => { const S = bathroom({ hr: 9 }), h = person(HERO); S.sc.add(h); h.position.set(.3, 0, -.6); h.rotation.y = Math.PI;
  return t => { const k = Math.floor(t * 3) % 3; pose(h, { armR: [-2.0 - k * .25, 0, .3 - k * .4], elbowR: -.1 }); h.setFace('tired'); camAt(.6, 1.7, 1.6, .2, 1.75, -1.6, 50, t, .004); }; });
// 25 "Ten o'clock, you name the shampoo bottles." - clock 10, bottles with drawn-on faces
shot(39.45, 41.65, () => { const S = bathroom({ hr: 10 }), h = person(HERO), b = bottle(0xe8423a, true); S.sc.add(h); h.position.set(-.45, 0, -.5); inHand(h, b, 1, [0, -.34, .06]); b.rotation.x = Math.PI / 2;
  return t => { pose(h, { armR: [-1.5, 0, -.25], elbowR: -1.5 }); talkBob(h, false); h.setFace('happy'); faceCam(h, { d: 1.45, side: .1, fov: 46, t, down: .15 }); }; });
// 26 "Eleven, you make friends with a spider." - clock 11, waving at a spider
shot(41.65, 43.75, () => { const S = bathroom({ hr: 11 }), h = person(HERO); S.sc.add(h); h.position.set(-.45, 0, .1); h.rotation.y = -Math.PI / 2 + 1.15; S.spd.position.set(-1.59, 1.5, -.3);
  return t => { pose(h, { armL: [-2.6, 0, -.2 + Math.sin(t * 9) * .4], elbowL: -.3 }); h.setFace('happy'); S.spd.rotation.z = Math.sin(t * 9) * .3; camAt(.25, 1.55, 1.9, -.95, 1.45, -.2, 48, t, .004); }; });
// 27 "Midnight." - clock snaps to 12
shot(43.75, 44.55, () => { const S = bathroom({ hr: 11 }); let set = false;
  return t => { if (t > .2 && !set) { S.clk.userData.draw(12); set = true; } camAt(.1, 2.15, -.6, .1, 2.15, -1.6, 46, t, t > .2 ? .02 * Math.exp(-(t - .2) * 5) + .002 : .002); }; });
// 28 "Silence." - hand on the knob
shot(44.55, 45.5, () => { const S = bathroom({ hr: 12 }), h = person(HERO); S.sc.add(h); h.position.set(1.05, 0, .5); h.rotation.y = Math.PI / 2;
  return t => { h.setFace('calm'); pose(h, { armR: [-1.2, 0, .1], elbowR: -.4 }); faceCam(h, { d: lerp(1.45, 1.15, t / .7), side: .1, fov: 44, t, yaw: -1.15 }); }; });
// 29 "You open the door." - from the hallway: the door creaks open, he peeks out over the passed-out line
shot(45.5, 46.62, () => { const S = hallway(), ln = lineUp(S), h = person(HERO); S.sc.add(h); h.position.set(.05, 0, -1.4);
  return t => { S.door.rotation.y = -ss(.1, .7, t) * 1.3; ln.forEach(p => { pose(p, { armL: [-.2, 0, .5], armR: [-.2, 0, -.5] }); p.setFace('ko'); faint(p, 1); }); pose(h, {}); h.setFace('calm'); camAt(.8, 1.4, 3.4, 0, 1.2, -1.0, 48, t, .004); }; });
// 30 "WHOOSH!" - five hours of smell blasts out
shot(46.62, 47.5, () => { const S = hallway(), h = person(HERO), bl = blast(S.sc, 40, 0x5aff3a), rg = ring3(S.sc, 0x8aff5a); S.sc.add(h); h.position.set(.05, 0, -.8); const T0 = L(46.65, 46.62);
  return t => { const q = Math.max(0, t - T0); S.door.rotation.y = -1.3; h.setFace('shock'); pose(h, { lean: -.3, armL: [-2.6, 0, .6], armR: [-2.6, 0, -.6], snap: true }); blastUpd(bl, T0, t, V(0, 1.1, -.9), 1.1, V(0, 0, 1.2), 1.5); ringUpd(rg, T0, t, V(0, 1.1, -.4), 5, V(0, 1.1, 3));
    S.balloons.forEach((b, i) => { b.position.x += (b.position.x > 0 ? 1 : -1) * q * .2; b.rotation.z = q * 3; }); camAt(.4, 1.4, 4.2, 0, 1.2, -.8, 54, t, .12 * Math.exp(-q * 2.5) + .01); }; });
// 31 "Five hours of smell hits the hallway at once." - green gale, guests sliding along the floor
shot(47.5, 49.8, () => { const S = hallway({ banner: true }), ln = lineUp(S), cl = cloud(S.sc, 60, 0x5aff3a, .45, .3), h = person(HERO); S.sc.add(h); h.position.set(-.05, 0, -.6);
  return t => { cloudUpd(cl, t * 3, { x0: -3, x1: 5, y0: .2, y1: 2.6, z0: -.9, z1: 1.2 }); cl.forEach((m, i) => m.position.x += ((t * 2.5 + hash(i) * 8) % 8) - 4); ln.forEach((p, i) => { pose(p, { armL: [-2.8, 0, .5], armR: [-2.8, 0, -.5] }); p.setFace('ko'); faint(p, 1); p.position.x = .9 + i * .62 + t * (1.4 + hash(i) * .6); });
    h.setFace('happy'); pose(h, {}); camAt(1.4, 1.5, 4.6, 1.4, 1.1, -.5, 52, t, .01); }; });
// 32 "The windows fog up." - outside: every window goes green
shot(49.8, 51.0, () => { const S = houseExt(), wisp = cloud(S.sc, 30, 0xb0ff80, .5, .35);
  return t => { const k = ss(0, .7, t); S.wins.forEach((w, i) => w.material.color.copy(new THREE.Color(0xf2d27a).lerp(new THREE.Color(0x6aff3a), ss(i * .1, i * .1 + .4, t)))); cloudUpd(wisp, t, { x0: -3.5, x1: 3.5, y0: 4.5, y1: 7, z0: -3, z1: 0 }, k); camAt(0, 1.8, 11, 0, 2.8, -1, 50, t, .004); }; });
// 33 "A news helicopter shows up." - NEWS 9, spotlight on the house
shot(51.0, 52.8, () => { const S = houseExt(), H_ = heli(), wisp = cloud(S.sc, 34, 0xb0ff80, .5, .4); S.sc.add(H_); S.wins.forEach(w => w.material.color.setHex(0x6aff3a));
  return t => { H_.position.set(lerp(-6, -.3, ss(0, .8, t)), 7.4, 3); H_.rotation.z = lerp(-.25, 0, ss(0, .8, t)); H_.userData.rot.rotation.y = t * 30; H_.userData.beam.rotation.z = .35; cloudUpd(wisp, t, { x0: -3.5, x1: 3.5, y0: 4.5, y1: 8, z0: -3, z1: 0 });
    camAt(1.5, 2.6, 16, -.5, 5.2, -1, 54, t, .006); }; });
// 34 "Now the whole city knows." - everyone at home, TV says BREAKING NEWS, noses held
shot(52.8, 54.42, () => { const S = newsRoom(), ppl = [0, 1, 2].map(i => { const p = (i === 1 ? x => adult(x, 1) : x => x)(person(guy(i + 3))); S.sc.add(p); seatP(p, -.8 + i * .8, .55, Math.PI, .07); return p; });
  return t => { ppl.forEach((p, i) => { pose(p, i === 1 ? { ...NOSE } : { ...NOSE, armL: [0, 0, .2] }); sitNow(p); p.setFace('tired'); }); camAt(.2, 1.9, 3.8, 0, 1.4, -2.3, 46, t, .004); }; });
// 35 "Fucking genius." - grinning in the green hallway
shot(54.42, 999, () => { const S = hallway({ banner: true }), h = person(HERO), cl = cloud(S.sc, 40, 0x5aff3a, .3, .3), ln = lineUp(S); S.sc.add(h); h.position.set(-.05, 0, .1);
  return t => { cloudUpd(cl, t, { x0: -2, x1: 3, y0: .2, y1: 2.6, z0: -.9, z1: -.4 }); ln.forEach(p => { pose(p, { armL: [-.2, 0, .5], armR: [-.2, 0, -.5] }); p.setFace('ko'); faint(p, 1); }); pose(h, {}); h.setFace('happy'); faceCam(h, { d: 1.1 - t * .05, side: .2, fov: 40, t }); }; });

// ===================== RENDER (captions only) =====================
window.__BLEEPS = [];
const built = new Map();
function renderAt(t) { window.__T = t; let i = SH.findIndex((s, k) => t >= s.a && (k + 1 >= SH.length || t < SH[k + 1].a)); if (i < 0) i = 0; const s = SH[i];
  if (!built.has(i)) { for (const k of [...built.keys()]) if (k < i - 1) built.delete(k); const up = s.build(); built.set(i, { up, sc: window.__sc }); }
  const B = built.get(i); B.up(t - s.a); renderer.render(B.sc, cam); og.filter = 'saturate(1.12) contrast(1.04)'; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none'; caption(t); }
window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .9); };
window.renderFrame = i => { renderAt(i / FPS); return out.toDataURL('image/jpeg', .92); };
window.frameCount = NF; window.ready = true;
