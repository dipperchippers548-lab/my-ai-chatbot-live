"""Render every view for the character sheet and compose it. python3 sheet.py NPZ OUT.jpg"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
NPZ, OUT = sys.argv[1], sys.argv[2]; R = os.path.join(os.path.dirname(OUT), 'sheet_r')
HC = [0, 0, .74]
views = [{"name": "hero", "pose": "wave", "vis": "grin", "w": 900, "h": 1180, "cam": [0.75, -2.3, 0.95], "target": [0, 0, .58], "lens": 50, "rot": 0, "look": [6, 2]}]
for n, rot in (("front", 0), ("q34", 35), ("side", 90), ("back", 180)):
    views.append({"name": n, "vis": "smile", "w": 330, "h": 600, "rot": rot, "cam": [0, -6, .57], "target": [0, 0, .57], "ortho": 1.22})
faces = [("Smile", {"vis": "smile"}), ("Big happy", {"vis": "grin"}), ('Singing "ah"', {"vis": "ah"}), ('Singing "oo"', {"vis": "oo"}), ("Blink", {"vis": "smile", "blink": 1})]
for i, (lab, f) in enumerate(faces):
    views.append({"name": f"face{i}", "w": 330, "h": 330, "rot": 8, "cam": [0.12, -1.5, .8], "target": [0, 0, .765], "lens": 80, **f})
if not os.environ.get('SKIP'):
    subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'girl_scene.py'), NPZ, R, json.dumps(views)], check=True, stdout=subprocess.DEVNULL)
W, H = 2400, 1400; img = Image.new('RGB', (W, H)); d = ImageDraw.Draw(img)
for y in range(H): d.line([(0, y), (W, y)], fill=(int(234 + (255 - 234) * y / H), int(245 - 1 * y / H), int(255 - 21 * y / H)))
F = '/home/user/my-ai-chatbot-live/nursery/node_modules/@fontsource/nunito/files/'
def font(sz, wt=900):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',):
        if os.path.exists(p): return ImageFont.truetype(p, sz)
    return ImageFont.load_default()
def card(x, y, w, h, fill, label=None):
    d.rounded_rectangle([x, y, x + w, y + h], 28, fill=fill)
    if label: d.text((x + 20, y + 14), label, fill=(91, 107, 134), font=font(24))
def put(name, x, y):
    im = Image.open(os.path.join(R, name + '.png')); img.paste(im, (x, y), im)
d.text((60, 36), "Main character  -  draft 4 (LooLoo-style)", fill=(255, 79, 99), font=font(52))
hero = Image.new('RGB', (900, 1240)); hd = ImageDraw.Draw(hero)
for yy in range(1240): hd.line([(0, yy), (900, yy)], fill=(int(70 + 60 * yy / 1240), int(185 + 40 * yy / 1240), 248))
for cx, cy, rr in ((150, 260, 210), (760, 420, 260), (420, 1060, 300)): hd.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(118, 208, 250))
mask = Image.new('L', (900, 1240), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, 899, 1239], 28, fill=255); img.paste(hero, (40, 120), mask); put('hero', 40, 150)
for i, (n, lab) in enumerate((("front", "Front"), ("q34", "3/4"), ("side", "Side"), ("back", "Back"))):
    x = 980 + i * 350; card(x, 120, 330, 640, (255, 255, 255), lab); put(n, x, 160)
for i, (lab, _) in enumerate(faces):
    x = 980 + i * 280 - (0 if i < 4 else 0); x = 980 + i * 276
    card(x, 790, 262, 360, (255, 255, 255), lab)
    im = Image.open(os.path.join(R, f'face{i}.png')).crop((34, 20, 296, 330)); img.paste(im, (x, 838), im)
pal = [('#f6c19c', 'skin'), ('#8a4626', 'hair'), ('#ff4f63', 'dress'), ('#ffc928', 'bobbles'), ('#7d4a22', 'eyes'), ('#fbfbf8', 'collar')]
for i, (c, lab) in enumerate(pal):
    x = 1000 + i * 235; d.ellipse([x, 1200, x + 56, 1256], fill=c, outline=(200, 214, 230), width=3); d.text((x + 66, 1214), lab, fill=(91, 107, 134), font=font(20))
img.save(OUT, quality=92); print('saved', OUT)
