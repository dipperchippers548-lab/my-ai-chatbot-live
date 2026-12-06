// Section 5 — the unlimited wash club (≈5:56–8:05)
(function () {
  const { INK, g, carSide, bill, bubble, card, label, easeInOut, easeOut, lerp, clamp, pop, redX } = KIT;
  const A = ART;
  const big = (txt, size = 150, color = '#7dff9b') => `<text text-anchor="middle" font-family="Anton" font-size="${size}" fill="${color}" stroke="${INK}" stroke-width="${size * .12}" paint-order="stroke" stroke-linejoin="round" y="${size * .35}">${txt}</text>`;
  const club = (s = 1) => g(`<rect x="-220" y="-135" width="440" height="270" rx="26" fill="#ffd23f" stroke="${INK}" stroke-width="8"/><rect x="-220" y="-60" width="440" height="40" fill="${INK}"/>` +
    A.T(0, -82, 'SUDS CLUB', 44) + A.T(0, 50, 'UNLIMITED', 58) + A.T(0, 105, 'WASHES', 40, '#2e9e44'), { s });
  // month grid with n washes marked
  const month = (n, title = 'THIS MONTH') => A.calendar(title, [3, 10, 15, 8, 17, 1].slice(0, n));
  const pair = (a, b, ca = '#7dff9b', cb = '#ff6b6b') => g(big(a, 120, ca), { x: -230 }) + A.T(0, 30, 'vs', 60, INK, 'Marker') + g(big(b, 120, cb), { x: 230 });

  SC([
    { at: 'So the industry came up with a fix', bg: 'burst:#19b5a5', els: [
      { a: `<path d="M-60 40 Q-100 -10 -80 -60 Q-50 -130 0 -130 Q50 -130 80 -60 Q100 -10 60 40Z" fill="#fff6b0" stroke="${INK}" stroke-width="8"/><rect x="-46" y="40" width="92" height="50" rx="8" fill="#9aa3ad" stroke="${INK}" stroke-width="7"/>` + [...Array(8)].map((_, i) => `<path d="M0 -190 V-230" stroke="#ffd23f" stroke-width="12" stroke-linecap="round" transform="rotate(${-70 + i * 20} 0 -40)"/>`).join(''), x: 640, y: 420, s: 1.2, at: 'fix' },
    ], caps: [['THE FIX', 'fix', { y: 110, size: 110, color: '#ffd23f' }], ['CHANGED EVERYTHING', 'changed', { y: 660, size: 60 }]] },

    { at: 'The unlimited wash club', bg: 'burst:#a46cff', els: [
      { a: club(1.3), x: 640, y: 380, r: -5, at: 'unlimited' },
    ] },

    { at: 'For a monthly fee', bg: '#e6f7ff', els: [
      { a: big('$20–40', 130, '#7dff9b') + A.T(0, 110, 'PER MONTH', 48), x: 330, y: 330, at: '$20' },
      { a: (t, sc) => A.calendar('EVERY DAY?', [...Array(20)].map((_, i) => i).filter(i => t > sc.cue('every day') + i * .06)), x: 920, y: 380, s: 1.2, at: 'as often' },
    ], caps: [['AS OFTEN AS YOU WANT', 'as often', { y: 680, size: 60 }]] },

    { at: 'It sounds incredibly generous', bg: 'burst:#ff4f7b', els: [
      { penny: { expr: 'happy', pose: 'cheer' }, x: 640, y: 440, s: 1.2 },
    ], caps: [['SO GENEROUS!', 'generous', { y: 120, color: '#ffd23f' }]] },

    { at: 'It sounds like a deal the car wash', bg: 'grey', els: [
      { a: A.wash(500, 260), x: 640, y: 600, s: .85 },
      { a: (t) => g(A.bars([180, 140, 100, 60, 30], 1, ['#e8333b']), { s: .8 }), x: 1080, y: 320, at: 'lose money' },
    ], caps: [['LOSE MONEY?', 'lose money', { y: 100, color: '#ff6b6b' }]] },

    { at: "It isn't", bg: 'burst:#2e9e44', els: [
      { penny: { expr: 'smug', pose: 'point' }, x: 640, y: 430, s: 1.3 },
    ], caps: [["IT ISN'T.", "isn't", { y: 130, size: 120, color: '#ffd23f' }]] },

    { at: "Because it's priced exactly like a gym", bg: '#fff6dd', els: [
      { a: A.dumbbell(), x: 330, y: 300, s: 1.6, at: 'gym' },
      { a: (t, sc) => [...Array(5)].map((_, i) => g(t > sc.cue("don't show") && i > 0 ? `<rect x="-40" y="40" width="80" height="20" rx="6" fill="#c9ced6" stroke="${INK}" stroke-width="5"/>` : A.bean(['#5cc4ff', '#ffd23f', '#2fb36b', '#a46cff', '#ff8a3d'][i]), { x: 680 + i * 120, y: 500, s: .7 })).join(''), at: 'membership' },
    ], caps: [['LIKE A GYM', 'gym', { x: 330, y: 110 }], ["PRICED ON WHO DOESN'T SHOW UP", "don't show", { y: 660, size: 50, color: '#ff6b6b' }]] },

    { at: "Let's run the math", bg: '#253042', els: [
      { a: `<rect x="-130" y="-180" width="260" height="360" rx="24" fill="#4b4f58" stroke="${INK}" stroke-width="8"/><rect x="-100" y="-150" width="200" height="80" rx="8" fill="#c9eebc"/>` + A.T(80, -92, '$$$', 50, INK, 'Anton', 'end') +
        [...Array(9)].map((_, i) => `<rect x="${-100 + (i % 3) * 70}" y="${-50 + Math.floor(i / 3) * 70}" width="56" height="56" rx="10" fill="${i === 8 ? '#ff8a3d' : '#fff'}" stroke="${INK}" stroke-width="5"/>`).join(''), x: 640, y: 400, at: 'math' },
    ], caps: [['RUN THE MATH', 'math', { y: 110, color: '#ffd23f' }]] },

    { at: 'Say a member pays $30', bg: '#e7f8e3', els: [
      { a: A.bean('#5cc4ff', { mood: 'happy' }) + g(club(.35), { x: 90, y: 10 }), x: 280, y: 420, s: 1.3 },
      { a: big('$30/mo', 110), x: 280, y: 160, at: '$30' },
      { a: month(2), x: 900, y: 380, s: 1.3, at: 'twice' },
    ], caps: [['COMES TWICE', 'twice', { x: 900, y: 110 }]] },

    { at: "That's $15 a wash", bg: '#fff6dd', els: [
      { a: pair('$15', '$3'), x: 640, y: 340, at: '$15' },
      { a: A.T(-230, 0, 'PER WASH', 40) + A.T(230, 0, 'TO DELIVER', 40), x: 640, y: 470, at: '$3' },
    ] },

    { at: 'If they only come once', bg: '#fff6dd', els: [
      { a: month(1, 'ONCE'), x: 280, y: 380, s: 1.1 },
      { a: pair('$30', '$3'), x: 840, y: 360, s: .9, at: '$30' },
    ] },

    { at: 'And if they get busy and forget', bg: '#e6f7ff', els: [
      { a: month(0, 'FORGOT'), x: 280, y: 380, s: 1.1, at: 'forget' },
      { a: A.bean('#a46cff') + `<path d="M-20 -48 h24 M8 -48 h24" stroke="${INK}" stroke-width="6"/>` + A.T(80, -110, 'z', 50, '#5cc4ff') + A.T(120, -150, 'z', 40, '#5cc4ff'), x: 640, y: 440, at: 'busy' },
      { a: big('$30', 150) + A.T(0, 120, 'FOR NOTHING', 50), x: 1010, y: 330, at: 'made $30' },
    ] },

    { at: 'And the car still gets charged', bg: 'grey', els: [
      { a: (t) => A.rainCloud(t, 1.1), x: 640, y: 170 },
      { a: `<rect x="-200" y="-120" width="400" height="240" rx="24" fill="#5cc4ff" stroke="${INK}" stroke-width="8"/><rect x="-200" y="-60" width="400" height="40" fill="${INK}"/>` + A.T(0, 70, 'CHARGED $30 ✓', 46, '#fff'), x: 640, y: 480, at: 'charged', r: -4 },
    ], caps: [['EVEN WHEN IT RAINS', 'rains', { y: 690, size: 54 }]] },

    { at: "That's why the moment you pull up", bg: 'sky', els: [
      { a: carSide('#e83b3b', { driver: true }), x: 420, y: 590, s: 2.2 },
      { a: A.bean('#19b5a5', { hat: 'cap', mood: 'happy', prop: g(A.tablet('JOIN!'), { x: 90, y: -40, s: .55 }) }), x: 900, y: 510, at: 'tablet' },
    ], caps: [['WANNA JOIN THE CLUB?', 'join', { y: 100 }]] },

    { at: 'At many washes, that employee', bg: '#e7f8e3', els: [
      { a: A.bean('#19b5a5', { hat: 'cap', mood: 'happy' }), x: 380, y: 450, s: 1.3 },
      { a: (t, sc) => [...Array(4)].map((_, i) => t > sc.cue('bonus') + i * .4 ? g(bill(1), { x: 780 + (i % 2) * 130, y: 300 + Math.floor(i / 2) * 110, r: i * 13 - 10 }) : '').join(''), anim: 'none' },
    ], caps: [['+BONUS PER SIGN-UP', 'bonus', { y: 110, color: '#7dff9b' }]] },

    { at: "And once you're in", bg: 'burst:#5cc4ff', els: [
      { a: club(1), x: 640, y: 400, r: 4 },
    ], caps: [['EFFORTLESS', 'effortless', { y: 120, size: 110 }]] },

    { at: 'A camera reads your license plate', bg: 'sky', els: [
      { a: A.camera(), x: 240, y: 240, s: 1.2, at: 'camera' },
      { a: A.plate('MEMBER'), x: 240, y: 430, at: 'license' },
      { a: (t, sc) => A.gate(clamp((t - sc.cue('gate opens')) / .5)), x: 760, y: 560, at: 'gate' },
      { a: `<rect x="-90" y="-60" width="180" height="120" rx="16" fill="#a0662f" stroke="${INK}" stroke-width="7"/><path d="M-90 -20 H90" stroke="${INK}" stroke-width="6"/>`, x: 1080, y: 300, at: 'wallet', cross: 'wallet', crossSize: 100 },
    ] },

    { at: 'Signing up takes 30 seconds', bg: '#e6f7ff', els: [
      { a: `<circle r="130" fill="#fff" stroke="${INK}" stroke-width="10"/><rect x="-24" y="-170" width="48" height="36" rx="6" fill="${INK}"/>` + A.T(0, 30, '0:30', 90, INK, 'Anton'), x: 640, y: 400, at: 'seconds' },
    ], caps: [['SIGN UP: 30 SECONDS', 'Signing', { y: 110 }]] },

    { at: "Remembering that you're still paying", bg: '#fff6dd', els: [
      { a: (t, sc) => [...Array(6)].map((_, i) => t > sc.start + i * .35 ? g(A.calendar(['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'][i], []), { x: i * 26, y: i * 22, s: .8 }) : '').join(''), x: 300, y: 260, anim: 'none' },
      { a: A.bean('#a46cff', { mood: 'neutral' }) + A.T(60, -140, '?', 80, '#ffd23f').replace('<text', `<text stroke="${INK}" stroke-width="6" paint-order="stroke"`), x: 980, y: 460, at: 'remembering' },
    ], caps: [['A LOT LONGER', 'longer', { y: 100, color: '#ff6b6b' }]] },

    { at: 'At a mature express wash', bg: '#e7f8e3', els: [
      { a: (t, sc) => A.pie(lerp(0, .58, easeOut((t - sc.cue('half')) / .8)), '#ffd23f', '#fff', 170), x: 420, y: 400, at: 'members' },
      { a: `<rect x="-24" y="-24" width="48" height="48" fill="#ffd23f" stroke="${INK}" stroke-width="5"/>` + A.T(40, 14, 'MEMBERS', 44, INK, 'Lucky', 'start') + `<rect x="-24" y="56" width="48" height="48" fill="#fff" stroke="${INK}" stroke-width="5"/>` + A.T(40, 94, 'EVERYONE ELSE', 44, INK, 'Lucky', 'start'), x: 760, y: 360, at: 'members' },
    ], caps: [['MORE THAN HALF', 'half', { y: 100 }]] },

    { at: 'And that changes what the business', bg: 'burst:#a46cff', els: [
      { a: club(.8), x: 640, y: 420, r: -4 },
    ], caps: [['A DIFFERENT BUSINESS', 'changes', { y: 120 }]] },

    { at: "It's no longer a business that depends", bg: '#e6f7ff', els: [
      { a: (t) => A.sun(t, 1.4), x: 640, y: 380, at: 'sunny', cross: 'weekends', crossSize: 130 },
    ], caps: [['NOT RELYING ON SUNNY WEEKENDS', 'sunny', { y: 650, size: 54 }]] },

    { at: "It's a business with predictable", bg: '#e7f8e3', els: [
      { a: (t) => A.sun(t, .7), x: 260, y: 170, at: 'whether' },
      { a: (t) => A.rainCloud(t, .7), x: 1020, y: 170, at: 'rains' },
      { a: (t, sc) => { const p = clamp((t - sc.cue('predictable')) / 1.6); return `<path d="M-400 0 H400" stroke="${INK}" stroke-width="6"/><polyline points="${[...Array(9)].map((_, i) => `${-400 + i * 100 * p},${-120}`).join(' ')}" fill="none" stroke="#2e9e44" stroke-width="14"/>` + [...Array(Math.floor(p * 8))].map((_, i) => g(bill(.6), { x: -350 + i * 100, y: -60 })).join(''); }, x: 640, y: 520, at: 'predictable' },
    ], caps: [['PREDICTABLE INCOME', 'predictable', { y: 100 }]] },

    { at: 'Picture a strong location', bg: '#fff6dd', els: [
      { a: (t, sc) => { let s = ''; const n = Math.floor(clamp((t - sc.cue('2')) / 1.6) * 120); for (let i = 0; i < n; i++) s += g(`<circle r="13" fill="#F7BE2F" stroke="${INK}" stroke-width="3"/>`, { x: (i % 15) * 36, y: Math.floor(i / 15) * 36 }); return s; }, x: 120, y: 230, anim: 'none' },
      { count: [0, 2500, '', ''], x: 960, y: 300, size: 140, at: '2', dur: 1.6, color: '#ffd23f' },
      { a: A.T(0, 0, 'MEMBERS', 54), x: 960, y: 420, at: 'members' },
      { a: A.T(0, 0, '× $30/month', 54, '#2e9e44'), x: 960, y: 510, at: '$30' },
    ] },

    { at: "That's $75", bg: '#2e9e44', els: [
      { count: [0, 75000, '$', ''], x: 640, y: 240, size: 140, at: '$75', dur: .8 },
      { a: A.T(0, 0, 'PER MONTH', 50, '#fff'), x: 640, y: 340, at: '$75' },
      { count: [0, 900000, '$', ''], x: 640, y: 480, size: 120, at: '$900', dur: .9, color: '#ffd23f' },
      { a: A.T(0, 0, 'PER YEAR', 46, '#fff'), x: 640, y: 570, at: '$900' },
    ], caps: [['BEFORE ONE REGULAR WASH', 'before', { y: 670, size: 50 }]] },

    { at: 'Add in the drive up customers', bg: 'burst:#2e9e44', els: [
      { a: carSide('#e83b3b'), x: 240, y: 560, s: 1.3, at: 'drive up' },
      { a: big('$1.5–2M', 170, '#7dff9b') + A.T(0, 120, 'PER YEAR', 50, '#fff'), x: 720, y: 330, at: 'one and a half' },
    ], caps: [['REVENUE', 'revenue', { x: 720, y: 600, size: 80 }]] },

    { at: 'Take out labor', bg: '#fff6dd', els: [
      { a: (t, sc) => { const items = ['labor', 'utilities', 'soap', 'repairs', 'credit card', 'marketing', 'insurance', 'property taxes']; let n = 0; items.forEach(w => { if (t > sc.cue(w)) n++; });
        const keep = lerp(1, .42, n / items.length);
        return `<rect x="-120" y="-400" width="240" height="400" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="-120" y="${-400 * keep}" width="240" height="${400 * keep}" fill="#2e9e44" stroke="${INK}" stroke-width="7"/>` + A.T(0, 50, 'REVENUE', 40); }, x: 300, y: 560 },
      ...['LABOR', 'UTILITIES', 'SOAP', 'REPAIRS', 'CARD FEES', 'MARKETING', 'INSURANCE', 'TAXES'].map((n, i) => ({ a: `<rect x="-130" y="-30" width="260" height="60" rx="12" fill="#ffe1e1" stroke="${INK}" stroke-width="5"/>` + A.T(0, 14, '− ' + n, 34, '#e8333b'), x: 700 + (i % 2) * 290, y: 170 + Math.floor(i / 2) * 85, at: ['labor', 'utilities', 'soap', 'repairs', 'credit card', 'marketing', 'insurance', 'property taxes'][i], anim: 'slide' })),
    ], caps: [['STILL A BIG SLICE LEFT', 'large share', { x: 840, y: 600, size: 54, color: '#7dff9b' }]] },

    { at: 'Often far more than a restaurant', bg: '#e6f7ff', els: [
      { a: A.restaurant(), x: 220, y: 380, s: .8, at: 'restaurant' },
      { a: A.store('RETAIL', '#a46cff'), x: 640, y: 380, s: .8, at: 'retail' },
      { a: A.wash(320, 200, 'TUNNEL'), x: 1060, y: 380, s: .7, at: 'restaurant' },
      { a: (t, sc) => { const p = easeOut((t - sc.cue('dream')) / .7); return [[220, 70, '#e8333b'], [640, 90, '#e8333b'], [1060, 260, '#2e9e44']].map(([x, h, c]) => `<rect x="${x - 50}" y="${680 - h * p}" width="100" height="${h * p}" fill="${c}" stroke="${INK}" stroke-width="6"/>`).join(''); }, anim: 'none', at: 'dream' },
    ], caps: [['FRACTION OF THE STAFF', 'fraction', { y: 90, size: 60 }]] },

    { at: 'Low labor, cheap product', bg: '#253042', els: [
      ...[['LOW LABOR', 'low labor'], ['CHEAP PRODUCT', 'cheap'], ['RAIN-PROOF REVENUE', 'rain']].map(([n, cue], i) => ({ a: `<path d="M-40 0 L-10 30 L40 -30" fill="none" stroke="#7dff9b" stroke-width="18" stroke-linecap="round"/>` + A.T(70, 22, n, 70, '#fff', 'Lucky', 'start'), x: 300, y: 220 + i * 150, at: cue, anim: 'slide' })),
    ] },

    { at: "If you're an investor", bg: 'sky', els: [
      { a: A.wash(500, 260), x: 640, y: 600, s: .85 },
      ...[0, 1, 2, 3].map(i => ({ a: A.investor({ mood: 'happy' }), x: [140, 1140, 300, 980][i], y: 520, s: .8, at: i < 2 ? 'investor' : 'noticed' })),
    ], caps: [['IRRESISTIBLE', 'irresistible', { y: 90, color: '#ffd23f' }], ['INVESTORS NOTICED', 'noticed', { y: 180, size: 60 }]] },
  ]);
})();
