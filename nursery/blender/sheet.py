"""Render every view for a character sheet and compose it.
python3 sheet.py KIND NPZ OUT.jpg "Title"      (KIND = girl | mom | dad)"""
import json, os, subprocess, sys, importlib.util
from PIL import Image, ImageDraw, ImageFont
KIND, NPZ, OUT, TITLE = sys.argv[1:5]
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
if KIND == 'girl':
    import girl_shapes as GS
else:
    os.environ['CHAR'] = KIND; sp = importlib.util.spec_from_file_location('shapes', os.path.join(HERE, 'adult_shapes.py')); GS = importlib.util.module_from_spec(sp); sp.loader.exec_module(GS)
S = GS.SCENE; k = S['height']                                               # framing scales with height (girl = 1.0)
hz = float(GS.HC[2]) + S['head_lift']; hr = float(GS.CRAN_R[0]) * S['head_scale'] / (.205 * 1.12)   # head centre, head size vs the girl's
R = os.path.join(os.path.dirname(OUT), f'sheet_r_{KIND}')
views = [{"name": "hero", "pose": "wave", "vis": "grin", "w": 900, "h": 1180, "cam": [0.75 * k, -2.3 * k, 0.95 * k], "target": [0, 0, .58 * k], "lens": 50, "look": [6, 2]}]
for n, rot in (("front", 0), ("q34", 35), ("side", 90), ("back", 180)):
    views.append({"name": n, "vis": "smile", "w": 330, "h": 600, "rot": rot, "cam": [0, -6 * k, .57 * k], "target": [0, 0, .57 * k], "ortho": 1.22 * k})
faces = [("Smile", {"vis": "smile"}), ("Big happy", {"vis": "grin"}), ('Singing "ah"', {"vis": "ah"}), ('Singing "oo"', {"vis": "oo"}), ("Blink", {"vis": "smile", "blink": 1})]
for i, (lab, f) in enumerate(faces):
    views.append({"name": f"face{i}", "w": 330, "h": 330, "rot": 8, "cam": [0.12 * hr, -1.5 * hr, hz + .035 * hr], "target": [0, 0, hz + .004 * hr], "lens": 80, **f})
if not os.environ.get('SKIP'):
    chars = [{"id": KIND, "kind": KIND, "npz": NPZ}]
    subprocess.run([sys.executable, os.path.join(HERE, 'char_scene.py'), json.dumps(chars), R, json.dumps(views)], check=True, stdout=subprocess.DEVNULL)
BG = {'girl': ((70, 185, 248), (130, 225, 248), (118, 208, 250)), 'mom': ((176, 132, 246), (246, 170, 214), (200, 160, 250)),
      'dad': ((92, 200, 140), (190, 232, 120), (140, 220, 150))}[KIND]
W, H = 2400, 1400; img = Image.new('RGB', (W, H)); d = ImageDraw.Draw(img)
for y in range(H): d.line([(0, y), (W, y)], fill=(int(234 + (255 - 234) * y / H), int(245 - 1 * y / H), int(255 - 21 * y / H)))
def font(sz):
    p = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
    return ImageFont.truetype(p, sz) if os.path.exists(p) else ImageFont.load_default()
def card(x, y, w, h, fill, label=None):
    d.rounded_rectangle([x, y, x + w, y + h], 28, fill=fill)
    if label: d.text((x + 20, y + 14), label, fill=(91, 107, 134), font=font(24))
def put(name, x, y):
    im = Image.open(os.path.join(R, name + '.png')); img.paste(im, (x, y), im)
d.text((60, 36), TITLE, fill=(255, 79, 99), font=font(52))
hero = Image.new('RGB', (900, 1240)); hd = ImageDraw.Draw(hero); c0, c1, cc = BG
for yy in range(1240): t = yy / 1240; hd.line([(0, yy), (900, yy)], fill=tuple(int(c0[i] + (c1[i] - c0[i]) * t) for i in range(3)))
for cx, cy, rr in ((150, 260, 210), (760, 420, 260), (420, 1060, 300)): hd.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=cc)
mask = Image.new('L', (900, 1240), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, 899, 1239], 28, fill=255); img.paste(hero, (40, 120), mask); put('hero', 40, 150)
for i, (n, lab) in enumerate((("front", "Front"), ("q34", "3/4"), ("side", "Side"), ("back", "Back"))):
    x = 980 + i * 350; card(x, 120, 330, 640, (255, 255, 255), lab); put(n, x, 160)
for i, (lab, _) in enumerate(faces):
    x = 980 + i * 276; card(x, 790, 262, 360, (255, 255, 255), lab)
    im = Image.open(os.path.join(R, f'face{i}.png')).crop((34, 20, 296, 330)); img.paste(im, (x, 838), im)
for i, (c, lab) in enumerate(S['palette']):
    x = 1000 + i * 235; d.ellipse([x, 1200, x + 56, 1256], fill=c, outline=(200, 214, 230), width=3); d.text((x + 66, 1214), lab, fill=(91, 107, 134), font=font(20))
img.save(OUT, quality=92); print('saved', OUT)
