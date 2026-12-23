import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('casa-bogota');

export const casaBogota: Cuadernito = {
  slug: 'casa-bogota',
  numero: '03',
  categoria: 'unoauno',
  titulo: 'Casa en Bogotá',
  corto: 'Casa en Bogotá',
  detalle: 'Vivienda',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Un volumen recto para dormir y uno curvo, de vidrio, para vivir juntos.',
    parrafos: [
      'Encargo de distribución y modelo 3D. La casa parte de un perímetro dado: un cuerpo recto y un gran círculo. Antes de decidir se dibujaron cuatro maneras de habitarlo.',
      'Quedó una casa que se recorre alrededor de un jardín interior, con una escalera en espiral bajo la doble altura.',
    ],
    ficha: [
      ['Lugar', 'Bogotá'],
      ['Niveles', 'Dos'],
      ['Programa', 'Zona social, juegos, gimnasio y cuatro habitaciones'],
      ['Distribución y modelo 3D', 'Juan Esteban López, UNO A UNO'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('r-3', 'Render del volumen curvo de la casa entre los árboles.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Una casa, cuatro maneras', disposicion: 'cuatro',
        figuras: [
          dib('zona-11', 'Diagrama de zonas de la primera propuesta.', 'Corazón social', 'La vida alrededor de la escalera.'),
          dib('zona-21', 'Diagrama de zonas de la segunda propuesta.', 'Casa jardín', 'Los niños junto al ventanal.'),
          dib('zona-31', 'Diagrama de zonas de la tercera propuesta.', 'Casa flexible', 'Un cuarto que cambia de uso.'),
          dib('zona-41', 'Diagrama de zonas de la cuarta propuesta.', 'Cocina al centro', 'Cocina y comedor en un solo espacio.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Dos cuerpos', disposicion: 'dos',
        figuras: [
          foto('modelo-4', 'Modelo de la casa con el volumen recto y el curvo.', 'Lo recto', 'Habitaciones y servicios.'),
          foto('modelo-7', 'Modelo de la casa desde el volumen curvo.', 'Lo curvo', 'La vida en común.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Primer nivel', disposicion: 'una',
        figuras: [
          foto('modelo-1', 'Axonometría del primer nivel amoblado.', undefined, 'Los muebles siguen la curva: sala de TV, juegos y gimnasio.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Segundo nivel', disposicion: 'una',
        figuras: [
          foto('modelo-2', 'Axonometría del segundo nivel amoblado.', undefined, 'Arriba, las habitaciones miran al vacío y a las terrazas.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Planta del primer nivel', disposicion: 'una',
        figuras: [
          dib('planta-1', 'Planta arquitectónica del primer nivel.', undefined, 'El jardín interior ordena la entrada, el comedor y el salón de juegos.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Planta del segundo nivel', disposicion: 'una',
        figuras: [
          dib('planta-2', 'Planta arquitectónica del segundo nivel.', undefined, 'Cada habitación tiene su vestier y su baño.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Cortes', disposicion: 'dos',
        figuras: [
          dib('corte-t', 'Corte transversal por el jardín interior.', 'Transversal', 'El jardín atraviesa los dos niveles.'),
          dib('corte-l', 'Corte longitudinal por la escalera.', 'Longitudinal'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Fachadas', disposicion: 'dos',
        figuras: [
          dib('sur', 'Fachada sur, la del acceso.', 'Acceso'),
          dib('norte', 'Fachada norte, la del volumen curvo.', 'Volumen curvo'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La llegada', disposicion: 'dos',
        figuras: [
          foto('r-1', 'Render de la fachada principal con el acceso de carros.', 'Fachada principal'),
          foto('r-2', 'Render del costado de la casa desde el sendero.', 'Desde el sendero'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Desde el jardín', disposicion: 'una',
        figuras: [
          foto('r-4', 'Render de la parte posterior con el volumen curvo y la terraza.'),
        ],
      },
      { tipo: 'contratapa' },
    ],
  },
};
