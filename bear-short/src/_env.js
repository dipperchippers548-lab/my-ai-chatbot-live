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

