"""Music + cartoon SFX for the mascot intro (no voices). 6.5 s, 120 BPM, C major.
Sampled instruments via FluidSynth (FluidR3 GM): marimba, xylophone, glockenspiel, celesta, pizzicato strings, harp, kit.
SFX synthesized and synced to blender/mascot_intro.py's timeline.     python3 mascot_jingle.py -> build/mascot_mix.wav"""
import os, subprocess
import numpy as np, soundfile as sf, mido
from scipy.signal import butter, lfilter, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); os.makedirs('build', exist_ok=True)
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; SR = 48000; DUR = 6.5; N = int(DUR * SR); BPM = 120; B = 60 / BPM
rs = np.random.RandomState(4)
tt = lambda d: np.arange(int(d * SR)) / SR
def lp(x, f, o=2): b, a = butter(o, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def put(buf, sig, t, g=1.0):
    i = int(round(t * SR)); n = min(len(sig), len(buf) - i)
    if n > 0: buf[i:i + n] += sig[:n] * g
def sweep(f0, f1, d, curve=1.0):
    t = tt(d); u = (t / d) ** curve; f = f0 * (f1 / f0) ** u; return np.sin(2 * np.pi * np.cumsum(f) / SR)

# ---------------- score (seconds, midi, dur, vel) per GM program ----------------
P = {}
def note(prog, t, m, d, v=90): P.setdefault(prog, []).append((t, d, m, v))
CEL, GLK, MAR, XYL, PIZ, HRP, BAS = 8, 9, 12, 13, 45, 46, 32
for k, m in enumerate([72, 76, 79, 84, 88, 91]): note(CEL, .02 + k * .045, m, .5, 70)          # opening shimmer
CH = [(1.0, 48, (60, 64, 67)), (2.0, 53, (60, 65, 69)), (3.0, 43, (59, 62, 67)), (4.0, 48, (60, 64, 67))]
MOTIF = {48: [67, 64, 67, 72], 53: [69, 65, 69, 72], 43: [71, 67, 74, 71]}
for t0, root, tri in CH:
    for k in range(2):                                                                          # pizzicato bass on the beats
        note(PIZ, t0 + k * B, root - 12 + (7 if k else 0), .35, 96); note(BAS, t0 + k * B, root - 12 + (7 if k else 0), .4, 80)
    if t0 < 4.0:
        for k, m in enumerate(MOTIF[root] * 1): note(MAR, t0 + k * B / 2, m, .22, 100 if k % 2 == 0 else 78)
        for m in tri: note(PIZ, t0 + B / 2, m, .2, 70); note(PIZ, t0 + 1.5 * B, m, .2, 64)
    else:
        for k, m in enumerate([60, 64, 67, 72]): note(MAR, t0 + k * B / 2, m, .2, 60)
# letter pops: xylophone climbs the C major scale with the letters
for k, m in enumerate([72, 74, 76, 77, 79, 81, 83, 84, 86]): note(XYL, 4.12 + .085 * k, m, .2, 105)
# final hit at the wink: big C major + harp glissando + glockenspiel sparkle
for m in (36, 48): note(PIZ, 5.0, m, 1.2, 110); note(BAS, 5.0, m, 1.5, 100)
for m in (60, 64, 67, 72): note(PIZ, 5.0, m, .9, 100)
for k, m in enumerate([60, 64, 67, 72, 76, 79, 84, 88]): note(HRP, 4.95 + k * .03, m, 1.4, 85)
for k, m in enumerate([84, 88, 91, 96]): note(GLK, 5.0 + k * .06, m, 1.2, 90)
for k, m in enumerate([79, 84, 88, 91, 88, 84, 88, 96]): note(CEL, 5.35 + k * .12, m, .5, 55 - k * 3)
# drums (GM kit, channel 10): kick on beats, claps on the offbeat, shaker, a snare roll into the jump, crash on the snap
D = []
for k in range(6): D.append((1.0 + k * B, 36, 100))
for t in (1.5, 2.5, 3.5): D.append((t, 39, 95))
for k in range(12): D.append((1.0 + k * B / 2, 82, 70 if k % 2 else 50))
for k in range(8): D.append((3.5 + k * .03125, 38, 50 + k * 8))
D += [(4.0, 49, 115), (4.0, 36, 110), (4.5, 36, 90), (5.0, 49, 120), (5.0, 36, 120), (5.0, 55, 90)]

def write_midi(path):
    mf = mido.MidiFile(type=1, ticks_per_beat=960)
    def track(events, ch, prog):
        tr = mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM)))
        tr.append(mido.Message('program_change', program=prog, channel=ch)); ev = []
        for s, d, m, v in events: ev += [(s, 1, m, v), (s + d, 0, m, 0)]
        ev.sort(key=lambda e: (e[0], e[1])); last = 0
        for s, on, m, v in ev:
            tk = int(round(s / B * 960)); tr.append(mido.Message('note_on' if on else 'note_off', note=m, velocity=v, channel=ch, time=max(0, tk - last))); last = max(last, tk)
    for ch, (prog, ev) in enumerate(P.items()): track(ev, ch if ch < 9 else ch + 1, prog)
    track([(s, .2, m, v) for s, m, v in D], 9, 0)
    mf.save(path)
write_midi('build/mascot_music.mid')
subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.7', '-r', str(SR), '-F', 'build/mascot_music.wav', SF2, 'build/mascot_music.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
mus, _ = sf.read('build/mascot_music.wav'); mus = mus if mus.ndim == 2 else np.stack([mus, mus], 1)
music = np.zeros((N, 2)); n = min(N, len(mus)); music[:n] = mus[:n]

# ---------------- cartoon SFX ----------------
def boing(f=220, d=.55, wob=9):
    t = tt(d); f_t = f * (1 + .35 * np.exp(-t * 6) * np.sin(2 * np.pi * wob * t)) * (1 + .6 * np.exp(-t * 25))
    x = np.sin(2 * np.pi * np.cumsum(f_t) / SR); x = x + .3 * np.sin(2 * 2 * np.pi * np.cumsum(f_t) / SR)
    return x * np.exp(-t * 5) * np.minimum(1, t / .004)
def whistle_fall(d=.62):
    t = tt(d); f = 1900 * (480 / 1900) ** (t / d); f = f * (1 + .012 * np.sin(2 * np.pi * 7 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / .05) * (1 - .3 * t / d)
def bonk():
    t = tt(.3); x = np.sin(2 * np.pi * np.cumsum(420 * (150 / 420) ** (t / .3)) / SR) * np.exp(-t * 16)
    return x + bp(rs.randn(len(t)), 800, 4000) * np.exp(-t * 120) * .5
def giggle():
    """five little 'hee' chirps: pulse wave through two formants, falling pitch"""
    o = np.zeros(int(.5 * SR))
    for k in range(5):
        d = .07; t = tt(d); f = (780 - 45 * k) * (1 + .15 * np.sin(np.pi * t / d))
        ph = np.cumsum(f) / SR; pulse = ((ph % 1) < .3).astype(float) - .3
        v = bp(pulse, 2200, 3200) * .8 + bp(pulse, 300, 600) * .6
        put(o, v * np.sin(np.pi * t / d) ** .6, k * .085, .9)
    return o
def pop(f=1.0):
    d = .1; t = tt(d); return sweep(500 * f, 1800 * f, d) * np.exp(-t * 40) + hp(rs.randn(len(t)), 2500) * np.exp(-t * 160) * .5
def whoosh_up(d=.3):
    t = tt(d); x = bp(rs.randn(len(t)), 600, 3500) * np.sin(np.pi * t / d) ** 2; return x * .7 + sweep(300, 1200, d) * np.sin(np.pi * t / d) * .25
def windup(d=.14):
    t = tt(d); return sweep(250, 700, d) * np.minimum(1, t / .02) * .5
def fwip():
    d = .18; t = tt(d); return bp(rs.randn(len(t)), 1500, 6000) * np.exp(-((t - .05) / .04) ** 2) * .8
def sparkle():
    o = np.zeros(int(1.2 * SR))
    for k in range(7):
        f = 2000 + rs.rand() * 3000; d = .25; t = tt(d); put(o, np.sin(2 * np.pi * f * t) * np.exp(-t * 14) * (1 + .5 * np.sin(2 * np.pi * 30 * t)), k * .05 + rs.rand() * .02, .25)
    return o
def ting():
    t = tt(1.0); return sum(np.sin(2 * np.pi * 2637 * r * t) * np.exp(-t * (4 + 3 * r)) / r for r in (1, 2.76, 5.4)) * .5
def thump():
    t = tt(.2); return np.sin(2 * np.pi * np.cumsum(140 * (60 / 140) ** (t / .2)) / SR) * np.exp(-t * 18)

sfx = np.zeros(N)
put(sfx, sparkle(), .0, .6)
put(sfx, whistle_fall(), .38, .32)
put(sfx, boing(200, .6), 1.0, .9)
put(sfx, pop(1.8), 1.62, .12)                                   # blink 'plink'
put(sfx, boing(330, .35, 12), 2.0, .5); put(sfx, boing(350, .35, 12), 2.5, .5)
put(sfx, bonk(), 3.0, .9)
put(sfx, giggle(), 3.15, .55); put(sfx, giggle() * .8, 3.2, .45)
put(sfx, windup(), 3.62, .6); put(sfx, whoosh_up(), 3.72, .7)
put(sfx, pop(1.0), 4.0, .9); put(sfx, sparkle(), 4.0, .7); put(sfx, fwip(), 4.02, .6); put(sfx, thump(), 4.0, .6)
for k in range(9): put(sfx, pop(1.4 + .08 * k), 4.12 + .085 * k, .35)
put(sfx, boing(260, .3, 14), 4.5, .45)
put(sfx, ting(), 5.0, .5); put(sfx, sparkle(), 5.02, .5)

# ---------------- mix ----------------
ir_t = tt(1.4); ir = rs.randn(len(ir_t)) * np.exp(-ir_t * 3.4); ir = lp(ir, 6000); ir[0] = 0; ir /= np.sqrt((ir ** 2).sum())
rev = lambda x, a: fftconvolve(x, ir)[:N] * a
m = music / (np.abs(music).max() + 1e-9)
s = sfx / (np.abs(sfx).max() + 1e-9)
mix = np.stack([m[:, 0] * .75 + rev(m[:, 0], .12) + s * .7 + rev(s, .08), m[:, 1] * .75 + rev(m[:, 1], .12) + s * .7 + rev(s, .08)], 1)
mix = np.tanh(mix * 1.3) / np.tanh(1.3); mix *= .9 / np.abs(mix).max()
fo = int(.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
sf.write('build/mascot_mix.wav', mix, SR)
r = np.sqrt((mix.mean(1)[:int(6 * SR)].reshape(12, -1) ** 2).mean(1)); print('mascot_mix', DUR, 's  rms dB per 0.5s', np.round(20 * np.log10(r + 1e-9)).astype(int))
