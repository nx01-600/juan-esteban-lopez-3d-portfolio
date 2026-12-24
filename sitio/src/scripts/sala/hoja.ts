// Shape of a sheet of paper as it turns. No Three.js, so it can be tested on its own.
// The spine is at x = 0; the sheet is `ancho` wide and rests on the right (t = 0) or the left (t = 1).

export const ANCHO = 0.2;
export const ALTO = 0.24;
export const COLUMNAS = 28;
export const FILAS = 6;

const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (v: number) => v * v * (3 - 2 * v);
/** Distance over which the sheet rises from the spine to its resting height. */
const SUBIDA = 0.022;
/** How much the paper near the spine lags behind the edge held by the hand. */
const ATRASO = 0.5;

/** How much of the turn the paper has done at `u` (0 spine, 1 free edge) when the hand is at `t`: the edge goes first. */
export const giroEn = (t: number, u: number): number => suave(limitar(t * (1 + ATRASO) - ATRASO * (1 - u)));

export interface Reposo { der: number; izq: number }

/**
 * Writes into `xy` the (x, y) points of the sheet profile, from spine to edge.
 * `t` is the turn progress and `reposo` the height of the stack on each side.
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
    const giro = giroEn(t, u);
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

/** Progress of one row: the dragged corner leads and twists the paper. `v` goes from 0 (top) to 1 (bottom). */
export const avanceDeFila = (t: number, torsion: number, v: number): number => limitar(t + torsion * (v - 0.5) * Math.sin(Math.PI * limitar(t)));
