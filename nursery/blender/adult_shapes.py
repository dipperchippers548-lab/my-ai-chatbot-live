"""Mom and Dad, sculpted with the same SDF kit and conventions as girl_shapes (metres, Z up, facing -Y, their left = +X).
CHAR=mom|dad python3 adult_shapes.py OUT.npz [head,hair,body]   (a part list rebuilds only those parts into OUT)
Clothes are the body's own shape inflated a little, so they deform exactly like the skin under them."""
import os, sys, time
import numpy as np
from sdf import Grid, F, smin, smax, union, sphere, ellipsoid, round_cone, chain, torus, frame
from girl_shapes import Pts, ss, _slerp

KIND = os.environ.get('CHAR', 'mom'); MOM = KIND == 'mom'
SIDES = (1, -1)
def v3(*a): return np.array(a, F)
def nrm(v): v = np.asarray(v, F); return v / np.linalg.norm(v)
UP = v3(0, 0, 1)

# ---------- proportions (mom ~1.7 m, dad ~1.8 m; the girl is ~1.0 m) ----------
if MOM:
    HC = v3(0, 0, 1.52); NECK = (1.235, 1.42, .042)                    # neck base z, top z, radius
    S_ = {s: v3(s * .165, .005, 1.255) for s in SIDES}; E_ = {s: v3(s * .262, 0, 1.0) for s in SIDES}; W_ = {s: v3(s * .338, -.016, .77) for s in SIDES}
    HIP = {s: v3(s * .085, 0, .87) for s in SIDES}; KNEE = {s: v3(s * .09, -.008, .475) for s in SIDES}; ANK = {s: v3(s * .092, 0, .085) for s in SIDES}
    ARM_R = (.047, .039, .035, .027); LEG_R = (.086, .05, .053, .031)    # shoulder, elbow, forearm, wrist / thigh, knee, calf, ankle
    HS, FL, FR = 1.45, 1.12, .86                                         # hand size vs the girl's, finger length, finger thickness
    WAIST, TOP_HEM, PANT_HEM, TOP_INF, PANT_INF, SLV = 1.0, .935, .115, .016, .009, .45
else:
    HC = v3(0, 0, 1.62); NECK = (1.31, 1.51, .053)
    S_ = {s: v3(s * .2, .005, 1.335) for s in SIDES}; E_ = {s: v3(s * .305, 0, 1.065) for s in SIDES}; W_ = {s: v3(s * .385, -.016, .83) for s in SIDES}
    HIP = {s: v3(s * .095, 0, .93) for s in SIDES}; KNEE = {s: v3(s * .1, -.008, .505) for s in SIDES}; ANK = {s: v3(s * .1, 0, .09) for s in SIDES}
    ARM_R = (.058, .05, .045, .034); LEG_R = (.095, .058, .06, .037)
    HS, FL, FR = 1.65, 1.1, .92
    WAIST, TOP_HEM, PANT_HEM, TOP_INF, PANT_INF, SLV = 1.03, .9, .12, .018, .01, .55

def H(x, y, z): return HC + v3(x, y, z)
CRAN_C = H(0, .008, .03); CRAN_R = v3(.135, .127, .142) if MOM else v3(.14, .132, .146)
def on_cranium(theta, phi, off):
    d = np.array([np.sin(theta) * np.cos(phi), -np.cos(theta) * np.cos(phi), np.sin(phi)], F)
    r = 1 / np.sqrt(((d / CRAN_R) ** 2).sum())
    return CRAN_C + d * (r + off)

# ---------- head ----------
def skull(g):
    d = ellipsoid(g, CRAN_C, CRAN_R)
    d = smin(d, ellipsoid(g, H(0, -.028, -.06), (.108, .096, .1) if MOM else (.118, .1, .105)), .06)       # face / jaw mass
    d = smin(d, ellipsoid(g, H(0, -.066, -.128), (.048, .044, .036) if MOM else (.06, .05, .042)), .05)     # chin
    for s in SIDES:
        d = smin(d, sphere(g, H(s * .058, -.066, -.052), .048 if MOM else .044), .04)                       # cheeks
        if not MOM: d = smin(d, ellipsoid(g, H(s * .07, -.025, -.105), (.04, .05, .04)), .05)               # squarer jaw
    return d
def front_y(x, z):
    """y (relative to HC) where the bare skull surface is met coming from the front at (x, z)"""
    ys = np.linspace(-.26, 0, 2601, dtype=F); P = np.stack([np.full_like(ys, HC[0] + x), HC[1] + ys, np.full_like(ys, HC[2] + z)], 1)
    return float(ys[np.argmax(skull(Pts(P)) < 0)])

EYE_R = .041 if MOM else .036; EYE_S = (1, .86, 1.15) if MOM else (1, .84, 1.0); EYE_X = .053 if MOM else .055
_fy = front_y(EYE_X, 0.)
EYE_C = [H(s * EYE_X, _fy + EYE_R * EYE_S[1] - .011, 0.) for s in SIDES]
NOSE_TIP = H(0, front_y(0, -.042) - (.017 if MOM else .022), -.042)
NR = (.0068, .011, .0135, .0085) if MOM else (.0085, .0135, .0165, .0105)     # bridge top, bridge low, tip, alae
MZ = -.094 if MOM else -.098
MOUTH = H(0, front_y(0, MZ) + .003, MZ)
MS = .6 if MOM else .62                                                       # mouth size vs the girl's

def head_base(g):
    d = skull(g)
    top = H(0, front_y(0, -.004) + .002, -.004)
    nose = union([round_cone(g, top, NOSE_TIP + v3(0, .004, .007), NR[0], NR[1]), sphere(g, NOSE_TIP, NR[2]),
                  sphere(g, NOSE_TIP + v3(.013, .009, -.007), NR[3]), sphere(g, NOSE_TIP + v3(-.013, .009, -.007), NR[3])], .008)
    d = smin(d, nose, .012)
    for s in SIDES: d = smax(d, -ellipsoid(g, NOSE_TIP + v3(s * .0075, .002, -.0125), (.0042, .005, .0026)), .0015)   # nostrils
    for c in EYE_C:                                                                                                  # eye sockets
        d = smax(d, -ellipsoid(g, c + v3(0, .003, 0), (EYE_R * 1.1, EYE_R * .95, EYE_R * 1.2 * EYE_S[2] / 1.15)), .01)
    for s in SIDES:                                                                                                  # ears
        d = smin(d, ellipsoid(g, H(s * .134, .01, -.014), (.019, .029, .039) if MOM else (.021, .031, .041)), .014)
        d = smax(d, -ellipsoid(g, H(s * .151, .004, -.014), (.007, .016, .025)), .005)
    return d

_GV = {'grin': (.078, .058, 5.0, .004), 'ah': (.052, .066, 2.5, .002), 'eh': (.064, .042, 4.0, .002), 'ee': (.07, .026, 4.0, .002), 'oo': (.027, .031, 0, 0)}
VISEMES = {'smile': None, 'mm': None, **{k: (w * MS, h * MS, l / MS, t * MS) for k, (w, h, l, t) in _GV.items()}}
def mouth_sdf(g, vis):
    p = VISEMES[vis]
    if p is None:
        pts, rad = [], []; lift = (10.0 if vis == 'smile' else 3.0) / MS
        for t in np.linspace(-1, 1, 11):
            x = t * .056 * MS; pts.append(MOUTH + v3(x, abs(t) * .008 * MS, lift * x * x)); rad.append((.0068 - .0022 * abs(t) ** 2) * MS)
        return chain(g, pts, rad, .004 * MS)
    w, h, lift, top = p
    if vis == 'oo': return ellipsoid(g, MOUTH + v3(0, .03 * MS, -.012 * MS), (w, .05 * MS, h))
    dx = g.x - MOUTH[0]
    zt = MOUTH[2] + top + lift * dx ** 2
    zb = zt - h * (1 - (dx / w) ** 2)
    d = np.maximum(g.z - zt, zb - g.z)
    return smax(d, ellipsoid(g, MOUTH + v3(0, .036 * MS, top - h * .4), (w * 1.2, .062 * MS, h * 1.25)), .004 * MS)

def head(vis, step=.0016):
    g = Grid(HC - [.18, .18, .2], HC + [.18, .18, .21], step)
    d = smax(head_base(g), -mouth_sdf(g, vis), (.007 if VISEMES[vis] else .003) * MS)
    v, f = g.mesh(d)
    cen = v[f].mean(1); md = mouth_sdf(Pts(cen), vis)
    mat = (md < (-.0004 if VISEMES[vis] else .0004)).astype(np.int32)
    if VISEMES[vis]:
        lo = cen[:, 2] < MOUTH[2] - .003
        lip = (md >= -.0004) & (np.abs(cen[:, 0] - MOUTH[0]) < VISEMES[vis][0] * .92) & np.where(lo, md < .0055, md < .003)
        mat[lip] = 2
    elif MOM:   # soft lipstick line around the closed smile
        mat[(md >= .0004) & (md < .0034) & (np.abs(cen[:, 0] - MOUTH[0]) < .05 * MS)] = 2
    return v, f, mat

def teeth_tongue(vis):
    p = VISEMES[vis]
    if p is None: return None
    w, h, lift, top = p; out = {}
    g = Grid(MOUTH - v3(.05, .014, .056), MOUTH + v3(.05, .05, .026), .0009)
    if vis != 'oo':
        tz = MOUTH[2] + top - .006 * MS
        t = rbox_(g, (MOUTH[0], MOUTH[1] + .02 * MS, tz), (w * .74, .012 * MS, .0095 * MS), .006 * MS)
        t = smax(t, -(g.y - (MOUTH[1] + .006 * MS + 18 / MS * (g.x - MOUTH[0]) ** 2)), .002 * MS)
        out['teeth'] = g.mesh(t)
    out['tongue'] = g.mesh(ellipsoid(g, MOUTH + v3(0, .052 * MS, top - h * .92), (max(w * .58, .016 * MS), .03 * MS, max(h * .32, .01 * MS))))
    return out
def rbox_(g, c, half, r):
    from sdf import rbox
    return rbox(g, c, half, r)

def brows(step=.0009):
    out = []
    xs, zs, rr = ((.024, .052, .084), (.07, .083, .072), (.0034, .0052, .003)) if MOM else ((.022, .053, .087), (.062, .068, .061), (.0058, .0072, .005))
    for s in SIDES:
        pts = [H(s * x, front_y(x, z) - .0012, z) for x, z in zip(xs, zs)]
        g = Grid(np.min(pts, 0) - .015, np.max(pts, 0) + .015, step)
        out.append(g.mesh(chain(g, pts, list(rr), .003)))
    return out

def earrings(step=.0007):
    out = []
    for s in SIDES:
        c = H(s * .141, .006, -.066); g = Grid(c - .025, c + .025, step)
        d = smin(torus(g, c, nrm(v3(s * .3, 1, 0)), .0115, .0018), sphere(g, H(s * .142, .006, -.052), .0038), .002)
        out.append(g.mesh(d))
    return out

def glasses(step=.0007):
    Rr = EYE_R * 1.28; cs = [c + v3(0, -EYE_R * EYE_S[1] - .007, .002) for c in EYE_C]
    g = Grid(np.min(cs, 0) - [.06, .03, .06], np.max(cs, 0) + [.06, .17, .06], step)
    d = union([torus(g, c, (0, 1, 0), Rr, .0032) for c in cs], 0)
    inner = [c - v3(np.sign(c[0] - HC[0]) * Rr, 0, -.004) for c in cs]
    d = np.minimum(d, chain(g, [inner[0], (inner[0] + inner[1]) / 2 + v3(0, -.004, .007), inner[1]], [.003] * 3, .002))      # bridge
    for s, c in zip(SIDES, cs):                                                                                            # arms back to the ears
        o = c + v3(s * Rr, 0, .006)
        d = np.minimum(d, chain(g, [o, H(s * .127, -.07, .012), H(s * .139, -.005, .004), H(s * .137, .025, -.02)], [.003, .0028, .0026, .0024], .003))
    return g.mesh(d)

# ---------- hair ----------
def hairline(y, x):
    if MOM: base = np.interp(y, [-.2, -.09, -.06, -.021, .021, .055, .125], [.125, .122, .06, .008, .022, .0, -.125])
    else: base = np.interp(y, [-.2, -.088, -.06, -.03, 0, .03, .06, .13], [.13, .126, .07, .0, .02, .0, -.04, -.095])
    return (base + .03 * np.exp(-((y - .008) / .03) ** 2) * ss(.08, .11, np.abs(x))).astype(F)      # keep the ears clear
if MOM:
    TIE = on_cranium(np.pi, 1.0, .02); TIE_O = nrm(v3(0, .6, .8))
    SWOOP = ([on_cranium(.55, 1.05, -.006), on_cranium(.25, .88, .005), on_cranium(-.1, .76, .007), on_cranium(-.45, .64, .005), on_cranium(-.7, .5, .0)],
             [.02, .03, .032, .024, .008])
    o = TIE_O
    _B = v3(0, 1, 0)
    TAIL = ([TIE + _B * y + UP * z for y, z in ((.008, .01), (.045, .045), (.095, .055), (.14, .01), (.158, -.08), (.15, -.17), (.128, -.25), (.105, -.305))],
            [.02, .03, .04, .046, .047, .04, .028, .01])
else:
    SWOOP = ([on_cranium(-.5, .82, .004), on_cranium(-.2, .86, .014), on_cranium(.12, .86, .016), on_cranium(.42, .8, .01), on_cranium(.62, .66, .002)],
             [.006, .013, .015, .011, .004])
def hair_sdf(g, grooves=True):
    cap = ellipsoid(g, CRAN_C + v3(0, .004, .004), CRAN_R + (.017 if MOM else .013))
    if MOM: cap = smin(cap, ellipsoid(g, CRAN_C + v3(0, .012, .035), CRAN_R * v3(1.0, 1.06, .95) + .012), .03)   # volume on the crown
    d = smax(cap, (HC[2] + hairline(g.y - HC[1], g.x - HC[0])) - g.z, .012)
    d = smin(d, chain(g, SWOOP[0], SWOOP[1], .01), .02)
    if MOM: d = smin(d, chain(g, TAIL[0], TAIL[1], .02), .018)
    elif grooves: d = smax(d, -chain(g, [on_cranium(-.42, .92, .016), on_cranium(-.38, 1.15, .016), on_cranium(-.3, 1.4, .014)], [.0022, .0026, .0012]), .003)
    return d
def hair(step=.0018):
    g = Grid(HC - [.2, .2, .4 if MOM else .2], HC + [.2, .3 if MOM else .2, .22], step)
    return g.mesh(hair_sdf(g))
def scrunchie(step=.0009):
    c = TIE + TIE_O * .026; g = Grid(c - .05, c + .05, step)
    d = torus(g, c, TIE_O, .024, .0105)
    d = d - .0018 * np.sin(18 * np.arctan2(g.z - c[2], g.x - c[0]))          # gathered fabric ripples
    return g.mesh(d)

def _project(P, off, iters=5, e=.0005):
    P = P.astype(F).copy()
    for _ in range(iters):
        d = hair_sdf(Pts(P), False)
        gr = np.stack([hair_sdf(Pts(P + np.array(v, F) * e), False) - hair_sdf(Pts(P - np.array(v, F) * e), False) for v in np.eye(3)], 1)
        n = gr / np.maximum(np.linalg.norm(gr, axis=1, keepdims=True), 1e-9)
        P = P - n * (d - off)[:, None]
    return P
def strands(seed=5):
    rng = np.random.default_rng(seed); out = []
    if MOM:
        K = 16; t = np.linspace(0, 1, K); tie = TIE + TIE_O * .014
        while len(out) < 16000:                                        # everything is pulled back into the ponytail
            th, ph = rng.uniform(-np.pi, np.pi), np.arcsin(rng.uniform(-.6, 1))
            p = on_cranium(th, ph, 0); r = p - HC
            if r[2] < hairline(np.array([r[1]]), np.array([r[0]]))[0] + .003: continue
            if chain(Pts(p[None]), SWOOP[0], SWOOP[1], .01)[0] < .003: continue
            u = _slerp(p - CRAN_C, tie - CRAN_C, t); pts = CRAN_C + u * np.linalg.norm(p - CRAN_C); pts[-1] = tie
            out.append((pts, rng.uniform(.0005, .002)))
        C = np.array(SWOOP[0]); R = np.array(SWOOP[1]); tt = np.linspace(0, 1, len(C))
        for _ in range(2600):
            a = rng.uniform(-1, 1); L = rng.uniform(.8, 1.0); ts = np.linspace(0, L, K)
            c = np.stack([np.interp(ts, tt, C[:, i]) for i in range(3)], 1); r = np.interp(ts, tt, R)
            tan = np.gradient(c, axis=0); nr = c - CRAN_C; b = np.cross(tan, nr); b /= np.linalg.norm(b, axis=1, keepdims=True)
            nu = nr / np.linalg.norm(nr, axis=1, keepdims=True)
            out.append((c + b * (a * r * .95)[:, None] + nu * (r * np.sqrt(1 - a * a) + .014)[:, None], rng.uniform(.0005, .0018)))
        C = np.array(TAIL[0]); R = np.array(TAIL[1]); tt = np.linspace(0, 1, len(C)); ex = v3(1, 0, 0)
        for _ in range(9000):                                          # ponytail with a soft wave
            a = rng.uniform(0, 2 * np.pi); L = rng.uniform(.84, 1.02); ts = np.linspace(0, L, K); ph0 = rng.uniform(0, 2 * np.pi)
            c = np.stack([np.interp(ts, tt, C[:, i]) for i in range(3)], 1); r = np.interp(ts, tt, R) * rng.uniform(.35, 1.0)
            tan = np.gradient(c, axis=0); tan /= np.linalg.norm(tan, axis=1, keepdims=True); e1 = np.cross(tan, ex); e1 /= np.linalg.norm(e1, axis=1, keepdims=True)
            w = .006 * np.sin(ts * 15 + ph0) * ss(.2, .6, ts)
            out.append((c + e1 * (r * np.cos(a) + w)[:, None] + ex * (r * np.sin(a))[:, None], rng.uniform(.0005, .002)))
        rad0, rad1 = .0009, .0003
    else:
        K = 8; t = np.linspace(0, 1, K)
        while len(out) < 26000:                                        # short combed hair: away from the part, back and down
            th, ph = rng.uniform(-np.pi, np.pi), np.arcsin(rng.uniform(-.55, 1))
            p = on_cranium(th, ph, 0); r = p - HC
            if r[2] < hairline(np.array([r[1]]), np.array([r[0]]))[0] + .002: continue
            n_ = nrm(p - CRAN_C)
            dv = v3(.75, .35, .45) if (r[1] < -.055 and r[2] > .09) else v3(np.sign(r[0] + .045) * .55, .8, -.25)
            dv = dv - n_ * (dv @ n_); dv /= np.linalg.norm(dv)
            L = rng.uniform(.022, .045) + .025 * ss(.6, 1.2, ph)
            out.append((p + np.outer(t * L, dv), rng.uniform(.0004, .0018)))
        rad0, rad1 = .0011, .0004
    P = np.concatenate([p for p, _ in out]); off = np.repeat([o for _, o in out], K)
    P = _project(P, off)
    rad = np.tile(np.linspace(rad0, rad1, K), len(out)).astype(F)
    return P.reshape(len(out), K, 3), rad.reshape(len(out), K)

# ---------- body ----------
def hand_frame(s):
    a = W_[s] - E_[s]; a /= np.linalg.norm(a)
    n = np.array([-s, 0, 0], F); n -= a * (n @ a); n /= np.linalg.norm(n)
    b = np.cross(a, n); b = b if b[1] < 0 else -b
    return a, n, b
FING_L = [(.016, .011, .009), (.018, .012, .0098), (.017, .0112, .0094), (.013, .0092, .0082)]
def finger_chains(s):
    a, n, b = hand_frame(s); W = W_[s]; k = HS; out = []
    for i, Ls in enumerate(FING_L):
        sp = (1.5 - i) * .07; d = a * np.cos(sp) + b * np.sin(sp)
        p = [W + (a * .066 + b * (.0278 - i * .0185) * .95 - n * .001) * k]
        for j, L in enumerate(Ls): p.append(p[-1] + d * L * k * FL + n * (.0018 + .0012 * j) * k)
        out.append(np.array(p, F))
    t0 = W + (a * .02 + b * .03 + n * .008) * k; d1 = nrm(a * .45 + b * .75 + n * .45); d2 = nrm(a * .7 + b * .45 + n * .55)
    out.append(np.array([t0, t0 + d1 * .019 * k * FL, t0 + d1 * .019 * k * FL + d2 * .016 * k * FL], F))
    return out
def hand(g, s):
    a, n, b = hand_frame(s); W = W_[s]; R = np.stack([b, n, a]); k = HS
    palm = smin(ellipsoid(g, W + a * .038 * k, (.037 * k, .0175 * k, .037 * k), R), ellipsoid(g, W + (a * .03 + b * .02 + n * .007) * k, (.017 * k, .013 * k, .022 * k), R), .008 * k)
    fingers = []
    for i, ch in enumerate(finger_chains(s)):
        if i < 4: fingers.append(chain(g, ch, [r * k * FR for r in (.0102, .0098, .0094, .0088)], .004 * k))
        else: fingers.append(chain(g, ch, [r * k * FR for r in (.0135, .0126, .0112)], .004 * k))
    d = smin(palm, union(fingers[:4], 0), .006 * k)
    d = smin(d, fingers[4], .008 * k)
    return d
def nail_mask(P, s):
    m = np.zeros(len(P), bool); a, n, b = hand_frame(s); k = HS
    for i, ch in enumerate(finger_chains(s)):
        tip, prev = ch[-1], ch[-2]; d = tip - prev; d /= np.linalg.norm(d)
        c = tip - n * (.0072 if i < 4 else .0095) * k * FR - d * .002 * k; q = P - c
        m |= (np.abs(q @ d) < .0062 * k) & (np.abs(q @ np.cross(d, n)) < (.0062 if i < 4 else .0078) * k * FR) & (np.abs(q @ n) < .0045 * k)
    return m

def torso(g):
    if MOM:
        d = union([ellipsoid(g, (0, 0, 1.13), (.128, .088, .12)), ellipsoid(g, (0, .004, 1.005), (.104, .078, .095)),
                   ellipsoid(g, (0, .01, .885), (.146, .1, .108))], .07)
        for s in SIDES: d = smin(d, sphere(g, (s * .047, -.042, 1.112), .05), .045)
    else:
        d = union([ellipsoid(g, (0, 0, 1.2), (.165, .105, .135)), ellipsoid(g, (0, -.016, 1.065), (.15, .112, .12)),
                   ellipsoid(g, (0, .006, .955), (.148, .1, .108))], .08)
    sh = [S_[s] * v3(.8, 1, 1) for s in SIDES]
    return smin(d, round_cone(g, sh[0], sh[1], ARM_R[0] * 1.05, ARM_R[0] * 1.05), .06)
def neck(g): return round_cone(g, (0, .012, NECK[0] - .03), (0, .022, NECK[1]), NECK[2], NECK[2] * .93)
def upper_arm(g, s):
    S, E = S_[s], E_[s]; r0, r1 = ARM_R[:2]
    return union([sphere(g, S, r0 * 1.04), round_cone(g, S, E, r0, r1), ellipsoid(g, S + (E - S) * .36, (r0 * .98, .09, r0 * .95), frame(E - S))], .02)
def arm(g, s):
    E, W = E_[s], W_[s]; r1, r2, r3 = ARM_R[1:]
    a = union([upper_arm(g, s), sphere(g, E, r1), round_cone(g, E, W, r1 * .95, r3), ellipsoid(g, E + (W - E) * .3, (r2, .08, r2 * .9), frame(W - E))], .02)
    return smin(a, hand(g, s), .009 * HS)
def leg(g, s, foot=True):
    Hp, K, A = HIP[s], KNEE[s], ANK[s]; rt, rk, rc, ra = LEG_R
    parts = [round_cone(g, Hp, K, rt, rk), ellipsoid(g, Hp + (K - Hp) * .3, (rt * .97, .15, rt * .93), frame(K - Hp, (0, -1, 0))),
             ellipsoid(g, K + v3(0, -.004, 0), (rk + .006, rk + .006, .05)),
             round_cone(g, K, A, rk * .98, ra), ellipsoid(g, K + (A - K) * .3 + v3(0, .012, 0), (rc, .1, rc * .95), frame(A - K, (0, -1, 0)))]
    if foot: parts.append(round_cone(g, A, A + v3(0, -.1, -.06), ra, ra * .8))
    return union(parts, .03)
def body_sdf(g):
    d = smin(torso(g), neck(g), .04)
    for s in SIDES: d = smin(smin(d, arm(g, s), .035), leg(g, s), .045)
    return d

def shirt_parts(g):
    base = smin(torso(g), pants_base(g), .03)                                            # always wraps outside the trousers
    for s in SIDES: base = smin(base, upper_arm(g, s), .035)
    inf = base - TOP_INF - .009 * ss(TOP_HEM + .1, TOP_HEM, g.z)                       # a little looser toward the hem
    cut = TOP_HEM - g.z
    cut = np.maximum(cut, -round_cone(g, (0, .014, NECK[0] - .06), (0, .022, NECK[1] + .05), NECK[2] + .011, NECK[2] + .011))
    if MOM: cut = np.maximum(cut, -ellipsoid(g, (0, -.05, NECK[0] + .045), (.095, .085, .05)))   # wide scoop neck
    for s in SIDES:                                                                      # short sleeves
        S, E = S_[s], E_[s]; a = nrm(E - S); P0 = S + (E - S) * SLV
        cap = round_cone(g, P0 - a * .05, E + a * .3, ARM_R[0] + .025, ARM_R[0] + .025)
        half = -((g.x - P0[0]) * a[0] + (g.y - P0[1]) * a[1] + (g.z - P0[2]) * a[2])
        cut = np.maximum(cut, -np.maximum(cap, half))
    return inf, cut
def pants_base(g):
    base = torso(g); rt, rk, rc, ra = LEG_R
    for s in SIDES:   # simple straight trouser legs instead of following every bump of the leg
        Hp, K, A = HIP[s], KNEE[s], ANK[s]
        base = smin(base, smin(round_cone(g, Hp, K, rt, rk + .012), round_cone(g, K, A + v3(0, 0, .02), rk + .012, ra + .02), .05), .045)
    return base
def pants_parts(g):
    base = pants_base(g)
    inf = base - PANT_INF - .003 * ss(WAIST - .045, WAIST - .03, g.z)   # waistband
    return inf, np.maximum(g.z - WAIST, PANT_HEM - g.z)

def armness(v, whole=False):
    """0 = belongs to the torso, 1 = belongs to an arm (from which sculpted surface is nearer); drives the skin weights"""
    P = Pts(v); f = arm if whole else upper_arm; ua = np.minimum(f(P, 1), f(P, -1))
    return ss(-.012, .012, torso(P) - ua).astype(F)
def slab_eval(lo, hi, step, fn, nz=24):
    g = Grid(lo, hi, step); out = np.empty(g.shape, F); z = g.z
    for k in range(0, g.shape[2], nz):
        g.z = z[:, :, k:k + nz]; out[:, :, k:k + nz] = np.broadcast_to(fn(g), (g.shape[0], g.shape[1], g.z.shape[2]))
    g.z = z; return g, out

def body(step=.0022):
    xm = W_[1][0] + .12
    g, d = slab_eval([-xm, -.2, 0], [xm, .19, NECK[1] + .01], step, body_sdf)
    v, f = g.mesh(d); del d
    cen = v[f].mean(1); P = Pts(cen)
    si, sc = shirt_parts(P); pi_, pc = pants_parts(P)
    keep = ~(((si < -.006) & (sc < -.03)) | ((pi_ < -.004) & (pc < -.03)))         # skin that the clothes always cover
    f = f[keep]; cen = cen[keep]
    used = np.unique(f); remap = np.full(len(v), -1, np.int64); remap[used] = np.arange(len(used)); v = v[used]; f = remap[f]
    mat = np.zeros(len(f), np.int32)
    for s in SIDES: mat[nail_mask(cen, s)] = 1
    return v, f, mat
def shirt(step=.0024):
    xm = E_[1][0] + .1
    g, d = slab_eval([-xm, -.19, TOP_HEM - .02], [xm, .17, NECK[1]], step, lambda g: smax(*shirt_parts(g), .005))
    return g.mesh(d)
def pants(step=.0026):
    g, d = slab_eval([-.27, -.2, PANT_HEM - .02], [.27, .19, WAIST + .02], step, lambda g: smax(*pants_parts(g), .005))
    return g.mesh(d)

def shoe_sdf(g, s):
    A = ANK[s]; k = 1.0 if MOM else 1.1
    d = union([ellipsoid(g, A + v3(0, -.068 * k, -.055), (.05 * k, .118 * k, .04 * k)), ellipsoid(g, A + v3(0, .002, -.04), (.048 * k, .066 * k, .054 * k))], .03)
    d = smax(d, -g.z + .0005, .006)
    return smax(d, -ellipsoid(g, A + v3(0, .012, .016), (.036 * k, .046 * k, .04)), .006)
def shoes(step=.0016):
    out = []
    for s in SIDES:
        A = ANK[s]; g = Grid(A + v3(-.08, -.2, -A[2] - .005), A + v3(.08, .1, .07), step)
        d = shoe_sdf(g, s); laces = []
        for j in range(3):                                            # laces across the top of the foot
            y = A[1] - .045 - j * .022; zs = np.linspace(.12, 0, 600, dtype=F)
            q = np.stack([np.full_like(zs, A[0]), np.full_like(zs, y), zs], 1); zt = zs[np.argmax(shoe_sdf(Pts(q), s) < 0)]
            laces.append([v3(A[0] - .02, y + .004, zt - .004), v3(A[0], y, zt + .0015), v3(A[0] + .02, y + .004, zt - .004)])
        lace = union([chain(g, l, [.0032] * 3) for l in laces], .002)
        v, f = g.mesh(smin(d, lace, .002))
        cen = v[f].mean(1); mat = np.zeros(len(f), np.int32)
        mat[cen[:, 2] < .016] = 1
        mat[union([chain(Pts(cen), l, [.0032] * 3) for l in laces], .002) < .0012] = 2
        out.append((v, f, mat))
    return out

# ---------- how the scene builder should assemble this character ----------
if MOM:
    COLORS = dict(skin='#fcc09d', blush='#ff8a8e', hair='#3a1a0b', hair_dark='#341709', hair_light='#47210e', strand='#6e3216', brow='#5a2e16', lip='#e46a7a', lash='#22100a')
    CLOTH = {'top': ('#9a6cf0', 'cloth'), 'pants': ('#4f7fd6', 'denim'), 'shoe': ('#fbfbf8', 'soft'), 'sole': ('#b89af5', 'gloss'), 'lace': ('#fbfbf8', 'soft'),
             'yellow': ('#ffc928', 'gloss'), 'gold': ('#ffcf4a', 'metal')}
    PALETTE = [('#fcc09d', 'skin'), ('#5a2e16', 'hair'), ('#9a6cf0', 'top'), ('#4f7fd6', 'jeans'), ('#ffc928', 'scrunchie'), ('#b89af5', 'shoes')]
else:
    COLORS = dict(skin='#f2b28c', blush='#f59a8a', hair='#2a160b', hair_dark='#241208', hair_light='#33190c', strand='#4e2a14', brow='#3a1e0e', lip='#d98a80', lash='#22100a')
    CLOTH = {'top': ('#2fb36d', 'cloth'), 'pants': ('#c9a575', 'cloth'), 'shoe': ('#2d4a8a', 'gloss'), 'sole': ('#fbfbf8', 'soft'), 'lace': ('#fbfbf8', 'soft'), 'frame': ('#2b2f45', 'gloss')}
    PALETTE = [('#f2b28c', 'skin'), ('#3a1e0e', 'hair'), ('#2fb36d', 't-shirt'), ('#c9a575', 'trousers'), ('#2d4a8a', 'sneakers'), ('#2b2f45', 'glasses')]
HEAD_SCALE = 1.32
_cy = front_y(.06, -.05)

SCENE = dict(
    kind=KIND, colors=COLORS, mats=CLOTH, palette=PALETTE,
    blush=[((.06, _cy + .004, -.05), .045, .55 if MOM else .3), ((-.06, _cy + .004, -.05), .045, .55 if MOM else .3), (tuple(NOSE_TIP - HC), .018, .25)],
    head_scale=HEAD_SCALE, head_lift=.165 * (HEAD_SCALE - 1),
    bones=[('hips', (0, 0, HIP[1][2] - .03), (0, 0, WAIST + .03), None), ('spine', (0, 0, WAIST + .03), (0, 0, NECK[0]), 'hips'),
           ('head', (0, 0, NECK[0]), (0, 0, HC[2]), 'spine')],
    cloth=[('shirt', ['top'], {}), ('pants', ['pants'], {})],
    rigid=[('shoe0', ['shoe', 'sole', 'lace'], 'shin.L'), ('shoe1', ['shoe', 'sole', 'lace'], 'shin.R')],
    head_parts=[('hair', ['hair']), ('brow0', ['brow']), ('brow1', ['brow'])] + ([('tie0', ['yellow']), ('ear0', ['gold']), ('ear1', ['gold'])] if MOM else [('glasses', ['frame'])]),
    arm_mask=(S_[1][0] * .73, S_[1][0] * 1.03, S_[1][2] - .075, S_[1][0] * .97),
    lash_flicks=3 if MOM else 0, lash_scale=1.0 if MOM else .6,
    height=float(HC[2] + .165 * (HEAD_SCALE - 1) + (.03 + CRAN_R[2] + .02) * HEAD_SCALE),
    poses={'relaxed': [('upper.L', (.2, -.04, -.98)), ('fore.L', (.12, -.2, -.97)), ('hand.L', (.08, -.22, -.97)),
                       ('upper.R', (-.2, -.04, -.98)), ('fore.R', (-.12, -.2, -.97)), ('hand.R', (-.08, -.22, -.97)),
                       ('curl', 'L', .3, .15), ('curl', 'R', .3, .15)]},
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
        for i, b in enumerate(brows()): put(f'brow{i}', b)
        if MOM:
            for i, e in enumerate(earrings()): put(f'ear{i}', e)
        else: put('glasses', glasses())
    if want('hair'):
        put('hair', hair())
        if MOM: put('tie0', scrunchie())
        P, Rr = strands(); out['strands:p'] = P.astype(F); out['strands:r'] = Rr.astype(F); print('strands', P.shape, time.time() - t0, flush=True)
    if want('body'):
        bv = body(); put('body', bv[:2], bv[2]); out['body:arm'] = armness(bv[0], True)
        sv = shirt(); put('shirt', sv); out['shirt:arm'] = armness(sv[0]); put('pants', pants())
        for i, (v, f, m) in enumerate(shoes()): put(f'shoe{i}', (v, f), m)
    if os.path.exists(sys.argv[1]) and 'all' not in which:
        old = dict(np.load(sys.argv[1])); old.update(out); out = old
    np.savez_compressed(sys.argv[1], **out); print('saved', sys.argv[1])
