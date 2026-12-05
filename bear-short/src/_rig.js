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

