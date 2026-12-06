"""Gorilla soundtrack: the user's voiceover (pauses removed, 1.3x, pitch kept) + synthesized SFX + original music.
Reuses the bear-short sound library. Timeline: audio/user/segments_fast.json. Output: out/gorilla_full_audio.mp3"""
import json, subprocess, numpy as np, soundfile as sf
src = open('../bear-short/src/audio.py').read().split('\n')
exec('\n'.join(src[:84]).replace('DUR = 29.4', 'DUR = 30.4'))          # helpers, sfx, drums, music_section
exec('\n'.join(src[89:141]))                                           # roar, boom, ding, tweets, bigstep ...
rs = np.random.RandomState(11)

def scratch():
    t = tt(.35); f = 300 + 900 * np.abs(np.sin(2 * np.pi * 4.5 * t)); ph = np.cumsum(2 * np.pi * f / SR)
    return bp(np.sign(np.sin(ph)) * .6 + rs.randn(len(t)) * .5, 300, 4000) * np.exp(-t / .2) * .6
def marimba(m, d=.35):
    t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / .02)) * np.exp(-t / .12) * .25
def bongo(hi): t = tt(.2); f = (330 if hi else 220) * (1 + .3 * np.exp(-t / .01)); return np.sin(2 * np.pi * f * t) * np.exp(-t / .06) * .35
def chip(m, d=.12): t = tt(d); return np.sign(np.sin(2 * np.pi * hz(m) * t)) * .08 * (t < d * .85)
def tap(): t = tt(.12); return (np.sin(2 * np.pi * 140 * t) * .6 + lp(rs.randn(len(t)), 900) * .4) * np.exp(-t / .03) * .5
def drumthump(): t = tt(.3); return np.tanh(3 * np.sin(2 * np.pi * (70 + 60 * np.exp(-t / .02)) * t) * np.exp(-t / .1)) * .9
def munch():
    t = tt(.12); return bp(rs.randn(len(t)), 800, 5000) * np.exp(-t / .03) * .5 + np.sin(2 * np.pi * 120 * t) * np.exp(-t / .04) * .3
def chomp():
    t = tt(.5); crunch = sum(bp(rs.randn(len(t)), 1500, 8000) * np.exp(-np.maximum(0, t - k * .045) / .02) * (t >= k * .045) for k in range(6))
    return np.tanh((crunch * .6 + np.sin(2 * np.pi * (90 + 120 * np.exp(-t / .03)) * t) * np.exp(-t / .12)) * 2) * .8
def gulp(): t = tt(.3); f = 500 - 350 * t / .3; return np.sin(np.cumsum(2 * np.pi * f / SR)) * np.sin(np.pi * t / .3) * .4
def trombone():
    out = []
    for m, d in ((58, .35), (57, .35), (56, .35), (55, 1.0)):
        t = tt(d); f = hz(m) * (1 + (.012 * np.sin(2 * np.pi * 6 * t) if d > .5 else 0)); ph = np.cumsum(2 * np.pi * f / SR)
        out.append(lp(sum(np.sin(k * ph) / k for k in range(1, 8)), 1800) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .08) * .22)
    return np.concatenate(out)
def bonk(): t = tt(.3); return np.sin(2 * np.pi * (600 - 300 * t / .3) * t) * np.exp(-t / .08) * .5
def notif():
    a = tt(.12); b = tt(.3); return np.concatenate([np.sin(2 * np.pi * 1320 * a) * np.exp(-a / .05), np.sin(2 * np.pi * 1760 * b) * np.exp(-b / .1)]) * .35
def drone(d):
    t = tt(d); x = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * .3 * t)) for f in (36.7, 55, 73.4, 77.8)) * .15
    return (x + lp(rs.randn(len(t)), 200) * .1) * np.minimum(1, t / .6)

S = json.load(open('audio/user/segments_fast.json')); s = lambda i: S[i]['s']; e = lambda i: S[i]['e']
v, sr = sf.read('audio/user/voiceover_fast.wav'); v = v.mean(1) if v.ndim > 1 else v; put('voice', v / np.abs(v).max() * .9, 0)

# hook: fist at camera + record scratch
put('sfx', roar(.9, 58, .5), 0.0); put('sfx', whoosh(.3, 300, 4000), .05); put('sfx', thud(1.2), .35); put('sfx', scratch(), e(0) - .05, .9)
# jungle ambience under the calm parts
t = tt(DUR); amb = lp(rs.randn(len(t)), 700) * .025 + bp(rs.randn(len(t)), 4000, 7000) * .01 * (1 + np.sin(2 * np.pi * 7 * t))
put('sfx', amb * (((t > e(0)) & (t < s(24))) | ((t > s(29)) & (t < s(31)))), 0)
for b0 in (1.3, 2.6, 6.2, 9.0, 12.2, 14.9):
    for j in range(3): tb = tt(.07); put('sfx', np.sin(2 * np.pi * (3000 + 1600 * tb / .07) * tb) * np.sin(np.pi * tb / .07) * .05, b0 + j * .1)
# weak chest pats, then the real chest beat + roar
for k in range(3): put('sfx', tap(), s(4) + .2 + k * .18, .7)
put('sfx', tap(), s(5) + .1, .6); put('sfx', tap(), s(6) + .05, .7); put('sfx', tap(), s(6) + .2, .7)
for k in range(10): put('sfx', drumthump(), e(6) + .02 + k * .085, .9)
put('sfx', roar(1.1, 60, .45), e(6) + .55)
for k in range(4): put('sfx', bigstep(), s(9) + k * .3, .25)
# fun fact stats card
put('sfx', whoosh(.25, 600, 3500), s(10) - .1); put('sfx', ding(), s(10), .9); put('sfx', bonk(), e(13) - .05, .8)
# banana + chomp
put('sfx', pop(), s(15) + .55, .8); put('sfx', whoosh(.2, 1000, 3000), s(15) + .3, .5)
for k in range(5): put('sfx', munch(), s(17) + k * .11, .7)
put('sfx', chomp(), e(17) - .05, 1.0); put('sfx', growl(.4, 90, 25, .5), s(18) + .1); put('sfx', gulp(), e(19) - .1, .9)
put('sfx', trombone(), e(22) - .05, .9)
# chase
for k in range(int((s(26) - s(24)) / .27)): put('sfx', bigstep(), s(24) + k * .27, .33); put('sfx', step(), s(24) + k * .27, .45)
for k in range(5): put('sfx', breath(.25), s(24) + .2 + k * .55, .5)
put('sfx', roar(.8, 62, .4), s(25) + .4); put('sfx', growl(.6, 75, 25, .7), s(26) + .1)
# boulder throw + slow-mo dodge + crash
put('sfx', roar(.7, 58, .4), s(26)); put('sfx', whoosh(.5, 200, 1500), s(27) - .2, 1.0); put('sfx', whoosh(1.0, 1200, 150), s(28), 1.0)
put('sfx', boom() * .7, e(28) - .02, .9); put('sfx', thud(2.0), e(28)); put('sfx', thud(1.0), e(28) + .15)
put('sfx', tweets(1.5), s(29) + .1, .9)
# vlog + subscribe + ominous + jumpscare
put('sfx', notif(), s(32) + .1, 1.0)
put('sfx', drone(e(33) - s(33) + .2), s(33) - .1, .9)
# jumpscare: gorilla pops up WITH A GRENADE LAUNCHER -> scream -> thoonk -> KABOOM -> black
def thoonk():
    t = tt(.35); return np.tanh((np.sin(2 * np.pi * (55 + 140 * np.exp(-t / .015)) * t) * np.exp(-t / .07) + bp(rs.randn(len(t)), 200, 2500) * np.exp(-t / .03) * .8) * 2.5) * .9
def whistle_short(d): t = tt(d); return np.sin(np.cumsum(2 * np.pi * (2400 - 1200 * t / d) / SR)) * np.minimum(1, t / .03) * .12
SCARE = s(34) - .05; FIRE = e(34) - .35; BOOM = FIRE + .28
put('sfx', clunk(), SCARE - .3, 1.0); put('sfx', pump(), SCARE - .12, .9)                         # cocking it in the dark
put('sfx', roar(.6, 55, .8), SCARE)                                                              # jumpscare
jt = tt(.5); put('sfx', np.tanh((lp(rs.randn(len(jt)), 400) * np.exp(-jt / .15) + hp(rs.randn(len(jt)), 3000) * np.exp(-jt / .06) * .6) * 3) * .7, SCARE)
put('sfx', thoonk(), FIRE, 1.1); put('sfx', whistle_short(.26), FIRE + .02, 1.0)
put('sfx', boom(), BOOM, 1.3); put('sfx', thud(2.5), BOOM)
bt = tt(1.6); put('sfx', np.tanh(lp(rs.randn(len(bt)), 250) * np.exp(-bt / .4) * 4) * .6, BOOM)

# music
music_section(0.0, e(0) - .05, 1.2)
groove = [62, 65, 69, 65, 67, 65, 62, 60]; b8 = beat / 2; tp = e(0) + .1; k = 0
while tp < s(24) - .1:                                    # jungle marimba + bongos (pauses for the chest beat)
    if not (e(6) - .05 < tp < s(9) + .3) and not (s(10) - .05 < tp < e(13)):
        put('music', marimba(groove[k % 8]), tp, 1.0); put('music', bongo(k % 2 == 0), tp, .5 if k % 2 == 0 else .3)
        if k % 4 == 0: put('music', marimba(groove[k % 8] - 12, .5), tp, .9)
    tp += b8; k += 1
chipm = [72, 76, 79, 84, 79, 76, 72, 67]; tp = s(10) + .1; k = 0
while tp < e(13) - .1: put('music', chip(chipm[k % 8]), tp); put('music', chip(chipm[k % 8] - 24, .1), tp, .7); tp += .13; k += 1
music_section(s(24) - .05, e(28) - .05, 1.15)
d = tt(2.4); pad = sum(np.sin(2 * np.pi * hz(m) * d) for m in (50, 57, 62, 65)) * .05; put('music', lp(pad, 1500) * np.minimum(1, d / .1) * np.minimum(1, (2.4 - d) / .4), s(27) + .2)
ukes = [(67, 71, 74), (69, 72, 76), (65, 69, 72), (67, 71, 74)]; tp = s(31) - .05; k = 0
while tp < s(33) - .1:                                    # chirpy vlog jingle
    for m in ukes[(k // 4) % 4]: put('music', marimba(m, .25), tp, .55)
    put('music', bongo(k % 2 == 0), tp, .3); tp += b8 * .9; k += 1

# mix
N2 = int((BOOM + 1.5) * SR); v = tracks['voice'][:N2]; sx = tracks['sfx'][:N2]; m = tracks['music'][:N2]
venv = lp(np.abs(v), 6); duck = 1 - .7 * np.clip(venv / .05, 0, 1); sduck = 1 - .6 * np.clip(venv / .05, 0, 1)
sx = np.tanh(sx * 1.5) / 1.5   # squash loud sfx peaks so they can't bury the voice
mix = v * 1.3 + sx * .35 * sduck + m * .22 * duck
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix *= .95 / np.abs(mix).max()
f0 = int((BOOM + .9) * SR); mix[f0:] *= np.linspace(1, 0, len(mix) - f0) ** 2   # ring out to black
sf.write('build/mix.wav', mix, SR)
for a, b, l in [(0, 1.1, 'hook'), (2, 3.2, 'voice'), (4.75, 5.7, 'chestbeat'), (7.8, 10.9, 'stats'), (13.4, 14.1, 'chomp'), (18.8, 22, 'chase'), (23.1, 23.6, 'crash'), (25.7, 27.2, 'vlog'), (28.6, 29.3, 'scare'), (29.8, 30.6, 'kaboom')]:
    x = mix[int(a * SR):int(b * SR)]; print(f'{l:10s} {20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9):6.1f} dB')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'build/mix.wav', '-b:a', '160k', 'out/gorilla_full_audio.mp3'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'audio/user/voiceover_fast.wav', '-b:a', '128k', 'out/gorilla_voiceover_fast.mp3'], check=True)
print('done', round(len(mix) / SR, 2))
