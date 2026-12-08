"""CherryBop intro, shot B (bar 4 -> end): the logo builds itself on the beat.
Bip & Bop pop in, the sticker plate pops, the nine letters bounce in one by one, Bip and Bop hop on their "Bop!",
everyone sings "Cherry Bop!", the letters do a wave, chime + sparkle, hold.
python3 intro_b.py      env: OUT (../build/intro/b), START, END, FRAMES, W, H, SAMPLES
-> OUT/0151.png ... (global frame numbers) and OUT/track.json"""
import os, sys, json, math
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
import logo
from cove import cove, set_rays

NB = os.path.join(HERE, '..')
TL = json.load(open(os.path.join(NB, 'intro', 'build', 'timeline.json')))
FPS, BEAT = TL['fps'], TL['beat']; BARS = TL['bars']
def t_of(bar, beat=0.0): return BARS[0] + ((bar - 1) * 4 + beat) * BEAT
T0 = t_of(4); CUT = int(math.floor(T0 * FPS)); NF = TL['nf']
OUT = os.environ.get('OUT', os.path.join(NB, 'build', 'intro', 'b')); os.makedirs(OUT, exist_ok=True)
W, H = int(os.environ.get('W', 1280)), int(os.environ.get('H', 720))
EXPO = -1.6

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ss(a, b, x): t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t)
def ease_io(t): t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10)
def back_out(t, k=2.2): t = clamp(t) - 1; return 1 + t * t * ((k + 1) * t + k)
def lerp(a, b, t): return a + (b - a) * t

# ---------------- build ----------------
LIFT = .75
L = logo.build(); ROOT = L['root']; ROOT.location = (0, 0, LIFT)
logo.studio(target=(0, 0, .6 + LIFT))
sc.view_settings.exposure = EXPO
BG, BGM = cove(2.0, wall_y=3.0, exposure=EXPO, zc=(.8 + LIFT) / 2, width=14, height=9, fillet=1.6, name='cove')
sc.render.film_transparent = False; sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
sc.render.image_settings.color_mode = 'RGB'; sc.cycles.samples = int(os.environ.get('SAMPLES', 24))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam

def split_letters(word, n=9):
    """text curve -> mesh -> one empty per letter (pivot at the letter's bottom centre), parts parented to it"""
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(word.evaluated_get(dg))
    me.transform(word.matrix_basis)
    ob = bpy.data.objects.new('word_mesh', me); sc.collection.objects.link(ob); ob.parent = word.parent
    bpy.data.objects.remove(word)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    # connected components (by shared verts) -> centroid x
    comp = [-1] * len(bm.verts); nc = 0
    for v in bm.verts:
        if comp[v.index] >= 0: continue
        st = [v]; comp[v.index] = nc
        while st:
            a = st.pop()
            for e in a.link_edges:
                b = e.other_vert(a)
                if comp[b.index] < 0: comp[b.index] = nc; st.append(b)
        nc += 1
    comp = np.array(comp); P = np.array([v.co[:] for v in bm.verts])
    cx = np.array([P[comp == k, 0].mean() for k in range(nc)])
    order = np.argsort(cx); gaps = np.diff(cx[order]); cuts = np.sort(np.argsort(-gaps)[:n - 1])
    letter_of = np.zeros(nc, int); li = 0
    for j, k in enumerate(order):
        letter_of[k] = li
        if li < n - 1 and j == cuts[li]: li += 1
    vl = letter_of[comp]; letters = []
    for k in range(n):
        sel = vl == k; lo = P[sel].min(0); hi = P[sel].max(0); piv = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]))
        bk = bm.copy(); bk.verts.ensure_lookup_table()
        bmesh.ops.delete(bk, geom=[v for v in bk.verts if not sel[v.index]], context='VERTS')
        for v in bk.verts: v.co -= piv
        mk = bpy.data.meshes.new(f'letter{k}'); bk.to_mesh(mk); bk.free()
        for m in me.materials: mk.materials.append(m)
        lo_ = bpy.data.objects.new(f'letter{k}', mk); sc.collection.objects.link(lo_); lo_.parent = ob.parent; lo_.location = piv
        letters.append(lo_)
    bm.free(); bpy.data.objects.remove(ob); return letters

LET = split_letters(L['word'])
LET_BASE = [l.location.copy() for l in LET]
PLATE, SHADOW, MASCOT, BIP, BOP, LEAF = L['plate'], L['shadow'], L['mascot'], L['bip'], L['bop'], L['leaf']
M_BASE = MASCOT.location.copy(); M_SCALE = MASCOT.scale[0]
CH = {}
for nm, ob in (('bip', BIP), ('bop', BOP)):
    R = .42 if nm == 'bip' else .42 * .94
    o = bpy.data.objects
    CH[nm] = dict(root=ob, base=ob.location.copy(), rot=ob.rotation_euler.copy(), R=R, mouth=o[nm + '_mouth'], tongue=o[nm + '_tongue'],
                  mouth_s=o[nm + '_mouth'].scale.copy(), tongue_l=o[nm + '_tongue'].location.copy(),
                  eyes=[(o[f'{nm}_eye{s}'], o[f'{nm}_eye{s}'].scale.copy()) for s in (1, -1)],
                  his=[(o[f'{nm}_{h}{s}'], o[f'{nm}_{h}{s}'].scale.copy()) for s in (1, -1) for h in ('hi', 'hi2')])
LEAF_ROT = LEAF.rotation_euler.copy()
HOPS = {'bip': t_of(4, 2.5) - .02, 'bop': t_of(4, 3.25) - .02}
BLINK = {'bip': [t_of(5, 1.2), 10.9], 'bop': [t_of(5, 1.35), 11.05]}

def amp(k, f): a = TL['amp'][k]; return a[min(f, len(a) - 1)]

def hop(tb, t0, dur=.42, h=.42):
    """anticipation squash -> jump arc -> landing squash: (z offset, squash factor (>1 = squashed))"""
    u = tb - t0
    if u < -.1 or u > dur + .25: return 0.0, 1.0
    if u < 0: return 0.0, 1 + .18 * math.sin(math.pi * (u + .1) / .1)
    if u < dur: x = u / dur; return h * 4 * x * (1 - x), 1 - .12 * math.sin(math.pi * x)
    x = (u - dur) / .25; return 0.0, 1 + .2 * math.sin(math.pi * x) * (1 - x)

def frame(f):
    t = f / FPS; tb = t - T0; beat = (t - BARS[0]) / BEAT
    # mascot: pops in on the downbeat (popbig), then bobs to the music in bar 5
    sm = back_out((tb + .06) / .4, 2.4)
    groove = ss(t_of(5) - .2, t_of(5), t) * (1 - ss(t_of(5, 3.6), t_of(5, 4.4), t))
    bob = .05 * abs(math.sin(math.pi * beat)) * groove
    MASCOT.location = M_BASE + Vector((0, 0, bob)); MASCOT.scale = (max(sm, .001) * M_SCALE,) * 3
    MASCOT.rotation_euler = (0, math.radians(4 * math.sin(math.pi * beat) * groove + 25 * (1 - ss(-.06, .3, tb))), 0)
    for nm, c in CH.items():
        z, sq = hop(tb, HOPS[nm]); r = c['root']
        r.location = c['base'] + Vector((0, 0, z)); r.scale = (1 / math.sqrt(sq), 1 / math.sqrt(sq), sq)
        a = max(amp(nm, f), .75 * amp('cherry', f) * ss(t_of(4) - .1, t_of(4), t))
        o = clamp(a * 1.3)
        ms = c['mouth_s']; c['mouth'].scale = (ms.x * (1 + .08 * o), ms.y, ms.z * (1 + .9 * o))
        c['tongue'].location = c['tongue_l'] + Vector((0, 0, -.06 * c['R'] * o))
        bl = max([0.0] + [1 - abs(t - b) / .085 for b in BLINK[nm]])
        for e, es in c['eyes']: e.scale = (es.x, es.y, es.z * (1 - .9 * bl))
        for h, hs in c['his']: h.scale = hs * (1 - bl)
    LEAF.rotation_euler = (LEAF_ROT.x, LEAF_ROT.y + .25 * math.sin(2 * math.pi * 3 * (tb - 3.5)) * math.exp(-max(0, tb - 3.5) * 2.5) * (tb > 3.5), LEAF_ROT.z)
    # sticker plate + shadow
    sp = back_out((tb - .02) / .34, 2.0); ss_ = back_out((tb - .07) / .34, 2.0)
    PLATE.scale = (max(sp, .001),) * 3; SHADOW.scale = (max(ss_, .001),) * 3
    # letters: pop in one by one, then a travelling wave in bar 5
    wave = ss(t_of(5) - .1, t_of(5) + .3, t) * (1 - ss(t_of(5, 3.3), t_of(5, 4.3), t))
    for k, l in enumerate(LET):
        tk = .15 * BEAT + .12 * BEAT * k
        s = back_out((tb - tk) / .3, 3.0); hz = .3 * math.sin(math.pi * clamp((tb - tk) / .3))
        wz = .14 * max(0.0, math.sin(2 * math.pi * ((t - t_of(5)) / (2 * BEAT)) - k * .55)) * wave
        l.location = LET_BASE[k] + Vector((0, 0, hz + wz)); l.scale = (max(s, .001),) * 3
        l.rotation_euler = (0, math.radians(-12 * (1 - ss(tk, tk + .3, tb)) + 6 * wz / .14 * math.sin(k)), 0)
    # camera: slow push-in with a gentle drift
    u = ease_io(tb / 5.2); loc = Vector((lerp(.9, .15, u), lerp(-12.8, -11.2, u), lerp(1.75, 1.55, u) + LIFT * .2))
    tgt = Vector((0, 0, .86 + LIFT)); cam.location = loc; cam.rotation_euler = (tgt - loc).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 66
    set_rays(BGM, t * .12)
    bpy.context.view_layer.update()

START = int(os.environ.get('START', CUT)); END = int(os.environ.get('END', NF - 1))
FRAMES = [int(x) for x in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(START, END + 1)
tpath = os.path.join(OUT, 'track.json'); track = json.load(open(tpath)) if os.path.exists(tpath) else {}
for f in FRAMES:
    frame(f)
    tr = {}
    for nm, ob in (('bip', BIP), ('bop', BOP), ('leaf', LEAF), ('mascot', MASCOT)):
        p = world_to_camera_view(sc, cam, ob.matrix_world.translation); tr[nm] = [round(p.x, 4), round(1 - p.y, 4)]
    for k, l in enumerate(LET):
        p = world_to_camera_view(sc, cam, l.matrix_world.translation); tr[f'l{k}'] = [round(p.x, 4), round(1 - p.y, 4)]
    track[str(f)] = tr
    sc.render.filepath = os.path.join(OUT, f'{f:04d}.png'); bpy.ops.render.render(write_still=True)
    print('FRAME', f, flush=True); json.dump(track, open(tpath, 'w'))
