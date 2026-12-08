"""2D particle overlays shared by the intro compositors: star bursts, rings and dust puffs that follow tracked screen points."""
import math
import numpy as np
COLS = [(255, 255, 255), (255, 236, 120), (255, 214, 64), (255, 160, 190), (170, 230, 255)]
DUST = [(255, 255, 255), (255, 244, 220), (255, 236, 200)]
_T = {'track': None, 'fps': 24}
def set_tracker(fn, fps): _T['track'], _T['fps'] = fn, fps

def star(d, x, y, s, rot, col, a, pts=4, inner=.3):
    if s < 1: return
    P = []
    for i in range(pts * 2):
        r = s if i % 2 == 0 else s * inner; an = rot + i * math.pi / pts; P.append((x + r * math.cos(an), y + r * math.sin(an)))
    d.polygon(P, fill=col + (a,))

class Burst:
    """n sparkles flung out from a point. center is a track key (follows it; at_frame pins it) or a fixed (x, y) in 0..1.
    dust=True draws soft round puffs that drift sideways and up instead of stars."""
    def __init__(self, t0, center, n=14, speed=.22, life=.9, size=.035, seed=0, ring=False, spread=1.0, offset=(0, 0), at_frame=None, dust=False):
        r = np.random.RandomState(seed); self.t0, self.key, self.life, self.ring, self.off, self.at, self.dust = t0, center, life, ring, offset, at_frame, dust
        a = r.rand(n) * 2 * np.pi
        if dust: a = np.where(r.rand(n) < .5, np.pi + r.rand(n) * .5, -r.rand(n) * .5)       # left/right, slightly up
        self.dirs = np.stack([np.cos(a), np.sin(a) * .8], 1) * (spread * (.5 + .5 * r.rand(n)))[:, None]
        self.spd = speed * (.6 + .6 * r.rand(n)); self.sz = size * (.6 + .8 * r.rand(n)); self.rot = r.rand(n) * 6.28
        self.col = [(DUST if dust else COLS)[i] for i in r.randint(0, len(DUST if dust else COLS), n)]; self.delay = r.rand(n) * (.05 if dust else .12)
    def draw(self, d, f, Wd, Hd):
        t = f / _T['fps'] - self.t0
        if t < 0 or t > self.life + .15: return
        c = _T['track'](self.at if self.at is not None else f, self.key) if isinstance(self.key, str) else self.key
        if c is None: return
        cx, cy = (c[0] + self.off[0]) * Wd, (c[1] + self.off[1]) * Hd
        if self.ring and t < .35:
            u = t / .35; R = (.04 + .14 * (1 - (1 - u) ** 3)) * Hd; w = max(1, int(10 * (1 - u) * Hd / 720))
            d.ellipse([cx - R, cy - R * .9, cx + R, cy + R * .9], outline=(255, 255, 255, int(230 * (1 - u))), width=w)
        for k in range(len(self.spd)):
            u = (t - self.delay[k]) / self.life
            if u <= 0 or u >= 1: continue
            dist = self.spd[k] * (1 - (1 - u) ** 3) * Hd
            if self.dust:
                px, py = cx + self.dirs[k, 0] * dist, cy + self.dirs[k, 1] * dist * .4 - .03 * u * Hd
                s = self.sz[k] * Hd * (.5 + .8 * u); a = int(200 * (1 - u) ** 1.5)
                d.ellipse([px - s, py - s * .75, px + s, py + s * .75], fill=self.col[k] + (a,))
            else:
                px, py = cx + self.dirs[k, 0] * dist, cy + self.dirs[k, 1] * dist + .05 * u * u * Hd
                s = self.sz[k] * Hd * math.sin(math.pi * min(1, u * 1.3)) ** .7
                star(d, px, py, s, self.rot[k] + u * 2, self.col[k], int(255 * min(1, (1 - u) * 2.5)))
