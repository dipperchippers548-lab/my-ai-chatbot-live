"""CherryBop logo: the twin-cherry mascot (Bip & Bop) above a bubbly 3D wordmark.
python3 logo.py OUT.png [W H]      -> transparent render of the logo
import logo; logo.build()           -> objects for the intro scene"""
import math, os, sys
import bpy, bmesh
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'build', 'fonts', 'Nunito-Black.ttf')

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [1]
def mat(name, color, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(color)
    for k, v in kw.items(): b.inputs[k].default_value = v
    return m
GLOSS = dict(Roughness=.18, **{'Coat Weight': .9, 'Coat Roughness': .04})

def cherry_mat(name, blush_pts):
    """glossy cherry red, a touch darker at the bottom, with rosy cheek patches (object space)"""
    m = mat(name, '#e8243f', Roughness=.2, **{'Coat Weight': 1.0, 'Coat Roughness': .03, 'Subsurface Weight': .15, 'Subsurface Scale': .05})
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']; tc = N.new('ShaderNodeTexCoord')
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
    grad = N.new('ShaderNodeMapRange'); grad.interpolation_type = 'SMOOTHSTEP'; grad.inputs['From Min'].default_value = -.5; grad.inputs['From Max'].default_value = .35; L.new(sep.outputs['Z'], grad.inputs['Value'])
    base = N.new('ShaderNodeMix'); base.data_type = 'RGBA'; L.new(grad.outputs['Result'], base.inputs['Factor']); base.inputs['A'].default_value = srgb('#b5122e'); base.inputs['B'].default_value = srgb('#ff3550')
    acc = None
    for c in blush_pts:
        d = N.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; L.new(tc.outputs['Object'], d.inputs[0]); d.inputs[1].default_value = c
        mr = N.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs['From Min'].default_value = .13; mr.inputs['From Max'].default_value = .02; mr.inputs['To Max'].default_value = .85; L.new(d.outputs['Value'], mr.inputs['Value'])
        if acc is None: acc = mr.outputs['Result']
        else: mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; L.new(acc, mx.inputs[0]); L.new(mr.outputs['Result'], mx.inputs[1]); acc = mx.outputs[0]
    mix = N.new('ShaderNodeMix'); mix.data_type = 'RGBA'; L.new(acc, mix.inputs['Factor']); L.new(base.outputs['Result'], mix.inputs['A']); mix.inputs['B'].default_value = srgb('#ff8fa3')
    L.new(mix.outputs['Result'], b.inputs['Base Color'])
    return m

def link(ob, parent=None):
    bpy.context.scene.collection.objects.link(ob)
    if parent: ob.parent = parent
    return ob
def sphere(name, r, m, parent=None, scale=(1, 1, 1), loc=(0, 0, 0), seg=64, rings=40):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r); bm.to_mesh(me); bm.free()
    me.materials.append(m); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = link(bpy.data.objects.new(name, me), parent); ob.scale = scale; ob.location = loc; return ob
def tube(name, pts, r, m, parent=None, taper=None):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 6; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for p, q in zip(sp.bezier_points, pts): p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'
    if taper:
        for p, t in zip(sp.bezier_points, taper): p.radius = t
    cu.materials.append(m); return link(bpy.data.objects.new(name, cu), parent)

def cherry(name, R, face_dir, eye_look, M, parent):
    """one cherry character: body, shiny eyes, smile, stem dimple. Returns the cherry's root empty (origin = centre)."""
    root = link(bpy.data.objects.new(name, None), parent)
    blush = [(s * .26 * R / .5, -.4 * R / .5, -.08 * R / .5) for s in (1, -1)]
    body = sphere(name + '_body', R, cherry_mat(name + '_red', blush), root, (1.04, .96, .93))
    # dimple where the stem goes in: a small dark-red ring
    tube(name + '_dimple', [(-.05 * R, 0, R * .9), (0, -.02 * R, R * .87), (.05 * R, 0, R * .9)], .02 * R, M['dark'], root)
    for s in (1, -1):                                       # eyes: glossy black, two highlights
        c = Vector((s * .22 * R, -.875 * R, .12 * R))
        e = sphere(f'{name}_eye{s}', 1, M['eye'], root, (.15 * R, .08 * R, .2 * R), c); e.rotation_euler = (math.radians(-8), 0, math.radians(-s * 14))
        sphere(f'{name}_hi{s}', .06 * R, M['white'], root, loc=c + Vector((-.05 * R + eye_look * .02 * R, -.085 * R, .08 * R)))
        sphere(f'{name}_hi2{s}', .028 * R, M['white'], root, loc=c + Vector((.05 * R, -.083 * R, -.08 * R)))
    # open happy mouth: dark pocket + pink tongue + smile line
    mo = sphere(name + '_mouth', 1, M['mouth'], root, (.2 * R, .07 * R, .12 * R), (0, -.885 * R, -.21 * R))
    sphere(name + '_tongue', 1, M['tongue'], root, (.12 * R, .05 * R, .055 * R), (0, -.925 * R, -.275 * R))
    tube(name + '_lip', [(-.22 * R, -.87 * R, -.14 * R), (0, -.955 * R, -.16 * R), (.22 * R, -.87 * R, -.14 * R)], .018 * R, M['dark'], root)
    root.rotation_euler = (0, 0, math.radians(face_dir))
    return root

def wordmark(M, parent, text='CherryBop', split=6):
    fnt = bpy.data.fonts.load(FONT)
    def txt(name, extrude, bevel, offset, mats, y):
        cu = bpy.data.curves.new(name, 'FONT'); cu.body = text; cu.font = fnt; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
        cu.size = 1.0; cu.extrude = extrude; cu.bevel_depth = bevel; cu.bevel_resolution = 5; cu.offset = offset; cu.space_character = 1.04
        for m in mats: cu.materials.append(m)
        if len(mats) > 1:
            for i, ch in enumerate(cu.body_format): ch.material_index = 0 if i < split else 1
        ob = link(bpy.data.objects.new(name, cu), parent); ob.rotation_euler = (math.radians(90), 0, 0); ob.location = (0, y, 0); return ob
    front = txt('word', .1, .035, 0, [M['red'], M['yellow']], 0)
    flat = txt('word_flat', 0, 0, 0, [M['white']], 0)
    plate = slab_from_text(flat, 'word_plate', M['white'], .085, -.1, .055, parent)
    shadow = slab_from_text(flat, 'word_shadow', M['plum'], .125, -.17, .045, parent)
    bpy.data.objects.remove(flat)
    return front, plate, shadow

def slab_from_text(flat, name, m, off, zc, half, parent, px=.006):
    """a soft rounded sticker-plate: the letter shapes grown by `off`, as a slab centred at local z = zc"""
    import numpy as np
    from PIL import Image, ImageDraw
    from scipy.ndimage import distance_transform_edt
    from skimage.measure import marching_cubes
    me = flat.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles()
    V = np.array([v.co[:2] for v in me.vertices]); T = [[me.loops[i].vertex_index for i in t.loops] for t in me.loop_triangles]
    lo = V.min(0) - off - .05; hi = V.max(0) + off + .05; n = np.ceil((hi - lo) / px).astype(int) + 1
    img = Image.new('L', (int(n[0]), int(n[1])), 0); dr = ImageDraw.Draw(img)
    for t in T: dr.polygon([tuple((V[i] - lo) / px) for i in t], fill=255)
    inside = np.array(img).T > 0                                   # [x, y]
    d2 = (distance_transform_edt(~inside) - distance_transform_edt(inside)) * px
    nz = int(np.ceil((half + .03) * 2 / px)) + 1; zs = zc - half - .03 + np.arange(nz) * px
    rr = min(half * .9, .04); a = d2[:, :, None] - off + rr; b = np.abs(zs - zc)[None, None, :] - half + rr
    d3 = np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) + np.minimum(np.maximum(a, b), 0) - rr
    v, f, _, _ = marching_cubes(d3.astype(np.float32), 0, spacing=(px, px, px))
    v = v + np.array([lo[0], lo[1], zs[0]]); f = f[:, ::-1]
    m2 = bpy.data.meshes.new(name); m2.from_pydata(v.tolist(), [], f.tolist()); m2.materials.append(m); m2.polygons.foreach_set('use_smooth', [True] * len(m2.polygons))
    ob = link(bpy.data.objects.new(name, m2), parent); ob.rotation_euler = flat.rotation_euler; ob.location = flat.location
    return ob

def materials():
    return {'red': mat('wm_red', '#ff3550', **GLOSS), 'yellow': mat('wm_yellow', '#ffc21e', **GLOSS), 'white': mat('wm_white', '#ffffff', Roughness=.35, **{'Coat Weight': .5}),
            'plum': mat('wm_plum', '#7a1e4f', Roughness=.4), 'eye': mat('eye_black', '#120708', Roughness=.08, **{'Coat Weight': 1.0}),
            'white_e': None, 'mouth': mat('mouth_dk', '#5a0b18', Roughness=.5), 'tongue': mat('tongue_pk', '#ff7a8e', Roughness=.35),
            'dark': mat('dark_red', '#7d0f22', Roughness=.35), 'stem': mat('stem', '#5fae3a', Roughness=.35, **{'Coat Weight': .4}),
            'leaf': mat('leaf', '#7ccf45', Roughness=.35, **{'Coat Weight': .5}), 'vein': mat('vein', '#4e9a2e', Roughness=.4)}

def build(parent=None):
    """returns dict: root, mascot, bip, bop, word, plate, shadow, leaf"""
    M = materials(); M['white'] = M['white']
    root = link(bpy.data.objects.new('logo', None), parent)
    mascot = link(bpy.data.objects.new('mascot', None), root); mascot.location = (0, -.05, .9); mascot.scale = (1.18,) * 3
    R = .42
    bip = cherry('bip', R, 10, 1, M, mascot); bip.location = (-.47, 0, 0)
    bop = cherry('bop', R * .94, -10, -1, M, mascot); bop.location = (.45, -.02, -.09)
    top = Vector((.12, .05, 1.08))
    stem_l = tube('stem_l', [(-.47, 0, R * .88), (-.4, .02, .55), (-.12, .04, .92), top], .032, M['stem'], mascot, [1.15, 1, .95, .85])
    stem_r = tube('stem_r', [(.45, -.02, R * .94 * .88 - .09), (.42, 0, .42), (.25, .03, .82), top], .032, M['stem'], mascot, [1.15, 1, .95, .85])
    leaf = link(bpy.data.objects.new('leaf', None), mascot); leaf.location = top
    lb = sphere('leaf_body', 1, M['leaf'], leaf, (.36, .05, .15), (.33, 0, .06)); lb.rotation_euler = (0, math.radians(-18), 0)
    tube('leaf_vein', [(.02, -.045, 0), (.3, -.05, .07), (.6, -.04, .17)], .011, M['vein'], leaf)
    leaf.rotation_euler = (math.radians(-12), 0, math.radians(-8))
    word, plate, shadow = wordmark(M, root)
    return dict(root=root, mascot=mascot, bip=bip, bop=bop, word=word, plate=plate, shadow=shadow, leaf=leaf, M=M)

def studio(target=(0, 0, .6), scale=1.0):
    sc = bpy.context.scene
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#dbe9ff'); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .45
    def light(name, loc, power, size, color='#ffffff'):
        L = bpy.data.lights.new(name, 'AREA'); L.energy = power * scale * scale; L.size = size * scale; L.shape = 'DISK'; L.color = srgb(color)[:3]
        ob = bpy.data.objects.new(name, L); sc.collection.objects.link(ob); ob.location = [x * scale for x in loc]
        ob.rotation_euler = (Vector(target) - Vector(ob.location)).to_track_quat('-Z', 'Y').to_euler()
    light('key', (-2.2, -3.4, 3.2), 900, 2.4, '#fff4e6'); light('fill', (3, -3, 1.2), 380, 3, '#e6f0ff'); light('rim', (1.5, 3, 3), 500, 1.6, '#fff0e0'); light('top', (0, -1, 4.5), 200, 3)
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True; r.film_transparent = True
    sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .02
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = float(os.environ.get('EXPOSURE', -1.6))
    r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'

if __name__ == '__main__':
    out = sys.argv[1]; W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (2000, 1500)
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    L = build(); studio()
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.location = (0.3, -11.5, 1.5); cam.rotation_euler = (Vector((0, 0, .78)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = float(os.environ.get('LENS', 78))
    sc.cycles.samples = int(os.environ.get('SAMPLES', 128)); sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.render.filepath = out; bpy.ops.render.render(write_still=True); print('saved', out)
