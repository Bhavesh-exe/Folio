"""Run with Blender in background from the project root. Source credit is in index.html."""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[sys.argv.index("--")+1]) if "--" in sys.argv else root / "mclaren_formula_1_steering_wheel.glb"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(source))
scene = bpy.context.scene
# Preserve detail at the controls, reduce the dense casing and hidden connector.
for obj in list(scene.objects):
    if obj.type != 'MESH': continue
    material = obj.data.materials[0].name
    budget = {'maincase':7500, 'rotarywheel':6500, 'buttons':3800, 'rotary_sticker':1800,
              'handle2':2500, 'handle':2200, 'screen_frame':1100}.get(material, 680)
    modifier = obj.modifiers.new("Web mesh", "DECIMATE")
    modifier.ratio = min(1.0, budget / max(1, len(obj.data.polygons)))
    modifier.use_collapse_triangulate = True
(root/'assets-source/exports').mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(root/'assets-source/exports/steering-raw.glb'), export_format='GLB',
    export_apply=True, export_animations=False, export_yup=True, export_extras=True,
    export_copyright='McLaren Formula 1 Steering Wheel by dhimasdc9, CC BY 4.0, simplified. https://sketchfab.com/3d-models/mclaren-formula-1-steering-wheel-4dc0ce4effbe43d0a027aa072b437818')

scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.render.film_transparent=True
scene.render.resolution_x=1080
scene.render.resolution_y=720
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.quality=90
scene.render.filepath=str(root/'public/steering.webp')
scene.world=bpy.data.worlds.new('Studio')
scene.world.color=(.55,.58,.62)
def aim(obj):
    obj.rotation_euler=(Vector((0,0,-.1))-obj.location).to_track_quat('-Z','Y').to_euler()
for loc,power,size in [((-3,-4,4),610,4),((4,-2,1),300,3),((0,3,3),720,3)]:
    bpy.ops.object.light_add(type='AREA',location=loc)
    lamp=bpy.context.object
    lamp.data.energy=power
    lamp.data.size=size
    aim(lamp)
bpy.ops.object.camera_add(location=(0,-9,.15))
scene.camera=bpy.context.object
scene.camera.data.type='ORTHO'
scene.camera.data.ortho_scale=4.5
aim(scene.camera)
bpy.ops.render.render(write_still=True)
