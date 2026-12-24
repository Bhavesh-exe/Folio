"""Build the two review scenes in a fresh background Blender process."""

import bpy as b
import bmesh
import math
import sys
from mathutils import Vector
from pathlib import Path

root = Path(__file__).resolve().parent
phone = "phone" in sys.argv
tier = "phone" if phone else "desktop"
assert b.app.background, "Run with blender --background --factory-startup"
b.ops.wm.read_factory_settings(use_empty=True)
b.context.preferences.filepaths.save_version = 0
scene = b.context.scene
scene.unit_settings.system = "METRIC"
car = b.data.collections.new("Pit Wall | " + tier)
scene.collection.children.link(car)


def finish(name, color, rough, metal=0):
    material = b.data.materials.new(name)
    material.diffuse_color = (*color, 1)
    material.use_nodes = True
    shader = next(n for n in material.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Metallic"].default_value = metal
    return material


shell = finish("Porcelain", (0.91, 0.895, 0.84), 0.24, 0.16)
stripe = finish("Signal red", (0.74, 0.012, 0.009), 0.24, 0.18)
carbon = finish("Graphite", (0.025, 0.031, 0.038), 0.32, 0.44)
rubber = finish("Slick", (0.016, 0.018, 0.021), 0.61)
alloy = finish("Titanium", (0.19, 0.204, 0.218), 0.24, 0.86)
dark = finish("Recess", (0.004, 0.006, 0.008), 0.7)


def obj(name, data=None, loc=(0, 0, 0), parent=None):
    o = b.data.objects.new(name, data)
    car.objects.link(o)
    o.parent = parent
    o.location = loc
    return o


def mesh(name, verts, faces, mat, smooth=False, parent=None):
    data = b.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.materials.append(mat)
    bm = bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(data)
    bm.free()
    data.update()
    for poly in data.polygons:
        poly.use_smooth = smooth
    return obj(name, data, parent=parent)


def block(name, loc, size, mat, bevel=0.012, parent=None):
    x, y, z = [d / 2 for d in size]
    verts = [(i * x, j * y, k * z) for k in (-1, 1) for j in (-1, 1) for i in (-1, 1)]
    faces = [
        (0, 1, 3, 2),
        (4, 5, 7, 6),
        (0, 1, 5, 4),
        (2, 3, 7, 6),
        (0, 2, 6, 4),
        (1, 3, 7, 5),
    ]
    o = mesh(name, verts, faces, mat, parent=parent)
    o.location = loc
    if bevel:
        mod = o.modifiers.new("Edge highlight", "BEVEL")
        mod.width = bevel
        mod.segments = 1 if phone else 3
        mod.harden_normals = True
    return o


def link(name, a, c, r, mat=carbon, parent=None):
    d = Vector(c) - Vector(a)
    o = block(
        name, (Vector(a) + Vector(c)) / 2, (r, r, d.length), mat, r * 0.38, parent
    )
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    return o


def bridge(count, rows):
    return [
        (k + i, k + (i + 1) % count, k + count + (i + 1) % count, k + count + i)
        for k in range(0, count * (rows - 1), count)
        for i in range(count)
    ]


def loft(name, rows, mat, exponent=0.67):
    n = 16 if phone else 32
    verts = []

    def raised(v):
        return math.copysign(abs(v) ** exponent, v)

    for y, x, w, base, top in rows:
        for i in range(n):
            t = 2 * math.pi * i / n
            verts.append(
                (
                    x + w * raised(math.cos(t)),
                    y,
                    (base + top + (top - base) * raised(math.sin(t))) / 2,
                )
            )
    faces = bridge(n, len(rows)) + [
        tuple(range(n)),
        tuple(range(len(verts) - n, len(verts))),
    ]
    o = mesh(name, verts, faces, mat, True)
    for p in list(o.data.polygons)[-2:]:
        p.use_smooth = False
    return o


# Longitudinal stations from front wing to gearbox.
body = [
    (-2.62, 0, 0.092, 0.18, 0.245),
    (-2.54, 0, 0.108, 0.145, 0.288),
    (-2.28, 0, 0.118, 0.15, 0.335),
    (-1.84, 0, 0.147, 0.19, 0.414),
    (-1.35, 0, 0.192, 0.18, 0.54),
    (-0.94, 0, 0.255, 0.115, 0.64),
    (-0.62, 0, 0.306, 0.088, 0.679),
    (-0.31, 0, 0.343, 0.084, 0.632),
    (0.33, 0, 0.355, 0.082, 0.625),
    (0.68, 0, 0.333, 0.086, 0.683),
    (1.28, 0, 0.24, 0.102, 0.564),
    (1.94, 0, 0.14, 0.14, 0.42),
    (2.18, 0, 0.112, 0.2, 0.35),
]
loft("Monocoque", body, shell, 0.55)
# Match the red strip to sampled upper cross sections.
verts = []
for y, x, w, low, high in body[:8]:
    for fraction in (0.13, 0.43):
        a = math.asin(fraction ** (1 / 0.55))
        verts.append(
            (
                w * fraction,
                y,
                high + 0.004 - (high - low) / 2 * (1 - math.cos(a) ** 0.55),
            )
        )
mesh(
    "Offset stripe",
    verts,
    [(i, i + 1, i + 3, i + 2) for i in range(0, len(verts) - 2, 2)],
    stripe,
)
block("Undertray", (0, 0.32, 0.084), (1.73, 2.92, 0.067), carbon, 0.025)
loft(
    "Cockpit lip",
    [
        (-0.54, 0, 0.12, 0.627, 0.675),
        (-0.29, 0, 0.266, 0.59, 0.69),
        (0.32, 0, 0.278, 0.59, 0.707),
        (0.54, 0, 0.205, 0.604, 0.72),
    ],
    carbon,
)
loft(
    "Cockpit inset",
    [
        (-0.42, 0, 0.11, 0.655, 0.681),
        (-0.22, 0, 0.225, 0.65, 0.702),
        (0.27, 0, 0.235, 0.65, 0.723),
        (0.42, 0, 0.188, 0.65, 0.728),
    ],
    dark,
)
loft(
    "Spine",
    [
        (0.415, 0, 0.158, 0.49, 0.814),
        (0.56, 0, 0.186, 0.43, 1.02),
        (0.72, 0, 0.191, 0.41, 1.067),
        (0.96, 0, 0.186, 0.37, 1.003),
        (1.29, 0, 0.153, 0.33, 0.846),
        (1.72, 0, 0.104, 0.28, 0.59),
        (2.12, 0, 0.065, 0.27, 0.405),
    ],
    shell,
)
loft("Airbox", [(0.429, 0, 0.097, 0.825, 0.946), (0.58, 0, 0.12, 0.797, 0.968)], dark)
block("Seat bolster", (0, 0.31, 0.747), (0.333, 0.139, 0.124), carbon, 0.047)
block("Seat liner", (0, 0.244, 0.753), (0.212, 0.033, 0.09), dark, 0.015)
block("Steering yoke", (0, -0.237, 0.736), (0.273, 0.056, 0.109), carbon, 0.024)
block("Instrument recess", (0, -0.204, 0.743), (0.135, 0.009, 0.062), dark, 0.004)
block("Exhaust shield", (0, 2.055, 0.426), (0.205, 0.298, 0.124), carbon, 0.043)
block("Exhaust recess", (0, 2.207, 0.425), (0.153, 0.017, 0.082), dark, 0.008)
link("Halo post", (0, -0.43, 0.657), (0, -0.34, 0.845), 0.042)
for sign in (-1, 1):

    def reflect(v):
        return (v[0] * sign, v[1], v[2])

    halo = [
        (0, -0.34, 0.845),
        (0.137, -0.292, 0.856),
        (0.236, -0.151, 0.853),
        (0.26, 0.164, 0.827),
        (0.23, 0.446, 0.72),
    ]
    for start, end in zip(halo, halo[1:]):
        link("Cockpit rail", reflect(start), reflect(end), 0.043)

    def pod(name, rows, mat):
        loft(name, [(y, sign * x, w, l, h) for y, x, w, l, h in rows], mat, 0.52)

    pod(
        "Undercut sidepod",
        [
            (-0.69, 0.545, 0.269, 0.296, 0.57),
            (-0.56, 0.556, 0.292, 0.203, 0.606),
            (-0.22, 0.54, 0.294, 0.157, 0.613),
            (0.27, 0.522, 0.28, 0.162, 0.556),
            (0.73, 0.463, 0.228, 0.152, 0.426),
            (1.18, 0.35, 0.171, 0.143, 0.289),
            (1.57, 0.248, 0.116, 0.128, 0.206),
        ],
        shell,
    )
    pod(
        "Intake shadow",
        [(-0.702, 0.555, 0.238, 0.331, 0.538), (-0.681, 0.555, 0.237, 0.334, 0.538)],
        dark,
    )
    link(
        "Intake splitter",
        reflect((0.58, -0.716, 0.323)),
        reflect((0.518, -0.716, 0.55)),
        0.028,
        shell,
    )
    for i in range(5):
        vent = block(
            "Cooling slot",
            reflect((0.541, 0.10 + i * 0.079, [0.58, 0.571, 0.562, 0.542, 0.52][i])),
            (0.192, 0.026, 0.013),
            carbon,
            0.005,
        )
        vent.rotation_euler.x = -0.13 if i < 3 else -0.27
    for y in (-1.64, 1.65):
        for z in (0.228, 0.42):
            for dy in (-0.33, 0.33):
                link(
                    "Wishbone",
                    reflect((0.129, y + dy, z)),
                    reflect((0.866, y, z - 0.04)),
                    0.035,
                )
        link(
            "Pushrod",
            reflect((0.15, y + 0.18, 0.514)),
            reflect((0.846, y, 0.22)),
            0.032,
            alloy,
        )
    link(
        "Wing stanchion",
        reflect((0.127, 1.95, 0.206)),
        reflect((0.127, 2.17, 0.858)),
        0.059,
    )
    block(
        "Rear endplate",
        reflect((0.575, 2.19, 0.806)),
        (0.038, 0.503, 0.405),
        carbon,
        0.015,
    )
    block(
        "Front fence",
        reflect((0.986, -2.4, 0.166)),
        (0.035, 0.54, 0.204),
        carbon,
        0.012,
    )
    for i in range(3):
        blade = block(
            "Front cascade",
            reflect((0.558, -2.406 + i * 0.118, 0.142 + i * 0.05)),
            (0.821, 0.145, 0.032),
            shell if i == 2 else carbon,
            0.012,
        )
        blade.rotation_euler.x = 0.23
    for i in range(3):
        block(
            "Diffuser vane",
            reflect((0.18 + i * 0.2, 1.924, 0.134)),
            (0.016, 0.598, 0.156),
            carbon,
            0.005,
        ).rotation_euler.x = 0.16
block("Front plane", (0, -2.481, 0.101), (1.983, 0.402, 0.056), carbon, 0.021)
for i in range(2):
    block(
        "Rear foil",
        (0, 2.101 + i * 0.183, 0.827 + i * 0.116),
        (1.156, 0.255, 0.049),
        shell if i else carbon,
        0.022,
    ).rotation_euler.x = 0.32
block(
    "Diffuser", (0, 1.94, 0.176), (1.351, 0.634, 0.067), carbon
).rotation_euler.x = 0.19


def lathe(name, profile, mat, parent):
    n = 32 if phone else 64
    verts = [
        (x, r * math.cos(i * math.tau / n), r * math.sin(i * math.tau / n))
        for x, r in profile
        for i in range(n)
    ]
    faces = bridge(n, len(profile) + 1)
    return mesh(
        name,
        verts,
        [tuple(v % len(verts) for v in f) for f in faces],
        mat,
        True,
        parent,
    )


wheels = []
for axle, y, width in [("F", -1.64, 0.31), ("R", 1.65, 0.385)]:
    for side, sign in [("L", 1), ("R", -1)]:
        label = axle + side
        pivot = obj(
            ("Steer_" if axle == "F" else "Axle_") + label, loc=(sign * 0.864, y, 0.36)
        )
        wheel = obj("Wheel_" + label, parent=pivot)
        wheels.append(wheel)
        if sign == -1:
            for original in master.children:
                child = original.copy()
                car.objects.link(child)
                child.parent = wheel
                child.location.x *= -1
                if original.type == "MESH" and original.name.startswith(
                    ("Rim", "Lock")
                ):
                    child.rotation_euler.y = math.pi
            continue
        master = wheel
        d = width / 2
        lathe(
            "Tyre",
            [
                (-d, 0.237),
                (-d - 0.002, 0.30),
                (-d + 0.005, 0.33),
                (-d + 0.016, 0.35),
                (-d + 0.035, 0.359),
                (0, 0.36),
                (d - 0.035, 0.359),
                (d - 0.016, 0.35),
                (d - 0.005, 0.33),
                (d + 0.002, 0.30),
                (d, 0.237),
            ],
            rubber,
            wheel,
        )
        lathe(
            "Rim",
            [
                (d - 0.052, 0.207),
                (d + 0.002, 0.207),
                (d + 0.004, 0.226),
                (d, 0.24),
                (-d, 0.24),
                (-d, 0.218),
            ],
            alloy,
            wheel,
        )
        lathe(
            "Lock",
            [
                (d - 0.076, 0.003),
                (d + 0.014, 0.003),
                (d + 0.014, 0.049),
                (d - 0.076, 0.052),
            ],
            alloy,
            wheel,
        )
        lathe(
            "Lock ring",
            [
                (d + 0.013, 0.031),
                (d + 0.017, 0.031),
                (d + 0.017, 0.038),
                (d + 0.013, 0.038),
            ],
            stripe,
            wheel,
        )
        for j in range(10):
            angle = j * math.tau / 10
            spoke = block(
                "Spoke",
                (d - 0.024, 0.123 * math.cos(angle), 0.123 * math.sin(angle)),
                (0.047, 0.19, 0.033),
                carbon,
                0.006,
                wheel,
            )
            spoke.rotation_euler.x = angle
b.context.view_layer.update()
graph = b.context.evaluated_depsgraph_get()
total = 0
for part in car.objects:
    if part.type != "MESH":
        continue
    evaluated = part.evaluated_get(graph).data
    evaluated.calc_loop_triangles()
    total += len(evaluated.loop_triangles)
    assert all(abs(x - 1) < 1e-5 for x in part.scale)
    assert all(p.area > 0 for p in evaluated.polygons)
for wheel in wheels:
    tyre = next(child for child in wheel.children if child.name.startswith("Tyre"))
    assert abs(min((tyre.matrix_world @ v.co).z for v in tyre.data.vertices)) < 1e-5
print("QA", tier, total, len(b.data.materials), flush=True)
assert total < (30000 if phone else 60000)

scene.world = b.data.worlds.new("Daylight")
scene.world.use_nodes = True
sky = next(n for n in scene.world.node_tree.nodes if n.type == "BACKGROUND")
sky.inputs[0].default_value = (0.68, 0.72, 0.76, 1)
sky.inputs[1].default_value = 0.62
floor = finish("Review floor", (0.58, 0.602, 0.61), 0.64)
b.ops.mesh.primitive_plane_add(size=500)
b.context.object.data.materials.append(floor)
for loc, power, size in [
    ((3, -4, 7), 810, 5),
    ((-4, 3, 5), 700, 4),
    ((4, 4, 2), 250, 3),
]:
    b.ops.object.light_add(type="AREA", location=loc)
    light = b.context.object
    light.data.energy = power
    light.data.size = size
    light.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()
b.ops.object.camera_add()
cam = b.context.object
scene.camera = cam
scene.render.engine = "CYCLES"
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 3
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
views = {
    "front": ((6.2, -5.8, 2.3), 46),
    "rear": ((-6, 6, 2.85), 48),
    "side": ((8, 0, 0.535), 6.45),
    "track": ((4, -3, 10), 45),
}
if phone:
    views = {"mobile": ((6.2, -5.8, 2.3), 21)}
for name, (loc, lens) in views.items():
    cam.location = loc
    cam.rotation_euler = (
        (Vector((0, -0.08, 0.5)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    )
    cam.data.type = "ORTHO" if name == "side" else "PERSP"
    if name == "side":
        cam.data.ortho_scale = lens
        cam.rotation_euler = (
            (Vector((0, 0, 0.535)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        )
    else:
        cam.data.lens = lens
        cam.data.shift_y = 0.04 if phone else 0
    scene.render.resolution_x, scene.render.resolution_y = (
        (780, 1688) if phone else (1280, 800)
    )
    scene.render.filepath = "//review/" + name + ".png"
    if name in ("front", "mobile"):
        b.ops.wm.save_as_mainfile(
            filepath=str(root / ("pit-wall-v02-" + tier + ".blend")), compress=True
        )
    if "model-only" not in sys.argv and ("track-only" not in sys.argv or name == "track"):
        b.ops.render.render(write_still=True)
