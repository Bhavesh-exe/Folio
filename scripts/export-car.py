"""Export the approved collection only, keeping steering and roll empties intact."""
from pathlib import Path
import bpy

root = Path(__file__).resolve().parents[1]
out = root / "assets-source" / "exports"
out.mkdir(exist_ok=True)
assert bpy.app.background
for tier in ("desktop", "phone"):
    bpy.ops.wm.open_mainfile(filepath=str(root / "assets-source" / f"pit-wall-v02-{tier}.blend"))
    collection = bpy.data.collections["Pit Wall | " + tier]
    groups = {}
    for obj in collection.objects:
        if obj.type == "MESH":
            groups.setdefault(obj.parent, []).append(obj)

    def select(items):
        bpy.ops.object.select_all(action="DESELECT")
        for item in items:
            item.select_set(True)
        bpy.context.view_layer.objects.active = items[0]

    def export(label):
        select(list(collection.objects))
        bpy.ops.export_scene.gltf(
            filepath=str(out / f"{tier}-{label}.glb"),
            use_selection=True, export_apply=True, export_animations=False,
            export_texcoords=False, export_yup=True, export_format="GLB",
        )

    export("raw")
    for parent, meshes in groups.items():
        select(meshes)
        for mesh in meshes:
            if mesh.data.users > 1:
                mesh.data = mesh.data.copy()
        bpy.ops.object.convert(target="MESH")
        bpy.ops.object.join()
        joined = bpy.context.object
        joined.name = parent.name + "_parts" if parent else "Body"
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    export("joined")
