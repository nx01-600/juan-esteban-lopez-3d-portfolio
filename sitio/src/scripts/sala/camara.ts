import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { animar } from './animar';

export type Estacion = 'entrada' | 'escritorio' | 'lectura' | 'libreria' | 'pizarron' | 'contacto';
interface Toma { pos: Vector3; mira: Vector3; fov: number; giro: number; alza: number; libre: number;
  /** How far touch can look, in degrees from the center to each edge: left, right, up, down. Without it, only the shot itself. */
  ext?: [number, number, number, number];
  /** Facing a wall at `d` meters, the camera slides along it between two x positions before turning. */
  riel?: { d: number; de: number; a: number } }

const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
/** Center of the notebook on the desk. */
export const LUGAR = v(-0.52, 0.75, 2.12);
const grados = MathUtils.degToRad;

/** Vertical field of view so that `ancho` and `alto` (meters, at `d` meters) fit on screen. */
const campo = (ancho: number, alto: number, d: number, aspecto: number) => 2 * MathUtils.radToDeg(Math.atan(Math.max(alto, ancho / aspecto) / (2 * d)));

/** Reach of the board from a shot centered at (x, y): the whole board plus a margin. */
const pared = (x: number, y: number, d = 1.85): Pick<Toma, 'ext' | 'riel'> => {
  const g = (m: number) => MathUtils.radToDeg(m / d);
  return { ext: [g(x - 0.08), g(1.88 - x), g(2.02 - y), g(y - 0.72)], riel: { d, de: 0.45, a: 1.1 } };
};

/** `lado`: page being viewed on portrait screens (-1 left, 1 right, 0 both). `bajo`: a phone held sideways, where the interface takes a larger share of the height. */
export function toma(e: Estacion, aspecto: number, lado: -1 | 0 | 1, bajo = false): Toma {
  const vertical = aspecto < 0.85;
  switch (e) {
    case 'entrada':
      return { pos: v(0.3, 1.55, 3.88), mira: vertical ? v(-0.2, 1.1, 0.9) : v(0.1, 1.2, 0.6), fov: vertical ? 66 : Math.min(66, campo(1.9, 1.05, 1, aspecto)), giro: 7, alza: 4, libre: 38, ext: [75, 65, 45, 45] };
    case 'escritorio':
      // The notebook sits right of center and high: its title goes at the bottom left
      return { pos: v(vertical ? -0.5 : -0.66, 1.5, 2.98), mira: vertical ? v(-0.5, aspecto > 0.5 && aspecto < 0.7 ? 0.62 : 0.76, 2.02) : v(-0.68, 0.81, 1.96), fov: vertical ? 56 : Math.min(60, campo(1.16, 0.65, 1, aspecto)), giro: 5, alza: 5, libre: 45, ext: [65, 65, 55, 50] };
    case 'lectura': {
      const ancho = vertical ? 0.225 : 0.45;
      const alto = vertical ? 0.29 : bajo ? 0.4 : 0.338; // leaves room for the ruler below
      const fov = 34;
      const d = Math.max(alto, ancho / aspecto) / (2 * Math.tan(grados(fov / 2)));
      const mira = LUGAR.clone().add(v(vertical ? lado * 0.1 : 0, 0.012, vertical ? 0.022 : bajo ? 0.034 : 0.0125));
      return { pos: mira.clone().add(v(0, Math.cos(grados(15)), Math.sin(grados(15))).multiplyScalar(d)), mira, fov, giro: 1.2, alza: 0.8, libre: 0 };
    }
    case 'libreria':
      return { pos: v(0.78, 1.45, 1.95), mira: vertical ? v(2.09, 1.39, 1.79) : v(2.09, 1.425, 1.6), fov: vertical ? campo(0.5, 1.1, 1.32, aspecto) : Math.min(60, campo(1.16, bajo ? 0.72 : 0.655, 1, aspecto)), giro: 6, alza: 4, libre: 14, ext: [38, 36, 42, 46] };
    case 'pizarron':
      if (vertical) return { pos: v(0.585, 1.42, 1.85), mira: v(0.585, 1.37, 0), fov: campo(0.84, 1.1, 1.85, aspecto), giro: 4, alza: 2.5, libre: 14, ...pared(0.585, 1.37) };
      return { pos: v(0.98, 1.42, 1.85), mira: v(0.98, 1.4, 0), fov: campo(1, bajo ? 0.66 : 0.56, 1, aspecto), giro: 4, alza: 2.5, libre: 14, ...pared(0.98, 1.4) };
    case 'contacto':
      if (vertical) return { pos: v(0.45, 1.3, 1.85), mira: v(0.45, 1.16, 0), fov: campo(0.53, 0.6, 1.85, aspecto), giro: 3, alza: 2, libre: 10, ...pared(0.45, 1.16) };
      return { pos: v(0.56, 1.21, 1.02), mira: v(0.56, 1.198, 0), fov: campo(0.94, bajo ? 0.6 : 0.53, 1, aspecto), giro: 3, alza: 2, libre: 10 };
  }
}

/** Guided camera: travels between shots and allows looking around from each one. */
export class Camara {
  readonly lente = new PerspectiveCamera(45, 1, 0.02, 40);
  estacion: Estacion = 'entrada';
  lado: -1 | 0 | 1 = 1;
  raton = { x: 0, y: 0 };
  arrastre = { x: 0, y: 0 };
  private act = toma('entrada', 1.6, 0);
  private giro = { x: 0, y: 0 };
  private zoom = 1;
  private metaZoom = 1;
  /** Touch moves the view one to one with the finger; the mouse only leans it. */
  private tactil = false;
  tocando = false;
  private viaje = 0;
  viajando = false;
  private bajo = false;

  medir(w: number, h: number) {
    this.lente.aspect = w / h;
    this.bajo = w > h && h < 500;
    if (!this.viajando) this.act = toma(this.estacion, this.lente.aspect, this.lado, this.bajo);
  }

  async ir(e: Estacion, dura = 1.9) {
    const yo = ++this.viaje;
    if (this.tactil) this.fijar();
    const a = this.act;
    this.estacion = e;
    const b = toma(e, this.lente.aspect, this.lado, this.bajo);
    const d = a.pos.distanceTo(b.pos);
    const medio = a.pos.clone().lerp(b.pos, 0.5).add(v(0, Math.min(0.14, d * 0.07), 0));
    this.viajando = true;
    this.arrastre = { x: 0, y: 0 };
    await animar(dura, (k) => {
      if (yo !== this.viaje) return;
      const p = a.pos.clone().lerp(medio, k).lerp(medio.clone().lerp(b.pos, k), k);
      const m = (x: number, y: number) => x + (y - x) * k;
      this.act = { pos: p, mira: a.mira.clone().lerp(b.mira, k), fov: m(a.fov, b.fov), giro: m(a.giro, b.giro), alza: m(a.alza, b.alza), libre: b.libre };
    });
    if (yo === this.viaje) { this.viajando = false; this.act = b; }
  }

  arrastrar(dx: number, dy: number) {
    const l = this.act.libre;
    this.arrastre.x = MathUtils.clamp(this.arrastre.x + dx * l * 1.6, -l, l);
    this.arrastre.y = MathUtils.clamp(this.arrastre.y + dy * l * 0.9, -l * 0.4, l * 0.4);
  }

  /** Turns what is on screen into the current shot, so the next trip starts exactly there. */
  private fijar() {
    const c = this.lente;
    const adelante = c.getWorldDirection(v(0, 0, 0)).multiplyScalar(this.act.pos.distanceTo(this.act.mira));
    this.act = { ...this.act, pos: c.position.clone(), mira: c.position.clone().add(adelante), fov: c.fov, riel: undefined };
    this.giro = { x: 0, y: 0 };
    this.zoom = this.metaZoom = 1;
    this.tactil = false;
  }

  get aumento() { return this.metaZoom; }
  get cerca() { return this.metaZoom > 1.05; }

  /** Half the vertical and horizontal view at a zoom level, as tangents. */
  private medio(z: number) {
    const y = Math.tan(grados(this.act.fov / 2)) / z;
    return { x: y * this.lente.aspect, y };
  }

  private limitar() {
    const g = (t: number) => MathUtils.radToDeg(Math.atan(t));
    const [m, b] = [this.medio(this.metaZoom), this.medio(1)];
    const [izq, der, arr, aba] = this.act.ext ?? [g(b.x), g(b.x), g(b.y), g(b.y)];
    // The reach is never smaller than the shot itself, so zooming near an edge stays under the fingers
    const tope = (borde: number, base: number, t: number) => Math.max(0, Math.max(borde, g(base)) - g(t));
    this.arrastre.x = MathUtils.clamp(this.arrastre.x, -tope(der, b.x, m.x), tope(izq, b.x, m.x));
    this.arrastre.y = MathUtils.clamp(this.arrastre.y, -tope(aba, b.y, m.y), tope(arr, b.y, m.y));
  }

  /** One finger: the scene follows it. Distances in screen heights. */
  mover(dx: number, dy: number) {
    this.tactil = true;
    this.raton = { x: 0, y: 0 };
    const f = 2 * MathUtils.radToDeg(Math.atan(this.medio(this.metaZoom).y));
    this.arrastre.x += dx * f;
    this.arrastre.y += dy * f;
    this.limitar();
  }

  /** Two fingers: multiplies the zoom keeping still the point (x, y), from -1 to 1. */
  acercar(por: number, x: number, y: number) {
    this.tactil = true;
    const a = this.medio(this.metaZoom);
    this.metaZoom = MathUtils.clamp(this.metaZoom * por, this.estacion === 'lectura' ? 1 : 0.75, this.estacion === 'lectura' ? 3 : 4);
    const b = this.medio(this.metaZoom);
    const g = (t: number) => MathUtils.radToDeg(Math.atan(t));
    this.arrastre.x += g(x * b.x) - g(x * a.x);
    this.arrastre.y += g(y * a.y) - g(y * b.y);
    this.limitar();
  }

  /** Places the lens. Returns whether it is still moving. */
  paso(dt: number): boolean {
    const t = this.act;
    const meta = { x: -this.raton.x * t.giro + this.arrastre.x, y: -this.raton.y * t.alza + this.arrastre.y };
    const f = 1 - Math.exp(-dt * (this.tocando ? 32 : this.tactil ? 8 : 5));
    this.giro.x += (meta.x - this.giro.x) * f;
    this.giro.y += (meta.y - this.giro.y) * f;
    this.zoom += (this.metaZoom - this.zoom) * f;
    const c = this.lente;
    c.position.copy(t.pos);
    c.lookAt(t.mira);
    let giro = this.giro.x;
    if (this.tactil && t.riel) {
      const x = t.pos.x - grados(giro) * t.riel.d;
      c.position.x = MathUtils.clamp(x, t.riel.de, t.riel.a);
      giro = MathUtils.radToDeg(Math.atan((c.position.x - x) / t.riel.d));
    }
    c.rotateOnWorldAxis(v(0, 1, 0), grados(giro));
    c.rotateX(grados(this.giro.y));
    if (!this.tactil) c.translateX(-this.giro.x * 0.003);
    c.fov = 2 * MathUtils.radToDeg(Math.atan(this.medio(this.zoom).y));
    c.updateProjectionMatrix();
    c.updateMatrixWorld(); // taps are cast from here even when no frame follows
    return Math.abs(meta.x - this.giro.x) + Math.abs(meta.y - this.giro.y) + Math.abs(this.metaZoom - this.zoom) > 0.01;
  }
}
