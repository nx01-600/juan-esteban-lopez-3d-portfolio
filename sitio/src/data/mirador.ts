import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('mirador');

export const mirador: Cuadernito = {
  slug: 'mirador',
  numero: '01',
  categoria: 'universidad',
  titulo: 'Mirador del Salado de Consotá',
  corto: 'Mirador',
  detalle: 'Semestre I',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Volúmenes circulares que se acomodan a la pendiente y vuelven recorrido un hallazgo arqueológico.',
    parrafos: [
      'El mirador está en el Salado de Consotá. El recorrido tiene tres partes: el pabellón de acceso, el sendero que pasa por el hallazgo arqueológico y el mirador, que se abre hacia el parque.',
      'Es mi primer proyecto. Todo se pensó con las manos: cartón, madera y lápiz.',
    ],
    ficha: [
      ['Lugar', 'Salado de Consotá, Pereira'],
      ['Curso', 'Proyectos 1, 2023-I'],
      ['Tema', 'La forma'],
      ['Programa', 'Pabellón, sendero y mirador'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('lado', 'Maqueta final del mirador, con los volúmenes circulares sobre la ladera de cartón.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Primero, mirar', disposicion: 'dos',
        texto: 'Un recorrido por el centro de Pereira para dibujar edificios y empezar a leer sus reglas.',
        figuras: [
          foto('dibujo-1', 'Dibujo a lápiz de la fachada de un edificio en un cuaderno.', 'Del cuaderno'),
          foto('dibujo-2', 'Dibujo a lápiz de un edificio del centro en un cuaderno.', 'Del cuaderno'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Aprender con maquetas', disposicion: 'cuatro',
        figuras: [
          foto('sintesis', 'Maqueta de volúmenes curvos sobre un terreno en curvas de nivel.', 'El terreno', 'Armar la ladera y poner algo sobre ella.'),
          foto('ejes', 'Maqueta de un volumen alargado con planos horizontales.', 'Los ejes', 'Desplazar y sumar a partir de unos ejes dados.'),
          foto('ejes-2', 'Maqueta de volúmenes girados vista desde arriba.', 'Otra salida', 'De la misma base sale una forma distinta.'),
          foto('cubo', 'Maqueta de un cubo descompuesto en niveles.', 'El cubo', 'Descomponerlo hasta volverlo recorrido.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'El primer mirador', disposicion: 'dos',
        texto: 'Rectángulos que giran y se montan uno sobre otro para ganar altura. La vista funcionaba; la circulación no. Esa lección pasó al proyecto final.',
        figuras: [
          foto('primero-1', 'Maqueta del primer mirador vista de frente sobre la ladera.', 'De frente'),
          foto('primero-2', 'Maqueta del primer mirador con el camino que sube.', 'El camino'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Cambiar de idea', disposicion: 'dos',
        figuras: [
          foto('pre-1', 'Maqueta de la primera propuesta, con cubiertas a varias aguas.', 'Antes', 'La primera propuesta no respondía al lote ni a la llegada.'),
          foto('pre-2', 'Maqueta de tres módulos circulares sobre las curvas de nivel.', 'Después', 'Módulos circulares, y el recorrido trazado antes que los volúmenes.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Anteproyecto', disposicion: 'dos',
        texto: 'Ya están todos los volúmenes. Falta corregir la circulación y el mirador.',
        figuras: [
          foto('ante-1', 'Maqueta de anteproyecto vista desde arriba.', 'Desde arriba'),
          foto('ante-2', 'Maqueta de anteproyecto con la entrada y los árboles.', 'La llegada'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Dibujado a mano', disposicion: 'una',
        figuras: [foto('memoria', 'Lámina dibujada a mano con plantas circulares, recorrido, curvas de nivel y fachadas.', undefined, 'Las plantas, el recorrido, el sol sobre la ladera y el ritmo de las fachadas: los listones dan sombra y también sostienen.')],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La misma ladera, tres veces', disposicion: 'progreso',
        texto: 'Tres círculos sueltos, después dos conjuntos y al final un sendero que los une.',
        figuras: [
          foto('pre-2', 'Tres módulos circulares sueltos sobre la ladera.', 'Preanteproyecto'),
          foto('ante-1', 'Dos conjuntos circulares sobre la ladera.', 'Anteproyecto'),
          dib('cenital', 'Vista superior de la maqueta final con el sendero que une los dos conjuntos.', 'Entrega final'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Acceso, sendero, mirador', disposicion: 'una',
        figuras: [dib('lado', 'Maqueta final con el acceso abajo, el sendero y el mirador arriba.', undefined, 'Se entra abajo, se sube por el sendero y el recorrido se abre arriba, hacia el parque.')],
      },
      { tipo: 'contratapa' },
    ],
  },
};
