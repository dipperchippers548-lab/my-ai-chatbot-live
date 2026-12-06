// HOW TO ESCAPE A SHARK — first-person 3D short (built by src/build.sh from the _*.js parts; edit those, not main.js)
'use strict';
const W = 1080, H = 1920, FPS = 30;
const S = i => SEGS[i].s, E = i => SEGS[i].e;
const T = {
  duration: SFXT.black + 1.25, hookEnd: E(0) + .02, hookChomp: SFXT.hookChomp,
  bleed: S(4), circle: [S(6) - .1, E(8) + .05], stats: [S(9) - .02, E(11) + .03], teeth: S(10), noodle: S(11), bonk: E(11) - .1,
  approach: [S(12) - .1, S(14)], punch: SFXT.punch, noDmg: S(16), smile: SFXT.smile, swim: SFXT.swim - .1, boat: S(21), ladder: SFXT.ladder,
  deck: S(23) - .05, reveal: SFXT.reveal, captain: SFXT.captain - .03, dusk: S(29) - .05, scare: SFXT.scare, chomp: SFXT.chomp, black: SFXT.black,
};
window.TIMELINE = { T, SEGS };
