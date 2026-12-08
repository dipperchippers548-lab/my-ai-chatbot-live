"""Backing band (FluidSynth GM: marimba, xylophone, glockenspiel, pizzicato, nylon guitar, bass, kit), synthesized SFX,
the final stereo mix and the animation timeline.
python3 band.py [SONG_MODULE]   (run sing.py first)
-> build/mix.wav, build/stems/{vocals,music,sfx}.wav, build/timeline.json (bars, sections, lines, words, events, mouth curves @ 24 fps)"""
import os, sys, json, subprocess, importlib
import numpy as np, soundfile as sf, mido
from scipy.signal import butter, lfilter, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); os.chdir(HERE)
song = importlib.import_module(sys.argv[1] if len(sys.argv) > 1 else 'yespapa')
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'; SR = 48000; N = int(song.DUR * SR); FPS = 24; B = song.BEAT
rs = np.random.RandomState(5)
tt = lambda d: np.arange(int(d * SR)) / SR
def lp(x, f, o=2): b, a = butter(o, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def put(buf, sig, t, g=1.0):
    i = int(round(t * SR))
    if i < 0: sig = sig[-i:]; i = 0
    n = min(len(sig), len(buf) - i)
    if n > 0: buf[i:i + n] += sig[:n] * g
def sweep(f0, f1, d): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)

QUAL = {'maj': (0, 4, 7), 'min': (0, 3, 7), 'dom7': (0, 4, 7, 10)}
def chord_at(bar, beat):
    name, key, _ = song.section(bar); cur = song.CHORDS[bar][0]
    for c in song.CHORDS[bar]:
        if c[0] <= beat + 1e-6: cur = c
    off, q = song.DEG[cur[1]]
    if cur[1] == 'V7of': key = 0                          # the pivot chord is spelled in the old key
    return 48 + song.KEY + key + off, q
def voicing(root, q, lo=60):
    pcs = [(root + i) % 12 for i in QUAL[q]]; return [m for m in range(lo, lo + 12) if m % 12 in pcs]

# ---------------- band (MIDI -> FluidSynth) ----------------
GLK, MAR, XYL, PIZ, GTR, BAS, BSN = 9, 12, 13, 45, 24, 32, 70
P = {}; D = []
def note(prog, t, m, d, v=90): P.setdefault(prog, []).append((t, d, int(m), int(np.clip(v, 1, 127))))
def drum(t, m, v): D.append((t, m, int(np.clip(v, 1, 127))))

for bar in range(1, song.NBARS + 1):
    name, key, i = song.section(bar); t0 = song.t_of(bar)
    verse, brk = name.startswith('v'), name.startswith('break')
    if name == 'intro':                                   # sneaky tiptoe: staccato pizzicato + bassoon, woodblocks
        r, q = chord_at(bar, 0); tones = voicing(r, q, 55)
        pat = [tones[0], None, tones[1], None, tones[2], None, tones[1], None] if bar < 4 else [m + song.KEY if m else None for m in (71, None, 67, None, 65, None)]
        for k, m in enumerate(pat):
            if m: note(PIZ, t0 + k * B / 2, m, .12, 105); note(GLK, t0 + k * B / 2, m + 12, .1, 45)
        for k in range(4 if bar < 4 else 3): note(BSN, t0 + k * B, r - 12 + (7 if k % 2 else 0), .18, 95)
        for k in range(8 if bar < 4 else 6): drum(t0 + k * B / 2, 77 if k % 2 else 76, 55 if k % 2 else 70)
        continue
    if name == 'outro' and i >= 2:                        # final hit + ring out
        if i == 2:
            r, q = chord_at(bar, 0)
            for m in voicing(r, q, 60) + [r + 24]: note(MAR, t0, m, 2.5, 100); note(GTR, t0, m, 3.0, 85); note(PIZ, t0, m, 1.0, 95)
            note(BAS, t0, r - 12, 3.0, 105); drum(t0, 49, 100); drum(t0, 36, 110)
        continue
    big = brk or name in ('v4', 'outro')
    for b in range(4):                                    # bass: root on 1, fifth on 3, bouncy eighth pickups
        r, q = chord_at(bar, b)
        if b % 2 == 0:
            note(BAS, t0 + b * B, r - 12 + (7 if b == 2 and len(song.CHORDS[bar]) == 1 else 0), B * .9, 95)
            note(PIZ, t0 + b * B, r, .2, 60)
        elif big: note(BAS, t0 + (b + .5) * B, r - 12 + 12, B * .4, 70)
    for b in range(4):                                    # marimba off-beat comping
        r, q = chord_at(bar, b + .5)
        for m in voicing(r, q, 60): note(MAR, t0 + (b + .5) * B, m, .25, 60 if verse else 72)
    if big:                                               # nylon guitar strum (down on beats, up on the "and")
        for b in range(4):
            for h, v in ((0, 70), (.5, 50)):
                r, q = chord_at(bar, b + h); vs = voicing(r, q, 55) + voicing(r, q, 67)[:2]
                for k, m in enumerate(vs if h == 0 else vs[::-1]): note(GTR, t0 + (b + h) * B + k * .012, m, .35, v)
    # kit
    for b in range(4):
        drum(t0 + b * B, 36 if b % 2 == 0 else 39, (95 if b % 2 == 0 else 70) + (10 if big else 0))
        for h in (0, .5): drum(t0 + (b + h) * B, 42, 45 if h else 60)
        if big: drum(t0 + (b + .5) * B, 54, 50)
    if i == 0 and (brk or name in ('v4', 'outro', 'v1')): drum(t0, 49, 90)
    if (brk and i == 3) or bar in (40, 4):                # fills into the next verse
        for k in range(4): drum(t0 + (2 + k * .5) * B, 38, 60 + 10 * k)

# melody doubling: glockenspiel an octave up under the singing, xylophone takes the tune in the breaks
for bar, who, text, spec, key in song.SUNG:
    for w in song.parse_notes(spec):
        for s, m, bo, d in w['syl']: note(GLK, song.t_of(bar, bo), m + key + song.KEY + 12, min(d * B, .5), 34 if song.section(bar)[0] != 'v4' else 46)
TUNE = [s for s in song.SUNG if 5 <= s[0] <= 8]          # first four lines of the verse melody
for a, b_, name, key in song.SECTIONS:
    if name.startswith('break') or name == 'outro':
        for k, (bar, who, text, spec, _) in enumerate(TUNE[:4 if name != 'outro' else 2]):
            for w in song.parse_notes(spec):
                for s, m, bo, d in w['syl']: note(XYL, song.t_of(a + k, bo), m + key + song.KEY + 12, min(d * B, .4), 95)
# pickup glock run into each verse
for bar in (5, 17, 29, 41):
    key = song.section(bar)[1]
    for k, m in enumerate((67, 69, 71)): note(GLK, song.t_of(bar - 1, 3.25 + k * .25), m + key + song.KEY + 12, .2, 70 if bar > 5 else 0)

def write_midi(path):
    mf = mido.MidiFile(type=1, ticks_per_beat=960)
    def track(events, ch, pg):
        tr = mido.MidiTrack(); mf.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(song.BPM)))
        tr.append(mido.Message('program_change', program=pg, channel=ch)); ev = []
        for s, d, m, v in events: ev += [(s, 1, m, v), (s + d, 0, m, 0)]
        ev.sort(key=lambda e: (e[0], e[1])); last = 0
        for s, on, m, v in ev:
            tk = int(round(s / B * 960)); tr.append(mido.Message('note_on' if on else 'note_off', note=m, velocity=v, channel=ch, time=max(0, tk - last))); last = max(last, tk)
    for ch, (pg, ev) in enumerate(P.items()): track(ev, ch if ch < 9 else ch + 1, pg)
    track([(s, .15, m, v) for s, m, v in D], 9, 0); mf.save(path)

# ---------------- sound effects ----------------
def glock(m, d=1.3):
    t = tt(d); f = 440 * 2 ** ((m - 69) / 12)
    return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9)) * np.exp(-t * 3.2) * np.minimum(1, t / .001)
def sparkle():
    o = np.zeros(int(1.4 * SR))
    for k, m in enumerate([84, 88, 91, 96, 100]): put(o, glock(m, 1.0), k * .055, .5)
    return o
def chime():
    o = np.zeros(int(2.4 * SR))
    for k, m in enumerate([84, 88, 91, 96]): put(o, glock(m, 2.2), k * .03, .55)
    return o
def tiptoe():                                    # four soft tiptoe taps across the bar, on the off-beats
    o = np.zeros(int(song.BAR * SR))
    for k in range(4): d = .06; t = tt(d); put(o, bp(rs.randn(len(t)), 2000, 6000) * np.exp(-t * 90) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 70) * .4, (k + .5) * B, .6)
    return o
def click():                                     # lamp switch
    o = np.zeros(int(.12 * SR))
    for dl, f in ((0, 3500), (.035, 2500)): d = .03; t = tt(d); put(o, bp(rs.randn(len(t)), f * .6, f * 1.4) * np.exp(-t * 200), dl)
    return o
def freeze(): d = .35; t = tt(d); return sweep(1400, 300, d) * np.exp(-t * 5) * .6 + np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 18) * .3
def rattle():                                    # sugar jar shaking behind her back
    o = np.zeros(int(.5 * SR))
    for k in range(9): d = .04; t = tt(d); put(o, bp(rs.randn(len(t)), 3000, 9000) * np.exp(-t * 120), k * .05 + rs.rand() * .015, .5 + .5 * rs.rand())
    return o
def crunch():
    o = np.zeros(int(.5 * SR))
    for k in range(5): d = .07; t = tt(d); put(o, bp(rs.randn(len(t)), 800, 4000) * np.exp(-t * 50), k * .085 + rs.rand() * .02, .6 + .4 * rs.rand())
    return o
def gulp(): d = .25; t = tt(d); return sweep(500, 140, d) * np.sin(np.pi * t / d) ** 2 * .8
def munch():
    o = np.zeros(int(.6 * SR))
    for k in range(3): d = .1; t = tt(d); put(o, bp(rs.randn(len(t)), 500, 2500) * np.exp(-t * 35) + sweep(300, 180, d) * np.exp(-t * 30) * .4, k * .17, .7)
    return o
def whoosh(): d = .45; return bp(rs.randn(int(d * SR)), 500, 3000) * np.sin(np.pi * tt(d) / d) ** 2 * .6
SFX = dict(tiptoe=(tiptoe, .35), click=(click, .8), freeze=(freeze, .35), rattle=(rattle, .4), sparkle=(sparkle, .35), crunch=(crunch, .45),
           gulp=(gulp, .5), munch=(munch, .45), whoosh=(whoosh, .3), chime=(chime, .45))

def reverb_ir(d=1.6, decay=3.2, seed=4):
    r = np.random.RandomState(seed); t = tt(d); ir = r.randn(len(t)) * np.exp(-t * decay); ir = lp(ir, 6000); ir[0] = 0; return ir / np.sqrt((ir ** 2).sum())
def comp(x, thr=.25, ratio=3.0):
    a = np.abs(x); e = lfilter([1 - np.exp(-1 / (.01 * SR))], [1, -np.exp(-1 / (.01 * SR))], a)
    g = np.where(e > thr, (thr + (e - thr) / ratio) / (e + 1e-9), 1.0); return x * g

def lufs(x):
    """integrated loudness, ITU-R BS.1770-4 (K-weighting at 48 kHz, 400 ms blocks, absolute + relative gates)"""
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    y = lfilter([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621], y, axis=0)
    blk, hop = int(.4 * SR), int(.1 * SR); ms = np.array([(y[i:i + blk] ** 2).mean(0).sum() for i in range(0, len(y) - blk, hop)])
    lk = -0.691 + 10 * np.log10(ms + 1e-12); ms = ms[lk > -70]
    rel = -0.691 + 10 * np.log10(ms.mean()) - 10; ms = ms[-0.691 + 10 * np.log10(ms) > rel]
    return -0.691 + 10 * np.log10(ms.mean())

if __name__ == '__main__':
    os.makedirs('build/stems', exist_ok=True)
    write_midi('build/band.mid')
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', '.6', '-r', str(SR), '-F', 'build/band.wav', SF2, 'build/band.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    mus, _ = sf.read('build/band.wav'); mus = mus if mus.ndim == 2 else np.stack([mus, mus], 1)
    music = np.zeros((N, 2)); n = min(N, len(mus)); music[:n] = mus[:n]
    gate = np.ones(N); t = np.arange(N) / SR                       # band stops
    for b0, bt0, b1, bt1 in song.STOPS:
        a, b = song.t_of(b0, bt0), song.t_of(b1, bt1); gate *= 1 - np.clip((t - a) / .03, 0, 1) * np.clip((b - t) / .03, 0, 1)
    music *= gate[:, None]; music /= np.abs(music).max() + 1e-9
    sfx = np.zeros(N)
    for bar, beat, kind in song.EVENTS: fn, g = SFX[kind]; put(sfx, fn(), song.t_of(bar, beat), g)
    ld = lambda f: np.pad(sf.read(f)[0], (0, N))[:N]
    def vchain(x): x = hp(x, 120); x = x + .35 * hp(x, 3000); return comp(x, .2, 3)
    stems = {s: vchain(ld(f'build/voc_{s}.wav')) for s in song.SINGERS}
    PAN = {'cherry': 0.0, 'papa': -.18, 'mommy': .18}; LVL = {'cherry': 1.0, 'papa': .95, 'mommy': .9}
    ir = reverb_ir(); rev = lambda x, a: fftconvolve(x, ir)[:N] * a
    vL = sum(stems[s] * LVL[s] * (1 - PAN[s]) for s in stems); vR = sum(stems[s] * LVL[s] * (1 + PAN[s]) for s in stems)
    vrev = rev((vL + vR) / 2, .12)
    MG = 1.25
    mL, mR = music[:, 0] * MG + rev(music[:, 0], .08) * MG, music[:, 1] * MG + rev(music[:, 1], .08) * MG
    sL = sR = sfx + rev(sfx, .1)
    L = vL + vrev + mL + sL; R = vR + vrev + mR + sR
    mix = np.stack([L, R], 1); SC = 1 / np.abs(mix).max(); mix *= SC
    # master: gentle bus compression + soft limiter, then loudness to -14 LUFS (YouTube's level)
    mix = np.stack([comp(mix[:, 0], .35, 2.0), comp(mix[:, 1], .35, 2.0)], 1)
    g = 10 ** ((-14 - lufs(mix)) / 20)
    lim = lambda x: np.tanh(x / .95) * .95
    for _ in range(3):                                            # re-aim after the limiter eats a little level
        y = lim(mix * g); g *= 10 ** ((-14 - lufs(y)) / 20)
    mix = lim(mix * g); SC *= g
    fo = int(1.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
    sf.write('build/mix.wav', mix, SR)
    for k, v in (('vocals', np.stack([vL + vrev, vR + vrev], 1)), ('music', np.stack([mL, mR], 1)), ('sfx', np.stack([sL, sR], 1))):
        sf.write(f'build/stems/{k}.wav', v * SC, SR)
    # ---- lip-sync mouth curves (0..1 per video frame) per singer, from their own dry stem
    def mouth(x):
        h = SR // FPS; n = int(song.DUR * FPS) + 1; xp = np.pad(np.abs(hp(x, 200)), (0, n * h))[:n * h].reshape(n, h)
        r = np.sqrt((xp ** 2).mean(1)); ok = r > 1e-4
        r = r / (np.percentile(r[ok], 95) + 1e-9) if ok.any() else r
        out = np.zeros(n); v = 0
        for i in range(n): v = max(r[i], v * .55); out[i] = v
        return np.clip(out, 0, 1).round(3).tolist()
    words = json.load(open('build/words.json'))
    tl = {'fps': FPS, 'dur': song.DUR, 'bpm': song.BPM, 'beat': B, 'pre': song.PRE, 'nbars': song.NBARS,
          'bars': [round(song.t_of(b), 4) for b in range(1, song.NBARS + 2)],
          'sections': [{'name': n, 'bar0': a, 'bar1': b, 'key': k, 't0': round(song.t_of(a), 4), 't1': round(song.t_of(b + 1), 4)} for a, b, n, k in song.SECTIONS],
          'lines': [{'bar': b, 'who': w, 'text': tx, 't0': round(song.t_of(b), 4), 't1': round(song.t_of(b + 1), 4),
                     'notes': [[s, m + k + song.KEY, round(song.t_of(b, o), 4), round(d * B, 4)] for wd in song.parse_notes(sp) for s, m, o, d in wd['syl']]}
                    for b, w, tx, sp, k in song.SUNG],
          'spoken': [{'bar': b, 'beat': bt, 'who': w, 'text': tx, 't': round(song.t_of(b, bt), 4)} for b, bt, w, tx, *_ in song.SPOKEN],
          'events': [{'bar': b, 'beat': bt, 'kind': k, 't': round(song.t_of(b, bt), 4)} for b, bt, k in song.EVENTS],
          'words': words, 'mouth': {s: mouth(ld(f'build/voc_{s}.wav')) for s in song.SINGERS}}
    json.dump(tl, open('build/timeline.json', 'w'))
    print('mix', mix.shape, 'dur', round(song.DUR, 2), 'LUFS', round(lufs(mix), 1), 'peak', round(float(np.abs(mix).max()), 3))
