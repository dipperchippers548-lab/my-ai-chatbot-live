"""Chanted vocals: every character says their line IN RHYTHM, in their own normal TTS voice -- no pitch shifting,
no stretching. Each word is cut out of the TTS take and dropped onto its beat (the first-syllable note of the tune).
python3 chant.py [SONG]  -> build/voc_<singer>.wav + build/words.json (same files band.py reads)"""
import os, sys, json, importlib
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.path.insert(0, HERE)
SONG = sys.argv[1] if len(sys.argv) > 1 else 'yespapa'
sys.argv = ['sing.py', SONG]; import sing
song = importlib.import_module(SONG)
SR = 48000; N = int(song.DUR * SR)
LEAD = .045                                   # a word's consonant starts just before the beat, so the vowel lands on it
def fade(x, a=.008, b=.03):
    n = len(x); e = np.ones(n); ia, ib = min(n, int(a * SR)), min(n, int(b * SR))
    e[:ia] = np.linspace(0, 1, ia); e[n - ib:] = np.minimum(e[n - ib:], np.linspace(1, 0, ib)); return x * e
out = {s: np.zeros(N) for s in song.SINGERS}; words = []; worst = []
for bar, who, text, spec, key in song.SUNG:
    for k, s in enumerate(who.split('+')):
        S_ = song.SINGERS[s]; x, tw = sing.tts_wav(text, S_['voice'], S_['rate'], '+0Hz')
        tw = [w for w in tw if sing.norm(w['w'])]; lyr = song.parse_notes(spec)
        assert [sing.norm(w['w']) for w in tw] == [sing.norm(w['word']) for w in lyr], (text, tw)
        jit = (0, .012, .02)[k]
        for i, (w, L) in enumerate(zip(tw, lyr)):
            beat_t = song.t_of(bar, L['syl'][0][2]) + jit
            nxt = song.t_of(bar, lyr[i + 1]['syl'][0][2]) if i + 1 < len(lyr) else song.t_of(bar + 1)
            a = max(0, int((w['s'] - .03) * SR)); b = min(len(x), int((w['e'] + .07) * SR))
            seg = x[a:b]; room = nxt - LEAD - (beat_t - LEAD) + .03           # don't run over the next word
            if len(seg) / SR > room: seg = seg[:int(room * SR)]; worst.append((text, w['w'], round(len(x[a:b]) / SR - room, 2)))
            i0 = int((beat_t - LEAD) * SR); seg = fade(seg); n = min(len(seg), N - i0)
            out[s][i0:i0 + n] += seg[:n]
            if k == 0 or True: words.append({'w': w['w'], 's': round(beat_t - LEAD + .03, 3), 'e': round(beat_t - LEAD + len(seg) / SR, 3), 'bar': bar, 'who': s})
spoken = {s: np.zeros(N) for s in song.SINGERS}
for bar, beat, who, text, rate, pitch in song.SPOKEN: sing.speak_line(bar, beat, who, text, rate, pitch, spoken[who], words)
words.sort(key=lambda w: w['s'])
pk = lambda y: y / (np.abs(y).max() + 1e-9) if np.abs(y).max() > 0 else y
for s in song.SINGERS: sf.write(f'build/voc_{s}.wav', pk(out[s]) * .9 + pk(spoken[s]) * .8, SR)
json.dump(words, open('build/words.json', 'w'), indent=0)
print('chanted', len(words), 'words; words trimmed to fit their beat:', len(worst), worst[:6])
