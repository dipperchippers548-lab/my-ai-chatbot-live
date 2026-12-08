"""A seamless studio 'cove' (floor curving up into a back wall) with a sky-blue sunburst on the wall and a warm cream floor.
The wall is mostly self-lit so it stays bright and flat like a cartoon backdrop; the floor takes real shadows.
cove(scale, wall_y, exposure) -> (object, material); turn the rays with set_rays(mat, angle)."""
import math
import bpy, bmesh

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [1]

def cove_mat(name, s, wall_y, zc, exposure, rays=14, wall=('#3aa8ff', '#7cc9ff'), glow='#d8f1ff', floor=('#ffd27a', '#ffe6ad')):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = .8
    def node(t, **kw):
        n = N.new(t)
        for k, v in kw.items(): setattr(n, k, v)
        return n
    def math_(op, a, bb=None):
        n = node('ShaderNodeMath', operation=op)
        for i, x in enumerate((a, bb)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: L.new(x, n.inputs[i])
        return n.outputs[0]
    def smooth(v, a, bb, lo=0.0, hi=1.0):
        n = node('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); L.new(v, n.inputs['Value'])
        n.inputs['From Min'].default_value, n.inputs['From Max'].default_value = a, bb; n.inputs['To Min'].default_value, n.inputs['To Max'].default_value = lo, hi
        return n.outputs['Result']
    def mix(f, A, B):
        n = node('ShaderNodeMix', data_type='RGBA'); L.new(f, n.inputs['Factor'])
        for sock, x in ((n.inputs['A'], A), (n.inputs['B'], B)):
            if isinstance(x, str): sock.default_value = srgb(x)
            else: L.new(x, sock)
        return n.outputs['Result']
    tc = node('ShaderNodeTexCoord'); sep = node('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sep.inputs[0])
    X, Y, Z = sep.outputs['X'], sep.outputs['Y'], sep.outputs['Z']
    rot = node('ShaderNodeValue'); rot.name = 'rot'; rot.outputs[0].default_value = 0
    dz = math_('SUBTRACT', Z, zc * s)
    ang = math_('ARCTAN2', dz, X)
    ph = N.new('ShaderNodeMath'); ph.operation = 'MULTIPLY_ADD'; L.new(ang, ph.inputs[0]); ph.inputs[1].default_value = rays; L.new(rot.outputs[0], ph.inputs[2])
    sn = math_('SINE', ph.outputs[0]); ray = smooth(sn, -.12, .12)
    wallc = mix(ray, wall[0], wall[1])
    rad = math_('SQRT', math_('ADD', math_('MULTIPLY', X, X), math_('MULTIPLY', dz, dz)))
    wallc = mix(smooth(rad, 1.9 * s, .1 * s, 0, .7), wallc, glow)
    fr = math_('SQRT', math_('ADD', math_('MULTIPLY', X, X), math_('MULTIPLY', Y, Y)))
    floorc = mix(smooth(fr, 4.5 * s, .6 * s), floor[0], floor[1])
    wf = smooth(Z, .05 * s, 1.0 * s)
    col = mix(wf, floorc, wallc)
    L.new(col, b.inputs['Base Color']); L.new(col, b.inputs['Emission Color'])
    k = 1 / 2 ** exposure
    L.new(smooth(Z, .05 * s, 1.0 * s, .12 * k, .78 * k), b.inputs['Emission Strength'])
    return m

def cove(scale=1.0, wall_y=4.5, exposure=-2.25, zc=1.0, width=14, height=9, fillet=1.6, name='cove', **kw):
    s = scale; prof = [(-9 * s, 0)]
    yc, zr = wall_y * s - fillet * s, fillet * s
    for i in range(17):
        a = -math.pi / 2 + (math.pi / 2) * i / 16; prof.append((yc + zr * math.cos(a), zr + zr * math.sin(a)))
    prof.append((wall_y * s, height * s))
    bm = bmesh.new(); rows = []
    for x in (-width * s, 0, width * s): rows.append([bm.verts.new((x, y, z)) for y, z in prof])
    for r0, r1 in zip(rows, rows[1:]):
        for j in range(len(prof) - 1): bm.faces.new((r0[j], r1[j], r1[j + 1], r0[j + 1]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    m = cove_mat(name + '_mat', s, wall_y, zc, exposure, **kw); me.materials.append(m)
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
    ob.visible_glossy = False                     # keep the wall out of glossy reflections (cleaner eyes)
    return ob, m

def set_rays(m, angle): m.node_tree.nodes['rot'].outputs[0].default_value = angle
