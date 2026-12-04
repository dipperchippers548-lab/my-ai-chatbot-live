"""Sound for the phone-on-1% short -> build/mix.wav.
Times are final (edited) seconds; F(t) maps a voiceover-clock time, exactly like main.js."""
import numpy as np, wave, json
from scipy.signal import butter, lfilter
SR = 44100; C = json.load(open('build/cuts.json'))
def F(t): return (t - sum(min(t, b) - a for a, b in C['cuts'] if t > a)) / C['speed'] + C.get('offset', 0)
DUR = C['duration']; N = int(DUR * SR); rs = np.random.RandomState(4)
sfx = np.zeros(N); mus = np.zeros(N)
def tt(d): return np.arange(int(d * SR)) / SR
def put(buf, sig, t, g=1.0):
    i = int(t * SR)
    if i < 0 or i >= N: return
    sig = sig[:N - i]; buf[i:i + len(sig)] += sig * g
def env(d, a=.005, r=None): t = tt(d); r = r or d * .7; return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def lp(x, f): b, a = butter(2, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)
def noise(d): return rs.randn(int(d * SR))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def sweep(f0, f1, d): t = tt(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d=.3, br=.4): x = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * x) + br * np.sin(4 * np.pi * f * x) * np.exp(-x * 10)) * np.exp(-x * 9) * np.minimum(1, x / .003)
def marimba(m, d=.35): x = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * x) + .3 * np.sin(2 * np.pi * f * 4 * x) * np.exp(-x * 30)) * np.exp(-x * 7)
def bass(m, d): x = tt(d); return np.sin(2 * np.pi * hz(m) * x) * np.minimum(1, x / .005) * np.exp(-x * 3)
def kick(): x = tt(.2); return np.sin(2 * np.pi * np.cumsum(45 + 80 * np.exp(-x * 30)) / SR) * np.exp(-x * 14)
def snap(): x = tt(.08); return hp(noise(.08), 2000) * np.exp(-x * 50)
def shaker(): x = tt(.05); return hp(noise(.05), 6000) * np.exp(-x * 80)
def whoosh(d=.35, lo=300, hi=3000): return norm(bp(noise(d), lo, hi) * np.sin(np.pi * tt(d) / d) ** 2)
def popsnd(): d = .09; return sweep(300, 1400, d) * np.exp(-tt(d) * 30)
def ding(): x = tt(.8); return (np.sin(2 * np.pi * 2093 * x) + .5 * np.sin(2 * np.pi * 3136 * x)) * np.exp(-x * 6)

# ================= MUSIC (original) =================

# ===== no music (this format runs on voice + sfx) =====
# ===== SOUND EFFECTS =====
def tick(): return norm(hp(noise(.01), 3000)) * np.exp(-tt(.01) * 300)
def kaching(): return np.concatenate([norm(bp(noise(.08), 2000, 6000)) * .5, marimba(96, .1) + marimba(100, .1), marimba(103, .5)])
def steps(n=8, gap=.15):
    o = np.zeros(int(SR * (n * gap + .3)))
    for k in range(n): s_ = norm(bp(noise(.08), 150, 1500)) * np.exp(-tt(.08) * 40); i = int(k * gap * SR); o[i:i + len(s_)] += s_
    return o
def creak(d=.7): x = tt(d); f = 180 + 60 * np.sin(2 * np.pi * 7 * x) + 120 * x / d; return norm(bp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 300, 2500)) * env(d, .05, .2)
def boing(): d = .5; x = tt(d); return np.sin(2 * np.pi * np.cumsum(300 + 200 * x / d + 60 * np.sin(2 * np.pi * 14 * x) * np.exp(-x * 3)) / SR) * np.exp(-x * 5)
def drip(): d = .12; x = tt(d); return np.sin(2 * np.pi * np.cumsum(500 + 1400 * x / d) / SR) * np.exp(-x * 30)
def organ(): d = 1.3; x = tt(d); return lp(sum(np.sign(np.sin(2 * np.pi * hz(m) * x)) * .5 + np.sin(2 * np.pi * hz(m) * 2 * x) for m in (60, 64, 67, 72)), 2500) / 6 * env(d, .03, .5)
def stamp(): d = .25; return norm(lp(noise(d), 900)) * np.exp(-tt(d) * 25) + norm(bp(noise(d), 1500, 4000)) * np.exp(-tt(d) * 60) * .5
def scribble(d=1.4): x = tt(d); return norm(bp(noise(d), 2500, 7000) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 9 * x)))) * env(d, .03, .1)
def cricket(d=1.2):
    o = np.zeros(int(d * SR))
    for k in range(int(d / .35)):
        for j in range(3): s_ = np.sin(2 * np.pi * 4400 * tt(.03)) * np.exp(-tt(.03) * 60); i = int((k * .35 + j * .045) * SR); o[i:i + len(s_)] += s_
    return o
def scratch(): d = .45; x = tt(d); return norm(bp(noise(d), 400, 4000) * np.abs(np.sin(2 * np.pi * 6 * x))) * env(d, .01, .1) + .4 * np.sin(2 * np.pi * np.cumsum(900 - 700 * x / d) / SR) * env(d, .01, .1)
def notif_snd(): return np.concatenate([marimba(88, .12), marimba(95, .4)])
def clank(): x = tt(.7); return (np.sin(2 * np.pi * 620 * x) + .7 * np.sin(2 * np.pi * 1530 * x) + .4 * np.sin(2 * np.pi * 2210 * x)) * np.exp(-x * 8) + norm(lp(noise(.7), 500)) * np.exp(-x * 30)
def dun(): o = []; [o.append(lp(np.sign(np.sin(2 * np.pi * hz(m) * tt(d))), 900) * env(d, .01, .2)) for m, d in ((38, .3), (37, .3), (34, 1.0))]; return norm(np.concatenate(o))
def tap(): return norm(bp(noise(.05), 800, 4000)) * np.exp(-tt(.05) * 90)
def inhale(d=1.2): x = tt(d); return norm(bp(noise(d), 500, 3500)) * (x / d) ** 1.5 * env(d, .1, .15)
def drone(d): x = tt(d); return lp(sum(2 * ((np.cumsum(np.full(len(x), f)) / SR) % 1) - 1 for f in (55, 55.6, 82.5)) * (x / d), 600) * env(d, .3, .1) / 3 + .25 * np.sin(2 * np.pi * np.cumsum(400 + 500 * x / d) / SR) * (x / d) ** 2
def boom(): x = tt(1.6); return np.sin(2 * np.pi * np.cumsum(40 + 90 * np.exp(-x * 8)) / SR) * np.exp(-x * 3) + norm(bp(noise(1.6), 200, 5000)) * np.exp(-x * 6) * .7
def zip_(): d = .4; return sweep(300, 2400, d) * env(d, .01, .1) * .6 + whoosh(d, 600, 5000) * .6
def slam(): d = .5; return norm(lp(noise(d), 700)) * np.exp(-tt(d) * 14) + norm(bp(noise(d), 1500, 5000)) * np.exp(-tt(d) * 40) * .6
def blip(): return sweep(500, 1500, .12) * np.exp(-tt(.12) * 20)
def chime(): return np.concatenate([marimba(79, .15), marimba(84, .15), marimba(91, .6)])
def squeak(): d = .35; x = tt(d); return norm(bp(np.sign(np.sin(2 * np.pi * np.cumsum(700 + 250 * np.sin(2 * np.pi * 5 * x)) / SR)), 600, 3000)) * env(d, .02, .1)
def thud(): d = .3; return norm(lp(noise(d), 400)) * np.exp(-tt(d) * 20) + np.sin(2 * np.pi * 80 * tt(d)) * np.exp(-tt(d) * 15)
def horn(): d = .7; x = tt(d); return norm(bp(np.sign(np.sin(2 * np.pi * np.cumsum(520 + 40 * x / d) / SR)), 400, 4000)) * env(d, .02, .15)
def alarm(): o = np.zeros(int(SR * .9)); [o.__setitem__(slice(int(k * .22 * SR), int(k * .22 * SR) + int(.12 * SR)), np.sign(np.sin(2 * np.pi * 2000 * tt(.12))) * .5) for k in range(4)]; return lp(o, 5000)
def growl(d=.9): x = tt(d); return norm(lp(noise(d), 250) * (1 + np.sin(2 * np.pi * 9 * x))) * env(d, .1, .3)
def womp():
    o = []
    for m, d in ((55, .35), (54, .35), (53, .35), (52, 1.0)): x = tt(d); f = hz(m) * (1 + (.03 * np.sin(2 * np.pi * 6 * x) if d > .5 else 0)); o.append(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 1500) * env(d, .02, .15))
    return norm(np.concatenate(o))
def warn(): return np.concatenate([np.sin(2 * np.pi * 880 * tt(.18)) * env(.18), np.zeros(int(.06 * SR)), np.sin(2 * np.pi * 660 * tt(.25)) * env(.25)]) * .6
def plink(m): return marimba(m, .2)
def shing(): d = .6; x = tt(d); return (np.sin(2 * np.pi * np.cumsum(3000 + 2000 * x / d) / SR) + .5 * norm(hp(noise(d), 5000))) * np.exp(-x * 6) * .5
def ethereal(d=1.0): x = tt(d); return sum(np.sin(2 * np.pi * np.cumsum(hz(m) * (1 + x / d)) / SR) for m in (72, 76, 79)) / 3 * env(d, .15, .4)
def limp(n=6):
    o = np.zeros(int(SR * (n * .32 + .3)))
    for k in range(n): s_ = norm(bp(noise(.08), 150, 1500)) * np.exp(-tt(.08) * 40) * (1 if k % 2 else .45); i = int((k * .32 + (k % 2) * .12) * SR); o[i:i + len(s_)] += s_
    return o
def coinsPour(d=1.5):
    o = np.zeros(int(d * SR) + SR)
    for k in range(int(d * 30)): x = tt(.15); f = 2500 + rs.rand() * 2500; s_ = (np.sin(2 * np.pi * f * x) + .4 * np.sin(2 * np.pi * f * 1.5 * x)) * np.exp(-x * 30); i = int(rs.rand() * d * SR); o[i:i + len(s_)] += s_ * .5
    return o
def twang(): d = .9; x = tt(d); f = hz(52) * (1 + .06 * np.exp(-x * 4)); return lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .6 + np.sin(4 * np.pi * np.cumsum(f) / SR), 3000) * np.exp(-x * 4)

def buzz(d=1.2): x = tt(d); return norm(bp(np.sign(np.sin(2 * np.pi * np.cumsum(210 + 25 * np.sin(2 * np.pi * 3 * x) + 15 * np.sin(2 * np.pi * 11 * x)) / SR)), 200, 3000)) * env(d, .1, .3)
def rumble(d=1.0): x = tt(d); return norm(lp(noise(d), 180) * (1 + .8 * np.sign(np.sin(2 * np.pi * 9 * x)))) * env(d, .05, .2)
def puke(): d = .9; x = tt(d); return norm(lp(noise(d), 900) * (1 + np.sin(2 * np.pi * 22 * x))) * env(d, .02, .4) * .7 + .5 * np.sin(2 * np.pi * np.cumsum(220 - 120 * x / d + 30 * np.sin(2 * np.pi * 18 * x)) / SR) * env(d, .02, .3)
def spray(d=.35): x = tt(d); return norm(hp(noise(d), 4000)) * env(d, .01, .08)
def fire(d=1.4): x = tt(d); c = np.zeros(int(d * SR)); [c.__setitem__(slice(i, i + 200), rs.randn(200) * np.exp(-np.arange(200) / 40)) for i in rs.randint(0, int(d * SR) - 200, 60)]; return norm(lp(noise(d), 600)) * env(d, .2, .4) * .7 + norm(c) * .6 * env(d, .05, .3)
def flap(n=6, gap=.11): o = np.zeros(int(SR * (n * gap + .2))); [put_(o, norm(bp(noise(.07), 300, 2000)) * np.exp(-tt(.07) * 40), k * gap) for k in range(n)]; return o
def put_(o, s, t): i = int(t * SR); o[i:i + len(s)] += s[:len(o) - i]
def sob(): d = 1.2; x = tt(d); f = 520 + 90 * np.sin(2 * np.pi * 5.5 * x) - 160 * x / d; return np.sin(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 2.5 * x))) * env(d, .05, .3) * .6
def bubbles(n=8): o = np.zeros(int(SR * (n * .09 + .2))); [put_(o, popsnd() * .7, k * .09 + rs.rand() * .03) for k in range(n)]; return o
def whistle(): d = .8; return sweep(2200, 700, d) * env(d, .02, .2) * .6
# ---- cues: real recorded SFX (build/sfx_real), voiceover clock -> F ----
def R(name, start=0.0, dur=None, fin=.005, fout=.08):
    w = wave.open('build/sfx_real/%s.wav' % name); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768; w.close()
    x = x[int(start * SR):]; x = x[:int(dur * SR)] if dur else x
    h = 2205; loud = max(np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, max(1, len(x) - h), h // 2))
    x = x / (loud + 1e-9) * .25; x = x / max(1, np.abs(x).max())        # same loudness for every sample
    fi, fo = int(fin * SR), int(fout * SR); x[:fi] *= np.linspace(0, 1, fi); x[-fo:] *= np.linspace(1, 0, fo); return x
# synth extras (only 9 real samples downloaded for this one)
def thunder(): d = 3.0; x = tt(d); c = norm(hp(noise(d), 1500)) * np.exp(-x * 9); return norm(lp(noise(d), 260) * (1 + .7 * np.sin(2 * np.pi * 3 * x))) * np.exp(-x * 1.4) + c * .8
def riser(d=1.6): x = tt(d); return (sweep(150, 2400, d) * .4 + norm(bp(noise(d), 800, 6000)) * .5) * (x / d) ** 2 * env(d, .05, .03)
def rocket(d=3.2): x = tt(d); return norm(lp(noise(d), 500) * (1 + .3 * np.sin(2 * np.pi * 17 * x))) * env(d, .25, 1.2) + norm(bp(noise(d), 1500, 5000)) * env(d, .05, 1.0) * .4 * (1 - x / d)
def ringtone(): o = []; [o.append(marimba(m, .14)) for m in (83, 88, 91, 88, 83, 88, 91, 95)]; return np.concatenate(o)
def wind(d=2.5): x = tt(d); return norm(bp(noise(d), 300, 1400) * (.6 + .4 * np.sin(2 * np.pi * .7 * x))) * env(d, .5, .8)
def cpr(n=4, gap=.33): o = np.zeros(int(SR * (n * gap + .3))); [put_(o, thud(), k * gap) for k in range(n)]; return o
def poweroff(): return sweep(900, 80, .5) * env(.5, .005, .3)
put(sfx, R('heart', 0, 1.6, fout=.2), F(0.0), .8); put(sfx, cpr(5, .33), F(.1), .8)                  # DON'T YOU FUCKING DIE ON ME (CPR)
put(sfx, R('heart', 0, .4), F(3.6), .8)                                                                # ...beep
put(sfx, R('lowbat'), F(5.23), .8)                                                                     # one percent
put(sfx, R('trombone', 0, 2.2, fout=.5), F(6.32), .45)                                                 # three days
put(sfx, R('steps', 0, 2.2, fout=.3), F(9.27), .8)                                                     # ten whole steps
put(sfx, ding(), F(12.09), .5)                                                                         # funkin' genius
put(sfx, R('switch', 0, 1.2), F(13.68), .9); put(sfx, R('switch', 1.0, 1.2), F(14.8), .9)             # turn off everything
put(sfx, R('pdown'), F(15.6), .8)                                                                      # save battery
put(sfx, poweroff(), F(18.1), .7)                                                                      # video game off
put(sfx, R('glass'), F(21.6), 1.0); put(sfx, R('glass'), F(21.9), .7)                                  # WINDOWS FUCKING SHATTER
put(sfx, R('lowbat'), F(23.5), .7)                                                                     # still one percent
put(sfx, R('pdown2', 9.0, 5.0, fout=1.0), F(26.0), .9); put(sfx, boom(), F(26.82), .5)                # shut off the whole city
put(sfx, R('lowbat'), F(28.2), .7); put(sfx, cricket(1.3), F(28.9), .25)                               # still one percent
put(sfx, wind(3.5), F(29.6), .6)                                                                       # mountain, thunderstorm
put(sfx, thunder(), F(30.6), .6)
put(sfx, thunder(), F(33.78), 1.0); put(sfx, R('zap', .9, 2.4, fout=.4), F(34.2), 1.0)                # LIGHTNING HITS YOU
put(sfx, R('zap', .9, 1.5, fout=.3), F(37.0), .7)                                                      # hair antenna
put(sfx, riser(2.0), F(38.6), .7); put(sfx, ding(), F(40.48), .6)                                      # 1000 percent
put(sfx, scratch(), F(41.69) - .1, .9); put(sfx, dun(), F(42.49) - .1, .6)                            # Wait. FUCK.
put(sfx, riser(1.5), F(43.9), .5); put(sfx, rocket(3.5), F(45.5), .9)                                  # blasts off like a rocket
put(sfx, ringtone(), F(48.0), .5)                                                                      # NASA calls
put(sfx, whoosh(.6, 200, 2000), F(52.5), .9); put(sfx, thud(), F(53.2), .8)                            # send it back
put(sfx, R('lowbat'), F(54.3), .8); put(sfx, R('trombone', 0, 2.6, fout=.6), F(54.7), .5)            # one percent
put(sfx, boom(), F(55.7), .8); put(sfx, ding(), F(56.49), .6)                                          # FUCKING GENIUS

import os
VOICE = 'build/voice_loud.wav' if os.path.exists('build/voice_loud.wav') else 'build/voice_cut.wav'  # louder, lightly compressed voice
w = wave.open(VOICE); v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768; w.close()
v = np.pad(v, (0, max(0, N - len(v))))[:N]
WJ = json.load(open('build/words.json')); bw = wave.open('build/beep.wav'); BEEP = np.frombuffer(bw.readframes(bw.getnframes()), dtype=np.int16).astype(float) / 32768; bw.close(); BEEP = BEEP / (np.abs(BEEP).max() + 1e-9)
BLEEPS = []
json.dump(BLEEPS, open('build/bleeps.json', 'w')); v = v / np.abs(v).max() * .92
mus = mus / (np.sqrt(np.mean(mus ** 2)) + 1e-9) * 10 ** (-16.5 / 20)
sfx = sfx * 0.45   # SFX down ~7 dB (user: too loud)
sfx_b = np.zeros(N)
for t0, t1 in BLEEPS: put(sfx_b, BEEP, t0, .55)
mix = (v + sfx + mus + sfx_b) * .84
fade = np.ones(N); fl = int(.06 * SR); fade[-fl:] = np.linspace(1, 0, fl); mix *= fade   # (tiny fade only: it loops)
mix = np.clip(np.tanh(mix * 1.05) / np.tanh(1.05) * .95, -.98, .98)
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
print("sfx peak at %.2f s" % (np.argmax(np.abs(sfx)) / SR)); print('voice %.1f dB | sfx %.1f dB peak %.2f | music %.1f dB | mix peak %.2f' % (db(v), db(sfx), np.abs(sfx).max(), db(mus), np.abs(mix).max()))
st = np.stack([mix, mix], 1); o = wave.open('build/mix.wav', 'w'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((st * 32767).astype(np.int16).tobytes()); o.close()
np.save('build/sfx.npy', sfx)
