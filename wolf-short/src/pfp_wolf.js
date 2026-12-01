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

