"""Cherry motion test (10 s): idle life -> waves hello -> walks to camera -> dances and claps on the beat -> jumps and cheers.
Shows off the anim.py layers.   python3 motion_test.py
env: OUT (../build/motion/frames), ENGINE (CYCLES | WORKBENCH for a fast playblast), START, END, STEP, FRAMES, W, H, SAMPLES"""
import os, sys, json, math
import numpy as np
os.environ.setdefault('SAMPLES', '20')
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from char_scene import Char, stage, aim_cam, sc
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from cove import cove, set_rays
from anim import Pigtails, Actor, Frame, Keys, keyf, sides, A, CURL, ss, ease_io, ease_out, back_out, lerp, nrm, damp, fbm

NB = os.path.join(HERE, '..'); FPS, DUR, BPM = 24, 10.0, 120; NF = int(DUR * FPS)
OUT = os.environ.get('OUT', os.path.join(NB, 'build', 'motion', 'frames')); os.makedirs(OUT, exist_ok=True)
W, H = int(os.environ.get('W', 1280)), int(os.environ.get('H', 720)); ENGINE = os.environ.get('ENGINE', 'CYCLES')

girl = Char(dict(id='girl', kind='girl', npz=os.path.join(NB, 'build', 'girl.npz')))
cam = stage([girl]); bpy.data.objects.remove(bpy.data.objects['floor'])
BG, BGM = cove(1.0, wall_y=3.4, exposure=sc.view_settings.exposure, zc=.75, width=9, height=5.5)
r = sc.render; r.film_transparent = False; r.use_persistent_data = True; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
r.image_settings.color_mode = 'RGB'
if ENGINE == 'WORKBENCH':
    r.engine = 'BLENDER_WORKBENCH'; sh = sc.display.shading; sh.light = 'STUDIO'; sh.color_type = 'MATERIAL'; sh.show_shadows = True; sh.show_cavity = False
    sc.view_settings.exposure = 0; sc.display.render_aa = 'FXAA'
    for m in bpy.data.materials:                                         # viewport colours = the real base colours
        b = m.node_tree.nodes.get('Principled BSDF') if m.use_nodes and m.node_tree else None
        if b:
            col = b.inputs['Base Color'].default_value
            if b.inputs['Base Color'].is_linked:
                mix = b.inputs['Base Color'].links[0].from_node
                col = mix.inputs['A'].default_value if 'A' in mix.inputs else mix.color_ramp.elements[0].color if hasattr(mix, 'color_ramp') else col
            m.diffuse_color = tuple(col)
CH = Actor(girl, loc=(0, .55, 0), seed=3); PIG = Pigtails(CH)

# ---------------- the performance ----------------
T_WAVE, T_WALK, T_STOP, T_DANCE, T_JUMP = 1.2, 3.3, 5.3, 5.6, 8.45
walk_w = lambda t: ss(T_WALK - .15, T_WALK + .2, t) * (1 - ss(T_STOP - .25, T_STOP + .1, t))
SPEED = CH.walk_speed(2.2, .42)
def y_at(t):
    """distance walked toward the camera (integral of speed * weight)"""
    n = 60; ts = np.linspace(T_WALK - .15, min(t, T_STOP + .1), n) if t > T_WALK - .15 else np.array([t, t])
    return float(np.trapezoid([walk_w(x) for x in ts], ts)) * SPEED
def perform(t):
    F = Frame(); F.P = CH.base(); F.loc = CH.home.copy(); F.vis = 'smile'
    # 1. wave hello (anticipation: a little dip + head tilt first)
    ww = ss(T_WAVE, T_WAVE + .35, t) * (1 - ss(T_WALK - .45, T_WALK - .1, t))
    if ww > 0:
        k = (t - T_WAVE) / .35; pre = -.12 * math.sin(math.pi * min(1, k * 1.4)) if k < .7 else 0
        F.loc[2] += pre * .03; CH.wave(F, t - T_WAVE, back_out(min(1, ww * 1.0), 1.6) if ww < 1 else 1.0, 'L', 2.6)
        F.vis = 'grin' if T_WAVE + .25 < t < T_WALK - .3 else F.vis
        F.brow = ss(T_WAVE, T_WAVE + .2, t) * (1 - ss(T_WALK - .5, T_WALK - .2, t))
    # 2. walk toward the camera
    wk = walk_w(t)
    if wk > 0: CH.walk(F, t - T_WALK, wk, 2.2, .42)
    F.loc[1] -= y_at(t)
    # stop: little settle wobble
    if t > T_STOP - .1: F.loc[2] -= .006 * damp(t - T_STOP, 2.5, 5) * CH.h
    # 3. dance: groove + clap on every beat, then arm pumps
    dz = ss(T_DANCE, T_DANCE + .3, t) * (1 - ss(T_JUMP - .35, T_JUMP - .15, t))
    if dz > 0:
        CH.groove(F, t, BPM, dz, T_DANCE)
        cw = dz * (1 - ss(7.0, 7.25, t)); CH.clap(F, t, cw, BPM, T_DANCE + .25, 1.0)
        pw = dz * ss(7.0, 7.25, t)
        if pw > 0:                                                                    # arm pumps, one arm up on each beat
            ph = (t - T_DANCE) * BPM / 60 * math.pi
            for s, sd in ((1, 'L'), (-1, 'R')):
                u = .5 + .5 * math.cos(ph + (0 if s > 0 else math.pi))
                D = CH.blend(sides(A['bent'], False if sd == 'L' else 'R'), sides(A['up'], False if sd == 'L' else 'R'), u)
                F.P = CH.blend(F.P, {**F.P, **D}, pw)
            for sd in 'LR': F.curl[sd] = list(CURL['soft'])
        F.vis = 'grin'; F.brow = .5 * dz * (.5 + .5 * math.cos((t - T_DANCE) * BPM / 60 * math.pi * 2))
    # 4. jump + cheer
    CH.jump(F, t, T_JUMP, height=.13, air=.42, crouch=.06)
    if t > T_JUMP - .16:
        F.vis = 'ee' if t < T_JUMP else 'ah' if t < T_JUMP + .7 else 'grin'
        F.brow = 1.0 if t > T_JUMP - .05 else .4
        if t > T_JUMP + .44:                                                          # land into a big V, hold it
            v = ss(T_JUMP + .44, T_JUMP + .7, t); F.P = CH.arms(F.P, 'v', v); F.curl = {'L': list(CURL['open']), 'R': list(CURL['open'])}
            F.happy_eyes = t > T_JUMP + .9
    return CH.life(F, t, 1.0)

def frame(f):
    t = f / FPS; F = CH.lagged(perform, t); CH.apply(F, cam)
    if os.environ.get('PIGTAILS', '1') == '1': PIG.apply(perform, t)
    # camera: medium shot that eases back as she walks in, then a gentle push in for the jump
    by = F.loc[1]; push = ease_io((t - 7.6) / 1.6)
    lift = .45 * max(0.0, F.loc[2] - CH.home[2])                                        # camera rises a little with a jump
    loc = Vector((lerp(.15, .05, push), by - 3.0 + .35 * push, .66 + lift)); tgt = Vector((0, by, .55 + lift))
    aim_cam(cam, loc, tgt, 45); set_rays(BGM, t * .1); bpy.context.view_layer.update()
    return F

START = int(os.environ.get('START', 0)); END = int(os.environ.get('END', NF - 1)); STEP = int(os.environ.get('STEP', 1))
FRAMES = [int(x) for x in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(START, END + 1, STEP)
tpath = os.path.join(OUT, 'track.json'); track = json.load(open(tpath)) if os.path.exists(tpath) else {}
for f in FRAMES:
    frame(f)
    p = world_to_camera_view(sc, cam, girl.headrig.matrix_world.translation); track[str(f)] = {'girl': [round(p.x, 4), round(1 - p.y, 4)]}
    r.filepath = os.path.join(OUT, f'{f:04d}.png'); bpy.ops.render.render(write_still=True)
    print('FRAME', f, flush=True); json.dump(track, open(tpath, 'w'))
