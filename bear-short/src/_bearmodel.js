
// ---------------------------------------------------------------- bear
function makeBear() {
  const C = (h, s, l) => new THREE.Color().setHSL(h, s, l);
  const FURD = C(.06, .5, .1), FUR = C(.065, .5, .17), FURL = C(.07, .45, .27), TAN = C(.08, .45, .45), TAND = C(.075, .4, .32);
  const mix = (a, b, k) => a.clone().lerp(b, clamp(k));
  const coat = s => s > .3 ? mix(FUR, FURL, (s - .3) * 1.6) : mix(FUR, FURD, (-s + .3) * .9);
  const furM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  const solid = c => new THREE.MeshStandardMaterial({ color: c, roughness: .9 });
  const black = new THREE.MeshStandardMaterial({ color: 0x080606, roughness: .25 });
  const mouthM = new THREE.MeshStandardMaterial({ color: 0x5c1018, roughness: .6 }), toothM = new THREE.MeshStandardMaterial({ color: 0xf6efda, roughness: .35 });
  const tongueM = new THREE.MeshStandardMaterial({ color: 0xd8566a, roughness: .35 }), clawM = new THREE.MeshStandardMaterial({ color: 0xe9e0c8, roughness: .4 });
  const shineM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pawM = solid(FURD);
  const add = (parent, geo, mat, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...r); m.castShadow = true; parent.add(m); return m; };
  const root = new THREE.Group(), rollG = new THREE.Group(), pivot = new THREE.Group(), body = new THREE.Group();
  root.add(rollG); rollG.add(pivot); pivot.position.set(0, .84, -.6); pivot.add(body); body.position.set(0, 0, .6);
  add(body, loft([[0, .02, -.95, .01, .01], [0, .03, -.9, .2, .22], [0, .04, -.75, .33, .36], [0, .04, -.5, .38, .41], [0, .02, -.2, .39, .42], [0, .03, .1, .4, .44], [0, .1, .35, .37, .46], [0, .14, .55, .3, .38], [0, .14, .68, .2, .26], [0, .14, .74, .01, .01]], [0, 1, 0], (u, s) => coat(s), 26), furM);
  add(body, new THREE.SphereGeometry(.07, 12, 9), furM.clone(), [0, .12, -.93]).material = solid(FUR);
  const neck = new THREE.Group(); neck.position.set(0, .12, .6); body.add(neck);
  add(neck, loft([[0, -.02, -.12, .01, .01], [0, 0, -.1, .25, .28], [0, .0, .1, .23, .25], [0, .0, .22, .2, .21], [0, 0, .28, .01, .01]], [0, 1, 0], (u, s) => coat(s), 20), furM);
  const head = new THREE.Group(); head.position.set(0, .03, .24); neck.add(head);
  add(head, loft([[0, 0, -.2, .01, .01], [0, 0, -.17, .2, .19], [0, .03, -.05, .25, .23], [0, .01, .07, .23, .2], [0, -.04, .15, .14, .12], [0, -.06, .24, .1, .085], [0, -.065, .31, .08, .068], [0, -.065, .34, .01, .01]], [0, 1, 0], (u, s) => u > .5 ? (s > .4 ? TAND : TAN) : coat(s), 24), furM);
  add(head, new THREE.SphereGeometry(.05, 16, 12), black, [0, -.045, .345], [1.25, .8, .9]);
  add(head, new THREE.SphereGeometry(.012, 8, 6), shineM, [.02, -.025, .385]);
  const jaw = new THREE.Group(); jaw.position.set(0, -.1, .12); head.add(jaw);
  add(jaw, loft([[0, -.01, -.05, .01, .01], [0, -.015, -.03, .1, .04], [0, -.015, .12, .075, .035], [0, -.01, .2, .05, .026], [0, -.008, .22, .01, .01]], [0, 1, 0], () => TAN, 16), furM);
  add(jaw, new THREE.SphereGeometry(1, 14, 10), mouthM, [0, .01, .09], [.065, .012, .11]);
  const tongue = new THREE.Group(); tongue.position.set(0, .016, .0); jaw.add(tongue);
  add(tongue, loft([[0, 0, 0, .04, .013], [0, 0, .1, .045, .014], [0, 0, .18, .04, .013], [0, -.004, .225, .02, .01], [0, -.004, .235, .005, .005]], [0, 1, 0], () => new THREE.Color(0xd8566a), 14), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3 }));
  const fang = new THREE.ConeGeometry(.013, .055, 8);
  for (const x of [-.05, .05]) { add(head, fang, toothM, [x, -.1, .27], [1, 1, 1], [Math.PI, 0, 0]); add(jaw, fang, toothM, [x * .8, .03, .17], [.9, .9, .9]); }
  for (const x of [-.025, 0, .025]) add(head, new THREE.ConeGeometry(.008, .025, 6), toothM, [x, -.095, .3], [1, 1, 1], [Math.PI, 0, 0]);
  add(head, new THREE.SphereGeometry(1, 14, 10), mouthM, [0, -.088, .2], [.07, .012, .11]);
  const ears = [], eyes = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Group(); ear.position.set(s * .16, .17, -.06); head.add(ear); ears.push(ear);
    add(ear, new THREE.SphereGeometry(.075, 14, 10), solid(FUR), [0, 0, 0], [1, 1, .5]);
    add(ear, new THREE.SphereGeometry(.045, 12, 8), solid(TAND), [0, -.005, .02], [1, 1, .35]);
    const eye = add(head, new THREE.SphereGeometry(.024, 14, 10), black, [s * .1, .07, .135]); eyes.push(eye);
    add(head, new THREE.SphereGeometry(.007, 8, 6), shineM, [s * .1 + .008, .078, .156]);
    add(head, new THREE.BoxGeometry(.085, .022, .04), solid(FURD), [s * .09, .105, .13], [0, 0, s * .45]); // angry brow
  }
  const legs = [];
  const claws = paw => { for (let i = 0; i < 5; i++) add(paw, new THREE.ConeGeometry(.013, .07, 6), clawM, [(i - 2) * .035, -.015, .13], [1, 1, 1], [Math.PI / 2 + .25, 0, 0]); };
  for (const [front, s] of [[1, 1], [1, -1], [0, 1], [0, -1]]) {
    const hip = new THREE.Group(); hip.position.set(s * .24, front ? -.12 : -.08, front ? .38 : -.6); body.add(hip);
    if (front) add(hip, loft([[0, .15, 0, .01, .01], [0, .1, 0, .15, .17], [0, -.1, 0, .13, .14], [0, -.33, 0, .1, .11], [0, -.37, 0, .01, .01]], [0, 0, 1], (u, sn) => coat(sn * .3 - u * .5), 16), furM);
    else add(hip, loft([[0, .18, .02, .01, .01], [0, .12, .02, .17, .22], [0, -.08, -.02, .15, .18], [0, -.3, -.04, .1, .11], [0, -.34, -.04, .01, .01]], [0, 0, 1], (u, sn) => coat(sn * .3 - u * .5), 16), furM);
    const knee = new THREE.Group(); knee.position.set(0, front ? -.35 : -.33, front ? 0 : -.04); hip.add(knee);
    add(knee, loft([[0, .03, 0, .01, .01], [0, .01, 0, .1, .11], [0, -.2, .0, .09, .095], [0, -.33, .02, .09, .09], [0, -.36, .02, .01, .01]], [0, 0, 1], () => FURD, 14), furM);
    const paw = new THREE.Group(); paw.position.set(0, -.36, .04); knee.add(paw);
    add(paw, new THREE.SphereGeometry(1, 16, 10), pawM, [0, 0, 0], [.11, .055, .14]); claws(paw);
    legs.push({ hip, knee, paw, front, s, off: front ? (s > 0 ? 0 : .5) : (s > 0 ? .25 : .75) });
  }
  scene.add(root);
  return { root, rollG, pivot, body, neck, head, jaw, tongue, ears, legs, furM, eyes, mats: [pawM] };
}
const FURWHITE = new THREE.Color(1, 1, 1), CHAR = new THREE.Color(.22, .18, .16);
// st: {x,y,z,yaw, walk, phase, rear, sit, lie, neckDown, lick, jaw, tongue, roar, headX, headY, tilt, char, spinX, spinZ, t}
function poseBear(b, st) {
  const t = st.t, a0 = (st.phase || 0) * Math.PI * 2, w = st.walk || 0, r = st.rear || 0, s = st.sit || 0, l = st.lie || 0, roar = st.roar || 0;
  b.root.position.set(st.x, (st.y || 0) + hgt(st.x, st.z), st.z); b.root.rotation.y = st.yaw || 0;
  b.rollG.rotation.set(st.spinX || 0, 0, (st.spinZ || 0) + l * 1.45);
  b.rollG.position.y = l * .1;
  b.pivot.position.y = .84 - s * .42 - l * .35 + Math.abs(Math.sin(a0)) * .03 * w;
  b.pivot.rotation.x = -r * 1.15 - s * .62 + Math.sin(a0 * 2) * .025 * w;
  const breathe = Math.sin(t * 2.4) * .012;
  b.body.scale.set(1 + breathe, 1 + breathe, 1);
  const wave = Math.sin(t * 9) * roar;
  for (const L of b.legs) {
    const a = a0 + L.off * Math.PI * 2;
    if (L.front) {
      L.hip.rotation.x = w * .38 * Math.sin(a) + r * (.55 + .3 * wave * L.s) + s * .62 + l * .4;
      L.knee.rotation.x = w * .45 * Math.max(0, Math.sin(a + 1.3)) - r * .75 + l * .3;
      L.paw.rotation.x = -r * .6;
    } else {
      L.hip.rotation.x = w * .32 * Math.sin(a) + r * 1.15 + s * (.62 + 1.15) + l * .5;
      L.knee.rotation.x = -w * .35 * Math.max(0, Math.sin(a - .9)) - s * 1.45 - r * .05 - l * .3;
      L.paw.rotation.x = s * .9;
    }
  }
  b.neck.rotation.set((st.neckDown || 0) * .75 + (st.lick || 0) * .3 + r * .85 + s * .5 - roar * .25, st.headY || 0, 0);
  b.head.rotation.set((st.neckDown || 0) * .25 + (st.headX || 0) + roar * .1 * Math.sin(t * 31), roar * .12 * Math.sin(t * 17), st.tilt || 0);
  b.jaw.rotation.x = Math.max(st.jaw || 0, roar * (.85 + .08 * Math.sin(t * 40)));
  const tg = st.tongue || 0; b.tongue.scale.set(1, 1, 1 + tg * 1.3); b.tongue.rotation.set(-tg * .25 + Math.sin(t * 20) * .15 * tg, Math.sin(t * 13) * .3 * tg, 0);
  for (const e of b.ears) e.rotation.x = -.4 * Math.max(roar, r * .5);
  const ch = st.char || 0; b.furM.color.copy(FURWHITE).lerp(CHAR, ch);
  for (const m of b.mats) m.color.setHSL(.06, .5, .1 * (1 - ch * .6));
}
