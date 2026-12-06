// Data-driven scenes. A scene: {at: 'spoken phrase' | seconds, bg, els: [...], caps: [...], cam}
// Element: {a: svgString | (t, sc) => svgString, x, y, s, r, at: phrase|offsetSec, anim: 'pop'|'slide'|'fade'|'drop'|'none', cross: phrase, float: true}
//          {penny: {expr, pose, flip, prop, tie, then: [[expr, pose, phrase], ...]}, x, y, s, at}
//          {count: [from, to, prefix, suffix, decimals], at, until, x, y, size, color}
// Caption: [text, phrase|offset, {x, y, size, color, rot}]
(function (root) {
  const { INK, pop, fade, clamp, easeOut, easeInOut, lerp, g, caption, sky, ground, redX, cam } = KIT;

  const BG = {
    sky: (t) => sky() + `<g opacity=".9">${ART.cloud(1).replace('<g', `<g transform="translate(${180 + t * 6} 110)"`)}</g>` + ground(590),
    skyOnly: () => sky(),
    night: () => sky('#1d2747', '#3a4a78'),
    grey: () => sky('#9aa3ad', '#dfe3e8') + ground(600, '#7c848d', false),
    dirt: () => sky('#7fd0ff', '#e6f7ff') + ground(600, '#c99a5b', false),
    tunnel: () => `<rect width="1280" height="720" fill="#253042"/><rect x="-20" y="600" width="1320" height="140" fill="#4b5566" stroke="${INK}" stroke-width="6"/>`,
  };
  const solid = (c, t) => `<rect width="1280" height="720" fill="${c}"/>` + [...Array(9)].map((_, i) => `<circle cx="${(i * 211 + t * 8) % 1380 - 50}" cy="${(i * 137) % 720}" r="${50 + (i % 3) * 30}" fill="#fff" opacity=".07"/>`).join('');
  const burst = (c, t, cx = 640, cy = 400) => `<rect width="1280" height="720" fill="${c}"/>` + [...Array(16)].map((_, i) => { const a = i * Math.PI / 8 + t * .15; return `<path d="M${cx} ${cy} L${cx + 1500 * Math.cos(a)} ${cy + 1500 * Math.sin(a)} L${cx + 1500 * Math.cos(a + .2)} ${cy + 1500 * Math.sin(a + .2)}Z" fill="#fff" opacity=".16"/>`; }).join('');
  const split = (a, b) => `<rect width="640" height="720" fill="${a}"/><rect x="640" width="640" height="720" fill="${b}"/><path d="M640 0 V720" stroke="${INK}" stroke-width="8"/>`;
  function drawBG(bg, t) {
    if (typeof bg === 'function') return bg(t);
    if (!bg) return solid('#fff6dd', t);
    if (BG[bg]) return BG[bg](t);
    if (bg.startsWith('burst:')) return burst(bg.slice(6), t);
    if (bg.startsWith('split:')) { const [a, b] = bg.slice(6).split(','); return split(a, b); }
    return solid(bg, t);
  }

  function stage(def) {
    const sc = { ...def };
    sc.cue = (v) => v === undefined || v === null ? sc.start : typeof v === 'number' ? sc.start + v : T(v, sc.start - .3);
    sc.draw = (t) => {
      let s = '';
      for (const e of def.els || []) {
        const t0 = sc.cue(e.at);
        if (e.until !== undefined && t >= sc.cue(e.until)) continue;
        const anim = e.anim || 'pop';
        let k = 1, dy = 0, o = 1;
        if (anim === 'pop') { k = pop(t, t0); if (!k) continue; }
        else if (anim === 'fade') { o = fade(t, t0, .3); if (!o) continue; }
        else if (anim === 'drop') { if (t < t0) continue; dy = -500 * (1 - easeOut((t - t0) / .35)); }
        else if (anim === 'slide') { if (t < t0) continue; dy = 0; e._dx = -1400 * (1 - easeOut((t - t0) / .4)); }
        else if (t < t0) continue;
        const fl = e.float ? Math.sin((t - sc.start) * 2 + (e.x || 0)) * 6 : 0;
        let inner;
        if (e.penny) {
          let { expr = 'neutral', pose = 'idle' } = e.penny;
          for (const [ex, po, ph] of e.penny.then || []) if (t >= sc.cue(ph)) { expr = ex || expr; pose = po || pose; }
          inner = coinSVG({ ...e.penny, expr, pose, x: 0, y: 0, scale: 1 });
        } else if (e.count) {
          const [a, b, pre = '', suf = '', dec = 0] = e.count;
          const p = easeOut((t - t0) / (e.dur || 1));
          const v = lerp(a, b, p);
          const txt = pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
          inner = `<text text-anchor="middle" font-family="Anton" font-size="${e.size || 120}" fill="${e.color || '#fff'}" stroke="${INK}" stroke-width="${(e.size || 120) * .12}" paint-order="stroke" stroke-linejoin="round" y="${(e.size || 120) * .35}">${txt}</text>`;
        } else inner = typeof e.a === 'function' ? e.a(t, sc) : e.a;
        if (e.cross) inner += redX(t, sc.cue(e.cross), e.crossSize || 110);
        s += g(inner, { x: (e.x || 0) + (e._dx || 0), y: (e.y || 0) + dy + fl, s: (e.s || 1) * k, r: e.r || 0, o });
      }
      if (def.cam !== false) s = cam(s, t - sc.start, Math.max(1, sc.end - sc.start), { from: 1, to: def.zoom || 1.04 });
      s = drawBG(def.bg, t) + s;
      for (const [txt, at, o = {}] of def.caps || []) s += caption(t, sc.cue(at), txt, o);
      return s;
    };
    return sc;
  }

  root.TPL = { stage, drawBG };
  root.SC = (list) => { root.SCENES.push(...list.map(d => d.draw ? d : stage(d))); };
})(typeof window !== 'undefined' ? window : globalThis);
