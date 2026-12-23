"""Pasa lo horneado a lo que carga la web: WebP en dos tamaños, máscara de hojas, reflejos y afiche.
Uso: python preparar_texturas.py <horno> <sitio/public/sala>"""
import os, shutil, sys
import numpy as np
from PIL import Image

HORNO, SAL = sys.argv[1:3]
os.makedirs(SAL, exist_ok=True)
Image.MAX_IMAGE_PIXELS = None


def webp(im, nombre, q):
    ruta = os.path.join(SAL, nombre)
    im.save(ruta, "WEBP", quality=q, method=5)
    print(nombre, im.size, os.path.getsize(ruta) // 1024, "KB")


for g, tamanos in {"sala": (4096, 2048), "libros": (4096, 2048), "objetos": (4096, 2048), "notas": (3072, 2048), "gundam": (2048, 1024), "exterior": (1024,), "hojas": (1024,)}.items():
    im = Image.open(os.path.join(HORNO, g + ".png")).convert("RGB")
    for t in tamanos:
        webp(im if im.width == t else im.resize((t, t), Image.LANCZOS), f"{g}-{t}.webp", 74 if g == "notas" else 84)
webp(Image.open(os.path.join(HORNO, "hojas_alfa.png")).convert("RGB").resize((1024, 1024), Image.LANCZOS), "hojas-alfa.webp", 80)
webp(Image.open(os.path.join(HORNO, "afiche.png")).convert("RGB"), "afiche.webp", 80)
shutil.copy(os.path.join(HORNO, "sala.glb"), SAL)


def leer_hdr(ruta):
    """Radiance RGBE con compresión por líneas, como lo escribe Blender."""
    b = open(ruta, "rb").read()
    fin = b.index(b"\n\n") + 2
    eol = b.index(b"\n", fin)
    _, h, _, w = b[fin:eol].split()
    h, w, p = int(h), int(w), eol + 1
    out = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        assert b[p] == 2 and b[p + 1] == 2, "se esperaba RLE nuevo"
        p += 4
        for c in range(4):
            x = 0
            while x < w:
                n = b[p]
                p += 1
                if n > 128:
                    out[y, x:x + n - 128, c] = b[p]
                    p += 1
                    x += n - 128
                else:
                    out[y, x:x + n, c] = np.frombuffer(b, np.uint8, n, p)
                    p += n
                    x += n
    e = np.where(out[..., 3] > 0, np.ldexp(1.0, out[..., 3].astype(int) - 136), 0)
    return out[..., :3] * e[..., None]


f = leer_hdr(os.path.join(HORNO, "entorno.hdr"))
f = f.reshape(f.shape[0] // 4, 4, f.shape[1] // 4, 4, 3).mean((1, 3))
m, ex = np.frexp(np.maximum(f.max(-1), 1e-12))
px = np.dstack([np.clip(f * (m / np.maximum(f.max(-1), 1e-12))[..., None] * 256, 0, 255), ex + 128]).astype(np.uint8)
with open(os.path.join(SAL, "entorno.hdr"), "wb") as s:
    s.write(f"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y {px.shape[0]} +X {px.shape[1]}\n".encode() + px.tobytes())
print("entorno.hdr", px.shape, "max", round(float(f.max()), 1))
