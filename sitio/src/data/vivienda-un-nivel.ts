import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('vivienda-un-nivel');

export const viviendaUnNivel: Cuadernito = {
  slug: 'vivienda-un-nivel',
  numero: '01',
  categoria: 'unoauno',
  titulo: 'Vivienda en un nivel',
  corto: 'Vivienda en un nivel',
  detalle: 'Vivienda',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Una casa que se cierra a la calle y se abre entera al jardín.',
    parrafos: [
      'Toda la vida de la casa pasa en un solo piso. La sala, el comedor y la cocina son un mismo espacio de 48 m² que sale a la terraza por un ventanal.',
      'Las alcobas quedan al otro lado, detrás de un hall corto con patio propio.',
    ],
    ficha: [
      ['Lote', '17,40 × 23,50 m'],
      ['Área útil interior', '122,59 m²'],
      ['Programa', 'Tres alcobas, zona social, terraza y jacuzzi'],
      ['Alcance', 'Diseño, planos, estructura y renders'],
      ['Diseño, planos y renders', 'Juan Esteban López, UNO A UNO'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('r-03', 'Render de la fachada del jardín con la pérgola y la terraza.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Casa por capas', disposicion: 'una',
        figuras: [
          dib('axo', 'Axonometría explotada con cubierta, estructura, muros y piso.', undefined, 'Cubierta, estructura, muros y piso. Se separan para entender cómo arma la casa.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Medir todo', disposicion: 'una',
        figuras: [
          dib('constructiva', 'Planta constructiva con cotas de cada recinto.', undefined, 'La planta con la que se construye: cotas libres, vanos y retiros.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Cómo se sostiene', disposicion: 'par',
        figuras: [
          dib('cimientos', 'Planta estructural de cimentación.', 'Cimentación'),
          dib('vigas', 'Planta estructural de cubierta.', 'Cubierta'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'El techo', disposicion: 'una',
        figuras: [
          dib('cubiertas', 'Planta de cubiertas con pendientes y pérgola.', undefined, 'Cuatro planos de cubierta y la pérgola sobre la terraza.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Planta', disposicion: 'una',
        figuras: [
          dib('planta', 'Planta arquitectónica amoblada con jardín y antejardín.', undefined, 'Lo social mira al jardín del fondo. Las alcobas se apartan del ruido.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Cortes', disposicion: 'dos',
        figuras: [
          dib('corte-t', 'Corte transversal A-A.', 'Transversal', 'La zona social es más alta que las alcobas.'),
          dib('corte-l', 'Corte longitudinal B-B.', 'Longitudinal'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Calle y jardín', disposicion: 'dos',
        figuras: [
          dib('sur', 'Fachada sur, la principal.', 'Hacia la calle', 'Más muro, pocos vanos.'),
          dib('norte', 'Fachada norte, la posterior.', 'Hacia el jardín', 'Casi todo vidrio.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Los costados', disposicion: 'dos',
        figuras: [
          dib('oriente', 'Fachada oriental.', 'Oriente'),
          dib('occidente', 'Fachada occidental.', 'Occidente'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Adentro', disposicion: 'dos',
        figuras: [
          foto('r-05b', 'Render del comedor y la sala con vista al jardín.', 'Hacia el jardín'),
          foto('r-05', 'Render de la sala con la cocina al fondo.', 'Hacia la cocina'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La casa en su esquina', disposicion: 'una',
        figuras: [
          foto('r-06', 'Render aéreo de la casa con su cubierta y el jardín.', undefined, 'Desde arriba se lee cómo la casa se parte en volúmenes.'),
        ],
      },
      { tipo: 'contratapa' },
    ],
  },
};
