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
