// Episode 1 scenes. Times are seconds in audio/trimmed.mp3 (word cues from audio/words.json).
(function () {
  const { INK, clamp, easeOut, easeInOut, pop, fade, lerp, g, caption, sky, ground, cloud, carSide, bill, bubble, redX, card, label, cam } = KIT;
  const CARS = ['#e83b3b', '#3b7be8', '#f2c230', '#2fb36b', '#a46cff', '#ff8a3d', '#ececec', '#4b4f58', '#ff4f7b', '#19b5a5'];
  const stripColors = ['#ff4f7b', '#ffd23f', '#19b5a5', '#5cc4ff', '#a46cff', '#ff8a3d'];

  const washBuilding = (w = 560, h = 300, sign = 'SUDS EXPRESS') => `
    <rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="#fff" stroke="${INK}" stroke-width="7"/>
    <rect x="${-w / 2}" y="${-h}" width="${w}" height="50" fill="#19b5a5" stroke="${INK}" stroke-width="7"/>
    <rect x="-200" y="${-h - 86}" width="400" height="80" rx="14" fill="#ff4f7b" stroke="${INK}" stroke-width="7"/>
    <text x="0" y="${-h - 28}" font-family="Lucky" font-size="50" text-anchor="middle" fill="#fff" stroke="${INK}" stroke-width="3" paint-order="stroke">${sign}</text>
    <path d="M-120 0 V-150 Q-120 -220 0 -220 Q120 -220 120 -150 V0Z" fill="#253042" stroke="${INK}" stroke-width="7"/>
    ${stripColors.concat(stripColors).slice(0, 9).map((c, i) => `<path d="M${-96 + i * 24} -196 v${90 + (i % 3) * 16}" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`).join('')}`;

  const S = [];

  // 1 — "Every Saturday morning, there's a line of cars wrapped around a building…"
  S.push({ start: 0, end: 3.06, draw: (t) => {
    let s = sky() + cloud(160, 120, .9) + cloud(1050, 90, .7);
    s += `<circle cx="1140" cy="170" r="52" fill="#ffd23f" stroke="${INK}" stroke-width="6"/>`;
    s += ground(560);
    // back row (wrapped around, facing left, smaller) — drawn first so the building hides it
    for (let i = 0; i < 7; i++) { const x = 700 - i * 150 + (t * 14); s += g(carSide(CARS[(i + 4) % 10], {}), { x, y: 548, s: -.62 }).replace('scale(-0.62)', 'scale(-0.62 0.62)'); }
    s += g(washBuilding(), { x: 930, y: 560 });
    // front row creeping toward the arch
    for (let i = 0; i < 6; i++) { const x = 740 - i * 175 + Math.min(t, 3) * 10; const k = pop(t, .12 * i, .3); s += g(carSide(CARS[i]), { x, y: 690, s: .95 * k }); }
    s = cam(s, t, 3.06, { from: 1.08, to: 1.0, ox: 700, oy: 420 });
    s += caption(t, .3, 'EVERY SATURDAY', { y: 92 });
    return s;
  } });

  // 2 — "…that sells no products, has no shelves, and barely has any employees."
  S.push({ start: 3.06, end: 7.5, draw: (t) => {
    let s = `<rect width="1280" height="720" fill="#fff6dd"/>` + `<path d="M0 560 H1280" stroke="${INK}" stroke-width="6"/>`;
    const items = [
      { x: 260, t0: 3.5, x0: 3.84, title: 'PRODUCTS', art: `<rect x="-55" y="-40" width="110" height="80" fill="#d9a066" stroke="${INK}" stroke-width="6"/><path d="M-55 -40 L0 -10 L55 -40 M0 -10 V40" stroke="${INK}" stroke-width="5" fill="none"/>` },
      { x: 640, t0: 4.5, x0: 4.96, title: 'SHELVES', art: `<rect x="-70" y="-70" width="140" height="140" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M-70 -24 H70 M-70 24 H70" stroke="${INK}" stroke-width="6"/><rect x="-50" y="-60" width="22" height="34" fill="#ff4f7b" stroke="${INK}" stroke-width="4"/><rect x="10" y="-12" width="22" height="34" fill="#5cc4ff" stroke="${INK}" stroke-width="4"/>` },
      { x: 1020, t0: 5.5, x0: null, title: 'EMPLOYEES', art: `<circle cx="0" cy="-34" r="18" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M0 -16 V30 M0 30 L-16 66 M0 30 L16 66 M0 0 L-24 20 M0 0 L24 20" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` },
    ];
    for (const it of items) {
      const k = pop(t, it.t0);
      if (!k) continue;
      let inner = card(300, 340) + g(it.art, { y: -30 }) + g(label(it.title, 40), { y: 130 });
      if (it.x0) inner += g(redX(t, it.x0, 110), { y: 0 });
      else { // "barely": shrink the one employee and add a tag
        inner = card(300, 340) + g(it.art, { y: -10, s: lerp(1, .45, easeOut((t - 6.2) / .4)) }) + g(label(it.title, 40), { y: 130 });
        if (t > 6.3) inner += g(`<rect x="-80" y="-24" width="160" height="48" rx="10" fill="#ffd23f" stroke="${INK}" stroke-width="5"/>` + label('BARELY', 34).replace('<text', '<text y="12"'), { y: -120, r: 8, s: pop(t, 6.3) });
      }
      s += g(inner, { x: it.x, y: 340, s: k });
    }
    return s;
  } });

  // 3 — "People sit in that line for 20 minutes."
  S.push({ start: 7.5, end: 9.55, draw: (t) => {
    let s = sky('#7fd0ff', '#e6f7ff') + ground(560);
    const lt = t - 7.5;
    s += g(carSide('#3b7be8', { driver: true }), { x: 520, y: 640, s: 2.3 });
    // clock
    const ang = lt * 160;
    s += g(`<circle r="110" fill="#fff" stroke="${INK}" stroke-width="8"/>` +
      [...Array(12)].map((_, i) => `<line x1="0" y1="-92" x2="0" y2="-78" stroke="${INK}" stroke-width="6" transform="rotate(${i * 30})"/>`).join('') +
      `<line x1="0" y1="0" x2="0" y2="-70" stroke="${INK}" stroke-width="8" stroke-linecap="round" transform="rotate(${ang})"/><line x1="0" y1="0" x2="0" y2="-45" stroke="#e8333b" stroke-width="8" stroke-linecap="round" transform="rotate(${ang / 12 + 40})"/><circle r="9" fill="${INK}"/>`,
      { x: 1040, y: 280, s: pop(t, 7.6) });
    s += g(`<text font-family="Lucky" font-size="70" fill="#ffd23f" stroke="${INK}" stroke-width="12" paint-order="stroke" y="-10" x="18">z</text><text font-family="Lucky" font-size="50" fill="#ffd23f" stroke="${INK}" stroke-width="10" paint-order="stroke" x="60" y="-60">z</text>`, { x: 560, y: 380, o: fade(t, 8.2) });
    s = cam(s, lt, 2.05, { from: 1, to: 1.05 });
    s += caption(t, 8.62, '20 MINUTES', { y: 100 });
    return s;
  } });

  // 4 — "They pay $15."
  S.push({ start: 9.55, end: 11.05, draw: (t) => {
    let s = `<rect width="1280" height="720" fill="#ffe28a"/>`;
    for (let i = 0; i < 16; i++) s += `<path d="M640 380 L${640 + 1200 * Math.cos(i * .3927 + t * .3)} ${380 + 1200 * Math.sin(i * .3927 + t * .3)} L${640 + 1200 * Math.cos(i * .3927 + .2 + t * .3)} ${380 + 1200 * Math.sin(i * .3927 + .2 + t * .3)}Z" fill="#fff" opacity=".35"/>`;
    // kiosk
    s += g(`<rect x="-110" y="-230" width="220" height="460" rx="24" fill="#19b5a5" stroke="${INK}" stroke-width="8"/>
      <rect x="-80" y="-190" width="160" height="120" rx="10" fill="#253042" stroke="${INK}" stroke-width="6"/>
      <text y="-110" font-family="Anton" font-size="64" text-anchor="middle" fill="#7dff9b">$15</text>
      <rect x="-60" y="-30" width="120" height="16" rx="8" fill="${INK}"/>
      <rect x="-70" y="40" width="140" height="80" rx="10" fill="#fff" stroke="${INK}" stroke-width="5"/>`, { x: 470, y: 400, s: pop(t, 9.55, .25) });
    s += coinSVG({ expr: t > 9.95 ? 'shocked' : 'neutral', pose: t > 9.95 ? 'shrug' : 'idle', x: 860, y: 380, scale: 1.25 });
    s += caption(t, 9.86, '$15', { x: 880, y: 120, size: 130, color: '#7dff9b', rot: 5 });
    return s;
  } });

  // 5 — "They roll through a tunnel of soap and spinning foam for about three minutes, and then they drive away."
  S.push({ start: 11.05, end: 16.2, draw: (t) => {
    const lt = t - 11.05;
    let s = `<rect width="1280" height="720" fill="#253042"/>`;
    s += `<rect x="-20" y="600" width="1320" height="140" fill="#4b5566" stroke="${INK}" stroke-width="6"/>`;
    // conveyor rollers
    for (let i = 0; i < 26; i++) s += `<circle cx="${(i * 52 + lt * 60) % 1352 - 20}" cy="612" r="8" fill="#9aa3ad" stroke="${INK}" stroke-width="3"/>`;
    // car moves across
    const cx = lt < 4.2 ? lerp(80, 1000, lt / 4.2) : lerp(1000, 1500, Math.pow((lt - 4.2) / .95, 2));
    // foam arches (behind car)
    [260, 640, 1020].forEach((x, i) => { s += `<path d="M${x - 70} 600 V260 Q${x} 200 ${x + 70} 260 V600" fill="none" stroke="#9aa3ad" stroke-width="16"/>`; });
    // spinning foam brushes (behind the car)
    [330, 950].forEach((x, i) => {
      const r = lt * 300 * (i ? -1 : 1);
      s += g(`<circle r="92" fill="${stripColors[i * 2]}" opacity=".9" stroke="${INK}" stroke-width="6"/>` + [...Array(10)].map((_, k) => `<line x1="0" y1="0" x2="0" y2="-88" stroke="#fff" stroke-width="6" opacity=".7" transform="rotate(${k * 36})"/>`).join('') + `<circle r="16" fill="#fff" stroke="${INK}" stroke-width="5"/>`, { x, y: 470, r });
    });
    s += g(carSide('#e83b3b', { spin: lt * 400 }), { x: cx, y: 600, s: 1.9 });
    // hanging strips sway
    for (let i = 0; i < 18; i++) { const x = 520 + i * 14, sw = Math.sin(lt * 6 + i) * 10; s += `<path d="M${x} 150 q${sw} 80 ${sw * .6} 170" stroke="${stripColors[i % 6]}" stroke-width="12" stroke-linecap="round" fill="none"/>`; }
    // bubbles rising
    for (let i = 0; i < 22; i++) { const x = (i * 97) % 1280, y = 720 - ((lt * 120 + i * 53) % 760), r = 10 + (i % 4) * 6; s += g(bubble(r), { x, y }); }
    s += `<rect x="0" y="0" width="1280" height="150" fill="#1b2230"/>`;
    // stopwatch "3 MIN"
    if (t > 13.9) s += g(`<circle r="78" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="-14" y="-104" width="28" height="22" rx="4" fill="${INK}"/><text y="18" font-family="Lucky" font-size="54" text-anchor="middle" fill="${INK}">3:00</text>`, { x: 1110, y: 110, s: pop(t, 13.95) });
    s += caption(t, 11.4, 'SOAP + FOAM', { x: 470, y: 80, size: 70 });
    s += caption(t, 15.3, 'BYE!', { x: 1120, y: 300, size: 80, rot: 6 });
    return s;
  } });

  // 6 — "And most of them will be back next week."
  S.push({ start: 16.2, end: 18.25, draw: (t) => {
    let s = `<rect width="1280" height="720" fill="#e6f7ff"/>`;
    const k = pop(t, 16.2, .3);
    let cal = `<rect x="-330" y="-230" width="660" height="460" rx="20" fill="#fff" stroke="${INK}" stroke-width="8"/><rect x="-330" y="-230" width="660" height="90" rx="20" fill="#ff4f7b" stroke="${INK}" stroke-width="8"/>
      <text y="-168" font-family="Lucky" font-size="52" text-anchor="middle" fill="#fff" stroke="${INK}" stroke-width="3" paint-order="stroke">THIS MONTH</text>`;
    ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach((d, i) => cal += `<text x="${-270 + i * 90}" y="-100" font-family="Anton" font-size="30" text-anchor="middle" fill="${INK}">${d}</text>`);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) cal += `<rect x="${-305 + c * 90}" y="${-80 + r * 76}" width="70" height="60" rx="8" fill="${c >= 5 ? '#fff3c4' : '#f2f4f7'}" stroke="#c5cbd3" stroke-width="3"/>`;
    // car icon on this saturday (row 0), circle next saturday (row 1)
    cal += g(carSide('#e83b3b'), { x: -270 + 5 * 90, y: -32, s: .38 });
    if (t > 17.3) { const p = clamp((t - 17.3) / .35); cal += `<circle cx="${-270 + 5 * 90}" cy="${-50 + 76}" r="44" fill="none" stroke="#e8333b" stroke-width="8" stroke-dasharray="${p * 280} 300" transform="rotate(-90 ${-270 + 5 * 90} ${-50 + 76})"/>`; cal += g(carSide('#e83b3b'), { x: -270 + 5 * 90, y: 44, s: .38 * pop(t, 17.5) }); }
    s += g(cal, { x: 560, y: 380, s: k });
    s += coinSVG({ expr: 'neutral', pose: 'point', x: 1080, y: 380, scale: .95, flip: true });
    s += caption(t, 17.3, 'NEXT WEEK', { x: 1060, y: 120, rot: 4 });
    return s;
  } });

  // 7 — "Not because their car got dirty again."
  S.push({ start: 18.25, end: 20.35, draw: (t) => {
    let s = sky('#9fdcff', '#eefaff') + ground(580, '#c9ced6', false);
    s += g(carSide('#e83b3b'), { x: 470, y: 660, s: 2.4 });
    for (let i = 0; i < 5; i++) { const a = (Math.sin(t * 8 + i * 2) + 1) / 2; s += g(`<path d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7Z" fill="#fff" stroke="${INK}" stroke-width="3"/>`, { x: 300 + i * 90, y: 420 + (i % 2) * 60, s: .6 + a * .6 }); }
    // thought: mud splat crossed out
    const th = `<ellipse rx="150" ry="110" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M-40 -30 q20 -40 50 -10 q40 -20 40 20 q30 30 -10 50 q-20 30 -50 0 q-40 0 -30 -30 q-30 -20 0 -30Z" fill="#8a5a2b" stroke="${INK}" stroke-width="5"/>` + redX(t, 19.4, 80);
    s += g(th, { x: 1010, y: 230, s: pop(t, 18.5) });
    s += g(`<circle r="20" fill="#fff" stroke="${INK}" stroke-width="5"/>`, { x: 860, y: 370, s: pop(t, 18.4) });
    s += caption(t, 19.42, 'DIRTY?', { x: 1010, y: 410, size: 70, rot: -4 });
    return s;
  } });

  // 8 — "Because they already paid."
  S.push({ start: 20.35, end: 22.0, draw: (t) => {
    let s = `<rect width="1280" height="720" fill="#2e9e44"/>`;
    for (let i = 0; i < 14; i++) { const x = (i * 131) % 1280, y = ((t - 20.35) * 260 + i * 97) % 820 - 80; s += g(bill(.9), { x, y, r: i * 23 + t * 40, o: .55 }); }
    const card2 = `<rect x="-170" y="-105" width="340" height="210" rx="20" fill="#ffd23f" stroke="${INK}" stroke-width="7"/>
      <text x="0" y="-45" font-family="Lucky" font-size="40" text-anchor="middle" fill="${INK}">UNLIMITED</text>
      <text x="0" y="0" font-family="Lucky" font-size="40" text-anchor="middle" fill="${INK}">WASH CLUB</text>
      <rect x="-120" y="30" width="240" height="50" rx="10" fill="#fff" stroke="${INK}" stroke-width="5"/>
      <text x="0" y="66" font-family="Anton" font-size="32" text-anchor="middle" fill="#2e9e44">PAID ✓ $30/mo</text>`;
    s += g(card2, { x: 420, y: 400, r: -8, s: pop(t, 20.4) });
    s += coinSVG({ expr: 'smug', pose: 'point', x: 960, y: 400, scale: 1.2, flip: true });
    s += caption(t, 20.88, 'ALREADY PAID', { x: 640, y: 110, size: 96, color: '#ffd23f' });
    return s;
  } });

  window.SCENES = S;
  window.renderAt = (t) => {
    const sc = S.find(s => t >= s.start && t < s.end) || S[S.length - 1];
    document.getElementById('s').innerHTML = sc.draw(t);
  };
})();
