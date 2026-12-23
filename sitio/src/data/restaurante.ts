import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('restaurante');

export const restaurante: Cuadernito = {
  slug: 'restaurante',
  numero: '02',
  categoria: 'universidad',
  titulo: 'Parador restaurante',
  corto: 'Restaurante',
  detalle: 'Semestre II',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Un volumen que se quiebra y gira para separar a quien come de quien trabaja.',
    parrafos: [
      'Es un restaurante de carretera tipo diner, en una zona montañosa de clima cálido y seco. La planta se dobla con el terreno y cada actividad queda en su propio tramo.',
      'Un juego de cubiertas inclinadas le da el carácter: la misma piel sube, baja y cierra las fachadas.',
    ],
    ficha: [
      ['Lugar', 'Parador de carretera'],
      ['Curso', 'Proyectos 2, 2023-II'],
      ['Tema', 'La función'],
      ['Capacidad', '60 a 80 comensales'],
      ['Material', 'Paneles con acabado cortén'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('render', 'Render del restaurante al atardecer con el parqueadero y los árboles.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Dos mundos, un pasillo', disposicion: 'una',
        figuras: [dib('zonas', 'Planta de zonificación en tres tonos: público, circulación y servicio.', undefined, 'Terracota: comensales, heladería, caja y recepción. Piedra: cocina, barra, bodegas, baños y oficina. Arena: la circulación que los une.')],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Quebrar y girar', disposicion: 'una',
        texto: 'Tres operaciones explican el volumen: un quiebre, una rotación y una diagonal que levanta la cubierta.',
        figuras: [dib('operaciones', 'Volumen del restaurante con el quiebre, la rotación y la diagonal señalados.')],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'La forma en cuatro pasos', disposicion: 'cuatro',
        figuras: [
          dib('paso-1', 'Volumen base con cubierta inclinada.', '1', 'Un volumen de diagonales, sin cerramientos.'),
          dib('paso-2', 'El volumen se prolonga hacia atrás.', '2', 'Se prolonga hacia atrás y aparece la ventanería.'),
          dib('paso-3', 'Volumen completo con textura uniforme.', '3', 'Se cierran las fachadas y se define la terraza.'),
          foto('paso-4', 'Volumen final con material y parqueadero.', '4', 'Entran el material, los árboles y el parqueadero.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Entre los árboles', disposicion: 'una',
        figuras: [dib('lugar', 'Planta de implantación con el restaurante, la zona de descarga y el parqueadero.', undefined, 'La descarga queda a un lado y el parqueadero al otro: proveedores y visitantes no se cruzan.')],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Cómo se sostiene', disposicion: 'una',
        figuras: [dib('estructura', 'Planta estructural del primer piso con sus ejes.', undefined, 'La retícula gira con el volumen: cada tramo tiene sus propios ejes.')],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Planta', disposicion: 'una',
        figuras: [dib('planta', 'Planta arquitectónica amoblada del restaurante.', undefined, 'Las mesas siguen la ventana; la cocina y las bodegas quedan detrás.')],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Cortes', disposicion: 'dos',
        figuras: [
          dib('corte-l', 'Corte longitudinal con las cerchas de la cubierta.', 'Longitudinal', 'La cercha dibuja la cubierta.'),
          dib('corte-t', 'Corte transversal del restaurante.', 'Transversal'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Fachadas', disposicion: 'etapas',
        figuras: [
          dib('frontal', 'Fachada frontal del restaurante.', 'Frontal'),
          dib('lateral', 'Fachada lateral izquierda del restaurante.', 'Lateral'),
          dib('posterior', 'Fachada posterior del restaurante.', 'Posterior'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Adentro', disposicion: 'par',
        figuras: [
          foto('barra', 'Render de la barra del restaurante.', 'La barra'),
          foto('heladeria', 'Render de la heladería del restaurante.', 'La heladería'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La maqueta', disposicion: 'una',
        figuras: [foto('maqueta-1', 'Maqueta del restaurante sobre la ladera, entre árboles.', undefined, 'La cubierta repite los quiebres de la montaña.')],
      },
      { tipo: 'contratapa' },
    ],
  },
};
