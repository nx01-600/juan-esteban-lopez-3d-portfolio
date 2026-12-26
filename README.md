# Juan Esteban López: a 3D architecture portfolio

An architect's studio you can walk through in the browser. Every project is a notebook: pick it from the library, it flies to the desk, and you turn its pages by dragging the paper.

**Live site:** https://juan-esteban-lopez-portafolio.vercel.app (in Spanish)

![The desk, with a closed notebook on the glass top](docs/desk.jpg)

| | |
|---|---|
| ![An open notebook showing form studies](docs/notebook.jpg) | ![The library, previewing the hovered project](docs/library.jpg) |
| ![The board with printed papers](docs/board.jpg) | ![The non-3D version, with a shelf of cloth-bound books](docs/flat.jpg) |

## How it works

- **Baked light.** The room is modeled in Blender. Cycles bakes light and color into texture atlases, so the browser shows path-traced lighting at the cost of a plain texture.
- **Paper that bends.** Each sheet is a curved surface that keeps its length as it turns, lags near the spine and twists from the corner you drag. The math has no Three.js dependency and is covered by tests. The non-3D reader bends its pages too: real HTML cut into strips along slanted folds, moved only with CSS transforms.
- **Draws only when needed.** Nothing renders while nothing moves.
- **Trimmed for the web.** Faces that no camera can see are removed. First load is about 6 MB on desktop and 3.5 MB on phones.
- **Made for touch too.** One finger moves the view, two fingers zoom where you pinch, and a tap on a spine previews the project before opening it.
- **A full version without 3D** at `/plana/`. It is also the automatic fallback when WebGL is missing. Reduced motion is respected in both.

Built with Astro, Three.js, TypeScript, Blender and Python.

## Run it

Requires Node 22.12 or later.

```bash
cd sitio
npm ci --ignore-scripts
npm run dev                        # development
npm run build && npm run preview   # production build
npm test                           # sheet and book math
```

Every push to `main` deploys the site.

## Edit the content

Site content and code identifiers are in Spanish; comments and docs are in English.

| What | Where |
|---|---|
| Name, introduction, contact, skills | `sitio/src/data/persona.ts` |
| Portrait | Put a 4:5 image in `sitio/public/` and set its path in `foto`, in `persona.ts` |
| Résumé | Put the PDF in `sitio/public/` and set its path in `cv`, in `persona.ts` |
| Text and pages of a project, non-3D version | `sitio/src/data/<slug>.ts` |
| Pages of a 3D notebook | `sitio/public/cuadernos/<slug>/`: `p01.webp`..., `tapa.webp`, `contratapa.webp` (1600 x 1920) and `zonas.json` (zoomable areas) |
| Library plaques | `crearRotulos` in `sitio/src/scripts/sala/notas.ts` |
| Colors, type and buttons | Top of `sitio/src/styles/global.css` |
| Camera shots | `sitio/src/scripts/sala/camara.ts` |

The page count in `src/data/<slug>.ts` must match `public/cuadernos/<slug>/`. The order in `cuadernitos.ts` matches `cuaderno_01` to `cuaderno_12` in the Blender model, without `cuaderno_07`, which left the portfolio (see `MODELO` in `principal.ts`).

### Update the papers on the 3D board

The board papers are **printed into the baked texture**. After changing the introduction, contact details, résumé or portrait, the non-3D version updates by itself, but the board needs these steps:

```bash
node herramientas/notas/capturar.mjs <path to playwright-core>
SOLO="notas" blender -b --factory-startup --disable-autoexec sala.blend -P herramientas/hornear.py -- horno 1 320
python herramientas/preparar_texturas.py horno sitio/public/sala
```

If only the text of a paper changes, Blender is not needed. Copy the current `herramientas/notas/*.png` to a folder, run `capturar.mjs`, then:

```bash
python herramientas/actualizar_notas.py <folder with the previous PNGs> sitio/public/sala contacto cv
```

Position, rotation and curl of each paper live in `herramientas/notas/notas.json`. The portrait slot is a placeholder drawn in `capturar.mjs` (`.copia`).

## Re-bake the room

Needed when the Blender model changes. The `.blend` file is not in this repository. It takes about 10 minutes on a laptop RTX 5070 Ti and never modifies the source file.

```bash
blender -b --factory-startup --disable-autoexec sala.blend -P herramientas/hornear.py -- horno 1 384
python herramientas/preparar_texturas.py horno sitio/public/sala
```

- Quick test: `-- horno_prueba 0.25 16`.
- Only some atlases: `SOLO="objetos gundam"`. `SOLO="nada"` exports the model without baking.
- Notebook spines: edit `herramientas/lomos/lomos.html`, capture it as `lomos.png` at 2592 x 1920, run `acabados.py` and bake again.
- `hornear.py` deletes the faces no shot can see. If the cameras in `camara.ts` change, update `EST` in that script, or gaps may show.

## Credits and rights

- Architecture projects, drawings, photos and room model: **Juan Esteban López**. All rights reserved.
- Design and web development: [Nicolás Carreño Tascón](https://github.com/nx01-600).
- Figures: "ASW-G-01 Gundam Bael" by 兰草茶 (@mostima0521) and "ASW-G-08 Gundam Barbatos 4th form" by みそ太郎 (@nama_140), on Sketchfab, [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), simplified for the web. Characters by Bandai / Sunrise. Non-commercial use only. To remove them, delete `gundam` from `GRUPOS` in `principal.ts`, plus their click area and their credit in `index.astro`.
- Plant, arm lamp and materials: Poly Haven, CC0. Typefaces: El Messiri, Archivo and IBM Plex Mono, OFL.
