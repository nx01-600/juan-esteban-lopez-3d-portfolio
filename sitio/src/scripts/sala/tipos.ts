export interface Zona { pagina: number; x: number; y: number; ancho: number; alto: number; titulo?: string; imagen: string }
export interface DatosCuaderno {
  slug: string;
  titulo: string;
  detalle: string;
  resumen: string;
  categoria: 'universidad' | 'unoauno';
  /** Cover, pages and back cover, in order. */
  hojas: string[];
  etapas: { nombre: string; i: number }[];
  zonas: Zona[];
}
