"""Sculpt the lead girl as signed-distance fields and mesh every part.
python3 girl_shapes.py OUT.npz   -> verts/faces (+ material ids) for each part.
World units are metres; she stands on z = 0, faces -Y, her left is +X. Total height ~1.0 m."""
import sys, time
import numpy as np
from sdf import Grid, F, smin, smax, union, sphere, ellipsoid, round_cone, chain, torus, rbox, frame

HC = np.array([0, 0, .74], F)                      # head centre
def H(x, y, z): return HC + np.array([x, y, z], F)
def ss(a, b, x): k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)
def lerp(a, b, k): return a + (b - a) * k
class Pts:   # evaluate SDFs at arbitrary points with the same functions
    def __init__(self, p): self.x, self.y, self.z = p[:, 0].astype(F), p[:, 1].astype(F), p[:, 2].astype(F)

CRAN_C, CRAN_R = H(0, .012, .03), np.array([.205, .19, .195], F)
def on_cranium(theta, phi, off):
    """point on the cranium ellipsoid; theta = azimuth from the front (+ toward her left, +x), phi = elevation"""
    d = np.array([np.sin(theta) * np.cos(phi), -np.cos(theta) * np.cos(phi), np.sin(phi)], F)
    r = 1 / np.sqrt(((d / CRAN_R) ** 2).sum())
    return CRAN_C + d * (r + off)

EYE_C = [H(s * .07, -.13, -.014) for s in (1, -1)]
EYE_R = .067; EYE_S = (1, .86, 1.15)
MOUTH = H(0, -.171, -.099)

# ---------- head ----------
def head_base(g):
    d = ellipsoid(g, CRAN_C, CRAN_R)
    d = smin(d, ellipsoid(g, H(0, -.03, -.06), (.168, .148, .14)), .08)
    for s in (1, -1): d = smin(d, sphere(g, H(s * .086, -.093, -.072), .086), .05)
    d = smin(d, sphere(g, H(0, -.098, -.113), .06), .04)
    nose = union([round_cone(g, H(0, -.17, -.01), H(0, -.197, -.043), .01, .016), sphere(g, H(0, -.2, -.05), .019),
                  sphere(g, H(.017, -.19, -.058), .0115), sphere(g, H(-.017, -.19, -.058), .0115)], .01)
    d = smin(d, nose, .014)                                                                    # small shaped nose
    for s in (1, -1): d = smax(d, -ellipsoid(g, H(s * .0095, -.199, -.066), (.0055, .0068, .0034)), .002)   # nostrils
    for s, c in zip((1, -1), EYE_C):                                                          # eye sockets
        d = smax(d, -ellipsoid(g, c + np.array([0, .004, 0], F), (EYE_R * 1.1, EYE_R * .95, EYE_R * 1.2)), .014)
    for s in (1, -1):                                                                         # ears
        d = smin(d, ellipsoid(g, H(s * .197, .004, -.035), (.03, .043, .058)), .02)
        d = smax(d, -ellipsoid(g, H(s * .222, -.004, -.035), (.012, .024, .036)), .008)
    return d

VISEMES = {   # width, height, corner lift, top offset
    'smile': None, 'mm': None,
    'grin': (.078, .058, 5.0, .004), 'ah': (.052, .066, 2.5, .002), 'eh': (.064, .042, 4.0, .002),
    'ee': (.07, .026, 4.0, .002), 'oo': (.027, .031, 0, 0),
}
def mouth_sdf(g, vis):
    p = VISEMES[vis]
    if p is None:     # closed: a soft smile groove
        pts, rad = [], []
        lift = 10.0 if vis == 'smile' else 3.0
        for t in np.linspace(-1, 1, 11):
            x = t * .056; pts.append(MOUTH + np.array([x, .0 + abs(t) * .008, lift * x * x], F)); rad.append(.0068 - .0022 * abs(t) ** 2)
        return chain(g, pts, rad, .004)
    w, h, lift, top = p
    if vis == 'oo': return ellipsoid(g, MOUTH + np.array([0, .03, -.012], F), (w, .05, h))
    dx = g.x - MOUTH[0]
    zt = MOUTH[2] + top + lift * dx ** 2                            # upper edge, corners curl up
    zb = zt - h * (1 - (dx / w) ** 2)                                # deep U lower edge meeting it at the corners
    d = np.maximum(g.z - zt, zb - g.z)
    return smax(d, ellipsoid(g, MOUTH + np.array([0, .036, top - h * .4], F), (w * 1.2, .062, h * 1.25)), .004)

def head(vis, step=.0022):
    g = Grid(HC - [.24, .235, .23], HC + [.24, .235, .25], step)
    d = smax(head_base(g), -mouth_sdf(g, vis), .007 if VISEMES[vis] else .003)
    v, f = g.mesh(d)
    # faces inside the carved mouth get the mouth-interior material
    cen = v[f].mean(1); md = mouth_sdf(Pts(cen), vis)
    mat = (md < (-.0005 if VISEMES[vis] else .0006)).astype(np.int32)
    if VISEMES[vis]:   # pink lower lip on the soft rim below the opening
        lo = cen[:, 2] < MOUTH[2] - .004
        lip = (md >= -.0005) & (np.abs(cen[:, 0] - MOUTH[0]) < VISEMES[vis][0] * .92) & np.where(lo, md < .0075, md < .0042)
        mat[lip] = 2
    return v, f, mat

def teeth_tongue(vis):
    p = VISEMES[vis]
    if p is None: return None
    w, h, lift, top = p; out = {}
    g = Grid(MOUTH - [.08, .02, .09], MOUTH + [.08, .08, .04], .0012)
    if vis != 'oo':
        tz = MOUTH[2] + top - .006
        t = rbox(g, (MOUTH[0], MOUTH[1] + .02, tz), (w * .74, .012, .0095), .006)
        t = smax(t, -(g.y - (MOUTH[1] + .006 + 18 * (g.x - MOUTH[0]) ** 2)), .002)   # curve the front of the teeth
        out['teeth'] = g.mesh(t)
    ton = ellipsoid(g, MOUTH + np.array([0, .052, top - h * .92], F), (max(w * .58, .016), .03, max(h * .32, .01)))
    out['tongue'] = g.mesh(ton)
    return out

# ---------- hair ----------
def tie_frames():
    out = []
    for s in (1, -1):
        T = on_cranium(s * 1.5, .62, .0); o = np.array([s * .92, .1, .38], F); o /= np.linalg.norm(o); out.append((s, T, o))
    return out
SWOOP = ([on_cranium(.42, 1.05, -.008), on_cranium(.2, .82, .008), on_cranium(-.15, .65, .01), on_cranium(-.45, .55, .008), on_cranium(-.64, .44, .002)],
         [.024, .033, .034, .025, .007])
def hairline(y): return np.interp(y, [-.25, -.15, -.09, -.03, .03, .08, .18], [.135, .128, .065, .012, .03, .0, -.19]).astype(F)
def hair_sdf(g, grooves=True):
    cap = ellipsoid(g, CRAN_C + np.array([0, .004, .004], F), CRAN_R + .014)
    d = smax(cap, (HC[2] + hairline(g.y - HC[1])) - g.z, .02)
    d = smin(d, chain(g, SWOOP[0], SWOOP[1], .014), .034)
    if grooves:
        d = smax(d, -chain(g, [on_cranium(.36, .78, .016), on_cranium(.33, 1.05, .016), on_cranium(.25, 1.35, .016)], [.0025, .003, .0015]), .004)   # side part
    for s, T, out in tie_frames():
        up, fw = np.array([0, 0, 1], F), np.array([0, -1, 0], F)
        P = lambda a, b, c: T + out * a + up * b + fw * c
        puff = union([chain(g, [P(-.01, 0, 0), P(.07, .0, 0)], [.026, .03], 0),
                      sphere(g, P(.12, .01, 0), .062), sphere(g, P(.165, -.03, .0), .058),
                      sphere(g, P(.13, .02, .038), .05), sphere(g, P(.135, .02, -.038), .05),
                      chain(g, [P(.19, -.075, 0), P(.215, -.13, .005), P(.205, -.17, .01)], [.044, .026, .008], .01)], .03)
        d = smin(d, puff, .016)
    return d
def hair(step=.0024):
    g = Grid(HC - [.44, .26, .23], HC + [.44, .26, .32], step)
    v, f = g.mesh(hair_sdf(g))
    return (v, f), [(T + o * .045, o) for s, T, o in tie_frames()]

def _project(P, off, iters=5, e=.0006):
    P = P.astype(F).copy()
    for _ in range(iters):
        d = hair_sdf(Pts(P), False)
        gr = np.stack([hair_sdf(Pts(P + np.array(v, F) * e), False) - hair_sdf(Pts(P - np.array(v, F) * e), False) for v in np.eye(3)], 1)
        n = gr / np.maximum(np.linalg.norm(gr, axis=1, keepdims=True), 1e-9)
        P = P - n * (d - off)[:, None]
    return P
def _slerp(a, b, t):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); w = np.arccos(np.clip(a @ b, -1, 1))
    if w < 1e-4: return np.outer(1 - t, a) + np.outer(t, b)
    return (np.outer(np.sin((1 - t) * w), a) + np.outer(np.sin(t * w), b)) / np.sin(w)
def strands(n_cap=19000, n_swoop=3200, n_tail=6500, K=16, seed=3):
    """combed hair strands lying on the hair shape -> list of (points, radii)"""
    rng = np.random.default_rng(seed); out = []; ties = {s: T + o * .04 for s, T, o in tie_frames()}; t = np.linspace(0, 1, K)
    while len(out) < n_cap:
        th, ph = rng.uniform(-np.pi, np.pi), np.arcsin(rng.uniform(-.45, 1))
        p = on_cranium(th, ph, 0); yr, zr = p[1] - HC[1], p[2] - HC[2]
        if zr < hairline(np.array([yr]))[0] + .004: continue
        if chain(Pts(p[None]), SWOOP[0], SWOOP[1], .014)[0] < .004: continue   # under the swoop
        xp = .06 * ss(0, -.15, yr); s = 1 if p[0] > xp else -1
        u = _slerp(p - CRAN_C, ties[s] - CRAN_C, t); pts = CRAN_C + u * np.linalg.norm(p - CRAN_C)
        pts[-1] = ties[s]; out.append((pts, rng.uniform(.0006, .0026)))
    C = np.array(SWOOP[0]); R = np.array(SWOOP[1]); tt = np.linspace(0, 1, len(C))
    for _ in range(n_swoop):
        a = rng.uniform(-1, 1); L = rng.uniform(.8, 1.0); ts = np.linspace(0, L, K)
        c = np.stack([np.interp(ts, tt, C[:, i]) for i in range(3)], 1); r = np.interp(ts, tt, R)
        tan = np.gradient(c, axis=0); nrm = c - CRAN_C; b = np.cross(tan, nrm); b /= np.linalg.norm(b, axis=1, keepdims=True)
        nu = nrm / np.linalg.norm(nrm, axis=1, keepdims=True)
        out.append((c + b * (a * r * .95)[:, None] + nu * (r * np.sqrt(1 - a * a) + .02)[:, None], rng.uniform(.0006, .0024)))
    for s, T, o in tie_frames():
        up = np.array([0, 0, 1], F); e1 = np.cross(o, up); e1 /= np.linalg.norm(e1); e2 = np.cross(e1, o)
        for _ in range(n_tail):
            a = rng.uniform(0, 2 * np.pi); L = rng.uniform(.88, 1.04); ts = np.linspace(0, L, K)
            base = T + np.outer(.03 + .2 * ts, o) + np.outer(-.17 * ts ** 2.2 + .03 * np.sin(np.pi * ts), up)
            rad = (.02 + .05 * np.sin(np.pi * np.clip(ts * 1.15, 0, 1))) * rng.uniform(.6, 1.1)
            out.append((base + np.outer(rad * np.cos(a), e1) + np.outer(rad * np.sin(a), e2), rng.uniform(.0006, .0026)))
    P = np.concatenate([p for p, _ in out]); off = np.repeat([o for _, o in out], K)
    P = _project(P, off)
    rad = np.tile(np.linspace(.00095, .0003, K), len(out)).astype(F)
    return P.reshape(len(out), K, 3), rad.reshape(len(out), K)

def tie(c, axis):
    g = Grid(c - .06, c + .06, .0012)
    d = torus(g, c, axis, .029, .0135)
    a = np.array(axis, F); side = np.cross(a, [0, -1, 0]); side /= np.linalg.norm(side)
    for k in (1, -1): d = smin(d, sphere(g, c + np.array([0, 0, .04], F) + np.array([0, -.018 * k, 0], F) + a * .006, .02), .004)
    return g.mesh(d)

def brows(step=.0011):
    out = []
    for s in (1, -1):
        pts = [on_cranium(s * th, ph, .002) for th, ph in ((.15, .385), (.3, .418), (.46, .378))]
        g = Grid(np.min(pts, 0) - .02, np.max(pts, 0) + .02, step)
        out.append(g.mesh(chain(g, pts, [.0052, .0085, .0048], .004)))
    return out

# ---------- body ----------
S_ = {s: np.array([s * .115, 0, .476], F) for s in (1, -1)}
E_ = {s: np.array([s * .196, -.004, .392], F) for s in (1, -1)}
W_ = {s: np.array([s * .262, -.01, .312], F) for s in (1, -1)}
HIP = {s: np.array([s * .062, 0, .3], F) for s in (1, -1)}
KNEE = {s: np.array([s * .066, -.006, .165], F) for s in (1, -1)}
ANK = {s: np.array([s * .068, 0, .055], F) for s in (1, -1)}
def hand_frame(s):
    a = W_[s] - E_[s]; a /= np.linalg.norm(a)
    n = np.array([-s, 0, 0], F); n -= a * (n @ a); n /= np.linalg.norm(n)       # palm normal (toward her body)
    b = np.cross(a, n); b = b if b[1] < 0 else -b                                 # toward her front
    return a, n, b
FING_L = [(.016, .011, .009), (.018, .012, .0098), (.017, .0112, .0094), (.013, .0092, .0082)]
def finger_chains(s):
    """knuckle -> mid -> end joints -> tip for index..pinky, then the thumb (3 points)"""
    a, n, b = hand_frame(s); W = W_[s]; out = []
    for i, Ls in enumerate(FING_L):
        sp = (1.5 - i) * .07; d = a * np.cos(sp) + b * np.sin(sp)
        p = [W + a * .066 + b * (.0278 - i * .0185) - n * .001]
        for j, L in enumerate(Ls): p.append(p[-1] + d * L + n * (.0018 + .0012 * j))
        out.append(np.array(p, F))
    t0 = W + a * .02 + b * .03 + n * .008; d1 = a * .45 + b * .75 + n * .45; d1 /= np.linalg.norm(d1)
    d2 = a * .7 + b * .45 + n * .55; d2 /= np.linalg.norm(d2)
    out.append(np.array([t0, t0 + d1 * .019, t0 + d1 * .019 + d2 * .016], F))
    return out
def hand(g, s, with_nails=False):
    a, n, b = hand_frame(s); W = W_[s]; R = np.stack([b, n, a])
    palm = smin(ellipsoid(g, W + a * .038, (.038, .0195, .037), R), ellipsoid(g, W + a * .03 + b * .02 + n * .007, (.017, .014, .022), R), .008)
    fingers = []
    for i, ch in enumerate(finger_chains(s)):
        if i < 4: fingers.append(chain(g, ch, [.0102, .0098, .0094, .0088], .004))
        else: fingers.append(chain(g, ch, [.0135, .0126, .0112], .004))
    d = smin(palm, union(fingers[:4], 0), .007)
    d = smin(d, fingers[4], .008)
    for ch in finger_chains(s)[:4]: d = smax(d, -sphere(g, ch[0] - n * .0135 + a * .002, .0042), .003)     # knuckle dimples
    d = smax(d, -torus(g, W + a * .004, a, .0375, .0032), .004)                                            # wrist crease
    return d
def nail_mask(P, s):
    m = np.zeros(len(P), bool); a, n, b = hand_frame(s)
    for i, ch in enumerate(finger_chains(s)):
        tip, prev = ch[-1], ch[-2]; d = tip - prev; d /= np.linalg.norm(d)
        c = tip - n * (.0072 if i < 4 else .0095) - d * .002; q = P - c
        m |= (np.abs(q @ d) < .0062) & (np.abs(q @ np.cross(d, n)) < (.0062 if i < 4 else .0078)) & (np.abs(q @ n) < .0045)
    return m

def torso_sdf(g):
    d = union([ellipsoid(g, (0, 0, .33), (.115, .095, .1)), ellipsoid(g, (0, -.012, .4), (.12, .1, .1)),
               ellipsoid(g, (0, 0, .47), (.11, .085, .07))], .05)
    return smin(d, round_cone(g, (0, .006, .47), (0, .012, .6), .053, .047), .03)
def arm_sdf(g, s):
    S, E, W = S_[s], E_[s], W_[s]
    return union([sphere(g, S, .056), round_cone(g, S, E, .055, .046), round_cone(g, E, W, .046, .036), sphere(g, W + (W - E) * .5, .045)], .022)
def armness(v):
    """0 = torso skin, 1 = arm skin (whichever sculpted part is nearer): keeps the side of the chest from following a raised arm"""
    P = Pts(np.asarray(v, F)); return ss(-.015, .015, torso_sdf(P) - np.minimum(arm_sdf(P, 1), arm_sdf(P, -1))).astype(F)

def body(step=.0018):
    g = Grid([-.34, -.15, 0], [.34, .14, .66], step)
    d = union([ellipsoid(g, (0, 0, .33), (.115, .095, .1)), ellipsoid(g, (0, -.012, .4), (.12, .1, .1)),
               ellipsoid(g, (0, 0, .47), (.11, .085, .07))], .05)
    d = smin(d, round_cone(g, (0, .006, .47), (0, .012, .6), .053, .047), .03)
    for s in (1, -1):
        S, E, W = S_[s], E_[s], W_[s]
        arm = union([sphere(g, S, .056), round_cone(g, S, E, .055, .046), ellipsoid(g, S + (E - S) * .45, (.054, .054, .05)),
                     round_cone(g, E, W, .046, .036), ellipsoid(g, E + (W - E) * .3, (.046, .046, .042))], .022)
        arm = smax(arm, -sphere(g, E + np.array([s * .006, .05, .006], F), .009), .008)        # soft elbow dimple
        arm = smin(arm, hand(g, s), .01)
        Hp, K, A = HIP[s], KNEE[s], ANK[s]
        leg = union([round_cone(g, Hp, K, .071, .056), ellipsoid(g, Hp + (K - Hp) * .4, (.07, .068, .06)),
                     ellipsoid(g, K + [0, -.004, .0], (.054, .056, .04)),
                     round_cone(g, K, A, .053, .038), ellipsoid(g, K + [0, .014, -.042], (.05, .048, .048)),
                     round_cone(g, A, A + [0, -.05, -.03], .037, .031)], .024)
        d = smin(smin(d, arm, .03), leg, .04)
    v, f = g.mesh(d)
    cen = v[f].mean(1); mat = np.zeros(len(f), np.int32)
    for s in (1, -1): mat[nail_mask(cen, s)] = 1
    return v, f, mat

def dress(step=.0022):
    g = Grid([-.27, -.21, .17], [.27, .21, .58], step)
    chest = ellipsoid(g, (0, -.002, .457), (.126, .1, .092))
    ang = np.arctan2(g.y, g.x)
    sk = round_cone(Pts_scaled(g, 1, 1 / .84), (0, 0, .43), (0, 0, .19), .119, .19)
    sk = sk - .0045 * np.sin(9 * ang) * ss(.27, .2, g.z)                            # soft scalloped hem
    d = smin(chest, smax(sk, .203 - g.z, .018), .03)
    d = smin(d, smax(ellipsoid(g, (0, -.012, .4), (.134, .114, .112)), .2 - g.z, .01), .02)     # hug the tummy
    d = smin(d, round_cone(g, (-.11, 0, .487), (.11, 0, .487), .056, .056), .03)              # cover the shoulders
    for s in (1, -1): d = smin(d, sphere(g, S_[s] + [s * .012, 0, -.005], .06), .02)  # puffy sleeves
    d = smax(d, -round_cone(g, (0, .006, .49), (0, .012, .62), .06, .06), .012)          # neckline
    for s in (1, -1): d = smax(d, -round_cone(g, S_[s] + (E_[s] - S_[s]) * .6, E_[s], .045, .045), .008)   # sleeve openings
    return g.mesh(d)
class Pts_scaled:
    def __init__(self, g, sx, sy): self.x, self.y, self.z = g.x * sx, g.y * sy, g.z

def collar(step=.0012):
    g = Grid([-.1, -.13, .47], [.1, .02, .57], step)
    parts = []
    for s in (1, -1):
        R = frame([s * .35, -1, .55]); parts.append(ellipsoid(g, (s * .036, -.072, .525), (.046, .03, .011), np.stack([R[0], R[2], R[1]])))
    d = union(parts, .004)
    d = smax(d, -round_cone(g, (0, .006, .49), (0, .012, .62), .056, .056), .004)
    return g.mesh(d)

def shoes(step=.0014):
    out = []
    for s in (1, -1):
        A = ANK[s]; g = Grid(A - [.07, .12, .07], A + [.07, .07, .04], step)
        d = union([ellipsoid(g, A + [0, -.028, -.028], (.046, .074, .036)), ellipsoid(g, A + [0, .0, -.02], (.042, .05, .036))], .02)
        d = smax(d, -g.z + .002, .008)
        d = smax(d, -ellipsoid(g, A + [0, .01, .012], (.034, .04, .03)), .006)          # opening
        d = smin(d, chain(g, [A + [-.04, -.03, -.004], A + [0, -.046, .006], A + [.04, -.03, -.004]], [.0065, .0065, .0065], .004), .004)
        out.append(g.mesh(d))
    return out

def socks(step=.0014):
    out = []
    for s in (1, -1):
        A = ANK[s]; g = Grid(A - [.06, .06, .05], A + [.06, .06, .05], step)
        d = smin(round_cone(g, A + [0, 0, -.015], A + [0, 0, .024], .0435, .0445), torus(g, A + [0, 0, .023], [0, 0, 1], .043, .0065), .005)
        out.append(g.mesh(d))
    return out

# ---------- how the scene builder should assemble her ----------
SCENE = dict(
    kind='girl',
    colors=dict(skin='#ffc3a3', blush='#ff8a8e', hair='#4e2510', hair_dark='#4a220e', hair_light='#5e2d14', strand='#8a4220', brow='#8a5030', lip='#ec7f80', lash='#2a1409'),
    mats={'dress': ('#ff4f63', 'cloth'), 'white': ('#fbfbf8', 'soft'), 'shoe': ('#ff3d54', 'shiny'), 'yellow': ('#ffc928', 'gloss')},
    palette=[('#f6c19c', 'skin'), ('#8a4626', 'hair'), ('#ff4f63', 'dress'), ('#ffc928', 'bobbles'), ('#7d4a22', 'eyes'), ('#fbfbf8', 'collar')],
    blush=[((.098, -.155, -.068), .075, .8), ((-.098, -.155, -.068), .075, .8), ((0, -.215, -.047), .03, .35)],
    head_scale=1.12, head_lift=.175 * .12,
    bones=[('hips', (0, 0, .27), (0, 0, .4), None), ('spine', (0, 0, .4), (0, 0, .5), 'hips'), ('head', (0, 0, .5), (0, 0, .7), 'spine')],
    cloth=[('dress', ['dress'], dict(scale={'thigh.L': .15, 'thigh.R': .15, 'shin.L': 0, 'shin.R': 0, 'fore.L': 0, 'fore.R': 0, 'hand.L': 0, 'hand.R': 0, 'head': .2}, power=5.0, sleeve=True))],
    rigid=[('collar', ['white'], 'spine'), ('shoe0', ['shoe'], 'shin.L'), ('shoe1', ['shoe'], 'shin.R'), ('sock0', ['white'], 'shin.L'), ('sock1', ['white'], 'shin.R')],
    head_parts=[('hair', ['hair']), ('tie0', ['yellow']), ('tie1', ['yellow']), ('brow0', ['brow']), ('brow1', ['brow'])],
    hide_box=(.215, .47, .108), star='cherry', lash_flicks=3, lash_scale=1.0, height=1.0, poses={},
)

if __name__ == '__main__':
    t0 = time.time(); out = {}
    def put(name, vf, mat=None):
        out[name + ':v'], out[name + ':f'] = vf[0].astype(F), vf[1].astype(np.int32)
        if mat is not None: out[name + ':m'] = mat
        print(f'{name:14s} {len(vf[0]):8d} verts  {time.time() - t0:6.1f}s', flush=True)
    which = sys.argv[2].split(',') if len(sys.argv) > 2 else ['all']
    want = lambda k: 'all' in which or k in which
    if want('head'):
        for vis in VISEMES:
            v, f, m = head(vis); put('head_' + vis, (v, f), m)
            tt = teeth_tongue(vis)
            if tt:
                for k, vf in tt.items(): put(f'{k}_{vis}', vf)
    if want('hair'):
        hv, ties = hair(); put('hair', hv)
        for i, (c, a) in enumerate(ties): put(f'tie{i}', tie(c, a))
        for i, b in enumerate(brows()): put(f'brow{i}', b)
        P, Rr = strands(); out['strands:p'] = P.astype(F); out['strands:r'] = Rr.astype(F); print('strands', P.shape, time.time() - t0, flush=True)
    if want('body'):
        bv = body(); put('body', bv[:2], bv[2]); put('dress', dress()); put('collar', collar())
        for i, m in enumerate(shoes()): put(f'shoe{i}', m)
        for i, m in enumerate(socks()): put(f'sock{i}', m)
    import os
    if os.path.exists(sys.argv[1]) and 'all' not in which:
        old = dict(np.load(sys.argv[1])); old.update(out); out = old
    np.savez_compressed(sys.argv[1], **out); print('saved', sys.argv[1])
