import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('eje-san-mateo');

export const ejeSanMateo: Cuadernito = {
  slug: 'eje-san-mateo',
  numero: '06',
  categoria: 'universidad',
  titulo: 'Tejido de ciudad, Eje San Mateo',
  corto: 'Eje San Mateo',
  detalle: 'Semestre VI',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Una pieza urbana de 92.544 m² que cose los pedazos sueltos de la Avenida 30 de Agosto.',
    parrafos: [
      'El eje San Mateo está partido por vías, desniveles y vacíos. La propuesta lo une con plazas, parques, rampas y escaleras, y suma vivienda, comercio y equipamientos.',
      'En el centro queda la Plaza de la Memoria, junto al museo. Es el mismo lugar donde un semestre después se diseñó el Museo de Historia y Cultura.',
    ],
    ficha: [
      ['Lugar', 'Avenida 30 de Agosto, Pereira'],
      ['Curso', 'Proyectos 6, 2025-II'],
      ['Área', '92.544 m²'],
      ['Programa', 'Plazas, parques, vivienda, comercio y museo'],
      ['En equipo con', 'David Santiago Silva y Yarlenson Steven Cardona'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('foto-08', 'Render de la Plaza de la Memoria con gente entre las graderías.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Repartir el territorio', disposicion: 'una',
        figuras: [
          dib('sector', 'Plano de zonificación con parque, plaza, viviendas y mirador.', undefined, 'Parque hacia el barrio, memoria en el centro y vivienda en el otro extremo.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Trazar los ejes', disposicion: 'dos',
        figuras: [
          foto('masas-1', 'Vista aérea del modelo con los ejes trazados encima.', 'Los ejes', 'Salen de las vías y los bordes que ya existen.'),
          dib('masas-2', 'Un bloque se recorta siguiendo los ejes.', 'El recorte', 'Cada bloque gira y se corta con ellos.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Forma y usos', disposicion: 'dos',
        figuras: [
          dib('masas-3', 'Conjunto de volúmenes del plan de masas.', 'Forma', 'Los bloques abren patios y dejan pasar.'),
          dib('usos', 'Conjunto de volúmenes con los usos en tonos distintos.', 'Usos', 'Terracota: comercio. Barro: vivienda. Piedra: hotel. Grafito: equipamiento.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'El modelo', disposicion: 'una',
        figuras: [
          foto('foto-12', 'Modelo digital completo de la pieza urbana.', undefined, 'La pieza completa: el terreno baja y los edificios lo siguen.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Planta general', disposicion: 'una',
        figuras: [
          dib('planta', 'Planta general de la pieza urbana con edificios, plazas y arborización.', undefined, 'Los recorridos cruzan toda la pieza, de la avenida al barrio.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'De un lado al otro', disposicion: 'etapas',
        figuras: [
          dib('corte-1', 'Corte longitudinal, primer tramo: barrio y comercio.', 'El barrio'),
          dib('corte-2', 'Corte longitudinal, segundo tramo: plaza y museo.', 'La plaza'),
          dib('corte-3', 'Corte longitudinal, tercer tramo: vivienda y hotel.', 'La vivienda'),
          dib('perfil', 'Corte transversal con los edificios y el cambio de nivel.', 'A lo ancho', 'Las terrazas salvan el desnivel.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Plaza de la Memoria', disposicion: 'una',
        figuras: [
          dib('memoria', 'Planta de la Plaza de la Memoria con rampas, graderías y jardines.', undefined, 'El espacio baja, queda protegido del ruido y se llega por rampas desde los dos lados.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La plaza en corte', disposicion: 'dos',
        figuras: [
          dib('memoria-l', 'Corte longitudinal de la Plaza de la Memoria.', 'Longitudinal'),
          dib('memoria-t', 'Corte transversal de la plaza y el museo.', 'Transversal', 'El museo se mete en el desnivel.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Caminarlo', disposicion: 'dos',
        figuras: [
          foto('foto-10', 'Render de una calle nueva con árboles y ciclorruta.', 'Calle nueva'),
          foto('foto-11', 'Render aéreo de la plaza y los recorridos.', 'Desde arriba'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Las maquetas', disposicion: 'dos',
        figuras: [
          foto('foto-05', 'Maqueta de toda la pieza urbana.', 'Toda la pieza'),
          foto('foto-04', 'Maqueta de la Plaza de la Memoria con vegetación.', 'La plaza'),
        ],
      },
      { tipo: 'contratapa' },
    ],
  },
};
