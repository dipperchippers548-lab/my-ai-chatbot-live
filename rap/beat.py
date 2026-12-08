"""Beat for 'Through the Rain': sad piano + guitar arps, soft pad, sliding 808s, trap drums (hats at 148 feel).
Everything synthesized in numpy.   python3 beat.py  -> build/beat.wav, out/beat_preview.mp3
import beat; beat.make() -> dict of stereo stems"""
import os, sys, subprocess
import numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import life_song as song
SR = 48000; N = int(song.DUR * SR); B = song.BEAT
rs = np.random.RandomState(3)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
tt = lambda d: np.arange(int(d * SR)) / SR
def lp(x, f, o=2): b, a = butter(o, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def put(buf, sig, t, g=1.0):
    i = int(round(t * SR))
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), len(buf) - i)
    if n > 0: buf[i:i + n] += sig[:n] * g
QUAL = {'min': (0, 3, 7), 'maj': (0, 4, 7)}

# ---------------- instruments ----------------
def piano(m, d=2.6, vel=1.0):
    """additive piano: slightly stretched partials, faster decay up high, soft hammer"""
    t = tt(d); f = hz(m); x = np.zeros(len(t)); Bi = .0004
    for k in range(1, 11):
        fk = f * k * np.sqrt(1 + Bi * k * k)
        if fk > 12000: break
        x += np.sin(2 * np.pi * fk * t + rs.rand() * 6.28) * (1 / k ** 1.25) * np.exp(-t * (1.1 + .55 * k) * (f / 260) ** .35)
    x += .5 * np.sin(2 * np.pi * f * t) * np.exp(-t * .7)                      # long fundamental tail
    x += lp(rs.randn(len(t)), 3000) * np.exp(-t * 90) * .05 * vel           # hammer
    x = lp(x, 1500 + 3500 * vel)
    return x * np.minimum(1, t / .003) * vel
def guitar(m, d=2.0, bright=.4):
    f = hz(m); L = max(2, int(SR / f)); y = lp(rs.rand(L) * 2 - 1, 1500 + 4000 * bright, 1)
    n = int(d * SR); out = np.zeros(n); i = 0
    while i < n:
        k = min(L, n - i); out[i:i + k] = y[:k]; y = .997 * .5 * (y + np.roll(y, -1)); i += L
    return lp(out, 3500) * np.minimum(1, tt(d)[:n] / .002)
def pad(notes, d):
    t = tt(d); x = np.zeros(len(t))
    for m in notes:
        for det in (-.07, .07):
            ph = (hz(m + det) * t) % 1; x += (2 * ph - 1)
    x = lp(lp(x, 900), 900) / len(notes)
    env = np.minimum(1, t / .6) * np.minimum(1, (d - t) / .5)
    return x * env
def eight08(m, d, glide_to=None, glide_at=None):
    t = tt(d); m_t = np.full(len(t), float(m))
    if glide_to is not None:
        g = np.clip((t - glide_at) / .12, 0, 1); m_t = m + (glide_to - m) * g * g * (3 - 2 * g)
    f = 440 * 2 ** ((m_t - 69) / 12) * (1 + 1.2 * np.exp(-t * 60))       # click/punch at the start
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    x = np.tanh(2.2 * x) / np.tanh(2.2)                                     # warm distortion so it's heard on phones
    env = np.exp(-t * .9) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .04)
    return x * env
def kick():
    t = tt(.3); return np.sin(2 * np.pi * np.cumsum(48 + 150 * np.exp(-t * 40)) / SR) * np.exp(-t * 12) + bp(rs.randn(len(t)), 2000, 6000) * np.exp(-t * 300) * .3
def clap():
    d = .35; n = rs.randn(int(d * SR)); env = np.zeros(int(d * SR))
    for k, o in enumerate((0, .009, .018, .027)):
        i = int(o * SR); env[i:] += np.exp(-np.arange(len(env) - i) / SR * (70 if k < 3 else 14))
    return bp(n, 1000, 6000) * env * .5
def snare():
    d = .25; t = tt(d); return (bp(rs.randn(len(t)), 1800, 8000) * .6 + np.sin(2 * np.pi * np.cumsum(220 - 60 * t / d) / SR) * .6) * np.exp(-t * 18)
def hat(open_=False):
    d = .4 if open_ else .05; t = tt(d); x = hp(bp(rs.randn(len(t)), 6000, 15000), 7000)
    return x * np.exp(-t * (9 if open_ else 80)) * np.minimum(1, t / .0008)
def riser(d):
    t = tt(d); x = hp(rs.randn(len(t)), 1500) * (t / d) ** 2.5
    return lp(x, 3000) * .6
def chord_notes(root, q, base=57):
    pcs = [(root + i) % 12 for i in QUAL[q]]; out = []
    for m in range(base, base + 14):
        if m % 12 in pcs: out.append(m)
    return out

# ---------------- arrangement ----------------
def make():
    S = {k: np.zeros(N) for k in ('piano', 'guitar', 'pad', 'b808', 'kick', 'clap', 'hat', 'ohat', 'fx')}
    ARP = [0, 1, 2, 1, 3, 2, 1, 2]                                         # chord-tone order for 8th-note arps
    for bar in range(1, song.NBARS + 1):
        t0 = song.t_of(bar); r, q = song.CHORDS[bar]; cn = chord_notes(r, q, 57); cn4 = cn + [cn[0] + 12]
        # piano: soft chord on the 1, then a gentle 8th-note arpeggio
        for m in chord_notes(r, q, 52)[:3]: put(S['piano'], piano(m, 3.2, .55), t0, .5)
        for k, j in enumerate(ARP):
            put(S['piano'], piano(cn4[j] + 12, 1.8, .45 + .2 * (k % 2 == 0)), t0 + k * B / 2, .55)
        # guitar answers on beats 2.5-4 from bar 2
        if bar >= 2:
            for k, j in enumerate((2, 1, 0)): put(S['guitar'], guitar(cn4[j] + 12, 1.6), t0 + (2.5 + k * .5) * B, .35)
        put(S['pad'], pad([m - 12 for m in cn[:3]], song.BAR + .3), t0, .5)
        if bar == 1:
            put(S['fx'], riser(song.BAR * .5), t0 + song.BAR * .5, .9)         # build into the drop
            continue
        # 808: root on the 1, syncopated hit, slide into the next bar's root
        nxt = song.CHORDS.get(bar + 1, (45, 'min'))[0]; root = r - 12 if r - 12 >= 29 else r
        while root > 40: root -= 12
        nroot = nxt - 12 if nxt - 12 >= 29 else nxt
        while nroot > 40: nroot -= 12
        put(S['b808'], eight08(root, B * 1.7), t0, 1.0)
        put(S['b808'], eight08(root, B * 1.0), t0 + 1.75 * B, .9)
        put(S['b808'], eight08(root + 12 if bar % 2 else root, B * 1.25, nroot, B * .9), t0 + 2.75 * B, .9)
        for b in (0, 1.75, 2.75): put(S['kick'], kick(), t0 + b * B, .9)
        if bar % 2 == 1: put(S['kick'], kick(), t0 + 3.5 * B, .6)
        # clap + snare on the backbeat (half-time feel)
        for b in (1, 3): put(S['clap'], clap(), t0 + b * B, 1.0); put(S['clap'], snare(), t0 + b * B, .5)
        # hats: 16ths at 148 (= 32nds here), with triplet rolls at the end of every 2nd bar
        k = 0; b = 0.0
        while b < 4 - 1e-6:
            roll = bar % 2 == 1 and 3.0 <= b < 3.5
            step = 1 / 6 if roll else .25
            acc = 1.0 if abs(b - round(b)) < 1e-6 else (.55 if abs(b * 2 - round(b * 2)) < 1e-6 else .4)
            put(S['hat'], hat(), t0 + b * B, acc * (.8 if roll else 1)); b += step; k += 1
        for b in (1.5, 3.5): put(S['ohat'], hat(True), t0 + b * B, .35)
    return S

def mixdown(S, vocals=None):
    ir_t = tt(1.8); ir = rs.randn(len(ir_t)) * np.exp(-ir_t * 2.6); ir = lp(ir, 5000); ir[0] = 0; ir /= np.sqrt((ir ** 2).sum())
    rev = lambda x, a: fftconvolve(x, ir)[:N] * a
    keys = S['piano'] * .5 + S['guitar'] * .4
    L = S['piano'] * .55 + S['guitar'] * .55 * .4 + S['pad'] * .35 + rev(keys, .35) + S['b808'] * .55 + S['kick'] * .45 + S['clap'] * .4 + S['hat'] * .45 + S['ohat'] * .25 + S['fx'] * .3 + rev(S['clap'], .15)
    R = S['piano'] * .45 + S['guitar'] * .55 * .7 + S['pad'] * .35 + rev(keys, .35) + S['b808'] * .55 + S['kick'] * .45 + S['clap'] * .4 + S['hat'] * .55 + S['ohat'] * .3 + S['fx'] * .3 + rev(S['clap'], .15)
    mix = np.stack([L, R], 1)
    if vocals is not None: mix = mix + vocals
    mix = np.tanh(mix / np.abs(mix).max() * 1.6) / np.tanh(1.6)          # glue / loudness
    mix *= .93 / np.abs(mix).max(); fo = int(2.0 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
    return mix

if __name__ == '__main__':
    os.chdir(HERE); os.makedirs('build', exist_ok=True); os.makedirs('out', exist_ok=True)
    mix = mixdown(make()); sf.write('build/beat.wav', mix, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/beat.wav', '-b:a', '256k', 'out/beat_preview.mp3'], check=True)
    print('beat', round(song.DUR, 2), 's')
