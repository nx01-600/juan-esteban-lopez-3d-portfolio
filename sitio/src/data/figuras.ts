import type { ImageMetadata } from 'astro';
import type { Figura } from './cuadernitos';

const archivos = import.meta.glob<{ default: ImageMetadata }>('../assets/*/*.webp', { eager: true });

/** Imágenes de un cuaderno: `dib` para planos y diagramas, `foto` para fotos y renders. */
export const de = (slug: string) => {
  const img = (nombre: string): ImageMetadata => {
    const m = archivos[`../assets/${slug}/${nombre}.webp`];
    if (!m) throw new Error(`Falta la imagen ${slug}/${nombre}`);
    return m.default;
  };
  const dib = (nombre: string, alt: string, titulo?: string, texto?: string): Figura => ({ src: img(nombre), alt, titulo, texto, dibujo: true });
  const foto = (nombre: string, alt: string, titulo?: string, texto?: string): Figura => ({ src: img(nombre), alt, titulo, texto });
  return { img, dib, foto };
};
