// HOW TO ESCAPE A BEAR — first-person 3D short (built by src/build.sh from the _*.js parts; edit those, not main.js)
'use strict';
const W = 1080, H = 1920, FPS = 30;
const DUR = JSON.parse('{"l0": 1.446, "l1": 1.69, "l2": 1.915, "l3": 2.55, "l4": 1.978, "l5": 0.903, "l6": 1.079, "l7": 0.605, "l8": 0.751, "l9": 2.782, "l10": 1.369, "l11": 0.964, "l12": 3.15, "l13": 1.202, "l14": 1.791}');
const LINE_TEXT = ['How to escape a bear.', 'Right. Step one. Play dead.', "He's sniffing you. Stay calm.", "He's licking you. Brilliant. He's seasoning you.", 'Step two. Fuck step one. Get up.', 'Grab a gun.', 'No. Bigger.', 'Bigger.', 'Perfect.', "Now, when he stands up like that, he's trying to look big.", 'Show him what big is.', 'Off you pop.', 'And that, ladies and gentlemen, is how you escape a bear.', "Oh, for fuck's sake.", 'Part two. Bring a bigger rocket.'];
const LINE_START = [.05, 1.8, 3.65, 5.72, 8.42, 10.52, 11.6, 12.85, 13.62, 14.55, 17.45, 19.55, 21.2, 24.95, 27.1];
const LINES = LINE_TEXT.map((x, i) => [x, LINE_START[i], LINE_START[i] + DUR['l' + i]]);
const T = {
  duration: 29.4, previewEnd: 1.7,
  fall: [3.0, 3.35], licks: [6.15, 7.25], getUp: [9.75, 10.05], backOff: [9.8, 10.5],
  pistol: 11.15, shotgun: 12.3, rpg: 13.2, perfect: 13.62,
  rear: [14.75, 15.35], roar: [15.25, 16.4], fire: 18.95, boom: 19.15, flightEnd: 21.15, twinkle: 21.0,
  whistle: 23.6, fallStart: 23.95, crash: 24.4, sitUp: [24.9, 25.4], dazed: [24.95, 26.1], lunge: [26.15, 26.95], cut: 26.95,
  shots: [],
};
T.punches = [[12.3, .84], [13.2, .78], [15.3, .82], [T.boom, .72], [T.crash, .84], [26.2, .75]];
window.TIMELINE = { T, LINES };
