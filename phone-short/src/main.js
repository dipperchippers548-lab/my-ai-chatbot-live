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

// ===================== "Your Phone's Been on 1% for Three Days" =====================
const HERO = { ...DALE, skin: SK, pants: 0x2a3a5a, shoe: 0xe8423a };
const BRO = { ...DALE, skin: SK, hair: 0x6a3a1a, top: 0x3ab86a, top2: 0x2a9a5a, pants: 0x2a2a44, shoe: 0x3a8ad8 };
// --- extra faces ---
FACES.ko = ctex(256, 256, g => { g.strokeStyle = '#16121a'; g.lineWidth = 10; g.lineCap = 'round'; for (const x of [88, 168]) { g.beginPath(); g.moveTo(x - 16, 104); g.lineTo(x + 16, 132); g.moveTo(x + 16, 104); g.lineTo(x - 16, 132); g.stroke(); } g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 190, 20, 14, 0, 0, 7); g.fill(); });
FACES.cringe = ctex(256, 256, g => { g.drawImage(FACES.puff.image, 0, 0); });
FACES.dead = ctex(256, 256, g => { g.drawImage(faceTex('tired').image, 0, 0); g.fillStyle = 'rgba(90,60,140,.45)'; g.beginPath(); g.ellipse(88, 140, 26, 10, 0, 0, 7); g.ellipse(168, 140, 26, 10, 0, 0, 7); g.fill(); });
FACES.fried = ctex(256, 256, g => { g.drawImage(faceTex('shock').image, 0, 0); g.fillStyle = 'rgba(30,24,30,.45)'; g.beginPath(); g.arc(60, 150, 30, 0, 7); g.arc(200, 70, 26, 0, 7); g.arc(190, 190, 22, 0, 7); g.fill(); });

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

// ---------- THE PHONE ----------
function drawScreen(g, w, h, pct = 1, hot = 0) { const T = window.__T || 0, lo = pct <= 1;
  const gr = g.createLinearGradient(0, 0, 0, h); if (lo) { gr.addColorStop(0, '#2a0a10'); gr.addColorStop(1, '#5a0a14'); } else { gr.addColorStop(0, '#0a3a1a'); gr.addColorStop(1, '#1ab84a'); } g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (hot > 0) { g.fillStyle = `rgba(255,${120 - hot * 80},20,${hot * .8})`; g.fillRect(0, 0, w, h); }
  const bw = w * .56, bh = h * .2, bx = (w - bw) / 2, by = h * .26; g.strokeStyle = '#fff'; g.lineWidth = w * .035; g.strokeRect(bx, by, bw, bh); g.fillStyle = '#fff'; g.fillRect(bx + bw, by + bh * .3, w * .05, bh * .4);
  const blink = lo && Math.floor(T * 4) % 2; g.fillStyle = lo ? (blink ? '#ff2a3a' : '#7a1018') : '#5aff7a'; g.fillRect(bx + 6, by + 6, (bw - 12) * Math.min(1, lo ? .05 : pct / 100), bh - 12);
  g.fillStyle = lo ? '#ff3a4a' : '#fff'; g.textAlign = 'center'; g.font = `900 ${w * (pct >= 100 ? .3 : .42)}px Nunito`; g.fillText(Math.round(pct) + '%', w / 2, h * .7);
  if (lo) { g.font = `900 ${w * .085}px Nunito`; g.fillStyle = '#ffb0b8'; g.fillText('LOW BATTERY', w / 2, h * .85); } else if (pct >= 1000) { g.font = `900 ${w * .1}px Nunito`; g.fillStyle = '#fff6a0'; g.fillText('OVERCHARGED', w / 2, h * .85); } }
function bigPhone(s = 1) { const g = new THREE.Group(); const b = mesh(new THREE.BoxGeometry(.22, .42, .035), 0x1c1c24); b.material.roughness = .25; b.material.metalness = .3; g.add(b);
  const sc = scrCard(.2, .39, drawScreen, 220); sc.position.z = .0185; g.add(sc); g.add(at(mesh(new THREE.BoxGeometry(.05, .012, .01), 0x0a0a10), 0, .18, .02)); g.userData.scr = sc; g.userData.last = ''; g.scale.setScalar(s);
  g.userData.set = (p, hot = 0) => { const key = Math.round(p) + '|' + Math.floor((window.__T || 0) * 4) + '|' + hot.toFixed(2); if (key !== g.userData.last) { sc.userData.draw(p, hot); g.userData.last = key; } }; return g; }
// battery % over the whole video (final clock)
const PCT = t => t < F(38.6) ? 1 : t < F(40.48) ? Math.round(1 + 999 * ss(F(38.6), F(40.48), t) ** 1.6) : t < F(54.2) ? 1000 : 1;

// ---------- people ----------
const hero = () => person(HERO);
function bro() { const p = person(BRO); p.scale.setScalar(.78); return p; }
function kneel(p, ex = {}) { pose(p, { kneeL: 1.55, kneeR: 1.55, ...ex }); p.userData.body.position.y = -.3; }
function cpr(p, t, rate = 7) { const k = Math.abs(Math.sin(t * rate)); kneel(p, { lean: .85 + k * .14, armL: [-.95 - k * .05, 0, .3], armR: [-.95 - k * .05, 0, -.3], elbowL: 0, elbowR: 0, snap: true }); p.userData.body.position.y = -.36 - k * .04; p.userData.head.rotation.x = -.85; return k; }
function hairOf(p) { return p.userData.head.children.filter(m => m.isMesh && m.geometry.type === 'ConeGeometry' && m.material.color.getHex() === HERO.hair); }
function antenna(p) { const g = new THREE.Group(); g.position.set(0, .55, -.02); p.userData.head.add(g); const rod = mesh(new THREE.CylinderGeometry(.012, .02, 1, 6), 0xd8632a); rod.position.y = .5; g.add(rod); const tip = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 10), basic(0xff3a3a)); tip.position.y = 1.02; g.add(tip); g.userData.tip = tip; return g; }
function waves(sc, n = 4, col = 0x8ff0ff) { return [...Array(n)].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(.2, .015, 6, 32), basic(col, { transparent: true, opacity: .8 })); r.rotation.x = Math.PI / 2; sc.add(r); return r; }); }
function wavesUpd(ws, c, t, sp = 1.4) { ws.forEach((r, i) => { const q = (t * sp + i / ws.length) % 1; r.position.copy(c); r.scale.setScalar(.3 + q * 5); r.material.opacity = .9 * (1 - q); }); }

// ---------- SETS ----------
function woodFloor(sc, a = '#d8935a', b = '#cc8850', rep = 3, size = 14) { const fl = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 173) % w, i * 64, 3, 64); g.fillRect((i * 291 + 200) % w, i * 64, 3, 64); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(rep, rep);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: fl, roughness: .55 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f); return f; }
const skyT = ctex(256, 200, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4aa8ff'); gr.addColorStop(1, '#bfe6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (const [x, y, r] of [[60, 60, 22], [84, 52, 28], [110, 62, 20], [190, 120, 18], [210, 112, 24]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
function windowOn(sc, x, y, z, w = 1.3, h = 1.1) { const g = new THREE.Group(); g.position.set(x, y, z); sc.add(g); g.add(mesh(new THREE.BoxGeometry(w + .14, h + .14, .08), 0xf8f6f0)); const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: skyT })); gl.position.z = .045; g.add(gl); g.add(at(mesh(new THREE.BoxGeometry(.05, h, .04), 0xf8f6f0), 0, 0, .06)); g.add(at(mesh(new THREE.BoxGeometry(w, .05, .04), 0xf8f6f0), 0, 0, .06)); g.userData.gl = gl; return g; }
function poster(sc, x, y, z, draw, w = .6, h = .8) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: ctex(150, 200, draw), roughness: .6 })); p.position.set(x, y, z); sc.add(p); return p; }
function bedroom() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x7ac0ec); lights(sc, { ground: 0xd8a070, pos: [2.2, 5.5, 4.5] });
  woodFloor(sc); sc.add(at(mesh(new THREE.BoxGeometry(14, 4, .2), 0x8a6ad8), 0, 2, -2.6)); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0x9a7ae8), -3.3, 2, 0)); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0x9a7ae8), 3.6, 2, 0));
  sc.add(at(mesh(new THREE.BoxGeometry(14, .16, .06), 0xf8f6f0), 0, .08, -2.48)); const win = windowOn(sc, 1.6, 1.85, -2.5);
  const bed = new THREE.Group(); bed.position.set(-2.1, 0, -1.55); sc.add(bed); bed.add(at(mesh(new THREE.BoxGeometry(1.3, .35, 2.0), 0x9a6238), 0, .2, 0)); bed.add(at(mesh(new THREE.BoxGeometry(1.22, .18, 1.92), 0xf8f6f0), 0, .45, 0)); bed.add(at(mesh(lowpoly(new THREE.BoxGeometry(1.26, .1, 1.3, 4, 1, 4), .04, 3), 0x3a8ad8), 0, .57, .32)); bed.add(at(mesh(new THREE.BoxGeometry(1.3, .9, .1), 0x8a5230), 0, .45, -1.0));
  const desk = new THREE.Group(); desk.position.set(2.5, 0, -2.1); sc.add(desk); desk.add(at(mesh(new THREE.BoxGeometry(1.4, .06, .7), 0xf8f6f0), 0, .76, 0)); for (const s of [-1, 1]) desk.add(at(mesh(new THREE.BoxGeometry(.06, .76, .66), 0xe8e4dc), s * .67, .38, 0));
  desk.add(at(mesh(new THREE.CylinderGeometry(.08, .1, .04, 12), 0xf2b630), .45, .8, 0)); desk.add(at(mesh(new THREE.CylinderGeometry(.015, .015, .35, 6), 0xf2b630), .45, .98, 0)); desk.add(at(mesh(new THREE.ConeGeometry(.12, .14, 14, 1, true), 0xf2b630), .45, 1.18, .02));
  poster(sc, -.45, 2.0, -2.49, (g, w, h) => { g.fillStyle = '#16121a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(90, 20); g.lineTo(40, 110); g.lineTo(78, 110); g.lineTo(56, 180); g.lineTo(118, 86); g.lineTo(80, 86); g.closePath(); g.fill(); });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshStandardMaterial({ color: 0xf2b630, roughness: .9 })); rug.rotation.x = -Math.PI / 2; rug.position.set(.2, .006, -.2); rug.receiveShadow = true; sc.add(rug);
  for (let i = 0; i < 5; i++) sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.18 + hash(i) * .1, 1), .2, i), [0xe8e4dc, 0x3a6ad8, 0x2a2a34, 0xe8423a][i % 4]), -2.6 + (hash(i + 3) - .5) * .5, .1, .5 + (hash(i + 5) - .5) * .5));
  return { sc, win, desk }; }
function hallway(ceil = true) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x1a1420); lights(sc, { ground: 0xa87a50, keyI: 1.6, hemi: .9, pos: [1, 5, 3] });
  woodFloor(sc, '#b8784a', '#ac7044', 8, 30); for (const s of [-1, 1]) sc.add(at(mesh(new THREE.BoxGeometry(.2, 3.2, 30), 0xe8d8b8), s * 1.3, 1.6, -10));
  for (let i = 0; i < 5; i++) { const z = -2 - i * 3; for (const s of [-1, 1]) { poster(sc, s * 1.19, 1.7, z, (g, w, h) => { g.fillStyle = ['#e8423a', '#3a8ad8', '#3ab86a', '#f2b630'][(i + s + 2) % 4]; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(20, 20, w - 40, h - 40); }, .5, .6).rotation.y = -s * Math.PI / 2; } }
  if (ceil) sc.add(at(mesh(new THREE.BoxGeometry(2.6, .2, 30), 0xd8c8a8), 0, 3.2, -10));
  const ped = new THREE.Group(); ped.position.set(0, 0, -16); sc.add(ped); ped.add(at(mesh(new THREE.CylinderGeometry(.3, .38, 1.0, 8), 0xf8f6f0), 0, .5, 0)); const chg = mesh(new THREE.BoxGeometry(.18, .18, .18), 0xffffff); chg.position.y = 1.12; ped.add(chg);
  const cab = new THREE.Mesh(new THREE.TorusGeometry(.18, .015, 6, 20, 4), basic(0xffffff)); cab.position.set(.1, 1.08, 0); ped.add(cab);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.2, 24, 1, true), basic(0xfff2a0, { transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide })); beam.position.y = 1.9; ped.add(beam);
  const pl = new THREE.PointLight(0xfff0a0, 6, 8, 1.2); pl.position.set(0, 1.8, .6); ped.add(pl); return { sc, ped, chg }; }
function suburb({ night = 0 } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(night ? 0x3a3a7a : 0x8fd0ff); sc.fog = new THREE.Fog(night ? 0x3a3a7a : 0xbfe4ff, 18, 50); lights(sc, { ground: 0x7ab85a, hemi: night ? .55 : 1.3, keyI: night ? .8 : 2.6, key: night ? 0xa8b8ff : 0xfff0dc, pos: [4, 7, 6], size: 12 });
  sc.add(at(mesh(new THREE.BoxGeometry(80, .2, 80), 0x6cc85a), 0, -.1, 0)); sc.add(at(mesh(new THREE.BoxGeometry(80, .02, 3), 0x4a4a54), 0, .01, 3.5)); for (let i = -12; i < 13; i++) sc.add(at(mesh(new THREE.BoxGeometry(.9, .01, .1), 0xf2c230), i * 2, .025, 3.5));
  const cols = [0xf4e4c8, 0xa8d8f0, 0xf8c8d8, 0xd8f0b8, 0xf8e0a0], roofs = [0xc8504a, 0x4a5ac8, 0x8a4a3a, 0x3a8a5a, 0xc87a2a], wins = [], houses = [];
  for (let i = 0; i < 7; i++) { const x = (i - 3) * 4.4, h = new THREE.Group(); h.position.set(x, 0, -2.2); sc.add(h); houses.push(h); h.add(at(mesh(new THREE.BoxGeometry(3.2, 2.4, 2.6), cols[i % 5]), 0, 1.2, 0)); const rf = mesh(lowpoly(new THREE.ConeGeometry(2.6, 1.4, 4), .02, i), roofs[i % 5]); rf.rotation.y = Math.PI / 4; rf.scale.z = .75; rf.position.y = 3.1; h.add(rf);
    h.add(at(mesh(new THREE.BoxGeometry(.6, 1.1, .06), 0x8a4a2a), 0, .55, 1.31));
    for (const [wx, wy] of [[-.95, .7], [.95, .7], [-.95, 1.75], [.95, 1.75]]) { const fr = mesh(new THREE.BoxGeometry(.78, .64, .05), 0xf8f6f0); fr.position.set(wx, wy, 1.31); h.add(fr); const wm = new THREE.Mesh(new THREE.PlaneGeometry(.66, .52), basic(night ? 0xffe28a : 0x9ad8ff)); wm.position.set(wx, wy, 1.34); h.add(wm); wm.userData.house = i; wins.push(wm); } }
  for (let i = 0; i < 9; i++) { const x = -18 + i * 4.4 + 2.2; sc.add(at(mesh(new THREE.CylinderGeometry(.1, .14, 1.2, 6), 0x7a4a2a), x, .6, .3)); sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.7, 1), .15, i), 0x4aa84a), x, 1.6, .3)); }
  if (night) { const moon = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 16), basic(0xfff6d8)); moon.position.set(9, 12, -30); sc.add(moon); }
  return { sc, wins, houses }; }
function city() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x141a3a); sc.fog = new THREE.Fog(0x141a3a, 20, 70); lights(sc, { sky: 0x6a7ad8, ground: 0x202030, hemi: .6, key: 0x9aa8ff, keyI: .9, pos: [5, 10, 6], size: 20 });
  sc.add(at(mesh(new THREE.BoxGeometry(120, .2, 120), 0x202028), 0, -.1, 0));
  const mk = lit => { const tx = ctex(64, 128, (g, w, h) => { g.fillStyle = '#1a1c2a'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { g.fillStyle = lit && hash(r * 7 + c * 3) > .2 ? ['#ffe28a', '#fff2c0', '#ffd060'][(r + c) % 3] : '#2a2c3c'; g.fillRect(6 + c * 15, 6 + r * 15, 9, 10); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx; };
  const LIT = mk(1), DRK = mk(0), blds = [];
  for (let gx = -6; gx <= 6; gx++) for (let gz = -9; gz <= 3; gz++) { if (hash(gx * 13 + gz * 7) < .12) continue; const h = 1.5 + hash(gx * 3.1 + gz * 5.7) ** 2 * 9 * (1 - Math.abs(gx) / 9), w = 1.3 + hash(gx + gz * 2) * .5; const lt = LIT.clone(), dk = DRK.clone(); lt.repeat.set(1, Math.max(1, Math.round(h / 2))); dk.repeat.copy(lt.repeat); lt.needsUpdate = dk.needsUpdate = true;
    const mL = new THREE.MeshBasicMaterial({ map: lt }), mD = new THREE.MeshBasicMaterial({ map: dk }), top = new THREE.MeshStandardMaterial({ color: 0x2a2c3a });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), [mL, mL, top, top, mL, mL]); b.position.set(gx * 2.4, h / 2, gz * 2.4); sc.add(b); b.userData = { mL, mD, top, d: Math.hypot(gx * 2.4 + 14, gz * 2.4 - 8), off: false }; blds.push(b); }
  const lamps = []; for (let i = -12; i <= 12; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), basic(0xffe8a0)); l.position.set(i * 2.4 + 1.2, .9, 4.5); sc.add(l); l.userData.d = Math.hypot(i * 2.4 + 15, -4); lamps.push(l); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 16), basic(0xfff6d8)); moon.position.set(-14, 22, -50); sc.add(moon);
  return { sc, blds, lamps }; }
function blackout(C, k) { const md = 38; C.blds.forEach(b => { const off = k * md * 1.15 > b.userData.d; if (off !== b.userData.off) { b.userData.off = off; const m = off ? b.userData.mD : b.userData.mL, tp = b.userData.top; b.material = [m, m, tp, tp, m, m]; } }); C.lamps.forEach(l => l.visible = k * md * 1.15 < l.userData.d); }
function plant() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x2a3040); lights(sc, { ground: 0x5a5a6a, hemi: 1.0, keyI: 2.0, pos: [2, 6, 4] });
  sc.add(at(mesh(new THREE.BoxGeometry(14, .2, 14), 0x5a5e6a), 0, -.1, 0)); sc.add(at(mesh(new THREE.BoxGeometry(14, 5, .2), 0x3a4252), 0, 2.5, -2.6));
  for (let i = 0; i < 7; i++) { const x = -3 + i; sc.add(at(mesh(new THREE.BoxGeometry(.9, 2.2, .5), 0x6a7282), x, 1.1, -2.3)); for (let j = 0; j < 3; j++) { const gg = new THREE.Mesh(new THREE.CircleGeometry(.13, 16), basic(0xf4f4f0)); gg.position.set(x, 1.5 - j * .35, -2.04); sc.add(gg); const nd = new THREE.Mesh(new THREE.PlaneGeometry(.02, .11), basic(0xe8423a)); nd.position.set(x, 1.5 - j * .35 + .04, -2.03); nd.rotation.z = hash(i * 3 + j) * 3 - 1.5; sc.add(nd); }
    for (let j = 0; j < 4; j++) { const bl = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), basic([0x3aff6a, 0xff3a3a, 0xffd23a][(i + j) % 3])); bl.position.set(x - .3 + j * .2, 1.95, -2.04); bl.userData.blink = true; sc.add(bl); } }
  const sign = scrCard(2.2, .5, (g, w, h) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, w, h); g.fillStyle = '#16121a'; for (let i = 0; i < 12; i++) g.fillRect(i * w / 12, 0, w / 24, h * .12), g.fillRect(i * w / 12 + w / 24, h * .88, w / 24, h * .12); g.font = `900 ${h * .5}px Nunito`; g.textAlign = 'center'; g.fillText('CITY POWER', w / 2, h * .68); }, 440); sign.position.set(0, 3.5, -2.48); sc.add(sign);
  const lev = new THREE.Group(); lev.position.set(0, 0, -.6); sc.add(lev); lev.add(at(mesh(new THREE.BoxGeometry(1.0, 1.0, .6), 0x8a929e), 0, .5, -.35)); const arm = new THREE.Group(); arm.position.set(0, 1.0, 0); lev.add(arm); arm.add(at(mesh(new THREE.CylinderGeometry(.06, .06, 1.6, 10), 0xb8c0cc), 0, .8, 0)); const kn = mesh(new THREE.SphereGeometry(.17, 16, 12), 0xe8423a); kn.material.roughness = .2; kn.position.y = 1.65; arm.add(kn); lev.userData.arm = arm;
  const lamps = []; for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 10), basic(0xfff2c0)); l.position.set(-3 + i * 2, 4.4, -1); sc.add(l); lamps.push(l); }
  return { sc, lev, lamps }; }
function peak() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x2c3448); sc.fog = new THREE.Fog(0x3a4258, 8, 46); lights(sc, { sky: 0x8a98c8, ground: 0x3a3a48, hemi: .9, key: 0xc8d8ff, keyI: 1.4, pos: [3, 8, 6], size: 8 });
  const mt = mesh(lowpoly(new THREE.CylinderGeometry(.9, 11, 12, 10, 6), .35, 7), 0x6a6a78); mt.position.y = -6; sc.add(mt); const snow = mesh(lowpoly(new THREE.CylinderGeometry(.92, 2.6, 2.2, 10, 2), .1, 8), 0xe8eef8); snow.position.y = -1.1; sc.add(snow);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .5, m = mesh(lowpoly(new THREE.ConeGeometry(5 + hash(i) * 4, 9 + hash(i + 1) * 5, 7), .4, i + 20), 0x4e5262); m.position.set(Math.cos(a) * 22, -9, Math.sin(a) * 22 - 6); sc.add(m); }
  const clouds = []; for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.4 + hash(i) * 1.6, 12, 10), new THREE.MeshStandardMaterial({ color: 0x4a5268, roughness: 1, transparent: true, opacity: .92 })); c.scale.y = .5; c.userData = { a: hash(i + 3) * 6.28, r: 7 + hash(i + 5) * 9, y: 3.5 + hash(i + 7) * 3 }; sc.add(c); clouds.push(c); }
  return { sc, clouds }; }
function cloudUpd(cl, t) { cl.forEach((c, i) => { const a = c.userData.a + t * .06; c.position.set(Math.cos(a) * c.userData.r, c.userData.y, Math.sin(a) * c.userData.r); }); }
function bolt(from, to, seed = 1, w = .06) { const g = new THREE.Group(), pts = [], n = 10; for (let i = 0; i <= n; i++) { const k = i / n, p = from.clone().lerp(to, k); if (i > 0 && i < n) p.add(V((hash(seed * 17 + i) - .5) * 1.2, 0, (hash(seed * 29 + i) - .5) * .8)); pts.push(p); }
  const core = basic(0xffffff), glow = basic(0x9ad8ff, { transparent: true, opacity: .45, depthWrite: false });
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(.5); for (const [m, r] of [[core, w], [glow, w * 4]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5), m); c.position.copy(mid); c.lookAt(b); c.rotateX(Math.PI / 2); g.add(c); } } return g; }
function space() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x05060e); sc.add(new THREE.AmbientLight(0x404060, 1)); const k = new THREE.DirectionalLight(0xffffff, 3); k.position.set(-6, 3, 5); sc.add(k);
  const pos = []; for (let i = 0; i < 1600; i++) { const v = V(hash(i) - .5, hash(i + 1e3) - .5, hash(i + 2e3) - .5).normalize().multiplyScalar(60); pos.push(v.x, v.y, v.z); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sc.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .25 })));
  const earth = new THREE.Group(); earth.position.set(0, -9, -6); sc.add(earth); earth.add(mesh(new THREE.IcosahedronGeometry(8, 4), 0x2a6ad8)); for (let i = 0; i < 22; i++) { const v = V(hash(i * 3) - .5, hash(i * 5) - .2, hash(i * 7) - .5).normalize(), c = mesh(lowpoly(new THREE.IcosahedronGeometry(1.4 + hash(i) * 1.6, 1), .3, i), i % 5 ? 0x4ab84a : 0xf4f4f0); c.position.copy(v.multiplyScalar(7.4)); c.scale.set(1, 1, .45); c.lookAt(0, 0, 0); earth.add(c); }
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(8.5, 32, 24), basic(0x7ac8ff, { transparent: true, opacity: .18, depthWrite: false })));
  const mars = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 3), new THREE.MeshStandardMaterial({ color: 0xd8602a, roughness: .9 })); mars.position.set(7, 6, -30); sc.add(mars); return { sc, earth }; }
function marsSet() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0xe89a6a); sc.fog = new THREE.Fog(0xe8a070, 10, 40); lights(sc, { sky: 0xffd0a8, ground: 0xa84a2a, hemi: 1.2, key: 0xffe0c0, keyI: 2.4, pos: [5, 6, 4], size: 8 });
  const gg = lowpoly(new THREE.PlaneGeometry(80, 80, 40, 40), .0, 1); gg.rotateX(-Math.PI / 2); const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, d < 4 ? 0 : (hash(i) - .3) * .4 + Math.max(0, d - 14) * .25 * hash(i * 3)); } gg.computeVertexNormals(); const gr = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ color: 0xc8582a, roughness: 1, flatShading: true })); gr.receiveShadow = true; sc.add(gr);
  for (let i = 0; i < 26; i++) { const a = hash(i) * 6.28, r = 4 + hash(i + 1) * 14, rk = mesh(lowpoly(new THREE.IcosahedronGeometry(.15 + hash(i + 2) * .5, 0), .1, i), [0x8a3a1a, 0xa8482a, 0x6a2a14][i % 3]); rk.position.set(Math.cos(a) * r, .05, Math.sin(a) * r - 2); sc.add(rk); }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(.8, 16, 12), basic(0xfff0d0)); sun.position.set(-8, 9, -30); sc.add(sun);
  const rv = new THREE.Group(); sc.add(rv); rv.add(at(mesh(new THREE.BoxGeometry(.9, .3, 1.3), 0xe8e4dc), 0, .55, 0)); rv.add(at(mesh(new THREE.BoxGeometry(1.2, .04, 1.0), 0x2a3a6a), 0, .74, -.1)); for (const x of [-.5, .5]) for (const z of [-.5, 0, .5]) { const w = mesh(new THREE.CylinderGeometry(.16, .16, .12, 10), 0x2a2a34); w.rotation.z = Math.PI / 2; w.position.set(x, .18, z); rv.add(w); }
  rv.add(at(mesh(new THREE.CylinderGeometry(.03, .03, .6, 6), 0xc8ccd8), .25, 1.0, .45)); rv.add(at(mesh(new THREE.BoxGeometry(.24, .14, .14), 0xe8e4dc), .25, 1.32, .45)); return { sc, rv }; }
function flagMini(txt = '1000%') { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.01, .01, .7, 6), 0xd8d8e0), 0, .35, 0)); const f = scrCard(.3, .2, (c, w, h) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#16121a'; c.font = `900 ${h * .5}px Nunito`; c.textAlign = 'center'; c.fillText(txt, w / 2, h * .68); }, 120); f.material.side = THREE.DoubleSide; f.position.set(.15, .6, 0); g.add(f); return g; }
function capsule() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(.35, .6, .8, 12), 0xe8e4dc); b.position.y = .4; g.add(b); g.add(at(mesh(new THREE.CylinderGeometry(.62, .62, .1, 12), 0x3a3a44), 0, .05, 0));
  const ch = new THREE.Mesh(new THREE.SphereGeometry(1.6, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xff6a2a, side: THREE.DoubleSide, roughness: .7 })); ch.scale.y = .6; ch.position.y = 3.2; g.add(ch); const ch2 = new THREE.Mesh(new THREE.SphereGeometry(1.61, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, side: THREE.DoubleSide, roughness: .7, wireframe: true })); ch2.scale.y = .6; ch2.position.y = 3.2; g.add(ch2);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, top = V(Math.cos(a) * 1.55, 3.2, Math.sin(a) * 1.55), bot = V(0, .82, 0), len = top.distanceTo(bot), c = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, len, 4), basic(0xf4f4f0)); c.position.copy(top.clone().add(bot).multiplyScalar(.5)); c.lookAt(bot); c.rotateX(Math.PI / 2); g.add(c); }
  g.userData.chute = [ch, ch2]; return g; }

// ===================== SHOTS (voice clock) =====================
// 0 "DON'T YOU FUCKING DIE ON ME!" - on his knees doing CPR on the phone, screen flashing 1%
shot(0, 4.05, () => { const S = bedroom(), h = hero(), ph = bigPhone(1.15), sw = sweat(S.sc, 12); S.sc.add(h, ph); h.position.set(0, 0, -.2); ph.position.set(0, .03, .3); ph.rotation.x = -Math.PI / 2 + .45;
  return t => { const k = cpr(h, t, 9.5); h.setFace('scream'); ph.userData.set(1); const hm = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5); ph.position.set(hm.x, Math.max(.03, hm.y - .1), hm.z + .02); sweatUp(sw, h, t, 1);
    const T1 = L(2.0, 0), T2 = L(3.08, 0);
    if (t < T1) { const z = ss(0, T1, t); camAt(lerp(.8, 1.0, z), lerp(.8, .9, z), lerp(2.3, 2.1, z), 0, .62, .15, 50, t, .03); }
    else if (t < T2) { const a = (t - T1) * .5; camAt(1.9 + a * .3, .7, 1.0 - a * .3, 0, .5, .1, 46, t, .03); }
    else { const c = HP(h), z = ss(T2, T2 + .25, t); camAt(c.x + .35, c.y - .05, c.z + lerp(1.4, .85, z), c.x, c.y - .05, c.z, 44, t, .04); } }; });
// 1 "Your phone's been on one percent for three days." - he lies on the floor, eyes wide, bags under them, staring at the phone
shot(4.05, 7.1, () => { const S = bedroom(), h = hero(), ph = bigPhone(1.0), fl = puffs(S.sc, 8, 0x9aa0ac, .3); S.sc.add(h, ph); layDown(h, 0, -1.2, Math.PI);
  return t => { h.setFace(t < L(5.2, 4.05) ? 'worried' : 'dead'); pose(h, { armL: [-2.4, 0, -.2], armR: [-2.4, 0, .2], elbowL: -.5, elbowR: -.5 }); ph.userData.set(1); ph.rotation.set(-1.25 + Math.sin(t * 1.3) * .03, 0, Math.sin(t * .9) * .04);
    const hp = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5); ph.position.copy(hp).add(V(0, .08, .05));
    const k = ss(0, 3, t); camAt(lerp(1.0, .8, k), lerp(1.4, 1.15, k), lerp(1.9, 1.6, k), 0, .4, .55, 46, t, .01); }; });
// 2 "Your charger is in the other room." - dolly-zoom down a never-ending hallway; the charger glows like heaven
shot(7.1, 8.9, () => { const S = hallway(), h = hero(); S.sc.add(h); h.position.set(.2, 0, -.6); h.rotation.y = Math.PI;
  return t => { h.setFace('worried'); pose(h, { armL: [-1.4, 0, .2], armR: [0, 0, -.12], elbowL: -.2 }); S.chg.rotation.y = t * 1.5; const k = ss(0, 1.8, t), fov = lerp(28, 70, k), d = 1.4 / Math.tan(fov * Math.PI / 360); camAt(-.2, 1.5, -.6 + d * .55, 0, 1.2, -16, fov, t, .01); }; });
// 3 "That's ten whole steps." - top-down: steps 1..10 pop on the floor; he collapses
shot(8.9, 11.0, () => { const S = hallway(false), h = hero(), nums = [...Array(10)].map((_, i) => { const c = scrCard(.4, .4, (g, w, hh) => { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(w / 2, hh / 2, w * .46, 0, 7); g.fill(); g.lineWidth = w * .06; g.strokeStyle = '#16121a'; g.stroke(); g.fillStyle = '#16121a'; g.font = `900 ${w * .5}px Nunito`; g.textAlign = 'center'; g.fillText(i + 1, w / 2, hh * .68); }, 128); c.rotation.x = -Math.PI / 2; c.position.set((i % 2 ? .3 : -.3), .02, -1.2 - i * 1.4); S.sc.add(c); return c; }); S.sc.add(h);
  const T0 = L(9.27, 8.9), T1 = L(10.6, 8.9);
  return t => { nums.forEach((c, i) => { const ti = T0 + i * (T1 - T0) / 9; c.scale.setScalar(t > ti ? pop(t - ti) : .001); });
    const fall = ss(T1 - .1, T1 + .35, t); h.rotation.order = 'YXZ'; h.rotation.set(-fall * Math.PI / 2, Math.PI, 0); h.position.set(0, fall * .18, .2 - fall * .1); h.setFace(fall > .3 ? 'ko' : 'shock'); pose(h, { armL: [fall * -2.8, 0, .3], armR: [fall * -2.8, 0, -.3], snap: true });
    const k = ss(0, 2.2, t); camAt(lerp(.0, .4, k), lerp(4, 7, k), lerp(1.6, -2, k), 0, 0, lerp(-2, -7, k), 55, t, .01); }; });
// 4 "So you, being a funkin' genius," - low hero angle, smug, lightbulb pops
shot(11.0, 13.55, () => { const S = bedroom(), h = hero(), lb = bulb(), sp = sparkles(S.sc, 10); S.sc.add(h, lb); h.position.set(0, 0, -.5); const TT = L(12.09, 11.0);
  return t => { h.setFace(t < TT ? 'tired' : 'smug'); pose(h, { armR: t > TT - .2 ? [-2.5, 0, -.35] : [0, 0, -.12], elbowR: t > TT - .2 ? -1.9 : -.22, armL: [0, 0, .3] }); const c = HP(h); lb.visible = t > TT; lb.position.set(c.x, c.y + .62, c.z); lb.scale.setScalar(t > TT ? pop(t - TT) : 0); if (t > TT) sparkUpd(sp, V(c.x, c.y + .62, c.z), t, .35); sp.forEach(s => s.visible = t > TT);
    const k = ss(0, 2.5, t); camAt(lerp(-.6, .5, k), lerp(.7, 1.0, k), lerp(1.9, 1.7, k), 0, 1.5, -.5, 46, t); }; });
// 5 "turn off everything in the house" - slaps a wall of switches, the room drops into darkness
shot(13.55, 15.1, () => { const S = bedroom(), h = hero(), sws = [...Array(6)].map((_, i) => { const c = card3(.18, .26, (g, w, hh, on) => { g.fillStyle = '#f8f6f0'; g.fillRect(0, 0, w, hh); g.fillStyle = '#c8ccd8'; g.fillRect(w * .3, hh * .2, w * .4, hh * .6); g.fillStyle = '#fff'; g.fillRect(w * .32, on ? hh * .22 : hh * .5, w * .36, hh * .28); g.strokeStyle = '#16121a'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, hh - 4); }, 64); c.userData.draw(1); c.position.set(-1.0 + (i % 3) * .3, 1.2 + Math.floor(i / 3) * .4, -2.49); S.sc.add(c); return c; }); S.sc.add(h);
  const TS = [13.68, 13.95, 14.2, 14.45, 14.8, 15.0].map(x => L(x, 13.55)); h.position.set(-.7, 0, -1.9); h.rotation.y = Math.PI;
  return t => { let n = 0; TS.forEach((ts, i) => { const on = t < ts; if (!on) n++; if (sws[i].userData.on !== on) { sws[i].userData.on = on; sws[i].userData.draw(on ? 1 : 0); } }); dimScene(S.sc, n / 6, 0x7ac0ec);
    h.setFace('mad'); const sl = Math.sin(t * 22) > 0; pose(h, { armR: [-1.9, 0, sl ? -.4 : .2], armL: [-1.9, 0, sl ? -.2 : .4], elbowR: -.3, elbowL: -.3, walk: t * 4, snap: true }); h.position.x = -.7 + Math.sin(t * 4) * .2;
    camAt(.9, 1.4, .4, -.7, 1.3, -2.2, 48, t, .02); }; });
// 5b "...to save battery." - outside: windows of the house go dark one by one
shot(15.1, 16.6, () => { const S = suburb({ night: 1 }); const mine = S.wins.filter(w => w.userData.house === 3);
  return t => { mine.forEach((w, i) => { const off = t > .15 + i * .2; w.material.color.setHex(off ? 0x1a1c2a : 0xffe28a); }); const k = ss(0, 1.5, t); camAt(lerp(-1.5, 1.0, k), lerp(2.0, 2.6, k), lerp(8.5, 7.5, k), 0, 1.5, -2.2, 46, t, .01); }; });
// 6 "Even your little brother's video game." - he yanks the plug; the TV collapses to a line; brother's face drops
shot(16.6, 18.8, () => { const S = bedroom(), h = hero(), b = bro(); S.sc.add(h, b); dimScene(S.sc, .6, 0x7ac0ec);
  const tvg = new THREE.Group(); tvg.position.set(0, 0, -2.2); S.sc.add(tvg); tvg.add(at(mesh(new THREE.BoxGeometry(1.4, .5, .5), 0x4a3a34), 0, .25, 0)); tvg.add(at(mesh(new THREE.BoxGeometry(1.3, .8, .08), 0x16121a), 0, .95, 0));
  const scn = scrCard(1.2, .7, (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#5ac8ff'); gr.addColorStop(1, '#a8f07a'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); g.fillStyle = '#e8423a'; g.fillRect(w * .2, hh * .55, w * .08, hh * .2); g.fillStyle = '#f2b630'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w * (.4 + i * .12), hh * .4, 10, 0, 7); g.fill(); } g.fillStyle = '#4a8a3a'; g.fillRect(0, hh * .75, w, hh * .25); g.fillStyle = '#fff'; g.font = `900 ${hh * .12}px Nunito`; g.fillText('LVL 99', 16, hh * .16); }, 256); scn.position.set(0, .95, .045); tvg.add(scn);
  const glow = new THREE.PointLight(0x8ad8ff, 4, 5); glow.position.set(0, 1, .6); glow.userData.keep = true; tvg.add(glow); const plug = mesh(new THREE.BoxGeometry(.1, .08, .14), 0xf4f4f0); S.sc.add(plug);
  const pad = mesh(new THREE.BoxGeometry(.22, .06, .12), 0x2a2a34); S.sc.add(pad); b.position.set(-.2, 0, -.9); b.rotation.y = Math.PI * 1.08; h.position.set(.9, 0, -.4); h.rotation.y = Math.PI + .7; const TO = L(18.1, 16.6);
  return t => { const off = ss(TO, TO + .25, t); scn.scale.set(Math.max(.01, 1 - ss(TO + .15, TO + .3, t)), Math.max(.02, 1 - off), 1); glow.intensity = 4 * (1 - off);
    kneel(b, { armL: [-1.1, 0, -.25], armR: [-1.1, 0, .25], elbowL: -.6, elbowR: -.6, lean: .1 }); b.setFace(t < TO ? 'happy' : 'shock'); pad.position.copy(handPos(b, 0).add(handPos(b, 1)).multiplyScalar(.5)).add(V(0, .02, 0)); pad.rotation.y = b.rotation.y;
    h.setFace('smug'); pose(h, { armR: t > TO - .2 ? [-1.6, 0, -.2] : [-.6, 0, -.2], elbowR: -.3, lean: -.05 }); plug.position.copy(handPos(h, 1)); plug.rotation.y = h.rotation.y;
    const k = ss(0, 2.2, t); camAt(lerp(-.9, -.5, k), lerp(1.05, .95, k), lerp(-1.75, -1.6, k), .1, .75, -.4, 52, t, .01); }; });
// 7 "HE SCREAMS SO LOUD" - close on the little brother: a scream so big the air ripples
shot(18.8, 20.4, () => { const S = bedroom(), b = bro(), ws = waves(S.sc, 5, 0xffffff); S.sc.add(b); dimScene(S.sc, .5, 0x7ac0ec); b.position.set(0, 0, -.5);
  ws.forEach(r => r.rotation.x = 0); return t => { b.setFace('scream'); pose(b, { armL: [-.4, 0, 1.4], armR: [-.4, 0, -1.4], elbowL: -.8, elbowR: -.8, lean: -.15, snap: true }); const c = HP(b); wavesUpd(ws, V(c.x, c.y - .08, c.z + .1), t, 2.2);
    const z = ss(0, 1.4, t); camAt(c.x + noise1(t * 30) * .03, c.y + .02, c.z + lerp(1.3, .75, z), c.x, c.y - .02, c.z, 46, t, .03); }; });
// 8 "...THE WINDOWS FUCKING SHATTER!" - every window on the street bursts out at once
shot(20.4, 22.85, () => { const S = suburb({ night: 1 }), gl = parts(S.sc, 160, i => { const m = mesh(lowpoly(new THREE.TetrahedronGeometry(.06 + hash(i) * .08, 0), .01, i), 0xbfe8ff); m.material = new THREE.MeshStandardMaterial({ color: 0xcfefff, roughness: .1, metalness: .3 }); return m; }); const TS = L(21.64, 20.4);
  const rings = waves(S.sc, 4, 0xffffff); rings.forEach(r => r.rotation.x = 0);
  return t => { const broke = t > TS; S.wins.forEach(w => w.material.color.setHex(broke ? 0x10121c : 0xffe28a)); burstUpd(gl, TS, t, i => { const w = S.wins[i % S.wins.length]; w.updateMatrixWorld(); return w.getWorldPosition(V(0, 0, 0)); }, V(1.6, 3, 7), 4.5, 3);
    gl.forEach(m => m.userData.v.z = Math.abs(m.userData.v.z) + .3); wavesUpd(rings, V(0, 1.4, -.8), t, 1.6); rings.forEach(r => r.visible = t < TS + .4);
    const sh = broke ? .12 * Math.exp(-(t - TS) * 3) : .01, k = ss(0, 2.4, t); camAt(lerp(-2, 2, k), lerp(2.0, 3.0, k), lerp(9, 10.5, k), 0, 1.4, -2.2, 52, t, sh); }; });
// 9 "Still one percent." - pitch-dark room, the phone's glow on his face
shot(22.85, 24.6, () => { const S = bedroom(), h = hero(), ph = bigPhone(.9); S.sc.add(h, ph); dimScene(S.sc, 1, 0x7ac0ec); const gl = new THREE.PointLight(0xff6a7a, 2.5, 3, 1.5); gl.userData.keep = true; S.sc.add(gl); h.position.set(0, 0, -.5);
  return t => { h.setFace('tired'); pose(h, { armR: [-1.2, 0, .1], elbowR: -1.2, armL: [0, 0, .12] }); const hp = handPos(h, 1); ph.position.copy(hp).add(V(0, .14, .03)); ph.rotation.set(-.15, Math.PI, 0); ph.userData.set(1); gl.position.copy(hp).add(V(0, .3, .25));
    camAt(.55 - t * .05, 1.5, 1.4 - t * .1, 0, 1.4, -.5, 42, t, .006); }; });
// 10 "So you shut off the whole fucking city." - he hangs off the giant CITY POWER lever
shot(24.6, 26.05, () => { const S = plant(), h = hero(), sp = parts(S.sc, 60, i => new THREE.Mesh(new THREE.OctahedronGeometry(.03, 0), basic(i % 2 ? 0xffe25a : 0xffffff))); S.sc.add(h); const TP = L(25.6, 24.6);
  return t => { const k = ss(TP - .1, TP + .2, t); S.lev.userData.arm.rotation.x = lerp(-.15, 1.15, k); S.lev.userData.arm.updateMatrixWorld(true); const knob = S.lev.userData.arm.localToWorld(V(0, 1.65, 0));
    h.position.set(knob.x, Math.max(0, knob.y - 1.62), knob.z + .35); h.rotation.y = Math.PI; h.setFace(t < TP ? 'mad' : 'smug'); pose(h, { armL: [-2.9, 0, -.15], armR: [-2.9, 0, .15], elbowL: 0, elbowR: 0, kneeL: t < TP ? .9 : 0, kneeR: t < TP ? .9 : 0, snap: true });
    burstUpd(sp, TP, t, V(0, 1.1, -.6), V(5, 4, 5), 6, 1.5); S.lamps.forEach((l, i) => l.material.color.setHex(t > TP + .15 + i * .08 ? 0x2a2a30 : 0xfff2c0)); dimScene(S.sc, ss(TP, TP + .5, t) * .7, 0x2a3040);
    const z = ss(0, 1.4, t); camAt(lerp(1.6, 1.9, z), lerp(1.3, .9, z), lerp(3.0, 2.4, z), 0, 1.6, -.4, 50, t, t > TP ? .04 : .012); }; });
// 11 aerial: the whole city blacks out block by block
shot(26.05, 27.55, () => { const C = city();
  return t => { blackout(C, ss(L(26.2, 26.05), L(27.3, 26.05), t)); const a = .5 + t * .12; camAt(Math.sin(a) * 26 - 2, 17 - t * 1.2, Math.cos(a) * 26 - 6, 0, 1, -8, 50, t, .02); }; });
// 12 "Still one percent." - him on a dark rooftop, the only light in the city is his phone
shot(27.55, 29.35, () => { const C = city(), h = hero(), ph = bigPhone(.9), gl = new THREE.PointLight(0xff6a7a, 6, 3, 1.5); blackout(C, 1); C.sc.add(h, ph, gl); const roof = mesh(new THREE.BoxGeometry(3, .2, 3), 0x2a2c3a); roof.position.set(0, 4.9, 6); C.sc.add(roof); h.position.set(0, 5, 6); h.rotation.y = Math.PI;
  return t => { h.setFace('tired'); pose(h, { armR: [-1.3, 0, .1], elbowR: -1.0 }); const hp = handPos(h, 1); ph.position.copy(hp).add(V(0, .14, -.02)); ph.rotation.set(.1, 0, 0); ph.userData.set(1); gl.position.copy(hp).add(V(0, .2, .3));
    const k = ss(0, 1.8, t); camAt(lerp(.5, 1.2, k), lerp(6.7, 7.4, k), lerp(8.2, 9.4, k), 0, 5.8, 3, 44, t, .006); }; });
// 13 "So you climb a mountain in a thunderstorm" - drone shot: tiny kid climbing a huge storm peak
shot(29.35, 31.6, () => { const S = peak(), h = hero(), ph = bigPhone(.8); S.sc.add(h, ph); h.scale.setScalar(.9);
  return t => { cloudUpd(S.clouds, t); const q = .35 + t * .05, y = -1.6 + t * .3, r = .9 + 10.1 * (-y / 12) + .15; h.position.set(Math.sin(q) * r, y, Math.cos(q) * r); h.rotation.order = 'YXZ'; h.rotation.set(-.35, q + Math.PI, 0); h.setFace('mad'); pose(h, { walk: t * 7, armR: [-2.6 + Math.sin(t * 7) * .4, 0, -.2], armL: [-2.6 - Math.sin(t * 7) * .4, 0, .2] });
    ph.visible = false; const fl = Math.floor(t * 3) % 5 === 0; S.sc.background.setHex(fl ? 0x6a78a8 : 0x2c3448); const a = .2 + t * .2; camAt(Math.sin(a) * 9, 1.5 + t * .6, Math.cos(a) * 9, h.position.x * .5, y + .5, h.position.z * .5, 48, t, .03); }; });
// 14 "...and hold your phone to the sky." - hero shot from below at the summit, phone raised to the storm
shot(31.6, 33.7, () => { const S = peak(), h = hero(), ph = bigPhone(1.0); S.sc.add(h, ph); h.position.set(0, 0, 0);
  return t => { cloudUpd(S.clouds, t); h.setFace('smug'); pose(h, { armR: [-3.0, 0, -.1], elbowR: 0, armL: [0, 0, .5] }); const hp = handPos(h, 1); ph.position.copy(hp).add(V(0, .2, 0)); ph.rotation.set(0, 0, 0); ph.userData.set(1);
    const fl = (t > .8 && t < .9) || (t > 1.5 && t < 1.56); S.sc.background.setHex(fl ? 0x8a98c8 : 0x2c3448); const a = -.4 + t * .25; camAt(Math.sin(a) * 2.6, .5, Math.cos(a) * 2.6, 0, 1.9, 0, 52, t, .02); }; });
// 15 "LIGHTNING HITS YOU SO HARD" - the bolt slams into the phone; he lights up
shot(33.7, 36.0, () => { const S = peak(), h = hero(), ph = bigPhone(1.0), sp = parts(S.sc, 80, i => new THREE.Mesh(new THREE.OctahedronGeometry(.035, 0), basic(i % 2 ? 0x9ae8ff : 0xffffff))); S.sc.add(h, ph); const TB = L(33.85, 33.7); let B = null, B2 = null;
  return t => { cloudUpd(S.clouds, t); const hit = t > TB; h.setFace(hit ? 'fried' : 'smug'); pose(h, { armR: [-3.0, 0, -.1], elbowR: 0, armL: hit ? [-.3, 0, 1.6] : [0, 0, .5], kneeL: hit ? Math.abs(Math.sin(t * 40)) * .3 : 0, snap: true }); const hp = handPos(h, 1); ph.position.copy(hp).add(V(0, .2, 0)); ph.userData.set(1);
    if (hit && !B) { B = bolt(V(1.5, 14, -3), hp.clone().add(V(0, .3, 0)), 3); S.sc.add(B); B2 = bolt(V(-3, 14, -6), V(-1.2, -.5, -1), 7, .03); S.sc.add(B2); }
    if (B) { B.visible = Math.floor(t * 20) % 3 !== 0 && t < TB + 1.6; B2.visible = t < TB + .25; } tintSkin(h, SK, 0x9af0ff, hit ? .5 + .5 * Math.sin(t * 50) : 0); burstUpd(sp, TB, t, hp, V(5, 5, 5), 5, 1.2);
    S.sc.background.setHex(hit && t < TB + .15 ? 0xffffff : 0x2c3448); const sh = hit ? .1 * Math.exp(-(t - TB) * 1.5) : .01; const z = ss(TB, TB + 1.8, t); camAt(lerp(.6, 1.2, z), lerp(1.2, 1.6, z), lerp(3.0, 2.0, z), 0, lerp(2.0, 1.4, z), 0, 52, t, sh); }; });
// 16 "...YOUR HAIR BECOMES A FUCKING ANTENNA!" - smoking, sooty, hair straight up, a glowing antenna broadcasting
shot(36.0, 38.3, () => { const S = peak(), h = hero(), an = antenna(h), ws = waves(S.sc, 4), sm = puffs(S.sc, 14, 0x4a4a54, .5), hair = hairOf(h); S.sc.add(h); tintSkin(h, SK, 0x6a5a5a, .45);
  return t => { cloudUpd(S.clouds, t); h.setFace('fried'); pose(h, { armL: [0, 0, .5], armR: [0, 0, -.5], headTilt: Math.sin(t * 30) * .02 }); const g = ss(.1, .5, t); an.scale.set(1, Math.max(.01, g * 1.4), 1); hair.forEach(c => c.scale.set(1, 1 + g * 1.6, 1));
    h.updateMatrixWorld(true); const tip = an.userData.tip.getWorldPosition(V(0, 0, 0)); an.userData.tip.material.color.setHex(Math.floor(t * 6) % 2 ? 0xff3a3a : 0xffe25a); wavesUpd(ws, tip, t, 1.6); ws.forEach(w => w.visible = g > .9); puffsUpd(sm, V(0, 1.9, 0), t, 1.2, .3, .45);
    const c = HP(h), k = ss(.2, 2.1, t); camAt(.25, lerp(c.y, tip.y + .2, k), lerp(1.2, 2.6, k), 0, lerp(c.y, tip.y - .3, k), 0, 46, t, .01); }; });
// 17 "Your phone hits one thousand percent." - close on the screen as the number rockets up
shot(38.3, 41.6, () => { const S = peak(), h = hero(), an = antenna(h), ph = bigPhone(1.0), sp = sparkles(S.sc, 14, 0xfff27a), hair = hairOf(h); S.sc.add(h, ph); tintSkin(h, SK, 0x6a5a5a, .45); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1));
  return t => { cloudUpd(S.clouds, t); const T = window.__T, p = PCT(T); ph.userData.set(p); h.setFace(p > 500 ? 'happy' : 'shock'); pose(h, { armR: [-1.2, 0, .15], elbowR: -1.0, armL: [-1.2, 0, -.15], elbowL: -1.0 }); const hp = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5);
    ph.position.copy(hp).add(V(0, .16, .05)); ph.rotation.set(-.2, 0, Math.sin(t * 50) * .02 * (p > 50)); sparkUpd(sp, ph.position, t, .3); sp.forEach(s => s.visible = p > 50);
    const c = HP(h), k = ss(0, 3.2, t); camAt(lerp(.15, .3, k), lerp(ph.position.y + .05, c.y - .1, k), lerp(ph.position.z + .7, c.z + 1.6, k), 0, lerp(ph.position.y, c.y - .3, k), 0, 44, t, .01); }; });
// 18 "Wait. ... FUCK." - smash zoom: the phone glows red-hot and starts shaking
shot(41.6, 43.6, () => { const S = peak(), h = hero(), an = antenna(h), ph = bigPhone(1.0), sm = puffs(S.sc, 12, 0x5a5a64, .45), hair = hairOf(h); S.sc.add(h, ph); tintSkin(h, SK, 0x6a5a5a, .45); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1)); const TF = L(42.49, 41.6);
  return t => { cloudUpd(S.clouds, t); const hot = ss(0, TF, t); ph.userData.set(1000, hot); h.setFace(t < TF ? 'worried' : 'scream'); pose(h, { armR: [-1.2, 0, .15], elbowR: -1.0, armL: [-1.2, 0, -.15], elbowL: -1.0, snap: true }); const hp = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5);
    ph.position.copy(hp).add(V(Math.sin(t * 70) * .015 * hot, -.02, .14)); ph.rotation.set(-.9, 0, Math.sin(t * 60) * .08 * hot); puffsUpd(sm, ph.position, t, .7, .15, .4 * hot, 1.2);
    const c = HP(h), z = t < TF ? ss(0, .3, t) * .2 : .2 + ss(TF, TF + .12, t) * .6; camAt(c.x, c.y - .15, c.z + lerp(2.1, .95, z), c.x, c.y - .3, c.z, 46, t, t > TF ? .04 : .01); }; });
// 19 "It charges so fast it blasts off like a rocket." - liftoff out of his hands, knocks him flat
shot(43.6, 46.6, () => { const S = peak(), h = hero(), an = antenna(h), ph = bigPhone(1.0), fl = flame(1.3), sm = puffs(S.sc, 40, 0xdcdce4, .7), hair = hairOf(h); S.sc.add(h, ph); ph.add(fl); fl.rotation.x = Math.PI; fl.position.y = -.22; tintSkin(h, SK, 0x6a5a5a, .45); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1)); const TL = L(45.5, 43.6);
  return t => { cloudUpd(S.clouds, t); ph.userData.set(1000, .4); const up = Math.max(0, t - TL), fallK = ss(TL, TL + .3, t); h.rotation.order = 'YXZ'; h.rotation.set(-fallK * 1.45, 0, 0); h.position.set(0, fallK * .15, fallK * -.1); h.setFace(t < TL ? 'shock' : 'ko'); pose(h, { armR: [-1.2 - fallK * 1.5, 0, .15], elbowR: -1.0 * (1 - fallK), armL: [-1.2 - fallK * 1.5, 0, -.15], elbowL: -1.0 * (1 - fallK) });
    if (t < TL) { const hp = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5); ph.position.copy(hp).add(V(Math.sin(t * 80) * .02, .16 + ss(TL - 1.2, TL, t) * .1, .05)); ph.rotation.set(0, 0, Math.sin(t * 70) * .1); ph.userData.base = ph.position.clone(); } else { const b = ph.userData.base; ph.position.set(b.x, b.y + up * up * 22 + up * 3, b.z); ph.rotation.set(0, up * 8, 0); }
    fl.visible = t > TL - .5; fl.scale.set(1, 1 + Math.sin(t * 60) * .25 + up * 1.5, 1); puffsUpd(sm, V(0, .9, .2), t, .8, .6 + up, t > TL - .3 ? .7 : 0, 1.2);
    const lk = ph.position.clone(); camAt(1.9, .5, 3.2, lk.x * .3, Math.min(lk.y, 6) * .7 + .6, 0, 54, t, t > TL ? .05 : .015); }; });
// 20 (space) - it rips past the camera with Earth below
shot(46.6, 47.95, () => { const S = space(), ph = bigPhone(1.6), fl = flame(1.4), tr = puffs(S.sc, 30, 0xffb04a, .6); S.sc.add(ph); ph.add(fl); fl.rotation.x = Math.PI; fl.position.y = -.25; ph.userData.set(1000);
  return t => { S.earth.rotation.y = t * .05; ph.position.set(lerp(-3, 3, t / 1.35), lerp(-2, 2.5, t / 1.35), -1); ph.rotation.set(0, t * 4, -.8); fl.scale.set(1, 1 + Math.sin(t * 50) * .2, 1); tr.forEach((m, i) => { const q = (t * 2 + hash(i)) % 1; m.position.copy(ph.position).add(V(-q * 2.2, -q * 1.6, (hash(i + 1) - .5) * .4)); m.scale.setScalar(1 + q * 3); m.material.opacity = .6 * (1 - q); });
    camAt(0, .5, 7, ph.position.x * .4, ph.position.y * .4, -1, 52, t, .01); }; });
// 21 "NASA calls." - his antenna hair rings; incoming call
shot(47.95, 49.3, () => { const S = peak(), h = hero(), an = antenna(h), ws = waves(S.sc, 4, 0x7aff9a), hair = hairOf(h); S.sc.add(h); tintSkin(h, SK, 0x6a5a5a, .45); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1));
  return t => { cloudUpd(S.clouds, t); h.setFace(t < .4 ? 'shock' : 'worried'); pose(h, { armR: [-2.6, 0, -.6], elbowR: -1.6, armL: [0, 0, .2], headTilt: .15 }); h.updateMatrixWorld(true); const tip = an.userData.tip.getWorldPosition(V(0, 0, 0)); an.userData.tip.material.color.setHex(Math.floor(t * 8) % 2 ? 0x3aff6a : 0xffffff); wavesUpd(ws, tip, t, 2.4); an.rotation.z = Math.sin(t * 40) * .05;
    const c = HP(h); camAt(-.8, c.y + .2, 2.1, 0, c.y + .3, 0, 44, t, .01); }; });
// 22 "They want it on Mars." - the phone planted on Mars, a rover rolls by
shot(49.3, 51.35, () => { const S = marsSet(), ph = bigPhone(1.6), fg = flagMini(); S.sc.add(ph, fg); ph.position.set(0, .35, 0); ph.rotation.y = .3; fg.position.set(.5, 0, .2); fg.scale.setScalar(1.3);
  return t => { ph.userData.set(1000); S.rv.position.set(lerp(-4, 1.5, t / 2), 0, -1.6); S.rv.rotation.y = Math.PI / 2; const a = -.5 + t * .22; camAt(Math.sin(a) * 3.6, 1.5, Math.cos(a) * 3.6, 0, .55, 0, 48, t, .01); }; });
// 23 "They finally send it back." - a capsule drifts down onto his front lawn
shot(51.35, 53.5, () => { const S = suburb(), h = hero(), an = antenna(h), cp = capsule(), hair = hairOf(h); S.sc.add(h, cp); tintSkin(h, SK, 0x6a5a5a, .3); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1)); h.position.set(1.2, 0, 1.2); h.rotation.y = -.5; const TD = L(53.2, 51.35);
  return t => { const k = clamp(t / TD), y = (1 - k) * 9; cp.position.set(-.3, y, 1.0); cp.rotation.z = Math.sin(t * 2) * .08 * (1 - k); cp.userData.chute.forEach(c => c.visible = t < TD + .1); h.setFace(t < TD ? 'happy' : 'shock'); pose(h, { armL: [-2.2, 0, .5], armR: [-2.2, 0, -.5], walk: t < TD ? 0 : 0 });
    const sh = t > TD ? .06 * Math.exp(-(t - TD) * 4) : .01; camAt(1.5, lerp(1.4, 1.1, k), 6.8, -.2, lerp(2.8, 1.0, k), 0, 50, t, sh); }; });
// 24 "It's on one percent." - the screen. 1%. His soul leaves.
shot(53.5, 55.6, () => { const S = suburb(), h = hero(), an = antenna(h), ph = bigPhone(1.0), cp = capsule(), hair = hairOf(h); S.sc.add(h, ph, cp); cp.userData.chute.forEach(c => c.visible = false); cp.position.set(-1.5, 0, .2); tintSkin(h, SK, 0x6a5a5a, .3); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1)); h.position.set(0, 0, 1.2);
  return t => { const T = window.__T; ph.userData.set(PCT(T)); h.setFace(PCT(T) > 1 ? 'happy' : 'dead'); pose(h, { armR: [-1.2, 0, .15], elbowR: -1.0, armL: [-1.2, 0, -.15], elbowL: -1.0, headTilt: -.1 }); const hp = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5); ph.position.copy(hp).add(V(0, .16, .05)); ph.rotation.set(-.2, 0, 0); an.userData.tip.material.color.setHex(0x3a2a2a);
    const c = HP(h), k = ss(.2, 1.8, t); camAt(lerp(.05, .4, k), lerp(ph.position.y + .05, c.y, k), lerp(ph.position.z + .55, c.z + 1.4, k), 0, lerp(ph.position.y, c.y - .25, k), c.z, 44, t, .006); }; });
// 25 "FUCKING GENIUS!" - callback: CPR on the phone again, on the lawn next to the space capsule
shot(55.6, 999, () => { const S = suburb(), h = hero(), an = antenna(h), ph = bigPhone(1.15), cp = capsule(), sw = sweat(S.sc, 12), hair = hairOf(h); S.sc.add(h, ph, cp); cp.userData.chute.forEach(c => c.visible = false); cp.position.set(-1.6, 0, -.2); tintSkin(h, SK, 0x6a5a5a, .3); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1)); h.position.set(0, 0, .8); ph.position.set(0, .03, 1.42); ph.rotation.x = -Math.PI / 2 + .35;
  return t => { cpr(h, t, 10); h.setFace('scream'); ph.userData.set(1); sweatUp(sw, h, t, 1); an.userData.tip.material.color.setHex(Math.floor(t * 8) % 2 ? 0xff3a3a : 0x3a2a2a); const k = ss(0, 1.4, t); camAt(lerp(.4, 2.2, k), lerp(1.0, 3.4, k), lerp(2.4, 4.8, k), 0, .5, 1.0, 48, t, .03); }; });

// ===================== RENDER =====================
window.__BLEEPS = [];
const built = new Map();
function vignette(k, col = '255,40,40') { if (k <= 0) return; const g = og.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${.55 * k})`); og.fillStyle = g; og.fillRect(0, 0, W, H); }
function flash(t, t0, d = .25, col = '255,255,255') { const q = t - t0; if (q < 0 || q > d) return; og.fillStyle = `rgba(${col},${.9 * (1 - q / d)})`; og.fillRect(0, 0, W, H); }
function battHud(t) { const p = PCT(t), lo = p <= 1, x = 60, y = 70, k = lo ? 1 + .06 * Math.max(0, Math.sin(t * 9)) : 1 + .08 * Math.max(0, Math.sin(t * 20)) * (p < 1000); og.save(); og.translate(x + 170, y + 60); og.scale(k, k); og.translate(-170, -60);
  og.fillStyle = 'rgba(0,0,0,.55)'; og.beginPath(); og.roundRect(0, 0, 340, 120, 30); og.fill(); og.strokeStyle = '#fff'; og.lineWidth = 8; og.strokeRect(26, 30, 120, 60); og.fillStyle = '#fff'; og.fillRect(146, 46, 12, 28);
  const blink = lo && Math.floor(t * 4) % 2; og.fillStyle = lo ? (blink ? '#ff2a3a' : '#7a1018') : p >= 1000 ? '#ffd23a' : '#5aff7a'; og.fillRect(34, 38, lo ? 10 : 104 * Math.min(1, p / 100), 44);
  og.fillStyle = lo ? '#ff4a5a' : p >= 1000 ? '#ffd23a' : '#5aff7a'; og.font = '900 64px Nunito'; og.textAlign = 'left'; og.fillText(p + '%', 178, 84); og.restore(); }
function ecg(t, t0, t1) { if (t < t0 || t > t1) return; og.save(); og.strokeStyle = '#5aff7a'; og.lineWidth = 9; og.lineJoin = 'round'; og.shadowColor = '#5aff7a'; og.shadowBlur = 18; og.beginPath(); const y0 = 290;
  for (let x = 0; x <= W; x += 6) { const ph = ((x / W) * 2.2 - t * 1.6) % 1, q = ph < 0 ? ph + 1 : ph; let y = y0; if (q > .4 && q < .44) y -= 120 * Math.sin((q - .4) / .04 * Math.PI); else if (q > .44 && q < .47) y += 60 * Math.sin((q - .44) / .03 * Math.PI); x ? og.lineTo(x, y) : og.moveTo(x, y); } og.stroke(); og.restore(); }
function rain(t, k = 1) { if (k <= 0) return; og.save(); og.strokeStyle = 'rgba(200,220,255,.55)'; og.lineWidth = 4; og.beginPath(); for (let i = 0; i < 140 * k; i++) { const x = (hash(i) * W * 1.3 + t * 300) % (W * 1.3) - W * .15, y = (hash(i + 99) * H + t * 2600 * (.8 + hash(i + 5) * .4)) % H; og.moveTo(x, y); og.lineTo(x - 18, y + 70); } og.stroke(); og.restore(); }
function callCard(t, t0, t1) { if (t < t0 || t > t1) return; const k = pop(t - t0), y = 330 + Math.sin(t * 30) * 4; og.save(); og.translate(W / 2, y); og.scale(k, k); og.fillStyle = 'rgba(20,24,34,.94)'; og.beginPath(); og.roundRect(-420, -150, 840, 300, 50); og.fill();
  og.fillStyle = '#9aa0ac'; og.font = '900 40px Nunito'; og.textAlign = 'center'; og.fillText('incoming call...', 0, -80); og.fillStyle = '#fff'; og.font = '900 110px Nunito'; og.fillText('NASA', 0, 30); for (const [x, c, s] of [[-250, '#e8423a', '✕'], [250, '#3ab86a', '✆']]) { og.fillStyle = c; og.beginPath(); og.arc(x, 90, 46 + (x > 0 ? Math.sin(t * 12) * 6 : 0), 0, 7); og.fill(); og.fillStyle = '#fff'; og.font = '900 54px Nunito'; og.fillText(s, x, 108); } og.restore(); }
function renderAt(t) { window.__T = t; let i = SH.findIndex((s, k) => t >= s.a && (k + 1 >= SH.length || t < SH[k + 1].a)); if (i < 0) i = 0; const s = SH[i];
  if (!built.has(i)) { for (const k of [...built.keys()]) if (k < i - 1) built.delete(k); const up = s.build(); built.set(i, { up, sc: window.__sc }); }
  const B = built.get(i); B.up(t - s.a); renderer.render(B.sc, cam); og.filter = 'saturate(1.22) contrast(1.06)'; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none';
  ecg(t, 0, F(4.05)); vignette(t < F(4.05) ? .55 + .25 * Math.sin(t * 9) : 0);
  rain(t, t > F(29.35) && t < F(49.3) && !(t > F(46.6) && t < F(47.95)) ? 1 : 0);
  bang(t, F(5.23), '1%', '#ff3a4a', W / 2, H * .22, -.06);
  bang(t, F(6.32), '3 DAYS', '#ffffff', W / 2, H * .22, .05);
  bang(t, F(10.6), '10 STEPS', '#ffd23a', W / 2, H * .2, -.05);
  bang(t, F(15.79), 'OFF', '#ffffff', W / 2, H * .22, .05);
  flash(t, F(21.64), .2); bang(t, F(21.64), 'SHATTER!', '#bfe8ff', W / 2, H * .22, -.06);
  bang(t, F(23.61), '1%', '#ff3a4a', W / 2, H * .22, -.06);
  bang(t, F(26.82), 'BLACKOUT', '#ffd23a', W / 2, H * .2, .05);
  bang(t, F(28.37), '1%', '#ff3a4a', W / 2, H * .22, -.06);
  flash(t, F(33.85), .35, '220,240,255'); bang(t, F(34.27), 'KRAKOOM!', '#9ae8ff', W / 2, H * .2, -.06);
  bang(t, F(37.17), 'ANTENNA', '#ff6a3a', W / 2, H * .2, .05);
  bang(t, F(40.48), '1000%', '#ffd23a', W / 2, H * .2, -.05);
  vignette(t > F(42.49) && t < F(43.6) ? 1 : 0);
  bang(t, F(45.59), 'LIFTOFF', '#ffffff', W / 2, H * .2, -.05);
  callCard(t, F(48.0), F(49.3));
  bang(t, F(50.07), 'MARS', '#ff8a4a', W / 2, H * .2, .05);
  bang(t, F(54.52), '1%', '#ff3a4a', W / 2, H * .22, -.06);
  bang(t, F(56.49), 'GENIUS', '#ffd23a', W / 2, H * .2, -.05);
  battHud(t); caption(t); }
window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .9); };
window.renderFrame = i => { renderAt(i / FPS); return out.toDataURL('image/jpeg', .92); };
window.frameCount = NF; window.ready = true;
