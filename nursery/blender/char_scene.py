"""Build one or more characters (girl / mom / dad) from their npz files into one Blender scene and render views.
python3 char_scene.py CHARS OUTDIR VIEWS
  CHARS: JSON list of {"id", "kind": girl|mom|dad, "npz", "loc": [x, y, z], "rot": deg}
  VIEWS: JSON list of {"name", "w", "h", "cam", "target", "lens" | "ortho"} plus character settings
         pose, vis (mouth shape), look [x, y], blink, rot (deg) that apply to every character,
         overridden per character with "chars": {id: {...}}; "hide": true leaves a character out of that view.
env: SAMPLES, EXPOSURE (-2.25), VIEW (Standard), SAVE_BLEND, HTW, HDT"""
import sys, json, math, os, importlib.util
import numpy as np, bpy, bmesh
from mathutils import Vector, Quaternion
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from sdf import Grid, chain, F

SAMPLES = int(os.environ.get('SAMPLES', 96))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [1]

def load_shapes(kind):
    if kind == 'girl':
        import girl_shapes; return girl_shapes
    os.environ['CHAR'] = kind
    sp = importlib.util.spec_from_file_location(f'shapes_{kind}', os.path.join(HERE, 'adult_shapes.py'))
    m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m

# ---------- materials ----------
def principled(name, color, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(color) if isinstance(color, str) else color
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m, b
FINISH = {
    'cloth': dict(Roughness=.72, **{'Sheen Weight': .7, 'Sheen Roughness': .4}),
    'denim': dict(Roughness=.8, **{'Sheen Weight': .45, 'Sheen Roughness': .5}),
    'soft': dict(Roughness=.65, **{'Sheen Weight': .5}),
    'gloss': dict(Roughness=.25, **{'Coat Weight': .6, 'Coat Roughness': .05}),
    'shiny': dict(Roughness=.2, **{'Coat Weight': .7, 'Coat Roughness': .05}),
    'metal': dict(Roughness=.22, Metallic=1.0),
}
def skin_mat(name, C, blush=None):
    m, b = principled(name, C['skin'], Roughness=.36, **{'Subsurface Weight': .4, 'Subsurface Scale': .014, 'Coat Weight': .25, 'Coat Roughness': .22, 'Sheen Weight': .25})
    b.inputs['Subsurface Radius'].default_value = (1, .35, .2)
    if blush:   # rosy cheeks + nose tip, from distance in head-object space
        nt = m.node_tree; N = nt.nodes; L = nt.links; tc = N.new('ShaderNodeTexCoord'); acc = None
        for c, r, amt in blush:
            dist = N.new('ShaderNodeVectorMath'); dist.operation = 'DISTANCE'; L.new(tc.outputs['Object'], dist.inputs[0]); dist.inputs[1].default_value = c
            mr = N.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs['From Min'].default_value = r; mr.inputs['From Max'].default_value = 0; mr.inputs['To Max'].default_value = amt
            L.new(dist.outputs['Value'], mr.inputs['Value'])
            if acc is None: acc = mr.outputs['Result']
            else: mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; L.new(acc, mx.inputs[0]); L.new(mr.outputs['Result'], mx.inputs[1]); acc = mx.outputs[0]
        mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(acc, mix.inputs['Factor']); mix.inputs['A'].default_value = srgb(C['skin']); mix.inputs['B'].default_value = srgb(C['blush'])
        L.new(mix.outputs['Result'], b.inputs['Base Color'])
    return m
def hair_mat(name, C):
    m, b = principled(name, C['hair'], Roughness=.5, **{'Coat Weight': .22, 'Coat Roughness': .22, 'Sheen Weight': .3})
    nt = m.node_tree; N = nt.nodes; L = nt.links
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (220, 220, 14); L.new(tc.outputs['Object'], mp.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.0; nz.inputs['Detail'].default_value = 3; L.new(mp.outputs['Vector'], nz.inputs['Vector'])
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = .35; ramp.color_ramp.elements[0].color = srgb(C['hair_dark']); ramp.color_ramp.elements[1].position = .7; ramp.color_ramp.elements[1].color = srgb(C['hair_light'])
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
EYE = eye_mat()
SHARED = {'mouth': principled('mouth', '#6e1424', Roughness=.45)[0],
          'tongue': principled('tongue', '#f27588', Roughness=.38, **{'Subsurface Weight': .3, 'Subsurface Scale': .005})[0],
          'teeth': principled('teeth', '#fffaf2', Roughness=.22, **{'Coat Weight': .4})[0],
          'nail': principled('nail', '#ffc9c0', Roughness=.18, **{'Coat Weight': .6, 'Coat Roughness': .05})[0]}

def seg_dist(P, a, b):
    a, b = np.array(a), np.array(b); ab = b - a; t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1); return np.linalg.norm(P - (a + t[:, None] * ab), axis=1)

POSES = {
    'relaxed': [('upper.L', (.5, -.04, -.87)), ('fore.L', (.42, -.22, -.88)), ('hand.L', (.34, -.24, -.91)),
                ('upper.R', (-.5, -.04, -.87)), ('fore.R', (-.42, -.22, -.88)), ('hand.R', (-.34, -.24, -.91)),
                ('curl', 'L', .28, .15), ('curl', 'R', .28, .15)],
    'wave': [('spine', (.04, -.02, 1)), ('head', (.2, -.05, 1), float(os.environ.get('HDT', .18))),
             ('upper.L', (1, -.28, -.04)), ('fore.L', (.42, -.32, .85)), ('hand.L', (.3, -.3, .9), float(os.environ.get('HTW', 0))),
             ('upper.R', (-.42, -.06, -.9)), ('fore.R', (-.3, -.32, -.9)), ('hand.R', (-.22, -.35, -.91)),
             ('curl', 'L', .02, -.1, .06), ('curl', 'R', .32, .15)],
    'cheer': [('head', (0, -.08, 1)), ('upper.L', (.6, -.15, .78)), ('fore.L', (.35, -.2, .91)), ('hand.L', (.25, -.2, .95)),
              ('upper.R', (-.6, -.15, .78)), ('fore.R', (-.35, -.2, .91)), ('hand.R', (-.25, -.2, .95)), ('curl', 'L', .1, .05), ('curl', 'R', .1, .05)],
}

class Char:
    def __init__(self, cfg):
        self.id = cid = cfg['id']; GS = self.GS = load_shapes(cfg['kind']); S = self.S = GS.SCENE; D = self.D = np.load(cfg['npz']); C = S['colors']
        self.base_rot = cfg.get('rot', 0); self.objs = []; self.extra = {}
        M = self.M = {'skin': skin_mat(f'{cid}_skin', C), 'face': skin_mat(f'{cid}_face', C, S['blush']), 'hair': hair_mat(f'{cid}_hair', C), 'eye': EYE,
                      'lip': principled(f'{cid}_lip', C['lip'], Roughness=.3, **{'Subsurface Weight': .3, 'Subsurface Scale': .01})[0],
                      'lash': principled(f'{cid}_lash', C['lash'], Roughness=.5)[0], 'brow': principled(f'{cid}_brow', C['brow'], Roughness=.55)[0], **SHARED}
        for n, (col, fin) in S['mats'].items(): M[n] = principled(f'{cid}_{n}', col, **FINISH[fin])[0]
        root = self.root = bpy.data.objects.new(cid, None); sc.collection.objects.link(root); root.location = cfg.get('loc', (0, 0, 0))
        headrig = self.headrig = bpy.data.objects.new(f'{cid}_head', None); sc.collection.objects.link(headrig); headrig.parent = root; headrig.location = GS.HC
        HC = Vector(GS.HC.tolist())
        def mk(name, v, f, mats, parent=root, matid=None):
            me = bpy.data.meshes.new(f'{cid}_{name}'); v = np.asarray(v, np.float64) - (np.asarray(GS.HC, np.float64) if parent is not root else 0)
            me.from_pydata(v.tolist(), [], np.asarray(f).tolist()); me.update()
            for m in mats: me.materials.append(M[m])
            if matid is not None: me.polygons.foreach_set('material_index', matid.astype(np.int32))
            me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
            ob = bpy.data.objects.new(f'{cid}_{name}', me); sc.collection.objects.link(ob); ob.parent = parent; ob['src'] = name; self.objs.append(ob); return ob
        def part(name, mats, parent=root):
            return mk(name, D[name + ':v'], D[name + ':f'], mats, parent, D[name + ':m'] if name + ':m' in D else None)
        self.body = part('body', ['skin', 'nail'])
        cloth = [(part(n, mats), opts) for n, mats, opts in S['cloth']]
        rigid = [(part(n, mats), b) for n, mats, b in S['rigid']]
        self.heads = {}
        for vis in GS.VISEMES:
            objs = [part('head_' + vis, ['face', 'mouth', 'lip'], headrig)]
            for k in ('teeth', 'tongue'):
                if f'{k}_{vis}:v' in D: objs.append(part(f'{k}_{vis}', [k], headrig))
            self.heads[vis] = objs
        for n, mats in S['head_parts']: part(n, mats, headrig)
        if 'strands:p' in D:
            SP, SR = D['strands:p'], D['strands:r']; ns, K = SP.shape[:2]
            hc = bpy.data.hair_curves.new(f'{cid}_strands'); hc.add_curves([K] * ns)
            hc.position_data.foreach_set('vector', (SP.reshape(-1, 3) - np.asarray(GS.HC)).astype(np.float32).ravel())
            ra = hc.attributes.get('radius') or hc.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', SR.ravel().astype(np.float32))
            hm = bpy.data.materials.new(f'{cid}_strands'); hm.use_nodes = True; nt = hm.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF'])
            hb = nt.nodes.new('ShaderNodeBsdfHairPrincipled'); hb.parametrization = 'COLOR'; hb.inputs['Color'].default_value = srgb(C['strand'])
            try: hb.model = 'CHIANG'
            except Exception: pass
            for k, v in (('Roughness', .26), ('Radial Roughness', .4), ('Coat', .12), ('Random Color', .18), ('Random Roughness', .2)):
                if k in hb.inputs: hb.inputs[k].default_value = v
            nt.links.new(hb.outputs[0], nt.nodes['Material Output'].inputs['Surface']); hc.materials.append(hm)
            so = bpy.data.objects.new(f'{cid}_strands', hc); sc.collection.objects.link(so); so.parent = headrig; self.objs.append(so)
        self.build_eyes()
        if S.get('star'): self.star()
        self.build_rig(cloth, rigid)

    def build_eyes(self):
        GS, S, M = self.GS, self.S, self.M; k = GS.EYE_R / .067; self.eyes = []
        for i, (s, c) in enumerate(zip((1, -1), GS.EYE_C)):
            sock = bpy.data.objects.new(f'{self.id}_eye{i}', None); sc.collection.objects.link(sock); sock.parent = self.headrig
            sock.location = Vector(c.tolist()) - Vector(GS.HC.tolist()); sock.scale = GS.EYE_S
            ball = self.uv_sphere(f'ball{i}', GS.EYE_R, EYE, sock)
            lid = self.uv_sphere(f'lid{i}', GS.EYE_R * 1.07, M['skin'], sock, z_cut=-1e-4)
            R = GS.EYE_R * 1.085; ls = S.get('lash_scale', 1.0)
            pts = [(R * math.cos(t), -R * math.sin(t), .0) for t in np.linspace(.03, math.pi - .03, 14)]
            rad = [(.0022 + .0042 * max(0.0, math.sin(math.pi * j / 13)) ** .5) * k * ls for j in range(14)]
            g = Grid([-R - .03 * k, -R - .02 * k, -.02 * k], [R + .03 * k, R + .02 * k, .03 * k], .0007 * k)
            d = chain(g, [np.array(p, F) for p in pts], rad, .0015 * k)
            for j in range(S.get('lash_flicks', 3)):
                t = (.12 + j * .2) if s > 0 else (math.pi - .12 - j * .2); a0 = np.array([R * math.cos(t), -R * math.sin(t), 0], F)
                dv = np.array([math.cos(t) * .9, -math.sin(t) * .5, .55 + j * .15], F); dv /= np.linalg.norm(dv)
                d = np.minimum(d, chain(g, [a0, a0 + dv * (.011 - j * .002) * k], [.0022 * k, .0006 * k]))
            v, f = g.mesh(d)
            me = bpy.data.meshes.new(f'{self.id}_lash{i}'); me.from_pydata(v.tolist(), [], f.tolist()); me.materials.append(M['lash']); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
            lo = bpy.data.objects.new(f'{self.id}_lash{i}', me); sc.collection.objects.link(lo); lo.parent = lid; self.objs.append(lo)
            self.eyes.append((sock, ball, lid))
    def uv_sphere(self, name, r, mat, parent, z_cut=None, seg=64, rings=40):
        me = bpy.data.meshes.new(f'{self.id}_{name}'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
        if z_cut is not None: bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < z_cut], context='VERTS')
        bm.to_mesh(me); bm.free(); me.materials.append(mat); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        ob = bpy.data.objects.new(f'{self.id}_{name}', me); sc.collection.objects.link(ob); ob.parent = parent; self.objs.append(ob); return ob
    def star(self):
        if self.S.get('star') == 'cherry': return self.cherry_badge()
        return self.star5()
    def cherry_badge(self):
        """tiny CherryBop twin-cherry badge on the chest (replaces the old star)"""
        red = principled(f'{self.id}_cherry', '#e8243f', Roughness=.2, **{'Coat Weight': 1.0, 'Coat Roughness': .03})[0]
        grn = principled(f'{self.id}_stem', '#5fae3a', Roughness=.35)[0]
        root = bpy.data.objects.new(f'{self.id}_star', None); sc.collection.objects.link(root); root.parent = self.root
        root.location = (0, -.121, .445); root.rotation_euler = (math.radians(-20), 0, 0); root.scale = (1.7,) * 3; self.star_ob = root
        wh = principled(f'{self.id}_patch', '#fffaf2', Roughness=.6, **{'Sheen Weight': .5})[0]
        pt = self.uv_sphere('patch', 1, wh, root, seg=48, rings=24); pt.location = (0, .002, .002); pt.scale = (.024, .0035, .024)
        for x, z, r in ((-.0115, -.006, .0105), (.0115, -.009, .0098)):
            ob = self.uv_sphere(f'badge{x > 0}', r, red, root, seg=32, rings=20); ob.location = (x, -.004, z); ob.scale = (1, .55, 1)
        cu = bpy.data.curves.new(f'{self.id}_bstem', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .0014; cu.bevel_resolution = 3
        for x0, z0 in ((-.0115, .003), (.0115, 0)):
            sp = cu.splines.new('POLY'); sp.points.add(2)
            for p, q in zip(sp.points, [(x0, -.006, z0), (x0 * .5, -.006, .013), (.002, -.006, .02)]): p.co = (*q, 1)
        cu.materials.append(grn); so = bpy.data.objects.new(f'{self.id}_bstem', cu); sc.collection.objects.link(so); so.parent = root; self.objs.append(so)
        lf = self.uv_sphere('bleaf', 1, grn, root, seg=24, rings=12); lf.location = (.008, -.006, .022); lf.scale = (.008, .0015, .0035); lf.rotation_euler = (0, math.radians(-20), 0)
        return root
    def star5(self):
        me = bpy.data.meshes.new(f'{self.id}_star'); bm = bmesh.new(); vs = []
        for k in range(10):
            a = math.pi / 2 + k * math.pi / 5; r = .025 if k % 2 == 0 else .011; vs.append(bm.verts.new((r * math.cos(a), 0, r * math.sin(a))))
        fc = bm.faces.new(vs); ex = bmesh.ops.extrude_face_region(bm, geom=[fc]); bmesh.ops.translate(bm, vec=(0, -.004, 0), verts=[v for v in ex['geom'] if isinstance(v, bmesh.types.BMVert)])
        bm.to_mesh(me); bm.free(); me.materials.append(self.M['yellow'])
        ob = bpy.data.objects.new(f'{self.id}_star', me); sc.collection.objects.link(ob); ob.parent = self.root; ob.location = (0, -.121, .445); ob.rotation_euler = (math.radians(-20), 0, 0)
        bev = ob.modifiers.new('bev', 'BEVEL'); bev.width = .0018; bev.segments = 3; self.objs.append(ob); self.star_ob = ob

    def build_rig(self, cloth, rigid):
        GS, S = self.GS, self.S; hs = S['head_scale']
        self.headrig.scale = (hs,) * 3; self.headrig.location = Vector(GS.HC.tolist()) + Vector((0, 0, S['head_lift']))
        arm = self.arm = bpy.data.armatures.new(f'{self.id}_rig'); rig = self.rig = bpy.data.objects.new(f'{self.id}_rig', arm); sc.collection.objects.link(rig); rig.parent = self.root
        bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT'); EB = arm.edit_bones
        def bone(n, h, t, par=None, con=False):
            b = EB.new(n); b.head, b.tail = Vector(h), Vector(t)
            if par: b.parent = EB[par]; b.use_connect = con
        for n, h, t, p in S['bones']: bone(n, h, t, p, p is not None)
        V = lambda a: Vector(np.asarray(a, np.float64).tolist())
        for s, sd in ((1, 'L'), (-1, 'R')):
            Sh, E, W = V(GS.S_[s]), V(GS.E_[s]), V(GS.W_[s])
            bone('upper.' + sd, Sh, E, 'spine'); bone('fore.' + sd, E, W, 'upper.' + sd, True); bone('hand.' + sd, W, W + (W - E).normalized() * .06 * getattr(GS, 'HS', 1.0), 'fore.' + sd, True)
            _a, _n, _b = GS.hand_frame(s)
            for i, ch in enumerate(GS.finger_chains(s)):
                par = 'hand.' + sd
                for j in range(len(ch) - 1):
                    nm = f'f{i}{j}.{sd}'; bone(nm, V(ch[j]), V(ch[j + 1]), par, j > 0); EB[nm].align_roll(V(-_n)); par = nm
            bone('thigh.' + sd, V(GS.HIP[s]), V(GS.KNEE[s]), 'hips'); bone('shin.' + sd, V(GS.KNEE[s]), V(GS.ANK[s]), 'thigh.' + sd, True)
        bpy.ops.object.mode_set(mode='OBJECT')
        if S.get('hide_box'):
            zl, zh, xm = S['hide_box']; bm = bmesh.new(); bm.from_mesh(self.body.data)
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if zl < f.calc_center_median().z < zh and abs(f.calc_center_median().x) < xm], context='FACES')
            bm.to_mesh(self.body.data); bm.free()
        self.weights(self.body)
        for ob, opts in cloth: self.weights(ob, **opts)
        bpy.context.view_layer.update()
        for ob, b in rigid: self.bone_parent(ob, b)
        if S.get('star'): self.bone_parent(self.star_ob, 'spine')
        self.bone_parent(self.headrig, 'head')

    def weights(self, ob, scale=None, power=7.0, sleeve=False):
        arm, rig = self.arm, self.rig
        P = np.array([v.co for v in ob.data.vertices]); names = [b.name for b in arm.bones]
        Dm = np.stack([seg_dist(P, arm.bones[n].head_local, arm.bones[n].tail_local) for n in names], 1)
        W = 1 / np.maximum(Dm, .004) ** power
        for n, k in (scale or {}).items(): W[:, names.index(n)] *= k
        if sleeve:   # the girl's loose dress: no finger weights, and only the puffed sleeve follows the upper arm
            for j, n in enumerate(names):
                if n.startswith('f') and n[1].isdigit(): W[:, j] = 0
            m = np.clip((np.abs(P[:, 0]) - .085) / .05, 0, 1); m = m * m * (3 - 2 * m)
            t = np.clip((.445 - P[:, 2]) / .03, 0, 1) * np.clip((.15 - np.abs(P[:, 0])) / .025, 0, 1); t = np.maximum(t, np.clip((.415 - P[:, 2]) / .02, 0, 1)); m = m * (1 - t * t * (3 - 2 * t))
            for n in ('upper.L', 'upper.R'): W[:, names.index(n)] *= m
        ak = f"{ob.get('src', '')}:arm"; am = self.S.get('arm_mask')
        if ak not in self.D and hasattr(self.GS, 'armness') and ob.get('src') in ('body', 'dress'):
            # shoulder: skin and dress get their weights from the SAME function of position (how far inside the arm vs the
            # chest the point sits), so near the shoulder cloth and skin bend identically and the skin can't poke through
            AM = self.GS.armness(P); isarm = np.array([n.split('.')[0] in ('upper', 'fore', 'hand') or (n[0] == 'f' and n[1].isdigit()) for n in names])
            Wn = W / np.maximum(W.sum(1, keepdims=True), 1e-30)
            Wt = np.where(isarm, 0, Wn); Wt /= np.maximum(Wt.sum(1, keepdims=True), 1e-30)
            if ob.get('src') == 'dress':     # the sleeve is only ever upper arm
                Wa = np.zeros_like(W); Wa[:, names.index('upper.L')] = P[:, 0] > 0; Wa[:, names.index('upper.R')] = P[:, 0] <= 0
                up = np.clip((P[:, 2] - .35) / .05, 0, 1); up = up * up * (3 - 2 * up); AMd = AM * up
                W = Wn * (1 - up)[:, None] + (Wa * AMd[:, None] + Wt * (1 - AMd)[:, None]) * up[:, None]
            else:
                Wa = np.where(isarm, Wn, 0); Wa /= np.maximum(Wa.sum(1, keepdims=True), 1e-30)
                W = Wa * AM[:, None] + Wt * (1 - AM)[:, None]
        elif ak in self.D:
            AM = self.D[ak]   # per-vertex arm / torso split worked out from the sculpt
            armb = [j for j, n in enumerate(names) if n.split('.')[0] in ('upper', 'fore', 'hand') or (n[0] == 'f' and n[1].isdigit())]
            for j in armb: W[:, j] *= AM
            if ob.get('src') == 'shirt':   # a T-shirt has nothing below the elbow
                for j in armb:
                    if not names[j].startswith('upper'): W[:, j] = 0
        elif ob.get('src') == 'pants':   # trousers never follow the arms, even with hands resting on the hips
            for j, n in enumerate(names):
                if n.split('.')[0] in ('upper', 'fore', 'hand') or (n[0] == 'f' and n[1].isdigit()): W[:, j] = 0
        elif am:   # torso (skin or shirt) below the armpit / inside the shoulder line never follows the upper arm
            x0, x1, za, xa = am; ax = np.abs(P[:, 0])
            m = np.clip((ax - x0) / (x1 - x0), 0, 1); m = m * m * (3 - 2 * m)
            t = np.clip((za - P[:, 2]) / .03, 0, 1) * np.clip((xa - ax) / .025, 0, 1); m = m * (1 - t * t * (3 - 2 * t))
            for n in ('upper.L', 'upper.R'): W[:, names.index(n)] *= m
        keep = np.argsort(-W, 1)[:, :3]; mask = np.zeros_like(W, bool); np.put_along_axis(mask, keep, True, 1); W = np.where(mask, W, 0); W /= W.sum(1, keepdims=True)
        for j, n in enumerate(names):
            vg = ob.vertex_groups.new(name=n); idx = np.nonzero(W[:, j] > 1e-3)[0]
            for i in idx: vg.add([int(i)], float(W[i, j]), 'REPLACE')
        mw = ob.matrix_world.copy(); ob.parent = rig; ob.matrix_world = mw
        mod = ob.modifiers.new('rig', 'ARMATURE'); mod.object = rig
    def bone_parent(self, ob, b):
        mw = ob.matrix_world.copy(); ob.parent = self.rig; ob.parent_type = 'BONE'; ob.parent_bone = b; bpy.context.view_layer.update(); ob.matrix_world = mw

    def aim(self, n, d, twist=0.0):
        pb = self.rig.pose.bones[n]; bpy.context.view_layer.update(); d = Vector(d).normalized()
        rest = pb.bone.matrix_local; rd = (pb.bone.tail_local - pb.bone.head_local).normalized()
        R = rd.rotation_difference(d)
        if twist: R = Quaternion(d, twist) @ R
        Mx = (R.to_matrix() @ rest.to_3x3()).to_4x4(); Mx.translation = pb.head; pb.matrix = Mx; bpy.context.view_layer.update()
    def curl(self, sd, amt, thumb=None, spread=0.0):
        for i in range(5):
            for j in range(3 if i < 4 else 2):
                pb = self.rig.pose.bones[f'f{i}{j}.{sd}']; pb.rotation_mode = 'XYZ'
                a = (thumb if (i == 4 and thumb is not None) else amt) * (1 + .25 * j)
                pb.rotation_euler = (-a, 0, (1.5 - i) * spread if j == 0 and i < 4 else 0)
        bpy.context.view_layer.update()
    def pose(self, name):
        for pb in self.rig.pose.bones: pb.matrix_basis.identity()
        bpy.context.view_layer.update()
        for item in self.S['poses'].get(name, POSES.get(name, [])):
            if item[0] == 'curl': self.curl(*item[1:])
            else: self.aim(*item)
    def apply(self, cv):
        hide = cv.get('hide', False)
        for o in self.objs: o.hide_render = hide
        for vis, objs in self.heads.items():
            for o in objs: o.hide_render = hide or vis != cv.get('vis', 'smile')
        if hide: return
        self.pose(cv.get('pose', 'relaxed')); self.root.rotation_euler = (0, 0, math.radians(self.base_rot + cv.get('rot', 0)))
        lx, ly = cv.get('look', [0, 0]); bl = cv.get('blink', 0)
        for sock, ball, lid in self.eyes:
            ball.rotation_euler = (math.radians(-ly), 0, math.radians(lx)); lid.rotation_euler = (-.8 + 2.25 * bl, 0, 0)

def stage(cast, light_scale=None, floor_size=6):
    """world, shadow-catcher floor, 4-light rig scaled to the tallest character, camera, Cycles settings -> camera object"""
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = srgb('#cfe4ff'); bg.inputs['Strength'].default_value = .3
    floor = bpy.data.objects.new('floor', bpy.data.meshes.new('floor')); sc.collection.objects.link(floor)
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=floor_size); bm.to_mesh(floor.data); bm.free(); floor.is_shadow_catcher = True
    LS = float(os.environ.get('LIGHT_SCALE', light_scale or max(c.S['height'] for c in cast)))
    def light(name, kind, loc, power, size, color='#ffffff', target=(0, 0, .6)):
        L = bpy.data.lights.new(name, kind); L.energy = power * LS * LS; L.color = srgb(color)[:3]
        if kind == 'AREA': L.shape = 'DISK'; L.size = size * LS
        ob = bpy.data.objects.new(name, L); sc.collection.objects.link(ob); ob.location = [x * LS for x in loc]
        ob.rotation_euler = (Vector(target) * LS - Vector(ob.location)).to_track_quat('-Z', 'Y').to_euler(); return ob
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
    return cam

def aim_cam(cam, loc, target, lens=None, ortho=None):
    cam.location = loc; cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cd = cam.data
    if ortho: cd.type = 'ORTHO'; cd.ortho_scale = ortho
    else: cd.type = 'PERSP'; cd.lens = lens or 85

CKEYS = ('pose', 'vis', 'look', 'blink', 'rot', 'hide')
if __name__ == '__main__':
    CHARS, OUT, VIEWS = json.loads(sys.argv[1]), sys.argv[2], json.loads(sys.argv[3]); os.makedirs(OUT, exist_ok=True)
    CAST = [Char(c) for c in CHARS]; cam = stage(CAST); r = sc.render
    for v in VIEWS:
        for c in CAST: c.apply({**{k: v[k] for k in CKEYS if k in v}, **v.get('chars', {}).get(c.id, {})})
        aim_cam(cam, v['cam'], v['target'], v.get('lens', 85), v.get('ortho'))
        r.resolution_x, r.resolution_y = v['w'], v['h']; r.resolution_percentage = 100
        r.filepath = os.path.join(OUT, v['name'] + '.png'); bpy.ops.render.render(write_still=True); print('RENDERED', v['name'], flush=True)
    if os.environ.get('SAVE_BLEND'): bpy.ops.wm.save_as_mainfile(filepath=os.environ['SAVE_BLEND'])
