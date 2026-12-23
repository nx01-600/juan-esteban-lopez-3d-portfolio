import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('uva');

export const uva: Cuadernito = {
  slug: 'uva',
  numero: '03',
  categoria: 'universidad',
  titulo: 'UVA deportiva y lúdico-recreativa',
  corto: 'UVA',
  detalle: 'Semestre III',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Módulos de ladrillo y acero alrededor de una plaza: un lugar de encuentro para el barrio.',
    parrafos: [
      'Es un equipamiento público en Santa Rosa de Cabal. Reúne canchas, auditorio, salones y zonas de estar, y los une con recorridos exteriores.',
      'El curso trabajó la tectónica. Por eso el proyecto se pensó desde el material: cómo se apoya, cómo se une y qué espacio deja.',
    ],
    ficha: [
      ['Lugar', 'Santa Rosa de Cabal, Risaralda'],
      ['Curso', 'Proyectos 3, 2024-I'],
      ['Tema', 'La tectónica'],
      ['Programa', 'Canchas, auditorio, salones y plazas'],
      ['Material', 'Ladrillo, acero y vidrio laminado'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('maqueta-4', 'Maqueta de la UVA con plazas circulares, senderos y árboles.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Una plaza que ordena', disposicion: 'una',
        figuras: [dib('cubiertas', 'Planta de cubiertas y exteriores con los módulos alrededor de la plaza circular.', undefined, 'Los módulos se curvan alrededor de un vacío. Las cubiertas marcan el giro.')],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Las canchas', disposicion: 'una',
        figuras: [dib('canchas', 'Planta de las tres canchas polideportivas con sus graderías.', undefined, 'Tres canchas con graderías cierran el conjunto por un costado.')],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Unidad interior: el auditorio', disposicion: 'una',
        figuras: [dib('auditorio', 'Planta, corte y corte por fachada del auditorio.', undefined, 'Muros de ladrillo, silletería escalonada y una cubierta de vigas metálicas con islas acústicas.')],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Unidad intermedia: el salón', disposicion: 'una',
        figuras: [dib('salon', 'Planta, corte y corte por fachada del salón de actividades.', undefined, 'La cubierta sale más allá del vidrio y sombrea el borde: ni adentro ni afuera.')],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Unidad exterior: la pérgola', disposicion: 'una',
        figuras: [dib('pergola', 'Planta, corte y corte por fachada de la pérgola.', undefined, 'Acero y vidrio laminado sobre piso de ladrillo. Acompaña el recorrido entre módulos.')],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Cómo se unen las cosas', disposicion: 'cuatro',
        figuras: [
          dib('detalle-1', 'Detalle de la unión del muro con la cubierta.', 'Muro y cubierta'),
          dib('detalle-2', 'Detalle de la unión del muro con la ventana.', 'Muro y ventana'),
          dib('detalle-3', 'Detalle del anclaje de la silla del auditorio.', 'Anclaje de la silla'),
          dib('detalle-4', 'Detalle de la gradería del auditorio.', 'Gradería'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Los ejes', disposicion: 'una',
        figuras: [dib('estructura', 'Planta estructural de los módulos con sus ejes.', undefined, 'Cada módulo tiene su propia retícula, y la separación entre ellos deja pasar el recorrido.')],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Planta', disposicion: 'una',
        figuras: [dib('planta', 'Planta arquitectónica de la UVA con módulos, plazas y jardines.', undefined, 'Una actividad lleva a la siguiente: salones, auditorio, plaza y canchas.')],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La maqueta', disposicion: 'dos',
        figuras: [
          foto('maqueta-3', 'Maqueta vista a la altura de los módulos y sus cubiertas.', 'Los módulos'),
          foto('maqueta-2', 'Maqueta con las canchas y las graderías.', 'Las canchas'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La estructura a la vista', disposicion: 'una',
        figuras: [foto('maqueta-6', 'Detalle de la maqueta con la pérgola en celosía y la plaza circular.', undefined, 'La celosía de la pérgola sigue la curva de la plaza.')],
      },
      { tipo: 'contratapa' },
    ],
  },
};
