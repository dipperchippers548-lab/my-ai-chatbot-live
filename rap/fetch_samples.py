"""Download the sampled instruments used by beat.py into build/samples (wav).
Samples: tonejs-instruments by Nicholas Brosowsky (public-domain sources, edited), CC-BY 3.0
https://github.com/nbrosowsky/tonejs-instruments  - credit this in any release."""
import os, subprocess, urllib.request, ssl
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'build', 'samples')
BASE = 'https://raw.githubusercontent.com/nbrosowsky/tonejs-instruments/master/samples/'
SETS = {'guitar-electric': ['Ds3', 'Ds4', 'Ds5', 'E2', 'Fs2', 'Fs3', 'Fs4', 'Fs5', 'A2', 'A3', 'A4', 'A5', 'C3', 'C4', 'C5', 'C6', 'Cs2'],
        'guitar-nylon': ['Fs2', 'Fs3', 'Fs4', 'Fs5', 'G3', 'Gs2', 'Gs4', 'Gs5', 'A2', 'A3', 'A4', 'A5', 'As5', 'B1', 'B2', 'B3', 'B4', 'Cs3', 'Cs4', 'Cs5', 'D2', 'D3', 'D5', 'Ds4', 'E2', 'E3', 'E4', 'E5'],
        'piano': [f'{n}{o}' for o in range(1, 7) for n in ('A', 'C', 'Ds', 'Fs')]}
ctx = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt') if os.path.exists('/root/.ccr/ca-bundle.crt') else None
for inst, names in SETS.items():
    d = os.path.join(OUT, inst); os.makedirs(d, exist_ok=True)
    for n in names:
        wav = os.path.join(d, n + '.wav')
        if os.path.exists(wav): continue
        try:
            data = urllib.request.urlopen(BASE + f'{inst}/{n}.mp3', context=ctx, timeout=30).read()
        except Exception as e:
            print('skip', inst, n, e); continue
        mp3 = wav[:-4] + '.mp3'; open(mp3, 'wb').write(data)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ac', '1', '-ar', '48000', wav], check=True); os.remove(mp3)
    print(inst, len(os.listdir(d)))
