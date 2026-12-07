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
    d = smin(d, ellipsoid(g, H(0, -.199, -.047), (.025, .019, .018)), .016)                 # button nose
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
        lip = (md >= -.0005) & (md < .0075) & (cen[:, 2] < MOUTH[2] - .004) & (np.abs(cen[:, 0] - MOUTH[0]) < VISEMES[vis][0] * .85)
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
def hair(step=.0024):
    g = Grid(HC - [.44, .26, .23], HC + [.44, .26, .32], step)
    cap = ellipsoid(g, CRAN_C + np.array([0, .004, .004], F), CRAN_R + .014)
    y = g.y - HC[1]
    zc = np.interp(y, [-.25, -.15, -.09, -.03, .03, .08, .18], [.135, .128, .065, .012, .03, .0, -.19]).astype(F)
    d = smax(cap, (HC[2] + zc) - g.z, .02)
    # soft rounded fringe, swept from a side part on her left
    swoop = chain(g, [on_cranium(.42, 1.05, -.008), on_cranium(.2, .82, .008), on_cranium(-.15, .65, .01), on_cranium(-.45, .55, .008), on_cranium(-.64, .44, .002)],
                  [.024, .033, .034, .025, .007], .014)
    d = smin(d, swoop, .034)
    d = smax(d, -chain(g, [on_cranium(.36, .78, .016), on_cranium(.33, 1.05, .016), on_cranium(.25, 1.35, .016)], [.0025, .003, .0015]), .004)   # side part
    # shallow combing grooves from the crown toward each pigtail
    grooves = []
    for s in (1, -1):   # combed lines converging on each pigtail tie, from the front hairline and from the back
        for k in range(7):
            pts = [on_cranium(s * (2.95 - k * .2), -.15 + k * .1, .013), on_cranium(s * (2.2 - k * .08), .35 + k * .03, .0145), on_cranium(s * 1.62, .64, .013)]
            grooves.append(chain(g, pts, [.001, .0034, .0016]))
    d = smax(d, -union(grooves, 0), .007)
    # two puffy pigtails
    ties = []
    for s in (1, -1):
        T = on_cranium(s * 1.5, .62, .0); out = np.array([s * .92, .1, .38], F); out /= np.linalg.norm(out)
        up, fw = np.array([0, 0, 1], F), np.array([0, -1, 0], F)
        P = lambda a, b, c: T + out * a + up * b + fw * c
        puff = union([chain(g, [P(-.01, 0, 0), P(.07, .0, 0)], [.026, .03], 0),
                      sphere(g, P(.12, .01, 0), .062), sphere(g, P(.165, -.03, .0), .058),
                      sphere(g, P(.13, .02, .038), .05), sphere(g, P(.135, .02, -.038), .05),
                      chain(g, [P(.19, -.075, 0), P(.215, -.13, .005), P(.205, -.17, .01)], [.044, .026, .008], .01)], .03)
        d = smin(d, puff, .016); ties.append((T + out * .045, out))
    v, f = g.mesh(d)
    return (v, f), ties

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
def hand(g, s):
    a = W_[s] - E_[s]; a /= np.linalg.norm(a)
    n = np.array([-s, 0, 0], F); n -= a * (n @ a); n /= np.linalg.norm(n)
    b = np.cross(a, n); b = b if b[1] < 0 else -b             # b points to her front
    W = W_[s]; parts = [ellipsoid(g, W + a * .034, (.034, .019, .038), np.stack([b, n, a]))]
    for i in range(4):
        K = W + a * .063 + b * (.0245 - i * .0163) + n * .001
        L = [.03, .034, .033, .025][i]
        parts.append(round_cone(g, K, K + a * L + n * .006, .0108, .0096))
    tb = W + a * .02 + b * .026 + n * .007; td = a * .55 + b * .7 + n * .35; td /= np.linalg.norm(td)
    parts.append(round_cone(g, tb, tb + td * .031, .012, .0105))
    return union(parts, .0055)

def body(step=.0022):
    g = Grid([-.33, -.15, 0], [.33, .14, .66], step)
    d = union([ellipsoid(g, (0, 0, .33), (.115, .095, .1)), ellipsoid(g, (0, -.012, .4), (.12, .1, .1)),
               ellipsoid(g, (0, 0, .47), (.11, .085, .07))], .05)
    d = smin(d, round_cone(g, (0, .006, .47), (0, .012, .6), .053, .047), .03)
    for s in (1, -1):
        arm = union([sphere(g, S_[s], .053), round_cone(g, S_[s], E_[s], .052, .045), round_cone(g, E_[s], W_[s], .045, .036)], .02)
        arm = smin(arm, hand(g, s), .012)
        leg = union([round_cone(g, HIP[s], KNEE[s], .066, .052), ellipsoid(g, KNEE[s] + [0, .01, -.045], (.049, .047, .05)),
                     round_cone(g, KNEE[s], ANK[s], .051, .037), round_cone(g, ANK[s], ANK[s] + [0, -.05, -.03], .036, .03)], .022)
        d = smin(smin(d, arm, .03), leg, .04)
    return g.mesh(d)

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
        d = smin(round_cone(g, A + [0, 0, -.015], A + [0, 0, .022], .04, .041), torus(g, A + [0, 0, .021], [0, 0, 1], .039, .006), .005)
        out.append(g.mesh(d))
    return out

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
    if want('body'):
        put('body', body()); put('dress', dress()); put('collar', collar())
        for i, m in enumerate(shoes()): put(f'shoe{i}', m)
        for i, m in enumerate(socks()): put(f'sock{i}', m)
    import os
    if os.path.exists(sys.argv[1]) and 'all' not in which:
        old = dict(np.load(sys.argv[1])); old.update(out); out = old
    np.savez_compressed(sys.argv[1], **out); print('saved', sys.argv[1])
