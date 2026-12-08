"""CherryBop character animation toolkit: procedural, layered acting for the char_scene rigs (Cherry, Mommy, Daddy).

Everything is a pure function of time, so a shot is just `perform(t) -> Frame` and any frame can be rendered alone.
Layers, bottom to top (the same order an animator works in):
  1. acting keys   - poses held and moved between with easing, anticipation and overshoot (Keys)
  2. gestures      - wave, clap, point, shrug, hands on hips, cheer, think, sneak, nod / shake (procedural, beat-aware)
  3. locomotion    - walk cycle with waddle + bob + arm swing, hops, jumps with squash & stretch
  4. groove        - knee bounce on the beat, side sway, head bob, shoulder pops (Groove)
  5. life          - breathing, weight shifts, head micro-drift, auto blinks, eye darts (always on, so no pose is ever dead still)
  6. follow-through- each joint lags its parent a little (forearm, hand, fingers, head), so motion ripples down the body
Directions are in the character's own space: it faces -Y, its left side (bones '.L') is +X, Z is up."""
import math
import numpy as np
import bpy
from mathutils import Vector, Quaternion

# ---------------- easing ----------------
def clamp(x, a=0.0, b=1.0): return a if x < a else b if x > b else x
def ss(a, b, x): t = clamp((x - a) / (b - a)) if b != a else float(x >= a); return t * t * (3 - 2 * t)
def ease_io(t): t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10)
def ease_out(t): t = clamp(t); return 1 - (1 - t) ** 3
def ease_in(t): t = clamp(t); return t ** 3
def back_out(t, k=1.7): t = clamp(t) - 1; return 1 + t * t * ((k + 1) * t + k)
def antic(t, a=.12, k=1.5):
    """anticipation + overshoot in one curve: eases back by `a` first, then swings through past the target and settles"""
    t = clamp(t)
    if t < .22: return -a * ease_io(t / .22)
    return lerp(-a, 1.0, back_out((t - .22) / .78, k))
EASE = {'io': ease_io, 'out': ease_out, 'in': ease_in, 'back': back_out, 'antic': antic, 'lin': clamp, 'snap': lambda t: back_out(t, 2.6)}
def lerp(a, b, t): return a + (b - a) * t
def nrm(v): v = np.asarray(v, float); return v / (np.linalg.norm(v) + 1e-12)
def rot_about(v, axis, ang): return nrm(Quaternion(Vector(axis), ang) @ Vector(v))
def damp(t, f=3.0, z=4.0): return math.exp(-z * t) * math.cos(2 * math.pi * f * t) if t >= 0 else 0.0   # settle wobble
def noise1(t, seed=0):
    """smooth 1D value noise in -1..1 (for moving holds / micro motion)"""
    i = math.floor(t); f = t - i; r = lambda k: (math.sin((k + seed * 17.13) * 127.1) * 43758.5453) % 1 * 2 - 1
    u = f * f * (3 - 2 * f); return lerp(r(i), r(i + 1), u)
def fbm(t, seed=0): return .65 * noise1(t, seed) + .35 * noise1(t * 2.3 + 5, seed + 3)

# ---------------- poses ----------------
ARM = ('upper', 'fore', 'hand')
def sides(d, both=True):
    """{'upper': (x,y,z), ...} for the L side -> pose entries for L and mirrored R. Pass both=False for L only, 'R' for R only"""
    out = {}
    for s, sd in ((1, 'L'), (-1, 'R')):
        if both is False and sd == 'R': continue
        if both == 'R' and sd == 'L': continue
        for bn, v in d.items(): out[f'{bn}.{sd}'] = (nrm((s * v[0], v[1], v[2])), 0.0)
    return out
def mirror(d): return {k.replace('.L', '.T').replace('.R', '.L').replace('.T', '.R'): (nrm((-v[0][0], v[0][1], v[0][2])), -v[1]) for k, v in d.items()}

# arm shapes for the girl's proportions (adults reuse them; their rest arms are just longer). L side, R mirrored.
A = {
    'down':    {'upper': (.5, -.04, -.87), 'fore': (.42, -.22, -.88), 'hand': (.34, -.24, -.91)},
    'open':    {'upper': (.62, -.2, -.76), 'fore': (.55, -.62, -.05), 'hand': (.5, -.6, .2)},          # "come here!" palms up
    'up':      {'upper': (.72, -.15, .68), 'fore': (.42, -.15, .9), 'hand': (.3, -.18, .94)},          # cheer, arms up clear of the head
    'v':       {'upper': (.8, -.1, .6), 'fore': (.62, -.1, .78), 'hand': (.5, -.12, .86)},            # big V
    'bent':    {'upper': (.9, -.25, -.1), 'fore': (.35, -.35, .86), 'hand': (.3, -.35, .9)},          # elbow out, hand by shoulder
    'hips':    {'upper': (.72, .18, -.67), 'fore': (-.55, -.25, -.8), 'hand': (-.7, -.1, -.7)},       # hand on hip
    'clap_o':  {'upper': (.3, -.62, -.72), 'fore': (.05, -.96, .27), 'hand': (.15, -.9, .4)},         # clap: hands apart, facing
    'clap_c':  {'upper': (.2, -.7, -.68), 'fore': (-.75, -.6, .2), 'hand': (-.35, -.9, .25)},        # clap: hands together
    'point':   {'upper': (.35, -.85, .1), 'fore': (.25, -.96, .12), 'hand': (.2, -.97, .1)},          # point ahead
    'shrug':   {'upper': (.55, -.05, -.83), 'fore': (.7, -.68, .2), 'hand': (.75, -.5, .45)},
    'chin':    {'upper': (.2, -.75, -.6), 'fore': (-.5, -.4, .75), 'hand': (-.4, -.3, .85)},          # hands under the chin, thinking / aww
    'mouth':   {'upper': (.15, -.85, -.45), 'fore': (-.45, -.5, .75), 'hand': (-.35, -.45, .8)},      # hands to mouth (giggle / oops)
    'sneak':   {'upper': (.45, -.45, -.77), 'fore': (.15, -.95, .25), 'hand': (.1, -.75, -.65)},      # tiptoe paws
    'swing_f': {'upper': (.32, -.42, -.85), 'fore': (.28, -.6, -.75), 'hand': (.25, -.6, -.76)},      # walk swing forward
    'swing_b': {'upper': (.35, .32, -.88), 'fore': (.32, .2, -.92), 'hand': (.3, .16, -.94)},         # walk swing back
    'reach':   {'upper': (.3, -.9, .3), 'fore': (.2, -.92, .35), 'hand': (.15, -.95, .3)},            # reach for something
    'wave':    {'upper': (.92, -.3, .25), 'fore': (.25, -.3, .92), 'hand': (.15, -.35, .92)},         # hand up by the head, palm out
    'tummy':   {'upper': (.35, -.35, -.87), 'fore': (-.55, -.75, -.3), 'hand': (-.6, -.75, -.2)},      # hands on tummy (yum!)
}
CURL = {'relaxed': (.28, .15, 0.0), 'open': (.06, -.05, .08), 'flat': (.02, -.1, .06), 'fist': (1.1, .8, 0.0), 'point': None, 'soft': (.15, .08, .04)}

class Frame:
    """what one character does on one frame"""
    def __init__(self):
        self.P = {}                       # bone -> (direction, twist)
        self.curl = {'L': list(CURL['relaxed']), 'R': list(CURL['relaxed'])}
        self.loc = np.zeros(3); self.rot = 0.0; self.squash = 1.0; self.lean = 0.0
        self.look = None                  # world point to look at (eyes; the head follows part way) or None = camera
        self.look_off = (0.0, 0.0)        # extra eye angle (deg) on top
        self.blink = 0.0; self.vis = 'smile'; self.happy_eyes = False; self.hide = False; self.scale = 1.0
        self.brow = 0.0                   # +1 raised (happy / surprised), -1 knitted down (cross / thinking)

# ---------------- the actor ----------------
ORDER = ['hips', 'spine', 'head', 'thigh.L', 'shin.L', 'thigh.R', 'shin.R', 'upper.L', 'fore.L', 'hand.L', 'upper.R', 'fore.R', 'hand.R']
LAG = {'spine': .02, 'head': .06, 'upper': .0, 'fore': .022, 'hand': .045, 'thigh': 0, 'shin': .015}

class Actor:
    def __init__(self, char, loc=(0, 0, 0), rot=0.0, seed=0):
        self.c = c = char; self.seed = seed; self.home = np.array(loc, float); self.home_rot = rot
        self.rest = {b.name: nrm(np.array(b.tail_local) - np.array(b.head_local)) for b in c.arm.bones}
        self.len = {b.name: (b.tail_local - b.head_local).length for b in c.arm.bones}
        self.h = c.S['height']
        rng = np.random.RandomState(seed + 11); t, self.blinks = .6 + rng.rand(), []
        while t < 600: self.blinks.append(t); t += 1.8 + rng.rand() * 2.6 + (0 if rng.rand() > .2 else -1.4)   # some double blinks
        self.order = []                                                                           # bones, parents first
        def walk(b):
            self.order.append(b)
            for ch in b.children: walk(ch)
        for b in c.arm.bones:
            if b.parent is None: walk(b)
        self.rel = {b.name: (b.parent.matrix_local.inverted() @ b.matrix_local) if b.parent else b.matrix_local.copy() for b in self.order}
        self.rdir = {b.name: (b.tail_local - b.head_local).normalized() for b in self.order}

    # ---- pose maths ----
    def base(self): return {**sides(A['down'])}
    def blend(self, Pa, Pb, w, only=None):
        if w <= 0: return dict(Pa)
        out = dict(Pa)
        for n in set(Pa) | set(Pb):
            if only and not any(n.startswith(o) or n.endswith(o) for o in only): continue
            a = Pa.get(n, (self.rest[n], 0.0)); b = Pb.get(n, (self.rest[n], 0.0))
            out[n] = (nrm(lerp(a[0], b[0], w)), lerp(a[1], b[1], w))
        return out
    def arms(self, P, shape, w=1.0, side='both'):
        """blend an arm shape from A (or a dict) onto one or both arms"""
        d = A[shape] if isinstance(shape, str) else shape
        tgt = sides(d, True if side == 'both' else (False if side == 'L' else 'R'))
        return self.blend(P, {**P, **tgt}, w)
    def crouch(self, drop, lean=0.0, spread=0.0):
        """knees bend so the hips drop by `drop` (metres) with the feet staying put -> thigh/shin entries"""
        lt, ls_ = self.len['thigh.L'], self.len['shin.L']; h = lt + ls_ - max(0, drop)
        # thigh angle a (forward), shin angle b (back): lt cos a + ls cos b = h, lt sin a = ls sin b
        lo, hi = 0.0, 1.4
        for _ in range(30):
            a = (lo + hi) / 2; b = math.asin(clamp(lt * math.sin(a) / ls_, -1, 1))
            if lt * math.cos(a) + ls_ * math.cos(b) > h: lo = a
            else: hi = a
        a = (lo + hi) / 2; b = math.asin(clamp(lt * math.sin(a) / ls_, -1, 1)); d = {}
        for s, sd in ((1, 'L'), (-1, 'R')):
            rx = self.rest['thigh.' + sd][0] + s * spread
            d['thigh.' + sd] = (nrm((rx, -math.sin(a + lean), -math.cos(a + lean))), 0.0); d['shin.' + sd] = (nrm((rx * .3, math.sin(b - lean), -math.cos(b - lean))), 0.0)
        return d
    def leg(self, sd, swing, knee, out=0.0):
        """one leg: thigh swung forward by `swing` rad, knee bent by `knee` rad"""
        s = 1 if sd == 'L' else -1; rx = self.rest['thigh.' + sd][0] + s * out
        th = nrm((rx, -math.sin(swing), -math.cos(swing))); sh = nrm((rx * .5, -math.sin(swing - knee), -math.cos(swing - knee)))
        return {'thigh.' + sd: (th, 0.0), 'shin.' + sd: (sh, 0.0)}

    # ---- write a Frame onto the rig ----
    def pose_rig(self, P, curl):
        """same result as Char.aim / Char.curl per bone, but every pose matrix is chained in Python and the scene is
        evaluated once per frame instead of once per bone (the meshes are heavy)"""
        from mathutils import Euler, Matrix
        PM, pbs = {}, self.c.rig.pose.bones
        for b in self.order:
            n = b.name; base = (PM[b.parent.name] @ self.rel[n]) if b.parent else self.rel[n].copy()
            if n in P:
                d = Vector(tuple(P[n][0])).normalized(); R = self.rdir[n].rotation_difference(d)
                if P[n][1]: R = Quaternion(d, P[n][1]) @ R
                M = (R.to_matrix() @ b.matrix_local.to_3x3()).to_4x4(); M.translation = base.translation
            elif n[0] == 'f' and n[1].isdigit() and curl.get(n[-1]) is not None:
                i, j = int(n[1]), int(n[2]); amt, thumb, spread = (list(curl[n[-1]]) + [None, 0.0])[:3]
                a = (thumb if (i == 4 and thumb is not None) else amt) * (1 + .25 * j)
                M = base @ Euler((-a, 0, (1.5 - i) * spread if j == 0 and i < 4 else 0), 'XYZ').to_matrix().to_4x4()
            else:
                M = base
            PM[n] = M; pbs[n].matrix_basis = base.inverted() @ M

    def apply(self, F, cam=None):
        c = self.c
        for o in c.objs: o.hide_render = F.hide
        for vis, objs in c.heads.items():
            for o in objs: o.hide_render = F.hide or vis != F.vis
        if F.hide: return
        self.pose_rig(F.P, F.curl)
        c.root.location = tuple(F.loc); c.root.rotation_euler = (math.radians(F.lean), 0, math.radians(self.home_rot + F.rot))
        sq = F.squash; c.root.scale = (F.scale / math.sqrt(sq),) * 2 + (F.scale * sq,)
        bpy.context.view_layer.update()
        tgt = Vector(F.look) if F.look is not None else (cam.location if cam else Vector((0, -5, 1)))
        if not hasattr(self, 'brows'):
            self.brows = [(o, o.location.copy(), o.rotation_euler.copy()) for o in c.objs if o.get('src', '').startswith('brow')]
        for o, l0, r0 in self.brows: o.location = l0 + Vector((0, 0, .011 * F.brow))
        hr = c.headrig.matrix_world.translation; v = c.headrig.matrix_world.to_3x3().normalized().inverted() @ (tgt - hr)
        lx = math.degrees(math.atan2(v.x, -v.y)) + F.look_off[0]; ly = math.degrees(math.atan2(v.z, math.hypot(v.x, v.y))) + F.look_off[1]
        lx, ly = clamp(lx, -24, 24), clamp(ly, -14, 16)
        for sock, ball, lid in c.eyes:
            ball.rotation_euler = (math.radians(-ly), 0, math.radians(lx))
            lid.rotation_euler = (-.8 + 2.25 * F.blink - math.radians(ly) * .35 * (1 - F.blink), 0, 0)   # lids follow the eyes a bit

    # ---- life layer: always on ----
    def life(self, F, t, energy=1.0):
        sd = self.seed; br = math.sin(2 * math.pi * t / 3.4 + sd)                          # breath ~ 3.4 s
        sp = F.P.get('spine', (np.array([0, 0, 1.0]), 0.0))
        F.P['spine'] = (rot_about(sp[0], (1, 0, 0), -.025 * br + .02 * fbm(t * .35, sd + 1) * energy), sp[1] + .03 * fbm(t * .3, sd + 2) * energy)
        hd = F.P.get('head', (np.array([0, 0, 1.0]), 0.0))
        F.P['head'] = (rot_about(rot_about(hd[0], (1, 0, 0), .04 * fbm(t * .45, sd + 4) * energy), (0, 1, 0), .05 * fbm(t * .38, sd + 5) * energy), hd[1] + .07 * fbm(t * .3, sd + 6) * energy)
        for s in ('L', 'R'):                                                                     # arms breathe too
            u = F.P.get('upper.' + s)
            if u is not None: F.P['upper.' + s] = (rot_about(u[0], (0, 1, 0), (.012 * br + .015 * fbm(t * .5, sd + (7 if s == 'L' else 8))) * (1 if s == 'L' else -1)), u[1])
        F.loc[2] += .002 * self.h * br
        F.rot += 2.0 * fbm(t * .25, sd + 9) * energy                                             # weight shift
        F.blink = max(F.blink, self.blink(t))
        F.look_off = (F.look_off[0] + 3.0 * self.dart(t, 0), F.look_off[1] + 1.5 * self.dart(t, 1))
        return F
    def blink(self, t):
        best = 0.0
        for b in self.blinks:
            if b > t + .2: break
            u = t - b
            if 0 <= u < .2: best = max(best, ease_out(u / .06) if u < .06 else 1 - ease_io((u - .06) / .14))
        return best
    def dart(self, t, ax):
        """eye saccades: hold, then snap quickly to a new nearby spot"""
        k = math.floor(t / 1.3 + self.seed * .37); f = t / 1.3 + self.seed * .37 - k
        a, b = noise1(k * 3.1, self.seed + ax * 5), noise1((k + 1) * 3.1, self.seed + ax * 5)
        return lerp(a, b, ease_out(f / .08) if f > .0 else 0) if f < .08 else b

    # ---- groove: dance to the beat ----
    def groove(self, F, t, bpm, amt=1.0, t0=0.0, style='bounce'):
        if amt <= 0: return F
        beat = (t - t0) * bpm / 60; ph = 2 * math.pi * beat; sway = math.sin(ph / 2)
        bounce = (.5 + .5 * math.cos(ph)) ** 1.5                                                # down ON the beat
        drop = amt * .03 * self.h * bounce
        F.P.update(self.crouch(drop + .004 * self.h)); F.loc[2] -= drop
        sp = F.P.get('spine', (np.array([0, 0, 1.0]), 0.0))
        F.P['spine'] = (rot_about(sp[0], (0, 1, 0), .09 * sway * amt), sp[1] + .06 * sway * amt)
        hd = F.P.get('head', (np.array([0, 0, 1.0]), 0.0))
        bob = math.sin(ph - .6)                                                                  # head bob lags the body
        F.P['head'] = (rot_about(rot_about(hd[0], (0, 1, 0), -.12 * sway * amt), (1, 0, 0), -.07 * bob * amt), hd[1] - .08 * sway * amt)
        F.rot += 6 * sway * amt
        if style == 'shoulders':
            for s, sd in ((1, 'L'), (-1, 'R')):
                u = F.P.get('upper.' + sd)
                if u is not None: F.P['upper.' + sd] = (rot_about(u[0], (0, 1, 0), s * .12 * amt * max(0, math.sin(ph / 2 + (0 if s > 0 else math.pi)))), u[1])
        return F

    # ---- gestures ----
    def wave(self, F, t, w, side='L', speed=2.4):
        if w <= 0: return F
        s = 1 if side == 'L' else -1
        F.P = self.arms(F.P, 'wave', w, side)
        osc = math.sin(2 * math.pi * speed * t) * w                                   # forearm swings about the elbow, the hand flaps after it
        for n, amp, ph in (('fore.' + side, .32, 0.0), ('hand.' + side, .5, -.7)):
            if n in F.P: F.P[n] = (rot_about(F.P[n][0], (0, 1, 0), s * amp * math.sin(2 * math.pi * speed * t + ph) * w), F.P[n][1])
        F.curl[side] = list(np.array(F.curl[side]) * (1 - w) + np.array(CURL['open']) * w)
        hd = F.P.get('head', (np.array([0, 0, 1.0]), 0.0)); F.P['head'] = (rot_about(hd[0], (0, 1, 0), -s * .12 * w), hd[1] + s * .1 * w)
        return F
    def clap(self, F, t, w, bpm, t0=0.0, every=1.0):
        """clap on every `every` beats starting at t0: hands snap together on the beat, open between"""
        if w <= 0: return F
        beat = (t - t0) * bpm / 60 / every; u = beat - math.floor(beat)
        # 1 = closed: hands meet on the beat, spring open fast, drift and then swing back in for the next one
        k = 1 - ease_out(u / .14) if u < .14 else ease_in((u - .55) / .45) if u > .55 else 0.0
        P = self.blend(sides(A['clap_o']), sides(A['clap_c']), k)
        F.P = self.blend(F.P, {**F.P, **P}, w)
        for sd in 'LR': F.curl[sd] = list(np.array(F.curl[sd]) * (1 - w) + np.array(CURL['flat']) * w)
        return F
    def nod(self, F, t, t0, n=2, amp=.22, rate=4.0):
        u = t - t0; dur = n / rate
        if not 0 <= u <= dur + .2: return F
        a = amp * math.sin(2 * math.pi * rate * u) * (1 - ss(dur - .1, dur + .2, u)) * ss(0, .06, u)
        hd = F.P.get('head', (np.array([0, 0, 1.0]), 0.0)); F.P['head'] = (rot_about(hd[0], (1, 0, 0), -abs(a)), hd[1]); return F
    def shake(self, F, t, t0, n=3, amp=.35, rate=3.5):
        u = t - t0; dur = n / rate
        if not 0 <= u <= dur + .25: return F
        a = amp * math.sin(2 * math.pi * rate * u) * (1 - ss(dur - .1, dur + .25, u)) * ss(0, .08, u)
        hd = F.P.get('head', (np.array([0, 0, 1.0]), 0.0)); F.P['head'] = (hd[0], hd[1] + a); return F

    # ---- locomotion ----
    def walk(self, F, t, w, cadence=2.2, stride=.42, bounce=1.0, waddle=1.0, sneak=False):
        """walk cycle (cadence = steps per second). returns F; caller moves the root along its path at speed self.walk_speed()"""
        if w <= 0: return F
        ph = 2 * math.pi * t * cadence / 2                                                      # one cycle = 2 steps
        legs = {}
        for sd, off in (('L', 0.0), ('R', math.pi)):
            p = ph + off; sw = stride * math.sin(p)                                             # + = forward
            kn = .18 + (.95 if not sneak else 1.2) * max(0.0, math.sin(p + math.pi / 2)) ** 1.6 * (1 if math.cos(p) > -0.2 else .3)
            legs.update(self.leg(sd, sw * (.9 if not sneak else .7), kn))
        F.P = self.blend(F.P, {**F.P, **legs}, w)
        arm = {}
        for sd, off in (('L', math.pi), ('R', 0.0)):                                            # arms opposite to the legs
            k = .5 + .5 * math.sin(ph + off)
            arm.update(self.blend(sides(A['swing_b'], False if sd == 'L' else 'R'), sides(A['swing_f'], False if sd == 'L' else 'R'), k))
        if not sneak: F.P = self.blend(F.P, {**F.P, **arm}, w)
        bob = abs(math.cos(ph)); F.loc[2] += w * (.018 * bounce * self.h * (bob - .5) - (.01 * self.h if sneak else 0))
        F.rot += w * 7 * waddle * math.sin(ph)                                                  # hips lead
        sp = F.P.get('spine', (np.array([0, 0, 1.0]), 0.0))
        F.P['spine'] = (rot_about(rot_about(sp[0], (0, 1, 0), .07 * waddle * w * math.sin(ph)), (1, 0, 0), -.06 * w), sp[1] - .12 * w * math.sin(ph))
        hd = F.P.get('head', (np.array([0, 0, 1.0]), 0.0))
        F.P['head'] = (rot_about(hd[0], (0, 1, 0), -.08 * waddle * w * math.sin(ph - .5)), hd[1] + .1 * w * math.sin(ph))
        return F
    def walk_speed(self, cadence=2.2, stride=.42):
        """metres per second that keeps the planted foot from sliding (step length ~ 2 * leg * sin(stride))"""
        L = self.len['thigh.L'] + self.len['shin.L']; return 2 * L * math.sin(stride * .9) * cadence * .55
    def jump(self, F, t, t0, height=.2, air=.42, crouch=.06):
        """anticipation crouch (0.16 s) -> stretch launch -> air -> squash landing -> settle. returns F"""
        u = t - t0; H = self.h
        if u < -0.16 or u > air + .45: return F
        if u < 0:                                                                                # crouch down
            k = ease_io((u + .16) / .16); d = crouch * H * k
            F.P.update(self.crouch(d)); F.loc[2] -= d; F.squash *= 1 - .08 * k
            F.P = self.arms(F.P, {'upper': (.3, .45, -.84), 'fore': (.3, .4, -.86), 'hand': (.3, .35, -.88)}, k * .8)
        elif u < air:                                                                            # flight
            k = u / air; F.loc[2] += height * H * 4 * k * (1 - k); F.squash *= 1 + .12 * math.sin(math.pi * k) ** .5 * (1 - k)
            F.P.update(self.leg('L', .35 * math.sin(math.pi * k), .9 * math.sin(math.pi * k))); F.P.update(self.leg('R', .2 * math.sin(math.pi * k), 1.1 * math.sin(math.pi * k)))
            F.P = self.arms(F.P, 'v', ease_out(k / .16) * (1 - ss(.8, 1, k) * .35))
            F.curl = {'L': list(CURL['open']), 'R': list(CURL['open'])}
        else:                                                                                    # land: squash and recover
            v = u - air; k = math.exp(-v * 9) * (1 - math.exp(-v * 60)); d = crouch * H * 1.1 * k + .008 * H * damp(v, 3.2, 6)
            F.P.update(self.crouch(max(0, d))); F.loc[2] -= max(0, d); F.squash *= 1 - .12 * k
            F.P = self.arms(F.P, 'open', .5 * k)
        return F

    # ---- follow-through: evaluate the performance a little in the past for the end of each chain ----
    def lagged(self, perform, t):
        """perform(t) -> Frame. Returns the Frame at t with each joint taken slightly earlier along its chain"""
        F = perform(t); cache = {}
        for n in list(F.P):
            lag = LAG.get(n.split('.')[0], 0.0)
            if lag <= 0: continue
            if lag not in cache: cache[lag] = perform(t - lag).P
            if n in cache[lag]: F.P[n] = cache[lag][n]
        return F

# ---------------- acting keys ----------------
class Keys:
    """[(t_start, dur, value, ease)] : holds each value, moves to the next over `dur` seconds with the given ease.
    values are anything lerp-able by `mix(a, b, w)`"""
    def __init__(self, keys, mix):
        self.k = sorted(keys, key=lambda x: x[0]); self.mix = mix
    def __call__(self, t):
        cur = self.k[0][2]
        for t0, dur, val, ez in self.k[1:]:
            if t < t0: break
            w = EASE[ez]((t - t0) / max(dur, 1e-6)) if t < t0 + dur else 1.0
            cur = self.mix(cur, val, w) if w < 1 else val
            if t < t0 + dur: return cur
        return cur
def keyf(keys):
    """scalar keys"""
    return Keys(keys, lambda a, b, w: a + (b - a) * w)

# ---------------- secondary motion: bouncy pigtails ----------------
class Pigtails:
    """Spring-driven pigtail puffs (girl only). The puffs are bent about their hair ties by a damped spring that reacts
    to how the head accelerates, so they bounce on landings, swing on turns and settle after. The hair mesh, the strand
    curves and the ties are bent together. Needs the performance function (not lagged) to look back in time."""
    def __init__(self, actor, freq=2.4, zeta=.25, gain=1.3):
        c = actor.c; self.a = actor; GS = c.GS; HC = np.asarray(GS.HC, float); self.freq, self.zeta, self.gain = freq, zeta, gain
        self.piv = []
        for s, T, o in GS.tie_frames(): self.piv.append((s, np.asarray(T, float) - HC, nrm(o)))
        self.targets = []
        for ob in c.objs:
            src = ob.get('src', '')
            if src in ('hair', 'tie0', 'tie1'):
                v = np.empty(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', v); self.targets.append(('mesh', ob, v.reshape(-1, 3)))
            elif ob.type == 'CURVES':
                pd = ob.data.position_data; v = np.empty(len(pd) * 3, np.float32); pd.foreach_get('vector', v); self.targets.append(('curves', ob, v.reshape(-1, 3).astype(float)))
        self.W = []
        for kind, ob, v in self.targets:
            ws = []
            for s, T, o in self.piv:
                along = (v - T) @ o; side = s * v[:, 0] > .1
                ws.append(np.where(side, np.clip((along - .015) / .09, 0, 1) ** 1.5, 0.0))
            self.W.append(ws)
    def tie_world(self, F, s):
        """approximate world position of one tie from a Frame without evaluating the rig (root + spine + head tilt)"""
        H = self.a.h; hd = F.P.get('head', (np.array([0, 0, 1.0]), 0.0))[0]; sp = F.P.get('spine', (np.array([0, 0, 1.0]), 0.0))[0]
        p = np.array([0, 0, .5 * H]) + nrm(sp) * .12 * H + nrm(hd) * .22 * H + np.array([s * .2 * H, 0, 0])
        ang = math.radians(self.a.home_rot + F.rot); ca, sa = math.cos(ang), math.sin(ang)
        p = np.array([ca * p[0] - sa * p[1], sa * p[0] + ca * p[1], p[2] * F.squash])
        return F.loc + p
    def simulate(self, perform, t, window=1.6, dt=1 / 96):
        """spring state at t for both puffs: displacement (world, metres)"""
        ts = np.arange(t - window, t + 1e-9, dt); Fs = [perform(x) for x in ts]
        pos = {s: np.array([self.tie_world(F, s) for F in Fs]) for s, _, _ in self.piv}
        w = 2 * math.pi * self.freq; out = {}
        for s in pos:
            P = pos[s]; acc = np.zeros_like(P); acc[1:-1] = (P[2:] - 2 * P[1:-1] + P[:-2]) / dt ** 2
            x = np.zeros(3); v = np.zeros(3)
            for k in range(len(ts)):
                a = -w * w * x - 2 * self.zeta * w * v - acc[k] * self.gain; v += a * dt; x += v * dt
            out[s] = x
        return out
    def apply(self, perform, t):
        disp = self.simulate(perform, t)
        hm = self.a.c.headrig.matrix_world.to_3x3().normalized().inverted(); L = .16 * self.a.h
        rots = []
        for s, T, o in self.piv:
            d = np.array(hm @ Vector(disp[s])); d -= o * (d @ o)                         # head-local, sideways to the puff only
            ang = .45 * math.tanh(np.linalg.norm(d) / L / .45); ax = np.cross(o, d); n = np.linalg.norm(ax)
            rots.append((T, ax / n if n > 1e-9 else np.array([1.0, 0, 0]), ang))
        for (kind, ob, v0), ws in zip(self.targets, self.W):
            v = v0.copy()
            for (T, ax, ang), wv in zip(rots, ws):
                m = wv > 0
                if ang < 1e-5 or not m.any(): continue
                p = v[m] - T; th = (ang * wv[m])[:, None]; c, s_ = np.cos(th), np.sin(th)      # Rodrigues, angle grows along the puff
                v[m] = T + p * c + np.cross(ax, p) * s_ + np.outer(p @ ax, ax) * (1 - c)
            if kind == 'mesh': ob.data.vertices.foreach_set('co', v.ravel()); ob.data.update()
            else: ob.data.position_data.foreach_set('vector', v.astype(np.float32).ravel()); ob.data.update_tag()
        return rots
