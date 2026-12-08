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
SR = 48000; BPM = 76; BEAT = 60 / BPM; BAR = 4 * BEAT
INTRO = 2; NB = 10; PRE = 0.0; TAIL = 3.0; DUR = PRE + NB * BAR + TAIL; N = int(DUR * SR)
def t_of(bar, beat=0.0): return PRE + ((bar - 1) * 4 + beat) * BEAT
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

# ---------------- render ----------------
def render():
    P = lambda n: os.path.join(BUILD, n)
    write_midi(P('gtr.mid'), guitar_part(), program=27); write_midi(P('pno.mid'), piano_part(), program=0)
    write_midi(P('choir.mid'), choir_part(), program=52); write_midi(P('drm.mid'), drum_part(), program=25, channel=9)
    S = {'gtr': fluid(P('gtr.mid'), P('gtr.wav'), .7), 'pno': fluid(P('pno.mid'), P('pno.wav'), .6),
         'choir': fluid(P('choir.mid'), P('choir.wav'), .45), 'drm': fluid(P('drm.mid'), P('drm.wav'), .7)}
    k, b8 = low_end(); S['kick'] = np.stack([k, k], 1); S['808'] = np.stack([b8, b8], 1)
    fx = lambda board, x: board(x.T.astype(np.float32), SR).T[:N]
    S['gtr'] = fx(Pedalboard([HighpassFilter(180), Chorus(rate_hz=.8, depth=.25, mix=.35), Delay(delay_seconds=BEAT * .75, feedback=.28, mix=.22),
                              Reverb(room_size=.85, damping=.5, wet_level=.32, dry_level=.8, width=1.0)]), S['gtr'])
    S['pno'] = fx(Pedalboard([HighpassFilter(120), LowpassFilter(3200), Reverb(room_size=.9, wet_level=.38, dry_level=.75)]), S['pno'])
    S['choir'] = fx(Pedalboard([HighpassFilter(250), LowpassFilter(5000), Reverb(room_size=.95, wet_level=.5, dry_level=.5)]), S['choir'])
    S['drm'] = fx(Pedalboard([Compressor(threshold_db=-14, ratio=3, attack_ms=3, release_ms=80), Reverb(room_size=.3, wet_level=.08, dry_level=1.0)]), S['drm'])
    S['808'] = fx(Pedalboard([Distortion(drive_db=6), LowpassFilter(1800), Gain(-4)]), S['808'])
    # intro: muffled (like it's coming through a wall), opens up on the drop
    cut = int(t_of(INTRO + 1) * SR)
    for key in ('gtr', 'pno'):
        muff = fx(Pedalboard([LowpassFilter(900)]), S[key]); S[key][:cut] = muff[:cut] * 1.3
    return S

def mixdown(S, vocals=None):
    # duck the music a little under each kick so the low end stays clean
    k = np.abs(S['kick'][:, 0]); env = np.convolve(k, np.ones(int(.08 * SR)) / int(.08 * SR), 'same'); duck = 1 - .25 * np.clip(env / (env.max() + 1e-9) * 3, 0, 1)
    def lvl(x, db):                         # scale a stem so its level while playing sits at `db` dBFS
        a = np.abs(x).max(1); act = a > 1e-3 * (a.max() + 1e-9); r = np.sqrt((x[act] ** 2).mean()) if act.any() else 1
        return x * (10 ** (db / 20) / (r + 1e-9))
    mix = (lvl(S['gtr'], -19) + lvl(S['pno'], -24) + lvl(S['choir'], -29) + lvl(S['drm'], -21) + lvl(S['kick'], -21) + lvl(S['808'], -18) * duck[:, None])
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
