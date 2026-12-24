"""Builds the hero shoreline, bakes its light in Cycles and exports a GLB.

Run:  blender -b --factory-startup -P blender/build_shore.py -- <out_dir>

Axes: Blender X = inland, Y = along the shore, Z = up. In three.js that is
x, -z, y. The still-water edge is x = -SKEW * y; src/scene/shore-math.ts uses
the same constants, so change them in both places.
"""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector, noise

OUT = sys.argv[sys.argv.index("--") + 1]
os.makedirs(OUT, exist_ok=True)
SKEW = 0.105
random.seed(4)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def smooth(a, b, v):
    t = min(1, max(0, (v - a) / (b - a)))
    return t * t * (3 - 2 * t)


def ground(x, y):
    u = x + SKEW * y
    h = 0.05 * u
    h += 0.5 * smooth(5, 10, u)
    dune = noise.noise(Vector((x * 0.09, y * 0.06, 3.1))) * 1.6 + 1.5
    h += dune * smooth(9, 22, u)
    h += noise.noise(Vector((x * 0.35, y * 0.3, 9.7))) * 0.16 * smooth(4, 9, u)
    return h


def material(name, color, rough=0.9):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = 0.0
    return m


def mesh_object(name, verts, faces, mats, face_mats=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    for m in mats:
        me.materials.append(m)
    if face_mats:
        for p, i in zip(me.polygons, face_mats):
            p.material_index = i
    ob = bpy.data.objects.new(name, me)
    scene.collection.objects.link(ob)
    return ob


# --- sand ---------------------------------------------------------------
X0, X1, Y0, Y1, STEP = -10, 36, -44, 76, 0.4
nx, ny = int((X1 - X0) / STEP) + 1, int((Y1 - Y0) / STEP) + 1
verts = [
    (X0 + i * STEP, Y0 + j * STEP, ground(X0 + i * STEP, Y0 + j * STEP))
    for j in range(ny)
    for i in range(nx)
]
faces = [
    (j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i)
    for j in range(ny - 1)
    for i in range(nx - 1)
]
sand_mat = material("sand", (0.62, 0.43, 0.25))
nt = sand_mat.node_tree
bsdf = nt.nodes["Principled BSDF"]
geo = nt.nodes.new("ShaderNodeNewGeometry")


def tex(scale, detail, stretch=(1, 1, 1)):
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = stretch
    n = nt.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = detail
    nt.links.new(geo.outputs["Position"], mp.inputs[0])
    nt.links.new(mp.outputs[0], n.inputs["Vector"])
    return n.outputs["Fac"]


ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.3
ramp.color_ramp.elements[0].color = (0.50, 0.33, 0.18, 1)
ramp.color_ramp.elements[1].position = 0.72
ramp.color_ramp.elements[1].color = (0.74, 0.55, 0.34, 1)
nt.links.new(tex(0.22, 9), ramp.inputs[0])
nt.links.new(ramp.outputs[0], bsdf.inputs["Base Color"])
bump = nt.nodes.new("ShaderNodeBump")
bump.inputs["Strength"].default_value = 0.55
bump.inputs["Distance"].default_value = 0.12
nt.links.new(tex(1.5, 6, (1, 0.45, 1)), bump.inputs["Height"])
nt.links.new(bump.outputs[0], bsdf.inputs["Normal"])

sand = mesh_object("Sand", verts, faces, [sand_mat])
dec = sand.modifiers.new("dec", "DECIMATE")
dec.ratio = 0.22
bpy.context.view_layer.objects.active = sand
sand.select_set(True)
bpy.ops.object.modifier_apply(modifier="dec")
sand.data.shade_smooth()
uv = sand.data.uv_layers.new(name="UVMap")
for loop in sand.data.loops:
    v = sand.data.vertices[loop.vertex_index].co
    uv.data[loop.index].uv = ((v.x - X0) / (X1 - X0), (v.y - Y0) / (Y1 - Y0))


# --- boats --------------------------------------------------------------
white = material("paint_white", (0.82, 0.83, 0.8))
wood = material("wood", (0.33, 0.17, 0.08))
dark = material("dark", (0.03, 0.035, 0.04))
BLUES = {
    "blue": material("paint_blue", (0.02, 0.2, 0.42)),
    "red": material("paint_red", (0.55, 0.05, 0.05)),
    "green": material("paint_green", (0.03, 0.3, 0.2)),
    "yellow": material("paint_yellow", (0.8, 0.45, 0.04)),
}


def boat(name, hull, stripe, length=5.2):
    """A small Gaza fishing boat: lofted hull, thwarts and two oars."""
    ns, nj = 22, 14
    vs, fs, fm = [], [], []
    for i in range(ns + 1):
        t = i / ns
        beam = 0.92 * (math.sin(math.pi * (0.06 + 0.9 * t) ** 0.85)) ** 0.62
        if i == ns:
            beam = 0.03
        rim = 0.72 + 0.62 * abs(t - 0.4) ** 2 * 2.2
        keel = 0.55 * max(0, t - 0.72) ** 1.6 * 4
        for j in range(nj + 1):
            a = j / nj * 2 - 1
            w = math.copysign(abs(a) ** 0.7, a)
            vs.append((beam * w, (t - 0.5) * length, keel + (rim - keel) * abs(a) ** 2.4))
    for i in range(ns):
        for j in range(nj):
            k = i * (nj + 1) + j
            fs.append((k, k + nj + 1, k + nj + 2, k + 1))
            a = abs((j + 0.5) / nj * 2 - 1)
            fm.append(1 if a > 0.9 else 2 if a > 0.75 else 0)
    fs.append(tuple(range(nj, -1, -1)))
    fm.append(0)
    ob = mesh_object(name, vs, fs, [hull, white, stripe], fm)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    sol = ob.modifiers.new("s", "SOLIDIFY")
    sol.use_even_offset = True
    sol.thickness = 0.07
    sol.offset = -1
    ob.data.shade_smooth()
    parts = [ob]
    for ty, w in ((-1.3, 1.36), (-0.1, 1.48), (1.1, 1.12)):
        bpy.ops.mesh.primitive_cube_add(location=(0, ty, 0.52))
        c = bpy.context.object
        c.scale = (w / 2, 0.15, 0.03)
        c.data.materials.append(wood)
        parts.append(c)
    for s in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.03, depth=3.3, location=(s * 0.28, 0, 0.6))
        o = bpy.context.object
        o.rotation_euler = (math.pi / 2 - 0.03, 0, s * 0.06)
        o.data.materials.append(wood)
        parts.append(o)
        bpy.ops.mesh.primitive_cube_add(location=(s * 0.37, 1.75, 0.62))
        p = bpy.context.object
        p.scale = (0.1, 0.4, 0.015)
        p.data.materials.append(wood)
        parts.append(p)
    return join(parts, name)


def join(parts, name):
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    ob = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    ob.name = name
    return ob


def place(ob, u, y, heading, roll=0.0, sink=0.06):
    x = u - SKEW * y
    ob.matrix_world = (
        Matrix.Translation((x, y, ground(x, y) - sink))
        @ Matrix.Rotation(heading, 4, "Z")
        @ Matrix.Rotation(roll, 4, "Y")
    )


boats, props = [], []
for i, (h, s, u, y, a, r) in enumerate(
    [
        ("blue", "yellow", 8.0, -24.0, 1.15, 0.13),
        ("white", "red", 8.6, -10.5, 1.45, -0.1),
        ("green", "yellow", 9.2, 0.5, 1.3, 0.1),
        ("red", "blue", 8.8, 14.0, 1.6, -0.12),
        ("blue", "red", 9.4, 27.0, 1.35, 0.1),
    ]
):
    b = boat(f"boat{i}", white if h == "white" else BLUES[h], BLUES[s])
    place(b, u, y, a, r)
    boats.append(b)

# --- rocks and net floats ------------------------------------------------
stone = material("stone", (0.34, 0.27, 0.2))
for _ in range(26):
    y = random.gauss(6, 1.8) if random.random() < 0.5 else random.gauss(38, 5)
    u = random.uniform(11.5, 17)
    r = random.uniform(0.18, 0.75)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r)
    o = bpy.context.object
    for v in o.data.vertices:
        v.co *= 1 + noise.noise(v.co * 1.7 / r + Vector((y, u, 0))) * 0.45
        v.co.z *= 0.68
    o.data.materials.append(stone)
    place(o, u, y, random.random() * 6, sink=r * 0.25)
    props.append(o)
for i in range(15):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.13)
    o = bpy.context.object
    o.data.materials.append(BLUES["yellow"] if i % 3 else white)
    place(o, 5.9 + math.sin(i * 0.9) * 0.45, -18.5 + i * 0.36, 0, sink=-0.05)
    props.append(o)

# --- the camera that watches the water ------------------------------------
hx, hy = 11.5 + SKEW * 17, -17
hz = ground(hx, hy)
top = Vector((hx, hy, hz + 1.65))
for k in range(3):
    a = k * math.tau / 3 + 0.4
    foot = Vector((hx + 0.62 * math.cos(a), hy + 0.62 * math.sin(a), hz - 0.05))
    d = top - foot
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.032, depth=d.length, location=(top + foot) / 2)
    o = bpy.context.object
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(dark)
    props.append(o)
bpy.ops.mesh.primitive_cube_add(location=top + Vector((0, 0, 0.15)))
o = bpy.context.object
o.scale = (0.24, 0.13, 0.15)
o.data.materials.append(dark)
props.append(o)
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.1, depth=0.26, location=top + Vector((-0.34, 0, 0.15)), rotation=(0, math.pi / 2, 0))
bpy.context.object.data.materials.append(dark)
props.append(bpy.context.object)

boats = join(boats, "Boats")
props = join(props, "Props")
afloat = boat("Afloat", white, BLUES["blue"])
afloat.location = (-60, 0, 30)

# --- light: morning sun over the land, open sky ----------------------------
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3.3
sun.data.angle = 0.02
sun.data.color = (1, 0.93, 0.82)
sun.rotation_euler = Vector((0.62, 0.45, 0.62)).to_track_quat("Z", "Y").to_euler()
scene.collection.objects.link(sun)
world = bpy.data.worlds.new("Sky")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.8, 0.95, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.75

# --- bake -------------------------------------------------------------------
scene.render.engine = "CYCLES"
scene.view_settings.view_transform = "Standard"
prefs = bpy.context.preferences.addons["cycles"].preferences
try:
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = True
    scene.cycles.device = "GPU"
except Exception as err:
    print("CPU bake:", err)


def bake(ob, w, h, samples, unwrap):
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    if unwrap:
        while ob.data.uv_layers:
            ob.data.uv_layers.remove(ob.data.uv_layers[0])
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004)
        bpy.ops.object.mode_set(mode="OBJECT")
    img = bpy.data.images.new(ob.name + "_bake", w, h)
    for slot in ob.material_slots:
        n = slot.material.node_tree.nodes.new("ShaderNodeTexImage")
        n.image = img
        slot.material.node_tree.nodes.active = n
    scene.cycles.samples = samples
    scene.cycles.use_denoising = False
    bpy.ops.object.bake(type="COMBINED", margin=6)
    return img


images = {
    sand: bake(sand, 1536, 4096, 48, False),
    boats: bake(boats, 2048, 2048, 64, True),
    props: bake(props, 1024, 1024, 64, True),
    afloat: bake(afloat, 512, 512, 64, True),
}
for ob, img in images.items():
    m = bpy.data.materials.new(ob.name + "_baked")
    m.use_nodes = True
    n = m.node_tree.nodes.new("ShaderNodeTexImage")
    n.image = img
    m.node_tree.links.new(n.outputs[0], m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    ob.data.materials.clear()
    ob.data.materials.append(m)
    img.pack()
    img.filepath_raw = os.path.join(OUT, ob.name.lower() + ".png")
    img.file_format = "PNG"
    img.save()

afloat.location = (0, 0, 0)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "shore.blend"))
bpy.ops.object.select_all(action="DESELECT")
for ob in images:
    ob.select_set(True)
bpy.ops.export_scene.gltf(
    filepath=os.path.join(OUT, "shore_raw.glb"),
    export_format="GLB",
    use_selection=True,
    export_normals=False,
    export_animations=False,
)
print("DONE", [len(o.data.vertices) for o in images])
