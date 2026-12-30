"""Real sung vocals, free and local: ACE-Step 1.5 turbo (MIT) on CPU, checked with Whisper (does it sing the right words?).
/opt/ace/venv/bin/python ai_song.py NAME DURATION SEED[,SEED...] [LYRICS=ai_lyrics.txt]   -> build/ai/NAME_sSEED.wav + .json"""
import os, sys, time, json, re, difflib
import torch, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); os.makedirs('build/ai', exist_ok=True)
name, dur, seeds = sys.argv[1], float(sys.argv[2]), [int(s) for s in sys.argv[3].split(',')]
lyrics = open(sys.argv[4] if len(sys.argv) > 4 else 'ai_lyrics.txt').read().strip()
STYLE = os.environ.get('STYLE', "Cheerful children's nursery rhyme, playful call and response duet between a warm friendly dad singing and a cute little girl singing, "
    "clear bright lead vocals, very clear pronunciation, catchy simple sing-along melody, bouncy ukulele, xylophone, glockenspiel, pizzicato strings, hand claps, light drums, happy preschool cartoon song, polished studio production")
torch.set_num_threads(4)
from diffusers import AceStepPipeline
from transformers import pipeline as hf
import gc, torchaudio.functional as AF
t = time.time()
pipe = AceStepPipeline.from_pretrained('/opt/ace/model', torch_dtype=torch.bfloat16)
lat = {}
for sd in seeds:                                       # stage 1: compose (latents only)
    lat[sd] = pipe(prompt=STYLE, lyrics=lyrics, audio_duration=dur, vocal_language='en', bpm=int(os.environ.get('BPM', 110)), keyscale='C major', timesignature='4',
                   num_inference_steps=8, guidance_scale=1.0, generator=torch.Generator().manual_seed(sd), output_type='latent').audios.float()
    print('composed', sd, tuple(lat[sd].shape), round(time.time() - t), 's', flush=True)
vae = pipe.vae.float(); del pipe; gc.collect()
def decode(z, C=128, O=16):                            # stage 2: latents -> audio in overlapping chunks (small memory)
    if z.shape[1] != 64: z = z.transpose(1, 2)
    T = z.shape[-1]; out = []; hop = None
    for i in range(0, T, C):
        lo, hi = max(0, i - O), min(T, i + C + O)
        with torch.no_grad(): y = vae.decode(z[..., lo:hi]).sample[0]
        hop = y.shape[-1] // (hi - lo); out.append(y[:, (i - lo) * hop:(min(T, i + C) - lo) * hop])
    return torch.cat(out, -1).numpy()
wav = {}
for sd in seeds:
    print('decoding', sd, flush=True)
    a = decode(lat[sd]); a = a / (np.abs(a).max() + 1e-9) * .95; wav[sd] = a; sf.write(f'build/ai/{name}_s{sd}.wav', a.T, 48000)
del vae; gc.collect(); print('decoded', round(time.time() - t), 's', flush=True)
asr = hf('automatic-speech-recognition', model='openai/whisper-small.en', dtype=torch.float32)      # stage 3: can the words be understood?
norm = lambda s: re.sub(r"[^a-z ]", '', re.sub(r'\[.*?\]', ' ', s).lower().replace('\n', ' ')).split()
for sd in seeds:
    m = AF.resample(torch.tensor(wav[sd].mean(0)), 48000, 16000).numpy(); r = asr({'raw': m, 'sampling_rate': 16000}, return_timestamps=True,
            generate_kwargs=dict(condition_on_prev_tokens=False, temperature=(0.0, 0.2, 0.4, 0.6), compression_ratio_threshold=1.7, logprob_threshold=-1.0, no_repeat_ngram_size=12))
    L = norm(lyrics); acc = sum(b.size for b in difflib.SequenceMatcher(None, L, norm(r['text']), autojunk=False).get_matching_blocks()) / len(L)   # share of the lyrics heard, in order
    json.dump({'seed': sd, 'match': acc, 'text': r['text'], 'chunks': r['chunks']}, open(f'build/ai/{name}_s{sd}.json', 'w'))
    print(f'seed {sd}: words match {acc * 100:.0f}% | heard: {r["text"]}', flush=True)
print('total', round(time.time() - t), 's')
