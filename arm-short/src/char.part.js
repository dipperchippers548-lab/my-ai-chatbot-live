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
