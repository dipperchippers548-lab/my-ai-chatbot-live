// The lead girl (working name): a 3-year-old toddler, built from smooth sculpted shapes.
// Units: head radius ~1. Feet on y = 0, facing +z. Her left is +x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ctex, clamp, lerp, mesh, grp } from './lib.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const gauss = (d, c, s) => Math.exp(-d.distanceToSquared(c) / (2 * s * s));

export const PALETTE = {
  skin: '#f4bf98', blush: '#ff8f8f', hair: '#7a4325', hairHi: '#b06a3c',
  dress: '#ff5d6c', collar: '#ffffff', star: '#ffd23f', bobble: '#ffd23f', shoe: '#ff5d6c', sock: '#ffffff',
  iris: '#7b4a26', irisLo: '#d39a4e',
};

// ---------- head surface ----------
const CHEEK_L = V(.56, -.36, .75).normalize(), CHEEK_R = V(-.56, -.36, .75).normalize();
function headR(d) {
  let r = 1;
  r += .075 * gauss(d, CHEEK_L, .3) + .075 * gauss(d, CHEEK_R, .3);   // chubby cheeks
  r -= .07 * ss(-.35, -.98, d.y) * (1 - .5 * ss(-.2, .6, -d.z));     // small soft chin
  r += .035 * ss(.1, .9, d.y);                                       // big round cranium
  return r;
}
export function headPoint(d, lift = 0) {
  d = d.clone().normalize(); const r = headR(d) + lift;
  return V(d.x * r * 1.05, d.y * r * .985, d.z * r * .97);
}
function headGeo() {
  const g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = headPoint(v); p.setXYZ(i, q.x, q.y, q.z); }
  g.computeVertexNormals(); return g;
}
// a curved patch that hugs the head (for mouth, blush)
function decal(parent, center, w, h, mat, lift = .004) {
  const geo = new THREE.PlaneGeometry(w, h, 24, 24), p = geo.attributes.position;
  const c = center.clone().normalize(), right = V(0, 1, 0).cross(c).normalize(), up = c.clone().cross(right).normalize();
  for (let i = 0; i < p.count; i++) {
    const d = c.clone().addScaledVector(right, Math.tan(p.getX(i))).addScaledVector(up, Math.tan(p.getY(i)));
    const q = headPoint(d, lift); p.setXYZ(i, q.x, q.y, q.z);
  }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; parent.add(m); return m;
}

// ---------- generic sweep (variable radius tube with an elliptical section) ----------
// pts: Vector3[], rad(s)->radius, flat: section height/width, normals(s,i)->optional fixed "out" direction
function sweep(pts, rad, { flat = 1, seg = 64, radial = 20, outDir = null } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const fr = curve.computeFrenetFrames(seg, false); const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const s = i / seg, c = curve.getPointAt(s), r = Math.max(1e-4, rad(s));
    let N = fr.normals[i], B = fr.binormals[i];
    if (outDir) { const T = fr.tangents[i]; N = outDir(s, c).clone().sub(T.clone().multiplyScalar(outDir(s, c).dot(T))).normalize(); B = T.clone().cross(N).normalize(); }
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2; const p = c.clone().addScaledVector(B, Math.cos(a) * r).addScaledVector(N, Math.sin(a) * r * flat);
      pos.push(p.x, p.y, p.z); uv.push(s, j / radial);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const taper = (W, root = .12, tipPow = 1.8) => s => W * ss(0, root, s + root * .35) * Math.pow(Math.max(0, 1 - s), 1 / tipPow) ;

// ---------- textures ----------
function hairTex(streakAlongU) {
  return ctex(512, 512, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) {
      const p = r() * (streakAlongU ? h : w), wd = 2 + r() * 9, a = .05 + r() * .12;
      g.fillStyle = r() > .45 ? `rgba(60,25,10,${a})` : `rgba(255,220,180,${a * .9})`;
      if (streakAlongU) g.fillRect(0, p, w, wd); else g.fillRect(p, 0, wd, h);
    }
  });
}
function eyeTex(P) {
  // sphere UV: +z faces u = .25, v = .5; 81.5 px per radian on 512x256
  return ctex(512, 256, (g) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 256);
    const cx = 128, cy = 128, R = .78 * 81.5;
    const ring = g.createRadialGradient(cx, cy, R * .55, cx, cy, R); ring.addColorStop(0, P.iris); ring.addColorStop(.86, P.iris); ring.addColorStop(1, '#2a1408');
    g.fillStyle = ring; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, R * .92, 0, 7); g.clip();
    const lo = g.createLinearGradient(0, cy - R * .1, 0, cy + R); lo.addColorStop(0, 'rgba(0,0,0,0)'); lo.addColorStop(1, P.irisLo);
    g.fillStyle = lo; g.fillRect(cx - R, cy - R, R * 2, R * 2);
    const top = g.createLinearGradient(0, cy - R, 0, cy - R * .2); top.addColorStop(0, 'rgba(20,8,2,.55)'); top.addColorStop(1, 'rgba(20,8,2,0)');
    g.fillStyle = top; g.fillRect(cx - R, cy - R, R * 2, R * 2); g.restore();
    g.fillStyle = '#140a05'; g.beginPath(); g.arc(cx, cy, R * .5, 0, 7); g.fill();
  });
}

// painted mouth: shape 'smile' (closed), 'grin' (big open happy), 'ah', 'ee', 'oo'
function mouthPainter() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; let key = '';
  const lip = '#c9645e', inside = '#7c1f2e', deep = '#4d0f1b', tongue = '#ff8597', teeth = '#fffaf3';
  function draw(shape = 'smile', open = 1) {
    const k = shape + Math.round(open * 30); if (k === key) return; key = k;
    g.clearRect(0, 0, S, S); g.lineCap = g.lineJoin = 'round'; const cx = S / 2, cy = S * .42;
    if (shape === 'smile' || open < .05) {
      g.strokeStyle = lip; g.lineWidth = 16; g.beginPath(); g.moveTo(cx - 92, cy - 6); g.quadraticCurveTo(cx, cy + 62, cx + 92, cy - 6); g.stroke();
    } else {
      let w, top, bot, sag;
      if (shape === 'oo') { w = 46 + 18 * open; top = -30 * open; bot = 70 * open + 18; sag = 0; }
      else if (shape === 'ee') { w = 112; top = 0; bot = 46 * open + 14; sag = 10; }
      else if (shape === 'ah') { w = 84; top = -6; bot = 125 * open + 20; sag = 6; }
      else { w = 118; top = 0; bot = 118 * open + 22; sag = 18; }     // grin
      const path = () => {
        g.beginPath();
        if (shape === 'oo') { g.ellipse(cx, cy + (top + bot) / 2, w, (bot - top) / 2, 0, 0, 7); return; }
        g.moveTo(cx - w, cy + top); g.quadraticCurveTo(cx, cy + top + sag, cx + w, cy + top);
        g.bezierCurveTo(cx + w * .95, cy + bot * 1.02, cx - w * .95, cy + bot * 1.02, cx - w, cy + top); g.closePath();
      };
      path(); const gr = g.createLinearGradient(0, cy + top, 0, cy + bot); gr.addColorStop(0, deep); gr.addColorStop(.55, inside); gr.addColorStop(1, inside);
      g.fillStyle = gr; g.fill(); g.save(); path(); g.clip();
      g.fillStyle = tongue; g.beginPath(); g.ellipse(cx, cy + bot + 6, w * .62, (bot - top) * .42, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(cx - w * .15, cy + bot - (bot - top) * .22, w * .2, (bot - top) * .08, 0, 0, 7); g.fill();
      if (shape !== 'oo') { g.fillStyle = teeth; g.beginPath(); g.ellipse(cx, cy + top + sag * .5 - 4, w * .62, 22, 0, 0, 7); g.fill(); }
      g.restore(); path(); g.strokeStyle = lip; g.lineWidth = 9; g.stroke();
      // soft lower-lip highlight
      g.strokeStyle = 'rgba(255,190,170,.55)'; g.lineWidth = 10; g.beginPath(); g.ellipse(cx, cy + bot + 4, w * .45, 18, 0, .25, Math.PI - .25); g.stroke();
    }
    tex.needsUpdate = true;
  }
  draw(); return { tex, draw };
}

// ---------- eye ----------
const glintM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.5, 1.5), toneMapped: false });
function makeEye(parent, pos, r, tex, skin, lashM, side) {
  const g = grp(parent, pos.x, pos.y, pos.z); g.scale.set(1, 1.14, .78);
  const ball = mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshPhysicalMaterial({ map: tex, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .12 }), g, 0, 0, 0, false);
  const lid = mesh(new THREE.SphereGeometry(r * 1.045, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), skin, g, 0, 0, 0, false);
  const line = new THREE.Mesh(new THREE.TorusGeometry(r * 1.05, r * .07, 8, 40, Math.PI * 1.1), lashM); line.rotation.set(Math.PI / 2, 0, -Math.PI * .05); lid.add(line);
  for (let k = 0; k < 3; k++) {   // three little lashes at the outer corner
    const a = (side > 0 ? .1 : Math.PI - .1) + side * k * -.3;
    const f = mesh(new THREE.ConeGeometry(r * .07, r * .36, 8), lashM, lid, Math.cos(a) * r * 1.13, r * .02, Math.sin(a) * r * 1.13, false);
    f.rotation.z = -side * (1.35 + k * .2); f.rotation.y = -a + Math.PI / 2; f.rotateX(0); f.rotation.order = 'YZX';
  }
  const glints = [mesh(new THREE.SphereGeometry(r * .2, 16, 12), glintM, g, -r * .3, r * .32, r * .9, false), mesh(new THREE.SphereGeometry(r * .09, 12, 8), glintM, g, r * .3, -r * .26, r * .93, false)];
  glints[0].scale.set(1, 1, .3); glints[1].scale.set(1, 1, .3);
  return { g, ball, lid, glints };
}

// ---------- hand ----------
function makeHand(parent, skin, s) {
  const hand = grp(parent, 0, 0, 0);
  const palm = mesh(new THREE.SphereGeometry(.12, 28, 20), skin, hand, 0, -.09, 0); palm.scale.set(1.05, 1, .72);
  const fingers = [];
  for (let f = 0; f < 4; f++) {
    const k = grp(hand, (f - 1.5) * .056, -.17, .004); const len = [.06, .075, .072, .055][f];
    mesh(new THREE.CapsuleGeometry(.033, len, 6, 12), skin, k, 0, -len / 2 - .01, 0);
    k.rotation.z = (f - 1.5) * -.08; fingers.push(k);
  }
  const thumb = grp(hand, -s * .1, -.07, .04); mesh(new THREE.CapsuleGeometry(.038, .055, 6, 12), skin, thumb, 0, -.045, 0); thumb.rotation.set(-.4, 0, s * .8);
  return { hand, fingers, thumb };
}

// ---------- the character ----------
export function makeGirl(P = PALETTE) {
  const root = grp(null); const J = { root };
  const skin = new THREE.MeshPhysicalMaterial({ color: P.skin, roughness: .5, sheen: .6, sheenColor: new THREE.Color('#ffc2a8'), sheenRoughness: .5, emissive: '#7a3018', emissiveIntensity: .08, clearcoat: .15, clearcoatRoughness: .5 });
  const hairTexA = hairTex(false), hairTexB = hairTex(true);
  const hairCapM = new THREE.MeshPhysicalMaterial({ color: P.hair, map: hairTexA, roughness: .38, clearcoat: .55, clearcoatRoughness: .3, sheen: .5, sheenColor: new THREE.Color(P.hairHi), sheenRoughness: .35 });
  const hairM = hairCapM.clone(); hairM.map = hairTexB;
  const dress = new THREE.MeshPhysicalMaterial({ color: P.dress, roughness: .62, sheen: .4, sheenColor: new THREE.Color('#ffc0c0') });
  const white = new THREE.MeshStandardMaterial({ color: P.collar, roughness: .6 });
  const shiny = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 });
  const lashM = new THREE.MeshStandardMaterial({ color: '#3a1c0e', roughness: .5 });

  // --- skeleton ---
  J.hips = grp(root, 0, .95, 0);
  J.chest = grp(J.hips, 0, .55, 0);
  J.head = grp(J.chest, 0, .45, 0);           // neck pivot (head origin = neck)
  J.face = grp(J.head, 0, .97, 0);            // head centre

  // --- head ---
  mesh(headGeo(), skin, J.face);
  const eyeTx = eyeTex(P); J.eyes = [];
  for (const s of [1, -1]) {
    const d = V(s * .37, -.06, .93).normalize(); const p = headPoint(d).addScaledVector(d, -.115);
    J.eyes.push(makeEye(J.face, p, .27, eyeTx, skin, lashM, s));
  }
  // nose
  const nose = mesh(new THREE.SphereGeometry(.095, 24, 16), skin, J.face); nose.position.copy(headPoint(V(0, -.27, 1)).addScaledVector(V(0, -.27, 1).normalize(), -.035)); nose.scale.set(1.25, .9, .85);
  // brows
  J.brows = [];
  for (const s of [1, -1]) {
    const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12 - .5; pts.push(headPoint(V(s * .38 + t * .3, .36 + .05 * (1 - 4 * t * t), .87), .012)); }
    const b = mesh(sweep(pts, x => .024 * Math.sin(Math.PI * clamp(x * 1.05 + .02)) + .004, { seg: 24, radial: 8, flat: .6 }), lashM, J.face, 0, 0, 0, false); J.brows.push(b);
  }
  // ears
  for (const s of [1, -1]) {
    const d = V(s, -.1, .02).normalize(); const e = grp(J.face); e.position.copy(headPoint(d).addScaledVector(d, -.04)); e.rotation.y = s * .25;
    mesh(new THREE.SphereGeometry(.2, 24, 18), skin, e).scale.set(.5, 1.05, .82);
    const inner = mesh(new THREE.SphereGeometry(.12, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#e99d82', roughness: .6 }), e, s * .055, 0, .015, false); inner.scale.set(.35, 1, .7);
  }
  // mouth + blush
  J.mouth = mouthPainter();
  decal(J.face, V(0, -.5, .87), .64, .64, new THREE.MeshStandardMaterial({ map: J.mouth.tex, transparent: true, depthWrite: false, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2 }), .006);
  const blush = ctex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,120,120,.55)'); gr.addColorStop(1, 'rgba(255,120,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const blushM = new THREE.MeshStandardMaterial({ map: blush, transparent: true, depthWrite: false, roughness: .55, polygonOffset: true, polygonOffsetFactor: -3 });
  for (const s of [1, -1]) decal(J.face, V(s * .6, -.33, .74), .42, .32, blushM, .004);

  // --- hair cap: a shell over the skull whose front sinks under the skin at the hairline ---
  {
    const g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position, v = V(0, 0, 0);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      const front = ss(-.15, .6, v.z), side = 1 - Math.abs(v.z);
      const line = lerp(lerp(-.92, .08, ss(-.6, .1, v.z)), .5 + .08 * Math.abs(v.x), front) - .12 * gauss(v, V(Math.sign(v.x) || 1, -.1, .1).normalize(), .3) * 0;
      const cover = ss(-.04, .06, v.y - line);
      // ears stay uncovered
      const earHole = Math.max(gauss(v, V(1, -.1, .05).normalize(), .22), gauss(v, V(-1, -.1, .05).normalize(), .22));
      const c = cover * (1 - ss(.35, .7, earHole));
      const q = headPoint(v, lerp(-.06, .055 + .02 * ss(0, 1, v.y) * (1 - front), c)); p.setXYZ(i, q.x, q.y, q.z);
    }
    g.computeVertexNormals(); mesh(g, hairCapM, J.face);
  }
  // --- side-swept bangs: tapered sculpted clumps from a side part ---
  {
    const parts = [];
    const bang = (a0, a1, W, bend) => {
      const pts = []; const n = 14;
      for (let k = 0; k <= n; k++) {
        const t = k / n; const d = new THREE.Vector3().lerpVectors(a0, a1, t); d.x += bend * Math.sin(Math.PI * t); d.normalize();
        pts.push(headPoint(d, .045 + .02 * Math.sin(Math.PI * t)));
      }
      parts.push(sweep(pts, s => W * Math.pow(Math.max(0, 1 - s), .55) * (.75 + .25 * ss(0, .3, s)), { flat: .42, seg: 40, radial: 16, outDir: (s, c) => c.clone().normalize() }));
    };
    // part line on her left side (+x); clumps sweep across toward her right (-x)
    bang(V(.32, .95, .05), V(.52, .48, .8), .2, .02);
    bang(V(.28, .95, .1), V(.3, .5, .9), .23, -.05);
    bang(V(.22, .95, .12), V(.05, .52, .95), .25, -.1);
    bang(V(.16, .96, .1), V(-.22, .54, .93), .26, -.12);
    bang(V(.1, .96, .05), V(-.45, .55, .82), .25, -.12);
    bang(V(.05, .97, 0), V(-.66, .5, .6), .24, -.1);
    mesh(mergeGeometries(parts), hairM, J.face);
  }
  // --- two high puffy pigtails with yellow bobbles ---
  J.tails = [];
  for (const s of [1, -1]) {
    const d = V(s * .72, .6, -.18).normalize(); const base = headPoint(d, .04);
    const tail = grp(J.face, base.x, base.y, base.z); J.tails.push(tail);
    const out = V(s, .25, -.1).normalize(), up = V(0, 1, 0), fwd = V(0, 0, 1); const parts = [];
    const clump = (spreadUp, spreadFwd, len, W) => {
      const pts = []; for (let k = 0; k <= 6; k++) {
        const t = k / 6; const p = out.clone().multiplyScalar(len * t).addScaledVector(up, len * (spreadUp * Math.sin(Math.PI * t * .8) - .55 * t * t)).addScaledVector(fwd, spreadFwd * len * t);
        pts.push(p);
      }
      parts.push(sweep(pts, s2 => W * Math.sin(Math.PI * Math.min(1, .18 + s2 * .82)) ** .7 * (1 - .15 * s2), { seg: 40, radial: 18, flat: .85 }));
    };
    clump(.55, 0, .72, .21); clump(.35, .35, .66, .19); clump(.4, -.4, .66, .19); clump(.75, .12, .55, .17); clump(.15, -.05, .62, .18);
    const tm = mesh(mergeGeometries(parts), hairM, tail);
    const tie = mesh(new THREE.TorusGeometry(.1, .045, 12, 24), shiny(P.bobble), tail); tie.lookAt(out.clone().add(tail.position)); tie.position.addScaledVector(out, .03);
    for (const k of [-1, 1]) mesh(new THREE.SphereGeometry(.085, 20, 14), shiny(P.bobble), tail, out.x * .03 + 0, .1 * (k > 0 ? 1 : .2) + .02, .1 * k);
  }

  // --- body: dress (lathe), collar, star ---
  {
    const prof = [[.001, .56], [.22, .55], [.4, .5], [.52, .4], [.58, .22], [.58, .0], [.6, -.18], [.7, -.36], [.84, -.54], [.93, -.66], [.94, -.71], [.88, -.75], [.6, -.76], [.001, -.76]];
    const cr = new THREE.SplineCurve(prof.map(([r, y]) => new THREE.Vector2(r, y))); const ptsL = cr.getPoints(80);
    const dg = new THREE.LatheGeometry(ptsL, 72); const m = mesh(dg, dress, J.chest, 0, 0, 0); m.scale.set(1, 1, .86);
    for (const s of [1, -1]) {   // round white collar flaps
      const c = mesh(new THREE.SphereGeometry(.2, 24, 16), white, J.chest, s * .16, .5, .25); c.scale.set(1.1, .55, .55); c.rotation.set(-.55, s * .35, s * -.3);
    }
    const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? .055 : .13; k ? st.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : st.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    const sg = new THREE.ExtrudeGeometry(st, { depth: .02, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 3 });
    mesh(sg, shiny(P.star), J.chest, 0, .12, .5).rotation.x = -.18;
  }
  // --- arms ---
  J.arms = [];
  for (const s of [1, -1]) {
    const sh = grp(J.chest, s * .5, .36, 0);
    const sleeve = mesh(new THREE.SphereGeometry(.22, 28, 20), dress, sh, s * .02, -.08, 0); sleeve.scale.set(1, .95, .95);
    mesh(new THREE.CapsuleGeometry(.115, .2, 8, 16), skin, sh, 0, -.24, 0);
    const el = grp(sh, 0, -.38, 0);
    mesh(new THREE.CapsuleGeometry(.105, .16, 8, 16), skin, el, 0, -.12, 0);
    const wr = grp(el, 0, -.27, 0); const h = makeHand(wr, skin, s);
    J.arms.push({ s, sh, el, wr, h });
  }
  // --- legs ---
  J.legs = [];
  for (const s of [1, -1]) {
    const hp = grp(J.hips, s * .26, 0, 0);
    mesh(new THREE.CapsuleGeometry(.155, .42, 8, 16), skin, hp, 0, -.45, 0);
    mesh(new THREE.CylinderGeometry(.16, .155, .12, 24), new THREE.MeshStandardMaterial({ color: P.sock, roughness: .8 }), hp, 0, -.72, 0);
    const ft = grp(hp, 0, -.8, .02);
    const shoe = mesh(new THREE.SphereGeometry(.2, 28, 20), shiny(P.shoe), ft, 0, -.02, .07); shoe.scale.set(.95, .62, 1.35);
    const strap = mesh(new THREE.TorusGeometry(.16, .022, 8, 24, Math.PI), shiny(P.shoe), ft, 0, .03, .05); strap.rotation.y = Math.PI / 2;
    J.legs.push({ s, hp, ft });
  }

  root.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });

  // ---------- controls ----------
  J.setFace = ({ mouth = 'smile', open = 1, blink = 0, lookX = 0, lookY = 0, brow = 0 } = {}) => {
    J.mouth.draw(mouth, open);
    J.eyes.forEach(e => { e.ball.rotation.set(-lookY, lookX, 0); e.lid.rotation.x = lerp(-1.2, 1.55, clamp(blink)); e.glints.forEach(x => x.visible = blink < .5); });
    J.brows.forEach(b => { b.position.y = brow * .05; });
  };
  J.pose = (name = 'stand') => {
    const [L, R] = J.arms;
    for (const a of J.arms) { a.sh.rotation.set(0, 0, a.s * .18); a.el.rotation.set(-.15, 0, 0); a.wr.rotation.set(0, 0, 0); a.h.fingers.forEach(f => f.rotation.x = -.35); }
    J.head.rotation.set(0, 0, 0); J.chest.rotation.set(0, 0, 0);
    if (name === 'wave') {
      R.sh.rotation.set(0, 0, -2.45); R.el.rotation.set(0, 0, .55); R.wr.rotation.set(0, Math.PI, -.15); R.h.fingers.forEach(f => f.rotation.x = -.05);
      L.sh.rotation.set(.1, 0, .3);
      J.head.rotation.set(.03, .12, .1); J.chest.rotation.z = -.04;
    }
    if (name === 'cheer') for (const a of J.arms) { a.sh.rotation.set(0, 0, a.s * 2.5); a.el.rotation.set(0, 0, -a.s * .3); a.h.fingers.forEach(f => f.rotation.x = -.05); }
  };
  J.pose('stand'); J.setFace();
  return J;
}
