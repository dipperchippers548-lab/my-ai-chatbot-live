// Section 3 — what it costs to build (≈2:23–4:05)
(function () {
  const { INK, g, carSide, bill, bubble, card, label, easeInOut, easeOut, lerp, clamp, pop } = KIT;
  const A = ART;
  const big = (txt, size = 150, color = '#7dff9b') => `<text text-anchor="middle" font-family="Anton" font-size="${size}" fill="${color}" stroke="${INK}" stroke-width="${size * .12}" paint-order="stroke" stroke-linejoin="round" y="${size * .35}">${txt}</text>`;
  const step = (n) => `<rect x="-120" y="-44" width="240" height="88" rx="16" fill="#ffd23f" stroke="${INK}" stroke-width="7"/>` + A.T(0, 18, 'STEP ' + n, 54);
  const garage = `<rect x="-200" y="-220" width="400" height="220" fill="#d9a066" stroke="${INK}" stroke-width="7"/><path d="M-230 -210 L0 -300 L230 -210Z" fill="#a0662f" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><rect x="-140" y="-160" width="280" height="160" fill="#253042" stroke="${INK}" stroke-width="6"/>`;
  const queue = (n, x0, y, dx = -150, s = .8) => [...Array(n)].map((_, i) => g(carSide(['#e83b3b', '#3b7be8', '#f2c230', '#2fb36b', '#a46cff', '#ff8a3d'][i % 6]), { x: x0 + i * dx, y, s })).join('');

  SC([
    { at: 'But before it prints anything', bg: '#ffe28a', els: [
      { a: A.wash(500, 280, 'SUDS EXPRESS'), x: 760, y: 600, s: .95 },
      { a: (t, sc) => [...Array(7)].map((_, i) => { const p = ((t - sc.cue('eats')) * .8 + i / 7) % 1; return g(bill(1), { x: lerp(-40, 760, p), y: 300 + Math.sin(p * 9 + i) * 40 + p * 160, r: p * 300, s: 1 - p * .5 }); }).join(''), at: 'eats', anim: 'none' },
    ], caps: [['IT EATS MONEY FIRST', 'eats', { y: 100, color: '#ff6b6b' }]] },

    { at: 'Most people picture a car wash', bg: 'sky', els: [
      { a: garage + g(A.brush(0), { x: -70, y: -70, s: .6 }) + g(A.brush(0, '#5cc4ff'), { x: 70, y: -70, s: .6 }), x: 800, y: 590, at: 'garage' },
      { penny: { expr: 'neutral', pose: 'think' }, x: 280, y: 400 },
    ], caps: [['JUST A GARAGE?', 'garage', { x: 800, y: 110 }]] },

    { at: 'How expensive could that be', bg: 'burst:#5cc4ff', els: [
      { penny: { expr: 'smug', pose: 'shrug' }, x: 640, y: 420, s: 1.3 },
    ], caps: [['HOW EXPENSIVE?', 'expensive', { y: 110 }]] },

    { at: 'The answer is', bg: 'burst:#e8333b', els: [
      { penny: { expr: 'neutral', pose: 'idle', then: [['shocked', 'shrug', 'vary']] }, x: 640, y: 440, s: 1.3 },
    ], caps: [['VERY.', 'vary', { y: 140, size: 150, color: '#ffd23f' }]] },

    { at: 'It starts with the land', bg: 'sky', els: [
      { a: step(1), x: 640, y: 160 },
      { a: A.land('LAND'), x: 640, y: 520, at: 'land' },
    ] },

    { at: 'An Express Tunnel needs roughly', bg: 'sky', els: [
      { a: A.land('~1 ACRE'), x: 560, y: 520, at: 'acre' },
      { a: A.sign('MORE?', '#fff', 180), x: 1000, y: 470, at: 'sometimes more', r: 6 },
    ], caps: [['NOT JUST ANY ACRE', 'any acre', { y: 110 }]] },

    { at: 'It has to sit on a busy road', bg: '#e3f0d5', cam: true, els: [
      { a: `<rect x="-700" y="-50" width="1400" height="100" fill="#9aa3ad" stroke="${INK}" stroke-width="6"/><path d="M-700 0 H700" stroke="#fff" stroke-width="6" stroke-dasharray="40 30"/>`, x: 640, y: 560 },
      { a: (t, sc) => [...Array(6)].map((_, i) => g(carSide(['#e83b3b', '#3b7be8', '#f2c230', '#2fb36b'][i % 4]), { x: ((t - sc.start) * 260 + i * 240) % 1500 - 100, y: 590, s: .6 })).join(''), anim: 'none' },
      { a: A.store('GROCERY'), x: 260, y: 500, s: .8, at: 'grocery' },
      { a: A.store('MEGA MART', '#3b7be8'), x: 1030, y: 500, s: .8, at: 'retailers' },
      { a: g(A.land('YOU'), { s: .55 }), x: 640, y: 470, at: 'busy road' },
      { a: `<path d="M0 0 Q0 -90 -90 -90" fill="none" stroke="#2e9e44" stroke-width="18" stroke-linecap="round"/><path d="M-90 -90 l30 -24 M-90 -90 l30 24" stroke="#2e9e44" stroke-width="18" stroke-linecap="round"/>`, x: 800, y: 590, at: 'turn in' },
    ], caps: [['BUSY ROAD', 'busy road', { y: 100 }]] },

    { at: 'It also needs room for cars', bg: 'sky', els: [
      { a: A.wash(420, 260), x: 1020, y: 590, s: .8 },
      { a: (t, sc) => queue(5, 760, 590, -130, .75) + (t > sc.cue('backing') ? g(carSide('#e8333b'), { x: 760 - 5 * 130, y: 590, s: .75 }) + `<g transform="translate(${760 - 5 * 130} 470)"><circle r="34" fill="#e8333b" stroke="${INK}" stroke-width="6"/>` + A.T(0, 16, '!', 50, '#fff') + '</g>' : ''), at: 'line up' },
    ], caps: [['ROOM TO LINE UP', 'line up', { y: 100 }]] },

    { at: 'The industry calls that stacking', bg: '#fff6dd', els: [
      { a: queue(6, 1080, 300, -170, .7) + queue(6, 230, 450, 170, .7).replace(/translate\(([-\d.]+) 450\)/g, 'translate($1 450)') + queue(6, 1080, 600, -170, .7), x: 0, y: 0, at: 0 },
    ], caps: [['STACKING', 'stacking', { y: 120, size: 120, color: '#ffd23f' }]] },

    { at: "And if you don't have enough", bg: 'grey', els: [
      { a: (t) => [...Array(6)].map((_, i) => g(carSide(['#e83b3b', '#3b7be8', '#f2c230', '#2fb36b', '#a46cff', '#ff8a3d'][i], { driver: true }), { x: 110 + i * 200, y: 620 + Math.sin(t * 20 + i) * 2, s: .85 })).join(''), at: 'traffic jam' },
      { a: (t) => [...Array(4)].map((_, i) => `<g transform="translate(${180 + i * 280} ${500 - Math.abs(Math.sin(t * 5 + i)) * 20})"><path d="M-40 -20 H40 V20 H10 L0 36 L-10 20 H-40Z" fill="#fff" stroke="${INK}" stroke-width="5"/>` + A.T(0, 10, 'HONK', 22) + '</g>').join(''), at: 'traffic jam', anim: 'none' },
      { a: (t) => A.phone(t), x: 1080, y: 260, at: 'phone call' },
    ], caps: [['TRAFFIC JAM', 'traffic jam', { y: 100 }], ['+ THE CITY CALLS', 'city', { x: 560, y: 200, size: 60, color: '#ffd23f' }]] },

    { at: 'A lot like that on a major road', bg: '#2e9e44', els: [
      { a: big('$1–2 MILLION', 140), x: 640, y: 330, at: 'one to two' },
      { a: A.shovel(), x: 640, y: 560, s: .9, at: 'shovel', r: 20 },
    ], caps: [['JUST FOR THE LAND', 'lot', { y: 100 }], ['BEFORE A SHOVEL', 'shovel', { y: 660, size: 56 }]] },

    { at: 'Then comes the building', bg: 'sky', els: [
      { a: step(2), x: 640, y: 160 },
      { a: `<rect x="-300" y="-200" width="600" height="200" fill="#5cc4ff" stroke="${INK}" stroke-width="7"/>` + [...Array(5)].map((_, i) => `<path d="M${-260 + i * 130} -180 V-20 M-280 ${-180 + i * 40} H280" stroke="#fff" stroke-width="3" opacity=".7"/>`).join('') + A.T(0, -80, 'BLUEPRINT', 60, '#fff'), x: 640, y: 590, at: 'building' },
    ] },

    { at: 'A tunnel can be 100', bg: 'sky', els: [
      { a: A.wash(1000, 240, 'EXPRESS'), x: 640, y: 590, s: .95 },
      { a: `<path d="M-470 0 H470 M-470 -20 V20 M470 -20 V20" stroke="${INK}" stroke-width="8"/><rect x="-140" y="-36" width="280" height="72" rx="12" fill="#ffd23f" stroke="${INK}" stroke-width="6"/>` + A.T(0, 18, '100–150 FT', 46), x: 640, y: 655, at: '100' },
      { a: (t) => [...Array(12)].map((_, i) => g(A.drop(), { x: -450 + i * 82, y: ((t * 240 + i * 60) % 260) - 130, s: .4 })).join(''), x: 640, y: 160, at: 'soaked', anim: 'fade' },
    ], caps: [['SOAKED FOR DECADES', 'decades', { y: 100, size: 64 }]] },

    { at: 'That means heavy drainage', bg: (t) => KIT.sky() + `<rect x="-20" y="300" width="1320" height="440" fill="#a0662f" stroke="${INK}" stroke-width="6"/>`, els: [
      { a: `<rect x="-560" y="-30" width="1120" height="40" fill="#c9ced6" stroke="${INK}" stroke-width="6"/>`, x: 640, y: 300 },
      { a: (t) => `<path d="M0 0 V90 H120" fill="none" stroke="#9aa3ad" stroke-width="26"/><path d="M0 0 V90 H120" fill="none" stroke="${INK}" stroke-width="4"/>` + g(A.drop(), { y: 40 + (t * 120 % 60), s: .35 }), x: 200, y: 320, at: 'drainage' },
      { a: A.tank(.6), x: 520, y: 470, at: 'tanks' },
      { a: (t) => A.recycle(t, .7), x: 520, y: 470, at: 'recycle' },
      { a: (t) => A.heatFloor(t), x: 1000, y: 260, at: 'heated' },
      { a: `<rect x="-90" y="-30" width="180" height="60" rx="14" fill="#bfe8ff" stroke="${INK}" stroke-width="6"/><path d="M-60 -10 l30 0 M10 6 l40 0" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`, x: 1000, y: 470, at: 'ice rink', cross: 'ice rink', crossSize: 70 },
    ], caps: [['UNDERGROUND TANKS', 'tanks', { x: 500, y: 660, size: 54 }], ['HEATED FLOORS', 'heated', { x: 1000, y: 120, size: 60, color: '#ff8a3d' }]] },

    { at: 'That building alone can cost', bg: '#2e9e44', els: [
      { a: big('$1.5–3 MILLION', 130), x: 640, y: 360, at: 'one and a half' },
    ], caps: [['JUST THE BUILDING', 'building', { y: 120 }]] },

    { at: 'Then you fill it', bg: 'sky', els: [
      { a: step(3), x: 640, y: 160 },
      { a: A.wash(700, 280, 'EMPTY'), x: 640, y: 590, s: .85, at: 'fill' },
    ] },

    { at: 'The conveyor', bg: '#fff6dd', els: [
      ...[['CONVEYOR', (t) => g(A.conveyor(t), { s: .55 }), 'conveyor'], ['BRUSHES', (t) => A.brush(t), 'brushes'], ['BLOWERS', (t) => g(A.blower(t), { s: .8, y: -20 }), 'blowers'],
        ['CHEMICALS', () => g(A.bottle('#ff4f7b', 'WAX'), { x: -45, s: .8 }) + g(A.bottle('#5cc4ff', 'SOAP'), { x: 45, s: .8 }), 'chemical'], ['WATER RECLAIM', (t) => A.recycle(t, .7), 'reclaim'], ['PAY + CAMERAS', () => g(A.kiosk('PAY'), { s: .5, x: -40 }) + g(A.camera(), { s: .6, x: 60, y: -40 }), 'pay stations']]
        .map(([name, art, cue], i) => ({ a: (t) => card(330, 250) + g(art(t), { y: -30 }) + g(label(name, 32), { y: 100 }), x: 230 + (i % 3) * 410, y: 230 + Math.floor(i / 3) * 290, at: cue, s: .95 })),
    ], caps: [['LICENSE PLATES', 'license', { x: 1050, y: 690, size: 40 }]] },

    { at: 'The equipment package alone', bg: '#2e9e44', els: [
      { a: big('$1–2 MILLION', 140), x: 640, y: 360, at: 'one to two' },
    ], caps: [['JUST THE EQUIPMENT', 'equipment', { y: 120 }]] },

    { at: 'Add it all up', bg: '#fff6dd', els: [
      { a: (t, sc) => A.receipt([['Land', '$1–2M'], ['Building', '$1.5–3M'], ['Equipment', '$1–2M']], '$4–7M', t >= sc.cue('four to seven') ? 99 : 3), x: 450, y: 370, s: 1.05 },
      { a: A.pin(), x: 970, y: 330, at: 'one location' },
      { a: A.T(0, 0, 'ONE ROAD', 50), x: 970, y: 500, at: 'one road' },
    ], caps: [['ADD IT ALL UP', 'add', { y: 80, size: 70 }]] },

    { at: "And here's the scary part", bg: 'night', els: [
      { penny: { expr: 'worried', pose: 'hold' }, x: 640, y: 420, s: 1.3 },
    ], caps: [['THE SCARY PART', 'scary', { y: 120, color: '#ff6b6b' }]] },

    { at: "You can't move it", bg: 'sky', els: [
      { a: A.wash(500, 260), x: 760, y: 590, s: .9 },
      { a: (t) => g(coinSVG({ expr: 'worried', pose: 'point', flip: false }), { x: Math.sin(t * 18) * 4 }), x: 330, y: 420, s: .95 },
    ], caps: [["YOU CAN'T MOVE IT", 'move', { y: 100 }]] },

    { at: 'If the city reroutes traffic', bg: '#e3f0d5', els: [
      { a: (t, sc) => A.mapRoad([g(A.pin(), { x: -60, y: -20, s: .6 })]) + (t > sc.cue('reroutes') ? `<path d="M-300 120 H-120 Q-40 120 -40 180 V200" fill="none" stroke="#e8333b" stroke-width="16" stroke-dasharray="26 16"/>` : ''), x: 520, y: 380 },
      { a: g(A.wash(360, 220, 'NEW WASH', '#3b7be8'), { s: .55 }), x: 1050, y: 420, at: 'competitor' },
    ], caps: [['DETOUR', 'reroutes', { x: 300, y: 650, size: 60, color: '#ff6b6b' }], ['$5M STUCK', 'stays', { y: 100, color: '#ffd23f' }]] },

    { at: 'So why would anyone take that bet', bg: 'burst:#a46cff', els: [
      { penny: { expr: 'neutral', pose: 'shrug' }, x: 640, y: 430, s: 1.3 },
    ], caps: [['WHY TAKE THE BET?', 'bet', { y: 120 }]] },
  ]);
})();
