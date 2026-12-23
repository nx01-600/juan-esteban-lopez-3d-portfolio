import { CanvasTexture, CircleGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import type { persona as Persona } from '../../data/persona';

type Datos = typeof Persona;
interface Enlace { x: number; y: number; w: number; h: number; href: string }
interface Nota { x: number; y: number; w: number; h: number; giro: number; fondo: string; tinta: string; dibujar: (p: Pluma) => void }

const PX = 2600; // pixeles por metro

class Pluma {
  enlaces: Enlace[] = [];
  y = 0;
  constructor(readonly c: CanvasRenderingContext2D, readonly w: number, readonly h: number, private letra: string, private mono: string, readonly m: number) { this.y = m; }
  texto(t: string, tam: number, { peso = 400, color = '#2F2E2B', mono = false, alto = 1.25, href = '' } = {}) {
    const c = this.c;
    c.font = `${peso} ${tam}px ${mono ? this.mono : this.letra}`;
    c.fillStyle = color;
    c.textBaseline = 'top';
    let linea = '';
    const lineas: string[] = [];
    for (const p of t.split(' ')) {
      const n = linea ? `${linea} ${p}` : p;
      if (c.measureText(n).width > this.w - 2 * this.m && linea) { lineas.push(linea); linea = p; } else linea = n;
    }
    lineas.push(linea);
    for (const l of lineas) {
      c.fillText(l, this.m, this.y);
      if (href) {
        const w = c.measureText(l).width;
        c.fillRect(this.m, this.y + tam * 1.06, w, Math.max(2, tam * 0.05));
        this.enlaces.push({ x: (this.m - 14) / this.w, y: (this.y - 12) / this.h, w: (w + 28) / this.w, h: (tam + 30) / this.h, href });
      }
      this.y += tam * alto;
    }
  }
}

/** Notas del pizarrón, dibujadas con los mismos datos de la página. */
export async function crearNotas(d: Datos) {
  const css = getComputedStyle(document.documentElement);
  const letra = css.getPropertyValue('--letra') || 'sans-serif';
  const mono = css.getPropertyValue('--mono') || 'monospace';
  await Promise.all([`700 40px ${letra}`, `400 40px ${letra}`, `400 40px ${mono}`].map((f) => document.fonts.load(f).catch(() => null)));

  const T = '#9A4A2C';
  const notas: Nota[] = [
    { x: 0.44, y: 1.625, w: 0.44, h: 0.31, giro: 0.012, fondo: '#FAF7F2', tinta: T, dibujar: (p) => {
      p.texto(d.nombre, 132, { peso: 800, color: T, alto: 1.02 });
      p.y += 22;
      p.texto(d.oficio, 54, { peso: 600 });
      p.y += 18;
      p.texto(d.presentacion, 49, { alto: 1.36 });
    } },
    { x: 0.83, y: 1.61, w: 0.24, h: 0.3, giro: -0.03, fondo: '#FFFFFF', tinta: '#2F2E2B', dibujar: (p) => {
      p.c.fillStyle = '#D9CFC0';
      p.c.fillRect(p.m, p.m, p.w - 2 * p.m, p.h * 0.72);
      p.y = p.h * 0.4;
      p.c.textAlign = 'left';
      p.texto('Foto pendiente', 36, { mono: true, color: '#5F5A52' });
      p.y = p.h * 0.84;
      p.texto(d.ciudad, 38, { peso: 500 });
    } },
    { x: 0.4, y: 1.195, w: 0.36, h: 0.36, giro: -0.016, fondo: '#CF8E6E', tinta: '#2F2E2B', dibujar: (p) => {
      p.texto('Contacto', 92, { peso: 700, color: '#2B1810' });
      p.y += 26;
      for (const v of d.vias) {
        p.texto(v.nombre, 36, { mono: true, color: '#4A2413' });
        p.texto(v.texto, 60, { peso: 600, color: '#2B1810', href: v.href, alto: 1.75 });
      }
    } },
    { x: 0.8, y: 1.24, w: 0.32, h: 0.27, giro: 0.022, fondo: '#EEE3CF', tinta: '#2F2E2B', dibujar: (p) => {
      p.texto('Lo que hago', 80, { peso: 700, color: T });
      p.y += 18;
      for (const h of d.hace) p.texto(h, 43, { alto: 1.55 });
    } },
    { x: 0.79, y: 1.025, w: 0.26, h: 0.1, giro: -0.012, fondo: T, tinta: '#FAF7F2', dibujar: (p) => {
      p.texto('Hoja de vida', 60, { peso: 700, color: '#FAF7F2', href: d.cv ?? '' });
      p.y += 14;
      p.texto(d.cv ? 'Abrir el PDF' : 'Disponible pronto', 34, { mono: true, color: '#F1D9CC' });
    } },
  ];

  const grupo = new Group();
  for (const [i, n] of notas.entries()) {
    const l = document.createElement('canvas');
    l.width = Math.round(n.w * PX);
    l.height = Math.round(n.h * PX);
    const c = l.getContext('2d')!;
    c.fillStyle = n.fondo;
    c.fillRect(0, 0, l.width, l.height);
    const p = new Pluma(c, l.width, l.height, letra, mono, 56);
    n.dibujar(p);
    // La luz de la sala cae desde arriba: se imita con un velo cálido
    const luz = c.createLinearGradient(0, 0, 0, l.height);
    luz.addColorStop(0, 'rgb(60 38 22 / .06)');
    luz.addColorStop(1, 'rgb(60 38 22 / .2)');
    c.fillStyle = luz;
    c.fillRect(0, 0, l.width, l.height);
    const t = new CanvasTexture(l);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    const m = new Mesh(new PlaneGeometry(n.w, n.h), new MeshBasicMaterial({ map: t, toneMapped: false }));
    m.position.set(n.x, n.y, 0.042 + i * 0.0012);
    m.rotation.z = n.giro;
    m.userData.enlaces = p.enlaces;
    const s = new Mesh(new PlaneGeometry(n.w + 0.012, n.h + 0.012), new MeshBasicMaterial({ color: '#1a120c', transparent: true, opacity: 0.28, depthWrite: false }));
    s.position.set(n.x + 0.004, n.y - 0.006, 0.0415 + i * 0.0012);
    s.rotation.z = n.giro;
    s.userData.sombra = true;
    const iman = new Mesh(new CircleGeometry(0.0095, 24), new MeshBasicMaterial({ color: '#1d1a18', toneMapped: false }));
    iman.position.set(n.x, n.y + n.h / 2 - 0.013, 0.0425 + i * 0.0012);
    grupo.add(s, m, iman);
  }
  return grupo;
}

/** Enlace bajo un punto (u, v) de una nota, si lo hay. */
export const enlaceEn = (o: { userData: { enlaces?: Enlace[] } }, u: number, v: number) =>
  o.userData.enlaces?.find((e) => u >= e.x && u <= e.x + e.w && 1 - v >= e.y && 1 - v <= e.y + e.h)?.href;
