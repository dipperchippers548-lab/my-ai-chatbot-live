"""Tiny signed-distance-field sculpting kit (numpy). Shapes are blended with smooth unions, then meshed with
marching cubes. Units: metres, Blender axes (Z up, character faces -Y)."""
import numpy as np
from skimage.measure import marching_cubes

F = np.float32

class Grid:
    def __init__(self, lo, hi, step):
        self.lo, self.step = np.array(lo, F), F(step)
        n = np.ceil((np.array(hi) - np.array(lo)) / step).astype(int) + 1
        ax = [np.arange(n[i], dtype=F) * F(step) + F(lo[i]) for i in range(3)]
        self.x, self.y, self.z = np.meshgrid(*ax, indexing='ij', sparse=True)
        self.shape = tuple(n)

    def mesh(self, d, level=0.0):
        v, f, n, _ = marching_cubes(np.asarray(d, F), level, spacing=(self.step,) * 3, allow_degenerate=False)
        v = v + self.lo
        return v, f[:, ::-1].copy()        # flip winding so normals point out

# ---------- blends ----------
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25
def smax(a, b, k): return -smin(-a, -b, k)
def union(ds, k):
    out = ds[0]
    for d in ds[1:]: out = smin(out, d, k)
    return out

# ---------- primitives (g = Grid) ----------
def sphere(g, c, r): return np.sqrt((g.x - c[0]) ** 2 + (g.y - c[1]) ** 2 + (g.z - c[2]) ** 2) - F(r)

def ellipsoid(g, c, r, rot=None):
    x, y, z = g.x - c[0], g.y - c[1], g.z - c[2]
    if rot is not None:   # rot: 3x3, rows = local axes in world
        x, y, z = rot[0, 0] * x + rot[0, 1] * y + rot[0, 2] * z, rot[1, 0] * x + rot[1, 1] * y + rot[1, 2] * z, rot[2, 0] * x + rot[2, 1] * y + rot[2, 2] * z
    k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
    k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)

def round_cone(g, a, b, r1, r2):
    """capsule with different end radii (Inigo Quilez)"""
    a, b = np.array(a, F), np.array(b, F); ba = b - a; l2 = F(ba @ ba); rr = F(r1 - r2); a2 = l2 - rr * rr; il2 = 1 / l2
    px, py, pz = g.x - a[0], g.y - a[1], g.z - a[2]
    y = px * ba[0] + py * ba[1] + pz * ba[2]; z = y - l2
    qx, qy, qz = px * l2 - ba[0] * y, py * l2 - ba[1] * y, pz * l2 - ba[2] * y
    x2 = qx * qx + qy * qy + qz * qz; y2 = y * y * l2; z2 = z * z * l2
    k = np.sign(rr) * rr * rr * x2
    d_mid = (np.sqrt(np.maximum(x2 * a2 * il2, 0)) + y * rr) * il2 - r1
    d_b = np.sqrt(x2 + z2) * il2 - r2
    d_a = np.sqrt(x2 + y2) * il2 - r1
    return np.where(np.sign(z) * a2 * z2 > k, d_b, np.where(np.sign(y) * a2 * y2 < k, d_a, d_mid))

def chain(g, pts, radii, k=0.0):
    """smooth tube through points with per-point radii"""
    ds = [round_cone(g, pts[i], pts[i + 1], radii[i], radii[i + 1]) for i in range(len(pts) - 1)]
    return union(ds, k)

def torus(g, c, axis, R, r):
    axis = np.array(axis, F); axis /= np.linalg.norm(axis)
    px, py, pz = g.x - c[0], g.y - c[1], g.z - c[2]
    h = px * axis[0] + py * axis[1] + pz * axis[2]
    rx, ry, rz = px - axis[0] * h, py - axis[1] * h, pz - axis[2] * h
    q = np.sqrt(rx * rx + ry * ry + rz * rz) - R
    return np.sqrt(q * q + h * h) - r

def rbox(g, c, half, r, rot=None):
    x, y, z = g.x - c[0], g.y - c[1], g.z - c[2]
    if rot is not None:
        x, y, z = rot[0, 0] * x + rot[0, 1] * y + rot[0, 2] * z, rot[1, 0] * x + rot[1, 1] * y + rot[1, 2] * z, rot[2, 0] * x + rot[2, 1] * y + rot[2, 2] * z
    qx, qy, qz = np.abs(x) - (half[0] - r), np.abs(y) - (half[1] - r), np.abs(z) - (half[2] - r)
    out = np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2)
    return out + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0) - r

def frame(fwd, up=(0, 0, 1)):
    """rows = local x, y, z axes; local y = fwd"""
    fwd = np.array(fwd, F); fwd /= np.linalg.norm(fwd); up = np.array(up, F)
    x = np.cross(fwd, up); x /= np.linalg.norm(x); z = np.cross(x, fwd)
    return np.stack([x, fwd, z])
