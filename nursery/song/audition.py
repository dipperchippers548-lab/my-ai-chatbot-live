"""Voice audition: the same lines sung by different TTS voices, over the real backing track, so we can pick by ear.
-> ../out/voice_audition.mp4 (each clip has an on-screen label)"""
import os, sys, subprocess, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.path.insert(0, HERE)
sys.argv = ['sing.py']; import sing, yespapa as song
sys.argv = ['band.py']; import band
from PIL import Image, ImageDraw, ImageFont
SR = 48000
CLIPS = [  # (label, singer, voice, first bar)
    ('Papa A (Guy - current)', 'papa', 'en-US-GuyNeural', 5), ('Papa B (Andrew)', 'papa', 'en-US-AndrewNeural', 5),
    ('Papa C (Brian)', 'papa', 'en-US-BrianNeural', 5), ('Papa D (Christopher)', 'papa', 'en-US-ChristopherNeural', 5),
    ('Mommy A (Jenny - current)', 'mommy', 'en-US-JennyNeural', 17), ('Mommy B (Ava)', 'mommy', 'en-US-AvaNeural', 17),
    ('Mommy C (Emma)', 'mommy', 'en-US-EmmaNeural', 17), ('Mommy D (Aria)', 'mommy', 'en-US-AriaNeural', 17),
    ('Cherry A (Ana - current)', 'cherry', 'en-US-AnaNeural', 5), ('Cherry B (Maisie)', 'cherry', 'en-GB-MaisieNeural', 5),
]
music = sf.read('build/stems/music.wav')[0]
base = {k: dict(v) for k, v in song.SINGERS.items()}
os.makedirs('build/aud', exist_ok=True); pieces = []; cards = []
for label, who, voice, bar0 in CLIPS:
    for k in song.SINGERS: song.SINGERS[k].update(base[k])
    song.SINGERS[who]['voice'] = voice; sing.PITCH.clear()
    tracks = {s: sing.Track() for s in song.SINGERS}
    for bar, w, text, spec, key in song.SUNG:
        if bar0 <= bar < bar0 + 4:
            for s in w.split('+'): sing_ = sing.sing_line(text, spec, bar, s, tracks[s], [], key)
    a, b = int(song.t_of(bar0 - .25) * SR), int(song.t_of(bar0 + 4) * SR)
    voc = sum(band.comp(band.hp(tr.render(), 120), .2, 3) for tr in tracks.values())[a:b]
    voc = voc / (np.abs(voc).max() + 1e-9) * .5
    seg = np.stack([voc, voc], 1) + music[a:b] * .55 / (np.abs(music[a:b]).max() + 1e-9)
    seg *= 10 ** ((-16 - band.lufs(seg)) / 20); seg = np.tanh(seg / .95) * .95
    fade = np.minimum(1, np.arange(len(seg)) / (.05 * SR))[:, None] * np.minimum(1, (len(seg) - np.arange(len(seg))) / (.4 * SR))[:, None]
    pieces += [seg * fade, np.zeros((int(.8 * SR), 2))]; cards.append((label, (len(seg) + .8 * SR) / SR)); print('clip', label, flush=True)
sf.write('build/aud/audition.wav', np.concatenate(pieces), SR)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 70); f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
lst = open('build/aud/list.txt', 'w')
for i, (label, d) in enumerate(cards):
    im = Image.new('RGB', (1280, 720), (255, 248, 232)); dr = ImageDraw.Draw(im)
    col = {'P': (40, 110, 200), 'M': (150, 70, 190), 'C': (232, 62, 90)}[label[0]]
    dr.text((640, 330), label.split(' (')[0], font=F, fill=col, anchor='mm'); dr.text((640, 420), label.split(' (')[1][:-1], font=f2, fill=(150, 140, 130), anchor='mm')
    dr.text((640, 640), f'{i + 1} / {len(cards)}   voice audition', font=f2, fill=(190, 180, 175), anchor='mm')
    im.save(f'build/aud/c{i}.png'); lst.write(f"file 'c{i}.png'\nduration {d:.3f}\n")
lst.write(f"file 'c{len(cards) - 1}.png'\n"); lst.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', 'build/aud/list.txt', '-i', 'build/aud/audition.wav', '-c:v', 'libx264', '-r', '24', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', '../out/voice_audition.mp4'], check=True)
print('saved ../out/voice_audition.mp4')
