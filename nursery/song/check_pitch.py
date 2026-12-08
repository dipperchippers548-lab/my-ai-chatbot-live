"""Pitch check: analyse each rendered stem and compare the sung f0 to the written note, per syllable (cents)."""
import sys, os, numpy as np, soundfile as sf, pyworld as pw, importlib
sys.argv = ['sing.py']; from sing import harmony
song = importlib.import_module(os.environ.get('SONG', 'yespapa'))
lo, hi = (int(v) for v in os.environ.get('BARS', '1-999').split('-'))
for s, cfg in song.SINGERS.items():
    x, sr = sf.read(f'build/voc_{s}.wav')
    if np.abs(x).max() == 0: continue
    a = int(song.t_of(lo) * sr) if lo > 1 else 0; b = min(len(x), int(song.t_of(min(hi + 1, song.NBARS)) * sr) + sr)
    f0, t = pw.harvest(x[a:b], sr, f0_floor=cfg['f0'][0], f0_ceil=1000, frame_period=5); t += a / sr
    errs = []; voiced = []
    for bar, who, text, spec, key in song.SUNG:
        if s not in who.split('+') or not lo <= bar <= hi: continue
        if '+' in who: spec = harmony(spec, getattr(song, 'HARMONY', {}).get(s, 0))
        for w in song.parse_notes(spec):
            for syl, m, bo, d in w['syl']:
                t0 = song.t_of(bar, bo) + .08; t1 = song.t_of(bar, bo + d) - .08
                sel = (t > t0) & (t < max(t1, t0 + .05)); fv = f0[sel]; fv = fv[fv > 0]
                voiced.append(len(fv) / max(1, sel.sum()))
                if len(fv): errs.append(1200 * np.log2(np.median(fv) / (440 * 2 ** ((m + key + cfg['tr'] + getattr(song, 'KEY', 0) - 69) / 12))))
    if not errs: continue
    e = np.array(errs); print(f'{s:7s} syll {len(e):3d}  median|err| {np.median(np.abs(e)):5.1f} c  worst {np.abs(e).max():6.1f} c  voiced {np.mean(voiced):.2f}')
