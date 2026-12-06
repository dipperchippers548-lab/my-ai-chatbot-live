// Prop library. Every prop is drawn around (0,0) and returns an SVG string.
(function (root) {
  const { INK, g, carSide, bill, bubble } = KIT;
  const st = (w = 6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const T = (x, y, txt, size = 36, fill = INK, font = 'Lucky', anchor = 'middle') => `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" text-anchor="${anchor}" fill="${fill}">${txt}</text>`;
  const STRIPS = ['#ff4f7b', '#ffd23f', '#19b5a5', '#5cc4ff', '#a46cff', '#ff8a3d'];

  const A = {};
  A.T = T;
  A.wash = (w = 560, h = 300, sign = 'SUDS EXPRESS', signColor = '#ff4f7b') => {
    const ah = Math.min(220, h - 70), k = ah / 220;
    return `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="#fff" ${st(7)}/>
    <rect x="${-w / 2}" y="${-h}" width="${w}" height="50" fill="#19b5a5" ${st(7)}/>
    <rect x="-200" y="${-h - 86}" width="400" height="80" rx="14" fill="${signColor}" ${st(7)}/>
    <text x="0" y="${-h - 28}" font-family="Lucky" font-size="50" text-anchor="middle" fill="#fff" stroke="${INK}" stroke-width="3" paint-order="stroke">${sign}</text>
    <path d="M-120 0 V${-ah + 70} Q-120 ${-ah} 0 ${-ah} Q120 ${-ah} 120 ${-ah + 70} V0Z" fill="#253042" ${st(7)}/>` +
      STRIPS.concat(STRIPS).slice(0, 9).map((c, i) => `<path d="M${-96 + i * 24} ${-ah + 24} v${(90 + (i % 3) * 16) * k}" stroke="${c}" stroke-width="14" stroke-linecap="round"/>`).join('');
  };
  // bean person: colored capsule with dot eyes
  A.bean = (color = '#5cc4ff', { hat = null, mood = 'neutral', tie = false, armUp = false, prop = '' } = {}) => {
    let s = `<path d="M-30 60 V75 M30 60 V75" ${st(8)}/>`;
    s += `<path d="M-46 0 ${armUp ? 'L-80 -60' : 'L-74 40'} M46 0 L74 40" ${st(7)}/>`;
    s += `<rect x="-50" y="-90" width="100" height="160" rx="50" fill="${color}" ${st(6)}/>`;
    s += `<circle cx="-16" cy="-45" r="6" fill="${INK}"/><circle cx="16" cy="-45" r="6" fill="${INK}"/>`;
    s += mood === 'happy' ? `<path d="M-16 -22 Q0 -8 16 -22" fill="none" ${st(5)}/>` : mood === 'sad' ? `<path d="M-16 -16 Q0 -28 16 -16" fill="none" ${st(5)}/>` : `<path d="M-12 -20 H12" ${st(5)}/>`;
    if (tie) s += `<path d="M0 0 L-10 10 L0 50 L10 10Z" fill="#e8333b" ${st(4)}/><path d="M-50 -2 Q0 20 50 -2" fill="none" ${st(4)}/>`;
    if (hat === 'top') s += `<rect x="-36" y="-150" width="72" height="62" fill="${INK}"/><rect x="-54" y="-94" width="108" height="12" rx="6" fill="${INK}"/><rect x="-36" y="-110" width="72" height="12" fill="#e8333b"/>`;
    if (hat === 'cap') s += `<path d="M-42 -80 Q-40 -120 0 -120 Q40 -120 42 -80Z" fill="#e8333b" ${st(5)}/><path d="M30 -84 H76" ${st(8)}/>`;
    if (hat === 'hard') s += `<path d="M-46 -78 Q-44 -126 0 -126 Q44 -126 46 -78Z" fill="#ffd23f" ${st(5)}/><path d="M-58 -78 H58" ${st(8)}/>`;
    return s + prop;
  };
  A.investor = (o = {}) => A.bean('#4b4f58', { hat: 'top', tie: true, ...o });
  A.cloud = (s = 1) => g(`<path d="M-60 20 Q-70 -10 -35 -12 Q-25 -40 5 -30 Q30 -48 48 -18 Q78 -16 70 20Z" fill="#fff" ${st(5)}/>`, { s });
  A.rainCloud = (t = 0, s = 1) => g(`<path d="M-110 30 Q-130 -20 -70 -24 Q-50 -80 10 -60 Q60 -96 92 -36 Q150 -30 132 30Z" fill="#8a94a3" ${st(7)}/>` +
    [...Array(9)].map((_, i) => { const y = 50 + ((t * 420 + i * 47) % 160); return `<path d="M${-96 + i * 24} ${y} l-8 22" stroke="#5cc4ff" stroke-width="7" stroke-linecap="round"/>`; }).join(''), { s });
  A.sun = (t = 0, s = 1) => g([...Array(10)].map((_, i) => `<path d="M0 -70 V-96" ${st(8)} stroke="#f2a51f" transform="rotate(${i * 36 + t * 30})"/>`).join('') + `<circle r="58" fill="#ffd23f" ${st(7)}/>`, { s });
  A.land = (label = '1 ACRE') => `<path d="M-260 60 L-200 -60 H200 L260 60Z" fill="#7ccf63" ${st(7)}/>` +
    [...Array(9)].map((_, i) => `<path d="M${-200 + i * 50} -60 V-90" ${st(6)}/>`).join('') + `<path d="M-200 -80 H200" ${st(5)}/>` + T(0, 18, label, 56, '#fff').replace('<text', `<text stroke="${INK}" stroke-width="4" paint-order="stroke"`);
  A.sign = (txt, color = '#fff', w = 220) => `<path d="M0 0 V120" ${st(10)}/><rect x="${-w / 2}" y="-70" width="${w}" height="80" rx="8" fill="${color}" ${st(6)}/>` + T(0, -15, txt, 44);
  A.store = (name = 'GROCERY', color = '#2e9e44') => `<rect x="-150" y="-160" width="300" height="160" fill="#fff" ${st(6)}/><rect x="-160" y="-200" width="320" height="50" fill="${color}" ${st(6)}/>` + T(0, -164, name, 34, '#fff') +
    `<rect x="-40" y="-90" width="80" height="90" fill="#bfe8ff" ${st(5)}/><rect x="-130" y="-120" width="70" height="60" fill="#bfe8ff" ${st(5)}/><rect x="60" y="-120" width="70" height="60" fill="#bfe8ff" ${st(5)}/>`;
  A.phone = (t = 0, ring = true) => g(`<rect x="-60" y="-110" width="120" height="220" rx="20" fill="${INK}"/><rect x="-48" y="-92" width="96" height="170" rx="8" fill="#e6f7ff"/>` + T(0, -40, 'CITY', 26) + T(0, -10, 'HALL', 26) + `<circle cy="40" r="20" fill="#2e9e44"/>` +
    (ring ? `<path d="M80 -60 q20 20 0 40 M100 -80 q34 40 0 80 M-80 -60 q-20 20 0 40 M-100 -80 q-34 40 0 80" fill="none" ${st(6)}/>` : ''), { r: ring ? Math.sin(t * 40) * 8 : 0 });
  A.shovel = () => `<path d="M0 -120 V40" stroke="#a0662f" stroke-width="14" stroke-linecap="round"/><path d="M-20 -130 H20" ${st(10)}/><path d="M-36 40 H36 L28 100 Q0 124 -28 100Z" fill="#9aa3ad" ${st(6)}/>`;
  A.tank = (fill = .6) => `<rect x="-120" y="-70" width="240" height="140" rx="30" fill="#fff" ${st(7)}/><rect x="-112" y="${-62 + 124 * (1 - fill)}" width="224" height="${124 * fill}" rx="24" fill="#5cc4ff"/><rect x="-120" y="-70" width="240" height="140" rx="30" fill="none" ${st(7)}/>`;
  A.recycle = (t = 0, s = 1) => g([0, 120, 240].map(a => `<g transform="rotate(${a + t * 90})"><path d="M-30 -52 A60 60 0 0 1 40 -46" fill="none" stroke="#2e9e44" stroke-width="14" stroke-linecap="round"/><path d="M40 -46 l-4 -24 M40 -46 l-24 4" stroke="#2e9e44" stroke-width="12" stroke-linecap="round"/></g>`).join(''), { s });
  A.heatFloor = (t = 0) => `<rect x="-200" y="0" width="400" height="40" fill="#e8333b" ${st(6)}/>` + [...Array(5)].map((_, i) => `<path d="M${-160 + i * 80} -10 q-14 -20 0 -40 q14 -20 0 -40" fill="none" stroke="#ff8a3d" stroke-width="8" stroke-linecap="round" opacity="${.5 + .5 * Math.sin(t * 6 + i)}"/>`).join('');
  A.drop = (c = '#5cc4ff') => `<path d="M0 -50 Q40 0 30 24 Q20 50 0 50 Q-20 50 -30 24 Q-40 0 0 -50Z" fill="${c}" ${st(6)}/><path d="M-12 10 q0 18 14 24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
  A.bottle = (c = '#ff4f7b', label = 'WAX') => `<rect x="-40" y="-50" width="80" height="110" rx="16" fill="${c}" ${st(6)}/><rect x="-16" y="-74" width="32" height="26" fill="#fff" ${st(5)}/>` + T(0, 20, label, 26, '#fff').replace('<text', `<text stroke="${INK}" stroke-width="3" paint-order="stroke"`);
  A.bolt = () => `<path d="M10 -70 L-40 10 H0 L-14 70 L40 -14 H2Z" fill="#ffd23f" ${st(6)}/>`;
  A.blower = (t = 0) => `<rect x="-90" y="-60" width="180" height="120" rx="20" fill="#9aa3ad" ${st(7)}/><circle r="44" fill="#253042" ${st(6)}/>` + g([0, 90, 180, 270].map(a => `<path d="M0 0 L-12 -40 Q0 -46 12 -40Z" fill="#c9ced6" transform="rotate(${a})"/>`).join(''), { r: t * 900 }) + [...Array(3)].map((_, i) => `<path d="M${-40 + i * 40} 76 q10 20 0 40" fill="none" stroke="#bfe8ff" stroke-width="7" stroke-linecap="round"/>`).join('');
  A.brush = (t = 0, c = '#ff4f7b') => g(`<circle r="70" fill="${c}" ${st(6)}/>` + [...Array(10)].map((_, k) => `<line x1="0" y1="0" x2="0" y2="-66" stroke="#fff" stroke-width="5" opacity=".7" transform="rotate(${k * 36})"/>`).join('') + `<circle r="12" fill="#fff" ${st(5)}/>`, { r: t * 300 });
  A.conveyor = (t = 0) => `<rect x="-200" y="-20" width="400" height="40" rx="20" fill="#4b5566" ${st(6)}/>` + [...Array(8)].map((_, i) => `<circle cx="${-175 + ((i * 50 + t * 80) % 400)}" cy="0" r="9" fill="#c9ced6" ${st(3)}/>`).join('');
  A.kiosk = (screen = '$15') => `<rect x="-70" y="-150" width="140" height="300" rx="18" fill="#19b5a5" ${st(7)}/><rect x="-50" y="-124" width="100" height="74" rx="8" fill="#253042" ${st(5)}/>` + T(0, -74, screen, 38, '#7dff9b', 'Anton') + `<circle cx="0" cy="-170" r="18" fill="#253042" ${st(5)}/><circle cx="0" cy="-170" r="7" fill="#5cc4ff"/><rect x="-40" y="-20" width="80" height="12" rx="6" fill="${INK}"/>`;
  A.camera = () => `<rect x="-60" y="-34" width="120" height="68" rx="12" fill="#c9ced6" ${st(6)}/><circle cx="30" r="22" fill="#253042" ${st(5)}/><circle cx="30" r="8" fill="#5cc4ff"/><path d="M-30 34 V90" ${st(8)}/><circle cx="-40" cy="-16" r="6" fill="#e8333b"/>`;
  A.plate = (txt = 'SUDS 1') => `<rect x="-80" y="-34" width="160" height="68" rx="10" fill="#fff" ${st(6)}/>` + T(0, 14, txt, 36, INK, 'Anton');
  A.gate = (open = 0) => `<rect x="-20" y="-80" width="40" height="160" fill="#4b4f58" ${st(6)}/>` + g(`<rect x="0" y="-12" width="300" height="24" fill="#fff" ${st(5)}/>` + [...Array(5)].map((_, i) => `<rect x="${20 + i * 56}" y="-12" width="28" height="24" fill="#e8333b"/>`).join(''), { y: -60, r: -open * 80 });
  A.tablet = (txt = 'JOIN?') => `<rect x="-90" y="-120" width="180" height="240" rx="18" fill="${INK}"/><rect x="-76" y="-104" width="152" height="208" rx="8" fill="#fff"/>` + T(0, -40, 'SUDS CLUB', 26, '#19b5a5') + `<rect x="-56" y="0" width="112" height="50" rx="12" fill="#2e9e44" ${st(4)}/>` + T(0, 36, txt, 28, '#fff');
  A.dumbbell = () => `<rect x="-90" y="-10" width="180" height="20" fill="#9aa3ad" ${st(5)}/>` + [-1, 1].map(d => `<rect x="${d > 0 ? 60 : -90}" y="-50" width="30" height="100" rx="6" fill="#4b4f58" ${st(6)}/><rect x="${d > 0 ? 90 : -110}" y="-36" width="20" height="72" rx="6" fill="#4b4f58" ${st(6)}/>`).join('');
  A.bars = (vals, p = 1, colors = ['#2e9e44']) => vals.map((v, i) => `<rect x="${-vals.length * 35 + i * 70}" y="${-v * p}" width="50" height="${v * p}" fill="${colors[i % colors.length]}" ${st(5)}/>`).join('') + `<path d="M${-vals.length * 35 - 20} 0 H${vals.length * 35 + 10}" ${st(6)}/>`;
  A.pie = (frac, c1 = '#2e9e44', c2 = '#fff', r = 120) => { const a = frac * 2 * Math.PI, x = r * Math.sin(a), y = -r * Math.cos(a);
    return `<circle r="${r}" fill="${c2}" ${st(7)}/>` + (frac >= .999 ? `<circle r="${r}" fill="${c1}" ${st(7)}/>` : frac > 0 ? `<path d="M0 0 V${-r} A${r} ${r} 0 ${frac > .5 ? 1 : 0} 1 ${x} ${y}Z" fill="${c1}" ${st(7)}/>` : ''); };
  A.house = (c = '#ff8a3d') => `<rect x="-90" y="-80" width="180" height="120" fill="#fff" ${st(6)}/><path d="M-110 -70 L0 -150 L110 -70Z" fill="${c}" ${st(6)}/><rect x="-24" y="-20" width="48" height="60" fill="${c}" ${st(5)}/>`;
  A.restaurant = () => `<rect x="-150" y="-150" width="300" height="150" fill="#fff" ${st(6)}/><path d="M-160 -150 h320 l-20 -40 h-280Z" fill="#e8333b" ${st(6)}/>` + [...Array(8)].map((_, i) => `<rect x="${-160 + i * 40}" y="-190" width="20" height="40" fill="#fff" opacity=".9"/>`).join('') + T(0, -60, 'DINER', 44);
  A.bag = () => `<path d="M-60 -40 H60 L70 80 H-70Z" fill="#ff4f7b" ${st(6)}/><path d="M-30 -40 Q-30 -90 0 -90 Q30 -90 30 -40" fill="none" ${st(6)}/>`;
  A.neon = (txt = 'ZOOM!', c = '#ff4f7b') => `<rect x="-170" y="-60" width="340" height="120" rx="24" fill="#1b1b1f" ${st(6)}/><text y="22" font-family="Lucky" font-size="66" text-anchor="middle" fill="${c}" stroke="#fff" stroke-width="2" style="filter:drop-shadow(0 0 8px ${c})">${txt}</text>`;
  A.forSale = (txt = 'SOLD') => A.sign(txt, '#ffd23f', 200);
  A.handshake = () => `<path d="M-150 10 L-60 -10 L0 20 L60 -10 L150 10" fill="none" stroke="${INK}" stroke-width="44" stroke-linecap="round"/><path d="M-150 10 L-60 -10 L0 20" fill="none" stroke="#5cc4ff" stroke-width="32" stroke-linecap="round"/><path d="M0 20 L60 -10 L150 10" fill="none" stroke="#ffd23f" stroke-width="32" stroke-linecap="round"/>`;
  A.key = () => `<circle cx="-50" r="34" fill="#ffd23f" ${st(7)}/><circle cx="-50" r="12" fill="#fff" ${st(5)}/><path d="M-16 0 H90 M60 0 V24 M84 0 V20" ${st(12)} stroke="#ffd23f"/><path d="M-16 0 H90 M60 0 V24 M84 0 V20" fill="none" ${st(4)}/>`;
  A.sheet = (rows = 5, hi = -1) => `<rect x="-170" y="-130" width="340" height="260" rx="10" fill="#fff" ${st(6)}/><rect x="-170" y="-130" width="340" height="44" rx="10" fill="#2e9e44" ${st(6)}/>` + [...Array(rows)].map((_, i) => `<rect x="-150" y="${-70 + i * 40}" width="300" height="28" fill="${i === hi ? '#ffd23f' : '#eef1f4'}"/>` + `<path d="M-40 ${-70 + i * 40} v28 M60 ${-70 + i * 40} v28" stroke="#c5cbd3" stroke-width="3"/>`).join('');
  A.banner = (txt, c = '#ff4f7b', w = 420) => `<rect x="${-w / 2}" y="-50" width="${w}" height="100" rx="12" fill="${c}" ${st(7)}/>` + T(0, 20, txt, 54, '#fff').replace('<text', `<text stroke="${INK}" stroke-width="4" paint-order="stroke"`);
  A.stamp = (txt = 'BANKRUPT', c = '#e8333b') => `<rect x="-230" y="-60" width="460" height="120" rx="14" fill="none" stroke="${c}" stroke-width="12"/>` + T(0, 26, txt, 78, c, 'Anton');
  A.subscribe = (pressed = false) => `<rect x="-200" y="-55" width="400" height="110" rx="20" fill="${pressed ? '#9aa3ad' : '#e8333b'}" ${st(7)}/>` + T(0, 20, pressed ? 'SUBSCRIBED' : 'SUBSCRIBE', 56, '#fff');
  A.pin = (c = '#e8333b') => `<path d="M0 70 Q-70 -10 -60 -40 A60 60 0 1 1 60 -40 Q70 -10 0 70Z" fill="${c}" ${st(7)}/><circle cy="-40" r="22" fill="#fff" ${st(6)}/>`;
  A.hose = () => `<path d="M-120 40 Q-40 80 20 20 Q60 -20 100 -10" fill="none" stroke="#2e9e44" stroke-width="20" stroke-linecap="round"/><path d="M-120 40 Q-40 80 20 20 Q60 -20 100 -10" fill="none" ${st(4)}/><rect x="90" y="-26" width="50" height="30" rx="6" fill="#9aa3ad" ${st(5)}/>`;
  A.calendar = (title = 'MONTH', marks = []) => `<rect x="-150" y="-120" width="300" height="240" rx="14" fill="#fff" ${st(6)}/><rect x="-150" y="-120" width="300" height="56" rx="14" fill="#ff4f7b" ${st(6)}/>` + T(0, -80, title, 30, '#fff') +
    [...Array(20)].map((_, i) => { const x = -130 + (i % 5) * 54, y = -50 + Math.floor(i / 5) * 40; return `<rect x="${x}" y="${y}" width="44" height="32" rx="5" fill="${marks.includes(i) ? '#7dff9b' : '#f2f4f7'}" stroke="#c5cbd3" stroke-width="2"/>`; }).join('');
  A.receipt = (lines, total, shown = 99) => { const h = 90 + lines.length * 50 + 70;
    let s = `<path d="M-180 ${-h / 2} H180 V${h / 2} l-20 14 l-20 -14 l-20 14 l-20 -14 l-20 14 l-20 -14 l-20 14 l-20 -14 l-20 14 l-20 -14 l-20 14 l-20 -14 l-20 14 l-20 -14 l-20 14 l-20 -14 l-20 14 l-20 -14Z" fill="#fff" ${st(6)}/>`;
    lines.forEach(([a, b], i) => { if (i < shown) s += T(-150, -h / 2 + 70 + i * 50, a, 30, INK, 'Marker', 'start') + T(150, -h / 2 + 70 + i * 50, b, 32, INK, 'Anton', 'end'); });
    if (total && shown > lines.length) s += `<path d="M-150 ${h / 2 - 62} H150" ${st(4)} stroke-dasharray="10 8"/>` + T(-150, h / 2 - 22, 'TOTAL', 34, INK, 'Lucky', 'start') + T(150, h / 2 - 22, total, 40, '#e8333b', 'Anton', 'end');
    return s; };
  A.mapRoad = (pins = []) => `<rect x="-300" y="-200" width="600" height="400" rx="20" fill="#e3f0d5" ${st(7)}/><path d="M-300 40 H300 M60 -200 V200" stroke="#fff" stroke-width="36"/><path d="M-300 40 H300 M60 -200 V200" stroke="#9aa3ad" stroke-width="4" stroke-dasharray="20 14"/>` + pins.join('');
  A.vacuum = () => `<rect x="-30" y="-100" width="60" height="140" rx="12" fill="#ffd23f" ${st(6)}/><path d="M0 -100 Q60 -150 90 -60 Q100 -10 70 20" fill="none" ${st(10)}/><rect x="56" y="16" width="30" height="20" rx="4" fill="${INK}"/>`;
  A.towel = (c = '#5cc4ff') => `<path d="M-50 -40 H50 L44 40 H-44Z" fill="${c}" ${st(6)}/><path d="M-36 -20 H36 M-34 0 H34 M-32 20 H32" stroke="#fff" stroke-width="5"/>`;
  A.wand = () => `<path d="M-10 60 L30 -60" stroke="#4b4f58" stroke-width="16" stroke-linecap="round"/><path d="M-10 60 L30 -60" ${st(4)} fill="none"/><rect x="-30" y="50" width="40" height="40" rx="6" fill="#e8333b" ${st(5)}/>` + [...Array(4)].map((_, i) => `<path d="M${34 + i * 8} ${-70 - i * 4} l${14 + i * 4} -30" stroke="#5cc4ff" stroke-width="6" stroke-linecap="round"/>`).join('');
  A.coinStack = (n = 4) => [...Array(n)].map((_, i) => `<ellipse cx="0" cy="${-i * 18}" rx="50" ry="16" fill="#F7BE2F" ${st(5)}/>`).join('');
  A.loan = (txt = 'LOAN') => `<rect x="-110" y="-140" width="220" height="280" rx="8" fill="#fff" ${st(6)}/>` + T(0, -80, txt, 40, '#e8333b') + [...Array(5)].map((_, i) => `<path d="M-80 ${-30 + i * 30} H80" stroke="#c5cbd3" stroke-width="6"/>`).join('') + `<path d="M-60 110 q20 -30 40 0 q20 30 40 0" fill="none" ${st(4)}/>`;
  A.wrench = () => `<path d="M-80 80 L30 -30" stroke="#9aa3ad" stroke-width="26" stroke-linecap="round"/><path d="M-80 80 L30 -30" fill="none" ${st(4)}/><path d="M20 -70 A44 44 0 1 0 70 -20 L44 -26 L26 -44Z" fill="#9aa3ad" ${st(5)}/>`;
  A.honda = () => carSide('#c9ced6');
  root.ART = A;
})(typeof window !== 'undefined' ? window : globalThis);
