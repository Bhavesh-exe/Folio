"""Match the opening Three.js camera at both reference viewports."""
import math
from pathlib import Path
import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
assert bpy.app.background
for tier, width, height, filename in [
    ("phone", 780, 1688, "phone"),
    ("desktop", 1800, 1125, "frame"),
]:
    bpy.ops.wm.open_mainfile(filepath=str(root / "assets-source" / f"pit-wall-v02-{tier}.blend"))
    scene = bpy.context.scene
    camera = scene.camera
    distance = max(6.6, (10.3 if tier == "phone" else 12.2) * height / width)
    camera.location = Vector((0.81, -0.585, 0.235)) * distance
    camera.rotation_euler = (Vector((0, 0, 0.52)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.sensor_fit = "VERTICAL"
    camera.data.lens = camera.data.sensor_height / (2 * math.tan(math.radians(18)))
    camera.data.shift_y = 0.065
    for x in [-2.6, 1.53, 2.6]:
        bpy.ops.mesh.primitive_plane_add(size=1, location=(x, 0, .002))
        plane = bpy.context.object
        plane.scale = (.105 if x == 1.53 else .08, 26, 1)
        plane.data.materials.append(bpy.data.materials["Signal red" if x == 1.53 else "Porcelain"])
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.filepath = str(root / "public" / (filename + ".webp"))
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 90
    bpy.ops.render.render(write_still=True)
