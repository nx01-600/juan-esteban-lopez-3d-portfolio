import { CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three';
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

/** Link under a point (u, v) of a note, if any. */
export const enlaceEn = (o: { userData: { enlaces?: Enlace[] } }, u: number, v: number) => {
  const e = o.userData.enlaces ?? [];
  if (e.length && e.every((x) => x.href === e[0].href)) return e[0].href; // a single destination: the whole paper opens it
  return e.find((x) => u >= x.x && u <= x.x + x.w && 1 - v >= x.y && 1 - v <= x.y + x.h)?.href;
};
