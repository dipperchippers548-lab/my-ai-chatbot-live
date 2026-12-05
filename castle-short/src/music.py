"""Backing track written in code, matched to the Ricks Clips bed: dark, warm and low (bass drone + low pizzicato,
soft bells on top), sitting ~19 dB under the voice, changing per story section.
Sections (original voiceover seconds): day 0-28.1 | night 28.1-35.2 | attack 35.2-50.9 | stray arrow riser 50.9-54.3 |
explanation 54.8-72.0 | payoff 72.0-end (sting on 'chimney')."""
import numpy as np
from scipy.signal import butter, lfilter
SR = 44100; BPM = 100

def make_music(dur, tm):
    N = int(dur * SR) + SR; rs = np.random.RandomState(11); beat = 60 / BPM; e = beat / 2
    hz = lambda m: 440 * 2 ** ((m - 69) / 12); tt = lambda d: np.arange(int(d * SR)) / SR
    st = {k: np.zeros(N) for k in ('drone', 'pizz', 'bell', 'drum', 'hit', 'riser', 'trem')}
    def put(k, s, t, g=1.0):
        i = int(t * SR)
        if 0 <= i < N: s = s[:N - i]; st[k][i:i + len(s)] += s * g
    def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
    def hp(x, f): b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)
    def drone(m, d):
        t = tt(d); f = hz(m)
        x = np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.003 * t) + .35 * lp(2 * ((f * .999 * t) % 1) - 1, 300)
        return x * np.minimum(1, t / .4) * np.minimum(1, (d - t) / .4)
    def pizz(m, d=.3):
        t = tt(d); f = hz(m)
        return lp(np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 18) + .2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 30), 1800) * np.exp(-t * 11) * np.minimum(1, t / .003)
    def bell(m, d=1.2):
        t = tt(d); f = hz(m)
        return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .1 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)) * np.exp(-t * 3.2) * np.minimum(1, t / .002)
    def tom(f=70, d=.45):
        t = tt(d); return (np.sin(2 * np.pi * np.cumsum(f + f * 1.2 * np.exp(-t * 25)) / SR) + .3 * lp(rs.randn(len(t)), 600) * np.exp(-t * 30)) * np.exp(-t * 7)
    def boom(d=2.5):
        t = tt(d); return (np.sin(2 * np.pi * np.cumsum(32 + 40 * np.exp(-t * 6)) / SR) + .4 * lp(rs.randn(len(t)), 180)) * np.exp(-t * 1.6) * np.minimum(1, t / .004)
    def trem(ms, d):
        t = tt(d); x = sum(lp(2 * ((hz(m) * (1 + .003 * k) * t) % 1) - 1, 900) for k, m in enumerate(ms)) / len(ms)
        return x * (.6 + .4 * np.sin(2 * np.pi * 9 * t)) * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .3)
    def riser(d):
        t = tt(d); f = 200 * (2 ** (3 * t / d)); x = lp(2 * ((np.cumsum(f) / SR) % 1) - 1, 2500) * .5 + hp(rs.randn(len(t)), 1500) * (t / d) * .6
        return x * (t / d) ** 2

    # chord roots per section (D minor family): (drone note, pizz pattern)
    DAY = [(38, (50, 57, 53, 57)), (34, (46, 53, 50, 53)), (36, (48, 55, 52, 55)), (33, (45, 52, 49, 52))]
    EXPL = [(38, (50, 57, 53, 57)), (41, (53, 60, 57, 60)), (36, (48, 55, 52, 55)), (33, (45, 52, 49, 52))]
    BELL = [74, 0, 0, 77, 0, 76, 0, 0, 74, 0, 0, 0, 69, 0, 0, 0]
    def groove(a, b, prog, bells=True, pg=1.0, bg=1.0):
        t0, t1 = tm(a), tm(b); n = 0; t = t0
        while t < t1 - .05:
            bar = n // 8; root, pat = prog[bar % len(prog)]
            if n % 8 == 0: put('drone', drone(root, min(8 * e, t1 - t) + .3), t, .9)
            put('pizz', pizz(pat[n % 4] + 12), t, pg * (.9 if n % 2 == 0 else .55))
            if bells and BELL[n % 16]: put('bell', bell(BELL[n % 16]), t, bg)
            n += 1; t = t0 + n * e
    groove(0, 28.1, DAY)                                                       # day: curious pluck
    nd = tm(35.2) - tm(28.1); put('drone', drone(38, nd + .3), tm(28.1), 1.0); put('drone', drone(45, nd + .3), tm(28.1), .4)
    for k, m in enumerate((69, 0, 72, 0, 74, 0, 72, 0, 69)):                    # night: sparse bells on a drone
        if m: put('bell', bell(m, 1.8), tm(28.1) + k * beat, .7)
    # attack: war-drum pulse + low string tremolo, tension
    a0, a1 = tm(35.2), tm(50.9); put('trem', trem((38, 45, 50), a1 - a0 + .4), a0, 1.0); put('drone', drone(38, a1 - a0 + .4), a0, .9)
    n = 0; t = a0
    while t < a1 - .05:
        put('drum', tom(62 if n % 4 == 0 else 78, .45), t, 1.0 if n % 4 == 0 else .55)
        if n % 8 == 7: put('drum', tom(90, .3), t + e, .45)
        n += 1; t = a0 + n * beat
    put('hit', boom(), tm(35.4), .8)                                           # 'At sunrise' downbeat
    # stray arrow: silence the groove, riser into a boom on 'tower'
    r0, r1 = tm(50.92), tm(54.26); put('riser', riser(r1 - r0), r0, .9); put('trem', trem((38, 44, 50), r1 - r0), r0, .7)
    put('hit', boom(3.0), r1, 1.2)
    groove(54.9, 72.0, EXPL, bg=.8, pg=.85)                                    # explanation: calm pluck again
    # payoff: full groove + drums, ending on a sting at 'chimney'
    p0, p1 = 72.0, 77.36; groove(p0, p1, DAY, pg=1.1)
    n = 0; t = tm(p0)
    while t < tm(p1) - .05: put('drum', tom(66, .4), t, .6 if n % 2 == 0 else .3); n += 1; t = tm(p0) + n * beat
    put('hit', boom(2.2), tm(p1), 1.0); put('bell', bell(74, 2.0) + bell(81, 2.0) * .6 + bell(86, 2.0) * .4, tm(p1), 1.0)
    put('drone', drone(38, 2.0), tm(p1), 1.0)

    mix = st['drone'] * .3 + st['pizz'] * .7 + st['bell'] * .32 + st['drum'] * .55 + st['hit'] * .7 + st['riser'] * .25 + st['trem'] * .3
    mix = lp(mix, 6000)[:int(dur * SR)]; fade = int(.4 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    return mix / np.abs(mix).max()
