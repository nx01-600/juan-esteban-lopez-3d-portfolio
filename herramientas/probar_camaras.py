"""Prueba de encuadres sobre la sala recibida. No guarda cambios en el .blend.
Uso: blender -b --factory-startup --disable-autoexec sala.blend -P probar_camaras.py -- <paginas> <salida> [vista ...]
<paginas>: carpeta con p03.webp y p04.webp."""
import bpy, sys, os, math
from mathutils import Vector, Matrix

PAG, SAL, *SOLO = sys.argv[sys.argv.index("--") + 1:]
S = bpy.context.scene
D = bpy.data.objects
MESA = 0.75
os.makedirs(SAL, exist_ok=True)


def caja(o):
    p = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return Vector(map(min, zip(*p))), Vector(map(max, zip(*p)))


# Mesa despejada: se oculta lo suelto que esté en el extremo del cuaderno
for nombre in ("utiles", "rollos", "cuadernos"):
    o = D[nombre]
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.mesh.separate(type="LOOSE")
    bpy.context.view_layer.update()
    for p in list(bpy.context.selected_objects):
        a, b = caja(p)
        c = (a + b) / 2
        if -1.1 < c.x < -0.15 and 0.72 < c.z < 0.95 and a.y < -1.45:
            p.hide_render = True


def hoja(nombre, imagen, lado):
    """Media página abierta, 20 x 24 cm, con la curva del papel hacia el lomo."""
    n, vs, fs, uv = 24, [], [], []
    for i in range(n + 1):
        u = i / n
        z = 0.006 + 0.017 * math.sin(math.pi * min(1, u * 1.15 + 0.06)) ** 0.8 * (1 - 0.6 * u)
        for v in (0, 1):
            vs.append((lado * u * 0.2, (v - 0.5) * 0.24, z))
            uv.append((u if lado > 0 else 1 - u, v))
    for i in range(n):
        f = [2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1]
        fs.append(f if lado > 0 else f[::-1])
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    capa = me.uv_layers.new()
    for l in me.loops:
        capa.data[l.index].uv = uv[l.vertex_index]
    for f in me.polygons:
        f.use_smooth = True
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    t = m.node_tree
    b = next(x for x in t.nodes if x.type == "BSDF_PRINCIPLED")
    b.inputs["Roughness"].default_value = 0.85
    im = t.nodes.new("ShaderNodeTexImage")
    im.image = bpy.data.images.load(os.path.join(PAG, imagen))
    t.links.new(im.outputs[0], b.inputs["Base Color"])
    me.materials.append(m)
    o = D.new(nombre, me)
    S.collection.objects.link(o)
    o.location = (-0.52, -2.12, MESA)


hoja("prueba_izq", "p03.webp", -1)
hoja("prueba_der", "p04.webp", 1)

# Pila de vistos: dos cuadernos acostados, portada arriba
z = MESA
for nombre, giro in (("cuaderno_03", 0.06), ("cuaderno_10", -0.05)):
    o = D[nombre].copy()
    S.collection.objects.link(o)
    o.matrix_world = Matrix.Rotation(giro, 4, "Z") @ Matrix.Rotation(-math.pi / 2, 4, "X")
    bpy.context.view_layer.update()
    a, b = caja(o)
    o.matrix_world = Matrix.Translation(Vector((-0.88, -2.10, z)) - Vector(((a.x + b.x) / 2, (a.y + b.y) / 2, a.z))) @ o.matrix_world
    z += b.z - a.z

S.render.engine = "CYCLES"
pr = bpy.context.preferences.addons["cycles"].preferences
pr.compute_device_type = "OPTIX"
pr.get_devices()
for d in pr.devices:
    d.use = d.type == "OPTIX"
S.cycles.device = "GPU"
S.cycles.samples = 64
S.cycles.use_denoising = True
S.render.use_persistent_data = True
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1280, 720, 100
S.render.image_settings.file_format = "JPEG"

cam = D.new("cam_prueba", bpy.data.cameras.new("cam_prueba"))
cam.data.clip_start = 0.02
S.collection.objects.link(cam)
S.camera = cam
VISTAS = {  # posición, objetivo, lente
    "1_entrada": ((0.30, -3.88, 1.55), (0.10, -0.6, 1.20), 19),
    "2_escritorio": ((-0.50, -3.02, 1.46), (-0.50, -1.95, 0.92), 32),
    "3_lectura": ((-0.52, -2.50, 1.36), (-0.52, -2.11, 0.76), 35),
    "4_libreria": ((0.78, -1.95, 1.45), (2.09, -1.80, 1.42), 30),
    "5_pizarron": ((0.98, -1.85, 1.42), (0.98, 0.0, 1.40), 36),
}
for n, (p, q, f) in VISTAS.items():
    if SOLO and n not in SOLO:
        continue
    cam.location = p
    cam.rotation_euler = (Vector(q) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = f
    S.render.filepath = os.path.join(SAL, n + ".jpg")
    bpy.ops.render.render(write_still=True)
    print("LISTA", n, flush=True)
