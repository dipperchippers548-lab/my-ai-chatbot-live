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

