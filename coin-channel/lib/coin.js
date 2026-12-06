// "Penny" – the channel's coin mascot, drawn as SVG.
// coinSVG({expr, pose, x, y, scale, flip, prop}) returns an SVG <g> string.
// Coordinates: coin face centred on (0,0), radius 100; feet reach y≈175.
(function (root) {
  const INK = '#1b1b1f';
  const GOLD = '#F7BE2F', GOLD_DARK = '#D99412', EDGE = '#A9670A';
  const SW = 7;

  const eye = (cx, cy, { px = 0, py = 0, lid = 0, size = 1, wide = false } = {}) => {
    const rx = 23 * size * (wide ? 1.12 : 1), ry = 26 * size * (wide ? 1.15 : 1);
    let s = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
    s += `<circle cx="${cx + px}" cy="${cy + py}" r="${wide ? 5 : 6.5}" fill="${INK}"/>`;
    if (lid > 0) { // flat eyelid covering top `lid` fraction
      const yl = cy - ry + 2 * ry * lid;
      s += `<path d="M${cx - rx - 3} ${cy - ry - 4} H${cx + rx + 3} V${yl} H${cx - rx - 3}Z" fill="${GOLD}"/>`;
      s += `<line x1="${cx - rx}" y1="${yl}" x2="${cx + rx}" y2="${yl}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    }
    return s;
  };

  const FACES = {
    neutral: () => eye(-33, -18) + eye(33, -18) +
      `<line x1="-14" y1="42" x2="14" y2="42" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    smug: () => eye(-33, -18, { px: 7, lid: .42 }) + eye(33, -18, { px: 7, lid: .42 }) +
      `<path d="M-20 40 Q2 50 24 34" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M-46 -52 L-18 -46 M46 -56 L18 -46" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    shocked: () => eye(-34, -20, { wide: true }) + eye(34, -20, { wide: true }) +
      `<ellipse cx="0" cy="46" rx="13" ry="17" fill="${INK}"/>` +
      `<path d="M-52 -62 L-22 -58 M52 -62 L22 -58" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
    worried: () => eye(-33, -16, { py: 5 }) + eye(33, -16, { py: 5 }) +
      `<path d="M-54 -50 L-20 -60 M54 -50 L20 -60" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M-18 46 Q-9 38 0 46 Q9 54 18 46" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M66 -44 q8 14 0 20 q-8 -6 0 -20Z" fill="#7cc8ff" stroke="${INK}" stroke-width="3.5"/>`,
    happy: () => `<path d="M-52 -16 Q-33 -38 -14 -16 M14 -16 Q33 -38 52 -16" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M-24 30 Q0 62 24 30Z" fill="${INK}"/><path d="M-12 44 Q0 52 12 44" fill="#e8576a"/>`,
  };

  const limb = (pts) => `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${INK}" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hand = (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
  const shoe = (x, y, dir) => `<path d="M${x - 16 * dir} ${y - 6} Q${x} ${y - 20} ${x + 22 * dir} ${y - 4} L${x + 22 * dir} ${y + 6} L${x - 16 * dir} ${y + 6}Z" fill="${INK}"/>`;

  // arms: [leftArmPoints, rightArmPoints] (left = viewer's left)
  const POSES = {
    idle:  [[[-94, 22], [-118, 70], [-112, 112]], [[94, 22], [118, 70], [112, 112]]],
    point: [[[-94, 22], [-118, 70], [-112, 112]], [[96, 10], [150, -10], [205, -22]]],
    shrug: [[[-94, 18], [-140, 30], [-150, -12]], [[94, 18], [140, 30], [150, -12]]],
    hold:  [[[-94, 22], [-108, 64], [-60, 92]], [[94, 22], [108, 64], [60, 92]]],
    cheer: [[[-90, -10], [-130, -60], [-140, -118]], [[90, -10], [130, -60], [140, -118]]],
    think: [[[-94, 22], [-118, 70], [-112, 112]], [[92, 30], [70, 80], [30, 66]]],
  };

  const PROPS = {
    none: () => '',
    cash: () => `<g transform="translate(0 88) rotate(-6)"><rect x="-58" y="-24" width="116" height="52" rx="5" fill="#8ed17a" stroke="${INK}" stroke-width="5"/>` +
      `<circle cx="0" cy="2" r="15" fill="#c9eebc" stroke="${INK}" stroke-width="4"/><text x="0" y="12" font-family="Anton" font-size="26" text-anchor="middle" fill="${INK}">$</text></g>`,
    tie: () => `<g transform="translate(0 76)"><path d="M0 0 L-22 -12 L-22 12Z M0 0 L22 -12 L22 12Z" fill="#e0453b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle r="6" fill="#e0453b" stroke="${INK}" stroke-width="4"/></g>`,
  };

  function coinSVG({ expr = 'neutral', pose = 'idle', x = 0, y = 0, scale = 1, flip = false, prop = 'none', tie = false } = {}) {
    const [la, ra] = POSES[pose] || POSES.idle;
    const lh = la[la.length - 1], rh = ra[ra.length - 1];
    const sx = flip ? -scale : scale;
    return `<g transform="translate(${x} ${y}) scale(${sx} ${scale})">
      <ellipse cx="0" cy="182" rx="78" ry="12" fill="#000" opacity=".16"/>
      ${limb([[-34, 92], [-40, 176]])}${limb([[34, 92], [40, 176]])}
      ${shoe(-44, 176, -1)}${shoe(44, 176, 1)}
      ${limb(la)}${limb(ra)}
      <ellipse cx="11" cy="4" rx="100" ry="101" fill="${EDGE}" stroke="${INK}" stroke-width="${SW}"/>
      <circle cx="0" cy="0" r="100" fill="${GOLD}" stroke="${INK}" stroke-width="${SW}"/>
      <circle cx="0" cy="0" r="84" fill="none" stroke="${GOLD_DARK}" stroke-width="6"/>
      <path d="M-70 -42 A80 80 0 0 1 -30 -76" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>
      <path d="M-78 -12 A80 80 0 0 1 -76 -26" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>
      ${(FACES[expr] || FACES.neutral)()}
      ${tie ? PROPS.tie() : ''}
      ${(PROPS[prop] || PROPS.none)()}
      ${hand(lh[0], lh[1])}${hand(rh[0], rh[1])}
    </g>`;
  }

  root.coinSVG = coinSVG;
  root.COIN_EXPRESSIONS = Object.keys(FACES);
  root.COIN_POSES = Object.keys(POSES);
  if (typeof module !== 'undefined') module.exports = { coinSVG };
})(typeof window !== 'undefined' ? window : globalThis);
