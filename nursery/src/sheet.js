// Character sheet: hero pose + turnaround + face expressions, composed into one image.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeGirl, PALETTE } from './girl.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setClearColor(0, 0);
const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
scene.add(new THREE.HemisphereLight('#e4f1ff', '#ffe2c6', 1.3));
const key = new THREE.DirectionalLight('#fff3e2', 3.0); key.position.set(-4, 7, 7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 6, bottom: -2, near: 1, far: 30 }); key.shadow.bias = -.0005; key.shadow.normalBias = .02; key.shadow.radius = 4;
scene.add(key); const fill = new THREE.DirectionalLight('#dcebff', 1.0); fill.position.set(6, 3, 5); scene.add(fill);
const rim = new THREE.DirectionalLight('#fff4e0', 2.2); rim.position.set(3, 6, -7); scene.add(rim);
const floor = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.ShadowMaterial({ opacity: .18 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const girl = makeGirl(); scene.add(girl.root);
const cam = new THREE.PerspectiveCamera(30, 1, .1, 100);

function shot(w, h, { pose = 'stand', face = {}, rotY = 0, camPos, target, fov = 30 }) {
  girl.pose(pose); girl.setFace(face); girl.root.rotation.y = rotY;
  cam.fov = fov; cam.aspect = w / h; cam.position.set(...camPos); cam.lookAt(...target); cam.updateProjectionMatrix();
  const S = 2; renderer.setSize(w * S, h * S, false); renderer.render(scene, cam); return renderer.domElement;
}
const out = document.createElement('canvas'); const W = 2400, H = 1350; out.width = W; out.height = H; const g = out.getContext('2d');
function card(x, y, w, h, label, c) {
  g.save(); g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, 28); g.fill(); g.restore();
  if (label) { g.font = '700 26px Nunito'; g.fillStyle = '#5b6b86'; g.textAlign = 'left'; g.fillText(label, x + 22, y + 40); }
}
function put(src, x, y, w, h) { g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, w, h); }
window.render = async (opts = {}) => {
  await document.fonts.load('900 60px Nunito'); await document.fonts.load('700 30px Nunito');
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#eaf5ff'); bg.addColorStop(1, '#fff4ea'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.font = '900 54px Nunito'; g.fillStyle = '#ff5d6c'; g.fillText(opts.title || 'Main character  ·  draft 1', 60, 86);
  // hero
  card(40, 120, 900, 1190, '', '#d9eeff');
  put(shot(900, 1190, { pose: 'wave', face: { mouth: 'grin', open: .8, lookY: .02 }, rotY: .35, camPos: [1.2, 2.6, 10.5], target: [0, 2.05, 0], fov: 27 }), 40, 120, 900, 1190);
  // turnaround
  const views = [['Front', 0], ['3/4', .75], ['Side', Math.PI / 2], ['Back', Math.PI]];
  views.forEach(([n, r], i) => { const x = 980 + i * 350, y = 120; card(x, y, 330, 600, n, '#ffffff');
    put(shot(330, 600, { face: { mouth: 'smile' }, rotY: r, camPos: [0, 2.1, 12.5], target: [0, 2.05, 0], fov: 22 }), x, y, 330, 600); });
  // expressions
  const ex = [['Happy', { mouth: 'grin', open: .8 }], ['Singing "ah"', { mouth: 'ah', open: .8, brow: .4 }], ['Surprised', { mouth: 'oo', open: .7, brow: 1 }], ['Sleepy', { mouth: 'smile', blink: .75, brow: -.3 }]];
  ex.forEach(([n, f], i) => { const x = 980 + i * 350, y = 750; card(x, y, 330, 400, n, '#ffffff');
    put(shot(330, 400, { face: f, rotY: .12, camPos: [0, 2.95, 5.2], target: [0, 2.95, 0], fov: 26 }), x, y + 30, 330, 370); });
  // palette
  const sw = [PALETTE.skin, PALETTE.hair, PALETTE.dress, PALETTE.star, PALETTE.iris, '#ffffff'];
  sw.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(1010 + i * 80, 1250, 30, 0, 7); g.fill(); g.strokeStyle = '#c9d6e6'; g.lineWidth = 3; g.stroke(); });
  g.font = '700 26px Nunito'; g.fillStyle = '#5b6b86'; g.fillText('Colours', 1500, 1260);
  return out.toDataURL('image/jpeg', .92);
};
window.closeup = (f = {}, rotY = .25) => shot(900, 900, { face: f, rotY, camPos: [0, 2.95, 5.6], target: [0, 2.95, 0], fov: 26, pose: 'stand' }).toDataURL('image/jpeg', .92);
window.ready = true;
