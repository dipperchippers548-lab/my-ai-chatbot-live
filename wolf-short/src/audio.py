"""Builds the full soundtrack in code: narration (pitched/sped lines placed on the timeline), synthesized SFX and an
original action music loop. Output: build/mix.wav"""
import json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100; DUR = 22.5; N = int(DUR * SR)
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

# ---------------------------------------------------------------- narration
LINES = [0.0, 1.598, 4.395, 6.07, 8.414, 10.059, 11.787, 14.821, 18.191, 20.167]
for i, t0 in enumerate(LINES):
    a, sr = sf.read(f'audio/l{i}.wav'); idx = np.where(np.abs(a) > 0.01)[0]
    sf.write('build/_l.wav', a[max(0, idx[0] - int(.02 * sr)):idx[-1] + int(.05 * sr)], sr)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/_l.wav', '-af', f'asetrate={sr}*1.16,aresample={sr},atempo=1/1.16,atempo=1.15,aresample={SR}', 'build/_lp.wav'], check=True)
    v, _ = sf.read('build/_lp.wav'); put('voice', v / np.abs(v).max() * .9, t0)

# ---------------------------------------------------------------- sfx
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

T_SHOTS = [8.72, 9.0, 9.27, 15.4, 15.6, 15.8, 16.0, 16.2, 16.4, 16.6, 16.78]
for s in T_SHOTS: put('sfx', gunshot(1.2 if s < 10 else 1.0), s, .5); put('sfx', casing(), s + .42 + rs.rand() * .1)
# preview (= scene 15.3..16.9 played at video 0..1.6)
for s in T_SHOTS[3:]:
    if s - 15.3 < 1.6: put('sfx', gunshot(), s - 15.3, .45)
put('sfx', growl(1.0, 95, 30, 1.3), 0.05); put('sfx', yelp(.3, 1200, 600), 16.78 - 15.3)
put('sfx', whoosh(.4, 300, 4000), 1.4, 1.0); put('sfx', thud(1.5), 1.58)
for c in (17.45, 17.75): put('sfx', click(), c, 1.0)
put('sfx', pop(), 4.12, 1.0)
put('sfx', growl(1.1, 80, 22, .8), 6.05)                # wolf steps out
for i in range(int((9.0 - 6.55) / .19)): put('sfx', paw(), 6.55 + i * .19, .35 + .5 * i / 13)  # charging paws
put('sfx', yelp(.35), 9.02, 1.0); put('sfx', thud(.9), 9.15)
put('sfx', growl(1.3, 75, 32, 1.2), 10.6)               # gets up angry
put('sfx', whoosh(.35, 300, 2500), 11.75, .9)           # turn
put('sfx', whoosh(.25, 400, 3000), 13.42, .7); put('sfx', whoosh(.25, 3000, 400), 13.95, .6)
put('sfx', whoosh(.35, 300, 3500), 14.82, 1.0)          # spin
put('sfx', growl(.9, 90, 30, .9), 13.5)                 # heard while glancing back
put('sfx', yelp(.25, 1300, 700), 16.8, .9); put('sfx', thud(1.3), 16.95)
put('sfx', growl(2.2, 70, 20, .6), 17.95); put('sfx', growl(2.0, 82, 26, .45), 18.15); put('sfx', growl(1.8, 64, 18, .5), 18.35)  # the mates
# footsteps + breathing from the same run curve as the visuals
ss = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
tg = np.arange(0, DUR, 1 / 200); runAmt = ss(12.1, 12.55, tg) * (1 - ss(14.5, 14.9, tg)); ph = np.cumsum(runAmt * 2.9 / 200) * 2
for k in range(1, int(ph[-1]) + 1): t0 = tg[np.argmax(ph >= k)]; put('sfx', step(), t0, .7)
for t0 in np.arange(12.2, 15.6, .38): put('sfx', breath(.3), t0, 1.0)
# ambience: wind + birds in the calm part
t = tt(DUR); wind = lp(rs.randn(len(t)), 500) * (.03 + .02 * np.sin(2 * np.pi * .2 * t)); amb = ss(1.5, 2.0, t) * (1 - ss(6.0, 7.0, t)) * 1.0 + .3
put('sfx', wind * amb, 0)
for b0 in (1.9, 2.6, 3.4, 4.9, 5.4):
    for j in range(3): tb = tt(.07); put('sfx', np.sin(2 * np.pi * (3200 + 1800 * tb / .07) * tb) * np.sin(np.pi * tb / .07) * .05, b0 + j * .1)
# end card sting
t = tt(2.4); put('sfx', np.tanh((np.sin(2 * np.pi * 41 * t) * np.exp(-t / .6) + lp(rs.randn(len(t)), 300) * np.exp(-t / .2)) * 2) * .7, 20.1)

# ---------------------------------------------------------------- music: driving D-minor action loop, 140 bpm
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
music_section(0.0, 1.55, 1.2)
music_section(6.05, 17.3, 1.0)
# calm bit: soft plucky jingle
for k, m in enumerate([74, 77, 81, 79, 77, 74, 72, 74]):
    tp = 1.7 + k * .5; d = tt(.45); put('music', np.sin(2 * np.pi * hz(m) * d) * np.exp(-d / .18) * .12, tp)
# drone under the mates
d = tt(4.0); put('music', lp(np.sin(2 * np.pi * hz(26) * d) + .5 * np.sin(2 * np.pi * hz(33) * d), 300) * np.minimum(1, d / 1.5) * .25, 17.9)

# ---------------------------------------------------------------- mix with ducking
v = tracks['voice'][:N]; s = tracks['sfx'][:N]; m = tracks['music'][:N]
venv = lp(np.abs(v), 6); duck = 1 - .55 * np.clip(venv / .08, 0, 1)
sduck = 1 - .45 * np.clip(venv / .08, 0, 1)
mix = v * 1.0 + s * .75 * sduck + m * .5 * duck
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix *= .95 / np.abs(mix).max()
sf.write('build/mix.wav', mix, SR)
print('mix ok', round(len(mix) / SR, 2), 's')
