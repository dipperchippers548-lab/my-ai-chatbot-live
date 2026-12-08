"""Choppiness check: silent holes (>120 ms) INSIDE each sung/chanted line, per singer stem."""
import json, numpy as np, soundfile as sf, importlib, os
song = importlib.import_module(os.environ.get('SONG', 'yespapa')); SR = 48000; H = int(.01 * SR)
words = json.load(open('build/words.json')); tot = {}
for s in song.SINGERS:
    x = sf.read(f'build/voc_{s}.wav')[0]; e = 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(H) / H, 'same')[::H]) + 1e-9); ref = np.percentile(e[e > -80], 90)
    holes = []
    for bar, who, text, spec, key in song.SUNG:
        if s not in who.split('+'): continue
        ws = [w for w in words if w['bar'] == bar and w['who'] == s and not w.get('spoken')]
        if len(ws) < 2: continue
        a, b = int(ws[0]['s'] * 100) + 5, int(ws[-1]['s'] * 100)
        quiet = e[a:b] < ref - 35; run = 0; worst = 0
        for q in quiet: run = run + 1 if q else 0; worst = max(worst, run)
        if worst >= 12: holes.append((bar, text, worst * 10))
    tot[s] = holes; print(f'{s:7s} lines with a hole >120 ms inside: {len(holes)}', holes[:4])
