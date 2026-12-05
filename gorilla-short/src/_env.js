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
