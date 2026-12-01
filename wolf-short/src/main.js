// HOW TO ESCAPE A WOLF — first-person 3D short, rendered frame by frame (deterministic: everything is a function of t)
'use strict';
const W = 1080, H = 1920, FPS = 30;

// ---------------------------------------------------------------- timeline (video seconds)
const LINES = [
  ['How to escape a wolf.', 0.0, 1.494],
  ["Right. First thing you're going to need... is a gun.", 1.598, 4.29],
  ['Yes. A fucking gun.', 4.395, 5.966],
  ['Now, once you see that thing coming at you,', 6.07, 8.31],
  ['shoot it in the legs.', 8.414, 9.655],
  ["Fuck. He's not dead yet.", 10.059, 11.683],
  ["Run. Run like your nan's just found your search history.", 11.787, 14.716],
  ['Turn around. Empty the whole bloody thing.', 14.821, 17.186],
  ["Brilliant. He's brought his mates.", 18.191, 20.063],
  ['Part two. If you survive.', 20.167, 21.92],
];
const T = {
  duration: 22.5, previewEnd: 1.6, previewFrom: 15.3,
  gunPop: 4.12, admire: [4.4, 5.75], aim: 5.95,
  wolfOut: 6.0, charge: 6.55, legShot: 9.0, getUp: [10.25, 10.95], snarl: [10.95, 11.85],
  turn: [11.8, 12.2], run: [12.1, 14.9], glance: [13.45, 14.15], spin: [14.85, 15.25],
  death: 16.78, lookDown: [16.9, 17.3], reveal: [17.95, 18.7], endCard: 20.1,
  shots: [8.72, 9.0, 9.27, 15.4, 15.6, 15.8, 16.0, 16.2, 16.4, 16.6, 16.78],
  hits: [9.0, 15.6, 15.8, 16.0, 16.2, 16.4, 16.6, 16.78],
  clicks: [17.45, 17.75],
};
window.TIMELINE = { T, LINES };

// ---------------------------------------------------------------- helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const kf = (keys, t) => { // [[t,v],...] eased
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ss(keys[i - 1][0], keys[i][0], t));
  return keys[keys.length - 1][1];
};
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hgt = (x, z) => Math.sin(x * .05) * 1.2 + Math.cos(z * .04 + 1) * 1.5 + Math.sin((x + z) * .02) * 2;
const sinceShot = (t, list = T.shots) => { let best = 99; for (const s of list) if (t >= s) best = Math.min(best, t - s); return best; };

// ---------------------------------------------------------------- renderer + scene
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xb9dcff, 90, 420);

const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec3 p;void main(){float h=clamp(p.y,0.,1.);vec3 top=vec3(.12,.42,.92);vec3 mid=vec3(.42,.72,1.);vec3 hor=vec3(.85,.94,1.);vec3 c=mix(hor,mid,smoothstep(0.,.18,h));c=mix(c,top,smoothstep(.18,.7,h));gl_FragColor=vec4(c,1.);}' }));
scene.add(sky);
scene.add(new THREE.HemisphereLight(0xbfe3ff, 0x4a7a2a, 0.95));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.4); sun.position.set(-30, 50, 20); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 45, bottom: -45, far: 200 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
scene.add(sun); scene.add(sun.target);

// ground
{
  const g = new THREE.PlaneGeometry(900, 900, 300, 300); g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position, cols = [];
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, hgt(x, z)); const t = .5 + .5 * Math.sin(x * .3) * Math.cos(z * .27); const c = new THREE.Color().setHSL(.28 + t * .02, .6, .22 + t * .05 + rnd() * .03); cols.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); m.receiveShadow = true; scene.add(m);
}
// grass
{
  const blade = new THREE.ConeGeometry(.06, .5, 3); blade.translate(0, .25, 0);
  const N = 200000, gm = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0x5fae3a, roughness: .8 }), N);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    let x, z; if (i < N * .8) { x = (rnd() - .5) * 30; z = -32 + rnd() * 58; } else { x = (rnd() - .5) * 90; z = -60 + rnd() * 120; }
    e.set((rnd() - .5) * .5, rnd() * 6, (rnd() - .5) * .5); q.setFromEuler(e); const k = .35 + rnd() * .5; sc.set(k, k * (.7 + rnd() * .8), k);
    v.set(x, hgt(x, z) - .02, z); m.compose(v, q, sc); gm.setMatrixAt(i, m); gm.setColorAt(i, c.setHSL(.25 + rnd() * .06, .6, .32 + rnd() * .18));
  }
  gm.receiveShadow = true; scene.add(gm); window.grassMesh = gm;
}
// trees
const trunkM = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: .9 });
function tree(x, z, k, type) {
  const grp = new THREE.Group();
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.25 * k, .4 * k, 3 * k, 8), trunkM); tr.position.y = 1.5 * k; tr.castShadow = true; grp.add(tr);
  const hue = .26 + rnd() * .07;
  if (type) for (let j = 0; j < 3; j++) { const c = new THREE.Mesh(new THREE.ConeGeometry((2.4 - j * .6) * k, 2.6 * k, 9), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(.36, .5, .22 + j * .03), roughness: .8, flatShading: true })); c.position.y = (3 + j * 1.4) * k; c.castShadow = c.receiveShadow = true; grp.add(c); }
  else for (let j = 0; j < 5; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((1.3 + rnd() * .7) * k, 1), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(hue, .55, .3 + rnd() * .1), roughness: .85, flatShading: true })); b.position.set((rnd() - .5) * 1.8 * k, (3.6 + rnd() * 1.6) * k, (rnd() - .5) * 1.8 * k); b.castShadow = b.receiveShadow = true; grp.add(b); }
  grp.position.set(x, hgt(x, z), z); grp.rotation.y = rnd() * 6; scene.add(grp);
}
// the tree line the wolf comes out of (gap at x≈-2)
for (const [x, z, k, ty] of [[-5.5, -27, 1.4, 0], [2.5, -28, 1.5, 1], [-10, -31, 1.4, 1], [7, -30, 1.3, 0], [-15, -28, 1.5, 0], [12, -29, 1.6, 1], [-1, -34, 1.5, 0]]) tree(x, z, k, ty);
for (let i = 0; i < 110; i++) { const z = -42 - rnd() * 90, x = (rnd() - .5) * (40 + (-z) * 1.2); tree(x, z, .9 + rnd() * 1.3, rnd() < .45 ? 1 : 0); }
for (let i = 0; i < 70; i++) { const z = 30 + rnd() * 70, x = (rnd() - .5) * (40 + z * 1.2); tree(x, z, .9 + rnd() * 1.3, rnd() < .45 ? 1 : 0); }
for (let i = 0; i < 60; i++) { const z = -40 + rnd() * 70, s = rnd() < .5 ? -1 : 1, x = s * (16 + rnd() * 40); tree(x, z, .9 + rnd() * 1.2, rnd() < .45 ? 1 : 0); }
for (let i = 0; i < 9; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(.29, .5, .3 + rnd() * .06), roughness: 1 })); h.scale.set(60 + rnd() * 60, 14 + rnd() * 16, 40); h.position.set(-200 + i * 50 + rnd() * 20, -4, -170 - rnd() * 60); scene.add(h); }
for (let i = 0; i < 7; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(.29, .5, .3 + rnd() * .06), roughness: 1 })); h.scale.set(60 + rnd() * 60, 14 + rnd() * 16, 40); h.position.set(-180 + i * 60 + rnd() * 20, -4, 180 + rnd() * 50); scene.add(h); }
// clouds
const clouds = [];
{
  const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, emissive: 0xffffff, emissiveIntensity: .25 });
  const cloud = (x, y, z, k) => { const c = new THREE.Group(); for (let j = 0; j < 7; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((2 + rnd() * 2) * k, 1), cm); b.position.set((j - 3) * 2.2 * k, rnd() * 1.5 * k, (rnd() - .5) * 2 * k); b.scale.y = .75; c.add(b); } c.position.set(x, y, z); c.userData.x = x; scene.add(c); clouds.push(c); };
  cloud(-25, 48, -110, 2); cloud(30, 62, -140, 2.4); cloud(-5, 80, -160, 2.8); cloud(45, 38, -120, 1.6); cloud(-50, 70, -150, 2.2);
  cloud(20, 50, 120, 2.2); cloud(-30, 66, 150, 2.6); cloud(50, 80, 170, 2.4);
}

// ---------------------------------------------------------------- wolf
// smooth lofted mesh along a path of rings: rings = [[x,y,z,w,h],...]; colorFn(i/n, s=sin(theta), c=cos(theta)) -> THREE.Color
function loft(rings, ref, colorFn, seg = 18) {
  const pos = [], col = [], idx = [], n = rings.length, R = new THREE.Vector3(...ref);
  const C = rings.map(r => new THREE.Vector3(r[0], r[1], r[2]));
  for (let i = 0; i < n; i++) {
    const T = new THREE.Vector3().subVectors(C[Math.min(n - 1, i + 1)], C[Math.max(0, i - 1)]).normalize();
    const U = R.clone().addScaledVector(T, -R.dot(T)).normalize(), V = new THREE.Vector3().crossVectors(T, U).normalize();
    for (let j = 0; j <= seg; j++) {
      const th = j / seg * Math.PI * 2, s = Math.sin(th), c = Math.cos(th);
      const p = C[i].clone().addScaledVector(U, rings[i][4] * s).addScaledVector(V, rings[i][3] * c);
      pos.push(p.x, p.y, p.z); const k = colorFn(i / (n - 1), s, c); col.push(k.r, k.g, k.b);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const sph = (r, ws = 12, hs = 9) => new THREE.SphereGeometry(r, ws, hs);
function makeWolf(shade = 0) {
  const C = (h, s, l) => new THREE.Color().setHSL(h, s, Math.max(.03, l + shade));
  const DARK = C(.07, .25, .07), MID = C(.075, .14, .2), GREY = C(.08, .1, .33), LIGHT = C(.1, .28, .6);
  const mix = (a, b, k) => a.clone().lerp(b, clamp(k));
  const coat = (s, belly = .55) => s > .1 ? mix(MID, DARK, (s - .1) / .5) : mix(MID, LIGHT, (-s + .05) / (belly + .05));
  const furM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .93 });
  const solid = c => new THREE.MeshStandardMaterial({ color: c, roughness: .93 });
  const nose = new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: .3 });
  const mouthM = new THREE.MeshStandardMaterial({ color: 0x6a1420, roughness: .6 }), toothM = new THREE.MeshStandardMaterial({ color: 0xfbf6e6, roughness: .35 });
  const eyeM = new THREE.MeshStandardMaterial({ color: 0xffc21a, emissive: 0xffa000, emissiveIntensity: .7, roughness: .25 });
  const pupilM = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: .2 });
  const add = (parent, geo, mat, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); m.castShadow = true; parent.add(m); return m; };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  // body: rump -> waist -> deep chest -> shoulders
  const B = [[0, .06, -.64, .01, .01], [0, .06, -.6, .1, .11], [0, .06, -.52, .15, .17], [0, .06, -.4, .165, .2], [0, .07, -.25, .145, .175], [0, .05, -.08, .165, .22], [0, .02, .12, .19, .27], [0, .03, .3, .2, .285], [0, .09, .44, .185, .26], [0, .15, .54, .15, .2], [0, .19, .6, .1, .13], [0, .2, .63, .01, .01]];
  add(body, loft(B, [0, 1, 0], (u, s) => { let k = coat(s); if (u > .6 && s < .1) k = mix(k, LIGHT, (u - .6) * 3); return k; }, 24), furM);
  // neck
  const neck = new THREE.Group(); neck.position.set(0, .18, .52); body.add(neck);
  add(neck, loft([[0, -.05, -.06, .01, .01], [0, -.03, -.04, .14, .17], [0, .02, .08, .14, .16], [0, .06, .18, .11, .12], [0, .08, .24, .01, .01]], [0, 1, 0], (u, s) => s > .3 ? mix(MID, DARK, s) : mix(GREY, LIGHT, -s * 1.5 + .2), 20), furM);
  // head
  const head = new THREE.Group(); head.position.set(0, .1, .2); neck.add(head);
  const Hd = [[0, .01, -.14, .01, .01], [0, .015, -.11, .095, .095], [0, .015, -.04, .13, .12], [0, .005, .04, .12, .105], [0, -.015, .1, .085, .08], [0, -.025, .16, .06, .062], [0, -.03, .24, .047, .048], [0, -.03, .29, .036, .035], [0, -.03, .31, .01, .01]];
  add(head, loft(Hd, [0, 1, 0], (u, s, c) => { if (u > .45) return s > .55 ? DARK : s < -.2 ? LIGHT : GREY; return s > .5 ? mix(GREY, DARK, (s - .5) * 3) : s < -.1 ? LIGHT : GREY; }, 22), furM);
  for (const sd of [-1, 1]) add(head, loft([[0, 0, -.06, .01, .01], [0, 0, -.03, .05, .06], [0, -.01, .04, .05, .055], [0, -.02, .1, .01, .01]], [0, 1, 0], () => LIGHT, 12), furM, [sd * .1, -.05, .0], [1, 1, 1], [0, sd * .35, sd * -.2]); // cheek ruff
  add(head, sph(.028, 16, 12), nose, [0, -.018, .31], [1.2, .85, 1]);
  const jaw = new THREE.Group(); jaw.position.set(0, -.06, .07); head.add(jaw);
  add(jaw, loft([[0, -.01, -.02, .01, .01], [0, -.012, .0, .055, .03], [0, -.01, .12, .04, .022], [0, -.008, .2, .027, .016], [0, -.006, .225, .01, .01]], [0, 1, 0], () => LIGHT, 14), furM);
  add(jaw, sph(1, 14, 10), mouthM, [0, .006, .11], [.032, .01, .1]);
  const tooth = new THREE.ConeGeometry(.008, .034, 6);
  for (const x of [-.026, .026]) { add(head, tooth, toothM, [x, -.068, .255], [1, 1, 1], [Math.PI, 0, 0]); add(jaw, tooth, toothM, [x * .85, .018, .18]); add(head, tooth, toothM, [x * 1.15, -.068, .19], [.7, .6, .7], [Math.PI, 0, 0]); }
  for (const x of [-.012, .012]) add(head, tooth, toothM, [x, -.066, .285], [.6, .55, .6], [Math.PI, 0, 0]);
  add(head, sph(1, 14, 10), mouthM, [0, -.058, .17], [.036, .01, .1]);
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group(); ear.position.set(s * .07, .085, -.04); ear.rotation.z = -s * .25; head.add(ear);
    add(ear, new THREE.ConeGeometry(.055, .16, 4), solid(DARK), [0, .075, 0], [1, 1, .45], [0, Math.PI / 4, 0]);
    add(ear, new THREE.ConeGeometry(.032, .1, 4), solid(LIGHT), [0, .062, .014], [1, 1, .3], [0, Math.PI / 4, 0]);
    ears.push(ear);
    add(head, sph(.02, 14, 10), eyeM, [s * .058, .028, .105], [1, .7, 1]);
    add(head, sph(.01, 10, 8), pupilM, [s * .062, .028, .121], [.55, 1, 1]);
    add(head, new THREE.BoxGeometry(.065, .016, .035), solid(DARK), [s * .052, .05, .105], [0, 0, s * .5]); // angry brow
  }
  // legs
  const legs = [], legCol = (u, s) => mix(s > 0 ? MID : GREY, LIGHT, (u - .3) * 1.6);
  for (const [front, s] of [[1, 1], [1, -1], [0, 1], [0, -1]]) {
    const hip = new THREE.Group(); hip.position.set(s * .11, -.02, front ? .3 : -.42); body.add(hip);
    if (front) add(hip, loft([[0, .12, 0, .01, .01], [0, .08, 0, .075, .09], [0, -.05, 0, .07, .075], [0, -.2, .0, .048, .05], [0, -.33, .0, .038, .04], [0, -.36, 0, .01, .01]], [0, 0, 1], (u, sn) => mix(GREY, MID, u * .4), 14), furM);
    else add(hip, loft([[0, .14, .02, .01, .01], [0, .1, .02, .08, .13], [0, -.06, -.02, .075, .11], [0, -.2, -.05, .045, .05], [0, -.33, -.07, .036, .036], [0, -.36, -.07, .01, .01]], [0, 0, 1], (u) => mix(MID, GREY, u), 14), furM);
    const knee = new THREE.Group(); knee.position.set(0, front ? -.33 : -.33, front ? 0 : -.07); hip.add(knee);
    add(knee, loft([[0, .03, 0, .01, .01], [0, .015, 0, .038, .04], [0, -.15, .0, .03, .032], [0, -.3, .01, .028, .03], [0, -.33, .02, .01, .01]], [0, 0, 1], legCol, 12), furM);
    add(knee, sph(1, 14, 10), solid(LIGHT), [0, -.335, .03], [.042, .028, .07]); // paw
    legs.push({ hip, knee, front, s, off: front ? (s > 0 ? 0 : .12) : (s > 0 ? .52 : .62) });
  }
  // bushy tail
  const tail = new THREE.Group(); tail.position.set(0, .1, -.58); body.add(tail);
  add(tail, loft([[0, 0, .03, .01, .01], [0, 0, 0, .045, .045], [0, -.005, -.12, .07, .075], [0, -.01, -.26, .075, .08], [0, -.01, -.4, .06, .06], [0, -.01, -.5, .03, .03], [0, -.01, -.54, .01, .01]], [0, 1, 0], (u, s) => u > .75 ? DARK : s > .2 ? mix(MID, DARK, s) : GREY, 16), furM);
  scene.add(root);
  return { root, body, neck, head, jaw, ears, legs, tail, eyeM };
}

// pose: st = {x,z,yaw,phase,run(0..1),lie(0..1),snarl(0..1),jerk,lieSide}
function poseWolf(w, st) {
  const run = st.run || 0, lie = st.lie || 0, sn = st.snarl || 0, a0 = st.phase * Math.PI * 2;
  w.root.position.set(st.x, hgt(st.x, st.z), st.z); w.root.rotation.y = st.yaw;
  const bob = Math.sin(2 * a0) * .06 * run, breathe = Math.sin(st.t * 6) * .006;
  w.body.position.y = lerp(lerp(.8, .72, sn) + bob + breathe, .24, lie);
  w.body.rotation.set(lerp(Math.sin(a0) * .09 * run + sn * .06, 0, lie) + (st.jerkX || 0), 0, lie * (st.lieSide || 1) * 1.45 + (st.jerkZ || 0));
  for (const L of w.legs) {
    const a = a0 + L.off * Math.PI * 2;
    let hip, knee;
    if (L.front) { hip = .6 * Math.sin(a); knee = .9 * Math.max(0, Math.sin(a + 1.3)); }
    else { hip = .65 * Math.sin(a) + .15; knee = -1.0 * Math.max(0, Math.sin(a - .9)) - .3; }
    const standHip = L.front ? -.05 * sn : .2 + .1 * sn, standKnee = L.front ? 0 : -.35;
    const lieHip = L.front ? -.5 + L.s * .1 : .5, lieKnee = L.front ? .4 : -.5;
    L.hip.rotation.x = lerp(lerp(standHip, hip, run), lieHip, lie);
    L.knee.rotation.x = lerp(lerp(standKnee, knee, run), lieKnee, lie);
  }
  w.neck.rotation.x = lerp(lerp(-.05 + Math.sin(a0 + 1) * .1 * run, .45, sn), .15, lie);
  w.head.rotation.x = lerp(lerp(.05, -.25, sn), .1, lie) + (st.headX || 0);
  w.head.rotation.y = st.headY || 0;
  w.jaw.rotation.x = Math.max(st.jaw || 0, sn * (.42 + .06 * Math.sin(st.t * 23)), run * .25);
  for (const e of w.ears) e.rotation.x = lerp(0, -.7, Math.max(sn, run * .6));
  w.tail.rotation.x = lerp(lerp(-.85, -.15, run), -.5, sn) + lie * .6;
  w.tail.rotation.y = Math.sin(a0 * 1) * .25 * run + Math.sin(st.t * 3) * .08 * (1 - run);
}

const wolf = makeWolf(0);
const mates = [makeWolf(-.06), makeWolf(.04), makeWolf(-.02)];
for (const m of mates) m.eyeM.emissiveIntensity = 1.6;

// ---------------------------------------------------------------- player motion
const runSpeed = t => 6.5 * ss(T.run[0], T.run[0] + .45, t) * (1 - ss(T.run[1] - .4, T.run[1], t));
const zTable = []; { let z = 0; for (let i = 0; i <= T.duration * 1000; i++) { zTable.push(z); z += runSpeed(i / 1000) / 1000; } }
const playerZ = t => zTable[clamp(Math.round(t * 1000), 0, zTable.length - 1)];
const PZEND = zTable[zTable.length - 1];
const runAmt = t => runSpeed(t) / 6.5;
const stepPhase = t => { let p = 0; for (let i = 0; i < Math.round(t * 200); i++) p += runAmt(i / 200) * 2.9 / 200; return p; };  // cycles (2 steps per cycle)
const stepCache = []; for (let i = 0; i <= T.duration * FPS + 2; i++) stepCache.push(stepPhase(i / FPS));
const stepAt = t => { const f = t * FPS, i = Math.floor(f); return lerp(stepCache[clamp(i, 0, stepCache.length - 1)], stepCache[clamp(i + 1, 0, stepCache.length - 1)], f - i); };
window.FOOTSTEPS = (() => { const out = []; let k = 1; for (let i = 0; i < T.duration * 200; i++) { const p = stepPhase(i / 200) * 2; if (p >= k) { out.push(+(i / 200).toFixed(3)); k++; } } return out; })();

// main wolf state over time
function wolfState(t) {
  const st = { t, x: -2, z: -34, yaw: 0, phase: 0, run: 0, lie: 0, snarl: 0, lieSide: 1 };
  const zCharge = tt => -24 + 7.75 * Math.max(0, tt - T.charge);   // reaches -5 at legShot
  if (t < T.wolfOut) { st.z = -31; st.x = -1.5; return st; }
  if (t < T.legShot) {
    const walk = clamp((t - T.wolfOut) / (T.charge - T.wolfOut));
    st.z = t < T.charge ? -27 + 3 * walk : zCharge(t);
    st.x = lerp(-1.5, -.7, ss(T.charge, T.legShot, t));
    st.yaw = .04; st.run = ss(T.charge - .1, T.charge + .25, t); st.phase = Math.max(0, t - T.charge) * 2.6 + walk * .6;
    st.snarl = (1 - st.run) * ss(T.wolfOut, T.wolfOut + .3, t);
    return st;
  }
  if (t < T.getUp[0]) {
    const k = ss(T.legShot, T.legShot + .45, t), slide = 1 - Math.pow(1 - clamp((t - T.legShot) / .45), 2);
    st.z = zCharge(T.legShot) + 1.0 * slide; st.x = -.7 + .15 * slide; st.yaw = .04 + .5 * k;
    st.run = 1 - k; st.phase = (T.legShot - T.charge) * 2.6 + slide * .4; st.lie = k; st.lieSide = -1;
    st.headX = Math.sin(t * 30) * .03 * ss(10.0, 10.1, t);  // twitch
    return st;
  }
  const z0 = -5 + 1.0, x0 = -.55;
  if (t < T.turn[1] + .05) {
    st.z = z0; st.x = x0; st.yaw = lerp(.54, 0, ss(T.getUp[0], T.getUp[1], t)); st.lie = 1 - ss(T.getUp[0], T.getUp[1], t); st.lieSide = -1;
    st.snarl = ss(T.getUp[1] - .2, T.snarl[0] + .15, t); st.headY = Math.sin(t * 7) * .1 * st.snarl;
    return st;
  }
  // chase: wolf runs at the player from z0 toward player; at T.death collapses
  const chaseStart = T.turn[1] + .05;
  const PZ = playerZ(T.run[1]);
  const zc = tt => tt < T.spin[1] ? lerp(z0, PZ - 5, (tt - chaseStart) / (T.spin[1] - chaseStart)) * 1 : lerp(PZ - 5, PZ - 2.6, (tt - T.spin[1]) / (T.death - T.spin[1]));
  if (t < T.death) {
    st.z = zc(t); st.x = lerp(x0, -.45, ss(chaseStart, T.spin[1], t)); st.run = ss(chaseStart, chaseStart + .25, t); st.phase = (t - chaseStart) * 2.6;
    const h = T.hits.filter(s => s > 15 && t >= s).map(s => t - s); const jk = h.length ? Math.exp(-Math.min(...h) * 14) : 0;
    st.jerkX = -.25 * jk; st.jerkZ = .15 * jk * (h.length % 2 ? 1 : -1); st.z -= .3 * jk;
    return st;
  }
  const k = clamp((t - T.death) / .5), slide = 1 - Math.pow(1 - k, 2);
  st.z = zc(T.death) + 1.0 * slide; st.x = -.45 + .15 * slide; st.run = 1 - ss(T.death, T.death + .3, t); st.phase = (T.death - chaseStart) * 2.6 + slide * .3;
  st.lie = ss(T.death, T.death + .35, t); st.lieSide = -1; st.headX = .3 * st.lie;
  return st;
}
window.WOLF_DEATH_Z = null;

// ---------------------------------------------------------------- camera + first-person rig
const camera = new THREE.PerspectiveCamera(72, W / H, .03, 1000); scene.add(camera);
const viewRig = new THREE.Group(); camera.add(viewRig);
const skinM = new THREE.MeshStandardMaterial({ color: 0xe2a77f, roughness: .6 });
const sleeveM = new THREE.MeshStandardMaterial({ color: 0x3e4a38, roughness: .9 });
const cuffM = new THREE.MeshStandardMaterial({ color: 0x323c2d, roughness: .9 });
function makeHand(s) { // s=+1 right, -1 left. local: fingers -z, back of hand +y
  const g = new THREE.Group();
  const add = (p, geo, mat, pos, sc = [1, 1, 1], rot = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.scale.set(...sc); m.rotation.set(...rot); m.castShadow = false; p.add(m); return m; };
  add(g, sph(1, 16, 12), skinM, [0, 0, -.045], [.047, .019, .052]);
  add(g, new THREE.CylinderGeometry(.026, .028, .06, 12), skinM, [0, 0, .02], [1.25, .8, 1], [Math.PI / 2, 0, 0]);
  const fingers = [];
  [[-.03, .044, .036], [-.01, .049, .039], [.01, .046, .037], [.03, .036, .03]].forEach(([x, l1, l2], i) => {
    const f = new THREE.Group(); f.position.set(s * x, 0, -.088 + Math.abs(x) * .25); g.add(f);
    const c1 = new THREE.CapsuleGeometry(.0105 - i * .0006, l1 - .02, 3, 8); c1.rotateX(-Math.PI / 2); c1.translate(0, 0, -l1 / 2 + .004);
    add(f, c1, skinM, [0, 0, 0]);
    const j = new THREE.Group(); j.position.z = -l1 + .006; f.add(j);
    const c2 = new THREE.CapsuleGeometry(.0095 - i * .0006, l2 - .018, 3, 8); c2.rotateX(-Math.PI / 2); c2.translate(0, 0, -l2 / 2 + .004);
    add(j, c2, skinM, [0, 0, 0]);
    fingers.push({ f, j });
  });
  const th = new THREE.Group(); th.position.set(-s * .04, -.008, -.022); th.rotation.set(0, s * .7, -s * .3); g.add(th);
  const tg = new THREE.CapsuleGeometry(.012, .035, 3, 8); tg.rotateX(-Math.PI / 2); tg.translate(0, 0, -.03); add(th, tg, skinM, [0, 0, 0]);
  const thJ = new THREE.Group(); thJ.position.z = -.055; th.add(thJ);
  const tg2 = new THREE.CapsuleGeometry(.0105, .02, 3, 8); tg2.rotateX(-Math.PI / 2); tg2.translate(0, 0, -.017); add(thJ, tg2, skinM, [0, 0, 0]);
  g.scale.setScalar(1.15); viewRig.add(g);
  // sleeve + forearm
  const sleeve = add(viewRig, new THREE.CylinderGeometry(.052, .06, 1, 14), sleeveM, [0, 0, 0]);
  const cuff = add(viewRig, new THREE.CylinderGeometry(.054, .054, 1, 14), cuffM, [0, 0, 0]);
  const wrist = add(viewRig, new THREE.CylinderGeometry(.03, .036, 1, 12), skinM, [0, 0, 0]);
  return { g, fingers, th, thJ, sleeve, cuff, wrist, s };
}
const RH = makeHand(1), LH = makeHand(-1);
function setCurl(h, c) { h.fingers.forEach((F, i) => { F.f.rotation.x = -c * 1.45; F.j.rotation.x = -c * 1.55; }); h.th.rotation.set(-.25 * c, h.s * lerp(.7, .12, c), -h.s * .3); h.thJ.rotation.x = -.25 * c; }
const Y = new THREE.Vector3(0, 1, 0), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
function placeCyl(m, a, b, rScale = 1) { tmpA.subVectors(b, a); const L = tmpA.length(); m.position.copy(a).addScaledVector(tmpA, .5); m.quaternion.setFromUnitVectors(Y, tmpA.normalize()); m.scale.set(rScale, L, rScale); }
function updateArm(h, elbow) {
  const w = h.g.position; const back = new THREE.Vector3(0, 0, .05).applyQuaternion(h.g.quaternion).add(w); // wrist joint behind palm
  const dir = new THREE.Vector3().subVectors(elbow, back).normalize();
  const cuffStart = back.clone().addScaledVector(dir, .045), cuffEnd = back.clone().addScaledVector(dir, .075);
  placeCyl(h.wrist, back, cuffStart.clone().addScaledVector(dir, .01)); placeCyl(h.cuff, cuffStart, cuffEnd); placeCyl(h.sleeve, cuffEnd.clone().addScaledVector(dir, -.005), elbow);
}

// pistol (child of right hand)
const gun = new THREE.Group();
{
  const metal = new THREE.MeshStandardMaterial({ color: 0x5d636d, roughness: .3, metalness: .55 }), black = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: .55, metalness: .2 });
  const add = (geo, mat, p, r = [0, 0, 0], parent = gun) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); parent.add(m); return m; };
  gun.userData.slide = new THREE.Group(); gun.add(gun.userData.slide);
  add(new THREE.BoxGeometry(.03, .034, .19), metal, [0, .03, -.06], [0, 0, 0], gun.userData.slide);
  for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(.031, .026, .004), black, [0, .031, .015 + i * .008], [0, 0, 0], gun.userData.slide); // serrations
  add(new THREE.BoxGeometry(.006, .01, .008), black, [0, .051, -.148], [0, 0, 0], gun.userData.slide); // front sight
  add(new THREE.BoxGeometry(.018, .01, .008), black, [0, .051, .025], [0, 0, 0], gun.userData.slide);  // rear sight
  add(new THREE.BoxGeometry(.012, .012, .03), metal, [.0, .028, -.03], [0, 0, 0], gun.userData.slide);  // (inner)
  add(new THREE.BoxGeometry(.028, .022, .16), black, [0, .003, -.065]);
  add(new THREE.BoxGeometry(.029, .115, .046), black, [0, -.052, .012], [-.28, 0, 0]);
  add(new THREE.TorusGeometry(.019, .004, 6, 14, Math.PI), black, [0, -.012, -.04], [0, Math.PI / 2, Math.PI]);
  add(new THREE.BoxGeometry(.004, .02, .006), metal, [0, -.012, -.035], [.3, 0, 0]);
  const mz = new THREE.CylinderGeometry(.0075, .0075, .01, 10); mz.rotateX(Math.PI / 2); add(mz, new THREE.MeshBasicMaterial({ color: 0x050505 }), [0, .03, -.152]);
  gun.position.set(-.052, -.028, -.07); gun.rotation.set(0, 0, Math.PI / 2); gun.userData.base = 1.2;
  RH.g.add(gun);
}
// muzzle flash
const flashTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(.25, 'rgba(255,220,120,.95)'); g.addColorStop(.6, 'rgba(255,140,30,.45)'); g.addColorStop(1, 'rgba(255,90,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const flash = new THREE.Group(); flash.position.set(0, .03, -.2); gun.add(flash);
{
  const fm = new THREE.MeshBasicMaterial({ map: flashTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const p1 = new THREE.Mesh(new THREE.PlaneGeometry(.22, .22), fm); flash.add(p1);
  for (const r of [0, Math.PI / 2]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.1, .34), fm); p.rotation.set(Math.PI / 2, 0, r); p.position.z = -.08; flash.add(p); }
}
const flashLight = new THREE.PointLight(0xffb347, 0, 9, 1.5); flash.add(flashLight);
const casings = []; { const cg = new THREE.CylinderGeometry(.0045, .0045, .02, 8), cm = new THREE.MeshStandardMaterial({ color: 0xd6a740, metalness: .9, roughness: .25 }); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(cg, cm); viewRig.add(m); casings.push(m); } }
// sparkle for the gun pop
const sparkTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); x.fillStyle = '#fff6b0'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(0, -60); x.lineTo(8, 0); x.lineTo(0, 60); x.lineTo(-8, 0); x.fill(); } return new THREE.CanvasTexture(c); })();
const sparks = []; for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); viewRig.add(s); sparks.push(s); }
// dust puffs on hits
const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const puffs = []; for (let i = 0; i < 24; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xb9ad98, transparent: true, depthWrite: false })); scene.add(s); puffs.push(s); }

// hand poses (camera space). rot = [x,y,z]
const P = {
  idleR: { p: [.15, -.36, -.48], r: [-.55, .25, -1.15], c: .35 },
  idleL: { p: [-.15, -.36, -.48], r: [-.55, -.25, 1.15], c: .35 },
  lowR: { p: [.13, -.33, -.5], r: [-.4, .1, -Math.PI / 2], c: 1 },
  admireR: { p: [.03, -.2, -.46], r: [.15, .75, -Math.PI / 2 - .25], c: 1 },
  aimR: { p: [.06, -.17, -.5], r: [.02, .02, -Math.PI / 2], c: 1 },
  aimL: { p: [.008, -.195, -.485], r: [.12, -.55, Math.PI / 2 - .1], c: .95 },
  downR: { p: [.08, -.3, -.5], r: [-.45, .05, -Math.PI / 2], c: 1 },
  downL: { p: [-.14, -.37, -.48], r: [-.6, -.2, 1.25], c: .5 },
};
const mixPose = (a, b, k) => ({ p: a.p.map((v, i) => lerp(v, b.p[i], k)), r: a.r.map((v, i) => lerp(v, b.r[i], k)), c: lerp(a.c, b.c, k) });
function chain(keys, t) { // keys: [[time, pose], ...] eased
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return mixPose(keys[i - 1][1], keys[i][1], ss(keys[i - 1][0], keys[i][0], t));
  return keys[keys.length - 1][1];
}
function runPose(base, side, t) { const s = Math.sin(stepAt(t) * Math.PI * 2) * side; return { p: [base.p[0], base.p[1] + .055 * s, base.p[2] - .07 * s], r: [base.r[0] + .35 * s, base.r[1], base.r[2]], c: base.c }; }

// ---------------------------------------------------------------- frame
const yawKeys = [[0, 0], [1.6, 0], [2.3, .32], [2.9, .32], [3.5, -.25], [4.0, -.25], [4.4, 0], [T.turn[0], 0], [T.turn[1], Math.PI], [T.glance[0], Math.PI], [T.glance[0] + .22, .22], [T.glance[1] - .25, .22], [T.glance[1], Math.PI], [T.spin[0], Math.PI], [T.spin[1], Math.PI * 2]];
const pitchShoot = t => -.09 * ss(T.spin[0], T.spin[1], t) * (1 - ss(T.death + .1, T.lookDown[1], t));
const pitchKeys = [[0, .03], [1.6, .02], [2.4, .06], [3.6, -.02], [4.2, -.14], [5.7, -.14], [6.05, .02], [8.4, -.03], [9.1, -.03], [9.5, -.13], [11.6, -.13], [11.9, 0], [T.lookDown[0], .02], [T.lookDown[1], -.48], [T.reveal[0], -.48], [T.reveal[1], .03]];
let frameIndex = 0;
function renderAt(t) {
  // camera base
  const run = runAmt(t), sp = stepAt(t) * Math.PI * 2;
  let yaw = kf(yawKeys, t), pitch = kf(pitchKeys, t) + pitchShoot(t);
  const pz = playerZ(t), px = 0;
  const bobY = run * .07 * Math.abs(Math.sin(sp)) - run * .035, bobX = run * .03 * Math.sin(sp * .5);
  const idle = (1 - run);
  pitch += idle * .006 * Math.sin(t * 1.3) + run * .03 * Math.sin(sp * 2);
  yaw += idle * .005 * Math.sin(t * .9) + run * .02 * Math.sin(sp);
  // shot shake
  const sShot = sinceShot(t), sk = Math.exp(-sShot * 18) * (sShot < 1 ? 1 : 0);
  pitch += sk * .035; yaw += sk * .012 * Math.sin(t * 91);
  const zoom = 1 - .14 * ss(T.reveal[1], T.endCard, t);
  camera.fov = 72 * zoom; camera.updateProjectionMatrix();
  camera.position.set(px + bobX, hgt(px, pz) + 1.68 + bobY, pz);
  camera.rotation.set(0, 0, 0); camera.rotation.order = 'YXZ'; camera.rotation.y = yaw; camera.rotation.x = pitch; camera.rotation.z = run * .025 * Math.sin(sp) + sk * .01;
  sun.position.set(camera.position.x - 30, 50, camera.position.z + 20); sun.target.position.set(camera.position.x, 0, camera.position.z);
  for (const c of clouds) c.position.x = c.userData.x + t * .8;

  // wolves
  const ws = wolfState(t); poseWolf(wolf, ws); wolf.root.visible = t >= T.wolfOut - .01 || t < T.previewEnd;
  const mateOn = t > T.lookDown[1];
  mates.forEach((m, i) => {
    m.root.visible = mateOn;
    const x = [-1.5, -.2, 1.3][i], z = [PZEND - 6.0, PZEND - 6.9, PZEND - 5.6][i];
    poseWolf(m, { t: t + i * .7, x, z, yaw: [.25, 0, -.3][i], phase: 0, run: 0, lie: 0, snarl: ss(T.reveal[0] + .3 + i * .15, T.reveal[1] + .3 + i * .15, t) });
  });

  // hands
  const gunOn = t >= T.gunPop || t < T.previewEnd;
  const shooting = t < T.previewEnd || t > T.spin[0];
  let R, L;
  if (t < T.previewEnd) { R = P.aimR; L = P.aimL; }
  else if (t < T.turn[0]) {
    R = chain([[0, P.idleR], [T.gunPop, P.idleR], [T.gunPop + .01, P.lowR], [T.admire[0], P.admireR], [T.admire[1], P.admireR], [T.aim, P.aimR]], t);
    L = chain([[0, P.idleL], [T.admire[1], P.idleL], [T.aim, P.aimL]], t);
  } else if (t < T.spin[0]) {
    const k = ss(T.turn[0], T.run[0] + .4, t);
    R = mixPose(P.aimR, runPose(P.lowR, 1, t), k); L = mixPose(P.aimL, runPose({ p: [-.14, -.33, -.5], r: [-.45, -.1, Math.PI / 2], c: .9 }, -1, t), k);
  } else {
    const runP = runPose(P.lowR, 1, t), runL = runPose({ p: [-.14, -.33, -.5], r: [-.45, -.1, Math.PI / 2], c: .9 }, -1, t);
    R = chain([[T.spin[0], runP], [T.spin[1], P.aimR], [T.death + .35, P.aimR], [T.lookDown[1] + .1, P.downR], [T.reveal[0] + .2, P.downR], [T.reveal[1] + .4, mixPose(P.downR, P.aimR, .55)]], t);
    L = chain([[T.spin[0], runL], [T.spin[1], P.aimL], [T.death + .35, P.aimL], [T.lookDown[1] + .1, P.downL]], t);
  }
  // recoil
  const rk = Math.exp(-sShot * 22) * (sShot < 1 ? 1 : 0);
  const shaky = ss(T.reveal[1], T.endCard, t) * .004;
  RH.g.position.set(R.p[0] + shaky * Math.sin(t * 37), R.p[1] + .022 * rk + shaky * Math.sin(t * 29), R.p[2] + .055 * rk); RH.g.rotation.set(R.r[0] + .42 * rk, R.r[1], R.r[2], 'YXZ');
  LH.g.position.set(L.p[0], L.p[1] + .018 * rk, L.p[2] + .045 * rk); LH.g.rotation.set(L.r[0] + .3 * rk, L.r[1], L.r[2], 'YXZ');
  setCurl(RH, R.c); setCurl(LH, L.c);
  const clickK = Math.exp(-sinceShot(t, T.clicks) * 25); RH.fingers[0].f.rotation.x -= .25 * clickK;
  updateArm(RH, new THREE.Vector3(.22, -.6, -.12)); updateArm(LH, new THREE.Vector3(-.22, -.6, -.12));
  // gun pop scale
  const pk = t < T.previewEnd ? 1 : clamp((t - T.gunPop) / .3);
  const pop = pk <= 0 ? 0 : pk >= 1 ? 1 : 1 + Math.sin(pk * Math.PI * 2.2) * (1 - pk) * .6 * 1 + (pk < .3 ? (pk / .3 - 1) : 0);
  gun.visible = gunOn; gun.scale.setScalar(Math.max(.001, pop) * 1.2);
  gun.userData.slide.position.z = .028 * rk;
  sparks.forEach((s, i) => { const a = clamp((t - T.gunPop) / .5); s.visible = a > 0 && a < 1 && t > T.previewEnd; const ang = i * 1.256 + .3; s.position.set(.04 + Math.cos(ang) * (.05 + .1 * a), -.16 + Math.sin(ang) * (.05 + .1 * a), -.3); s.scale.setScalar(.06 * Math.sin(a * Math.PI)); s.material.rotation = a * 3; });
  // flash
  const fOn = sShot < .05 && gunOn;
  flash.visible = fOn; flash.rotation.z = (Math.floor(t * 100) % 7) * .9; flash.scale.setScalar(.8 + ((Math.floor(t * 100) * 37) % 10) / 20);
  flashLight.intensity = fOn ? 6 : 0;
  // casings
  casings.forEach((c, i) => { const shots = T.shots.filter(s => t >= s); const s = shots[shots.length - 1 - i]; const dt = s === undefined ? 9 : t - s; c.visible = dt < .55 && gunOn; if (c.visible) { c.position.set(RH.g.position.x + .03 + .9 * dt, RH.g.position.y + .06 + 1.6 * dt - 4.9 * dt * dt, RH.g.position.z + .02 + .25 * dt); c.rotation.set(dt * 30, dt * 11, dt * 21); } });
  // dust puffs at hits
  puffs.forEach(p => p.visible = false);
  let pi = 0;
  for (const h of T.hits) { const dt = t - h; if (dt < 0 || dt > .7) continue; const st = wolfState(h); for (let j = 0; j < 4 && pi < puffs.length; j++, pi++) { const p = puffs[pi]; p.visible = true; const a = j * 1.7 + h * 10; p.position.set(st.x + Math.cos(a) * .25 * (1 + dt * 2), hgt(st.x, st.z) + (h < 10 ? .25 : .65) + dt * .5 + j * .05, st.z + Math.sin(a) * .25); p.scale.setScalar(.25 + dt * 1.1); p.material.opacity = .85 * (1 - dt / .7); } }
  renderer.render(scene, camera);
}

// ---------------------------------------------------------------- 2D overlay (captions, title, end card)
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const ctx = out.getContext('2d');
const WORDS = []; // {w,s,e,line}
LINES.forEach(([text, s, e], li) => { const ws = text.split(' '); const tot = ws.reduce((a, w) => a + w.length + 1.5, 0); let acc = s; ws.forEach(w => { const d = (e - s) * (w.length + 1.5) / tot; WORDS.push({ w, s: acc, e: acc + d, li }); acc += d; }); });
const CHUNKS = []; { let cur = []; for (const w of WORDS) { if (w.li === 0 || w.li === 9) continue; const len = cur.reduce((a, x) => a + x.w.length + 1, 0); if (cur.length && (len + w.w.length > 13 || cur[0].li !== w.li || /[.,]$/.test(cur[cur.length - 1].w))) { CHUNKS.push(cur); cur = []; } cur.push(w); } if (cur.length) CHUNKS.push(cur); }
window.captionChunks = CHUNKS.map(c => ({ s: c[0].s, e: c[c.length - 1].e, text: c.map(x => x.w).join(' ') }));
function strokeText(txt, x, y, size, fill, stroke = '#000', lw = size * .16) { ctx.font = `900 ${size}px Nunito`; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); }
function overlay(t) {
  ctx.drawImage(renderer.domElement, 0, 0);
  // vignette
  const vg = ctx.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // shot flash
  const sShot = sinceShot(sceneTime(t)); if (sShot < .06) { ctx.fillStyle = `rgba(255,235,200,${.16 * (1 - sShot / .06)})`; ctx.fillRect(0, 0, W, H); }
  // preview whoosh cut
  if (t > T.previewEnd - .08 && t < T.previewEnd + .1) { const a = 1 - Math.abs(t - T.previewEnd) / .1; ctx.fillStyle = `rgba(255,255,255,${.7 * a})`; ctx.fillRect(0, 0, W, H); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // title in preview
  if (t < T.previewEnd) {
    const k = clamp(t / .18), sc = 1 + (1 - k) * .6 + Math.exp(-t * 10) * 0 + (sShot < .08 ? .04 : 0);
    ctx.save(); ctx.translate(W / 2, H * .2); ctx.scale(sc, sc); ctx.rotate(-.03);
    strokeText('HOW TO ESCAPE', 0, -70, 112, '#ffffff'); strokeText('A WOLF', 0, 70, 168, '#ff3b2f');
    ctx.restore();
  }
  // captions
  if (t >= T.previewEnd && t < T.endCard) {
    const ch = CHUNKS.find(c => t >= c[0].s - .05 && t < c[c.length - 1].e + .12);
    if (ch) {
      const age = t - ch[0].s, sc = 1 + .18 * Math.exp(-age * 18) * (age > 0 ? 1 : 0);
      const size = 96; ctx.font = `900 ${size}px Nunito`;
      const widths = ch.map(w => ctx.measureText(w.w.toUpperCase()).width), sp = 26, total = widths.reduce((a, b) => a + b, 0) + sp * (ch.length - 1);
      ctx.save(); ctx.translate(W / 2, H * .34); ctx.scale(sc, sc);
      let x = -total / 2;
      ch.forEach((w, i) => { const on = t >= w.s && t < w.e + .12; const swear = /fuck/i.test(w.w); strokeText(w.w.toUpperCase(), x + widths[i] / 2, 0, size, swear ? '#ff3b2f' : on ? '#ffe14a' : '#ffffff'); x += widths[i] + sp; });
      ctx.restore();
    }
  }
  // end card
  if (t >= T.endCard) {
    const k = clamp((t - T.endCard) / .12); ctx.fillStyle = `rgba(0,0,0,${.86 * k})`; ctx.fillRect(0, 0, W, H);
    const k2 = clamp((t - T.endCard - .05) / .2), sc = 1 + (1 - k2) * .5;
    ctx.save(); ctx.globalAlpha = k2; ctx.translate(W / 2, H * .44); ctx.scale(sc, sc); strokeText('PART 2?', 0, 0, 190, '#ff3b2f'); ctx.restore();
    const k3 = clamp((t - 20.95) / .25); ctx.globalAlpha = k3; strokeText('IF YOU SURVIVE', W / 2, H * .44 + 170, 80, '#ffffff'); ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- API for the renderer
function sceneTime(t) { return t < T.previewEnd ? T.previewFrom + t : t; }
window.frameCount = Math.round(T.duration * FPS);
window.renderTime = t => { renderAt(sceneTime(t)); overlay(t); return out.toDataURL('image/jpeg', .92); };
window.renderFrame = i => window.renderTime(i / FPS);
(async () => {
  const f = new FontFace('Nunito', 'url(/node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2)', { weight: '900' });
  await f.load(); document.fonts.add(f);
  renderAt(5); // warm up shaders
  window.ready = true;
})();
// debug: view the first-person rig from outside. view: 0=fp,1=side,2=top,3=front
window.debugHands = (t, view) => {
  renderAt(t);
  const dc = new THREE.PerspectiveCamera(35, W / H, .01, 50); camera.add(dc);
  const P2 = [[0, 0, 0], [.9, -.15, -.4], [0, .9, -.42], [0, -.1, -1.3]][view];
  if(view===4){grassMesh.visible=false;dc.removeFromParent();scene.add(dc);dc.fov=28;dc.far=900;dc.updateProjectionMatrix();dc.position.set(wolf.root.position.x+(window.DBX||7),wolf.root.position.y+.8,wolf.root.position.z+(window.DBZ||0));} else dc.position.set(...P2); dc.lookAt(view===4?new THREE.Vector3(wolf.root.position.x,wolf.root.position.y+(window.DBY||.5),wolf.root.position.z+(window.DBLZ||.1)):camera.localToWorld(new THREE.Vector3(.0, -.2, -.45)));
  scene.updateMatrixWorld(); renderer.render(scene, view ? dc : camera); dc.removeFromParent(); grassMesh.visible=true;
  ctx.drawImage(renderer.domElement, 0, 0); return out.toDataURL('image/jpeg', .9);
};
