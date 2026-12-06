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
  add(new THREE.TextGeometry ? new THREE.BoxGeometry(.01, .01, .01) : new THREE.BoxGeometry(.01, .01, .01), railM, [0, 0, 0]);
  scene.add(g); return { g, wheel, chair };
}
