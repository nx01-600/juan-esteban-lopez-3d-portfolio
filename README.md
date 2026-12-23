# Portafolio de Juan Esteban López: la sala 3D

Un estudio de arquitectura en 3D con un cuaderno por proyecto. La página plana queda como respaldo en `/plana/`.

## Verlo

```bash
cd sitio
npm ci --ignore-scripts
npm run dev      # desarrollo
npm run build && npm run preview
npm test         # matemática de la hoja y del libro
```

Requiere Node 22.12 o superior.

## Cambiar el contenido

| Qué | Dónde |
|---|---|
| Nombre, presentación, contacto, CV | `sitio/src/data/persona.ts` (el CV se activa al poner la ruta del PDF en `cv`) |
| Páginas de un cuaderno en 3D | `sitio/public/cuadernos/<slug>/`: `p01.webp`..., `tapa.webp`, `contratapa.webp` (1600 x 1920) y `zonas.json` |
| Textos y páginas de la versión plana | `sitio/src/data/<slug>.ts` |
| Foto de Juan Esteban en la versión sin 3D | `foto` en `persona.ts` (vertical 4:5, archivo en `sitio/public/`) |
| Papeles del pizarrón 3D: posición, giro y comba | `herramientas/notas/notas.json`; diseño en `herramientas/notas/capturar.mjs`. Ver "Cambiar los papeles" |
| Placas de la librería | `crearRotulos` en `sitio/src/scripts/sala/notas.ts` |
| Libros de la versión sin 3D | `sitio/src/pages/plana.astro` y `sitio/src/scripts/estante.ts`; imágenes en `sitio/public/estante/`, generadas por `herramientas/acabados.py` |
| Lomos de los 12 cuadernos en 3D | `herramientas/lomos/lomos.html`; se captura como `lomos.png` a 2592 x 1920, se corre `acabados.py` y se vuelve a hornear |
| Colores, letra y botones de la interfaz | variables y clases al inicio de `sitio/src/styles/global.css` |
| Palabras que aparecen en los bordes | `BORDES` en `principal.ts` y `.borde` en `index.astro` |
| Encuadres de cámara | `sitio/src/scripts/sala/camara.ts` |

El número de páginas de `src/data/<slug>.ts` y el de `public/cuadernos/<slug>/` deben coincidir. El orden de `cuadernitos.ts` es el de `cuaderno_01` a `cuaderno_12` en el modelo.

## Diseño

- Una sola letra para la interfaz: El Messiri (OFL). El contenido de los cuadernos conserva Archivo e IBM Plex Mono.
- Penumbra (`--noche`), blanco y un solo color (`--arcilla`). El terracota de la librería es exclusivo de los 12 cuadernos: los libros de relleno son de tela lisa, sin título.
- La interfaz deja libre el centro: título abajo a la izquierda, acción abajo a la derecha, destinos en los bordes.

## Cambiar los papeles del pizarrón

Los textos salen de `persona.ts`, pero están impresos en la textura horneada: si cambian la presentación, el contacto, el CV o la foto, hay que repetir estos pasos para que la sala los muestre. La versión sin 3D se actualiza sola.

```bash
node herramientas/notas/capturar.mjs <ruta de playwright-core>   # imprime los papeles y las zonas de los enlaces
SOLO="notas" blender -b --factory-startup --disable-autoexec sala.blend -P herramientas/hornear.py -- horno 1 320
python herramientas/preparar_texturas.py horno sitio/public/sala
```

El recuadro de la foto en el pizarrón es un marcador dibujado en `capturar.mjs` (`.copia`): ahí va la imagen cuando exista.

## Volver a hornear la sala

Hace falta cuando cambia el modelo de Blender. Tarda unos 10 minutos en una RTX 5070 Ti portátil y no modifica el `.blend`.

```bash
blender -b --factory-startup --disable-autoexec sala.blend -P herramientas/hornear.py -- horno 1 384
python herramientas/preparar_texturas.py horno sitio/public/sala
```

Prueba rápida: `-- horno_prueba 0.25 16`. Para repetir solo algunos atlas: variable `SOLO="objetos gundam"`. Con `SOLO="nada"` solo se exporta el modelo.

`hornear.py` despeja la mesa y la mitad izquierda del pizarrón, y borra las caras que ninguna toma ve. Si cambian las cámaras de `camara.ts`, hay que actualizar `EST` en ese script; si no, pueden verse huecos.

## Licencias

Figuras Gundam: CC BY-NC 4.0 (sin uso comercial), con crédito en el botón Créditos. Personajes de Bandai / Sunrise. Para quitarlas: borrar `gundam` de `GRUPOS` en `principal.ts`, su zona de clic y su crédito en `index.astro`.
Materiales, planta y lámpara de brazo: Poly Haven, CC0.
