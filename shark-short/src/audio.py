"""Shark soundtrack: user's voiceover (pauses removed, 1.3x, pitch kept) + synthesized SFX + original music.
Reuses the bear-short sound library. Timeline: audio/user/segments_fast.json. Output: out/shark_full_audio.mp3 + build/mix.wav"""
import json, subprocess, numpy as np, soundfile as sf
src = open('../bear-short/src/audio.py').read().split('\n')
exec('\n'.join(src[:84]).replace('DUR = 29.4', 'DUR = 30.5'))
exec('\n'.join(src[89:141]))
rs = np.random.RandomState(5)
S = json.load(open('audio/user/segments_fast.json')); s = lambda i: S[i]['s']; e = lambda i: S[i]['e']
T = dict(hookChomp=.5, punch=e(15) + .02, smile=s(17), swim=s(19), boat=s(21), ladder=s(22) + .3, reveal=s(24) + .45,
         captain=s(28), scare=s(30) - .06, chomp=s(30) + 1.45)
T['black'] = T['chomp'] + .05
json.dump(T, open('build/sfx_times.json', 'w'))

def marimba(m, d=.35):
    t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / .02)) * np.exp(-t / .12) * .25
def chip(m, d=.12): t = tt(d); return np.sign(np.sin(2 * np.pi * hz(m) * t)) * .08 * (t < d * .85)
def bonk(): t = tt(.3); return np.sin(2 * np.pi * (600 - 300 * t / .3) * t) * np.exp(-t / .08) * .5
def squeak(): t = tt(.25); f = 1400 + 900 * np.sin(np.pi * t / .25); return np.sin(np.cumsum(2 * np.pi * f / SR)) * np.sin(np.pi * t / .25) * .25
def drone(d):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * .3 * t)) for f in (36.7, 55, 73.4, 77.8)) * .15
    return (x + lp(rs.randn(len(t)), 200) * .1) * np.minimum(1, t / .6)
def splash(d=.6, g=1.0): t = tt(d); return bp(rs.randn(len(t)), 300, 6000) * (np.minimum(1, t / .01) * np.exp(-t / (d * .3))) * .7 * g
def stroke(): t = tt(.35); return bp(rs.randn(len(t)), 500, 4000) * np.sin(np.pi * t / .35) ** 2 * .35
def bubbles(d, rate=14):
    out = np.zeros(int(d * SR))
    for k in range(int(d * rate)):
        t0 = rs.rand() * d; b = tt(.06); f = 500 + rs.rand() * 900
        x = np.sin(2 * np.pi * f * (1 + 3 * b) * b) * np.exp(-b / .02) * .2; i = int(t0 * SR); out[i:i + len(x)] += x[:len(out) - i]
    return out
def waves(d):
    t = tt(d); return lp(rs.randn(len(t)), 900) * (.5 + .5 * np.sin(2 * np.pi * t / 4.5) ** 2) * .05
def underwater(d): t = tt(d); return lp(rs.randn(len(t)), 220) * .12 + np.sin(2 * np.pi * 45 * t) * .03
def chomp():
    t = tt(.5); crunch = sum(bp(rs.randn(len(t)), 1500, 8000) * np.exp(-np.maximum(0, t - k * .045) / .02) * (t >= k * .045) for k in range(5))
    return np.tanh((crunch * .6 + np.sin(2 * np.pi * (80 + 120 * np.exp(-t / .03)) * t) * np.exp(-t / .14)) * 2.5) * .85
def clang(): t = tt(.6); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / .2) for f in (520, 1310, 2210)) * .12
def horn(d=1.0):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t + .3 * np.sin(2 * np.pi * 5 * t)) / k for k, f in ((1, 110), (2, 220), (3, 330), (4, 165)))
    return lp(x, 900) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .1) * .35
def motor(d): t = tt(d); return lp(np.sign(np.sin(2 * np.pi * 38 * t)) * .5 + rs.randn(len(t)) * .3, 500) * .12 * np.minimum(1, t / .3)
def slide_down(d=.9): t = tt(d); f = 1200 * (1 - .75 * t / d); return np.sin(np.cumsum(2 * np.pi * f / SR)) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .05) * .18
def sparkle(): return np.concatenate([np.sin(2 * np.pi * hz(m) * tt(.07)) * np.exp(-tt(.07) / .03) * .15 for m in (88, 92, 95, 100)])

v, sr = sf.read('audio/user/voiceover_fast.wav'); v = v.mean(1) if v.ndim > 1 else v; put('voice', v / np.abs(v).max() * .9, 0)

# hook: underwater, shark rises -> CHOMP -> title, then pop up to the surface
put('sfx', underwater(1.1), 0, 1.0); put('sfx', bubbles(1.0, 30), 0, .8); put('sfx', whoosh(.45, 150, 1200), .05, 1.0)
put('sfx', chomp(), T['hookChomp'], 1.0); put('sfx', boom() * .5, T['hookChomp'], .6); put('sfx', splash(.7), e(0) - .02, .9)
# surface: waves + gulls the whole time we're floating
t = tt(DUR); put('sfx', waves(DUR) * ((t > e(0)) & (t < s(30))), 0, 1.0)
for g0 in (1.5, 3.2, 9.0, 22.8): put('sfx', yelp(.25, 1500, 1100) * .4, g0); put('sfx', yelp(.2, 1450, 1000) * .3, g0 + .3)
# circling fin
put('sfx', whoosh(.8, 200, 900), s(7) - .1, .5); put('sfx', whoosh(.8, 900, 200), s(7) + .6, .4)
# fun fact card
put('sfx', whoosh(.25, 600, 3500), s(9) - .1); put('sfx', ding(), s(9), .9); put('sfx', bonk(), e(11) - .1, .8); put('sfx', squeak(), e(11) - .4, .6)
# punch on the nose -> nothing -> smile
put('sfx', whoosh(.2, 400, 2500), T['punch'] - .12, .8); put('sfx', bonk(), T['punch'], 1.0); put('sfx', squeak(), T['punch'] + .03, .9)
put('sfx', sparkle(), T['smile'] + .2, 1.0)
# swim
for k in range(int((s(21) - T['swim']) / .42)): put('sfx', stroke(), T['swim'] + .1 + k * .42, .9); put('sfx', splash(.3, .4), T['swim'] + .25 + k * .42)
for k in range(4): put('sfx', breath(.22), T['swim'] + .3 + k * .6, .4)
# boat + ladder + reveal + captain
put('sfx', motor(s(21) - T['boat'] + 1.5), T['boat'] - .4, .6)
put('sfx', clang(), T['ladder'], 1.0); put('sfx', clang(), T['ladder'] + .3, .7); put('sfx', splash(.5, .6), T['ladder'] + .1)
put('sfx', horn(1.1), T['reveal'], .9)
put('sfx', slide_down(.9), e(25) - .1, .9)
put('sfx', motor(1.6), T['captain'] - .1, .7); put('sfx', horn(.6), T['captain'] + .5, .6)
# ominous + jumpscare + chomp -> black
put('sfx', drone(T['scare'] - s(29) + .2), s(29) - .1, .9)
put('sfx', splash(1.2, 1.6), T['scare'], 1.0); put('sfx', roar(.9, 50, .6), T['scare'])
jt = tt(.5); put('sfx', np.tanh((lp(rs.randn(len(jt)), 400) * np.exp(-jt / .15) + hp(rs.randn(len(jt)), 3000) * np.exp(-jt / .06) * .6) * 3) * .7, T['scare'])
put('sfx', chomp(), T['chomp'], 1.3); put('sfx', thud(2.5), T['chomp'])

# music
groove = [67, 71, 74, 71, 72, 71, 67, 64]; b8 = beat / 2; tp = e(0) + .05; k = 0
while tp < s(6) - .05:                                       # cheerful beach marimba (it's fine. totally fine.)
    put('music', marimba(groove[k % 8]), tp, .9); put('music', marimba(groove[k % 8] + 4, .25), tp, .35) if k % 2 else None
    if k % 4 == 0: put('music', marimba(groove[k % 8] - 12, .5), tp, .9)
    tp += b8; k += 1
tp = s(6) - .02; k = 0                                         # tense low pulse while he circles
while tp < s(9) - .1: d = tt(.22); put('music', lp(np.sign(np.sin(2 * np.pi * hz(38 if k % 4 < 3 else 39) * d)), 400) * np.exp(-d / .12) * .35, tp); tp += .19 + .05 * (k % 2 == 0); k += 1
chipm = [72, 76, 79, 84, 79, 76, 72, 67]; tp = s(9) + .1; k = 0
while tp < e(11) - .15: put('music', chip(chipm[k % 8]), tp); put('music', chip(chipm[k % 8] - 24, .1), tp, .7); tp += .13; k += 1
tp = s(12); k = 0
while tp < T['punch'] - .05: d = tt(.22); put('music', lp(np.sign(np.sin(2 * np.pi * hz(40) * d)), 400) * np.exp(-d / .12) * .3, tp); tp += .3 - .015 * k; k += 1
music_section(T['swim'] - .05, T['reveal'] - .05, 1.15)
shanty = [62, 66, 69, 66, 64, 67, 71, 67, 62, 66, 69, 74, 73, 69, 66, 62]; tp = T['captain'] - .05; k = 0
while tp < s(29) - .1: put('music', marimba(shanty[k % 16], .3), tp, .8); put('music', marimba(shanty[k % 16] - 12, .4), tp, .5) if k % 2 == 0 else None; tp += .16; k += 1

# mix (same levels as the gorilla mix the user approved)
END = T['black'] + 1.3; N2 = int(END * SR); v = tracks['voice'][:N2]; sx = tracks['sfx'][:N2]; m = tracks['music'][:N2]
venv = lp(np.abs(v), 6); duck = 1 - .7 * np.clip(venv / .05, 0, 1); sduck = 1 - .6 * np.clip(venv / .05, 0, 1)
sx = np.tanh(sx * 1.5) / 1.5
mix = v * 1.3 + sx * .35 * sduck + m * .22 * duck
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix *= .95 / np.abs(mix).max()
f0 = int((T['black'] + .7) * SR); mix[f0:] *= np.linspace(1, 0, len(mix) - f0) ** 2
sf.write('build/mix.wav', mix, SR)
sp = np.concatenate([mix[int(x['s'] * SR):int(x['e'] * SR)] for x in S]); print('speech avg %.1f dB' % (20 * np.log10(np.sqrt((sp ** 2).mean()))))
for a, b, l in [(0, 1.1, 'hook'), (12.8, 13.2, 'punch'), (15.3, 17, 'swim'), (T['scare'], T['chomp'] + .3, 'scare')]:
    x = mix[int(a * SR):int(b * SR)]; print(f'{l:8s} {20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9):6.1f} dB')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'build/mix.wav', '-b:a', '160k', 'out/shark_full_audio.mp3'], check=True)
print('done', round(len(mix) / SR, 2), T)
