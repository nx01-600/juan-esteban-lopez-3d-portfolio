import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('ejercicio-colectivo');

export const ejercicioColectivo: Cuadernito = {
  slug: 'ejercicio-colectivo',
  numero: '07',
  categoria: 'universidad',
  titulo: 'Ejercicio colectivo',
  corto: 'Colectivo',
  detalle: 'Semestre VII',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Una discoteca resuelta en una sola lámina, a mano.',
    parrafos: [
      'Es un ejercicio de toda la carrera: cada estudiante recibe el mismo predio y resuelve forma, función, técnica y contexto en una hoja.',
      'El tema fue una discoteca entre dos edificios vecinos. La norma puso el tamaño; el resto se pensó con lápiz.',
    ],
    ficha: [
      ['Lugar', 'Predio de esquina, Pereira'],
      ['Curso', 'Colectivo, 2026-I'],
      ['Índice de ocupación', '80 %'],
      ['Índice de construcción', '2'],
      ['Técnica', 'Lápiz y color sobre papel'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('modelo-3', 'Modelo digital de la discoteca con cubierta plegada y terrazas.', 'La idea, llevada a modelo. Lo que sigue es la lámina.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'El predio', disposicion: 'una',
        figuras: [
          dib('predio', 'Plano del predio con sus medidas y los dos edificios vecinos.', undefined, 'Una esquina de unos 20 por 20 metros, con vecinos de dos y tres pisos.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Memoria de forma', disposicion: 'una',
        figuras: [
          dib('forma', 'Tres dibujos a mano: un bloque, dos volúmenes escalonados y la cubierta plegada.', undefined, 'Un bloque, un segundo volumen que se retira y una cubierta que se pliega.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Contexto y técnica', disposicion: 'dos',
        figuras: [
          dib('contexto', 'Dibujo a mano del volumen con el recorrido del sol.', 'Contexto', 'El sol cruza sobre el volumen escalonado.'),
          dib('tecnica', 'Dibujo a mano de la unión estructural y un detalle de muro.', 'Técnica', 'La unión de la estructura y las capas del muro.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Memoria de función', disposicion: 'una',
        figuras: [
          dib('funcion', 'Dos plantas de zonas con su cuadro de áreas escrito a mano.', undefined, 'Cada piso se reparte por zonas y cada zona lleva su área.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La lámina completa', disposicion: 'una',
        figuras: [
          foto('lamina', 'Lámina completa a mano con memorias, plantas, corte y fachada.', undefined, 'Todo el proyecto en una hoja.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Del papel al modelo', disposicion: 'progreso',
        texto: 'Los tres pasos del dibujo, modelados después para este portafolio.',
        figuras: [
          dib('modelo-1', 'Modelo del bloque inicial.', '1. Bloque'),
          dib('modelo-2', 'Modelo de los dos volúmenes escalonados.', '2. Escalón'),
          dib('modelo-3', 'Modelo con la cubierta plegada y las terrazas.', '3. Pliegue'),
        ],
      },
      { tipo: 'contratapa' },
    ],
  },
};
