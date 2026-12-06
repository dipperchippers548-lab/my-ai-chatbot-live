"""Builds the full soundtrack in code: narration (pitched/sped lines placed on the timeline), synthesized SFX and an
original action music loop. Output: build/mix.wav"""
import json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100; DUR = 29.4; N = int(DUR * SR)
rs = np.random.RandomState(7)
tt = lambda d: np.arange(int(d * SR)) / SR
def lp(x, f, o=2): b, a = butter(o, min(f, SR / 2 - 100) / (SR / 2)); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, f1, f2): return lp(hp(x, f1), f2)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
tracks = {k: np.zeros(N + SR * 3) for k in ('voice', 'sfx', 'music')}
def put(k, sig, t, g=1.0):
    i = int(t * SR)
    if i < 0: sig = sig[-i:]; i = 0
    tracks[k][i:i + len(sig)] += sig[:len(tracks[k]) - i] * g

reverb_ir = rs.randn(int(1.1 * SR)) * np.exp(-np.arange(int(1.1 * SR)) / SR / .28); reverb_ir = lp(reverb_ir, 3000) * .03
def gunshot(big=1.0):
    n = int(.5 * SR); t = np.arange(n) / SR
    crack = hp(rs.randn(n), 1200) * np.exp(-t / .012)
    body = lp(rs.randn(n), 2500) * np.exp(-t / .05)
    thump = np.sin(2 * np.pi * (55 + 90 * np.exp(-t / .02)) * t) * np.exp(-t / .12)
    dry = crack * .9 + body * .8 + thump * 1.3 * big
    wet = fftconvolve(dry, reverb_ir)[:int(1.4 * SR)]
    out = np.zeros(int(1.4 * SR)); out[:n] += dry; out += wet * 2.2
    return np.tanh(out * 1.4) * .95
def click():
    n = int(.12 * SR); t = np.arange(n) / SR
    s = hp(rs.randn(n), 3000) * np.exp(-t / .004) + .6 * hp(rs.randn(n), 2000) * np.exp(-np.maximum(0, t - .035) / .003) * (t > .035)
    return s * .7
def casing():
    t = tt(.35); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, d in ((6200, .05), (8900, .03), (4700, .08))) * .05
def pop():
    t = tt(.6); sweep = np.sin(2 * np.pi * (300 * t + 2600 * t * t)) * np.exp(-t / .05) * (t < .12)
    chime = sum(np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - d) / .25) * (t > d) for f, d in ((1568, .05), (2093, .1), (2637, .15)))
    return sweep * .6 + chime * .2
def whoosh(d=.35, f0=400, f1=3000):
    n = int(d * SR); t = np.arange(n) / SR; x = rs.randn(n); e = np.sin(np.pi * t / d) ** 2
    out = np.zeros(n); seg = 256
    for i in range(0, n, seg):
        f = f0 + (f1 - f0) * (i / n); out[i:i + seg] = bp(x[max(0, i - 2048):i + seg], f * .6, f * 1.6)[-len(out[i:i + seg]):]
    return out * e * 1.4
def growl(d, f=85, rough=28, g=1.0):
    t = tt(d); jitter = 1 + .06 * np.sin(2 * np.pi * 3.1 * t) + .03 * rs.randn(len(t)).cumsum() / np.sqrt(len(t)) * 3
    ph = np.cumsum(2 * np.pi * f * jitter / SR); saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
    am = .55 + .45 * np.abs(np.sin(2 * np.pi * rough * t + 2 * np.sin(2 * np.pi * 5 * t)))
    noise = bp(rs.randn(len(t)), 150, 900) * .5
    x = lp(saw * am + noise * am, 1100) ; x += .3 * bp(saw * am, 500, 1600)
    e = np.minimum(1, t / .12) * np.minimum(1, (d - t) / .25)
    return np.tanh(x * 2) * e * .5 * g
def yelp(d=.32, f0=1100, f1=520):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** .6; ph = np.cumsum(2 * np.pi * f / SR)
    x = sum(np.sin(k * ph) / k for k in range(1, 6)) + .2 * bp(rs.randn(len(t)), 800, 3000)
    return x * np.sin(np.pi * t / d) ** .5 * .35
def thud(g=1.0):
    t = tt(.5); return (np.sin(2 * np.pi * (45 + 40 * np.exp(-t / .03)) * t) * np.exp(-t / .12) + lp(rs.randn(len(t)), 600) * np.exp(-t / .05) * .5) * g
def step():
    t = tt(.25); return (np.sin(2 * np.pi * (70 + 50 * np.exp(-t / .02)) * t) * np.exp(-t / .05) * .6 + bp(rs.randn(len(t)), 1500, 6000) * np.exp(-t / .07) * .25)
def paw():
    t = tt(.15); return lp(rs.randn(len(t)), 400) * np.exp(-t / .03) * .5
def breath(d=.35):
    t = tt(d); return bp(rs.randn(len(t)), 500, 2500) * np.sin(np.pi * t / d) ** 2 * .1

BPM = 140; beat = 60 / BPM
def kick(): t = tt(.35); return np.sin(2 * np.pi * (48 + 110 * np.exp(-t / .03)) * t) * np.exp(-t / .16)
def snare(): t = tt(.25); return (bp(rs.randn(len(t)), 1500, 7000) * np.exp(-t / .07) * .7 + np.sin(2 * np.pi * 190 * t) * np.exp(-t / .05) * .5)
def hat(): t = tt(.06); return hp(rs.randn(len(t)), 7000) * np.exp(-t / .015) * .35
def bass(f, d): t = tt(d); ph = 2 * np.pi * f * t; return lp(np.sign(np.sin(ph)) * .5 + np.sin(ph), 600) * np.exp(-t / (d * .9)) * .45
def stab(fs, d): t = tt(d); return lp(sum(2 * ((f * t) % 1) - 1 for f in fs), 2200) * np.exp(-t / .25) * .12
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
RIFF = [38, 38, 41, 38, 43, 41, 38, 36]   # D D F D G F D C (eighths)
def music_section(t0, t1, intensity=1.0):
    t = t0; i = 0
    while t < t1:
        b = i % 16
        if b % 4 == 0 or b in (10,): put('music', kick(), t, .9)
        if b % 8 == 4: put('music', snare(), t, .7 * intensity)
        put('music', hat(), t, .6); put('music', hat(), t + beat / 2, .35)
        put('music', bass(hz(RIFF[(2 * i) % 8]), beat / 2), t, .8); put('music', bass(hz(RIFF[(2 * i + 1) % 8]), beat / 2), t + beat / 2, .8)
        if b % 8 == 0: put('music', stab([hz(62), hz(65), hz(69)], beat * 2), t, intensity)
        t += beat; i += 1

# ---------------------------------------------------------------- narration
LINE_START = [.05, 1.8, 3.65, 5.72, 8.42, 10.52, 11.6, 12.85, 13.62, 14.55, 17.45, 19.55, 21.2, 24.95, 27.1]
for i, t0 in enumerate(LINE_START):
    v, sr = sf.read(f'audio/p{i}.wav'); assert sr == SR; put('voice', v / np.abs(v).max() * .9, t0)

# ---------------------------------------------------------------- extra sfx
def roar(d, f=62, g=1.0):
    t = tt(d); base = growl(d, f, 34, 1.0) + growl(d, f * 1.5, 22, .6)
    scream = bp(rs.randn(len(t)), 300, 2200) * (.6 + .4 * np.sin(2 * np.pi * 9 * t)) * .35
    e = np.minimum(1, t / .08) * np.minimum(1, (d - t) / .3)
    x = np.tanh((base + scream * e) * 2.2) * e
    return (x + fftconvolve(x, reverb_ir)[:len(x)] * 3) * .7 * g
def boom():
    d = 3.0; t = tt(d)
    low = np.sin(2 * np.pi * (32 + 60 * np.exp(-t / .08)) * t) * np.exp(-t / .7)
    crack = hp(rs.randn(len(t)), 900) * np.exp(-t / .03)
    rumble = lp(rs.randn(len(t)), 220) * np.exp(-t / 1.0) * 1.6
    debris = bp(rs.randn(len(t)), 1500, 6000) * np.exp(-t / .5) * (.5 + .5 * np.sin(2 * np.pi * 13 * t)) * .3
    x = low * 1.6 + crack + rumble + debris
    x = x + fftconvolve(x, reverb_ir)[:len(x)] * 2.5
    return np.tanh(x * 1.3)
def launch():
    d = .35; t = tt(d); thump = np.sin(2 * np.pi * (60 + 80 * np.exp(-t / .02)) * t) * np.exp(-t / .1)
    hiss = whoosh(d, 600, 5000) ; return thump * .9 + hiss * .8
def sniffs(d):
    out = np.zeros(int(d * SR)); k = 0
    while k * .19 < d - .15:
        t = tt(.11); s = bp(rs.randn(len(t)), 900, 4000) * np.sin(np.pi * t / .11) ** 2 * .35
        i = int(k * .19 * SR) + rs.randint(0, 800); out[i:i + len(s)] += s[:len(out) - i]; k += 1
    return out
def slurp():
    d = .55; t = tt(d); x = rs.randn(len(t)); out = np.zeros(len(t)); seg = 512
    for i in range(0, len(t), seg):
        f = 500 + 1500 * np.sin(np.pi * i / len(t)); out[i:i + seg] = bp(x[max(0, i - 2048):i + seg], f * .7, f * 1.4)[-len(out[i:i + seg]):]
    squelch = sum(np.sin(2 * np.pi * (300 + 900 * (t - c)) * (t - c)) * np.exp(-np.abs(t - c) / .02) for c in (.12, .3, .42))
    return (out * np.sin(np.pi * t / d) * .8 + squelch * .25)
def whistle_fall(d):
    t = tt(d); f = 2200 * (1 - .75 * (t / d)); ph = np.cumsum(2 * np.pi * f / SR); return np.sin(ph) * .18 * np.minimum(1, t / .2)
def ding():
    t = tt(1.2); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / .35) for f in (2637, 3951, 5274)) * .12
def tweets(d):
    out = np.zeros(int(d * SR))
    for k in range(int(d / .16)):
        t = tt(.09); s = np.sin(2 * np.pi * (3000 + 1500 * np.sin(np.pi * t / .09)) * t) * np.sin(np.pi * t / .09) * .06
        i = int(k * .16 * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out
def pump():
    a = np.zeros(int(.3 * SR)); c = click(); a[:len(c)] += c * 1.3; i = int(.14 * SR); a[i:i + len(c)] += c * 1.4; return a
def clunk():
    t = tt(.4); return (np.sin(2 * np.pi * 110 * t) * np.exp(-t / .08) + lp(rs.randn(len(t)), 1200) * np.exp(-t / .04) * .6) * .8
def bigstep():
    t = tt(.3); return np.sin(2 * np.pi * (45 + 30 * np.exp(-t / .03)) * t) * np.exp(-t / .09) * .7 + lp(rs.randn(len(t)), 500) * np.exp(-t / .05) * .2
def yell_away(d):
    t = tt(d); f = 520 * (1 - .45 * t / d) * (1 + .03 * np.sin(2 * np.pi * 6 * t)); ph = np.cumsum(2 * np.pi * f / SR)
    x = sum(np.sin(k * ph) / k for k in range(1, 7)) * .3 + bp(rs.randn(len(t)), 600, 2500) * .1
    return x * np.minimum(1, t / .05) * np.exp(-t / (d * .5))

# ---------------------------------------------------------------- placements
# preview: roar (scene 15.0-15.85) then rocket + boom (scene 18.85-19.7)
put('sfx', roar(.9, 60, .6), 0.0); put('sfx', launch(), .85 + .1, 1.0); put('sfx', boom(), .85 + .3, .9); put('sfx', whoosh(.35, 300, 4000), 1.5, 1.0)
# approach + play dead
t = tt(DUR); wind = lp(rs.randn(len(t)), 500) * .03; put('sfx', wind * (.4 + .6 * ((t > 1.7) & (t < 9.7))), 0)
for b0 in (2.0, 2.7, 4.6, 8.9, 21.6, 22.4, 23.1):
    for j in range(3): tb = tt(.07); put('sfx', np.sin(2 * np.pi * (3200 + 1800 * tb / .07) * tb) * np.sin(np.pi * tb / .07) * .05, b0 + j * .1)
for k in range(6): put('sfx', bigstep(), 1.8 + k * .3, .5 + k * .08)
put('sfx', growl(.7, 70, 20, .6), 2.4)
put('sfx', whoosh(.3, 2000, 300), 3.0, .9); put('sfx', thud(1.0), 3.33)
put('sfx', sniffs(1.9), 3.7, 1.0); put('sfx', sniffs(.9), 8.4, .7)
for L in (6.15, 7.25): put('sfx', slurp(), L - .1, 1.0)
put('sfx', whoosh(.3, 300, 3000), 9.72, 1.0); put('sfx', growl(.5, 110, 30, .7), 9.85)
for k in range(3): put('sfx', bigstep(), 9.85 + k * .22, .5)
# guns
put('sfx', pop(), 11.15, 1.0); put('sfx', pop() * .9, 12.3, 1.0); put('sfx', pump(), 12.5, .9); put('sfx', pop() * .9, 13.2, 1.0); put('sfx', clunk(), 13.35, 1.0)
put('sfx', ding(), 13.65, 1.0)
for s0 in (12.3, 13.2): put('sfx', thud(.6), s0, .6)
# rear + roar
put('sfx', growl(.6, 75, 25, .9), 14.75); put('sfx', roar(1.25, 58, .42), 15.2); put('sfx', growl(.5, 80, 30, .6), 18.5)
# rocket + explosion + flight
put('sfx', launch(), 18.95, 1.1); put('sfx', boom(), 19.15, 1.0); put('sfx', yell_away(1.8), 19.3, .8); put('sfx', ding(), 21.0, 1.4)
# whistle + crash + dazed + lunge
put('sfx', whistle_fall(.85), 23.55, 1.0); put('sfx', boom() * .6, 24.4, .8); put('sfx', thud(2.0), 24.4)
put('sfx', tweets(1.1), 24.95, 1.0); put('sfx', roar(.85, 55, .6), 26.12)
t = tt(2.4); put('sfx', np.tanh((np.sin(2 * np.pi * 41 * t) * np.exp(-t / .6) + lp(rs.randn(len(t)), 300) * np.exp(-t / .2)) * 2) * .7, 26.97)

# ---------------------------------------------------------------- music
music_section(0.0, 1.7, 1.2)
for k, m in enumerate([62, 65, 69, 67, 65, 62, 60, 62, 64, 65, 67, 65, 64, 62, 60, 57]):   # sneaky pizzicato while playing dead
    tp = 1.85 + k * .48; d = tt(.3); put('music', np.sin(2 * np.pi * hz(m) * d) * np.exp(-d / .09) * .22 + np.sin(2 * np.pi * hz(m - 12) * d) * np.exp(-d / .12) * .15, tp)
music_section(10.45, 18.9, 1.0)
d = tt(2.0); pad = sum(np.sin(2 * np.pi * hz(m) * d) for m in (50, 57, 62, 65, 69)) * .05; put('music', lp(pad, 2000) * np.minimum(1, d / .3) * np.minimum(1, (2.0 - d) / .5), 19.25)  # slow-mo choir pad
for k, m in enumerate([74, 77, 81, 79, 77, 74, 72, 74]): tp = 21.3 + k * .28; d = tt(.3); put('music', np.sin(2 * np.pi * hz(m) * d) * np.exp(-d / .12) * .14, tp)

# ---------------------------------------------------------------- mix
v = tracks['voice'][:N]; s = tracks['sfx'][:N]; m = tracks['music'][:N]
venv = lp(np.abs(v), 6); duck = 1 - .55 * np.clip(venv / .08, 0, 1); sduck = 1 - .45 * np.clip(venv / .08, 0, 1)
cut = np.ones(N); i0 = int(26.95 * SR); cut[i0:] = 0; cut[i0:] += 0   # hard cut to black (sting & voice still play)
mix = v + s * .7 * sduck * np.where(np.arange(N) >= i0, 1, 1) + m * .5 * duck * cut
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix *= .95 / np.abs(mix).max()
sf.write('build/mix.wav', mix, SR); print('mix ok', round(len(mix) / SR, 2))
for a, b, l in [(0, 1.6, 'preview'), (1.8, 3.4, 'voice'), (3.7, 5.5, 'sniff+voice'), (11, 14.4, 'guns'), (15.2, 16.4, 'roar'), (19.1, 20.5, 'boom'), (24.3, 25, 'crash'), (26.1, 26.9, 'lunge')]:
    x = mix[int(a * SR):int(b * SR)]; print(f'{l:12s} {20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9):6.1f} dB')
