"""Which coordinates and UV layers each material uses: decides what can be joined before baking.
Usage: blender -b --factory-startup --disable-autoexec sala.blend -P inspeccionar_materiales.py"""
import bpy

for m in bpy.data.materials:
    if not m.users or not m.node_tree:
        continue
    t, d = m.node_tree, []
    for n in t.nodes:
        if n.type == "TEX_COORD":
            d += ["coord:" + o.name for o in n.outputs if o.is_linked]
        elif n.type == "UVMAP":
            d.append("uvmap:" + (n.uv_map or "(activa)"))
        elif n.type == "TEX_IMAGE":
            d.append("img:" + (n.image.name if n.image else "?") + ("" if n.inputs[0].is_linked else "(uv implicita)"))
        elif n.type in {"NEW_GEOMETRY", "ATTRIBUTE", "OBJECT_INFO", "VERTEX_COLOR"}:
            d.append(n.type)
        elif n.type.startswith("TEX_"):
            d.append(n.type + ("" if n.inputs[0].is_linked else "(generada)"))
        elif n.type == "BSDF_PRINCIPLED":
            v = lambda k: "tex" if n.inputs[k].is_linked else round(n.inputs[k].default_value, 2)
            d.append(f"P metal={v('Metallic')} rug={v('Roughness')} trans={v('Transmission Weight')} alfa={v('Alpha')}")
        elif n.type in {"EMISSION", "BSDF_GLASS", "BSDF_TRANSPARENT", "MIX_SHADER"}:
            d.append(n.type)
    print("MAT", m.name, "|", " ".join(d))
print("--- UV layers")
vistos = {}
for o in bpy.context.scene.objects:
    if o.type == "MESH":
        k = tuple((u.name, u.active_render) for u in o.data.uv_layers)
        vistos.setdefault(k, []).append(o.name)
for k, v in vistos.items():
    print(k, len(v), v[:6])
print("MODIFIERS", {(o.name, x.type) for o in bpy.context.scene.objects if o.type == "MESH" for x in o.modifiers if not o.name.startswith("libro_")})
