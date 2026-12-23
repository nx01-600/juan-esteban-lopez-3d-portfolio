"""Lista lo que hay en la sala sin modificar el archivo.
Uso: blender -b --disable-autoexec sala.blend -P inspeccionar_sala.py"""
import bpy
from collections import defaultdict

print("BLENDER", bpy.app.version_string, "| archivo", bpy.data.version)
print("TEXTOS INCRUSTADOS", [(t.name, t.use_module, len(t.lines)) for t in bpy.data.texts])
print("DRIVERS", [o.name for o in bpy.data.objects if o.animation_data and o.animation_data.drivers])

dg = bpy.context.evaluated_depsgraph_get()
filas, grupos = [], defaultdict(lambda: [0, 0])
for o in bpy.context.scene.objects:
    if o.type not in {"MESH", "CURVE", "FONT", "SURFACE"}:
        continue
    ev = o.evaluated_get(dg)
    me = ev.to_mesh()
    me.calc_loop_triangles()
    t = len(me.loop_triangles)
    ev.to_mesh_clear()
    g = o.name.rstrip("0123456789._") or o.name
    grupos[g][0] += 1
    grupos[g][1] += t
    filas.append((t, o))

print("TOTAL TRIANGULOS", sum(t for t, _ in filas), "OBJETOS", len(filas))
print("--- grupos por peso")
for g, (n, t) in sorted(grupos.items(), key=lambda x: -x[1][1]):
    print(f"{t:7d} tri  {n:4d} obj  {g}")

print("--- objetos (sin libros): centro, tamano, capas UV, materiales")
for t, o in sorted(filas, key=lambda x: x[1].name):
    if o.name.startswith("libro_"):
        continue
    c = [o.matrix_world @ v for v in map(lambda b: __import__("mathutils").Vector(b), o.bound_box)]
    mn = [min(p[i] for p in c) for i in range(3)]
    mx = [max(p[i] for p in c) for i in range(3)]
    uv = len(o.data.uv_layers) if o.type == "MESH" else "-"
    print(o.name, "| c", [round((a + b) / 2, 2) for a, b in zip(mn, mx)], "| t", [round(b - a, 2) for a, b in zip(mn, mx)],
          "| uv", uv, "|", [m.name for m in o.data.materials if m])

print("--- camaras y luces")
for o in bpy.context.scene.objects:
    if o.type == "CAMERA":
        print("CAM", o.name, [round(v, 2) for v in o.matrix_world.translation], [round(v, 2) for v in o.rotation_euler], "lente", round(o.data.lens, 1))
    elif o.type == "LIGHT":
        print("LUZ", o.name, o.data.type, [round(v, 2) for v in o.matrix_world.translation], "W", round(o.data.energy, 1), [round(v, 2) for v in o.data.color])

print("--- imagenes")
for i in bpy.data.images:
    print(i.name, list(i.size), "empaquetada" if i.packed_file else i.filepath)
s = bpy.context.scene
print("RENDER", s.render.engine, s.view_settings.view_transform, s.view_settings.look, "exp", round(s.view_settings.exposure, 2))
