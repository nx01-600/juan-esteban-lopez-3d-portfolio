import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('vivienda-colectiva');

export const viviendaColectiva: Cuadernito = {
  slug: 'vivienda-colectiva',
  numero: '04',
  categoria: 'universidad',
  titulo: 'Vivienda colectiva de uso mixto',
  corto: 'Vivienda colectiva',
  detalle: 'Semestre IV',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Dos torres sobre una plataforma comercial. Donde no se puede construir, se abre un parque.',
    parrafos: [
      'El lote es un triángulo en el centro de Pereira. Una franja de lleno antrópico impide construir en uno de sus bordes: el proyecto la vuelve espacio público, con árboles, recorridos y sitios para quedarse.',
      'Abajo hay comercio. Arriba, las viviendas se escalonan, y cada retroceso se vuelve balcón o terraza.',
    ],
    ficha: [
      ['Lugar', 'Centro de Pereira, Risaralda'],
      ['Curso', 'Proyectos 4, 2024-II'],
      ['Lote', '2.732 m²'],
      ['Programa', 'Comercio, vivienda y espacio público'],
      ['En equipo con', 'David Santiago Silva'],
      ['Análisis de la manzana', 'También con Juan José Ortiz'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('maqueta-1', 'Maqueta de las dos torres a contraluz, al atardecer.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'La manzana', disposicion: 'una',
        figuras: [
          dib('manzana', 'Plano de llenos y vacíos de la manzana triangular.', undefined, 'Llenos en gris, vacíos en blanco. Los vacíos se juntan sobre la diagonal, justo en la zona del lleno antrópico.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Reglas para ocupar el lote', disposicion: 'una',
        figuras: [
          dib('criterios', 'Planta del lote con la edificación, los retiros y el espacio público propuesto.', undefined, 'El edificio toma la forma del lote y se retira de la diagonal. Esa misma línea separa las dos torres.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'El volumen, cuatro veces', disposicion: 'cuatro',
        figuras: [
          dib('fase-1', 'Primer volumen escalonado sobre la plataforma.', '1', 'La plataforma toma la forma del lote y el edificio se escalona.'),
          dib('fase-2', 'Volumen con balcones que salen de cada nivel.', '2', 'Se modula y salen balcones en cada piso.'),
          dib('fase-3', 'Volumen con retrocesos en lugar de voladizos.', '3', 'Los balcones pasan a ser retrocesos, para respetar la calle.'),
          dib('fase-4', 'Volumen partido en dos torres.', '4', 'Se parte en dos torres y cumple el índice.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Pensado a mano', disposicion: 'una',
        figuras: [
          foto('mano', 'Perspectiva a mano alzada de las dos torres sobre la plataforma.', undefined, 'Perspectiva a mano alzada, cuando las dos torres ya estaban claras.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Qué va en cada parte', disposicion: 'una',
        figuras: [
          dib('usos', 'Volumen con los usos en tonos distintos.', undefined, 'Piedra: comercio y zonas comunes. Terracota: vivienda. Arena: la cubierta que se puede recorrer.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Bajo tierra', disposicion: 'una',
        figuras: [
          dib('parqueadero', 'Planta del sótano de parqueaderos.', undefined, 'Los carros entran por la calle más tranquila y quedan en dos sótanos.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Planta comercial', disposicion: 'una',
        figuras: [
          dib('comercio', 'Planta del nivel de acceso con locales y arborización.', undefined, 'Los locales dan a la calle. La hilera de árboles dibuja la franja que no se construye.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Planta de vivienda', disposicion: 'una',
        figuras: [
          dib('torres', 'Planta de vivienda con las dos torres y sus terrazas.', undefined, 'Las viviendas rodean un vacío central y se abren hacia la diagonal.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Cortes', disposicion: 'dos',
        figuras: [
          dib('corte-l', 'Corte longitudinal con las torres, la plataforma y los sótanos.', 'Longitudinal', 'Las terrazas bajan hasta la plataforma.'),
          dib('corte-t', 'Corte transversal con el desnivel del lote.', 'Transversal'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Fachadas', disposicion: 'dos',
        figuras: [
          dib('este', 'Fachada oriental de las dos torres.', 'Este'),
          dib('oeste', 'Fachada occidental de las dos torres.', 'Oeste'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'El edificio', disposicion: 'una',
        figuras: [
          foto('render', 'Render de las dos torres con sus quiebrasoles verticales.', undefined, 'Los elementos verticales marcan las torres; las terrazas bajan el peso del conjunto.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La maqueta', disposicion: 'una',
        figuras: [
          foto('maqueta-2', 'Maqueta blanca de las torres escalonadas sobre la plataforma.'),
        ],
      },
      { tipo: 'contratapa' },
    ],
  },
};
