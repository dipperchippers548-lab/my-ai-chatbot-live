// Section 2 — the four kinds of car wash (≈0:56–2:23)
(function () {
  const { INK, g, carSide, bill, bubble, card, label, easeInOut, lerp, clamp, pop } = KIT;
  const A = ART;
  const bays = (n = 3) => `<rect x="${-n * 110}" y="-260" width="${n * 220}" height="40" fill="#5cc4ff" stroke="${INK}" stroke-width="7"/>` +
    [...Array(n + 1)].map((_, i) => `<rect x="${-n * 110 + i * 220 - 14}" y="-222" width="28" height="222" fill="#c9ced6" stroke="${INK}" stroke-width="6"/>`).join('') +
    `<rect x="-120" y="-330" width="240" height="70" rx="12" fill="#ffd23f" stroke="${INK}" stroke-width="7"/>` + A.T(0, -282, 'SELF WASH', 40);
  const gasStation = (t) => `<rect x="-330" y="-300" width="420" height="40" fill="#e8333b" stroke="${INK}" stroke-width="7"/><rect x="-140" y="-260" width="30" height="260" fill="#c9ced6" stroke="${INK}" stroke-width="6"/>` +
    `<g transform="translate(-260 0)"><rect x="-30" y="-130" width="60" height="130" rx="8" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="-18" y="-112" width="36" height="30" fill="#253042"/></g>` +
    `<rect x="120" y="-240" width="300" height="240" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="120" y="-240" width="300" height="40" fill="#5cc4ff" stroke="${INK}" stroke-width="7"/>` + A.T(270, -208, 'AUTO WASH', 28, '#fff') +
    `<rect x="160" y="-180" width="220" height="180" fill="#253042" stroke="${INK}" stroke-width="6"/>` + g(carSide('#3b7be8'), { x: 270, y: -6, s: .9 }) +
    `<g transform="translate(${270 + Math.sin(t * 2.2) * 70} 0)"><path d="M-40 -170 V0 M40 -170 V0 M-40 -170 H40" stroke="#ffd23f" stroke-width="14" fill="none"/><path d="M-40 -170 V0 M40 -170 V0 M-40 -170 H40" stroke="${INK}" stroke-width="3" fill="none"/></g>`;
  const tunnelLong = (t, t0) => {
    const p = clamp((t - t0) / 3.2);
    return `<rect x="-520" y="-200" width="1040" height="200" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="-520" y="-200" width="1040" height="40" fill="#19b5a5" stroke="${INK}" stroke-width="7"/>` +
      `<rect x="-480" y="-150" width="960" height="150" fill="#253042" stroke="${INK}" stroke-width="6"/>` + A.conveyor(t).replace('<rect x="-200"', '<rect x="-470"').replace('width="400"', 'width="940"') +
      [...Array(6)].map((_, i) => `<path d="M${-380 + i * 150} -150 v${60 + (i % 2) * 20}" stroke="${['#ff4f7b', '#ffd23f', '#19b5a5', '#5cc4ff', '#a46cff', '#ff8a3d'][i]}" stroke-width="18" stroke-linecap="round"/>`).join('') +
      g(carSide('#e83b3b', { spin: t * 300 }), { x: lerp(-430, 430, easeInOut(p)), y: -8, s: .95 });
  };

  SC([
    { at: 'At the bottom, you have', bg: 'sky', els: [
      { a: bays(3), x: 640, y: 590, s: .95 },
      { a: carSide('#2fb36b'), x: 420, y: 590, s: 1.1, at: 'self' },
      { a: `<circle r="46" fill="#ffd23f" stroke="${INK}" stroke-width="6"/>` + A.T(0, 16, '#1', 44), x: 160, y: 130, at: .2 },
    ], caps: [['SELF-SERVE', 'self', { y: 120 }]] },

    { at: 'You pull in, you grab', bg: 'sky', els: [
      { a: carSide('#2fb36b'), x: 700, y: 590, s: 2 },
      { a: A.bean('#ff8a3d', { armUp: true }), x: 330, y: 515, s: 1.1, at: 'grab' },
      { a: g(A.wand(), { s: 1.3 }), x: 420, y: 420, at: 'pressure' },
      { a: A.coinStack(3), x: 1060, y: 300, at: 'quarters' },
      { a: `<rect x="-60" y="-38" width="120" height="76" rx="10" fill="#5cc4ff" stroke="${INK}" stroke-width="6"/><rect x="-60" y="-14" width="120" height="16" fill="${INK}"/>`, x: 1180, y: 300, at: 'card', r: 10 },
    ], caps: [['YOU DO THE WORK', 'all the work', { y: 110 }]] },

    { at: 'The owner builds a few', bg: 'sky', els: [
      { a: g(bays(2), { s: .7 }), x: 420, y: 590 },
      { a: A.bean('#a46cff', { hat: 'cap', mood: 'happy' }), x: 900, y: 510, at: 'owner' },
      { a: A.coinStack(5), x: 1060, y: 580, at: 'collects money' },
      { a: A.wrench(), x: 780, y: 330, s: .9, at: 'fixes', r: -20 },
    ], caps: [['COLLECT MONEY', 'collects money', { y: 100, color: '#7dff9b' }], ['+ FIX STUFF', 'fixes', { y: 190, size: 60 }]] },

    { at: "It's cheap to run, but", bg: 'split:#e7f8e3,#ffe1e1', els: [
      { a: A.T(0, 0, 'CHEAP TO RUN', 58) + `<path d="M-60 60 L-20 100 L70 10" fill="none" stroke="#2e9e44" stroke-width="22" stroke-linecap="round"/>`, x: 320, y: 300, at: 'cheap' },
      { a: (t, sc) => { const d = clamp((t - sc.cue('ceiling')) / .5) * 120; return `<rect x="-220" y="${-260 + d}" width="440" height="40" fill="#9aa3ad" stroke="${INK}" stroke-width="7"/>` + g(coinSVG({ expr: d > 60 ? 'worried' : 'neutral', pose: 'cheer' }), { y: 60 + d * .2, s: .9 - d / 600 }); }, x: 960, y: 380, at: 'ceiling' },
    ], caps: [['LOW CEILING', 'low', { x: 960, y: 650, color: '#ff6b6b' }]] },

    { at: 'A good bay might', bg: '#2e9e44', els: [
      ...[...Array(10)].map((_, i) => ({ a: bill(1.2), x: 150 + (i % 5) * 245, y: 560 + Math.floor(i / 5) * 90, r: (i * 37) % 30 - 15, at: .1 * i })),
      { count: [0, 3000, '~$', ''], x: 640, y: 290, size: 170, at: 'few thousand', dur: 1, color: '#ffd23f' },
    ], caps: [['PER BAY, PER MONTH', 'a month', { y: 110 }]] },

    { at: "Next, there's the in", bg: 'burst:#5cc4ff', els: [
      { a: `<circle r="80" fill="#ffd23f" stroke="${INK}" stroke-width="8"/>` + A.T(0, 26, '#2', 80), x: 640, y: 420 },
    ], caps: [['IN-BAY AUTOMATIC', 'automatic', { y: 160, size: 96 }]] },

    { at: "That's the one behind the gas station", bg: 'sky', els: [
      { a: (t) => gasStation(t), x: 640, y: 590, at: 0 },
    ], caps: [['BEHIND THE GAS STATION', 'gas station', { y: 100, size: 66 }]] },

    { at: 'It can only wash maybe', bg: '#fff6dd', els: [
      { a: (t, sc) => `<circle r="120" fill="#fff" stroke="${INK}" stroke-width="9"/>` + [...Array(12)].map((_, i) => `<line x1="0" y1="-100" x2="0" y2="-84" stroke="${INK}" stroke-width="6" transform="rotate(${i * 30})"/>`).join('') + `<line x1="0" y1="0" x2="0" y2="-80" stroke="${INK}" stroke-width="9" stroke-linecap="round" transform="rotate(${(t - sc.start) * 120})"/><circle r="10" fill="${INK}"/>` + A.T(0, 175, '1 HOUR', 40), x: 330, y: 360 },
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ a: carSide(['#e83b3b', '#3b7be8', '#f2c230', '#2fb36b'][i % 4]), x: 700 + (i % 4) * 150, y: 300 + Math.floor(i / 4) * 140, s: .8, at: (i === 0 ? 'eight' : .9 + i * .12) })),
    ], caps: [['8–12 CARS', 'eight', { x: 900, y: 120 }], ['RARELY THE MAIN BUSINESS', 'rarely', { y: 640, size: 54, color: '#ff6b6b' }]] },

    { at: "Usually it's there to get you", bg: 'burst:#ffd23f', els: [
      { a: `<rect x="-70" y="-160" width="140" height="240" rx="14" fill="#e8333b" stroke="${INK}" stroke-width="7"/><rect x="-46" y="-130" width="92" height="64" fill="#253042"/>` + A.T(0, -84, 'GAS', 36, '#fff') + `<path d="M70 -60 q60 0 60 80 v60" fill="none" stroke="${INK}" stroke-width="10"/>`, x: 380, y: 420, at: 'gas' },
      { a: `<path d="M-50 -80 H50 L38 90 H-38Z" fill="#ff4f7b" stroke="${INK}" stroke-width="7"/><rect x="-56" y="-100" width="112" height="24" rx="6" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M10 -100 L30 -170" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`, x: 880, y: 430, at: 'drink' },
      { a: A.T(0, 20, '+', 120, '#fff').replace('<text', `<text stroke="${INK}" stroke-width="10" paint-order="stroke"`), x: 630, y: 420, at: 'drink' },
    ], caps: [['THE REAL GOAL', 'stop for gas', { y: 110 }]] },

    { at: 'Then there\'s the full service wash', bg: 'burst:#ff8a3d', els: [
      { a: `<circle r="80" fill="#ffd23f" stroke="${INK}" stroke-width="8"/>` + A.T(0, 26, '#3', 80), x: 640, y: 420 },
    ], caps: [['FULL-SERVICE', 'full', { y: 160, size: 110 }]] },

    { at: 'You go through a tunnel and then', bg: 'sky', els: [
      { a: carSide('#3b7be8'), x: 640, y: 590, s: 2.3 },
      { a: A.bean('#ffd23f', { hat: 'cap', prop: g(A.towel(), { x: 70, y: 20, s: .8 }) }), x: 330, y: 515, at: 'towel' },
      { a: A.bean('#2fb36b', { hat: 'cap', prop: g(A.vacuum(), { x: 80, y: 10, s: .8 }) }), x: 960, y: 515, at: 'vacuums' },
      { a: A.bean('#a46cff', { hat: 'cap', armUp: true, prop: g(A.towel('#ff4f7b'), { x: -80, y: -70, s: .7 }) }), x: 1150, y: 515, at: 'wipes' },
    ], caps: [['A WHOLE CREW', 'crew', { y: 110 }]] },

    { at: 'The tickets are bigger', bg: '#e7f8e3', els: [
      { a: `<path d="M0 0 L90 -70 H420 V70 H90Z" fill="#ffd23f" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><circle cx="60" r="14" fill="#fff" stroke="${INK}" stroke-width="5"/>` + A.T(255, 30, '$25–$50+', 84, INK, 'Anton'), x: 300, y: 360, r: -6, at: '$25' },
      { penny: { expr: 'happy', pose: 'cheer' }, x: 1050, y: 400, at: 0 },
    ], caps: [['BIGGER TICKETS', 'bigger', { y: 110 }]] },

    { at: 'But the biggest expense', bg: 'sky', els: [
      ...[0, 1, 2, 3, 4].map(i => ({ a: (t) => g(A.bean(['#5cc4ff', '#ffd23f', '#2fb36b', '#a46cff', '#ff8a3d'][i], { hat: 'cap' }), { y: Math.abs(Math.sin(t * 7 + i)) * -10 }), x: 160 + i * 240, y: 520, at: i === 0 ? 'walks' : .8 + i * .12 })),
      { a: `<path d="M0 0 L90 -60 H330 V60 H90Z" fill="#e8333b" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><circle cx="56" r="12" fill="#fff" stroke="${INK}" stroke-width="5"/>` + A.T(210, 20, 'WAGES', 56, '#fff'), x: 450, y: 250, r: -4, at: 'uniform' },
    ], caps: [['BIGGEST EXPENSE', 'biggest', { y: 100, color: '#ff6b6b' }]] },

    { at: 'Labor eats the profit', bg: '#fff6dd', cam: false, els: [
      { a: (t, sc) => { const cx = 120 + (t - sc.start) * 560; let s = '';
        for (let i = 0; i < 6; i++) { const x = 380 + i * 150; if (cx < x - 60) s += g(A.coinStack(3), { x, y: 470 }); }
        const m = Math.abs(Math.sin((t - sc.start) * 12)) * 46;
        s += g(`<circle r="110" fill="#5cc4ff" stroke="${INK}" stroke-width="8"/><path d="M0 0 L125 ${-m} L125 ${m}Z" fill="#fff6dd" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><circle cx="10" cy="-55" r="12" fill="${INK}"/>` + A.T(-20, 70, 'LABOR', 36, '#fff').replace('<text', `<text stroke="${INK}" stroke-width="4" paint-order="stroke"`), { x: cx, y: 440 });
        return s; }, anim: 'none' },
    ], caps: [['LABOR EATS THE PROFIT', 'eats', { y: 120 }]] },

    { at: "And then there's the one that quietly", bg: 'burst:#ff4f7b', els: [
      { a: `<circle r="80" fill="#ffd23f" stroke="${INK}" stroke-width="8"/>` + A.T(0, 26, '#4', 80), x: 640, y: 440 },
    ], caps: [['TOOK OVER AMERICA', 'took over', { y: 130, size: 90 }], ['EXPRESS TUNNEL', 'Express', { y: 620, size: 80, color: '#ffd23f' }]] },

    { at: 'a long, narrow building', bg: 'sky', els: [
      { a: (t, sc) => tunnelLong(t, sc.cue('pulls')), x: 640, y: 590, s: 1.15 },
      { a: `<circle r="62" fill="#fff" stroke="${INK}" stroke-width="7"/>` + A.T(0, 16, '3:00', 40), x: 1120, y: 130, at: 'three minutes' },
    ], caps: [['CONVEYOR BELT', 'conveyor', { y: 110, x: 560 }]] },

    { at: 'and a row of free vacuums', bg: 'sky', els: [
      ...[0, 1, 2, 3, 4].map(i => ({ a: A.vacuum(), x: 200 + i * 220, y: 520, s: 1.3, at: .1 + i * .12 })),
    ], caps: [['FREE VACUUMS', 'free', { y: 110 }], ['(DO IT YOURSELF)', 'yourself', { y: 200, size: 50 }]] },

    { at: 'No towel crew', bg: '#fff6dd', els: [
      { a: card(300, 300) + g(A.towel(), { y: -20, s: 1.6 }) + g(label('TOWEL CREW', 36), { y: 120 }), x: 420, y: 370, cross: 'towel' },
      { a: card(300, 300) + g(A.vacuum(), { y: 0, s: 1.1 }) + g(label('INTERIORS', 36), { y: 120 }), x: 860, y: 370, at: 'interior', cross: 'cleaning' },
    ] },

    { at: 'On a busy day', bg: 'split:#e6f7ff,#fff6dd', els: [
      { count: [0, 100, '', '+'], x: 320, y: 300, size: 170, at: 'hundred', color: '#7dff9b' },
      { a: A.T(0, 0, 'CARS / HOUR', 48), x: 320, y: 420, at: 'hundred' },
      ...[0, 1, 2].map(i => ({ a: A.bean(['#5cc4ff', '#ffd23f', '#2fb36b'][i], { hat: 'cap', mood: 'happy' }), x: 820 + i * 150, y: 380, s: .9, at: i === 0 ? 'three or four' : .2 + i * .15 })),
      { a: A.T(0, 0, '3–4 STAFF', 56), x: 960, y: 560, at: 'employees' },
    ], caps: [['BUSY DAY', 'busy', { y: 100 }]] },

    { at: "That's the one investors are obsessed", bg: 'sky', els: [
      { a: A.wash(500, 280), x: 640, y: 590, s: .9 },
      ...[0, 1, 2].map(i => ({ a: A.investor({ mood: 'happy' }) + `<path d="M-20 -190 q20 -30 20 0 q0 -30 20 0 q0 25 -20 40 q-20 -15 -20 -40Z" fill="#e8333b" stroke="${INK}" stroke-width="5"/>`, x: [190, 1090, 330][i], y: [500, 500, 540][i], s: .85, at: i * .3 + .1, flip: true })),
    ], caps: [['OBSESSED', 'obsessed', { y: 110, color: '#ff6b6b' }]] },

    { at: "And that's the one this video", bg: '#a46cff', els: [
      { penny: { expr: 'smug', pose: 'point' }, x: 330, y: 380, s: 1.1 },
      { a: A.wash(400, 220, 'EXPRESS'), x: 880, y: 520, s: .9, at: 'video' },
      { a: A.sheet(5, 2), x: 880, y: 300, at: 'numbers', s: .8, r: 6 },
    ], caps: [['THIS ONE', 'about', { x: 880, y: 640, color: '#ffd23f' }], ['NOT A CAR WASH?', 'stops', { y: 100, size: 70 }]] },

    { at: 'It starts looking like a machine', bg: 'burst:#19b5a5', els: [
      { a: `<path d="M-60 -60 H40 V-20 H0 V20" fill="none" stroke="#9aa3ad" stroke-width="30"/><path d="M-60 -60 H40 V-20 H0 V20" fill="none" stroke="${INK}" stroke-width="5"/>` + g(A.drop(), { y: 80, s: .7 }), x: 180, y: 360, at: 'tap water' },
      { a: A.wash(420, 240, 'MACHINE'), x: 640, y: 520, s: .9, at: 'machine' },
      { a: (t, sc) => [...Array(5)].map((_, i) => { const p = ((t - sc.cue('recurring')) * .9 + i / 5) % 1; return g(bill(.9), { x: p * 380, y: -Math.sin(p * Math.PI) * 120, r: p * 200 }); }).join(''), x: 820, y: 460, at: 'recurring', anim: 'none' },
    ], caps: [['TAP WATER', 'tap', { x: 200, y: 160, size: 60 }], ['RECURRING REVENUE', 'recurring', { y: 640, color: '#7dff9b' }]] },
  ]);
})();
