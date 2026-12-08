"""Beat for 'Through the Rain' (v2): soulful pain-rap / melodic trap.
Sampled instruments (FluidSynth + FluidR3 GM soundfont): clean electric guitar lead, grand piano chords, choir pad,
TR-808 kit hats / claps / rims; plus a synthesized long sliding 808 and punchy kick. Effects with pedalboard.
A minor, 76 BPM (trap double-time feel = 152): hats at 16ths of 152 with rolls, clap on the half-time backbeat.
python3 beat.py   -> build/beat.wav, out/beat_preview.mp3     import beat; beat.render() -> stems"""
import os, sys, subprocess
import numpy as np, soundfile as sf, mido
from pedalboard import Pedalboard, Reverb, Chorus, Delay, LowpassFilter, HighpassFilter, Compressor, Limiter, Distortion, Gain
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
import life_song as song
SR = 48000; BPM = song.BPM; BEAT = song.BEAT; BAR = song.BAR
INTRO = 2; NB = song.NBARS; DUR = song.DUR; N = int(DUR * SR); t_of = song.t_of
rs = np.random.RandomState(5)
BUILD = os.path.join(HERE, 'build'); os.makedirs(BUILD, exist_ok=True)

# ---------------- harmony (4-bar loop) ----------------
#            Am9                     Fmaj7                Dm9                      E7(b9)
VOICINGS = [[45, 57, 60, 64, 67, 71], [41, 57, 60, 64, 69], [38, 53, 57, 60, 64, 65], [40, 56, 59, 62, 65]]
ROOTS = [33, 29, 26, 28]                  # 808 roots: A1 F1 D1 E1
# guitar lead: (beat, midi, beats, velocity) per loop bar - A minor pentatonic with the G# leading tone on the E7
RIFF = [
    [(0, 76, .5, 92), (.75, 74, .25, 70), (1, 72, .75, 84), (2, 69, .5, 80), (2.5, 72, .5, 70), (3, 71, .75, 76)],
    [(0, 72, .75, 88), (1, 69, .5, 74), (1.5, 67, .5, 70), (2, 64, 1.25, 82), (3.5, 67, .25, 60), (3.75, 69, .25, 64)],
    [(0, 65, .5, 80), (.5, 69, .5, 76), (1, 72, .75, 86), (2, 74, .5, 82), (2.5, 72, .25, 70), (2.75, 69, .75, 78)],
    [(0, 71, .75, 86), (1, 68, .5, 80), (1.5, 64, 1.0, 76), (3, 62, .25, 60), (3.25, 64, .25, 64), (3.5, 68, .5, 70)],
]

def write_midi(path, notes, program=0, channel=0, bank=0):
    """notes: list of (start_s, dur_s, midi, vel) -> type-0 MIDI at 76 BPM"""
    mf = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); mf.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(BPM)))
    if bank: tr.append(mido.Message('control_change', control=0, value=bank // 128 if bank >= 128 else bank, channel=channel))
    tr.append(mido.Message('program_change', program=program, channel=channel))
    ev = []
    for s, d, m, v in notes:
        ev.append((s, 1, m, v)); ev.append((s + d, 0, m, 0))
    ev.sort(key=lambda e: (e[0], e[1])); last = 0
    for s, on, m, v in ev:
        tick = int(round(s / BEAT * 480)); dt = max(0, tick - last); last = max(last, tick)
        tr.append(mido.Message('note_on' if on else 'note_off', note=m, velocity=v if on else 0, channel=channel, time=dt))
    mf.save(path)
def fluid(mid, wav, gain=.6):
    subprocess.run(['fluidsynth', '-ni', '-q', '-g', str(gain), '-r', str(SR), '-F', wav, SF2, mid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x, _ = sf.read(wav); x = x if x.ndim == 2 else np.stack([x, x], 1)
    out = np.zeros((N, 2)); n = min(N, len(x)); out[:n] = x[:n]; return out

def hum(t, amt=.008): return t + rs.randn() * amt          # a touch of human timing
def vel(v, amt=8): return int(np.clip(v + rs.randint(-amt, amt + 1), 1, 127))

# ---------------- parts ----------------
def guitar_part():
    notes = []
    for bar in range(1, NB + 1):
        for b, m, d, v in RIFF[(bar - 1) % 4]:
            notes.append((hum(t_of(bar, b), .006), d * BEAT * 1.05, m, vel(v - (10 if bar <= INTRO else 0))))
    return notes
def piano_part():
    notes = []
    for bar in range(1, NB + 1):
        vo = VOICINGS[(bar - 1) % 4]
        for k, m in enumerate(vo[1:]):                    # soft, slightly rolled chord held for the whole bar
            notes.append((t_of(bar) + k * .018, BAR * .98, m, vel(52)))
        notes.append((t_of(bar, 2.5), BEAT * 1.4, vo[-1] + 12, vel(40)))   # little high answer
    return notes
def choir_part():
    notes = []
    for bar in range(INTRO + 1, NB + 1):
        vo = VOICINGS[(bar - 1) % 4]
        for m in vo[2:5]: notes.append((t_of(bar), BAR, m, vel(44, 4)))
    return notes
def drum_part():
    """TR-808 kit (GM drum map): 39 clap, 38 snare, 42 closed hat, 46 open hat, 37 rim"""
    notes = []
    for bar in range(INTRO + 1, NB + 1):
        for b in (1, 3):
            notes.append((t_of(bar, b), .2, 39, vel(118, 4))); notes.append((t_of(bar, b), .2, 38, vel(80)))
        b = 0.0; k = 0
        roll = bar % 2 == 0
        while b < 4 - 1e-6:
            if roll and 3.0 <= b < 3.5: step = 1 / 12              # triplet roll
            elif roll and 3.5 <= b < 4: step = 1 / 16               # 32nd-of-152 stutter
            elif (bar % 4 == 1) and 1.5 <= b < 2: step = 1 / 12
            else: step = 1 / 8                                      # 16ths at 152
            acc = 100 if abs(b * 2 - round(b * 2)) < 1e-6 else 72
            notes.append((hum(t_of(bar, b), .003), .05, 42, vel(acc, 10))); b += step; k += 1
        notes.append((t_of(bar, 2.75), .3, 46, vel(70)))
        if bar % 2 == 1: notes.append((t_of(bar, 3.75), .1, 37, vel(90)))
    # stop before the drop: last beat of the intro is a single clap fill
    notes.append((t_of(INTRO, 3.5), .2, 39, 110))
    return notes

def kick():
    t = np.arange(int(.32 * SR)) / SR
    x = np.sin(2 * np.pi * np.cumsum(50 + 170 * np.exp(-t * 45)) / SR) * np.exp(-t * 11)
    x += np.random.RandomState(1).randn(len(t)) * np.exp(-t * 400) * .25
    return np.tanh(1.8 * x)
def eight08(m, d, to=None):
    """long sustained 808: sine + 2nd harmonic, saturated, optional slide to `to` over the last 30 %"""
    t = np.arange(int(d * SR)) / SR; mm = np.full(len(t), float(m))
    if to is not None:
        g = np.clip((t - d * .62) / (d * .25), 0, 1); mm = m + (to - m) * g * g * (3 - 2 * g)
    f = 440 * 2 ** ((mm - 69) / 12); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + .18 * np.sin(2 * ph)
    env = np.minimum(1, t / .005) * np.exp(-t * .25) * np.minimum(1, (d - t) / .05)
    return np.tanh(2.6 * x * env) / np.tanh(2.6)
def put(buf, sig, t, g=1.0):
    i = int(round(t * SR)); n = min(len(sig), len(buf) - i)
    if n > 0: buf[i:i + n] += sig[:n] * g
# kick / 808 rhythm per bar (beats), the 808 holds until the next hit; slides into the next chord on even bars
K808 = [[0, 1.75, 2.5], [0, .75, 2.25, 3.5], [0, 1.75, 2.5], [0, .75, 1.5, 2.25, 3.25]]
def low_end():
    k = np.zeros(N); b8 = np.zeros(N)
    for bar in range(INTRO + 1, NB + 1):
        li = (bar - 1) % 4; root = ROOTS[li]; nxt = ROOTS[bar % 4]; pat = K808[li]
        for j, b in enumerate(pat):
            put(k, kick(), t_of(bar, b), .95)
            end = pat[j + 1] if j + 1 < len(pat) else 4.0; d = (end - b) * BEAT
            last = j + 1 == len(pat)
            m = root + (12 if (li == 3 and j == len(pat) - 2) else 0)               # octave jump on the turnaround
            put(b8, eight08(m, d + .02, (nxt if last and bar % 2 == 0 else None)), t_of(bar, b), .9)
    return k, b8


# ---------------- sampler (tonejs-instruments, CC-BY 3.0) ----------------
PC = {'C': 0, 'Cs': 1, 'D': 2, 'Ds': 3, 'E': 4, 'F': 5, 'Fs': 6, 'G': 7, 'Gs': 8, 'A': 9, 'As': 10, 'B': 11}
_SETS = {}
def sample_set(inst):
    if inst not in _SETS:
        d = os.path.join(BUILD, 'samples', inst); out = {}
        for fn in os.listdir(d):
            n = fn[:-4]; name, octv = n[:-1], int(n[-1]); x, _ = sf.read(os.path.join(d, fn)); out[12 * (octv + 1) + PC[name]] = x
        _SETS[inst] = out
    return _SETS[inst]
def play(inst, m, d, vel=1.0, rel=.25):
    S = sample_set(inst); src = min(S, key=lambda k: abs(k - m)); x = S[src]; r = 2 ** ((m - src) / 12)
    n = int((d + rel) * SR); idx = np.arange(n) * r; idx = idx[idx < len(x) - 1]
    y = np.interp(idx, np.arange(len(x)), x)
    fade = np.ones(len(y)); k0 = int(d * SR)
    if k0 < len(y): fade[k0:] = np.linspace(1, 0, len(y) - k0) ** 2
    return y * fade * vel
def sampled(inst, notes):
    out = np.zeros(N)
    for s0, d, m, v in notes: put(out, play(inst, m, d, v / 127), s0)
    return np.stack([out, out], 1)
def nylon_part():
    """finger-picked 8th-note arpeggios (Rod Wave style guitar bed)"""
    notes = []; PAT = [0, 2, 1, 3, 2, 1, 3, 2]
    for bar in range(1, NB + 1):
        vo = VOICINGS[(bar - 1) % 4]; up = [vo[0] + 12] + vo[2:]
        for k, j in enumerate(PAT):
            notes.append((hum(t_of(bar, k * .5), .005), BEAT * .9, up[j % len(up)], vel(78 if k % 2 == 0 else 62)))
    return notes

# ---------------- soul "sample": sung ooh chords, aged like an old record ----------------
OOH = [(64, 67, 72), (64, 69, 72), (65, 69, 74), (64, 68, 71)]
def soul_chop():
    import importlib
    sys.modules['song'] = song; sys.path.insert(1, os.path.join(HERE, '..', 'bubbles-short', 'src'))
    cwd = os.getcwd(); os.chdir(HERE)
    try:
        import vocals; importlib.reload(vocals)
        x0, _ = vocals.tts_wav("Ooh.", 'en-US-AriaNeural', '-10%'); D = vocals.analyse(x0)[1].shape[1]
        tot = np.zeros(int(song.DUR * SR))
        for vi in range(3):
            tr = vocals.Track(D)
            for bar in range(1, NB + 1):
                m = OOH[(bar - 1) % 4][vi]
                vocals.sing_line("Ooh.", f"Ooh:{m}/3.5", bar, 'en-US-AriaNeural', tr, [], 'chop', rate='-10%', detune=(vi - 1) * .04, time_jit=.01 * vi)
            y = tr.render(); y = y / (np.abs(y).max() + 1e-9); tot[:len(y)] += y * (1.0 if vi == 2 else .7)
    finally:
        os.chdir(cwd)
    out = np.zeros(N); out[:min(N, len(tot))] = tot[:N]
    # chop: stutter the first half-beat of every 2nd bar into its last beat
    for bar in range(2, NB + 1, 2):
        a = int(t_of(bar) * SR); L = int(BEAT * .5 * SR); sl = out[a:a + L].copy() * np.linspace(1, .6, L)
        for k, b in enumerate((3.0, 3.5)):
            i = int(t_of(bar, b) * SR); out[i:i + L] = sl * (.9 - .2 * k)
    return np.stack([out, out], 1)
def vinyl(n, amt=1.0):
    r = np.random.RandomState(9); x = np.zeros(n)
    pops = r.rand(n) < 12 / SR; x[pops] = r.randn(pops.sum()) * .6
    hiss = r.randn(n) * .02
    from scipy.signal import lfilter
    x = lfilter([1, -1], [1, -.995], x) + lfilter([.05], [1, -.95], hiss)
    return np.stack([x, np.roll(x, 37)], 1) * amt
def wow(x, depth=.0012, rate=.55):
    """tape wow: slow pitch wobble via a modulated read position"""
    n = len(x); t = np.arange(n) / SR; pos = np.arange(n) - depth * SR * np.sin(2 * np.pi * rate * t)
    return np.stack([np.interp(pos, np.arange(n), x[:, c]) for c in range(x.shape[1])], 1)

# ---------------- render ----------------
def render():
    P = lambda n: os.path.join(BUILD, n)
    write_midi(P('drm.mid'), drum_part(), program=25, channel=9)
    S = {'gtr': sampled('guitar-electric', guitar_part()), 'nyl': sampled('guitar-nylon', nylon_part()),
         'pno': sampled('piano', piano_part()), 'chop': soul_chop(), 'drm': fluid(P('drm.mid'), P('drm.wav'), .7)}
    k, b8 = low_end(); S['kick'] = np.stack([k, k], 1); S['808'] = np.stack([b8, b8], 1)
    fx = lambda board, x: board(x.T.astype(np.float32), SR).T[:N]
    S['gtr'] = fx(Pedalboard([HighpassFilter(200), Chorus(rate_hz=.9, depth=.3, mix=.4), Delay(delay_seconds=BEAT * .75, feedback=.3, mix=.25),
                              Reverb(room_size=.9, damping=.45, wet_level=.38, dry_level=.75, width=1.0)]), S['gtr'])
    S['nyl'] = wow(fx(Pedalboard([HighpassFilter(150), LowpassFilter(5500), Reverb(room_size=.7, wet_level=.25, dry_level=.85, width=.8)]), S['nyl']))
    S['pno'] = wow(fx(Pedalboard([HighpassFilter(120), LowpassFilter(2600), Reverb(room_size=.9, wet_level=.4, dry_level=.7)]), S['pno']))
    S['chop'] = wow(fx(Pedalboard([HighpassFilter(320), LowpassFilter(4200), Distortion(drive_db=8), Gain(-8), Reverb(room_size=.85, wet_level=.35, dry_level=.8)]), S['chop']), .002, .4)
    S['drm'] = fx(Pedalboard([Compressor(threshold_db=-14, ratio=3, attack_ms=3, release_ms=80), Reverb(room_size=.3, wet_level=.08, dry_level=1.0)]), S['drm'])
    S['808'] = fx(Pedalboard([Distortion(drive_db=6), LowpassFilter(1800), Gain(-4)]), S['808'])
    S['vinyl'] = vinyl(N)
    # intro: everything through a muffled 'old record' filter, opens up on the drop
    cut = int(t_of(INTRO + 1) * SR)
    for key in ('gtr', 'nyl', 'pno', 'chop'):
        muff = fx(Pedalboard([LowpassFilter(1100), HighpassFilter(250)]), S[key]); S[key][:cut] = muff[:cut] * .8
    return S

def mixdown(S, vocals=None):
    # duck the music a little under each kick so the low end stays clean
    k = np.abs(S['kick'][:, 0]); env = np.convolve(k, np.ones(int(.08 * SR)) / int(.08 * SR), 'same'); duck = 1 - .25 * np.clip(env / (env.max() + 1e-9) * 3, 0, 1)
    def lvl(x, db):                         # scale a stem so its level while playing sits at `db` dBFS
        a = np.abs(x).max(1); act = a > 1e-3 * (a.max() + 1e-9); r = np.sqrt((x[act] ** 2).mean()) if act.any() else 1
        return x * (10 ** (db / 20) / (r + 1e-9))
    mix = (lvl(S['gtr'], -20) + lvl(S['nyl'], -22) + lvl(S['pno'], -27) + lvl(S['chop'], -21) + lvl(S['drm'], -21) + lvl(S['kick'], -21) + lvl(S['808'], -18) * duck[:, None] + lvl(S['vinyl'], -40))
    if vocals is not None: mix = mix + vocals
    board = Pedalboard([Compressor(threshold_db=-12, ratio=2.5, attack_ms=10, release_ms=120), Gain(4), Limiter(threshold_db=-1.0)])
    mix = board(mix.T.astype(np.float32), SR).T
    fo = int(2.5 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
    return mix

if __name__ == '__main__':
    os.chdir(HERE); os.makedirs('out', exist_ok=True)
    S = render(); mix = mixdown(S); sf.write('build/beat.wav', mix, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/beat.wav', '-b:a', '256k', 'out/beat_preview.mp3'], check=True)
    for kk, x in S.items(): print(kk, 'peak', round(float(np.abs(x).max()), 3), 'rms dB', round(float(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)), 1))
    print('beat', round(DUR, 2), 's')
