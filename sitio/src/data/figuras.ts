import type { ImageMetadata } from 'astro';
import type { Figura } from './cuadernitos';

const archivos = import.meta.glob<{ default: ImageMetadata }>('../assets/*/*.webp', { eager: true });

/** Images of a notebook: `dib` for drawings and diagrams, `foto` for photos and renders. */
export const de = (slug: string) => {
  const img = (nombre: string): ImageMetadata => {
    const m = archivos[`../assets/${slug}/${nombre}.webp`];
    if (!m) throw new Error(`Missing image ${slug}/${nombre}`);
    return m.default;
  };
  const dib = (nombre: string, alt: string, titulo?: string, texto?: string): Figura => ({ src: img(nombre), alt, titulo, texto, dibujo: true });
  const foto = (nombre: string, alt: string, titulo?: string, texto?: string): Figura => ({ src: img(nombre), alt, titulo, texto });
  return { img, dib, foto };
};
