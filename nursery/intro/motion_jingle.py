"""Music bed + SFX for blender/motion_test.py (10 s, 120 BPM, C major, instrumental). -> build/motion_mix.wav"""
import os, subprocess
import numpy as np, soundfile as sf, mido
from scipy.signal import butter, lfilter, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); os.makedirs('build', exist_ok=True)
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; SR = 48000; DUR = 10.0; N = int(DUR * SR); BPM = 120; B = 60 / BPM
rs = np.random.RandomState(9); tt = lambda d: np.arange(int(d * SR)) / SR
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def put(buf, sig, t, g=1.0):
    i = int(round(t * SR)); n = min(len(sig), len(buf) - i)
    if n > 0: buf[i:i + n] += sig[:n] * g
def sweep(f0, f1, d): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)

T_WAVE, T_WALK, T_STOP, T_DANCE, T_JUMP = 1.2, 3.3, 5.3, 5.6, 8.45
P = {}
def note(prog, t, m, d, v=90): P.setdefault(prog, []).append((t, d, m, v))
GLK, MAR, XYL, PIZ, HRP, BAS, CEL = 9, 12, 13, 45, 46, 32, 8
prog = [(48, (60, 64, 67)), (53, (60, 65, 69)), (55, (59, 62, 67)), (48, (60, 64, 67))]
MEL = [[67, 64, 67, 72, 71, 67, 64, 67], [69, 65, 69, 72, 74, 72, 69, 65], [71, 67, 74, 71, 67, 71, 74, 79], [76, 72, 67, 72, 76, 79, 84, 79]]
for bar in range(5):                                                         # 2-second bars (4 beats)
    t0 = bar * 4 * B; root, tri = prog[bar % 4]; quiet = t0 < T_DANCE - 2
    for k in range(4):
        note(PIZ, t0 + k * B, root - 12 + (7 if k % 2 else 0), .3, 90 if not quiet else 70)
        note(BAS, t0 + k * B, root - 12 + (7 if k % 2 else 0), .4, 75)
        for m in tri: note(PIZ, t0 + k * B + B / 2, m, .18, 60 if quiet else 72)
    for k, m in enumerate(MEL[bar % 4]): note(MAR if bar < 2 else XYL, t0 + k * B / 2, m, .22, (80 if k % 2 == 0 else 64) + (0 if quiet else 15))
for m in (36, 48): note(BAS, T_JUMP + .42, m, 1.5, 110); note(PIZ, T_JUMP + .42, m, 1.2, 110)   # landing chord
for m in (60, 64, 67, 72): note(PIZ, T_JUMP + .42, m, .9, 100)
for k, m in enumerate([60, 64, 67, 72, 76, 79, 84, 88]): note(HRP, T_JUMP + .38 + k * .03, m, 1.4, 85)
for k, m in enumerate([84, 88, 91, 96]): note(GLK, T_JUMP + .42 + k * .06, m, 1.0, 85)
D = []
for k in range(20):
    t = k * B
    if t >= 2 * B: D.append((t, 36, 95 if t > T_DANCE else 70))
    if k % 2 == 1 and t > T_DANCE - .1: D.append((t, 38, 80))
for k in range(40):
    t = k * B / 2
    if t > 1.0: D.append((t, 82, 55 if k % 2 else 40))
D += [(T_JUMP + .42, 49, 115), (T_JUMP + .42, 36, 120)]

def write_midi(path):
    mf = mido.MidiFile(type=1, ticks_per_beat=960)
    def track(events, ch, pg):
        tr = mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM)))
        tr.append(mido.Message('program_change', program=pg, channel=ch)); ev = []
        for s, d, m, v in events: ev += [(s, 1, m, v), (s + d, 0, m, 0)]
        ev.sort(key=lambda e: (e[0], e[1])); last = 0
        for s, on, m, v in ev:
            tk = int(round(s / B * 960)); tr.append(mido.Message('note_on' if on else 'note_off', note=m, velocity=v, channel=ch, time=max(0, tk - last))); last = max(last, tk)
    for ch, (pg, ev) in enumerate(P.items()): track(ev, ch if ch < 9 else ch + 1, pg)
    track([(s, .2, m, v) for s, m, v in D], 9, 0); mf.save(path)
write_midi('build/motion_music.mid')
subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.7', '-r', str(SR), '-F', 'build/motion_music.wav', SF2, 'build/motion_music.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
mus, _ = sf.read('build/motion_music.wav'); mus = mus if mus.ndim == 2 else np.stack([mus, mus], 1)
music = np.zeros((N, 2)); n = min(N, len(mus)); music[:n] = mus[:n]

def step():                                     # soft little shoe tap
    t = tt(.09); return (np.sin(2 * np.pi * np.cumsum(260 * (120 / 260) ** (t / .09)) / SR) * np.exp(-t * 45) + bp(rs.randn(len(t)), 1500, 5000) * np.exp(-t * 160) * .25)
def clap():
    o = np.zeros(int(.2 * SR))
    for k, dl in enumerate((0, .008, .015)): t = tt(.15); put(o, bp(rs.randn(len(t)), 900, 3500) * np.exp(-t * (60 - k * 10)), dl, 1 - k * .25)
    return o
def whoosh(d=.35): t = tt(d); return bp(rs.randn(len(t)), 600, 3500) * np.sin(np.pi * t / d) ** 2 * .7 + sweep(300, 1200, d) * np.sin(np.pi * t / d) * .25
def boing(f=220, d=.5):
    t = tt(d); ft = f * (1 + .35 * np.exp(-t * 6) * np.sin(2 * np.pi * 10 * t)) * (1 + .6 * np.exp(-t * 25)); return np.sin(2 * np.pi * np.cumsum(ft) / SR) * np.exp(-t * 6)
def sparkle():
    o = np.zeros(int(1.2 * SR))
    for k in range(8): f = 2000 + rs.rand() * 3000; t = tt(.25); put(o, np.sin(2 * np.pi * f * t) * np.exp(-t * 14), k * .05 + rs.rand() * .02, .25)
    return o
sfx = np.zeros(N)
put(sfx, sparkle(), T_WAVE + .1, .35)
k = 0
while True:                                     # footsteps: one per step (cadence 2.2 / s), heel strike near each down-bob
    t = T_WALK + .1 + k / 2.2
    if t > T_STOP: break
    put(sfx, step(), t, .55); k += 1
cb = T_DANCE + .25
while cb < 7.0: put(sfx, clap(), cb, .9); cb += B
put(sfx, whoosh(.3), T_JUMP - .1, .6); put(sfx, boing(240, .45), T_JUMP + .42, .5); put(sfx, sparkle(), T_JUMP + .45, .6)

ir_t = tt(1.2); ir = rs.randn(len(ir_t)) * np.exp(-ir_t * 3.6); ir[0] = 0; ir /= np.sqrt((ir ** 2).sum())
rev = lambda x, a: fftconvolve(x, ir)[:N] * a
m = music / (np.abs(music).max() + 1e-9); s = sfx / (np.abs(sfx).max() + 1e-9)
mix = np.stack([m[:, ch] * .7 + rev(m[:, ch], .1) + s * .6 + rev(s, .06) for ch in (0, 1)], 1)
mix = np.tanh(mix * 1.3) / np.tanh(1.3); mix *= .9 / np.abs(mix).max()
fi, fo = int(.05 * SR), int(.6 * SR); mix[:fi] *= np.linspace(0, 1, fi)[:, None]; mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
sf.write('build/motion_mix.wav', mix, SR); print('motion_mix ok', DUR)
