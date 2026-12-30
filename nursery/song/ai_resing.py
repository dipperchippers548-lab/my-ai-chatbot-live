"""Re-sing one window of an ai_song.py take (ACE-Step repaint), leaving the rest of the song untouched.
/opt/ace/venv/bin/python ai_resing.py SRC.wav OUTNAME T0 T1 SEEDS SECTION_LYRICS.txt   (SECTION_LYRICS: the words that belong in the window, for scoring)"""
import os, sys, re, json, time, gc, difflib
import torch, numpy as np, soundfile as sf, torchaudio.functional as AF
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
src, name, T0, T1, seeds, sec = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), [int(s) for s in sys.argv[5].split(',')], open(sys.argv[6]).read()
STYLE = re.search(r"os\.environ\.get\('STYLE', (.*?)\)\n", open('ai_song.py').read(), re.S); STYLE = os.environ.get('STYLE') or eval(STYLE.group(1))
torch.set_num_threads(4)
from diffusers import AceStepPipeline
from transformers import pipeline as hf
x, sr = sf.read(src); x = x.T.astype(np.float32); t = time.time()
pipe = AceStepPipeline.from_pretrained('/opt/ace/model', torch_dtype=torch.bfloat16); pipe.vae.enable_tiling(); lat = {}
for sd in seeds:
    lat[sd] = pipe(prompt=STYLE, lyrics=open('ai_lyrics.txt').read().strip(), audio_duration=x.shape[1] / sr, vocal_language='en', bpm=int(os.environ.get('BPM', 104)), keyscale='C major', timesignature='4',
        num_inference_steps=8, guidance_scale=1.0, generator=torch.Generator().manual_seed(sd), output_type='latent',
        task_type='repaint', src_audio=torch.from_numpy(x), repainting_start=T0, repainting_end=T1).audios.float()
    print('composed', sd, round(time.time() - t), 's', flush=True)
vae = pipe.vae.float(); vae.disable_tiling(); del pipe; gc.collect(); HOP = 1920; X = int(.12 * sr)
def decode(z, lo, hi, C=128, O=16):
    out = []
    for i in range(lo, hi, C):
        a, b = max(0, i - O), min(z.shape[-1], i + C + O); e = min(hi, i + C)
        with torch.no_grad(): y = vae.decode(z[..., a:b]).sample[0]
        out.append(y[:, (i - a) * HOP:(e - a) * HOP])
    return torch.cat(out, -1).numpy()
wav = {}
for sd in seeds:
    z = lat[sd].transpose(1, 2); lo, hi = max(0, int(T0 * 25) - 50), min(z.shape[-1], int(T1 * 25) + 50); y = decode(z, lo, hi); a = lo * HOP; o = x[:, a:a + y.shape[1]]; y = y[:, :o.shape[1]]
    e = np.r_[np.arange(int(1.0 * sr)), np.arange(o.shape[1] - int(1.0 * sr), o.shape[1])]          # the 1 s at each side is kept material: match its level
    y = y * (np.sqrt((o[:, e] ** 2).mean()) / (np.sqrt((y[:, e] ** 2).mean()) + 1e-9)); n = o.shape[1]; g = np.zeros(n); i0, i1 = int(T0 * sr) - a, int(T1 * sr) - a
    g[i0:i1] = 1; g[i0 - X:i0] = np.linspace(0, 1, X); g[i1:i1 + X] = np.linspace(1, 0, X)
    w = x.copy(); w[:, a:a + n] = o * (1 - g) + y * g; w = w / max(1, np.abs(w).max() / .97); wav[sd] = w; sf.write(f'build/ai/{name}_s{sd}.wav', w.T, sr)
del vae; gc.collect(); print('decoded', round(time.time() - t), 's', flush=True)
asr = hf('automatic-speech-recognition', model='openai/whisper-small.en', dtype=torch.float32)
norm = lambda s: re.sub(r"[^a-z ]", '', re.sub(r'\[.*?\]', ' ', s).lower().replace('\n', ' ')).split(); L = norm(sec)
for sd in seeds:
    m = AF.resample(torch.tensor(wav[sd].mean(0)), sr, 16000).numpy()[int((T0 - 1) * 16000):]
    r = asr({'raw': m, 'sampling_rate': 16000}, return_timestamps=True, generate_kwargs=dict(condition_on_prev_tokens=False, temperature=(0.0, 0.2, 0.4, 0.6), compression_ratio_threshold=1.7, logprob_threshold=-1.0, no_repeat_ngram_size=12))
    acc = sum(b.size for b in difflib.SequenceMatcher(None, L, norm(r['text']), autojunk=False).get_matching_blocks()) / len(L)
    print(f'seed {sd}: section match {acc * 100:.0f}% | heard: {r["text"]}', flush=True)
print('total', round(time.time() - t), 's')
