
// ===================== "Why You Can't Leave the Bathroom at a Party" (Semi-style, captions only) =====================
const BRO = { skin: 0xc98a64, hair: 0x16121a, top: 0x3ab86a, top2: 0x2a9a5a, pants: 0x3a3a44, shoe: 0xf4f4f4, sole: 0xd8d8d8, sock: 0x3a3a44 };
const STINK = 0x8ad83a, LAV = 0xb48ae8;

// ---------- helpers ----------
function cheeksOn(p) { const cs = [-1, 1].map(s => { const c = mesh(new THREE.SphereGeometry(.1, 10, 8), SK); c.position.set(s * .19, .17, .17); c.scale.setScalar(.01); p.userData.head.add(c); return c; }); return k => cs.forEach(c => { c.visible = k > .02; c.scale.setScalar(.01 + k); }); }
function inHand(p, obj, i = 1, off = [0, -.32, .04]) { p.userData.arms[i].userData.elbow.add(obj); obj.position.set(...off); return obj; }
function seatP(p, x, z, ry, y = .05) { p.position.set(x, y, z); p.rotation.y = ry; p.userData.seatY = y; return p; }
function sitNow(p) { sitP(p); p.position.y = p.userData.seatY ?? .05; }
function lookP(p, tg, amt = 1) { p.updateMatrixWorld(true); const w = p.getWorldPosition(V()); let yaw = Math.atan2(tg.x - w.x, tg.z - w.z) - p.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); p.userData.head.rotation.y = clamp(yaw * .65 * amt, -1.1, 1.1); p.userData.torso.rotation.y += clamp(yaw * .35 * amt, -.6, .6); }
function faceCam(p, { d = 1.05, side = .2, up = -.02, fov = 40, t = 0, shake = .003, down = .04, yaw = 0 } = {}) { const c = HP(p), ry = p.rotation.y + yaw, f = V(Math.sin(ry), 0, Math.cos(ry)), r = V(Math.cos(ry), 0, -Math.sin(ry)); const P = c.clone().addScaledVector(f, d).addScaledVector(r, side); camAt(P.x, P.y + up, P.z, c.x, c.y - down, c.z, fov, t, shake); }
const NOSE = { armR: [-1.45, -.3, -.95], elbowR: -1.75 };          // hand over the face (holding nose / mouth)
function faint(p, k) { p.rotation.order = 'YXZ'; p.rotation.x = -k * Math.PI / 2; p.position.y = k * .16; }
function cloud(sc, n, col, op = .55, r = .22) { return [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 1, transparent: true, opacity: op, depthWrite: false })); sc.add(m); return m; }); }
// slow churning cloud filling a box
function cloudUpd(cs, t, box, k = 1, col = null) { cs.forEach((m, i) => { const a = t * (.3 + hash(i) * .4) + i; m.position.set(box.x0 + (box.x1 - box.x0) * hash(i * 3), box.y0 + (box.y1 - box.y0) * hash(i * 5) + Math.sin(a) * .08, box.z0 + (box.z1 - box.z0) * hash(i * 7)); m.position.x += Math.cos(a * 1.3) * .1; m.scale.setScalar((.8 + hash(i + 2) * 1.2) * k); m.visible = k > .02; if (col !== null) m.material.color.setHex(col); }); }
function sprayCan() { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.045, .045, .2, 12), LAV), 0, .1, 0)); g.add(at(mesh(new THREE.CylinderGeometry(.03, .045, .04, 12), 0xf4f4f4), 0, .22, 0)); g.add(at(mesh(new THREE.BoxGeometry(.02, .025, .02), 0xf4f4f4), 0, .25, .02));
  const lb = scrCard(.14, .07, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#8a5ac8'; c.font = `900 ${h * .62}px Nunito`; c.textAlign = 'center'; c.fillText('FRESH', w / 2, h * .74); }, 128); lb.position.set(0, .1, .047); g.add(lb); return g; }
function sprayUpd(ps, o, dir, t, on = true, spread = .25, len = 1.2) { ps.forEach((m, i) => { const q = (t * 2.6 + hash(i)) % 1; m.visible = on; if (!on) return; const j = V(hash(i * 3) - .5, hash(i * 5) - .5, hash(i * 7) - .5).multiplyScalar(spread * q * 2); m.position.copy(o).addScaledVector(dir, q * len).add(j); m.scale.setScalar(.3 + q * 1.6); m.material.opacity = .6 * (1 - q); }); }
const CLOCK = hr => (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, w * .46, 0, 7); g.fill(); g.strokeStyle = '#16121a'; g.lineWidth = w * .05; g.stroke(); g.fillStyle = '#16121a'; g.font = `900 ${h * .13}px Nunito`; g.textAlign = 'center';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), w / 2 + Math.sin(a) * w * .35, h / 2 - Math.cos(a) * h * .35 + h * .045); }
  g.lineCap = 'round'; const ha = (hr % 12) / 12 * Math.PI * 2; g.lineWidth = w * .045; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(ha) * w * .22, h / 2 - Math.cos(ha) * h * .22); g.stroke(); g.lineWidth = w * .03; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h / 2 - h * .34); g.stroke(); g.fillStyle = '#e8423a'; g.beginPath(); g.arc(w / 2, h / 2, w * .04, 0, 7); g.fill(); };
function bottle(col, face = false) { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.05, .055, .2, 10), col), 0, .1, 0)); g.add(at(mesh(new THREE.CylinderGeometry(.025, .025, .05, 8), 0xf4f4f4), 0, .23, 0));
  if (face) { const f = scrCard(.08, .08, (c, w, h) => { c.fillStyle = '#16121a'; c.fillRect(w * .22, h * .25, w * .12, h * .2); c.fillRect(w * .66, h * .25, w * .12, h * .2); c.lineWidth = w * .08; c.strokeStyle = '#16121a'; c.beginPath(); c.arc(w / 2, h * .5, w * .22, .2, Math.PI - .2); c.stroke(); }, 64); f.material.transparent = true; f.position.set(0, .11, .056); g.add(f); } return g; }
function spider() { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(.05, 10, 8), 0x16121a)); g.add(at(mesh(new THREE.SphereGeometry(.035, 8, 6), 0x16121a), 0, .06, 0)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const l = mesh(new THREE.BoxGeometry(.09, .008, .008), 0x16121a); l.position.set(s * .07, (i - 1.5) * .025, 0); l.rotation.z = s * (i - 1.5) * .3; g.add(l); }
  for (const s of [-1, 1]) g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.012, 6, 4), basic(0xffffff)), s * .015, .07, .03)); return g; }

// ---------- sets ----------
const TILE = ctex(256, 256, (g, w, h) => { g.fillStyle = '#e4f4f2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8ccc8'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }); TILE.wrapS = TILE.wrapT = THREE.RepeatWrapping; TILE.repeat.set(6, 4);
const FTILE = ctex(256, 256, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#f4f4f0' : '#3a6a8a'; g.fillRect(x * 32, y * 32, 32, 32); } }); FTILE.wrapS = FTILE.wrapT = THREE.RepeatWrapping; FTILE.repeat.set(3, 3);
function bathroom({ hr = 8 } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0xd8ecea); lights(sc, { hemi: 1.45, keyI: 1.9, pos: [1.5, 5, 4], size: 5 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshLambertMaterial({ map: FTILE })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
  const wm = new THREE.MeshLambertMaterial({ map: TILE }); const bw = new THREE.Mesh(new THREE.BoxGeometry(4, 3.2, .2), wm); bw.position.set(0, 1.6, -1.7); sc.add(bw); const lw = new THREE.Mesh(new THREE.BoxGeometry(.2, 3.2, 5), wm); lw.position.set(-1.7, 1.6, .8); sc.add(lw); const rw = new THREE.Mesh(new THREE.BoxGeometry(.2, 3.2, 5), wm); rw.position.set(1.7, 1.6, .8); sc.add(rw);
  // toilet
  const tl = new THREE.Group(); tl.position.set(.1, 0, -1.25); sc.add(tl); tl.add(at(mesh(new THREE.CylinderGeometry(.18, .14, .38, 14), 0xffffff), 0, .19, .08)); const seat = mesh(new THREE.TorusGeometry(.19, .045, 8, 20), 0xffffff); seat.rotation.x = Math.PI / 2; seat.position.set(0, .41, .1); tl.add(seat); tl.add(at(mesh(new THREE.BoxGeometry(.42, .42, .18), 0xffffff), 0, .62, -.2)); tl.add(at(mesh(new THREE.BoxGeometry(.06, .03, .04), 0xc8c8d0), .16, .78, -.1));
  // sink + mirror
  const sk = new THREE.Group(); sk.position.set(1.05, 0, -1.4); sc.add(sk); sk.add(at(mesh(new THREE.CylinderGeometry(.06, .08, .78, 10), 0xffffff), 0, .39, 0)); sk.add(at(mesh(new THREE.BoxGeometry(.55, .1, .4), 0xffffff), 0, .82, .02)); const mr = new THREE.Mesh(new THREE.PlaneGeometry(.5, .6), new THREE.MeshStandardMaterial({ color: 0xc8e4f0, roughness: .05, metalness: .5 })); mr.position.set(1.05, 1.45, -1.59); sc.add(mr);
  // tub (left)
  const tub = new THREE.Group(); tub.position.set(-1.22, 0, -.65); sc.add(tub); tub.add(at(mesh(new THREE.BoxGeometry(.8, .5, 1.8), 0xffffff), 0, .25, 0)); tub.add(at(mesh(new THREE.BoxGeometry(.62, .05, 1.62), 0xbfe0f0), 0, .48, 0));
  
  // shampoo shelf over the tub
  const shelf = new THREE.Group(); shelf.position.set(-1.55, 1.05, -.9); sc.add(shelf); shelf.add(mesh(new THREE.BoxGeometry(.2, .03, .9), 0xf4f4f4)); const bots = [0xe8423a, 0xf2b630, 0x3a8ad8, 0x3ab86a].map((c, i) => { const b = bottle(c, true); b.position.set(0, .015, -.33 + i * .22); b.rotation.y = Math.PI / 2; shelf.add(b); return b; });
  // clock + window + towel
  const clk = scrCard(.42, .42, CLOCK(hr), 256); clk.material.transparent = true; clk.position.set(.1, 2.15, -1.59); sc.add(clk); clk.userData.draw = (h_) => { const c = clk.material.map.image.getContext('2d'); c.clearRect(0, 0, 256, 256); CLOCK(h_)(c, 256, 256); clk.material.map.needsUpdate = true; }; clk.userData.draw(hr);
  const wn = new THREE.Mesh(new THREE.PlaneGeometry(.5, .4), basic(0x1a1a4a)); wn.position.set(-.8, 2.2, -1.59); sc.add(wn);
  sc.add(at(mesh(new THREE.BoxGeometry(.35, .5, .04), 0xe86a8a), 1.58, 1.3, -1.1));
  // door on the right wall
  const door = new THREE.Group(); door.position.set(1.6, 0, .9); sc.add(door); const dp = mesh(new THREE.BoxGeometry(.05, 2.05, .85), 0xf4f0e8); dp.position.set(0, 1.04, -.42); door.add(dp); const kn = mesh(new THREE.SphereGeometry(.04, 8, 6), 0xd8b050); kn.position.set(-.05, 1.0, -.75); door.add(kn);
  const spd = spider(); spd.position.set(-1.59, 1.7, -.2); spd.rotation.y = Math.PI / 2; sc.add(spd);
  return { sc, tl, tub, bots, clk, door, spd, shelf }; }
function hallway({ banner = false } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x2a1e3a); lights(sc, { sky: 0xffe8ff, ground: 0x5a3a6a, hemi: 1.3, key: 0xfff0dc, keyI: 1.9, pos: [2, 5, 5], fill: 0xd8a8ff, fillI: .7, size: 8 });
  const ft = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#b8804a' : '#ac7442'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, i * 64, w, 3); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshLambertMaterial({ map: ft })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
  for (const x of [-5.22, 5.22]) sc.add(at(mesh(new THREE.BoxGeometry(9.56, 3.4, .2), 0x6a8ad8), x, 1.7, -1.1)); sc.add(at(mesh(new THREE.BoxGeometry(.9, 1.3, .2), 0x6a8ad8), 0, 2.75, -1.1)); sc.add(at(mesh(new THREE.BoxGeometry(20, .14, .24), 0xf4f0e8), 0, .07, -.98));
  // bathroom door (hinge on the left)
  for (const x of [-.48, .48]) sc.add(at(mesh(new THREE.BoxGeometry(.08, 2.2, .26), 0xf4f0e8), x, 1.1, -1.0)); sc.add(at(mesh(new THREE.BoxGeometry(1.04, .08, .26), 0xf4f0e8), 0, 2.14, -1.0)); const dark = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), basic(0xbfe4dc)); dark.position.set(0, 1.5, -2.4); sc.add(dark);
  const door = new THREE.Group(); door.position.set(-.44, 0, -.92); sc.add(door); const dp = mesh(new THREE.BoxGeometry(.88, 2.04, .05), 0xffffff); dp.position.set(.44, 1.06, 0); door.add(dp); door.add(at(mesh(new THREE.SphereGeometry(.04, 8, 6), 0xd8b050), .78, 1.0, .05));
  const bs = sign3(.5, .16, '#3a6a8a', '#ffffff', ['BATHROOM'], 256); bs.position.set(.44, 1.65, .03); door.add(bs);
  // party dressing: string lights, balloons, banner
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 4), basic([0xff5a7a, 0xffd23a, 0x5ad8ff, 0x8aff7a][i % 4])); b.position.set(-6 + i * .3, 2.95 - Math.abs(Math.sin(i * .5)) * .2, -.98); sc.add(b); }
  const balloons = []; for (const [x, c] of [[-2.2, 0xe8423a], [-1.8, 0x3a8ad8], [2.9, 0xf2b630], [3.3, 0xe86aa8], [-2.5, 0x3ab86a]]) { const g = new THREE.Group(); g.position.set(x, 2.3 + hash(x) * .4, -.85); const bl = mesh(new THREE.SphereGeometry(.18, 12, 10), c); bl.scale.y = 1.15; g.add(bl); g.add(at(mesh(new THREE.CylinderGeometry(.004, .004, .8, 4), 0xf4f4f4), 0, -.55, 0)); sc.add(g); balloons.push(g); }
  if (banner) { const bn = sign3(1.7, .4, '#ff5a7a', '#ffffff', ['PARTY TILL 12AM'], 512); bn.position.set(2.3, 2.4, -.99); sc.add(bn); }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(.9, .12), basic(STINK, { transparent: true, opacity: 0 })); glow.position.set(0, .06, -.88); sc.add(glow);
  return { sc, door, balloons, glow }; }
function partyGuest(i) { const p = adult(person(guy(i + 2)), 1); const cup = mesh(new THREE.CylinderGeometry(.04, .03, .11, 10), 0xe8323a); inHand(p, cup, 1, [0, -.34, .05]); return p; }
function lineUp(S, n = 6) { return [...Array(n)].map((_, i) => { const p = partyGuest(i); S.sc.add(p); p.position.set(.9 + i * .62, 0, -.35); p.rotation.y = -Math.PI / 2; return p; }); }
function houseExt() { const sc = new THREE.Scene(); window.__sc = sc; sky3(sc, '#121238', '#5a4a8a'); lights(sc, { sky: 0x9aa8ff, ground: 0x2a3a2a, hemi: 1.0, key: 0xc8d0ff, keyI: 1.3, pos: [4, 9, 8], size: 14 });
  sc.add(at(mesh(new THREE.BoxGeometry(80, .2, 80), 0x3a6a3a), 0, -.1, 0)); sc.add(at(mesh(new THREE.BoxGeometry(80, .05, 3), 0x3a3a44), 0, .02, 6));
  const h = mesh(new THREE.BoxGeometry(7, 4.4, 5), 0xe8d8b8); h.position.set(0, 2.2, -2); sc.add(h); const rf = mesh(new THREE.ConeGeometry(5.4, 2.2, 4), 0x8a3a3a); rf.rotation.y = Math.PI / 4; rf.scale.z = .75; rf.position.set(0, 5.5, -2); sc.add(rf);
  const wins = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { if (r === 0 && i === 1) continue; const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), new THREE.MeshBasicMaterial({ color: 0xf2d27a })); w.position.set(-2.2 + i * 2.2, 1.4 + r * 2.0, .51); sc.add(w); wins.push(w); sc.add(at(mesh(new THREE.BoxGeometry(1.25, .08, .1), 0xf4f0e8), -2.2 + i * 2.2, .86 + r * 2.0, .52)); }
  sc.add(at(mesh(new THREE.BoxGeometry(1.0, 2.0, .08), 0x6a3a24), 0, 1.0, .52));
  for (const x of [-6, 6.5]) { sc.add(at(mesh(new THREE.CylinderGeometry(.15, .2, 1.6, 6), 0x5a3a24), x, .8, -1)); sc.add(at(mesh(new THREE.IcosahedronGeometry(1.2, 1), 0x2a5a2a), x, 2.3, -1)); }
  return { sc, wins }; }
function heli() { const g = new THREE.Group(); const b = mesh(new THREE.SphereGeometry(.8, 14, 10), 0x3a6ad8); b.scale.set(1.3, .8, .8); g.add(b); g.add(at(mesh(new THREE.CylinderGeometry(.12, .2, 2.2, 8), 0x3a6ad8), -1.9, .1, 0)); g.children[1].rotation.z = Math.PI / 2;
  const win = mesh(new THREE.SphereGeometry(.5, 12, 8), 0x9ad8ff); win.position.set(.55, .1, 0); win.scale.set(.8, .7, 1.2); g.add(win); const rot = new THREE.Group(); rot.position.y = .75; g.add(rot); for (let i = 0; i < 2; i++) { const bl = mesh(new THREE.BoxGeometry(4, .03, .18), 0x2a2a34); bl.rotation.y = i * Math.PI / 2; rot.add(bl); }
  for (const s of [-1, 1]) g.add(at(mesh(new THREE.BoxGeometry(1.8, .05, .05), 0x2a2a34), 0, -.75, s * .45));
  const lb = scrCard(1.1, .35, (c, w, h) => { c.fillStyle = '#3a6ad8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * .78}px Nunito`; c.textAlign = 'center'; c.fillText('NEWS 9', w / 2, h * .8); }, 256); lb.position.set(-.2, -.05, .66); g.add(lb);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.6, 7, 20, 1, true), basic(0xfff4b0, { transparent: true, opacity: .18, depthWrite: false, side: THREE.DoubleSide })); beam.position.set(0, -3.8, 0); g.add(beam); g.userData.rot = rot; g.userData.beam = beam; return g; }
function newsRoom() { const sc = roomLP(0xe8c8a8, 0x8a6a4a, 0xe8c8a8); const tv = new THREE.Group(); tv.position.set(0, 1.45, -2.4); sc.add(tv); tv.add(mesh(new THREE.BoxGeometry(2.4, 1.4, .1), 0x16161c));
  const s = scrCard(2.25, 1.27, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#121238'); gr.addColorStop(1, '#5a4a8a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d8b8'; g.fillRect(w * .32, h * .35, w * .36, h * .36); g.fillStyle = '#8a3a3a'; g.beginPath(); g.moveTo(w * .28, h * .36); g.lineTo(w * .5, h * .16); g.lineTo(w * .72, h * .36); g.fill();
    g.fillStyle = 'rgba(138,216,58,.75)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(w * (.3 + hash(i) * .4), h * (.2 + hash(i + 3) * .45), w * (.05 + hash(i + 5) * .05), 0, 7); g.fill(); }
    g.fillStyle = '#e8232a'; g.fillRect(0, h * .74, w, h * .26); g.fillStyle = '#fff'; g.font = `900 ${h * .1}px Nunito`; g.textAlign = 'left'; g.fillText('BREAKING NEWS', w * .03, h * .84); g.font = `900 ${h * .085}px Nunito`; g.fillText('MYSTERY SMELL SPREADS ACROSS CITY', w * .03, h * .95); }, 640); s.position.z = .06; tv.add(s);
  sc.add(at(mesh(new THREE.BoxGeometry(2.6, .5, .5), 0x5a3a24), 0, .25, -2.2)); const couch = new THREE.Group(); couch.position.set(0, 0, .6); sc.add(couch); couch.add(at(mesh(new THREE.BoxGeometry(2.6, .45, .9), 0x3a6a8a), 0, .32, 0)); couch.add(at(mesh(new THREE.BoxGeometry(2.6, .7, .25), 0x2a5a7a), 0, .8, .38));
  return { sc }; }

// ===================== SHOTS (voice clock) =====================
const BOX_BATH = { x0: -1.5, x1: 1.5, y0: .2, y1: 2.6, z0: -1.5, z1: -.35 };
function onToilet(S, extra = {}, face = 'calm') { const h = person(HERO); S.sc.add(h); seatP(h, .1, -1.08, 0, .02); return h; }
// 0 "You're at a house party," - hallway party, guests dancing, he heads for the bathroom
shot(0, 1.25, () => { const S = hallway({ banner: true }), g = [0, 1, 2, 3, 4].map(i => { const p = partyGuest(i); S.sc.add(p); p.position.set([-1.5, -1.0, .9, 1.4, 2.1][i], 0, [.4, .9, .5, .1, .8][i]); p.rotation.y = [.6, .3, -.4, -.2, -.6][i]; return p; }), h = person(HERO); S.sc.add(h);
  return t => { g.forEach((p, i) => { const b = Math.abs(Math.sin(t * 7 + i)); pose(p, { armL: [-2.6 * b, 0, .5], armR: [-1.2, 0, -.2], elbowR: -1.3 }); p.userData.body.position.y = b * .08; p.setFace(i % 2 ? 'happy' : 'smug'); });
    h.position.set(lerp(-.8, -.1, t / 1.0), 0, lerp(.5, -.3, t / 1.0)); h.rotation.y = Math.PI * .8; pose(h, { walk: t * 10 }); h.setFace('worried'); camAt(.2, 1.5, 4.6, 0, 1.3, -.5, 52, t, .004); }; });
// 1 "...and you take a shit so fucking big" - on the toilet (pants on), straining, stink lines
shot(1.25, 3.4, () => { const S = bathroom(), h = onToilet(S), K = cheeksOn(h), st = cloud(S.sc, 10, STINK, .45, .12);
  return t => { const k = ss(.2, 1.3, t); h.setFace(t > 1.2 ? 'shock' : 'puff'); K(t > 1.2 ? 0 : k * .8); pose(h, { armL: [-.4, 0, .3], elbowL: -1.3, armR: [-.4, 0, -.3], elbowR: -1.3, lean: .15 }); sitNow(h); h.userData.body.position.x = Math.sin(t * 45) * .006 * k;
    puffsUpd(st, V(.1, .9, -1.0), t, 1.0, .35, .45 * ss(1.1, 1.4, t), .6); faceCam(h, { d: 1.4, side: .25, fov: 44, t, shake: t > 1.2 ? .02 * Math.exp(-(t - 1.2) * 4) + .003 : .003 }); }; });
// 2 "...the toilet groans." - the whole toilet shudders
shot(3.4, 4.7, () => { const S = bathroom(), h = onToilet(S);
  return t => { const w = Math.sin(t * 30) * .03 * (1 - ss(.6, .9, t)); S.tl.rotation.z = w; S.tl.position.x = .1 + w * .3; h.rotation.z = w; h.setFace('worried'); pose(h, { armL: [-.4, 0, .3], elbowL: -1.3, armR: [-.4, 0, -.3], elbowR: -1.3 }); sitNow(h);
    camAt(.9, .9, .7, .1, .55, -1.2, 48, t, .004); }; });
// 3 "It smells like a dead raccoon ate another dead raccoon." - green cloud fills the room
shot(4.7, 7.5, () => { const S = bathroom(), h = onToilet(S), cl = cloud(S.sc, 40, STINK, .4, .3);
  return t => { h.setFace('tired'); pose(h, { ...NOSE, armL: [-.4, 0, .3], elbowL: -1.3 }); sitNow(h); cloudUpd(cl, t, BOX_BATH, ss(0, 1.5, t)); camAt(.4, 1.5, 2.2, .1, 1.1, -1.1, 50, t, .004); }; });
// 4 "And there's a line outside the door." - hallway queue, legs crossed, someone dancing in place
shot(7.5, 8.95, () => { const S = hallway(), ln = lineUp(S);
  return t => { ln.forEach((p, i) => { pose(p, i % 2 ? { kneeL: .3 + Math.abs(Math.sin(t * 8 + i)) * .3, armL: [-.2, 0, .5], armR: [-.2, 0, -.5] } : { armR: [-1.2, 0, -.2], elbowR: -1.3 }); p.setFace(i % 3 ? 'worried' : 'mad'); p.userData.body.position.y = i % 2 ? Math.abs(Math.sin(t * 8 + i)) * .03 : 0; });
    camAt(lerp(1.6, 1.9, t / 1.0), 1.5, 4.4, 1.6, 1.25, -.5, 50, t, .004); }; });
// 5 "'Bro, hurry up!'" - bro pounds the door, bobbing
shot(8.95, 11.1, () => { const S = hallway(), b = adult(person(BRO), 1.08); capHat(b, 0xe8423a); S.sc.add(b); b.position.set(.55, 0, -.3); b.rotation.y = -Math.PI / 2 - .3; const ln = lineUp(S).slice(1); ln.forEach((p, i) => p.position.x += .5);
  return t => { const kn = t < .65 ? Math.abs(Math.sin(t * 15)) : 0; b.setFace('mad'); pose(b, { armR: [-1.6 - kn * .4, 0, .2], elbowR: -.6, armL: [-.2, 0, .3], snap: kn > 0 }); talkBob(b, t > .55); ln.forEach(p => { pose(p, {}); p.setFace('worried'); });
    const c = HP(b); camAt(c.x + .45, c.y - .15, c.z + 1.8, c.x - .15, c.y - .3, c.z, 46, t, .004); }; });
// 6 "If you open that door, everyone will know." - hand on the knob, sweating
shot(11.1, 13.7, () => { const S = bathroom(), h = person(HERO), cl = cloud(S.sc, 30, STINK, .35, .3); S.sc.add(h); h.position.set(1.05, 0, .5); h.rotation.y = Math.PI / 2;
  return t => { h.setFace('worried'); pose(h, { armR: [-1.2, 0, .1], elbowR: -.4 }); cloudUpd(cl, t, BOX_BATH); faceCam(h, { d: 1.35, side: .1, fov: 44, t, yaw: -1.15 }); }; });
// 7 "So you, being a funkin' genius," - smug, holds up the air freshener
shot(13.7, 15.9, () => { const S = bathroom(), h = person(HERO), cl = cloud(S.sc, 30, STINK, .35, .3), can = sprayCan(); S.sc.add(h); h.position.set(.5, 0, .2); inHand(h, can, 1, [0, -.36, .03]);
  return t => { const k = ss(.6, 1.1, t); h.setFace('smug'); pose(h, { armR: [-.3 - k * 1.3, 0, -.15], elbowR: -.4 - k * .9 }); cloudUpd(cl, t, BOX_BATH); faceCam(h, { d: 1.15, side: .2, fov: 42, t }); }; });
// 8 "...spray the whole can of air freshener." - spraying, purple mist
shot(15.9, 18.1, () => { const S = bathroom(), h = person(HERO), cl = cloud(S.sc, 30, STINK, .35, .3), can = sprayCan(), sp = cloud(S.sc, 26, LAV, .6, .06); S.sc.add(h); h.position.set(.5, 0, .2); inHand(h, can, 1, [0, -.36, .03]);
  return t => { h.setFace('mad'); pose(h, { armR: [-2.0, 0, -.1], elbowR: -.3 }); cloudUpd(cl, t, BOX_BATH); h.updateMatrixWorld(true); const o = can.localToWorld(V(0, .26, .03)); sprayUpd(sp, o, V(-.6, .3, -.3).normalize(), t, t > .4, .2, 1.2); const c = HP(h); camAt(c.x + .9, c.y - .1, c.z + 1.8, c.x - .2, c.y - .05, c.z - .2, 46, t, .004); }; });
// 9 "PUSSSS!" - both hands, spraying everywhere, screen fills purple
shot(18.1, 19.0, () => { const S = bathroom(), h = person(HERO), can = sprayCan(), sp = cloud(S.sc, 70, LAV, .7, .1); S.sc.add(h); h.position.set(.5, 0, .2); inHand(h, can, 1, [0, -.36, .03]);
  return t => { h.setFace('scream'); pose(h, { armR: [-2.4 + Math.sin(t * 20) * .4, 0, -.2 + Math.cos(t * 17) * .3], elbowR: -.2, lean: -.1 }); h.updateMatrixWorld(true); const o = can.localToWorld(V(0, .26, .03)); const d = V(Math.sin(t * 9), .4, -.6 + Math.cos(t * 7) * .5).normalize(); sprayUpd(sp, o, d, t, true, .5, 2.2);
    const c = HP(h); camAt(c.x + .5, c.y - .2, c.z + 1.6, c.x, c.y - .1, c.z, 48, t, .03); }; });
// 10 "Now it smells like lavender and shit." - half purple, half green, he's gagging
shot(19.0, 20.9, () => { const S = bathroom(), h = person(HERO), a = cloud(S.sc, 26, STINK, .4, .3), b = cloud(S.sc, 26, LAV, .4, .3); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { h.setFace('tired'); pose(h, { ...NOSE }); cloudUpd(a, t, { ...BOX_BATH, x1: 0 }); cloudUpd(b, t + 3, { ...BOX_BATH, x0: 0 }); faceCam(h, { d: 1.6, side: .1, fov: 46, t }); }; });
// 11 "The cloud turns green." - everything goes toxic green
shot(20.9, 22.4, () => { const S = bathroom(), h = person(HERO), a = cloud(S.sc, 40, LAV, .42, .32); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { const k = ss(.1, .6, t); const c = new THREE.Color(LAV).lerpHSL(new THREE.Color(0x5aff3a), k).getHex(); h.setFace(k > .5 ? 'shock' : 'tired'); pose(h, { ...NOSE }); cloudUpd(a, t, BOX_BATH, 1, c); faceCam(h, { d: 1.7, side: -.2, fov: 48, t }); }; });
// 12 "It leaks under the door," - hallway floor: green creeping out from under the door
shot(22.4, 23.5, () => { const S = hallway(), cl = cloud(S.sc, 24, 0x5aff3a, .55, .1), ln = lineUp(S);
  return t => { S.glow.material.opacity = .8; ln.forEach(p => { pose(p, {}); p.setFace('worried'); }); cl.forEach((m, i) => { const q = (t * .7 + hash(i)) % 1; m.position.set((hash(i * 3) - .5) * .9, .05 + q * .25, -.88 + q * (.6 + hash(i) * .5)); m.scale.setScalar(.6 + q * 2.4); m.material.opacity = .55 * (1 - q * .6); });
    camAt(.5, .35, 1.4, 0, .2, -.9, 48, t, .004); }; });
// 13 "...and the whole line passes out." - dominoes
shot(23.5, 25.2, () => { const S = hallway(), ln = lineUp(S), cl = cloud(S.sc, 30, 0x5aff3a, .4, .3); const T0 = L(24.15, 23.5);
  return t => { cloudUpd(cl, t, { x0: -.6, x1: 4.2, y0: .2, y1: 1.6, z0: -.9, z1: .3 }, ss(0, .4, t)); ln.forEach((p, i) => { const k = ss(T0 + i * .09, T0 + i * .09 + .22, t); p.setFace(k > 0 ? 'ko' : 'shock'); pose(p, { armL: [-.2, 0, .5], armR: [-.2, 0, -.5] }); faint(p, k); });
    camAt(2.0, 1.4, 4.8, 2.0, .8, -.4, 52, t, .004); }; });
// 14 "Fuck." / 15 "I know."
shot(25.2, 26.2, () => { const S = bathroom(), h = person(HERO), cl = cloud(S.sc, 30, 0x5aff3a, .3, .3); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('worried'); cloudUpd(cl, t, { ...BOX_BATH, z1: -.4 }); faceCam(h, { d: 1.05, side: .2, fov: 40, t }); }; });
shot(26.2, 27.0, () => { const S = bathroom(), h = person(HERO), cl = cloud(S.sc, 30, 0x5aff3a, .3, .3); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('tired'); cloudUpd(cl, t, { ...BOX_BATH, z1: -.4 }); faceCam(h, { d: 1.0, side: -.45, fov: 40, t }); }; });
// 16 "So you make a plan." - taps his head
shot(27.0, 28.25, () => { const S = bathroom(), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, { armR: [-2.5, 0, -.5], elbowR: -1.6 }); h.setFace('smug'); faceCam(h, { d: 1.2, side: .25, fov: 42, t }); }; });
// 17 "You'll just wait in here until everyone goes home." - lounging in the tub, clock says 8
shot(28.25, 30.55, () => { const S = bathroom({ hr: 8 }), h = person(HERO); S.sc.add(h); h.position.set(-1.2, .28, -.4); h.rotation.y = Math.PI * .02;
  return t => { pose(h, { armL: [-2.8, 0, .4], elbowL: -2.2, armR: [-2.8, 0, -.4], elbowR: -2.2 }); sitP(h); h.position.y = .28; h.userData.torso.rotation.x = -.35; h.setFace('happy'); camAt(.2, 1.45, 1.3, -1.15, 1.05, -.45, 50, t, .004); }; });
// 18 "Genius." / 19 "Wait." / 20 "Fuck."
shot(30.55, 31.55, () => { const S = bathroom(), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('smug'); faceCam(h, { d: 1.0, side: .25, fov: 40, t }); }; });
shot(31.55, 32.2, () => { const S = bathroom(), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('shock'); faceCam(h, { d: .95, side: -.1, fov: 40, t }); }; });
shot(32.2, 33.0, () => { const S = bathroom(), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('worried'); faceCam(h, { d: 1.0, side: -.5, fov: 40, t }); }; });
// 21 "The party doesn't end until midnight." - the banner; passed-out line still on the floor, party still going
shot(33.0, 35.0, () => { const S = hallway({ banner: true }), ln = lineUp(S), g = [0, 1, 2].map(i => { const p = partyGuest(i + 7); S.sc.add(p); p.position.set(2.0 + i * .8, 0, .9); p.rotation.y = -.2; return p; });
  return t => { ln.forEach(p => { pose(p, { armL: [-.2, 0, .5], armR: [-.2, 0, -.5] }); p.setFace('ko'); faint(p, 1); }); g.forEach((p, i) => { const b = Math.abs(Math.sin(t * 7 + i)); pose(p, { armL: [-2.6 * b, 0, .5], armR: [-1.2, 0, -.2], elbowR: -1.3 }); p.userData.body.position.y = b * .08; p.setFace('happy'); });
    camAt(2.3, 1.7, lerp(4.4, 4.0, t / 1.4), 2.3, 1.75, -1.0, 50, t, .004); }; });
// 22 "Perfect." / 23 "More time for the smell to fade."
shot(35.0, 35.85, () => { const S = bathroom(), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, .2);
  return t => { pose(h, {}); h.setFace('smug'); faceCam(h, { d: .9, side: .1, fov: 40, t }); }; });
shot(35.85, 37.5, () => { const S = bathroom({ hr: 8 }), h = person(HERO), cl = cloud(S.sc, 30, 0x5aff3a, .3, .3); S.sc.add(h); h.position.set(-1.2, .28, -.4);
  return t => { pose(h, { armL: [-2.8, 0, .4], elbowL: -2.2, armR: [-1.6 + Math.sin(t * 9) * .3, 0, -.3], elbowR: -1.4 }); sitP(h); h.position.y = .28; h.userData.torso.rotation.x = -.35; h.setFace('calm'); cloudUpd(cl, t, BOX_BATH, 1 - ss(0, 1.5, t) * .6); camAt(.2, 1.45, 1.3, -1.15, 1.05, -.45, 50, t, .004); }; });
// 24 "Nine o'clock, you count the tiles." - clock 9, pointing at tiles
shot(37.5, 39.45, () => { const S = bathroom({ hr: 9 }), h = person(HERO); S.sc.add(h); h.position.set(.3, 0, -.6); h.rotation.y = Math.PI;
  return t => { const k = Math.floor(t * 3) % 3; pose(h, { armR: [-2.0 - k * .25, 0, .3 - k * .4], elbowR: -.1 }); h.setFace('tired'); camAt(.6, 1.7, 1.6, .2, 1.75, -1.6, 50, t, .004); }; });
// 25 "Ten o'clock, you name the shampoo bottles." - clock 10, bottles with drawn-on faces
shot(39.45, 41.65, () => { const S = bathroom({ hr: 10 }), h = person(HERO), b = bottle(0xe8423a, true); S.sc.add(h); h.position.set(-.45, 0, -.5); inHand(h, b, 1, [0, -.34, .06]); b.rotation.x = Math.PI / 2;
  return t => { pose(h, { armR: [-1.5, 0, -.25], elbowR: -1.5 }); talkBob(h, false); h.setFace('happy'); faceCam(h, { d: 1.45, side: .1, fov: 46, t, down: .15 }); }; });
// 26 "Eleven, you make friends with a spider." - clock 11, waving at a spider
shot(41.65, 43.75, () => { const S = bathroom({ hr: 11 }), h = person(HERO); S.sc.add(h); h.position.set(-.45, 0, .1); h.rotation.y = -Math.PI / 2 + 1.15; S.spd.position.set(-1.59, 1.5, -.3);
  return t => { pose(h, { armL: [-2.6, 0, -.2 + Math.sin(t * 9) * .4], elbowL: -.3 }); h.setFace('happy'); S.spd.rotation.z = Math.sin(t * 9) * .3; camAt(.25, 1.55, 1.9, -.95, 1.45, -.2, 48, t, .004); }; });
// 27 "Midnight." - clock snaps to 12
shot(43.75, 44.55, () => { const S = bathroom({ hr: 11 }); let set = false;
  return t => { if (t > .2 && !set) { S.clk.userData.draw(12); set = true; } camAt(.1, 2.15, -.6, .1, 2.15, -1.6, 46, t, t > .2 ? .02 * Math.exp(-(t - .2) * 5) + .002 : .002); }; });
// 28 "Silence." - hand on the knob
shot(44.55, 45.5, () => { const S = bathroom({ hr: 12 }), h = person(HERO); S.sc.add(h); h.position.set(1.05, 0, .5); h.rotation.y = Math.PI / 2;
  return t => { h.setFace('calm'); pose(h, { armR: [-1.2, 0, .1], elbowR: -.4 }); faceCam(h, { d: lerp(1.45, 1.15, t / .7), side: .1, fov: 44, t, yaw: -1.15 }); }; });
// 29 "You open the door." - from the hallway: the door creaks open, he peeks out over the passed-out line
shot(45.5, 46.62, () => { const S = hallway(), ln = lineUp(S), h = person(HERO); S.sc.add(h); h.position.set(.05, 0, -1.4);
  return t => { S.door.rotation.y = -ss(.1, .7, t) * 1.3; ln.forEach(p => { pose(p, { armL: [-.2, 0, .5], armR: [-.2, 0, -.5] }); p.setFace('ko'); faint(p, 1); }); pose(h, {}); h.setFace('calm'); camAt(.8, 1.4, 3.4, 0, 1.2, -1.0, 48, t, .004); }; });
// 30 "WHOOSH!" - five hours of smell blasts out
shot(46.62, 47.5, () => { const S = hallway(), h = person(HERO), bl = blast(S.sc, 40, 0x5aff3a), rg = ring3(S.sc, 0x8aff5a); S.sc.add(h); h.position.set(.05, 0, -.8); const T0 = L(46.65, 46.62);
  return t => { const q = Math.max(0, t - T0); S.door.rotation.y = -1.3; h.setFace('shock'); pose(h, { lean: -.3, armL: [-2.6, 0, .6], armR: [-2.6, 0, -.6], snap: true }); blastUpd(bl, T0, t, V(0, 1.1, -.9), 1.1, V(0, 0, 1.2), 1.5); ringUpd(rg, T0, t, V(0, 1.1, -.4), 5, V(0, 1.1, 3));
    S.balloons.forEach((b, i) => { b.position.x += (b.position.x > 0 ? 1 : -1) * q * .2; b.rotation.z = q * 3; }); camAt(.4, 1.4, 4.2, 0, 1.2, -.8, 54, t, .12 * Math.exp(-q * 2.5) + .01); }; });
// 31 "Five hours of smell hits the hallway at once." - green gale, guests sliding along the floor
shot(47.5, 49.8, () => { const S = hallway({ banner: true }), ln = lineUp(S), cl = cloud(S.sc, 60, 0x5aff3a, .45, .3), h = person(HERO); S.sc.add(h); h.position.set(-.05, 0, -.6);
  return t => { cloudUpd(cl, t * 3, { x0: -3, x1: 5, y0: .2, y1: 2.6, z0: -.9, z1: 1.2 }); cl.forEach((m, i) => m.position.x += ((t * 2.5 + hash(i) * 8) % 8) - 4); ln.forEach((p, i) => { pose(p, { armL: [-2.8, 0, .5], armR: [-2.8, 0, -.5] }); p.setFace('ko'); faint(p, 1); p.position.x = .9 + i * .62 + t * (1.4 + hash(i) * .6); });
    h.setFace('happy'); pose(h, {}); camAt(1.4, 1.5, 4.6, 1.4, 1.1, -.5, 52, t, .01); }; });
// 32 "The windows fog up." - outside: every window goes green
shot(49.8, 51.0, () => { const S = houseExt(), wisp = cloud(S.sc, 30, 0xb0ff80, .5, .35);
  return t => { const k = ss(0, .7, t); S.wins.forEach((w, i) => w.material.color.copy(new THREE.Color(0xf2d27a).lerp(new THREE.Color(0x6aff3a), ss(i * .1, i * .1 + .4, t)))); cloudUpd(wisp, t, { x0: -3.5, x1: 3.5, y0: 4.5, y1: 7, z0: -3, z1: 0 }, k); camAt(0, 1.8, 11, 0, 2.8, -1, 50, t, .004); }; });
// 33 "A news helicopter shows up." - NEWS 9, spotlight on the house
shot(51.0, 52.8, () => { const S = houseExt(), H_ = heli(), wisp = cloud(S.sc, 34, 0xb0ff80, .5, .4); S.sc.add(H_); S.wins.forEach(w => w.material.color.setHex(0x6aff3a));
  return t => { H_.position.set(lerp(-6, -.3, ss(0, .8, t)), 7.4, 3); H_.rotation.z = lerp(-.25, 0, ss(0, .8, t)); H_.userData.rot.rotation.y = t * 30; H_.userData.beam.rotation.z = .35; cloudUpd(wisp, t, { x0: -3.5, x1: 3.5, y0: 4.5, y1: 8, z0: -3, z1: 0 });
    camAt(1.5, 2.6, 16, -.5, 5.2, -1, 54, t, .006); }; });
// 34 "Now the whole city knows." - everyone at home, TV says BREAKING NEWS, noses held
shot(52.8, 54.42, () => { const S = newsRoom(), ppl = [0, 1, 2].map(i => { const p = (i === 1 ? x => adult(x, 1) : x => x)(person(guy(i + 3))); S.sc.add(p); seatP(p, -.8 + i * .8, .55, Math.PI, .07); return p; });
  return t => { ppl.forEach((p, i) => { pose(p, i === 1 ? { ...NOSE } : { ...NOSE, armL: [0, 0, .2] }); sitNow(p); p.setFace('tired'); }); camAt(.2, 1.9, 3.8, 0, 1.4, -2.3, 46, t, .004); }; });
// 35 "Fucking genius." - grinning in the green hallway
shot(54.42, 999, () => { const S = hallway({ banner: true }), h = person(HERO), cl = cloud(S.sc, 40, 0x5aff3a, .3, .3), ln = lineUp(S); S.sc.add(h); h.position.set(-.05, 0, .1);
  return t => { cloudUpd(cl, t, { x0: -2, x1: 3, y0: .2, y1: 2.6, z0: -.9, z1: -.4 }); ln.forEach(p => { pose(p, { armL: [-.2, 0, .5], armR: [-.2, 0, -.5] }); p.setFace('ko'); faint(p, 1); }); pose(h, {}); h.setFace('happy'); faceCam(h, { d: 1.1 - t * .05, side: .2, fov: 40, t }); }; });

// ===================== RENDER (captions only) =====================
window.__BLEEPS = [];
const built = new Map();
function renderAt(t) { window.__T = t; let i = SH.findIndex((s, k) => t >= s.a && (k + 1 >= SH.length || t < SH[k + 1].a)); if (i < 0) i = 0; const s = SH[i];
  if (!built.has(i)) { for (const k of [...built.keys()]) if (k < i - 1) built.delete(k); const up = s.build(); built.set(i, { up, sc: window.__sc }); }
  const B = built.get(i); B.up(t - s.a); renderer.render(B.sc, cam); og.filter = 'saturate(1.12) contrast(1.04)'; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none'; caption(t); }
window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .9); };
window.renderFrame = i => { renderAt(i / FPS); return out.toDataURL('image/jpeg', .92); };
window.frameCount = NF; window.ready = true;
