// ---------------------------------------------------------------- actors + props
const shark = makeShark(), boat = makeBoat();
const BOAT_Z = 11;
const noodle = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, 1.6, 16), new THREE.MeshStandardMaterial({ color: 0xff4fa8, roughness: .7 })); noodle.rotation.z = Math.PI / 2; viewRig.add(noodle);
const flashTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.translate(64, 64); x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 4); x.beginPath(); x.moveTo(0, -60); x.lineTo(7, 0); x.lineTo(0, 60); x.lineTo(-7, 0); x.fill(); } return new THREE.CanvasTexture(c); })();
const sparkle = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); scene.add(sparkle);
const wakeDrops = []; for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xffffff, transparent: true, depthWrite: false })); s.userData = { ph: rnd(), x: (rnd() - .5) * 2.4 }; scene.add(s); wakeDrops.push(s); }
const strokeDrops = []; for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0xeaffff, transparent: true, depthWrite: false })); s.userData = { v: V3((rnd() - .5) * 2, 1 + rnd() * 2, (rnd() - .5) * 2), sz: .05 + rnd() * .08 }; scene.add(s); strokeDrops.push(s); }

// ---------------------------------------------------------------- motion
const DT = .002, swimTab = []; { let z = 0; for (let s = 0; s <= 40; s += DT) { swimTab.push(z); z += 2.85 * ss(T.swim + .15, T.swim + .4, s) * (1 - ss(T.ladder - .15, T.ladder, s)) * DT; } }
const swimZ = s => { const i = clamp(s / DT, 0, swimTab.length - 2), i0 = Math.floor(i); return lerp(swimTab[i0], swimTab[i0 + 1], i - i0); };
const aim = (from, to) => { const d = to.clone().sub(from); return { yaw: Math.atan2(d.x, d.z), pitch: -Math.atan2(d.y, Math.hypot(d.x, d.z)) }; };

function camAt(s) {
  const c = { p: V3(0, .4, 0), yaw: 0, pitch: -.04, roll: 0, fov: 70, under: false };
  if (s >= 200) { const u = s - 200; c.p.set(0, -2.4, 0); c.pitch = -.75 + u * .3; c.fov = 72 - u * 6; c.under = true; return c; }
  const bob = (x, z) => wave(x, z, s) + .35;
  if (s < T.swim) {
    c.p.y = bob(0, 0); c.roll = Math.sin(s * 1.3) * .03;
    if (s > T.circle[0] && s < T.approach[0]) { const st = sharkCircle(Math.min(s, T.stats[0] - .02)); const a = aim(c.p, V3(st.x, 0, st.z)); c.yaw = lerp(0, a.yaw + Math.PI, ss(T.circle[0], T.circle[0] + .4, s)) ; c.yaw = Math.atan2(Math.sin(c.yaw), Math.cos(c.yaw)) * .55; }
    c.yaw = lerp(c.yaw, 0, ss(T.approach[0] - .2, T.approach[0] + .2, s));
    c.pitch = kf([[1, -.04], [T.bleed, -.04], [T.bleed + .3, -.22], [S(6) - .1, -.18], [S(6) + .2, -.02], [T.punch - .3, .02], [T.punch, -.02]], s);
    if (s > T.punch) c.p.z += .06 * Math.exp(-(s - T.punch) * 8);
    return c;
  }
  if (s < T.captain) {
    const z = swimZ(s); c.yaw = Math.PI * ss(T.swim - .1, T.swim + .2, s);
    c.p.set(Math.sin(s * 7) * .04 * (s < T.ladder ? 1 : 0), bob(0, z) - .05 + Math.abs(Math.sin(s * 7.5)) * .05, z); c.roll = Math.sin(s * 7) * .05 * (s < T.ladder ? 1 : 0); c.pitch = -.02;
    const up = ss(T.ladder, T.deck - .05, s); c.p.y = lerp(c.p.y, 2.45, up); c.p.z = lerp(z, BOAT_Z - 2.6, ss(T.ladder + .15, T.deck, s)); c.pitch = lerp(c.pitch, .35, bump(s, T.ladder, .5)) + (s > T.deck ? -.08 : 0); c.roll *= 1 - up;
    if (s > T.deck) { c.p.x = Math.sin(s * 1.1) * .03; c.p.y = 2.45 + Math.sin(s * 1.3) * .03; c.roll = Math.sin(s * 1.2) * .03; c.pitch = .1; c.fov = 66; }
    return c;
  }
  if (s < T.dusk) { c.p.set(-3.2, bob(-3.2, 7) - .05, 6); c.yaw = Math.PI + .3 - (s - T.captain) * .03; c.pitch = .02; c.fov = 60; return c; }
  c.p.y = bob(0, 0); c.roll = Math.sin(s * 1.3) * .04; c.fov = 70;
  if (s > T.scare) { const st = sharkScare(s), a = aim(c.p, V3(st.x, st.y + .4, st.z + 1.2)); c.pitch = clamp(-a.pitch * 0 + Math.atan2(st.y - c.p.y, Math.max(.6, -st.z)), -.2, .8); c.fov = lerp(70, 80, ss(T.scare, T.scare + .3, s)); }
  return c;
}
function sharkCircle(s) { const a = lerp(-2.3, 1.4, clamp((s - T.circle[0]) / (T.stats[0] - T.circle[0]))) ; return { x: Math.cos(a) * 6.5, z: -Math.sin(a) * 6.5 - 1, yaw: -a, a }; }
function sharkScare(s) { const u = clamp((s - T.scare) / (T.chomp - T.scare)); const z = lerp(-4.5, -.2, u), y = lerp(-2.2, .6, ss(0, .35, u)) + Math.sin(u * Math.PI) * 1.4 * ss(.2, .6, u) - ss(.7, 1, u) * .9; return { x: 0, y, z, u }; }
function sharkState(s) {
  const st = { t: s, x: 0, y: -5, z: -30, yaw: 0, pitch: 0, jaw: .05, swim: 1, freq: 5, hat: 0, scale: 1 };
  if (s >= 200) { const u = s - 200; const p = V3(0, lerp(-9, -3.4, ss(0, .5, u)), lerp(-6, -2.2, ss(0, .5, u))); const a = aim(p, V3(0, -2.4, 0)); return { ...st, x: p.x, y: p.y, z: p.z, yaw: a.yaw, pitch: a.pitch, jaw: u < .44 ? .25 + u * 1.5 : .95, freq: 9 }; }
  if (s < T.circle[0] - .3) return st;
  if (s < T.approach[0]) { const c = sharkCircle(Math.min(s, T.stats[0] - .02)); return { ...st, x: c.x, y: -.62, z: c.z, yaw: c.yaw + Math.PI / 2 * 0 + (Math.PI) - c.a + c.a - Math.PI / 2 - c.a * 0 }; }
  if (s < T.swim + .4) { const k = ss(T.approach[0], T.approach[1] + .4, s); const z = lerp(-11, -2.95, k); const smile = ss(T.smile - .1, T.smile + .15, s);
    return { ...st, x: 0, y: lerp(-.6, -.15, k), z, yaw: 0, pitch: -.22 * k - .05 * bump(s, T.punch, .3), jaw: .06 + .12 * smile, swim: 1 - .7 * k, roll: .06 * bump(s, T.punch, .25) }; }
  if (s < T.deck) { const z = swimZ(s) - 6 + Math.sin(s) * .5; return { ...st, x: .8, y: -.62, z, yaw: 0 }; }
  if (s < T.captain) { // captain, sitting upright in the chair, back to you -> swivels round
    const r = ss(T.reveal, T.reveal + .3, s); return { ...st, x: 0, y: 2.05, z: BOAT_Z - .3, yaw: Math.PI * r, pitch: lerp(-1.3, -1.1, r), swim: .15, freq: 3, jaw: .06 + .15 * r, hat: 1, scale: .42, upright: 1 }; }
  if (s < T.dusk) { const z = BOAT_Z + 9 * ss(T.captain, T.dusk + .5, s) ** 1.2; return { ...st, x: 0, y: 2.05, z: z - .3, yaw: 0, pitch: -1.3, swim: .15, hat: 1, scale: .42, upright: 1, boatZ: z }; }
  if (s < T.scare) { const k = ss(T.dusk, T.scare - .1, s); return { ...st, x: .3, y: lerp(-.62, -1.6, ss(T.scare - .5, T.scare - .1, s)), z: lerp(-26, -6, k), yaw: 0 }; }
  const q = sharkScare(s); return { ...st, x: q.x, y: q.y, z: q.z, yaw: 0, pitch: lerp(-.9, .5, ss(.15, .95, q.u)), jaw: lerp(.2, .95, ss(0, .2, q.u)), freq: 10 };
}
// ---------------------------------------------------------------- player hands
const HP = {
  hidR: { p: [.15, -.75, -.45], r: [-.6, 0, -1.2], c: .4 }, hidL: { p: [-.15, -.75, -.45], r: [-.6, 0, 1.2], c: .4 },
  nooR: { p: [.2, -.29, -.56], r: [-.1, -.35, -.1], c: .45 }, nooL: { p: [-.2, -.29, -.56], r: [-.1, .35, .1], c: .45 },
  windR: { p: [.2, -.42, -.36], r: [.6, .2, Math.PI], c: 1 }, hitR: { p: [.06, -.18, -.7], r: [.15, 0, Math.PI], c: 1 },
  rungR: { p: [.15, .02, -.42], r: [-1.1, -.1, 0], c: .9 }, rungL: { p: [-.15, .02, -.42], r: [-1.1, .1, 0], c: .9 },
};
const mixP = (a, b, k) => ({ p: a.p.map((v, i) => lerp(v, b.p[i], k)), r: a.r.map((v, i) => lerp(v, b.r[i], k)), c: lerp(a.c, b.c, k) });
const offP = (P, d) => ({ p: P.p.map((v, i) => v + d[i]), r: P.r, c: P.c });
function strokeP(u, side) { const a = u * Math.PI * 2; return { p: [side * (.16 + .06 * Math.cos(a)), -.25 + .32 * Math.sin(a), -.5 + .16 * Math.cos(a)], r: [-.4 + .9 * Math.cos(a), side * -.1, side * -.1], c: .15 }; }
function handsAt(s) {
  let R = HP.hidR, L = HP.hidL;
  if (s >= 200) return [R, L, false];
  const nooK = (s < T.swim ? ss(T.hookEnd, T.hookEnd + .2, s) * (1 - ss(T.swim - .2, T.swim, s)) : 0) + (s > T.dusk ? ss(T.dusk, T.dusk + .2, s) * (1 - ss(T.scare + .3, T.scare + .6, s)) : 0);
  if (nooK > 0) { const b = Math.sin(s * 1.6) * .012; R = mixP(R, offP(HP.nooR, [0, b, 0]), nooK); L = mixP(L, offP(HP.nooL, [0, b, 0]), nooK); }
  if (s > T.punch - .8 && s < T.punch + .9) { const w = ss(T.punch - .8, T.punch - .3, s), h = ss(T.punch - .12, T.punch, s) * (1 - ss(T.punch + .4, T.punch + .9, s)); R = mixP(mixP(R, HP.windR, w * (1 - h)), HP.hitR, h); }
  if (s > T.swim && s < T.ladder) { const k = ss(T.swim, T.swim + .25, s) * (1 - ss(T.ladder - .1, T.ladder, s)), u = (s - T.swim) * 1.2; R = mixP(R, strokeP(u % 1, 1), k); L = mixP(L, strokeP((u + .5) % 1, -1), k); }
  if (s > T.ladder - .1 && s < T.deck) { const k = ss(T.ladder - .1, T.ladder + .05, s) * (1 - ss(T.deck - .15, T.deck, s)); const c1 = Math.sin((s - T.ladder) * 14) * .07; R = mixP(R, offP(HP.rungR, [0, c1, 0]), k); L = mixP(L, offP(HP.rungL, [0, -c1, 0]), k); }
  return [R, L, nooK > .02];
}

// ---------------------------------------------------------------- render one moment of scene time s
function renderAt(s, noRender) {
  const c = camAt(s), dusk = s < 200 ? ss(T.dusk - .05, T.dusk + .4, s) : 0;
  const sh = s >= 200 ? Math.exp(-(s - 200 - T.hookChomp) * 5) * (s - 200 > T.hookChomp ? 1.4 : 0) : (s > T.scare ? .5 + (s > T.chomp ? 1 : 0) : 0) + (s > T.punch ? Math.exp(-(s - T.punch) * 8) * .6 : 0);
  camera.position.copy(c.p); camera.position.x += Math.sin(s * 91) * .02 * sh; camera.position.y += Math.cos(s * 77) * .02 * sh;
  camera.rotation.set(c.pitch + Math.sin(s * 63) * .01 * sh, c.yaw, c.roll, 'YXZ'); camera.fov = c.fov; camera.updateProjectionMatrix();
  envUpdate(s >= 200 ? s - 200 : s, dusk, c.under, c.p);
  const st = sharkState(s); poseShark(shark, st);
  if (st.upright) { shark.hat.position.set(0, .15, 1.85); shark.hat.rotation.set(Math.PI / 2 + .25, 0, 0); } else { shark.hat.position.set(0, .5, 1.05); shark.hat.rotation.set(-.15, 0, 0); }
  // boat
  const bz = st.boatZ ?? BOAT_Z; boat.g.visible = s < 200 && s > T.swim && s < T.dusk + .3; boat.g.position.set(0, wave(0, bz, s) * .5 - .2, bz); boat.g.rotation.set(Math.sin(s * 1.1) * .02, 0, Math.sin(s * .9) * .03);
  boat.chair.rotation.y = st.upright ? st.yaw : 0; boat.wheel.rotation.z = Math.sin(s * 2) * .6;
  wakeDrops.forEach(d => { const u = d.userData; d.visible = s > T.captain && s < T.dusk; if (!d.visible) return; const a = ((s * 1.5 + u.ph) % 1); d.position.set(u.x * (1 + a * 1.5), .1 + a * .4 * (1 - a) * 2, bz - 3.2 - a * 4); d.scale.setScalar(.25 + a * .5); d.material.opacity = .8 * (1 - a); });
  // blood
  const bk = s < 200 && s > T.bleed - .1 && s < T.swim ? ss(T.bleed - .1, T.bleed + 1.2, s) : (s > T.dusk ? .6 : 0); blood.visible = bk > 0; blood.position.set(.3, wave(.3, -1.6, s) + .07, -1.6); blood.scale.setScalar(.4 + bk * 2.2);
  // splashes
  if (s >= 200) splashAt(drops, s - 200, T.hookEnd, V3(0, 0, -1), 1); else if (s > T.scare) splashAt(drops, s, T.scare, V3(0, 0, -4.5), 1.6, 1.5); else if (s > T.ladder) splashAt(drops, s, T.ladder + .1, V3(0, 0, BOAT_Z - 3.4), .6); else drops.forEach(d => d.visible = false);
  strokeDrops.forEach((d, i) => { const u = d.userData; d.visible = s < 200 && s > T.swim + .2 && s < T.ladder; if (!d.visible) return; const ph = ((s - T.swim) * 1.2 + i / strokeDrops.length) % 1; d.position.set(camera.position.x + (i % 2 ? .3 : -.3) + u.v.x * ph * .3, .05 + (u.v.y * ph - 4.9 * ph * ph) * .4, camera.position.z + 1.1 + u.v.z * ph * .3); d.scale.setScalar(u.sz); d.material.opacity = .8 * (1 - ph); });
  sparkle.visible = s < 200 && bump(s, T.smile + .15, .5) > 0; if (sparkle.visible) { const k = bump(s, T.smile + .15, .5); sparkle.position.set(.18, shark.root.position.y + .05, shark.root.position.z + 2.05); sparkle.scale.setScalar(.35 * k); sparkle.material.rotation = s * 4; }
  // hands
  const [Rp, Lp, noo] = handsAt(s);
  noodle.visible = noo; noodle.position.set(0, -.36 + Math.sin(s * 1.6) * .012, -.6);
  RH.g.position.set(...Rp.p); RH.g.rotation.set(Rp.r[0], Rp.r[1], Rp.r[2], 'YXZ'); LH.g.position.set(...Lp.p); LH.g.rotation.set(Lp.r[0], Lp.r[1], Lp.r[2], 'YXZ');
  setCurl(RH, Rp.c); setCurl(LH, Lp.c); updateArm(RH, V3(.24, -.62, -.12)); updateArm(LH, V3(-.2, -.62, -.12));
  const showR = Rp !== HP.hidR, showL = Lp !== HP.hidL;
  RH.g.visible = RH.sleeve.visible = RH.cuff.visible = RH.wrist.visible = showR; LH.g.visible = LH.sleeve.visible = LH.cuff.visible = LH.wrist.visible = showL;
  if (!noRender) renderer.render(scene, camera);
}

// ---------------------------------------------------------------- 2D overlay
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out);
const ctx = out.getContext('2d');
function strokeText(txt, x, y, size, fill, stroke = '#000', lw = size * .16) { ctx.font = `900 ${size}px Nunito`; ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); }
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
const STAMPED = new Set([0, 19, 30]);
const CHUNKS = [];
SEGS.forEach((g, i) => { if (STAMPED.has(i)) return; const text = g.text === '(sigh)' ? '*sigh*' : g.text; const ws = text.split(' '); const tot = ws.reduce((a, w) => a + w.length + 1.5, 0); let acc = g.s, cur = [];
  ws.forEach(w => { const d = (g.e - g.s) * (w.length + 1.5) / tot; const len = cur.reduce((a, x) => a + x.w.length + 1, 0); if (cur.length && len + w.length > 14) { CHUNKS.push(cur); cur = []; } cur.push({ w, s: acc, e: acc + d }); acc += d; }); CHUNKS.push(cur); });
window.captionChunks = CHUNKS.map(c => ({ s: c[0].s, e: c[c.length - 1].e, text: c.map(x => x.w).join(' ') }));
const STAMPS = [
  [T.punch, T.punch + .6, '*boop*', 150, '#ffffff', -.08, .42], [T.noDmg, S(17), '0 DAMAGE', 150, '#ff3b2f', .05, .72],
  [S(19), S(20) + .2, 'SWIM!', 240, '#ffe14a', .06, .42], [T.reveal + .05, T.reveal + .9, '?!', 260, '#ff3b2f', .08, .5],
  [T.captain + .1, T.captain + 1.2, 'CAPTAIN SHARK', 120, '#ffe14a', -.04, .72], [T.scare + .05, T.chomp, 'FUUUCK!', 230, '#ff3b2f', -.05, .2],
];
const STEPS = [[S(2), S(4) + .4, 'STEP 1'], [S(12), S(13) + .6, 'STEP 2'], [S(18), S(19) + .1, 'STEP 3']];
function speedLines(k, seed) { if (k <= 0) return; ctx.save(); ctx.translate(W / 2, H * .45); for (let i = 0; i < 70; i++) { const a = (i * 2.399 + seed) % (Math.PI * 2), r0 = 380 + ((i * 97) % 300), len = 500 + ((i * 53) % 700); ctx.strokeStyle = `rgba(255,255,255,${.35 * k})`; ctx.lineWidth = 3 + (i % 4) * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len)); ctx.stroke(); } ctx.restore(); }
function statsCard(t) {
  const a = t - T.stats[0], inK = ss(0, .25, a), bonk = t - T.bonk;
  ctx.fillStyle = `rgba(5,20,30,${.45 * inK})`; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2 + (1 - inK) * W + (bonk > 0 ? Math.sin(bonk * 60) * 30 * Math.exp(-bonk * 8) : 0), H * .58); ctx.rotate(-.02 + (bonk > 0 ? .06 * Math.exp(-bonk * 6) : 0));
  rrect(-470, -330, 940, 660, 40); ctx.fillStyle = 'rgba(14,22,34,.93)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#ffe14a'; ctx.stroke();
  ctx.textAlign = 'center'; strokeText('FUN FACT', 0, -255, 80, '#ffe14a');
  strokeText('GREAT WHITE', -205, -160, 50, '#8fd3ff'); strokeText('VS', 75, -160, 42, '#ffffff'); strokeText('YOU', 280, -160, 62, '#ff9ad0');
  const k1 = ss(T.teeth + .4, T.teeth + 1.6, t); ctx.textAlign = 'left'; strokeText('TEETH', -420, -60, 54, '#ffffff');
  rrect(-420, -20, 840 * k1, 60, 20); ctx.fillStyle = '#8fd3ff'; ctx.fill(); rrect(-420, 55, 90 * k1, 50, 18); ctx.fillStyle = '#ff9ad0'; ctx.fill();
  ctx.textAlign = 'right'; strokeText(String(Math.round(300 * k1)), 420, -60, 66, '#ffe14a'); ctx.textAlign = 'left'; if (k1 > .3) strokeText(String(Math.round(32 * k1)), -310, 82, 40, '#ffffff');
  const k2 = ss(T.noodle - .05, T.noodle + .2, t);
  if (k2 > 0) { ctx.globalAlpha = k2; strokeText('WEAPON', -420, 185, 54, '#ffffff'); ctx.save(); ctx.translate(130, 185); ctx.rotate(-.15); rrect(-140, -26, 280, 52, 26); ctx.fillStyle = '#ff4fa8'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.restore(); ctx.textAlign = 'center'; const xk = ss(T.noodle + .6, T.noodle + .75, t); ctx.save(); ctx.translate(370, 185); ctx.scale(1 + (1 - xk) * 1.5, 1 + (1 - xk) * 1.5); ctx.globalAlpha = xk * k2; strokeText('x1', 0, 0, 80, '#ffe14a'); ctx.restore(); ctx.globalAlpha = 1; }
  ctx.restore(); ctx.textAlign = 'center';
}
function overlay(t, s) {
  ctx.filter = 'none'; ctx.drawImage(renderer.domElement, 0, 0);
  const fi = Math.round(t * FPS);
  if (fi === Math.round(T.hookChomp * FPS) || fi === Math.round(T.punch * FPS) || fi === Math.round(T.scare * FPS) + 1) { ctx.filter = 'invert(1) grayscale(1) contrast(4)'; ctx.drawImage(out, 0, 0); ctx.filter = 'none'; }
  if (t >= T.stats[0] && t < T.stats[1]) { ctx.filter = `grayscale(${ss(T.stats[0], T.stats[0] + .25, t) * .8})`; ctx.drawImage(out, 0, 0); ctx.filter = 'none'; }
  const c = camAt(s), dusk = s < 200 ? ss(T.dusk - .05, T.dusk + .4, s) : 0;
  if (c.under) { ctx.fillStyle = 'rgba(0,70,100,.18)'; ctx.fillRect(0, 0, W, H); }
  const vg = ctx.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${.4 + .35 * dusk})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  const red = (s >= 200 && s - 200 > T.hookChomp ? .45 : 0) + (s < 200 && s > T.scare ? .3 + .15 * Math.sin(s * 30) : 0);
  if (red > 0) { const rg = ctx.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .8); rg.addColorStop(0, 'rgba(255,0,0,0)'); rg.addColorStop(1, `rgba(200,0,0,${red})`); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); }
  speedLines(s >= 200 ? .8 : 0, 1); speedLines(s < 200 ? bump(s, T.swim + .2, 1.2) * .7 : 0, 2); speedLines(s < 200 && s > T.scare ? .9 : 0, 3); speedLines(bump(s, T.punch, .35), 4);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (t < T.hookEnd) { const k = clamp(t / .1), sc = 1 + (1 - k) * .6 + (t > T.hookChomp ? .08 * Math.exp(-(t - T.hookChomp) * 8) : 0), j = t > T.hookChomp ? Math.exp(-(t - T.hookChomp) * 6) * 16 : 3;
    ctx.save(); ctx.translate(W / 2 + j * Math.sin(t * 80), H * .2 + j * Math.cos(t * 70)); ctx.scale(sc, sc); ctx.rotate(-.04); strokeText('HOW TO ESCAPE', 0, -75, 112, '#ffffff'); strokeText('A SHARK', 0, 75, 185, '#ff3b2f'); ctx.restore(); }
  if (Math.abs(t - T.hookEnd) < .05) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(0, 0, W, H); }
  if (t >= T.stats[0] && t < T.stats[1]) statsCard(t);
  for (const [a, b, txt] of STEPS) { if (t < a || t >= b) continue; const k = ss(a, a + .15, t) * (1 - ss(b - .15, b, t)); ctx.save(); ctx.translate(W / 2, H * .13 - (1 - k) * 200); rrect(-200, -65, 400, 130, 30); ctx.fillStyle = '#ffe14a'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#000'; ctx.stroke(); strokeText(txt, 0, 4, 90, '#111', '#000', 2); ctx.restore(); }
  for (const [a, b, txt, size, col, rot, y] of STAMPS) { if (t < a || t >= b) continue; const d = t - a, k = clamp(d / .1), sc = lerp(2.4, 1, 1 - Math.pow(1 - k, 3)), scream = txt === 'FUUUCK!', jit = scream ? 14 * Math.sin(d * 90) : d < .25 ? 6 * Math.sin(d * 120) : 0; ctx.save(); ctx.globalAlpha = k; ctx.translate(W / 2 + jit, H * y + (scream ? 10 * Math.cos(d * 70) : 0)); ctx.rotate(rot); ctx.scale(sc, sc); strokeText(txt, 0, 0, size, col, '#000', size * .18); ctx.restore(); ctx.globalAlpha = 1; }
  if (t >= T.hookEnd && t < T.scare) {
    const ch = CHUNKS.find(q => t >= q[0].s - .03 && t < q[q.length - 1].e + .1);
    if (ch) { const age = t - ch[0].s, sc = 1 + .2 * Math.exp(-age * 18) * (age > 0 ? 1 : 0), size = 96; ctx.font = `900 ${size}px Nunito`;
      const widths = ch.map(w => ctx.measureText(w.w.toUpperCase()).width), sp = 26, total = widths.reduce((a, b) => a + b, 0) + sp * (ch.length - 1);
      const y = (t >= T.stats[0] && t < T.stats[1]) ? H * .2 : H * .3;
      ctx.save(); ctx.translate(W / 2, y); ctx.scale(Math.min(sc, 980 / total), Math.min(sc, 980 / total)); let x = -total / 2;
      ch.forEach((w, i) => { const on = t >= w.s && t < w.e + .1, hot = /biscuit|noodle|captain/i.test(w.w); strokeText(w.w.toUpperCase(), x + widths[i] / 2, 0, size, hot ? '#ff9ad0' : on ? '#ffe14a' : '#ffffff'); x += widths[i] + sp; });
      ctx.restore(); }
  }
  if (t >= T.black) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  else if (t >= T.chomp - .04) { ctx.fillStyle = 'rgba(80,0,0,.7)'; ctx.fillRect(0, 0, W, H); }
}

// ---------------------------------------------------------------- API
function sceneTime(t) { if (t < T.hookEnd) return 200 + Math.min(t, T.hookChomp + .02); if (t >= T.stats[0] && t < T.stats[1]) return T.stats[0] - .02; return t; }
window.frameCount = Math.round(T.duration * FPS);
window.renderTime = t => { const s = sceneTime(t); renderAt(s); overlay(t, s); return out.toDataURL('image/jpeg', .92); };
window.renderFrame = i => window.renderTime(i / FPS);
window.debugView = (t, pos, look) => { renderAt(t, true); const dc = new THREE.PerspectiveCamera(40, W / H, .02, 900); dc.position.set(...pos); dc.lookAt(...look); scene.add(dc); renderer.render(scene, dc); scene.remove(dc); ctx.drawImage(renderer.domElement, 0, 0); return out.toDataURL('image/jpeg', .9); };
(async () => {
  const f = new FontFace('Nunito', 'url(/node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2)', { weight: '900' });
  await f.load(); document.fonts.add(f); renderAt(5); window.ready = true;
})();
