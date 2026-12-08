"""Chanted vocals: every character says their line on the beat, in their own normal TTS voice -- no pitch shifting,
no stretching, no cutting: each line is the voice's own natural take, started on its bar's downbeat.
python3 chant.py [SONG]  -> build/voc_<singer>.wav + build/words.json (same files band.py reads)"""
import os, sys, json, re, importlib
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
        S_ = song.SINGERS[s]
        say = re.sub(r'!\s+(?=\w)', ' ', text.replace(',', ''))     # one smooth breath: no comma pauses, "Ha ha ha!" not "Ha! Ha! Ha!"
        x, tw = sing.tts_wav(say, S_['voice'], S_['rate'], '+0Hz')
        tw = [w for w in tw if sing.norm(w['w'])]; lyr = song.parse_notes(spec)
        assert [sing.norm(w['w']) for w in tw] == [sing.norm(w['word']) for w in lyr], (text, tw)
        jit = (0, .012, .02)[k]
        # the WHOLE line, exactly as the voice says it (no cutting, no gaps): its first word starts on the downbeat
        a = max(0, int((tw[0]['s'] - .03) * SR)); seg = fade(x[a:int((tw[-1]['e'] + .12) * SR)], .008, .06)
        t0 = song.t_of(bar) + jit - LEAD; i0 = int(t0 * SR); n = min(len(seg), N - i0); out[s][i0:i0 + n] += seg[:n]
        room = song.BAR - .05
        if len(seg) / SR > room: worst.append((text, round(len(seg) / SR - room, 2)))
        for w in tw: words.append({'w': w['w'], 's': round(t0 + w['s'] - a / SR, 3), 'e': round(t0 + w['e'] - a / SR, 3), 'bar': bar, 'who': s})
spoken = {s: np.zeros(N) for s in song.SINGERS}
for bar, beat, who, text, rate, pitch in song.SPOKEN: sing.speak_line(bar, beat, who, text, rate, pitch, spoken[who], words)
words.sort(key=lambda w: w['s'])
pk = lambda y: y / (np.abs(y).max() + 1e-9) if np.abs(y).max() > 0 else y
for s in song.SINGERS: sf.write(f'build/voc_{s}.wav', pk(out[s]) * .9 + pk(spoken[s]) * .8, SR)
json.dump(words, open('build/words.json', 'w'), indent=0)
print('chanted', len(words), 'words; lines longer than their bar:', len(worst), worst[:6])
