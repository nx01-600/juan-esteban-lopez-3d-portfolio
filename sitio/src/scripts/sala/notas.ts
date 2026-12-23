import { BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
import papeles from '../../data/pizarron.json';

interface Enlace { x: number; y: number; w: number; h: number; href: string }

const plano = (l: HTMLCanvasElement) => {
  const t = new CanvasTexture(l);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/**
 * The board papers are modeled and baked in Blender (herramientas/notas).
 * Only the invisible hit areas with each paper's links live here.
 */
export function crearNotas() {
  const g = new Group();
  const nada = new MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  for (const p of Object.values(papeles)) {
    const m = new Mesh(new PlaneGeometry(p.w, p.h), nada);
    m.position.set(p.x, p.y, 0.05);
    m.rotation.z = (p.giro * Math.PI) / 180;
    m.userData.enlaces = p.enlaces;
    m.updateMatrixWorld();
    g.add(m);
  }
  return g;
}

/** Library plaques, on the edge of each shelf. */
export async function crearRotulos() {
  const letra = getComputedStyle(document.documentElement).getPropertyValue('--titular') || 'sans-serif';
  await document.fonts.load(`700 40px ${letra}`).catch(() => null);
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

/** Framed UNO A UNO logo, leaning on the filler books to the right of its notebooks. Light is painted in, like the baked room. */
export async function crearCuadro() {
  const [ANCHO, ALTO, FONDO, MARCO] = [0.118, 0.138, 0.012, 0.0075]; // meters
  const PX = 7000; // pixels per meter
  const logo = new Image();
  logo.src = '/sala/unoauno.svg';
  await logo.decode();
  const l = document.createElement('canvas');
  const [w, h, b] = [ANCHO, ALTO, MARCO].map((m) => Math.round(m * PX));
  [l.width, l.height] = [w, h];
  const c = l.getContext('2d')!;
  // Frame: four mitered bars, each with its own light (the strip is above)
  const barras: [string, number[][]][] = [
    ['#6b4a33', [[0, 0], [w, 0], [w - b, b], [b, b]]],
    ['#3d291c', [[0, 0], [b, b], [b, h - b], [0, h]]],
    ['#332217', [[w, 0], [w, h], [w - b, h - b], [w - b, b]]],
    ['#46301f', [[0, h], [b, h - b], [w - b, h - b], [w, h]]],
  ];
  for (const [color, p] of barras) {
    c.fillStyle = color;
    c.beginPath();
    p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  }
  // Paper, logo, and the shadow the frame casts on them
  const [pw, ph] = [w - 2 * b, h - 2 * b];
  c.fillStyle = '#EEE9E1';
  c.fillRect(b, b, pw, ph);
  const lw = pw * 0.7;
  const lh = (lw * logo.naturalHeight) / logo.naturalWidth;
  c.drawImage(logo, b + (pw - lw) / 2, b + (ph - lh) / 2, lw, lh);
  c.save();
  c.beginPath();
  c.rect(b, b, pw, ph);
  c.clip();
  c.shadowColor = 'rgb(20 10 4 / .75)';
  c.shadowBlur = 26;
  c.shadowOffsetY = 12;
  c.lineWidth = 8;
  c.strokeStyle = '#2a1b12';
  c.strokeRect(b - 4, b - 4, pw + 8, ph + 8);
  c.restore();
  c.globalCompositeOperation = 'multiply';
  const luz = c.createLinearGradient(0, 0, 0, h);
  luz.addColorStop(0, '#f3d6b4');
  luz.addColorStop(1, '#b08e70');
  c.fillStyle = luz;
  c.fillRect(0, 0, w, h);

  const g = new Group();
  const canto = new MeshBasicMaterial({ color: '#241710', toneMapped: false });
  const caja = new Mesh(new BoxGeometry(ANCHO, ALTO, FONDO).translate(0, ALTO / 2, -FONDO / 2), canto);
  const frente = new Mesh(new PlaneGeometry(ANCHO, ALTO).translate(0, ALTO / 2, 0.0002), new MeshBasicMaterial({ map: plano(l), toneMapped: false }));
  const cuadro = new Group().add(caja, frente);
  cuadro.rotation.x = -0.26;

  // Soft shadow on the shelf
  const s = document.createElement('canvas');
  [s.width, s.height] = [256, 128];
  const o = s.getContext('2d')!;
  o.filter = 'blur(14px)';
  o.fillStyle = '#000';
  o.fillRect(36, 36, 184, 56);
  const sombra = new Mesh(new PlaneGeometry(ANCHO * 1.4, 0.075), new MeshBasicMaterial({ map: plano(s), transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.set(0, 0.0004, -0.012);
  g.add(cuadro, sombra);
  g.position.set(1.972, 1.1505, 2.012);
  g.rotation.y = -Math.PI / 2;
  return g;
}

/** Link under a point (u, v) of a note, if any. */
export const enlaceEn = (o: { userData: { enlaces?: Enlace[] } }, u: number, v: number) => {
  const e = o.userData.enlaces ?? [];
  if (e.length && e.every((x) => x.href === e[0].href)) return e[0].href; // a single destination: the whole paper opens it
  return e.find((x) => u >= x.x && u <= x.x + x.w && 1 - v >= x.y && 1 - v <= x.y + x.h)?.href;
};
