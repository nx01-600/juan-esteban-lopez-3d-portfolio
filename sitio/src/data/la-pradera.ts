import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('la-pradera');

export const laPradera: Cuadernito = {
  slug: 'la-pradera',
  numero: '05',
  categoria: 'universidad',
  titulo: 'La Pradera y Santa Mónica',
  corto: 'La Pradera',
  detalle: 'Semestre V',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Un bulevar, una quebrada y una rotonda: tres piezas sueltas que se vuelven un solo recorrido.',
    parrafos: [
      'Es un proyecto de espacio público en Dosquebradas. Primero se leyó el sector completo: ambiente, movilidad, usos y norma. Después se dibujó la propuesta.',
      'El bulevar de La Pradera baja hasta la quebrada Frailes. En ese encuentro, la rotonda se vuelve plaza y aparece el anfiteatro.',
    ],
    ficha: [
      ['Lugar', 'Dosquebradas, Risaralda'],
      ['Curso', 'Proyectos 5, 2025'],
      ['Área de estudio', '93.240 m²'],
      ['Programa', 'Bulevar, parque lineal, huertas y anfiteatro'],
      ['En equipo con', 'David Santiago Silva'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('foto-06', 'Render del anfiteatro con su cubierta verde junto a la ciclorruta.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Leer el barrio en maqueta', disposicion: 'dos',
        figuras: [
          foto('foto-11', 'Maqueta del sector con las vías en negro y la quebrada.', 'Vías y quebrada'),
          foto('foto-10', 'Dos maquetas del sector, una en cartón y otra con las zonas verdes.', 'Lo construido y lo verde'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Qué se conecta con qué', disposicion: 'una',
        figuras: [
          dib('relaciones', 'Diagrama de relaciones con la rotonda en el centro.', undefined, 'Todo pasa por la rotonda: el bulevar, los colegios, el parque y el anfiteatro.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Las zonas', disposicion: 'una',
        figuras: [
          dib('zonas', 'Plano con las zonas de intervención resaltadas.', undefined, 'El bulevar entra en diagonal al barrio. El parque lineal sigue la quebrada.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Los ejes', disposicion: 'una',
        figuras: [
          dib('ejes', 'Plano con los ejes de composición y tres sectores numerados.', undefined, '1: comercio y huertas. 2: bulevar. 3: rotonda y anfiteatro. Las diagonales rompen la cuadrícula y crean plazas.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'La propuesta urbana', disposicion: 'una',
        figuras: [
          dib('propuesta', 'Plano de la propuesta de diseño urbano con seis piezas.', undefined, '1: mercado. 2: huertas. 3: parque de bolsillo. 4: anfiteatro. 5: parque deportivo. 6: bulevar peatonal.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'El borde de la quebrada', disposicion: 'etapas',
        texto: 'Los árboles acompañan todo el recorrido, del bulevar al agua.',
        figuras: [
          dib('corte-a', 'Corte longitudinal A-A por el bulevar.', 'A lo largo del bulevar'),
          dib('corte-b', 'Corte longitudinal B-B por el parque lineal.', 'Por el parque lineal'),
          dib('corte-c', 'Corte transversal por el anfiteatro y el obelisco.', 'Por el anfiteatro'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Rotonda y anfiteatro', disposicion: 'una',
        figuras: [
          dib('plaza', 'Planta de la rotonda y el anfiteatro con su arborización.', undefined, 'La rotonda se pinta como una flor para bajar la velocidad. El anfiteatro se acomoda en la curva.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'El piso también guía', disposicion: 'una',
        figuras: [
          dib('pisos', 'Planta de texturas de piso de la rotonda y el anfiteatro.', undefined, 'Cada textura dice por dónde se camina, por dónde va la bicicleta y dónde se puede parar.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Bajo la cubierta', disposicion: 'dos',
        figuras: [
          dib('anfiteatro-l', 'Corte longitudinal del anfiteatro.', 'Longitudinal', 'La gradería baja y la cubierta protege el escenario.'),
          dib('anfiteatro-t', 'Corte transversal del anfiteatro.', 'Transversal'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La cubierta', disposicion: 'una',
        figuras: [
          dib('cubierta', 'Planta estructural de la cubierta en forma de hoja.', undefined, 'Una hoja de viguetas de acero en dos direcciones.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Caminarlo', disposicion: 'etapas',
        figuras: [
          foto('foto-05', 'Render desde el anfiteatro hacia la plaza.', 'Desde el anfiteatro'),
          foto('foto-02', 'Render del parque de bolsillo con bancas curvas.', 'Parque de bolsillo'),
          foto('foto-04', 'Render de una plazoleta con árboles y gente.', 'Plazoleta'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La sustentación', disposicion: 'una',
        figuras: [
          foto('foto-09', 'Maqueta de la rotonda y el anfiteatro frente a las láminas.', undefined, 'La maqueta de la rotonda, con las láminas detrás.'),
        ],
      },
      { tipo: 'contratapa' },
    ],
  },
};
