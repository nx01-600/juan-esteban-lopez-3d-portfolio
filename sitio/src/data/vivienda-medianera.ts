import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('vivienda-medianera');

export const viviendaMedianera: Cuadernito = {
  slug: 'vivienda-medianera',
  numero: '02',
  categoria: 'unoauno',
  titulo: 'Vivienda medianera',
  corto: 'Vivienda medianera',
  detalle: 'Vivienda',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Una casa de 5,75 metros de frente que respira por un jardín en la mitad.',
    parrafos: [
      'Entre dos muros vecinos solo hay luz por delante y por detrás. Por eso la casa se abre en el centro: un jardín interno ilumina la sala, el comedor y la habitación.',
      'Por fuera es una fachada de teja y portada de piedra. Por dentro, madera, luz cálida y plantas.',
    ],
    ficha: [
      ['Medidas', '5,75 × 15,75 m entre ejes'],
      ['Programa', 'Estudio, zona social y habitación principal'],
      ['Alcance', 'Diseño, planos, estructura y renders'],
      ['Diseño, planos y renders', 'Juan Esteban López, UNO A UNO'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('r-comedor', 'Render del comedor y la cocina junto al jardín interno.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Un jardín en la mitad', disposicion: 'una',
        figuras: [
          dib('axo', 'Axonometría de la casa con el jardín interno en el centro.', undefined, 'El jardín separa lo social de lo privado sin cerrar la vista.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'La casa por capas', disposicion: 'una',
        figuras: [
          dib('explotada', 'Axonometría explotada con cubierta, estructura y muros.', undefined, 'Cubierta, correas, muros y muebles.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Buscar la altura', disposicion: 'una',
        figuras: [
          dib('corte-pl', 'Corte en perspectiva a lo largo de la casa.', undefined, 'La cubierta a dos aguas sube en el centro y la luz entra desde arriba.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'El espacio social', disposicion: 'una',
        figuras: [
          dib('corte-pt', 'Corte en perspectiva por la sala.', undefined, 'Doble altura, viga a la vista y el jardín al lado.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Cómo se sostiene', disposicion: 'una',
        figuras: [
          dib('estructura', 'Plantas de cimentación, vigas y cubierta.', undefined, 'Cimentación, vigas aéreas y cubierta: tres plantas, los mismos ejes.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Planta y cubierta', disposicion: 'par',
        figuras: [
          dib('planta', 'Planta arquitectónica amoblada.', 'Planta'),
          dib('cubiertas', 'Planta de cubiertas con claraboyas.', 'Cubierta'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Cortes', disposicion: 'dos',
        figuras: [
          dib('corte-l', 'Corte longitudinal con materiales.', 'Longitudinal'),
          dib('corte-t', 'Corte transversal con materiales.', 'Transversal'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Fachada', disposicion: 'una',
        figuras: [
          dib('fachada', 'Fachada principal con niveles y materiales.', undefined, 'La portada marca la entrada; el resto es muro, reja y teja.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La cara de la casa', disposicion: 'una',
        figuras: [
          foto('r-fachada', 'Render de la fachada con teja, portada y jardín.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Adentro', disposicion: 'par',
        figuras: [
          foto('r-habitacion', 'Render de la habitación principal con madera y luz cálida.', 'Habitación principal'),
          foto('r-bano', 'Render del baño con claraboya y plantas.', 'Baño'),
        ],
      },
      { tipo: 'contratapa' },
    ],
  },
};
