"""Quick lyric preview video of the song (for listening/approval before animation). -> ../out/<name>_song_preview.mp4"""
import os, sys, json, subprocess, importlib
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); sys.path.insert(0, HERE)
NAME = sys.argv[1] if len(sys.argv) > 1 else 'yespapa'; song = importlib.import_module(NAME)
tl = json.load(open('build/timeline.json')); FPS = 12; W, H = 1280, 720
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
fb, fm, fs = F(64), F(34), F(26)
COL = {'cherry': (232, 62, 90), 'papa': (40, 110, 200), 'mommy': (150, 70, 190)}
NAMEC = {'cherry': 'Cherry', 'papa': 'Papa', 'mommy': 'Mommy'}
LABEL = {'intro': 'Intro (sneaky tiptoe)', 'break1': 'Dance break', 'break2': 'Dance break', 'break3': 'Dance break (key change next)', 'outro': 'Outro'}
os.makedirs('build/lyr', exist_ok=True)
lines = tl['lines']; words = tl['words']
def who_col(who): return COL[who.split('+')[0]] if '+' not in who else (230, 140, 30)
def who_name(who): return ' + '.join(NAMEC[w] for w in who.split('+'))
n = int(tl['dur'] * FPS)
for f in range(n):
    t = f / FPS; im = Image.new('RGB', (W, H), (255, 248, 232)); d = ImageDraw.Draw(im)
    sec = next((s for s in tl['sections'] if s['t0'] <= t < s['t1']), tl['sections'][-1])
    d.text((40, 30), 'Cherry, Cherry, Yes Papa  -  song preview', font=fs, fill=(120, 100, 90))
    d.text((40, 66), f"{sec['name'].upper()}   bar {int((t - tl['pre']) / (4 * tl['beat'])) + 1}", font=fs, fill=(170, 150, 140))
    cur = next((L for L in lines if L['t0'] <= t < L['t1']), None)
    if cur:
        d.text((W // 2, 250), who_name(cur['who']), font=fm, fill=who_col(cur['who']), anchor='mm')
        ws = [w for w in words if cur['t0'] - .05 <= w['s'] < cur['t1'] and not w.get('spoken')]
        seen = []; uniq = []
        for w in ws:
            if (w['w'], round(w['s'], 1)) not in seen: seen.append((w['w'], round(w['s'], 1))); uniq.append(w)
        txt = cur['text'].split(); x0 = W // 2 - d.textlength(cur['text'], font=fb) / 2; x = x0
        for k, tk in enumerate(txt):
            on = k < len(uniq) and t >= uniq[k]['s'] - .02
            d.text((x, 360), tk, font=fb, fill=who_col(cur['who']) if on else (200, 190, 185), anchor='lm'); x += d.textlength(tk + ' ', font=fb)
        nxt = next((L for L in lines if L['t0'] >= cur['t1'] - 1e-3), None)
        if nxt and nxt['t0'] - cur['t1'] < .1: d.text((W // 2, 470), f"next: {nxt['text']}", font=fs, fill=(190, 180, 175), anchor='mm')
    else:
        d.text((W // 2, 330), LABEL.get(sec['name'], ''), font=fm, fill=(200, 120, 60), anchor='mm')
    sp = next((s for s in tl['spoken'] if s['t'] <= t < s['t'] + 1.6), None)
    if sp: d.text((W // 2, 420), f"{NAMEC[sp['who']]}: \"{sp['text']}\"", font=fm, fill=COL[sp['who']], anchor='mm')
    ev = [e for e in tl['events'] if e['t'] <= t < e['t'] + .5]
    if ev: d.text((W - 40, H - 50), '  '.join(f"[{e['kind']}]" for e in ev), font=fs, fill=(150, 150, 150), anchor='rm')
    bx = 40 + (W - 80) * t / tl['dur']; d.rectangle((40, H - 20, W - 40, H - 14), fill=(235, 225, 215)); d.rectangle((40, H - 20, bx, H - 14), fill=(232, 62, 90))
    im.save(f'build/lyr/{f:05d}.png')
out = f'../out/{NAME}_song_preview.mp4'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', 'build/lyr/%05d.png', '-i', 'build/mix.wav', '-c:v', 'libx264', '-crf', '20',
                '-pix_fmt', 'yuv420p', '-r', '24', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
print('saved', out)
