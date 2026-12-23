import type { ImageMetadata } from 'astro';
import { mirador } from './mirador';
import { viviendaColectiva } from './vivienda-colectiva';
import { laPradera } from './la-pradera';
import { ejeSanMateo } from './eje-san-mateo';
import { ejercicioColectivo } from './ejercicio-colectivo';
import { viviendaUnNivel } from './vivienda-un-nivel';
import { viviendaMedianera } from './vivienda-medianera';
import { casaBogota } from './casa-bogota';
import { edificioResidencial } from './edificio-residencial';
import { museo } from './museo';
import { restaurante } from './restaurante';
import { uva } from './uva';

export type Etapa = 'idea' | 'desarrollo' | 'entrega';
export const ETAPAS: Record<Etapa, string> = { idea: 'La idea', desarrollo: 'Desarrollo', entrega: 'Entrega' };

export interface Figura {
  src: ImageMetadata;
  alt: string;
  titulo?: string;
  texto?: string;
  /** Dibujo sobre blanco: se funde con el papel. */
  dibujo?: boolean;
}

export type Pagina =
  | { tipo: 'tapa' | 'contratapa' | 'ficha' }
  | { tipo: 'imagen'; figura: Figura }
  | {
      tipo: 'hoja';
      etapa: Etapa;
      titulo: string;
      texto?: string;
      disposicion: 'una' | 'dos' | 'par' | 'cuatro' | 'seis' | 'etapas' | 'progreso' | 'collage';
      figuras: Figura[];
    };

export interface Cuadernito {
  slug: string;
  numero: string;
  categoria: 'universidad' | 'unoauno';
  titulo: string;
  corto: string;
  detalle: string;
  /** Sin contenido todavía: se ve la tapa, pero no se abre. */
  contenido?: {
    dibujo: ImageMetadata;
    resumen: string;
    parrafos: string[];
    ficha: [string, string][];
    paginas: Pagina[];
  };
}

const u = (numero: string, slug: string, titulo: string, corto: string, detalle: string): Cuadernito =>
  ({ slug, numero, categoria: 'universidad', titulo, corto, detalle });
const n = (numero: string, slug: string, titulo: string, detalle: string): Cuadernito =>
  ({ slug, numero, categoria: 'unoauno', titulo, corto: titulo, detalle });

export const cuadernitos: Cuadernito[] = [
  museo,
  mirador,
  ejeSanMateo,
  viviendaColectiva,
  restaurante,
  laPradera,
  ejercicioColectivo,
  uva,
  viviendaUnNivel,
  viviendaMedianera,
  casaBogota,
  edificioResidencial,
];
