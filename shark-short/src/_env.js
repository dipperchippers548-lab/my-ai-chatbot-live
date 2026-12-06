// ---------------------------------------------------------------- helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const bump = (t, t0, d) => (t >= t0 && t < t0 + d) ? Math.sin((t - t0) / d * Math.PI) : 0;
const kf = (keys, t) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ss(keys[i - 1][0], keys[i][0], t)); return keys[keys.length - 1][1]; };
let seed = 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const wave = (x, z, t) => Math.sin(x * .35 + t * 1.3) * .12 + Math.sin(z * .27 - t * 1.1 + x * .1) * .14 + Math.sin((x + z) * .9 + t * 2.3) * .035;

// ---------------------------------------------------------------- renderer + scene
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const FOG_AIR = new THREE.Color(0xbfe3f2), FOG_SEA = new THREE.Color(0x0b5f78), FOG_DUSK = new THREE.Color(0x4a3550);
scene.fog = new THREE.Fog(FOG_AIR.clone(), 60, 420);
const skyU = { dusk: { value: 0 } };
const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform float dusk;varying vec3 p;void main(){float h=clamp(p.y,0.,1.);vec3 c=mix(vec3(.82,.93,.98),vec3(.25,.58,.95),smoothstep(0.,.5,h));vec3 d=mix(vec3(1.,.55,.3),vec3(.18,.12,.32),smoothstep(0.,.45,h));c=mix(c,d,dusk);float s=max(0.,dot(p,normalize(vec3(-.3,.25,1.))));c+=vec3(1.,.8,.5)*pow(s,60.)*(.5+dusk);gl_FragColor=vec4(c,1.);}' });
const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 32), skyMat); scene.add(sky);
const hemi = new THREE.HemisphereLight(0xdff4ff, 0x1f6a80, 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2d8, 2.6); sun.position.set(-12, 30, 20); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 90 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target); const SUNDIR = sun.position.clone().normalize();
// environment map from the sky for shiny water
{ const pm = new THREE.PMREMGenerator(renderer); const sc = new THREE.Scene(); sc.add(new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMat)); scene.environment = pm.fromScene(sc, .02).texture; }
// water: camera-following displaced grid
const WATER_SEG = 220, WATER_SIZE = 140;
const waterGeo = new THREE.PlaneGeometry(WATER_SIZE, WATER_SIZE, WATER_SEG, WATER_SEG); waterGeo.rotateX(-Math.PI / 2);
const waterMat = new THREE.MeshStandardMaterial({ color: 0x1b8fb0, roughness: .12, metalness: .05, envMapIntensity: .9, side: THREE.DoubleSide, transparent: true, opacity: .93 });
const water = new THREE.Mesh(waterGeo, waterMat); water.receiveShadow = true; scene.add(water);
const W0 = waterGeo.attributes.position.array.slice();
function updateWater(t, cx, cz) {
  const step = WATER_SIZE / WATER_SEG, ox = Math.round(cx / step) * step, oz = Math.round(cz / step) * step; water.position.set(ox, 0, oz);
  const p = waterGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, wave(W0[i * 3] + ox, W0[i * 3 + 2] + oz, t));
  p.needsUpdate = true; waterGeo.computeVertexNormals();
}
// deep floor so underwater has something below
const seabed = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x0d4a5a, roughness: 1 })); seabed.rotation.x = -Math.PI / 2; seabed.position.y = -14; scene.add(seabed);
// island on the horizon
{ const isl = new THREE.Group(); isl.position.set(-60, -1.5, 130); scene.add(isl);
  const sand = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color: 0xf0d79a, roughness: 1 })); sand.scale.set(28, 5, 18); isl.add(sand);
  const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color: 0x3f8f3a, roughness: 1, flatShading: true })); hill.scale.set(18, 12, 12); hill.position.set(4, 3, 2); isl.add(hill);
  for (let i = 0; i < 7; i++) { const tr = new THREE.Mesh(new THREE.CylinderGeometry(.3, .45, 9, 6), new THREE.MeshStandardMaterial({ color: 0x8a6a40 })); tr.position.set(-20 + i * 4, 7, -6 + rnd() * 6); tr.rotation.z = (rnd() - .5) * .5; isl.add(tr); for (let j = 0; j < 6; j++) { const l = new THREE.Mesh(new THREE.ConeGeometry(.6, 5, 4), new THREE.MeshStandardMaterial({ color: 0x2f7a2a, flatShading: true })); l.position.copy(tr.position).add(V3(0, 4.3, 0)); l.rotation.set(Math.PI / 2 + .5, j, 0); l.rotateX(0); l.position.x += Math.cos(j) * 1.6; l.position.z += Math.sin(j) * 1.6; isl.add(l); } } }
// clouds
{ const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, emissive: 0xffffff, emissiveIntensity: .3 });
  for (const [x, y, z, k] of [[-30, 45, -120, 2], [40, 60, -150, 2.6], [10, 40, 150, 2.2], [-50, 55, 120, 2.6], [60, 40, 90, 1.8], [-80, 50, 0, 2.4], [90, 55, -20, 2.2]]) { const c = new THREE.Group(); for (let j = 0; j < 7; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((2 + rnd() * 2) * k, 1), cm); b.position.set((j - 3) * 2.2 * k, rnd() * 1.5 * k, (rnd() - .5) * 2 * k); b.scale.y = .7; c.add(b); } c.position.set(x, y, z); scene.add(c); } }
const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
// underwater bits: light shafts + floating particles
const shafts = []; { const m = new THREE.MeshBasicMaterial({ color: 0xbff6ff, transparent: true, opacity: .08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.3, 1.6, 16, 8, 1, true), m); s.position.set((rnd() - .5) * 16, -8, -4 - rnd() * 14); s.rotation.z = .2; scene.add(s); shafts.push(s); } }
const specks = []; for (let i = 0; i < 80; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xd8f6ff, transparent: true, opacity: .5, depthWrite: false })); s.userData = { x: (rnd() - .5) * 8, y: -.5 - rnd() * 6, z: -1 - rnd() * 10 }; s.scale.setScalar(.03 + rnd() * .03); scene.add(s); specks.push(s); }
// splash droplets (reused by several moments)
const drops = []; for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xeaffff, transparent: true, depthWrite: false })); s.userData = { v: V3((rnd() - .5) * 4, 2 + rnd() * 4, (rnd() - .5) * 4), sz: .08 + rnd() * .12 }; scene.add(s); drops.push(s); }
function splashAt(list, t, t0, p, k = 1, dur = 1.1) { list.forEach(d => { const u = d.userData, a = t - t0; d.visible = a > 0 && a < dur; if (!d.visible) return; d.position.set(p.x + u.v.x * a * k, p.y + (u.v.y * a - 4.9 * a * a) * k, p.z + u.v.z * a * k); d.scale.setScalar(u.sz * (1 + a) * k); d.material.opacity = .9 * (1 - a / dur); }); }
// blood in the water
const bloodTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); for (let i = 0; i < 40; i++) { const r = 20 + rnd() * 60, px = 128 + (rnd() - .5) * 120, py = 128 + (rnd() - .5) * 120; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(170,10,20,.55)'); g.addColorStop(1, 'rgba(170,10,20,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } return new THREE.CanvasTexture(c); })();
const blood = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bloodTex, transparent: true, depthWrite: false })); blood.rotation.x = -Math.PI / 2; scene.add(blood);
function envUpdate(t, dusk, under, cam) {
  skyU.dusk.value = dusk; hemi.intensity = lerp(1.1, .45, dusk); sun.intensity = lerp(2.6, .7, dusk); sun.color.setHex(dusk > .5 ? 0xff9a60 : 0xfff2d8);
  if (under) { scene.fog = new THREE.Fog(FOG_SEA, 1, 22); } else { scene.fog = new THREE.Fog(FOG_AIR.clone().lerp(FOG_DUSK, dusk), 60, 420); }
  sky.visible = !under; seabed.visible = under; shafts.forEach(s => s.visible = under); specks.forEach((s, i) => { s.visible = under; const u = s.userData; s.position.set(cam.x + u.x + Math.sin(t + i) * .2, u.y + Math.sin(t * .7 + i) * .1, cam.z + u.z); });
  waterMat.color.setHex(under ? 0x7fd8e8 : 0x1b8fb0); waterMat.opacity = under ? .7 : .93;
  sun.target.position.set(cam.x, 0, cam.z); sun.position.copy(sun.target.position).addScaledVector(SUNDIR, 40);
  updateWater(t, cam.x, cam.z);
}
