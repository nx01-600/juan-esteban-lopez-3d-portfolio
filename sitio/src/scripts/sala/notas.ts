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
 * Los papeles del pizarrón están modelados y horneados en Blender (herramientas/notas).
 * Aquí solo van las zonas sensibles, invisibles, con los enlaces de cada papel.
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

/** Placas de la librería, en el canto de cada repisa. */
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

/** Enlace bajo un punto (u, v) de una nota, si lo hay. */
export const enlaceEn = (o: { userData: { enlaces?: Enlace[] } }, u: number, v: number) =>
  o.userData.enlaces?.find((e) => u >= e.x && u <= e.x + e.w && 1 - v >= e.y && 1 - v <= e.y + e.h)?.href;
