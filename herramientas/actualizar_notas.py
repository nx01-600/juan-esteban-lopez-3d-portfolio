"""Reprints board papers on the baked texture without Blender. Keeps the baked light and the .glb.
Use it when the text of a paper changes but its size and position do not.
Usage: python actualizar_notas.py <folder with the previous PNGs> <sitio/public/sala> contacto cv
Needs numpy, Pillow and opencv-python."""
import os, sys
import cv2
import numpy as np
from PIL import Image

ANTES, SALA, *PAPELES = sys.argv[1:]
AQUI = os.path.dirname(os.path.abspath(__file__))
leer = lambda r: np.asarray(Image.open(r).convert("RGB"))
gris = lambda a: cv2.cvtColor(a, cv2.COLOR_RGB2GRAY)
nube = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
atlas = leer(os.path.join(SALA, "notas-3072.webp"))
sale = atlas.astype(np.float32)
H, W = atlas.shape[:2]
sift = cv2.SIFT_create(12000, contrastThreshold=.02)
# The atlas squeezes the papers: matching works better at their approximate printed proportion
ESTIRA = .62
ka, da = sift.detectAndCompute(cv2.resize(gris(atlas), None, fx=1, fy=ESTIRA, interpolation=cv2.INTER_AREA), None)
for k in PAPELES:
    viejo, nuevo = leer(os.path.join(ANTES, k + ".png")), leer(os.path.join(AQUI, "notas", k + ".png"))
    assert viejo.shape == nuevo.shape, k
    e = .6
    kv, dv = sift.detectAndCompute(cv2.resize(gris(viejo), None, fx=e, fy=e, interpolation=cv2.INTER_AREA), None)
    pares = [a for a, b in cv2.BFMatcher().knnMatch(dv, da, k=2) if a.distance < .75 * b.distance]
    o = np.float32([kv[m.queryIdx].pt for m in pares]) / e
    d = np.float32([ka[m.trainIdx].pt for m in pares]) / (1, ESTIRA)
    M, dentro = cv2.findHomography(o, d.astype(np.float32), cv2.RANSAC, 3)
    dentro = dentro.ravel() > 0
    print(k, "matches", int(dentro.sum()), "of", len(pares))
    assert dentro.sum() > 40, "poor registration"
    v = cv2.warpPerspective(nube(viejo.astype(np.float32), .5), M, (W, H), flags=cv2.INTER_AREA)
    n = cv2.warpPerspective(nube(nuevo.astype(np.float32), .5), M, (W, H), flags=cv2.INTER_AREA)
    hoja = cv2.erode(cv2.warpPerspective(np.ones(viejo.shape[:2], np.float32), M, (W, H)), np.ones((9, 9))) > .99
    cambia = cv2.dilate(((np.abs(v - n).max(-1) > 14) & hoja).astype(np.uint8), np.ones((5, 5)))
    cambia = cv2.morphologyEx(cambia, cv2.MORPH_CLOSE, np.ones((25, 25)))
    peso = np.clip(nube(cambia.astype(np.float32), 2) * 2, 0, 1)[..., None] * hoja[..., None]
    # Tone curve print -> bake per channel, learned on this same paper, plus the smooth light that is left
    for c in range(3):
        x, y = v[..., c][hoja], sale[..., c][hoja]
        cen = np.linspace(np.percentile(x, 1), np.percentile(x, 99), 14)
        i = np.digitize(x, (cen[1:] + cen[:-1]) / 2)
        cur = np.maximum.accumulate([np.median(y[i == j]) if (i == j).sum() > 50 else -1 for j in range(14)])
        pv, pn = np.interp(v[..., c], cen, cur), np.interp(n[..., c], cen, cur)
        base = nube(hoja.astype(np.float32), 40) + 1e-4
        luz = nube(np.where(hoja, sale[..., c] - pv, 0).astype(np.float32), 40) / base
        sale[..., c] = sale[..., c] * (1 - peso[..., 0]) + (pn + luz) * peso[..., 0]
im = Image.fromarray(np.clip(sale, 0, 255).round().astype(np.uint8))
for t in (3072, 2048):
    r = os.path.join(SALA, f"notas-{t}.webp")
    (im if t == 3072 else im.resize((t, t), Image.LANCZOS)).save(r, "WEBP", quality=80, method=5)
    print(r, os.path.getsize(r) // 1024, "KB")
