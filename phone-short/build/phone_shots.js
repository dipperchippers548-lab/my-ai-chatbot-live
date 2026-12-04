// ===================== "Your Phone's Been on 1% for Three Days" =====================
const HERO = { ...DALE, skin: SK, pants: 0x2a3a5a, shoe: 0xe8423a };
const BRO = { ...DALE, skin: SK, hair: 0x6a3a1a, top: 0x3ab86a, top2: 0x2a9a5a, pants: 0x2a2a44, shoe: 0x3a8ad8 };
// --- extra faces ---
FACES.ko = ctex(256, 256, g => { g.strokeStyle = '#16121a'; g.lineWidth = 10; g.lineCap = 'round'; for (const x of [88, 168]) { g.beginPath(); g.moveTo(x - 16, 104); g.lineTo(x + 16, 132); g.moveTo(x + 16, 104); g.lineTo(x - 16, 132); g.stroke(); } g.fillStyle = '#16121a'; g.beginPath(); g.ellipse(128, 190, 20, 14, 0, 0, 7); g.fill(); });
FACES.cringe = ctex(256, 256, g => { g.drawImage(FACES.puff.image, 0, 0); });
FACES.dead = ctex(256, 256, g => { g.drawImage(faceTex('tired').image, 0, 0); g.fillStyle = 'rgba(90,60,140,.45)'; g.beginPath(); g.ellipse(88, 140, 26, 10, 0, 0, 7); g.ellipse(168, 140, 26, 10, 0, 0, 7); g.fill(); });
FACES.fried = ctex(256, 256, g => { g.drawImage(faceTex('shock').image, 0, 0); g.fillStyle = 'rgba(30,24,30,.45)'; g.beginPath(); g.arc(60, 150, 30, 0, 7); g.arc(200, 70, 26, 0, 7); g.arc(190, 190, 22, 0, 7); g.fill(); });

// ---------- generic bits ----------
function flame(s = 1) { const g = new THREE.Group(); const o = new THREE.Mesh(new THREE.ConeGeometry(.08 * s, .28 * s, 10), new THREE.MeshBasicMaterial({ color: 0xff7a1a })); o.position.y = .14 * s; g.add(o); const i_ = new THREE.Mesh(new THREE.ConeGeometry(.045 * s, .16 * s, 10), new THREE.MeshBasicMaterial({ color: 0xffe25a })); i_.position.set(0, .09 * s, .02 * s); g.add(i_); return g; }
function puffs(sc, n = 14, col = 0x9ac85a, op = .45) { return [...Array(n)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); sc.add(m); return m; }); }
function puffsUpd(ps, c, t, rise = 1.0, rad = .35, op = .45, speed = .5) { ps.forEach((m, i) => { const q = (t * speed + hash(i)) % 1, a = i * 2.4 + t; m.position.set(c.x + Math.cos(a) * rad * (.5 + q), c.y + q * rise, c.z + Math.sin(a) * rad * (.5 + q) * .6); m.scale.setScalar(.6 + q * 1.4); m.material.opacity = op * Math.sin(q * Math.PI); }); }
function bulb() { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(.12, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff27a }))); g.add(at(mesh(new THREE.CylinderGeometry(.05, .05, .08, 12), 0x9aa0ac), 0, -.14, 0)); g.add(new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: .25 }))); return g; }
function sparkles(sc, n = 10, col = 0xffffff) { return [...Array(n)].map(() => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(.05, 0), new THREE.MeshBasicMaterial({ color: col })); s.scale.y = 2.2; sc.add(s); return s; }); }
function sparkUpd(sp, c, t, r = .55) { sp.forEach((s, i) => { const q = (t * 1.3 + hash(i)) % 1, a = hash(i + 4) * 6.28; const side = i % 2 ? 1 : -1; s.position.set(c.x + side * r * (.75 + hash(i + 1) * .6), c.y + (hash(i + 2) - .4) * r * 1.6, c.z + Math.sin(a) * r * .4 - .1); s.scale.setScalar(Math.sin(q * Math.PI) * 1.2); s.scale.y *= 2.2; s.rotation.y = t * 3; }); }
// ballistic particle burst: parts(sc, n, make) -> burstUpd(ps, t0, t, origin fn)
function parts(sc, n, make) { return [...Array(n)].map((_, i) => { const m = make(i); m.userData.v = V((hash(i * 3 + 1) - .5), hash(i * 5 + 2), (hash(i * 7 + 3) - .5)); sc.add(m); m.visible = false; return m; }); }
function burstUpd(ps, t0, t, org, sp = V(3, 3, 3), grav = 5, life = 9) { ps.forEach((m, i) => { const d = t - t0 - hash(i + 9) * .05; m.visible = d > 0 && d < life; if (!m.visible) return; const o = typeof org === 'function' ? org(i) : org, v = m.userData.v; m.position.set(o.x + v.x * sp.x * d, o.y + v.y * sp.y * d - grav * d * d, o.z + v.z * sp.z * d); m.rotation.set(d * 9 + i, d * 7, i); }); }
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function scrCard(w, h, draw, pw = 256) { const ph = Math.round(pw * h / w), c = document.createElement('canvas'); c.width = pw; c.height = ph; const g = c.getContext('2d'); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T }));
  m.userData.draw = (...a) => { g.clearRect(0, 0, pw, ph); draw(g, pw, ph, ...a); T.needsUpdate = true; }; m.userData.draw(1); return m; }
function dimScene(sc, k, bg0, bg1 = 0x0a0e1c) { sc.traverse(o => { if (o.isLight) { if (o.userData.i0 === undefined) o.userData.i0 = o.intensity; if (!o.userData.keep) o.intensity = o.userData.i0 * (1 - k * .88); } }); sc.background = new THREE.Color(bg0).lerp(new THREE.Color(bg1), k); }

// ---------- THE PHONE ----------
function drawScreen(g, w, h, pct = 1, hot = 0) { const T = window.__T || 0, lo = pct <= 1;
  const gr = g.createLinearGradient(0, 0, 0, h); if (lo) { gr.addColorStop(0, '#2a0a10'); gr.addColorStop(1, '#5a0a14'); } else { gr.addColorStop(0, '#0a3a1a'); gr.addColorStop(1, '#1ab84a'); } g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (hot > 0) { g.fillStyle = `rgba(255,${120 - hot * 80},20,${hot * .8})`; g.fillRect(0, 0, w, h); }
  const bw = w * .56, bh = h * .2, bx = (w - bw) / 2, by = h * .26; g.strokeStyle = '#fff'; g.lineWidth = w * .035; g.strokeRect(bx, by, bw, bh); g.fillStyle = '#fff'; g.fillRect(bx + bw, by + bh * .3, w * .05, bh * .4);
  const blink = lo && Math.floor(T * 4) % 2; g.fillStyle = lo ? (blink ? '#ff2a3a' : '#7a1018') : '#5aff7a'; g.fillRect(bx + 6, by + 6, (bw - 12) * Math.min(1, lo ? .05 : pct / 100), bh - 12);
  g.fillStyle = lo ? '#ff3a4a' : '#fff'; g.textAlign = 'center'; g.font = `900 ${w * (pct >= 100 ? .3 : .42)}px Nunito`; g.fillText(Math.round(pct) + '%', w / 2, h * .7);
  if (lo) { g.font = `900 ${w * .085}px Nunito`; g.fillStyle = '#ffb0b8'; g.fillText('LOW BATTERY', w / 2, h * .85); } else if (pct >= 1000) { g.font = `900 ${w * .1}px Nunito`; g.fillStyle = '#fff6a0'; g.fillText('OVERCHARGED', w / 2, h * .85); } }
function bigPhone(s = 1) { const g = new THREE.Group(); const b = mesh(new THREE.BoxGeometry(.22, .42, .035), 0x1c1c24); b.material.roughness = .25; b.material.metalness = .3; g.add(b);
  const sc = scrCard(.2, .39, drawScreen, 220); sc.position.z = .0185; g.add(sc); g.add(at(mesh(new THREE.BoxGeometry(.05, .012, .01), 0x0a0a10), 0, .18, .02)); g.userData.scr = sc; g.userData.last = ''; g.scale.setScalar(s);
  g.userData.set = (p, hot = 0) => { const key = Math.round(p) + '|' + Math.floor((window.__T || 0) * 4) + '|' + hot.toFixed(2); if (key !== g.userData.last) { sc.userData.draw(p, hot); g.userData.last = key; } }; return g; }
// battery % over the whole video (final clock)
const PCT = t => t < F(38.6) ? 1 : t < F(40.48) ? Math.round(1 + 999 * ss(F(38.6), F(40.48), t) ** 1.6) : t < F(54.2) ? 1000 : 1;

// ---------- people ----------
const hero = () => person(HERO);
function bro() { const p = person(BRO); p.scale.setScalar(.78); return p; }
function kneel(p, ex = {}) { pose(p, { kneeL: 1.55, kneeR: 1.55, ...ex }); p.userData.body.position.y = -.3; }
function cpr(p, t, rate = 7) { const k = Math.abs(Math.sin(t * rate)); kneel(p, { lean: .85 + k * .14, armL: [-.95 - k * .05, 0, .3], armR: [-.95 - k * .05, 0, -.3], elbowL: 0, elbowR: 0, snap: true }); p.userData.body.position.y = -.36 - k * .04; p.userData.head.rotation.x = -.85; return k; }
function hairOf(p) { return p.userData.head.children.filter(m => m.isMesh && m.geometry.type === 'ConeGeometry' && m.material.color.getHex() === HERO.hair); }
function antenna(p) { const g = new THREE.Group(); g.position.set(0, .55, -.02); p.userData.head.add(g); const rod = mesh(new THREE.CylinderGeometry(.012, .02, 1, 6), 0xd8632a); rod.position.y = .5; g.add(rod); const tip = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 10), basic(0xff3a3a)); tip.position.y = 1.02; g.add(tip); g.userData.tip = tip; return g; }
function waves(sc, n = 4, col = 0x8ff0ff) { return [...Array(n)].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(.2, .015, 6, 32), basic(col, { transparent: true, opacity: .8 })); r.rotation.x = Math.PI / 2; sc.add(r); return r; }); }
function wavesUpd(ws, c, t, sp = 1.4) { ws.forEach((r, i) => { const q = (t * sp + i / ws.length) % 1; r.position.copy(c); r.scale.setScalar(.3 + q * 5); r.material.opacity = .9 * (1 - q); }); }

// ---------- SETS ----------
function woodFloor(sc, a = '#d8935a', b = '#cc8850', rep = 3, size = 14) { const fl = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 173) % w, i * 64, 3, 64); g.fillRect((i * 291 + 200) % w, i * 64, 3, 64); } }); fl.wrapS = fl.wrapT = THREE.RepeatWrapping; fl.repeat.set(rep, rep);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: fl, roughness: .55 })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f); return f; }
const skyT = ctex(256, 200, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#4aa8ff'); gr.addColorStop(1, '#bfe6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (const [x, y, r] of [[60, 60, 22], [84, 52, 28], [110, 62, 20], [190, 120, 18], [210, 112, 24]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
function windowOn(sc, x, y, z, w = 1.3, h = 1.1) { const g = new THREE.Group(); g.position.set(x, y, z); sc.add(g); g.add(mesh(new THREE.BoxGeometry(w + .14, h + .14, .08), 0xf8f6f0)); const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: skyT })); gl.position.z = .045; g.add(gl); g.add(at(mesh(new THREE.BoxGeometry(.05, h, .04), 0xf8f6f0), 0, 0, .06)); g.add(at(mesh(new THREE.BoxGeometry(w, .05, .04), 0xf8f6f0), 0, 0, .06)); g.userData.gl = gl; return g; }
function poster(sc, x, y, z, draw, w = .6, h = .8) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: ctex(150, 200, draw), roughness: .6 })); p.position.set(x, y, z); sc.add(p); return p; }
function bedroom() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x7ac0ec); lights(sc, { ground: 0xd8a070, pos: [2.2, 5.5, 4.5] });
  woodFloor(sc); sc.add(at(mesh(new THREE.BoxGeometry(14, 4, .2), 0x8a6ad8), 0, 2, -2.6)); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0x9a7ae8), -3.3, 2, 0)); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0x9a7ae8), 3.6, 2, 0));
  sc.add(at(mesh(new THREE.BoxGeometry(14, .16, .06), 0xf8f6f0), 0, .08, -2.48)); const win = windowOn(sc, 1.6, 1.85, -2.5);
  const bed = new THREE.Group(); bed.position.set(-2.1, 0, -1.55); sc.add(bed); bed.add(at(mesh(new THREE.BoxGeometry(1.3, .35, 2.0), 0x9a6238), 0, .2, 0)); bed.add(at(mesh(new THREE.BoxGeometry(1.22, .18, 1.92), 0xf8f6f0), 0, .45, 0)); bed.add(at(mesh(lowpoly(new THREE.BoxGeometry(1.26, .1, 1.3, 4, 1, 4), .04, 3), 0x3a8ad8), 0, .57, .32)); bed.add(at(mesh(new THREE.BoxGeometry(1.3, .9, .1), 0x8a5230), 0, .45, -1.0));
  const desk = new THREE.Group(); desk.position.set(2.5, 0, -2.1); sc.add(desk); desk.add(at(mesh(new THREE.BoxGeometry(1.4, .06, .7), 0xf8f6f0), 0, .76, 0)); for (const s of [-1, 1]) desk.add(at(mesh(new THREE.BoxGeometry(.06, .76, .66), 0xe8e4dc), s * .67, .38, 0));
  desk.add(at(mesh(new THREE.CylinderGeometry(.08, .1, .04, 12), 0xf2b630), .45, .8, 0)); desk.add(at(mesh(new THREE.CylinderGeometry(.015, .015, .35, 6), 0xf2b630), .45, .98, 0)); desk.add(at(mesh(new THREE.ConeGeometry(.12, .14, 14, 1, true), 0xf2b630), .45, 1.18, .02));
  poster(sc, -.45, 2.0, -2.49, (g, w, h) => { g.fillStyle = '#16121a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(90, 20); g.lineTo(40, 110); g.lineTo(78, 110); g.lineTo(56, 180); g.lineTo(118, 86); g.lineTo(80, 86); g.closePath(); g.fill(); });
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshStandardMaterial({ color: 0xf2b630, roughness: .9 })); rug.rotation.x = -Math.PI / 2; rug.position.set(.2, .006, -.2); rug.receiveShadow = true; sc.add(rug);
  for (let i = 0; i < 5; i++) sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.18 + hash(i) * .1, 1), .2, i), [0xe8e4dc, 0x3a6ad8, 0x2a2a34, 0xe8423a][i % 4]), -2.6 + (hash(i + 3) - .5) * .5, .1, .5 + (hash(i + 5) - .5) * .5));
  return { sc, win, desk }; }
function hallway(ceil = true) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x1a1420); lights(sc, { ground: 0xa87a50, keyI: 1.6, hemi: .9, pos: [1, 5, 3] });
  woodFloor(sc, '#b8784a', '#ac7044', 8, 30); for (const s of [-1, 1]) sc.add(at(mesh(new THREE.BoxGeometry(.2, 3.2, 30), 0xe8d8b8), s * 1.3, 1.6, -10));
  for (let i = 0; i < 5; i++) { const z = -2 - i * 3; for (const s of [-1, 1]) { poster(sc, s * 1.19, 1.7, z, (g, w, h) => { g.fillStyle = ['#e8423a', '#3a8ad8', '#3ab86a', '#f2b630'][(i + s + 2) % 4]; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(20, 20, w - 40, h - 40); }, .5, .6).rotation.y = -s * Math.PI / 2; } }
  if (ceil) sc.add(at(mesh(new THREE.BoxGeometry(2.6, .2, 30), 0xd8c8a8), 0, 3.2, -10));
  const ped = new THREE.Group(); ped.position.set(0, 0, -16); sc.add(ped); ped.add(at(mesh(new THREE.CylinderGeometry(.3, .38, 1.0, 8), 0xf8f6f0), 0, .5, 0)); const chg = mesh(new THREE.BoxGeometry(.18, .18, .18), 0xffffff); chg.position.y = 1.12; ped.add(chg);
  const cab = new THREE.Mesh(new THREE.TorusGeometry(.18, .015, 6, 20, 4), basic(0xffffff)); cab.position.set(.1, 1.08, 0); ped.add(cab);
  const beam = new THREE.Mesh(new THREE.ConeGeometry(1.0, 3.2, 24, 1, true), basic(0xfff2a0, { transparent: true, opacity: .22, depthWrite: false, side: THREE.DoubleSide })); beam.position.y = 1.9; ped.add(beam);
  const pl = new THREE.PointLight(0xfff0a0, 6, 8, 1.2); pl.position.set(0, 1.8, .6); ped.add(pl); return { sc, ped, chg }; }
function suburb({ night = 0 } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(night ? 0x3a3a7a : 0x8fd0ff); sc.fog = new THREE.Fog(night ? 0x3a3a7a : 0xbfe4ff, 18, 50); lights(sc, { ground: 0x7ab85a, hemi: night ? .55 : 1.3, keyI: night ? .8 : 2.6, key: night ? 0xa8b8ff : 0xfff0dc, pos: [4, 7, 6], size: 12 });
  sc.add(at(mesh(new THREE.BoxGeometry(80, .2, 80), 0x6cc85a), 0, -.1, 0)); sc.add(at(mesh(new THREE.BoxGeometry(80, .02, 3), 0x4a4a54), 0, .01, 3.5)); for (let i = -12; i < 13; i++) sc.add(at(mesh(new THREE.BoxGeometry(.9, .01, .1), 0xf2c230), i * 2, .025, 3.5));
  const cols = [0xf4e4c8, 0xa8d8f0, 0xf8c8d8, 0xd8f0b8, 0xf8e0a0], roofs = [0xc8504a, 0x4a5ac8, 0x8a4a3a, 0x3a8a5a, 0xc87a2a], wins = [], houses = [];
  for (let i = 0; i < 7; i++) { const x = (i - 3) * 4.4, h = new THREE.Group(); h.position.set(x, 0, -2.2); sc.add(h); houses.push(h); h.add(at(mesh(new THREE.BoxGeometry(3.2, 2.4, 2.6), cols[i % 5]), 0, 1.2, 0)); const rf = mesh(lowpoly(new THREE.ConeGeometry(2.6, 1.4, 4), .02, i), roofs[i % 5]); rf.rotation.y = Math.PI / 4; rf.scale.z = .75; rf.position.y = 3.1; h.add(rf);
    h.add(at(mesh(new THREE.BoxGeometry(.6, 1.1, .06), 0x8a4a2a), 0, .55, 1.31));
    for (const [wx, wy] of [[-.95, .7], [.95, .7], [-.95, 1.75], [.95, 1.75]]) { const fr = mesh(new THREE.BoxGeometry(.78, .64, .05), 0xf8f6f0); fr.position.set(wx, wy, 1.31); h.add(fr); const wm = new THREE.Mesh(new THREE.PlaneGeometry(.66, .52), basic(night ? 0xffe28a : 0x9ad8ff)); wm.position.set(wx, wy, 1.34); h.add(wm); wm.userData.house = i; wins.push(wm); } }
  for (let i = 0; i < 9; i++) { const x = -18 + i * 4.4 + 2.2; sc.add(at(mesh(new THREE.CylinderGeometry(.1, .14, 1.2, 6), 0x7a4a2a), x, .6, .3)); sc.add(at(mesh(lowpoly(new THREE.IcosahedronGeometry(.7, 1), .15, i), 0x4aa84a), x, 1.6, .3)); }
  if (night) { const moon = new THREE.Mesh(new THREE.SphereGeometry(1.4, 20, 16), basic(0xfff6d8)); moon.position.set(9, 12, -30); sc.add(moon); }
  return { sc, wins, houses }; }
function city() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x141a3a); sc.fog = new THREE.Fog(0x141a3a, 20, 70); lights(sc, { sky: 0x6a7ad8, ground: 0x202030, hemi: .6, key: 0x9aa8ff, keyI: .9, pos: [5, 10, 6], size: 20 });
  sc.add(at(mesh(new THREE.BoxGeometry(120, .2, 120), 0x202028), 0, -.1, 0));
  const mk = lit => { const tx = ctex(64, 128, (g, w, h) => { g.fillStyle = '#1a1c2a'; g.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { g.fillStyle = lit && hash(r * 7 + c * 3) > .2 ? ['#ffe28a', '#fff2c0', '#ffd060'][(r + c) % 3] : '#2a2c3c'; g.fillRect(6 + c * 15, 6 + r * 15, 9, 10); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx; };
  const LIT = mk(1), DRK = mk(0), blds = [];
  for (let gx = -6; gx <= 6; gx++) for (let gz = -9; gz <= 3; gz++) { if (hash(gx * 13 + gz * 7) < .12) continue; const h = 1.5 + hash(gx * 3.1 + gz * 5.7) ** 2 * 9 * (1 - Math.abs(gx) / 9), w = 1.3 + hash(gx + gz * 2) * .5; const lt = LIT.clone(), dk = DRK.clone(); lt.repeat.set(1, Math.max(1, Math.round(h / 2))); dk.repeat.copy(lt.repeat); lt.needsUpdate = dk.needsUpdate = true;
    const mL = new THREE.MeshBasicMaterial({ map: lt }), mD = new THREE.MeshBasicMaterial({ map: dk }), top = new THREE.MeshStandardMaterial({ color: 0x2a2c3a });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), [mL, mL, top, top, mL, mL]); b.position.set(gx * 2.4, h / 2, gz * 2.4); sc.add(b); b.userData = { mL, mD, top, d: Math.hypot(gx * 2.4 + 14, gz * 2.4 - 8), off: false }; blds.push(b); }
  const lamps = []; for (let i = -12; i <= 12; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), basic(0xffe8a0)); l.position.set(i * 2.4 + 1.2, .9, 4.5); sc.add(l); l.userData.d = Math.hypot(i * 2.4 + 15, -4); lamps.push(l); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 16), basic(0xfff6d8)); moon.position.set(-14, 22, -50); sc.add(moon);
  return { sc, blds, lamps }; }
function blackout(C, k) { const md = 38; C.blds.forEach(b => { const off = k * md * 1.15 > b.userData.d; if (off !== b.userData.off) { b.userData.off = off; const m = off ? b.userData.mD : b.userData.mL, tp = b.userData.top; b.material = [m, m, tp, tp, m, m]; } }); C.lamps.forEach(l => l.visible = k * md * 1.15 < l.userData.d); }
function plant() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x2a3040); lights(sc, { ground: 0x5a5a6a, hemi: 1.0, keyI: 2.0, pos: [2, 6, 4] });
  sc.add(at(mesh(new THREE.BoxGeometry(14, .2, 14), 0x5a5e6a), 0, -.1, 0)); sc.add(at(mesh(new THREE.BoxGeometry(14, 5, .2), 0x3a4252), 0, 2.5, -2.6));
  for (let i = 0; i < 7; i++) { const x = -3 + i; sc.add(at(mesh(new THREE.BoxGeometry(.9, 2.2, .5), 0x6a7282), x, 1.1, -2.3)); for (let j = 0; j < 3; j++) { const gg = new THREE.Mesh(new THREE.CircleGeometry(.13, 16), basic(0xf4f4f0)); gg.position.set(x, 1.5 - j * .35, -2.04); sc.add(gg); const nd = new THREE.Mesh(new THREE.PlaneGeometry(.02, .11), basic(0xe8423a)); nd.position.set(x, 1.5 - j * .35 + .04, -2.03); nd.rotation.z = hash(i * 3 + j) * 3 - 1.5; sc.add(nd); }
    for (let j = 0; j < 4; j++) { const bl = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), basic([0x3aff6a, 0xff3a3a, 0xffd23a][(i + j) % 3])); bl.position.set(x - .3 + j * .2, 1.95, -2.04); bl.userData.blink = true; sc.add(bl); } }
  const sign = scrCard(2.2, .5, (g, w, h) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, w, h); g.fillStyle = '#16121a'; for (let i = 0; i < 12; i++) g.fillRect(i * w / 12, 0, w / 24, h * .12), g.fillRect(i * w / 12 + w / 24, h * .88, w / 24, h * .12); g.font = `900 ${h * .5}px Nunito`; g.textAlign = 'center'; g.fillText('CITY POWER', w / 2, h * .68); }, 440); sign.position.set(0, 3.5, -2.48); sc.add(sign);
  const lev = new THREE.Group(); lev.position.set(0, 0, -.6); sc.add(lev); lev.add(at(mesh(new THREE.BoxGeometry(1.0, 1.0, .6), 0x8a929e), 0, .5, -.35)); const arm = new THREE.Group(); arm.position.set(0, 1.0, 0); lev.add(arm); arm.add(at(mesh(new THREE.CylinderGeometry(.06, .06, 1.6, 10), 0xb8c0cc), 0, .8, 0)); const kn = mesh(new THREE.SphereGeometry(.17, 16, 12), 0xe8423a); kn.material.roughness = .2; kn.position.y = 1.65; arm.add(kn); lev.userData.arm = arm;
  const lamps = []; for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 10), basic(0xfff2c0)); l.position.set(-3 + i * 2, 4.4, -1); sc.add(l); lamps.push(l); }
  return { sc, lev, lamps }; }
function peak() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x2c3448); sc.fog = new THREE.Fog(0x3a4258, 8, 46); lights(sc, { sky: 0x8a98c8, ground: 0x3a3a48, hemi: .9, key: 0xc8d8ff, keyI: 1.4, pos: [3, 8, 6], size: 8 });
  const mt = mesh(lowpoly(new THREE.CylinderGeometry(.9, 11, 12, 10, 6), .35, 7), 0x6a6a78); mt.position.y = -6; sc.add(mt); const snow = mesh(lowpoly(new THREE.CylinderGeometry(.92, 2.6, 2.2, 10, 2), .1, 8), 0xe8eef8); snow.position.y = -1.1; sc.add(snow);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .5, m = mesh(lowpoly(new THREE.ConeGeometry(5 + hash(i) * 4, 9 + hash(i + 1) * 5, 7), .4, i + 20), 0x4e5262); m.position.set(Math.cos(a) * 22, -9, Math.sin(a) * 22 - 6); sc.add(m); }
  const clouds = []; for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.4 + hash(i) * 1.6, 12, 10), new THREE.MeshStandardMaterial({ color: 0x4a5268, roughness: 1, transparent: true, opacity: .92 })); c.scale.y = .5; c.userData = { a: hash(i + 3) * 6.28, r: 7 + hash(i + 5) * 9, y: 3.5 + hash(i + 7) * 3 }; sc.add(c); clouds.push(c); }
  return { sc, clouds }; }
function cloudUpd(cl, t) { cl.forEach((c, i) => { const a = c.userData.a + t * .06; c.position.set(Math.cos(a) * c.userData.r, c.userData.y, Math.sin(a) * c.userData.r); }); }
function bolt(from, to, seed = 1, w = .06) { const g = new THREE.Group(), pts = [], n = 10; for (let i = 0; i <= n; i++) { const k = i / n, p = from.clone().lerp(to, k); if (i > 0 && i < n) p.add(V((hash(seed * 17 + i) - .5) * 1.2, 0, (hash(seed * 29 + i) - .5) * .8)); pts.push(p); }
  const core = basic(0xffffff), glow = basic(0x9ad8ff, { transparent: true, opacity: .45, depthWrite: false });
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(.5); for (const [m, r] of [[core, w], [glow, w * 4]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 5), m); c.position.copy(mid); c.lookAt(b); c.rotateX(Math.PI / 2); g.add(c); } } return g; }
function space() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x05060e); sc.add(new THREE.AmbientLight(0x404060, 1)); const k = new THREE.DirectionalLight(0xffffff, 3); k.position.set(-6, 3, 5); sc.add(k);
  const pos = []; for (let i = 0; i < 1600; i++) { const v = V(hash(i) - .5, hash(i + 1e3) - .5, hash(i + 2e3) - .5).normalize().multiplyScalar(60); pos.push(v.x, v.y, v.z); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sc.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .25 })));
  const earth = new THREE.Group(); earth.position.set(0, -9, -6); sc.add(earth); earth.add(mesh(new THREE.IcosahedronGeometry(8, 4), 0x2a6ad8)); for (let i = 0; i < 22; i++) { const v = V(hash(i * 3) - .5, hash(i * 5) - .2, hash(i * 7) - .5).normalize(), c = mesh(lowpoly(new THREE.IcosahedronGeometry(1.4 + hash(i) * 1.6, 1), .3, i), i % 5 ? 0x4ab84a : 0xf4f4f0); c.position.copy(v.multiplyScalar(7.4)); c.scale.set(1, 1, .45); c.lookAt(0, 0, 0); earth.add(c); }
  earth.add(new THREE.Mesh(new THREE.SphereGeometry(8.5, 32, 24), basic(0x7ac8ff, { transparent: true, opacity: .18, depthWrite: false })));
  const mars = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 3), new THREE.MeshStandardMaterial({ color: 0xd8602a, roughness: .9 })); mars.position.set(7, 6, -30); sc.add(mars); return { sc, earth }; }
function marsSet() { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0xe89a6a); sc.fog = new THREE.Fog(0xe8a070, 10, 40); lights(sc, { sky: 0xffd0a8, ground: 0xa84a2a, hemi: 1.2, key: 0xffe0c0, keyI: 2.4, pos: [5, 6, 4], size: 8 });
  const gg = lowpoly(new THREE.PlaneGeometry(80, 80, 40, 40), .0, 1); gg.rotateX(-Math.PI / 2); const p = gg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, d < 4 ? 0 : (hash(i) - .3) * .4 + Math.max(0, d - 14) * .25 * hash(i * 3)); } gg.computeVertexNormals(); const gr = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ color: 0xc8582a, roughness: 1, flatShading: true })); gr.receiveShadow = true; sc.add(gr);
  for (let i = 0; i < 26; i++) { const a = hash(i) * 6.28, r = 4 + hash(i + 1) * 14, rk = mesh(lowpoly(new THREE.IcosahedronGeometry(.15 + hash(i + 2) * .5, 0), .1, i), [0x8a3a1a, 0xa8482a, 0x6a2a14][i % 3]); rk.position.set(Math.cos(a) * r, .05, Math.sin(a) * r - 2); sc.add(rk); }
  const sun = new THREE.Mesh(new THREE.SphereGeometry(.8, 16, 12), basic(0xfff0d0)); sun.position.set(-8, 9, -30); sc.add(sun);
  const rv = new THREE.Group(); sc.add(rv); rv.add(at(mesh(new THREE.BoxGeometry(.9, .3, 1.3), 0xe8e4dc), 0, .55, 0)); rv.add(at(mesh(new THREE.BoxGeometry(1.2, .04, 1.0), 0x2a3a6a), 0, .74, -.1)); for (const x of [-.5, .5]) for (const z of [-.5, 0, .5]) { const w = mesh(new THREE.CylinderGeometry(.16, .16, .12, 10), 0x2a2a34); w.rotation.z = Math.PI / 2; w.position.set(x, .18, z); rv.add(w); }
  rv.add(at(mesh(new THREE.CylinderGeometry(.03, .03, .6, 6), 0xc8ccd8), .25, 1.0, .45)); rv.add(at(mesh(new THREE.BoxGeometry(.24, .14, .14), 0xe8e4dc), .25, 1.32, .45)); return { sc, rv }; }
function flagMini(txt = '1000%') { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.01, .01, .7, 6), 0xd8d8e0), 0, .35, 0)); const f = scrCard(.3, .2, (c, w, h) => { c.fillStyle = '#ffd23a'; c.fillRect(0, 0, w, h); c.fillStyle = '#16121a'; c.font = `900 ${h * .5}px Nunito`; c.textAlign = 'center'; c.fillText(txt, w / 2, h * .68); }, 120); f.material.side = THREE.DoubleSide; f.position.set(.15, .6, 0); g.add(f); return g; }
function capsule() { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(.35, .6, .8, 12), 0xe8e4dc); b.position.y = .4; g.add(b); g.add(at(mesh(new THREE.CylinderGeometry(.62, .62, .1, 12), 0x3a3a44), 0, .05, 0));
  const ch = new THREE.Mesh(new THREE.SphereGeometry(1.6, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xff6a2a, side: THREE.DoubleSide, roughness: .7 })); ch.scale.y = .6; ch.position.y = 3.2; g.add(ch); const ch2 = new THREE.Mesh(new THREE.SphereGeometry(1.61, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf4f4f0, side: THREE.DoubleSide, roughness: .7, wireframe: true })); ch2.scale.y = .6; ch2.position.y = 3.2; g.add(ch2);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, top = V(Math.cos(a) * 1.55, 3.2, Math.sin(a) * 1.55), bot = V(0, .82, 0), len = top.distanceTo(bot), c = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, len, 4), basic(0xf4f4f0)); c.position.copy(top.clone().add(bot).multiplyScalar(.5)); c.lookAt(bot); c.rotateX(Math.PI / 2); g.add(c); }
  g.userData.chute = [ch, ch2]; return g; }

// ===================== SHOTS (voice clock) =====================
// 0 "DON'T YOU FUCKING DIE ON ME!" - on his knees doing CPR on the phone, screen flashing 1%
shot(0, 4.05, () => { const S = bedroom(), h = hero(), ph = bigPhone(1.15), sw = sweat(S.sc, 12); S.sc.add(h, ph); h.position.set(0, 0, -.2); ph.position.set(0, .03, .3); ph.rotation.x = -Math.PI / 2 + .45;
  return t => { const k = cpr(h, t, 9.5); h.setFace('scream'); ph.userData.set(1); const hm = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5); ph.position.set(hm.x, Math.max(.03, hm.y - .1), hm.z + .02); sweatUp(sw, h, t, 1);
    const T1 = L(2.0, 0), T2 = L(3.08, 0);
    if (t < T1) { const z = ss(0, T1, t); camAt(lerp(.8, 1.0, z), lerp(.8, .9, z), lerp(2.3, 2.1, z), 0, .62, .15, 50, t, .03); }
    else if (t < T2) { const a = (t - T1) * .5; camAt(1.9 + a * .3, .7, 1.0 - a * .3, 0, .5, .1, 46, t, .03); }
    else { const c = HP(h), z = ss(T2, T2 + .25, t); camAt(c.x + .35, c.y - .05, c.z + lerp(1.4, .85, z), c.x, c.y - .05, c.z, 44, t, .04); } }; });
// 1 "Your phone's been on one percent for three days." - he lies on the floor, eyes wide, bags under them, staring at the phone
shot(4.05, 7.1, () => { const S = bedroom(), h = hero(), ph = bigPhone(1.0), fl = puffs(S.sc, 8, 0x9aa0ac, .3); S.sc.add(h, ph); layDown(h, 0, -1.2, Math.PI);
  return t => { h.setFace(t < L(5.2, 4.05) ? 'worried' : 'dead'); pose(h, { armL: [-2.4, 0, -.2], armR: [-2.4, 0, .2], elbowL: -.5, elbowR: -.5 }); ph.userData.set(1); ph.rotation.set(-1.25 + Math.sin(t * 1.3) * .03, 0, Math.sin(t * .9) * .04);
    const hp = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5); ph.position.copy(hp).add(V(0, .08, .05));
    const k = ss(0, 3, t); camAt(lerp(1.0, .8, k), lerp(1.4, 1.15, k), lerp(1.9, 1.6, k), 0, .4, .55, 46, t, .01); }; });
// 2 "Your charger is in the other room." - dolly-zoom down a never-ending hallway; the charger glows like heaven
shot(7.1, 8.9, () => { const S = hallway(), h = hero(); S.sc.add(h); h.position.set(.2, 0, -.6); h.rotation.y = Math.PI;
  return t => { h.setFace('worried'); pose(h, { armL: [-1.4, 0, .2], armR: [0, 0, -.12], elbowL: -.2 }); S.chg.rotation.y = t * 1.5; const k = ss(0, 1.8, t), fov = lerp(28, 70, k), d = 1.4 / Math.tan(fov * Math.PI / 360); camAt(-.2, 1.5, -.6 + d * .55, 0, 1.2, -16, fov, t, .01); }; });
// 3 "That's ten whole steps." - top-down: steps 1..10 pop on the floor; he collapses
shot(8.9, 11.0, () => { const S = hallway(false), h = hero(), nums = [...Array(10)].map((_, i) => { const c = scrCard(.4, .4, (g, w, hh) => { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(w / 2, hh / 2, w * .46, 0, 7); g.fill(); g.lineWidth = w * .06; g.strokeStyle = '#16121a'; g.stroke(); g.fillStyle = '#16121a'; g.font = `900 ${w * .5}px Nunito`; g.textAlign = 'center'; g.fillText(i + 1, w / 2, hh * .68); }, 128); c.rotation.x = -Math.PI / 2; c.position.set((i % 2 ? .3 : -.3), .02, -1.2 - i * 1.4); S.sc.add(c); return c; }); S.sc.add(h);
  const T0 = L(9.27, 8.9), T1 = L(10.6, 8.9);
  return t => { nums.forEach((c, i) => { const ti = T0 + i * (T1 - T0) / 9; c.scale.setScalar(t > ti ? pop(t - ti) : .001); });
    const fall = ss(T1 - .1, T1 + .35, t); h.rotation.order = 'YXZ'; h.rotation.set(-fall * Math.PI / 2, Math.PI, 0); h.position.set(0, fall * .18, .2 - fall * .1); h.setFace(fall > .3 ? 'ko' : 'shock'); pose(h, { armL: [fall * -2.8, 0, .3], armR: [fall * -2.8, 0, -.3], snap: true });
    const k = ss(0, 2.2, t); camAt(lerp(.0, .4, k), lerp(4, 7, k), lerp(1.6, -2, k), 0, 0, lerp(-2, -7, k), 55, t, .01); }; });
// 4 "So you, being a funkin' genius," - low hero angle, smug, lightbulb pops
shot(11.0, 13.55, () => { const S = bedroom(), h = hero(), lb = bulb(), sp = sparkles(S.sc, 10); S.sc.add(h, lb); h.position.set(0, 0, -.5); const TT = L(12.09, 11.0);
  return t => { h.setFace(t < TT ? 'tired' : 'smug'); pose(h, { armR: t > TT - .2 ? [-2.5, 0, -.35] : [0, 0, -.12], elbowR: t > TT - .2 ? -1.9 : -.22, armL: [0, 0, .3] }); const c = HP(h); lb.visible = t > TT; lb.position.set(c.x, c.y + .62, c.z); lb.scale.setScalar(t > TT ? pop(t - TT) : 0); if (t > TT) sparkUpd(sp, V(c.x, c.y + .62, c.z), t, .35); sp.forEach(s => s.visible = t > TT);
    const k = ss(0, 2.5, t); camAt(lerp(-.6, .5, k), lerp(.7, 1.0, k), lerp(1.9, 1.7, k), 0, 1.5, -.5, 46, t); }; });
// 5 "turn off everything in the house" - slaps a wall of switches, the room drops into darkness
shot(13.55, 15.1, () => { const S = bedroom(), h = hero(), sws = [...Array(6)].map((_, i) => { const c = card3(.18, .26, (g, w, hh, on) => { g.fillStyle = '#f8f6f0'; g.fillRect(0, 0, w, hh); g.fillStyle = '#c8ccd8'; g.fillRect(w * .3, hh * .2, w * .4, hh * .6); g.fillStyle = '#fff'; g.fillRect(w * .32, on ? hh * .22 : hh * .5, w * .36, hh * .28); g.strokeStyle = '#16121a'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, hh - 4); }, 64); c.userData.draw(1); c.position.set(-1.0 + (i % 3) * .3, 1.2 + Math.floor(i / 3) * .4, -2.49); S.sc.add(c); return c; }); S.sc.add(h);
  const TS = [13.68, 13.95, 14.2, 14.45, 14.8, 15.0].map(x => L(x, 13.55)); h.position.set(-.7, 0, -1.9); h.rotation.y = Math.PI;
  return t => { let n = 0; TS.forEach((ts, i) => { const on = t < ts; if (!on) n++; if (sws[i].userData.on !== on) { sws[i].userData.on = on; sws[i].userData.draw(on ? 1 : 0); } }); dimScene(S.sc, n / 6, 0x7ac0ec);
    h.setFace('mad'); const sl = Math.sin(t * 22) > 0; pose(h, { armR: [-1.9, 0, sl ? -.4 : .2], armL: [-1.9, 0, sl ? -.2 : .4], elbowR: -.3, elbowL: -.3, walk: t * 4, snap: true }); h.position.x = -.7 + Math.sin(t * 4) * .2;
    camAt(.9, 1.4, .4, -.7, 1.3, -2.2, 48, t, .02); }; });
// 5b "...to save battery." - outside: windows of the house go dark one by one
shot(15.1, 16.6, () => { const S = suburb({ night: 1 }); const mine = S.wins.filter(w => w.userData.house === 3);
  return t => { mine.forEach((w, i) => { const off = t > .15 + i * .2; w.material.color.setHex(off ? 0x1a1c2a : 0xffe28a); }); const k = ss(0, 1.5, t); camAt(lerp(-1.5, 1.0, k), lerp(2.0, 2.6, k), lerp(8.5, 7.5, k), 0, 1.5, -2.2, 46, t, .01); }; });
// 6 "Even your little brother's video game." - he yanks the plug; the TV collapses to a line; brother's face drops
shot(16.6, 18.8, () => { const S = bedroom(), h = hero(), b = bro(); S.sc.add(h, b); dimScene(S.sc, .6, 0x7ac0ec);
  const tvg = new THREE.Group(); tvg.position.set(0, 0, -2.2); S.sc.add(tvg); tvg.add(at(mesh(new THREE.BoxGeometry(1.4, .5, .5), 0x4a3a34), 0, .25, 0)); tvg.add(at(mesh(new THREE.BoxGeometry(1.3, .8, .08), 0x16121a), 0, .95, 0));
  const scn = scrCard(1.2, .7, (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, '#5ac8ff'); gr.addColorStop(1, '#a8f07a'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); g.fillStyle = '#e8423a'; g.fillRect(w * .2, hh * .55, w * .08, hh * .2); g.fillStyle = '#f2b630'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w * (.4 + i * .12), hh * .4, 10, 0, 7); g.fill(); } g.fillStyle = '#4a8a3a'; g.fillRect(0, hh * .75, w, hh * .25); g.fillStyle = '#fff'; g.font = `900 ${hh * .12}px Nunito`; g.fillText('LVL 99', 16, hh * .16); }, 256); scn.position.set(0, .95, .045); tvg.add(scn);
  const glow = new THREE.PointLight(0x8ad8ff, 4, 5); glow.position.set(0, 1, .6); glow.userData.keep = true; tvg.add(glow); const plug = mesh(new THREE.BoxGeometry(.1, .08, .14), 0xf4f4f0); S.sc.add(plug);
  const pad = mesh(new THREE.BoxGeometry(.22, .06, .12), 0x2a2a34); S.sc.add(pad); b.position.set(-.2, 0, -.9); b.rotation.y = Math.PI * 1.08; h.position.set(.9, 0, -.4); h.rotation.y = Math.PI + .7; const TO = L(18.1, 16.6);
  return t => { const off = ss(TO, TO + .25, t); scn.scale.set(Math.max(.01, 1 - ss(TO + .15, TO + .3, t)), Math.max(.02, 1 - off), 1); glow.intensity = 4 * (1 - off);
    kneel(b, { armL: [-1.1, 0, -.25], armR: [-1.1, 0, .25], elbowL: -.6, elbowR: -.6, lean: .1 }); b.setFace(t < TO ? 'happy' : 'shock'); pad.position.copy(handPos(b, 0).add(handPos(b, 1)).multiplyScalar(.5)).add(V(0, .02, 0)); pad.rotation.y = b.rotation.y;
    h.setFace('smug'); pose(h, { armR: t > TO - .2 ? [-1.6, 0, -.2] : [-.6, 0, -.2], elbowR: -.3, lean: -.05 }); plug.position.copy(handPos(h, 1)); plug.rotation.y = h.rotation.y;
    const k = ss(0, 2.2, t); camAt(lerp(-.9, -.5, k), lerp(1.05, .95, k), lerp(-1.75, -1.6, k), .1, .75, -.4, 52, t, .01); }; });
// 7 "HE SCREAMS SO LOUD" - close on the little brother: a scream so big the air ripples
shot(18.8, 20.4, () => { const S = bedroom(), b = bro(), ws = waves(S.sc, 5, 0xffffff); S.sc.add(b); dimScene(S.sc, .5, 0x7ac0ec); b.position.set(0, 0, -.5);
  ws.forEach(r => r.rotation.x = 0); return t => { b.setFace('scream'); pose(b, { armL: [-.4, 0, 1.4], armR: [-.4, 0, -1.4], elbowL: -.8, elbowR: -.8, lean: -.15, snap: true }); const c = HP(b); wavesUpd(ws, V(c.x, c.y - .08, c.z + .1), t, 2.2);
    const z = ss(0, 1.4, t); camAt(c.x + noise1(t * 30) * .03, c.y + .02, c.z + lerp(1.3, .75, z), c.x, c.y - .02, c.z, 46, t, .03); }; });
// 8 "...THE WINDOWS FUCKING SHATTER!" - every window on the street bursts out at once
shot(20.4, 22.85, () => { const S = suburb({ night: 1 }), gl = parts(S.sc, 160, i => { const m = mesh(lowpoly(new THREE.TetrahedronGeometry(.06 + hash(i) * .08, 0), .01, i), 0xbfe8ff); m.material = new THREE.MeshStandardMaterial({ color: 0xcfefff, roughness: .1, metalness: .3 }); return m; }); const TS = L(21.64, 20.4);
  const rings = waves(S.sc, 4, 0xffffff); rings.forEach(r => r.rotation.x = 0);
  return t => { const broke = t > TS; S.wins.forEach(w => w.material.color.setHex(broke ? 0x10121c : 0xffe28a)); burstUpd(gl, TS, t, i => { const w = S.wins[i % S.wins.length]; w.updateMatrixWorld(); return w.getWorldPosition(V(0, 0, 0)); }, V(1.6, 3, 7), 4.5, 3);
    gl.forEach(m => m.userData.v.z = Math.abs(m.userData.v.z) + .3); wavesUpd(rings, V(0, 1.4, -.8), t, 1.6); rings.forEach(r => r.visible = t < TS + .4);
    const sh = broke ? .12 * Math.exp(-(t - TS) * 3) : .01, k = ss(0, 2.4, t); camAt(lerp(-2, 2, k), lerp(2.0, 3.0, k), lerp(9, 10.5, k), 0, 1.4, -2.2, 52, t, sh); }; });
// 9 "Still one percent." - pitch-dark room, the phone's glow on his face
shot(22.85, 24.6, () => { const S = bedroom(), h = hero(), ph = bigPhone(.9); S.sc.add(h, ph); dimScene(S.sc, 1, 0x7ac0ec); const gl = new THREE.PointLight(0xff6a7a, 2.5, 3, 1.5); gl.userData.keep = true; S.sc.add(gl); h.position.set(0, 0, -.5);
  return t => { h.setFace('tired'); pose(h, { armR: [-1.2, 0, .1], elbowR: -1.2, armL: [0, 0, .12] }); const hp = handPos(h, 1); ph.position.copy(hp).add(V(0, .14, .03)); ph.rotation.set(-.15, Math.PI, 0); ph.userData.set(1); gl.position.copy(hp).add(V(0, .3, .25));
    camAt(.55 - t * .05, 1.5, 1.4 - t * .1, 0, 1.4, -.5, 42, t, .006); }; });
// 10 "So you shut off the whole fucking city." - he hangs off the giant CITY POWER lever
shot(24.6, 26.05, () => { const S = plant(), h = hero(), sp = parts(S.sc, 60, i => new THREE.Mesh(new THREE.OctahedronGeometry(.03, 0), basic(i % 2 ? 0xffe25a : 0xffffff))); S.sc.add(h); const TP = L(25.6, 24.6);
  return t => { const k = ss(TP - .1, TP + .2, t); S.lev.userData.arm.rotation.x = lerp(-.15, 1.15, k); S.lev.userData.arm.updateMatrixWorld(true); const knob = S.lev.userData.arm.localToWorld(V(0, 1.65, 0));
    h.position.set(knob.x, Math.max(0, knob.y - 1.62), knob.z + .35); h.rotation.y = Math.PI; h.setFace(t < TP ? 'mad' : 'smug'); pose(h, { armL: [-2.9, 0, -.15], armR: [-2.9, 0, .15], elbowL: 0, elbowR: 0, kneeL: t < TP ? .9 : 0, kneeR: t < TP ? .9 : 0, snap: true });
    burstUpd(sp, TP, t, V(0, 1.1, -.6), V(5, 4, 5), 6, 1.5); S.lamps.forEach((l, i) => l.material.color.setHex(t > TP + .15 + i * .08 ? 0x2a2a30 : 0xfff2c0)); dimScene(S.sc, ss(TP, TP + .5, t) * .7, 0x2a3040);
    const z = ss(0, 1.4, t); camAt(lerp(1.6, 1.9, z), lerp(1.3, .9, z), lerp(3.0, 2.4, z), 0, 1.6, -.4, 50, t, t > TP ? .04 : .012); }; });
// 11 aerial: the whole city blacks out block by block
shot(26.05, 27.55, () => { const C = city();
  return t => { blackout(C, ss(L(26.2, 26.05), L(27.3, 26.05), t)); const a = .5 + t * .12; camAt(Math.sin(a) * 26 - 2, 17 - t * 1.2, Math.cos(a) * 26 - 6, 0, 1, -8, 50, t, .02); }; });
// 12 "Still one percent." - him on a dark rooftop, the only light in the city is his phone
shot(27.55, 29.35, () => { const C = city(), h = hero(), ph = bigPhone(.9), gl = new THREE.PointLight(0xff6a7a, 6, 3, 1.5); blackout(C, 1); C.sc.add(h, ph, gl); const roof = mesh(new THREE.BoxGeometry(3, .2, 3), 0x2a2c3a); roof.position.set(0, 4.9, 6); C.sc.add(roof); h.position.set(0, 5, 6); h.rotation.y = Math.PI;
  return t => { h.setFace('tired'); pose(h, { armR: [-1.3, 0, .1], elbowR: -1.0 }); const hp = handPos(h, 1); ph.position.copy(hp).add(V(0, .14, -.02)); ph.rotation.set(.1, 0, 0); ph.userData.set(1); gl.position.copy(hp).add(V(0, .2, .3));
    const k = ss(0, 1.8, t); camAt(lerp(.5, 1.2, k), lerp(6.7, 7.4, k), lerp(8.2, 9.4, k), 0, 5.8, 3, 44, t, .006); }; });
// 13 "So you climb a mountain in a thunderstorm" - drone shot: tiny kid climbing a huge storm peak
shot(29.35, 31.6, () => { const S = peak(), h = hero(), ph = bigPhone(.8); S.sc.add(h, ph); h.scale.setScalar(.9);
  return t => { cloudUpd(S.clouds, t); const q = .35 + t * .05, y = -1.6 + t * .3, r = .9 + 10.1 * (-y / 12) + .15; h.position.set(Math.sin(q) * r, y, Math.cos(q) * r); h.rotation.order = 'YXZ'; h.rotation.set(-.35, q + Math.PI, 0); h.setFace('mad'); pose(h, { walk: t * 7, armR: [-2.6 + Math.sin(t * 7) * .4, 0, -.2], armL: [-2.6 - Math.sin(t * 7) * .4, 0, .2] });
    ph.visible = false; const fl = Math.floor(t * 3) % 5 === 0; S.sc.background.setHex(fl ? 0x6a78a8 : 0x2c3448); const a = .2 + t * .2; camAt(Math.sin(a) * 9, 1.5 + t * .6, Math.cos(a) * 9, h.position.x * .5, y + .5, h.position.z * .5, 48, t, .03); }; });
// 14 "...and hold your phone to the sky." - hero shot from below at the summit, phone raised to the storm
shot(31.6, 33.7, () => { const S = peak(), h = hero(), ph = bigPhone(1.0); S.sc.add(h, ph); h.position.set(0, 0, 0);
  return t => { cloudUpd(S.clouds, t); h.setFace('smug'); pose(h, { armR: [-3.0, 0, -.1], elbowR: 0, armL: [0, 0, .5] }); const hp = handPos(h, 1); ph.position.copy(hp).add(V(0, .2, 0)); ph.rotation.set(0, 0, 0); ph.userData.set(1);
    const fl = (t > .8 && t < .9) || (t > 1.5 && t < 1.56); S.sc.background.setHex(fl ? 0x8a98c8 : 0x2c3448); const a = -.4 + t * .25; camAt(Math.sin(a) * 2.6, .5, Math.cos(a) * 2.6, 0, 1.9, 0, 52, t, .02); }; });
// 15 "LIGHTNING HITS YOU SO HARD" - the bolt slams into the phone; he lights up
shot(33.7, 36.0, () => { const S = peak(), h = hero(), ph = bigPhone(1.0), sp = parts(S.sc, 80, i => new THREE.Mesh(new THREE.OctahedronGeometry(.035, 0), basic(i % 2 ? 0x9ae8ff : 0xffffff))); S.sc.add(h, ph); const TB = L(33.85, 33.7); let B = null, B2 = null;
  return t => { cloudUpd(S.clouds, t); const hit = t > TB; h.setFace(hit ? 'fried' : 'smug'); pose(h, { armR: [-3.0, 0, -.1], elbowR: 0, armL: hit ? [-.3, 0, 1.6] : [0, 0, .5], kneeL: hit ? Math.abs(Math.sin(t * 40)) * .3 : 0, snap: true }); const hp = handPos(h, 1); ph.position.copy(hp).add(V(0, .2, 0)); ph.userData.set(1);
    if (hit && !B) { B = bolt(V(1.5, 14, -3), hp.clone().add(V(0, .3, 0)), 3); S.sc.add(B); B2 = bolt(V(-3, 14, -6), V(-1.2, -.5, -1), 7, .03); S.sc.add(B2); }
    if (B) { B.visible = Math.floor(t * 20) % 3 !== 0 && t < TB + 1.6; B2.visible = t < TB + .25; } tintSkin(h, SK, 0x9af0ff, hit ? .5 + .5 * Math.sin(t * 50) : 0); burstUpd(sp, TB, t, hp, V(5, 5, 5), 5, 1.2);
    S.sc.background.setHex(hit && t < TB + .15 ? 0xffffff : 0x2c3448); const sh = hit ? .1 * Math.exp(-(t - TB) * 1.5) : .01; const z = ss(TB, TB + 1.8, t); camAt(lerp(.6, 1.2, z), lerp(1.2, 1.6, z), lerp(3.0, 2.0, z), 0, lerp(2.0, 1.4, z), 0, 52, t, sh); }; });
// 16 "...YOUR HAIR BECOMES A FUCKING ANTENNA!" - smoking, sooty, hair straight up, a glowing antenna broadcasting
shot(36.0, 38.3, () => { const S = peak(), h = hero(), an = antenna(h), ws = waves(S.sc, 4), sm = puffs(S.sc, 14, 0x4a4a54, .5), hair = hairOf(h); S.sc.add(h); tintSkin(h, SK, 0x6a5a5a, .45);
  return t => { cloudUpd(S.clouds, t); h.setFace('fried'); pose(h, { armL: [0, 0, .5], armR: [0, 0, -.5], headTilt: Math.sin(t * 30) * .02 }); const g = ss(.1, .5, t); an.scale.set(1, Math.max(.01, g * 1.4), 1); hair.forEach(c => c.scale.set(1, 1 + g * 1.6, 1));
    h.updateMatrixWorld(true); const tip = an.userData.tip.getWorldPosition(V(0, 0, 0)); an.userData.tip.material.color.setHex(Math.floor(t * 6) % 2 ? 0xff3a3a : 0xffe25a); wavesUpd(ws, tip, t, 1.6); ws.forEach(w => w.visible = g > .9); puffsUpd(sm, V(0, 1.9, 0), t, 1.2, .3, .45);
    const c = HP(h), k = ss(.2, 2.1, t); camAt(.25, lerp(c.y, tip.y + .2, k), lerp(1.2, 2.6, k), 0, lerp(c.y, tip.y - .3, k), 0, 46, t, .01); }; });
// 17 "Your phone hits one thousand percent." - close on the screen as the number rockets up
shot(38.3, 41.6, () => { const S = peak(), h = hero(), an = antenna(h), ph = bigPhone(1.0), sp = sparkles(S.sc, 14, 0xfff27a), hair = hairOf(h); S.sc.add(h, ph); tintSkin(h, SK, 0x6a5a5a, .45); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1));
  return t => { cloudUpd(S.clouds, t); const T = window.__T, p = PCT(T); ph.userData.set(p); h.setFace(p > 500 ? 'happy' : 'shock'); pose(h, { armR: [-1.2, 0, .15], elbowR: -1.0, armL: [-1.2, 0, -.15], elbowL: -1.0 }); const hp = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5);
    ph.position.copy(hp).add(V(0, .16, .05)); ph.rotation.set(-.2, 0, Math.sin(t * 50) * .02 * (p > 50)); sparkUpd(sp, ph.position, t, .3); sp.forEach(s => s.visible = p > 50);
    const c = HP(h), k = ss(0, 3.2, t); camAt(lerp(.15, .3, k), lerp(ph.position.y + .05, c.y - .1, k), lerp(ph.position.z + .7, c.z + 1.6, k), 0, lerp(ph.position.y, c.y - .3, k), 0, 44, t, .01); }; });
// 18 "Wait. ... FUCK." - smash zoom: the phone glows red-hot and starts shaking
shot(41.6, 43.6, () => { const S = peak(), h = hero(), an = antenna(h), ph = bigPhone(1.0), sm = puffs(S.sc, 12, 0x5a5a64, .45), hair = hairOf(h); S.sc.add(h, ph); tintSkin(h, SK, 0x6a5a5a, .45); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1)); const TF = L(42.49, 41.6);
  return t => { cloudUpd(S.clouds, t); const hot = ss(0, TF, t); ph.userData.set(1000, hot); h.setFace(t < TF ? 'worried' : 'scream'); pose(h, { armR: [-1.2, 0, .15], elbowR: -1.0, armL: [-1.2, 0, -.15], elbowL: -1.0, snap: true }); const hp = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5);
    ph.position.copy(hp).add(V(Math.sin(t * 70) * .015 * hot, -.02, .14)); ph.rotation.set(-.9, 0, Math.sin(t * 60) * .08 * hot); puffsUpd(sm, ph.position, t, .7, .15, .4 * hot, 1.2);
    const c = HP(h), z = t < TF ? ss(0, .3, t) * .2 : .2 + ss(TF, TF + .12, t) * .6; camAt(c.x, c.y - .15, c.z + lerp(2.1, .95, z), c.x, c.y - .3, c.z, 46, t, t > TF ? .04 : .01); }; });
// 19 "It charges so fast it blasts off like a rocket." - liftoff out of his hands, knocks him flat
shot(43.6, 46.6, () => { const S = peak(), h = hero(), an = antenna(h), ph = bigPhone(1.0), fl = flame(1.3), sm = puffs(S.sc, 40, 0xdcdce4, .7), hair = hairOf(h); S.sc.add(h, ph); ph.add(fl); fl.rotation.x = Math.PI; fl.position.y = -.22; tintSkin(h, SK, 0x6a5a5a, .45); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1)); const TL = L(45.5, 43.6);
  return t => { cloudUpd(S.clouds, t); ph.userData.set(1000, .4); const up = Math.max(0, t - TL), fallK = ss(TL, TL + .3, t); h.rotation.order = 'YXZ'; h.rotation.set(-fallK * 1.45, 0, 0); h.position.set(0, fallK * .15, fallK * -.1); h.setFace(t < TL ? 'shock' : 'ko'); pose(h, { armR: [-1.2 - fallK * 1.5, 0, .15], elbowR: -1.0 * (1 - fallK), armL: [-1.2 - fallK * 1.5, 0, -.15], elbowL: -1.0 * (1 - fallK) });
    if (t < TL) { const hp = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5); ph.position.copy(hp).add(V(Math.sin(t * 80) * .02, .16 + ss(TL - 1.2, TL, t) * .1, .05)); ph.rotation.set(0, 0, Math.sin(t * 70) * .1); ph.userData.base = ph.position.clone(); } else { const b = ph.userData.base; ph.position.set(b.x, b.y + up * up * 22 + up * 3, b.z); ph.rotation.set(0, up * 8, 0); }
    fl.visible = t > TL - .5; fl.scale.set(1, 1 + Math.sin(t * 60) * .25 + up * 1.5, 1); puffsUpd(sm, V(0, .9, .2), t, .8, .6 + up, t > TL - .3 ? .7 : 0, 1.2);
    const lk = ph.position.clone(); camAt(1.9, .5, 3.2, lk.x * .3, Math.min(lk.y, 6) * .7 + .6, 0, 54, t, t > TL ? .05 : .015); }; });
// 20 (space) - it rips past the camera with Earth below
shot(46.6, 47.95, () => { const S = space(), ph = bigPhone(1.6), fl = flame(1.4), tr = puffs(S.sc, 30, 0xffb04a, .6); S.sc.add(ph); ph.add(fl); fl.rotation.x = Math.PI; fl.position.y = -.25; ph.userData.set(1000);
  return t => { S.earth.rotation.y = t * .05; ph.position.set(lerp(-3, 3, t / 1.35), lerp(-2, 2.5, t / 1.35), -1); ph.rotation.set(0, t * 4, -.8); fl.scale.set(1, 1 + Math.sin(t * 50) * .2, 1); tr.forEach((m, i) => { const q = (t * 2 + hash(i)) % 1; m.position.copy(ph.position).add(V(-q * 2.2, -q * 1.6, (hash(i + 1) - .5) * .4)); m.scale.setScalar(1 + q * 3); m.material.opacity = .6 * (1 - q); });
    camAt(0, .5, 7, ph.position.x * .4, ph.position.y * .4, -1, 52, t, .01); }; });
// 21 "NASA calls." - his antenna hair rings; incoming call
shot(47.95, 49.3, () => { const S = peak(), h = hero(), an = antenna(h), ws = waves(S.sc, 4, 0x7aff9a), hair = hairOf(h); S.sc.add(h); tintSkin(h, SK, 0x6a5a5a, .45); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1));
  return t => { cloudUpd(S.clouds, t); h.setFace(t < .4 ? 'shock' : 'worried'); pose(h, { armR: [-2.6, 0, -.6], elbowR: -1.6, armL: [0, 0, .2], headTilt: .15 }); h.updateMatrixWorld(true); const tip = an.userData.tip.getWorldPosition(V(0, 0, 0)); an.userData.tip.material.color.setHex(Math.floor(t * 8) % 2 ? 0x3aff6a : 0xffffff); wavesUpd(ws, tip, t, 2.4); an.rotation.z = Math.sin(t * 40) * .05;
    const c = HP(h); camAt(-.8, c.y + .2, 2.1, 0, c.y + .3, 0, 44, t, .01); }; });
// 22 "They want it on Mars." - the phone planted on Mars, a rover rolls by
shot(49.3, 51.35, () => { const S = marsSet(), ph = bigPhone(1.6), fg = flagMini(); S.sc.add(ph, fg); ph.position.set(0, .35, 0); ph.rotation.y = .3; fg.position.set(.5, 0, .2); fg.scale.setScalar(1.3);
  return t => { ph.userData.set(1000); S.rv.position.set(lerp(-4, 1.5, t / 2), 0, -1.6); S.rv.rotation.y = Math.PI / 2; const a = -.5 + t * .22; camAt(Math.sin(a) * 3.6, 1.5, Math.cos(a) * 3.6, 0, .55, 0, 48, t, .01); }; });
// 23 "They finally send it back." - a capsule drifts down onto his front lawn
shot(51.35, 53.5, () => { const S = suburb(), h = hero(), an = antenna(h), cp = capsule(), hair = hairOf(h); S.sc.add(h, cp); tintSkin(h, SK, 0x6a5a5a, .3); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1)); h.position.set(1.2, 0, 1.2); h.rotation.y = -.5; const TD = L(53.2, 51.35);
  return t => { const k = clamp(t / TD), y = (1 - k) * 9; cp.position.set(-.3, y, 1.0); cp.rotation.z = Math.sin(t * 2) * .08 * (1 - k); cp.userData.chute.forEach(c => c.visible = t < TD + .1); h.setFace(t < TD ? 'happy' : 'shock'); pose(h, { armL: [-2.2, 0, .5], armR: [-2.2, 0, -.5], walk: t < TD ? 0 : 0 });
    const sh = t > TD ? .06 * Math.exp(-(t - TD) * 4) : .01; camAt(1.5, lerp(1.4, 1.1, k), 6.8, -.2, lerp(2.8, 1.0, k), 0, 50, t, sh); }; });
// 24 "It's on one percent." - the screen. 1%. His soul leaves.
shot(53.5, 55.6, () => { const S = suburb(), h = hero(), an = antenna(h), ph = bigPhone(1.0), cp = capsule(), hair = hairOf(h); S.sc.add(h, ph, cp); cp.userData.chute.forEach(c => c.visible = false); cp.position.set(-1.5, 0, .2); tintSkin(h, SK, 0x6a5a5a, .3); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1)); h.position.set(0, 0, 1.2);
  return t => { const T = window.__T; ph.userData.set(PCT(T)); h.setFace(PCT(T) > 1 ? 'happy' : 'dead'); pose(h, { armR: [-1.2, 0, .15], elbowR: -1.0, armL: [-1.2, 0, -.15], elbowL: -1.0, headTilt: -.1 }); const hp = handPos(h, 0).add(handPos(h, 1)).multiplyScalar(.5); ph.position.copy(hp).add(V(0, .16, .05)); ph.rotation.set(-.2, 0, 0); an.userData.tip.material.color.setHex(0x3a2a2a);
    const c = HP(h), k = ss(.2, 1.8, t); camAt(lerp(.05, .4, k), lerp(ph.position.y + .05, c.y, k), lerp(ph.position.z + .55, c.z + 1.4, k), 0, lerp(ph.position.y, c.y - .25, k), c.z, 44, t, .006); }; });
// 25 "FUCKING GENIUS!" - callback: CPR on the phone again, on the lawn next to the space capsule
shot(55.6, 999, () => { const S = suburb(), h = hero(), an = antenna(h), ph = bigPhone(1.15), cp = capsule(), sw = sweat(S.sc, 12), hair = hairOf(h); S.sc.add(h, ph, cp); cp.userData.chute.forEach(c => c.visible = false); cp.position.set(-1.6, 0, -.2); tintSkin(h, SK, 0x6a5a5a, .3); an.scale.y = 1.4; hair.forEach(c => c.scale.set(1, 2.6, 1)); h.position.set(0, 0, .8); ph.position.set(0, .03, 1.42); ph.rotation.x = -Math.PI / 2 + .35;
  return t => { cpr(h, t, 10); h.setFace('scream'); ph.userData.set(1); sweatUp(sw, h, t, 1); an.userData.tip.material.color.setHex(Math.floor(t * 8) % 2 ? 0xff3a3a : 0x3a2a2a); const k = ss(0, 1.4, t); camAt(lerp(.4, 2.2, k), lerp(1.0, 3.4, k), lerp(2.4, 4.8, k), 0, .5, 1.0, 48, t, .03); }; });

// ===================== RENDER =====================
window.__BLEEPS = [];
const built = new Map();
function vignette(k, col = '255,40,40') { if (k <= 0) return; const g = og.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .7); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${.55 * k})`); og.fillStyle = g; og.fillRect(0, 0, W, H); }
function flash(t, t0, d = .25, col = '255,255,255') { const q = t - t0; if (q < 0 || q > d) return; og.fillStyle = `rgba(${col},${.9 * (1 - q / d)})`; og.fillRect(0, 0, W, H); }
function battHud(t) { const p = PCT(t), lo = p <= 1, x = 60, y = 70, k = lo ? 1 + .06 * Math.max(0, Math.sin(t * 9)) : 1 + .08 * Math.max(0, Math.sin(t * 20)) * (p < 1000); og.save(); og.translate(x + 170, y + 60); og.scale(k, k); og.translate(-170, -60);
  og.fillStyle = 'rgba(0,0,0,.55)'; og.beginPath(); og.roundRect(0, 0, 340, 120, 30); og.fill(); og.strokeStyle = '#fff'; og.lineWidth = 8; og.strokeRect(26, 30, 120, 60); og.fillStyle = '#fff'; og.fillRect(146, 46, 12, 28);
  const blink = lo && Math.floor(t * 4) % 2; og.fillStyle = lo ? (blink ? '#ff2a3a' : '#7a1018') : p >= 1000 ? '#ffd23a' : '#5aff7a'; og.fillRect(34, 38, lo ? 10 : 104 * Math.min(1, p / 100), 44);
  og.fillStyle = lo ? '#ff4a5a' : p >= 1000 ? '#ffd23a' : '#5aff7a'; og.font = '900 64px Nunito'; og.textAlign = 'left'; og.fillText(p + '%', 178, 84); og.restore(); }
function ecg(t, t0, t1) { if (t < t0 || t > t1) return; og.save(); og.strokeStyle = '#5aff7a'; og.lineWidth = 9; og.lineJoin = 'round'; og.shadowColor = '#5aff7a'; og.shadowBlur = 18; og.beginPath(); const y0 = 290;
  for (let x = 0; x <= W; x += 6) { const ph = ((x / W) * 2.2 - t * 1.6) % 1, q = ph < 0 ? ph + 1 : ph; let y = y0; if (q > .4 && q < .44) y -= 120 * Math.sin((q - .4) / .04 * Math.PI); else if (q > .44 && q < .47) y += 60 * Math.sin((q - .44) / .03 * Math.PI); x ? og.lineTo(x, y) : og.moveTo(x, y); } og.stroke(); og.restore(); }
function rain(t, k = 1) { if (k <= 0) return; og.save(); og.strokeStyle = 'rgba(200,220,255,.55)'; og.lineWidth = 4; og.beginPath(); for (let i = 0; i < 140 * k; i++) { const x = (hash(i) * W * 1.3 + t * 300) % (W * 1.3) - W * .15, y = (hash(i + 99) * H + t * 2600 * (.8 + hash(i + 5) * .4)) % H; og.moveTo(x, y); og.lineTo(x - 18, y + 70); } og.stroke(); og.restore(); }
function callCard(t, t0, t1) { if (t < t0 || t > t1) return; const k = pop(t - t0), y = 330 + Math.sin(t * 30) * 4; og.save(); og.translate(W / 2, y); og.scale(k, k); og.fillStyle = 'rgba(20,24,34,.94)'; og.beginPath(); og.roundRect(-420, -150, 840, 300, 50); og.fill();
  og.fillStyle = '#9aa0ac'; og.font = '900 40px Nunito'; og.textAlign = 'center'; og.fillText('incoming call...', 0, -80); og.fillStyle = '#fff'; og.font = '900 110px Nunito'; og.fillText('NASA', 0, 30); for (const [x, c, s] of [[-250, '#e8423a', '✕'], [250, '#3ab86a', '✆']]) { og.fillStyle = c; og.beginPath(); og.arc(x, 90, 46 + (x > 0 ? Math.sin(t * 12) * 6 : 0), 0, 7); og.fill(); og.fillStyle = '#fff'; og.font = '900 54px Nunito'; og.fillText(s, x, 108); } og.restore(); }
function renderAt(t) { window.__T = t; let i = SH.findIndex((s, k) => t >= s.a && (k + 1 >= SH.length || t < SH[k + 1].a)); if (i < 0) i = 0; const s = SH[i];
  if (!built.has(i)) { for (const k of [...built.keys()]) if (k < i - 1) built.delete(k); const up = s.build(); built.set(i, { up, sc: window.__sc }); }
  const B = built.get(i); B.up(t - s.a); renderer.render(B.sc, cam); og.filter = 'saturate(1.22) contrast(1.06)'; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none';
  ecg(t, 0, F(4.05)); vignette(t < F(4.05) ? .55 + .25 * Math.sin(t * 9) : 0);
  rain(t, t > F(29.35) && t < F(49.3) && !(t > F(46.6) && t < F(47.95)) ? 1 : 0);
  bang(t, F(5.23), '1%', '#ff3a4a', W / 2, H * .22, -.06);
  bang(t, F(6.32), '3 DAYS', '#ffffff', W / 2, H * .22, .05);
  bang(t, F(10.6), '10 STEPS', '#ffd23a', W / 2, H * .2, -.05);
  bang(t, F(15.79), 'OFF', '#ffffff', W / 2, H * .22, .05);
  flash(t, F(21.64), .2); bang(t, F(21.64), 'SHATTER!', '#bfe8ff', W / 2, H * .22, -.06);
  bang(t, F(23.61), '1%', '#ff3a4a', W / 2, H * .22, -.06);
  bang(t, F(26.82), 'BLACKOUT', '#ffd23a', W / 2, H * .2, .05);
  bang(t, F(28.37), '1%', '#ff3a4a', W / 2, H * .22, -.06);
  flash(t, F(33.85), .35, '220,240,255'); bang(t, F(34.27), 'KRAKOOM!', '#9ae8ff', W / 2, H * .2, -.06);
  bang(t, F(37.17), 'ANTENNA', '#ff6a3a', W / 2, H * .2, .05);
  bang(t, F(40.48), '1000%', '#ffd23a', W / 2, H * .2, -.05);
  vignette(t > F(42.49) && t < F(43.6) ? 1 : 0);
  bang(t, F(45.59), 'LIFTOFF', '#ffffff', W / 2, H * .2, -.05);
  callCard(t, F(48.0), F(49.3));
  bang(t, F(50.07), 'MARS', '#ff8a4a', W / 2, H * .2, .05);
  bang(t, F(54.52), '1%', '#ff3a4a', W / 2, H * .22, -.06);
  bang(t, F(56.49), 'GENIUS', '#ffd23a', W / 2, H * .2, -.05);
  battHud(t); caption(t); }
window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .9); };
window.renderFrame = i => { renderAt(i / FPS); return out.toDataURL('image/jpeg', .92); };
window.frameCount = NF; window.ready = true;
