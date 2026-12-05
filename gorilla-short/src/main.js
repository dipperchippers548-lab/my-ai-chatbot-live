const SEGS = [{"line": 0,"text": "How to escape a gorilla.","s": 0.0,"e": 1.09},{"line": 1,"text": "Right.","s": 1.12,"e": 1.45},{"line": 1,"text": "Step one.","s": 1.48,"e": 2.0},{"line": 1,"text": "Show him who's boss.","s": 2.02,"e": 3.18},{"line": 2,"text": "Beat your chest.","s": 3.2,"e": 3.95},{"line": 2,"text": "Go on.","s": 3.98,"e": 4.3},{"line": 2,"text": "Harder.","s": 4.32,"e": 4.71},{"line": 3,"text": "Oh no.","s": 4.73,"e": 5.35},{"line": 3,"text": "(sigh)","s": 5.37,"e": 5.65},{"line": 3,"text": "He's much better at it.","s": 5.67,"e": 7.12},{"line": 4,"text": "Fun fact.","s": 7.14,"e": 7.72},{"line": 4,"text": "A gorilla","s": 7.75,"e": 8.19},{"line": 4,"text": "is ten times stronger than you.","s": 8.22,"e": 9.58},{"line": 4,"text": "You can't even open a jar.","s": 9.61,"e": 11.05},{"line": 5,"text": "Step two.","s": 11.08,"e": 11.62},{"line": 5,"text": "Offer him a banana.","s": 11.64,"e": 12.59},{"line": 6,"text": "Good.","s": 12.62,"e": 12.91},{"line": 6,"text": "He's eating it.","s": 12.93,"e": 13.47},{"line": 7,"text": "Oh.","s": 13.49,"e": 14.06},{"line": 7,"text": "He's eating your hand as well.","s": 14.08,"e": 15.48},{"line": 8,"text": "So now you've got no banana,","s": 15.51,"e": 16.74},{"line": 8,"text": "and one hand.","s": 16.76,"e": 17.59},{"line": 8,"text": "Bollocks.","s": 17.62,"e": 18.06},{"line": 9,"text": "Step three.","s": 18.08,"e": 18.72},{"line": 9,"text": "Run!","s": 18.74,"e": 19.22},{"line": 9,"text": "Run, you absolute muppet!","s": 19.24,"e": 20.78},{"line": 10,"text": "He's throwing a boulder.","s": 20.8,"e": 21.74},{"line": 10,"text": "Duck!","s": 21.76,"e": 22.13},{"line": 10,"text": "Fucking duck!","s": 22.15,"e": 23.18},{"line": 11,"text": "And that","s": 23.21,"e": 23.68},{"line": 11,"text": "is how you do not escape a gorilla.","s": 23.71,"e": 25.66},{"line": 12,"text": "He runs the channel now.","s": 25.68,"e": 26.55},{"line": 12,"text": "Subscribe,","s": 26.57,"e": 27.22},{"line": 12,"text": "or he finds you next.","s": 27.24,"e": 28.5},{"line": 13,"text": "FUUUCK!","s": 28.69,"e": 29.83}];
// HOW TO ESCAPE A GORILLA — first-person 3D short (built by src/build.sh from the _*.js parts; edit those, not main.js)
'use strict';
const W = 1080, H = 1920, FPS = 30;
const S = i => SEGS[i].s, E = i => SEGS[i].e;
const T = {
  duration: 31.26, hookEnd: 1.1, hookHit: .35,
  pats: [S(4) + .2, S(4) + .38, S(4) + .56, S(5) + .1, S(6) + .05, S(6) + .2],
  beat: [E(6) + .02, E(6) + .87], roar: [E(6) + .55, E(6) + 1.45], smug: S(9),
  stats: [S(10) - .02, E(13) + .03], strong: S(12), jar: S(13), bonk: E(13) - .05,
  approach: [S(14) + .2, S(16) - .05], pop: S(15) + .55, munch: [S(17), S(17) + .5], chomp: E(17) - .05, gulp: E(19) - .1,
  noBanana: S(20), oneHand: S(21), bollocks: S(22), step3: S(23), run: S(24),
  boulderLine: S(26), rip: S(26) + .15, throw: S(27) - .2, slow: [S(28) - .15, E(28) - .3], duck: [S(28) + .3, S(28) + .7], crash: E(28),
  lying: E(28) + .1, loomIn: S(30) + .3, vlog: [S(31) - .02, S(33) - .02], sub: S(32) + .1,
  night: S(33) - .02, scare: S(34) - .05, fire: E(34) - .35, boom: E(34) - .07,
};
window.TIMELINE = { T, SEGS };
// ---------------------------------------------------------------- helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const bump = (t, t0, d) => (t >= t0 && t < t0 + d) ? Math.sin((t - t0) / d * Math.PI) : 0;
const kf = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ss(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hgt = (x, z) => (Math.sin(x * .15) * Math.cos(z * .13) * .7 + Math.sin(x * .05 + z * .07) * 1.1) * ss(5, 16, Math.abs(x));

// ---------------------------------------------------------------- renderer + scene
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene();
const FOG_DAY = new THREE.Color(0x9cbf8e), FOG_NIGHT = new THREE.Color(0x03070a);
scene.fog = new THREE.FogExp2(FOG_DAY.clone(), .026);
const skyU = { night: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float night;varying vec3 p;void main(){float h=clamp(p.y,0.,1.);vec3 c=mix(vec3(.72,.88,.7),vec3(.55,.78,.95),smoothstep(0.,.6,h));c=mix(c,vec3(.01,.02,.03),night);gl_FragColor=vec4(c,1.);}' }));
scene.add(sky);
const hemi = new THREE.HemisphereLight(0xe4ffd2, 0x2b3a18, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0c4, 2.7); sun.position.set(-14, 30, 10); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, far: 90 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
const SUNDIR = sun.position.clone().normalize();

// ground
{
  const g = new THREE.PlaneGeometry(240, 240, 160, 160); g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position, cols = [];
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, hgt(x, z)); const t = .5 + .5 * Math.sin(x * .4) * Math.cos(z * .37); const dirt = Math.abs(x) < 2.2 ? .6 : 0; const c = new THREE.Color().setHSL(lerp(.22, .09, dirt * (.6 + .4 * t)), lerp(.5, .35, dirt), .13 + t * .05 + rnd() * .025 + dirt * .04); cols.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.receiveShadow = true; scene.add(m);
}
const onPath = (x, z) => Math.abs(x) < 4.2 && z > -14 && z < 33;
// grass
{
  const blade = new THREE.ConeGeometry(.05, .45, 3); blade.translate(0, .22, 0);
  const N = 90000, gm = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85 }), N);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const x = (rnd() - .5) * 22, z = -20 + rnd() * 62; const k = (Math.abs(x) < 1.6 ? .35 : 1) * (.4 + rnd() * .7);
    e.set((rnd() - .5) * .6, rnd() * 6, (rnd() - .5) * .6); q.setFromEuler(e); sc.set(k, k * (.6 + rnd()), k);
    v.set(x, hgt(x, z) - .02, z); m.compose(v, q, sc); gm.setMatrixAt(i, m); gm.setColorAt(i, c.setHSL(.24 + rnd() * .07, .55, .2 + rnd() * .15));
  }
  gm.receiveShadow = true; scene.add(gm); window.grassMesh = gm;
}
// leaf geometry: lies in XZ, grows along +z, droops
function leafGeo(len, wid, droop) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(wid, len * .25, wid * .9, len * .75, 0, len); s.bezierCurveTo(-wid * .9, len * .75, -wid, len * .25, 0, 0);
  const g = new THREE.ShapeGeometry(s, 10); g.rotateX(Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = p.getX(i); p.setY(i, -droop * z * z / len + Math.abs(x) * .25); }
  g.computeVertexNormals(); return g;
}
const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .7, side: THREE.DoubleSide });
const LEAVES = [];   // [geo, list of {p, yaw, pitch, roll, s, col}]
function plantLeaves(geo, list) { const im = new THREE.InstancedMesh(geo, leafMat, list.length); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), sc = new THREE.Vector3();
  list.forEach((L, i) => { e.set(L.pitch, L.yaw, L.roll || 0); q.setFromEuler(e); sc.setScalar(L.s); m.compose(L.p, q, sc); im.setMatrixAt(i, m); im.setColorAt(i, L.col); }); im.castShadow = true; im.receiveShadow = true; scene.add(im); return im; }
const bigLeaves = [], fernLeaves = [], palmLeaves = [];
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function elephantEar(x, z, k) { const y = hgt(x, z); const n = 5 + Math.floor(rnd() * 4); for (let i = 0; i < n; i++) bigLeaves.push({ p: V3(x, y + (.3 + rnd() * .7) * k, z), yaw: rnd() * 6.28, pitch: -.2 - rnd() * .5, roll: (rnd() - .5) * .4, s: k * (.7 + rnd() * .5), col: new THREE.Color().setHSL(.27 + rnd() * .06, .6, .2 + rnd() * .1) }); }
function fern(x, z, k) { const y = hgt(x, z); for (let i = 0; i < 9; i++) fernLeaves.push({ p: V3(x, y + .05, z), yaw: i / 9 * 6.28 + rnd(), pitch: -.5 - rnd() * .5, s: k * (.7 + rnd() * .5), col: new THREE.Color().setHSL(.25 + rnd() * .05, .65, .22 + rnd() * .1) }); }
const trunkM = new THREE.MeshStandardMaterial({ color: 0x5a4a38, roughness: .95 }), mossM = new THREE.MeshStandardMaterial({ color: 0x4a6a2a, roughness: 1 });
const canopy = [];
function jtree(x, z, k) {
  const g = new THREE.Group(), h = 14 + rnd() * 8;
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.35 * k, .6 * k, h, 10), rnd() < .5 ? trunkM : mossM); tr.position.y = h / 2; tr.castShadow = tr.receiveShadow = true; g.add(tr);
  for (let j = 0; j < 4; j++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.12 * k, 1.6 * k, 1.1 * k), trunkM); const a = j * 1.57 + rnd() * .4; b.position.set(Math.cos(a) * .55 * k, .6 * k, Math.sin(a) * .55 * k); b.rotation.set(0, -a, 0); b.rotateX(.35); b.castShadow = true; g.add(b); }
  const cg = new THREE.Group(); cg.position.y = h; g.add(cg); canopy.push(cg);
  for (let j = 0; j < 6; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((2.4 + rnd() * 1.6) * k, 1), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(.26 + rnd() * .07, .55, .16 + rnd() * .1), roughness: .9, flatShading: true })); b.position.set((rnd() - .5) * 4 * k, (rnd() - .3) * 2 * k, (rnd() - .5) * 4 * k); b.scale.y = .6; b.castShadow = true; cg.add(b); }
  g.position.set(x, hgt(x, z) - .1, z); g.rotation.set((rnd() - .5) * .06, rnd() * 6, (rnd() - .5) * .06); scene.add(g);
  // vines
  for (let j = 0; j < 2; j++) if (rnd() < .6) { const L = 5 + rnd() * 8; const v = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, L, 5), mossM); v.position.set(x + (rnd() - .5) * 3, h - L / 2 + hgt(x, z), z + (rnd() - .5) * 3); scene.add(v); }
  return g;
}
function palm(x, z, k) {
  const g = new THREE.Group(); let p = V3(0, 0, 0); const lean = (rnd() - .5) * .5, segs = 7, h = (5 + rnd() * 3) * k;
  for (let i = 0; i < segs; i++) { const q = V3(Math.sin(lean) * i * i * .03 * k, (i + 1) * h / segs, 0); const c = new THREE.Mesh(new THREE.CylinderGeometry(.14 * k, .17 * k, h / segs + .05, 8), trunkM); c.position.copy(p).lerp(q, .5); c.lookAt(q.clone().add(g.position)); c.rotateX(Math.PI / 2); c.castShadow = true; g.add(c); p = q; }
  g.position.set(x, hgt(x, z), z); g.rotation.y = rnd() * 6; scene.add(g); g.updateMatrixWorld(true);
  const top = p.clone().applyMatrix4(g.matrixWorld); for (let i = 0; i < 9; i++) palmLeaves.push({ p: top, yaw: i / 9 * 6.28 + rnd() * .3, pitch: -.15 - rnd() * .3, s: k * (.9 + rnd() * .3), col: new THREE.Color().setHSL(.25 + rnd() * .05, .6, .22 + rnd() * .08) });
}
// placement: clearing + path corridor stays open
const treePos = [];
for (let i = 0; i < 420 && treePos.length < 95; i++) { const x = (rnd() - .5) * 80, z = -45 + rnd() * 110; if (onPath(x, z) || Math.abs(x) < 5.5 && z > -14 && z < 33) continue; if (treePos.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 14)) continue; treePos.push([x, z]); jtree(x, z, .8 + rnd() * .7); }
for (const [x, z, k] of [[-5.2, -7, 1.3], [5.6, -9, 1.5], [-6, 2, 1.1], [6.4, 6, 1.2], [-6, 14, 1.2], [6, 20, 1.4], [-5.8, 27, 1.3], [1.5, 38, 1.6], [-3, 36, 1.2]]) jtree(x, z, k);
for (let i = 0; i < 40; i++) { const x = (rnd() < .5 ? -1 : 1) * (4.5 + rnd() * 20), z = -30 + rnd() * 80; palm(x, z, .8 + rnd() * .5); }
for (let i = 0; i < 260; i++) { const x = (rnd() - .5) * 50, z = -30 + rnd() * 80; if (Math.abs(x) < 2.6 + (z > -8 && z < 30 ? 1.2 : 0)) continue; if (rnd() < .45) elephantEar(x, z, .8 + rnd() * .9); else fern(x, z, .6 + rnd() * .6); }
for (const [x, z] of [[-3.5, -4], [3.2, -5], [-2.8, -8], [3.6, -2], [-3.4, 1], [3.8, 9], [-3.2, 12], [3.1, 16], [-3.4, 22], [3.5, 25]]) elephantEar(x, z, 1.3);
plantLeaves(leafGeo(1.1, .42, .35), bigLeaves); plantLeaves(leafGeo(.9, .12, .5), fernLeaves); plantLeaves(leafGeo(2.6, .32, .9), palmLeaves);
// rocks
const rockM = new THREE.MeshStandardMaterial({ color: 0x77786e, roughness: .95, flatShading: true });
for (let i = 0; i < 30; i++) { const x = (rnd() < .5 ? -1 : 1) * (2.5 + rnd() * 12), z = -20 + rnd() * 60; const r = new THREE.Mesh(new THREE.IcosahedronGeometry(.3 + rnd() * .6, 1), rockM); r.position.set(x, hgt(x, z) + .1, z); r.scale.y = .6; r.rotation.y = rnd() * 6; r.castShadow = r.receiveShadow = true; scene.add(r); }
// god rays
const rayTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.3, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 256); const h = x.createLinearGradient(0, 0, 64, 0); return new THREE.CanvasTexture(c); })();
const rays = [];
{ const rm = new THREE.MeshBasicMaterial({ map: rayTex, color: 0xfff2c0, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (const [x, z, r] of [[-3, -6, 1.6], [2.5, -10, 2.2], [0, 2, 1.2], [-1.5, 12, 1.8], [2, 20, 1.5], [-2, 28, 2], [4, -16, 2.5], [-6, -12, 2]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * .3, r, 34, 12, 1, true), rm.clone()); m.position.set(x, 0, z).addScaledVector(SUNDIR, 16); m.quaternion.setFromUnitVectors(V3(0, 1, 0), SUNDIR); scene.add(m); rays.push(m); } }
// mist + motes
const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const mists = []; for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xe8f5e0, transparent: true, opacity: .12, depthWrite: false })); const x = (rnd() - .5) * 26, z = -18 + rnd() * 55; s.position.set(x, .6 + rnd() * 1.2, z); s.scale.set(7 + rnd() * 5, 2.5, 1); s.userData.x = x; scene.add(s); mists.push(s); }
const motes = []; for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xfff6b0, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); s.userData = { x: (rnd() - .5) * 12, y: .5 + rnd() * 3, z: -8 + rnd() * 36, ph: rnd() * 6 }; s.scale.setScalar(.05 + rnd() * .04); scene.add(s); motes.push(s); }
// falling leaves (chest beat shakes them loose)
const fallLeafTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#4f8a2a'; x.beginPath(); x.ellipse(32, 32, 12, 28, .5, 0, Math.PI * 2); x.fill(); return new THREE.CanvasTexture(c); })();
const fallLeaves = []; for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fallLeafTex, transparent: true, depthWrite: false })); s.userData = { x: (rnd() - .5) * 10, z: -6 + rnd() * 8, y0: 6 + rnd() * 6, sp: .8 + rnd() * .8, ph: rnd() * 6, dl: rnd() * .8 }; s.scale.setScalar(.18 + rnd() * .1); scene.add(s); fallLeaves.push(s); }
function envUpdate(t, night, beatK, camZ) {
  hemi.intensity = lerp(1.0, .04, night); sun.intensity = lerp(2.7, 0, night); skyU.night.value = night;
  scene.fog.color.copy(FOG_DAY).lerp(FOG_NIGHT, night); scene.fog.density = lerp(.026, .09, night);
  renderer.toneMappingExposure = lerp(1.1, .9, night);
  sun.target.position.set(0, 0, camZ - 4); sun.position.copy(sun.target.position).addScaledVector(SUNDIR, 40);
  rays.forEach((r, i) => { r.material.opacity = (.07 + .03 * Math.sin(t * .7 + i)) * (1 - night); });
  mists.forEach((m, i) => { m.position.x = m.userData.x + Math.sin(t * .1 + i) * 1.5; m.material.opacity = .12 * (1 - night * .7); m.material.color.setHex(night > .5 ? 0x223040 : 0xe8f5e0); });
  motes.forEach(m => { const u = m.userData; m.position.set(u.x + Math.sin(t * .6 + u.ph) * .5, u.y + Math.sin(t * .9 + u.ph * 2) * .3, u.z + Math.cos(t * .5 + u.ph) * .5); m.material.opacity = .8 * (.5 + .5 * Math.sin(t * 3 + u.ph * 5)); m.material.color.setHex(night > .5 ? 0xb8ff7a : 0xfff6b0); });
  canopy.forEach((c, i) => { c.position.x = Math.sin(t * 40 + i) * .25 * beatK; c.rotation.z = Math.sin(t * 33 + i * 2) * .03 * beatK; });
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

// ---------------------------------------------------------------- gorilla (faces +z, upright height ~1.75 * scale)
function makeGorilla() {
  const C = (h, s, l) => new THREE.Color().setHSL(h, s, l);
  const FUR = C(.07, .1, .085), FURD = C(.07, .1, .05), FURL = C(.07, .07, .15), SILVER = C(.08, .05, .55), SKIN = C(.05, .1, .13), SKIND = C(.05, .1, .07);
  const mix = (a, b, k) => a.clone().lerp(b, clamp(k));
  const coat = (s, n = 0) => mix(FUR, s < 0 ? FURL : FURD, Math.abs(s) * .5 + n);
  const furM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 });
  const sk = new THREE.MeshStandardMaterial({ color: SKIN, roughness: .5 }), skd = new THREE.MeshStandardMaterial({ color: SKIND, roughness: .45 });
  const black = new THREE.MeshStandardMaterial({ color: 0x050403, roughness: .3 }), shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mouthM = new THREE.MeshStandardMaterial({ color: 0x4a1015, roughness: .6 }), toothM = new THREE.MeshStandardMaterial({ color: 0xf2ead2, roughness: .35 });
  const scleraM = new THREE.MeshStandardMaterial({ color: 0xd8c9b0, roughness: .3 }), irisM = new THREE.MeshStandardMaterial({ color: 0x4a2a10, roughness: .3, emissive: 0xff2010, emissiveIntensity: 0 });
  const tuftM = new THREE.MeshStandardMaterial({ color: FURD, roughness: 1 });
  const add = (parent, geo, mat, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); m.castShadow = true; parent.add(m); return m; };
  const S1 = new THREE.SphereGeometry(1, 20, 14);
  const tufts = (parent, n, y0, y1, r, back = 1) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, y = lerp(y0, y1, (i * .37) % 1); add(parent, new THREE.ConeGeometry(.035, .14, 5), tuftM, [Math.cos(a) * r, y, Math.sin(a) * r * back], [1, 1, 1], [Math.PI + Math.sin(a) * .5, 0, Math.cos(a) * .5]); } };
  const root = new THREE.Group(), scaleG = new THREE.Group(), hips = new THREE.Group(), torso = new THREE.Group();
  root.add(scaleG); scaleG.add(hips); hips.add(torso);
  // torso
  add(torso, loft([[0, -.06, -.02, .01, .01], [0, 0, -.02, .27, .23], [0, .15, 0, .32, .27], [0, .32, .03, .37, .3], [0, .48, .02, .44, .3], [0, .6, -.01, .48, .28], [0, .7, -.04, .36, .22], [0, .79, -.05, .18, .15], [0, .81, -.05, .01, .01]], [0, 0, 1],
    (u, s, c) => { if (s > .5 && u > .5 && u < .82) return mix(SKIN, FURD, ss(.5, .9, Math.abs(c) * 1.8) + ss(.75, .82, u)); if (s < -.15 && u > .1 && u < .7) return mix(FUR, SILVER, ss(-.15, -.6, s) * (1 - ss(.55, .7, u)) * ss(.1, .25, u)); return coat(s); }, 30), furM);
  // hoodie (vlog scene)
  const hoodM = new THREE.MeshStandardMaterial({ color: 0x3e4a38, roughness: .9 });
  const hoodie = new THREE.Group(); torso.add(hoodie);
  add(hoodie, loft([[0, -.02, -.02, .3, .26], [0, .15, 0, .35, .3], [0, .32, .03, .4, .33], [0, .48, .02, .47, .33], [0, .6, -.01, .51, .31], [0, .7, -.04, .39, .25], [0, .76, -.05, .25, .2]], [0, 0, 1], () => new THREE.Color(0x3e4a38), 24), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }));
  add(hoodie, S1, hoodM, [0, .78, -.2], [.24, .2, .14]);
  // neck + head
  const neck = new THREE.Group(); neck.position.set(0, .72, .06); torso.add(neck);
  const head = new THREE.Group(); neck.add(head);
  add(head, S1, furM.clone(), [0, .13, -.02], [.17, .18, .17]).material = new THREE.MeshStandardMaterial({ color: FUR, roughness: .9 });
  const furSolid = new THREE.MeshStandardMaterial({ color: FUR, roughness: .9 });
  add(head, S1, furSolid, [0, .26, -.06], [.08, .12, .13]);           // sagittal crest
  add(head, S1, furSolid, [0, .05, -.01], [.19, .13, .15]);           // jowls
  add(head, S1, sk, [0, .12, .1], [.13, .12, .075]);                 // face plate
  add(head, S1, sk, [0, .065, .125], [.11, .07, .09]);                // muzzle (upper)
  add(head, S1, skd, [0, .105, .19], [.06, .04, .035]);               // nose
  for (const x of [-.023, .023]) add(head, new THREE.SphereGeometry(.014, 10, 8), black, [x, .09, .215], [1, .7, .6]);
  add(head, S1, mouthM, [0, .015, .1], [.085, .045, .085]);           // mouth cavity
  const brows = [], eyes = [], lids = [];
  for (const s of [-1, 1]) {
    const bg = new THREE.Group(); bg.position.set(s * .055, .175, .16); head.add(bg); brows.push(bg);
    const cg = new THREE.CapsuleGeometry(.024, .07, 4, 10); cg.rotateZ(Math.PI / 2); add(bg, cg, skd, [s * .005, 0, 0]);
    const eg = new THREE.Group(); eg.position.set(s * .052, .135, .158); head.add(eg); eyes.push(eg);
    add(eg, new THREE.SphereGeometry(.025, 14, 10), scleraM, [0, 0, 0], [1, 1, .7]);
    add(eg, new THREE.SphereGeometry(.017, 14, 10), irisM, [0, 0, .012], [1, 1, .6]);
    add(eg, new THREE.SphereGeometry(.009, 10, 8), black, [0, 0, .02], [1, 1, .5]);
    add(eg, new THREE.SphereGeometry(.004, 6, 5), shine, [s * .004 + .004, .006, .025]);
    const lid = new THREE.Group(); lid.position.copy(eg.position); head.add(lid); lids.push(lid);
    add(lid, new THREE.SphereGeometry(.029, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), sk, [0, 0, .002], [1, 1, .78]);
    add(head, S1, sk, [s * .16, .12, -.01], [.025, .04, .018]);       // ears
  }
  const jaw = new THREE.Group(); jaw.position.set(0, .045, .04); head.add(jaw);
  add(jaw, S1, sk, [0, -.04, .08], [.1, .045, .1]);
  add(jaw, S1, mouthM, [0, -.012, .075], [.082, .018, .08]);
  const fangG = new THREE.ConeGeometry(.012, .05, 8), incG = new THREE.ConeGeometry(.008, .022, 6);
  for (const s of [-1, 1]) { add(head, fangG, toothM, [s * .045, .005, .16], [1, 1, 1], [Math.PI, 0, 0]); add(jaw, fangG, toothM, [s * .04, -.005, .145], [.9, .9, .9]); }
  for (const x of [-.022, -.007, .007, .022]) { add(head, incG, toothM, [x, .015, .19], [1, 1, 1], [Math.PI, 0, 0]); add(jaw, incG, toothM, [x * .9, -.005, .17]); }
  // arms
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .42, .58, -.02); torso.add(sh);
    add(sh, loft([[0, .08, 0, .01, .01], [0, .05, 0, .16, .16], [0, -.1, 0, .15, .14], [0, -.3, 0, .12, .115], [0, -.46, 0, .1, .1], [0, -.5, 0, .01, .01]], [0, 0, 1], (u, sn) => coat(-sn * .5), 18), furM);
    add(sh, S1, furSolid, [0, 0, 0], [.17, .17, .17]);
    const el = new THREE.Group(); el.position.set(0, -.46, 0); sh.add(el); add(el, S1, furSolid, [0, 0, 0], [.105, .105, .105]);
    add(el, loft([[0, .04, 0, .01, .01], [0, .02, 0, .11, .11], [0, -.15, 0, .125, .12], [0, -.33, 0, .09, .085], [0, -.42, 0, .075, .07], [0, -.45, 0, .01, .01]], [0, 0, 1], (u, sn) => coat(-sn * .5), 18), furM);
    const hand = new THREE.Group(); hand.position.set(0, -.43, 0); el.add(hand);
    add(hand, S1, sk, [0, -.06, .01], [.075, .085, .085]);
    for (let i = 0; i < 4; i++) add(hand, new THREE.SphereGeometry(.026, 10, 8), sk, [(i - 1.5) * .034, -.13, .035]);
    add(hand, S1, sk, [-s * .06, -.05, .05], [.025, .045, .025]);
    arms.push({ sh, el, hand, s });
  }
  // legs
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .17, .02, 0); hips.add(hip);
    add(hip, loft([[0, .1, 0, .01, .01], [0, .06, 0, .17, .16], [0, -.15, .02, .15, .14], [0, -.34, 0, .11, .1], [0, -.38, 0, .01, .01]], [0, 0, 1], (u, sn) => coat(-sn * .4), 16), furM);
    const kn = new THREE.Group(); kn.position.set(0, -.36, 0); hip.add(kn); add(kn, S1, furSolid, [0, 0, 0], [.1, .1, .1]);
    add(kn, loft([[0, .03, 0, .01, .01], [0, .01, 0, .1, .1], [0, -.15, -.01, .09, .09], [0, -.3, 0, .075, .075], [0, -.33, 0, .01, .01]], [0, 0, 1], () => FURD, 14), furM);
    const ft = new THREE.Group(); ft.position.set(0, -.32, 0); kn.add(ft);
    add(ft, S1, sk, [0, -.02, .06], [.075, .045, .15]);
    legs.push({ hip, kn, ft, s });
  }
  // props
  const phone = new THREE.Group(); arms[1].hand.add(phone); phone.position.set(0, -.13, .07);
  add(phone, new THREE.BoxGeometry(.075, .15, .012), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .3 }), [0, 0, 0], [1, 1, 1], [.3, 0, 0]);
  const gl = new THREE.Group(); torso.add(gl); gl.position.set(0, .36, .5);   // grenade launcher, points +z
  { const mm = new THREE.MeshStandardMaterial({ color: 0x3b3f2a, roughness: .5, metalness: .4 }), bm = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .4, metalness: .5 });
    const tube = new THREE.CylinderGeometry(.075, .075, .7, 16); tube.rotateX(Math.PI / 2); add(gl, tube, mm, [0, 0, .15]);
    const bore = new THREE.CylinderGeometry(.058, .058, .02, 16); bore.rotateX(Math.PI / 2); add(gl, bore, black, [0, 0, .5]);
    const drum = new THREE.CylinderGeometry(.14, .14, .2, 12); drum.rotateX(Math.PI / 2); add(gl, drum, bm, [0, -.05, -.15]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const c = new THREE.CylinderGeometry(.035, .035, .21, 10); c.rotateX(Math.PI / 2); add(gl, c, mm, [Math.cos(a) * .09, -.05 + Math.sin(a) * .09, -.15]); }
    add(gl, new THREE.BoxGeometry(.05, .16, .07), bm, [0, -.12, .05], [-.3, 0, 0]); add(gl, new THREE.BoxGeometry(.06, .1, .3), bm, [0, -.02, -.38]);
    add(gl, new THREE.BoxGeometry(.03, .05, .05), bm, [0, .09, .3]); }
  const glFlash = new THREE.PointLight(0xffa040, 0, 12, 1.5); gl.add(glFlash); glFlash.position.set(0, 0, .7);
  scene.add(root);
  return { root, scaleG, hips, torso, neck, head, jaw, brows, eyes, lids, arms, legs, hoodie, phone, gl, glFlash, irisM };
}
// pose fields (all optional): hip, lean, roll, sh: [[x,z,y] left, [x,z,y] right], el: [l, r], th: [l, r], kn: [l, r], hx, hy, hz, jaw, brow (+angry/-worried), browR (raise right brow), lids (0 open .. 1 closed)
const P0 = { hip: .7, lean: .08, roll: 0, sh: [[-.1, .25, 0], [-.1, .25, 0]], el: [-.25, -.25], th: [-.15, -.15], kn: [.3, .3], hx: 0, hy: 0, hz: 0, jaw: 0, brow: .3, browR: 0, lids: .15 };
const POSE = {
  up: P0,
  quad: { ...P0, hip: .62, lean: 1.05, sh: [[-1.35, .12, 0], [-1.35, .12, 0]], el: [.2, .2], th: [-.6, -.6], kn: [.9, .9], hx: -.15 },
  sit: { ...P0, hip: .3, lean: .22, sh: [[-.55, .3, 0], [-.55, .3, 0]], el: [-.9, -.9], th: [-1.45, -1.45], kn: [1.3, 1.3], hx: .05, lids: .4, brow: 0 },
  beat: { ...P0, lean: -.05, sh: [[-.75, .3, -1.25], [-.75, .3, -1.25]], el: [-1.9, -1.9], hx: -.25, jaw: .2, brow: .8 },
  lift: { ...P0, hip: .66, lean: -.08, sh: [[-2.85, .25, 0], [-2.85, .25, 0]], el: [-.55, -.55], th: [-.3, -.3], kn: [.55, .55], jaw: .5, brow: 1 },
  throw: { ...P0, lean: .45, sh: [[-1.0, .05, 0], [-1.0, .05, 0]], el: [-.05, -.05], th: [-.5, .1], kn: [.6, .2], jaw: .8, brow: 1 },
  selfie: { ...P0, sh: [[-.3, .35, 0], [-1.5, -.05, .3]], el: [-.4, -.35], hx: .08, hy: -.08, jaw: .3, brow: -.2, lids: .05 },
  aim: { ...P0, hip: .62, lean: .3, sh: [[-1.0, .2, -.9], [-1.0, .2, -.9]], el: [-1.15, -1.15], th: [-.6, -.3], kn: [.8, .4], hx: -.3, jaw: .6, brow: 1, lids: 0 },
  loom: { ...P0, hip: .68, lean: .95, sh: [[-.9, .3, 0], [-.9, .3, 0]], el: [-.3, -.3], th: [-.5, -.5], kn: [.7, .7], hx: .25, brow: -.3, browR: .5, lids: .35 },
};
const mixPose = (a, b, k) => { const o = {}; for (const key in P0) { const A = a[key] ?? P0[key], B = b[key] ?? P0[key]; o[key] = Array.isArray(A) ? A.map((v, i) => Array.isArray(v) ? v.map((w, j) => lerp(w, B[i][j], k)) : lerp(v, B[i], k)) : lerp(A, B, k); } return o; };
function poseGorilla(g, st) {
  const p = st.pose, t = st.t, w = st.walk || 0, ph = (st.phase || 0) * Math.PI * 2;
  g.root.position.set(st.x, hgt(st.x, st.z), st.z); g.root.rotation.y = st.yaw || 0; g.scaleG.scale.setScalar(st.scale || 1.25);
  g.hips.position.y = p.hip + Math.abs(Math.sin(ph)) * .05 * w + (st.lift || 0); g.hips.rotation.z = p.roll;
  const br = Math.sin(t * 2.2) * .015; g.torso.scale.set(1 + br, 1, 1 + br);
  g.torso.rotation.set(p.lean + Math.sin(ph * 2) * .04 * w, Math.sin(ph) * .08 * w, 0);
  g.arms.forEach((A, i) => { const sw = Math.sin(ph + i * Math.PI) * .55 * w; const v = p.sh[i]; A.sh.rotation.set(v[0] + sw, A.s * (v[2] || 0), A.s * v[1], 'ZXY'); A.el.rotation.x = p.el[i] - Math.max(0, -sw) * .3; A.hand.rotation.x = st.handX || 0; });
  g.legs.forEach((L, i) => { const sw = Math.sin(ph + i * Math.PI + Math.PI / 2) * .5 * w; L.hip.rotation.set(p.th[i] + sw, 0, L.s * .08); L.kn.rotation.x = p.kn[i] + Math.max(0, sw) * .6; L.ft.rotation.x = -(p.th[i] + p.kn[i]) * .6; });
  g.neck.rotation.set(-p.lean * .8 + p.hx * .5, p.hy * .5, 0); g.head.rotation.set(-p.lean * .2 + p.hx * .5, p.hy * .5, p.hz);
  g.jaw.rotation.x = p.jaw * .55;
  g.brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = s * p.brow * .35 * -1; b.position.y = .175 - Math.abs(p.brow) * .006 + (i ? p.browR * .025 : 0); });
  g.lids.forEach(l => l.rotation.x = lerp(-1.25, -.1, p.lids));
  g.gl.rotation.x = -p.lean - .05; g.hoodie.visible = !!st.hoodie; g.phone.visible = !!st.phone; g.gl.visible = !!st.gl; g.irisM.emissiveIntensity = st.glow || 0;
}
// ---------------------------------------------------------------- actors + props
const gor = makeGorilla();
const BOULDER = new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 2), new THREE.MeshStandardMaterial({ color: 0x86857a, roughness: .95, flatShading: true }));
{ const p = BOULDER.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); v.multiplyScalar(1 + .12 * Math.sin(v.x * 9) * Math.cos(v.y * 7 + v.z * 5)); p.setXYZ(i, v.x, v.y, v.z); } BOULDER.geometry.computeVertexNormals(); }
BOULDER.castShadow = true; BOULDER.scale.setScalar(1.3); scene.add(BOULDER);
const chunks = []; for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.06 + rnd() * .12, 0), rockM); m.userData = { v: V3((rnd() - .5) * 6, 2 + rnd() * 4, (rnd() - .2) * 5), r: V3(rnd() * 9, rnd() * 9, rnd() * 9) }; m.castShadow = true; scene.add(m); chunks.push(m); }
const dusts = []; for (let i = 0; i < 22; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xb5a88c, transparent: true, depthWrite: false })); s.userData = { a: rnd() * 6.28, sp: 1 + rnd() * 2.5, dl: rnd() * .15 }; scene.add(s); dusts.push(s); }
const grenade = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), new THREE.MeshStandardMaterial({ color: 0x3b4a2a, roughness: .5, metalness: .3 })); grenade.scale.set(1, 1, 1.5); scene.add(grenade);
const redLight = new THREE.PointLight(0xff2a1a, 0, 10, 1.6); scene.add(redLight);
const fillLight = new THREE.PointLight(0xffe6cc, 0, 8, 1.5); scene.add(fillLight);
// banana in the left hand
const banana = new THREE.Group(); LH.g.add(banana);
{ const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10, a = (u - .5) * 1.3; pts.push([Math.sin(a) * .16, 0, -Math.cos(a) * .16 + .16, .03 * Math.sin(Math.PI * Math.min(1, u * 1.1 + .05)) + .004, .03 * Math.sin(Math.PI * Math.min(1, u * 1.1 + .05)) + .004]); }
  const bm = new THREE.Mesh(loft(pts, [0, 1, 0], u => u < .08 || u > .95 ? new THREE.Color(0x4a3418) : new THREE.Color().setHSL(.14, .9, .55 - .1 * Math.abs(u - .5)), 12), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 }));
  bm.rotation.set(0, 0, 0); banana.add(bm); banana.position.set(.0, .0, -.05); banana.rotation.set(1.2, 0, 1.4); }
const bananaPoofs = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffffff, transparent: true, depthWrite: false, depthTest: false })); viewRig.add(s); bananaPoofs.push(s); }
const starTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); x.fillStyle = '#ffe14a'; x.strokeStyle = '#000'; x.lineWidth = 6; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 58, a = i / 10 * Math.PI * 2 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.stroke(); return new THREE.CanvasTexture(c); })();
const dazed = []; for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, depthTest: false })); viewRig.add(s); dazed.push(s); }
const flashTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,230,1)'); g.addColorStop(.3, 'rgba(255,200,90,.9)'); g.addColorStop(1, 'rgba(255,90,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const eyeGlows = gor.eyes.map(e => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex, color: 0xff3020, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); s.position.z = .03; s.scale.setScalar(.16); e.add(s); return s; });
const glMuzzle = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); gor.gl.add(glMuzzle); glMuzzle.position.set(0, 0, .65);

// ---------------------------------------------------------------- motion tables
const DT = .002, runTab = [], gTab = [];
{ let z = 4.5, g = 2.9; for (let s = 0; s <= 40; s += DT) { runTab.push(z); gTab.push(g);
    let v = 5.4 * ss(T.run + .1, T.run + .45, s); if (s > T.slow[0] && s < T.slow[1]) v *= lerp(1, .18, ss(T.slow[0], T.slow[0] + .15, s)); if (s > T.crash) v = 0; z += v * DT;
    const gv = 4.9 * ss(T.run + .35, T.run + .7, s) * (1 - ss(T.boulderLine - .25, T.rip, s)); g += gv * DT; } }
const tab = (A, s) => { const i = clamp(s / DT, 0, A.length - 2), i0 = Math.floor(i); return lerp(A[i0], A[i0 + 1], i - i0); };
const runZ = s => tab(runTab, s), gZ = s => tab(gTab, s);
const CRASH_P = V3(.4, .45, runZ(T.crash) + 1.2);

// ---------------------------------------------------------------- gorilla state
function gState(s) {
  const st = { t: s, x: 0, z: .7, yaw: 0, pose: POSE.sit, walk: 0, phase: 0 };
  if (s >= 200) { // hook: roaring gorilla throws a punch at the lens
    const u = s - 200; let p = mixPose(POSE.beat, { ...POSE.up, jaw: 1, brow: 1, hx: -.15 }, ss(0, .12, u));
    const wind = ss(.0, .18, u), hit = ss(.2, .34, u);
    const H = window.HOOKP || { x: -.35, yaw: -.25, a: -1.95, b: -.45, e: -.1, z: 2.1 };
    p.sh = [[-.6 + .2 * hit, .4, 0], [lerp(lerp(-.4, .5, wind), H.a, hit), lerp(.5, H.b, hit), 0]]; p.el = [-.9, lerp(-1.7, H.e, hit)]; p.lean = lerp(-.1, .4, hit); p.hy = lerp(.35, -.15, hit);
    return { ...st, z: H.z, x: H.x, yaw: lerp(.3, H.yaw, hit), pose: p };
  }
  const chew = s < T.beat[0] ? .15 + .15 * Math.sin(s * 9) : 0;
  if (s < T.beat[0] - .15) { let p = { ...POSE.sit, jaw: chew, lids: .45 }; if (s > T.pats[0]) p = { ...p, browR: .6 * ss(T.pats[0], T.pats[0] + .3, s), hz: .15 * ss(T.pats[4], T.pats[4] + .3, s), lids: .5 }; return { ...st, pose: p }; }
  if (s < T.stats[0]) {
    const up = ss(T.beat[0] - .15, T.beat[0] + .05, s); let p = mixPose(POSE.sit, POSE.beat, up);
    if (s < T.beat[1]) { const k = (s - T.beat[0]) / .17 * Math.PI * 2; p.sh = p.sh.map((v, i) => [v[0] + .32 * Math.sin(k + i * Math.PI) * up, v[1], v[2]]); p.el = p.el.map((v, i) => v + .25 * Math.sin(k + i * Math.PI) * up); p.jaw = .3; }
    const r = ss(T.roar[0] - .1, T.roar[0] + .1, s) * (1 - ss(T.roar[1] - .2, T.roar[1], s));
    if (r > 0) p = mixPose(p, { ...POSE.up, jaw: 1, hx: -.45, brow: 1, lids: 0, sh: [[-.9, 1.1, 0], [-.9, 1.1, 0]], el: [-.9, -.9], lean: -.12 }, r);
    if (s > T.roar[1] - .2) p = mixPose(p, { ...POSE.up, browR: .9, lids: .45, hz: -.12, hx: .1, brow: -.2, jaw: .05, sh: [[-.45, .35, -1.15], [-.3, .35, -1.25]], el: [-1.75, -1.6], lean: -.06 }, ss(T.roar[1] - .2, T.roar[1] + .2, s));
    return { ...st, pose: p, lift: r * .05 * Math.sin(s * 40) };
  }
  if (s < T.run + .3) {
    const a = clamp((s - T.approach[0]) / (T.approach[1] - T.approach[0])), z = lerp(.7, 2.7, ss(0, 1, a));
    let p = mixPose({ ...POSE.up, browR: .9, lids: .45 }, { ...POSE.quad, hx: .1, lids: .2, brow: .1 }, ss(T.approach[0] - .1, T.approach[0] + .3, s));
    const walk = a > 0 && a < 1 ? 1 : ss(T.approach[0] - .1, T.approach[0] + .1, s) * (1 - ss(T.approach[1] - .2, T.approach[1], s));
    let lift = 0, hz = 0;
    if (s > T.munch[0] - .3) { p.hx = .05; p.jaw = s < T.chomp - .08 ? .25 + .25 * Math.sin((s - T.munch[0]) * 30) : 0; }
    const ch = bump(s, T.chomp - .08, .25); p.lean += ch * .2; if (s > T.chomp - .05 && s < T.chomp + .02) p.jaw = 1.2;
    if (s > T.chomp + .1) { p.jaw = .15 + .2 * Math.max(0, Math.sin((s - T.chomp) * 14)) * (s < T.gulp ? 1 : 0); p.hx = -.1; p.lids = .5; p.browR = .6 * ss(T.gulp, T.gulp + .3, s); }
    if (s > T.gulp - .05 && s < T.gulp + .25) p.hx = -.35;
    if (s > T.bollocks) { p.browR = 0; p.brow = ss(T.step3, T.step3 + .3, s); p.jaw = .5 * ss(T.step3 + .1, T.step3 + .3, s); p.hx = -.05; p.lids = .1; lift = ss(T.step3, T.step3 + .3, s) * .06; }
    return { ...st, z, x: -.1, pose: p, walk, phase: (s - T.approach[0]) * 1.6, lift };
  }
  if (s < T.lying) {
    const z = gZ(s), run = ss(T.run + .3, T.run + .6, s) * (1 - ss(T.boulderLine - .25, T.rip, s));
    let p = { ...POSE.quad, jaw: .6, brow: 1, lids: 0, hx: -.3 };
    const L = ss(T.rip, T.rip + .45, s); if (L > 0) p = mixPose(p, POSE.lift, L);
    const th = ss(T.throw - .05, T.throw + .12, s); if (th > 0) p = mixPose(p, POSE.throw, th);
    return { ...st, z, x: .2, pose: p, walk: run * 1.3, phase: (s - T.run) * 2.6 };
  }
  if (s < T.vlog[0]) { // looms over you lying on the ground
    const k = ss(T.loomIn - .4, T.loomIn + .3, s), zc = runZ(T.crash);
    return { ...st, z: zc + lerp(3.4, 1.55, k), yaw: Math.PI, x: .1, pose: mixPose({ ...POSE.quad, hx: .2 }, POSE.loom, k), walk: (1 - k) * (s < T.loomIn + .3 ? 1 : 0), phase: s * 1.6 };
  }
  if (s < T.night) { const talk = .2 + .25 * Math.max(0, Math.sin(s * 15)); const p = { ...POSE.selfie, jaw: talk, hy: -.08 + .05 * Math.sin(s * 4), hz: .06 * Math.sin(s * 3) }; if (s > T.sub - .1) { p.sh = [[-1.0, -.1, .4], p.sh[1]]; p.el = [-1.2, p.el[1]]; } return { ...st, z: 0, x: 0, pose: p, hoodie: 1, phone: 1 }; }
  // night: glowing eyes in the dark, then the grenade launcher jumpscare
  const j = ss(T.scare - .02, T.scare + .14, s);
  const p = mixPose({ ...POSE.up, lids: .1, brow: 1, hx: .05, sh: [[-1.15, -.35, .5], [-1.15, -.35, .5]], el: [-.95, -.95] }, { ...POSE.aim, jaw: s > T.scare ? .9 + .1 * Math.sin(s * 40) : 0 }, j);
  if (s > T.fire) { const r = Math.exp(-(s - T.fire) * 10); p.lean -= .25 * r; p.hx -= .2 * r; }
  return { ...st, z: lerp(-.5, 3.75, j), x: lerp(.6, .05, j), yaw: 0, pose: p, gl: 1, glow: lerp(2.5, .6, j), lift: j * (1 - j) * 1.2 };
}

// ---------------------------------------------------------------- camera
function shakeAt(s) {
  let k = 0; const hit = (t0, a, d) => { if (s >= t0) k += a * Math.exp(-(s - t0) / d); };
  if (s >= 200) { hit(200 + T.hookHit, 1.4, .25); hit(200, .3, 1); return k; }
  for (let i = 0; i < 10; i++) hit(T.beat[0] + i * .085, .25, .06);
  if (s > T.roar[0] && s < T.roar[1]) k += .35;
  hit(T.chomp, 1.0, .15); hit(T.throw, .4, .2); hit(T.crash, 1.5, .2); hit(T.scare, 1.2, .3); hit(T.fire, 1.0, .15);
  if (s > T.scare) k += .4;
  return k;
}
function camAt(s) {
  const c = { p: V3(0, 1.62, 4.5), yaw: 0, pitch: 0, roll: 0, fov: 70 };
  if (s >= 200) { const u = s - 200; c.pitch = .12; c.fov = 66 - u * 4; return c; }
  if (s < T.run) {
    c.p.x = Math.sin(s * .7) * .03; c.p.y += Math.sin(s * 1.3) * .015;
    c.pitch = kf([[1.1, -.1], [3.1, -.1], [3.4, -.16], [4.6, -.16], [4.95, .12], [6.3, .1], [11.1, .1], [11.8, -.1], [12.5, -.13], [13.5, -.1], [15.4, -.06], [15.7, -.18], [17.9, -.18], [18.2, -.08]], s);
    c.yaw = kf([[11.1, 0], [12.0, .05], [15.4, .05], [15.7, 0]], s);
    for (const pt of T.pats) c.p.y -= bump(s, pt - .03, .14) * .025;
    if (s > T.chomp) { const k = Math.exp(-(s - T.chomp) * 5); c.p.z += .25 * (1 - k) * (s < T.chomp + .5 ? 1 : 1); c.pitch -= .1 * k; }
    return c;
  }
  const z = runZ(s), bob = ss(T.run + .1, T.run + .4, s) * (s < T.crash ? 1 : 0), st = s * 10.5;
  c.p.set(Math.sin(st / 2) * .05 * bob, 1.62 + Math.abs(Math.sin(st)) * .07 * bob, z + (s < T.chomp + .5 ? .25 : .25));
  if (s < T.lying) {
    c.yaw = kf([[T.run - .05, 0], [T.run + .25, Math.PI], [T.boulderLine - .1, Math.PI], [T.boulderLine + .2, .1], [T.duck[1] + .05, .1], [T.duck[1] + .3, Math.PI]], s);
    c.pitch = kf([[T.run, -.08], [T.run + .3, -.02], [T.boulderLine + .2, .05], [T.throw, .12], [T.duck[0], .1], [T.duck[1], .45], [T.duck[1] + .3, -.1], [T.crash - .06, -.15], [T.crash + .08, -1.2]], s);
    c.p.y -= .65 * ss(T.duck[0], T.duck[0] + .2, s) * (1 - ss(T.duck[1] + .1, T.duck[1] + .35, s));
    c.p.y = lerp(c.p.y, .35, ss(T.crash - .04, T.crash + .08, s)); c.roll = .6 * ss(T.crash - .04, T.crash + .1, s);
    c.fov = 70 + 8 * bob * (s < T.boulderLine ? 1 : 0) - 10 * ss(T.slow[0], T.slow[0] + .2, s) * (1 - ss(T.slow[1] - .1, T.slow[1], s));
    return c;
  }
  if (s < T.vlog[0]) { const zc = runZ(T.crash) + .25; c.p.set(.15, .32, zc); c.yaw = Math.PI + .1 + Math.sin(s * 1.5) * .05; c.pitch = 1.28 + Math.sin(s * 1.1) * .04; c.roll = .25 + Math.sin(s * 1.7) * .05; c.fov = 74; return c; }
  if (s < T.night) { c.p.set(.08 + Math.sin(s * 7) * .012, 1.98 + Math.sin(s * 9) * .01, 2.05); c.pitch = -.08; c.yaw = .04; c.roll = -.04 + Math.sin(s * 5) * .015; c.fov = 60; return c; }
  c.p.set(0, 1.6, lerp(6.3, 5.7, ss(T.night, T.scare, s))); c.pitch = .08; c.fov = lerp(62, 74, ss(T.scare, T.scare + .15, s));
  if (s > T.scare) { c.p.z += .12 * ss(T.scare, T.scare + .2, s); c.pitch = -.04; }
  return c;
}
function boulderPos(s) {
  const A = gor.arms.map(a => a.hand.getWorldPosition(V3(0, 0, 0))); const mid = A[0].clone().add(A[1]).multiplyScalar(.5); mid.y += .08;
  if (s < T.throw) return mid;
  const M = V3(.1, 1.72, runZ(T.duck[1]) + .25), P0 = BOULDER_THROW || mid;
  if (s < T.duck[1]) { const u = ss(T.throw, T.duck[1], s) * .4 + .6 * ((s - T.throw) / (T.duck[1] - T.throw)); const p = P0.clone().lerp(M, u); p.y += Math.sin(u * Math.PI) * .6; return p; }
  const u = clamp((s - T.duck[1]) / (T.crash - T.duck[1])); const p = M.clone().lerp(CRASH_P, u); p.y += Math.sin(u * Math.PI) * .5; return p;
}
let BOULDER_THROW = null;

// ---------------------------------------------------------------- player hands
const HP = {
  hidR: { p: [.15, -.75, -.45], r: [-.6, 0, -1.2], c: .4 }, hidL: { p: [-.15, -.75, -.45], r: [-.6, 0, 1.2], c: .4 },
  patOutR: { p: [.12, -.3, -.45], r: [1.25, -.3, -.25], c: .12 }, patOutL: { p: [-.12, -.3, -.45], r: [1.25, .3, .25], c: .12 },
  patInR: { p: [.1, -.44, -.3], r: [1.55, -.3, -.25], c: .12 }, patInL: { p: [-.1, -.44, -.3], r: [1.55, .3, .25], c: .12 },
  banL: { p: [-.07, -.22, -.52], r: [.15, .1, 1.45], c: .8 },
  emptyR: { p: [.14, -.26, -.47], r: [-.25, -.2, Math.PI + .3], c: .15 }, stumpL: { p: [-.1, -.2, -.47], r: [.3, .2, 1.4], c: .5 },
  runR: { p: [.16, -.34, -.44], r: [.6, .2, Math.PI], c: 1 }, runL: { p: [-.16, -.34, -.44], r: [.6, -.2, -Math.PI], c: 1 },
};
const mixP = (a, b, k) => ({ p: a.p.map((v, i) => lerp(v, b.p[i], k)), r: a.r.map((v, i) => lerp(v, b.r[i], k)), c: lerp(a.c, b.c, k) });
const offP = (P, d) => ({ p: P.p.map((v, i) => v + d[i]), r: P.r, c: P.c });
function handsAt(s) {
  let R = HP.hidR, L = HP.hidL;
  if (s >= 200) return [R, L];
  if (s > T.pats[0] - .35 && s < T.beat[0] + .2) { const inK = ss(T.pats[0] - .35, T.pats[0] - .1, s) * (1 - ss(T.beat[0], T.beat[0] + .2, s)); R = mixP(HP.hidR, HP.patOutR, inK); L = mixP(HP.hidL, HP.patOutL, inK);
    T.pats.forEach((pt, i) => { const k = bump(s, pt - .07, .16); if (i % 2 === 0) R = mixP(R, HP.patInR, k * inK); else L = mixP(L, HP.patInL, k * inK); }); }
  else if (s > T.pop - .7 && s < T.noBanana - .1) { const k = ss(T.pop - .7, T.pop - .4, s); L = mixP(HP.hidL, HP.banL, k); if (s > T.chomp) { const y = Math.exp(-(s - T.chomp) * 6); L = mixP(HP.hidL, offP(HP.banL, [0, .05, .1]), y); } }
  else if (s >= T.noBanana - .1 && s < T.run) { const k = ss(T.noBanana - .1, T.noBanana + .2, s) * (1 - ss(T.run - .15, T.run, s)); R = mixP(HP.hidR, HP.emptyR, ss(T.noBanana - .1, T.noBanana + .2, s) * (1 - ss(T.run - .15, T.run, s))); L = mixP(HP.hidL, offP(HP.stumpL, [0, Math.sin(s * 5) * .01 + .03 * bump(s, T.oneHand, .4), 0]), ss(T.oneHand - .25, T.oneHand + .05, s) * (1 - ss(T.run - .15, T.run, s))); }
  else if (s >= T.run + .2 && s < T.boulderLine) { const k = ss(T.run + .2, T.run + .4, s) * (1 - ss(T.boulderLine - .2, T.boulderLine, s)), sw = Math.sin(s * 10.5); R = mixP(HP.hidR, offP(HP.runR, [0, .09 * sw, .05 * sw]), k); L = mixP(HP.hidL, offP(HP.runL, [0, -.09 * sw, -.05 * sw]), k); }
  return [R, L];
}

// ---------------------------------------------------------------- render one moment of scene time s
const DAY_HEMI = hemi.color.clone();
function renderAt(s, noRender) {
  const night = s >= 200 ? 0 : ss(T.night - .05, T.night + .1, s);
  const c = camAt(s), sh = shakeAt(s);
  camera.position.copy(c.p); camera.position.x += Math.sin(s * 91) * .03 * sh; camera.position.y += Math.cos(s * 77) * .03 * sh;
  camera.rotation.set(c.pitch + Math.sin(s * 63) * .012 * sh, c.yaw + Math.cos(s * 57) * .012 * sh, c.roll, 'YXZ'); camera.fov = c.fov; camera.updateProjectionMatrix();
  const beatK = s < 200 && s > T.beat[0] && s < T.roar[1] ? 1 : 0;
  envUpdate(s, night, beatK, c.p.z);
  // falling leaves after the chest beat
  fallLeaves.forEach(l => { const u = l.userData, d = s - T.beat[0] - u.dl; l.visible = s < 200 && d > 0 && d < 5; if (!l.visible) return; l.position.set(u.x + Math.sin(d * 2 + u.ph) * .6, u.y0 - d * u.sp, u.z); l.material.rotation = d * 2 + u.ph; });
  const st = gState(s); poseGorilla(gor, st); gor.root.updateMatrixWorld(true);
  gor.root.visible = s >= 200 || s < T.vlog[0] - .0 || s >= T.vlog[0];
  // boulder
  BOULDER.visible = s < 200 && s > T.rip && s < T.crash + .02;
  if (s > T.rip - .05 && !BOULDER_THROW) { /* computed lazily */ }
  if (BOULDER.visible) { if (s >= T.throw && !BOULDER_THROW) { const keep = s; poseGorilla(gor, gState(T.throw)); gor.root.updateMatrixWorld(true); BOULDER_THROW = boulderPos(T.throw - .001); poseGorilla(gor, st); gor.root.updateMatrixWorld(true); }
    BOULDER.position.copy(boulderPos(s)); if (s < T.rip + .3) BOULDER.position.y -= (1 - ss(T.rip, T.rip + .3, s)) * .6; BOULDER.rotation.set(s * 3, s * 2, 0); }
  const dc = s - T.crash;
  chunks.forEach(m => { m.visible = s < 200 && ((dc > 0 && dc < 2 && s < T.lying) || (s > T.rip && s < T.rip + .8)); if (!m.visible) return; const base = dc > 0 ? CRASH_P : V3(.2, 0, gZ(T.rip) + .9); const d = dc > 0 ? dc : s - T.rip; const p = m.userData.v.clone().multiplyScalar(d * (dc > 0 ? 1 : .35)); p.y -= 4.9 * d * d; m.position.copy(base).add(p); const gy = hgt(m.position.x, m.position.z) + .05; if (m.position.y < gy) m.position.y = gy; m.rotation.set(m.userData.r.x * d, m.userData.r.y * d, 0); });
  dusts.forEach(o => { const d = dc - o.userData.dl; o.visible = s < 200 && d > 0 && d < 2.5 && s < T.lying; if (!o.visible) return; const r = o.userData.sp * (1 - Math.exp(-d * 3)); o.position.set(CRASH_P.x + Math.cos(o.userData.a) * r, .3 + d * .4, CRASH_P.z + Math.sin(o.userData.a) * r); o.scale.setScalar(.8 + d * 1.5); o.material.opacity = .85 * (1 - d / 2.5); });
  // grenade + flashes
  const df = s - T.fire; glMuzzle.visible = s < 200 && df > 0 && df < .12; glMuzzle.scale.setScalar(.9); gor.glFlash.intensity = glMuzzle.visible ? 40 : 0;
  grenade.visible = s < 200 && df > 0 && s < T.boom; if (grenade.visible) { const m0 = glMuzzle.getWorldPosition(V3(0, 0, 0)), u = clamp(df / (T.boom - T.fire)); grenade.position.lerpVectors(m0, V3(camera.position.x, camera.position.y - .05, camera.position.z - .1), u); grenade.lookAt(camera.position); }
  redLight.intensity = s < 200 && s > T.scare - .02 ? 14 : 0; redLight.position.set(1.2, 2.4, gor.root.position.z + 1.2);
  const lyK = s < 200 && s > T.lying && s < T.vlog[0] ? 1 : 0; fillLight.intensity = night * 1.5 * (s < T.scare ? .3 : 1) + lyK * 18; fillLight.position.set(-1, lyK ? 1.0 : 2, camera.position.z + (lyK ? .3 : -1));
  eyeGlows.forEach(g => { g.visible = s < 200 && s > T.night - .05; g.material.opacity = s > T.scare ? .5 : .5 + .5 * ss(T.night, T.night + .6, s); });
  // first-person hands
  const [Rp, Lp] = handsAt(s);
  const showR = Rp !== HP.hidR, showL = Lp !== HP.hidL;
  RH.g.position.set(...Rp.p); RH.g.rotation.set(Rp.r[0], Rp.r[1], Rp.r[2], 'YXZ'); LH.g.position.set(...Lp.p); LH.g.rotation.set(Lp.r[0], Lp.r[1], Lp.r[2], 'YXZ');
  setCurl(RH, Rp.c); setCurl(LH, Lp.c);
  updateArm(RH, V3(.24, -.62, -.12)); updateArm(LH, V3(-.2, -.62, -.12));
  const handGone = s > T.chomp && s < 200;
  RH.g.visible = RH.sleeve.visible = RH.cuff.visible = RH.wrist.visible = showR;
  LH.sleeve.visible = LH.cuff.visible = showL; LH.wrist.visible = showL && !handGone; LH.g.visible = showL && !handGone;
  const bk = clamp((s - T.pop) / .25); banana.visible = s > T.pop && !handGone; banana.scale.setScalar(Math.max(.001, bk < 1 ? 1 + Math.sin(bk * Math.PI * 2) * (1 - bk) * .4 : 1));
  banana.children[0].scale.set(1, 1, 1);
  if (s > T.munch[0]) banana.scale.multiplyScalar(lerp(1, .6, ss(T.munch[0], T.chomp, s)));
  bananaPoofs.forEach((p, i) => { const d = s - T.pop; p.visible = s < 200 && d > 0 && d < .45; if (!p.visible) return; const a = i * 1.05; p.position.set(-.07 + Math.cos(a) * .05 * (1 + d * 4), -.18 + Math.sin(a) * .05 * (1 + d * 4), -.5); p.scale.setScalar(.04 + d * .15); p.material.opacity = .9 * (1 - d / .45); });
  dazed.forEach((d, i) => { d.visible = s < 200 && s > T.lying && s < T.vlog[0]; if (!d.visible) return; const a = s * 4 + i * 1.256; d.position.set(Math.cos(a) * .16, .26 + Math.sin(a) * .04, -.6); d.scale.setScalar(.06); d.material.rotation = s * 3; });
  if (!noRender) renderer.render(scene, camera);
}

// ---------------------------------------------------------------- 2D overlay
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const ctx = out.getContext('2d');
function strokeText(txt, x, y, size, fill, stroke = '#000', lw = size * .16) { ctx.font = `900 ${size}px Nunito`; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); }
// captions: one chunk per voice clip, word timing by length
const STAMPED = new Set([0, 8, 22, 24, 27, 28, 34]);
const CHUNKS = [];
SEGS.forEach((g, i) => { if (STAMPED.has(i)) return; const text = g.text === '(sigh)' ? '*sigh*' : g.text; const ws = text.split(' '); const tot = ws.reduce((a, w) => a + w.length + 1.5, 0); let acc = g.s, cur = [];
  ws.forEach(w => { const d = (g.e - g.s) * (w.length + 1.5) / tot; const len = cur.reduce((a, x) => a + x.w.length + 1, 0); if (cur.length && len + w.length > 14) { CHUNKS.push(cur); cur = []; } cur.push({ w, s: acc, e: acc + d }); acc += d; }); CHUNKS.push(cur); });
window.captionChunks = CHUNKS.map(c => ({ s: c[0].s, e: c[c.length - 1].e, text: c.map(x => x.w).join(' ') }));
const STAMPS = [
  [T.chomp, T.chomp + .9, 'CHOMP!', 220, '#ff3b2f', -.08, .55], [S(8), E(8) + .3, '*sigh*', 110, '#ffffff', .03, .4],
  [S(20) + .9, S(21), '0 BANANAS', 130, '#ffe14a', -.05, .8], [S(21), S(22), '1 HAND', 150, '#ffffff', .05, .8],
  [S(22), E(22) + .5, 'BOLLOCKS.', 170, '#ff3b2f', -.06, .42], [S(24), S(25) + .1, 'RUN!', 240, '#ffe14a', .06, .4],
  [S(27), S(28), 'DUCK!', 230, '#ffffff', -.06, .3], [S(28), E(28) + .02, 'FUCKING DUCK!', 135, '#ff3b2f', .05, .3],
  [T.scare + .02, T.boom, 'FUUUCK!', 230, '#ff3b2f', -.05, .3],
];
const STEPS = [[S(2), S(4) + .4, 'STEP 1'], [S(14), S(15) + .6, 'STEP 2'], [S(23), S(24) + .3, 'STEP 3']];
function speedLines(k, seed) { if (k <= 0) return; ctx.save(); ctx.translate(W / 2, H * .45); for (let i = 0; i < 70; i++) { const a = (i * 2.399 + seed) % (Math.PI * 2), r0 = 380 + ((i * 97) % 300), len = 500 + ((i * 53) % 700); ctx.strokeStyle = `rgba(255,255,255,${.35 * k})`; ctx.lineWidth = 3 + (i % 4) * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len)); ctx.stroke(); } ctx.restore(); }
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function statsCard(t) {
  const a = t - T.stats[0], inK = ss(0, .25, a), bonk = t - T.bonk;
  ctx.fillStyle = `rgba(10,20,10,${.45 * inK})`; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2 + (1 - inK) * W + (bonk > 0 ? Math.sin(bonk * 60) * 30 * Math.exp(-bonk * 8) : 0), H * .58); ctx.rotate(-.02 + (bonk > 0 ? .06 * Math.exp(-bonk * 6) : 0));
  rrect(-470, -330, 940, 660, 40); ctx.fillStyle = 'rgba(18,18,24,.92)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#ffe14a'; ctx.stroke();
  ctx.textAlign = 'center'; strokeText('FUN FACT', 0, -255, 80, '#ffe14a');
  strokeText('GORILLA', -230, -160, 62, '#ff6b4a'); strokeText('VS', 0, -160, 50, '#ffffff'); strokeText('YOU', 230, -160, 62, '#7ec8ff');
  ctx.textAlign = 'left'; strokeText('STRENGTH', -420, -60, 54, '#ffffff');
  const k1 = ss(T.strong, T.strong + .5, t);
  rrect(-420, -20, 840 * k1, 60, 20); ctx.fillStyle = '#ff6b4a'; ctx.fill(); rrect(-420, 55, 84 * k1, 50, 18); ctx.fillStyle = '#7ec8ff'; ctx.fill();
  if (k1 > .5) { strokeText('GORILLA', -400, 12, 40, '#ffffff'); strokeText('YOU', -320 + 0, 82, 38, '#ffffff'); ctx.textAlign = 'right'; const pk = ss(T.strong + .4, T.strong + .6, t); ctx.save(); ctx.translate(400, -110); ctx.scale(.5 + pk * .5, .5 + pk * .5); ctx.globalAlpha = pk; strokeText('10x', 0, 0, 96, '#ffe14a'); ctx.restore(); ctx.globalAlpha = 1; }
  ctx.textAlign = 'left'; const k2 = ss(T.jar - .05, T.jar + .2, t);
  if (k2 > 0) { ctx.globalAlpha = k2; strokeText('OPENS A JAR', -420, 185, 54, '#ffffff'); ctx.textAlign = 'center'; strokeText('✔', 160, 185, 80, '#5cff6a'); const xk = ss(T.jar + .9, T.jar + 1.05, t); ctx.save(); ctx.translate(330, 185); ctx.scale(1 + (1 - xk) * 1.5, 1 + (1 - xk) * 1.5); ctx.globalAlpha = xk; strokeText('✘', 0, 0, 90, '#ff3b2f'); ctx.restore(); ctx.globalAlpha = 1; }
  ctx.restore(); ctx.textAlign = 'center';
}
function vlogUI(t) {
  const a = t - T.vlog[0];
  ctx.fillStyle = 'rgba(0,0,0,.35)'; rrect(40, 70, 290, 90, 24); ctx.fill();
  ctx.fillStyle = Math.floor(t * 2) % 2 ? '#ff2a2a' : '#7a1010'; ctx.beginPath(); ctx.arc(95, 115, 22, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'left'; strokeText('REC 00:0' + Math.floor(a + 3), 130, 117, 46, '#ffffff'); ctx.textAlign = 'center';
  rrect(W - 260, 70, 220, 90, 24); ctx.fillStyle = '#e8202a'; ctx.fill(); strokeText('LIVE', W - 150, 117, 50, '#ffffff', '#000', 6);
  const sk = t - T.sub, pressed = sk > 0, pk = pressed ? Math.exp(-sk * 6) : 0;
  ctx.save(); ctx.translate(W / 2, H * .79); ctx.scale(1 - .12 * pk * Math.sin(Math.min(sk, .3) * 10), 1 - .12 * pk * Math.sin(Math.min(sk, .3) * 10));
  rrect(-300, -75, 600, 150, 75); ctx.fillStyle = pressed ? '#555' : '#e8202a'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#000'; ctx.stroke();
  strokeText(pressed ? 'SUBSCRIBED' : 'SUBSCRIBE', 0, 4, 76, '#ffffff', '#000', 10);
  if (pressed) { ctx.save(); ctx.translate(340, -10); ctx.rotate(Math.sin(sk * 30) * .4 * Math.exp(-sk * 3)); strokeText('🔔', 0, 0, 90, '#ffe14a'); ctx.restore(); }
  ctx.restore();
  // tapping finger cursor
  const ck = ss(T.sub - .5, T.sub - .1, t) * (1 - ss(T.sub + .5, T.sub + .8, t)); if (ck > 0) { ctx.globalAlpha = ck; ctx.save(); ctx.translate(W / 2 + 120 + (1 - ck) * 200, H * .79 + 70 + (1 - ck) * 200 - (pressed ? 0 : 12)); strokeText('👆', 0, 0, 120, '#fff'); ctx.restore(); ctx.globalAlpha = 1; }
  ctx.textAlign = 'left'; strokeText('@bloodysurvivalguide', 50, H * .885, 54, '#ffffff'); ctx.textAlign = 'center';
}
function overlay(t, s) {
  ctx.filter = 'none'; ctx.drawImage(renderer.domElement, 0, 0);
  const fi = Math.round(t * FPS);
  // impact frames
  if (fi === Math.round(T.hookHit * FPS) || fi === Math.round(T.chomp * FPS) || fi === Math.round(T.crash * FPS) || fi === Math.round(T.scare * FPS) + 1) { ctx.filter = 'invert(1) grayscale(1) contrast(4)'; ctx.drawImage(out, 0, 0); ctx.filter = 'none'; }
  // freeze-frame stats card desaturate
  if (t >= T.stats[0] && t < T.stats[1]) { ctx.filter = `grayscale(${ss(T.stats[0], T.stats[0] + .25, t) * .8})`; ctx.drawImage(out, 0, 0); ctx.filter = 'none'; }
  // jungle grade + vignette
  ctx.fillStyle = 'rgba(40,90,20,.05)'; ctx.fillRect(0, 0, W, H);
  const night = s >= 200 ? 0 : ss(T.night - .05, T.night + .1, s);
  const vg = ctx.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${.45 + .4 * night})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  // red pulse on roar / scare
  const roarK = (s < 200 && s > T.roar[0] && s < T.roar[1] ? .5 + .5 * Math.sin(s * 18) : 0) * .2 + (s < 200 && s > T.scare ? .35 + .15 * Math.sin(s * 30) : 0) + (s >= 200 ? .15 : 0);
  if (roarK > 0) { const rg = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .8); rg.addColorStop(0, 'rgba(255,0,0,0)'); rg.addColorStop(1, `rgba(200,0,0,${roarK})`); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); }
  // slow-mo tint
  const sm = s < 200 ? ss(T.slow[0], T.slow[0] + .15, s) * (1 - ss(T.slow[1] - .1, T.slow[1], s)) : 0; if (sm > 0) { ctx.fillStyle = `rgba(30,60,120,${.18 * sm})`; ctx.fillRect(0, 0, W, H); }
  speedLines(s >= 200 ? ss(.15, .35, t) : 0, 1); speedLines(s < 200 ? bump(s, T.run, .9) * .8 : 0, 2); speedLines(sm, 3); speedLines(s < 200 && s > T.scare ? .9 : 0, 4); speedLines(bump(s, T.chomp, .5), 5);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // hook title
  if (t < T.hookEnd) { const k = clamp((t - T.hookHit) / .12), sc = 1 + (1 - k) * .9, j = Math.exp(-(t - T.hookHit) * 6) * 14 * (t > T.hookHit ? 1 : 0);
    if (t > T.hookHit) { ctx.save(); ctx.translate(W / 2 + j * Math.sin(t * 80), H * .2 + j * Math.cos(t * 70)); ctx.scale(sc, sc); ctx.rotate(-.04); strokeText('HOW TO ESCAPE', 0, -75, 112, '#ffffff'); strokeText('A GORILLA', 0, 70, 165, '#ff3b2f'); ctx.restore(); }
    if (t < .08) { ctx.fillStyle = `rgba(0,0,0,${1 - t / .08})`; ctx.fillRect(0, 0, W, H); } }
  if (Math.abs(t - T.hookEnd) < .05) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(0, 0, W, H); }
  if (t >= T.stats[0] && t < T.stats[1]) statsCard(t);
  if (t >= T.vlog[0] && t < T.night) vlogUI(t);
  // step tags
  for (const [a, b, txt] of STEPS) { if (t < a || t >= b) continue; const k = ss(a, a + .15, t) * (1 - ss(b - .15, b, t)); ctx.save(); ctx.translate(W / 2, H * .13 - (1 - k) * 200); rrect(-200, -65, 400, 130, 30); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#000'; ctx.stroke(); strokeText(txt, 0, 4, 90, '#111', '#000', 2); ctx.restore(); }
  // stamps
  for (const [a, b, txt, size, col, rot, y] of STAMPS) { if (t < a || t >= b) continue; const d = t - a, k = clamp(d / .1), sc = lerp(2.4, 1, 1 - Math.pow(1 - k, 3)), jit = txt === 'FUUUCK!' ? 14 * Math.sin(d * 90) : d < .25 ? 6 * Math.sin(d * 120) : 0; ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + jit, H * y + (txt === 'FUUUCK!' ? 10 * Math.cos(d * 70) : 0)); ctx.rotate(rot); ctx.scale(sc, sc); strokeText(txt, 0, 0, size, col, '#000', size * .18); ctx.restore(); ctx.globalAlpha = 1; }
  // captions
  if (t >= T.hookEnd && t < T.scare) {
    const ch = CHUNKS.find(c => t >= c[0].s - .03 && t < c[c.length - 1].e + .1);
    if (ch && !(t >= T.stats[0] && t < T.stats[1] && false)) {
      const age = t - ch[0].s, sc = 1 + .2 * Math.exp(-age * 18) * (age > 0 ? 1 : 0), size = 96; ctx.font = `900 ${size}px Nunito`;
      const widths = ch.map(w => ctx.measureText(w.w.toUpperCase()).width), sp = 26, total = widths.reduce((a, b) => a + b, 0) + sp * (ch.length - 1);
      const y = (t >= T.stats[0] && t < T.stats[1]) ? H * .2 : (t >= T.vlog[0] && t < T.night) ? H * .66 : H * .3;
      ctx.save(); ctx.translate(W / 2, y); ctx.scale(sc, sc); let x = -total / 2;
      ch.forEach((w, i) => { const on = t >= w.s && t < w.e + .1, swear = /fuck|bollocks/i.test(w.w); strokeText(w.w.toUpperCase(), x + widths[i] / 2, 0, size, swear ? '#ff3b2f' : on ? '#ffe14a' : '#ffffff'); x += widths[i] + sp; });
      ctx.restore();
    }
  }
  // the end: grenade hits -> white -> KABOOM -> black
  const db = t - T.boom;
  if (db >= 0) {
    if (db < .07) { ctx.fillStyle = '#fffbe8'; ctx.fillRect(0, 0, W, H); }
    else if (db < .42) { const g = ctx.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, H * .7); g.addColorStop(0, '#fff3b0'); g.addColorStop(.35, '#ffb21a'); g.addColorStop(.75, '#e2461a'); g.addColorStop(1, '#3a0d05'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); const d = db - .07, sc = lerp(2.5, 1, ss(0, .1, d)); ctx.save(); ctx.translate(W / 2 + Math.sin(d * 100) * 12, H * .48); ctx.rotate(-.07); ctx.scale(sc, sc); strokeText('KABOOM!', 0, 0, 230, '#ffe14a', '#000', 40); ctx.restore(); }
    else { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  }
}

// ---------------------------------------------------------------- API
function sceneTime(t) { if (t < T.hookEnd) return 200 + Math.min(t, T.hookHit + .03); if (t >= T.stats[0] && t < T.stats[1]) return T.stats[0] - .02; return t; }
window.frameCount = Math.round(T.duration * FPS);
window.renderTime = t => { const s = sceneTime(t); renderAt(s); overlay(t, s); return out.toDataURL('image/jpeg', .92); };
window.renderFrame = i => window.renderTime(i / FPS);
window.poseView = (name, over = {}, cam = [2.6, 1.5, 4.6]) => { const st = { t: 1, x: 0, z: 0, yaw: 0, ...over, pose: { ...POSE[name], ...over.pose } }; renderAt(2, true); poseGorilla(gor, st); const dc = new THREE.PerspectiveCamera(35, W / H, .02, 900); dc.position.set(...cam); dc.lookAt(0, 1.2, 0); scene.add(dc); renderer.render(scene, dc); scene.remove(dc); ctx.drawImage(renderer.domElement, 0, 0); return out.toDataURL('image/jpeg', .85); };
window.debugView = (t, pos, look) => { renderAt(t, true); const dc = new THREE.PerspectiveCamera(40, W / H, .02, 900); dc.position.set(...pos); dc.lookAt(...look); scene.add(dc); renderer.render(scene, dc); scene.remove(dc); ctx.drawImage(renderer.domElement, 0, 0); return out.toDataURL('image/jpeg', .9); };
(async () => {
  const f = new FontFace('Nunito', 'url(/node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2)', { weight: '900' });
  await f.load(); document.fonts.add(f);
  renderAt(20); renderAt(5);
  window.ready = true;
})();
window.handView = (p, r, c) => { renderAt(3.0, true); RH.g.visible = RH.sleeve.visible = RH.cuff.visible = RH.wrist.visible = true; RH.g.position.set(...p); RH.g.rotation.set(r[0], r[1], r[2], 'YXZ'); setCurl(RH, c); updateArm(RH, V3(.24, -.62, -.12)); renderer.render(scene, camera); ctx.drawImage(renderer.domElement, 0, 0); return out.toDataURL('image/jpeg', .85); };
