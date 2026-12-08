"""Composite the CherryBop mascot intro: Blender frames + 2D sparkles / dust / bonk star / wink twinkle, then encode with the
instrumental mix.     python3 mascot_compose.py [OUT.mp4]
reads ../build/mascot/frames (frames + track.json) and build/mascot_mix.wav (from mascot_jingle.py)"""
import os, sys, json, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
sys.path.insert(0, HERE)
from compose_fx import Burst, star, set_tracker   # shared particle code

NB = os.path.join(HERE, '..'); SRC = os.environ.get('SRC', os.path.join(NB, 'build', 'mascot', 'frames'))
FPS, NF = 24, 156
OUTDIR = os.path.join(NB, 'build', 'mascot', 'comp'); os.makedirs(OUTDIR, exist_ok=True)
MP4 = sys.argv[1] if len(sys.argv) > 1 else os.path.join(NB, 'out', 'cherrybop_mascot_intro.mp4')
TR = json.load(open(os.path.join(SRC, 'track.json')))
def track(f, key):
    d = TR.get(str(f)) or TR[min(TR, key=lambda k: abs(int(k) - f))]; return d.get(key)
set_tracker(track, FPS)

def mid(f):
    a, b = track(f, 'bip'), track(f, 'bop'); return ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)

BURSTS = [Burst(.02, (.5, .42), n=18, speed=.5, life=1.0, size=.028, seed=1, spread=1.4),                       # opening shimmer
          Burst(1.0, 'bip', n=10, speed=.12, life=.55, size=.022, seed=2, offset=(0, .16), dust=True),           # landing puff
          Burst(3.0, mid(72), n=10, speed=.16, life=.5, size=.03, seed=3, ring=True, offset=(0, -.08)),         # bonk
          Burst(4.0, 'leaf', n=26, speed=.42, life=1.0, size=.04, seed=4, ring=True, at_frame=96),               # stems snap
          Burst(4.5, 'bip', n=6, speed=.1, life=.5, size=.02, seed=5, offset=(0, .16), dust=True),
          Burst(4.5, 'bop', n=6, speed=.1, life=.5, size=.02, seed=6, offset=(0, .15), dust=True),
          Burst(5.0, (.5, .45), n=30, speed=.65, life=1.4, size=.035, seed=7, spread=1.4)]
for k in range(9):
    BURSTS.append(Burst(4.12 + .085 * k + .03, f'l{k}', n=5, speed=.08, life=.5, size=.02, seed=10 + k, offset=(0, -.04)))

def bonk_star(d, f, Wd, Hd):
    """cartoon impact star at the bonk + 3 little orbiting stars while they wobble"""
    t = f / FPS - 3.0
    if t < 0 or t > .9: return
    c = mid(72); cx, cy = c[0] * Wd, (c[1] - .08) * Hd
    if t < .22:
        u = t / .22; s = Hd * .07 * math.sin(math.pi * u) ** .5
        star(d, cx, cy, s, .3, (255, 240, 120), 255, pts=6, inner=.45)
    a = int(255 * min(1, (.9 - t) * 4))
    for k in range(3):
        an = t * 9 + k * 2.09; star(d, cx + math.cos(an) * Hd * .06, cy - Hd * .05 + math.sin(an) * Hd * .015, Hd * .016, t * 4, (255, 226, 80), a)

def wink(d, f, Wd, Hd):
    t = f / FPS - 5.05
    if t < 0 or t > .6: return
    c = track(f, 'bip'); u = t / .6; s = Hd * .03 * math.sin(math.pi * u)
    star(d, (c[0] + .055) * Wd, (c[1] - .07) * Hd, s, u * 2, (255, 255, 255), 255, pts=4, inner=.22)

def twinkles(d, f, Wd, Hd, t):
    r = np.random.RandomState(7)
    for k in range(12):
        x, y, ph, sp = r.rand() * Wd, r.rand() * Hd * .35, r.rand() * 6.28, .8 + r.rand() * 1.2
        a = max(0, math.sin(t * sp * 2 + ph)) ** 3
        if a > .05: star(d, x, y, (.01 + .008 * r.rand()) * Hd * a, t * .5 + ph, (255, 255, 255), int(170 * a))

def fade(f):
    return max(0.0, 1 - f / 5)                                  # quick fade up from white

ONLY = [int(x) for x in os.environ['ONLY'].split(',')] if os.environ.get('ONLY') else range(NF)
have = sorted(int(x[:4]) for x in os.listdir(SRC) if x[:4].isdigit())
for f in ONLY:
    src = os.path.join(SRC, f'{f:04d}.png')
    if not os.path.exists(src): src = os.path.join(SRC, f'{min(have, key=lambda h: abs(h - f)):04d}.png')
    im = Image.open(src).convert('RGB'); Wd, Hd = im.size; t = f / FPS
    ov = Image.new('RGBA', (Wd, Hd), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    twinkles(d, f, Wd, Hd, t)
    for b in BURSTS: b.draw(d, f, Wd, Hd)
    bonk_star(d, f, Wd, Hd); wink(d, f, Wd, Hd)
    glow = ov.filter(ImageFilter.GaussianBlur(Hd / 140)); im = im.convert('RGBA')
    im.alpha_composite(glow); im.alpha_composite(glow); im.alpha_composite(ov)
    fl = fade(f)
    if fl > 0: im.alpha_composite(Image.new('RGBA', (Wd, Hd), (255, 255, 255, int(255 * min(1, fl)))))
    im.convert('RGB').save(os.path.join(OUTDIR, f'{f:04d}.png'))
print('composited', len(ONLY))
if os.environ.get('ONLY'): sys.exit()
os.makedirs(os.path.dirname(MP4), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', os.path.join(OUTDIR, '%04d.png'), '-i', 'build/mascot_mix.wav',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
                '-t', f'{NF / FPS:.3f}', '-movflags', '+faststart', MP4], check=True)
print('wrote', MP4)
