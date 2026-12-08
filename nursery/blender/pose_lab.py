"""Pose lab: every gesture shape in anim.A on one contact sheet (front + 3/4), fast Workbench renders, for tuning poses by eye.
python3 pose_lab.py [KIND] [OUT.png]       env: POSES=name,name,...  (default all)"""
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from char_scene import Char, stage, aim_cam, sc
import bpy
from anim import Actor, Frame, A, CURL, sides
from PIL import Image, ImageDraw
NB = os.path.join(HERE, '..'); KIND = sys.argv[1] if len(sys.argv) > 1 else 'girl'
OUTP = sys.argv[2] if len(sys.argv) > 2 else os.path.join(NB, 'build', 'pose_lab.png')
c = Char(dict(id=KIND, kind=KIND, npz=os.path.join(NB, 'build', f'{KIND}.npz'))); cam = stage([c])
r = sc.render; r.engine = 'BLENDER_WORKBENCH'; sc.display.render_aa = 'FXAA'; sc.view_settings.exposure = 0; r.film_transparent = False
sh = sc.display.shading; sh.light = 'STUDIO'; sh.color_type = 'MATERIAL'; sh.show_shadows = False
for m in bpy.data.materials:
    b = m.node_tree.nodes.get('Principled BSDF') if m.use_nodes and m.node_tree else None
    if b and not b.inputs['Base Color'].is_linked: m.diffuse_color = tuple(b.inputs['Base Color'].default_value)
    elif b: m.diffuse_color = (1, 1, 1, 1) if m.name == 'eye' else (1, .62, .5, 1)
Z = float(os.environ.get('ZOOM', 1)); r.resolution_x = r.resolution_y = 300; r.image_settings.color_mode = 'RGB'
act = Actor(c); H = c.S['height']
names = os.environ['POSES'].split(',') if os.environ.get('POSES') else list(A)
CURLS = {'clap_o': 'flat', 'clap_c': 'flat', 'point': (.05, -.1, 0), 'up': 'open', 'v': 'open', 'open': 'open', 'shrug': 'open', 'reach': 'open'}
tiles = []
for n in names:
    F = Frame(); F.P = act.arms(act.base(), n); cu = CURLS.get(n, 'relaxed'); cu = CURL[cu] if isinstance(cu, str) else cu
    F.curl = {'L': list(cu), 'R': list(cu)}
    row = []
    for view, loc in (('front', (0, -3.2 * H / Z, .62 * H)), ('3q', (2.2 * H / Z, -2.4 * H / Z, .75 * H))):
        act.apply(F, cam); aim_cam(cam, loc, (0, 0, (.55 + .12 * (Z > 1)) * H), 60)
        r.filepath = f'/tmp/_pl_{view}.png'; bpy.ops.render.render(write_still=True); im = Image.open(r.filepath).convert('RGB')
        ImageDraw.Draw(im).text((6, 6), f'{n} {view}', fill=(0, 0, 0)); row.append(im)
    tiles.append(row)
cols = 4; S = Image.new('RGB', (600 * cols, 300 * ((len(tiles) + cols - 1) // cols)), 'white')
for i, (a, b) in enumerate(tiles): S.paste(a, ((i % cols) * 600, (i // cols) * 300)); S.paste(b, ((i % cols) * 600 + 300, (i // cols) * 300))
S.save(OUTP); print('saved', OUTP)
