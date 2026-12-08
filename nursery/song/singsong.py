"""Sing-song vocals: each character says their WHOLE line in their own natural voice (one take, no cutting, no gaps),
and the tune gently bends it -- notes are scaled to SCALE x the melody's size around the voice's own normal pitch,
keeping a little of the natural speech intonation, with the last word of each line held a bit like singing.
python3 singsong.py [SONG] -> build/voc_<singer>.wav + build/words.json (what band.py reads)"""
import os, sys, json, re, importlib
import numpy as np, soundfile as sf, pyworld as pw
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.path.insert(0, HERE)
SONG = sys.argv[1] if len(sys.argv) > 1 else 'yespapa'
sys.argv = ['sing.py', SONG]; import sing
song = importlib.import_module(SONG)
SR, FP, HOP = sing.SR, sing.FP, sing.HOP; N = int(song.DUR * SR)
SCALE = float(os.environ.get('SCALE', .6))      # how much of the melody's size the voice follows (1 = full singing, 0 = speech)
KEEP = .35                                      # how much of the voice's own natural intonation stays on top
LEAD = .045
MOOD = {'cherry': ('+2%', '+12Hz'), 'papa': ('+0%', '+6Hz'), 'mommy': ('+0%', '+10Hz')}   # a touch brighter + quicker = happier
st = lambda f: 12 * np.log2(np.maximum(f, 1e-6) / 440) + 69

def say_text(t): return re.sub(r'!\s+(?=\w)', ' ', t.replace(',', ''))
def take(s, text):
    rate, pitch = MOOD[s]; return sing.tts_wav(say_text(text), song.SINGERS[s]['voice'], rate, pitch)

# each voice's home pitch (median of how it says all of its own lines) and the middle of its part of the tune
HOME, MID = {}, {}
for s in song.SINGERS:
    allf, notes = [], []
    for bar, who, text, spec, key in song.SUNG:
        if s in who.split('+'):
            x, _ = take(s, text); f0, _ = pw.harvest(x, SR, f0_floor=song.SINGERS[s]['f0'][0], f0_ceil=song.SINGERS[s]['f0'][1], frame_period=FP)
            allf.append(f0[f0 > 0]); notes += [m for w in song.parse_notes(spec) for _, m, _, _ in w['syl']]
    HOME[s] = st(np.median(np.concatenate(allf))); MID[s] = np.median(notes)

def line(s, bar, text, spec, harm=0):
    x, tw = take(s, text); tw = [w for w in tw if sing.norm(w['w'])]
    if harm: spec = sing.harmony(spec, harm)
    lyr = song.parse_notes(spec)
    assert [sing.norm(w['w']) for w in tw] == [sing.norm(w['word']) for w in lyr], (text, tw)
    a0 = max(0, int((tw[0]['s'] - .03) * SR)); x = x[a0:int((tw[-1]['e'] + .12) * SR)]
    for w in tw: w['s'] -= a0 / SR; w['e'] -= a0 / SR
    f0, sp, ap = sing.analyse(x, song.SINGERS[s]['f0']); n = len(f0); vf = f0 > 0
    rms = 20 * np.log10(sing.frame_rms(x)[:n] + 1e-9); sm = np.convolve(rms, np.ones(3) / 3, 'same')
    # syllable spans (split inside the voiced part of each word, like sing.py)
    tgt = np.full(n, np.nan); spans = []
    for wi, (w, L) in enumerate(zip(tw, lyr)):
        a = int(w['s'] / HOP); b = min(int(tw[wi + 1]['s'] / HOP) if wi + 1 < len(tw) else n, int((w['e'] + .1) / HOP), n)
        k = len(L['syl']); vv = np.where(vf[a:b])[0]; va, vb = (a + vv[0], a + vv[-1] + 1) if len(vv) >= 4 * k else (a, b)
        cuts = [a]
        for j in range(1, k):
            c = va + (vb - va) * j / k; lo, hi = max(cuts[-1] + 2, int(c - (vb - va) * .18), va + 3), min(b - 2, int(c + (vb - va) * .18), vb - 3)
            cuts.append(lo + int(np.argmin(sm[lo:hi])) if hi > lo else int(c))
        cuts.append(b)
        for j, (_, m, bo, d) in enumerate(L['syl']):
            tgt[cuts[j]:cuts[j + 1]] = HOME[s] + SCALE * (m - MID[s]); spans.append((cuts[j], cuts[j + 1], d))
    # fill gaps, glide smoothly (~35 ms) between syllables
    idx = np.arange(n); ok = ~np.isnan(tgt); tgt = np.interp(idx, idx[ok], tgt[ok])
    g = np.exp(-np.arange(-12, 13) ** 2 / (2 * 4.0 ** 2)); g /= g.sum(); tgt = np.convolve(np.pad(tgt, 12, 'edge'), g, 'valid')
    # keep a little of the natural intonation (the speech's own wiggle around its smooth line)
    sem = np.where(vf, st(f0), np.nan); si = np.interp(idx, idx[vf], sem[vf]) if vf.sum() > 3 else np.full(n, HOME[s])
    k25 = np.ones(31) / 31; smooth = np.convolve(np.pad(si, 15, 'edge'), k25, 'valid')
    m = tgt + KEEP * np.clip(si - smooth, -1.2, 1.2)
    # hold the last syllable a little, like singing (vowel stretched up to 1.7x, never past the bar)
    a, b, d = spans[-1]; vv = np.where(vf[a:b])[0]
    order = np.arange(n, dtype=float)
    if len(vv) > 6:
        v0, v1 = a + vv[0], a + vv[-1] + 1; nat = v1 - v0
        room = (song.BAR - .1 - (len(x) / SR)) / HOP
        new = int(min(nat * 1.7, nat + max(0, room), d * song.BEAT * .9 / HOP)); new = max(new, nat)
        order = np.concatenate([np.arange(v0), v0 + sing.warp_index(nat, new, 6, 9), np.arange(v1, n) - v1 + v0 + nat])
        tt = (np.arange(new) - 0) * HOP; vib = np.clip((tt - .2) / .25, 0, 1) * .22 * np.sin(2 * np.pi * 5.4 * tt)
    F = sing.take(np.where(vf, 1.0, 0.0), order) > .5; M = sing.take(m, order)
    if len(vv) > 6: M[v0:v0 + new] += vib
    S, A = sing.take(np.log(sp + 1e-16), order), sing.take(ap, order)
    FF = np.where(F, 440 * 2 ** ((M - 69) / 12), 0.0); y = pw.synthesize(FF, np.exp(S), A, SR, FP); LASTF0[0] = FF
    stretch = len(order) / n
    for w in tw: w['s'] = w['s'] * (1 if w['s'] / HOP < v0 else stretch) if len(vv) > 6 else w['s']; w['e'] = w['e'] * stretch
    return y, tw, (np.nanmax(M[F]) - np.nanmin(M[F])) if F.any() else 0, np.median(M[F]) - HOME[s]

LASTF0 = [None]; PLAN = {s: np.zeros(int(song.DUR / HOP) + 1) for s in song.SINGERS}
out = {s: np.zeros(N) for s in song.SINGERS}; words = []; stats = {}
for bar, who, text, spec, key in song.SUNG:
    for k, s in enumerate(who.split('+')):
        y, tw, rng, ctr = line(s, bar, text, spec, getattr(song, 'HARMONY', {}).get(s, 0) if '+' in who else 0)
        t0 = song.t_of(bar) + (0, .012, .02)[k] - LEAD; i0 = int(t0 * SR); y = y * np.minimum(1, np.arange(len(y)) / (.008 * SR)) * np.minimum(1, (len(y) - np.arange(len(y))) / (.06 * SR))
        nn = min(len(y), N - i0); out[s][i0:i0 + nn] += y[:nn]
        j0 = int(round(t0 / HOP)); pf = LASTF0[0][:len(PLAN[s]) - j0]; PLAN[s][j0:j0 + len(pf)] = np.where(pf > 0, pf, PLAN[s][j0:j0 + len(pf)]); stats.setdefault(s, []).append((rng, ctr, len(y) / SR))
        for w in tw: words.append({'w': w['w'], 's': round(t0 + w['s'], 3), 'e': round(t0 + w['e'], 3), 'bar': bar, 'who': s})
spoken = {s: np.zeros(N) for s in song.SINGERS}
for bar, beat, who, text, rate, pitch in song.SPOKEN: sing.speak_line(bar, beat, who, text, rate, pitch, spoken[who], words)
words.sort(key=lambda w: w['s'])
pk = lambda y: y / (np.abs(y).max() + 1e-9) if np.abs(y).max() > 0 else y
for s in song.SINGERS: sf.write(f'build/voc_{s}.wav', pk(out[s]) * .9 + pk(spoken[s]) * .8, SR)
json.dump(words, open('build/words.json', 'w'), indent=0); np.savez('build/f0plan.npz', **PLAN)
for s, v in stats.items():
    v = np.array(v)
    print(f'{s:7s} home {440 * 2 ** ((HOME[s] - 69) / 12):4.0f} Hz | line centres stay within {v[:, 1].min():+.1f}..{v[:, 1].max():+.1f} st of home | '
          f'tune movement per line {np.median(v[:, 0]):.1f} st (max {v[:, 0].max():.1f}) | longest line {v[:, 2].max():.2f} s (bar {song.BAR:.1f})')
