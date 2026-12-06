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
    ${(() => { const ah = Math.min(220, h - 70), k = ah / 220; return `<path d="M-120 0 V${-ah + 70} Q-120 ${-ah} 0 ${-ah} Q120 ${-ah} 120 ${-ah + 70} V0Z" fill="#253042" stroke="${INK}" stroke-width="7"/>` +
      stripColors.concat(stripColors).slice(0, 9).map((c, i) => `<path d="M${-96 + i * 24} ${-ah + 24} v${(90 + (i % 3) * 16) * k}" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`).join(''); })()}`;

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

  // 9 — "That's the part almost nobody notices."
  S.push({ start: 22.0, end: 24.55, draw: (t) => {
    let s = sky() + ground(560);
    s += g(washBuilding(460, 250), { x: 400, y: 560, s: .9 });
    // people walking past without looking
    for (let i = 0; i < 4; i++) { const x = ((t - 22) * 90 + i * 230) % 1300 - 40; s += g(`<circle cy="-120" r="20" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M0 -100 V-50 M0 -50 L-16 0 M0 -50 L16 0 M0 -88 L-18 -60 M0 -88 L18 -60" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`, { x, y: 660, s: .9 }); }
    // magnifier
    const k = pop(t, 22.3);
    s += g(`<line x1="70" y1="70" x2="160" y2="160" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><circle r="100" fill="#bfe8ff" fill-opacity=".55" stroke="${INK}" stroke-width="12"/><text y="30" font-family="Lucky" font-size="90" text-anchor="middle" fill="#2e9e44" stroke="${INK}" stroke-width="5" paint-order="stroke">$</text>`, { x: 470, y: 310, s: k, r: -8 });
    s += coinSVG({ expr: 'smug', pose: 'point', x: 1020, y: 380, scale: 1.05, flip: true });
    s += caption(t, 23.08, 'NOBODY NOTICES', { y: 100 });
    return s;
  } });

  // 10 — "The modern car wash isn't really selling clean cars."
  S.push({ start: 24.55, end: 27.6, draw: (t) => {
    let s = `<rect width="1280" height="720" fill="#fff6dd"/>`;
    s += g(`<rect x="-300" y="-20" width="600" height="40" rx="8" fill="#d9a066" stroke="${INK}" stroke-width="6"/>`, { x: 640, y: 560 });
    s += g(carSide('#3b7be8'), { x: 640, y: 540, s: 2.6 * pop(t, 24.6) });
    for (let i = 0; i < 4; i++) s += g(`<path d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7Z" fill="#fff" stroke="${INK}" stroke-width="3"/>`, { x: 470 + i * 110, y: 300 + (i % 2) * 50, s: .7 + .4 * Math.sin(t * 7 + i) });
    s += g(`<path d="M0 0 L60 -40 H200 V40 H60Z" fill="#ffd23f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="40" r="9" fill="#fff" stroke="${INK}" stroke-width="4"/><text x="128" y="16" font-family="Lucky" font-size="40" text-anchor="middle" fill="${INK}">$15</text>`, { x: 880, y: 330, r: 12, s: pop(t, 25.3) });
    s += g(redX(t, 26.6, 230), { x: 640, y: 420 });
    s += caption(t, 26.0, 'CLEAN CARS?', { y: 110 });
    return s;
  } });

  // 11 — "It's selling a monthly subscription to clean cars."
  S.push({ start: 27.6, end: 30.6, draw: (t) => {
    let s = `<rect width="1280" height="720" fill="#a46cff"/>`;
    for (let i = 0; i < 8; i++) s += `<circle cx="${(i * 197) % 1280}" cy="${(i * 131) % 720}" r="${60 + (i % 3) * 30}" fill="#fff" opacity=".08"/>`;
    const phone = `<rect x="-160" y="-290" width="320" height="580" rx="40" fill="${INK}"/><rect x="-140" y="-262" width="280" height="524" rx="24" fill="#fff"/>
      <rect x="-140" y="-262" width="280" height="110" rx="24" fill="#19b5a5"/><text y="-195" font-family="Lucky" font-size="34" text-anchor="middle" fill="#fff" stroke="${INK}" stroke-width="2" paint-order="stroke">SUDS CLUB</text>
      <text y="-90" font-family="Anton" font-size="70" text-anchor="middle" fill="${INK}">$30</text><text y="-50" font-family="Marker" font-size="30" text-anchor="middle" fill="#555">per month</text>
      <g transform="translate(0 70) rotate(${(t - 27.6) * 220})"><path d="M-50 0 A50 50 0 1 1 0 50" fill="none" stroke="#2e9e44" stroke-width="12" stroke-linecap="round"/><path d="M0 50 l22 -14 M0 50 l18 20" stroke="#2e9e44" stroke-width="12" stroke-linecap="round"/></g>
      <text y="180" font-family="Marker" font-size="30" text-anchor="middle" fill="${INK}">auto-renews</text>`;
    s += g(phone, { x: 420, y: 380, s: pop(t, 27.7), r: -5 });
    s += coinSVG({ expr: 'happy', pose: 'cheer', x: 930, y: 430, scale: 1.1 });
    s += caption(t, 28.62, 'SUBSCRIPTION', { x: 900, y: 110, color: '#ffd23f' });
    return s;
  } });

  // 12 — "And the difference between those two things…"
  S.push({ start: 30.6, end: 33.0, draw: (t) => {
    let s = `<rect width="640" height="720" fill="#e6f7ff"/><rect x="640" width="640" height="720" fill="#e7f8e3"/><path d="M640 0 V720" stroke="${INK}" stroke-width="8"/>`;
    s += g(card(360, 300) + g(carSide('#3b7be8'), { y: 20, s: 1.1 }) + g(label('$15 once', 52), { y: 110 }), { x: 320, y: 380, s: pop(t, 30.7) });
    s += g(card(360, 300) + `<text y="-20" font-family="Anton" font-size="96" text-anchor="middle" fill="#2e9e44">$30</text>` + g(label('every month', 46), { y: 60 }) + g(label('forever...', 34, '#777'), { y: 110 }), { x: 960, y: 380, s: pop(t, 31.3) });
    s += g(`<circle r="56" fill="#ffd23f" stroke="${INK}" stroke-width="7"/><text y="26" font-family="Lucky" font-size="72" text-anchor="middle" fill="${INK}">≠</text>`, { x: 640, y: 380, s: pop(t, 31.85) });
    s += caption(t, 30.9, 'THE DIFFERENCE', { y: 100 });
    return s;
  } });

  // 13 — "…is the reason Wall Street has spent billions of dollars buying up buildings that spray water on Hondas."
  S.push({ start: 33.0, end: 37.95, draw: (t) => {
    let s = sky('#2b3d63', '#7a8fb8');
    [[60, 260, 140], [210, 160, 150], [370, 300, 120], [900, 220, 140], [1050, 140, 150], [1190, 280, 120]].forEach(([x, y, w], i) => {
      s += `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${720 - y}" fill="${i % 2 ? '#39486b' : '#2f3c5a'}" stroke="${INK}" stroke-width="6"/>`;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) s += `<rect x="${x - w / 2 + 18 + c * (w - 36) / 3}" y="${y + 24 + r * 54}" width="${(w - 36) / 3 - 10}" height="30" fill="${(r + c + i) % 3 ? '#ffe28a' : '#56658a'}"/>`;
    });
    s += g(`<rect x="-110" y="-28" width="220" height="56" rx="6" fill="#2e9e44" stroke="${INK}" stroke-width="5"/><text y="14" font-family="Anton" font-size="38" text-anchor="middle" fill="#fff">WALL ST</text><rect x="-6" y="28" width="12" height="160" fill="#888" stroke="${INK}" stroke-width="4"/>`, { x: 640, y: 470, s: pop(t, 33.15) });
    // giant money bag
    s += g(`<path d="M-120 60 Q-140 -60 -40 -90 L-60 -140 H60 L40 -90 Q140 -60 120 60 Q100 120 0 120 Q-100 120 -120 60Z" fill="#c8a05a" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><text y="40" font-family="Lucky" font-size="110" text-anchor="middle" fill="#2e9e44" stroke="${INK}" stroke-width="6" paint-order="stroke">$</text>`, { x: 640, y: 250, s: pop(t, 34.1) * .9 });
    // claw lifting little car washes after "buying up"
    if (t > 35.2) {
      const lift = easeOut((t - 35.2) / .8) * 140;
      [[330, 0], [950, .25]].forEach(([x, d]) => {
        const l = easeOut((t - 35.2 - d) / .8) * 140;
        s += `<path d="M${x} 0 V${470 - l}" stroke="${INK}" stroke-width="6"/>`;
        let wash = washBuilding(300, 170, 'WASH');
        wash += g(carSide(['#e83b3b', '#3b7be8'][d ? 1 : 0]), { x: 0, y: 0, s: 1.1 });
        if (t > 36.42) wash += [...Array(5)].map((_, k) => `<path d="M${-60 + k * 30} -40 q-10 ${30 + ((t * 8 + k) % 3) * 6} 0 60" stroke="#5cc4ff" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('');
        s += g(`<path d="M-40 -220 L0 -190 L40 -220" stroke="${INK}" stroke-width="8" fill="none"/>` + wash, { x, y: 660 - l, s: .55 });
      });
    }
    s += caption(t, 34.12, 'BILLIONS', { y: 90, color: '#7dff9b', size: 100 });
    s += caption(t, 37.0, 'ON HONDAS', { y: 650, size: 60, rot: 3 });
    return s;
  } });

  // 14 — "So how does a car wash actually make money?"
  S.push({ start: 37.95, end: 40.9, draw: (t) => {
    let s = `<rect width="1280" height="720" fill="#ffe28a"/>`;
    s += coinSVG({ expr: 'neutral', pose: 'think', x: 380, y: 400, scale: 1.4 });
    [[820, 260, 1.4, 38.5], [990, 200, 1, 39.3], [1100, 340, .8, 39.8]].forEach(([x, y, sc, t0]) => s += g(`<text font-family="Lucky" font-size="150" text-anchor="middle" fill="#fff" stroke="${INK}" stroke-width="10" paint-order="stroke">?</text>`, { x, y, s: sc * pop(t, t0), r: Math.sin(t * 3 + x) * 8 }));
    s += g(washBuilding(400, 220), { x: 900, y: 680, s: .8 });
    s += caption(t, 39.76, 'HOW DOES IT MAKE MONEY?', { y: 90, size: 64 });
    return s;
  } });

  // 15 — "What does it cost to build one?"
  S.push({ start: 40.9, end: 42.5, draw: (t) => {
    let s = sky('#7fd0ff', '#e6f7ff') + ground(600, '#c99a5b', false);
    // crane
    s += `<path d="M200 600 V120 M200 140 H760 M200 120 L240 160 M700 140 V${260 + Math.sin(t * 2) * 10}" stroke="#f2a51f" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M200 600 V120 M200 140 H760" stroke="${INK}" stroke-width="4" fill="none"/>`;
    s += `<rect x="640" y="${270 + Math.sin(t * 2) * 10}" width="120" height="60" fill="#9aa3ad" stroke="${INK}" stroke-width="5"/>`;
    // half-built frame
    s += `<path d="M560 600 V420 H1100 V600 M700 420 V600 M840 420 V600 M980 420 V600" stroke="${INK}" stroke-width="10" fill="none"/>`;
    s += g(`<path d="M0 0 L60 -44 H250 V44 H60Z" fill="#ffd23f" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="40" r="10" fill="#fff" stroke="${INK}" stroke-width="4"/><text x="155" y="18" font-family="Lucky" font-size="48" text-anchor="middle" fill="${INK}">$???</text>`, { x: 820, y: 300, r: -8, s: pop(t, 41.36) });
    s += caption(t, 41.36, 'WHAT DOES IT COST?', { y: 80, size: 70 });
    return s;
  } });

  // 16 — "And why are some of the biggest car wash companies in America quietly falling apart at the exact same time?"
  S.push({ start: 42.5, end: 48.4, draw: (t) => {
    let s = sky('#9aa3ad', '#dfe3e8') + ground(600, '#7c848d', false);
    // US flag-ish banner
    s += g(`<rect x="-150" y="-50" width="300" height="100" fill="#fff" stroke="${INK}" stroke-width="5"/>` + [0, 1, 2].map(i => `<rect x="-150" y="${-50 + i * 33}" width="300" height="16" fill="#e8333b"/>`).join('') + `<rect x="-150" y="-50" width="110" height="60" fill="#3b7be8" stroke="${INK}" stroke-width="3"/>`, { x: 1100, y: 110, s: pop(t, 44.88) * .7 });
    [210, 640, 1070].forEach((x, i) => {
      const k = pop(t, 42.6 + i * .25);
      const fall = t > 45.84 + i * .15 ? easeOut((t - 45.84 - i * .15) / .6) : 0;
      let b = washBuilding(300, 190, ['ZOOM', 'BUBBLY', 'SPLASH'][i]);
      if (fall) b += `<path d="M-60 -190 L-20 -120 L-50 -70 L-10 0" stroke="${INK}" stroke-width="6" fill="none"/>`;
      s += g(b, { x, y: 600, s: .66 * k, r: fall * (i % 2 ? 7 : -6) });
    });
    // falling chart
    if (t > 45.3) { const p = clamp((t - 45.3) / 1.2); s += `<polyline points="${[...Array(7)].map((_, i) => `${820 + i * 40},${240 + i * i * 6 * p + Math.sin(i * 2) * 10}`).join(' ')}" fill="none" stroke="#e8333b" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`; }
    s += caption(t, 45.84, 'FALLING APART', { y: 110, color: '#ff6b6b' });
    return s;
  } });

  // 17 — "Let's break it down."
  S.push({ start: 48.4, end: 49.7, draw: (t) => {
    let s = `<rect width="1280" height="720" fill="#19b5a5"/>`;
    for (let i = 0; i < 12; i++) s += `<path d="M640 400 L${640 + 1200 * Math.cos(i * .5236 + t)} ${400 + 1200 * Math.sin(i * .5236 + t)} L${640 + 1200 * Math.cos(i * .5236 + .25 + t)} ${400 + 1200 * Math.sin(i * .5236 + .25 + t)}Z" fill="#fff" opacity=".12"/>`;
    s += coinSVG({ expr: 'happy', pose: 'cheer', x: 640, y: 440, scale: 1.35 * pop(t, 48.4, .3) });
    s += caption(t, 48.6, "LET'S BREAK IT DOWN", { y: 110, color: '#ffd23f' });
    return s;
  } });

  // 18 — "First, car wash isn't one business. It's at least four different businesses that happen to share the same soap."
  S.push({ start: 49.7, end: 56.0, draw: (t) => {
    let s = `<rect width="1280" height="720" fill="#fff6dd"/>`;
    const one = t < 52.4;
    if (one) {
      s += g(card(440, 400) + g(washBuilding(300, 170, 'CAR WASH'), { y: 160, s: .8 }), { x: 640, y: 410, s: pop(t, 49.8) });
      s += caption(t, 51.26, 'NOT ONE BUSINESS', { y: 110 });
    } else {
      const types = [['SELF-SERVE', '#5cc4ff'], ['GAS STATION', '#ffd23f'], ['FULL-SERVICE', '#ff8a3d'], ['EXPRESS', '#ff4f7b']];
      types.forEach(([name, c], i) => {
        const x = 175 + i * 310, k = pop(t, 52.6 + i * .18);
        let art = `<rect x="-90" y="-80" width="180" height="120" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="-90" y="-80" width="180" height="26" fill="${c}" stroke="${INK}" stroke-width="5"/><path d="M-40 40 V-10 Q-40 -40 0 -40 Q40 -40 40 -10 V40Z" fill="#253042" stroke="${INK}" stroke-width="5"/>`;
        s += g(card(270, 300) + g(art, { y: -20 }) + `<rect x="-135" y="80" width="270" height="70" fill="${c}" stroke="${INK}" stroke-width="6"/>` + g(label(name, 32), { y: 126 }), { x, y: 360, s: k * .95 });
      });
      s += caption(t, 52.6, '4 DIFFERENT BUSINESSES', { y: 100, size: 72 });
      if (t > 54.9) s += g(`<rect x="-55" y="-70" width="110" height="150" rx="22" fill="#5cc4ff" stroke="${INK}" stroke-width="7"/><rect x="-25" y="-100" width="50" height="34" fill="#fff" stroke="${INK}" stroke-width="6"/><text y="30" font-family="Lucky" font-size="36" text-anchor="middle" fill="#fff" stroke="${INK}" stroke-width="3" paint-order="stroke">SOAP</text>` + g(bubble(18), { x: 60, y: -110 }) + g(bubble(12), { x: 90, y: -150 }), { x: 640, y: 610, s: pop(t, 55.0) * .8 });
    }
    return s;
  } });

  window.SCENES = S;
  window.renderAt = (t) => {
    const sc = S.find(s => t >= s.start && t < s.end) || S[S.length - 1];
    document.getElementById('s').innerHTML = sc.draw(t);
  };
})();
