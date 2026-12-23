import type { Cuadernito } from './cuadernitos';
import { de } from './figuras';

const { img, dib, foto } = de('museo');

export const museo: Cuadernito = {
  slug: 'museo',
  numero: '08',
  categoria: 'universidad',
  titulo: 'Museo de Historia y Cultura',
  corto: 'Museo',
  detalle: 'Semestre VII',
  contenido: {
    dibujo: img('tapa'),
    resumen: 'Una megaestructura que libera el primer nivel y devuelve el Batallón San Mateo a la ciudad.',
    parrafos: [
      'El museo se ubica en el antiguo Batallón San Mateo. Conserva e investiga el patrimonio de la región, desde los vestigios del Salado de Consotá y la orfebrería quimbaya hasta el arte contemporáneo del Eje Cafetero.',
      'Una estructura elevada con grandes voladizos deja libre el suelo, y ese suelo se vuelve plaza.',
    ],
    ficha: [
      ['Lugar', 'Antiguo Batallón San Mateo, Pereira'],
      ['Curso', 'Proyectos 7, 2026-I'],
      ['Predio', '5.759 m²'],
      ['Programa', 'Exposición, archivo, auditorio y plaza'],
      ['En equipo con', 'David Santiago Silva'],
    ],
    paginas: [
      { tipo: 'tapa' },
      { tipo: 'imagen', figura: foto('render-exterior', 'Render del museo al atardecer, con la estructura roja en voladizo sobre el primer nivel libre.', 'Así terminó. Lo que sigue es cómo se llegó.') },
      { tipo: 'ficha' },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Leer el lugar', disposicion: 'cuatro',
        figuras: [
          dib('lugar-1', 'Axonometría del predio con flechas que señalan su ubicación.', 'Ubicación', 'El predio está dentro del batallón.'),
          dib('lugar-2', 'Axonometría con flechas que suben desde el primer nivel.', 'Nivel', 'Se eleva el edificio: abajo queda espacio público.'),
          dib('lugar-3', 'Axonometría con flechas de los ingresos.', 'Ingresos', 'Los carros entran por el anillo; a pie se llega por cualquier lado.'),
          dib('lugar-4', 'Axonometría con flechas de las visuales hacia el bosque.', 'Visuales', 'Las terrazas miran a la ladera boscosa.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'La estructura es la cara', disposicion: 'collage',
        texto: 'Referente: la Galería de Dibujo de Richard Rogers y su exoesqueleto metálico.',
        figuras: [
          foto('identidad', 'Dibujo del museo con la estructura expuesta en naranja.', 'La estructura pintada es la marca del edificio'),
          foto('maqueta-corte', 'Maqueta en corte de la fachada con la estructura roja.', 'Maqueta del corte por fachada'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'La forma en seis pasos', disposicion: 'seis',
        figuras: [
          dib('forma-1', 'Paso 1: volumen base en el lote.', '1', 'Un volumen base frente a la vía.'),
          dib('forma-2', 'Paso 2: volumen en forma de L.', '2', 'Se expande en L y abre el nivel 0.'),
          dib('forma-3', 'Paso 3: el remate gira hacia la vía.', '3', 'El remate toma el ángulo de la vía.'),
          dib('forma-4', 'Paso 4: volumen fragmentado con terrazas.', '4', 'Se fragmenta y aparecen terrazas.'),
          dib('forma-5', 'Paso 5: niveles desfasados.', '5', 'Los desfases siguen el terreno.'),
          dib('forma-6', 'Paso 6: volumen con puntos fijos.', '6', 'Entran los puntos fijos y el anfiteatro.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Sol y viento', disposicion: 'etapas',
        figuras: [
          dib('sol', 'Recorrido del sol sobre el volumen del museo.', 'Sol', 'Los retrocesos dan sombra a las fachadas del sur en las horas de más sol.'),
          dib('viento', 'Corte con flechas que muestran la ventilación cruzada.', 'Viento', 'El aire pasa por debajo y entre los bloques: ventilación cruzada en todos los niveles.'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Qué va en cada piso', disposicion: 'una',
        figuras: [dib('zonificacion', 'Axonometría explotada con la zonificación por niveles.', undefined, 'Entrada abajo, exposición en el centro, archivo y anfiteatro arriba.')],
      },
      {
        tipo: 'hoja', etapa: 'idea', titulo: 'Cómo se recorre', disposicion: 'una',
        texto: 'Un circuito continuo pasa por todos los niveles. Tres puntos fijos lo amarran: dos escaleras de emergencia y una escalera escultórica con ascensor.',
        figuras: [dib('circulacion', 'Esquema de circulación por niveles con tres puntos fijos.')],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'La misma planta, tres veces', disposicion: 'progreso',
        texto: 'Segundo nivel. Primero se reparten las salas, después entra la estructura y al final se ajusta el recorrido.',
        figuras: [
          dib('planta-a', 'Planta del segundo nivel en esquema básico.', 'Esquema básico', 'Marzo'),
          dib('planta-b', 'Planta del segundo nivel en preanteproyecto.', 'Preanteproyecto', 'Abril'),
          dib('planta-c', 'Planta del segundo nivel en la entrega final.', 'Entrega final', 'Junio'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'desarrollo', titulo: 'Y el corte', disposicion: 'etapas',
        texto: 'De la idea de elevar el edificio a resolver cómo se sostiene.',
        figuras: [
          dib('corte-a', 'Corte de implantación del esquema básico.', 'Esquema básico', 'Marzo'),
          dib('corte-b', 'Corte longitudinal en preanteproyecto.', 'Preanteproyecto', 'Abril'),
          dib('corte-c', 'Corte longitudinal de la entrega final.', 'Entrega final', 'Junio'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Planta de acceso', disposicion: 'una',
        figuras: [dib('planta-acceso', 'Planta del nivel 0 con la plaza, las rampas y el acceso.', undefined, 'La plaza entra por debajo del edificio. Rampas y graderías salvan el desnivel.')],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Corte longitudinal A-A', disposicion: 'una',
        figuras: [dib('corte-c', 'Corte longitudinal A-A de la entrega final.', undefined, 'Los parqueaderos se meten en el desnivel; el museo vuela sobre la plaza.')],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Fachada frontal', disposicion: 'una',
        figuras: [dib('fachada', 'Fachada frontal con las vigas de la estructura en rojo.', undefined, 'Las vigas quedan a la vista y las escaleras de emergencia cierran los extremos.')],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Cómo se construye', disposicion: 'par',
        figuras: [
          dib('corte-fachada', 'Corte por fachada con sus materiales.', 'Corte por fachada'),
          dib('detalle-ventana', 'Detalle del ensamble de la ventana.', 'Ensamble de la ventana'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'Adentro', disposicion: 'etapas',
        figuras: [
          foto('render-recepcion', 'Render de la recepción del museo.', 'Recepción'),
          foto('render-sala', 'Render de la sala tecnológica con una mesa interactiva.', 'Sala tech'),
          foto('render-archivo', 'Render del archivo histórico con mesas de lectura.', 'Archivo histórico'),
        ],
      },
      {
        tipo: 'hoja', etapa: 'entrega', titulo: 'La maqueta', disposicion: 'dos',
        figuras: [
          foto('maqueta-1', 'Maqueta del museo vista desde la plaza.', 'Desde la plaza'),
          foto('maqueta-2', 'Maqueta del museo vista desde el voladizo.', 'Bajo el voladizo'),
        ],
      },
      { tipo: 'contratapa' },
    ],
  },
};
