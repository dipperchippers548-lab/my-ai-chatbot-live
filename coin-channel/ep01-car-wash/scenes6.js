// Sections 6 + 7 — Wall Street, the crash, the ending (≈8:05–11:14)
(function () {
  const { INK, g, carSide, bill, bubble, card, label, easeInOut, easeOut, lerp, clamp, pop, redX } = KIT;
  const A = ART;
  const big = (txt, size = 150, color = '#7dff9b') => `<text text-anchor="middle" font-family="Anton" font-size="${size}" fill="${color}" stroke="${INK}" stroke-width="${size * .12}" paint-order="stroke" stroke-linejoin="round" y="${size * .35}">${txt}</text>`;
  const tag = (txt, c = '#ffd23f', w = 240) => `<path d="M0 0 L70 -54 H${w} V54 H70Z" fill="${c}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><circle cx="44" r="12" fill="#fff" stroke="${INK}" stroke-width="5"/>` + A.T((w + 60) / 2, 22, txt, 58, INK, 'Anton');
  const stepBadge = (txt) => `<rect x="-200" y="-44" width="400" height="88" rx="16" fill="#ffd23f" stroke="${INK}" stroke-width="7"/>` + A.T(0, 18, txt, 48);
  const club = (s = 1) => g(`<rect x="-220" y="-135" width="440" height="270" rx="26" fill="#ffd23f" stroke="${INK}" stroke-width="8"/><rect x="-220" y="-60" width="440" height="40" fill="${INK}"/>` + A.T(0, -82, 'SUDS CLUB', 44) + A.T(0, 50, 'UNLIMITED', 58), { s });
  const mini = (c = '#ff4f7b', name = 'WASH', s = .45) => g(A.wash(360, 220, name, c), { s });
  const printer = (t, t0) => A.wash(560, 300, 'MONEY PRINTER', '#2e9e44') + [...Array(8)].map((_, i) => { const p = ((t - t0) * .9 + i / 8) % 1; return g(bill(1.1), { x: lerp(0, (i % 2 ? 1 : -1) * (300 + i * 40), p), y: -120 - Math.sin(p * Math.PI) * 300 + p * 120, r: p * 360 * (i % 2 ? 1 : -1) }); }).join('');

  SC([
    // ── Wall Street
    { at: 'Over the past decade', bg: 'sky', els: [
      { a: A.wash(500, 260), x: 640, y: 600, s: .8 },
      ...[0, 1, 2].map(i => ({ a: A.investor(), x: [150, 1130, 300][i], y: 520, s: .8, at: i ? 'investment groups' : 'private equity' })),
      { a: (t, sc) => [...Array(8)].map((_, i) => { const p = ((t - sc.cue('poured')) * 1.1 + i / 8) % 1; return g(bill(.8), { x: lerp(i % 2 ? 1100 : 180, 640, p), y: lerp(300, 470, p) - Math.sin(p * Math.PI) * 120, r: p * 300 }); }).join(''), at: 'poured', anim: 'none' },
    ], caps: [['PRIVATE EQUITY', 'private equity', { y: 100 }], ['POURED IN', 'poured', { y: 190, size: 60, color: '#7dff9b' }]] },

    { at: 'The playbook was simple', bg: '#253042', els: [
      { a: `<rect x="-200" y="-150" width="400" height="300" rx="14" fill="#e8333b" stroke="${INK}" stroke-width="8"/><path d="M0 -150 V150" stroke="${INK}" stroke-width="6"/>` + A.T(-100, -30, 'PLAY', 54, '#fff') + A.T(-100, 30, 'BOOK', 54, '#fff') + `<path d="M40 -90 h120 M40 -40 h120 M40 10 h120 M40 60 h90" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`, x: 640, y: 400, at: 'playbook' },
    ], caps: [['THE PLAYBOOK', 'playbook', { y: 110, color: '#ffd23f' }]] },

    { at: 'Buy up independent', bg: 'sky', els: [
      { a: stepBadge('1. BUY'), x: 640, y: 100 },
      { a: A.wash(420, 240, "BOB'S WASH", '#ff8a3d'), x: 470, y: 600, s: .8, at: 'independent' },
      { a: A.bean('#ff8a3d', { mood: 'happy' }) + g(A.bean('#ffd23f', { mood: 'happy' }), { x: 110, y: 30, s: .7 }), x: 160, y: 520, s: .8, at: 'family' },
      { a: A.investor(), x: 980, y: 520, s: .9, at: 'Buy' },
      { a: A.forSale('SOLD'), x: 760, y: 400, s: .8, at: 'washes' },
    ] },

    { at: 'Give them a bright new brand', bg: '#1d2747', els: [
      { a: stepBadge('2. REBRAND'), x: 640, y: 100 },
      { a: A.neon('ZOOM!', '#ff4f7b'), x: 640, y: 300, s: 1.2, at: 'brand' },
      { a: (t) => g(coinSVG({ expr: 'happy', pose: 'cheer' }), { s: .7 }).replace(/#F7BE2F/g, '#7dff9b'), x: 320, y: 470, at: 'mascot' },
      { a: (t) => A.neon('WASH', ['#5cc4ff', '#ffd23f'][Math.floor(t * 3) % 2]), x: 900, y: 520, s: .8, at: 'neon' },
    ] },

    { at: 'Push everyone into memberships', bg: '#e7f8e3', els: [
      { a: stepBadge('3. MEMBERSHIPS'), x: 640, y: 100 },
      { a: club(1), x: 640, y: 420, at: 'memberships', r: -4 },
    ] },

    { at: 'Raise prices a little', bg: '#fff6dd', els: [
      { a: stepBadge('4. RAISE PRICES'), x: 640, y: 100 },
      { a: (t, sc) => tag(t > sc.cue('little') + .2 ? '$33' : '$30', '#ffd23f', 240), x: 470, y: 400, s: 1.3 },
      { a: `<path d="M0 60 V-60" stroke="#2e9e44" stroke-width="20" stroke-linecap="round"/><path d="M0 -60 l-30 30 M0 -60 l30 30" stroke="#2e9e44" stroke-width="20" stroke-linecap="round"/>`, x: 900, y: 400, s: 1.3, at: 'little' },
    ] },

    { at: 'Then do it again and again', bg: '#e6f7ff', els: [
      { a: (t, sc) => { const n = Math.min(40, Math.floor(clamp((t - sc.cue('again')) / 2.6) * 40) + 1); let s = ''; for (let i = 0; i < n; i++) s += g(mini(['#ff4f7b', '#5cc4ff', '#ffd23f', '#a46cff'][i % 4], 'ZOOM!', .22), { x: (i % 10) * 105, y: Math.floor(i / 10) * 95 }); return s; }, x: 170, y: 220, anim: 'none' },
      { a: A.stamp('SOLD!', '#2e9e44'), x: 640, y: 380, r: -10, at: 'sell the whole', s: 1.1 },
      { a: `<rect x="-130" y="-50" width="260" height="100" rx="14" fill="${INK}"/>` + A.T(0, 20, 'IPO ▲', 56, '#7dff9b', 'Anton'), x: 1040, y: 560, at: 'public' },
    ], caps: [['×100', 'hundred', { y: 100, size: 110, color: '#ffd23f' }]] },

    { at: 'Some chains grew from a handful', bg: '#e3f0d5', els: [
      { a: (t, sc) => { const n = Math.floor(clamp((t - sc.cue('hundreds')) / 1.4) * 34) + 4; let s = `<rect x="-480" y="-260" width="960" height="520" rx="24" fill="#e3f0d5" stroke="${INK}" stroke-width="7"/><path d="M-480 -40 H480 M-120 -260 V260 M200 -260 V260 M-480 140 H480" stroke="#fff" stroke-width="26"/>`; for (let i = 0; i < n; i++) s += g(A.pin(['#e8333b', '#3b7be8', '#a46cff'][i % 3]), { x: ((i * 173) % 880) - 440, y: ((i * 97) % 440) - 220, s: .3 }); return s; }, x: 640, y: 400 },
    ], caps: [['HANDFUL → HUNDREDS', 'hundreds', { y: 80, size: 70 }]] },

    { at: 'And to grow that fast', bg: 'burst:#a46cff', els: [
      { penny: { expr: 'smug', pose: 'think', tie: true }, x: 640, y: 440, s: 1.2 },
    ], caps: [['A CLEVER TRICK', 'clever', { y: 110 }], ['SALE-LEASEBACK', 'sale', { y: 650, color: '#ffd23f' }]] },

    { at: 'You build a new car wash, then', bg: 'sky', els: [
      { a: A.wash(440, 240, 'NEW WASH'), x: 300, y: 600, s: .8, at: 'build' },
      { a: A.forSale('SOLD'), x: 560, y: 420, s: .8, at: 'sell the land' },
      { a: A.investor({ mood: 'happy' }), x: 760, y: 520, s: .8, at: 'real estate' },
      { a: `<rect x="-130" y="-170" width="260" height="340" rx="10" fill="#fff" stroke="${INK}" stroke-width="7"/>` + A.T(0, -110, 'LEASE', 54, '#3b7be8') + [...Array(4)].map((_, i) => `<path d="M-90 ${-50 + i * 36} H90" stroke="#c5cbd3" stroke-width="8"/>`).join('') + A.T(0, 140, '20 YEARS', 40, '#e8333b'), x: 1060, y: 360, at: 'rent it back', r: 4 },
    ], caps: [['RENT IT BACK', 'rent it back', { x: 1060, y: 90 }]] },

    { at: 'Suddenly, the millions you spent', bg: 'burst:#2e9e44', els: [
      { penny: { expr: 'happy', pose: 'cheer' }, x: 330, y: 440 },
      { a: (t, sc) => [...Array(8)].map((_, i) => { const p = clamp((t - sc.cue('come back') - i * .1) / .7); return p ? g(bill(1), { x: lerp(1300, 330 + (i % 3) * 40 - 40, easeOut(p)), y: lerp(100 + i * 50, 260, easeOut(p)), r: i * 20 }) : ''; }).join(''), anim: 'none' },
      { a: mini('#5cc4ff', 'NEXT ONE', .6), x: 960, y: 560, at: 'next one' },
    ], caps: [['THE CASH COMES BACK', 'come back', { y: 100 }]] },

    { at: 'It sounds brilliant, and it is', bg: 'burst:#ffd23f', els: [
      { penny: { expr: 'happy', pose: 'cheer', then: [['worried', 'hold', 'goes wrong']] }, x: 640, y: 440, s: 1.2 },
    ], caps: [['BRILLIANT...', 'brilliant', { y: 110 }], ["...YOU DON'T OWN IT", 'own', { y: 660, size: 64, color: '#e8333b' }]] },

    { at: 'You owe rent on it', bg: '#fff6dd', els: [
      { a: (t, sc) => [...Array(8)].map((_, i) => t > sc.start + i * .3 ? g(`<rect x="-90" y="-60" width="180" height="120" rx="10" fill="#fff" stroke="${INK}" stroke-width="6"/>` + A.T(0, -10, 'RENT DUE', 30, '#e8333b') + A.T(0, 36, '$$$', 34, INK, 'Anton'), { x: (i % 4) * 230, y: Math.floor(i / 4) * 170, r: (i * 7) % 12 - 6 }) : '').join(''), x: 290, y: 300, anim: 'none' },
    ], caps: [['FOR DECADES', 'decades', { y: 100, color: '#ff6b6b' }], ['BUSY OR NOT', 'busy', { y: 650, size: 60 }]] },

    { at: 'And something did go wrong', bg: 'night', els: [
      { penny: { expr: 'shocked', pose: 'shrug' }, x: 640, y: 430, s: 1.3 },
    ], caps: [['SOMETHING WENT WRONG', 'wrong', { y: 110, color: '#ff6b6b' }]] },

    { at: 'The problem with a perfect spreadsheet', bg: '#e7f8e3', els: [
      { a: A.sheet(5, 1), x: 640, y: 380, s: 1.2, at: 'spreadsheet' },
      ...[0, 1, 2, 3].map(i => ({ a: A.investor(), x: [170, 1110, 330, 950][i], y: [420, 420, 600, 600][i], s: .7, at: i < 2 ? 'everyone else' : 'read it' })),
    ], caps: [['EVERYONE CAN READ IT', 'read it', { y: 100 }]] },

    { at: 'Every investor saw the same numbers', bg: 'dirt', els: [
      ...[0, 1, 2, 3, 4].map(i => ({ a: `<path d="M0 0 V-300 M0 -280 H220 M200 -280 V-200" stroke="#f2a51f" stroke-width="12" fill="none"/>` + `<rect x="170" y="-200" width="60" height="30" fill="#9aa3ad" stroke="${INK}" stroke-width="4"/>`, x: 80 + i * 240, y: 600, s: .8, at: i === 0 ? 'started building' : .1 + i * .2 + (T('started building', 551) - 552) })),
    ], caps: [['SAME NUMBERS', 'same numbers', { y: 90 }], ['EVERYONE BUILT', 'started building', { y: 180, size: 60, color: '#ffd23f' }]] },

    { at: 'Drive down certain suburban roads', bg: 'sky', els: [
      ...[['three', '#ff4f7b', 'ZOOM'], ['four', '#5cc4ff', 'SPLASH'], ['five', '#a46cff', 'BUBBLY'], ['brand new', '#ffd23f', 'SHINE'], ['couple of miles', '#2fb36b', 'GLOSS']].map(([cue, c, n], i) => ({ a: mini(c, n, .42), x: 140 + i * 250, y: 590, at: cue })),
    ], caps: [['3, 4, 5 TUNNELS', 'three', { y: 100 }], ['WITHIN A COUPLE OF MILES', 'couple', { y: 190, size: 52 }]] },

    { at: 'Each one costs millions to build', bg: 'sky', els: [
      ...[0, 1, 2, 3, 4].map(i => ({ a: mini(['#ff4f7b', '#5cc4ff', '#a46cff', '#ffd23f', '#2fb36b'][i], ['ZOOM', 'SPLASH', 'BUBBLY', 'SHINE', 'GLOSS'][i], .42), x: 140 + i * 250, y: 590, anim: 'none' })),
      ...[0, 1, 2, 3, 4].map(i => ({ a: g(tag('$5M', '#e8333b', 170), { s: .6 }), x: 90 + i * 250, y: 330, at: .2 + i * .12 })),
    ], caps: [['MILLIONS EACH', 'millions', { y: 100 }]] },

    { at: 'Each one needs thousands of members', bg: '#e6f7ff', els: [
      ...[0, 1, 2].map(i => ({ a: mini(['#ff4f7b', '#5cc4ff', '#a46cff'][i], ['ZOOM', 'SPLASH', 'BUBBLY'][i], .4), x: 260 + i * 380, y: 330, anim: 'none' })),
      { a: (t, sc) => [...Array(9)].map((_, i) => g(carSide(['#e83b3b', '#3b7be8', '#f2c230', '#2fb36b'][i % 4]), { x: 140 + i * 125 + Math.sin(t * 3 + i) * 10, y: 560, s: .65 })).join(''), at: 'town' },
    ], caps: [['ONLY SO MANY CARS', 'so many cars', { y: 680, size: 60, color: '#ff6b6b' }]] },

    { at: 'And a car wash membership is incredibly easy', bg: 'burst:#5cc4ff', els: [
      { a: club(.7), x: 360, y: 400, r: -6 },
      { a: club(.7).replace('#ffd23f', '#ff4f7b'), x: 920, y: 400, r: 6, at: 'switch' },
      { a: `<path d="M-100 -30 H100 M100 -30 l-30 -24 M100 -30 l-30 24 M100 30 H-100 M-100 30 l30 -24 M-100 30 l30 24" stroke="${INK}" stroke-width="14" stroke-linecap="round" fill="none"/>`, x: 640, y: 400, at: 'switch' },
    ], caps: [['EASY TO SWITCH', 'switch', { y: 110 }]] },

    { at: 'When a shiny new tunnel opens', bg: 'sky', els: [
      { a: A.wash(420, 240, 'OLD WASH', '#9aa3ad'), x: 260, y: 600, s: .7 },
      { a: A.wash(420, 240, 'SHINY NEW', '#5cc4ff'), x: 1020, y: 600, s: .7, at: 'shiny' },
      { a: A.banner('$1 FIRST MONTH!', '#e8333b', 460), x: 1000, y: 160, s: .8, at: '$1' },
      { a: (t, sc) => [...Array(4)].map((_, i) => { const p = clamp((t - sc.cue('follow') - i * .3) / 1.4); return g(carSide(['#e83b3b', '#3b7be8', '#f2c230', '#2fb36b'][i]), { x: lerp(420, 860, easeInOut(p)), y: 640, s: .6 }); }).join(''), at: 'follow', anim: 'none' },
    ], caps: [['MEMBERS FOLLOW THE DEAL', 'follow', { y: 300, size: 54 }]] },

    { at: 'So the old wash fights back', bg: 'sky', els: [
      { a: A.wash(420, 240, 'OLD WASH', '#9aa3ad'), x: 640, y: 600, s: .8 },
      { a: A.banner('50% OFF!!', '#ffd23f', 380), x: 640, y: 170, at: 'promotion', r: -4 },
    ], caps: [['FIGHTING BACK', 'fights', { y: 670, size: 64 }]] },

    { at: 'Prices start sliding', bg: '#fff6dd', els: [
      { a: (t, sc) => { const v = t > sc.cue('special') ? 'SPECIAL!' : t > sc.cue('$20') ? '$20' : t > sc.cue('$25') ? '$25' : '$30'; const drop = t > sc.cue('special') ? 3 : t > sc.cue('$20') ? 2 : t > sc.cue('$25') ? 1 : 0; return g(tag(v, drop === 3 ? '#ff6b6b' : '#ffd23f', drop === 3 ? 360 : 240), { y: drop * 90 }); }, x: 400, y: 200, s: 1.2 },
      { a: `<path d="M0 0 L260 380" stroke="#e8333b" stroke-width="22" stroke-linecap="round"/><path d="M260 380 l-6 -60 M260 380 l-56 -22" stroke="#e8333b" stroke-width="22" stroke-linecap="round"/>`, x: 820, y: 170, at: 'sliding' },
    ], caps: [['PRICES SLIDE', 'sliding', { x: 960, y: 90, color: '#ff6b6b' }]] },

    { at: 'Meanwhile, the costs', bg: '#e6f7ff', els: [
      { a: `<path d="M-400 0 H400" stroke="#e8333b" stroke-width="16"/>` + A.T(0, -40, 'COSTS', 54, '#e8333b'), x: 640, y: 300, at: 'costs' },
      { a: `<path d="M-400 -100 L400 120" stroke="#2e9e44" stroke-width="16"/>` + A.T(-300, -130, 'PRICES', 46, '#2e9e44'), x: 640, y: 450, at: 'costs' },
    ], caps: [["COSTS DON'T SLIDE", 'slide', { y: 100 }]] },

    { at: 'The loan payment is the same', bg: '#fff6dd', els: [
      { a: card(300, 360) + g(A.loan('LOAN'), { s: .8, y: -10 }), x: 260, y: 380, at: 'loan' },
      { a: card(300, 360) + g(A.loan('RENT'), { s: .8, y: -10 }), x: 640, y: 380, at: 'rent' },
      { a: card(300, 360) + g(A.wrench(), { y: -20 }) + g(label('REPAIRS', 40), { y: 140 }), x: 1020, y: 380, at: 'breaks' },
    ], caps: [['SAME', 'same', { y: 110, size: 100, color: '#ff6b6b' }]] },

    { at: 'And when your conveyor goes down', bg: 'tunnel', els: [
      { a: (t) => A.conveyor(0) + [...Array(5)].map((_, i) => `<path d="M${-60 + i * 30} -20 l${(Math.sin(t * 30 + i) * 20)} -40" stroke="#ffd23f" stroke-width="6"/>`).join(''), x: 640, y: 610, s: 2.4, at: 'conveyor' },
      { a: A.sign('CLOSED', '#e8333b', 240).replace('fill="#e8333b"', 'fill="#e8333b"'), x: 640, y: 330, at: 'goes down' },
      { a: (t) => A.sun(t, .6), x: 1120, y: 130, at: 'sunny' },
      { a: (t, sc) => [...Array(6)].map((_, i) => { const p = ((t - sc.cue('losing')) * .8 + i / 6) % 1; return g(bill(.9), { x: 640 + (i % 2 ? 1 : -1) * p * 600, y: 200 - p * 160, r: p * 400, o: 1 - p }); }).join(''), at: 'losing', anim: 'none' },
    ], caps: [['THOUSANDS AN HOUR', 'thousands', { y: 90, color: '#ff6b6b' }]] },

    { at: "That's how one of the biggest", bg: 'grey', els: [
      { a: A.wash(500, 260, 'BIG CHAIN', '#9aa3ad'), x: 640, y: 600, s: .85 },
      { a: A.stamp('BANKRUPT', '#e8333b'), x: 640, y: 330, r: -10, at: 'bankruptcy' },
      { a: `<rect x="-80" y="-40" width="160" height="80" rx="12" fill="#fff" stroke="${INK}" stroke-width="6"/>` + A.T(0, 18, '2025', 50, INK, 'Anton'), x: 1100, y: 140, at: '2025' },
    ], caps: [['DOZENS CLOSED', 'dozens', { y: 690, size: 54, color: '#ffd23f' }]] },

    { at: "It wasn't one big disaster", bg: '#fff6dd', els: [
      { a: `<path d="M0 -120 L30 -40 L110 -60 L60 0 L120 60 L30 40 L0 120 L-30 40 L-120 60 L-60 0 L-110 -60 L-30 -40Z" fill="#ff8a3d" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + A.T(0, 16, 'BOOM', 44, '#fff'), x: 640, y: 400, s: 1.3, cross: 'disaster', crossSize: 140 },
    ], caps: [['NOT ONE BIG DISASTER', 'disaster', { y: 100 }]] },

    { at: 'It was the same quiet math', bg: '#253042', els: [
      { a: (t) => [...Array(14)].map((_, i) => g(A.T(0, 0, ['−$', '+$', '÷', '×', '%', '−$'][i % 6], 60, i % 2 ? '#ff6b6b' : '#7dff9b', 'Anton'), { x: (i * 157 + t * 60) % 1280, y: 140 + (i * 83) % 460, o: .7 })).join(''), anim: 'none' },
    ], caps: [['THE SAME QUIET MATH', 'quiet math', { y: 360, size: 90, color: '#ffd23f' }], ['OVER AND OVER', 'over and over', { y: 480, size: 60 }]] },

    { at: 'Too much debt', bg: '#ffe1e1', els: [
      ...[['TOO MUCH DEBT', 'debt'], ['TOO MANY TUNNELS', 'tunnels'], ['TOO FEW CARS', 'chasing'], ['CHEAPER MEMBERSHIPS', 'cheaper']].map(([n, cue], i) => ({ a: `<rect x="-260" y="-48" width="520" height="96" rx="16" fill="#fff" stroke="${INK}" stroke-width="7"/>` + A.T(0, 20, n, 50, '#e8333b'), x: 640, y: 160 + i * 130, at: cue, anim: 'slide' })),
    ] },

    // ── Ending
    { at: 'So are car washes money printers', bg: 'burst:#5cc4ff', els: [
      { a: (t, sc) => printer(t, sc.start), x: 640, y: 640, s: .85 },
    ], caps: [['MONEY PRINTERS?', 'printers', { y: 110 }]] },

    { at: 'The right one', bg: 'burst:#2e9e44', els: [
      { penny: { expr: 'smug', pose: 'think', then: [['happy', 'cheer', 'Absolutely']] }, x: 640, y: 440, s: 1.25 },
    ], caps: [['THE RIGHT ONE?', 'right one', { y: 110 }], ['ABSOLUTELY.', 'Absolutely', { y: 660, size: 90, color: '#ffd23f' }]] },

    { at: 'A well -located express tunnel', bg: 'sky', els: [
      { a: A.wash(500, 260), x: 640, y: 600, s: .85 },
      { a: A.pin(), x: 640, y: 200, s: .8, at: 'located' },
      ...[0, 1, 2, 3].map(i => ({ a: A.bean(['#5cc4ff', '#ffd23f', '#2fb36b', '#a46cff'][i], { mood: 'happy' }), x: [140, 260, 1020, 1140][i], y: 530, s: .7, at: 'loyal' })),
      { a: `<path d="M-60 -80 H60 V-20 Q60 40 0 50 Q-60 40 -60 -20Z" fill="#ffd23f" stroke="${INK}" stroke-width="7"/><path d="M-60 -60 Q-110 -60 -100 -20 Q-90 10 -55 10 M60 -60 Q110 -60 100 -20 Q90 10 55 10" fill="none" stroke="${INK}" stroke-width="7"/><rect x="-14" y="50" width="28" height="40" fill="#ffd23f" stroke="${INK}" stroke-width="6"/><rect x="-50" y="90" width="100" height="24" rx="6" fill="#a0662f" stroke="${INK}" stroke-width="6"/>`, x: 1040, y: 250, at: 'best' },
    ], caps: [['ONE OF THE BEST', 'best', { x: 520, y: 90 }]] },

    { at: 'Very few employees', bg: '#253042', els: [
      ...[['FEW EMPLOYEES', 'few employees'], ['~$3 PER CAR', 'cost per car'], ['MONEY EVERY MONTH', 'pile']].map(([n, cue], i) => ({ a: `<path d="M-40 0 L-10 30 L40 -30" fill="none" stroke="#7dff9b" stroke-width="18" stroke-linecap="round"/>` + A.T(70, 22, n, 64, '#fff', 'Lucky', 'start'), x: 260, y: 180 + i * 140, at: cue, anim: 'slide' })),
    ], caps: [['RAIN OR SHINE', 'rain or shine', { y: 640, color: '#ffd23f' }]] },

    { at: 'But the money was never really', bg: '#e6f7ff', els: [
      { a: A.bottle('#5cc4ff', 'SOAP'), x: 640, y: 400, s: 2.2, cross: 'soap', crossSize: 150 },
    ], caps: [['NOT IN THE SOAP', 'soap', { y: 110 }]] },

    { at: "It isn't in the brushes", bg: '#fff6dd', els: [
      { a: (t) => card(300, 300) + A.brush(t), x: 260, y: 380, cross: 'brushes' },
      { a: (t) => card(300, 300) + g(A.blower(t), { s: .9, y: -20 }), x: 640, y: 380, at: 'blowers', cross: 'blowers' },
      { a: (t) => card(300, 300) + g([0, 1, 2, 3, 4, 5].map(i => `<path d="M${-75 + i * 30} -90 v${120 + Math.sin(t * 3 + i) * 30}" stroke="${['#ff4f7b', '#ff8a3d', '#ffd23f', '#2fb36b', '#5cc4ff', '#a46cff'][i]}" stroke-width="28" stroke-linecap="round"/>`).join(''), { y: 0 }), x: 1020, y: 380, at: 'rainbow', cross: 'foam' },
    ] },

    { at: "It's in two things you can't fake", bg: 'burst:#ffd23f', els: [
      { a: big('2', 300, '#fff'), x: 640, y: 380, at: 'two' },
    ], caps: [["THINGS YOU CAN'T FAKE", 'fake', { y: 640 }]] },

    { at: 'A location you can never move', bg: '#e3f0d5', els: [
      { a: A.pin(), x: 640, y: 380, s: 2 },
    ], caps: [['#1 THE LOCATION', 'location', { y: 110 }], ['(YOU CAN NEVER MOVE IT)', 'never move', { y: 650, size: 54 }]] },

    { at: "And members who forget", bg: '#e7f8e3', els: [
      { a: club(1), x: 440, y: 400, r: -5 },
      { a: A.bean('#a46cff') + `<path d="M-20 -48 h24 M8 -48 h24" stroke="${INK}" stroke-width="6"/>` + A.T(80, -110, 'z', 50, '#5cc4ff') + A.T(120, -150, 'z', 40, '#5cc4ff'), x: 960, y: 460, at: 'forget' },
    ], caps: [['#2 MEMBERS WHO FORGET', 'members', { y: 110 }]] },

    { at: 'Get those two right', bg: 'burst:#5cc4ff', els: [
      { a: (t, sc) => printer(t, sc.cue('prints')), x: 640, y: 640, s: .85, at: 'right' },
      { penny: { expr: 'smug', pose: 'point' }, x: 160, y: 470, s: .8 },
    ], caps: [['THE MACHINE PRINTS', 'prints', { y: 100, color: '#7dff9b' }]] },

    { at: 'Get them wrong', bg: 'sky', els: [
      { a: A.wash(420, 240, 'YOURS', '#9aa3ad'), x: 260, y: 600, s: .7 },
      { penny: { expr: 'worried', pose: 'idle' }, x: 520, y: 470, s: .7 },
      { a: A.wash(420, 240, 'COMPETITOR', '#5cc4ff'), x: 1040, y: 600, s: .7, at: "competitor's" },
      { a: (t, sc) => { const n = Math.floor(clamp((t - sc.cue('longer') + 1.2) / 2) * 6); return [...Array(n)].map((_, i) => g(carSide(['#e83b3b', '#3b7be8', '#f2c230', '#2fb36b', '#a46cff', '#ff8a3d'][i]), { x: 880 - i * 85, y: 660, s: .5 })).join(''); }, anim: 'none', at: 'line' },
    ], caps: [['$5 MILLION', '$5', { x: 300, y: 120, color: '#ff6b6b' }], ['THEIR LINE GETS LONGER', 'longer', { x: 820, y: 220, size: 54 }]] },

    { at: 'If you want to see how other boring', bg: 'burst:#ff4f7b', els: [
      { penny: { expr: 'happy', pose: 'point' }, x: 300, y: 430, s: 1.1 },
      { a: (t, sc) => A.subscribe(t > sc.cue('subscribe') + .4), x: 860, y: 400, s: 1.1, at: 'subscribe' },
      { a: (t, sc) => { const p = clamp((t - sc.cue('subscribe')) / .4); return `<path d="M0 0 L0 60 L16 46 L28 72 L40 66 L28 40 L48 40Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round" transform="translate(${lerp(260, 0, p)} ${lerp(200, 0, p)})"/>`; }, x: 900, y: 420, at: 'subscribe', anim: 'none' },
    ], caps: [['BORING BUSINESSES', 'boring', { y: 110 }], ['MAKE A FORTUNE... OR LOSE ONE', 'fortune', { y: 640, size: 52 }]] },

    { at: "There's a lot more money hiding", bg: 'sky', els: [
      { a: `<path d="M-200 0 Q-220 -120 -100 -110 Q-60 -190 40 -140 Q150 -170 170 -60 Q240 -20 200 0Z" fill="#2fb36b" stroke="${INK}" stroke-width="7"/>`, x: 820, y: 590 },
      { a: (t) => g(bill(1), { r: Math.sin(t * 3) * 10 }), x: 760, y: 500 + 0, at: 'hiding' },
      { a: (t) => g(bill(.9), { r: -20 + Math.sin(t * 3 + 1) * 10 }), x: 900, y: 480, at: 'plain sight' },
      { penny: { expr: 'smug', pose: 'point' }, x: 330, y: 420, s: 1.05 },
    ], caps: [['HIDING IN PLAIN SIGHT', 'plain sight', { y: 110, color: '#7dff9b' }]] },
  ]);
})();
