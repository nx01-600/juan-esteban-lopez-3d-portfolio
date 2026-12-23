import { CanvasTexture, CircleGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import type { persona as Persona } from '../../data/persona';

type Datos = typeof Persona;
interface Enlace { x: number; y: number; w: number; h: number; href: string }
interface Nota { x: number; y: number; w: number; h: number; fondo: string; dibujar: (p: Pluma) => void }

const PX = 2600; // pixeles por metro
const [NOCHE, ARCILLA, BRASA, HUMO] = ['#17100C', '#A34A29', '#F4A07C', '#D8CBC1'];
let letra = 'sans-serif';

class Pluma {
  enlaces: Enlace[] = [];
  y: number;
  constructor(readonly c: CanvasRenderingContext2D, readonly w: number, readonly h: number, readonly m: number) { this.y = m; }
  /** Escribe con salto de línea y baja el cursor. */
  texto(t: string, tam: number, { peso = 600, color = '#fff', alto = 1.2, href = '' } = {}) {
    const c = this.c;
    c.font = `${peso} ${tam}px ${letra}`;
    c.fillStyle = color;
    c.textBaseline = 'top';
    let linea = '';
    const lineas: string[] = [];
    for (const p of t.split(' ')) {
      const n = linea ? `${linea} ${p}` : p;
      if (c.measureText(n).width > this.w - 2 * this.m && linea) { lineas.push(linea); linea = p; } else linea = n;
    }
    for (const l of [...lineas, linea]) {
      c.fillText(l, this.m, this.y);
      if (href) {
        const w = c.measureText(l).width;
        c.fillRect(this.m, this.y + tam * 1.12, w, Math.max(3, tam * 0.045));
        this.enlaces.push({ x: (this.m - 16) / this.w, y: (this.y - 14) / this.h, w: (w + 32) / this.w, h: (tam * 1.2 + 28) / this.h, href });
      }
      this.y += tam * alto;
    }
  }
}

const plano = (l: HTMLCanvasElement) => {
  const t = new CanvasTexture(l);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** Sombra suave, como la de una tarjeta apenas separada del tablero. */
function sombraSuave() {
  const l = document.createElement('canvas');
  l.width = l.height = 256;
  const c = l.getContext('2d')!;
  c.filter = 'blur(13px)';
  c.fillStyle = '#0d0705';
  c.fillRect(30, 30, 196, 196);
  return new MeshBasicMaterial({ map: new CanvasTexture(l), transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false });
}

function iman() {
  const l = document.createElement('canvas');
  l.width = l.height = 64;
  const c = l.getContext('2d')!;
  const g = c.createRadialGradient(24, 20, 2, 32, 32, 32);
  g.addColorStop(0, '#f6d9b0');
  g.addColorStop(0.35, '#b98a55');
  g.addColorStop(1, '#4c301a');
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  return new MeshBasicMaterial({ map: plano(l), toneMapped: false });
}

export async function crearNotas(d: Datos) {
  letra = getComputedStyle(document.documentElement).getPropertyValue('--titular') || letra;
  await Promise.all([700, 600].map((p) => document.fonts.load(`${p} 40px ${letra}`).catch(() => null)));

  const notas: Nota[] = [
    { x: 0.445, y: 1.6, w: 0.47, h: 0.37, fondo: NOCHE, dibujar: (p) => {
      p.texto(d.nombre, 186, { peso: 700, alto: 0.94 });
      p.y += 34;
      p.texto(d.presentacion, 57, { alto: 1.32, color: HUMO });
    } },
    { x: 0.845, y: 1.6, w: 0.27, h: 0.37, fondo: '#FFFFFF', dibujar: (p) => {
      // Espacio de la foto: mientras llega, sus iniciales
      const m = 34;
      p.c.fillStyle = ARCILLA;
      p.c.fillRect(m, m, p.w - 2 * m, p.h - 2 * m - 104);
      p.c.font = `700 330px ${letra}`;
      p.c.fillStyle = '#fff';
      p.c.textAlign = 'center';
      p.c.textBaseline = 'middle';
      p.c.fillText('JE', p.w / 2, (p.h - 104) / 2 + 26);
      p.c.textAlign = 'left';
      p.y = p.h - 108;
      p.texto(d.ciudad, 54, { peso: 700, color: NOCHE });
    } },
    { x: 0.445, y: 1.18, w: 0.47, h: 0.4, fondo: ARCILLA, dibujar: (p) => {
      p.texto('Contacto', 128, { peso: 700, alto: 1.12 });
      p.y += 26;
      for (const v of d.vias) {
        const y = p.y;
        p.texto(v.nombre, 44, { color: '#FFD9C7' });
        p.y = y + 50;
        p.texto(v.texto, 82, { peso: 700, href: v.href });
        p.y = y + 178;
      }
    } },
    { x: 0.845, y: 1.235, w: 0.27, h: 0.29, fondo: '#F7F2EC', dibujar: (p) => {
      p.texto('Lo que hago', 92, { peso: 700, color: ARCILLA, alto: 1.2 });
      p.y += 12;
      for (const h of d.hace) p.texto(h, 50, { alto: 1.24, color: NOCHE, peso: 700 });
    } },
    { x: 0.845, y: 1.03, w: 0.27, h: 0.1, fondo: NOCHE, dibujar: (p) => {
      p.y = 50;
      p.texto('Hoja de vida', 84, { peso: 700, href: d.cv ?? '', alto: 1.1 });
      p.texto(d.cv ? 'Abrir el PDF' : 'Muy pronto', 48, { color: BRASA });
    } },
  ];

  const grupo = new Group();
  const [sombra, metal] = [sombraSuave(), iman()];
  for (const n of notas) {
    const l = document.createElement('canvas');
    l.width = Math.round(n.w * PX);
    l.height = Math.round(n.h * PX);
    const c = l.getContext('2d')!;
    c.fillStyle = n.fondo;
    c.fillRect(0, 0, l.width, l.height);
    const p = new Pluma(c, l.width, l.height, 62);
    n.dibujar(p);
    // La luz de la sala cae desde arriba
    const luz = c.createLinearGradient(0, 0, 0, l.height);
    luz.addColorStop(0, 'rgb(255 214 176 / .1)');
    luz.addColorStop(1, 'rgb(30 16 8 / .16)');
    c.fillStyle = luz;
    c.fillRect(0, 0, l.width, l.height);
    const m = new Mesh(new PlaneGeometry(n.w, n.h), new MeshBasicMaterial({ map: plano(l), toneMapped: false }));
    m.position.set(n.x, n.y, 0.044);
    m.userData.enlaces = p.enlaces;
    const s = new Mesh(new PlaneGeometry(n.w * 1.26, n.h * 1.26), sombra);
    s.position.set(n.x + 0.003, n.y - 0.012, 0.0415);
    const i = new Mesh(new CircleGeometry(0.0085, 32), metal);
    i.position.set(n.x + n.w / 2 - 0.02, n.y + n.h / 2 - 0.02, 0.046);
    grupo.add(s, m, i);
  }
  return grupo;
}

/** Placas de la librería, en el canto de cada repisa. */
export function crearRotulos() {
  const g = new Group();
  for (const [t, y, z] of [['Universidad', 1.531, 1.735], ['UNO A UNO', 1.131, 1.8725]] as const) {
    const l = document.createElement('canvas');
    [l.width, l.height] = [1024, 176];
    const c = l.getContext('2d')!;
    c.fillStyle = '#120D0A';
    c.fillRect(0, 0, l.width, l.height);
    c.fillStyle = '#fff';
    c.font = `700 128px ${letra}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(t, 512, 100);
    const m = new Mesh(new PlaneGeometry(0.16, 0.0275), new MeshBasicMaterial({ map: plano(l), toneMapped: false }));
    m.position.set(1.926, y, z);
    m.rotation.y = -Math.PI / 2;
    g.add(m);
  }
  return g;
}

/** Enlace bajo un punto (u, v) de una nota, si lo hay. */
export const enlaceEn = (o: { userData: { enlaces?: Enlace[] } }, u: number, v: number) =>
  o.userData.enlaces?.find((e) => u >= e.x && u <= e.x + e.w && 1 - v >= e.y && 1 - v <= e.y + e.h)?.href;
