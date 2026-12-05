// HOW TO ESCAPE A GORILLA — first-person 3D short (built by src/build.sh from the _*.js parts; edit those, not main.js)
'use strict';
const W = 1080, H = 1920, FPS = 30;
const S = i => SEGS[i].s, E = i => SEGS[i].e;
const T = {
  duration: 31.26, hookEnd: 1.1, hookHit: .35,
  pats: [S(4) + .2, S(4) + .38, S(4) + .56, S(5) + .1, S(6) + .05, S(6) + .2],
  beat: [E(6) + .02, E(6) + .87], roar: [E(6) + .55, E(6) + 1.45], smug: S(9),
  stats: [S(10) - .02, E(13) + .03], strong: S(12), jar: S(13), bonk: E(13) - .05,
  approach: [S(14) + .2, S(16) - .05], pop: S(15) + .55, munch: [S(17), S(17) + .5], chomp: E(17) - .05, gulp: E(19) - .1,
  noBanana: S(20), oneHand: S(21), bollocks: S(22), step3: S(23), run: S(24),
  boulderLine: S(26), rip: S(26) + .15, throw: S(27) - .2, slow: [S(28) - .15, E(28) - .3], duck: [S(28) + .3, S(28) + .7], crash: E(28),
  lying: E(28) + .1, loomIn: S(30) + .3, vlog: [S(31) - .02, S(33) - .02], sub: S(32) + .1,
  night: S(33) - .02, scare: S(34) - .05, fire: E(34) - .35, boom: E(34) - .07,
};
window.TIMELINE = { T, SEGS };
