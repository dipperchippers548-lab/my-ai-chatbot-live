
// ===================== "Why You Can't Burp on a First Date" (Semi-style, captions only) =====================
const CRUSH = { skin: 0xc98a64, hair: 0x2a1a14, top: 0xe84a6a, top2: 0xd83a5a, pants: 0x2a2a44, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0xc98a64, lashes: true };
const WAITER = { skin: 0x8a5a3a, hair: 0x16121a, top: 0xf8f8fa, top2: 0xf8f8fa, pants: 0x16161c, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x16161c, sleeves: true };
const MGR = { skin: 0xf0c8a0, hair: 0x8a8a94, top: 0x1c1c24, top2: 0x1c1c24, pants: 0x1c1c24, shoe: 0x16121a, sole: 0x2a2a2a, sock: 0x1c1c24, kind: 'cardigan' };
const MOMB = { ...MOM };

// ---------- character extras ----------
function longHair(p, col = CRUSH.hair) { const g = new THREE.Group(); g.position.set(0, .5, -.12); p.userData.head.add(g); const b = mesh(new THREE.BoxGeometry(.58, .7, .16), col); b.position.set(0, -.32, -.06); g.add(b); for (const s of [-1, 1]) g.add(at(mesh(new THREE.BoxGeometry(.1, .58, .26), col), s * .27, -.28, .08)); p.userData.hairG = g; return g; }
function bowTie(p, col = 0x16121a) { const g = new THREE.Group(); g.position.set(0, .58, .14); p.userData.torso.add(g); for (const s of [-1, 1]) { const c = mesh(new THREE.ConeGeometry(.045, .08, 4), col); c.rotation.z = s * Math.PI / 2; c.position.x = s * .04; g.add(c); } return g; }
function vestOn(p, col = 0x16161c) { const v = mesh(new THREE.CylinderGeometry(.205, .175, .5, 10), col); v.scale.z = .74; v.position.y = .27; p.userData.torso.add(v); const s = mesh(new THREE.BoxGeometry(.08, .5, .02), WAITER.top); s.position.set(0, .3, .15); p.userData.torso.add(s); return v; }
function mustache(p) { const m = mesh(new THREE.BoxGeometry(.2, .05, .04), 0x6a6a74); m.position.set(0, .17, .29); p.userData.head.add(m); }
function cheeksOn(p) { const cs = [-1, 1].map(s => { const c = mesh(new THREE.SphereGeometry(.1, 10, 8), p.userData.skinCol || SK); c.position.set(s * .19, .17, .17); c.scale.setScalar(.01); p.userData.head.add(c); return c; }); return k => cs.forEach(c => { c.visible = k > .02; c.scale.setScalar(.01 + k); }); }
function bellyOn(p) { const b = mesh(new THREE.SphereGeometry(.21, 14, 10), HERO.top); b.position.set(0, .3, .04); p.userData.torso.add(b); const s = mesh(new THREE.SphereGeometry(.2, 14, 10), SK); s.position.set(0, .08, .04); p.userData.torso.add(s);
  return k => { b.visible = k > .02; b.scale.set(1 + k * .9, 1 + k * .6, .75 + k * 1.5); b.position.z = .04 + k * .2; s.visible = k > .55; const q = Math.max(0, k - .55) / .45; s.scale.set(1 + k * .85, .5 + q * .6, .75 + k * 1.4); s.position.set(0, .08 - q * .02, .04 + k * .19); }; }
function sodaB(full = 1) { const g = new THREE.Group(); const gl = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .26, 12), new THREE.MeshStandardMaterial({ color: 0xc8e8d8, transparent: true, opacity: .45, roughness: .1 })); gl.position.y = .13; g.add(gl);
  const liq = mesh(new THREE.CylinderGeometry(.058, .058, .24, 12), 0x5a2210); liq.position.y = .12; g.add(liq); const lb = scrCard(.21, .08, (c, w, h) => { c.fillStyle = '#e8323a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = `900 ${h * .72}px Nunito`; c.textAlign = 'center'; c.fillText('SODA', w / 2, h * .78); }, 128);
  const band = mesh(new THREE.CylinderGeometry(.067, .067, .08, 12), 0xe8323a); band.position.y = .13; g.add(band); lb.position.set(0, .13, .068); g.add(lb); g.add(at(mesh(new THREE.CylinderGeometry(.025, .065, .1, 12), 0xc8e8d8), 0, .31, 0)); g.add(at(mesh(new THREE.CylinderGeometry(.028, .028, .03, 10), 0xe8323a), 0, .37, 0));
  g.userData.fill = k => { liq.visible = k > .02; liq.scale.y = Math.max(.02, k); liq.position.y = .01 + .12 * Math.max(.02, k); }; g.userData.fill(full); return g; }
function inHand(p, obj, i = 1, off = [0, -.32, .04]) { p.userData.arms[i].userData.elbow.add(obj); obj.position.set(...off); return obj; }
function seatP(p, x, z, ry, y = .05) { p.position.set(x, y, z); p.rotation.y = ry; p.userData.seatY = y; return p; }
function sitNow(p) { sitP(p); p.position.y = p.userData.seatY ?? .05; }
function lookP(p, tg, amt = 1) { p.updateMatrixWorld(true); const w = p.getWorldPosition(V()); let yaw = Math.atan2(tg.x - w.x, tg.z - w.z) - p.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); p.userData.head.rotation.y = clamp(yaw * .65 * amt, -1.1, 1.1); p.userData.torso.rotation.y += clamp(yaw * .35 * amt, -.6, .6); }
function faceCam(p, { d = 1.05, side = .2, up = -.02, fov = 40, t = 0, shake = .003, down = .04, yaw = 0 } = {}) { const c = HP(p), ry = p.rotation.y + yaw, f = V(Math.sin(ry), 0, Math.cos(ry)), r = V(Math.cos(ry), 0, -Math.sin(ry)); const P = c.clone().addScaledVector(f, d).addScaledVector(r, side); camAt(P.x, P.y + up, P.z, c.x, c.y - down, c.z, fov, t, shake); }
function eatArm(p, t, i = 0, on = true) { const q = on ? Math.abs(Math.sin(t * 3.2 + i * 1.7)) : .3; return { armR: [-.5 - q * .5, 0, -.1], elbowR: -1.5 - q * .4, armL: [-.4, 0, .15], elbowL: -1.2 }; }
function babyP(o) { const p = person(o); p.scale.setScalar(.5); p.userData.head.scale.multiplyScalar(1.55); return p; }

// ---------- props ----------
function dineTable(x, z, num = 0, sc) { const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g); const cloth = mesh(new THREE.CylinderGeometry(.6, .66, .52, 20), 0xf8f6f0); cloth.position.y = .51; g.add(cloth);
  const top = mesh(new THREE.CylinderGeometry(.6, .6, .03, 20), 0xffffff); top.position.y = .785; g.add(top); const cnd = mesh(new THREE.CylinderGeometry(.022, .022, .16, 8), 0xf4ead0); cnd.position.set(.4, .88, 0); g.add(cnd); const fl = flame(.5); fl.position.set(.4, .96, 0); g.add(fl); g.userData.flame = fl; g.userData.cnd = cnd;
  for (const s of [-1, 1]) { const pl = mesh(new THREE.CylinderGeometry(.14, .11, .02, 16), 0xffffff); pl.position.set(0, .81, s * .34); g.add(pl); const fd = mesh(new THREE.IcosahedronGeometry(.06, 1), [0xd88a3a, 0x6ab84a][(s + 1) / 2]); fd.scale.y = .6; fd.position.set(0, .84, s * .34); g.add(fd);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(.035, .03, .12, 10), new THREE.MeshStandardMaterial({ color: 0xd8f0ff, transparent: true, opacity: .5 })); gl.position.set(s * .2, .86, s * .22); g.add(gl); }
  if (num) { const tc = scrCard(.16, .14, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#16121a'; c.font = `900 ${h * .8}px Nunito`; c.textAlign = 'center'; c.fillText(String(num), w / 2, h * .82); }, 96); tc.position.set(.28, .87, 0); tc.rotation.y = Math.PI / 2; g.add(tc); const tc2 = tc.clone(); tc2.rotation.y = -Math.PI / 2; tc2.position.x = .279; g.add(tc2); g.userData.card = tc; }
  return g; }
function dineChair(sc, x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sc.add(g); g.add(at(mesh(new THREE.BoxGeometry(.44, .05, .42), 0x6a3a20), 0, .45, 0)); g.add(at(mesh(new THREE.BoxGeometry(.44, .55, .05), 0x6a3a20), 0, .74, -.2)); for (const [a, b] of [[-.19, -.18], [.19, -.18], [-.19, .18], [.19, .18]]) g.add(at(mesh(new THREE.BoxGeometry(.04, .45, .04), 0x5a3018), a, .22, b)); return g; }
function chandelier() { const g = new THREE.Group(); g.add(at(mesh(new THREE.CylinderGeometry(.015, .015, 1.4, 6), 0xc8a050), 0, .75, 0)); const r = mesh(new THREE.TorusGeometry(.42, .035, 8, 24), 0xd8b050); r.rotation.x = Math.PI / 2; g.add(r);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(at(mesh(new THREE.CylinderGeometry(.02, .02, .1, 6), 0xf4ead0), Math.cos(a) * .42, .07, Math.sin(a) * .42)); const b = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), basic(0xfff0b0)); b.position.set(Math.cos(a) * .42, .15, Math.sin(a) * .42); g.add(b); const cr = mesh(new THREE.OctahedronGeometry(.04, 0), 0xd8f0ff); cr.scale.y = 2; cr.position.set(Math.cos(a + .4) * .36, -.1, Math.sin(a + .4) * .36); g.add(cr); }
  g.add(at(mesh(new THREE.SphereGeometry(.12, 10, 8), 0xd8b050), 0, 0, 0)); return g; }
function highChair(sc, x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; sc.add(g); for (const [a, b] of [[-.18, -.16], [.18, -.16], [-.18, .16], [.18, .16]]) g.add(at(mesh(new THREE.CylinderGeometry(.02, .02, .76, 6), 0xf4f4f4), a, .38, b)); g.add(at(mesh(new THREE.BoxGeometry(.36, .05, .32), 0xf2b630), 0, .77, 0)); g.add(at(mesh(new THREE.BoxGeometry(.36, .4, .04), 0xf2b630), 0, .98, -.16)); g.add(at(mesh(new THREE.BoxGeometry(.4, .03, .2), 0xf4f4f4), 0, 1.0, .22)); return g; }
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
function weekCal() { return scrCard(1.7, 1.05, (g, w, h, mode = 0) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8423a'; g.fillRect(0, 0, w, h * .24); g.fillStyle = '#fff'; g.font = `900 ${h * .15}px Nunito`; g.textAlign = 'center'; g.fillText('THIS WEEK', w / 2, h * .175);
  const bw = w / 7; DAYS.forEach((d, i) => { const x = i * bw; g.strokeStyle = '#c8ccd8'; g.lineWidth = 3; g.strokeRect(x + 3, h * .27, bw - 6, h * .68); g.fillStyle = '#16121a'; g.font = `900 ${h * .075}px Nunito`; g.fillText(d, x + bw / 2, h * .37); });
  g.strokeStyle = '#16121a'; g.lineWidth = 7; g.beginPath(); g.moveTo(10, h * .48); g.lineTo(bw - 10, h * .85); g.moveTo(bw - 10, h * .48); g.lineTo(10, h * .85); g.stroke();
  const hx = 4 * bw + bw / 2, hy = h * .62, s = mode ? 1.25 : 1; g.fillStyle = '#e8427a'; g.save(); g.translate(hx, hy); g.scale(s, s); g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-40, -8, -18, -34, 0, -14); g.bezierCurveTo(18, -34, 40, -8, 0, 22); g.fill(); g.restore();
  g.fillStyle = '#e8427a'; g.font = `900 ${h * .085}px Nunito`; g.fillText('DATE', hx, h * .82); g.fillText('#2', hx, h * .91);
  if (mode === 2) { g.strokeStyle = '#3a8ad8'; g.lineWidth = 8; g.beginPath(); g.moveTo(bw * .9, h * .2 + h * .02); g.quadraticCurveTo(w * .4, h * .02, hx - 10, h * .22); g.stroke(); } }, 512); }
function dayCard(day) { return scrCard(1.0, .42, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8423a'; g.textAlign = 'center'; let f = h * .55; g.font = `900 ${f}px Nunito`; const m = g.measureText(day).width; if (m > w * .88) { f *= w * .88 / m; g.font = `900 ${f}px Nunito`; } g.fillText(day, w / 2, h / 2 + f * .36); }, 384); }

// ---------- sets ----------
const NIGHT_T = ctex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a1a4a'); gr.addColorStop(.7, '#6a4a8a'); gr.addColorStop(1, '#e8806a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const bx = i * 58 - 10, bh = 60 + hash(i) * 90; g.fillStyle = ['#2a2a44', '#33334f', '#26263c'][i % 3]; g.fillRect(bx, h - bh, 54, bh); g.fillStyle = '#f2d27a'; for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if (hash(i * 31 + r * 7 + c) > .45 && h - bh + 10 + r * 22 < h - 10) g.fillRect(bx + 8 + c * 16, h - bh + 10 + r * 22, 8, 10); } });
function restaurant({ boarded = false } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sc.background = new THREE.Color(0x2a1418); lights(sc, { sky: 0xfff0e0, ground: 0x6a3a2a, hemi: 1.25, key: 0xffe0b8, keyI: 2.2, pos: [2, 6, 5], fill: 0xffc89a, fillI: .6, size: 9 });
  const ft = ctex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#7a4426' : '#6e3c20'; g.fillRect(0, i * 64, w, 64); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, i * 64, w, 3); g.fillRect((i * 173) % w, i * 64, 3, 64); } }); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(4, 4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshLambertMaterial({ map: ft })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; sc.add(fl);
  const WALL = 0x8a2a3a, WZ = -4;
  for (const [x, w] of [[-4.45, 2.1], [-1.3, 1.0], [1.3, 1.0], [4.45, 2.1]]) sc.add(at(mesh(new THREE.BoxGeometry(w, 4.2, .2), WALL), x, 2.1, WZ));
  sc.add(at(mesh(new THREE.BoxGeometry(11, .8, .2), WALL), 0, .4, WZ)); sc.add(at(mesh(new THREE.BoxGeometry(11, 1.4, .2), WALL), 0, 3.5, WZ));
  for (const s of [-1, 1]) sc.add(at(mesh(new THREE.BoxGeometry(.2, 4.2, 14), WALL), s * 5.4, 2.1, 2.5)); sc.add(at(mesh(new THREE.BoxGeometry(11, .9, .24), 0x4a2418), 0, .45, WZ + .05));
  for (const s of [-1, 1]) sc.add(at(mesh(new THREE.BoxGeometry(.24, .9, 14), 0x4a2418), s * 5.3, .45, 2.5));
  const out_ = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshBasicMaterial({ map: NIGHT_T })); out_.position.set(0, 4, -12); sc.add(out_);
  const panes = [], boards = []; for (const x of [-2.6, 0, 2.6]) { const pn = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.9), new THREE.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: .28, roughness: .05 })); pn.position.set(x, 1.75, WZ); sc.add(pn); panes.push(pn);
    sc.add(at(mesh(new THREE.BoxGeometry(.06, 1.9, .24), 0xe8d8b8), x, 1.75, WZ)); sc.add(at(mesh(new THREE.BoxGeometry(1.6, .06, .24), 0xe8d8b8), x, 1.75, WZ));
    if (boarded) for (let k = 0; k < 3; k++) { const b = mesh(new THREE.BoxGeometry(1.9, .22, .05), 0xc8a070); b.position.set(x, 1.1 + k * .6, WZ + .14); b.rotation.z = (k - 1) * .25 + hash(x + k) * .1; sc.add(b); boards.push(b); } }
  const sgn = sign3(2.6, .5, '#2a0e14', '#f2c86a', ['CHEZ FANCY'], 512); sgn.position.set(0, 3.3, WZ + .11); sc.add(sgn);
  for (const x of [-3.9, 3.9]) { const fr = mesh(new THREE.BoxGeometry(.9, .7, .05), 0xd8b050); fr.position.set(x, 2.3, WZ + .12); sc.add(fr); const pc = new THREE.Mesh(new THREE.PlaneGeometry(.78, .58), basic(x < 0 ? 0x3a6a8a : 0xd88a3a)); pc.position.set(x, 2.3, WZ + .15); sc.add(pc); }
  const tabs = {}, spots = { hero: [0, 0], t2: [-2.4, -2.0], t6: [2.4, -2.0], t3: [-2.6, 1.5], t4: [2.6, 1.5], t7: [-1.3, 3.2], t8: [1.4, 3.3] };
  for (const [k, [x, z]] of Object.entries(spots)) tabs[k] = dineTable(x, z, k === 't6' ? 6 : 0, sc);
  dineChair(sc, 0, .62, Math.PI); dineChair(sc, 0, -.62, 0);
  const diners = []; let n = 0; for (const k of ['t2', 't6', 't3', 't4', 't7', 't8']) { const [x, z] = spots[k]; for (const s of [-1, 1]) { if (k === 't3' && s === 1) continue; dineChair(sc, x + s * .62, z, -s * Math.PI / 2); const p = adult(person(guy(n + 1)), 1); seatP(p, x + s * .62, z, -s * Math.PI / 2); sc.add(p); diners.push(p); n++; } }
  const ch = chandelier(); ch.position.set(spots.t6[0], 3.05, spots.t6[1]); sc.add(ch); const ch2 = chandelier(); ch2.position.set(-2.4, 3.05, -2.0); sc.add(ch2); const ch3 = chandelier(); ch3.position.set(0, 3.1, .8); sc.add(ch3);
  return { sc, panes, tabs, diners, ch, spots, boards, sgn }; }
function addCouple(S, { belly = 0, candle = false } = {}) { if (!candle && S.tabs && S.tabs.hero) { S.tabs.hero.userData.flame.visible = false; S.tabs.hero.userData.cnd.visible = false; } const h = person(HERO), c = person(CRUSH); longHair(c); S.sc.add(h, c); seatP(h, 0, .62, Math.PI); seatP(c, 0, -.62, 0); const B = bellyOn(h), K = cheeksOn(h); B(belly); return { h, c, B, K }; }
function facade({ boarded = false } = {}) { const sc = new THREE.Scene(); window.__sc = sc; sky3(sc, '#1a1a4a', '#e8806a'); lights(sc, { sky: 0xb8c8ff, ground: 0x4a4a5a, hemi: 1.1, key: 0xffd8b0, keyI: 1.6, pos: [3, 8, 9], size: 14 });
  sc.add(at(mesh(new THREE.BoxGeometry(60, .2, 30), 0x3a3a44), 0, -.1, 0)); sc.add(at(mesh(new THREE.BoxGeometry(60, .06, 3.2), 0x9a9aa4), 0, .03, 1.1)); sc.add(at(mesh(new THREE.BoxGeometry(60, .08, .2), 0xb8b8c0), 0, .04, 2.7));
  const bd = mesh(new THREE.BoxGeometry(10, 5.2, 5), 0x8a2a3a); bd.position.set(0, 2.6, -3); sc.add(bd); sc.add(at(mesh(new THREE.BoxGeometry(10.4, .3, 5.4), 0x4a1a22), 0, 5.3, -3));
  for (const [x, c] of [[-10.5, 0x5a6a8a], [10.5, 0x6a5a4a]]) { sc.add(at(mesh(new THREE.BoxGeometry(10.6, 7, 5), c), x, 3.5, -3.2)); for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.1), basic(hash(x + r * 3 + i) > .4 ? 0xf2d27a : 0x2a2a3a)); w.position.set(x - 3 + i * 3, 2 + r * 2.6, -.69); sc.add(w); } }
  const wins = [], holes = []; for (const x of [-3.2, -.6]) { const hl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.9), basic(0xf2b46a)); hl.position.set(x, 1.9, -.49); sc.add(hl); holes.push(hl); const w = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.9), new THREE.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: .45, roughness: .05, metalness: .2 })); w.position.set(x, 1.9, -.47); sc.add(w); wins.push(w);
    sc.add(at(mesh(new THREE.BoxGeometry(2.4, .12, .2), 0xe8d8b8), x, .9, -.45)); if (boarded) for (let k = 0; k < 3; k++) { const b = mesh(new THREE.BoxGeometry(2.5, .26, .06), 0xc8a070); b.position.set(x, 1.3 + k * .6, -.4); b.rotation.z = (k - 1) * .22; sc.add(b); } }
  sc.add(at(mesh(new THREE.BoxGeometry(1.2, 2.3, .08), 0x4a2418), 2.6, 1.15, -.46)); const aw = mesh(new THREE.BoxGeometry(1.8, .1, 1.0), 0xe8423a); aw.position.set(2.6, 2.6, 0); aw.rotation.x = .25; sc.add(aw);
  const sgn = sign3(5.2, .9, '#2a0e14', '#f2c86a', ['CHEZ FANCY'], 640); sgn.position.set(0, 3.8, -.46); sc.add(sgn);
  if (boarded) { const bs = sign3(.9, 1.1, '#fffef4', '#e8423a', [['NOW', .2], ['OPEN', .24], ['AGAIN', .22]], 256); bs.position.set(1.4, .7, 1.2); bs.rotation.x = -.15; sc.add(bs); }
  for (const x of [-5.5, 5.5]) { sc.add(at(mesh(new THREE.CylinderGeometry(.06, .08, 3.4, 8), 0x2a2a34), x, 1.7, 2.4)); const l = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), basic(0xfff0b0)); l.position.set(x, 3.45, 2.4); sc.add(l); }
  return { sc, wins, holes }; }
function ruins() { const sc = new THREE.Scene(); window.__sc = sc; sky3(sc, '#141436', '#d8705a'); lights(sc, { sky: 0xb8c8ff, ground: 0x4a4a5a, hemi: 1.15, key: 0xffd8b0, keyI: 1.8, pos: [3, 9, 6], size: 14 });
  sc.add(at(mesh(new THREE.BoxGeometry(80, .2, 80), 0x3a3a44), 0, -.1, 0)); const slab = mesh(new THREE.BoxGeometry(10, .1, 8), 0x8a8a90); slab.position.set(0, .05, 0); sc.add(slab);
  const scorch = new THREE.Mesh(new THREE.CircleGeometry(3.2, 32), basic(0x2a2a2e, { transparent: true, opacity: .7 })); scorch.rotation.x = -Math.PI / 2; scorch.position.y = .11; sc.add(scorch);
  for (const [x, c] of [[-11, 0x5a6a8a], [11, 0x6a5a4a], [0, 0x4a5a6a]]) { const z = x === 0 ? -12 : -2; sc.add(at(mesh(new THREE.BoxGeometry(x === 0 ? 14 : 10, 7, 5), c), x, 3.5, z)); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), basic(hash(x + r * 5 + i) > .35 ? 0xf2d27a : 0x2a2a3a)); w.position.set(x - 4 + i * 2.6, 2 + r * 2.6, z + 2.51); if (x === 0) sc.add(w); else { w.position.set(x + (x < 0 ? 5.01 : -5.01), 2 + r * 2.6, z - 1.5 + i * 1.2); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; sc.add(w); } } }
  for (let i = 0; i < 40; i++) { const a = hash(i) * 6.28, r = 2.6 + hash(i + 5) * 4; const d = mesh(new THREE.BoxGeometry(.2 + hash(i + 2) * .5, .08 + hash(i + 3) * .2, .2 + hash(i + 4) * .4), [0x8a2a3a, 0x6e3c20, 0xf8f6f0, 0xe8d8b8, 0x4a2418][i % 5]); d.position.set(Math.cos(a) * r, .14, Math.sin(a) * r * .8); d.rotation.set(hash(i + 6), hash(i + 7) * 3, hash(i + 8)); sc.add(d); }
  const sgn = sign3(2.6, .5, '#2a0e14', '#f2c86a', ['CHEZ FANCY'], 512); sgn.position.set(2.6, .2, 2.4); sgn.rotation.set(-1.25, 0, .35); sc.add(sgn);
  const tb = dineTable(0, 0, 0, sc); tb.userData.flame.visible = false; dineChair(sc, 0, .62, Math.PI); dineChair(sc, 0, -.62, 0); return { sc, tb }; }
function kitchen(day, cx = 0) { const sc = roomLP(0xf4e0b0, 0xc8a07a, 0xf4e0b0); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0xeed6a0), -3.4, 2, 0));
  const tb = new THREE.Group(); tb.position.set(0, 0, -.8); sc.add(tb); tb.add(at(mesh(new THREE.BoxGeometry(1.6, .06, .9), 0xb87a4a), 0, .76, 0)); for (const [a, b] of [[-.7, -.38], [.7, -.38], [-.7, .38], [.7, .38]]) tb.add(at(mesh(new THREE.BoxGeometry(.06, .76, .06), 0x8a5a34), a, .38, b));
  const fr = mesh(new THREE.BoxGeometry(.9, 2.1, .7), 0xf4f4f8); fr.position.set(2.4, 1.05, -2.1); sc.add(fr); sc.add(at(mesh(new THREE.BoxGeometry(.04, .5, .04), 0x9aa0ac), 2.05, 1.4, -1.74));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .9), basic(0x9ad8ff)); win.position.set(-1.6, 2.1, -2.48); sc.add(win); sc.add(at(mesh(new THREE.BoxGeometry(1.25, 1.05, .04), 0xf4f0e8), -1.6, 2.1, -2.5));
  const dc = day ? dayCard(day) : null; if (dc) { dc.position.set(cx, 2.4, -2.48); sc.add(dc); }
  return { sc, tb, dc }; }
function heroRoom() { const sc = roomLP(0xa8c8e8, 0x8a6a4a, 0xa8c8e8); sc.add(at(mesh(new THREE.BoxGeometry(.2, 4, 14), 0x98b8d8), -3.4, 2, 0)); const bed = new THREE.Group(); bed.position.set(-2.0, 0, -1.3); sc.add(bed); bed.add(at(mesh(new THREE.BoxGeometry(1.2, .45, 2.0), 0x3a6ad8), 0, .22, 0)); bed.add(at(mesh(new THREE.BoxGeometry(1.2, .12, .4), 0xf4f4f4), 0, .5, -.75));
  const cal = weekCal(); cal.position.set(.9, 2.0, -2.48); sc.add(cal); const plan = sign3(.8, 1.0, '#fffef4', '#16121a', [['THE PLAN', .15], ['NO', .15], ['BURPS', .15], ['TILL', .13], ['DATE #2', .15]], 256); plan.position.set(-.6, 2.0, -2.48); sc.add(plan);
  for (let i = 0; i < 3; i++) sc.add(at(mesh(new THREE.BoxGeometry(.05, .05, .05), 0xe8423a), -.6 + (i - 1) * .3, 2.52, -2.46)); return { sc, cal, plan }; }

// ===================== SHOTS (voice clock) =====================
// 0 "You're on a first date with your crush," - candlelit two-shot, waiter crossing, diners eating
shot(0, 1.84, () => { const S = restaurant(), C = addCouple(S, { candle: true }), sd = sodaB(.8), w = adult(person(WAITER)); vestOn(w); bowTie(w); S.sc.add(w); inHand(C.h, sd, 1);
  const tray = mesh(new THREE.CylinderGeometry(.28, .28, .02, 16), 0xc8c8d0); w.add(tray); tray.position.set(.32, 1.62, .1);
  return t => { C.c.setFace('happy'); pose(C.c, { armL: [-.5, 0, .15], elbowL: -1.2, armR: [-.5, 0, -.15], elbowR: -1.2 }); sitNow(C.c); C.h.setFace('calm'); const k = ss(.2, .9, t); pose(C.h, { armR: [-.5 - k * .9, 0, -.1], elbowR: -1.4 - k * .7, armL: [-.4, 0, .15], elbowL: -1.2 }); sitNow(C.h);
    S.diners.forEach((p, i) => { pose(p, eatArm(p, t, i)); p.setFace(i % 2 ? 'happy' : 'calm'); sitNow(p); }); w.position.set(lerp(-3.6, -.6, t / 1.3), 0, -1.5); w.rotation.y = Math.PI / 2; w.setFace('calm'); pose(w, { walk: t * 11, armR: [-2.9, 0, .3], elbowR: -.3 });
    camAt(lerp(4.1, 3.7, t / 1.3), 1.3, .1, 0, 1.08, 0, 50, t, .004); }; });
// 1 "...and you burp so fucking loud" - close on him: puff, then BURP, candle blows out, napkin flies
shot(1.84, 3.6, () => { const S = restaurant(), C = addCouple(S, { candle: true }), rg = ring3(S.sc), rg2 = ring3(S.sc), nap = parts(S.sc, 6, i => mesh(new THREE.BoxGeometry(.14, .01, .14), 0xf8f8fa)); const T0 = L(2.3, 1.84);
  return t => { const b = t > T0, q = t - T0; C.h.setFace(b ? (q < .45 ? 'scream' : 'shock') : 'puff'); C.K(b ? 0 : ss(0, T0, t) * .9); pose(C.h, { lean: b && q < .45 ? -.22 : 0, headTilt: 0, armL: [-.4, 0, .15], elbowL: -1.2, armR: [-.4, 0, -.15], elbowR: -1.2, snap: b && q < .05 }); sitNow(C.h); if (b && q < .45) C.h.userData.head.rotation.x = -.35;
    C.c.setFace(b ? 'shock' : 'happy'); pose(C.c, { lean: b ? -.15 : 0, armL: [-.5, 0, .15], elbowL: -1.2, armR: [-.5, 0, -.15], elbowR: -1.2, snap: b && q < .05 }); sitNow(C.c); if (C.c.userData.hairG) C.c.userData.hairG.rotation.x = b ? -.5 * Math.exp(-q * 2) : 0;
    S.tabs.hero.userData.flame.visible = !b; const m = HP(C.h).add(V(0, -.08, -.1)); ringUpd(rg, T0, t, m, 1.6, m.clone().add(V(0, 0, -1))); ringUpd(rg2, T0 + .12, t, m, 2.4, m.clone().add(V(0, 0, -1))); burstUpd(nap, T0, t, V(0, .82, .2), V(2, 2.5, 2), 3, 3);
    faceCam(C.h, { d: 1.15, side: -.25, fov: 42, t, shake: b ? .04 * Math.exp(-q * 4) + .003 : .003 }); }; });
// 2 "...the whole restaurant goes quiet." - every diner turned, frozen, staring at him
shot(3.6, 5.3, () => { const S = restaurant(), C = addCouple(S);
  return t => { const hp = HP(C.h); C.h.setFace('worried'); pose(C.h, { armL: [-.4, 0, .15], elbowL: -1.2, armR: [-.4, 0, -.15], elbowR: -1.2 }); sitNow(C.h); C.c.setFace('shock'); pose(C.c, {}); sitNow(C.c);
    S.diners.forEach((p, i) => { pose(p, { armR: [-1.0, 0, -.1], elbowR: -1.7, armL: [-.4, 0, .15], elbowL: -1.2, snap: true }); sitNow(p); p.setFace('shock'); lookP(p, hp); });
    camAt(.75, 1.32, -1.9, 0, 1.15, 1.4, 50, t, .003); }; });
// 3 "A waiter drops a tray." - plates hit the floor and shatter
shot(5.3, 7.1, () => { const S = restaurant(), w = adult(person(WAITER)); vestOn(w); bowTie(w); S.sc.add(w); w.position.set(-1.2, 0, -1.0); w.rotation.y = .5; const T0 = L(6.25, 5.3), TH = L(6.55, 5.3);
  const tray = new THREE.Group(); S.sc.add(tray); tray.add(mesh(new THREE.CylinderGeometry(.3, .3, .02, 16), 0xc8c8d0)); const pls = [0, 1, 2].map(i => { const p = new THREE.Group(); p.add(mesh(new THREE.CylinderGeometry(.12, .1, .02, 14), 0xffffff)); p.add(at(mesh(new THREE.IcosahedronGeometry(.06, 1), [0xd88a3a, 0x6ab84a, 0xe8423a][i]), 0, .03, 0)); S.sc.add(p); return p; });
  const sh = parts(S.sc, 36, i => mesh(new THREE.TetrahedronGeometry(.03 + hash(i) * .04, 0), i % 3 ? 0xffffff : 0xd88a3a)); const base = V(-1.0, 1.62, -.75);
  return t => { const d = Math.max(0, t - T0); w.setFace(d > 0 ? 'shock' : 'calm'); pose(w, d > 0 ? { armR: [-2.4, 0, .5], elbowR: -.4, armL: [-1.6, 0, -.4], elbowL: -.6, lean: -.1 } : { armR: [-2.9, 0, .3], elbowR: -.3 });
    const y = base.y - 4.9 * d * d; tray.position.set(base.x + d * .5, Math.max(.02, y), base.z + d * .3); tray.rotation.set(d * 3, 0, d * 2);
    pls.forEach((p, i) => { const yy = base.y + .04 - 4.9 * (d * 1.1) ** 2 + d * (i - 1) * .6; p.position.set(base.x + (i - 1) * .16 + d * (i - 1) * .7, yy, base.z + d * .5); p.rotation.set(d * (4 + i), 0, d * (3 - i)); p.visible = yy > .03; });
    burstUpd(sh, TH, t, i => V(base.x + ((i % 3) - 1) * .4, .05, base.z + .4), V(2.5, 2.2, 2.5), 6, 2);
    const c = HP(w); camAt(c.x + .9, 1.25, c.z + 2.4, c.x + .2, .95, c.z, 52, t, t > TH ? .03 * Math.exp(-(t - TH) * 4) + .003 : .003); }; });
// 4 "A baby starts crying." - high chair, tears flying
shot(7.1, 8.5, () => { const S = restaurant(); highChair(S.sc, -1.9, 1.5, Math.PI / 2); const b = babyP({ ...guy(3), hair: 0x6a4a2a, top: 0xf8c8e8, top2: 0xf8c8e8, pants: 0xf8c8e8 }); S.sc.add(b); b.position.set(-1.9, .57, 1.5); b.rotation.y = Math.PI / 2;
  const tears = [...Array(16)].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 6), basic(0x6ac8ff)); S.sc.add(m); return m; });
  return t => { b.setFace('scream'); pose(b, { armL: [-2.6, 0, .6], armR: [-2.6, 0, -.6], elbowL: -.4, elbowR: -.4 }); sitP(b); b.userData.body.position.y += Math.abs(Math.sin(t * 14)) * .05; b.userData.head.rotation.z = Math.sin(t * 9) * .12;
    const e = HP(b); tears.forEach((m, i) => { const q = (t * 2.2 + i / 8) % 1, s = i % 2 ? 1 : -1; m.position.set(e.x + q * .1, e.y + .02 + q * .25 - q * q * .7, e.z + s * (.06 + q * .45)); });
    camAt(e.x + 1.4, e.y - .05, e.z - .15, e.x, e.y - .12, e.z, 42, t, .006); }; });
// 5 "Your crush just stares at you." - deadpan stare, slow push
shot(8.5, 10.5, () => { const S = restaurant(), C = addCouple(S), fk = mesh(new THREE.BoxGeometry(.015, .18, .01), 0xc8c8d0); inHand(C.c, fk, 1, [0, -.36, .05]);
  return t => { C.c.setFace('stare'); pose(C.c, { armR: [-1.0, 0, -.1], elbowR: -1.6, armL: [-.4, 0, .15], elbowL: -1.2 }); sitNow(C.c); C.c.userData.head.rotation.y = 0; C.h.setFace('worried'); pose(C.h, {}); sitNow(C.h);
    faceCam(C.c, { d: lerp(1.25, .95, t / 1.4), side: .18, fov: 42, t }); }; });
// 6 "So you, being a funkin' genius," - smug, soda bottle comes up into frame
shot(10.5, 12.8, () => { const S = restaurant(), C = addCouple(S), sd = sodaB(1); inHand(C.h, sd, 1);
  return t => { const k = ss(.6, 1.2, t); C.h.setFace('smug'); pose(C.h, { armR: [-.5 - k * .9, 0, -.15], elbowR: -1.3 - k * .5, armL: [-.4, 0, .15], elbowL: -1.2 }); sitNow(C.h); C.c.setFace('stare'); pose(C.c, {}); sitNow(C.c);
    faceCam(C.h, { d: 1.05, side: -.15, fov: 40, t }); }; });
// 7 "...chug a whole soda" - head back, bottle upside down, level dropping
shot(12.8, 14.0, () => { const S = restaurant(), C = addCouple(S), sd = sodaB(1); inHand(C.h, sd, 1, [0, -.34, .02]);
  return t => { C.h.setFace('puff'); pose(C.h, { armR: [-2.5, 0, .2], elbowR: -1.3, armL: [-.4, 0, .15], elbowL: -1.2, lean: -.2 }); sitNow(C.h); C.h.userData.head.rotation.x = -.55; sd.rotation.x = Math.PI * .85; sd.userData.fill(1 - ss(0, .8, t)); C.K(ss(.2, .8, t) * .4);
    C.c.setFace('stare'); pose(C.c, {}); sitNow(C.c); const c = HP(C.h); camAt(c.x + 1.5, c.y - .05, c.z + .1, c.x, c.y - .05, c.z, 44, t, .004); }; });
// 8 "...so you can do it again and make it look like a talent." - stands up, arms out, cheeks filling
shot(14.0, 16.8, () => { const S = restaurant(), C = addCouple(S); C.h.position.set(0, 0, 1.05); C.h.rotation.y = 0;
  return t => { const k = ss(.1, .5, t), p = ss(1.0, 1.9, t); C.h.setFace(p > .2 ? 'puff' : 'smug'); pose(C.h, { armL: [-.3, 0, lerp(.12, 1.2, k)], armR: [-.3, 0, lerp(-.12, -1.2, k)], elbowL: -.2, elbowR: -.2 }); C.K(p * .9); C.B(p * .15);
    C.c.setFace('stare'); pose(C.c, {}); sitNow(C.c); S.diners.forEach((d, i) => { pose(d, { armL: [-.4, 0, .15], elbowL: -1.2, armR: [-.4, 0, -.15], elbowR: -1.2 }); sitNow(d); d.setFace('stare'); lookP(d, HP(C.h)); });
    camAt(0, 1.4, lerp(3.3, 3.0, t / 1.9), 0, 1.3, -.5, 52, t, .004); }; });
// 9 "BURP!" - the shockwave: diners blown back, every window behind him blows out
shot(16.8, 18.0, () => { const S = restaurant(), C = addCouple(S), rg = [0, 1, 2].map(() => ring3(S.sc)), bl = blast(S.sc, 26, 0xeaf4d8), gs = shards3(S.sc, 90); C.h.position.set(0, 0, 1.05); C.h.rotation.y = 0; const T0 = L(16.93, 16.8), TG = L(17.75, 16.8);
  return t => { const b = t > T0, q = Math.max(0, t - T0); C.h.setFace(b ? 'scream' : 'puff'); C.K(b ? 0 : .9); C.B(.15); pose(C.h, { armL: [-.3, 0, 1.2], armR: [-.3, 0, -1.2], elbowL: -.2, elbowR: -.2, lean: b ? -.3 : 0, snap: true }); if (b) C.h.userData.head.rotation.x = -.4;
    C.c.setFace(b ? 'shock' : 'stare'); pose(C.c, { lean: b ? -.35 : 0, armL: [-2.4, 0, .5], armR: [-2.4, 0, -.5], snap: true }); sitNow(C.c); if (C.c.userData.hairG) C.c.userData.hairG.rotation.x = b ? -.9 : 0;
    S.diners.forEach((d, i) => { pose(d, b ? { lean: -.35, armL: [-2.6, 0, .6], armR: [-2.6, 0, -.6], snap: true } : {}); sitNow(d); d.setFace(b ? 'shock' : 'stare'); lookP(d, HP(C.h)); });
    const m = HP(C.h); rg.forEach((r, i) => ringUpd(r, T0 + i * .12, t, m, 4 + i * 2, m.clone().add(V(0, 0, 1))));
    S.panes.forEach(p => p.visible = t < TG); burstUpd(gs, TG, t, i => V((i % 3 - 1) * 2.6 + (hash(i) - .5) * 1.5, 1 + hash(i + 1) * 1.6, -3.9), V(3, 2.5, 5), 6, 3); gs.forEach(g => { if (g.visible) g.position.z = Math.min(g.position.z, -3.9) - 0; });
    camAt(0, 1.45, 4.4, 0, 1.4, -1.5, 56, t, b ? .09 * Math.exp(-q * 3) + .004 : .004); }; });
// 10 "Every window in the place shatters." - outside: glass raining onto the sidewalk
shot(18.0, 19.8, () => { const S = facade(), gs = shards3(S.sc, 140), pd = adult(person(guy(5))); S.sc.add(pd); pd.position.set(-2.9, 0, 1.9); pd.rotation.y = Math.PI / 2;
  return t => { S.wins.forEach(w => w.visible = false); burstUpd(gs, -.15, t, i => V((i % 2 ? -3.2 : -.6) + (hash(i) - .5) * 2.2, 1.2 + hash(i + 1) * 1.6, -.45), V(2.5, 1.5, 4.5), 2.6, 3); gs.forEach(g => { g.scale.setScalar(1.8); if (g.position.y < .08) g.position.y = .08; });
    pd.setFace('shock'); pose(pd, { lean: -.2, armL: [-2.6, 0, .4], armR: [-2.6, 0, -.4] }); lookP(pd, V(-2, 1.5, -.5));
    camAt(lerp(-1.4, -1.6, t / 1.3), 1.5, 8.2, -1.6, 2.1, -.5, 52, t, .004); }; });
// 11 "The chandelier falls on table six." - crash, the two diners leap back
shot(19.8, 21.9, () => { const S = restaurant(), cr = parts(S.sc, 50, i => mesh(new THREE.OctahedronGeometry(.03 + hash(i) * .03, 0), i % 4 ? 0xd8f0ff : 0xd8b050)), bl = blast(S.sc, 14, 0xf0e8e0); const T0 = L(20.5, 19.8), TH = L(20.85, 19.8), [tx, tz] = S.spots.t6, d6 = S.diners.slice(2, 4);
  return t => { const y = t < T0 ? 3.05 : Math.max(.85, 3.05 - 9 * (t - T0) ** 2); S.ch.position.y = y; const hit = t > TH; S.ch.rotation.z = hit ? .35 : 0; S.ch.rotation.x = hit ? -.2 : 0; S.tabs.t6.rotation.z = hit ? .12 : 0; S.tabs.t6.position.y = hit ? -.12 : 0;
    burstUpd(cr, TH, t, V(tx, .95, tz), V(3, 2.5, 3), 6, 3); blastUpd(bl, TH, t, V(tx, .9, tz), .5);
    S.diners.forEach((d, i) => { const six = d6.includes(d); pose(d, six && t > T0 + .05 ? { lean: -.4, armL: [-2.6, 0, .6], armR: [-2.6, 0, -.6], snap: true } : eatArm(d, t, i, !six)); sitNow(d); d.setFace(six && t > T0 ? 'scream' : 'calm'); if (six && t > T0) { d.position.x += (d.position.x - tx) * .4; } });
    camAt(tx - .1, 1.5, tz + 2.9, tx, 1.55, tz, 56, t, hit ? .05 * Math.exp(-(t - TH) * 4) + .004 : .004); }; });
// 12 "'Sir. You need to leave.'" - the manager, bobbing, pointing at the door
shot(21.9, 23.9, () => { const S = restaurant(), m = adult(person(MGR)); bowTie(m, 0xe8423a); mustache(m); S.sc.add(m); m.position.set(1.0, 0, 1.4); m.rotation.y = -.35;
  return t => { m.setFace('mad'); pose(m, { armR: [-1.5, 0, .6], elbowR: -.1, armL: [0, 0, .12] }); talkBob(m, true); const c = HP(m); camAt(c.x - .55, c.y - .12, c.z + 1.6, c.x - .05, c.y - .3, c.z, 44, t, .004); }; });
// 13 "Fuck." / 14 "I know." - outside on the sidewalk, glass everywhere
const sidewalkGlass = sc => { for (let i = 0; i < 60; i++) { const g = mesh(new THREE.TetrahedronGeometry(.03 + hash(i) * .05, 0), 0xbfe8ff); g.position.set((hash(i + 1) - .5) * 6 - 1.5, .07, hash(i + 2) * 2.2); g.rotation.set(i, i * 2, 0); sc.add(g); } };
shot(23.9, 25.1, () => { const S = facade(), h = person(HERO); sidewalkGlass(S.sc); S.sc.add(h); h.position.set(-1.4, .06, 1.2); bellyOn(h)(0);
  return t => { S.wins.forEach(w => w.visible = false); pose(h, {}); h.setFace('worried'); faceCam(h, { d: 1.1, side: .2, fov: 40, t }); }; });
shot(25.1, 26.0, () => { const S = facade(), h = person(HERO); sidewalkGlass(S.sc); S.sc.add(h); h.position.set(-1.4, .06, 1.2);
  return t => { S.wins.forEach(w => w.visible = false); pose(h, {}); h.setFace('tired'); faceCam(h, { d: 1.0, side: -.45, fov: 40, t }); }; });
// 15 "So you make a plan." - bedroom wall: THE PLAN
shot(26.0, 27.3, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(.2, 0, -1.6); h.rotation.y = -.3; const mk = mesh(new THREE.CylinderGeometry(.018, .018, .14, 8), 0xe8423a); inHand(h, mk, 0, [0, -.33, .04]);
  return t => { h.setFace('smug'); pose(h, { armL: [-2.2, 0, .1], elbowL: -.5 }); camAt(-.1, 1.65, .9, -.25, 1.75, -2.4, 46, t, .004); }; });
// 16 "You'll hold in every single burp" - hand clamped over mouth, cheeks bulging
shot(27.3, 29.2, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(.2, 0, -1.4); const K = cheeksOn(h);
  return t => { const q = Math.max(0, Math.sin(t * 5)); h.setFace('puff'); K(.5 + q * .4); pose(h, { armR: [-1.45, -.3, -.95], elbowR: -1.75 }); h.userData.body.position.x = Math.sin(t * 40) * .006 * q; faceCam(h, { d: 1.05, side: .15, fov: 40, t }); }; });
// 17 "...until the second date, so it's perfect." - the calendar: heart on FRI
shot(29.2, 31.3, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(1.95, 0, -1.7); h.rotation.y = -.5; S.cal.userData.draw(1);
  return t => { h.setFace('happy'); pose(h, { armR: [-1.0, 0, -.1], armL: [-2.0, 0, .6], elbowL: -.3 }); camAt(lerp(1.1, 1.0, t / 1.5), 1.75, lerp(1.4, 1.15, t / 1.5), 1.05, 1.85, -2.48, 50, t, .004); }; });
// 18 "Genius." / 19 "Wait." "Fuck."
shot(31.3, 32.4, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(.2, 0, -1.4);
  return t => { pose(h, {}); h.setFace('smug'); faceCam(h, { d: 1.0, side: .25, fov: 40, t }); }; });
shot(32.4, 33.8, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(.2, 0, -1.4); const TF = L(33.15, 32.4);
  return t => { pose(h, {}); h.setFace(t < TF ? 'shock' : 'worried'); if (t < TF) faceCam(h, { d: .95, side: -.1, fov: 40, t }); else faceCam(h, { d: 1.0, side: -.5, fov: 40, t }); }; });
// 20 "The second date is in a week." - calendar, arrow from MON to FRI
shot(33.8, 35.5, () => { const S = heroRoom(); S.cal.userData.draw(2);
  return t => camAt(.9, 2.0, lerp(1.0, .8, t / 1.2), .9, 2.0, -2.48, 50, t, .004); });
// 21 "Perfect." - smug, tiny cheek bulge already
shot(35.5, 36.3, () => { const S = heroRoom(), h = person(HERO); S.sc.add(h); h.position.set(.2, 0, -1.4); const K = cheeksOn(h);
  return t => { pose(h, {}); h.setFace('smug'); K(.25); faceCam(h, { d: .9, side: .1, fov: 40, t }); }; });
// 22 "Monday, you hold one in." - breakfast, the burp tries to escape
shot(36.3, 37.8, () => { const S = kitchen('MONDAY'), h = person(HERO); S.sc.add(h); seatP(h, 0, -1.62, 0); dineChair(S.sc, 0, -1.62, 0); const K = cheeksOn(h), B = bellyOn(h); const bowl = mesh(new THREE.CylinderGeometry(.12, .08, .08, 14), 0xf4f4f4); bowl.position.set(0, .83, -1.05); S.sc.add(bowl); const TB = L(37.0, 36.3);
  return t => { B(.15); const b = t > TB; K(b ? .9 : .1); h.setFace(b ? 'puff' : 'calm'); pose(h, b ? { armR: [-1.45, -.3, -.95], elbowR: -1.75, armL: [-.5, 0, .15], elbowL: -1.2, snap: true } : { armR: [-.6, 0, -.1], elbowR: -1.5, armL: [-.5, 0, .15], elbowL: -1.2 }); sitNow(h);
    camAt(.2, 1.6, .9, 0, 1.75, -1.8, 50, t, .004); }; });
// 23 "Tuesday, three sodas." - chugging, two empties on the table
shot(37.8, 39.4, () => { const S = kitchen('TUESDAY'), h = person(HERO); S.sc.add(h); dineChair(S.sc, 0, -1.62, 0); seatP(h, 0, -1.62, 0); const K = cheeksOn(h), B = bellyOn(h), sd = sodaB(1); inHand(h, sd, 1, [0, -.34, .02]);
  const em = [0, 1].map(i => { const e = sodaB(0); e.position.set(-.4 + i * .22, .79, -1.0); if (i) { e.rotation.z = Math.PI / 2; e.position.y = .86; } S.sc.add(e); return e; });
  return t => { B(.4); K(.3); h.setFace('puff'); pose(h, { armR: [-2.5, 0, .2], elbowR: -1.3, lean: -.2 }); sitNow(h); h.userData.head.rotation.x = -.5; sd.rotation.x = Math.PI * .85; sd.userData.fill(1 - ss(0, 1.1, t));
    camAt(.3, 1.6, .9, 0, 1.75, -1.8, 50, t, .004); }; });
// 24 "Wednesday, your shirt stops fitting." - belly bursts out of the hoodie
shot(39.4, 41.6, () => { const S = kitchen('WEDNESDAY', .45), h = person(HERO); S.sc.add(h); h.position.set(.5, 0, -1.0); const K = cheeksOn(h), B = bellyOn(h);
  return t => { const k = .55 + ss(.3, .9, t) * .3; B(k); K(.6); h.setFace(t > .7 ? 'shock' : 'puff'); pose(h, { armL: [-.2, 0, .5 + k * .3], armR: [-.2, 0, -.5 - k * .3], lean: .1 }); h.userData.head.rotation.x = t > .7 ? .3 : 0;
    camAt(.55, 1.7, 2.3, .45, 1.55, -1.0, 50, t, .004); }; });
// 25 "Thursday," - he floats up off the kitchen floor
shot(41.6, 42.9, () => { const S = kitchen('THURSDAY', -.35), h = person(HERO); S.sc.add(h); h.position.set(.6, 0, -1.0); const K = cheeksOn(h), B = bellyOn(h);
  return t => { B(1); K(.8); h.setFace('puff'); pose(h, { armL: [-.2, 0, 1.0], armR: [-.2, 0, -1.0], kneeL: .3, kneeR: .5 }); h.position.y = ss(0, 1.0, t) * .9 + Math.sin(t * 3) * .03; h.rotation.z = Math.sin(t * 2) * .05;
    camAt(.1, 1.75, 2.8, .1, 1.75, -1.0, 52, t, .004); }; });
// 26 "...your mom asks why you're floating." - mom looking up, bobbing; his sneakers dangle above
shot(42.9, 44.4, () => { const S = kitchen('THURSDAY'), m = adult(person(MOMB)), h = person(HERO); S.sc.add(m, h); m.position.set(-.3, 0, -.6); m.rotation.y = .4; h.position.set(.4, 1.15, -1.1); const K = cheeksOn(h), B = bellyOn(h);
  return t => { B(1); K(.8); h.setFace('puff'); pose(h, { armL: [-.2, 0, 1.0], armR: [-.2, 0, -1.0], kneeL: .3, kneeR: .5 }); h.position.y = 1.15 + Math.sin(t * 3) * .03;
    m.setFace('worried'); pose(m, { armL: [-.4, 0, .2], elbowL: -1.6, armR: [0, 0, -.5], elbowR: -1.2 }); talkBob(m, true); m.userData.head.rotation.x = -.45;
    const c = HP(m); camAt(c.x - .5, c.y - .35, c.z + 1.8, c.x + .15, c.y + .25, c.z, 50, t, .004); }; });
// 27 "Friday. Same restaurant." - boarded-up windows, he waddles to the door
shot(44.4, 46.1, () => { const S = facade({ boarded: true }), h = person(HERO); S.sc.add(h); const K = cheeksOn(h), B = bellyOn(h);
  return t => { B(1); K(.7); h.setFace('puff'); h.position.set(lerp(-2.4, -.4, t / 1.2), 0, 1.3); h.rotation.y = Math.PI / 2; pose(h, { walk: t * 9, armL: [-.2, 0, .9], armR: [-.2, 0, -.9] }); h.rotation.z = Math.sin(t * 9) * .08;
    camAt(-.9, 1.6, 7.6, -.9, 2.0, -.5, 52, t, .004); }; });
// 28 "Your crush smiles and says," - two-shot again, his belly shoving the table
shot(46.1, 47.9, () => { const S = restaurant({ boarded: true }), C = addCouple(S, { belly: 1 }); S.panes.forEach(p => p.visible = false); C.h.position.z = .78; S.tabs.hero.position.z = -.08;
  return t => { C.K(.7); C.h.setFace('puff'); pose(C.h, { armL: [-.3, 0, .6], armR: [-.3, 0, -.6] }); sitNow(C.h); C.c.setFace('happy'); pose(C.c, { armL: [-.5, 0, .15], elbowL: -1.2, armR: [-.5, 0, -.15], elbowR: -1.2 }); sitNow(C.c);
    S.diners.forEach((p, i) => { pose(p, eatArm(p, t, i)); p.setFace('calm'); sitNow(p); }); camAt(lerp(4.1, 3.8, t / 1.3), 1.3, .1, 0, 1.08, 0, 50, t, .004); }; });
// 29 "'Just promise me you won't burp.'" - crush close-up, bobbing, sweet
shot(47.9, 49.8, () => { const S = restaurant({ boarded: true }), C = addCouple(S, { belly: 1 }); S.panes.forEach(p => p.visible = false);
  return t => { C.c.setFace('happy'); pose(C.c, { armL: [-.5, 0, .15], elbowL: -1.2, armR: [-.5, 0, -.15], elbowR: -1.2 }); sitNow(C.c); talkBob(C.c, true); C.h.setFace('puff'); pose(C.h, {}); sitNow(C.h); faceCam(C.c, { d: 1.05, side: .2, fov: 40, t }); }; });
// 30 "You open your mouth to say 'I promise.'" - cheeks huge, trembling, mouth starts to open
shot(49.8, 52.3, () => { const S = restaurant({ boarded: true }), C = addCouple(S, { belly: 1 }); S.panes.forEach(p => p.visible = false); const TO = L(51.25, 49.8);
  return t => { const o = t > TO; C.K(o ? .7 : .9); C.h.setFace(o ? 'ahh' : 'puff'); pose(C.h, { armL: [-.3, 0, .6], armR: [-.3, 0, -.6] }); sitNow(C.h); const tr = ss(0, 1.6, t); C.h.userData.body.position.x = Math.sin(t * 50) * .008 * tr; C.c.setFace('happy'); pose(C.c, {}); sitNow(C.c);
    faceCam(C.h, { d: lerp(1.15, .8, ss(0, 1.7, t)), side: -.12, fov: 40, t, shake: .003 + tr * .006 }); }; });
// 31 "BOOM!" - the whole restaurant goes
shot(52.3, 53.05, () => { const S = restaurant({ boarded: true }), C = addCouple(S, { belly: 1 }), bl = blast(S.sc, 50, 0xfff4d8), rg = [0, 1, 2].map(() => ring3(S.sc)), deb = parts(S.sc, 70, i => mesh(new THREE.BoxGeometry(.1 + hash(i) * .3, .05 + hash(i + 1) * .2, .1 + hash(i + 2) * .3), [0x8a2a3a, 0x6e3c20, 0xf8f6f0, 0xc8a070][i % 4])); S.panes.forEach(p => p.visible = false); const T0 = L(52.37, 52.3);
  return t => { const q = Math.max(0, t - T0); C.h.setFace('scream'); C.K(0); C.B(1 - ss(0, .2, q)); pose(C.h, { lean: -.35, armL: [-.3, 0, 1.2], armR: [-.3, 0, -1.2], snap: true }); sitNow(C.h); C.h.userData.head.rotation.x = -.45; C.c.setFace('shock'); pose(C.c, { lean: -.4, snap: true }); sitNow(C.c); if (C.c.userData.hairG) C.c.userData.hairG.rotation.x = -1.1;
    S.diners.forEach(d => { d.visible = q < .08; pose(d, {}); sitNow(d); }); const m = HP(C.h); blastUpd(bl, T0, t, m, 2.6, V(0, .4, 0), 2); rg.forEach((r, i) => ringUpd(r, T0 + i * .08, t, V(0, 1.2, .3), 8 + i * 4, V(0, 9, .3))); burstUpd(deb, T0, t, i => V((hash(i) - .5) * 2.5, .6 + hash(i + 3) * 1.2, (hash(i + 4) - .5) * 2.5), V(9, 7, 9), 4, 3);
    camAt(5.2, 1.7, 3.0, 0, 1.3, 0, 56, t, .16 * Math.exp(-q * 2.5) + .01); }; });
// 32 "The whole restaurant goes quiet." - same two-shot as the opener... but the restaurant is gone
shot(53.05, 54.9, () => { const S = ruins(), C = addCouple(S, { belly: 0 }), sm = puffs(S.sc, 20, 0x8a8a90, .5);
  return t => { C.h.setFace('calm'); pose(C.h, { armL: [-.4, 0, .15], elbowL: -1.2, armR: [-.4, 0, -.15], elbowR: -1.2 }); sitNow(C.h); C.c.setFace('stare'); pose(C.c, { armL: [-.5, 0, .15], elbowL: -1.2, armR: [-.5, 0, -.15], elbowR: -1.2 }); sitNow(C.c); C.c.userData.hairG.rotation.x = -1.2;
    puffsUpd(sm, V(0, .4, -2.5), t, 2.2, 2.6, .45, .25); camAt(lerp(4.1, 3.7, t / 1.3), 1.3, .1, 0, 1.08, 0, 50, t, .003); }; });
// 33 "Mostly because there's no restaurant anymore." - crane up: an empty lot, one table, the sign in the dirt
shot(54.9, 56.9, () => { const S = ruins(), C = addCouple(S, { belly: 0 }), sm = puffs(S.sc, 26, 0x8a8a90, .45);
  return t => { C.h.setFace('calm'); pose(C.h, {}); sitNow(C.h); C.c.setFace('stare'); pose(C.c, {}); sitNow(C.c); C.c.userData.hairG.rotation.x = -1.2; puffsUpd(sm, V(0, .3, 0), t, 3, 4, .4, .2);
    const k = ss(0, 1.5, t); camAt(lerp(2.5, 3.5, k), lerp(3.5, 9, k), lerp(6.5, 10.5, k), 0, .6, 0, 56, t, .004); }; });
// 34 "Fucking genius." - grinning in the rubble
shot(56.9, 999, () => { const S = ruins(), C = addCouple(S, { belly: 0 });
  return t => { C.h.setFace('happy'); pose(C.h, { armL: [-.4, 0, .15], elbowL: -1.2, armR: [-.4, 0, -.15], elbowR: -1.2 }); sitNow(C.h); C.c.setFace('stare'); pose(C.c, {}); sitNow(C.c); C.c.userData.hairG.rotation.x = -1.2;
    faceCam(C.h, { d: 1.1 - t * .05, side: .22, fov: 40, t }); }; });

// ===================== RENDER (captions only) =====================
window.__BLEEPS = [];
const built = new Map();
function renderAt(t) { window.__T = t; let i = SH.findIndex((s, k) => t >= s.a && (k + 1 >= SH.length || t < SH[k + 1].a)); if (i < 0) i = 0; const s = SH[i];
  if (!built.has(i)) { for (const k of [...built.keys()]) if (k < i - 1) built.delete(k); const up = s.build(); built.set(i, { up, sc: window.__sc }); }
  const B = built.get(i); B.up(t - s.a); renderer.render(B.sc, cam); og.filter = 'saturate(1.12) contrast(1.04)'; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none'; caption(t); }
window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .9); };
window.renderFrame = i => { renderAt(i / FPS); return out.toDataURL('image/jpeg', .92); };
window.frameCount = NF; window.ready = true;
