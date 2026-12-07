// ===================== "Why Your Arm Is Illegal" (Semi-style characters + staging, captions only) =====================
for (const k of ['madopen', 'puff', 'smug', 'scream', 'smugtalk', 'tiredtalk', 'calmtalk', 'happytalk', 'blink', 'ko', 'ahh']) delete FACES[k];   // regenerate every face in the Semi style
const HERO = { ...DALE, skin: SK, pants: 0x2a3a5a, shoe: 0xf4f4f4, sole: 0xd8d8d8 };
const DOC = { skin: 0xf0c8a0, hair: 0x5a3a24, top: 0xf8f8fa, top2: 0xe8e8ee, pants: 0x3a4a6a, shoe: 0x3a2a24, sole: 0x2a2020, sock: 0x3a4a6a, kind: 'cardigan' };
const COP = { skin: 0xc98a64, hair: 0x16121a, top: 0x1e2a4a, top2: 0x1e2a4a, pants: 0x1e2a4a, shoe: 0x111114, sole: 0x222226, sock: 0x1e2a4a, sleeves: true };
const GUY = { skin: 0xf0c8a0, hair: 0x6a4a2a, top: 0x3a8ad8, top2: 0x3a8ad8, pants: 0x2a3a5a, shoe: 0xf4f4f4, sole: 0xd8d8d8, sock: 0x2a3a5a };
function docDress(p) { const c = mesh(new THREE.BoxGeometry(.44, .5, .32), 0xf8f8fa); c.position.set(0, -.2, 0); p.userData.torso.add(c); c.scale.z = .9; return p; }
function copDress(p) { const h = mesh(new THREE.SphereGeometry(.34, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x111118); h.position.set(0, .46, -.02); h.scale.set(1, .9, 1.05); p.userData.head.add(h);
  const v = new THREE.Mesh(new THREE.PlaneGeometry(.5, .16), new THREE.MeshStandardMaterial({ color: 0x223344, roughness: .1, metalness: .4, transparent: true, opacity: .6 })); v.position.set(0, .42, .3); p.userData.head.add(v);
  p.userData.torso.add(at(mesh(new THREE.BoxGeometry(.42, .4, .3), 0x111118), 0, .36, 0)); const b = scrCard(.22, .07, (g, w, h) => { g.fillStyle = '#111118'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 ${h * .8}px Nunito`; g.textAlign = 'center'; g.fillText('POLICE', w / 2, h * .82); }, 128); b.position.set(0, .45, .152); p.userData.torso.add(b); return p; }
function shield(p) { const s = new THREE.Group(); const m = mesh(new THREE.BoxGeometry(.62, 1.05, .04), 0x14141a); s.add(m); const t = scrCard(.5, .14, (g, w, h) => { g.fillStyle = '#14141a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = `900 ${h * .78}px Nunito`; g.textAlign = 'center'; g.fillText('POLICE', w / 2, h * .8); }, 256); t.position.set(0, .2, .022); s.add(t);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(.4, .14), new THREE.MeshStandardMaterial({ color: 0x8ab0d0, transparent: true, opacity: .5 })); w.position.set(0, .4, .022); s.add(w); p.add(s); s.position.set(0, .95, .38); return s; }
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function scrCard(w, h, draw, res = 256) { const t = ctex(res, Math.round(res * h / w), (g, W_, H_) => draw(g, W_, H_)); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t })); }

// test line-up
shot(0, 900, () => { const sc = roomLP(0xdfeef2, 0xd8d0c4, 0xdfeef2); const ppl = [person(HERO), docDress(person(DOC)), copDress(person(COP)), person(GUY)]; ppl.forEach((p, i) => { sc.add(p); p.position.set(-1.2 + i * .8, 0, -.6); });
  shield(ppl[2]);
  return t => { const fs = ['smug', 'calm', 'mad', 'shock']; ppl.forEach((p, i) => { p.setFace(fs[i]); pose(p, {}); }); if (t < 5) camAt(-.8, 1.4, 3.2, -.8, 1.05, -.6, 46, t, 0); else if (t < 10) camAt(.8, 1.4, 3.2, .8, 1.05, -.6, 46, t, 0); else { const c = HP(ppl[0]); camAt(c.x + .15, c.y - .1, c.z + 1.25, c.x, c.y - .25, c.z, 40, t, 0); } }; });

window.__BLEEPS = [];
const built = new Map();
function renderAt(t) { window.__T = t; let i = SH.findIndex((s, k) => t >= s.a && (k + 1 >= SH.length || t < SH[k + 1].a)); if (i < 0) i = 0; const s = SH[i];
  if (!built.has(i)) { for (const k of [...built.keys()]) if (k < i - 1) built.delete(k); const up = s.build(); built.set(i, { up, sc: window.__sc }); }
  const B = built.get(i); B.up(t - s.a); renderer.render(B.sc, cam); og.filter = 'saturate(1.12) contrast(1.04)'; og.drawImage(renderer.domElement, 0, 0); og.filter = 'none'; caption(t); }
window.renderTime = t => { renderAt(t); return out.toDataURL('image/jpeg', .9); };
window.renderFrame = i => { renderAt(i / FPS); return out.toDataURL('image/jpeg', .92); };
window.frameCount = NF; window.ready = true;
