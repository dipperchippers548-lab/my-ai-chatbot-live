// ---------------------------------------------------------------- helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const kf = (keys, t) => { // [[t,v],...] eased
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], ss(keys[i - 1][0], keys[i][0], t));
  return keys[keys.length - 1][1];
};
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hgt = (x, z) => Math.sin(x * .05) * 1.2 + Math.cos(z * .04 + 1) * 1.5 + Math.sin((x + z) * .02) * 2;
const sinceShot = (t, list = T.shots) => { let best = 99; for (const s of list) if (t >= s) best = Math.min(best, t - s); return best; };

