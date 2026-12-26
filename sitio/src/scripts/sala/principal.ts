import { abrir } from '../enlace';
import { ampliar, visor } from '../visor';
import {
  AgXToneMapping, Box3, CanvasTexture, Color, DoubleSide, Euler, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PlaneGeometry,
  PMREMGenerator, PointLight, Quaternion, Raycaster, Scene, SpotLight, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer, EquirectangularReflectionMapping,
  type Object3D, type Texture,
} from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { alAnimar, animar, frena, paso as pasoAnimaciones, quieto, suave } from './animar';
import { Camara, LUGAR, type Estacion } from './camara';
import { Libro } from './libro3d';
import { crearCuadro, crearNotas, crearRotulos, enlaceEn } from './notas';
import { plegar } from './panel';
import { Paginas } from './texturas';
import type { DatosCuaderno, Zona } from './tipos';
import { crearVidrio } from './vidrio';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const limitar = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const cuadernos: DatosCuaderno[] = JSON.parse($('#cuadernos-datos').textContent!);
const raiz = document.documentElement;
const lienzo = $<HTMLCanvasElement>('#sala');

function sinSala(motivo: unknown): never {
  console.warn('No 3D room:', motivo);
  location.replace('/plana/');
  throw motivo;
}

let render: WebGLRenderer;
try {
  render = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
} catch (e) { sinSala(e); }

const tactil = matchMedia('(pointer: coarse)').matches;
const liviano = tactil || Math.min(screen.width, screen.height) < 700;
render.setPixelRatio(Math.min(devicePixelRatio, liviano ? 1.75 : 2));
render.toneMapping = AgXToneMapping;
render.toneMappingExposure = 1.35;
render.shadowMap.enabled = true;
render.shadowMap.type = PCFShadowMap;
render.shadowMap.autoUpdate = false;

const escena = new Scene();
escena.background = new Color('#0d0b0a');
const cam = new Camara();
const paginas = new Paginas(render, liviano ? 1024 : 1600);

// ---------- Draw only when something changes
let sucio = true;
let agarre: Agarre | null = null;
let ultimoRaton: { x: number; y: number } | null = null;
let antes = 0;
let vivo = false;
const pedir = () => { sucio = true; if (!vivo) { vivo = true; antes = performance.now(); requestAnimationFrame(cuadro); } };
alAnimar(pedir);
function cuadro(ahora: number) {
  const dt = Math.min(0.05, (ahora - antes) / 1000);
  antes = ahora;
  const animando = pasoAnimaciones(dt);
  const mueve = cam.paso(dt);
  if (sucio || animando || mueve) {
    sucio = false;
    if (ultimoRaton && !agarre) mirarBajo(ultimoRaton.x, ultimoRaton.y); // the camera moves under a still mouse
    render.render(escena, cam.lente);
    requestAnimationFrame(cuadro);
  } else vivo = false;
}

// ---------- Loading
const avance = { total: 0, hecho: 0 };
const contar = <T>(p: Promise<T>): Promise<T> => {
  avance.total++;
  return p.then((r) => { avance.hecho++; raiz.style.setProperty('--carga', String(avance.hecho / avance.total)); return r; });
};
const tamano = liviano ? 2048 : 4096;
const imagenes = new TextureLoader();
const mapa = async (n: string, t = tamano): Promise<Texture> => {
  const x = await imagenes.loadAsync(`/sala/${n}-${t}.webp`);
  x.flipY = false;
  x.colorSpace = SRGBColorSpace;
  x.anisotropy = Math.min(8, render.capabilities.getMaxAnisotropy());
  return x;
};
const GRUPOS: Record<string, number | undefined> = { sala: undefined, libros: undefined, objetos: undefined, notas: liviano ? 2048 : 3072, gundam: liviano ? 1024 : 2048, exterior: 1024, hojas: 1024 };

const mallas: Mesh[] = []; // closed notebooks, in data order
const casa: Vector3[] = [];
const zonasClic: { caja: Box3; hacer: () => void; en: Estacion[] }[] = [];
let notas = new Group();
let sombraLibro: Mesh;

async function cargar() {
  const draco = new DRACOLoader().setDecoderPath('/draco/');
  const [gltf, hdr, alfa, ...mapas] = await Promise.all([
    contar(new GLTFLoader().setDRACOLoader(draco).loadAsync('/sala/sala.glb')),
    contar(new HDRLoader().loadAsync('/sala/entorno.hdr')),
    contar(imagenes.loadAsync('/sala/hojas-alfa.webp')),
    ...Object.entries(GRUPOS).map(([n, t]) => contar(mapa(n, t))),
  ]);
  draco.dispose();
  hdr.mapping = EquirectangularReflectionMapping;
  const pmrem = new PMREMGenerator(render);
  escena.environment = pmrem.fromEquirectangular(hdr).texture;
  escena.environmentIntensity = 0.75;
  hdr.dispose();
  pmrem.dispose();
  alfa.flipY = false;
  alfa.channel = 1;

  Object.keys(GRUPOS).forEach((n, i) => {
    const m = gltf.scene.getObjectByName(`h_${n}`) as Mesh | undefined;
    if (!m) return;
    m.material = new MeshBasicMaterial({ map: mapas[i], toneMapped: false, side: DoubleSide, ...(n === 'hojas' && { alphaMap: alfa, alphaTest: 0.5 }) });
    m.matrixAutoUpdate = false;
    escena.add(m);
  });
  const metal = gltf.scene.getObjectByName('metal');
  if (metal) escena.add(metal);
  gltf.scene.getObjectByName('vidrio')?.traverse((o) => {
    if (!(o instanceof Mesh) || (o.material as MeshStandardMaterial).name !== 'canto_vidrio') return;
    const c = o.clone();
    c.material = new MeshBasicMaterial({ color: '#17493d', toneMapped: false });
    escena.add(c);
  });
  const lado = liviano ? 512 : 1024;
  escena.add(crearVidrio(lado, lado));

  const MODELO = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12]; // number of each notebook in the model; 07 left the portfolio
  cuadernos.forEach((_, i) => {
    const o = gltf.scene.getObjectByName(`cuaderno_${String(MODELO[i]).padStart(2, '0')}`)!;
    const g = new Group() as unknown as Mesh; // several meshes, one per material
    g.position.copy(o.position);
    [...(o instanceof Mesh ? [o] : o.children)].forEach((h) => {
      const m = (h as Mesh).clone();
      if (m === (o as Mesh)) return;
      m.position.set(0, 0, 0);
      m.castShadow = m.receiveShadow = true;
      m.userData.cuaderno = i;
      const mat = m.material as MeshStandardMaterial;
      mat.toneMapped = false; // colors faithful to the covers
      if (mat.map) mat.map.anisotropy = 8;
      g.add(m);
    });
    mallas.push(g);
    casa.push(o.position.clone());
    escena.add(g);
  });

  // Live light: only for notebooks and metals. The room already carries its own in the textures.
  const lampara = new SpotLight('#fff5ea', 2.6, 0, 0.85, 0.9);
  lampara.position.set(-0.66, 1.66, 1.62);
  lampara.target.position.copy(LUGAR);
  lampara.castShadow = true;
  lampara.shadow.mapSize.setScalar(liviano ? 1024 : 2048);
  lampara.shadow.camera.near = 0.3;
  lampara.shadow.camera.far = 2;
  lampara.shadow.radius = 2.5;
  lampara.shadow.bias = -0.0012;
  lampara.shadow.normalBias = 0.004;
  const repisa = new PointLight('#ffc68e', 0.28, 1.6, 2);
  repisa.position.set(1.7, 1.62, 1.8);
  escena.add(lampara, lampara.target, repisa);

  notas = crearNotas();
  escena.add(notas, await crearRotulos());
  await crearCuadro().then((o) => escena.add(o)).catch(() => null); // the room works without it

  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  x.filter = 'blur(10px)';
  x.fillStyle = '#000';
  x.fillRect(26, 26, 76, 76);
  sombraLibro = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, opacity: 0.75, depthWrite: false }));
  sombraLibro.rotation.x = -Math.PI / 2;
  sombraLibro.position.set(LUGAR.x, 0.7508, LUGAR.z);
  sombraLibro.renderOrder = 2;
  escena.add(sombraLibro);

  zonasClic.push(
    { caja: new Box3(new Vector3(0.16, 0.9, -0.05), new Vector3(1.8, 1.85, 0.06)), hacer: () => ir('pizarron'), en: ['entrada', 'escritorio', 'libreria'] },
    { caja: new Box3(new Vector3(1.92, 0.3, 1.1), new Vector3(2.3, 2.4, 2.6)), hacer: () => ir('libreria'), en: ['entrada', 'escritorio', 'pizarron', 'contacto'] },
    { caja: new Box3(new Vector3(-1.02, 0.7, 0.58), new Vector3(-0.22, 0.95, 2.4)), hacer: () => ir('escritorio'), en: ['entrada', 'libreria', 'pizarron'] },
    { caja: new Box3(new Vector3(0.07, 0.7, 0.12), new Vector3(0.5, 1.1, 0.38)), hacer: () => $<HTMLDialogElement>('#creditos').showModal(), en: ['entrada', 'escritorio', 'pizarron'] },
  );
}

// ---------- Notebooks
let libro: Libro | null = null;
let actual = -1;
let pila: number[] = [];
let ocupado = false;
const ACOSTADO = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));
const DE_FRENTE = new Quaternion().setFromEuler(new Euler(0, -Math.PI / 2, 0));
const GROSOR = 0.0272;
const enMesa = new Vector3(LUGAR.x + 0.002, LUGAR.y + 0.0137, LUGAR.z);
const enPila = (n: number) => new Vector3(-0.885, 0.7505 + GROSOR * (n + 0.5), 2.1);
const giroPila = (i: number) => new Quaternion().setFromEuler(new Euler(0, ((i * 37) % 11 - 5) * 0.018, 0)).multiply(ACOSTADO);

function sombras() { render.shadowMap.needsUpdate = true; pedir(); }

/** Moves a mesh to a place along an arc. */
function volar(m: Object3D, a: Vector3, q: Quaternion, dura: number, arco: number) {
  const [p0, q0] = [m.position.clone(), m.quaternion.clone()];
  return animar(dura, (k) => {
    m.position.lerpVectors(p0, a, k);
    m.position.y += Math.sin(Math.PI * k) * arco;
    m.quaternion.slerpQuaternions(q0, q, k);
    render.shadowMap.needsUpdate = true;
  });
}

function ponerLibro(i: number) {
  libro?.soltar();
  actual = i;
  destino = 0;
  libro = new Libro(cuadernos[i], paginas, pedir);
  libro.grupo.position.copy(LUGAR);
  escena.add(libro.grupo);
  mallas[i].visible = false;
  pintarLibro();
  rotulos();
}

function pintarLibro() {
  if (!libro) return;
  libro.pintar();
  regla.style.setProperty('--avance', String(libro.avance));
  const abierto = Math.min(1, libro.avance, libro.ultimo - libro.avance);
  sombraLibro.visible = true;
  sombraLibro.scale.set((0.2 + 0.2 * Math.max(0, abierto)) * 1.6, 0.24 * 1.6, 1);
  sombras();
}

let destino = 0; // spread the animation is heading to
let pasando = 0;
async function pasarA(p: number, dura = 0.95) {
  if (!libro) return;
  const l = libro;
  const yo = ++pasando;
  const meta = limitar(p, 0, l.ultimo);
  const [a0, t0] = [l.avance, l.torsion || 0.22 * Math.sign(meta - l.avance)];
  destino = meta;
  rotulos();
  await animar(dura * Math.min(2, Math.max(0.45, Math.sqrt(Math.abs(meta - a0)))), (k) => {
    if (yo !== pasando || l !== libro) return;
    l.avance = a0 + (meta - a0) * k;
    l.torsion = t0;
    pintarLibro();
  }, (k) => 0.5 * suave(k) + 0.5 * frena(k));
  if (yo === pasando) l.torsion = 0;
}

async function elegir(i: number) {
  if (ocupado) return;
  if (i === actual) { leer(); return; }
  ocupado = true;
  senalar(-1);
  const m = mallas[i];
  const deRepisa = !pila.includes(i);
  try {
    if (deRepisa) {
      if (cam.estacion !== 'libreria') await ir('libreria');
      const afuera = casa[i].clone().add(new Vector3(-0.3, 0, 0));
      await volar(m, afuera, new Quaternion(), 0.45, 0);
      await volar(m, new Vector3(1.38, 1.45, 1.86), DE_FRENTE, 0.6, 0.02);
      await animar(0.3, () => {});
    }
    const viaje = cam.ir('escritorio', 1.7);
    rotularEstacion();
    if (libro && actual >= 0) {
      await pasarA(0, 0.6);
      const previo = actual;
      libro.soltar();
      libro = null;
      sombraLibro.visible = false;
      const v = mallas[previo];
      v.visible = true;
      v.position.copy(enMesa);
      v.quaternion.copy(ACOSTADO);
      pila = pila.filter((x) => x !== i);
      pila.forEach((x, n) => volar(mallas[x], enPila(n), giroPila(x), 0.4, 0));
      pila.push(previo);
      volar(v, enPila(pila.length - 1), giroPila(previo), 0.7, 0.07);
    }
    await volar(m, enMesa, ACOSTADO, 1.15, 0.12);
    await viaje;
    ponerLibro(i);
  } finally { ocupado = false; }
  await leer();
}

async function leer(p = Math.max(1, Math.round(libro?.avance ?? 0)), dura = 1.3) {
  if (!libro || ocupado) return;
  cam.lado = cam.lente.aspect < 0.85 ? 1 : 0;
  const viaje = ir('lectura', dura);
  if (Math.round(libro.avance) !== p) { await libro.listo(p); pasarA(p, 1.1); }
  await viaje;
}

/** Next or previous. Portrait screens advance page by page. */
function mover(d: 1 | -1) {
  if (!libro || ocupado) return;
  if (cam.estacion !== 'lectura') { leer(); return; }
  const vertical = cam.lente.aspect < 0.85;
  if (vertical && cam.lado === -d && libro.pliego(destino)[d > 0 ? 1 : 0] !== null) {
    cam.lado = d;
    cam.ir('lectura', 0.5);
    rotulos();
    return;
  }
  const p = limitar(destino + d, 0, libro.ultimo);
  if (p === destino) return;
  if (vertical) {
    const [i] = libro.pliego(p);
    cam.lado = d > 0 && i !== null ? -1 : 1;
    if (d < 0 && libro.pliego(p)[1] === null) cam.lado = -1;
    cam.ir('lectura', 0.9);
  }
  pasarA(p);
}

// ---------- Interface
const cuenta = $('#cuenta');
const [antesB, despuesB] = [$<HTMLButtonElement>('#antes'), $<HTMLButtonElement>('#despues')];
const regla = $('#regla');

function paginaVista(): number {
  if (!libro) return 0;
  const [i, d] = libro.pliego(destino);
  return (cam.lente.aspect < 0.85 ? (cam.lado < 0 ? i : d) : i) ?? d ?? i ?? 0;
}

function rotulos() {
  if (!libro) return;
  const c = libro.datos;
  const fin = c.hojas.length - 1;
  const vertical = cam.lente.aspect < 0.85;
  const vista = vertical ? [paginaVista()] : (libro.pliego(destino).filter((n) => n !== null) as number[]);
  const [a, b] = [vista[0], vista[vista.length - 1]];
  cuenta.textContent = b === 0 ? 'Tapa' : a === fin ? 'Contratapa' : a === b || b === fin ? `${a} de ${fin - 1}` : `${a}-${b} de ${fin - 1}`;
  $('#titulo-cuaderno').textContent = c.titulo;
  antesB.disabled = destino === 0;
  despuesB.disabled = destino === libro.ultimo;
  if (regla.dataset.de !== c.slug) {
    regla.dataset.de = c.slug;
    regla.style.setProperty('--n', String(libro.ultimo));
    regla.replaceChildren(...c.etapas.map((e) => {
      const x = document.createElement('button');
      x.type = 'button';
      x.textContent = e.nombre;
      x.dataset.i = String(e.i);
      x.style.setProperty('--p', String(Math.ceil(e.i / 2)));
      x.addEventListener('click', () => { if (cam.lente.aspect < 0.85) { cam.lado = e.i % 2 ? -1 : 1; cam.ir('lectura', 0.7); } pasarA(Math.ceil(e.i / 2)); });
      return x;
    }));
  }
  const dentro = a > 0 && a < fin;
  const activa = dentro ? [...regla.children].filter((x) => Number((x as HTMLElement).dataset.i) <= b).pop() : null;
  [...regla.children].forEach((x) => x.toggleAttribute('aria-current', x === activa));
  if (cam.estacion === 'lectura') history.replaceState(null, '', `#${c.slug}/${a}`);
}

function rotularEstacion() {
  raiz.dataset.estacion = cam.estacion === 'contacto' ? 'pizarron' : cam.estacion;
  delete raiz.dataset.guia;
  raiz.dataset.borde = '';
  plegar();
  if (tactil && (cam.estacion === 'libreria' || raiz.dataset.estacion === 'pizarron')) ensenarGestos();
  $('#abrir').textContent = cam.estacion === 'libreria' ? 'Llevar a la mesa' : destino > 0 ? 'Seguir leyendo' : 'Abrir el cuaderno';
  rotular();
  if (cam.estacion !== 'lectura') history.replaceState(null, '', ['libreria', 'pizarron', 'contacto'].includes(cam.estacion) ? `#${cam.estacion}` : location.pathname);
}

/** Once per visit, a line that says how to move with the fingers. */
let ensenado = false;
function ensenarGestos() {
  if (ensenado) return;
  ensenado = true;
  raiz.classList.add('gestos');
  setTimeout(() => raiz.classList.remove('gestos'), 6500);
}

function ir(e: Estacion, dura?: number) {
  if (e === 'pizarron' || e === 'contacto' || e === 'libreria') cam.lado = 1;
  senalar(-1);
  const p = cam.ir(e, dura);
  rotularEstacion();
  if (e === 'lectura') rotulos();
  pedir();
  return p;
}
/** Large title at the bottom: what is on the desk, or what is hovered on the shelf. */
let rotulado = '';
const vistas = [...document.querySelectorAll('.vistas img')];
function rotular() {
  const enRepisa = cam.estacion === 'libreria';
  const c = enRepisa ? cuadernos[senalado] : libro?.datos;
  const [t, d] = c ? [c.titulo, enRepisa ? `${c.detalle}. ${c.resumen}` : c.resumen] : ['Once proyectos', tactil ? 'Toca un lomo para ver de qué trata.' : 'Acerca el mouse a un lomo para ver de qué trata y haz clic para llevarlo a la mesa.'];
  vistas.forEach((v, i) => v.classList.toggle('activo', enRepisa && i === senalado));
  if (t === rotulado) return;
  rotulado = t;
  const r = $('.rotulo');
  $('#rotulo-t').textContent = t;
  $('#rotulo-d').textContent = d;
  r.classList.remove('cambia');
  void r.offsetWidth; // restarts the entrance
  r.classList.add('cambia');
}

/** Destinations revealed when the mouse nears an edge, depending on the current station. */
const BORDES: Partial<Record<Estacion, string[]>> = {
  entrada: ['arriba', 'derecha'], escritorio: ['arriba', 'derecha'], libreria: ['izquierda'], pizarron: ['abajo', 'derecha'], contacto: ['abajo', 'derecha'],
};
function acercarBorde(x: number, y: number) {
  apuntar(x * innerWidth, y * innerHeight);
  // Over a paper with links the edge word stays away: it would take the click
  if (papelBajo()) { raiz.dataset.borde = ''; return; }
  const hay = cam.viajando || ocupado || agarre ? [] : BORDES[cam.estacion] ?? [];
  const cerca = y < 0.2 && x > 0.2 && x < 0.72 ? 'arriba' : y > 0.84 && x > 0.25 && x < 0.75 ? 'abajo' : x > 0.8 && y > 0.14 && y < 0.84 ? 'derecha' : x < 0.17 && y > 0.14 && y < 0.8 ? 'izquierda' : '';
  // Once visible, it holds until the mouse really moves away
  const v = raiz.dataset.borde;
  const sigue = (v === 'arriba' && y < 0.27 && x > 0.2 && x < 0.8) || (v === 'abajo' && y > 0.74 && x > 0.2 && x < 0.8) || (v === 'derecha' && x > 0.7 && y > 0.14 && y < 0.84) || (v === 'izquierda' && x < 0.28 && y > 0.14 && y < 0.8);
  raiz.dataset.borde = hay.includes(cerca) ? cerca : sigue && hay.includes(v!) ? v! : '';
}
/** The first time they show themselves briefly, so visitors know they exist. */
async function guiar() {
  if (cam.estacion !== 'escritorio' || tactil) return;
  raiz.dataset.guia = '';
  await new Promise((r) => setTimeout(r, 2600));
  delete raiz.dataset.guia;
}

const escritorio = () => { if (!ocupado) ir('escritorio'); };

document.querySelectorAll<HTMLElement>('[data-ir]').forEach((b) => b.addEventListener('click', (ev) => {
  ev.preventDefault();
  if (!ocupado) ir(b.dataset.ir as Estacion);
}));
document.querySelectorAll<HTMLElement>('[data-cuaderno]').forEach((b) => b.addEventListener('click', () => elegir(Number(b.dataset.cuaderno))));
antesB.addEventListener('click', () => mover(-1));
despuesB.addEventListener('click', () => mover(1));
$('#abrir').addEventListener('click', () => { if (cam.estacion === 'libreria' && senalado >= 0) elegir(senalado); else leer(); });
$('#ver-creditos').addEventListener('click', () => $<HTMLDialogElement>('#creditos').showModal());

// Lightbox
const verZona = (z: Zona) => ampliar(z.imagen, z.titulo ?? 'Imagen ampliada', z.titulo ?? libro?.datos.titulo ?? '');
document.querySelectorAll<HTMLElement>('#creditos [data-cerrar]').forEach((b) => b.addEventListener('click', () => b.closest('dialog')!.close()));

// ---------- Mouse, touch and keyboard
const rayo = new Raycaster();
const punto = new Vector2();
let senalado = -1;

function apuntar(x: number, y: number) {
  punto.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2);
  rayo.setFromCamera(punto, cam.lente);
}
const cuadernoBajo = () => {
  const c = rayo.intersectObjects(mallas.filter((m) => m.visible), true)[0];
  return c ? { i: c.object.userData.cuaderno as number, d: c.distance } : null;
};
const tocarLibro = () => (libro && !ocupado ? libro.tocar(rayo) : null);
const zonaDe = (hoja: number, u: number, v: number) => libro?.datos.zonas.find((z) => z.pagina === hoja && u >= z.x && u <= z.x + z.ancho && v >= z.y && v <= z.y + z.alto);
function zonaClic() {
  let mejor: { d: number; hacer: () => void } | null = null;
  const p = new Vector3();
  for (const z of zonasClic) {
    if (!z.en.includes(cam.estacion) || !rayo.ray.intersectBox(z.caja, p)) continue;
    const d = p.distanceTo(rayo.ray.origin);
    if (!mejor || d < mejor.d) mejor = { d, hacer: z.hacer };
  }
  return mejor;
}
function papelBajo() {
  if (cam.estacion !== 'pizarron' && cam.estacion !== 'contacto') return null;
  return rayo.intersectObjects(notas.children.filter((o) => o.userData.enlaces?.length), false)[0] ?? null;
}
function notaBajo() {
  const c = papelBajo();
  return c?.uv ? enlaceEn(c.object, c.uv.x, c.uv.y) ?? null : null;
}

/** Slides a notebook out of the shelf and shows its name. */
function senalar(i: number) {
  if (i === senalado) return;
  const asomar = (n: number, x: number) => {
    if (n < 0 || n === actual || pila.includes(n)) return;
    const m = mallas[n];
    const x0 = m.position.x;
    animar(0.22, (k) => { if (!ocupado) m.position.x = x0 + (x - x0) * k; }, frena);
    pedir();
  };
  if (senalado >= 0) asomar(senalado, casa[senalado].x);
  senalado = i;
  raiz.classList.toggle('con-libro', i >= 0);
  if (i >= 0) asomar(i, casa[i].x - 0.06);
  rotular();
}

function mirarBajo(x: number, y: number) {
  apuntar(x, y);
  let mano = false;
  let ahora = -1;
  if (!ocupado && !cam.viajando) {
    const c = cam.estacion === 'lectura' ? null : cuadernoBajo();
    const t = tocarLibro();
    if (t) mano = true;
    else if (c && (cam.estacion === 'libreria' || pila.includes(c.i))) { ahora = c.i; mano = true; }
    else mano = !!(notaBajo() || zonaClic());
    raiz.classList.toggle('lupa', !!t && cam.estacion === 'lectura' && !!zonaDe(t.hoja, t.u, t.v));
  }
  senalar(ahora);
  raiz.classList.toggle('mano', mano);
}

type Agarre = { id: number; x: number; y: number; ux: number; uy: number; modo: 'nada' | 'hoja' | 'mirar' | 'sigue'; desde: number; enLibro: boolean; t: number; vx: number; vy: number };

/** Fingers on the room. With two, `pinza` keeps their last distance and midpoint. */
const dedos = new Map<number, { x: number; y: number }>();
let pinza: { d: number; x: number; y: number } | null = null;
const medirPinza = () => {
  const [a, b] = [...dedos.values()];
  return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
};
lienzo.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  if (e.pointerType !== 'mouse') {
    plegar();
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cam.tocando = true;
    if (dedos.size > 1) {
      if (agarre?.modo === 'hoja') { raiz.classList.remove('arrastra'); pasarA(agarre.desde, 0.5); }
      agarre = null;
      pinza = dedos.size === 2 ? medirPinza() : null;
      lienzo.setPointerCapture(e.pointerId);
      return;
    }
  }
  apuntar(e.clientX, e.clientY);
  const enLibro = cam.estacion === 'lectura' && !cam.viajando && !!tocarLibro();
  agarre = { id: e.pointerId, x: e.clientX, y: e.clientY, ux: e.clientX, uy: e.clientY, modo: 'nada', desde: destino, enLibro, t: e.timeStamp, vx: 0, vy: 0 };
  lienzo.setPointerCapture(e.pointerId);
});
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') {
    cam.raton = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
    ultimoRaton = e.target === lienzo ? { x: e.clientX, y: e.clientY } : null;
    if (!ultimoRaton && senalado >= 0) senalar(-1);
    acercarBorde(e.clientX / innerWidth, e.clientY / innerHeight);
    pedir();
  }
  if (dedos.has(e.pointerId)) dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinza && dedos.size === 2) {
    const p = medirPinza();
    cam.mover((p.x - pinza.x) / innerHeight, (p.y - pinza.y) / innerHeight);
    cam.acercar(p.d / pinza.d, (p.x / innerWidth) * 2 - 1, 1 - (p.y / innerHeight) * 2);
    pinza = p;
    raiz.classList.remove('gestos');
    pedir();
    return;
  }
  const g = agarre;
  if (!g || g.id !== e.pointerId) return;
  const [dx, dy] = [e.clientX - g.x, e.clientY - g.y];
  if (g.modo === 'nada' && Math.hypot(dx, dy) > 7) {
    g.modo = g.enLibro && libro && !cam.cerca && Math.abs(dx) > Math.abs(dy) * 0.6 && cam.lente.aspect >= 0.85 ? 'hoja' : 'mirar';
    if (g.modo === 'hoja') { pasando++; g.desde = Math.round(libro!.avance); }
  }
  if (g.modo === 'hoja' && libro) {
    const d = limitar(-dx / (innerHeight * 0.78), -1, 1);
    libro.avance = limitar(g.desde + d, 0, libro.ultimo);
    libro.torsion = limitar((g.y / innerHeight - 0.5) * 0.7 + (dy / innerHeight) * 0.9, -0.42, 0.42) * Math.sign(d || 1);
    raiz.classList.add('arrastra');
    pintarLibro();
  } else if (e.pointerType !== 'mouse' && (g.modo === 'sigue' || g.modo === 'mirar') && (cam.estacion !== 'lectura' || cam.cerca)) {
    const [mx, my, dt] = [(e.clientX - g.ux) / innerHeight, (e.clientY - g.uy) / innerHeight, Math.max(1, e.timeStamp - g.t) / 1000];
    cam.mover(mx, my);
    [g.vx, g.vy, g.t] = [0.5 * g.vx + (0.5 * mx) / dt, 0.5 * g.vy + (0.5 * my) / dt, e.timeStamp];
    raiz.classList.remove('gestos');
    pedir();
  } else if (g.modo === 'mirar' && cam.estacion !== 'lectura') {
    cam.arrastrar((e.clientX - g.ux) / innerWidth, (e.clientY - g.uy) / innerHeight);
    pedir();
  }
  [g.ux, g.uy] = [e.clientX, e.clientY];
});
function soltar(e: PointerEvent) {
  dedos.delete(e.pointerId);
  cam.tocando = dedos.size > 0;
  if (e.pointerType !== 'mouse') pedir();
  if (dedos.size === 2) pinza = medirPinza();
  else if (pinza) {
    // One finger stays down: it keeps moving the view, and lifting it is not a tap
    pinza = null;
    const [resto] = dedos;
    if (resto) agarre = { id: resto[0], x: resto[1].x, y: resto[1].y, ux: resto[1].x, uy: resto[1].y, modo: 'sigue', desde: destino, enLibro: false, t: e.timeStamp, vx: 0, vy: 0 };
    return;
  }
  const g = agarre;
  if (!g || g.id !== e.pointerId) return;
  agarre = null;
  raiz.classList.remove('arrastra');
  const dx = e.clientX - g.x;
  if (g.modo === 'hoja' && libro) {
    const d = libro.avance - g.desde;
    pasarA(Math.abs(d) > 0.16 ? g.desde + Math.sign(d) : g.desde, 0.7);
  } else if (e.pointerType !== 'mouse' && (g.modo === 'sigue' || g.modo === 'mirar') && (cam.estacion !== 'lectura' || cam.cerca)) {
    if (e.timeStamp - g.t < 60) cam.mover(limitar(g.vx, -3, 3) * 0.16, limitar(g.vy, -3, 3) * 0.16); // glides to a stop
  } else if (g.modo === 'mirar' && cam.estacion === 'lectura' && Math.abs(dx) > 45) mover(dx < 0 ? 1 : -1);
  else if (g.modo === 'nada' && e.type === 'pointerup') clic(e);
}
lienzo.addEventListener('pointerup', soltar);
lienzo.addEventListener('pointercancel', soltar);

let toqueVacio = 0;
function clic(e: PointerEvent) {
  if (ocupado || cam.viajando) return;
  apuntar(e.clientX, e.clientY);
  if (e.pointerType === 'mouse' && senalado >= 0) { elegir(senalado); return; } // always the one named by the label
  const t = tocarLibro();
  if (cam.estacion === 'lectura') {
    if (!t || !libro) { escritorio(); return; }
    const z = zonaDe(t.hoja, t.u, t.v);
    if (z) verZona(z);
    else mover(t.hoja % 2 ? -1 : 1);
    return;
  }
  const href = notaBajo();
  if (href) { abrir(href); return; }
  if (t) { leer(); return; }
  const c = cuadernoBajo();
  if (c && (cam.estacion === 'libreria' || pila.includes(c.i))) {
    // Without hover, the first tap shows the photo and title, and the second takes it to the desk
    if (e.pointerType !== 'mouse' && cam.estacion === 'libreria' && c.i !== senalado) senalar(c.i);
    else elegir(c.i);
    return;
  }
  if (e.pointerType !== 'mouse') senalar(-1);
  const z = zonaClic();
  if (z) z.hacer();
  else if (e.pointerType !== 'mouse') {
    // Double tap where there is nothing to open: zoom in there, or back
    if (e.timeStamp - toqueVacio < 340) { cam.acercar(cam.cerca ? 1 / cam.aumento : 2.2, punto.x, punto.y); pedir(); toqueVacio = 0; } else toqueVacio = e.timeStamp;
  }
}

addEventListener('keydown', (e) => {
  if (document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
  const enLectura = cam.estacion === 'lectura';
  const accion: Record<string, () => void> = {
    Escape: escritorio,
    ArrowRight: () => (enLectura ? mover(1) : cam.estacion !== 'libreria' && !ocupado && ir('libreria')),
    ArrowLeft: () => (enLectura ? mover(-1) : escritorio()),
    ArrowUp: () => { if (!enLectura && !ocupado) ir('pizarron'); },
    ArrowDown: () => { if (!enLectura) escritorio(); },
  };
  if (accion[e.key]) { e.preventDefault(); accion[e.key](); }
});

function medir() {
  render.setSize(innerWidth, innerHeight, false);
  cam.medir(innerWidth, innerHeight);
  rotulos();
  pedir();
}
addEventListener('resize', medir);
lienzo.addEventListener('pointerleave', (e) => {
  if (e.pointerType !== 'mouse') return;
  ultimoRaton = null; senalar(-1); });
lienzo.addEventListener('webglcontextlost', () => location.reload());

// ---------- Start
(async () => {
  try { await cargar(); } catch (e) { sinSala(e); }
  const [slug, pag] = decodeURIComponent(location.hash.slice(1)).split('/');
  const pedido = cuadernos.findIndex((c) => c.slug === slug);
  for (const [i, m] of mallas.entries()) m.userData.i = i;
  ponerLibro(Math.max(0, pedido));
  medir();
  await render.compileAsync(escena, cam.lente);
  await libro!.listo(0);
  sombras();
  raiz.classList.add('sala-lista');
  rotularEstacion();
  if (pedido >= 0) {
    const n = limitar(Number(pag) || 1, 0, cuadernos[pedido].hojas.length - 1);
    cam.lado = n % 2 ? -1 : 1;
    if (cam.lente.aspect >= 0.85) cam.lado = 0;
    ir('lectura', 2.2);
    await libro!.listo(Math.ceil(n / 2));
    pasarA(Math.ceil(n / 2), 1.2);
  } else if (slug === 'libreria' || slug === 'pizarron' || slug === 'contacto') ir(slug, 2.2);
  else { await new Promise((r) => setTimeout(r, quieto.matches ? 0 : 900)); if (cam.estacion === 'entrada' && !cam.viajando) { await ir('escritorio', 3); guiar(); } }
})();

if (import.meta.env.DEV || new URLSearchParams(location.search).has('prueba')) Object.assign(window, { __sala: { cam, ir, elegir, leer, pasarA, mover, render, escena, get libro() { return libro; }, get pila() { return pila; }, get ocupado() { return ocupado; }, pintarLibro, pedir, mallas, get notas() { return notas; } } });
