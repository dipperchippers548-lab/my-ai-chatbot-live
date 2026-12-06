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

// ===================== "You Sneeze So Hard..." (Semi-style: clear eye-level staging, crowds, in-world signs, captions only) =====================
const HERO = { ...DALE, skin: SK, pants: 0x2a3a5a, shoe: 0xe8423a };
const NURSE = { ...MOM, skin: 0xf0c8a0, hair: 0x6a3a1a, top: 0xf4f4f8, top2: 0xdcdce4, pants: 0xf08ab0, shoe: 0xf4f4f8 };
const CHIEF = { skin: 0xc98a64, hair: 0x2a1a14, top: 0x2a2a34, top2: 0x2a2a34, pants: 0x2a2a34, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x2a2a34, kind: 'cardigan' };
const CREW = { skin: 0x8a5a3a, hair: 0x16121a, top: 0xff8a1a, top2: 0xe8701a, pants: 0x2a3a5a, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x2a3a5a, kind: 'cardigan' };
FACES.ko = ctex(256, 256, g => { g.strokeStyle = '#16121a'; g.lineWidth = 10; g.lineCap = 'round'; for (const x of [88, 168]) { g.beginPath(); g.moveTo(x - 16, 104); g.lineTo(x + 16, 132); g.moveTo(x + 16, 104); g.lineTo(x - 16, 132); g.stroke(); } g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 190, 20, 14, 0, 0, 7); g.fill(); });
FACES.ahh = ctex(256, 256, g => { const e = x => { g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(x, 118, 18, 6, 0, 0, 7); g.fill(); }; e(88); e(168); g.fillStyle = '#3a2216'; g.save(); g.translate(88, 78); g.rotate(.35); g.fillRect(-24, -6, 48, 12); g.restore(); g.save(); g.translate(168, 78); g.rotate(-.35); g.fillRect(-24, -6, 48, 12); g.restore(); g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 192, 22, 26, 0, 0, 7); g.fill(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, 206, 12, 8, 0, 0, 7); g.fill(); });
FACES.choo = ctex(256, 256, g => { g.strokeStyle = '#16121a'; g.lineWidth = 10; g.lineCap = 'round'; for (const x of [88, 168]) { g.beginPath(); g.moveTo(x - 18, 108); g.lineTo(x + 4, 120); g.lineTo(x - 18, 132); g.stroke(); } g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 192, 34, 30, 0, 0, 7); g.fill(); g.fillStyle = '#e86a6a'; g.beginPath(); g.ellipse(128, 208, 18, 10, 0, 0, 7); g.fill(); });
const lvlTalk = (p, base, on) => { p.setFace(on && lvl(window.__T) > .25 ? base + 'talk' : base); };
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


// ---------- props ----------
function noseOf(p) { return p.userData.nose || (p.userData.nose = p.userData.head.children.find(m => m.isMesh && Math.abs(m.position.z - .29) < .01 && Math.abs(m.position.y - .24) < .01)); }
function setNose(p, k) { const n = noseOf(p); if (!n.userData.sm) { n.geometry = new THREE.IcosahedronGeometry(.045, 1); n.userData.sm = 1; } n.scale.setScalar(1 + k * 2.4); n.position.z = .29 + k * .1; n.position.y = .24 - k * .07; return n; }
function pepper() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .14, 14), new THREE.MeshStandardMaterial({ color: 0xdff0ff, roughness: .05, transparent: true, opacity: .55 })); b.position.y = .07; g.add(b); g.add(at(mesh(new THREE.CylinderGeometry(.04, .045, .1, 14), 0x2a2420), 0, .055, 0)); const cap = mesh(new THREE.SphereGeometry(.05, 14, 8, 0, 6.3, 0, 1.6), 0xc8ccd8); cap.material.metalness = .8; cap.material.roughness = .2; cap.position.y = .14; g.add(cap); return g; }
function medal() { const g = new THREE.Group(); for (const s of [-1, 1]) { const r = mesh(new THREE.BoxGeometry(.05, .2, .01), s < 0 ? 0xe8423a : 0x3a6ad8); r.position.set(s * .04, .1, 0); r.rotation.z = s * .25; g.add(r); } const d = mesh(new THREE.CylinderGeometry(.09, .09, .02, 20), 0xf2c230); d.rotation.x = Math.PI / 2; d.material.metalness = .7; d.material.roughness = .25; g.add(d); const c = scrCard(.13, .13, (x, w, h) => { x.fillStyle = '#f2c230'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill(); x.fillStyle = '#7a5a10'; x.font = `900 ${w * .22}px Nunito`; x.textAlign = 'center'; x.fillText('BRAVEST', w / 2, h * .48); x.fillText('STUDENT', w / 2, h * .72); }, 128); c.position.z = .012; g.add(c); return g; }
function birdM() { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(.07, 12, 10), 0x3a8ad8); b.scale.set(1, .9, 1.3); g.add(b); g.add(at(mesh(new THREE.SphereGeometry(.05, 12, 10), 0x3a8ad8), 0, .07, .07)); const bk = mesh(new THREE.ConeGeometry(.02, .06, 6), 0xf2b630); bk.rotation.x = Math.PI / 2; bk.position.set(0, .07, .13); g.add(bk);
  for (const s of [-1, 1]) { g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.012, 6, 6), basic(0x16121a)), s * .03, .09, .11)); const w = mesh(new THREE.BoxGeometry(.12, .01, .07), 0x2a6ab8); w.geometry.translate(s * .06, 0, 0); w.position.set(s * .05, .02, 0); g.add(w); g.userData['w' + s] = w; } return g; }
function nest() { const n = mesh(new THREE.TorusGeometry(.11, .045, 8, 16), 0x8a5a2a); n.rotation.x = Math.PI / 2; return n; }
function barrow() { const g = new THREE.Group(); const tray = mesh(new THREE.CylinderGeometry(.55, .4, .35, 4, 1, true), 0x3ab86a); tray.material.side = THREE.DoubleSide; tray.rotation.y = Math.PI / 4; tray.scale.set(1.3, 1, .9); tray.position.y = .55; g.add(tray); g.add(at(mesh(new THREE.BoxGeometry(.75, .04, .55), 0x2a9a5a), 0, .39, 0));
  const wh = mesh(new THREE.CylinderGeometry(.2, .2, .08, 14), 0x2a2a34); wh.rotation.x = Math.PI / 2; wh.position.set(.75, .2, 0); g.add(wh); for (const s of [-1, 1]) { const h = mesh(new THREE.CylinderGeometry(.025, .025, 1.3, 6), 0x8a5a34); h.rotation.z = Math.PI / 2 + .25; h.position.set(-.35, .55, s * .28); g.add(h); } return g; }
function helmetRed(p) { const g = new THREE.Group(); g.position.set(0, .44, -.02); p.userData.head.add(g); g.add(mesh(new THREE.SphereGeometry(.34, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xe8323a)); const br = mesh(new THREE.CylinderGeometry(.42, .44, .03, 18), 0xe8323a); g.add(br); g.add(at(mesh(new THREE.BoxGeometry(.14, .16, .03), 0xf2c230), 0, .14, .32)); return g; }
function nurseCap(p) { const c = mesh(new THREE.BoxGeometry(.26, .1, .12), 0xffffff); c.position.set(0, .63, .06); p.userData.head.add(c); const x = new THREE.Mesh(new THREE.PlaneGeometry(.06, .06), basic(0xe8423a)); x.position.set(0, .63, .121); p.userData.head.add(x); }
function earMuffs(p) { for (const s of [-1, 1]) { const m = mesh(new THREE.CylinderGeometry(.09, .09, .06, 14), 0x2a2a34); m.rotation.z = Math.PI / 2; m.position.set(s * .31, .27, 0); p.userData.head.add(m); } const b = mesh(new THREE.TorusGeometry(.32, .02, 6, 20, Math.PI), 0x2a2a34); b.position.set(0, .3, 0); p.userData.head.add(b); }
function wands(p) { return [0, 1].map(i => { const w = mesh(new THREE.CylinderGeometry(.03, .03, .4, 8), 0xff7a1a); w.material.emissive = new THREE.Color(0xff5a00); w.material.emissiveIntensity = .6; p.userData.arms[i].userData.hand.add(w); w.position.y = -.15; return w; }); }
function chiefDress(p) { helmetRed(p); const T = p.userData.torso; for (const y of [.12, .42]) T.add(at(mesh(new THREE.CylinderGeometry(.24 + (.42 - y) * .1, .24 + (.42 - y) * .1, .05, 10), 0xf2e05a), 0, y, 0)); return p; }
function plane(body = 0xf8f8fa, stripe = 0x3a6ad8, tail = 0xe8423a) { const g = new THREE.Group(); const f = mesh(new THREE.CylinderGeometry(.85, .85, 9, 20), body); f.rotation.z = Math.PI / 2; f.position.y = 2.7; f.material.roughness = .35; g.add(f);
  const nose = mesh(new THREE.SphereGeometry(.85, 20, 14), body); nose.scale.set(1.6, 1, 1); nose.position.set(-4.5, 2.7, 0); g.add(nose); const tc = mesh(new THREE.ConeGeometry(.85, 2.4, 20), body); tc.rotation.z = -Math.PI / 2; tc.position.set(5.6, 2.85, 0); g.add(tc);
  const st = mesh(new THREE.CylinderGeometry(.86, .86, 9, 20, 1, true, Math.PI * .45, Math.PI * .1), stripe); st.rotation.z = Math.PI / 2; st.position.y = 2.7; g.add(st); g.add(at(mesh(new THREE.CylinderGeometry(.86, .86, 9, 20, 1, true, -Math.PI * .55, Math.PI * .1), stripe), 0, 2.7, 0)); g.children.at(-1).rotation.z = Math.PI / 2;
  const fin = mesh(new THREE.BoxGeometry(1.6, 1.8, .12), tail); fin.position.set(5.2, 4.0, 0); fin.rotation.z = -.35; g.add(fin); g.add(at(mesh(new THREE.BoxGeometry(1.2, .1, 3.4), body), 5.4, 3.0, 0));
  const wing = mesh(new THREE.BoxGeometry(2.0, .14, 11), body); wing.position.set(.2, 2.25, 0); g.add(wing);
  for (let i = 0; i < 11; i++) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(.26, .3), basic(0x2a4a7a)); w.position.set(-3.4 + i * .7, 3.05, s * .84); w.rotation.y = s < 0 ? Math.PI : 0; g.add(w); }
  for (const s of [-1, 1]) { const ck = new THREE.Mesh(new THREE.PlaneGeometry(.6, .35), basic(0x1a2a4a)); ck.position.set(-5.4, 3.2, s * .5); ck.rotation.y = s * .9 + (s < 0 ? Math.PI : 0); g.add(ck); }
  for (const [x, z] of [[-3.6, 0], [.6, 1.1], [.6, -1.1]]) { g.add(at(mesh(new THREE.CylinderGeometry(.06, .06, 1.9, 6), 0x9aa0ac), x, 1.0, z)); const wh = mesh(new THREE.CylinderGeometry(.3, .3, .25, 14), 0x1c1c24); wh.rotation.x = Math.PI / 2; wh.position.set(x, .3, z); g.add(wh); }
  return g; }
// hero strapped under the wing as the engine, facing the tail
function mountHero(P, h) { P.add(h); const fl = new THREE.PointLight(0xfff4e8, 4, 5, 1.2); fl.position.set(1.6, 1.7, 2.6); P.add(fl); h.position.set(.3, .2, 2.6); h.rotation.y = Math.PI / 2; for (const dz of [-.18, .18]) P.add(at(mesh(new THREE.CylinderGeometry(.02, .02, .3, 4), 0x2a2a34), .3, 2.07, 2.6 + dz)); }
function engineHero(h, t, ex = {}) { pose(h, { armL: [-3.0, 0, .2], armR: [-3.0, 0, -.2], elbowL: 0, elbowR: 0, ...ex }); }
function lights2(sc, o) { return lights(sc, o); }
function sky(sc, top = '#5ab0ff', bot = '#cfeeff') { sc.background = ctex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }

// ---------- sets ----------
function classRoom() { const C = classroom(), sc = C.scene; for (const x of [-2.6, 2.6]) sc.add(at(mesh(new THREE.BoxGeometry(3.2, 3.6, .2), 0xf2d8a0), x, 1.8, 4.3)); sc.add(at(mesh(new THREE.BoxGeometry(2.0, 1.2, .2), 0xf2d8a0), 0, 3.0, 4.3));
  const ex = scrCard(.5, .2, (g, w, h) => { g.fillStyle = '#1a8a3a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 ${h * .7}px Nunito`; g.textAlign = 'center'; g.fillText('EXIT', w / 2, h * .78); }, 128); ex.position.set(0, 2.6, 4.19); ex.rotation.y = Math.PI; sc.add(ex);
  const bell = mesh(new THREE.SphereGeometry(.16, 14, 8, 0, 6.3, 0, 1.6), 0xe8323a); bell.rotation.x = Math.PI / 2; bell.position.set(-2.2, 2.7, -4.36); sc.add(bell); C.bell = bell; C.hero = person(HERO); C.hero.position.set(0, 0, -.25); C.hero.rotation.y = Math.PI; sc.add(C.hero); C.sc = sc; return C; }
function seatHero(C, t, ex = {}) { pose(C.hero, { armL: [-1.1, 0, .3], armR: [-1.1, 0, -.3], ...ex }); sitP(C.hero); C.hero.position.y = SEAT - .05; }
const brickT = ctex(256, 256, (g, w, h) => { g.fillStyle = '#b8543a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8d8c8'; g.lineWidth = 3; for (let y = 0; y < 16; y++) { g.beginPath(); g.moveTo(0, y * 16); g.lineTo(w, y * 16); g.stroke(); for (let x = 0; x < 8; x++) { const xx = x * 32 + (y % 2) * 16; g.beginPath(); g.moveTo(xx, y * 16); g.lineTo(xx, y * 16 + 16); g.stroke(); } } }); brickT.wrapS = brickT.wrapT = THREE.RepeatWrapping; brickT.repeat.set(6, 2);
function outdoor(sc, grass = 0x6cc85a) { sky(sc); sc.fog = new THREE.Fog(0xcfeeff, 30, 90); lights(sc, { ground: 0x7ab85a, hemi: 1.3, keyI: 2.6, pos: [5, 9, 7], size: 16 }); sc.add(at(mesh(new THREE.BoxGeometry(200, .2, 200), grass), 0, -.1, 0)); }
function schoolExt() { const sc = new THREE.Scene(); window.__sc = sc; outdoor(sc); sc.add(at(mesh(new THREE.BoxGeometry(40, .02, 8), 0xb8b8c0), 0, .01, 2));
  const b = new THREE.Mesh(new THREE.BoxGeometry(16, 5, 4), new THREE.MeshStandardMaterial({ map: brickT, roughness: .8 })); b.position.set(0, 2.5, -4); b.castShadow = b.receiveShadow = true; sc.add(b); sc.add(at(mesh(new THREE.BoxGeometry(16.4, .3, 4.4), 0xe8e0d0), 0, 5.1, -4));
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { if (r === 0 && (i === 3)) continue; const wv = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), basic(0x9ad8ff)); wv.position.set(-6.6 + i * 2.2, 1.6 + r * 2, -1.99); sc.add(wv); }
  sc.add(at(mesh(new THREE.BoxGeometry(2, 2.2, .1), 0x3a6ad8), 0, 1.1, -1.98)); const sg = scrCard(5, .7, (g, w, h) => { g.fillStyle = '#f8f6f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a3a6a'; g.font = `900 ${h * .6}px Nunito`; g.textAlign = 'center'; g.fillText('MIDDLE SCHOOL', w / 2, h * .76); }, 640); sg.position.set(0, 4.2, -1.94); sc.add(sg);
  sc.add(at(mesh(new THREE.CylinderGeometry(.06, .06, 7, 8), 0xc8ccd8), 6, 3.5, 1)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .9), basic(0xe8423a, { side: THREE.DoubleSide })); fl.position.set(6.7, 6.4, 1); sc.add(fl);
  const tr = new THREE.Group(); tr.position.set(-6, 0, 3.5); sc.add(tr); tr.add(at(mesh(new THREE.BoxGeometry(6, 1.6, 2.2), 0xe8323a), 0, 1.2, 0)); tr.add(at(mesh(new THREE.BoxGeometry(1.8, 1.4, 2.2), 0xe8323a), -3.4, 1.5, 0)); tr.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.2, .7), basic(0x9ad8ff)), -4.31, 1.8, 0)); tr.children.at(-1).rotation.y = -Math.PI / 2;
  tr.add(at(mesh(new THREE.BoxGeometry(5, .15, .5), 0xc8ccd8), .4, 2.15, 0)); for (const [x, z] of [[-3, 1.1], [-3, -1.1], [2, 1.1], [2, -1.1]]) { const w = mesh(new THREE.CylinderGeometry(.45, .45, .3, 14), 0x1c1c24); w.rotation.x = Math.PI / 2; w.position.set(x, .45, z); tr.add(w); } const lt = new THREE.Mesh(new THREE.BoxGeometry(.6, .2, .3), basic(0xff3a3a)); lt.position.set(-3.4, 2.3, 0); tr.add(lt);
  for (const [x, z] of [[-9.5, -1], [9.5, -1], [10, 3]]) { sc.add(at(mesh(new THREE.CylinderGeometry(.15, .2, 1.6, 6), 0x7a4a2a), x, .8, z)); sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(1.1, 1), .2, x), 0x4aa84a), x, 2.3, z)); }
  return { sc, light: lt }; }
function nurseRoom() { const sc = roomLP(0xd8eef4, 0xc8d8e0, 0xd8eef4); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0xd8eef4), 3.6, 2, 0));
  const bed = new THREE.Group(); bed.position.set(-.6, 0, -1.6); sc.add(bed); bed.add(at(mesh(new THREE.BoxGeometry(1.9, .75, .8), 0x8aa0b8), 0, .38, 0)); bed.add(at(mesh(new THREE.BoxGeometry(1.9, .12, .8), 0xf4f4f8), 0, .8, 0)); bed.add(at(mesh(new THREE.BoxGeometry(.5, .14, .7), 0xffffff), -.7, .92, 0));
  poster(sc, -2.2, 2.0, -2.49, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#16121a'; g.textAlign = 'center'; [['E', 60], ['F P', 38], ['T O Z', 26], ['L P E D', 18], ['P E C F D', 13]].forEach(([s, z], i) => { g.font = `900 ${z}px Nunito`; g.fillText(s, w / 2, 56 + i * 32); }); }, .6, .8);
  poster(sc, 1.0, 2.1, -2.49, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8423a'; g.fillRect(55, 40, 40, 110); g.fillRect(20, 75, 110, 40); g.fillStyle = '#16121a'; g.font = '900 22px Nunito'; g.textAlign = 'center'; g.fillText('NURSE', w / 2, 180); }, .5, .66);
  const win = new THREE.Group(); win.position.set(3.49, 1.8, -.5); win.rotation.y = -Math.PI / 2; sc.add(win); win.add(mesh(new THREE.BoxGeometry(1.5, 1.2, .1), 0xf8f6f0)); const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshBasicMaterial({ map: skyT })); gl.position.z = .06; win.add(gl);
  sc.add(at(mesh(new THREE.BoxGeometry(.8, 1.6, .5), 0xe8ecf0), 2.6, .8, -2.2)); return { sc, gl, win }; }
const skyT = ctex(256, 200, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4aa8ff'); gr.addColorStop(1, '#bfe6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#7ab85a'; g.fillRect(0, h * .7, w, h * .3); g.fillStyle = '#5a5a64'; g.fillRect(0, h * .78, w, h * .22); });
function poster(sc, x, y, z, draw, w = .6, h = .8) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: ctex(150, 200, draw), roughness: .6 })); p.position.set(x, y, z); sc.add(p); return p; }
function parking() { const sc = new THREE.Scene(); window.__sc = sc; outdoor(sc); sc.add(at(mesh(new THREE.BoxGeometry(30, .04, 14), 0x4a4a54), 0, .02, 0)); for (let i = -6; i < 7; i++) sc.add(at(mesh(new THREE.BoxGeometry(.08, .01, 2.4), 0xf4f4f0), i * 2.4, .045, -1));
  const b = new THREE.Mesh(new THREE.BoxGeometry(30, 5, 2), new THREE.MeshStandardMaterial({ map: brickT, roughness: .8 })); b.position.set(0, 2.5, -6); sc.add(b); for (let i = 0; i < 9; i++) { const wv = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), basic(i === 4 ? 0x16121a : 0x9ad8ff)); wv.position.set(-8 + i * 2, 2.6, -4.99); sc.add(wv); }
  const cars = [0x3a8ad8, 0x2a2a34, 0xe8423a, 0xf2f2f2, 0xf2b630].map((c, i) => { const m = carMesh(c); m.position.set(-4.8 + i * 2.4, 0, -1); m.scale.setScalar(.75); sc.add(m); return m; }); return { sc, cars }; }
function airport({ japan = false, summer = false } = {}) { const sc = new THREE.Scene(); window.__sc = sc; outdoor(sc, japan ? 0x7ac85a : 0x6cc85a); if (summer) sky(sc, '#3aa0ff', '#fff2c0');
  sc.add(at(mesh(new THREE.BoxGeometry(200, .04, 9), 0x4a4a54), 0, .02, 0)); for (let i = -20; i < 20; i++) sc.add(at(mesh(new THREE.BoxGeometry(2.2, .01, .2), 0xf4f4f0), i * 5, .045, 0)); for (const z of [-4.2, 4.2]) sc.add(at(mesh(new THREE.BoxGeometry(200, .01, .12), 0xf4f4f0), 0, .045, z));
  const term = new THREE.Group(); term.position.set(-6, 0, -16); sc.add(term); term.add(at(new THREE.Mesh(new THREE.BoxGeometry(24, 4, 5), new THREE.MeshStandardMaterial({ color: 0x7ac0e8, roughness: .1, metalness: .3 })), 0, 2, 0)); term.add(at(mesh(new THREE.BoxGeometry(25, .4, 6), 0xe8ecf0), 0, 4.2, 0));
  const ts = scrCard(8, 1.2, (g, w, h) => { g.fillStyle = '#2a3a6a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 ${h * .62}px Nunito`; g.textAlign = 'center'; g.fillText(japan ? 'TOKYO AIRPORT' : 'AIRPORT', w / 2, h * .74); }, 800); ts.position.set(0, 5.2, 2.6); term.add(ts);
  const tw = new THREE.Group(); tw.position.set(14, 0, -18); sc.add(tw); tw.add(at(mesh(new THREE.CylinderGeometry(.8, 1.1, 10, 10), 0xe8ecf0), 0, 5, 0)); tw.add(at(new THREE.Mesh(new THREE.CylinderGeometry(2, 1.6, 1.6, 10), new THREE.MeshStandardMaterial({ color: 0x5ab0e8, roughness: .1 })), 0, 10.6, 0));
  if (japan) { const fj = mesh(lowpoly(new THREE.ConeGeometry(22, 14, 12, 3), .3, 3), 0x6a7aa8); fj.position.set(10, 6, -70); sc.add(fj); const cap = mesh(new THREE.ConeGeometry(7.2, 4.6, 12), 0xf8f8fc); cap.position.set(10, 10.8, -66.5); sc.add(cap);
    for (let i = 0; i < 9; i++) { const x = -22 + i * 5.5; sc.add(at(mesh(new THREE.CylinderGeometry(.15, .2, 1.4, 6), 0x6a3a2a), x, .7, -8)); sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(1.2, 1), .2, i), 0xffa8c8), x, 2.2, -8)); } }
  return { sc, term }; }
function terminalIn(mode) { const sc = roomLP(0xe8ecf4, 0xd8dce4, 0xe8ecf4); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0xe8ecf4), 3.6, 2, 0));
  const bd = scrCard(2.4, 1.5, (g, w, h) => { g.fillStyle = '#16121a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23a'; g.font = `900 ${h * .11}px Nunito`; g.textAlign = 'left'; g.fillText('DEPARTURES', w * .04, h * .14); g.font = `900 ${h * .085}px Nunito`;
    const rows = mode === 'july' ? [['ALL FLIGHTS', 'CANCELLED', '#ff4a4a'], ['NEXT FLIGHT', 'JULY', '#ffd23a'], ['', '', ''], ['', '', '']] : [['TOKYO', 'DEPARTED', '#5aff7a'], ['PARIS', 'DEPARTED', '#5aff7a'], ['CAIRO', 'DEPARTED', '#5aff7a'], ['THE MOON', 'DEPARTED', '#5aff7a']];
    rows.forEach(([a, b, c], i) => { g.fillStyle = '#fff'; g.fillText(a, w * .04, h * (.32 + i * .17)); g.fillStyle = c; g.textAlign = 'right'; g.fillText(b, w * .96, h * (.32 + i * .17)); g.textAlign = 'left'; }); }, 640); bd.position.set(0, 2.45, -2.48); sc.add(bd);
  for (let i = 0; i < 5; i++) sc.add(at(mesh(new THREE.BoxGeometry(.6, .45, .5), 0x3a6ad8), -2 + i * .9, .23, -.5)); return { sc }; }
function homeRoom() { const sc = roomLP(0xf4e0a8, 0xb87a4a, 0xf4e0a8); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0xf4e0a8), 3.6, 2, 0));
  const ch = new THREE.Group(); ch.position.set(0, 0, -1.2); sc.add(ch); ch.add(at(mesh(lowpoly(new THREE.BoxGeometry(1.2, .5, 1.0, 2, 1, 2), .02, 4), 0x8a4a2a), 0, .3, 0)); ch.add(at(mesh(lowpoly(new THREE.BoxGeometry(1.2, 1.0, .3, 2, 2, 1), .02, 5), 0x7a3a20), 0, .9, -.4)); for (const s of [-1, 1]) ch.add(at(mesh(new THREE.BoxGeometry(.22, .7, 1.0), 0x7a3a20), s * .6, .5, 0));
  const cal = scrCard(.7, .8, (g, w, h, m) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8423a'; g.fillRect(0, 0, w, h * .3); g.fillStyle = '#fff'; g.font = `900 ${h * .2}px Nunito`; g.textAlign = 'center'; g.fillText(['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL'][m | 0] || 'JAN', w / 2, h * .23); g.fillStyle = '#c8ccd8'; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) g.fillRect(w * .08 + c * w * .145, h * .38 + r * h * .14, w * .1, h * .09); }, 200);
  cal.position.set(.75, 2.15, -2.48); sc.add(cal); const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), new THREE.MeshBasicMaterial({ map: skyT })); win.position.set(-1.5, 2.0, -2.48); sc.add(win);
  const boxes = [...Array(14)].map((_, i) => { const b = mesh(new THREE.BoxGeometry(.5, .06, .5), 0xd8b070); b.position.set(i % 2 ? -.95 : .95, .03 + Math.floor(i / 2) * .065, -1.0); b.rotation.y = hash(i) * .4; sc.add(b); return b; }); return { sc, cal, boxes }; }
function moon() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x05060e); sc.add(new THREE.HemisphereLight(0xffffff, 0x404048, 1.0)); const k = new THREE.DirectionalLight(0xffffff, 2.6); k.position.set(8, 6, 7); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15 }); sc.add(k);
  const gg = new THREE.PlaneGeometry(120, 120, 60, 60); gg.rotateX(-Math.PI / 2); const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.hypot(x, z) < 12 ? 0 : (hash(i) - .5) * .5 + Math.max(0, Math.hypot(x, z) - 30) * .15 * hash(i * 3)); } gg.computeVertexNormals(); const gr = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ color: 0xa8a8b0, roughness: 1, flatShading: true })); gr.receiveShadow = true; sc.add(gr);
  for (let i = 0; i < 14; i++) { const c = mesh(new THREE.TorusGeometry(.8 + hash(i) * 1.6, .18, 6, 20), 0x8a8a94); c.rotation.x = -Math.PI / 2; const a = hash(i + 2) * 6.28, r = 14 + hash(i + 5) * 20; c.position.set(Math.cos(a) * r, .05, Math.sin(a) * r - 6); c.scale.z = .4; sc.add(c); }
  const pos = []; for (let i = 0; i < 1400; i++) { const v = V(hash(i) - .5, Math.abs(hash(i + 1e3) - .3), hash(i + 2e3) - .5).normalize().multiplyScalar(70); pos.push(v.x, v.y, v.z); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sc.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .3 })));
  const earth = new THREE.Mesh(new THREE.IcosahedronGeometry(5, 3), new THREE.MeshStandardMaterial({ color: 0x2a6ad8, roughness: .6 })); earth.position.set(14, 22, -60); sc.add(earth); for (let i = 0; i < 9; i++) { const v = V(hash(i * 3) - .5, hash(i * 5) - .5, hash(i * 7) + .2).normalize(), c = mesh(lowpoly(new THREE.IcosahedronGeometry(1.2 + hash(i), 1), .3, i), 0x4ab84a); c.position.copy(earth.position).add(v.multiplyScalar(4.5)); c.scale.set(1, 1, .5); c.lookAt(earth.position); sc.add(c); }
  sc.add(at(mesh(new THREE.BoxGeometry(200, .04, 9), 0x4a4a54), 0, .03, 0)); for (let i = -20; i < 20; i++) sc.add(at(mesh(new THREE.BoxGeometry(2.2, .01, .2), 0xf4f4f0), i * 5, .055, 0));
  const term = new THREE.Group(); term.position.set(-6, 0, -16); sc.add(term); term.add(at(new THREE.Mesh(new THREE.BoxGeometry(24, 4, 5), new THREE.MeshStandardMaterial({ color: 0x7ac0e8, roughness: .1, metalness: .3 })), 0, 2, 0)); term.add(at(mesh(new THREE.BoxGeometry(25, .4, 6), 0xe8ecf0), 0, 4.2, 0));
  const ts = scrCard(8, 1.2, (g, w, h) => { g.fillStyle = '#2a3a6a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 ${h * .62}px Nunito`; g.textAlign = 'center'; g.fillText('AIRPORT', w / 2, h * .74); }, 800); ts.position.set(0, 5.2, 2.6); term.add(ts); return { sc }; }
function earthView() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x05060e); sc.add(new THREE.AmbientLight(0x404060, 1)); const k = new THREE.DirectionalLight(0xffffff, 3); k.position.set(-6, 3, 5); sc.add(k);
  const pos = []; for (let i = 0; i < 1600; i++) { const v = V(hash(i) - .5, hash(i + 1e3) - .5, hash(i + 2e3) - .5).normalize().multiplyScalar(60); pos.push(v.x, v.y, v.z); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sc.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .25 })));
  const earth = new THREE.Group(); sc.add(earth); earth.add(mesh(new THREE.IcosahedronGeometry(4, 4), 0x2a6ad8)); for (let i = 0; i < 18; i++) { const v = V(hash(i * 3) - .5, hash(i * 5) - .5, hash(i * 7) - .5).normalize(), c = mesh(lowpoly(new THREE.IcosahedronGeometry(.8 + hash(i) * .9, 1), .3, i), i % 5 ? 0x4ab84a : 0xf4f4f0); c.position.copy(v.multiplyScalar(3.7)); c.scale.set(1, 1, .45); c.lookAt(0, 0, 0); earth.add(c); }
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(4.3, 32, 24), basic(0x7ac8ff, { transparent: true, opacity: .18, depthWrite: false })));
  const pl = [...Array(40)].map((_, i) => { const p = plane(); p.scale.setScalar(.06); sc.add(p); const v = V(hash(i * 13) - .5, hash(i * 17) - .5, hash(i * 19) - .2).normalize(); p.userData.v = v; return p; }); return { sc, earth, pl }; }

// ===================== SHOTS (voice clock) =====================
// 0 "You sneeze so fucking hard..." - frame 1: mid-sneeze in a full classroom
shot(0, 1.85, () => { const C = classRoom(), sp = puffs(C.sc, 24, 0xe8f4ff, .45);
  return t => { const h = C.hero, ch = t > L(.3, 0); kidsIdle(C, t, ss(.3, .7, t)); h.setFace(t < L(.26, 0) ? 'ahh' : 'choo'); seatHero(C, t, { lean: ch ? .35 : -.3, armL: [-1.2, 0, .5], armR: [-1.2, 0, -.5], snap: true }); const c = HP(h); puffsUpd(sp, V(c.x, c.y - .15, c.z - .3), t, -.1, .5, ch ? .6 : 0, 1.6);
    sp.forEach((m, i) => { const q = (t * 1.6 + hash(i)) % 1; m.position.z = c.z - .3 - q * 1.6; });
    const k = ss(0, 1.8, t); camAt(lerp(.5, .3, k), 1.45, lerp(-3.0, -2.6, k), 0, 1.1, -.25, 50, t, ch ? .02 : .006); }; });
// 1 "...your desk slides out of the classroom." - wide: the desk rockets backward out the door
shot(1.85, 4.0, () => { const C = classRoom(); const D = C.desks[7]; const T0 = L(2.37, 1.85); const hit = [...C.desks, ...C.kids].filter(o => o && o !== D && Math.abs(o.position.x - D.position.x) < .6 && o.position.z > D.position.z + .3).map(o => ({ o, z: o.position.z, y: o.position.y, r: hash(o.id) }));
  return t => { const h = C.hero, k = Math.max(0, t - T0), z = -.3 + k * k * 4 + k * 3; D.position.z = z; h.position.z = z + .05; kidsIdle(C, t, 1); h.setFace('shock'); seatHero(C, t, { armL: [-2.6, 0, .4], armR: [-2.6, 0, -.4], snap: true }); h.position.z = z + .05;
    hit.forEach(q => { const dt = Math.max(0, (z - q.z + .6) / (k * 8 + 3 + 1e-3)); const g = z > q.z - .6 ? Math.min(.6, dt) : 0; q.o.position.y = q.y + g * 6 - g * g * 9; q.o.position.x = D.position.x + (q.r - .5) * g * 6 + (q.o.position.x - D.position.x) * 0; q.o.rotation.z = (q.r - .5) * g * 12; });
    camAt(.5, 1.8, lerp(-2.6, -2.0, ss(0, 1.5, t)), 0, 1.0, Math.min(z, 3.2), 50, t, .01); }; });
// 2 "So you, being a funkin' genius," - straight-on medium, back at his desk, confident
shot(4.0, 6.2, () => { const C = classRoom(); return t => { kidsIdle(C, t, 0); C.hero.setFace('smug'); seatHero(C, t, { armL: [-1.3, 0, .2], armR: [-1.3, 0, -.2], elbowL: -1.2, elbowR: -1.2 }); const c = HP(C.hero); camAt(0, c.y - .1, c.z - 1.6 + t * .08, 0, c.y - .2, c.z, 40, t, .004); }; });
// 3 "...hold the next one in to be polite." - pinches his nose, cheeks puffed, face going red
shot(6.2, 8.2, () => { const C = classRoom(); return t => { kidsIdle(C, t, 0); const h = C.hero; h.setFace('puff'); seatHero(C, t, { armR: [-2.4, 0, .35], elbowR: -2.0, armL: [-1.1, 0, .3], snap: true }); tintSkin(h, SK, 0xe85a4a, ss(0, 2, t) * .55); h.userData.head.scale.setScalar(1 + ss(0, 2, t) * .08 + Math.sin(t * 30) * .006);
    const c = HP(h); camAt(.45, c.y, c.z - 1.25, 0, c.y - .1, c.z, 42, t, .006); }; });
// 4 "It comes out your ears like a fucking fire alarm." - steam screams out both ears, the bell rings, kids cover their ears
shot(8.2, 11.4, () => { const C = classRoom(), st = [puffs(C.sc, 22, 0xffffff, .8), puffs(C.sc, 22, 0xffffff, .8)];
  return t => { const h = C.hero, on = t > L(8.86, 8.2); h.setFace('puff'); seatHero(C, t, { armR: [-2.4, 0, .35], elbowR: -2.0, armL: [-1.1, 0, .3], snap: true }); tintSkin(h, SK, 0xe85a4a, .6); h.updateMatrixWorld(true);
    st.forEach((ps, s) => { const e = h.userData.head.localToWorld(V(s ? .32 : -.32, .27, 0)), dir = s ? 1 : -1; ps.forEach((m, i) => { const q = (t * 2.4 + hash(i)) % 1; m.visible = on; m.position.set(e.x - dir * q * 1.6, e.y + q * .2 + Math.sin(i + t * 9) * .04, e.z + (hash(i + 3) - .5) * q * .3); m.scale.setScalar(.4 + q * 2); m.material.opacity = .8 * (1 - q); }); });
    C.kids.forEach((kd, i) => { pose(kd, { armL: on ? [-2.5, 0, 1.0] : [-1.1, 0, .3], armR: on ? [-2.5, 0, -1.0] : [-1.2, 0, -.3], elbowL: on ? -2.0 : -.22, elbowR: on ? -2.0 : -.22 }); sitP(kd); kd.setFace(on ? 'mad' : 'calm'); });
    C.bell.position.x = -2.2 + (on ? Math.sin(t * 90) * .015 : 0); const c = HP(h); camAt(0, 1.45, c.z - 2.3, 0, 1.2, c.z, 52, t, on ? .012 : .005); }; });
// 5 "The whole school evacuates." - outside: everyone pours out, fire truck lights flashing
shot(11.4, 13.35, () => { const S = schoolExt(), kids = [...Array(22)].map((_, i) => { const k = person(KID(i)); S.sc.add(k); return k; }), tch = adult(person(TEACH)); S.sc.add(tch);
  return t => { S.light.material.color.setHex(Math.floor(t * 6) % 2 ? 0xff3a3a : 0x5a1a1a); kids.forEach((k, i) => { const q = t * (1.4 + hash(i) * .6) - hash(i + 3) * 1.2; k.position.set((hash(i + 1) - .5) * 3 + q * (hash(i + 2) - .5) * 3, 0, -1.6 + Math.max(0, q) * 2.4); k.rotation.y = (hash(i + 2) - .5) * 1.2; k.visible = q > -.2; k.setFace(i % 3 ? 'shock' : 'puff'); pose(k, { walk: t * 10 + i, armL: [-2.6, 0, .4], armR: [-2.6, 0, -.4] }); });
    tch.position.set(2.5, 0, 1.0); tch.rotation.y = -.5; tch.setFace('shock'); pose(tch, { armR: [-2.0, 0, -.6] }); camAt(lerp(1, 2, t / 2), 1.7, 13, 0, 2.2, -2, 50, t, .006); }; });
// 6 "The fire chief gives you a medal." - kids clapping behind, the chief pins it on
shot(13.35, 15.3, () => { const S = schoolExt(), h = person(HERO), ch = chiefDress(adult(person(CHIEF))), md = medal(), kids = [...Array(8)].map((_, i) => { const k = person(KID(i + 3)); S.sc.add(k); k.position.set(-2.4 + i * .7, 0, 1.0 - (i % 2) * .6); return k; }); S.sc.add(h, ch, md); h.position.set(.6, 0, 3); h.rotation.y = -.35; ch.position.set(-.45, 0, 3.15); ch.rotation.y = .9; const TM = L(14.65, 13.35);
  return t => { h.setFace(t < TM ? 'calm' : 'happy'); pose(h, {}); ch.setFace('happy'); pose(ch, { armR: t < TM ? [-1.4, 0, -.1] : [-.2, 0, -.1], elbowR: -.4 }); kids.forEach((k, i) => { k.setFace('happy'); pose(k, { armL: [-1.4, -.5 + Math.sin(t * 20 + i) * .4, .2], armR: [-1.4, .5 - Math.sin(t * 20 + i) * .4, -.2], elbowL: -1.2, elbowR: -1.2 }); });
    h.updateMatrixWorld(true); const on = h.userData.torso.localToWorld(V(0, .38, .27)), hp = handPos(ch, 1); md.position.copy(t < TM ? hp : on); md.rotation.y = h.rotation.y; camAt(.4, 1.55, 6.2, .1, 1.3, 3, 40, t, .005); }; });
// 7 "The nurse says, 'Okay. Take a deep breath.'" - nurse's office, she talks (her line), eye chart on the wall
shot(15.3, 18.55, () => { const S = nurseRoom(), h = person(HERO), n = adult(person(NURSE)); nurseCap(n); S.sc.add(h, n); h.position.set(-.6, .48, -1.45); h.rotation.y = .5; n.position.set(.35, 0, -.95); n.rotation.y = -1.3;
  return t => { pose(h, { armL: [0, 0, .3], armR: [0, 0, -.3] }); sitP(h); h.position.y = .48; h.setFace('calm'); const T = window.__T; lvlTalk(n, 'calm', T > F(16.6)); pose(n, { armR: [-1.3, 0, .1], elbowR: -1.0 }); const k = ss(0, 3, t); camAt(lerp(1.4, 1.2, k), 1.5, lerp(2.4, 2.1, k), -.15, 1.3, -1.2, 50, t, .005); }; });
// 8 "So you do." - huge inhale, chest balloons
shot(18.55, 19.95, () => { const S = nurseRoom(), h = person(HERO); S.sc.add(h); h.position.set(-.6, .48, -1.45); h.rotation.y = .5;
  return t => { const k = ss(0, 1.3, t); pose(h, { armL: [0, 0, .3 + k * .6], armR: [0, 0, -.3 - k * .6], lean: -k * .25 }); sitP(h); h.position.y = .48; h.setFace('ahh'); h.userData.torso.scale.set(1 + k * .25, 1 + k * .08, 1 + k * .3); const c = HP(h); camAt(c.x + .5, c.y - .05, c.z + 1.3, c.x, c.y - .2, c.z, 42, t, .005); }; });
// 9 "AHHH-CHOO!" - the nurse goes straight out the window
shot(19.95, 21.35, () => { const S = nurseRoom(), h = person(HERO), n = adult(person(NURSE)), sp = puffs(S.sc, 26, 0xe8f4ff, .7), gl = parts(S.sc, 50, i => mesh(lowpoly(new THREE.TetrahedronGeometry(.05 + hash(i) * .05, 0), .01, i), 0xbfe8ff)); nurseCap(n); S.sc.add(h, n); h.position.set(-.6, .48, -1.45); h.rotation.y = 1.2; const TC = L(20.42, 19.95);
  return t => { const ch = t > TC; pose(h, { armL: [0, 0, .5], armR: [0, 0, -.5], lean: ch ? .4 : -.3, snap: true }); sitP(h); h.position.y = .48; h.setFace(ch ? 'choo' : 'ahh'); const c = HP(h); puffsUpd(sp, V(c.x + .3, c.y - .15, c.z), t, 0, .4, ch ? .6 : 0, 1.8); sp.forEach((m, i) => { const q = (t * 1.8 + hash(i)) % 1; m.position.x = c.x + .3 + q * 2.2; });
    const q = Math.max(0, t - TC), nx = .9 + q * q * 30 + q * 8; n.position.set(Math.min(nx, 6), Math.min(q * 2, 1.2), -.6); n.rotation.set(0, -1.0, -q * 6); n.visible = nx < 5; n.setFace(ch ? 'ko' : 'calm'); pose(n, { armL: ch ? [-2.8, 0, .4] : [0, 0, .12], armR: ch ? [-2.8, 0, -.4] : [0, 0, -.12], snap: true });
    burstUpd(gl, TC + .08, t, V(3.4, 1.8, -.5), V(3, 3, 3), 4, 2); gl.forEach(m => m.userData.v.x = Math.abs(m.userData.v.x) + .5); S.gl.material.color.setHex(t > TC + .08 ? 0x222228 : 0xffffff);
    if (!ch) camAt(.7, 1.3, -.3, -.6, 1.15, -1.45, 46, t, .006); else camAt(.4, 1.5, 1.6, 3.2, 1.5, -.5, 52, t, .05 * Math.exp(-q * 3) + .006); }; });
// 10 "The nurse is in the parking lot." - flat on a dented car roof
shot(21.35, 22.95, () => { const S = parking(), n = adult(person(NURSE)), gl = [...Array(30)].map((_, i) => { const m = mesh(lowpoly(new THREE.TetrahedronGeometry(.04 + hash(i) * .05, 0), .01, i), 0xbfe8ff); m.position.set(-1 + hash(i) * 3, .05, .5 + hash(i + 2) * 2); m.rotation.set(i, i * 2, 0); S.sc.add(m); return m; }); nurseCap(n); S.sc.add(n); layDown(n, 0, -1.25, Math.PI, .7); n.rotation.order = 'YXZ'; n.rotation.y = .4; S.cars[2].scale.y = .62;
  return t => { n.setFace('ko'); pose(n, { armL: [-2.8, 0, .6], armR: [-2.8, 0, -.6] }); camAt(lerp(2.2, 1.7, t / 1.1), 1.7, lerp(1.6, 1.2, t / 1.1), 0, .75, -1.2, 46, t, .005); }; });
// 11 "Fuck." / "I know." - two close-ups: the narrator says it, he agrees
shot(22.95, 24.75, () => { const S = nurseRoom(), h = person(HERO); S.sc.add(h); h.position.set(-.6, .48, -1.45); h.rotation.y = .3; const TK = L(24.0, 22.95);
  return t => { pose(h, { armL: [0, 0, .3], armR: [0, 0, -.3] }); sitP(h); h.position.y = .48; h.setFace(t < TK ? 'worried' : 'tired'); const c = HP(h); if (t < TK) camAt(c.x + .3, c.y, c.z + 1.4, c.x, c.y - .15, c.z, 42, t, .004); else camAt(c.x - .6, c.y - .05, c.z + 1.3, c.x, c.y - .05, c.z, 40, t, .004); }; });
// 12 "You get a job at the airport as a fucking jet engine." - strapped under the wing, ear muffs on
shot(24.75, 27.9, () => { const S = airport(), P = plane(), h = person(HERO); earMuffs(h); S.sc.add(P); mountHero(P, h); P.position.set(0, 0, -1); P.rotation.y = .0; const crew = [...Array(3)].map((_, i) => { const c = adult(person(CREW)); earMuffs(c); S.sc.add(c); c.position.set(-2.6 - i * 1.1, 0, 2.4 + i * .6); c.rotation.y = .6; return c; });
  return t => { engineHero(h, t); h.setFace('smug'); crew.forEach((c, i) => { c.setFace('calm'); pose(c, { armR: [-1.4, 0, -.2], elbowR: -.6 }); }); const k = ss(0, 3.1, t); camAt(lerp(3.4, 2.6, k), 1.3, lerp(5.2, 4.2, k), -.3, 1.4, 1.4, 50, t, .005); }; });
// 13 "'Ready for takeoff.'" - the ground crew guy says it, wands up
shot(27.9, 29.2, () => { const S = airport(), P = plane(), h = person(HERO), c = adult(person(CREW)); earMuffs(h); earMuffs(c); wands(c); S.sc.add(P, c); mountHero(P, h); P.position.set(0, 0, -1); c.position.set(6.5, 0, 2.6); c.rotation.y = -Math.PI / 2 + .5;
  return t => { engineHero(h, t); h.setFace('smug'); lvlTalk(c, 'calm', true); pose(c, { armL: [-3.0, 0, .3], armR: [-3.0, 0, -.3], elbowL: 0, elbowR: 0 }); const cp = HP(c); camAt(cp.x - 1.1, cp.y - .1, cp.z + 1.4, cp.x, cp.y - .25, cp.z, 44, t, .005); }; });
// 14 "You sniff the pepper. Choo." - close on him under the wing; the plane jolts and is gone
shot(29.2, 31.2, () => { const S = airport(), P = plane(), h = person(HERO), pp = pepper(), sm = puffs(S.sc, 30, 0xf4f4f8, .8); earMuffs(h); S.sc.add(P, pp); mountHero(P, h); P.position.set(0, 0, -1); const TC = L(30.75, 29.2);
  return t => { const ch = t > TC, q = Math.max(0, t - TC); P.position.x = -q * q * 40 - q * 10; h.setFace(t < L(29.76, 29.2) ? 'calm' : ch ? 'choo' : 'ahh'); engineHero(h, t, { armR: ch ? [-3.0, 0, -.2] : [-2.0, 0, .3], elbowR: ch ? 0 : -1.6, snap: true }); h.updateMatrixWorld(true); const hp = handPos(h, 1); pp.position.copy(hp); pp.visible = !ch; const c = HP(h);
    puffsUpd(sm, V(c.x + .4, c.y - .2, c.z), t, .2, .5, ch ? .8 : 0, 1.6); sm.forEach((m, i) => { const k = (t * 1.6 + hash(i)) % 1; m.position.x = c.x + .4 + k * 3; });
    if (!ch) camAt(c.x + 1.4, c.y - .1, c.z + .4, c.x, c.y - .15, c.z, 44, t, .004); else camAt(4, 1.8, 7, P.position.x * .4, 1.8, -1, 50, t, .05 * Math.exp(-q * 3)); }; });
// 15 "The plane lands in Japan in four seconds." - touches down in front of the snowy mountain
shot(31.2, 34.25, () => { const S = airport({ japan: true }), P = plane(), h = person(HERO), sg = scrCard(3, 1.2, (g, w, h_) => { g.fillStyle = '#16121a'; g.fillRect(0, 0, w, h_); g.fillStyle = '#fff'; g.font = `900 ${h_ * .3}px Nunito`; g.textAlign = 'center'; g.fillText('ARRIVALS', w / 2, h_ * .32); g.fillStyle = '#5aff7a'; g.font = `900 ${h_ * .26}px Nunito`; g.fillText('TOKYO 0:04', w / 2, h_ * .7); }, 400); earMuffs(h); S.sc.add(P, sg); mountHero(P, h); sg.position.set(-9, 2.6, 4.8); sg.rotation.y = .5;
  S.sc.add(at(mesh(new THREE.CylinderGeometry(.08, .08, 2.2, 6), 0x5a5a64), -9, 1.1, 4.7));
  return t => { const k = ss(0, 2.0, t); P.position.set(lerp(30, 0, k), lerp(6, 0, ss(0, 1.4, t)), -1); P.rotation.z = lerp(.15, 0, ss(0, 1.4, t)); engineHero(h, t); h.setFace('happy'); camAt(P.position.x - 9, 2.0, 12, P.position.x - 1, 2.6, -2, 50, t, .006); }; });
// 16 "Genius." - smug, under the wing, Japan behind
shot(34.25, 35.35, () => { const S = airport({ japan: true }), P = plane(), h = person(HERO); earMuffs(h); S.sc.add(P); mountHero(P, h); P.position.set(0, 0, -1);
  return t => { engineHero(h, t); h.setFace('smug'); const c = HP(h); camAt(c.x + 1.9, c.y - .15, c.z + .6, c.x, c.y - .2, c.z, 44, t, .004); }; });
// 17 "Wait. FUCK." - push into his face
shot(35.35, 37.05, () => { const S = airport({ japan: true }), P = plane(), h = person(HERO); earMuffs(h); S.sc.add(P); mountHero(P, h); P.position.set(0, 0, -1); const TF = L(36.0, 35.35);
  return t => { engineHero(h, t); h.setFace(t < TF ? 'calm' : 'shock'); const c = HP(h), z = t < TF ? ss(0, .3, t) * .2 : .2 + ss(TF, TF + .12, t) * .5; camAt(c.x + lerp(1.9, .85, z), c.y - .05, c.z + lerp(.6, .25, z), c.x, c.y - .1, c.z, 42, t, t > TF ? .02 : .004); }; });
// 18 "The next flight isn't until summer." - departures board: ALL FLIGHTS CANCELLED / NEXT FLIGHT JULY
shot(37.05, 39.4, () => { const S = terminalIn('july'), h = person(HERO), ppl = ['co1', 'co2', 'co3', 'dude', 'grandma'].map((k, i) => { const p = npc(k); S.sc.add(p); p.position.set(-2.4 + i * 1.2, 0, .6 + (i % 2) * .5); p.rotation.y = Math.PI + (hash(i) - .5) * .4; return p; }); earMuffs(h); S.sc.add(h); h.position.set(.2, 0, .9); h.rotation.y = Math.PI;
  return t => { h.setFace('shock'); pose(h, {}); ppl.forEach((p, i) => { p.setFace(i % 2 ? 'mad' : 'tired'); pose(p, { armL: [0, 0, .3], armR: i % 2 ? [-2.2, 0, -.5] : [0, 0, -.12] }); }); const k = ss(0, 2.3, t); camAt(lerp(-.3, .2, k), 1.5, lerp(3.2, 2.9, k), 0, 1.95, -2.4, 52, t, .004); }; });
// 19 "Perfect. Every day you hold it in, it gets stronger." - he grins, rubs his hands, then clamps his nose shut
shot(39.4, 43.2, () => { const S = terminalIn('july'), h = person(HERO); earMuffs(h); S.sc.add(h); h.position.set(0, 0, .2); const TH = L(41.0, 39.4);
  return t => { const hold = t > TH; h.setFace(hold ? 'puff' : 'smug'); pose(h, hold ? { armR: [-2.4, 0, .35], elbowR: -2.0 } : { armL: [-1.2, -.5 + Math.sin(t * 16) * .2, .3], armR: [-1.2, .5 - Math.sin(t * 16) * .2, -.3], elbowL: -1.5, elbowR: -1.5 }); tintSkin(h, SK, 0xe85a4a, hold ? ss(TH, TH + 1.5, t) * .5 : 0); setNose(h, hold ? ss(TH, TH + 2.5, t) * .2 : 0);
    const c = HP(h), k = ss(0, 3.8, t); camAt(lerp(.6, .2, k), c.y - .1, c.z + lerp(2.0, 1.3, k), 0, c.y - .2, c.z, 42, t, .004); }; });
// 20 "So you don't sneeze for six fucking months." - in his chair, calendar flipping, pizza boxes piling up, nose growing
shot(43.2, 46.25, () => { const S = homeRoom(), h = person(HERO); S.sc.add(h); h.position.set(0, .12, -1.15);
  return t => { const k = ss(0, 2.9, t), m = Math.min(6, Math.floor(k * 7)); if (S.cal.userData.m !== m) { S.cal.userData.draw(m); S.cal.userData.m = m; } S.boxes.forEach((b, i) => b.visible = i < k * 14); h.setFace('puff'); pose(h, { armR: [-2.4, 0, .35], elbowR: -2.0, armL: [-.6, 0, .3] }); sitP(h); h.position.y = .2; tintSkin(h, SK, 0xe85a4a, .5); setNose(h, .2 + k * .8);
    camAt(lerp(.6, .3, k), 1.5, lerp(2.6, 2.3, k), .2, 1.45, -1.4, 48, t, .004); }; });
// 21 "Your nose gets so big a bird moves in." - a nest on his giant nose, a bird lands
shot(46.25, 49.35, () => { const S = homeRoom(), h = person(HERO), b = birdM(), ns = nest(); S.sc.add(h, b); h.position.set(0, .12, -1.15); setNose(h, 1); noseOf(h).add(ns); ns.position.set(0, .04, 0); ns.scale.setScalar(.14); const TL = L(47.9, 46.25);
  return t => { h.setFace('puff'); pose(h, { armL: [-.6, 0, .3], armR: [-.6, 0, -.3] }); sitP(h); h.position.y = .2; tintSkin(h, SK, 0xe85a4a, .5); h.updateMatrixWorld(true); const np = noseOf(h).localToWorld(V(0, .05, 0)), q = ss(0, TL, t); b.position.copy(np.clone().add(V(lerp(1.6, 0, q), lerp(1.0, .07, q), lerp(.4, 0, q)))); b.rotation.y = -1.2 * (1 - q); const fl = q < 1 ? Math.sin(t * 40) * .9 : 0; b.userData.w1.rotation.z = fl; b.userData['w-1'].rotation.z = -fl;
    const c = HP(h); camAt(c.x + .5, c.y + .15, c.z + 1.7, c.x, c.y + .05, c.z + .2, 44, t, .004); }; });
// 22 "They roll you to the airport in a fucking wheelbarrow." - two crew push him across the tarmac
shot(49.35, 52.5, () => { const S = airport({ summer: true }), w = barrow(), h = person(HERO), b = birdM(), ns = nest(), crew = [0, 1].map(() => { const c = adult(person(CREW)); earMuffs(c); S.sc.add(c); return c; }); S.sc.add(w, b); w.add(h); h.position.set(-.05, .3, 0); h.rotation.y = Math.PI / 2; setNose(h, 1); noseOf(h).add(ns); ns.position.set(0, .04, 0); ns.scale.setScalar(.14); const P = plane(); P.position.set(4, 0, -6); S.sc.add(P);
  return t => { const x = lerp(-6, 2, t / 3.1); w.position.set(x, 0, 3); w.rotation.z = .1; h.setFace('puff'); pose(h, { armL: [-.6, 0, .6], armR: [-.6, 0, -.6] }); sitP(h); h.updateMatrixWorld(true); b.position.copy(noseOf(h).localToWorld(V(0, .07, 0)));
    crew.forEach((c, i) => { c.position.set(x - 1.5, 0, 3 + (i ? .35 : -.35)); c.rotation.y = Math.PI / 2; c.setFace('tired'); pose(c, { walk: t * 8 + i * 3, armL: [-1.0, 0, .1], armR: [-1.0, 0, -.1] }); });
    camAt(x + 1.0, 1.4, 6.8, x - .3, 1.0, 3, 46, t, .005); }; });
// 23 "Six months later." - summer sun, same plane, he's strapped back under the wing
shot(52.5, 54.0, () => { const S = airport({ summer: true }), P = plane(), h = person(HERO), b = birdM(), ns = nest(); earMuffs(h); S.sc.add(P, b); mountHero(P, h); P.position.set(0, 0, -1); setNose(h, 1); noseOf(h).add(ns); ns.position.set(0, .04, 0); ns.scale.setScalar(.14);
  return t => { engineHero(h, t); h.setFace('puff'); h.updateMatrixWorld(true); b.position.copy(noseOf(h).localToWorld(V(0, .07, 0))); const k = ss(0, 1.5, t); camAt(lerp(4.2, 3.2, k), 1.4, lerp(5.6, 4.6, k), .3, 1.4, 1.4, 50, t, .005); }; });
// 24 "'Ready for takeoff.'" - callback: same crew guy, same line
shot(54.0, 55.3, () => { const S = airport({ summer: true }), P = plane(), h = person(HERO), c = adult(person(CREW)); earMuffs(h); earMuffs(c); wands(c); S.sc.add(P, c); mountHero(P, h); P.position.set(0, 0, -1); setNose(h, 1); c.position.set(6.5, 0, 2.6); c.rotation.y = -Math.PI / 2 + .5;
  return t => { engineHero(h, t); h.setFace('puff'); lvlTalk(c, 'calm', true); pose(c, { armL: [-3.0, 0, .3], armR: [-3.0, 0, -.3], elbowL: 0, elbowR: 0 }); const cp = HP(c); camAt(cp.x - 1.1, cp.y - .1, cp.z + 1.4, cp.x, cp.y - .25, cp.z, 44, t, .005); }; });
// 25 "You sniff the pepper." - callback close-up, giant nose
shot(55.3, 56.68, () => { const S = airport({ summer: true }), P = plane(), h = person(HERO), pp = pepper(); earMuffs(h); S.sc.add(P, pp); mountHero(P, h); P.position.set(0, 0, -1); setNose(h, 1);
  return t => { h.setFace(t < .4 ? 'puff' : 'ahh'); engineHero(h, t, { armR: [-2.0, 0, .3], elbowR: -1.6 }); h.updateMatrixWorld(true); pp.position.copy(handPos(h, 1)); const c = HP(h); camAt(c.x + 1.45, c.y + .3, c.z - .25, c.x, c.y - .05, c.z, 44, t, .004); }; });
// 26 "AHHHHHH-CHOOOO!" - the big one
shot(56.68, 58.25, () => { const S = airport({ summer: true }), P = plane(), h = person(HERO), sm = puffs(S.sc, 60, 0xf4f4f8, .85); earMuffs(h); S.sc.add(P); mountHero(P, h); P.position.set(0, 0, -1); setNose(h, 1); const TC = L(57.15, 56.68);
  return t => { const ch = t > TC, q = Math.max(0, t - TC); h.setFace(ch ? 'choo' : 'ahh'); engineHero(h, t, { lean: ch ? .3 : -.4, snap: true }); setNose(h, ch ? .6 : 1); const c = HP(h); puffsUpd(sm, V(c.x, c.y, c.z), t, 1, 1.2, ch ? .85 : 0, 1.4); sm.forEach((m, i) => { const k = (t * 1.4 + hash(i)) % 1; m.position.x = c.x + .4 + k * 8; m.scale.setScalar(1 + k * 6); });
    if (!ch) camAt(c.x + 1.4, c.y + .3, c.z - .25, c.x, c.y - .05, c.z, 44, t, .01); else camAt(5, 2.2, 10, .5, 2.0, 0, 54, t, .12 * Math.exp(-q * 2) + .01); }; });
// 27 "Every plane on Earth takes off at once." - every plane on the field lifts off together...
shot(58.25, 59.7, () => { const S = airport({ summer: true }), ps = [...Array(7)].map((_, i) => { const p = plane([0xf8f8fa, 0xf2f2f2, 0xfff2e0][i % 3], [0x3a6ad8, 0xe8423a, 0x3ab86a][i % 3], [0xe8423a, 0x3a6ad8, 0xf2b630][i % 3]); p.position.set(-20 + (i % 4) * 12, 0, -1 - Math.floor(i / 4) * 12); S.sc.add(p); return p; });
  return t => { ps.forEach((p, i) => { const q = Math.max(0, t - .1 - hash(i) * .2); p.position.y = q * q * 9; p.position.x = -20 + (i % 4) * 12 - q * q * 14; p.rotation.z = -Math.min(.35, q * .5); }); camAt(-4, 2.0 + t * 2, 24, 0, 4 + t * 4, -6, 54, t, .02); }; });
// 28 ...seen from space, planes streaming off the planet
shot(59.7, 61.0, () => { const S = earthView(); return t => { S.earth.rotation.y = t * .1; S.pl.forEach((p, i) => { const r = 4 + ((t * .8 + hash(i) * .5) % 1.6) * 3; p.position.copy(p.userData.v).multiplyScalar(r); p.lookAt(p.userData.v.clone().multiplyScalar(r * 2)); p.rotateY(Math.PI / 2); }); camAt(0, 2, 14 - t, 0, 0, 0, 46, t, .005); }; });
// 29 "The airport is now on the moon." - the whole airport, Earth in the sky
shot(61.0, 63.08, () => { const S = moon(), ps = [0, 1, 2].map(i => { const p = plane(); p.position.set(-8 + i * 11, 0, -1 - i * 3); p.rotation.z = (hash(i) - .5) * .1; S.sc.add(p); return p; }); return t => { const k = ss(0, 2, t); camAt(lerp(-10, -6, k), 3, 20, 0, 5, -12, 52, t, .004); }; });
// 30 "And you still need to sneeze." - on the moon, giant nose twitching
shot(63.08, 65.05, () => { const S = moon(), P = plane(), h = person(HERO), b = birdM(), ns = nest(); earMuffs(h); S.sc.add(P, b); mountHero(P, h); P.position.set(0, 0, -1); setNose(h, 1); noseOf(h).add(ns); ns.position.set(0, .04, 0); ns.scale.setScalar(.14);
  return t => { engineHero(h, t); h.setFace(Math.floor(t * 3) % 2 ? 'ahh' : 'puff'); setNose(h, 1 + Math.sin(t * 25) * .05); h.updateMatrixWorld(true); b.position.copy(noseOf(h).localToWorld(V(0, .07, 0))); const c = HP(h); camAt(c.x + 1.8 - t * .12, c.y + .32, c.z - .3, c.x, c.y, c.z, 44, t, .004); }; });
// 31 "FUCKING GENIUS!" - grinning, close
shot(65.05, 999, () => { const S = moon(), P = plane(), h = person(HERO), b = birdM(), ns = nest(); earMuffs(h); S.sc.add(P, b); mountHero(P, h); P.position.set(0, 0, -1); setNose(h, 1); noseOf(h).add(ns); ns.position.set(0, .04, 0); ns.scale.setScalar(.14);
  return t => { engineHero(h, t); h.setFace('happy'); h.updateMatrixWorld(true); b.position.copy(noseOf(h).localToWorld(V(0, .07, 0))); const c = HP(h); camAt(c.x + 1.45 - t * .1, c.y + .3, c.z - .25, c.x, c.y, c.z, 44, t, .004); }; });

// ===================== RENDER (captions only, like Semi) =====================
window.__BLEEPS = [];
const built = new Map();
function renderAt(t) { window.__T = t; let i = SH.findIndex((s, k) => t >= s.a && (k + 1 >= SH.length || t < SH[k + 1].a)); if (i < 0) i = 0; const s = SH[i];
  if (!built.has(i)) { for (const k of [...built.keys()]) if (k < i - 1) built.delete(k); const up = s.build(); built.set(i, { up, sc: window.__sc }); }
  const B = built.get(i); B.up(t - s.a); renderer.render(B.sc, cam); og.filter = 'saturate(1.15) contrast(1.04)'; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none'; caption(t); }
window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .9); };
window.renderFrame = i => { renderAt(i / FPS); return out.toDataURL('image/jpeg', .92); };
window.frameCount = NF; window.ready = true;
