// Shared drawing + animation helpers for scenes. Requires coin.js.
(function (root) {
  const INK = '#1b1b1f';
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
  const easeInOut = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const back = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  // pop-in scale at time t0 (seconds) lasting d
  const pop = (t, t0, d = .28) => t < t0 ? 0 : back((t - t0) / d);
  const fade = (t, t0, d = .2) => clamp((t - t0) / d);
  const lerp = (a, b, x) => a + (b - a) * x;

  const g = (inner, { x = 0, y = 0, s = 1, r = 0, o = 1 } = {}) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${o}">${inner}</g>`;

  // keyword caption, popped at t0
  const caption = (t, t0, text, { x = 640, y = 110, size = 84, color = '#fff', rot = -2 } = {}) => {
    const s = pop(t, t0); if (!s) return '';
    return g(`<text text-anchor="middle" font-family="Lucky" font-size="${size}" fill="${color}" stroke="${INK}" stroke-width="${size * .16}" stroke-linejoin="round" paint-order="stroke" y="${size * .35}">${text}</text>`, { x, y, s, r: rot });
  };

  const sky = (top = '#5cc4ff', bot = '#d9f3ff') => `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="1280" height="720" fill="url(#sk)"/>`;
  const ground = (y = 600, c = '#9aa3ad', dash = true) => `<rect x="-20" y="${y}" width="1320" height="${740 - y}" fill="${c}" stroke="${INK}" stroke-width="6"/>` + (dash ? `<path d="M-20 ${y + 60} H1300" stroke="#fff" stroke-width="6" stroke-dasharray="60 40" opacity=".8"/>` : '');
  const cloud = (x, y, s = 1) => g(`<path d="M-60 20 Q-70 -10 -35 -12 Q-25 -40 5 -30 Q30 -48 48 -18 Q78 -16 70 20Z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`, { x, y, s });

  // side-view car facing right, wheels on y=0
  const carSide = (color = '#e83b3b', { spin = 0, driver = false } = {}) => `
    <path d="M-76 -14 Q-78 -40 -56 -43 L-36 -44 L-16 -70 L36 -70 L56 -44 L70 -42 Q80 -40 80 -22 L80 -14 Q80 -8 74 -8 L-70 -8 Q-76 -8 -76 -14Z" fill="${color}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-30 -47 L-13 -64 L9 -64 L9 -47Z M16 -47 L16 -64 L33 -64 L49 -47Z" fill="#bfe8ff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    ${driver ? `<circle cx="-2" cy="-54" r="9" fill="#F7BE2F" stroke="${INK}" stroke-width="3"/><circle cx="1" cy="-56" r="2" fill="${INK}"/><circle cx="6" cy="-56" r="2" fill="${INK}"/>` : ''}
    <circle cx="74" cy="-30" r="5" fill="#fff6b0" stroke="${INK}" stroke-width="3"/>
    ${[-44, 46].map(cx => `<g transform="translate(${cx} -8) rotate(${spin})"><circle r="16" fill="${INK}"/><circle r="7" fill="#c9ced6"/><rect x="-1.5" y="-7" width="3" height="14" fill="${INK}"/></g>`).join('')}`;

  const bill = (s = 1) => `<g transform="scale(${s})"><rect x="-46" y="-21" width="92" height="42" rx="4" fill="#8ed17a" stroke="${INK}" stroke-width="4.5"/><rect x="-38" y="-14" width="76" height="28" rx="3" fill="none" stroke="#5ea94b" stroke-width="2.5"/><circle r="11" fill="#c9eebc" stroke="${INK}" stroke-width="3.5"/><text y="8" font-family="Anton" font-size="20" text-anchor="middle" fill="${INK}">$</text></g>`;
  const bubble = (r) => `<circle r="${r}" fill="#fff" fill-opacity=".85" stroke="#2a6fb0" stroke-width="3"/><path d="M${-r * .45} ${-r * .2} a${r * .5} ${r * .5} 0 0 1 ${r * .35} ${-r * .35}" stroke="#2a6fb0" stroke-width="2.5" fill="none"/>`;
  const redX = (t, t0, size = 90) => { const k = clamp((t - t0) / .22); if (!k) return ''; const a = size * k;
    return `<path d="M${-size} ${-size} L${-size + 2 * a} ${-size + 2 * a}" stroke="#e8333b" stroke-width="18" stroke-linecap="round"/>` + (k > .5 ? `<path d="M${size} ${-size} L${size - 4 * (k - .5) * size} ${-size + 4 * (k - .5) * size}" stroke="#e8333b" stroke-width="18" stroke-linecap="round"/>` : ''); };
  const card = (w, h, fill = '#fff') => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="16" fill="${fill}" stroke="${INK}" stroke-width="6"/>`;
  const label = (text, size = 34, color = INK) => `<text text-anchor="middle" font-family="Marker" font-size="${size}" fill="${color}">${text}</text>`;
  // slow camera push for the whole scene
  const cam = (inner, lt, dur, { from = 1, to = 1.06, ox = 640, oy = 360 } = {}) => {
    const s = lerp(from, to, easeInOut(lt / dur));
    return `<g transform="translate(${ox} ${oy}) scale(${s}) translate(${-ox} ${-oy})">${inner}</g>`;
  };

  root.KIT = { INK, clamp, easeOut, easeInOut, back, pop, fade, lerp, g, caption, sky, ground, cloud, carSide, bill, bubble, redX, card, label, cam };
})(typeof window !== 'undefined' ? window : globalThis);
