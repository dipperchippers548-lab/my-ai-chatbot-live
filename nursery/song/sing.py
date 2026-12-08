"""Code-sung vocals: neural TTS speech -> sung notes with the WORLD vocoder (from the Bubble Song kit).
Every syllable is re-timed so its vowel lands on the beat and re-pitched to the melody (scoop, glide, vibrato).
python3 sing.py [SONG_MODULE]   (default yespapa)
-> build/voc_<singer>.wav (dry stem per singer, 48 kHz, song length), build/words.json (every word with time + singer)"""
import os, sys, json, re, subprocess, importlib
import numpy as np, soundfile as sf, pyworld as pw
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); os.chdir(HERE)
song = importlib.import_module(sys.argv[1] if len(sys.argv) > 1 else 'yespapa')
from tts import synth
SR = 48000; FP = 5.0; HOP = FP / 1000
os.makedirs('build/tts', exist_ok=True)
N_FR = int(song.DUR / HOP) + 1
TRANSPOSE = 0            # semitones on top of everything (env TRANSPOSE)

def tts_wav(text, voice, rate='-6%', pitch='+0Hz'):
    key = re.sub(r'[^a-z0-9]+', '_', f'{voice}_{rate}_{pitch}_{text}'.lower()).strip('_')[:90]
    mp3, wav, js = f'build/tts/{key}.mp3', f'build/tts/{key}.wav', f'build/tts/{key}.json'
    if not os.path.exists(js):
        words = synth(text, voice, mp3, rate, pitch); json.dump(words, open(js, 'w'))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', str(SR), wav], check=True)
    x, _ = sf.read(wav); return x.astype(np.float64), json.load(open(js))

def analyse(x, f0r=(110, 800)):
    f0, t = pw.harvest(x, SR, f0_floor=f0r[0], f0_ceil=f0r[1], frame_period=FP)
    sp = pw.cheaptrick(x, f0, t, SR, fft_size=2048); ap = pw.d4c(x, f0, t, SR, fft_size=2048); return f0, sp, ap

def frame_rms(x):
    h = int(HOP * SR); n = len(x) // h + 1; xp = np.pad(x, (0, n * h - len(x)))
    return np.sqrt((xp.reshape(n, h) ** 2).mean(1) + 1e-12)

def norm(w): return re.sub(r"[^a-z]", "", w.lower())

class Track:
    def __init__(self, sp_dim=1025):
        self.f0 = np.zeros(N_FR); self.lsp = np.full((N_FR, sp_dim), np.log(1e-10)); self.ap = np.ones((N_FR, sp_dim))
    def write(self, i0, f0, lsp, ap):
        i1 = min(N_FR, i0 + len(f0)); n = i1 - i0
        if n <= 0: return
        self.f0[i0:i1] = f0[:n]; self.lsp[i0:i1] = lsp[:n]; self.ap[i0:i1] = ap[:n]
    def render(self):
        y = pw.synthesize(self.f0, np.exp(self.lsp), self.ap, SR, FP); return y[:int(song.DUR * SR)]

def take(arr, idx):
    idx = np.clip(idx, 0, len(arr) - 1.001); i = np.floor(idx).astype(int); k = (idx - i)[:, None] if arr.ndim == 2 else idx - i
    return arr[i] * (1 - k) + arr[i + 1] * k

def warp_index(n_in, n_out, head, tail):
    if n_out <= 0: return np.zeros(0)
    if n_in <= 1: return np.zeros(n_out)
    if n_out <= n_in or n_in - head - tail < 2: return np.linspace(0, n_in - 1, n_out)
    mid_out = n_out - head - tail
    return np.concatenate([np.arange(head), head + np.linspace(0, n_in - head - tail - 1, mid_out), (n_in - tail) + np.arange(tail)])

def sing_line(text, notes_spec, bar, singer, track, words_out, transpose=0, detune=0.0, time_jit=0.0):
    S_ = song.SINGERS[singer]
    x, tw = tts_wav(text, S_['voice'], S_['rate'])
    f0, sp, ap = analyse(x, S_['f0']); lsp = np.log(sp + 1e-16); rms = 20 * np.log10(frame_rms(x)[:len(f0)] + 1e-9)
    lyr = song.parse_notes(notes_spec)
    tw = [w for w in tw if norm(w['w'])]
    assert [norm(w['w']) for w in tw] == [norm(w['word']) for w in lyr], ([w['w'] for w in tw], [w['word'] for w in lyr])
    nfr = len(f0); peak = rms.max(); sm = np.convolve(rms, np.ones(3) / 3, 'same')
    sylls = []
    for wi, (w, L) in enumerate(zip(tw, lyr)):
        a = int(w['s'] / HOP); nxt = int(tw[wi + 1]['s'] / HOP) if wi + 1 < len(tw) else nfr
        b = min(nxt, int((w['e'] + .12) / HOP), nfr)
        while b - a > 4 and rms[b - 1] < peak - 38: b -= 1
        while b - a > 4 and rms[a] < peak - 45: a += 1
        n = len(L['syl']); cuts = [a]
        for k in range(1, n):
            c = a + (b - a) * k / n; lo, hi = int(c - (b - a) * .18), int(c + (b - a) * .18)
            lo, hi = max(cuts[-1] + 2, lo), min(b - 2, hi)
            cuts.append(lo + int(np.argmin(sm[lo:hi])) if hi > lo else int(c))
        cuts.append(b)
        for k, s in enumerate(L['syl']): sylls.append((cuts[k], cuts[k + 1], s, L['word'], k == 0))
    plan = []
    for a, b, (stxt, midi, boff, beats), word, first in sylls:
        v = np.where(f0[a:b] > 0)[0]
        v0, v1 = (a + v[0], a + v[-1] + 1) if len(v) else (a, b)
        T = song.t_of(bar, boff) + time_jit; D = beats * song.BEAT
        plan.append(dict(a=a, b=b, v0=v0, v1=v1, midi=midi + transpose + S_['tr'] + TRANSPOSE + detune, T=T, D=D,
                         on_out=min((v0 - a) * HOP, .075), co_out=min((b - v1) * HOP, .09), word=word, first=first, txt=stxt))
    for i, p in enumerate(plan):
        start = p['T'] - p['on_out']
        nxt_start = plan[i + 1]['T'] - plan[i + 1]['on_out'] if i + 1 < len(plan) else 1e9
        connected = nxt_start - (p['T'] + p['D']) < .02
        end = min(nxt_start, p['T'] + p['D'] * (1.0 if connected else .93))
        nuc_out = max(.04, end - p['T'] - p['co_out'])
        i0 = int(round(start / HOP))
        n_on, n_nuc, n_co = int(round(p['on_out'] / HOP)), int(round(nuc_out / HOP)), int(round(p['co_out'] / HOP))
        idx = np.concatenate([np.linspace(p['a'], p['v0'] - 1e-3, n_on, endpoint=False) if n_on else np.zeros(0),
                              p['v0'] + warp_index(p['v1'] - p['v0'], n_nuc, 6, 9),
                              np.linspace(p['v1'], p['b'] - 1e-3, n_co, endpoint=False) if n_co else np.zeros(0)])
        F = take(f0, idx); Sx = take(lsp, idx); A = take(ap, idx)
        prev = plan[i - 1] if i > 0 else None
        from_m = prev['midi'] if (prev and p['T'] - (prev['T'] + prev['D']) < .05) else p['midi'] - .8
        tt = (np.arange(len(F)) - n_on) * HOP
        gl = min(.06, .3 * p['D']); glide = np.clip(tt / gl, 0, 1); glide = glide * glide * (3 - 2 * glide)   # quick scoop on short notes
        m = from_m + (p['midi'] - from_m) * glide
        m = m + np.clip((tt - .22) / .3, 0, 1) * .28 * np.sin(2 * np.pi * 5.6 * tt)
        vf = F > 0
        if vf.sum() > 3:
            sem = 12 * np.log2(F[vf] / np.median(F[vf])); m[vf] += np.clip(sem * .18, -.35, .35)
        track.write(i0, np.where(vf, 440 * 2 ** ((m - 69) / 12), 0.0), Sx, A)
        if p['first']: words_out.append({'w': p['word'], 's': round(p['T'], 3), 'e': None, 'bar': bar, 'who': singer})
        words_out[-1]['e'] = round(p['T'] + nuc_out + p['co_out'], 3)

def speak_line(bar, beat, who, text, rate, pitch, out, words_out):
    x, tw = tts_wav(text, song.SINGERS[who]['voice'], rate, pitch)
    t0 = song.t_of(bar, beat); i0 = int(t0 * SR); x = x[int(.05 * SR):]
    out[i0:i0 + len(x)] += x[:max(0, len(out) - i0)]
    for w in tw:
        if norm(w['w']): words_out.append({'w': w['w'], 's': round(t0 + w['s'] - .05, 3), 'e': round(t0 + w['e'] - .05, 3), 'bar': bar, 'who': who, 'spoken': True})

if __name__ == '__main__':
    TRANSPOSE = int(os.environ.get('TRANSPOSE', 0))
    words = []; tracks = {s: Track() for s in song.SINGERS}
    only = os.environ.get('BARS')                     # e.g. BARS=5-12 to audition one verse
    lo, hi = (int(v) for v in only.split('-')) if only else (0, 10 ** 6)
    for bar, who, text, spec, key in song.SUNG:
        if not lo <= bar <= hi: continue
        singers = who.split('+')
        for k, s in enumerate(singers):                # a group line: each singer a hair late / off, like real people
            sing_line(text, spec, bar, s, tracks[s], words, key, detune=(0, .06, -.05)[k], time_jit=(0, .014, .022)[k])
        print('sang', bar, who, text, flush=True)
    spoken = {s: np.zeros(int(song.DUR * SR)) for s in song.SINGERS}
    for bar, beat, who, text, rate, pitch in song.SPOKEN:
        if lo <= bar <= hi: speak_line(bar, beat, who, text, rate, pitch, spoken[who], words)
    words.sort(key=lambda w: w['s'])
    pk = lambda y: y / (np.abs(y).max() + 1e-9)
    for s, tr in tracks.items():
        y = tr.render(); sung = pk(y) * .9 if np.abs(y).max() > 0 else y
        sp = pk(spoken[s]) * .8 if np.abs(spoken[s]).max() > 0 else spoken[s]
        sf.write(f'build/voc_{s}.wav', sung + sp, SR)
    json.dump(words, open('build/words.json', 'w'), indent=0)
    print('words', len(words), 'dur', round(song.DUR, 2))
