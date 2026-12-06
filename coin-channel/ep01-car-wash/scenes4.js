// Section 4 — cost per car, the menu, the weather (≈4:05–5:56)
(function () {
  const { INK, g, carSide, bill, bubble, card, label, easeInOut, easeOut, lerp, clamp, pop, redX } = KIT;
  const A = ART;
  const big = (txt, size = 150, color = '#7dff9b') => `<text text-anchor="middle" font-family="Anton" font-size="${size}" fill="${color}" stroke="${INK}" stroke-width="${size * .12}" paint-order="stroke" stroke-linejoin="round" y="${size * .35}">${txt}</text>`;
  const tag = (txt, c = '#ffd23f', w = 240) => `<path d="M0 0 L70 -54 H${w} V54 H70Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><circle cx="44" r="12" fill="#fff" stroke="${INK}" stroke-width="5"/>` + A.T((w + 60) / 2, 22, txt, 58, INK, 'Anton');
  const RAINBOW = ['#ff4f7b', '#ff8a3d', '#ffd23f', '#2fb36b', '#5cc4ff', '#a46cff'];
  const foam = (t, w = 300, h = 220) => RAINBOW.map((c, i) => `<path d="M${-w / 2 + i * w / 6} ${-h} v${h * (.6 + .4 * Math.abs(Math.sin(t * 3 + i)))}" stroke="${c}" stroke-width="${w / 6 + 2}" stroke-linecap="round"/>`).join('');
  const day = (lbl, icon, x) => g(`<rect x="-80" y="-100" width="160" height="200" rx="16" fill="#fff" stroke="${INK}" stroke-width="6"/>` + A.T(0, -60, lbl, 34) + icon, { x });

  SC([
    { at: "Because once it's open", bg: 'sky', els: [
      { a: A.wash(520, 260), x: 640, y: 590, s: .9 },
      { a: (t, sc) => g(carSide('#3b7be8', { spin: t * 300 }), { x: lerp(-100, 640, clamp((t - sc.start) / 2)), y: 590, s: .9 }), anim: 'none' },
      { a: tag('$0.00?', '#7dff9b', 280), x: 820, y: 230, r: -6, at: 'almost nothing' },
    ], caps: [['ALMOST NOTHING', 'almost nothing', { y: 100 }]] },

    { at: "Let's start with water", bg: '#e6f7ff', els: [
      { a: `<rect x="-170" y="-220" width="340" height="440" rx="10" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="-170" y="-220" width="340" height="80" rx="10" fill="#5cc4ff" stroke="${INK}" stroke-width="7"/>` + A.T(0, -164, 'WATER BILL', 44, '#fff') + [...Array(5)].map((_, i) => `<path d="M-130 ${-100 + i * 50} H130" stroke="#c5cbd3" stroke-width="8"/>`).join('') + A.T(0, 190, '$$$$$', 64, '#e8333b', 'Anton'), x: 460, y: 380, at: 'water', r: -4 },
      { penny: { expr: 'worried', pose: 'hold' }, x: 950, y: 400, at: 'big bill' },
    ], caps: [['THE BIG BILL?', 'big bill', { x: 900, y: 110 }]] },

    { at: "It isn't", bg: 'burst:#2e9e44', els: [
      { penny: { expr: 'smug', pose: 'shrug' }, x: 640, y: 430, s: 1.3 },
    ], caps: [['NOPE.', "isn't", { y: 130, size: 130, color: '#ffd23f' }]] },

    { at: 'Modern tunnels capture the water', bg: '#e6f7ff', els: [
      { a: carSide('#e83b3b'), x: 220, y: 330, s: 1.3, at: 0 },
      { a: (t) => [...Array(5)].map((_, i) => g(A.drop(), { x: -40 + i * 20, y: (t * 160 + i * 30) % 120, s: .3 })).join(''), x: 220, y: 380, at: 'runs off' },
      { a: A.tank(.7) + A.T(0, 110, 'CAPTURE', 34), x: 220, y: 560, s: .8, at: 'capture' },
      { a: `<rect x="-90" y="-90" width="180" height="180" rx="20" fill="#fff" stroke="${INK}" stroke-width="7"/>` + [...Array(6)].map((_, i) => `<path d="M${-70 + i * 28} -70 V70" stroke="#9aa3ad" stroke-width="10"/>`).join('') + A.T(0, 140, 'FILTER', 34), x: 640, y: 540, s: .8, at: 'filter' },
      { a: (t) => A.recycle(t, .9) + A.T(0, 140, 'REUSE', 34), x: 1060, y: 540, s: .8, at: 'reuse' },
      { a: `<path d="M330 560 H520 M760 560 H930" stroke="${INK}" stroke-width="10" stroke-dasharray="18 12"/>`, x: 0, y: 0, at: 'filter', anim: 'fade' },
    ], caps: [['RECYCLED WATER', 'reuse', { x: 820, y: 130 }]] },

    { at: 'Fresh water usually only', bg: 'tunnel', els: [
      ...[0, 1, 2, 3].map(i => ({ a: `<path d="M-70 600 V260 Q0 200 70 260 V600" fill="none" stroke="${i === 3 ? '#5cc4ff' : '#9aa3ad'}" stroke-width="18"/>` + A.T(0, 190, i === 3 ? 'FRESH' : 'RECYCLED', 34, i === 3 ? '#5cc4ff' : '#c9ced6'), x: 220 + i * 280, y: 0, at: i === 3 ? 'final rinse' : .1 + i * .15 })),
      { a: carSide('#e83b3b'), x: 760, y: 600, s: 1.6, at: 0 },
    ], caps: [['FINAL RINSE ONLY', 'final rinse', { y: 90, color: '#5cc4ff' }]] },

    { at: 'A tunnel can use less fresh water', bg: 'split:#e6f7ff,#fff6dd', els: [
      { a: A.wash(360, 200, 'TUNNEL'), x: 320, y: 560, s: .8 },
      { a: A.drop(), x: 320, y: 230, s: .8, at: 'less' },
      { a: A.house() + g(A.hose(), { x: 40, y: 60, s: .8 }), x: 960, y: 560, s: .9, at: 'hose' },
      { a: A.drop(), x: 960, y: 230, s: 2, at: 'driveway' },
    ], caps: [['LESS THAN YOUR HOSE', 'hose', { y: 90 }]] },

    { at: 'Water and sewer together', bg: '#5cc4ff', els: [
      { a: A.drop(), x: 380, y: 380, s: 2.2, at: 0 },
      { a: big('< $1', 200, '#fff'), x: 820, y: 360, at: 'under a dollar' },
    ], caps: [['PER CAR', 'per car', { x: 820, y: 560, size: 70 }]] },

    { at: 'The soaps, waxes, and shine', bg: '#ffe1ec', els: [
      { a: A.bottle('#5cc4ff', 'SOAP'), x: 260, y: 420, s: 1.4, at: 'soaps' },
      { a: A.bottle('#ff4f7b', 'WAX'), x: 440, y: 420, s: 1.4, at: 'waxes' },
      { a: A.bottle('#ffd23f', 'SHINE'), x: 620, y: 420, s: 1.4, at: 'shine' },
      { a: big('~$1', 180, '#fff'), x: 960, y: 380, at: 'another dollar' },
    ] },

    { at: 'The electricity to run those blowers', bg: 'tunnel', els: [
      { a: (t) => A.blower(t), x: 640, y: 200, s: 1.3 },
      { a: (t) => g(carSide('#e83b3b'), { x: Math.sin(t * 30) * 3 }), x: 640, y: 600, s: 2 },
      { a: (t) => [...Array(8)].map((_, i) => `<path d="M${-300 + i * 80} ${((t * 600 + i * 40) % 200)} q20 30 0 60" stroke="#bfe8ff" stroke-width="8" fill="none" stroke-linecap="round"/>`).join(''), x: 640, y: 300, at: 'jet engines', anim: 'none' },
      { a: A.bolt(), x: 1080, y: 300, s: 1.2, at: 'electricity' },
    ], caps: [['JET ENGINES', 'jet', { y: 90, color: '#ffd23f' }]] },

    { at: 'All in, the direct cost', bg: '#fff6dd', els: [
      { a: (t, sc) => A.receipt([['Water + sewer', '< $1'], ['Soap + wax', '~$1'], ['Electricity', '+ a bit']], '$2–4', t >= sc.cue('two to four') ? 99 : 3), x: 470, y: 370, s: 1.1 },
      { a: carSide('#3b7be8'), x: 1000, y: 420, s: 1.2, at: 'one car' },
    ], caps: [['COST PER CAR', 'direct', { y: 80, size: 70 }]] },

    { at: 'And the customer pays', bg: '#e7f8e3', els: [
      ...[['$10', '10'], ['$15', '15'], ['$20', '20'], ['$25', '$25']].map(([txt, cue], i) => ({ a: tag(txt, '#ffd23f', 230), x: 140 + (i % 2) * 520, y: 260 + Math.floor(i / 2) * 230, r: i % 2 ? 5 : -5, at: cue })),
    ], caps: [['THE CUSTOMER PAYS', 'customer', { y: 90 }]] },

    { at: 'Now look closely at the menu', bg: '#253042', els: [
      { a: `<rect x="-300" y="-220" width="600" height="440" rx="20" fill="#1b2230" stroke="#fff" stroke-width="8"/>` + A.T(0, -150, 'MENU', 70, '#ffd23f') + [...Array(3)].map((_, i) => `<rect x="-240" y="${-100 + i * 100}" width="480" height="70" rx="10" fill="#2f3c5a"/>`).join(''), x: 560, y: 380, at: 'menu' },
      { a: `<line x1="70" y1="70" x2="150" y2="150" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><circle r="90" fill="#bfe8ff" fill-opacity=".4" stroke="#fff" stroke-width="12"/>`, x: 900, y: 320, at: 'closely', r: -10 },
    ], caps: [['SMARTEST DESIGN', 'smartest', { y: 680, size: 60, color: '#7dff9b' }]] },

    { at: "There's usually a basic wash", bg: '#253042', els: [
      { a: `<rect x="-360" y="-260" width="720" height="520" rx="20" fill="#1b2230" stroke="#fff" stroke-width="8"/>` + A.T(0, -190, 'SUDS MENU', 56, '#ffd23f'), x: 640, y: 380 },
      ...[['BASIC', '$10', 'basic', '#9aa3ad'], ['DELUXE', '$15', 'middle', '#5cc4ff'], ['LAVA SHINE', '$25', 'top package', '#ff4f7b']].map(([n, p, cue, c], i) => ({ a: `<rect x="-300" y="-50" width="600" height="100" rx="14" fill="${c}" stroke="#fff" stroke-width="5"/>` + A.T(-270, 18, n, 50, '#fff', 'Lucky', 'start') + A.T(270, 22, p, 60, '#fff', 'Anton', 'end'), x: 640, y: 290 + i * 130, at: cue, anim: 'slide' })),
    ], caps: [['FANCY NAME', 'ceramic', { x: 1080, y: 650, size: 54, rot: -6, color: '#ffd23f' }]] },

    { at: "What's the actual difference", bg: 'split:#e6f7ff,#ffe1ec', els: [
      { a: carSide('#3b7be8') + g(tag('$10', '#9aa3ad', 200), { x: -90, y: -170, s: .7 }), x: 320, y: 460, s: 1.5 },
      { a: carSide('#3b7be8') + g(tag('$25', '#ff4f7b', 200), { x: -90, y: -170, s: .7 }), x: 960, y: 460, s: 1.5 },
      { a: big('?', 200, '#ffd23f'), x: 640, y: 280, at: 'difference' },
    ] },

    { at: 'A few extra spray arches', bg: 'tunnel', els: [
      ...[0, 1, 2].map(i => ({ a: `<path d="M-70 600 V260 Q0 200 70 260 V600" fill="none" stroke="#9aa3ad" stroke-width="18"/>`, x: 200 + i * 130, y: 0, at: i === 0 ? 'spray arches' : .15 * i })),
      { a: A.bottle('#ff4f7b', 'WAX'), x: 640, y: 260, s: 1.2, at: 'wax' },
      { a: (t) => foam(t, 340, 260), x: 980, y: 420, at: 'colorful foam' },
      { a: carSide('#3b7be8'), x: 980, y: 600, s: 1.5, at: 'colorful foam' },
    ], caps: [['RAINBOW FOAM', 'waterfall', { x: 980, y: 90, color: '#ffd23f' }]] },

    { at: 'And that colorful foam costs', bg: '#a46cff', els: [
      { a: (t) => foam(t, 360, 300), x: 400, y: 560 },
      { a: tag('A FEW ¢', '#7dff9b', 340), x: 700, y: 330, r: -6, at: 'few cents' },
    ], caps: [['COSTS THE OWNER', 'operator', { y: 100 }]] },

    { at: 'Its job is not to clean', bg: 'sky', els: [
      { a: (t) => foam(t, 300, 220), x: 640, y: 380 },
      { a: carSide('#3b7be8'), x: 640, y: 590, s: 1.8 },
    ], caps: [['NOT TO CLEAN IT', 'not to clean', { y: 100, color: '#ff6b6b' }]] },

    { at: 'Its job is to make you feel', bg: 'burst:#ffd23f', els: [
      { a: carSide('#3b7be8', { driver: true }), x: 420, y: 560, s: 2.4 },
      { a: (t) => [...Array(5)].map((_, i) => g(`<path d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7Z" fill="#fff" stroke="${INK}" stroke-width="3"/>`, { x: 250 + i * 90, y: 330 + (i % 2) * 50, s: .7 + .4 * Math.sin(t * 7 + i) })).join(''), anim: 'none' },
      { a: `<ellipse rx="200" ry="110" fill="#fff" stroke="${INK}" stroke-width="7"/>` + A.T(0, 20, '$25 WORTH!', 60, '#2e9e44'), x: 960, y: 250, at: 'feel' },
    ] },

    { at: 'Upgrading you from the $10', bg: '#fff6dd', els: [
      { a: tag('$10', '#9aa3ad', 220), x: 120, y: 300 },
      { a: `<path d="M0 0 H200" stroke="${INK}" stroke-width="16"/><path d="M200 0 l-40 -30 M200 0 l-40 30" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>`, x: 430, y: 300, at: '$25' },
      { a: tag('$25', '#ff4f7b', 220), x: 700, y: 300, at: '$25' },
      { a: `<rect x="-230" y="-60" width="460" height="120" rx="16" fill="#fff" stroke="${INK}" stroke-width="7"/>` + A.T(0, 22, 'OWNER COST: +$1', 54, '#e8333b'), x: 640, y: 540, at: 'dollar more' },
    ], caps: [['THE UPGRADE', 'Upgrading', { y: 100 }]] },

    { at: 'The other $14', bg: 'burst:#2e9e44', els: [
      { a: big('$14', 260, '#7dff9b'), x: 640, y: 360, at: '$14' },
    ], caps: [['PURE PROFIT', 'pure', { y: 620, size: 100, color: '#ffd23f' }]] },

    { at: 'But even with those margins', bg: 'grey', els: [
      { a: A.wash(520, 260), x: 640, y: 600, s: .85 },
      { a: (t) => A.rainCloud(t, 1.1), x: 640, y: 230, at: 'weather' },
    ], caps: [['ONE HUGE PROBLEM', 'problem', { y: 670, size: 64, color: '#ff6b6b' }], ['THE WEATHER', 'weather', { y: 90, size: 80 }]] },

    { at: 'If it rains on Saturday', bg: 'grey', els: [
      { a: A.wash(520, 260, 'EMPTY'), x: 760, y: 600, s: .85 },
      { a: (t) => A.rainCloud(t, 1.2), x: 760, y: 140 },
      { a: A.calendar('SATURDAY', []), x: 230, y: 330, s: .8, at: 'Saturday' },
    ], caps: [['NOBODY WASHES', 'nobody', { x: 760, y: 680, size: 60 }]] },

    { at: "If it's going to rain on Monday", bg: '#e6f7ff', els: [
      { a: day('SUN', g(A.sun(0, .6), { y: 30 }), -200) + day('MON', g(A.rainCloud(0, .5), { y: 20 }), 0) + day('TUE', g(A.sun(0, .6), { y: 30 }), 200), x: 640, y: 380, at: 'Monday' },
      { a: redX(99, 0, 90), x: 440, y: 380, at: 'Sunday', anim: 'pop' },
    ], caps: [['THE FORECAST', 'rain', { y: 110 }]] },

    { at: 'A car wash that lives on single', bg: '#253042', els: [
      { a: `<rect x="-260" y="-170" width="520" height="340" rx="20" fill="#1b2230" stroke="#fff" stroke-width="10"/><rect x="-230" y="-140" width="460" height="280" fill="#5cc4ff"/>` + g(A.rainCloud(0, .9), { y: -20 }) + A.T(0, 120, '90% RAIN', 44, '#fff'), x: 460, y: 360, at: 0 },
      { penny: { expr: 'worried', pose: 'hold' }, x: 1000, y: 420, at: .2 },
    ], caps: [['AT THE MERCY OF THE FORECAST', 'mercy', { y: 680, size: 54, color: '#ffd23f' }]] },

    { at: 'A wet month can wipe out', bg: '#fff6dd', els: [
      { a: (t, sc) => { const d = clamp((t - sc.cue('wipe')) / .6); return [120, 150, 140, 170, 160, 180].map((v, i) => `<rect x="${-210 + i * 70}" y="${-(i === 3 ? lerp(v, 20, d) : v)}" width="50" height="${i === 3 ? lerp(v, 20, d) : v}" fill="${i === 3 && d > 0 ? '#e8333b' : '#2e9e44'}" stroke="${INK}" stroke-width="5"/>`).join('') + `<path d="M-230 0 H230" stroke="${INK}" stroke-width="6"/>` + (d > 0 ? g(A.rainCloud(t, .4), { x: 30, y: -230 }) : ''); }, x: 480, y: 560, s: 1.4 },
      { a: A.bean('#a46cff', { hat: 'cap', mood: 'sad' }), x: 1060, y: 480, at: 'nothing the owner' },
    ], caps: [["YEAR'S PROFIT", 'profit', { x: 480, y: 90 }]] },
  ]);
})();
