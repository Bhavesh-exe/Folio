"""Hybrid of Abu Saif's CC BY 4.0 bodywork and the Pit Wall v02 running gear."""
import bpy, bmesh, math, sys
from pathlib import Path
from mathutils import Vector, Matrix

root = Path(__file__).resolve().parent
assert bpy.app.background
tier = sys.argv[-1]
assert tier in ('phone','desktop')
phone = tier == 'phone'
bpy.ops.wm.open_mainfile(filepath=str(root / f'pit-wall-v02-{tier}.blend'))
bpy.context.preferences.filepaths.save_version = 0
car = bpy.data.collections['Pit Wall | ' + tier]
for o in list(car.objects):
    if o.type == 'MESH' and not o.parent:
        bpy.data.objects.remove(o, do_unlink=True)
    elif o.name.startswith('Spoke'):
        for modifier in list(o.modifiers):
            if modifier.type == 'BEVEL':
                if phone: o.modifiers.remove(modifier)
                else: modifier.segments = 1
    elif o.name.startswith('Steer_'):
        o.location.y = -1.38
mats = [bpy.data.materials[n] for n in ('Porcelain','Graphite','Signal red','Recess')]
scene = bpy.context.scene
before = set(scene.objects)
bpy.ops.import_scene.gltf(filepath=str(root.parent / '2026_formula_1_car/scene.gltf'))
imported = [o for o in scene.objects if o not in before]
# CAD solids with dense triangulation. Discard hidden fasteners, LED arrays,
# inner brake components and the stock wheels, including sidewall graphics.
skip = {14,19,260,384,391,433,447,448,455,479,480,491,522,550,551,557,569,570,579,580,586,590}
# Approximate face budgets per solid. Preserve the nose, cockpit and wings.
budgets = {0:8600,17:240,467:1350,572:1100,592:100,185:780,186:690,286:550,466:740,476:410,477:310,478:310,591:150}
basis = Matrix.Translation((0,-2.845,.43)) @ Matrix.Diagonal((1.05,1.005,1.08,1))
for o in imported:
    if o.type != 'MESH': continue
    num = int(o.name.split('_')[0][4:]) if o.name.startswith('Body') else 0
    if num in skip: continue
    data = o.data
    if data.users>1: data=o.data=data.copy()
    data.transform(basis @ o.matrix_world)
    body = num == 0 and data.materials[0].name.startswith('FRONT_NOSE')
    paint = 0 if body or num in (467,466) else 2 if num in (186,478,529,591,585,474,475,594) or o.name.startswith('Body17_Acrylic') else 3 if num in (81,442) else 1
    bm=bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00008)
    bm.to_mesh(data)
    bm.free()
    data.materials.clear()
    data.materials.append(mats[paint])
    o.parent=None
    o.matrix_world=Matrix.Identity(4)
    limit=budgets.get(num, max(50,min(330,len(data.polygons)*.036)))
    if num==0 and not body: limit=470
    if num==0 and body and len(data.polygons)<80000: limit=4200
    mod=o.modifiers.new('Web geometry','DECIMATE')
    mod.ratio=min(1,limit*(.84 if phone else 1.52)/max(1,len(data.polygons)))
    mod.use_collapse_triangulate=True
    graph=bpy.context.evaluated_depsgraph_get()
    reduced=bpy.data.meshes.new_from_object(o.evaluated_get(graph))
    bm=bmesh.new()
    bm.from_mesh(reduced)
    # Cut a continuous paint stripe into the surface. No offset decals or UVs.
    if body:
        reduced.materials.append(mats[2])
        for x in (-.025,.052):
            bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),plane_co=(x,0,0),plane_no=(1,0,0),dist=.000001)
        for f in bm.faces:
            c=f.calc_center_median()
            if -.025<c.x<.052 and c.z>.15: f.material_index=1
    bm.normal_update()
    for e in bm.edges: e.smooth=e.calc_face_angle(math.pi)<.65
    for f in bm.faces: f.smooth=True
    bm.to_mesh(reduced)
    bm.free()
    reduced.update()
    part=bpy.data.objects.new('PW '+o.name,reduced)
    car.objects.link(part)
for o in imported: bpy.data.objects.remove(o,do_unlink=True)
bpy.data.orphans_purge(do_recursive=True)
bpy.context.view_layer.update()
print('parts',len(car.objects),sum(len(o.data.polygons) for o in car.objects if o.type=='MESH'))
bpy.ops.wm.save_as_mainfile(filepath=str(root / f'pit-wall-v04-{tier}.blend'), compress=True)
