"""Synthesise SFX + music and mix under the pause-cut voiceover, mastered like Ricks Clips (-14 LUFS, peak -1.5 dBFS,
dense compression). SFX are sparse and literal: hero hits land at about voice level on the action words.
-> build/mix.wav (and out/castle_audio_mix.wav/.mp3)"""
import numpy as np, wave, json, sys, os, subprocess
from scipy.signal import butter, lfilter
sys.path.insert(0, os.path.dirname(__file__)); from music import make_music
SR = 44100; CUT = json.load(open('build/cuts.json'))
def tm(t):  # original voiceover time -> final time
    return (t - sum(min(t, b) - a for a, b in CUT['cuts'] if t > a)) / CUT['speed']
# compress the voice first (dry, upfront, dense like the reference)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/voice_cut.wav', '-af',
                'highpass=f=70,acompressor=threshold=-22dB:ratio=2.5:attack=6:release=120:makeup=1', 'build/voice_comp.wav'], check=True)
w = wave.open('build/voice_comp.wav'); voice = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768; w.close()
N = int(CUT['duration'] * SR); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]; voice *= 0.8 / np.abs(voice).max()
sfx = np.zeros(N); rs = np.random.RandomState(3)
def put(sig, t, g=1.0):
    i = int(tm(t) * SR); sig = sig[:max(0, N - i)]; sfx[i:i + len(sig)] += sig / (np.abs(sig).max() + 1e-9) * g
def tt(d): return np.arange(int(d * SR)) / SR
def env(d, a=.005, r=None): t = tt(d); r = r or d * .7; return np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)
def noise(d): return rs.randn(int(d * SR))
def sweep(f0, f1, d): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)

def hammer():   # wood-on-nail knock: click + mid thud + short metallic ring
    d = .35; t = tt(d)
    return (hp(noise(d), 2500) * np.exp(-t * 120) * 1.2 + sweep(260, 150, d) * np.exp(-t * 30)
            + .35 * (np.sin(2 * np.pi * 2900 * t) + np.sin(2 * np.pi * 4100 * t)) * np.exp(-t * 25) + .5 * lp(noise(d), 300) * np.exp(-t * 18))
def fwoomp(d=1.0):  # fire catching
    t = tt(d); return (lp(noise(d), 700) * 1.2 + bp(noise(d), 1500, 6000) * .35 + sweep(140, 45, d) * .8) * np.minimum(1, t / .05) * np.exp(-t * 2.6)
def crackle(d, dens=.9985):
    x = hp(noise(d), 1800) * (rs.rand(int(d * SR)) > dens); y = lp(np.convolve(x, np.exp(-np.arange(250) / 35), 'same'), 7000)
    return y + lp(noise(d), 400) * .25
def clank():
    d = .5; t = tt(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((520, 9), (1240, 12), (1930, 16))) + hp(noise(d), 3000) * np.exp(-t * 80)
def slosh(d=.9):
    t = tt(d); x = bp(noise(d), 300, 2500) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 3.5 * t))) * np.sin(np.pi * t / d) ** 1.5
    return x + bp(noise(d), 2500, 7000) * .3 * np.sin(np.pi * t / d) ** 3
def pour(d):
    t = tt(d); return bp(noise(d), 600, 3500) * (.75 + .25 * np.sin(2 * np.pi * 11 * t)) * env(d, .15, .3) + sum(
        np.sin(2 * np.pi * f * t) * (np.sin(2 * np.pi * 6.3 * t + f) > .9) * .15 for f in (900, 1300, 1700))
def crickets(d):
    t = tt(d); return sum(np.sin(2 * np.pi * f * t) * (np.sin(2 * np.pi * r * t) > 0) * (np.sin(2 * np.pi * p * t + f) > .3)
                          for f, r, p in ((4300, 36, 1.7), (4700, 41, 1.3))) * env(d, .5, .8)
def swarm(d):   # a thousand arrows: rising airy whoosh with flutter
    t = tt(d); x = bp(noise(d), 700, 5000) * (.6 + .4 * np.sin(2 * np.pi * 23 * t) * np.sin(2 * np.pi * 17 * t))
    return x * (np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.2) + bp(noise(d), 200, 700) * .4 * (t / d) ** 2
def thunk():    # arrow into wood
    d = .25; t = tt(d); return sweep(320, 160, d) * np.exp(-t * 28) + hp(noise(d), 2000) * np.exp(-t * 90) * .8 + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 14) * .6 * np.sin(2 * np.pi * 40 * t)
def sizzle(d=1.3):
    t = tt(d); return hp(noise(d), 3500) * (.5 + .5 * (rs.rand(int(d * SR)) > .5)) * np.minimum(1, t / .02) * np.exp(-t * 1.8)
def splat():
    d = .15; t = tt(d); return lp(noise(d), 900) * np.exp(-t * 35) + sweep(400, 120, d) * np.exp(-t * 40) * .5
def rumble(d):
    t = tt(d); x = lp(noise(d), 160) * (.7 + .3 * (np.sin(2 * np.pi * 7 * t) > .6)); clacks = np.zeros(len(t))
    for k in np.arange(.1, d - .1, .32): i = int(k * SR); c = sweep(420, 300, .05) * np.exp(-tt(.05) * 70); clacks[i:i + len(c)] += c[:len(clacks) - i]
    return (x + clacks * .5) * env(d, .3, .4)
def steam(d):
    t = tt(d); return hp(noise(d), 2500) * env(d, .15, .4) * (.85 + .15 * np.sin(2 * np.pi * 5 * t))
def kettle(d=1.1):
    t = tt(d); f = 1900 + 300 * np.minimum(1, t / .3); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * bp(noise(d), 1700, 2400)) * env(d, .2, .3) * (.8 + .2 * np.sin(2 * np.pi * 7 * t))
def whistle_by(d):  # single arrow flying past
    t = tt(d); return bp(noise(d), 1500, 4500) * np.sin(np.pi * t / d) ** 2 + sweep(1800, 1100, d) * .25 * np.sin(np.pi * t / d) ** 3
def bubbles(d):
    o = np.zeros(int(d * SR))
    for k in rs.uniform(0, d - .06, int(d * 14)):
        s = sweep(rs.uniform(500, 1100), rs.uniform(1200, 2000), .05) * np.exp(-tt(.05) * 60); i = int(k * SR); o[i:i + len(s)] += s
    return o
def roar(d):
    t = tt(d); return (lp(noise(d), 900) + bp(noise(d), 900, 4000) * .4) * env(d, .08, d * .6) + crackle(d, .997)[:len(t)] * .5 * env(d, .1, .5)
def crumble():
    d = 1.4; t = tt(d); x = lp(noise(d), 1200) * np.exp(-t * 2.5) + sweep(90, 35, d) * np.exp(-t * 2)
    for k in rs.uniform(.05, 1.0, 14): s = bp(noise(.06), 600, 3000) * np.exp(-tt(.06) * 50); i = int(k * SR); x[i:i + len(s)] += s * .7
    return x

H = .78   # hero-hit peak (about voice peak, like the reference); lighter cues sit lower
for k, t in enumerate((0.20, 0.52, 0.86)): put(hammer(), t, H * (1, .8, .9)[k])        # nailed
put(fwoomp(1.1), 8.55, H * .9); put(crackle(1.4) * env(1.4, .05, .8), 8.7, .2)          # on fire
put(clank(), 12.10, .38); put(slosh(), 12.62, .42)                                       # buckets of water
put(crickets(tm(35.0) - tm(28.15)), 28.15, .07)                                          # that night
put(pour(1.4), 29.95, .34)                                                               # pouring water on the skins
put(swarm(2.4), 36.5, H * .85)                                                           # a thousand flaming arrows
for k in range(6): put(thunk(), 39.3 + k * .09 + rs.rand() * .03, H * (.9 if k == 0 else .45))   # hit the gate
put(sizzle(1.3), 40.15, .55)                                                             # sizzle
for k in range(4): put(splat(), 41.1 + k * .13, .3)                                      # drop into the mud
put(rumble(2.4), 43.3, .55)                                                              # rolls a cart
put(crackle(2.0) * env(2.0, .4, .3), 44.17, .3); put(fwoomp(1.2), 45.85, H * .85)        # burning hay, up against it
put(bp(noise(1.0), 200, 1200) * np.sin(np.pi * tt(1.0)) ** 2, 46.1, .3)                  # smoke everywhere
put(steam(1.3), 48.3, .5); put(kettle(1.1), 49.5, H * .7)                                # steams like a kettle
put(whistle_by(1.2), 51.25, .5); put(thunk(), 52.45, H * .75)                            # one stray arrow lands
put(fwoomp(1.6), 54.26, H); put(roar(2.0), 54.4, .3)                                     # on the shiny tower (with music boom)
put(bubbles(1.0), 58.8, .22)                                                             # the water boils
put(fwoomp(.9), 71.1, .55)                                                               # a torch
put(roar(2.2), 77.36, H * .8); put(crumble(), 77.38, H * .8)                             # chimney
sfx -= np.mean(sfx)

def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
music = make_music(CUT['duration'], tm)
music *= 10 ** ((rms_db(voice) - 14) / 20) / np.sqrt(np.mean(music ** 2))   # bed ~14 dB under the voice (louder than the reference so it reads on phone speakers)
mix = voice + sfx + music
print('voice rms %.1f | music rms %.1f | sfx peak %.2f | pre-master peak %.2f' % (rms_db(voice), rms_db(music), np.abs(sfx).max(), np.abs(mix).max()))
mix /= np.abs(mix).max() * 1.05
st = np.stack([mix, mix], 1); o = wave.open('build/premaster.wav', 'w'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((st * 32767).astype(np.int16).tobytes()); o.close()
os.makedirs('out', exist_ok=True)
# master: glue compression + loudness to -14 LUFS / -1.5 dBTP, like the reference
m = subprocess.run(['ffmpeg', '-hide_banner', '-i', 'build/premaster.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex('{'):m.rindex('}') + 1])
af = 'loudnorm=I=-14:TP=-1.5:LRA=7:linear=true:measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s,alimiter=limit=0.84:attack=3:release=60:level=false' % (
    j['input_i'], j['input_tp'], j['input_lra'], j['input_thresh'], j['target_offset'])
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/premaster.wav', '-af', af, '-ar', '44100', 'build/mix.wav'], check=True)
subprocess.run(['cp', 'build/mix.wav', 'out/castle_audio_mix.wav'], check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'build/mix.wav', '-b:a', '256k', 'out/castle_audio_mix.mp3'], check=True)
print('wrote out/castle_audio_mix.wav + .mp3')
