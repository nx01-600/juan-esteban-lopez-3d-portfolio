import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { animar } from './animar';

export type Estacion = 'entrada' | 'escritorio' | 'lectura' | 'libreria' | 'pizarron';
interface Toma { pos: Vector3; mira: Vector3; fov: number; giro: number; alza: number; libre: number }

const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
/** Centro del cuaderno sobre la mesa. */
export const LUGAR = v(-0.52, 0.75, 2.12);
const grados = MathUtils.degToRad;

/** Campo vertical para que `ancho` y `alto` (metros, a `d` metros) quepan en la pantalla. */
const campo = (ancho: number, alto: number, d: number, aspecto: number) => 2 * MathUtils.radToDeg(Math.atan(Math.max(alto, ancho / aspecto) / (2 * d)));

/** `lado`: página que se mira en pantallas verticales (-1 izquierda, 1 derecha, 0 las dos). */
export function toma(e: Estacion, aspecto: number, lado: -1 | 0 | 1): Toma {
  const vertical = aspecto < 0.85;
  switch (e) {
    case 'entrada':
      return { pos: v(0.3, 1.55, 3.88), mira: vertical ? v(-0.2, 1.1, 0.9) : v(0.1, 1.2, 0.6), fov: vertical ? 66 : Math.min(66, campo(1.9, 1.05, 1, aspecto)), giro: 7, alza: 3, libre: 38 };
    case 'escritorio':
      return { pos: v(-0.5, 1.46, 3.02), mira: v(-0.5, 0.83, 1.98), fov: vertical ? 56 : Math.min(60, campo(1.16, 0.65, 1, aspecto)), giro: 6, alza: 3, libre: 45 };
    case 'lectura': {
      const ancho = vertical ? 0.225 : 0.45;
      const alto = vertical ? 0.27 : 0.31;
      const fov = 34;
      const d = Math.max(alto, ancho / aspecto) / (2 * Math.tan(grados(fov / 2)));
      const mira = LUGAR.clone().add(v(vertical ? lado * 0.1 : 0, 0.012, 0));
      return { pos: mira.clone().add(v(0, Math.cos(grados(15)), Math.sin(grados(15))).multiplyScalar(d)), mira, fov, giro: 1.2, alza: 0.8, libre: 0 };
    }
    case 'libreria':
      return { pos: v(0.78, 1.45, 1.95), mira: vertical ? v(2.09, 1.47, 1.79) : v(2.09, 1.47, 1.8), fov: vertical ? 40 : Math.min(60, campo(1.28, 0.72, 1, aspecto)), giro: 6, alza: 4, libre: 14 };
    case 'pizarron':
      return { pos: v(vertical ? 0.45 : 0.98, 1.42, 1.85), mira: v(vertical ? 0.45 : 0.98, vertical ? 1.3 : 1.4, 0), fov: vertical ? 40 : campo(1, 0.56, 1, aspecto), giro: 4, alza: 2.5, libre: 14 };
  }
}

/** Cámara guiada: viaja entre tomas y deja mirar alrededor desde cada una. */
export class Camara {
  readonly lente = new PerspectiveCamera(45, 1, 0.02, 40);
  estacion: Estacion = 'entrada';
  lado: -1 | 0 | 1 = 1;
  raton = { x: 0, y: 0 };
  arrastre = { x: 0, y: 0 };
  private act = toma('entrada', 1.6, 0);
  private giro = { x: 0, y: 0 };
  private viaje = 0;
  viajando = false;

  medir(w: number, h: number) {
    this.lente.aspect = w / h;
    if (!this.viajando) this.act = toma(this.estacion, this.lente.aspect, this.lado);
  }

  async ir(e: Estacion, dura = 1.9) {
    const yo = ++this.viaje;
    const a = this.act;
    this.estacion = e;
    const b = toma(e, this.lente.aspect, this.lado);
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
    if (yo === this.viaje) this.viajando = false;
  }

  arrastrar(dx: number, dy: number) {
    const l = this.act.libre;
    this.arrastre.x = MathUtils.clamp(this.arrastre.x + dx * l * 1.6, -l, l);
    this.arrastre.y = MathUtils.clamp(this.arrastre.y + dy * l * 0.9, -l * 0.4, l * 0.4);
  }

  /** Coloca la lente. Devuelve si sigue moviéndose. */
  paso(dt: number): boolean {
    const t = this.act;
    const meta = { x: -this.raton.x * t.giro + this.arrastre.x, y: -this.raton.y * t.alza + this.arrastre.y };
    const f = 1 - Math.exp(-dt * 5);
    this.giro.x += (meta.x - this.giro.x) * f;
    this.giro.y += (meta.y - this.giro.y) * f;
    const c = this.lente;
    c.position.copy(t.pos);
    c.lookAt(t.mira);
    c.rotateOnWorldAxis(v(0, 1, 0), grados(this.giro.x));
    c.rotateX(grados(this.giro.y));
    c.translateX(-this.giro.x * 0.003);
    c.fov = t.fov;
    c.updateProjectionMatrix();
    return Math.abs(meta.x - this.giro.x) + Math.abs(meta.y - this.giro.y) > 0.01;
  }
}
