import {
  BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, DataTexture, DoubleSide, FrontSide, Group, Mesh, MeshStandardMaterial,
  RepeatWrapping, SRGBColorSpace, type Intersection, type Raycaster, type Side, type Texture,
} from 'three';
import { ALTO, ANCHO, COLUMNAS, FILAS, avanceDeFila, perfil } from './hoja';
import type { Paginas } from './texturas';
import type { DatosCuaderno } from './tipos';

const CARTON = 0.0022;
const PISO = CARTON + 0.0002; // las hojas nacen encima del cartón, no dentro
const LOMO = 0.0226; // grosor de todas las hojas juntas
const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const blanco = new DataTexture(new Uint8Array([250, 247, 242, 255]), 1, 1);
blanco.colorSpace = SRGBColorSpace;
blanco.needsUpdate = true;

function rayado(): DataTexture {
  const n = 32;
  const d = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) d.set([238 - (i % 4 === 0 ? 46 : (i * 7) % 13), 231 - (i % 4 === 0 ? 46 : (i * 7) % 13), 219 - (i % 4 === 0 ? 46 : (i * 5) % 13), 255], i * 4);
  const t = new DataTexture(d, 1, n);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
const canto = rayado();

const material = (side: Side = FrontSide, vertexColors = false) => new MeshStandardMaterial({ map: blanco, roughness: 0.92, side, vertexColors, toneMapped: false });

/** Una hoja: dos caras que comparten posición y normales. */
class Hoja {
  readonly caras: [Mesh<BufferGeometry, MeshStandardMaterial>, Mesh<BufferGeometry, MeshStandardMaterial>];
  private pos = new BufferAttribute(new Float32Array((COLUMNAS + 1) * (FILAS + 1) * 3), 3);
  private geo: BufferGeometry;
  private linea = new Float32Array(2 * (COLUMNAS + 1));

  constructor() {
    const C = COLUMNAS + 1;
    const uvA: number[] = [];
    const uvB: number[] = [];
    const tono: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= FILAS; j++) {
      for (let i = 0; i <= COLUMNAS; i++) {
        uvA.push(i / COLUMNAS, 1 - j / FILAS);
        uvB.push(1 - i / COLUMNAS, 1 - j / FILAS);
        const s = 1 - 0.62 * Math.exp(-(i / COLUMNAS) * ANCHO / 0.011); // penumbra del lomo
        tono.push(s, s, s);
        if (i < COLUMNAS && j < FILAS) {
          const a = j * C + i;
          idx.push(a, a + C, a + 1, a + 1, a + C, a + C + 1);
        }
      }
    }
    const hacer = (uv: number[]) => {
      const g = new BufferGeometry();
      g.setIndex(idx);
      g.setAttribute('position', this.pos);
      g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
      g.setAttribute('color', new BufferAttribute(new Float32Array(tono), 3));
      return g;
    };
    this.geo = hacer(uvA);
    this.geo.setAttribute('normal', new BufferAttribute(new Float32Array(this.pos.count * 3), 3));
    const detras = hacer(uvB);
    detras.setAttribute('normal', this.geo.getAttribute('normal'));
    this.caras = [new Mesh(this.geo, material(FrontSide, true)), new Mesh(detras, material(BackSide, true))];
    for (const m of this.caras) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; }
  }

  doblar(t: number, torsion: number, der: number, izq: number) {
    const a = this.pos.array as Float32Array;
    let k = 0;
    for (let j = 0; j <= FILAS; j++) {
      const v = j / FILAS;
      perfil(avanceDeFila(t, torsion, v), { der: der - PISO, izq: izq - PISO }, this.linea);
      for (let i = 0; i <= COLUMNAS; i++) {
        a[k++] = this.linea[2 * i];
        a[k++] = this.linea[2 * i + 1] + PISO;
        a[k++] = (v - 0.5) * ALTO;
      }
    }
    this.pos.needsUpdate = true;
    this.geo.computeVertexNormals();
    for (const m of this.caras) m.geometry.boundingSphere = null;
  }
}

/** Canto del bloque de hojas quietas de un lado. */
class Bloque {
  readonly malla: Mesh<BufferGeometry, MeshStandardMaterial>;
  private linea = new Float32Array(2 * (COLUMNAS + 1));
  constructor(private lado: 1 | -1) {
    const n = COLUMNAS + 1;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array((n * 4 + 4) * 3), 3));
    g.setAttribute('uv', new BufferAttribute(new Float32Array((n * 4 + 4) * 2), 2));
    const idx: number[] = [];
    for (const f of [0, 1]) for (let i = 0; i < COLUMNAS; i++) {
      const a = f * n * 2 + i * 2;
      idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
    const b = n * 4;
    idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    g.setIndex(idx);
    this.malla = new Mesh(g, new MeshStandardMaterial({ map: canto, roughness: 0.95, side: DoubleSide, toneMapped: false }));
    this.malla.receiveShadow = true;
    this.malla.frustumCulled = false;
  }

  alto(h: number) {
    this.malla.visible = h > CARTON + 1e-5;
    if (!this.malla.visible) return;
    const p = this.malla.geometry.getAttribute('position') as BufferAttribute;
    const uv = this.malla.geometry.getAttribute('uv') as BufferAttribute;
    perfil(this.lado > 0 ? 0 : 1, { der: h - PISO, izq: h - PISO }, this.linea);
    let k = 0;
    const punto = (x: number, y: number, z: number) => { p.setXYZ(k, x, y, z); uv.setXY(k++, 0, y / 0.0056); };
    for (const z of [ALTO / 2 - 0.0004, -ALTO / 2 + 0.0004]) for (let i = 0; i <= COLUMNAS; i++) {
      const y = Math.max(CARTON, this.linea[2 * i + 1] + PISO - 0.0004);
      punto(this.linea[2 * i], y, z);
      punto(this.linea[2 * i], CARTON, z);
    }
    const x = this.linea[2 * COLUMNAS] - this.lado * 0.0004;
    for (const z of [ALTO / 2, -ALTO / 2]) { punto(x, h - 0.0004, z); punto(x, CARTON, z); }
    p.needsUpdate = uv.needsUpdate = true;
    this.malla.geometry.computeVertexNormals();
  }
}

function tapaRigida(borde: Color): Mesh<BoxGeometry, MeshStandardMaterial[]> {
  const w = ANCHO + 0.004;
  const h = ALTO + 0.006;
  const g = new BoxGeometry(w, CARTON, h);
  g.translate(w / 2, 0, 0);
  const p = g.getAttribute('position');
  const uv = g.getAttribute('uv') as BufferAttribute;
  for (let i = 8; i < 16; i++) uv.setXY(i, i < 12 ? p.getX(i) / w : 1 - p.getX(i) / w, 0.5 - p.getZ(i) / h);
  const lado = new MeshStandardMaterial({ color: borde, roughness: 0.7, toneMapped: false });
  const m = new Mesh(g, [lado, lado, material(), material(), lado, lado]);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export interface Toque { hoja: number; u: number; v: number; punto: Intersection['point'] }

/** Cuaderno que se abre y se hojea. El origen es el lomo, sobre la mesa. */
export class Libro {
  readonly grupo = new Group();
  /** Pliegos: 0 es la tapa cerrada, `ultimo` la contratapa. */
  readonly ultimo: number;
  avance = 0;
  torsion = 0;
  private hojas: Hoja[] = [];
  private tapas: [ReturnType<typeof tapaRigida>, ReturnType<typeof tapaRigida>];
  private bloques = [new Bloque(1), new Bloque(-1)];
  private lomo: Mesh;
  private cuerpo = new Group();
  private vivo = true;

  constructor(readonly datos: DatosCuaderno, private paginas: Paginas, private alCambiar: () => void) {
    this.ultimo = datos.hojas.length / 2;
    const color = new Color(datos.categoria === 'universidad' ? '#9A4A2C' : '#B5A28A');
    this.tapas = [tapaRigida(color), tapaRigida(color)];
    for (let k = 1; k < this.ultimo - 1; k++) this.hojas.push(new Hoja());
    this.lomo = new Mesh(new BoxGeometry(LOMO + 2 * CARTON, CARTON * 0.9, ALTO + 0.006), new MeshStandardMaterial({ color: '#7E3B23', roughness: 0.75, toneMapped: false }));
    this.lomo.castShadow = true;
    this.cuerpo.add(...this.tapas, this.lomo, ...this.bloques.map((b) => b.malla), ...this.hojas.flatMap((h) => h.caras));
    this.grupo.add(this.cuerpo);
    this.pintar();
  }

  /** Índices visibles en un pliego: [izquierda, derecha]. */
  pliego(p = Math.round(this.avance)): [number | null, number | null] {
    return [p > 0 ? 2 * p - 1 : null, p < this.ultimo ? 2 * p : null];
  }

  pintar() {
    const a = limitar(this.avance, 0, this.ultimo);
    const L = this.ultimo;
    const n = L - 2;
    const g = LOMO / Math.max(1, n);
    const alto = CARTON + LOMO;
    const [t0, t1] = [limitar(a), limitar(a - (L - 1))];
    this.poner(this.tapas[0], t0, alto + CARTON / 2, CARTON / 2);
    this.poner(this.tapas[1], t1, CARTON / 2, alto + CARTON / 2);
    // El lomo se acuesta al abrir y se levanta al cerrar por cualquiera de los dos lados
    const abierto = Math.min(t0, 1 - t1);
    const lado = a < L / 2 ? -1 : 1;
    this.lomo.rotation.z = (Math.PI / 2) * (1 - abierto);
    this.lomo.position.set(lado * 0.0015 * (1 - abierto), CARTON / 2 + (alto / 2) * (1 - abierto), 0);
    let der = 0;
    let izq = 0;
    this.hojas.forEach((h, j) => {
      const k = j + 1;
      const t = limitar(a - k);
      if (t === 0) der++;
      if (t === 1) izq++;
      const ver = (t > 0 && t < 1) || (k === Math.ceil(a) && t === 0) || (k === Math.floor(a) - 1 && t === 1);
      h.caras[0].visible = h.caras[1].visible = ver && a > 0 && a < L;
      if (ver) h.doblar(t, t > 0 && t < 1 ? this.torsion : 0, CARTON + (L - 1 - k) * g, CARTON + k * g);
    });
    this.bloques[0].alto(CARTON + der * g - (der && a > 0 ? g * 0.3 : 0));
    this.bloques[1].alto(CARTON + izq * g - (izq && a < L ? g * 0.3 : 0));
    this.cuerpo.position.x = -(1 - t0) * (ANCHO / 2) + t1 * (ANCHO / 2);
    this.surtir(a);
  }

  private poner(m: Mesh, t: number, der: number, izq: number) {
    m.rotation.z = Math.PI * t;
    m.position.y = der + (izq - der) * t;
  }

  private cara(i: number): MeshStandardMaterial {
    const k = i >> 1;
    if (k === 0) return this.tapas[0].material[2 + (i & 1)];
    if (k === this.ultimo - 1) return this.tapas[1].material[2 + (i & 1)];
    return this.hojas[k - 1].caras[i & 1].material;
  }

  private puestas = new Map<number, Texture | null>();
  private surtir(a: number) {
    const desde = Math.max(0, 2 * Math.floor(a) - 3);
    const hasta = Math.min(this.datos.hojas.length - 1, 2 * Math.ceil(a) + 2);
    const vigentes = new Set<string>();
    for (let i = desde; i <= hasta; i++) {
      vigentes.add(this.datos.hojas[i]);
      if (this.puestas.has(i)) continue;
      this.puestas.set(i, null);
      this.paginas.pedir(this.datos.hojas[i]).then((t) => {
        if (!this.vivo || !this.puestas.has(i)) return;
        if (!t) { this.puestas.delete(i); return; }
        this.puestas.set(i, t);
        this.cara(i).map = t;
        this.alCambiar();
      });
    }
    for (const i of [...this.puestas.keys()]) if (i < desde || i > hasta) { this.puestas.delete(i); this.cara(i).map = blanco; }
    this.paginas.soltar(vigentes);
  }

  /** Espera a que las páginas de un pliego estén listas. */
  async listo(p: number) {
    await Promise.all(this.pliego(p).filter((i) => i !== null).map((i) => this.paginas.pedir(this.datos.hojas[i as number])));
  }

  tocar(rayo: Raycaster): Toque | null {
    const vis = [...this.tapas, ...this.hojas.flatMap((h) => h.caras)].filter((m) => m.visible);
    const c = rayo.intersectObjects(vis as Mesh[], false)[0];
    if (!c?.uv) return null;
    let i: number;
    const tapa = this.tapas.indexOf(c.object as (typeof this.tapas)[0]);
    if (tapa >= 0) {
      const cara = c.face!.materialIndex;
      if (cara !== 2 && cara !== 3) return null;
      i = (tapa ? 2 * (this.ultimo - 1) : 0) + cara - 2;
    } else {
      const j = this.hojas.findIndex((h) => h.caras.includes(c.object as Hoja['caras'][0]));
      i = 2 * (j + 1) + this.hojas[j].caras.indexOf(c.object as Hoja['caras'][0]);
    }
    return { hoja: i, u: c.uv.x, v: 1 - c.uv.y, punto: c.point };
  }

  soltar() {
    this.vivo = false;
    this.grupo.removeFromParent();
    this.grupo.traverse((o) => {
      if (o instanceof Mesh) { o.geometry.dispose(); [o.material].flat().forEach((m) => m.dispose()); }
    });
  }
}
