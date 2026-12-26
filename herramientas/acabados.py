"""Finish textures: paper fiber, book cloth, and the spines and covers with cloth applied.
Usage: python acabados.py   (writes to herramientas/acabados and sitio/public/estante)"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

A = os.path.dirname(os.path.abspath(__file__))
SAL, WEB, CUA = os.path.join(A, "acabados"), os.path.join(A, "..", "sitio", "public", "estante"), os.path.join(A, "..", "sitio", "public", "cuadernos")
os.makedirs(WEB, exist_ok=True)
R = np.random.default_rng(7)
ORDEN = ["museo", "mirador", "eje-san-mateo", "vivienda-colectiva", "restaurante", "la-pradera", None, "uva",
         "vivienda-un-nivel", "vivienda-medianera", "casa-bogota", "edificio-residencial"]


def nube(n, radio):
    """Smooth noise that tiles seamlessly."""
    f = np.fft.fft2(R.standard_normal((n, n)))
    k = np.hypot(*np.meshgrid(np.fft.fftfreq(n), np.fft.fftfreq(n)))
    g = np.fft.ifft2(f * np.exp(-(k * radio * 2.2) ** 2)).real
    return (g - g.mean()) / g.std()


def papel(n=2048):
    """Cotton pulp: density clouds, fine grain and loose fibers."""
    fibras = Image.new("L", (n, n), 128)
    d = ImageDraw.Draw(fibras)
    for _ in range(5200):
        x, y, a, l, c = R.uniform(0, n), R.uniform(0, n), R.uniform(0, 6.28), R.uniform(12, 60), R.uniform(-.05, .05)
        p = []
        for i in range(7):
            p.append((x, y))
            x, y, a = x + np.cos(a) * l / 6, y + np.sin(a) * l / 6, a + c * 6
        d.line(p, fill=int(128 + R.choice([-1, 1]) * R.uniform(14, 52)), width=1)
    fibras = (np.asarray(fibras.filter(ImageFilter.GaussianBlur(.7)), float) - 128) / 40
    g = .5 * nube(n, 60) + .55 * nube(n, 9) + .75 * nube(n, 1.6) + 1.0 * fibras
    return np.clip(.5 + g * .085, 0, 1)


def tela(alto, ancho, hilo=5.0):
    """Plain weave: alternating warp and weft, with threads of uneven thickness."""
    y, x = np.mgrid[0:alto, 0:ancho].astype(float)
    x += 1.1 * np.sin(y / 61) + .7 * np.sin(y / 23 + 1)
    y += 1.1 * np.sin(x / 57)
    u, v = x / hilo, y / hilo
    par = (np.floor(u) + np.floor(v)) % 2
    lomo = lambda t: np.sin(np.pi * (t % 1)) ** .7
    t = np.where(par == 0, lomo(v) * (.72 + .28 * lomo(u)), lomo(u) * (.72 + .28 * lomo(v)))
    hx, hy = R.normal(0, .06, ancho + 9), R.normal(0, .06, alto + 9)
    return t + np.where(par == 0, hy[np.clip(np.floor(v).astype(int), 0, alto)], hx[np.clip(np.floor(u).astype(int), 0, ancho)])


def con_tela(im, hilo, fuerza):
    a = np.asarray(im.convert("RGB"), float) / 255
    t = tela(a.shape[0], a.shape[1], hilo)
    t = (t - t.mean()) / t.std()
    manchas = np.asarray(Image.fromarray(((nube(512, 40) * 20) + 128).clip(0, 255).astype(np.uint8)).resize((a.shape[1], a.shape[0])), float) / 128 - 1
    # Light ink sits on top of the cloth, so it keeps less weave
    claro = np.clip((a.min(-1) - .55) / .3, 0, 1)
    f = 1 + (t * fuerza + manchas * .16) * (1 - .6 * claro)
    return np.clip(a * f[..., None], 0, 1)


def bordes(a, lomo):
    """Worn edges and volume: the spine is rounded, the cover has a sunken hinge."""
    h, w, _ = a.shape
    x, y = np.linspace(0, 1, w)[None, :], np.linspace(0, 1, h)[:, None]
    if lomo:
        a = a * (.52 + .56 * np.sin(np.pi * np.clip(x, .02, .98)) ** .55)[..., None]
    else:
        bis = np.exp(-((x - .082) / .009) ** 2) * .5 - np.exp(-((x - .1) / .007) ** 2) * .14
        a = a * (1 - bis)[..., None]
    px = np.minimum(np.minimum(x * w, (1 - x) * w), np.minimum(y * h, (1 - y) * h))
    gasto = np.exp(-px / (w * (.02 if lomo else .0045))) * (.55 + .45 * np.asarray(Image.fromarray(((nube(256, 5) * 40) + 128).clip(0, 255).astype(np.uint8)).resize((w, h)), float) / 128)
    return np.clip(a + (np.array([.86, .62, .5]) - a) * (gasto * .32)[..., None], 0, 1)


png = lambda a: Image.fromarray((a * 255).round().astype(np.uint8))
if __name__ == "__main__":
    p = papel()
    png(p).save(os.path.join(SAL, "papel.png"))
    lomos = Image.open(os.path.join(A, "lomos", "lomos.png")).convert("RGB")
    w = lomos.width // 12
    salida = Image.new("RGB", lomos.size)
    for i, s in enumerate(ORDEN):
        if not s:  # cuaderno_07 left the portfolio; its column stays empty
            continue
        l = png(bordes(con_tela(lomos.crop((i * w, 0, (i + 1) * w, lomos.height)), 4.2, .07), True))
        salida.paste(l, (i * w, 0))
        l.resize((162, 1440), Image.LANCZOS).save(os.path.join(WEB, f"{s}-lomo.webp"), quality=84, method=6)
        t = Image.open(os.path.join(CUA, s, "tapa.webp")).convert("RGB")
        t = png(bordes(con_tela(t, 6.6, .055), False))
        t.resize((700, 840), Image.LANCZOS).save(os.path.join(SAL, f"tapa_{i:02d}.jpg"), quality=90)
        t.resize((800, 960), Image.LANCZOS).save(os.path.join(WEB, f"{s}-tapa.webp"), quality=80, method=6)
    salida.resize((1944, 1440), Image.LANCZOS).save(os.path.join(SAL, "lomos_tela.jpg"), quality=93)
    m = Image.open(os.path.join(SAL, "madera_color.jpg")).convert("RGB")
    m = Image.fromarray((np.asarray(m.rotate(90, expand=True).crop((0, 0, 2048, 240)), float) * [.62, .55, .5]).clip(0, 255).astype(np.uint8))
    m.save(os.path.join(WEB, "madera.webp"), quality=78, method=6)
    print({f: os.path.getsize(os.path.join(WEB, f)) // 1024 for f in sorted(os.listdir(WEB))})
