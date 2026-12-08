"""CherryBop intro, shot A (0 s -> start of bar 4): Cherry waves "Hi friends!", Mommy and Daddy pop in, the family sings and dances,
then the camera rushes into the cherry badge on Cherry's dress (match-cut to the logo shot).
python3 intro_a.py      env: OUT (../build/intro/a), START, END, STEP, W, H, SAMPLES
-> OUT/0000.png ...  and OUT/track.json (screen positions for 2D sparkles)"""
import os, sys, json, math
import numpy as np
os.environ.setdefault('SAMPLES', '20')
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import char_scene as cs
from char_scene import Char, stage, aim_cam, sc, POSES
import bpy
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
from cove import cove, set_rays

NB = os.path.join(HERE, '..')
TL = json.load(open(os.path.join(NB, 'intro', 'build', 'timeline.json')))
FPS, BEAT = TL['fps'], TL['beat']; BARS = TL['bars']
def t_of(bar, beat=0.0): return BARS[0] + ((bar - 1) * 4 + beat) * BEAT
T_END = t_of(4); NF_A = int(math.floor(T_END * FPS)) + 1
OUT = os.environ.get('OUT', os.path.join(NB, 'build', 'intro', 'a')); os.makedirs(OUT, exist_ok=True)
W, H = int(os.environ.get('W', 1280)), int(os.environ.get('H', 720))

# ---------------- easing ----------------
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ss(a, b, x): t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t)
def ease_io(t): t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10)
def back_out(t, k=2.2): t = clamp(t) - 1; return 1 + t * t * ((k + 1) * t + k)
def lerp(a, b, t): return a + (b - a) * t
def vlerp(a, b, t): return [lerp(x, y, t) for x, y in zip(a, b)]

# ---------------- cast ----------------
CFG = [dict(id='girl', kind='girl', npz=os.path.join(NB, 'build', 'girl.npz'), loc=[0, -.25, 0], rot=0),
       dict(id='mom', kind='mom', npz=os.path.join(NB, 'build', 'mom.npz'), loc=[-.66, .12, 0], rot=13),
       dict(id='dad', kind='dad', npz=os.path.join(NB, 'build', 'dad.npz'), loc=[.7, .12, 0], rot=-13)]
CAST = {c['id']: Char(c) for c in CFG}
cam = stage(list(CAST.values()))
bpy.data.objects.remove(bpy.data.objects['floor'])
BG, BGM = cove(1.0, wall_y=4.6, exposure=sc.view_settings.exposure, zc=1.1)
sc.render.film_transparent = False
sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
sc.render.image_settings.color_mode = 'RGB'
VOICE = {'girl': 'cherry', 'mom': 'mom', 'dad': 'dad'}
POP = {'girl': -1, 'mom': t_of(2, 0), 'dad': t_of(2, 2)}
BLINKS = {'girl': [1.95, 4.05, 5.45], 'mom': [3.1, 4.9], 'dad': [4.05, 5.2]}

# ---------------- pose helpers ----------------
ORDER = ['spine', 'head', 'thigh.L', 'shin.L', 'thigh.R', 'shin.R', 'upper.L', 'fore.L', 'hand.L', 'upper.R', 'fore.R', 'hand.R']
def nrm(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-9)
def rest_dirs(c):
    return {b.name: nrm(np.array(b.tail_local) - np.array(b.head_local)) for b in c.arm.bones}
for c in CAST.values(): c.rest = rest_dirs(c)
def pdict(c, name):
    d, cu = {}, {}
    for it in c.S['poses'].get(name, POSES.get(name, [])):
        if it[0] == 'curl': cu[it[1]] = list(it[2:]) + [None, 0.0][len(it) - 3:]
        else: d[it[0]] = (nrm(it[1]), it[2] if len(it) > 2 else 0.0)
    return d, cu
def custom(sides, base=None):
    """pose dict from per-side arm directions: sides = {'upper': (x,y,z) for L (mirrored for R), ...}"""
    d = {}
    for s, sd in ((1, 'L'), (-1, 'R')):
        for bn, v in sides.items(): d[f'{bn}.{sd}'] = (nrm((s * v[0], v[1], v[2])), 0.0)
    return d
def blend(c, A, B, w):
    """A, B: pose dicts {bone: (dir, twist)}; missing bones use rest"""
    out = {}
    for n in set(A) | set(B):
        a = A.get(n, (c.rest[n], 0.0)); b = B.get(n, (c.rest[n], 0.0))
        out[n] = (nrm(lerp(a[0], b[0], w)), lerp(a[1], b[1], w))
    return out
def blend_side(c, A, B, w, sd):
    out = dict(A)
    for n in set(A) | set(B):
        if n.endswith('.' + sd):
            a = A.get(n, (c.rest[n], 0.0)); b = B.get(n, (c.rest[n], 0.0)); out[n] = (nrm(lerp(a[0], b[0], w)), lerp(a[1], b[1], w))
    return out
def rot_about(v, axis, ang):
    from mathutils import Quaternion
    return nrm(Quaternion(Vector(axis), ang) @ Vector(v))
def crouch(c, drop):
    """bend the knees so the hips drop by `drop` while the feet stay planted -> thigh/shin directions"""
    lt = (c.arm.bones['thigh.L'].tail_local - c.arm.bones['thigh.L'].head_local).length
    ls_ = (c.arm.bones['shin.L'].tail_local - c.arm.bones['shin.L'].head_local).length
    h = lt + ls_ - drop; best = (0, 0)
    for a in np.linspace(0, .9, 400):
        sb = clamp(lt * math.sin(a) / ls_, -1, 1); b = math.asin(sb)
        if lt * math.cos(a) + ls_ * math.cos(b) <= h: best = (a, b); break
    a, b = best; d = {}
    for sd in 'LR':
        rx = c.rest['thigh.' + sd][0]; d['thigh.' + sd] = (nrm((rx, -math.sin(a), -math.cos(a))), 0.0); d['shin.' + sd] = (nrm((rx * .3, math.sin(b), -math.cos(b))), 0.0)
    return d
def apply_pose(c, P, curls):
    for pb in c.rig.pose.bones: pb.matrix_basis.identity()
    bpy.context.view_layer.update()
    for n in ORDER:
        if n in P: c.aim(n, tuple(P[n][0]), P[n][1])
    for sd, v in curls.items(): c.curl(sd, *v)

# arm shapes shared by everyone (body-relative, L side; R is mirrored)
OPEN = {'upper': (.62, -.2, -.76), 'fore': (.55, -.62, -.05), 'hand': (.5, -.6, .2)}          # "come along!" arms out, hands forward
UP = {'upper': (.55, -.12, .82), 'fore': (.3, -.15, .94), 'hand': (.22, -.2, .95)}           # cheer, arm high
BENT = {'upper': (.9, -.25, -.1), 'fore': (.35, -.35, .86), 'hand': (.3, -.35, .9)}           # elbow out, hand up by the shoulder

def char_pose(c, t):
    """the whole performance as a function of time -> (pose dict, curls, root z offset, root rot offset, head extra)"""
    beat = (t - BARS[0]) / BEAT; ph = beat * math.pi
    rel, rcu = pdict(c, 'relaxed'); wav, wcu = pdict(c, 'wave')
    hgt = c.S['height']
    curls = {'L': [.28, .15, 0.0], 'R': [.28, .15, 0.0]}
    if c.id == 'girl':
        # bar 1: wave hello; bar 2: open-arm singing; bar 3: dance
        w_wave = ss(.45, .8, t) * (1 - ss(2.15, 2.5, t))
        wav = {**wav, 'upper.L': (nrm((1, -.25, .02)), 0.0), 'fore.L': (nrm((.85, -.35, .45)), 0.0), 'hand.L': (nrm((.6, -.4, .7)), 0.0)}
        P = blend(c, rel, wav, w_wave)
        if w_wave > 0:
            osc = math.sin(2 * math.pi * 2.6 * (t - .6)) * .32 * w_wave
            for n in ('fore.L', 'hand.L'): P[n] = (rot_about(P[n][0], (0, 1, 0), osc), P[n][1])
            curls['L'] = vlerp(curls['L'], [.02, -.1, .06], w_wave)
    else:
        P = dict(rel)
    w_open = ss(t_of(2) - .2, t_of(2) + .15, t) * (1 - ss(t_of(3) - .15, t_of(3) + .1, t))
    if c.id != 'girl': w_open *= .55
    if w_open > 0: P = blend(c, P, {**P, **custom(OPEN)}, w_open); curls = {k: vlerp(v, [.12, .05, .05], w_open) for k, v in curls.items()}
    w_dance = ss(t_of(3) - .15, t_of(3) + .1, t)
    if w_dance > 0:
        # arm pumps: one arm high on each beat, swapping sides
        for s, sd in ((1, 'L'), (-1, 'R')):
            u = .5 + .5 * math.cos(ph + (0 if s > 0 else math.pi))
            if c.id == 'mom': u = .5 + .5 * math.cos(ph + (math.pi if s > 0 else 0))   # mirror Mom so the line looks choreographed
            D = blend(c, custom(BENT), custom(UP), u)
            P = blend_side(c, P, D, w_dance, sd)
        curls = {k: vlerp(v, [.08, .04, .1], w_dance) for k, v in curls.items()}
    # finale: everyone throws both arms up on the long "family!" note
    w_fin = ss(t_of(3, 3) - .1, t_of(3, 3) + .12, t)
    if w_fin > 0: P = blend(c, P, {**P, **custom(UP)}, w_fin)
    # body: bounce (knee bend on every beat), sway, head bob
    groove = max(ss(t_of(2) - .3, t_of(2), t) * .5, w_dance)
    if c.id == 'girl': groove = max(groove, .35 * ss(.3, .6, t))
    groove *= (1 - .6 * w_fin)
    drop = groove * .028 * hgt * (.5 + .5 * math.cos(2 * ph))
    if drop > 1e-4: P.update(crouch(c, drop))
    sway = math.sin(ph) * groove
    P['spine'] = (nrm((.07 * sway, -.02, 1)), 0.0)
    tilt = P.get('head', (np.array([0, 0, 1.0]), 0.0))
    P['head'] = (nrm(tilt[0] + np.array([-.13 * sway, -.03, 0])), tilt[1] - .12 * sway)
    return P, curls, -drop, 5 * sway

def blink_at(c, t):
    return max([0.0] + [1 - abs(t - b) / .085 for b in BLINKS[c.id]])

def look_at_cam(c):
    hr = c.headrig.matrix_world.translation; v = c.root.matrix_world.to_3x3().inverted() @ (cam.location - hr)
    lx = math.degrees(math.atan2(v.x, -v.y)); ly = math.degrees(math.atan2(v.z, math.hypot(v.x, v.y)))
    return clamp(lx, -16, 16), clamp(ly, -10, 12)

# ---------------- camera ----------------
BADGE = CAST['girl'].star_ob
def cam_at(t):
    c1 = ([.12, -3.2, .74], [0, -.25, .6]); c2 = ([.25, -5.6, 1.3], [0, 0, .92])
    k = ease_io((t - 1.95) / .55)
    loc = vlerp(c1[0], c2[0], k); tgt = vlerp(c1[1], c2[1], k)
    drift = math.sin((t - 2.5) * .7) * .18 * k; loc[0] += drift
    loc[1] += .25 * ss(2.4, 5.6, t)                                   # slow creep in during the song
    loc[0] -= .1 * (1 - k) * ss(0, 1.9, t)                             # tiny push on Cherry's hello
    # final rush into the cherry badge
    r = clamp((t - 5.72) / (T_END - 5.72))
    if r > 0:
        bp = BADGE.matrix_world.translation; e = r ** 2.6
        loc = vlerp(loc, [bp.x, bp.y - .2, bp.z + .015], e); tgt = vlerp(tgt, [bp.x, bp.y, bp.z], min(1, e * 1.6))
    return loc, tgt

# ---------------- frames ----------------
START = int(os.environ.get('START', 0)); END = int(os.environ.get('END', NF_A - 1)); STEP = int(os.environ.get('STEP', 1))
track = {}
tpath = os.path.join(OUT, 'track.json')
if os.path.exists(tpath): track = json.load(open(tpath))
FRAMES = [int(x) for x in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(START, END + 1, STEP)
for f in FRAMES:
    t = f / FPS
    for cid, c in CAST.items():
        tp = POP[cid]
        vis_on = t >= tp
        for o in c.objs: o.hide_render = not vis_on
        sv = 1.0 if tp < 0 else back_out((t - tp) / .38, 2.6)
        if not vis_on or sv < .02:
            for objs in c.heads.values():
                for o in objs: o.hide_render = True
            c.root.scale = (.001,) * 3; continue
        P, curls, dz, drot = char_pose(c, t)
        apply_pose(c, P, curls)
        hop = .12 * c.S['height'] * math.sin(math.pi * clamp((t - tp) / .38)) if tp >= 0 else 0
        base = CFG[[x['id'] for x in CFG].index(cid)]
        c.root.location = (base['loc'][0], base['loc'][1], dz + hop); c.root.scale = (sv,) * 3
        spin = (1 - ss(tp, tp + .38, t)) * 140 if tp >= 0 else 0
        c.root.rotation_euler = (0, 0, math.radians(c.base_rot + drot + spin))
        vis = TL['vis'][VOICE[cid]][min(f, len(TL['vis'][VOICE[cid]]) - 1)]
        if vis == 'smile' and cid != 'girl' and tp <= t < tp + .7: vis = 'grin'
        if vis == 'smile' and t > t_of(3, 3.8): vis = 'grin'
        for vn, objs in c.heads.items():
            for o in objs: o.hide_render = vn != vis
    loc, tgt = cam_at(t); aim_cam(cam, loc, tgt, 50)
    bpy.context.view_layer.update()
    for cid, c in CAST.items():
        lx, ly = look_at_cam(c); bl = blink_at(c, t)
        for sock, ball, lid in c.eyes:
            ball.rotation_euler = (math.radians(-ly), 0, math.radians(lx)); lid.rotation_euler = (-.8 + 2.25 * bl, 0, 0)
    set_rays(BGM, t * .12)
    bpy.context.view_layer.update()
    tr = {}
    for cid, c in CAST.items():
        p = world_to_camera_view(sc, cam, c.headrig.matrix_world.translation); tr[cid] = [round(p.x, 4), round(1 - p.y, 4), round(p.z, 3)]
    track[str(f)] = tr
    sc.render.filepath = os.path.join(OUT, f'{f:04d}.png'); bpy.ops.render.render(write_still=True)
    print('FRAME', f, flush=True)
    json.dump(track, open(tpath, 'w'))
