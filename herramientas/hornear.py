"""Turns the Blender studio into a web version: clears the desk, removes what no
camera sees, bakes light and color into atlases and exports sala.glb. Never modifies the original .blend.

Usage: blender -b --factory-startup --disable-autoexec sala.blend -P hornear.py -- <output> <scale> <samples>
  scale: 1 = final (4096 atlases), 0.25 = quick test."""
import bpy, bmesh, json, random, sys, os, math, time
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

SAL, ESC, MUE = (lambda a: (a[0], float(a[1]), int(a[2])))(sys.argv[sys.argv.index("--") + 1:])
os.makedirs(SAL, exist_ok=True)
S, D = bpy.context.scene, bpy.data.objects
T0 = time.time()
MESA = 0.75


def log(*a):
    print(f"[{time.time() - T0:5.0f}s]", *a, flush=True)


def solo(objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]


def caja(o):
    p = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return Vector(map(min, zip(*p))), Vector(map(max, zip(*p)))


def quitar_sueltos(nombre, fuera):
    """Deletes the loose parts of an object whose center meets the condition."""
    o = D[nombre]
    bm = bmesh.new()
    bm.from_mesh(o.data)
    vistos, borrar = set(), []
    for f in bm.faces:
        if f in vistos:
            continue
        isla, cola = [], [f]
        vistos.add(f)
        while cola:
            g = cola.pop()
            isla.append(g)
            for v in g.verts:
                for h in v.link_faces:
                    if h not in vistos:
                        vistos.add(h)
                        cola.append(h)
        p = [o.matrix_world @ v.co for g in isla for v in g.verts]
        c = Vector((sum(map(min, zip(*[(q[i], q[i]) for q in p]))) if False else (min(q[i] for q in p) + max(q[i] for q in p)) / 2 for i in range(3)))
        if fuera(c):
            borrar += isla
    bmesh.ops.delete(bm, geom=borrar, context="FACES")
    bm.to_mesh(o.data)
    bm.free()


def separar(o, materiales, nombre):
    """Moves the faces of certain materials into a new object."""
    idx = {i for i, s in enumerate(o.material_slots) if s.material and s.material.name in materiales}
    if not any(p.material_index in idx for p in o.data.polygons):
        return None
    n = o.copy()
    n.data = o.data.copy()
    n.name = nombre
    S.collection.objects.link(n)
    for ob, dentro in ((o, False), (n, True)):
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if (f.material_index in idx) != dentro], context="FACES")
        bm.to_mesh(ob.data)
        bm.free()
    return n


# ---------- 1. Desk and board
for n in ("utiles", "rollos", "cuadernos"):
    quitar_sueltos(n, lambda c: -1.2 < c.x < -0.12 and 0.70 < c.z < 1.0 and (c.y < -1.35 or (n == "rollos" and c.y < -0.5)))
quitar_sueltos("papeles_pizarron", lambda c: c.x < 1.02)
bpy.data.objects.remove(D["cuadernos"]) if not D["cuadernos"].data.polygons else None

# ---------- 1b. Library: filler books are background; the notebooks lead
AQUI = os.path.dirname(os.path.abspath(__file__))
TELAS = ("#26221F", "#3A322C", "#524740", "#6E6156", "#8B7D70", "#1D2022")  # no terracotta: that color belongs to the notebooks only


def lineal(h):
    f = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)


for i, h in enumerate(TELAS):
    m = bpy.data.materials[f"tela_{i}"]
    e = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED").inputs["Base Color"]
    for l in list(e.links):
        m.node_tree.links.remove(l)
    e.default_value = lineal(h)

GRUESO, PASO = 0.027, 0.0278
bpy.context.view_layer.update()
D.remove(D["cuaderno_07"])  # left the portfolio; the others keep their number
UNIVERSIDAD, UNOAUNO = [D[f"cuaderno_{i:02d}"] for i in (1, 2, 3, 4, 5, 6, 8)], [D[f"cuaderno_{i:02d}"] for i in range(9, 13)]
ventanas = []
for grupo in (UNIVERSIDAD, UNOAUNO):
    fila = sorted(grupo, key=lambda o: -sum(p.y for p in caja(o)) / 2)
    medio = sum(sum(p.y for p in caja(o)) / 2 for o in fila) / len(fila)
    for k, o in enumerate(fila):
        a, b = caja(o)
        y = medio + ((len(fila) - 1) / 2 - k) * PASO
        c = Vector((0, (a.y + b.y) / 2, 0))
        o.matrix_world = Matrix.Translation((0, y, 0)) @ Matrix.Diagonal((1, GRUESO / (b.y - a.y), 1, 1)) @ Matrix.Translation(-c) @ o.matrix_world
    bpy.context.view_layer.update()
    ancho = len(fila) * PASO / 2 + 0.055  # breathing room on the sides
    ventanas.append((medio - ancho, medio + ancho, caja(fila[0])[0].z))
quitados = 0
for o in [o for o in S.objects if o.name.startswith("libro_")]:
    a, b = caja(o)
    if a.x > 1.8 and any(a.y < y1 and b.y > y0 and abs(a.z - z) < 0.12 for y0, y1, z in ventanas):
        D.remove(o)
        quitados += 1
        continue
    tela = next((i for i, s in enumerate(o.material_slots) if s.material and s.material.name.startswith("tela_")), None)
    for s in o.material_slots:  # plain spine: with no title it reads as filler
        if s.material and s.material.name == "lomos_tela":
            s.material = o.material_slots[tela].material if tela is not None else bpy.data.materials["tela_1"]
D.remove(D["rotulos"])  # the site draws the labels with its own typeface
log("filler books removed", quitados)

im = bpy.data.images.load(os.path.join(AQUI, "acabados", "lomos_tela.jpg"))
m = bpy.data.materials["lomos_cuadernos"]
next(n for n in m.node_tree.nodes if n.type == "TEX_IMAGE").image = im
for o in UNIVERSIDAD + UNOAUNO:
    i = int(o.name[-2:]) - 1  # its column in the spine sheet
    o.data = o.data.copy()
    me, w = o.data, o.matrix_world
    k = next(j for j, s in enumerate(o.material_slots) if s.material.name == "lomos_cuadernos")
    caras = [p for p in me.polygons if p.material_index == k]
    vs = [w @ me.vertices[v].co for p in caras for v in p.vertices]
    y0, y1, z0, z1 = min(v.y for v in vs), max(v.y for v in vs), min(v.z for v in vs), max(v.z for v in vs)
    for p in caras:
        for l in p.loop_indices:
            v = w @ me.vertices[me.loops[l].vertex_index].co
            me.uv_layers[0].data[l].uv = ((i + (y1 - v.y) / (y1 - y0)) / 12, (v.z - z0) / (z1 - z0))

for i in range(12):  # cloth covers
    m = bpy.data.materials[f"tapa_{i:02d}"]
    next(n for n in m.node_tree.nodes if n.type == "TEX_IMAGE").image = bpy.data.images.load(os.path.join(AQUI, "acabados", f"tapa_{i:02d}.jpg"))

# ---------- 1c. Board papers: sheets with real volume, held by push pins
NOTAS = json.load(open(os.path.join(AQUI, "notas", "notas.json"), encoding="utf8"))
fibra = bpy.data.images.load(os.path.join(AQUI, "acabados", "papel.png"))
fibra.colorspace_settings.name = "Non-Color"
random.seed(11)


def hoja_de_papel(nombre, n):
    NX, NY = 44, 36
    fase, lado = random.uniform(0, 6), random.choice((-1, 1))
    a = math.radians(n["giro"])
    vs, uv, fs = [], [], []
    for j in range(NY + 1):
        for i in range(NX + 1):
            u, v = i / NX, j / NY  # v = 0 at the bottom
            x, z = (u - .5) * n["w"], (v - .5) * n["h"]
            esquina = abs(2 * u - 1) ** 3 * (1 - v) ** 2.2
            alza = .0012 + n["comba"] * esquina * (1 if (u - .5) * lado > 0 else .45) + .0016 * (1 - v) * (1 + math.sin(u * 5 + fase)) + .0006 * math.sin(v * 9 + u * 4 + fase)
            if n.get("doblez"):  # the letter was once folded in three
                alza += .0021 * max(0, 1 - abs(v - .345) / .035) + .0015 * max(0, 1 - abs(v - .67) / .03)
            vs.append((n["x"] + x * math.cos(a) - z * math.sin(a), -.0365 - alza, n["y"] + x * math.sin(a) + z * math.cos(a)))
            uv.append((u, v))
    for j in range(NY):
        for i in range(NX):
            k = j * (NX + 1) + i
            fs.append((k, k + 1, k + NX + 2, k + NX + 1))
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(vs, [], fs)
    capa = me.uv_layers.new(name="UVMap")
    for l in me.loops:
        capa.data[l.index].uv = uv[l.vertex_index]
    for f in me.polygons:
        f.use_smooth = True
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    t = m.node_tree
    b = next(x for x in t.nodes if x.type == "BSDF_PRINCIPLED")
    b.inputs["Roughness"].default_value = .93
    im = t.nodes.new("ShaderNodeTexImage")
    im.image = bpy.data.images.load(os.path.join(AQUI, "notas", nombre + ".png"))
    t.links.new(im.outputs[0], b.inputs["Base Color"])
    # Fiber and press relief: the lettering is slightly sunken
    c, e, tx, g = (t.nodes.new("ShaderNode" + k) for k in ("TexCoord", "Mapping", "TexImage", "Bump"))
    e.inputs["Scale"].default_value = (n["w"] / .16, n["h"] / .16, 1)
    tx.image = fibra
    g.inputs["Strength"].default_value, g.inputs["Distance"].default_value = .55, .0011
    t.links.new(c.outputs["UV"], e.inputs[0]); t.links.new(e.outputs[0], tx.inputs[0]); t.links.new(tx.outputs[0], g.inputs["Height"])
    p = t.nodes.new("ShaderNodeBump")
    p.inputs["Strength"].default_value, p.inputs["Distance"].default_value = .5, .0007
    t.links.new(im.outputs[0], p.inputs["Height"]); t.links.new(g.outputs[0], p.inputs["Normal"]); t.links.new(p.outputs[0], b.inputs["Normal"])
    me.materials.append(m)
    o = D.new("nota_" + nombre, me)
    S.collection.objects.link(o)
    return o


def chinche(n, u, v=None):
    a = math.radians(n["giro"])
    x, z = (u - .5) * n["w"], n["h"] / 2 - .015 if v is None else (v - .5) * n["h"]
    c = Vector((n["x"] + x * math.cos(a) - z * math.sin(a), -.0405, n["y"] + x * math.sin(a) + z * math.cos(a)))
    piezas = []
    for r1, r2, h, y in ((.0068, .0062, .0022, 0), (.0040, .0046, .0060, -.0040), (.0074, .0066, .0024, -.0080)):
        bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=r1, radius2=r2, depth=h, location=c + Vector((0, y, 0)), rotation=(math.pi / 2, 0, 0))
        piezas.append(bpy.context.object)
    solo(piezas)
    bpy.ops.object.join()
    o = bpy.context.object
    for f in o.data.polygons:
        f.use_smooth = len(f.vertices) == 4
    o.data.materials.append(bpy.data.materials["terracota" if u == .5 else "metal_negro"])
    o.name = "nota_chinche"


PAPELES = {k: v for k, v in NOTAS.items() if k != "_"}
for k, n in PAPELES.items():
    hoja_de_papel(k, n)
    if k != "cv":
        chinche(n, .5)
    else:
        chinche(n, 113 / 960, .5)  # in the eyelet of the tag

# ---------- 2. Materials that do not bake well as they are
for m in bpy.data.materials:
    if not m.node_tree:
        continue
    t = m.node_tree
    for b in [x for x in t.nodes if x.type == "BSDF_PRINCIPLED"]:
        e = b.inputs["Metallic"]
        for l in list(e.links):
            t.links.remove(l)
        if m.name not in {"cromo", "acero", "acero_cepillado"}:
            if e.default_value > 0 or m.name.startswith(("ph_desk", "gundam")):
                e.default_value = 0
                b.inputs["Roughness"].default_value = max(0.45, b.inputs["Roughness"].default_value)
        if m.name != "vidrio_mesa":
            b.inputs["Transmission Weight"].default_value = 0

# ---------- 3. Groups
bpy.context.view_layer.update()
mallas = [o for o in S.objects if o.type == "MESH"]
for o in mallas:
    if o.data.users > 1:
        o.data = o.data.copy()
    o.data.transform(o.matrix_world)
    o.matrix_world = Matrix()
    if not o.data.uv_layers:
        o.data.uv_layers.new(name="UVMap")
    while len(o.data.uv_layers) > 1:
        o.data.uv_layers.remove(o.data.uv_layers[-1])
    o.data.uv_layers[0].name = "UVMap"

cuadernos = [o for o in mallas if o.name.startswith("cuaderno_")]
vidrio = separar(D["escritorio"], {"vidrio_mesa", "canto_vidrio"}, "vidrio")
METAL = {"cromo", "acero", "acero_cepillado"}
metales = [m for m in (separar(o, METAL, "metal_" + o.name) for o in list(mallas) if o not in cuadernos and o.name != "exterior") if m]
hojas = separar(D["ph_planta"], {"ph_potted_plant_01_leaves"}, "hojas")

SALA = {"piso", "cielo_raso", "muro_fondo", "muro_derecho", "muro_entrada", "muro_ventanal", "puerta", "tapete", "ventanal", "persiana",
        "mueble_bajo", "planera", "repisa_alta", "panel_repisas", "libreria", "repisa_1", "repisa_2", "repisa_3", "riel", "escritorio",
        "luz_libreria", "luz_repisa", "cuadros"}
PESO = {"cielo_raso": 0.35, "muro_entrada": 0.4, "muro_ventanal": 0.7, "piso": 0.8, "libreria": 1.8, "repisa_1": 1.6, "repisa_2": 1.8, "repisa_3": 1.8,
        "mueble_bajo": 1.4, "escritorio": 1.3, "papeles_pizarron": 4.5, "pizarron": 1.5, "computador": 2, "tapete": 1.1,
        "maqueta_casa_blanco": 1.6, "maqueta_casa_madera": 1.6, "ph_lampara": 1.6}
grupos = {"sala": [], "libros": [], "objetos": [], "gundam": [], "notas": [], "exterior": [D["exterior"]], "hojas": [hojas]}
aparte = set(cuadernos) | set(metales) | {vidrio, hojas, D["exterior"]}
for o in [o for o in S.objects if o.type == "MESH" and o not in aparte and len(o.data.polygons)]:
    g = "notas" if o.name.startswith("nota_") else "gundam" if "gundam" in o.name else "libros" if o.name.startswith("libro_") else "sala" if o.name in SALA else "objetos"
    grupos[g].append(o)

if (b := D.get("gundam_bael")):
    solo([b])
    d = b.modifiers.new("d", "DECIMATE")
    d.ratio = 0.4
    bpy.ops.object.modifier_apply(modifier="d")

# ---------- 4. Remove what is never visible from the guided tour
EST = [(0.30, -3.88, 1.55), (-0.50, -3.02, 1.46), (-0.52, -2.50, 1.36), (0.78, -1.95, 1.45), (0.98, -1.85, 1.42)]
ojos = [Vector(p) for p in EST]
ojos += [Vector(p) + Vector(d) for p in EST for d in ((.13, 0, .05), (-.13, 0, -.05), (0, .12, .08), (0, -.1, -.08))]
ojos += [(Vector(EST[a]) + Vector(EST[b])) / 2 + Vector((0, 0, .08)) for a, b in ((0, 1), (0, 3), (0, 4), (1, 2), (1, 3), (1, 4), (2, 3), (3, 4))]
espejos = [Vector((p[0], p[1], 2 * MESA - p[2])) for p in EST[:3]]
todos = [o for g in grupos.values() for o in g] + metales
vs, fs = [], []
for o in todos:
    if o in (hojas, D["exterior"]) or o.name == "persiana":
        continue
    k = len(vs)
    vs += [v.co.copy() for v in o.data.vertices]
    fs += [[k + i for i in p.vertices] for p in o.data.polygons]
bvh = BVHTree.FromPolygons(vs, fs)


def libre(a, b):
    d = b - a
    L = d.length
    return bvh.ray_cast(a, d / L, L - 0.0015)[0] is None


def visible(p, me):
    c, n = p.center, p.normal
    if p.area > 0.05 and len(p.vertices) == 4:  # large face: sample a grid, so nothing peeking from a corner is deleted
        q = [me.vertices[i].co for i in p.vertices]
        r = [.03, .22, .41, .59, .78, .97]
        pts = [q[0].lerp(q[1], u).lerp(q[3].lerp(q[2], u), v) + n * 0.0004 for u in r for v in r]
    else:
        pts = [c + n * 0.0004] + [c.lerp(me.vertices[i].co, 0.85) + n * 0.0004 for i in p.vertices]
    for e in ojos:
        if (e - c).dot(n) > 0 and any(libre(e, q) for q in pts):
            return True
    if c.z > MESA:
        for m in espejos:
            if (m - c).dot(n) > 0:
                q = m.lerp(pts[0], (MESA + .001 - m.z) / (pts[0].z - m.z))
                if -1.02 < q.x < -0.22 and -2.38 < q.y < -0.58 and libre(q, pts[0]):
                    return True
    return False


antes = desp = 0
for o in todos:
    if o in (hojas, D["exterior"]) or o.name in {"persiana", "ventanal", "planta"} or (o.name.startswith("nota_") and "chinche" not in o.name):  # single-sided leaves and sheets
        continue
    me = o.data
    if o.name in {"piso", "cielo_raso"} or o.name.startswith("muro_"):  # from the shell, only outward-facing faces are removed
        fuera = [p.index for p in me.polygons if not any((e - p.center).dot(p.normal) > 0 for e in ojos + espejos)]
    else:
        fuera = [p.index for p in me.polygons if not visible(p, me)]
    antes += len(me.polygons)
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in fuera], context="FACES")
    bm.to_mesh(me)
    bm.free()
    desp += len(me.polygons)
log("faces", antes, "->", desp)

# ---------- 5. Cycles
S.render.engine = "CYCLES"
pr = bpy.context.preferences.addons["cycles"].preferences
pr.compute_device_type = "OPTIX"
pr.get_devices()
for d in pr.devices:
    d.use = d.type == "OPTIX"
C = S.cycles
C.device, C.samples, C.use_denoising, C.sample_clamp_indirect, C.max_bounces = "GPU", MUE, False, 4, 6
S.render.image_settings.file_format = "PNG"
vidrio.hide_render = True
# SOLO="nada" exports the model without baking
TAM = {"sala": 4096, "libros": 4096, "objetos": 4096, "notas": 4096, "gundam": 2048, "exterior": 1024, "hojas": 1024}
listos = []
for g, objs in grupos.items():
    objs = [o for o in objs if o and len(o.data.polygons)]
    if not objs:
        continue
    for o in objs:
        a = o.data.attributes.new("peso", "FLOAT", "FACE")
        a.data.foreach_set("value", [PESO.get(o.name, 1.0)] * len(o.data.polygons))
    solo(objs)
    if len(objs) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    o.name = o.data.name = "h_" + g
    me = o.data
    me.uv_layers["UVMap"].active_render = True
    u = me.uv_layers.new(name="bake")
    me.uv_layers.active = u
    px = max(256, int(TAM[g] * ESC))
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0, area_weight=0, scale_to_bounds=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    # Same pixel density per meter, multiplied by the weight of each piece
    peso = me.attributes["peso"].data
    uv = me.uv_layers["bake"].data
    for p in me.polygons:
        w = peso[p.index].value
        if w != 1:
            for i in p.loop_indices:
                uv[i].uv *= w
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method="FRACTION", margin=2.5 / px, shape_method="AABB")
    bpy.ops.object.mode_set(mode="OBJECT")
    listos.append((g, o, px))
    log("uv", g, len(me.polygons), "faces")

SOLO = os.environ.get("SOLO", "").split()  # re-bake only some atlases; the UVs come out identical on every run
for g, o, px in listos:
    if SOLO and g not in SOLO:
        continue
    im = bpy.data.images.new("im_" + g, px, px, float_buffer=True)
    cambios = []
    for s in o.material_slots:
        if not s.material:
            continue
        t = s.material.node_tree
        for n in t.nodes:
            n.select = False
        n = t.nodes.new("ShaderNodeTexImage")
        n.image = im
        n.select = True
        t.nodes.active = n
        if g == "hojas":  # the site cuts out the leaf with its own mask
            b = next(x for x in t.nodes if x.type == "BSDF_PRINCIPLED")
            sal = next(x for x in t.nodes if x.type == "OUTPUT_MATERIAL" and x.is_active_output)
            t.links.new(b.outputs[0], sal.inputs[0])
    solo([o])
    bpy.ops.object.bake(type="COMBINED", pass_filter={"EMIT", "DIRECT", "INDIRECT", "COLOR", "DIFFUSE", "TRANSMISSION"}, use_clear=True, margin=6, margin_type="EXTEND")
    im.save_render(os.path.join(SAL, g + ".png"), scene=S)
    log("baked", g, px)

# ---------- 6. Reflections and loading poster
cam = D.new("cam_web", bpy.data.cameras.new("cam_web"))
S.collection.objects.link(cam)
S.camera = cam
S.render.resolution_percentage = 100
C.use_denoising = True
C.samples = max(32, MUE // 2)
for o in cuadernos:
    o.hide_render = False
vidrio.hide_render = False
cam.location = EST[0]
cam.rotation_euler = (Vector((0.10, -0.6, 1.20)) - Vector(EST[0])).to_track_quat("-Z", "Y").to_euler()
cam.data.lens = 19
S.render.resolution_x, S.render.resolution_y = 1600, 900
S.render.filepath = os.path.join(SAL, "afiche.png")
bpy.ops.render.render(write_still=True)
vidrio.hide_render = True
cam.data.type = "PANO"
for sitio in (cam.data, getattr(cam.data, "cycles", None)):
    if sitio and hasattr(sitio, "panorama_type"):
        sitio.panorama_type = "EQUIRECTANGULAR"
        break
cam.location, cam.rotation_euler = (-0.1, -1.9, 1.2), (math.pi / 2, 0, 0)
S.render.resolution_x, S.render.resolution_y = 1024, 512
S.render.image_settings.file_format = "HDR"
S.render.filepath = os.path.join(SAL, "entorno.hdr")
bpy.ops.render.render(write_still=True)
log("poster and environment")

# ---------- 7. Export
for m in bpy.data.images:
    if m.name.startswith("potted_plant_01_leaves_alpha"):
        S.render.image_settings.file_format = "PNG"
        m.filepath_raw = os.path.join(SAL, "hojas_alfa.png")
        m.file_format = "PNG"
        m.save()
liso = bpy.data.materials.new("horneado")
for g, o, _ in listos:
    if g == "hojas":  # keeps its original UVs for the mask, in the second channel
        me = o.data
        n = me.uv_layers.new(name="mascara")
        for a, b in zip(n.data, me.uv_layers["UVMap"].data):
            a.uv = b.uv
    o.data.uv_layers.remove(o.data.uv_layers["UVMap"])
    o.data.attributes.remove(o.data.attributes["peso"])
    for a in [a.name for a in o.data.color_attributes]:
        o.data.color_attributes.remove(o.data.color_attributes[a])
    o.data.materials.clear()
    o.data.materials.append(liso)
if len(metales) > 1:
    solo(metales)
    bpy.ops.object.join()
    metales = [bpy.context.object]
metales[0].name = "metal"
for o in cuadernos:  # pivot at the center, so they can rotate in the air
    a, b = caja(o)
    c = (a + b) / 2
    o.data.transform(Matrix.Translation(-c))
    o.location = c
    o.hide_render = False
final = [o for _, o, _ in listos] + metales + cuadernos + [vidrio]
vidrio.hide_render = False
bpy.context.view_layer.update()
solo(final)
bpy.ops.export_scene.gltf(filepath=os.path.join(SAL, "sala.glb"), use_selection=True, export_image_format="WEBP", export_image_quality=68,
                          export_animations=False, export_lights=False, export_cameras=False, export_draco_mesh_compression_enable=True,
                          export_draco_mesh_compression_level=6, export_draco_position_quantization=14, export_draco_texcoord_quantization=14)
tri = sum(len(p.vertices) - 2 for o in final for p in o.data.polygons)
log("DONE triangles", tri, "glb KB", os.path.getsize(os.path.join(SAL, "sala.glb")) // 1024)
