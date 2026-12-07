"""Build the lead girl in Blender from build/girl.npz (materials, eyes, lids, lashes, star) and render views.
python3 girl_scene.py NPZ OUTDIR 'JSON list of views'
view: {name, kind: body|face, rot (deg), vis (mouth shape), blink, look:[x,y], w, h, cam:[x,y,z], target:[x,y,z], lens}"""
import sys, json, math, os
import numpy as np, bpy, bmesh
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(__file__))
from sdf import Grid, chain, F
import girl_shapes as GS

NPZ, OUT = sys.argv[1], sys.argv[2]; VIEWS = json.loads(sys.argv[3]); SAMPLES = int(os.environ.get('SAMPLES', 96))
os.makedirs(OUT, exist_ok=True)
D = np.load(NPZ)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [1]

# ---------- materials ----------
def principled(name, color, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(color) if isinstance(color, str) else color
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m, b
def skin_mat(blush=False):
    m, b = principled('skin' + ('_face' if blush else ''), '#ffc3a3', Roughness=.36, **{'Subsurface Weight': .4, 'Subsurface Scale': .014, 'Coat Weight': .25, 'Coat Roughness': .22, 'Sheen Weight': .25})
    b.inputs['Subsurface Radius'].default_value = (1, .35, .2)
    if blush:   # rosy cheeks + slightly pink nose tip, from object-space distance
        nt = m.node_tree; N = nt.nodes; L = nt.links
        tc = N.new('ShaderNodeTexCoord'); acc = None
        for c, r, amt in (((.098, -.155, -.068), .075, .8), ((-.098, -.155, -.068), .075, .8), ((0, -.215, -.047), .03, .35)):
            dist = N.new('ShaderNodeVectorMath'); dist.operation = 'DISTANCE'; L.new(tc.outputs['Object'], dist.inputs[0]); dist.inputs[1].default_value = c
            mr = N.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs['From Min'].default_value = r; mr.inputs['From Max'].default_value = 0; mr.inputs['To Max'].default_value = amt
            L.new(dist.outputs['Value'], mr.inputs['Value'])
            if acc is None: acc = mr.outputs['Result']
            else: mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; L.new(acc, mx.inputs[0]); L.new(mr.outputs['Result'], mx.inputs[1]); acc = mx.outputs[0]
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(acc, mix.inputs['Factor']); mix.inputs['A'].default_value = srgb('#ffc3a3'); mix.inputs['B'].default_value = srgb('#ff8a8e')
        L.new(mix.outputs['Result'], b.inputs['Base Color'])
    return m
def hair_mat():
    m, b = principled('hair', '#4e2510', Roughness=.5, **{'Coat Weight': .22, 'Coat Roughness': .22, 'Sheen Weight': .3})
    nt = m.node_tree; N = nt.nodes; L = nt.links
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (220, 220, 14); L.new(tc.outputs['Object'], mp.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.0; nz.inputs['Detail'].default_value = 3; L.new(mp.outputs['Vector'], nz.inputs['Vector'])
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = .35; ramp.color_ramp.elements[0].color = srgb('#4a220e'); ramp.color_ramp.elements[1].position = .7; ramp.color_ramp.elements[1].color = srgb('#5e2d14')
    L.new(nz.outputs['Fac'], ramp.inputs['Fac']); L.new(ramp.outputs['Color'], b.inputs['Base Color'])
    mp2 = N.new('ShaderNodeMapping'); mp2.inputs['Scale'].default_value = (900, 900, 40); L.new(tc.outputs['Object'], mp2.inputs['Vector'])
    nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 1.0; nz2.inputs['Detail'].default_value = 2; L.new(mp2.outputs['Vector'], nz2.inputs['Vector'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .25; bump.inputs['Distance'].default_value = .0004
    L.new(nz2.outputs['Fac'], bump.inputs['Height']); L.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m
def eye_mat():
    m, b = principled('eye', '#ffffff', Roughness=.03, IOR=1.38)
    nt = m.node_tree; N = nt.nodes; L = nt.links
    tc = N.new('ShaderNodeTexCoord'); nrm = N.new('ShaderNodeVectorMath'); nrm.operation = 'NORMALIZE'; L.new(tc.outputs['Object'], nrm.inputs[0])
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(nrm.outputs['Vector'], sep.inputs[0])
    comb = N.new('ShaderNodeCombineXYZ'); L.new(sep.outputs['X'], comb.inputs['X']); L.new(sep.outputs['Z'], comb.inputs['Z'])
    ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L.new(comb.outputs['Vector'], ln.inputs[0])
    back = N.new('ShaderNodeMath'); back.operation = 'GREATER_THAN'; L.new(sep.outputs['Y'], back.inputs[0]); back.inputs[1].default_value = 0
    dd = N.new('ShaderNodeMath'); dd.operation = 'MAXIMUM'; L.new(ln.outputs['Value'], dd.inputs[0]); L.new(back.outputs[0], dd.inputs[1])
    ramp = N.new('ShaderNodeValToRGB'); E = ramp.color_ramp.elements; ramp.color_ramp.interpolation = 'EASE'
    stops = [(0, '#070302'), (.35, '#0a0402'), (.375, '#7a4a1c'), (.43, '#c8893c'), (.55, '#8e5424'), (.69, '#5a2c10'), (.75, '#1e0d06'), (.78, '#fdfdfd'), (1, '#f4f4f4')]
    E[0].position, E[0].color = stops[0][0], srgb(stops[0][1]); E[1].position, E[1].color = stops[-1][0], srgb(stops[-1][1])
    for p, c in stops[1:-1]: e = E.new(p); e.color = srgb(c)
    L.new(dd.outputs[0], ramp.inputs['Fac'])
    # warm amber glow in the lower iris
    lo = N.new('ShaderNodeMapRange'); lo.interpolation_type = 'SMOOTHSTEP'; lo.inputs['From Min'].default_value = -.1; lo.inputs['From Max'].default_value = -.55; L.new(sep.outputs['Z'], lo.inputs['Value'])
    band = N.new('ShaderNodeMapRange'); band.interpolation_type = 'SMOOTHSTEP'; band.inputs['From Min'].default_value = .74; band.inputs['From Max'].default_value = .62; L.new(dd.outputs[0], band.inputs['Value'])
    band2 = N.new('ShaderNodeMapRange'); band2.interpolation_type = 'SMOOTHSTEP'; band2.inputs['From Min'].default_value = .37; band2.inputs['From Max'].default_value = .43; L.new(dd.outputs[0], band2.inputs['Value'])
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; L.new(lo.outputs['Result'], mul.inputs[0]); L.new(band.outputs['Result'], mul.inputs[1])
    mul2 = N.new('ShaderNodeMath'); mul2.operation = 'MULTIPLY'; L.new(mul.outputs[0], mul2.inputs[0]); L.new(band2.outputs['Result'], mul2.inputs[1])
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.blend_type = 'SCREEN'; L.new(mul2.outputs[0], mix.inputs['Factor']); L.new(ramp.outputs['Color'], mix.inputs['A']); mix.inputs['B'].default_value = srgb('#e0a04c')
    ang = N.new('ShaderNodeMath'); ang.operation = 'ARCTAN2'; L.new(sep.outputs['Z'], ang.inputs[0]); L.new(sep.outputs['X'], ang.inputs[1])
    fv = N.new('ShaderNodeCombineXYZ'); am = N.new('ShaderNodeMath'); am.operation = 'MULTIPLY'; am.inputs[1].default_value = 14; L.new(ang.outputs[0], am.inputs[0])
    dm = N.new('ShaderNodeMath'); dm.operation = 'MULTIPLY'; dm.inputs[1].default_value = 3; L.new(dd.outputs[0], dm.inputs[0]); L.new(am.outputs[0], fv.inputs['X']); L.new(dm.outputs[0], fv.inputs['Y'])
    fib = N.new('ShaderNodeTexNoise'); fib.inputs['Scale'].default_value = 1.5; fib.inputs['Detail'].default_value = 4; L.new(fv.outputs['Vector'], fib.inputs['Vector'])
    irisband = N.new('ShaderNodeMapRange'); irisband.inputs['From Min'].default_value = .36; irisband.inputs['From Max'].default_value = .38; L.new(dd.outputs[0], irisband.inputs['Value'])
    irisout = N.new('ShaderNodeMapRange'); irisout.inputs['From Min'].default_value = .76; irisout.inputs['From Max'].default_value = .74; L.new(dd.outputs[0], irisout.inputs['Value'])
    im = N.new('ShaderNodeMath'); im.operation = 'MULTIPLY'; L.new(irisband.outputs['Result'], im.inputs[0]); L.new(irisout.outputs['Result'], im.inputs[1])
    fm = N.new('ShaderNodeMapRange'); fm.inputs['To Min'].default_value = .75; fm.inputs['To Max'].default_value = 1.3; L.new(fib.outputs['Fac'], fm.inputs['Value'])
    fmix = N.new('ShaderNodeMath'); fmix.operation = 'MULTIPLY_ADD'; L.new(im.outputs[0], fmix.inputs[0])
    sub = N.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; L.new(fm.outputs['Result'], sub.inputs[0]); sub.inputs[1].default_value = 1; L.new(sub.outputs[0], fmix.inputs[1]); fmix.inputs[2].default_value = 1
    br = N.new('ShaderNodeMix'); br.data_type = 'RGBA'; br.blend_type = 'MULTIPLY'; br.inputs['Factor'].default_value = 1; L.new(mix.outputs['Result'], br.inputs['A'])
    gray = N.new('ShaderNodeCombineColor'); [L.new(fmix.outputs[0], gray.inputs[k]) for k in range(3)]; L.new(gray.outputs[0], br.inputs['B'])
    L.new(br.outputs['Result'], b.inputs['Base Color'])
    return m

M = {
    'skin': skin_mat(), 'face': skin_mat(True), 'hair': hair_mat(), 'eye': eye_mat(),
    'mouth': principled('mouth', '#6e1424', Roughness=.45)[0],
    'lip': principled('lip', '#ec7f80', Roughness=.3, **{'Subsurface Weight': .3, 'Subsurface Scale': .01})[0],
    'tongue': principled('tongue', '#f27588', Roughness=.38, **{'Subsurface Weight': .3, 'Subsurface Scale': .005})[0],
    'teeth': principled('teeth', '#fffaf2', Roughness=.22, **{'Coat Weight': .4})[0],
    'dress': principled('dress', '#ff4f63', Roughness=.72, **{'Sheen Weight': .7, 'Sheen Roughness': .4})[0],
    'white': principled('white', '#fbfbf8', Roughness=.65, **{'Sheen Weight': .5})[0],
    'shoe': principled('shoe', '#ff3d54', Roughness=.2, **{'Coat Weight': .7, 'Coat Roughness': .05})[0],
    'yellow': principled('yellow', '#ffc928', Roughness=.25, **{'Coat Weight': .6, 'Coat Roughness': .05})[0],
    'lash': principled('lash', '#2a1409', Roughness=.5)[0],
    'nail': principled('nail', '#ffc9c0', Roughness=.18, **{'Coat Weight': .6, 'Coat Roughness': .05})[0],
    'brow': principled('brow', '#8a5030', Roughness=.55)[0],
}

# ---------- objects ----------
root = bpy.data.objects.new('girl', None); sc.collection.objects.link(root)
headrig = bpy.data.objects.new('head', None); sc.collection.objects.link(headrig); headrig.parent = root; headrig.location = GS.HC
def mk(name, v, f, mats, parent=root, origin=(0, 0, 0), matid=None):
    me = bpy.data.meshes.new(name); v = np.asarray(v, np.float64) - np.asarray(origin)
    me.from_pydata(v.tolist(), [], np.asarray(f).tolist()); me.update()
    for m in mats: me.materials.append(M[m])
    if matid is not None: me.polygons.foreach_set('material_index', matid.astype(np.int32))
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.parent = parent; ob.location = origin if parent is root else (0, 0, 0)
    if parent is not root: ob.location = Vector(origin) - Vector(GS.HC)
    return ob
def part(name, mats, parent=root, origin=(0, 0, 0), m=False):
    return mk(name, D[name + ':v'], D[name + ':f'], mats, parent, origin, D[name + ':m'] if m else None)

part('body', ['skin', 'nail'], m=True)
for n, mt in (('dress', 'dress'), ('collar', 'white'), ('shoe0', 'shoe'), ('shoe1', 'shoe'), ('sock0', 'white'), ('sock1', 'white')): part(n, [mt])
HEADS = {}
for vis in GS.VISEMES:
    objs = [part('head_' + vis, ['face', 'mouth', 'lip'], headrig, GS.HC, m=True)]
    for k, mt in (('teeth', 'teeth'), ('tongue', 'tongue')):
        if f'{k}_{vis}:v' in D: objs.append(part(f'{k}_{vis}', [mt], headrig, GS.HC))
    HEADS[vis] = objs
part('hair', ['hair'], headrig, GS.HC)
if 'strands:p' in D:   # combed hair strands on top of the hair shape
    SP, SR = D['strands:p'], D['strands:r']; ns, K = SP.shape[:2]
    hc = bpy.data.hair_curves.new('strands'); hc.add_curves([K] * ns)
    hc.position_data.foreach_set('vector', (SP.reshape(-1, 3) - np.asarray(GS.HC)).astype(np.float32).ravel())
    ra = hc.attributes.get('radius') or hc.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', SR.ravel().astype(np.float32))
    hm = bpy.data.materials.new('strands'); hm.use_nodes = True; nt = hm.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
    hb = nt.nodes.new('ShaderNodeBsdfHairPrincipled'); hb.parametrization = 'COLOR'; hb.inputs['Color'].default_value = srgb('#8a4220')
    try: hb.model = 'CHIANG'
    except Exception: pass
    for k, v in (('Roughness', .26), ('Radial Roughness', .4), ('Coat', .12), ('Random Color', .18), ('Random Roughness', .2)):
        if k in hb.inputs: hb.inputs[k].default_value = v
    nt.links.new(hb.outputs[0], nt.nodes['Material Output'].inputs['Surface']); hc.materials.append(hm)
    so = bpy.data.objects.new('strands', hc); sc.collection.objects.link(so); so.parent = headrig
for i in range(2): part(f'tie{i}', ['yellow'], headrig, GS.HC); part(f'brow{i}', ['brow'], headrig, GS.HC)

# eyes: socket empty (scaled) -> ball (look) + lid (blink) with lash line
def uv_sphere(name, r, mat, parent, z_cut=None, seg=64, rings=40):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    if z_cut is not None: bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < z_cut], context='VERTS')
    bm.to_mesh(me); bm.free(); me.materials.append(M[mat]); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.parent = parent; return ob
EYES = []
for i, (s, c) in enumerate(zip((1, -1), GS.EYE_C)):
    sock = bpy.data.objects.new(f'eye{i}', None); sc.collection.objects.link(sock); sock.parent = headrig; sock.location = Vector(c) - Vector(GS.HC); sock.scale = GS.EYE_S
    ball = uv_sphere(f'ball{i}', GS.EYE_R, 'eye', sock)
    lid = uv_sphere(f'lid{i}', GS.EYE_R * 1.07, 'face', sock, z_cut=-1e-4); lid.data.materials[0] = M['skin']
    # lash line + three flicks at the outer corner, built in lid space (edge = circle in z = 0, front = -y)
    R = GS.EYE_R * 1.085; pts = [(R * math.cos(t), -R * math.sin(t), .0) for t in np.linspace(.03, math.pi - .03, 14)]
    rad = [.0022 + .0042 * max(0.0, math.sin(math.pi * k / 13)) ** .5 for k in range(14)]
    g = Grid([-R - .03, -R - .02, -.02], [R + .03, R + .02, .03], .0007)
    d = chain(g, [np.array(p, F) for p in pts], rad, .0015)
    for k in range(3):
        t = (.12 + k * .2) if s > 0 else (math.pi - .12 - k * .2); a0 = np.array([R * math.cos(t), -R * math.sin(t), 0], F)
        dirv = np.array([math.cos(t) * .9 * (1), -math.sin(t) * .5, .55 + k * .15], F); dirv /= np.linalg.norm(dirv)
        d = np.minimum(d, chain(g, [a0, a0 + dirv * (.011 - k * .002)], [.0022, .0006]))
    v, f = g.mesh(d); lash = mk(f'lash{i}', v, f, ['lash'], lid); lash.location = (0, 0, 0)
    EYES.append((sock, ball, lid))
# star on the chest
def star():
    me = bpy.data.meshes.new('star'); bm = bmesh.new(); vs = []
    for k in range(10):
        a = math.pi / 2 + k * math.pi / 5; r = .025 if k % 2 == 0 else .011; vs.append(bm.verts.new((r * math.cos(a), 0, r * math.sin(a))))
    fc = bm.faces.new(vs); ex = bmesh.ops.extrude_face_region(bm, geom=[fc]); bmesh.ops.translate(bm, vec=(0, -.004, 0), verts=[v for v in ex['geom'] if isinstance(v, bmesh.types.BMVert)])
    bm.to_mesh(me); bm.free(); me.materials.append(M['yellow'])
    ob = bpy.data.objects.new('star', me); sc.collection.objects.link(ob); ob.parent = root; ob.location = (0, -.121, .445); ob.rotation_euler = (math.radians(-20), 0, 0)
    bev = ob.modifiers.new('bev', 'BEVEL'); bev.width = .0018; bev.segments = 3
star()

# ---------- skeleton ----------
from mathutils import Quaternion
HEAD_SCALE = 1.12
headrig.scale = (HEAD_SCALE,) * 3; headrig.location = Vector(GS.HC) + Vector((0, 0, .175 * (HEAD_SCALE - 1)))
arm = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', arm); sc.collection.objects.link(rig); rig.parent = root
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT'); EB = arm.edit_bones
def bone(n, h, t, par=None, con=False):
    b = EB.new(n); b.head, b.tail = Vector(h), Vector(t)
    if par: b.parent = EB[par]; b.use_connect = con
bone('hips', (0, 0, .27), (0, 0, .4)); bone('spine', (0, 0, .4), (0, 0, .5), 'hips', True); bone('head', (0, 0, .5), (0, 0, .7), 'spine', True)
for s, sd in ((1, 'L'), (-1, 'R')):
    S, E, W = (Vector(GS.S_[s].tolist()), Vector(GS.E_[s].tolist()), Vector(GS.W_[s].tolist()))
    bone('upper.' + sd, S, E, 'spine'); bone('fore.' + sd, E, W, 'upper.' + sd, True); bone('hand.' + sd, W, W + (W - E).normalized() * .06, 'fore.' + sd, True)
    _a, _n, _b = GS.hand_frame(s)
    for i, ch in enumerate(GS.finger_chains(s)):
        par = 'hand.' + sd
        for j in range(len(ch) - 1):
            nm = f'f{i}{j}.{sd}'; bone(nm, Vector(ch[j].tolist()), Vector(ch[j + 1].tolist()), par, j > 0); EB[nm].align_roll(Vector((-_n).tolist())); par = nm
    Hp, K, A = (Vector(GS.HIP[s].tolist()), Vector(GS.KNEE[s].tolist()), Vector(GS.ANK[s].tolist()))
    bone('thigh.' + sd, Hp, K, 'hips'); bone('shin.' + sd, K, A, 'thigh.' + sd, True)
bpy.ops.object.mode_set(mode='OBJECT')
def auto_weights(obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
def seg_dist(P, a, b):
    a, b = np.array(a), np.array(b); ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(P - (a + t[:, None] * ab), axis=1)
def dist_weights(ob, scale=None, power=7.0, sleeve=False):
    # smooth skin weights from distance to each bone segment (closest bones dominate, joints blend)
    P = np.array([v.co for v in ob.data.vertices]); names = [b.name for b in arm.bones]
    Dm = np.stack([seg_dist(P, arm.bones[n].head_local, arm.bones[n].tail_local) for n in names], 1)
    W = 1 / np.maximum(Dm, .004) ** power
    for n, k in (scale or {}).items(): W[:, names.index(n)] *= k
    if sleeve:
        for j, n in enumerate(names):
            if n.startswith('f') and n[1].isdigit(): W[:, j] = 0
    if sleeve:   # only the puffed sleeve follows the upper arm
        m = np.clip((np.abs(P[:, 0]) - .085) / .05, 0, 1); m = m * m * (3 - 2 * m)
        t = np.clip((.445 - P[:, 2]) / .03, 0, 1) * np.clip((.15 - np.abs(P[:, 0])) / .025, 0, 1); t = np.maximum(t, np.clip((.415 - P[:, 2]) / .02, 0, 1)); m = m * (1 - t * t * (3 - 2 * t))   # dress body under the armpit stays with the torso
        for n in ('upper.L', 'upper.R'): W[:, names.index(n)] *= m
    keep = np.argsort(-W, 1)[:, :3]; mask = np.zeros_like(W, bool); np.put_along_axis(mask, keep, True, 1); W = np.where(mask, W, 0); W /= W.sum(1, keepdims=True)
    for j, n in enumerate(names):
        vg = ob.vertex_groups.new(name=n); idx = np.nonzero(W[:, j] > 1e-3)[0]
        for i in idx: vg.add([int(i)], float(W[i, j]), 'REPLACE')
    mw = ob.matrix_world.copy(); ob.parent = rig; ob.matrix_world = mw
    mod = ob.modifiers.new('rig', 'ARMATURE'); mod.object = rig
def hide_under_dress(ob):
    bm = bmesh.new(); bm.from_mesh(ob.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if .215 < f.calc_center_median().z < .47 and abs(f.calc_center_median().x) < .108], context='FACES')
    bm.to_mesh(ob.data); bm.free()
hide_under_dress(bpy.data.objects['body'])
dist_weights(bpy.data.objects['body'])
dist_weights(bpy.data.objects['dress'], {'thigh.L': .15, 'thigh.R': .15, 'shin.L': 0, 'shin.R': 0, 'fore.L': 0, 'fore.R': 0, 'hand.L': 0, 'hand.R': 0, 'head': .2}, 5.0, sleeve=True)
bpy.context.view_layer.update()
def bone_parent(ob, b):
    mw = ob.matrix_world.copy(); ob.parent = rig; ob.parent_type = 'BONE'; ob.parent_bone = b; bpy.context.view_layer.update(); ob.matrix_world = mw
for n, b in (('collar', 'spine'), ('star', 'spine'), ('shoe0', 'shin.L'), ('sock0', 'shin.L'), ('shoe1', 'shin.R'), ('sock1', 'shin.R')): bone_parent(bpy.data.objects[n], b)
bone_parent(headrig, 'head')
def aim(n, d, twist=0.0):
    pb = rig.pose.bones[n]; bpy.context.view_layer.update(); d = Vector(d).normalized()
    rest = pb.bone.matrix_local; rd = (pb.bone.tail_local - pb.bone.head_local).normalized()
    R = rd.rotation_difference(d)
    if twist: R = Quaternion(d, twist) @ R
    M = (R.to_matrix() @ rest.to_3x3()).to_4x4(); M.translation = pb.head; pb.matrix = M; bpy.context.view_layer.update()
POSES = {
    'relaxed': [('upper.L', (.5, -.04, -.87)), ('fore.L', (.42, -.22, -.88)), ('hand.L', (.34, -.24, -.91)),
                ('upper.R', (-.5, -.04, -.87)), ('fore.R', (-.42, -.22, -.88)), ('hand.R', (-.34, -.24, -.91)),
                ('curl', 'L', .28, .15), ('curl', 'R', .28, .15)],
    'wave': [('spine', (.04, -.02, 1)), ('head', (.2, -.05, 1), float(os.environ.get('HDT', .18))),
             ('upper.L', (1, -.28, -.04)), ('fore.L', (.42, -.32, .85)), ('hand.L', (.3, -.3, .9), float(os.environ.get('HTW', 0))),
             ('upper.R', (-.42, -.06, -.9)), ('fore.R', (-.3, -.32, -.9)), ('hand.R', (-.22, -.35, -.91)),
             ('curl', 'L', .02, -.1, .06), ('curl', 'R', .32, .15)],
    'cheer': [('head', (0, -.08, 1)), ('upper.L', (.6, -.15, .78)), ('fore.L', (.35, -.2, .91)), ('hand.L', (.25, -.2, .95)),
              ('upper.R', (-.6, -.15, .78)), ('fore.R', (-.35, -.2, .91)), ('hand.R', (-.25, -.2, .95))],
}
def curl(sd, amt, thumb=None, spread=0.0):
    for i in range(5):
        for j in range(3 if i < 4 else 2):
            pb = rig.pose.bones[f'f{i}{j}.{sd}']; pb.rotation_mode = 'XYZ'
            a = (thumb if (i == 4 and thumb is not None) else amt) * (1 + .25 * j)
            pb.rotation_euler = (-a, 0, (1.5 - i) * spread if j == 0 and i < 4 else 0)
    bpy.context.view_layer.update()
def pose(name):
    for pb in rig.pose.bones: pb.matrix_basis.identity()
    bpy.context.view_layer.update()
    for item in POSES.get(name, []):
        if item[0] == 'curl': curl(*item[1:])
        else: aim(*item)

# ---------- stage ----------
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = srgb('#cfe4ff'); bg.inputs['Strength'].default_value = .3
floor = bpy.data.objects.new('floor', bpy.data.meshes.new('floor')); sc.collection.objects.link(floor)
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=4); bm.to_mesh(floor.data); bm.free(); floor.is_shadow_catcher = True
def light(name, kind, loc, power, size, color='#ffffff', target=(0, 0, .6)):
    L = bpy.data.lights.new(name, kind); L.energy = power; L.color = srgb(color)[:3]
    if kind == 'AREA': L.shape = 'DISK'; L.size = size
    ob = bpy.data.objects.new(name, L); sc.collection.objects.link(ob); ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return ob
light('key', 'AREA', (-1.7, -2.3, 2.3), 520, 2.2, '#fff3e4')
light('fill', 'AREA', (2.2, -2.0, 1.1), 230, 2.5, '#e3eeff')
light('rim', 'AREA', (1.3, 2.4, 2.2), 380, 1.5, '#fff2df')
light('top', 'AREA', (0, -.4, 3.0), 120, 2.5, '#ffffff', (0, 0, .5))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam

r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .02
sc.cycles.use_denoising = True; r.film_transparent = True; sc.cycles.max_bounces = 6; sc.cycles.glossy_bounces = 3; sc.cycles.transmission_bounces = 2
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = os.environ.get('VIEW', 'Standard')
sc.view_settings.exposure = float(os.environ.get('EXPOSURE', -2.25))

def set_view(v):
    for vis, objs in HEADS.items():
        for o in objs: o.hide_render = vis != v.get('vis', 'smile')
    pose(v.get('pose', 'relaxed')); root.rotation_euler = (0, 0, math.radians(v.get('rot', 0)))
    lx, ly = v.get('look', [0, 0]); bl = v.get('blink', 0)
    for sock, ball, lid in EYES:
        ball.rotation_euler = (math.radians(-ly), 0, math.radians(lx)); lid.rotation_euler = (-.8 + 2.25 * bl, 0, 0)
    cam.location = v['cam']; cam.rotation_euler = (Vector(v['target']) - Vector(v['cam'])).to_track_quat('-Z', 'Y').to_euler()
    c = cam.data
    if v.get('ortho'): c.type = 'ORTHO'; c.ortho_scale = v['ortho']
    else: c.type = 'PERSP'; c.lens = v.get('lens', 85)
    r.resolution_x, r.resolution_y = v['w'], v['h']; r.resolution_percentage = 100
for v in VIEWS:
    set_view(v); r.filepath = os.path.join(OUT, v['name'] + '.png'); bpy.ops.render.render(write_still=True); print('RENDERED', v['name'], flush=True)
if os.environ.get('SAVE_BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.environ['SAVE_BLEND'])
