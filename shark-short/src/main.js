const SEGS = [{"line": 0,"text": "How to escape a shark.","s": 0.0,"e": 1.154},{"line": 1,"text": "Right.","s": 1.177,"e": 1.515},{"line": 2,"text": "Step one.","s": 1.538,"e": 2.062},{"line": 3,"text": "Don't panic.","s": 2.085,"e": 2.7},{"line": 4,"text": "You're bleeding into the ocean.","s": 2.723,"e": 3.708},{"line": 5,"text": "That's fine.","s": 3.731,"e": 4.3},{"line": 6,"text": "Oh.","s": 4.323,"e": 4.631},{"line": 7,"text": "He's circling you.","s": 4.654,"e": 5.408},{"line": 8,"text": "Lovely.","s": 5.431,"e": 5.877},{"line": 9,"text": "Fun fact.","s": 5.9,"e": 6.5},{"line": 10,"text": "A great white shark has around three hundred teeth.","s": 6.523,"e": 8.754},{"line": 11,"text": "You have one pool noodle.","s": 8.777,"e": 10.054},{"line": 12,"text": "Step two.","s": 10.077,"e": 10.662},{"line": 13,"text": "Punch him on the nose.","s": 10.685,"e": 11.592},{"line": 14,"text": "Go on.","s": 11.615,"e": 11.969},{"line": 15,"text": "Right on the nose.","s": 11.992,"e": 12.854},{"line": 16,"text": "He's not even annoyed.","s": 13.277,"e": 14.262},{"line": 17,"text": "He's smiling.","s": 14.285,"e": 15.008},{"line": 18,"text": "Step three.","s": 15.031,"e": 15.662},{"line": 19,"text": "Swim!","s": 15.685,"e": 16.192},{"line": 20,"text": "Swim, you soggy biscuit!","s": 16.215,"e": 17.477},{"line": 21,"text": "A boat!","s": 17.5,"e": 18.008},{"line": 22,"text": "Grab the ladder!","s": 18.031,"e": 18.677},{"line": 23,"text": "Oh no.","s": 18.769,"e": 19.338},{"line": 24,"text": "Who's driving the boat?","s": 19.361,"e": 20.361},{"line": 25,"text": "(sigh)","s": 20.385,"e": 20.815},{"line": 26,"text": "And that","s": 20.838,"e": 21.361},{"line": 27,"text": "is how you do not escape a shark.","s": 21.385,"e": 23.108},{"line": 28,"text": "He's the captain now.","s": 23.131,"e": 24.161},{"line": 29,"text": "Subscribe, or he finds you next.","s": 24.185,"e": 26.185},{"line": 30,"text": "FUUUCK!","s": 26.415,"e": 28.061}]; const SFXT = {"hookChomp": 0.5, "punch": 12.873999999999999, "smile": 14.285, "swim": 15.685, "boat": 17.5, "ladder": 18.331, "reveal": 19.811, "captain": 23.131, "scare": 26.355, "chomp": 27.865, "black": 27.915};
// HOW TO ESCAPE A SHARK — first-person 3D short (built by src/build.sh from the _*.js parts; edit those, not main.js)
'use strict';
const W = 1080, H = 1920, FPS = 30;
const S = i => SEGS[i].s, E = i => SEGS[i].e;
const T = {
  duration: SFXT.black + 1.25, hookEnd: E(0) + .02, hookChomp: SFXT.hookChomp,
  bleed: S(4), circle: [S(6) - .1, E(8) + .05], stats: [S(9) - .02, E(11) + .03], teeth: S(10), noodle: S(11), bonk: E(11) - .1,
  approach: [S(12) - .1, S(14)], punch: SFXT.punch, noDmg: S(16), smile: SFXT.smile, swim: SFXT.swim - .1, boat: S(21), ladder: SFXT.ladder,
  deck: S(23) - .05, reveal: SFXT.reveal, captain: SFXT.captain - .03, dusk: S(29) - .05, scare: SFXT.scare, chomp: SFXT.chomp, black: SFXT.black,
};
window.TIMELINE = { T, SEGS };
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
const waterMat = new THREE.MeshStandardMaterial({ color: 0x0a6d8c, roughness: .18, metalness: 0, envMapIntensity: .55, side: THREE.DoubleSide });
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
const blood = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bloodTex, transparent: true, opacity: .75, depthWrite: false })); blood.renderOrder = 5; blood.rotation.x = -Math.PI / 2; scene.add(blood);
function envUpdate(t, dusk, under, cam) {
  skyU.dusk.value = dusk; hemi.intensity = lerp(1.1, .45, dusk); sun.intensity = lerp(2.6, .7, dusk); sun.color.setHex(dusk > .5 ? 0xff9a60 : 0xfff2d8);
  if (under) { scene.fog = new THREE.Fog(FOG_SEA, 1, 22); } else { scene.fog = new THREE.Fog(FOG_AIR.clone().lerp(FOG_DUSK, dusk), 40, 300); }
  sky.visible = !under; seabed.visible = under; shafts.forEach(s => s.visible = under); specks.forEach((s, i) => { s.visible = under; const u = s.userData; s.position.set(cam.x + u.x + Math.sin(t + i) * .2, u.y + Math.sin(t * .7 + i) * .1, cam.z + u.z); });
  waterMat.color.setHex(under ? 0x7fd8e8 : 0x0a6d8c);
  sun.target.position.set(cam.x, 0, cam.z); sun.position.copy(sun.target.position).addScaledVector(SUNDIR, 40);
  updateWater(t, cam.x, cam.z);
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

// ---------------------------------------------------------------- great white (faces +z, ~4m long at scale 1)
function makeShark() {
  const GREY = new THREE.Color(0x6f7f8c), GREYD = new THREE.Color(0x4b5864), WHITE = new THREE.Color(0xf2f2ee);
  const coat = s => s > .05 ? GREY.clone().lerp(GREYD, s * .6) : s > -.35 ? GREY.clone().lerp(WHITE, (.05 - s) / .4) : WHITE;
  const bodyM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45 });
  const finM = new THREE.MeshStandardMaterial({ color: GREY, roughness: .5, side: THREE.DoubleSide });
  const black = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: .15 }), shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mouthM = new THREE.MeshStandardMaterial({ color: 0x5a1520, roughness: .6, side: THREE.DoubleSide }), toothM = new THREE.MeshStandardMaterial({ color: 0xfbf8ee, roughness: .25 });
  const add = (parent, geo, mat, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); m.castShadow = true; parent.add(m); return m; };
  const root = new THREE.Group(), body = new THREE.Group(), rear = new THREE.Group(), tail = new THREE.Group();
  root.add(body); body.add(rear); rear.position.z = -.3; rear.add(tail); tail.position.z = -1.0;
  const R = (z, y, w, h) => [0, y, z, w, h];
  add(body, loft([R(-.3, 0, .42, .55), R(.2, .02, .5, .62), R(.8, .02, .46, .56), R(1.3, -.02, .34, .43), R(1.65, -.06, .22, .28), R(1.9, -.1, .1, .13), R(2.0, -.12, .01, .01)], [0, 1, 0], (u, s) => coat(s), 30), bodyM);
  add(rear, loft([R(-1.7, .05, .01, .01), R(-1.6, .05, .1, .14), R(-1.2, .03, .2, .27), R(-.6, .01, .34, .46), R(0, 0, .42, .55)], [0, 1, 0], (u, s) => coat(s), 26), bodyM);
  const fin = (pts, depth = .05) => { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (const [a, b] of pts.slice(1)) sh.lineTo(a, b); const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -depth / 2); return g; };
  // dorsal (in the YZ plane: shape x -> z, shape y -> y)
  const dg = fin([[.35, 0], [-.55, 0], [-.6, .05], [-.45, .7], [-.38, .72], [.1, .2]]); dg.rotateY(-Math.PI / 2); const dorsal = add(body, dg, finM, [0, .52, 0]);
  for (const sgn of [-1, 1]) { const pg = fin([[0, 0], [.35, 0], [-.35, -.75], [-.45, -.72]], .04); pg.rotateY(-Math.PI / 2); add(body, pg, finM, [sgn * .38, -.3, .75], [1, 1, 1], [0, 0, sgn * .9]); }
  const cg = fin([[.15, .1], [-.05, .05], [-.55, .95], [-.45, .97], [-.05, .02], [-.4, -.62], [-.32, -.62], [.15, -.1]], .05); cg.rotateY(-Math.PI / 2); add(tail, cg, finM, [0, .05, -.55]);
  add(tail, loft([R(.0, .04, .12, .16), R(-.4, .05, .07, .1), R(-.6, .05, .03, .04)], [0, 1, 0], () => GREY, 12), bodyM);
  // gills, eyes
  for (const sgn of [-1, 1]) { for (let i = 0; i < 5; i++) add(body, new THREE.BoxGeometry(.015, .3, .02), new THREE.MeshStandardMaterial({ color: 0x3a444c }), [sgn * (.43 - i * .02), -.02, .95 + i * .08], [1, 1, 1], [-.15, 0, 0]);
    add(body, new THREE.SphereGeometry(.055, 16, 12), black, [sgn * .27, .1, 1.5]); add(body, new THREE.SphereGeometry(.013, 8, 6), shine, [sgn * .3, .13, 1.54]); }
  // mouth: cavity, upper teeth arc, hinged lower jaw
  add(body, new THREE.SphereGeometry(1, 20, 12), mouthM, [0, -.27, 1.38], [.27, .1, .42]);
  const toothG = new THREE.ConeGeometry(.035, .1, 4);
  const arc = (n, rx, rz, cz) => [...Array(n)].map((_, i) => { const a = (i / (n - 1) - .5) * 2.6; return [Math.sin(a) * rx, cz + Math.cos(a) * rz]; });
  for (const [x, z] of arc(13, .26, .35, 1.32)) add(body, toothG, toothM, [x, -.32, z], [1, 1, 1], [Math.PI, 0, 0]);
  const jaw = new THREE.Group(); jaw.position.set(0, -.3, 1.0); body.add(jaw);
  add(jaw, loft([R(-.1, -.05, .3, .1), R(.25, -.07, .26, .08), R(.55, -.06, .17, .06), R(.68, -.05, .05, .04), R(.7, -.05, .01, .01)], [0, 1, 0], (u, s) => s > .2 ? new THREE.Color(0x5a1520) : WHITE, 16), bodyM);
  for (const [x, z] of arc(11, .22, .3, .3)) add(jaw, toothG, toothM, [x, .0, z], [.9, .9, .9]);
  // captain's hat
  const hat = new THREE.Group(); hat.position.set(0, .5, 1.05); hat.rotation.x = -.15; body.add(hat);
  add(hat, new THREE.CylinderGeometry(.3, .26, .2, 20), new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: .5 }), [0, .12, 0]);
  add(hat, new THREE.CylinderGeometry(.27, .27, .05, 20), new THREE.MeshStandardMaterial({ color: 0x111111 }), [0, .03, 0]);
  add(hat, new THREE.CylinderGeometry(.22, .22, .02, 20, 1, false, -Math.PI / 2, Math.PI), new THREE.MeshStandardMaterial({ color: 0x111111 }), [0, .02, .12], [1, 1, 1.1]);
  add(hat, new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .8, roughness: .3 }), [0, .12, .27], [1, 1, .4]);
  scene.add(root);
  return { root, body, rear, tail, jaw, dorsal, hat };
}
function poseShark(sh, st) {
  const t = st.t, sw = st.swim ?? 1;
  sh.root.position.set(st.x, st.y, st.z); sh.root.rotation.set(st.pitch || 0, st.yaw || 0, st.roll || 0, 'YXZ'); sh.root.scale.setScalar(st.scale || 1);
  const a = Math.sin(t * (st.freq || 5)) * sw;
  sh.body.rotation.y = a * .06; sh.rear.rotation.y = -a * .25; sh.tail.rotation.y = -a * .45 + Math.sin(t * (st.freq || 5) - 1) * .2 * sw;
  sh.jaw.rotation.x = st.jaw || 0; sh.hat.visible = !!st.hat;
}
// ---------------------------------------------------------------- speedboat (bow +z)
function makeBoat() {
  const g = new THREE.Group(), add = (geo, mat, p, s = [1, 1, 1], r = [0, 0, 0], parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const hullM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, side: THREE.DoubleSide });
  add(loft([[0, .5, -3, 1.2, .55], [0, .45, -1, 1.35, .6], [0, .42, 1, 1.25, .62], [0, .5, 2.4, .7, .5], [0, .65, 3.1, .08, .2], [0, .66, 3.15, .01, .01]], [0, 1, 0], (u, s) => s < -.2 ? new THREE.Color(0xc8322a) : new THREE.Color(0xf4f4f0), 24), hullM, [0, 0, 0]);
  add(new THREE.BoxGeometry(2.3, .06, 5.2), new THREE.MeshStandardMaterial({ color: 0xc89a62, roughness: .8 }), [0, .92, -.3]);
  add(new THREE.BoxGeometry(2.2, .5, .08), new THREE.MeshStandardMaterial({ color: 0xa8e0ff, transparent: true, opacity: .45, roughness: .05 }), [0, 1.3, 1.4], [1, 1, 1], [-.5, 0, 0]);
  add(new THREE.BoxGeometry(.9, .7, .6), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: .5 }), [0, 1.27, .9]);
  const wheel = add(new THREE.TorusGeometry(.2, .025, 8, 20), new THREE.MeshStandardMaterial({ color: 0x222222 }), [0, 1.75, .62], [1, 1, 1], [-.6, 0, 0]);
  const chair = new THREE.Group(); chair.position.set(0, .95, -.3); g.add(chair);
  add(new THREE.CylinderGeometry(.06, .06, .45, 8), new THREE.MeshStandardMaterial({ color: 0x888888, metalness: .7 }), [0, .22, 0], [1, 1, 1], [0, 0, 0], chair);
  add(new THREE.BoxGeometry(.7, .12, .6), new THREE.MeshStandardMaterial({ color: 0x1d3f7a }), [0, .5, 0], [1, 1, 1], [0, 0, 0], chair);
  add(new THREE.BoxGeometry(.7, .8, .12), new THREE.MeshStandardMaterial({ color: 0x1d3f7a }), [0, .9, -.3], [1, 1, 1], [0, 0, 0], chair);
  const railM = new THREE.MeshStandardMaterial({ color: 0xd9dde0, metalness: .8, roughness: .25 });
  for (const x of [-.35, .35]) add(new THREE.CylinderGeometry(.025, .025, 1.6, 8), railM, [x, .4, -3.05]);
  for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(.02, .02, .7, 8), railM, [0, -.25 + i * .3, -3.05], [1, 1, 1], [0, 0, Math.PI / 2]);
  add(new THREE.BoxGeometry(.5, .5, .5), new THREE.MeshStandardMaterial({ color: 0x333333 }), [.6, .8, -3.2]);   // outboard motor
  scene.add(g); return { g, wheel, chair };
}
// ---------------------------------------------------------------- actors + props
const shark = makeShark(), boat = makeBoat();
const BOAT_Z = 11;
const noodle = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, 1.6, 16), new THREE.MeshStandardMaterial({ color: 0xff4fa8, roughness: .7 })); noodle.rotation.z = Math.PI / 2; viewRig.add(noodle);
const flashTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(0, -60); x.lineTo(7, 0); x.lineTo(0, 60); x.lineTo(-7, 0); x.fill(); } return new THREE.CanvasTexture(c); })();
const sparkle = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); scene.add(sparkle);
const wakeDrops = []; for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffffff, transparent: true, depthWrite: false })); s.userData = { ph: rnd(), x: (rnd() - .5) * 2.4 }; scene.add(s); wakeDrops.push(s); }
const strokeDrops = []; for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xeaffff, transparent: true, depthWrite: false })); s.userData = { v: V3((rnd() - .5) * 2, 1 + rnd() * 2, (rnd() - .5) * 2), sz: .05 + rnd() * .08 }; scene.add(s); strokeDrops.push(s); }

// ---------------------------------------------------------------- motion
const DT = .002, swimTab = []; { let z = 0; for (let s = 0; s <= 40; s += DT) { swimTab.push(z); z += 2.85 * ss(T.swim + .15, T.swim + .4, s) * (1 - ss(T.ladder - .15, T.ladder, s)) * DT; } }
const swimZ = s => { const i = clamp(s / DT, 0, swimTab.length - 2), i0 = Math.floor(i); return lerp(swimTab[i0], swimTab[i0 + 1], i - i0); };
const aim = (from, to) => { const d = to.clone().sub(from); return { yaw: Math.atan2(d.x, d.z), pitch: -Math.atan2(d.y, Math.hypot(d.x, d.z)) }; };

function camAt(s) {
  const c = { p: V3(0, .4, 0), yaw: 0, pitch: -.04, roll: 0, fov: 70, under: false };
  if (s >= 200) { const u = s - 200; c.p.set(0, -2.4, 0); c.pitch = -.75 + u * .3; c.fov = 72 - u * 6; c.under = true; return c; }
  const bob = (x, z) => wave(x, z, s) + .35;
  if (s < T.swim) {
    c.p.y = bob(0, 0); c.roll = Math.sin(s * 1.3) * .03;
    if (s > T.circle[0] && s < T.approach[0]) { const st = sharkCircle(Math.min(s, T.stats[0] - .02)); const a = aim(c.p, V3(st.x, 0, st.z)); c.yaw = lerp(0, a.yaw + Math.PI, ss(T.circle[0], T.circle[0] + .4, s)) ; c.yaw = Math.atan2(Math.sin(c.yaw), Math.cos(c.yaw)) * .55; }
    c.yaw = lerp(c.yaw, 0, ss(T.approach[0] - .2, T.approach[0] + .2, s));
    c.pitch = kf([[1, -.04], [T.bleed, -.04], [T.bleed + .3, -.22], [S(6) - .1, -.18], [S(6) + .2, -.02], [T.punch - .3, .02], [T.punch, -.02]], s);
    if (s > T.punch) c.p.z += .06 * Math.exp(-(s - T.punch) * 8);
    return c;
  }
  if (s < T.captain) {
    const z = swimZ(s); c.yaw = Math.PI * ss(T.swim - .1, T.swim + .2, s);
    c.p.set(Math.sin(s * 7) * .04 * (s < T.ladder ? 1 : 0), bob(0, z) - .05 + Math.abs(Math.sin(s * 7.5)) * .05, z); c.roll = Math.sin(s * 7) * .05 * (s < T.ladder ? 1 : 0); c.pitch = -.02;
    const up = ss(T.ladder, T.deck - .05, s); c.p.y = lerp(c.p.y, 2.45, up); c.p.z = lerp(z, BOAT_Z - 2.6, ss(T.ladder + .15, T.deck, s)); c.pitch = lerp(c.pitch, .35, bump(s, T.ladder, .5)) + (s > T.deck ? -.08 : 0); c.roll *= 1 - up;
    if (s > T.deck) { c.p.x = Math.sin(s * 1.1) * .03; c.p.y = 2.45 + Math.sin(s * 1.3) * .03; c.roll = Math.sin(s * 1.2) * .03; c.pitch = .1; c.fov = 66; }
    return c;
  }
  if (s < T.dusk) { c.p.set(-3.2, bob(-3.2, 7) - .05, 6); c.yaw = Math.PI + .3 - (s - T.captain) * .03; c.pitch = .02; c.fov = 60; return c; }
  c.p.y = bob(0, 0); c.roll = Math.sin(s * 1.3) * .04; c.fov = 70;
  if (s > T.scare) { const st = sharkScare(s), a = aim(c.p, V3(st.x, st.y + .4, st.z + 1.2)); c.pitch = clamp(-a.pitch * 0 + Math.atan2(st.y - c.p.y, Math.max(.6, -st.z)), -.2, .8); c.fov = lerp(70, 80, ss(T.scare, T.scare + .3, s)); }
  return c;
}
function sharkCircle(s) { const a = lerp(-2.3, 1.4, clamp((s - T.circle[0]) / (T.stats[0] - T.circle[0]))) ; return { x: Math.cos(a) * 6.5, z: -Math.sin(a) * 6.5 - 1, yaw: -a, a }; }
function sharkScare(s) { const u = clamp((s - T.scare) / (T.chomp - T.scare)); const z = lerp(-4.5, -.2, u), y = lerp(-2.2, .6, ss(0, .35, u)) + Math.sin(u * Math.PI) * 1.4 * ss(.2, .6, u) - ss(.7, 1, u) * .9; return { x: 0, y, z, u }; }
function sharkState(s) {
  const st = { t: s, x: 0, y: -5, z: -30, yaw: 0, pitch: 0, jaw: .05, swim: 1, freq: 5, hat: 0, scale: 1 };
  if (s >= 200) { const u = s - 200; const p = V3(0, lerp(-9, -3.4, ss(0, .5, u)), lerp(-6, -2.2, ss(0, .5, u))); const a = aim(p, V3(0, -2.4, 0)); return { ...st, x: p.x, y: p.y, z: p.z, yaw: a.yaw, pitch: a.pitch, jaw: u < .44 ? .25 + u * 1.5 : .95, freq: 9 }; }
  if (s < T.circle[0] - .3) return st;
  if (s < T.approach[0]) { const c = sharkCircle(Math.min(s, T.stats[0] - .02)); return { ...st, x: c.x, y: -.62, z: c.z, yaw: c.yaw + Math.PI / 2 * 0 + (Math.PI) - c.a + c.a - Math.PI / 2 - c.a * 0 }; }
  if (s < T.swim + .4) { const k = ss(T.approach[0], T.approach[1] + .4, s); const z = lerp(-11, -2.95, k); const smile = ss(T.smile - .1, T.smile + .15, s);
    return { ...st, x: 0, y: lerp(-.6, -.15, k), z, yaw: 0, pitch: -.22 * k - .05 * bump(s, T.punch, .3), jaw: .06 + .12 * smile, swim: 1 - .7 * k, roll: .06 * bump(s, T.punch, .25) }; }
  if (s < T.deck) { const z = swimZ(s) - 6 + Math.sin(s) * .5; return { ...st, x: .8, y: -.62, z, yaw: 0 }; }
  if (s < T.captain) { // captain, sitting upright in the chair, back to you -> swivels round
    const r = ss(T.reveal, T.reveal + .3, s); return { ...st, x: 0, y: 2.05, z: BOAT_Z - .3, yaw: Math.PI * r, pitch: lerp(-1.3, -1.1, r), swim: .15, freq: 3, jaw: .06 + .15 * r, hat: 1, scale: .42, upright: 1 }; }
  if (s < T.dusk) { const z = BOAT_Z + 9 * ss(T.captain, T.dusk + .5, s) ** 1.2; return { ...st, x: 0, y: 2.05, z: z - .3, yaw: 0, pitch: -1.3, swim: .15, hat: 1, scale: .42, upright: 1, boatZ: z }; }
  if (s < T.scare) { const k = ss(T.dusk, T.scare - .1, s); return { ...st, x: .3, y: lerp(-.62, -1.6, ss(T.scare - .5, T.scare - .1, s)), z: lerp(-26, -6, k), yaw: 0 }; }
  const q = sharkScare(s); return { ...st, x: q.x, y: q.y, z: q.z, yaw: 0, pitch: lerp(-.9, .5, ss(.15, .95, q.u)), jaw: lerp(.2, .95, ss(0, .2, q.u)), freq: 10 };
}
// ---------------------------------------------------------------- player hands
const HP = {
  hidR: { p: [.15, -.75, -.45], r: [-.6, 0, -1.2], c: .4 }, hidL: { p: [-.15, -.75, -.45], r: [-.6, 0, 1.2], c: .4 },
  nooR: { p: [.2, -.29, -.56], r: [-.1, -.35, -.1], c: .45 }, nooL: { p: [-.2, -.29, -.56], r: [-.1, .35, .1], c: .45 },
  windR: { p: [.2, -.42, -.36], r: [.6, .2, Math.PI], c: 1 }, hitR: { p: [.06, -.18, -.7], r: [.15, 0, Math.PI], c: 1 },
  rungR: { p: [.15, .02, -.42], r: [-1.1, -.1, 0], c: .9 }, rungL: { p: [-.15, .02, -.42], r: [-1.1, .1, 0], c: .9 },
};
const mixP = (a, b, k) => ({ p: a.p.map((v, i) => lerp(v, b.p[i], k)), r: a.r.map((v, i) => lerp(v, b.r[i], k)), c: lerp(a.c, b.c, k) });
const offP = (P, d) => ({ p: P.p.map((v, i) => v + d[i]), r: P.r, c: P.c });
function strokeP(u, side) { const a = u * Math.PI * 2; return { p: [side * (.16 + .06 * Math.cos(a)), -.25 + .32 * Math.sin(a), -.5 + .16 * Math.cos(a)], r: [-.4 + .9 * Math.cos(a), side * -.1, side * -.1], c: .15 }; }
function handsAt(s) {
  let R = HP.hidR, L = HP.hidL;
  if (s >= 200) return [R, L, false];
  const nooK = (s < T.swim ? ss(T.hookEnd, T.hookEnd + .2, s) * (1 - ss(T.swim - .2, T.swim, s)) : 0) + (s > T.dusk ? ss(T.dusk, T.dusk + .2, s) * (1 - ss(T.scare + .3, T.scare + .6, s)) : 0);
  if (nooK > 0) { const b = Math.sin(s * 1.6) * .012; R = mixP(R, offP(HP.nooR, [0, b, 0]), nooK); L = mixP(L, offP(HP.nooL, [0, b, 0]), nooK); }
  if (s > T.punch - .8 && s < T.punch + .9) { const w = ss(T.punch - .8, T.punch - .3, s), h = ss(T.punch - .12, T.punch, s) * (1 - ss(T.punch + .4, T.punch + .9, s)); R = mixP(mixP(R, HP.windR, w * (1 - h)), HP.hitR, h); }
  if (s > T.swim && s < T.ladder) { const k = ss(T.swim, T.swim + .25, s) * (1 - ss(T.ladder - .1, T.ladder, s)), u = (s - T.swim) * 1.2; R = mixP(R, strokeP(u % 1, 1), k); L = mixP(L, strokeP((u + .5) % 1, -1), k); }
  if (s > T.ladder - .1 && s < T.deck) { const k = ss(T.ladder - .1, T.ladder + .05, s) * (1 - ss(T.deck - .15, T.deck, s)); const c1 = Math.sin((s - T.ladder) * 14) * .07; R = mixP(R, offP(HP.rungR, [0, c1, 0]), k); L = mixP(L, offP(HP.rungL, [0, -c1, 0]), k); }
  return [R, L, nooK > .02];
}

// ---------------------------------------------------------------- render one moment of scene time s
function renderAt(s, noRender) {
  const c = camAt(s), dusk = s < 200 ? ss(T.dusk - .05, T.dusk + .4, s) : 0;
  const sh = s >= 200 ? Math.exp(-(s - 200 - T.hookChomp) * 5) * (s - 200 > T.hookChomp ? 1.4 : 0) : (s > T.scare ? .5 + (s > T.chomp ? 1 : 0) : 0) + (s > T.punch ? Math.exp(-(s - T.punch) * 8) * .6 : 0);
  camera.position.copy(c.p); camera.position.x += Math.sin(s * 91) * .02 * sh; camera.position.y += Math.cos(s * 77) * .02 * sh;
  camera.rotation.set(c.pitch + Math.sin(s * 63) * .01 * sh, c.yaw, c.roll, 'YXZ'); camera.fov = c.fov; camera.updateProjectionMatrix();
  envUpdate(s >= 200 ? s - 200 : s, dusk, c.under, c.p);
  const st = sharkState(s); poseShark(shark, st);
  if (st.upright) { shark.hat.position.set(0, .15, 1.85); shark.hat.rotation.set(Math.PI / 2 + .25, 0, 0); } else { shark.hat.position.set(0, .5, 1.05); shark.hat.rotation.set(-.15, 0, 0); }
  // boat
  const bz = st.boatZ ?? BOAT_Z; boat.g.visible = s < 200 && s > T.swim && s < T.dusk + .3; boat.g.position.set(0, wave(0, bz, s) * .5 - .2, bz); boat.g.rotation.set(Math.sin(s * 1.1) * .02, 0, Math.sin(s * .9) * .03);
  boat.chair.rotation.y = st.upright ? st.yaw : 0; boat.wheel.rotation.z = Math.sin(s * 2) * .6;
  wakeDrops.forEach(d => { const u = d.userData; d.visible = s > T.captain && s < T.dusk; if (!d.visible) return; const a = ((s * 1.5 + u.ph) % 1); d.position.set(u.x * (1 + a * 1.5), .1 + a * .4 * (1 - a) * 2, bz - 3.2 - a * 4); d.scale.setScalar(.25 + a * .5); d.material.opacity = .8 * (1 - a); });
  // blood
  const bk = s < 200 && s > T.bleed - .1 && s < T.swim ? ss(T.bleed - .1, T.bleed + 1.2, s) : (s > T.dusk ? .6 : 0); blood.visible = bk > 0; blood.position.set(.3, wave(.3, -1.6, s) + .07, -1.6); blood.scale.setScalar(.4 + bk * 2.2);
  // splashes
  if (s >= 200) splashAt(drops, s - 200, T.hookEnd, V3(0, 0, -1), 1); else if (s > T.scare) splashAt(drops, s, T.scare, V3(0, 0, -4.5), 1.6, 1.5); else if (s > T.ladder) splashAt(drops, s, T.ladder + .1, V3(0, 0, BOAT_Z - 3.4), .6); else drops.forEach(d => d.visible = false);
  strokeDrops.forEach((d, i) => { const u = d.userData; d.visible = s < 200 && s > T.swim + .2 && s < T.ladder; if (!d.visible) return; const ph = ((s - T.swim) * 1.2 + i / strokeDrops.length) % 1; d.position.set(camera.position.x + (i % 2 ? .3 : -.3) + u.v.x * ph * .3, .05 + (u.v.y * ph - 4.9 * ph * ph) * .4, camera.position.z + 1.1 + u.v.z * ph * .3); d.scale.setScalar(u.sz); d.material.opacity = .8 * (1 - ph); });
  sparkle.visible = s < 200 && bump(s, T.smile + .15, .5) > 0; if (sparkle.visible) { const k = bump(s, T.smile + .15, .5); sparkle.position.set(.18, shark.root.position.y + .05, shark.root.position.z + 2.05); sparkle.scale.setScalar(.35 * k); sparkle.material.rotation = s * 4; }
  // hands
  const [Rp, Lp, noo] = handsAt(s);
  noodle.visible = noo; noodle.position.set(0, -.36 + Math.sin(s * 1.6) * .012, -.6);
  RH.g.position.set(...Rp.p); RH.g.rotation.set(Rp.r[0], Rp.r[1], Rp.r[2], 'YXZ'); LH.g.position.set(...Lp.p); LH.g.rotation.set(Lp.r[0], Lp.r[1], Lp.r[2], 'YXZ');
  setCurl(RH, Rp.c); setCurl(LH, Lp.c); updateArm(RH, V3(.24, -.62, -.12)); updateArm(LH, V3(-.2, -.62, -.12));
  const showR = Rp !== HP.hidR, showL = Lp !== HP.hidL;
  RH.g.visible = RH.sleeve.visible = RH.cuff.visible = RH.wrist.visible = showR; LH.g.visible = LH.sleeve.visible = LH.cuff.visible = LH.wrist.visible = showL;
  if (!noRender) renderer.render(scene, camera);
}

// ---------------------------------------------------------------- 2D overlay
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const ctx = out.getContext('2d');
function strokeText(txt, x, y, size, fill, stroke = '#000', lw = size * .16) { ctx.font = `900 ${size}px Nunito`; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); }
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const STAMPED = new Set([0, 19, 30]);
const CHUNKS = [];
SEGS.forEach((g, i) => { if (STAMPED.has(i)) return; const text = g.text === '(sigh)' ? '*sigh*' : g.text; const ws = text.split(' '); const tot = ws.reduce((a, w) => a + w.length + 1.5, 0); let acc = g.s, cur = [];
  ws.forEach(w => { const d = (g.e - g.s) * (w.length + 1.5) / tot; const len = cur.reduce((a, x) => a + x.w.length + 1, 0); if (cur.length && len + w.length > 14) { CHUNKS.push(cur); cur = []; } cur.push({ w, s: acc, e: acc + d }); acc += d; }); CHUNKS.push(cur); });
window.captionChunks = CHUNKS.map(c => ({ s: c[0].s, e: c[c.length - 1].e, text: c.map(x => x.w).join(' ') }));
const STAMPS = [
  [T.punch, T.punch + .6, '*boop*', 150, '#ffffff', -.08, .42], [T.noDmg, S(17), '0 DAMAGE', 150, '#ff3b2f', .05, .72],
  [S(19), S(20) + .2, 'SWIM!', 240, '#ffe14a', .06, .42], [T.reveal + .05, T.reveal + .9, '?!', 260, '#ff3b2f', .08, .5],
  [T.captain + .1, T.captain + 1.2, 'CAPTAIN SHARK', 120, '#ffe14a', -.04, .72], [T.scare + .05, T.chomp, 'FUUUCK!', 230, '#ff3b2f', -.05, .2],
];
const STEPS = [[S(2), S(4) + .4, 'STEP 1'], [S(12), S(13) + .6, 'STEP 2'], [S(18), S(19) + .1, 'STEP 3']];
function speedLines(k, seed) { if (k <= 0) return; ctx.save(); ctx.translate(W / 2, H * .45); for (let i = 0; i < 70; i++) { const a = (i * 2.399 + seed) % (Math.PI * 2), r0 = 380 + ((i * 97) % 300), len = 500 + ((i * 53) % 700); ctx.strokeStyle = `rgba(255,255,255,${.35 * k})`; ctx.lineWidth = 3 + (i % 4) * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len)); ctx.stroke(); } ctx.restore(); }
function statsCard(t) {
  const a = t - T.stats[0], inK = ss(0, .25, a), bonk = t - T.bonk;
  ctx.fillStyle = `rgba(5,20,30,${.45 * inK})`; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2 + (1 - inK) * W + (bonk > 0 ? Math.sin(bonk * 60) * 30 * Math.exp(-bonk * 8) : 0), H * .58); ctx.rotate(-.02 + (bonk > 0 ? .06 * Math.exp(-bonk * 6) : 0));
  rrect(-470, -330, 940, 660, 40); ctx.fillStyle = 'rgba(14,22,34,.93)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#ffe14a'; ctx.stroke();
  ctx.textAlign = 'center'; strokeText('FUN FACT', 0, -255, 80, '#ffe14a');
  strokeText('GREAT WHITE', -205, -160, 50, '#8fd3ff'); strokeText('VS', 75, -160, 42, '#ffffff'); strokeText('YOU', 280, -160, 62, '#ff9ad0');
  const k1 = ss(T.teeth + .4, T.teeth + 1.6, t); ctx.textAlign = 'left'; strokeText('TEETH', -420, -60, 54, '#ffffff');
  rrect(-420, -20, 840 * k1, 60, 20); ctx.fillStyle = '#8fd3ff'; ctx.fill(); rrect(-420, 55, 90 * k1, 50, 18); ctx.fillStyle = '#ff9ad0'; ctx.fill();
  ctx.textAlign = 'right'; strokeText(String(Math.round(300 * k1)), 420, -60, 66, '#ffe14a'); ctx.textAlign = 'left'; if (k1 > .3) strokeText(String(Math.round(32 * k1)), -310, 82, 40, '#ffffff');
  const k2 = ss(T.noodle - .05, T.noodle + .2, t);
  if (k2 > 0) { ctx.globalAlpha = k2; strokeText('WEAPON', -420, 185, 54, '#ffffff'); ctx.save(); ctx.translate(130, 185); ctx.rotate(-.15); rrect(-140, -26, 280, 52, 26); ctx.fillStyle = '#ff4fa8'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.restore(); ctx.textAlign = 'center'; const xk = ss(T.noodle + .6, T.noodle + .75, t); ctx.save(); ctx.translate(370, 185); ctx.scale(1 + (1 - xk) * 1.5, 1 + (1 - xk) * 1.5); ctx.globalAlpha = xk * k2; strokeText('x1', 0, 0, 80, '#ffe14a'); ctx.restore(); ctx.globalAlpha = 1; }
  ctx.restore(); ctx.textAlign = 'center';
}
function overlay(t, s) {
  ctx.filter = 'none'; ctx.drawImage(renderer.domElement, 0, 0);
  const fi = Math.round(t * FPS);
  if (fi === Math.round(T.hookChomp * FPS) || fi === Math.round(T.punch * FPS) || fi === Math.round(T.scare * FPS) + 1) { ctx.filter = 'invert(1) grayscale(1) contrast(4)'; ctx.drawImage(out, 0, 0); ctx.filter = 'none'; }
  if (t >= T.stats[0] && t < T.stats[1]) { ctx.filter = `grayscale(${ss(T.stats[0], T.stats[0] + .25, t) * .8})`; ctx.drawImage(out, 0, 0); ctx.filter = 'none'; }
  const c = camAt(s), dusk = s < 200 ? ss(T.dusk - .05, T.dusk + .4, s) : 0;
  if (c.under) { ctx.fillStyle = 'rgba(0,70,100,.18)'; ctx.fillRect(0, 0, W, H); }
  const vg = ctx.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${.4 + .35 * dusk})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  const red = (s >= 200 && s - 200 > T.hookChomp ? .45 : 0) + (s < 200 && s > T.scare ? .3 + .15 * Math.sin(s * 30) : 0);
  if (red > 0) { const rg = ctx.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .8); rg.addColorStop(0, 'rgba(255,0,0,0)'); rg.addColorStop(1, `rgba(200,0,0,${red})`); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); }
  speedLines(s >= 200 ? .8 : 0, 1); speedLines(s < 200 ? bump(s, T.swim + .2, 1.2) * .7 : 0, 2); speedLines(s < 200 && s > T.scare ? .9 : 0, 3); speedLines(bump(s, T.punch, .35), 4);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (t < T.hookEnd) { const k = clamp(t / .1), sc = 1 + (1 - k) * .6 + (t > T.hookChomp ? .08 * Math.exp(-(t - T.hookChomp) * 8) : 0), j = t > T.hookChomp ? Math.exp(-(t - T.hookChomp) * 6) * 16 : 3;
    ctx.save(); ctx.translate(W / 2 + j * Math.sin(t * 80), H * .2 + j * Math.cos(t * 70)); ctx.scale(sc, sc); ctx.rotate(-.04); strokeText('HOW TO ESCAPE', 0, -75, 112, '#ffffff'); strokeText('A SHARK', 0, 75, 185, '#ff3b2f'); ctx.restore(); }
  if (Math.abs(t - T.hookEnd) < .05) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(0, 0, W, H); }
  if (t >= T.stats[0] && t < T.stats[1]) statsCard(t);
  for (const [a, b, txt] of STEPS) { if (t < a || t >= b) continue; const k = ss(a, a + .15, t) * (1 - ss(b - .15, b, t)); ctx.save(); ctx.translate(W / 2, H * .13 - (1 - k) * 200); rrect(-200, -65, 400, 130, 30); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#000'; ctx.stroke(); strokeText(txt, 0, 4, 90, '#111', '#000', 2); ctx.restore(); }
  for (const [a, b, txt, size, col, rot, y] of STAMPS) { if (t < a || t >= b) continue; const d = t - a, k = clamp(d / .1), sc = lerp(2.4, 1, 1 - Math.pow(1 - k, 3)), scream = txt === 'FUUUCK!', jit = scream ? 14 * Math.sin(d * 90) : d < .25 ? 6 * Math.sin(d * 120) : 0; ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + jit, H * y + (scream ? 10 * Math.cos(d * 70) : 0)); ctx.rotate(rot); ctx.scale(sc, sc); strokeText(txt, 0, 0, size, col, '#000', size * .18); ctx.restore(); ctx.globalAlpha = 1; }
  if (t >= T.hookEnd && t < T.scare) {
    const ch = CHUNKS.find(q => t >= q[0].s - .03 && t < q[q.length - 1].e + .1);
    if (ch) { const age = t - ch[0].s, sc = 1 + .2 * Math.exp(-age * 18) * (age > 0 ? 1 : 0), size = 96; ctx.font = `900 ${size}px Nunito`;
      const widths = ch.map(w => ctx.measureText(w.w.toUpperCase()).width), sp = 26, total = widths.reduce((a, b) => a + b, 0) + sp * (ch.length - 1);
      const y = (t >= T.stats[0] && t < T.stats[1]) ? H * .2 : H * .3;
      ctx.save(); ctx.translate(W / 2, y); ctx.scale(Math.min(sc, 980 / total), Math.min(sc, 980 / total)); let x = -total / 2;
      ch.forEach((w, i) => { const on = t >= w.s && t < w.e + .1, hot = /biscuit|noodle|captain/i.test(w.w); strokeText(w.w.toUpperCase(), x + widths[i] / 2, 0, size, hot ? '#ff9ad0' : on ? '#ffe14a' : '#ffffff'); x += widths[i] + sp; });
      ctx.restore(); }
  }
  if (t >= T.black) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  else if (t >= T.chomp - .04) { ctx.fillStyle = 'rgba(80,0,0,.7)'; ctx.fillRect(0, 0, W, H); }
}

// ---------------------------------------------------------------- API
function sceneTime(t) { if (t < T.hookEnd) return 200 + Math.min(t, T.hookChomp + .02); if (t >= T.stats[0] && t < T.stats[1]) return T.stats[0] - .02; return t; }
window.frameCount = Math.round(T.duration * FPS);
window.renderTime = t => { const s = sceneTime(t); renderAt(s); overlay(t, s); return out.toDataURL('image/jpeg', .92); };
window.renderFrame = i => window.renderTime(i / FPS);
window.debugView = (t, pos, look) => { renderAt(t, true); const dc = new THREE.PerspectiveCamera(40, W / H, .02, 900); dc.position.set(...pos); dc.lookAt(...look); scene.add(dc); renderer.render(scene, dc); scene.remove(dc); ctx.drawImage(renderer.domElement, 0, 0); return out.toDataURL('image/jpeg', .9); };
(async () => {
  const f = new FontFace('Nunito', 'url(/node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2)', { weight: '900' });
  await f.load(); document.fonts.add(f); renderAt(5); window.ready = true;
})();
