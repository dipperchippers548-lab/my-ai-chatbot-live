"""Make the CherryBop intro jingle: sung family vocals (TTS -> WORLD singing, from bubbles-short), a ukulele/glock/kit band,
SFX, the stereo mix and a per-frame lip-sync timeline.   Run from nursery/intro:  python3 jingle.py
-> build/mix.wav, build/timeline.json"""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
sys.path.insert(0, HERE); sys.path.insert(1, os.path.join(HERE, '..', '..', 'bubbles-short', 'src'))
import intro_song as song
sys.modules['song'] = song                      # vocals.py / audio.py time everything from `song`
import vocals, audio
from audio import put, pluck_c, pluck, glock, bass, kick, clap, shaker, snare, tamb, uke_voicing, chord_at, SFX, reverb_ir, hp, comp
from scipy.signal import fftconvolve
SR = 48000; N = int(song.DUR * SR); FPS = song.FPS; B = song.BEAT
os.makedirs('build', exist_ok=True)

# ---------- vocals ----------
x0, _ = vocals.tts_wav("Cherry.", 'en-US-AnaNeural'); D = vocals.analyse(x0)[1].shape[1]
tracks = {k: vocals.Track(D) for k in song.VOICES}; words = []
for bar, who, text, spec in song.SUNG:
    for k in who:
        v, rate, det = song.VOICES[k]
        vocals.sing_line(text, spec, bar, v, tracks[k], words, k, rate=rate, detune=det, time_jit=.012 * (k != 'cherry'))
stems = {k: t.render() for k, t in tracks.items()}
spoken = {k: np.zeros(N) for k in ('cherry', 'bip', 'bop')}
for bar, beat, who, text, voice, rate, pitch in song.SPOKEN:
    vocals.speak_line(bar, beat, who, text, voice, rate, pitch, spoken[who], words)
pk = lambda y: y / (np.abs(y).max() + 1e-9)
voc = {'cherry': pk(stems['cherry']) * .9 + pk(spoken['cherry']) * .75, 'mom': pk(stems['mom']) * .7, 'dad': pk(stems['dad']) * .7,
       'bip': pk(spoken['bip']) * .7, 'bop': pk(spoken['bop']) * .7}
for k in voc: voc[k] = np.pad(voc[k], (0, N))[:N]

# ---------- band ----------
st = {k: np.zeros(N) for k in ('uke', 'glock', 'bass', 'kick', 'clap', 'shaker', 'snare', 'tamb')}
PAT = [(0, 1, 1.0), (1, 1, .8), (1.5, -1, .55), (2.5, -1, .6), (3, 1, .8), (3.5, -1, .55)]
for bar in range(1, song.NBARS + 1):
    t0 = song.t_of(bar)
    pat = PAT if bar < 5 else [(0, 1, 1.0), (1, 1, .9), (3, 1, 1.0)]
    for b, dirn, g in pat:
        if bar == 1 and b < 2: continue                                   # bar 1 opens on the glockenspiel alone
        r, q = chord_at(bar, b); notes = uke_voicing(r, q)[::dirn]
        for k, m in enumerate(notes): put(st['uke'], pluck_c(m, .55 if dirn > 0 else .4), t0 + b * B + k * .011, g * (1 if dirn > 0 else .8))
    if bar >= 2:
        for b in ((0, 2) if bar < 5 else (0, 1, 3)):
            r, q = chord_at(bar, b); put(st['bass'], bass(r, B * 1.8), t0 + b * B)
        for b in ((0, 2) if bar < 5 else (0, 1, 3)): put(st['kick'], kick(), t0 + b * B)
        if bar < 5:
            for b in (1, 3): put(st['clap'], clap(), t0 + b * B, .9 if bar >= 4 else .65)
        for k in range(8 if bar < 5 else 6): put(st['shaker'], shaker(), t0 + k * B / 2, .9 if k % 2 else .45)
        if bar == 4:
            for k in range(4): put(st['tamb'], tamb(), t0 + (k + .5) * B, .5)
    if bar == 1:
        for k in range(4): put(st['shaker'], shaker(), t0 + (2 + k * .5) * B, .6)
    if bar == 3:
        for k in range(6): put(st['snare'], snare(), t0 + (3 + k / 6) * B, .3 + .07 * k)
for k, m in enumerate([72, 76, 79, 84, 79, 76, 79, 84]): put(st['glock'], glock(m), song.t_of(1) + k * B / 2, .55)
for bar, who, text, spec in song.SUNG:                                   # glock doubles the tune, loud on the hook
    for w in song.parse_notes(spec):
        for s, m, b, d in w['syl']: put(st['glock'], glock(m + 12, 1.0), song.t_of(bar, b), .55 if bar >= 4 else .22)
for k, m in enumerate([72, 76, 79, 84, 88]): put(st['glock'], glock(m, 2.2), song.t_of(5, 3) + k * .07, .6)
put(st['uke'], sum(pluck(m, 2.4, .5) for m in uke_voicing(48, 'maj')), song.t_of(5, 3), .8)

# ---------- sfx + mix ----------
sfx = np.zeros(N)
GAIN = {'pop': .5, 'popbig': .8, 'sparkle': .35, 'chime': .5, 'whoosh': .5, 'jump': .35}
for bar, beat, kind in song.EVENTS: put(sfx, SFX[kind](), song.t_of(bar, beat), GAIN[kind])
ir = reverb_ir(); rev = lambda x, a: fftconvolve(x, ir)[:N] * a
def vchain(x): x = hp(x, 140); x = x + .35 * hp(x, 3000); return comp(x, .2, 3)
V = {k: vchain(x) for k, x in voc.items()}
lead = V['cherry'] * .95 + V['bip'] * .6 + V['bop'] * .6
vL = lead + V['mom'] * .5 + V['dad'] * .4 + rev(lead, .12) + rev(V['mom'] + V['dad'], .07)
vR = lead + V['mom'] * .4 + V['dad'] * .5 + rev(lead, .12) + rev(V['mom'] + V['dad'], .07)
MG = .62
mL = (st['uke'] * .32 + st['glock'] * .16 + st['bass'] * .3 + st['kick'] * .42 + st['clap'] * .18 + st['shaker'] * .07 + st['snare'] * .22 + st['tamb'] * .07) * MG
mR = (st['uke'] * .26 + st['glock'] * .22 + st['bass'] * .3 + st['kick'] * .42 + st['clap'] * .18 + st['shaker'] * .1 + st['snare'] * .22 + st['tamb'] * .1) * MG
mrev = rev(st['uke'] * .3 + st['glock'] * .2, .18) * MG
mix = np.stack([vL + mL + mrev + sfx + rev(sfx, .1), vR + mR + mrev + sfx + rev(sfx, .1)], 1)
mix *= .89 / np.abs(mix).max(); fo = int(.6 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
sf.write('build/mix.wav', mix, SR)

# ---------- lip-sync timeline ----------
VIS = {'Come': 'ah', 'and': 'ah', 'sing': 'ee', 'a': 'ah', 'long': 'oo', 'with': 'ee', 'me': 'ee', 'dance': 'ah', 'play': 'eh',
       'fam': 'ah', 'i': 'ee', 'ly': 'ee', 'Cher': 'eh', 'ry': 'ee', 'Bop': 'ah', 'Hi': 'ah', 'friends': 'eh'}
NF = int(song.DUR * FPS) + 1
def amp(x):
    h = SR // FPS; xp = np.pad(np.abs(hp(x, 200)), (0, NF * h))[:NF * h].reshape(NF, h); r = np.sqrt((xp ** 2).mean(1))
    r = r / (np.percentile(r[r > 1e-4], 97) + 1e-9) if (r > 1e-4).any() else r
    out = np.zeros(NF); v = 0
    for i in range(NF): v = max(r[i], v * .55); out[i] = v
    return np.clip(out, 0, 1)
sylls = {k: [] for k in voc}
for bar, who, text, spec in song.SUNG:
    for w in song.parse_notes(spec):
        for s, m, b, d in w['syl']:
            for k in who: sylls[k].append((song.t_of(bar, b), d * B, VIS.get(s, 'eh'), s[0].lower() in 'bmp'))
for w in words:
    if w.get('spoken'): sylls[w['who']].append((w['s'], w['e'] - w['s'], VIS.get(w['w'].strip('!'), 'eh'), w['w'][0].lower() in 'bmp'))
tl = {'fps': FPS, 'dur': song.DUR, 'nf': NF, 'bars': [song.t_of(b) for b in range(1, song.NBARS + 2)], 'beat': B,
      'events': [{'t': song.t_of(b, bt), 'kind': k} for b, bt, k in song.EVENTS], 'vis': {}, 'amp': {}}
for k in voc:
    a = amp(voc[k]); vis = ['smile'] * NF
    for f in range(NF):
        t = f / FPS
        for s0, d, v, closed in sylls[k]:
            if s0 - .03 <= t < s0 + d * .92:
                vis[f] = 'mm' if (closed and t < s0 + .045) else (v if a[f] > .12 else ('eh' if a[f] > .05 else 'smile'))
    tl['vis'][k] = vis; tl['amp'][k] = a.round(3).tolist()
json.dump(tl, open('build/timeline.json', 'w'))
print('jingle', song.DUR, 's', 'frames', NF, 'peak', np.abs(mix).max().round(3))
