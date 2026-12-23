// Forma de una hoja de papel al pasarla. Sin Three.js, para poder probarla sola.
// El lomo está en x = 0; la hoja mide `ancho` y descansa a la derecha (t = 0) o a la izquierda (t = 1).

export const ANCHO = 0.2;
export const ALTO = 0.24;
export const COLUMNAS = 28;
export const FILAS = 6;

const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (v: number) => v * v * (3 - 2 * v);
/** Distancia en la que la hoja sube del lomo hasta su altura de reposo. */
const SUBIDA = 0.022;
/** Cuánto se atrasa el papel junto al lomo respecto al borde que se lleva la mano. */
const ATRASO = 0.5;

export interface Reposo { der: number; izq: number }

/**
 * Escribe en `xy` los puntos (x, y) del perfil de la hoja, del lomo al borde.
 * `t` es el avance del giro y `reposo` la altura de la pila a cada lado.
 */
export function perfil(t: number, reposo: Reposo, xy: Float32Array, n = COLUMNAS): Float32Array {
  const paso = ANCHO / n;
  let x = 0;
  let y = 0;
  xy[0] = 0;
  xy[1] = 0;
  for (let i = 1; i <= n; i++) {
    const s = (i - 0.5) * paso;
    const u = s / ANCHO;
    const caida = Math.exp(-s / SUBIDA) / SUBIDA;
    const giro = suave(limitar(t * (1 + ATRASO) - ATRASO * (1 - u)));
    const der = Math.atan(reposo.der * caida);
    const izq = Math.PI - Math.atan(reposo.izq * caida);
    const angulo = der + (izq - der) * giro;
    x += Math.cos(angulo) * paso;
    y += Math.sin(angulo) * paso;
    xy[2 * i] = x;
    xy[2 * i + 1] = y;
  }
  return xy;
}

/** Avance de una fila: la esquina que se arrastra va adelante y tuerce el papel. `v` va de 0 (arriba) a 1 (abajo). */
export const avanceDeFila = (t: number, torsion: number, v: number): number => limitar(t + torsion * (v - 0.5) * Math.sin(Math.PI * limitar(t)));
