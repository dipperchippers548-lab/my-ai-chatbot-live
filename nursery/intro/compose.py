"""Composite the CherryBop intro: shot A frames, then shot B frames, plus 2D sparkles / pop poofs / the flash at the cut,
then encode with the jingle.   python3 compose.py [OUT.mp4]
reads ../build/intro/a, ../build/intro/b (frames + track.json), build/timeline.json, build/mix.wav"""
import os, sys, json, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
NB = os.path.join(HERE, '..'); A = os.environ.get('ADIR', os.path.join(NB, 'build', 'intro', 'a')); B = os.environ.get('BDIR', os.path.join(NB, 'build', 'intro', 'b'))
TL = json.load(open('build/timeline.json')); FPS, BEAT, BARS, NF = TL['fps'], TL['beat'], TL['bars'], TL['nf']
def t_of(bar, beat=0.0): return BARS[0] + ((bar - 1) * 4 + beat) * BEAT
CUT = int(math.floor(t_of(4) * FPS))
OUTDIR = os.path.join(NB, 'build', 'intro', 'comp'); os.makedirs(OUTDIR, exist_ok=True)
MP4 = sys.argv[1] if len(sys.argv) > 1 else os.path.join(NB, 'out', 'cherrybop_intro.mp4')
TRA = json.load(open(os.path.join(A, 'track.json'))); TRB = json.load(open(os.path.join(B, 'track.json')))
def track(f, key):
    T = TRA if f < CUT else TRB; d = T.get(str(f)) or T[min(T, key=lambda k: abs(int(k) - f))]
    return d.get(key)

# ---------------- particles ----------------
COLS = [(255, 255, 255), (255, 236, 120), (255, 214, 64), (255, 160, 190), (170, 230, 255)]
class Burst:
    def __init__(self, t0, center_key, n=14, speed=.22, life=.9, size=.035, seed=0, ring=False, spread=1.0, offset=(0, 0), at_frame=None):
        r = np.random.RandomState(seed); self.t0, self.key, self.life, self.ring, self.off = t0, center_key, life, ring, offset
        self.at = at_frame
        a = r.rand(n) * 2 * np.pi; self.dirs = np.stack([np.cos(a), np.sin(a) * .8], 1) * (spread * (.5 + .5 * r.rand(n)))[:, None]
        self.spd = speed * (.6 + .6 * r.rand(n)); self.sz = size * (.6 + .8 * r.rand(n)); self.rot = r.rand(n) * 6.28
        self.col = [COLS[i] for i in r.randint(0, len(COLS), n)]; self.delay = r.rand(n) * .12
    def draw(self, d, f, Wd, Hd):
        t = f / FPS - self.t0
        if t < 0 or t > self.life + .15: return
        c = track(self.at if self.at is not None else f, self.key) if isinstance(self.key, str) else self.key
        if c is None: return
        cx, cy = (c[0] + self.off[0]) * Wd, (c[1] + self.off[1]) * Hd
        if self.ring and t < .35:
            u = t / .35; R = (.04 + .14 * (1 - (1 - u) ** 3)) * Hd; w = max(1, int(10 * (1 - u) * Hd / 720))
            d.ellipse([cx - R, cy - R * .9, cx + R, cy + R * .9], outline=(255, 255, 255, int(230 * (1 - u))), width=w)
        for k in range(len(self.spd)):
            u = (t - self.delay[k]) / self.life
            if u <= 0 or u >= 1: continue
            dist = self.spd[k] * (1 - (1 - u) ** 3) * Hd; px, py = cx + self.dirs[k, 0] * dist, cy + self.dirs[k, 1] * dist + .05 * u * u * Hd
            s = self.sz[k] * Hd * math.sin(math.pi * min(1, u * 1.3)) ** .7
            star(d, px, py, s, self.rot[k] + u * 2, self.col[k], int(255 * min(1, (1 - u) * 2.5)))
def star(d, x, y, s, rot, col, a):
    if s < 1: return
    pts = []
    for i in range(8):
        r = s if i % 2 == 0 else s * .3; an = rot + i * math.pi / 4; pts.append((x + r * math.cos(an), y + r * math.sin(an)))
    d.polygon(pts, fill=col + (a,))

BURSTS = [Burst(t_of(1) - .02, 'girl', n=9, speed=.16, life=1.1, size=.03, seed=1, offset=(-.24, -.18)),
          Burst(t_of(1) + .06, 'girl', n=9, speed=.16, life=1.1, size=.03, seed=5, offset=(.24, -.2)),
          Burst(t_of(2) + .02, 'mom', n=14, speed=.2, life=.8, seed=2, ring=True, at_frame=int((t_of(2) + .45) * FPS)),
          Burst(t_of(2, 2) + .02, 'dad', n=14, speed=.2, life=.8, seed=3, ring=True, at_frame=int((t_of(2, 2) + .45) * FPS)),
          Burst(t_of(4) + .02, 'mascot', n=22, speed=.42, life=1.0, size=.04, seed=4, ring=True, offset=(0, .05))]
for k in range(9):
    tk = t_of(4) + .15 * BEAT + .12 * BEAT * k
    BURSTS.append(Burst(tk + .05, f'l{k}', n=5, speed=.09, life=.5, size=.022, seed=10 + k, offset=(0, -.03)))
BURSTS += [Burst(t_of(4, 2.5) + .2, 'bip', n=8, speed=.15, life=.6, size=.025, seed=30, offset=(0, -.06)),
           Burst(t_of(4, 3.25) + .2, 'bop', n=8, speed=.15, life=.6, size=.025, seed=31, offset=(0, -.06)),
           Burst(t_of(5) + .02, (.5, .45), n=26, speed=.6, life=1.4, size=.03, seed=40, spread=1.3),
           Burst(t_of(5, 3) + .02, (.5, .42), n=34, speed=.7, life=1.6, size=.04, seed=41, ring=True, spread=1.4)]

def twinkles(d, f, Wd, Hd, t):
    """slow ambient twinkles in the sky for the whole intro"""
    r = np.random.RandomState(7)
    for k in range(14):
        x, y, ph, sp = r.rand() * Wd, r.rand() * Hd * .42, r.rand() * 6.28, .8 + r.rand() * 1.2
        a = max(0, math.sin(t * sp * 2 + ph)) ** 3
        if a > .05: star(d, x, y, (.012 + .01 * r.rand()) * Hd * a, t * .5 + ph, (255, 255, 255), int(200 * a))

def flash(f):
    k = {CUT - 2: .3, CUT - 1: .7, CUT: .9, CUT + 1: .55, CUT + 2: .25, CUT + 3: .08}
    return k.get(f, 0.0) + max(0.0, 1 - f / 6) * .9

ONLY = [int(x) for x in os.environ['ONLY'].split(',')] if os.environ.get('ONLY') else range(NF)
for f in ONLY:
    src = os.path.join(A if f < CUT else B, f'{f:04d}.png')
    if not os.path.exists(src):                          # still rendering: hold the nearest frame we have
        d0 = A if f < CUT else B; have = sorted(int(x[:4]) for x in os.listdir(d0) if x[:4].isdigit())
        src = os.path.join(d0, f'{min(have, key=lambda h: abs(h - f)):04d}.png')
    im = Image.open(src).convert('RGB'); Wd, Hd = im.size; t = f / FPS
    ov = Image.new('RGBA', (Wd, Hd), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    twinkles(d, f, Wd, Hd, t)
    for b in BURSTS: b.draw(d, f, Wd, Hd)
    glow = ov.filter(ImageFilter.GaussianBlur(Hd / 140)); im = im.convert('RGBA')
    im.alpha_composite(glow); im.alpha_composite(glow); im.alpha_composite(ov)
    fl = flash(f)
    if fl > 0: im.alpha_composite(Image.new('RGBA', (Wd, Hd), (255, 255, 255, int(255 * min(1, fl)))))
    im.convert('RGB').save(os.path.join(OUTDIR, f'{f:04d}.png'))
print('composited', len(ONLY))
if os.environ.get('ONLY'): sys.exit()
os.makedirs(os.path.dirname(MP4), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', os.path.join(OUTDIR, '%04d.png'), '-i', 'build/mix.wav',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
                '-t', f'{NF / FPS:.3f}', '-movflags', '+faststart', MP4], check=True)
print('wrote', MP4)
