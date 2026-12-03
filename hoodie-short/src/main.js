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
function faceTex(e) { if (FACES[e]) return FACES[e]; return FACES[e] = ctex(256, 256, (g, w, h) => {
  const eye = (x, y, sx, sy, look = 0) => { g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(x, y, sx, sy, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - sx * .3 + look, y - sy * .45, sx * .32, 0, 7); g.fill(); };
  const brow = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#3a2216'; g.fillRect(-24, -6, 48, 12); g.restore(); };
  g.lineCap = 'round'; g.strokeStyle = '#16121a'; g.lineWidth = 9;
  const E = { calm: [17, 22, 0, .0], shock: [16, 32, 0, -.3], worried: [15, 20, 0, .35], tired: [18, 10, 0, -.15], mad: [16, 18, 0, -.45], happy: [17, 22, 0, -.1] }[e] || [17, 22, 0, 0];
  if (e === 'happy') { g.beginPath(); g.arc(88, 120, 18, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.arc(168, 120, 18, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  else { eye(88, 118, E[0], E[1]); eye(168, 118, E[0], E[1]); if (e === 'tired') { g.fillStyle = '#e8a87a'; g.fillRect(60, 96, 136, 20); } }
  const ba = E[3]; brow(88, e === 'shock' ? 70 : 82, ba); brow(168, e === 'shock' ? 70 : 82, -ba);
  g.fillStyle = '#16121a';
  if (e === 'shock') { g.beginPath(); g.ellipse(128, 188, 16, 22, 0, 0, 7); g.fill(); }
  else if (e === 'worried') { g.beginPath(); g.moveTo(104, 190); g.quadraticCurveTo(128, 176, 152, 190); g.stroke(); }
  else if (e === 'happy') { g.beginPath(); g.moveTo(98, 172); g.quadraticCurveTo(128, 210, 158, 172); g.closePath(); g.fill(); }
  else if (e === 'mad') { g.beginPath(); g.moveTo(106, 192); g.lineTo(150, 186); g.stroke(); }
  else { g.beginPath(); g.moveTo(110, 186); g.lineTo(146, 186); g.stroke(); }
  g.fillStyle = 'rgba(255,120,110,.35)'; g.beginPath(); g.arc(58, 160, 14, 0, 7); g.arc(198, 160, 14, 0, 7); g.fill(); }); }

// ---------- CHARACTER: chunky low-poly "kid" (big head, tapered hoodie, big sneakers) ----------
const DALE = { skin: 0xf0b48a, hair: 0xd8632a, top: 0xf2b630, top2: 0xd8962a, pants: 0x3f7a4a, shoe: 0xe8423a, sole: 0xf4f4f0, sock: 0xf4f4f0, kind: 'hoodie' };
const MOM = { skin: 0xc98a64, hair: 0x2a1a14, top: 0x8a5ac8, top2: 0x6a40a8, pants: 0x2a2a44, shoe: 0x2a2a34, sole: 0xe8e0d8, sock: 0x2a2a44, kind: 'cardigan', bun: true, lashes: true };
function person(o) {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  // legs (short pants + skinny legs + chunky shoes)
  const legs = [-1, 1].map(s => { const L = new THREE.Group(); L.position.set(s * .13, .62, 0); body.add(L);
    L.add(at(mesh(lowpoly(new THREE.CylinderGeometry(.11, .1, .3, 6), .02, 3 + s), o.pants), 0, -.12, 0));
    const K = new THREE.Group(); K.position.y = -.26; L.add(K); L.userData.knee = K;                          // knee joint
    K.add(at(mesh(new THREE.CylinderGeometry(.055, .055, .26, 5), o.kind === 'cardigan' ? o.pants : o.skin), 0, -.12, 0));
    if (o.kind !== 'cardigan') K.add(at(mesh(new THREE.CylinderGeometry(.065, .065, .1, 6), o.sock), 0, -.21, 0));
    const sh = new THREE.Group(); sh.position.set(0, -.29, .05); K.add(sh); sh.add(at(mesh(lowpoly(new THREE.BoxGeometry(.19, .1, .32, 2, 1, 2), .03, 7 + s), o.shoe), 0, .03, 0)); sh.add(at(mesh(new THREE.BoxGeometry(.2, .04, .33), o.sole), 0, -.03, 0)); return L; });
  // torso: tapered, low-poly
  const torso = new THREE.Group(); torso.position.y = .62; body.add(torso);
  torso.add(at(mesh(lowpoly(new THREE.CylinderGeometry(.21, .27, .6, 7, 2), .035, 11), o.top), 0, .3, 0));
  if (o.kind === 'hoodie') { torso.add(at(mesh(new THREE.BoxGeometry(.26, .12, .05), o.top2), 0, .2, .245)); const hood = mesh(lowpoly(new THREE.TorusGeometry(.17, .06, 5, 9), .02, 5), o.top2); hood.rotation.x = Math.PI / 2 + .3; hood.position.set(0, .6, -.04); torso.add(hood);
    for (const s of [-1, 1]) torso.add(at(mesh(new THREE.CylinderGeometry(.01, .01, .16, 4), 0xf4f4f0), s * .05, .5, .2)); }
  else { torso.add(at(mesh(new THREE.BoxGeometry(.06, .55, .05), 0xf4ead8), 0, .3, .235)); }
  // arms (shoulder pivot, low-poly sleeve, mitten hand)
  const arms = [-1, 1].map(s => { const A = new THREE.Group(); A.position.set(s * .27, .52, 0); torso.add(A);
    A.add(at(mesh(lowpoly(new THREE.CylinderGeometry(.075, .07, .23, 6), .02, 13 + s), o.top), 0, -.1, 0));
    const E = new THREE.Group(); E.position.y = -.21; A.add(E); A.userData.elbow = E;                                // elbow joint
    E.add(at(mesh(lowpoly(new THREE.CylinderGeometry(.07, .064, .22, 6), .02, 15 + s), o.top), 0, -.1, 0));
    const hand = at(mesh(lowpoly(new THREE.IcosahedronGeometry(.075, 0), .015, 17 + s), o.skin), 0, -.24, 0); E.add(hand); A.rotation.z = s * .12; A.userData.hand = hand; return A; });
  // head: big, low-poly, slightly squashed
  const head = new THREE.Group(); head.position.y = .66; torso.add(head);
  head.add(at(mesh(new THREE.CylinderGeometry(.07, .08, .08, 6), o.skin), 0, 0, 0));
  const skull = mesh(new THREE.IcosahedronGeometry(.3, 4), o.skin); skull.scale.set(1, .93, .92); skull.position.y = .27; head.add(skull);
  for (const s of [-1, 1]) head.add(at(mesh(new THREE.IcosahedronGeometry(.06, 0), o.skin), s * .29, .27, 0));
  head.add(at(mesh(new THREE.IcosahedronGeometry(.045, 0), o.skin), 0, .24, .29));                           // nose
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), new THREE.MeshBasicMaterial({ map: faceTex('calm'), transparent: true })); face.position.set(0, .28, .272); head.add(face);
  // hair
  if (o.kind === 'hoodie') { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, c = mesh(lowpoly(new THREE.ConeGeometry(.09, .2, 4), .02, 30 + i), o.hair); c.position.set(Math.cos(a) * .15, .5, Math.sin(a) * .13 - .03); c.rotation.set(Math.sin(a) * .9, 0, -Math.cos(a) * .9); head.add(c); }
    head.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.25, 1), .03, 44), o.hair), 0, .41, -.05)); head.children.at(-1).scale.set(1.08, .55, 1.0);
    const tuft = mesh(new THREE.ConeGeometry(.06, .22, 4), o.hair); tuft.position.set(.03, .62, .02); tuft.rotation.z = -.4; head.add(tuft); }
  else { const cap = mesh(lowpoly(new THREE.IcosahedronGeometry(.31, 1), .02, 50), o.hair); cap.scale.set(1.02, .7, 1.0); cap.position.set(0, .4, -.05); head.add(cap); if (o.bun) head.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.13, 0), .02, 51), o.hair), 0, .66, -.12));
    for (const s of [-1, 1]) head.add(at(mesh(new THREE.BoxGeometry(.1, .3, .2), o.hair), s * .27, .25, -.08)); }
  head.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHex() === o.hair && m.material.isMeshStandardMaterial) { m.material.roughness = .22; m.material.metalness = .05; } });   // glossy hair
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
function caption(t) { const c = CAP.find(c => t >= c.s - .02 && t < c.end); if (!c) return; const k = pop(t - c.s + .02), y = H * .66; og.save(); og.translate(W / 2, y); og.scale(.85 + .15 * k, .85 + .15 * k);
  og.font = '900 100px Nunito'; og.textAlign = 'center'; og.lineJoin = 'round'; let txt = c.text.replace(/FUCK/g, 'F***'), size = 100; while (og.measureText(txt).width > W * .86 && size > 60) { size -= 6; og.font = `900 ${size}px Nunito`; }
  og.lineWidth = 24; og.strokeStyle = '#000'; og.strokeText(txt, 0, 0); og.fillStyle = '#ffd23a'; og.fillText(txt, 0, 0); og.restore(); }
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
function sitP(p) { p.userData.legs.forEach(l => { l.rotation.x = -1.45; if (l.userData.knee) l.userData.knee.rotation.x = 1.45; }); p.userData.body.position.y = -.2; }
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
function adult(p, s = 1.06) { p.scale.setScalar(s); p.userData.head.scale.setScalar(.85); return p; }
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

// ===================== "You Haven't Washed Your Hoodie in a Year" =====================
const CRUSTY = 0x6e7848, CRUSTY2 = 0x5a6238, CLEAN = 0x2f8fe8, CLEAN2 = 0x2270c8;
const HERO = { ...DALE, skin: SK, top: CRUSTY, top2: CRUSTY2, pants: 0x2a3a5a, shoe: 0xe8423a };
const SHIRT = { ...HERO, top: 0xf4f4f0, top2: 0xdcdcd8 };
const FRESH = { ...HERO, top: CLEAN, top2: CLEAN2 };
const MOMH = { ...MOM, skin: SK, hair: 0x6a3a1a, top: 0xe86a9a, top2: 0xc84a7a, pants: 0x3a3a5a };
// --- extra faces ---
FACES.ko = ctex(256, 256, g => { g.strokeStyle = '#16121a'; g.lineWidth = 10; g.lineCap = 'round'; for (const x of [88, 168]) { g.beginPath(); g.moveTo(x - 16, 104); g.lineTo(x + 16, 132); g.moveTo(x + 16, 104); g.lineTo(x - 16, 132); g.stroke(); } g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 190, 20, 14, 0, 0, 7); g.fill(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(140, 198, 9, 10, 0, 0, 7); g.fill(); });
FACES.cry = ctex(256, 256, g => { g.drawImage(faceTex('happy').image, 0, 0); g.fillStyle = 'rgba(90,180,255,.9)'; for (const x of [80, 176]) { g.beginPath(); g.moveTo(x - 9, 128); g.lineTo(x + 9, 128); g.lineTo(x + 12, 246); g.lineTo(x - 12, 246); g.closePath(); g.fill(); } });
FACES.cringe = ctex(256, 256, g => { g.drawImage(FACES.puff.image, 0, 0); g.fillStyle = 'rgba(120,200,90,.35)'; g.fillRect(0, 150, 256, 106); });
// --- crusty hoodie bits: stains, flies, stink puffs ---
function stains(p, col = 0x3e4424) { const T = p.userData.torso; [[.1, .42, .2], [-.12, .22, .22], [.15, .12, .24], [-.04, .5, .17], [-.18, .4, .18]].forEach(([x, y, z], i) => { const s = mesh(new THREE.SphereGeometry(.05 + hash(i) * .03, 10, 8), col); s.scale.set(1, .8, .25); s.position.set(x, y, z); T.add(s); }); return p; }
function flies(sc, n = 8) { const flyMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, side: THREE.DoubleSide });
  return [...Array(n)].map(() => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.022, 8, 6), new THREE.MeshStandardMaterial({ color: 0x16121a, roughness: .3 }))); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CircleGeometry(.025, 8), flyMat); w.position.set(s * .022, .012, 0); w.rotation.x = -Math.PI / 2; g.add(w); g.userData['w' + s] = w; } sc.add(g); return g; }); }
function fliesUpd(fl, c, t, r = .45, spread = .35) { fl.forEach((f, i) => { const a = t * (2.5 + hash(i) * 2) + i * 2.1, y = c.y + Math.sin(t * 3 + i) * spread * .5 + (hash(i + 3) - .5) * spread; f.position.set(c.x + Math.cos(a) * r * (.7 + hash(i + 1) * .5), y, c.z + Math.sin(a) * r * (.7 + hash(i + 2) * .5)); f.userData['w1'].rotation.z = Math.sin(t * 90 + i) * .8; f.userData['w-1'].rotation.z = -Math.sin(t * 90 + i) * .8; }); }
function puffs(sc, n = 14, col = 0x9ac85a, op = .45) { return [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); sc.add(m); return m; }); }
function puffsUpd(ps, c, t, rise = 1.0, rad = .35, op = .45, speed = .5) { ps.forEach((m, i) => { const q = (t * speed + hash(i)) % 1, a = i * 2.4 + t; m.position.set(c.x + Math.cos(a) * rad * (.5 + q), c.y + q * rise, c.z + Math.sin(a) * rad * (.5 + q) * .6); m.scale.setScalar(.6 + q * 1.4); m.material.opacity = op * Math.sin(q * Math.PI); }); }
const crusty = p => stains(p);
const hero = () => crusty(person(HERO));
// the hoodie on its own (no body inside), stiff as cardboard
function hoodieOnly(col = CRUSTY, col2 = CRUSTY2) { const p = person({ ...HERO, top: col, top2: col2 }); const u = p.userData; u.head.visible = false; u.legs.forEach(l => l.visible = false); u.arms.forEach(a => a.userData.hand.visible = false); if (col === CRUSTY) stains(p); p.userData.dummy = true; return p; }
function stiff(p, k = 1) { pose(p, { armL: [0, 0, .55 * k + .12], armR: [0, 0, -.55 * k - .12], snap: true }); }
// --- props ---
function sprayCan(col = 0x16121a, cap = 0xe8423a) { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(.045, .045, .2, 16), col); b.material.roughness = .25; b.material.metalness = .4; g.add(b); g.add(at(mesh(new THREE.CylinderGeometry(.04, .045, .04, 16), cap), 0, .12, 0)); g.add(at(mesh(new THREE.BoxGeometry(.02, .03, .03), 0xf4f4f0), 0, .15, .02));
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(.0465, .0465, .08, 16, 1, true), new THREE.MeshStandardMaterial({ color: cap, roughness: .4 })); g.add(lab); return g; }
function mist(sc, n = 30, col = 0xf8d8ff) { return puffs(sc, n, col, .5); }
function mistUpd(ms, from, dir, t, on = 1, len = 1.0) { ms.forEach((m, i) => { const q = (t * 2.2 + hash(i)) % 1; m.visible = on > 0; m.position.set(from.x + dir.x * q * len + (hash(i + 1) - .5) * q * .3, from.y + dir.y * q * len + (hash(i + 2) - .5) * q * .3, from.z + dir.z * q * len + (hash(i + 3) - .5) * q * .3); m.scale.setScalar(.3 + q * 1.6); m.material.opacity = .5 * (1 - q) * on; }); }
function flame(s = 1) { const g = new THREE.Group(); const o = new THREE.Mesh(new THREE.ConeGeometry(.08 * s, .28 * s, 10), new THREE.MeshBasicMaterial({ color: 0xff7a1a })); o.position.y = .14 * s; g.add(o); const i_ = new THREE.Mesh(new THREE.ConeGeometry(.045 * s, .16 * s, 10), new THREE.MeshBasicMaterial({ color: 0xffe25a })); i_.position.set(0, .09 * s, .02 * s); g.add(i_); return g; }
function candle(col = 0xf4a8c8) { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.06, .06, .2, 14), col), 0, .1, 0)); const f = flame(.55); f.position.y = .2; g.add(f); g.userData.f = f; return g; }
function crown() { const g = new THREE.Group(); const gold = 0xf2c230; const b = mesh(new THREE.CylinderGeometry(.2, .2, .1, 16, 1, true), gold); b.material.metalness = .7; b.material.roughness = .25; b.material.side = THREE.DoubleSide; g.add(b); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, c = mesh(new THREE.ConeGeometry(.045, .12, 6), gold); c.material = b.material; c.position.set(Math.cos(a) * .2, .1, Math.sin(a) * .2); g.add(c); } return g; }
function bulb() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff27a }))); g.add(at(mesh(new THREE.CylinderGeometry(.05, .05, .08, 12), 0x9aa0ac), 0, -.14, 0)); const glow = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: .25 })); g.add(glow); return g; }
function sparkles(sc, n = 10) { return [...Array(n)].map(() => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.05, 0), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.scale.y = 2.2; sc.add(s); return s; }); }
function sparkUpd(sp, c, t, r = .55) { sp.forEach((s, i) => { const q = (t * 1.3 + hash(i)) % 1, a = hash(i + 4) * 6.28; const side = i % 2 ? 1 : -1; s.position.set(c.x + side * r * (.75 + hash(i + 1) * .6), c.y + (hash(i + 2) - .4) * r * 1.6, c.z + Math.sin(a) * r * .4 - .1); s.scale.setScalar(Math.sin(q * Math.PI) * 1.2); s.scale.y *= 2.2; s.rotation.y = t * 3; }); }
function helmet(p, col = 0x4a6a34) { const g = new THREE.Group(); g.position.set(0, .46, -.02); p.userData.head.add(g); g.add(mesh(new THREE.SphereGeometry(.34, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), col)); g.add(at(mesh(new THREE.CylinderGeometry(.37, .37, .03, 16), col), 0, 0, 0)); return g; }
function soldier(col = 0x5a7a3a, hcol = 0x4a6a34) { const p = adult(person({ skin: [SK, 0xc98a64, 0x8a5a3a][Math.floor(Math.random() * 3)], hair: 0x2a1a14, top: col, top2: col, pants: col, shoe: 0x2a2a1a, sole: 0x16121a, sock: col, kind: 'cardigan' })); helmet(p, hcol); return p; }
function whiteFlag() { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.012, .012, .8, 6), 0x8a5a34), 0, .4, 0)); const f = new THREE.Mesh(new THREE.PlaneGeometry(.32, .22, 6, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: .8 })); f.position.set(.16, .68, 0); g.add(f); g.userData.f = f; return g; }
function waveFlag(fg, t) { const p = fg.userData.f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 14 - t * 10) * .03 * (x + .16) * 3); } p.needsUpdate = true; }
function bird() { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: 0x2a2a34, side: THREE.DoubleSide, roughness: .7 }); g.add(new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), m)); g.children[0].scale.set(1, .8, 1.8); for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(.28, .012, .1), m); w.geometry.translate(s * .14, 0, 0); g.add(w); g.userData['w' + s] = w; } return g; }
function birdFlap(b, t) { b.userData['w1'].rotation.z = Math.sin(t * 14) * .7; b.userData['w-1'].rotation.z = -Math.sin(t * 14) * .7; }
const cashT = ctex(128, 64, (g, w, h) => { g.fillStyle = '#7ac86a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a6a3a'; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#2a6a3a'; g.font = '900 30px Nunito'; g.textAlign = 'center'; g.fillText('$', w / 2, 44); });
function cashBrick() { const m = new THREE.Mesh(new THREE.BoxGeometry(.3, .07, .14), [0, 0, 1, 0, 0, 0].map(k => k ? new THREE.MeshStandardMaterial({ map: cashT, roughness: .7 }) : new THREE.MeshStandardMaterial({ color: 0x7ac86a, roughness: .7 }))); m.castShadow = m.receiveShadow = true; return m; }
function briefcase() { const g = new THREE.Group(); g.add(at(mesh(new THREE.BoxGeometry(.6, .08, .4), 0x2a2a30), 0, .04, 0)); const lid = new THREE.Group(); lid.position.set(0, .08, -.2); g.add(lid); lid.add(at(mesh(new THREE.BoxGeometry(.6, .4, .06), 0x2a2a30), 0, .2, -.03)); g.userData.lid = lid;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const c = cashBrick(); c.position.set(-.18 + i * .18, .1, -.08 + j * .17); c.rotation.y = Math.PI / 2; c.scale.set(.55, 1, .9); g.add(c); } return g; }
const perfT = ctex(160, 200, (g, w, h) => { g.fillStyle = '#fff6e8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a040'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#16121a'; g.textAlign = 'center'; g.font = 'italic 900 30px Nunito'; g.fillText('EAU DE', w / 2, 70); g.font = '900 34px Nunito'; g.fillText('HOODIE', w / 2, 112); g.fillStyle = '#c8a040'; g.font = '900 20px Nunito'; g.fillText('No. 365', w / 2, 160); });
function perfume() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .24, .09), new THREE.MeshStandardMaterial({ color: 0xc8a8ff, roughness: .05, metalness: .1, transparent: true, opacity: .8 })); b.position.y = .12; g.add(b); const lab = new THREE.Mesh(new THREE.PlaneGeometry(.13, .16), new THREE.MeshStandardMaterial({ map: perfT, roughness: .5 })); lab.position.set(0, .12, .046); g.add(lab);
  const cap = mesh(new THREE.CylinderGeometry(.05, .05, .07, 12), 0xf2c230); cap.material.metalness = .7; cap.material.roughness = .2; cap.position.y = .275; g.add(cap); return g; }
const signC = (w, h, draw, pw) => card3(w, h, draw, pw);
function countSign() { return signC(.9, .72, (g, w, h, n) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a9a4a'; g.fillRect(0, 0, w, h * .24); g.fillStyle = '#fff'; g.font = `900 ${h * .13}px Nunito`; g.textAlign = 'center'; g.fillText('HOODIE WATCH', w / 2, h * .17);
  g.fillStyle = '#16121a'; g.font = `900 ${h * .1}px Nunito`; g.fillText('DAYS IN THE', w / 2, h * .37); g.fillText('SAME HOODIE', w / 2, h * .48); g.fillStyle = '#16121a'; g.fillRect(w * .2, h * .55, w * .6, h * .38); g.fillStyle = n === 0 ? '#4ae86a' : '#fff'; g.font = `900 ${h * .3}px Nunito`; g.fillText(String(n), w / 2, h * .85);
  g.strokeStyle = '#16121a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); }, 360); }
// --- sets ---
function woodFloor(sc, a = '#d8935a', b = '#cc8850', rep = 3) { const fl = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 173) % w, i * 64, 3, 64); g.fillRect((i * 291 + 200) % w, i * 64, 3, 64); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(rep, rep);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: fl, roughness: .45 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f); }
function checkFloor(sc, a = '#f4f4f0', b = '#1c1c24', n = 28) { const fl = ctex(512, 512, (g, w, h) => { const s = w / 8; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? a : b; g.fillRect(x * s, y * s, s, s); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(n / 8, n / 8);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: fl, roughness: .3 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f); }
const skyT = ctex(256, 200, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4aa8ff'); gr.addColorStop(1, '#bfe6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (const [x, y, r] of [[60, 60, 22], [84, 52, 28], [110, 62, 20], [190, 120, 18], [210, 112, 24], [230, 122, 16]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#7ab85a'; g.fillRect(0, h - 30, w, 30); g.fillStyle = '#5a9a4a'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(i * 36 + 10, h - 30, 24, Math.PI, 0); g.fill(); } });
function windowOn(sc, x, y, z, w = 1.3, h = 1.1, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; sc.add(g); g.add(mesh(new THREE.BoxGeometry(w + .14, h + .14, .08), 0xf8f6f0)); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: skyT })), 0, 0, .045)); g.add(at(mesh(new THREE.BoxGeometry(.05, h, .04), 0xf8f6f0), 0, 0, .06)); g.add(at(mesh(new THREE.BoxGeometry(w, .05, .04), 0xf8f6f0), 0, 0, .06)); g.add(at(mesh(new THREE.BoxGeometry(w + .3, .06, .2), 0xf8f6f0), 0, -h / 2 - .08, .08)); return g; }
function poster(sc, x, y, z, draw, w = .6, h = .8, ry = 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: ctex(150, 200, draw), roughness: .6 })); p.position.set(x, y, z); p.rotation.y = ry; sc.add(p); return p; }
function bedroom() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x7ac0ec); lights(sc, { ground: 0xd8a070, pos: [2.2, 5.5, 4.5] });
  woodFloor(sc); const WALL = 0x6ab4ea; sc.add(at(mesh(new THREE.BoxGeometry(14, 4, .2), WALL), 0, 2, -2.6)); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0x7cc0f0), -3.3, 2, 0)); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0x7cc0f0), 3.6, 2, 0));
  sc.add(at(mesh(new THREE.BoxGeometry(14, .16, .06), 0xf8f6f0), 0, .08, -2.48)); sc.add(at(mesh(new THREE.BoxGeometry(14, .1, .06), 0xf8f6f0), 0, 3.0, -2.48));
  windowOn(sc, 1.6, 1.85, -2.5);
  // bed against the back-left corner
  const bed = new THREE.Group(); bed.position.set(-2.1, 0, -1.55); sc.add(bed); bed.add(at(mesh(new THREE.BoxGeometry(1.3, .35, 2.0), 0x9a6238), 0, .2, 0)); bed.add(at(mesh(new THREE.BoxGeometry(1.22, .18, 1.92), 0xf8f6f0), 0, .45, 0)); bed.add(at(mesh(lowpoly(new THREE.BoxGeometry(1.26, .1, 1.3, 4, 1, 4), .04, 3), 0xe8423a), 0, .57, .32));
  bed.add(at(mesh(lowpoly(new THREE.BoxGeometry(.8, .16, .4, 3, 1, 2), .05, 4), 0xffffff), 0, .62, -.72)); bed.add(at(mesh(new THREE.BoxGeometry(1.3, .9, .1), 0x8a5230), 0, .45, -1.0));
  // desk + lamp + monitor on the right
  const desk = new THREE.Group(); desk.position.set(2.5, 0, -2.1); sc.add(desk); desk.add(at(mesh(new THREE.BoxGeometry(1.4, .06, .7), 0xf8f6f0), 0, .76, 0)); for (const s of [-1, 1]) desk.add(at(mesh(new THREE.BoxGeometry(.06, .76, .66), 0xe8e4dc), s * .67, .38, 0));
  desk.add(at(mesh(new THREE.BoxGeometry(.6, .36, .04), 0x1c1c24), -.15, 1.12, -.15)); desk.add(at(new THREE.Mesh(new THREE.PlaneGeometry(.55, .31), new THREE.MeshBasicMaterial({ color: 0x5ac8ff })), -.15, 1.12, -.128)); desk.add(at(mesh(new THREE.BoxGeometry(.05, .14, .05), 0x1c1c24), -.15, .86, -.15));
  desk.add(at(mesh(new THREE.CylinderGeometry(.08, .1, .04, 12), 0xf2b630), .45, .8, 0)); desk.add(at(mesh(new THREE.CylinderGeometry(.015, .015, .35, 6), 0xf2b630), .45, .98, 0)); desk.add(at(mesh(new THREE.ConeGeometry(.12, .14, 14, 1, true), 0xf2b630), .45, 1.18, .02));
  // posters, rug, clothes pile, shelf with trophies
  poster(sc, -.45, 2.0, -2.49, (g, w, h) => { g.fillStyle = '#16121a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(90, 20); g.lineTo(40, 110); g.lineTo(78, 110); g.lineTo(56, 180); g.lineTo(118, 86); g.lineTo(80, 86); g.closePath(); g.fill(); });
  poster(sc, .45, 2.1, -2.49, (g, w, h) => { g.fillStyle = '#e8423a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(75, 80, 44, 0, 7); g.fill(); g.fillStyle = '#e8423a'; g.beginPath(); g.arc(75, 80, 24, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 30px Nunito'; g.textAlign = 'center'; g.fillText('GAME', 75, 160); g.fillText('ON', 75, 190); }, .5, .66);
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshStandardMaterial({ color: 0xf2b630, roughness: .9 })); rug.rotation.x = -Math.PI / 2; rug.position.set(.2, .006, -.2); rug.receiveShadow = true; sc.add(rug); const rug2 = new THREE.Mesh(new THREE.RingGeometry(.9, 1.0, 40), new THREE.MeshStandardMaterial({ color: 0xe8423a, roughness: .9 })); rug2.rotation.x = -Math.PI / 2; rug2.position.set(.2, .008, -.2); sc.add(rug2);
  for (let i = 0; i < 7; i++) sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.18 + hash(i) * .1, 1), .2, i), [0xe8e4dc, 0x3a6ad8, 0x2a2a34, 0xe8423a, 0x8a8a94][i % 5]), -2.6 + (hash(i + 3) - .5) * .5, .1, .3 + (hash(i + 5) - .5) * .5));
  sc.add(at(mesh(new THREE.BoxGeometry(1.0, .05, .3), 0xf8f6f0), -1.0, 2.6, -2.44)); for (let i = 0; i < 3; i++) { const tr = mesh(new THREE.CylinderGeometry(.04, .06, .16, 10), 0xf2c230); tr.material.metalness = .7; tr.material.roughness = .25; tr.position.set(-1.35 + i * .35, 2.7, -2.42); sc.add(tr); }
  const sign = countSign(); sign.position.set(-.05, 2.45, -2.48); sign.visible = false; sc.add(sign); return { sc, sign, bed }; }
function washerM() { const g = new THREE.Group(); const body = mesh(new THREE.BoxGeometry(.72, .88, .66), 0xf8f8fa); body.position.y = .44; body.material.roughness = .3; g.add(body); g.add(at(mesh(new THREE.BoxGeometry(.72, .14, .1), 0xe0e4ea), 0, .84, -.28));
  const ring = mesh(new THREE.TorusGeometry(.22, .04, 10, 28), 0xb8c0cc); ring.material.metalness = .6; ring.material.roughness = .25; ring.position.set(0, .44, .335); g.add(ring); const drum = new THREE.Mesh(new THREE.CircleGeometry(.2, 28), new THREE.MeshStandardMaterial({ color: 0x2a3440, roughness: .4 })); drum.position.set(0, .44, .332); g.add(drum);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(.2, 28), new THREE.MeshStandardMaterial({ color: 0x9ad8ff, roughness: .05, transparent: true, opacity: .35 })); glass.position.set(0, .44, .345); g.add(glass); for (let i = 0; i < 3; i++) g.add(at(mesh(new THREE.CylinderGeometry(.03, .03, .03, 10), [0xe8423a, 0x2a2a34, 0x2a2a34][i]), -.2 + i * .12, .84, -.22)); g.children.slice(-3).forEach(k => k.rotation.x = Math.PI / 2);
  g.userData.drum = drum; return g; }
function laundry() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0xbfeae4); lights(sc, { ground: 0xc8d8d8, pos: [2.5, 5.5, 4] });
  checkFloor(sc); const tile = ctex(256, 256, (g, w, h) => { g.fillStyle = '#f4fbfa'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8e0dc'; g.lineWidth = 4; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32); g.stroke(); } }); tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(6, 2);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(14, 4, .2), [0, 0, 0, 0, 1, 0].map(k => k ? new THREE.MeshStandardMaterial({ map: tile, roughness: .4 }) : new THREE.MeshStandardMaterial({ color: 0xf4fbfa }))); wall.position.set(0, 2, -2.6); wall.receiveShadow = true; sc.add(wall);
  sc.add(at(mesh(new THREE.BoxGeometry(14, .25, .06), 0x3ab8a8), 0, 1.3, -2.48)); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0x8ad8cc), -3.3, 2, 0));
  const washer = washerM(); washer.position.set(-.45, 0, -2.15); sc.add(washer); const dryer = washerM(); dryer.position.set(.35, 0, -2.15); sc.add(dryer); dryer.userData.drum.material = new THREE.MeshStandardMaterial({ color: 0x40362a });
  sc.add(at(mesh(new THREE.BoxGeometry(1.8, .05, .35), 0xd8b080), 0, 1.75, -2.35)); [[-.75, 0xf2b630, .3], [-.5, 0x3a8ad8, .26], [-.28, 0xe8423a, .22], [.05, 0x3ab86a, .3], [.35, 0x8a5ac8, .24], [.6, 0xffffff, .2]].forEach(([x, c, h]) => { const b = mesh(new THREE.BoxGeometry(.18, h, .14), c); b.position.set(x, 1.78 + h / 2, -2.35); sc.add(b); b.add(at(mesh(new THREE.CylinderGeometry(.03, .03, .05, 8), 0xf4f4f0), .03, h / 2 + .02, 0)); });
  const bask = mesh(new THREE.CylinderGeometry(.3, .25, .4, 14, 1, true), 0x5ab8e8); bask.material.side = THREE.DoubleSide; bask.position.set(1.4, .2, -1.6); sc.add(bask); sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.25, 1), .2, 9), 0xf4f4f0), 1.4, .38, -1.6));
  windowOn(sc, 1.9, 2.0, -2.5, .9, .8); poster(sc, -1.8, 2.1, -2.49, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#3ab8a8'; g.fillRect(0, 0, w, 50); g.fillStyle = '#fff'; g.font = '900 28px Nunito'; g.textAlign = 'center'; g.fillText('WASH', w / 2, 36); g.fillStyle = '#16121a'; g.font = '900 20px Nunito'; ['1. CLOTHES IN', '2. SOAP', '3. GO'].forEach((s, i) => g.fillText(s, w / 2, 90 + i * 34)); });
  const sign = countSign(); sign.position.set(-1.0, 2.45, -2.48); sc.add(sign); return { sc, washer, dryer, sign }; }
function dining() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0xf4d8a8); lights(sc, { ground: 0xb87a4a, key: 0xffe2b8, keyI: 2.8, pos: [2, 5, 3.5] }); woodFloor(sc, '#a8683a', '#9a5e34');
  sc.add(at(mesh(new THREE.BoxGeometry(14, 4, .2), 0x8a2a3a), 0, 2, -2.6)); sc.add(at(mesh(new THREE.BoxGeometry(14, 1.0, .22), 0x6a1a2a), 0, .5, -2.55)); sc.add(at(mesh(new THREE.BoxGeometry(14, .08, .25), 0xf2c230), 0, 1.0, -2.5));
  for (const x of [-1.6, 1.6]) { const fr = mesh(new THREE.BoxGeometry(.8, 1.0, .06), 0xf2c230); fr.material.metalness = .6; fr.material.roughness = .3; fr.position.set(x, 2.1, -2.48); sc.add(fr); sc.add(at(new THREE.Mesh(new THREE.PlaneGeometry(.66, .86), new THREE.MeshBasicMaterial({ map: skyT })), x, 2.1, -2.44)); }
  const ch = new THREE.Group(); ch.position.set(0, 3.0, -.6); sc.add(ch); ch.add(at(mesh(new THREE.CylinderGeometry(.01, .01, .6, 6), 0xf2c230), 0, .3, 0)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; ch.add(at(new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff2c0 })), Math.cos(a) * .35, 0, Math.sin(a) * .35)); } ch.add(at(mesh(new THREE.TorusGeometry(.35, .02, 6, 24), 0xf2c230), 0, 0, 0)); ch.children.at(-1).rotation.x = Math.PI / 2;
  const tbl = new THREE.Group(); tbl.position.set(0, 0, -.6); sc.add(tbl); tbl.add(at(mesh(new THREE.BoxGeometry(2.2, .08, 1.1), 0xffffff), 0, .78, 0)); tbl.add(at(mesh(new THREE.BoxGeometry(2.24, .3, 1.14), 0xf4f4f0), 0, .64, 0)); for (const [x, z] of [[-1, -.45], [1, -.45], [-1, .45], [1, .45]]) tbl.add(at(mesh(new THREE.BoxGeometry(.08, .72, .08), 0x6a3a1a), x, .36, z));
  const plate = mesh(new THREE.CylinderGeometry(.22, .18, .03, 24), 0xf2c230); plate.material.metalness = .7; plate.material.roughness = .25; plate.position.set(0, .835, .2); sc.add(plate); const steak = mesh(lowpoly(new THREE.IcosahedronGeometry(.11, 1), .3, 5), 0x8a3a1a); steak.scale.set(1.3, .4, 1); steak.position.set(0, .87, .2); sc.add(steak);
  for (const x of [-.7, .7]) { const c = candle(0xfff2e0); c.position.set(x, .82, -.2); c.scale.setScalar(1.2); sc.add(c); }
  const pile = new THREE.Group(); pile.position.set(.75, .82, .05); sc.add(pile); for (let i = 0; i < 18; i++) { const c = cashBrick(); c.position.set((i % 3 - 1) * .1, Math.floor(i / 6) * .07, (Math.floor(i / 3) % 2) * .15 - .07); c.rotation.y = Math.PI / 2 + (hash(i) - .5) * .3; pile.add(c); }
  const chair = new THREE.Group(); chair.position.set(0, 0, .55); sc.add(chair); chair.add(at(mesh(new THREE.BoxGeometry(.55, .06, .5), 0x8a2a3a), 0, .45, 0)); chair.add(at(mesh(new THREE.BoxGeometry(.55, .9, .06), 0x6a1a2a), 0, .9, .25)); return { sc }; }
function field() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x7ac4ff); sc.fog = new THREE.Fog(0xbfe4ff, 14, 40); lights(sc, { sky: 0xdff0ff, ground: 0x7ab85a, hemi: 1.4, keyI: 2.8, pos: [4, 7, 5], size: 9 });
  const gr = mesh(new THREE.BoxGeometry(60, .2, 60), 0x6cc85a); gr.position.y = -.1; sc.add(gr); for (let i = 0; i < 9; i++) { const h = mesh(lowpoly(new THREE.IcosahedronGeometry(4 + hash(i) * 3, 2), .5, i), [0x5ab84a, 0x4aa84a, 0x6cc85a][i % 3]); h.position.set(-22 + i * 6, -1.8, -18 - hash(i + 2) * 6); h.scale.y = .5; sc.add(h); }
  for (let i = 0; i < 26; i++) { const sb = mesh(lowpoly(new THREE.CapsuleGeometry(.16, .32, 4, 10), .2, i), 0xc8a878); sb.rotation.z = Math.PI / 2; sb.position.set(-3.2 + (i % 13) * .5, .16 + Math.floor(i / 13) * .3, -3.2); sc.add(sb); }
  for (const [x, z] of [[-5, -6], [5.5, -5], [-7, -3]]) { sc.add(at(mesh(new THREE.CylinderGeometry(.12, .16, 1.4, 8), 0x7a4a2a), x, .7, z)); sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.9, 1), .3, x), 0x3a9a3a), x, 1.9, z)); }
  const tent = mesh(new THREE.ConeGeometry(1.2, 1.4, 4), 0x6a7a4a); tent.position.set(-3.5, .7, -4.5); tent.rotation.y = Math.PI / 4; sc.add(tent); return { sc }; }

// ===================== SHOTS =====================
const COUNT = { n: 365 };   // in-world day counter on the HOODIE WATCH sign
// 0 "You've worn the same fucking hoodie for 365 days straight." - push in on him: crusty hoodie, flies, stink; the sign rolls to 365
shot(0, 4.82, () => { const S = bedroom(), h = hero(), fl = flies(S.sc, 9), pf = puffs(S.sc, 16); S.sc.add(h); h.position.set(.15, 0, -.7); S.sign.visible = true; const T0 = L(2.15, 0), T1 = L(3.57, 0);
  return t => { const n = Math.round(lerp(300, 365, ss(T0, T1, t))); if (S.sign.userData.n !== n) { S.sign.userData.draw(n); S.sign.userData.n = n; } const st = t > T1 ? pop(t - T1) : 1; S.sign.scale.setScalar(t > T1 ? .8 + .2 * st : 1);
    h.setFace('tired'); pose(h, { armL: [0, 0, .2], armR: [0, 0, -.2], headTilt: .1 }); const c = HP(h); fliesUpd(fl, V(c.x, c.y - .4, c.z), t, .55, .7); puffsUpd(pf, V(h.position.x, .9, h.position.z + .1), t, 1.4, .3, .35);
    const k = ss(0, 4.8, t); camAt(lerp(.6, .3, k), lerp(1.7, 1.6, k), lerp(3.6, 2.2, k), .1, lerp(1.45, 1.4, k), -.8, 44, t); }; });
// 1 "It's so crusty it stands up by itself." - he pulls it off, it stays standing on the rug; BOING
shot(4.82, 7.85, () => { const S = bedroom(), h = crusty(person(SHIRT)), hd = hoodieOnly(), fl = flies(S.sc, 6), pf = puffs(S.sc, 12); S.sc.add(h, hd); h.userData.torso.children.filter(m => m.geometry && m.geometry.type === 'SphereGeometry').forEach(m => m.visible = false); h.position.set(-.55, 0, -.5); h.rotation.y = .5; hd.position.set(.5, -.6, -.6); hd.rotation.y = -.25;
  const TC = L(5.33, 4.82), TS = L(6.07, 4.82), TB = L(6.52, 4.82);
  return t => { const up = ss(TS, TS + .35, t), b = t > TB ? Math.exp(-(t - TB) * 5) * Math.sin((t - TB) * 30) * .12 : 0; hd.scale.set(1 - b * .5, lerp(.25, 1, up) + b, 1 - b * .5); hd.rotation.z = (1 - up) * .2; stiff(hd, up);
    h.setFace(t < TC ? 'tired' : t < TS ? 'worried' : 'shock'); pose(h, { armL: t > TS ? [-.4, 0, .4] : [0, 0, .12], armR: t > TS ? [-.4, 0, -.4] : [0, 0, -.12], lean: t > TS ? -.12 : 0 });
    fliesUpd(fl, V(.5, .9, -.55), t, .45, .6); puffsUpd(pf, V(.5, .7, -.55), t, 1.2, .25, .35); camAt(.1, 1.35, 2.7, 0, 1.0, -.55, 44, t); }; });
// 2 "Flies don't land on it. They fucking pay rent." - macro on the hoodie: flies circling, a tiny ROOM FOR RENT sign... RENTED
shot(7.85, 11.41, () => { const S = bedroom(), hd = hoodieOnly(), fl = flies(S.sc, 14); S.sc.add(hd); hd.position.set(0, -.6, -.6);
  const tag = card3(.2, .13, (g, w, h, s) => { g.fillStyle = s ? '#2a9a4a' : '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#16121a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = s ? '#fff' : '#e8423a'; g.textAlign = 'center'; g.font = `900 ${h * .3}px Nunito`; if (s) g.fillText('RENTED', w / 2, h * .62); else { g.fillText('ROOM FOR', w / 2, h * .45); g.fillText('RENT', w / 2, h * .8); } }, 200);
  tag.position.set(.02, .36, .25); hd.userData.torso.add(tag); const TP = L(10.15, 7.85), cash = [...Array(6)].map(() => { const b = bill(.45); S.sc.add(b); return b; });
  return t => { stiff(hd, 1); if (tag.userData.s !== (t > TP)) { tag.userData.s = t > TP; tag.userData.draw(t > TP ? 1 : 0); } fliesUpd(fl, V(0, .55, -.45), t, .32, .45);
    cash.forEach((b, i) => { const q = t - TP - i * .08; b.visible = q > 0; b.position.set(fl[i].position.x, fl[i].position.y - .03, fl[i].position.z); b.rotation.set(-.3, t * 2 + i, .2); });
    const k = ss(0, 3.5, t); camAt(lerp(.5, .15, k), lerp(.75, .7, k), lerp(1.4, 1.0, k), 0, .62, -.5, 40, t, .004); }; });
// 3 "Your mom tries to wash it and the washing machine throws the fuck up." - she pinches her nose, stuffs it in, the machine shakes and pukes
shot(11.41, 15.91, () => { const S = laundry(), m = adult(person(MOMH)), hd = hoodieOnly(), pf = puffs(S.sc, 10), gunk = [...Array(40)].map((_, i) => { const g = mesh(new THREE.SphereGeometry(.05 + hash(i) * .05, 10, 8), i % 3 ? 0x8ac83a : 0x6a9a2a); g.material.roughness = .15; S.sc.add(g); return g; }); S.sc.add(m, hd); hd.scale.setScalar(.75);
  const TW = L(12.26, 11.41), TIN = L(12.9, 11.41), TM = L(13.2, 11.41), TP = L(14.62, 11.41); S.sign.userData.draw(366);
  return t => { const k = clamp(t / .9); m.position.set(lerp(-2.0, -1.12, k), 0, -1.6); m.rotation.y = Math.PI / 2 + .35; m.setFace(t < TP ? 'cringe' : 'shock');
    pose(m, { walk: k < 1 ? t * 6 : 0, armL: [-1.5, 0, .1], elbowL: -.2, armR: t < TP ? [-2.4, 0, .5] : [-.3, 0, -1.2], elbowR: t < TP ? -2.2 : -.3, lean: t < TP ? -.15 : -.3 });
    const hp = handPos(m, 0), door = V(-.45, .44, -1.8); m.updateMatrixWorld(true); const ink = ss(TW, TIN, t); hd.visible = t < TIN + .05; hd.position.copy(hp).lerp(door, ink).add(V(0, -.95 * .75 * (1 - ink) - .3 * ink, 0)); hd.rotation.set(0, 0, ink * 1.4); stiff(hd, 1); hd.scale.setScalar(.75 * (1 - ink * .8));
    puffsUpd(pf, V(hd.position.x, hd.position.y + .5, hd.position.z), t, .8, .2, .35);
    const sh = t > TM ? Math.min(1, (t - TM) * 1.2) * .035 : 0; S.washer.position.x = -.45 + Math.sin(t * 60) * sh; S.washer.rotation.z = Math.sin(t * 47) * sh * 1.5; S.washer.position.y = Math.abs(Math.sin(t * 30)) * sh * 1.5;
    gunk.forEach((g, i) => { const q = t - TP - hash(i) * .25; g.visible = q > 0; if (q > 0) { const a = (hash(i + 2) - .5) * 1.2, sp = 1.8 + hash(i + 4) * 1.4; g.position.set(-.45 + Math.sin(a) * q * sp * .6, Math.max(.03, .44 + q * (1 + hash(i + 7) * 1.5) - q * q * 4), -1.75 + q * sp); } });
    camAt(.7, 1.5, 1.9, -.75, 1.0, -1.7, 50, t, t > TP ? .03 : .01); }; });
// 4 "So you, being a funkin' genius," - close-up: smug, taps his temple, a lightbulb pops on
shot(15.91, 18.93, () => { const S = bedroom(), h = hero(), lb = bulb(), fl = flies(S.sc, 5); S.sc.add(h, lb); h.position.set(0, 0, -.5); const TT = L(17.1, 15.91);
  return t => { h.setFace(t < TT ? 'calm' : 'smug'); pose(h, { armR: t > TT - .2 ? [-2.5, 0, -.35] : [0, 0, -.12], elbowR: t > TT - .2 ? -1.9 + Math.sin(t * 18) * .1 * (t < TT + .6) : -.22 }); const c = HP(h); lb.visible = t > TT; lb.position.set(c.x, c.y + .62, c.z); lb.scale.setScalar(t > TT ? pop(t - TT) : 0); fliesUpd(fl, V(c.x, c.y - .5, c.z), t, .5, .4);
    const k = ss(0, 3, t); camAt(lerp(.35, .2, k), 1.6, lerp(2.2, 1.8, k), 0, 1.5, -.5, 42, t); }; });
// 5 "spray it with fifty cans of body spray." - a pyramid of cans, both hands blasting
shot(18.93, 21.96, () => { const S = bedroom(), h = crusty(person(SHIRT)), hd = hoodieOnly(), cans = [sprayCan(0x16121a, 0xe8423a), sprayCan(0x16121a, 0x3a8ad8)], ms = [mist(S.sc, 24), mist(S.sc, 24, 0xd8f0ff)]; S.sc.add(h, hd, ...cans); h.userData.torso.children.filter(m => m.geometry && m.geometry.type === 'SphereGeometry').forEach(m => m.visible = false);
  h.position.set(-.7, 0, -.3); h.rotation.y = 1.3; hd.position.set(.55, -.6, -.45); hd.rotation.y = -1.0; const pyr = new THREE.Group(); pyr.position.set(1.2, 0, .4); S.sc.add(pyr); let n = 0; for (let r = 0; r < 5; r++) for (let i = 0; i < 5 - r; i++) { const c = sprayCan([0x16121a, 0x2a2a34, 0xe8e4dc][n % 3], [0xe8423a, 0x3a8ad8, 0xf2b630, 0x3ab86a][n % 4]); c.position.set((i - (4 - r) / 2) * .1, .1 + r * .205, 0); pyr.add(c); n++; }
  const TS = L(19.47, 18.93);
  return t => { stiff(hd, 1); h.setFace(t < TS ? 'smug' : 'mad'); pose(h, { armL: [-1.45, 0, .1], armR: [-1.45, 0, -.1], elbowL: -.2, elbowR: -.2, lean: .1 }); h.userData.body.position.y = Math.sin(t * 20) * .01;
    cans.forEach((c, i) => { const p = handPos(h, i); c.position.copy(p).add(V(0, .05, 0)); c.rotation.set(0, h.rotation.y, -1.2); }); const dir = V(Math.sin(h.rotation.y), 0, Math.cos(h.rotation.y)).normalize();
    ms.forEach((m, i) => mistUpd(m, cans[i].position.clone().add(dir.clone().multiplyScalar(.1)).add(V(0, .08, 0)), V(dir.x * 1.2, -.05, dir.z * 1.2), t + i * .3, t > TS ? 1 : 0, 1.1));
    camAt(-.1, 1.45, 3.1, -.05, .95, -.3, 48, t); }; });
// 6 "NOW IT SMELLS LIKE A FUCKING CANDLE STORE ON FIRE!" - pink smell cloud, candles at his feet, a wall of flame erupts behind
shot(21.96, 25.71, () => { const S = bedroom(), h = hero(), pf = puffs(S.sc, 30, 0xff8ad0, .5), cs = [...Array(8)].map((_, i) => { const c = candle([0xf4a8c8, 0xc8a8f4, 0xfff2b0, 0xa8e8c8][i % 4]); S.sc.add(c); return c; }), fw = [...Array(22)].map(() => { const f = flame(2.6); S.sc.add(f); return f; }); S.sc.add(h); h.position.set(0, 0, -.4);
  cs.forEach((c, i) => { const a = -1.2 + i / 7 * 2.4; c.position.set(Math.sin(a) * .9, 0, -.4 + Math.cos(a) * .7); }); const TF = L(24.4, 21.96);
  return t => { h.setFace('scream'); pose(h, { armL: [-.5, 0, 1.3], armR: [-.5, 0, -1.3], elbowL: -.6, elbowR: -.6, snap: true }); puffsUpd(pf, V(0, .3, -.6), t, 1.2, 1.2, .45, .45);
    cs.forEach((c, i) => { const f = c.userData.f; f.scale.set(1, 1 + Math.sin(t * 20 + i) * .2, 1); });
    fw.forEach((f, i) => { const q = clamp((t - TF) * 3), x = -2.6 + i / 21 * 5.2; f.visible = q > 0; f.position.set(x, 0, -1.6 - hash(i) * .5); f.scale.set(q * (1 + hash(i) * .5), q * (1 + hash(i + 1) * 1.3 + Math.sin(t * 18 + i) * .25), q); });
    const sh = t > TF ? .05 * Math.exp(-(t - TF) * 2) : 0; camAt(.25 + noise1(t * 40) * sh, 1.5 + noise1(t * 37) * sh, 2.4, 0, 1.2, -.4, 46, t); }; });
// 7 "A girl walks by and passes the fuck out." - she walks into the cloud... and drops flat
shot(25.71, 28.82, () => { const S = street(), h = hero(), g = npc('co1'), pf = puffs(S.sc, 18, 0xff8ad0, .4), fl = flies(S.sc, 6); S.sc.add(h, g); h.position.set(.55, 0, -.7); h.rotation.y = .2; const TO = L(27.58, 25.71), TW = L(26.14, 25.71);
  return t => { h.setFace('calm'); pose(h, {}); puffsUpd(pf, V(.55, .8, -.7), t, 1.4, .6, .4); fliesUpd(fl, V(.55, 1.0, -.6), t, .5, .5);
    const k = clamp(t / (TO - .25)); if (t < TO) { g.position.set(lerp(-1.8, -.2, k), 0, .3); g.rotation.set(0, Math.PI / 2, 0); g.setFace(t < TW + .4 ? 'calm' : 'cringe'); pose(g, { walk: k < 1 ? t * 6 : 0 }); }
    else { const q = ss(0, .35, t - TO); g.rotation.order = 'YXZ'; g.rotation.set(-q * Math.PI / 2, lerp(Math.PI / 2, .25, ss(0, .12, t - TO)), 0); g.position.set(-.2, q * .2, .3 - q * .2); g.setFace('ko'); pose(g, { armL: [-2.8, 0, .4], armR: [-2.8, 0, -.4], snap: true }); }
    const pn = ss(TO, TO + .5, t); camAt(lerp(.7, .3, pn), lerp(1.5, 2.2, pn), lerp(4.1, 3.4, pn), lerp(-.1, -.15, pn), lerp(.85, .4, pn), lerp(-.1, -.3, pn), 54, t, t > TO ? .025 : .01); }; });
// 8 "A perfume company buys the smell for ten million dollars." - the boss slides over a briefcase of cash; EAU DE HOODIE on the desk
shot(28.82, 33.04, () => { const S = office(), b = dressBoss(person(BOSS)), h = hero(), bc = briefcase(), pf = perfume(); S.sc.add(b, h, bc, pf); bossSit(S, b); S.plate.userData.draw(1); h.position.set(.05, 0, .35); h.rotation.y = Math.PI; pf.position.set(-.35, .78, -.55); pf.scale.setScalar(1.3);
  const TB = L(29.89, 28.82), TO = L(31.03, 28.82);
  return t => { b.setFace(t < TB ? 'smug' : 'happy'); pose(b, { armR: t > TB ? [-1.2, 0, -.1] : [0, 0, -.12], armL: t > TB ? [-1.2, 0, .1] : [0, 0, .12] }); sitP(b); h.setFace(t < TO ? 'calm' : 'happy'); pose(h, {});
    const k = ss(TB, TB + .6, t); bc.position.set(0, .78, lerp(-1.0, -.55, k)); bc.userData.lid.rotation.x = -ss(TO - .3, TO + .2, t) * 1.7; pf.rotation.y = t * .6;
    const z = ss(0, 4, t); camAt(lerp(2.2, 1.9, z), lerp(1.75, 1.65, z), lerp(1.3, 1.0, z), -.1, 1.0, -.8, 46, t); }; });
// 9 "You're rich by dinner." - crown on, gold plate, cash stacks, sparkles
shot(33.04, 35.02, () => { const S = dining(), h = hero(), cr = crown(), sp = sparkles(S.sc, 12); S.sc.add(h); h.position.set(0, SEAT + .02, .5); h.rotation.y = Math.PI; h.rotation.y = 0; h.position.z = .45; h.userData.head.add(cr); cr.position.set(0, .58, -.02);
  h.rotation.y = 0; h.position.set(0, .08, .1);
  return t => { h.setFace('smug'); pose(h, { armL: [-1.2, 0, .3], armR: [-1.2, 0, -.3], elbowL: -.8, elbowR: -.8 }); sitP(h); h.position.set(0, .1, -.15); h.rotation.y = 0; sparkUpd(sp, HP(h), t, .6);
    camAt(.35, 1.55, 2.2 - t * .1, 0, 1.3, -.3, 44, t); }; });
// 10 "Wait. FUCK." - smash zoom into his face: smug -> pure panic
shot(35.02, 36.72, () => { const S = dining(), h = hero(), cr = crown(); S.sc.add(h); h.userData.head.add(cr); cr.position.set(0, .58, -.02); const TF = L(36.0, 35.02);
  return t => { h.setFace(t < TF ? 'calm' : 'scream'); pose(h, { armL: [-1.2, 0, .3], armR: [-1.2, 0, -.3], elbowL: -.8, elbowR: -.8, snap: true }); sitP(h); h.position.set(0, .1, -.15); h.rotation.y = 0; const c = HP(h);
    const z = t < TF ? ss(0, .25, t) * .3 : .3 + ss(TF, TF + .12, t) * .55; camAt(c.x, c.y + .02, c.z + lerp(1.6, .55, z), c.x, c.y - .03, c.z, 40, t, t > TF ? .03 : .008); }; });
// 11 "They sell it to every single fucking guy in America." - a whole street of guys spraying themselves, green fog rolls in
shot(36.72, 40.54, () => { const S = street(), guys = [...Array(9)].map((_, i) => npc(['dude', 'co2', 'co3', 'mailman', 'pizza', 'janitor'][i % 6])), cans = guys.map((_, i) => sprayCan(0x16121a, [0xe8423a, 0x3a8ad8, 0xf2b630][i % 3])), ms = guys.map(() => mist(S.sc, 8, 0xc8f0a0)); S.sc.add(...guys, ...cans);
  guys.forEach((p, i) => { p.position.set(-3.2 + (i % 5) * 1.6 + (i > 4 ? .8 : 0), 0, i > 4 ? -1.2 : .4); p.rotation.y = (hash(i) - .5) * .6; }); S.sc.fog = new THREE.Fog(0x9ad86a, 6, 40); const TA = L(39.32, 36.72);
  return t => { const k = ss(0, 3.6, t); S.sc.fog.near = lerp(14, 1.5, k); S.sc.fog.far = lerp(40, 11, k); S.sc.background = new THREE.Color(0x8fd0ff).lerp(new THREE.Color(0x9ad86a), k * .9);
    guys.forEach((p, i) => { p.setFace(t > 1.2 + hash(i) ? 'smug' : 'calm'); pose(p, { armR: [-2.2, 0, -.5], elbowR: -1.0 }); const hp = handPos(p, 1); cans[i].position.copy(hp).add(V(0, .04, 0)); cans[i].rotation.set(0, 0, 2.4); mistUpd(ms[i], hp.clone().add(V(-.05, .12, 0)), V(-.2, -.4, .1), t + i * .2, 1, .7); });
    camAt(lerp(-.5, .6, k), lerp(1.8, 2.6, k), lerp(5.6, 6.4, k), 0, 1.1, -.4, 48, t); }; });
// 12 "The birds fly south. In June." - looking up past the stink: the whole flock bails (birds drawn as silhouettes on the HUD)
shot(40.54, 43.78, () => { const S = street(), pf = puffs(S.sc, 20, 0x9ad86a, .35); S.sc.fog = new THREE.Fog(0xbfe8a0, 8, 30);
  return t => { puffsUpd(pf, V(0, .2, 0), t, 2.5, 2.5, .35, .3); camAt(0, 1.3, 4.4, 0, 2.6, 0, 54, t, .008); }; });
const BIRDS0 = F(40.54);
function hudBirds(t) { if (t < BIRDS0 || t > F(43.78)) return; const d = t - BIRDS0; og.save(); og.strokeStyle = '#1c1c24'; og.lineCap = 'round'; og.lineJoin = 'round';
  for (let i = 0; i < 34; i++) { const sp = 380 + hash(i) * 260, x = W + 80 + hash(i + 1) * 700 - d * sp, y = H * .1 + hash(i + 2) * H * .45 + Math.sin(d * 3 + i) * 12, s = 22 + hash(i + 3) * 26, f = Math.sin(d * 16 + i * 1.7) * .6;
    if (x < -80 || x > W + 80) continue; og.lineWidth = s * .28; og.beginPath(); og.moveTo(x - s, y - s * f); og.quadraticCurveTo(x - s * .4, y - s * .5 * f - s * .25, x, y); og.quadraticCurveTo(x + s * .4, y - s * .5 * f - s * .25, x + s, y - s * f); og.stroke(); } og.restore(); }
// 13 "The army sprays it once and the enemy surrenders in four seconds." - one psst... white flags everywhere
shot(43.78, 48.61, () => { const S = field(), sol = soldier(), can = sprayCan(0x3a4a2a, 0xe8423a), en = [...Array(6)].map(() => soldier(0x7a7a86, 0x5a5a66)), flags = en.map(() => whiteFlag()), cloud = puffs(S.sc, 40, 0x9ad86a, .5); S.sc.add(sol, can, ...en); flags.forEach((f, i) => { en[i].userData.arms[1].userData.hand.add(f); f.rotation.set(Math.PI, Math.PI / 2, 0); f.position.y = .2; f.scale.setScalar(1.4); });
  sol.position.set(-1.0, 0, .9); sol.rotation.y = Math.PI / 2; en.forEach((p, i) => { p.position.set(.2 + (i % 3) * .65 + Math.floor(i / 3) * .3, 0, -1.3 + Math.floor(i / 3) * 1.2); p.rotation.y = -Math.PI / 2 + .3; }); const TS = L(44.27, 43.78), TU = L(46.11, 43.78);
  return t => { sol.setFace('smug'); pose(sol, { armR: [-1.4, 0, -.1], elbowR: -.2 }); const hp = handPos(sol, 1); can.position.copy(hp).add(V(0, .05, 0)); can.rotation.set(0, 0, -1.4);
    const q = Math.max(0, t - TS); cloud.forEach((m, i) => { const r = Math.min(1, q * .6 + hash(i) * .2); m.visible = q > 0; m.position.set(lerp(hp.x + .2, 1.2, r) + (hash(i + 1) - .5) * r * 1.6, .4 + hash(i + 2) * 1.6 * r + Math.sin(t * 2 + i) * .08, lerp(.8, -.5, r) + (hash(i + 3) - .5) * r * 2.0); m.scale.setScalar(1 + r * 2.2); m.material.opacity = .22 * Math.min(1, q * 3) * (1 - r * .5); });
    en.forEach((p, i) => { const up = t > TU + i * .1; p.setFace(up ? 'cringe' : 'mad'); pose(p, { armR: up ? [-2.9, 0, -.2] : [-1.2, 0, -.1], armL: up ? [-2.9, 0, .2] : [-1.0, 0, .3], elbowR: up ? -.1 : -.8 }); flags[i].visible = up; waveFlag(flags[i], t + i); });
    const k = ss(0, 4.8, t); camAt(lerp(-.3, 0, k), lerp(1.8, 2.1, k), lerp(5.6, 6.2, k), 0, 1.0, -.2, 54, t); }; });
// 14 "You finally wash the hoodie." - in it goes, foam everywhere, the sign flips to 0
shot(48.61, 50.70, () => { const S = laundry(), h = crusty(person(SHIRT)), hd = hoodieOnly(), foam = [...Array(36)].map((_, i) => { const f = new THREE.Mesh(new THREE.SphereGeometry(.07 + hash(i) * .08, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .2 })); f.castShadow = true; S.sc.add(f); return f; }); S.sc.add(h, hd);
  h.userData.torso.children.filter(m => m.geometry && m.geometry.type === 'SphereGeometry').forEach(m => m.visible = false); h.position.set(-.45, 0, -1.05); h.rotation.y = Math.PI; hd.scale.setScalar(.7); const TIN = L(49.3, 48.61); S.sign.userData.draw(368);
  return t => { h.setFace(t < TIN ? 'cringe' : 'happy'); pose(h, { armL: [-1.4, 0, .1], armR: [-1.4, 0, -.1] }); const ink = ss(0, TIN, t), hp = handPos(h, 0), door = V(-.45, .44, -1.8); hd.visible = t < TIN; hd.position.copy(hp).lerp(door, ink).add(V(0, -.65, 0)); stiff(hd, 1);
    if (t > TIN && S.sign.userData.n !== 0) { S.sign.userData.draw(0); S.sign.userData.n = 0; } S.sign.scale.setScalar(t > TIN ? .8 + .2 * pop(t - TIN) : 1); S.washer.position.x = -.45 + (t > TIN ? Math.sin(t * 40) * .008 : 0);
    foam.forEach((f, i) => { const q = t - TIN - hash(i) * .6; f.visible = q > 0; if (q > 0) { const a = hash(i + 2) * 6.28, r = Math.min(.5, q * .5) * (.4 + hash(i + 3)); f.position.set(-.45 + Math.cos(a) * r, .44 + Math.sin(a) * r * .9 + q * .05, -1.78 + q * .25 + hash(i + 4) * .1); f.scale.setScalar(Math.min(1, q * 2)); } });
    camAt(1.9, 1.65, 1.2, -.5, .95, -1.5, 50, t); }; });
// 15 "It's so fucking soft." - fresh bright hoodie, he hugs himself, sparkles
shot(50.70, 53.19, () => { const S = bedroom(), h = person(FRESH), sp = sparkles(S.sc, 16); S.sc.add(h); h.position.set(0, 0, -.5); h.rotation.y = -.15; S.sign.visible = true; S.sign.userData.draw(0);
  return t => { h.setFace('happy'); pose(h, { armL: [-1.2, -.7, .3], armR: [-1.2, .7, -.3], elbowL: -1.4, elbowR: -1.4, headTilt: Math.sin(t * 2.4) * .15 }); h.rotation.y = -.15 + Math.sin(t * 2.4) * .2; sparkUpd(sp, V(0, 1.1, -.5), t, .7);
    const a = t * .25; camAt(Math.sin(a) * .5 + .1, 1.45, 1.9, 0, 1.25, -.5, 44, t); }; });
// 16 "Your mom cries." - happy tears in the laundry room, hands clasped
shot(53.19, 55.03, () => { const S = laundry(), m = adult(person(MOMH)), hd = hoodieOnly(CLEAN, CLEAN2), tears = [...Array(16)].map(() => { const d = mesh(new THREE.SphereGeometry(.025, 8, 6), 0x7ac8ff); d.scale.y = 1.4; S.sc.add(d); return d; }); S.sc.add(m, hd); m.position.set(-.3, 0, -.8); hd.position.set(.75, -.6, -1.3); hd.rotation.y = -.5; S.sign.userData.draw(0);
  return t => { m.setFace('cry'); pose(m, { armL: [-1.3, .5, .4], armR: [-1.3, -.5, -.4], elbowL: -1.3, elbowR: -1.3, headTilt: Math.sin(t * 7) * .06 }); stiff(hd, 1); const c = HP(m);
    tears.forEach((d, i) => { const q = (t * 1.6 + hash(i)) % 1, s = i % 2 ? 1 : -1; d.position.set(c.x + s * (.12 + q * .22), c.y - .02 + q * .1 - q * q * .7, c.z + .05); });
    camAt(.25, 1.62, .95, -.25, 1.55, -.8, 42, t); }; });
// 17 "FUCKING GENIUS!" - fresh hoodie, thumbs up, confetti
shot(55.03, 999, () => { const S = bedroom(), h = person(FRESH), sp = sparkles(S.sc, 10), conf = [...Array(60)].map((_, i) => { const c = new THREE.Mesh(new THREE.PlaneGeometry(.05, .08), new THREE.MeshBasicMaterial({ color: [0xffd23a, 0xe8423a, 0x3a8ad8, 0x3ab86a, 0xff8ad0][i % 5], side: THREE.DoubleSide })); S.sc.add(c); return c; }); S.sc.add(h); h.position.set(0, 0, -.45); S.sign.visible = true; S.sign.userData.draw(0);
  return t => { h.setFace('happy'); pose(h, { armR: [-2.2, 0, -.5], elbowR: -1.2, armL: [0, 0, .6] }); sparkUpd(sp, HP(h), t, .5); conf.forEach((c, i) => { const q = t * (.8 + hash(i) * .4) + hash(i + 1) * .3; c.position.set((hash(i + 2) - .5) * 2.6 + Math.sin(q * 4 + i) * .1, 2.6 - q * 1.6, -.4 + (hash(i + 3) - .5) * 1.6); c.rotation.set(q * 5 + i, q * 3, i); });
    const k = ss(0, 1.2, t); camAt(.2, 1.55, lerp(2.0, 1.55, k), 0, 1.45, -.45, 42, t); }; });

// ===================== RENDER =====================
window.__BLEEPS = [];
const built = new Map();
function calendar(t, t0, t1) { if (t < t0 || t > t1) return; const k = pop(t - t0); og.save(); og.translate(W * .5, H * .24); og.scale(k, k); og.rotate(.04); og.fillStyle = '#fff'; og.strokeStyle = '#16121a'; og.lineWidth = 12; og.beginPath(); og.roundRect(-230, -200, 460, 400, 36); og.fill(); og.stroke();
  og.fillStyle = '#e8423a'; og.beginPath(); og.roundRect(-224, -194, 448, 120, [30, 30, 0, 0]); og.fill(); og.fillStyle = '#fff'; og.font = '900 90px Nunito'; og.textAlign = 'center'; og.fillText('JUNE', 0, -100); og.fillStyle = '#9aa0ac';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { og.fillStyle = r === 1 && c === 3 ? '#e8423a' : '#c8ccd8'; og.beginPath(); og.arc(-180 + c * 60, -20 + r * 56, 16, 0, 7); og.fill(); } og.font = '900 44px Nunito'; og.fillStyle = '#16121a'; og.fillText('☀', 170, -110); og.restore(); }
function bigMoney(t, t0, t1) { if (t < t0 || t > t1) return; const k = pop(t - t0); og.save(); og.translate(W / 2, H * .2); og.rotate(-.05); og.scale(k, k); og.fillStyle = '#e8fbe0'; og.strokeStyle = '#16121a'; og.lineWidth = 12; og.beginPath(); og.roundRect(-440, -110, 880, 200, 30); og.fill(); og.stroke();
  og.fillStyle = '#2a9a4a'; og.font = '900 128px Nunito'; og.textAlign = 'center'; og.fillText('$10,000,000', 0, 40); og.restore(); }
function vignette(k, col = '255,40,40') { if (k <= 0) return; const g = og.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${.55 * k})`); og.fillStyle = g; og.fillRect(0, 0, W, H); }
function renderAt(t) { window.__T = t; let i = SH.findIndex((s, k) => t >= s.a && (k + 1 >= SH.length || t < SH[k + 1].a)); if (i < 0) i = 0; const s = SH[i];
  if (!built.has(i)) { for (const k of [...built.keys()]) if (k < i - 1) built.delete(k); const up = s.build(); built.set(i, { up, sc: window.__sc }); }
  const B = built.get(i); B.up(t - s.a); renderer.render(B.sc, cam); og.filter = 'saturate(1.22) contrast(1.06)'; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none';
  bang(t, F(3.57), '365 DAYS', '#ffd23a', W / 2, H * .2, -.05);
  bang(t, F(6.52), 'BOING!', '#ffffff', W / 2, H * .2, .06);
  bubble(t, F(10.15), F(11.3), 'rent: PAID', W / 2, H * .17, '#3ab86a');
  bang(t, F(14.71), 'BLEGHH!', '#8ac83a', W / 2, H * .22, -.08);
  bang(t, F(19.59), 'x50', '#ffffff', W / 2, H * .2, -.06);
  vignette(t > F(24.4) && t < F(25.71) ? .6 : 0, '255,120,20');
  bang(t, F(27.58), 'THUD', '#ffffff', W / 2, H * .22, .06);
  bigMoney(t, F(31.39), F(32.95));
  vignette(t > F(36.0) && t < F(36.72) ? 1 : 0);
  bang(t, F(39.32), 'AMERICA', '#ffffff', W / 2, H * .2, -.05);
  hudBirds(t); calendar(t, F(42.31), F(43.7));
  bang(t, F(46.87), '4 SECONDS', '#ffffff', W / 2, H * .2, -.05);
  bang(t, F(55.78), 'GENIUS', '#ffd23a', W / 2, H * .2, -.05);
  caption(t); }
window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .9); };
window.renderFrame = i => { renderAt(i / FPS); return out.toDataURL('image/jpeg', .92); };
window.frameCount = NF; window.ready = true;
