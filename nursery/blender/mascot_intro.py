"""CherryBop channel intro v2 - the mascot only (Bip & Bop), no singing. 6.5 s @ 24 fps, 120 BPM grid (beat = 0.5 s).
 0.5 s  Bip falls in, lands with a squishy BOING (1.0), looks around
 2.0 s  Bop hops in from the right (2.0, 2.5), BONKS into Bip (3.0), both wobble and giggle
 3.75 s they jump together, stems SNAP at the top (4.0), the leaf springs open, the logo pops up under them
 4.5 s  they land on the logo, letters pop in one by one, 5.0 s WINK + chime, hold to 6.5 s
python3 mascot_intro.py   env: OUT (../build/mascot/frames), FRAMES, START, END, W, H, SAMPLES -> OUT/0000.png ..., OUT/track.json"""
import os, sys, json, math
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy, bmesh
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
import logo
from cove import cove, set_rays

FPS = 24; DUR = 6.5; NF = int(DUR * FPS)
OUT = os.environ.get('OUT', os.path.join(HERE, '..', 'build', 'mascot', 'frames')); os.makedirs(OUT, exist_ok=True)
W, H = int(os.environ.get('W', 1280)), int(os.environ.get('H', 720)); EXPO = -1.6; LIFT = .75

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ss(a, b, x): t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t)
def ease_io(t): t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10)
def back_out(t, k=2.2): t = clamp(t) - 1; return 1 + t * t * ((k + 1) * t + k)
def lerp(a, b, t): return a + (b - a) * t
def damped(t, freq=3.0, decay=4.0): return math.sin(2 * math.pi * freq * t) * math.exp(-decay * t) if t > 0 else 0.0

# ---------------- build ----------------
L = logo.build(); ROOT = L['root']; ROOT.location = (0, 0, LIFT)
logo.studio(target=(0, 0, .6 + LIFT)); sc.view_settings.exposure = EXPO
BG, BGM = cove(2.0, wall_y=3.0, exposure=EXPO, zc=(.8 + LIFT) / 2, width=14, height=9, fillet=1.6, name='cove')
sc.render.film_transparent = False; sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = W, H, 100
sc.render.image_settings.color_mode = 'RGB'; sc.cycles.samples = int(os.environ.get('SAMPLES', 24))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
MASCOT = L['mascot']; MS = MASCOT.scale[0]; MZ = MASCOT.location.z + LIFT        # mascot space -> world
O = bpy.data.objects

def split_letters(word, n=9):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(word.evaluated_get(dg)); me.transform(word.matrix_basis)
    par = word.parent; bpy.data.objects.remove(word)
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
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
    cx = np.array([P[comp == k, 0].mean() for k in range(nc)]); order = np.argsort(cx); gaps = np.diff(cx[order]); cuts = np.sort(np.argsort(-gaps)[:n - 1])
    letter_of = np.zeros(nc, int); li = 0
    for j, k in enumerate(order):
        letter_of[k] = li
        if li < n - 1 and j == cuts[li]: li += 1
    vl = letter_of[comp]; out = []
    for k in range(n):
        sel = vl == k; lo = P[sel].min(0); hi = P[sel].max(0); piv = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]))
        bk = bm.copy(); bk.verts.ensure_lookup_table(); bmesh.ops.delete(bk, geom=[v for v in bk.verts if not sel[v.index]], context='VERTS')
        for v in bk.verts: v.co -= piv
        mk = bpy.data.meshes.new(f'letter{k}'); bk.to_mesh(mk); bk.free()
        for m in me.materials: mk.materials.append(m)
        ob = bpy.data.objects.new(f'letter{k}', mk); sc.collection.objects.link(ob); ob.parent = par; ob.location = piv; out.append(ob)
    bm.free(); return out
LET = split_letters(L['word']); LET_BASE = [l.location.copy() for l in LET]
PLATE, SHADOW = L['plate'], L['shadow']

# ---------------- cherries: rig-like handles ----------------
def bowl(name, m, parent):
    """lower half of a unit sphere: a D-shaped open mouth when scaled flat"""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=1)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 1e-4], context='VERTS')
    bmesh.ops.contextual_create(bm, geom=[e for e in bm.edges if e.is_boundary])            # flat lid on top
    bm.to_mesh(me); bm.free(); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.parent = parent; return ob
def on_surface(R, x, z, out=.0):
    """front-surface y of the cherry body (scaled sphere) at local x, z"""
    q = 1 - (x / (1.04 * R)) ** 2 - (z / (.93 * R)) ** 2; return -.96 * R * math.sqrt(max(q, .05)) - out
class Cherry:
    """a cherry mascot with a big expressive face: eyes (blink / look / happy ^^), open D-smile or closed U-smile"""
    def __init__(self, nm, R, final, face):
        self.nm, self.R, self.final, self.face = nm, R, Vector(final), face
        self.root = L[nm]; self.root.rotation_mode = 'XYZ'; M = L['M']
        for o in [o for o in self.root.children if o.name != nm + '_body']: bpy.data.objects.remove(o)   # old small face
        self.eyes = []
        for s in (1, -1):
            x, z = s * .27 * R, .14 * R; c = Vector((x, on_surface(R, x, z) + .05 * R, z))
            e = logo.sphere(f'{nm}_eye{s}', 1, M['eye'], self.root, (.17 * R, .09 * R, .24 * R), c); e.rotation_euler = (math.radians(-6), 0, math.radians(-s * 12))
            h1 = logo.sphere(f'{nm}_hi{s}', .075 * R, M['white'], self.root, loc=c + Vector((-.05 * R, -.085 * R, .09 * R)))
            h2 = logo.sphere(f'{nm}_hb{s}', .035 * R, M['white'], self.root, loc=c + Vector((.06 * R, -.085 * R, -.08 * R)))
            arc = logo.tube(f'{nm}_happy{s}', [c + Vector((-.13 * R, -.07 * R, -.04 * R)), c + Vector((0, -.1 * R, .07 * R)), c + Vector((.13 * R, -.07 * R, -.04 * R))], .028 * R, M['eye'], self.root)
            self.eyes.append(dict(e=e, el=e.location.copy(), es=e.scale.copy(), his=[(h, h.location.copy(), h.scale.copy()) for h in (h1, h2)], arc=arc))
        mz = -.2 * R; mc = Vector((0, on_surface(R, 0, mz) + .045 * R, mz))
        self.mouth = bowl(nm + '_mouth', M['mouth'], self.root); self.mouth.location = mc; self.mc = mc
        self.mouth.rotation_euler = (math.radians(-14), 0, 0)
        self.tongue = logo.sphere(nm + '_tongue', 1, M['tongue'], self.root, (.12 * R, .06 * R, .05 * R), mc + Vector((0, -.02 * R, -.08 * R)))
        self.smile = logo.tube(nm + '_smile', [mc + Vector((-.2 * R, .01 * R, .05 * R)), mc + Vector((0, -.045 * R, -.06 * R)), mc + Vector((.2 * R, .01 * R, .05 * R))], .03 * R, M['dark'], self.root)
    def set(self, pos, sq=1.0, tilt=0.0, turn=0.0, blink=(0, 0), look=(0, 0), mouth=0.3, mw=1.0, happy=(0, 0)):
        """pos: centre in mascot space; sq > 1 squashes (flatter), < 1 stretches; the bottom stays put.
        blink per eye 0..1; happy per eye (closed ^^ eyes); look (x, z) -1..1; mouth 0 closed smile .. 1 open .. 1.5 laughing"""
        R = self.R; bot = .93 * R
        self.root.scale = (math.sqrt(sq), math.sqrt(sq), 1 / sq)
        self.root.location = Vector(pos) + Vector((0, 0, -bot * (1 - 1 / sq)))
        self.root.rotation_euler = (0, math.radians(tilt), math.radians(self.face + turn))
        lx, lz = look; d = Vector((lx * .06 * R, 0, lz * .05 * R))
        for E, b, hp in zip(self.eyes, blink, happy):
            closed = hp > .5; E['e'].hide_render = closed; E['arc'].hide_render = not closed
            E['e'].location = E['el'] + d; E['e'].scale = (E['es'].x, E['es'].y, E['es'].z * (1 - .92 * clamp(b)))
            for h, hl, hs in E['his']: h.location = hl + d * 1.15; h.scale = hs * (1 - clamp(b * 1.5)); h.hide_render = closed
        o = max(0.0, mouth); op = o > .18
        self.mouth.hide_render = not op; self.tongue.hide_render = not op or o < .45; self.smile.hide_render = op
        self.mouth.scale = (.25 * R * mw * (.85 + .15 * min(o, 1.2)), .1 * R, .19 * R * min(o, 1.5))
        self.tongue.location = self.mc + Vector((0, -.02 * R, -.17 * R * min(o, 1.5) + .05 * R))
    def top(self):
        return self.root.matrix_basis @ Vector((0, 0, .88 * self.R / .93))
BIP = Cherry('bip', .42, (-.47, 0, 0), 10); BOP = Cherry('bop', .42 * .94, (.45, -.02, -.09), -10)
FLOOR = (0 - MZ) / MS                                                   # floor height in mascot space
def floor_z(c): return FLOOR + .93 * c.R

# stems: rebuilt as poly curves we can bend every frame (free stems -> snapped together)
for n in ('stem_l', 'stem_r'): bpy.data.objects.remove(O[n])
STEM_M = L['M']['stem']; TOPJ = Vector((.12, .05, 1.08))
JOINED = {'bip': [Vector(v) for v in ((-.47, 0, .42 * .88), (-.4, .02, .55), (-.12, .04, .92), (.12, .05, 1.08))],
          'bop': [Vector(v) for v in ((.45, -.02, .42 * .94 * .88 - .09), (.42, 0, .42), (.25, .03, .82), (.12, .05, 1.08))]}
FREE = {'bip': [Vector(v) for v in ((0, 0, 0), (.03, .01, .16), (.09, .02, .31), (.16, .03, .4))],
        'bop': [Vector(v) for v in ((0, 0, 0), (-.03, .01, .16), (-.08, .02, .3), (-.13, .03, .38))]}
def mk_stem(nm, K=18):
    cu = bpy.data.curves.new(nm, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .032; cu.bevel_resolution = 5; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(K - 1)
    for i, p in enumerate(sp.points): p.radius = 1.15 - .3 * i / (K - 1)
    cu.materials.append(STEM_M); ob = bpy.data.objects.new(nm, cu); sc.collection.objects.link(ob); ob.parent = MASCOT; return ob
STEMS = {'bip': mk_stem('stem_bip'), 'bop': mk_stem('stem_bop')}
def catmull(P, K):
    P = [P[0] + (P[0] - P[1])] + list(P) + [P[-1] + (P[-1] - P[-2])]; out = []
    for i in range(K):
        u = i / (K - 1) * (len(P) - 3); j = min(int(u), len(P) - 4); t = u - j; p0, p1, p2, p3 = P[j:j + 4]
        out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    return out
def set_stem(c, k):
    base = c.top(); M3 = c.root.matrix_basis.to_3x3().normalized()
    free = [base + M3 @ v for v in FREE[c.nm]]
    shift = c.root.location - c.final                                    # joined stems ride along with the cherry
    joined = [v + shift for v in JOINED[c.nm]]; joined[0] = base
    pts = [f.lerp(j, k) for f, j in zip(free, joined)]
    for p, q in zip(STEMS[c.nm].data.splines[0].points, catmull(pts, len(STEMS[c.nm].data.splines[0].points))): p.co = (*q, 1)
    return pts[-1]
LEAF = L['leaf']; LEAF_ROT = LEAF.rotation_euler.copy()

# ---------------- the performance ----------------
def hop(t, t0, t1, z0, z1, h):
    u = clamp((t - t0) / (t1 - t0)); return lerp(z0, z1, u) + h * 4 * u * (1 - u)
def bip_state(t):
    R = BIP.R; fz = floor_z(BIP); x = BIP.final.x; z = fz; sq = 1.0; tilt = 0.0; turn = 0.0; look = (0, 0); mouth = .3; blink = [0, 0]
    if t < 1.0:                                                         # falling in, stretched, surprised
        u = clamp((t - .3) / .7); z = lerp(fz + 2.7, fz, u * u); sq = .8; mouth = .9; look = (0, .8)
    else:
        z = fz + .22 * max(0, math.sin(math.pi * clamp((t - 1.12) / .26))) * (t < 1.38)  # small rebound
        sq = 1 + .35 * damped(t - 1.0, 3.2, 5.5) + (.18 if 1.0 <= t < 1.06 else 0)
        mouth = 1.2 if t < 1.25 else .25
    if 1.35 < t < 2.9:                                                  # looks around: left, then right (Bop is coming)
        look = (-1, 0) if t < 1.75 else (1, .1); turn = -18 * ss(1.35, 1.5, t) * (1 - ss(1.65, 1.8, t)) + 22 * ss(1.75, 1.95, t)
    if t >= 2.9: turn = 22 * (1 - ss(3.0, 3.3, t))
    blink[0] = blink[1] = max(0, 1 - abs(t - 1.62) / .07)
    # BONK at 3.0: pushed left, wobble, then giggle
    push = .16 * math.sin(math.pi * clamp((t - 3.0) / .35)); x -= push
    tilt += -14 * damped(t - 3.0, 2.6, 3.2)
    if 3.0 <= t < 3.15: mouth, look = 1.0, (1, .2)
    if 3.15 <= t < 3.62: mouth = .9 + .45 * abs(math.sin(2 * math.pi * 7 * (t - 3.15))); sq = 1 + .05 * math.sin(2 * math.pi * 7 * (t - 3.15)); look = (.6, 0); blink = [9, 9]
    return x, z, sq, tilt, turn, look, mouth, blink
def bop_state(t):
    R = BOP.R; fz = floor_z(BOP); x = BOP.final.x; z = fz; sq = 1.0; tilt = 0.0; turn = 0.0; look = (-1, 0); mouth = .8; blink = [0, 0]
    # hops in from off screen right: take-off 1.6 / 2.0 / 2.5, landings 2.0 / 2.5 / 3.0
    xs = [3.6, 2.4, 1.35, .45]; ts = [1.6, 2.0, 2.5, 3.0]
    if t < ts[0]: x = xs[0]
    elif t < ts[-1]:
        i = min(2, int((t - ts[0]) / .5) if t < ts[2] else 2)
        for j in range(3):
            if ts[j] <= t < ts[j + 1]: i = j
        u = (t - ts[i]) / (ts[i + 1] - ts[i]); x = lerp(xs[i], xs[i + 1], u); z = hop(t, ts[i], ts[i + 1], fz, fz, .55 - .1 * i)
        sq = .86 if .1 < u < .9 else 1.15; tilt = -12 * math.sin(math.pi * u)
    else:
        sq = 1 + .3 * damped(t - 3.0, 3.0, 5.0)
    if 3.0 <= t: tilt = 14 * damped(t - 3.0, 2.6, 3.2); x += .05 * math.sin(math.pi * clamp((t - 3.0) / .3))
    if 3.0 <= t < 3.15: mouth = 1.0
    if 3.15 <= t < 3.62: mouth = .9 + .45 * abs(math.sin(2 * math.pi * 7 * (t - 3.2))); sq = 1 + .05 * math.sin(2 * math.pi * 7 * (t - 3.2)); look = (-.6, 0); blink = [9, 9]
    if t >= 3.62: look = (0, 0)
    blink[0] = max(blink[0], max(0, 1 - abs(t - 2.75) / .07)); blink[1] = max(blink[1], max(0, 1 - abs(t - 2.75) / .07))
    turn = -15 * (t < 3.2)
    return x, z, sq, tilt, turn, look, mouth, blink
def jump(c, t, x, z, sq, mouth, look):
    """3.62 anticipation squash -> 3.75 take-off -> apex 4.0 -> land on the logo 4.5 -> settle"""
    fz = floor_z(c)
    if t < 3.62: return x, z, sq, mouth, look
    look = (0, .3) if t < 4.5 else (0, 0)
    if t < 3.75: return x, z, 1 + .3 * ss(3.62, 3.72, t), .4, look
    if t < 4.0:
        u = (t - 3.75) / .25; return lerp(x, c.final.x, u), lerp(fz, c.final.z + .28, 1 - (1 - u) ** 2), .78 + .1 * u, 1.3, look
    if t < 4.5:
        u = (t - 4.0) / .5; return c.final.x, lerp(c.final.z + .28, c.final.z, u * u), .9, 1.0, look
    return c.final.x, c.final.z, 1 + .32 * damped(t - 4.5, 3.0, 5.0), (.5 if t < 5.0 else .65), look

def frame(f):
    t = f / FPS
    for c, st in ((BIP, bip_state), (BOP, bop_state)):
        x, z, sq, tilt, turn, look, mouth, blink = st(t)
        x, z, sq, mouth, look = jump(c, t, x, z, sq, mouth, look)
        if t >= 3.62: tilt *= 1 - ss(3.62, 3.8, t); turn = 0
        if t >= 4.5: tilt = 4 * math.sin(2 * math.pi * (t - 4.5) / 1.0) * ss(4.9, 5.3, t)   # happy sway on the logo
        y = c.final.y
        # the wink: Bip winks his left eye at 5.0, Bop blinks happily after
        happy = [1 if b == 9 else 0 for b in blink]; blink = [0 if b == 9 else b for b in blink]
        if c is BIP and 5.0 <= t < 5.55: happy[1] = 1                         # the wink
        if c is BOP: blink = [max(b, max(0, 1 - abs(t - 5.75) / .07)) for b in blink]
        if t >= 4.98: mouth = max(mouth, .8 if c is BIP else .6)
        c.set((x, y, z), sq, tilt, turn, blink, look, mouth, 1.0, happy)
    for c in (BIP, BOP):
        hid = t < .3 if c is BIP else t < 1.55
        if hid:
            for o in c.root.children_recursive: o.hide_render = True
        else: O[c.nm + '_body'].hide_render = False
        c.root.hide_render = hid
    # stems: snap together at the top of the jump (4.0) with a little overshoot
    k = back_out((t - 3.86) / .14, 1.8) if t > 3.86 else 0.0
    ends = [set_stem(c, min(k, 1.08)) for c in (BIP, BOP)]
    for c in (BIP, BOP): STEMS[c.nm].hide_render = c.root.hide_render
    # leaf springs open at the snap
    LEAF.location = (ends[0] + ends[1]) / 2; ls = back_out((t - 4.0) / .3, 3.0) if t > 4.0 else 0.0
    LEAF.scale = (max(ls, .001),) * 3; LEAF.rotation_euler = (LEAF_ROT.x, LEAF_ROT.y + .5 * damped(t - 4.0, 2.5, 3.0), LEAF_ROT.z + .25 * damped(t - 4.05, 2.0, 2.5))
    LEAF.hide_render = t < 4.0
    # logo: plate + shadow pop at 4.0, letters pop one by one, hop, then a little wave on the wink
    sp = back_out((t - 4.0) / .3, 2.2); sh = back_out((t - 4.06) / .3, 2.2)
    PLATE.scale = (max(sp, .001),) * 3; SHADOW.scale = (max(sh, .001),) * 3; PLATE.hide_render = t < 4.0; SHADOW.hide_render = t < 4.05
    for i, l in enumerate(LET):
        tk = 4.12 + .085 * i; s = back_out((t - tk) / .26, 3.0); hz = .3 * math.sin(math.pi * clamp((t - tk) / .26))
        wv = .1 * max(0.0, math.sin(math.pi * clamp((t - 5.0 - .05 * i) / .3)))
        l.location = LET_BASE[i] + Vector((0, 0, hz + wv)); l.scale = (max(s, .001),) * 3; l.hide_render = t < tk
    # camera: locked off on the stage, gentle push-in at the end
    u = ease_io((t - 4.6) / 1.9); loc = Vector((lerp(.25, .1, u), lerp(-11.6, -10.6, u), lerp(1.45, 1.55, u))); tgt = Vector((0, 0, lerp(1.42, 1.55, u)))
    cam.location = loc; cam.rotation_euler = (tgt - loc).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = 52
    set_rays(BGM, t * .15)
    bpy.context.view_layer.update()

START = int(os.environ.get('START', 0)); END = int(os.environ.get('END', NF - 1))
FRAMES = [int(x) for x in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(START, END + 1)
tpath = os.path.join(OUT, 'track.json'); track = json.load(open(tpath)) if os.path.exists(tpath) else {}
for f in FRAMES:
    frame(f); tr = {}
    for nm, ob in (('bip', BIP.root), ('bop', BOP.root), ('leaf', LEAF)):
        p = world_to_camera_view(sc, cam, ob.matrix_world.translation); tr[nm] = [round(p.x, 4), round(1 - p.y, 4)]
    for k, l in enumerate(LET):
        p = world_to_camera_view(sc, cam, l.matrix_world.translation); tr[f'l{k}'] = [round(p.x, 4), round(1 - p.y, 4)]
    track[str(f)] = tr
    sc.render.filepath = os.path.join(OUT, f'{f:04d}.png'); bpy.ops.render.render(write_still=True)
    print('FRAME', f, flush=True); json.dump(track, open(tpath, 'w'))
