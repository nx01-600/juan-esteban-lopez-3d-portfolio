import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('edificio-residencial');

export const edificioResidencial: Cuadernito = {
  slug: 'edificio-residencial',
  numero: '04',
  categoria: 'unoauno',
  titulo: 'Edificio residencial',
  corto: 'Edificio residencial',
  detalle: 'Vivienda en altura',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Cuatro pisos en 6,66 metros de frente, con luz para cada apartamento.',
    parrafos: [
      'Un lote angosto entre vecinos obliga a escarbar la luz. Varios vacíos y un patio bajan por el edificio e iluminan cocinas, salas y dormitorios.',
      'Se resolvió completo: arquitectura, estructura, redes y renders salen del mismo modelo.',
    ],
    ficha: [
      ['Medidas', '6,66 × 16,19 m entre ejes'],
      ['Niveles', 'Cuatro'],
      ['Programa', 'Garaje y apartamentos de dos dormitorios'],
      ['Alcance', 'Diseño, planos, estructura, redes y renders'],
      ['Diseño, planos y renders', 'Juan Esteban López, UNO A UNO'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('r-05', 'Render frontal del edificio entre sus vecinos.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Dos apartamentos por piso', disposicion: 'dos',
        figuras: [
          dib('axo-1', 'Axonometría del primer nivel con garaje y un apartamento.', 'Primer nivel', 'Garaje al frente, apartamento atrás.'),
          dib('axo-2', 'Axonometría del segundo nivel con dos apartamentos.', 'Piso tipo', 'Uno al frente y otro atrás.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Buscar la luz', disposicion: 'una',
        figuras: [
          dib('corte-pl', 'Corte en perspectiva a lo largo del edificio.', undefined, 'Los vacíos parten el edificio y dejan bajar la luz hasta el patio.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Estructura', disposicion: 'una',
        figuras: [
          dib('estructura', 'Plantas de cimentación y entrepisos.', undefined, 'Tres ejes a lo ancho, cinco a lo largo. Las vigas rodean cada vacío.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'La escalera', disposicion: 'par',
        figuras: [
          foto('escalera', 'Modelo de la escalera en concreto con baranda de vidrio.', 'La pieza'),
          dib('corte-pe', 'Corte en perspectiva por la escalera.', 'En el edificio'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Lo que no se ve', disposicion: 'dos',
        figuras: [
          foto('cielo', 'Modelo de la estructura del cielo raso del segundo nivel.', 'Cielo raso', 'La estructura deja libres los vacíos.'),
          foto('redes', 'Modelo de las redes hidráulicas y sanitarias.', 'Redes', 'Todo baja por los mismos ductos.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Primer nivel y piso tipo', disposicion: 'par',
        figuras: [
          dib('planta-1', 'Planta del primer nivel.', 'Primer nivel'),
          dib('planta-2', 'Planta del segundo nivel.', 'Segundo nivel'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Corte longitudinal', disposicion: 'una',
        figuras: [
          dib('corte-l', 'Corte longitudinal B-B.', undefined, 'Cuatro pisos bajo una cubierta a dos aguas.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Corte y fachada', disposicion: 'par',
        figuras: [
          dib('corte-t', 'Corte transversal A-A.', 'Corte transversal'),
          dib('fachada', 'Fachada principal con niveles y materiales.', 'Fachada'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Probar la fachada', disposicion: 'par',
        figuras: [
          foto('r-01', 'Primer render del edificio, sin vecinos.', 'Primera imagen'),
          foto('r-06', 'Render lateral del edificio con sus vecinos.', 'Con su calle'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La sala', disposicion: 'una',
        figuras: [
          foto('r-08', 'Render de la sala de un apartamento con luz cálida.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La cocina', disposicion: 'una',
        figuras: [
          foto('r-07', 'Render de la cocina con barra y luz cálida.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Descanso', disposicion: 'par',
        figuras: [
          foto('r-09', 'Render de un dormitorio con lámpara de mesa.', 'Dormitorio'),
          foto('r-10', 'Render de un dormitorio con clóset integrado.', 'Clóset integrado'),
        ],
      },
      { tipo: 'contratapa' },
    ],
  },
};
