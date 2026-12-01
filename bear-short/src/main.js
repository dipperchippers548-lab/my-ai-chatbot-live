// HOW TO ESCAPE A BEAR — first-person 3D short (built by src/build.sh from the _*.js parts; edit those, not main.js)
'use strict';
const W = 1080, H = 1920, FPS = 30;
const DUR = JSON.parse('{"l0": 1.446, "l1": 1.69, "l2": 1.915, "l3": 2.55, "l4": 1.978, "l5": 0.903, "l6": 1.079, "l7": 0.605, "l8": 0.751, "l9": 2.782, "l10": 1.369, "l11": 0.964, "l12": 3.15, "l13": 1.202, "l14": 1.791}');
const LINE_TEXT = ['How to escape a bear.', 'Right. Step one. Play dead.', "He's sniffing you. Stay calm.", "He's licking you. Brilliant. He's seasoning you.", 'Step two. Fuck step one. Get up.', 'Grab a gun.', 'No. Bigger.', 'Bigger.', 'Perfect.', "Now, when he stands up like that, he's trying to look big.", 'Show him what big is.', 'Off you pop.', 'And that, ladies and gentlemen, is how you escape a bear.', "Oh, for fuck's sake.", 'Part two. Bring a bigger rocket.'];
const LINE_START = [.05, 1.8, 3.65, 5.72, 8.42, 10.52, 11.6, 12.85, 13.62, 14.55, 17.45, 19.55, 21.2, 24.95, 27.1];
const LINES = LINE_TEXT.map((x, i) => [x, LINE_START[i], LINE_START[i] + DUR['l' + i]]);
const T = {
  duration: 29.4, previewEnd: 1.7,
  fall: [3.0, 3.35], licks: [6.15, 7.25], getUp: [9.75, 10.05], backOff: [9.8, 10.5],
  pistol: 11.15, shotgun: 12.3, rpg: 13.2, perfect: 13.62,
  rear: [14.75, 15.35], roar: [15.25, 16.4], fire: 18.95, boom: 19.15, flightEnd: 21.15, twinkle: 21.0,
  whistle: 23.6, fallStart: 23.95, crash: 24.4, sitUp: [24.9, 25.4], dazed: [24.95, 26.1], lunge: [26.15, 26.95], cut: 26.95,
  shots: [],
};
T.punches = [[12.3, .84], [13.2, .78], [15.3, .82], [T.boom, .72], [T.crash, .84], [26.2, .75]];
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
scene.fog = new THREE.Fog(0xf2c6a0, 70, 380);

const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec3 p;void main(){float h=clamp(p.y,0.,1.);vec3 top=vec3(.42,.55,.88);vec3 mid=vec3(1.,.72,.52);vec3 hor=vec3(1.,.86,.6);vec3 c=mix(hor,mid,smoothstep(0.,.12,h));c=mix(c,top,smoothstep(.12,.75,h));gl_FragColor=vec4(c,1.);}' }));
scene.add(sky);
scene.add(new THREE.HemisphereLight(0xffd9b0, 0x4a5a22, 0.85));
const sun = new THREE.DirectionalLight(0xffbf80, 2.9); sun.position.set(-30, 50, 20); sun.castShadow = true;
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
for (let i = 0; i < 230; i++) { const a = rnd() * Math.PI * 2, r = 17 + rnd() * rnd() * 70; tree(Math.cos(a) * r, Math.sin(a) * r, .9 + rnd() * 1.3, rnd() < .45 ? 1 : 0); }
for (const [x, z, k, ty] of [[-12, -14, 1.5, 0], [11, -16, 1.6, 1], [-15, -6, 1.4, 1], [14, -5, 1.3, 0]]) tree(x, z, k, ty);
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

// ---------------------------------------------------------------- bear
function makeBear() {
  const C = (h, s, l) => new THREE.Color().setHSL(h, s, l);
  const FURD = C(.06, .5, .1), FUR = C(.065, .5, .17), FURL = C(.07, .45, .27), TAN = C(.08, .45, .45), TAND = C(.075, .4, .32);
  const mix = (a, b, k) => a.clone().lerp(b, clamp(k));
  const coat = s => s > .3 ? mix(FUR, FURL, (s - .3) * 1.6) : mix(FUR, FURD, (-s + .3) * .9);
  const furM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  const solid = c => new THREE.MeshStandardMaterial({ color: c, roughness: .9 });
  const black = new THREE.MeshStandardMaterial({ color: 0x080606, roughness: .25 });
  const mouthM = new THREE.MeshStandardMaterial({ color: 0x5c1018, roughness: .6 }), toothM = new THREE.MeshStandardMaterial({ color: 0xf6efda, roughness: .35 });
  const tongueM = new THREE.MeshStandardMaterial({ color: 0xd8566a, roughness: .35 }), clawM = new THREE.MeshStandardMaterial({ color: 0xe9e0c8, roughness: .4 });
  const shineM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pawM = solid(FURD);
  const add = (parent, geo, mat, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); m.castShadow = true; parent.add(m); return m; };
  const root = new THREE.Group(), rollG = new THREE.Group(), pivot = new THREE.Group(), body = new THREE.Group();
  root.add(rollG); rollG.add(pivot); pivot.position.set(0, .84, -.6); pivot.add(body); body.position.set(0, 0, .6);
  add(body, loft([[0, .02, -.95, .01, .01], [0, .03, -.9, .2, .22], [0, .04, -.75, .33, .36], [0, .04, -.5, .38, .41], [0, .02, -.2, .39, .42], [0, .03, .1, .4, .44], [0, .1, .35, .37, .46], [0, .14, .55, .3, .38], [0, .14, .68, .2, .26], [0, .14, .74, .01, .01]], [0, 1, 0], (u, s) => coat(s), 26), furM);
  add(body, new THREE.SphereGeometry(.07, 12, 9), furM.clone(), [0, .12, -.93]).material = solid(FUR);
  const neck = new THREE.Group(); neck.position.set(0, .12, .6); body.add(neck);
  add(neck, loft([[0, -.02, -.12, .01, .01], [0, 0, -.1, .25, .28], [0, .0, .1, .23, .25], [0, .0, .22, .2, .21], [0, 0, .28, .01, .01]], [0, 1, 0], (u, s) => coat(s), 20), furM);
  const head = new THREE.Group(); head.position.set(0, .03, .24); neck.add(head);
  add(head, loft([[0, 0, -.2, .01, .01], [0, 0, -.17, .2, .19], [0, .03, -.05, .25, .23], [0, .01, .07, .23, .2], [0, -.04, .15, .14, .12], [0, -.06, .24, .1, .085], [0, -.065, .31, .08, .068], [0, -.065, .34, .01, .01]], [0, 1, 0], (u, s) => u > .5 ? (s > .4 ? TAND : TAN) : coat(s), 24), furM);
  add(head, new THREE.SphereGeometry(.05, 16, 12), black, [0, -.045, .345], [1.25, .8, .9]);
  add(head, new THREE.SphereGeometry(.012, 8, 6), shineM, [.02, -.025, .385]);
  const jaw = new THREE.Group(); jaw.position.set(0, -.1, .12); head.add(jaw);
  add(jaw, loft([[0, -.01, -.05, .01, .01], [0, -.015, -.03, .1, .04], [0, -.015, .12, .075, .035], [0, -.01, .2, .05, .026], [0, -.008, .22, .01, .01]], [0, 1, 0], () => TAN, 16), furM);
  add(jaw, new THREE.SphereGeometry(1, 14, 10), mouthM, [0, .01, .09], [.065, .012, .11]);
  const tongue = new THREE.Group(); tongue.position.set(0, .016, .0); jaw.add(tongue);
  add(tongue, loft([[0, 0, 0, .04, .013], [0, 0, .1, .045, .014], [0, 0, .18, .04, .013], [0, -.004, .225, .02, .01], [0, -.004, .235, .005, .005]], [0, 1, 0], () => new THREE.Color(0xd8566a), 14), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3 }));
  const fang = new THREE.ConeGeometry(.013, .055, 8);
  for (const x of [-.05, .05]) { add(head, fang, toothM, [x, -.1, .27], [1, 1, 1], [Math.PI, 0, 0]); add(jaw, fang, toothM, [x * .8, .03, .17], [.9, .9, .9]); }
  for (const x of [-.025, 0, .025]) add(head, new THREE.ConeGeometry(.008, .025, 6), toothM, [x, -.095, .3], [1, 1, 1], [Math.PI, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 14, 10), mouthM, [0, -.088, .2], [.07, .012, .11]);
  const ears = [], eyes = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group(); ear.position.set(s * .16, .17, -.06); head.add(ear); ears.push(ear);
    add(ear, new THREE.SphereGeometry(.075, 14, 10), solid(FUR), [0, 0, 0], [1, 1, .5]);
    add(ear, new THREE.SphereGeometry(.045, 12, 8), solid(TAND), [0, -.005, .02], [1, 1, .35]);
    const eye = add(head, new THREE.SphereGeometry(.024, 14, 10), black, [s * .1, .07, .135]); eyes.push(eye);
    add(head, new THREE.SphereGeometry(.007, 8, 6), shineM, [s * .1 + .008, .078, .156]);
    add(head, new THREE.BoxGeometry(.085, .022, .04), solid(FURD), [s * .09, .105, .13], [0, 0, s * .45]); // angry brow
  }
  const legs = [];
  const claws = paw => { for (let i = 0; i < 5; i++) add(paw, new THREE.ConeGeometry(.013, .07, 6), clawM, [(i - 2) * .035, -.015, .13], [1, 1, 1], [Math.PI / 2 + .25, 0, 0]); };
  for (const [front, s] of [[1, 1], [1, -1], [0, 1], [0, -1]]) {
    const hip = new THREE.Group(); hip.position.set(s * .24, front ? -.12 : -.08, front ? .38 : -.6); body.add(hip);
    if (front) add(hip, loft([[0, .15, 0, .01, .01], [0, .1, 0, .15, .17], [0, -.1, 0, .13, .14], [0, -.33, 0, .1, .11], [0, -.37, 0, .01, .01]], [0, 0, 1], (u, sn) => coat(sn * .3 - u * .5), 16), furM);
    else add(hip, loft([[0, .18, .02, .01, .01], [0, .12, .02, .17, .22], [0, -.08, -.02, .15, .18], [0, -.3, -.04, .1, .11], [0, -.34, -.04, .01, .01]], [0, 0, 1], (u, sn) => coat(sn * .3 - u * .5), 16), furM);
    const knee = new THREE.Group(); knee.position.set(0, front ? -.35 : -.33, front ? 0 : -.04); hip.add(knee);
    add(knee, loft([[0, .03, 0, .01, .01], [0, .01, 0, .1, .11], [0, -.2, .0, .09, .095], [0, -.33, .02, .09, .09], [0, -.36, .02, .01, .01]], [0, 0, 1], () => FURD, 14), furM);
    const paw = new THREE.Group(); paw.position.set(0, -.36, .04); knee.add(paw);
    add(paw, new THREE.SphereGeometry(1, 16, 10), pawM, [0, 0, 0], [.11, .055, .14]); claws(paw);
    legs.push({ hip, knee, paw, front, s, off: front ? (s > 0 ? 0 : .5) : (s > 0 ? .25 : .75) });
  }
  scene.add(root);
  return { root, rollG, pivot, body, neck, head, jaw, tongue, ears, legs, furM, eyes, mats: [pawM] };
}
const FURWHITE = new THREE.Color(1, 1, 1), CHAR = new THREE.Color(.22, .18, .16);
// st: {x,y,z,yaw, walk, phase, rear, sit, lie, neckDown, lick, jaw, tongue, roar, headX, headY, tilt, char, spinX, spinZ, t}
function poseBear(b, st) {
  const t = st.t, a0 = (st.phase || 0) * Math.PI * 2, w = st.walk || 0, r = st.rear || 0, s = st.sit || 0, l = st.lie || 0, roar = st.roar || 0;
  b.root.position.set(st.x, (st.y || 0) + hgt(st.x, st.z), st.z); b.root.rotation.y = st.yaw || 0;
  b.rollG.rotation.set(st.spinX || 0, 0, (st.spinZ || 0) + l * 1.45);
  b.rollG.position.y = l * .1;
  b.pivot.position.y = .84 - s * .42 - l * .35 + Math.abs(Math.sin(a0)) * .03 * w;
  b.pivot.rotation.x = -r * 1.15 - s * .62 + Math.sin(a0 * 2) * .025 * w;
  const breathe = Math.sin(t * 2.4) * .012;
  b.body.scale.set(1 + breathe, 1 + breathe, 1);
  const wave = Math.sin(t * 9) * roar;
  for (const L of b.legs) {
    const a = a0 + L.off * Math.PI * 2;
    if (L.front) {
      L.hip.rotation.x = w * .38 * Math.sin(a) + r * (.55 + .3 * wave * L.s) + s * .62 + l * .4;
      L.knee.rotation.x = w * .45 * Math.max(0, Math.sin(a + 1.3)) - r * .75 + l * .3;
      L.paw.rotation.x = -r * .6;
    } else {
      L.hip.rotation.x = w * .32 * Math.sin(a) + r * 1.15 + s * (.62 + 1.15) + l * .5;
      L.knee.rotation.x = -w * .35 * Math.max(0, Math.sin(a - .9)) - s * 1.45 - r * .05 - l * .3;
      L.paw.rotation.x = s * .9;
    }
  }
  b.neck.rotation.set((st.neckDown || 0) * .75 + (st.lick || 0) * .3 + r * .85 + s * .5 - roar * .25, st.headY || 0, 0);
  b.head.rotation.set((st.neckDown || 0) * .25 + (st.headX || 0) + roar * .1 * Math.sin(t * 31), roar * .12 * Math.sin(t * 17), st.tilt || 0);
  b.jaw.rotation.x = Math.max(st.jaw || 0, roar * (.85 + .08 * Math.sin(t * 40)));
  const tg = st.tongue || 0; b.tongue.scale.set(1, 1, 1 + tg * 1.3); b.tongue.rotation.set(-tg * .25 + Math.sin(t * 20) * .15 * tg, Math.sin(t * 13) * .3 * tg, 0);
  for (const e of b.ears) e.rotation.x = -.4 * Math.max(roar, r * .5);
  const ch = st.char || 0; b.furM.color.copy(FURWHITE).lerp(CHAR, ch);
  for (const m of b.mats) m.color.setHSL(.06, .5, .1 * (1 - ch * .6));
}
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


// ================================================================ BEAR EPISODE
const bear = makeBear();
const bump = (t, t0, d) => { const k = (t - t0) / d; return k < 0 || k > 1 ? 0 : Math.sin(k * Math.PI); };
const BZ = -3.4;                         // where the bear sits / rears
// slow-motion clock for the launch
const flightTau = t => { if (t < T.boom) return 0; let tau = 0; for (let x = T.boom; x < t; x += .005) tau += .005 * (x < 20.6 ? .34 : lerp(.34, 1.3, clamp((x - 20.6) / .4))); return tau; };
const LAUNCH_V = [-2.2, 15, -7];
function bearState(t) {
  const st = { t, x: 0, z: BZ, yaw: 0 };
  if (t < 3.6) {                                         // walks up to you
    const k = clamp((t - 1.75) / (3.6 - 1.75)); const e = 1 - (1 - k) * (1 - k);
    st.z = lerp(-7.5, -1.05, e); st.x = .15; st.walk = 1 - ss(3.3, 3.6, t); st.phase = t * 1.5;
    return st;
  }
  if (t < T.backOff[0]) {                                // standing over you: sniff, lick
    st.z = -1.05; st.x = .05; st.neckDown = ss(3.55, 3.95, t);
    const sniff = ss(3.65, 3.9, t) * (1 - ss(5.6, 5.8, t)); st.headX = .05 * Math.sin(t * 24) * sniff; st.headY = .3 * Math.sin(t * 1.9) * (1 - .5 * ss(5.6, 6, t));
    let lk = 0; for (const L of T.licks) lk = Math.max(lk, bump(t, L - .15, .7));
    st.lick = lk; st.jaw = .38 * lk; st.tongue = lk; st.headX += .2 * lk;
    st.tilt = .15 * Math.sin(t * 1.3) * ss(8.3, 8.6, t);
    return st;
  }
  if (t < 10.5) {                                        // startled, backs off and sits
    const k = ss(T.backOff[0], T.backOff[1], t); st.z = lerp(-1.05, BZ, k); st.x = lerp(.05, 0, k);
    st.walk = bump(t, T.backOff[0], .7); st.phase = -(t - T.backOff[0]) * 2.2; st.headX = -.25 * bump(t, 9.75, .6);
    st.sit = ss(10.15, 10.5, t); return st;
  }
  if (t < T.rear[0]) {                                   // sits, confused by the guns
    st.sit = 1;
    st.tilt = kf([[10.5, 0], [11.3, .3], [11.9, .3], [12.4, -.35], [13.0, -.35], [13.35, .4], [14.2, .4], [14.6, 0]], t);
    st.headX = -.15 * (bump(t, 12.3, .4) + bump(t, 13.2, .4));
    return st;
  }
  if (t < T.boom) {                                      // rears up and roars
    st.sit = 1 - ss(T.rear[0], T.rear[0] + .35, t); st.rear = ss(T.rear[0], T.rear[1], t);
    st.roar = ss(T.roar[0], T.roar[0] + .15, t) * (1 - ss(T.roar[1] - .2, T.roar[1], t)) + .7 * bump(t, 18.55, .45);
    st.jaw = .12; return st;
  }
  if (t < T.flightEnd) {                                 // launched (slow motion)
    const tau = flightTau(t);
    st.x = LAUNCH_V[0] * tau; st.y = LAUNCH_V[1] * tau; st.z = BZ + LAUNCH_V[2] * tau;
    st.spinX = -tau * 5.5; st.spinZ = tau * 3; st.rear = 1; st.jaw = .9; st.roar = 0; st.char = 1;
    return st;
  }
  if (t < T.fallStart) { st.hidden = true; return st; }
  if (t < T.crash) {                                     // falls back down
    const k = (t - T.fallStart) / (T.crash - T.fallStart);
    st.x = .3; st.z = -2.6; st.y = 32 * (1 - k * k); st.spinX = (1 - k) * 4; st.spinZ = (1 - k) * 2; st.char = 1; st.jaw = .7; st.rear = .4;
    return st;
  }
  st.x = .3; st.z = -2.6; st.char = 1;
  if (t < T.lunge[0]) {
    st.lie = 1 - ss(T.sitUp[0], T.sitUp[1], t); st.y = .15 * bump(t, T.crash, .18);
    st.sit = ss(T.sitUp[0] + .1, T.sitUp[1], t);
    const dz = ss(T.dazed[0], T.dazed[0] + .3, t) * (1 - ss(T.dazed[1] - .2, T.dazed[1], t));
    st.headX = .14 * Math.sin(t * 5.5) * dz; st.headY = .22 * Math.cos(t * 5.5) * dz; st.tilt = .15 * Math.sin(t * 5.5 + 1) * dz; st.jaw = .15 * dz;
    return st;
  }
  const k = ss(T.lunge[0], T.lunge[1], t);
  st.sit = 1 - ss(T.lunge[0], T.lunge[0] + .25, t); st.rear = .55 * k; st.z = lerp(-2.6, -1.05, k); st.roar = ss(T.lunge[0], T.lunge[0] + .12, t);
  return st;
}
const bearWorld = new THREE.Vector3();
function bearChest(t) { poseBear(bear, bearState(t)); bear.root.updateMatrixWorld(true); return bear.neck.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -.15, .05)); }

// ---------------------------------------------------------------- weapons
const metalM = new THREE.MeshStandardMaterial({ color: 0x3d4148, roughness: .3, metalness: .7 }), darkM = new THREE.MeshStandardMaterial({ color: 0x1e1f22, roughness: .5, metalness: .3 });
const woodM = new THREE.MeshStandardMaterial({ color: 0x8a4b22, roughness: .55 }), oliveM = new THREE.MeshStandardMaterial({ color: 0x556b2f, roughness: .6 }), oliveD = new THREE.MeshStandardMaterial({ color: 0x3c4a22, roughness: .55 });
const madd = (parent, geo, mat, p, r = [0, 0, 0], s = [1, 1, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); parent.add(m); return m; };
const zcyl = (r1, r2, len, seg = 16) => { const g = new THREE.CylinderGeometry(r1, r2, len, seg); g.rotateX(Math.PI / 2); return g; };
// shotgun (camera space)
const shotgun = new THREE.Group(); viewRig.add(shotgun);
madd(shotgun, new THREE.BoxGeometry(.05, .068, .17), metalM, [0, 0, 0]);
madd(shotgun, zcyl(.015, .015, .66), metalM, [0, .018, -.41]);
madd(shotgun, zcyl(.012, .012, .5), darkM, [0, -.014, -.34]);
madd(shotgun, zcyl(.027, .027, .2), woodM, [0, -.012, -.42]);
for (let i = 0; i < 5; i++) madd(shotgun, zcyl(.0285, .0285, .008), darkM, [0, -.012, -.35 - i * .035]);
madd(shotgun, new THREE.BoxGeometry(.042, .085, .3), woodM, [0, -.045, .2], [.15, 0, 0]);
madd(shotgun, new THREE.BoxGeometry(.006, .01, .01), darkM, [0, .038, -.73]);
const SG_MUZZLE = new THREE.Vector3(0, .018, -.75);
// rocket launcher (camera space, on the right shoulder)
const rpg = new THREE.Group(); viewRig.add(rpg);
madd(rpg, zcyl(.062, .062, 1.2, 24), oliveM, [0, 0, 0]);
madd(rpg, zcyl(.062, .085, .14, 24), oliveD, [0, 0, .66]);
for (const z of [-.45, .1, .45]) madd(rpg, zcyl(.066, .066, .03, 24), oliveD, [0, 0, z]);
madd(rpg, zcyl(.03, .045, .1, 16), oliveD, [0, 0, -.64]);
madd(rpg, new THREE.SphereGeometry(.085, 20, 14), new THREE.MeshStandardMaterial({ color: 0x6b7a3a, roughness: .5 }), [0, 0, -.76], [0, 0, 0], [1, 1, 1.5]);
madd(rpg, new THREE.ConeGeometry(.045, .12, 16), darkM, [0, 0, -.93], [-Math.PI / 2, 0, 0]);
madd(rpg, new THREE.BoxGeometry(.04, .1, .045), darkM, [0, -.1, -.02], [-.2, 0, 0]);
madd(rpg, new THREE.BoxGeometry(.04, .09, .04), darkM, [0, -.095, -.28], [-.15, 0, 0]);
madd(rpg, new THREE.BoxGeometry(.035, .05, .09), darkM, [-.07, .045, -.2]);
madd(rpg, new THREE.CircleGeometry(.012, 12), new THREE.MeshBasicMaterial({ color: 0xff3020 }), [-.088, .05, -.2], [0, -Math.PI / 2, 0]);
const RPG_MUZZLE = new THREE.Vector3(0, 0, -.98);
// pistol is the shared `gun` (child of RH)
const pops = []; for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffffff, transparent: true, depthWrite: false, depthTest: false })); viewRig.add(s); pops.push(s); }

// ---------------------------------------------------------------- explosion + rocket + crash fx
const fireTex = flashTex;
const fx = new THREE.Group(); scene.add(fx);
const fireballs = [], smokes = [], debris = [], sparksW = [], trail = [], dust = [];
const R = (() => { let s = 99; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
for (let i = 0; i < 16; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); fx.add(m); fireballs.push({ m, d: new THREE.Vector3(R() - .5, R() * .8 - .1, R() - .5).normalize(), sp: .6 + R() * 1.2, sz: 1.2 + R() * 1.6, dl: R() * .08 }); }
const smokeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 9; i++) { const px = 40 + Math.random() * 48, py = 40 + Math.random() * 48, r = 22 + Math.random() * 18; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return new THREE.CanvasTexture(c); })();
for (let i = 0; i < 18; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x8a837a, transparent: true, depthWrite: false })); fx.add(m); smokes.push({ m, d: new THREE.Vector3(R() - .5, R() * .6 + .2, R() - .5), sz: 1.1 + R() * 1.3, dl: .05 + R() * .25, rot: R() * 6 }); }
for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.08, .05, .06), new THREE.MeshStandardMaterial({ color: i % 3 ? 0x3a2a1c : 0x1c1a18, roughness: .9 })); fx.add(m); debris.push({ m, v: new THREE.Vector3((R() - .5) * 9, 3 + R() * 9, (R() - .5) * 9 + 2), rv: new THREE.Vector3(R() * 15, R() * 15, R() * 15) }); }
for (let i = 0; i < 24; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: 0xffd27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); fx.add(m); sparksW.push({ m, v: new THREE.Vector3((R() - .5) * 14, 2 + R() * 10, (R() - .5) * 14 + 3) }); }
for (let i = 0; i < 26; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xe8e4dc, transparent: true, depthWrite: false })); fx.add(m); trail.push(m); }
for (let i = 0; i < 22; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xa08a6c, transparent: true, depthWrite: false })); fx.add(m); dust.push({ m, a: i / 22 * Math.PI * 2 + R() * .3, sp: 2.5 + R() * 2.5 }); }
const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 64), new THREE.MeshBasicMaterial({ color: 0xfff1c4, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })); ring.rotation.x = -Math.PI / 2; fx.add(ring);
const boomLight = new THREE.PointLight(0xff8a30, 0, 30, 1.6); fx.add(boomLight);
const scorch = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshBasicMaterial({ color: 0x120d08, transparent: true, opacity: .75, depthWrite: false })); scorch.rotation.x = -Math.PI / 2; scene.add(scorch);
const rocket = new THREE.Group(); scene.add(rocket);
madd(rocket, zcyl(.035, .035, .3), oliveM, [0, 0, 0]); madd(rocket, new THREE.ConeGeometry(.05, .14, 12), oliveD, [0, 0, -.2], [-Math.PI / 2, 0, 0]);
for (let i = 0; i < 4; i++) madd(rocket, new THREE.BoxGeometry(.004, .08, .08), darkM, [0, 0, .15], [0, 0, i * Math.PI / 2]);
const rocketFlame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); rocketFlame.position.z = .22; rocketFlame.scale.setScalar(.35); rocket.add(rocketFlame);
// dazed stars + twinkle + motes
const stars = []; for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: 0xffe14a, transparent: true, depthWrite: false, toneMapped: false })); scene.add(s); stars.push(s); }
const twinkle = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: 0xffffff, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); scene.add(twinkle);
const motes = (() => { const n = 260, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (R() - .5) * 12; p[i * 3 + 1] = .3 + R() * 4; p[i * 3 + 2] = -R() * 10 + 2; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ map: puffTex, color: 0xffd9a0, size: .045, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(m); return m; })();
const wisps = []; for (let i = 0; i < 8; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0x4a4540, transparent: true, depthWrite: false })); scene.add(m); wisps.push(m); }

let BOOM = null, MUZZLE_FIRE = null;
function computeBoomPoints() {
  BOOM = bearChest(T.boom - .001);
  renderAt(T.fire, true); camera.updateMatrixWorld(true); rpg.updateMatrixWorld(true); MUZZLE_FIRE = rpg.localToWorld(RPG_MUZZLE.clone());
}

// ---------------------------------------------------------------- hand / weapon poses (camera space)
const HP = {
  hidden: { p: [.15, -.75, -.45], r: [-.6, 0, -1.2], c: .4 },
  hiddenL: { p: [-.15, -.75, -.45], r: [-.6, 0, 1.2], c: .4 },
  pistolR: { p: [.06, -.17, -.5], r: [.02, .02, -Math.PI / 2], c: 1 }, pistolL: { p: [.008, -.195, -.485], r: [.12, -.55, Math.PI / 2 - .1], c: .95 },
  sgR: { p: [.105, -.27, -.39], r: [.35, 0, -Math.PI / 2], c: 1 }, sgL: { p: [.082, -.235, -.84], r: [.05, -.1, Math.PI / 2 + .3], c: .85 },
  rpgR: { p: [.195, -.295, -.32], r: [-.15, 0, -Math.PI / 2], c: 1 }, rpgL: { p: [.15, -.275, -.6], r: [-.1, .45, Math.PI / 2], c: .9 },
};
const SG_POS = [.105, -.2, -.43], RPG_POS = [.2, -.125, -.3];
const mixP = (a, b, k) => ({ p: a.p.map((v, i) => lerp(v, b.p[i], k)), r: a.r.map((v, i) => lerp(v, b.r[i], k)), c: lerp(a.c, b.c, k) });
const offs = (P, d, rx = 0) => ({ p: [P.p[0] + d[0], P.p[1] + d[1], P.p[2] + d[2]], r: [P.r[0] + rx, P.r[1], P.r[2]], c: P.c });
const popScale = (t, t0) => { const k = clamp((t - t0) / .32); if (k <= 0) return 0; if (k >= 1) return 1; return 1 + Math.sin(k * Math.PI * 2.2) * (1 - k) * .55 - (k < .25 ? 1 - k / .25 : 0); };

// ---------------------------------------------------------------- camera
const pitchKeys = [[0, .02], [1.75, .0], [2.9, .03], [T.fall[0], .03], [T.fall[1] + .05, 1.18], [9.7, 1.18], [T.getUp[1], -.02], [10.6, -.1], [14.5, -.08], [T.rear[1], .24], [17.6, .2], [18.7, .1], [T.boom, .1]];
const punch = t => { let f = 1; for (const [t0, k] of T.punches) { const d = t - t0; if (d >= 0 && d < .45) f *= lerp(k, 1, ss(0, .45, d)); } return f; };
function camPitch(t) {
  let p = kf(pitchKeys, Math.min(t, T.boom));
  if (t >= T.boom && t < 21.9) { const st = bearState(Math.min(t, T.flightEnd - .01)); const dy = st.y + 1.2 - 1.68, dz = -(st.z - 0); const look = Math.atan2(dy, dz); p = lerp(.1, Math.min(look, 1.05), ss(T.boom, 19.45, t)); p = lerp(p, -.05, ss(21.25, 21.9, t)); }
  if (t >= 21.9) { p = -.05; p = lerp(p, .55, ss(23.55, 23.9, t)); if (t > T.fallStart) { const st = bearState(Math.min(t, T.crash)); const look = Math.atan2(st.y + .9 - 1.68, 2.6); p = lerp(.55, look, ss(T.fallStart, T.fallStart + .15, t)); } if (t >= T.crash) p = lerp(.02, -.08, ss(T.crash, T.crash + .4, t)); if (t >= T.lunge[0]) p = lerp(-.08, .12, ss(T.lunge[0], T.lunge[1], t)); }
  return p;
}
const shakeAt = t => { let s = 0; s += 1.0 * Math.exp(-Math.max(0, t - T.boom) * 3) * (t >= T.boom ? 1 : 0); s += .7 * Math.exp(-Math.max(0, t - T.crash) * 4) * (t >= T.crash ? 1 : 0); s += .35 * (t > T.roar[0] && t < T.roar[1] ? 1 : 0); s += .25 * bump(t, T.fall[1] - .05, .3); s += .5 * (t > T.lunge[0] && t < T.cut ? ss(T.lunge[0], T.cut, t) : 0); return s; };

// ---------------------------------------------------------------- frame
function renderAt(t, noRender) {
  // camera
  const lyingK = ss(T.fall[0], T.fall[1], t) * (1 - ss(T.getUp[0], T.getUp[1], t));
  const fallBounce = bump(t, T.fall[1], .25) * .05;
  const lunge = ss(T.lunge[0], T.lunge[1], t);
  const camZ = .0, eye = lerp(1.68, .24, lyingK) + fallBounce;
  const sh = shakeAt(t), n1 = Math.sin(t * 73) * Math.sin(t * 31.7), n2 = Math.sin(t * 61.3) * Math.cos(t * 23.1);
  camera.position.set(.0 + sh * .03 * n1, hgt(0, camZ) + eye + sh * .03 * n2, camZ);
  camera.rotation.order = 'YXZ';
  const breath = .006 * Math.sin(t * 1.4);
  camera.rotation.set(camPitch(t) + breath + sh * .025 * n2, .01 * Math.sin(t * .7) + sh * .02 * n1 + lyingK * .05 * Math.sin(t * .8), lyingK * .12 + sh * .02 * n1);
  for (const L of T.licks) { const k = bump(t, L + .1, .35); camera.rotation.z += k * .12; camera.rotation.x += k * .05; }
  if (t >= T.boom && t < 21.9) { const st = bearState(Math.min(t, T.flightEnd - .01)); const yawT = Math.atan2(-(st.x), -(st.z)); camera.rotation.y += lerp(0, yawT, ss(T.boom, 19.45, t)) * (1 - ss(21.25, 21.9, t)); }
  camera.fov = 70 * punch(t) * lerp(1, .82, lunge); camera.updateProjectionMatrix();
  sun.position.set(camera.position.x - 30, 28, camera.position.z + 35); sun.target.position.set(camera.position.x, 0, camera.position.z - 3);
  for (const c of clouds) c.position.x = c.userData.x + t * .8;
  // motes drift
  motes.position.set(Math.sin(t * .3) * .2, Math.sin(t * .5) * .1, 0);
  // bear
  const bs = bearState(t); bear.root.visible = !bs.hidden; if (!bs.hidden) poseBear(bear, bs);
  // weapons + hands
  const pistolK = popScale(t, T.pistol) * (1 - ss(T.shotgun - .12, T.shotgun, t));
  const sgK = popScale(t, T.shotgun) * (1 - ss(T.rpg - .12, T.rpg, t));
  const rpgK = popScale(t, T.rpg);
  gun.visible = pistolK > .01; gun.scale.setScalar(Math.max(.001, pistolK) * 1.2);
  shotgun.visible = sgK > .01; shotgun.scale.setScalar(Math.max(.001, sgK));
  rpg.visible = rpgK > .01; rpg.scale.setScalar(Math.max(.001, rpgK));
  const fireK = Math.exp(-Math.max(0, t - T.fire) * 9) * (t >= T.fire ? 1 : 0);
  const lowK = ss(21.3, 21.9, t) * (1 - ss(T.lunge[0], T.lunge[0] + .2, t));
  shotgun.position.set(...SG_POS); shotgun.rotation.set(.0, -.02, 0);
  rpg.position.set(RPG_POS[0], RPG_POS[1] - .08 * lowK, RPG_POS[2] + .14 * fireK + .05 * lowK); rpg.rotation.set(.12 * fireK - .2 * lowK, -.035, 0);
  let Rp, Lp;
  const handsIn = ss(10.85, 11.15, t);
  if (t < T.shotgun - .06) { Rp = mixP(HP.hidden, HP.pistolR, handsIn); Lp = mixP(HP.hiddenL, HP.pistolL, handsIn); }
  else if (t < T.rpg - .06) { const k = ss(T.shotgun - .06, T.shotgun + .1, t); Rp = mixP(HP.pistolR, HP.sgR, k); Lp = mixP(HP.pistolL, HP.sgL, k); }
  else { const k = ss(T.rpg - .06, T.rpg + .1, t); Rp = mixP(HP.sgR, HP.rpgR, k); Lp = mixP(HP.sgL, HP.rpgL, k); Rp = offs(Rp, [0, -.08 * lowK, .14 * fireK + .05 * lowK], -.2 * lowK); Lp = offs(Lp, [0, -.08 * lowK, .14 * fireK + .05 * lowK], -.2 * lowK); }
  const visHands = t > 10.8 && t < T.cut;
  for (const h of [RH, LH]) { h.g.visible = h.sleeve.visible = h.cuff.visible = h.wrist.visible = visHands; }
  RH.g.position.set(...Rp.p); RH.g.rotation.set(Rp.r[0], Rp.r[1], Rp.r[2], 'YXZ'); LH.g.position.set(...Lp.p); LH.g.rotation.set(Lp.r[0], Lp.r[1], Lp.r[2], 'YXZ');
  setCurl(RH, Rp.c); setCurl(LH, Lp.c);
  updateArm(RH, new THREE.Vector3(.24, -.62, -.12)); updateArm(LH, new THREE.Vector3(-.2, -.62, -.12));
  flash.visible = false; flashLight.intensity = 0; casings.forEach(c => c.visible = false);
  // gun-swap poofs + pop sparkles
  pops.forEach(p => p.visible = false); let pi = 0;
  for (const [t0, x, y, z] of [[T.pistol, .06, -.15, -.52], [T.shotgun, .08, -.18, -.6], [T.rpg, .16, -.1, -.7]]) { const d = t - t0; if (d < 0 || d > .5) continue; for (let j = 0; j < 3 && pi < pops.length; j++, pi++) { const p = pops[pi]; p.visible = true; const a = j * 2.1 + t0; p.position.set(x + Math.cos(a) * .08 * (1 + d * 3), y + Math.sin(a) * .06 * (1 + d * 3), z); p.scale.setScalar(.08 + d * .35); p.material.opacity = .9 * (1 - d / .5); } }
  sparks.forEach((s, i) => { const d = t - T.perfect; const a = clamp(d / .6); s.visible = d > 0 && a < 1; const ang = i * 1.256 + .3; s.position.set(.17 + Math.cos(ang) * (.06 + .14 * a), -.08 + Math.sin(ang) * (.06 + .12 * a), -.55); s.scale.setScalar(.07 * Math.sin(a * Math.PI)); s.material.rotation = a * 3; });
  // rocket
  rocket.visible = false;
  if (t >= T.fire && t < T.boom && BOOM && MUZZLE_FIRE) { rocket.visible = true; const k = (t - T.fire) / (T.boom - T.fire); rocket.position.lerpVectors(MUZZLE_FIRE, BOOM, k); rocket.lookAt(MUZZLE_FIRE); rocket.rotateY(0); rocketFlame.scale.setScalar(.3 + .15 * Math.sin(t * 200)); }
  trail.forEach((m, i) => { const ts = T.fire + i * (T.boom - T.fire) / trail.length; const d = t - ts; m.visible = !!(BOOM && MUZZLE_FIRE) && d > 0 && d < 2.2; if (!m.visible) return; const k = (ts - T.fire) / (T.boom - T.fire); m.position.lerpVectors(MUZZLE_FIRE, BOOM, k); m.position.y += d * .25; m.scale.setScalar(.12 + d * .5); m.material.opacity = .7 * (1 - d / 2.2); m.material.rotation = i; });
  // explosion
  const db = t - T.boom; const on = BOOM && db >= 0;
  fireballs.forEach(f => { const d = db - f.dl; f.m.visible = on && d > 0 && d < 1.0; if (!f.m.visible) return; f.m.position.copy(BOOM).addScaledVector(f.d, f.sp * (1 - Math.exp(-d * 6))); f.m.position.y += d * .8; f.m.scale.setScalar(f.sz * (1 - Math.exp(-d * 10)) * (1 + d)); f.m.material.color.setHSL(lerp(.13, .02, clamp(d / .7)), 1, lerp(.75, .4, clamp(d / .7))); f.m.material.opacity = 1 - ss(.35, 1.0, d); });
  smokes.forEach(s => { const d = db - s.dl; s.m.visible = on && d > 0 && d < 5; if (!s.m.visible) return; s.m.position.copy(BOOM).addScaledVector(s.d, 1.4 * (1 - Math.exp(-d * 2))); s.m.position.y += d * .55; s.m.scale.setScalar(s.sz * (.3 + .7 * (1 - Math.exp(-d * 2.5))) * (1 + d * .2)); s.m.material.opacity = .7 * (1 - ss(1.2, 4, d)); s.m.material.rotation = s.rot + d * .2; });
  debris.forEach(o => { o.m.visible = on && db < 2.5; if (!o.m.visible) return; const p = o.v.clone().multiplyScalar(db); p.y -= 4.9 * db * db; o.m.position.copy(BOOM).add(p); const gy = hgt(o.m.position.x, o.m.position.z) + .03; if (o.m.position.y < gy) o.m.position.y = gy; o.m.rotation.set(o.rv.x * db, o.rv.y * db, o.rv.z * db); });
  sparksW.forEach(o => { o.m.visible = on && db < .9; if (!o.m.visible) return; const p = o.v.clone().multiplyScalar(db); p.y -= 4.9 * db * db; o.m.position.copy(BOOM).add(p); o.m.scale.setScalar(.18 * (1 - db / .9)); });
  ring.visible = on && db < .5; if (ring.visible) { ring.position.set(BOOM.x, hgt(BOOM.x, BOOM.z) + .1, BOOM.z); ring.scale.setScalar(.5 + db * 18); ring.material.opacity = .8 * (1 - db / .5); }
  boomLight.intensity = on ? 90 * Math.exp(-db * 5) : 0; if (BOOM) boomLight.position.copy(BOOM);
  scorch.visible = t > T.boom; scorch.position.set(0, hgt(0, BZ) + .02, BZ);
  // crash dust
  const dc = t - T.crash;
  dust.forEach(o => { o.m.visible = dc > 0 && dc < 2.2; if (!o.m.visible) return; const r = o.sp * (1 - Math.exp(-dc * 3)); o.m.position.set(.3 + Math.cos(o.a) * r, hgt(.3, -2.6) + .25 + dc * .3, -2.6 + Math.sin(o.a) * r); o.m.scale.setScalar(.6 + dc * 1.2); o.m.material.opacity = .8 * (1 - dc / 2.2); });
  // char smoke wisps off the bear
  wisps.forEach((m, i) => { const ph = ((t * .7 + i / wisps.length) % 1); m.visible = (t > T.boom && t < T.flightEnd) || (t > T.crash && t < T.cut); if (!m.visible) return; bear.body.updateMatrixWorld(true); const bp = bear.body.getWorldPosition(new THREE.Vector3()); m.position.set(bp.x + Math.sin(i * 2.3) * .3, bp.y + .3 + ph * 1.2, bp.z + Math.cos(i * 1.7) * .3); m.scale.setScalar(.3 + ph * .7); m.material.opacity = .5 * Math.sin(ph * Math.PI); });
  // dazed stars
  const dzK = ss(T.dazed[0], T.dazed[0] + .2, t) * (1 - ss(T.dazed[1] - .15, T.dazed[1], t));
  stars.forEach((s, i) => { s.visible = dzK > 0; if (!s.visible) return; bear.head.updateMatrixWorld(true); const hp = bear.head.getWorldPosition(new THREE.Vector3()); const a = t * 6 + i * Math.PI / 2; s.position.set(hp.x + Math.cos(a) * .32, hp.y + .35 + Math.sin(a * 2) * .04, hp.z + Math.sin(a) * .32); s.scale.setScalar(.16 * dzK); s.material.rotation = t * 4; });
  // twinkle when he disappears into the sky
  const tw = bump(t, T.twinkle, .4); twinkle.visible = tw > 0; if (tw > 0) { const st = bearState(T.twinkle); twinkle.position.set(st.x, st.y + 1, st.z); twinkle.scale.setScalar(3.5 * tw); twinkle.material.rotation = t * 3; }
  if (!noRender) renderer.render(scene, camera);
}

// ---------------------------------------------------------------- 2D overlay
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const ctx = out.getContext('2d');
const WORDS = [];
LINES.forEach(([text, s, e], li) => { const ws = text.split(' '); const tot = ws.reduce((a, w) => a + w.length + 1.5, 0); let acc = s; ws.forEach(w => { const d = (e - s) * (w.length + 1.5) / tot; WORDS.push({ w, s: acc, e: acc + d, li }); acc += d; }); });
const NOCAP = new Set([0, 6, 7, 8, 14]);
const CHUNKS = []; { let cur = []; for (const w of WORDS) { if (NOCAP.has(w.li)) continue; const len = cur.reduce((a, x) => a + x.w.length + 1, 0); if (cur.length && (len + w.w.length > 13 || cur[0].li !== w.li || /[.,]$/.test(cur[cur.length - 1].w))) { CHUNKS.push(cur); cur = []; } cur.push(w); } if (cur.length) CHUNKS.push(cur); }
window.captionChunks = CHUNKS.map(c => ({ s: c[0].s, e: c[c.length - 1].e, text: c.map(x => x.w).join(' ') }));
function strokeText(txt, x, y, size, fill, stroke = '#000', lw = size * .16) { ctx.font = `900 ${size}px Nunito`; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); }
const STAMPS = [[11.62, 12.1, 'NO.', 130, '#ffffff', -.06], [12.12, 12.85, 'BIGGER.', 170, '#ffe14a', .05], [12.87, 13.6, 'BIGGER!!', 215, '#ff3b2f', -.07], [13.62, 14.4, 'PERFECT.', 170, '#5cff6a', .04], [19.2, 20.1, 'KABOOM!', 230, '#ffb21a', -.08]];
function speedLines(k, seed) { if (k <= 0) return; ctx.save(); ctx.translate(W / 2, H * .45); for (let i = 0; i < 70; i++) { const a = (i * 2.399 + seed) % (Math.PI * 2), r0 = 380 + ((i * 97) % 300), len = 500 + ((i * 53) % 700); ctx.strokeStyle = `rgba(255,255,255,${.35 * k})`; ctx.lineWidth = 3 + (i % 4) * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len)); ctx.stroke(); } ctx.restore(); }
function overlay(t, s) {
  ctx.filter = 'none'; ctx.drawImage(renderer.domElement, 0, 0);
  // impact frames
  const fi = Math.round(s * FPS), boomF = Math.round(T.boom * FPS), crashF = Math.round(T.crash * FPS);
  if (fi === boomF) { ctx.fillStyle = '#fff6e0'; ctx.fillRect(0, 0, W, H); }
  else if (fi === boomF + 1 || fi === crashF) { ctx.filter = 'invert(1) grayscale(1) contrast(4)'; ctx.drawImage(out, 0, 0); ctx.filter = 'none'; }
  // warm grade + vignette
  ctx.fillStyle = 'rgba(255,150,60,.06)'; ctx.fillRect(0, 0, W, H);
  const vg = ctx.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // roar red pulse
  const roarK = (s > T.roar[0] && s < T.roar[1] ? .5 + .5 * Math.sin(s * 18) : 0) * .25 + (s > T.lunge[0] && s < T.cut ? .3 : 0);
  if (roarK > 0) { const rg = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .8); rg.addColorStop(0, 'rgba(255,0,0,0)'); rg.addColorStop(1, `rgba(200,0,0,${roarK})`); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); }
  // lick slobber on the lens
  for (const L of T.licks) { const d = s - (L + .15); if (d < 0 || d > 1.4) continue; const a = .5 * (1 - d / 1.4); ctx.save(); ctx.translate(W * (L < 7 ? .42 : .6), H * .55); ctx.rotate(L < 7 ? -.6 : .5); const g = ctx.createLinearGradient(-500, 0, 500, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(235,245,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 560, 170 - d * 40, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${a * .9})`; for (let j = 0; j < 7; j++) { ctx.beginPath(); ctx.ellipse(-300 + j * 95, -40 + (j % 3) * 40 + d * 90 * (j % 2 + 1), 12, 22 + d * 30, 0, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
  // speed lines
  speedLines(bump(s, T.getUp[0] - .05, .45), 1); speedLines(bump(s, T.boom, .9), 2); speedLines(ss(T.lunge[0], T.cut, s), 3);
  // explosion flash fade
  const db = s - T.boom; if (db > 0 && db < .3 && t >= T.previewEnd || (t < T.previewEnd && db > 0 && db < .3)) { ctx.fillStyle = `rgba(255,220,160,${.45 * (1 - db / .3)})`; ctx.fillRect(0, 0, W, H); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // preview title + cut flash
  if (t < T.previewEnd) {
    const k = clamp(t / .15), sc = 1 + (1 - k) * .7, j = shakeAt(s) * 8;
    ctx.save(); ctx.translate(W / 2 + j * Math.sin(t * 80), H * .19 + j * Math.cos(t * 70)); ctx.scale(sc, sc); ctx.rotate(-.04);
    strokeText('HOW TO ESCAPE', 0, -70, 112, '#ffffff'); strokeText('A BEAR', 0, 75, 185, '#ff3b2f'); ctx.restore();
  }
  if (Math.abs(t - .85) < .05 || Math.abs(t - T.previewEnd) < .06) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(0, 0, W, H); }
  // stamps
  if (t >= T.previewEnd) for (const [a, b, txt, size, col, rot] of STAMPS) { if (s < a || s >= b) continue; const d = s - a, k = clamp(d / .12), sc = lerp(2.4, 1, 1 - Math.pow(1 - k, 3)), jit = d < .25 ? 6 * Math.sin(d * 120) : 0; ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + jit, H * (txt === 'KABOOM!' ? .6 : .4)); ctx.rotate(rot); ctx.scale(sc, sc); strokeText(txt, 0, 0, size, col, '#000', size * .18); ctx.restore(); ctx.globalAlpha = 1; }
  // captions
  if (t >= T.previewEnd && t < T.cut) {
    const ch = CHUNKS.find(c => t >= c[0].s - .05 && t < c[c.length - 1].e + .12);
    if (ch) {
      const age = t - ch[0].s, sc = 1 + .2 * Math.exp(-age * 18) * (age > 0 ? 1 : 0), size = 98; ctx.font = `900 ${size}px Nunito`;
      const widths = ch.map(w => ctx.measureText(w.w.toUpperCase()).width), sp = 26, total = widths.reduce((a, b) => a + b, 0) + sp * (ch.length - 1);
      ctx.save(); ctx.translate(W / 2, H * .3); ctx.scale(sc, sc); let x = -total / 2;
      ch.forEach((w, i) => { const on = t >= w.s && t < w.e + .12, swear = /fuck/i.test(w.w); strokeText(w.w.toUpperCase(), x + widths[i] / 2, 0, size, swear ? '#ff3b2f' : on ? '#ffe14a' : '#ffffff'); x += widths[i] + sp; });
      ctx.restore();
    }
  }
  // end card
  if (t >= T.cut) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    const k2 = clamp((t - T.cut - .05) / .2), sc = 1 + (1 - k2) * .5;
    ctx.save(); ctx.globalAlpha = k2; ctx.translate(W / 2, H * .43); ctx.scale(sc, sc); strokeText('PART 2?', 0, 0, 200, '#ff3b2f'); ctx.restore();
    const k3 = clamp((t - 27.75) / .25); ctx.globalAlpha = k3; strokeText('BRING A BIGGER ROCKET', W / 2, H * .43 + 170, 70, '#ffffff'); ctx.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- API
function sceneTime(t) { if (t < .85) return 15.0 + t; if (t < T.previewEnd) return 18.85 + (t - .85); return t; }
window.frameCount = Math.round(T.duration * FPS);
window.renderTime = t => { const s = sceneTime(t); renderAt(s); overlay(t, s); return out.toDataURL('image/jpeg', .92); };
window.renderFrame = i => window.renderTime(i / FPS);
window.debugView = (t, pos, look) => { renderAt(t, true); const dc = new THREE.PerspectiveCamera(40, W / H, .02, 900); dc.position.set(...pos); dc.lookAt(...look); scene.add(dc); grassMesh.visible = false; renderer.render(scene, dc); grassMesh.visible = true; scene.remove(dc); ctx.drawImage(renderer.domElement, 0, 0); return out.toDataURL('image/jpeg', .9); };
(async () => {
  const f = new FontFace('Nunito', 'url(/node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2)', { weight: '900' });
  await f.load(); document.fonts.add(f);
  computeBoomPoints();
  renderAt(19.3); renderAt(5);
  window.ready = true;
})();
