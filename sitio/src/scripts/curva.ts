// A sheet of paper that bends while it turns. Paper does not stretch, so it is folded along many slanted lines:
// every strip between two lines stays rigid and drawings match exactly from one strip to the next. No DOM here.
import { giroEn } from './sala/hoja.ts';

/** Page size in pixels, distance from the eye to the desk, and where the eye is from the spine (it looks at mid height). */
export interface Vista { w: number; h: number; ojo: number; cx: number }
/** `sesgo` slants the folds: positive lifts the bottom corner first, negative the top one. */
export interface Forma { sesgo: number; n: number; rigida: boolean }
/** Hand progress (0 right, 1 left) and which way the paper lags: 1 moving left, -1 moving right. */
export interface Gesto { t: number; arco: number }

/** 3 x 4 rigid motion, by columns: x axis, y axis, z axis, position. */
type Pose = [number, number, number, number, number, number, number, number, number, number, number, number];
const NADA: Pose = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];

export const punto = (m: Pose, x: number, y: number): [number, number, number] => [m[0] * x + m[3] * y + m[9], m[1] * x + m[4] * y + m[10], m[2] * x + m[5] * y + m[11]];

/** `m` after turning by `ang` around the line that goes through (px, py) with direction (ux, uy). */
function plegar(m: Pose, px: number, py: number, ux: number, uy: number, ang: number): Pose {
  const [c, s] = [Math.cos(ang), Math.sin(ang)];
  const k = 1 - c;
  const r = [c + ux * ux * k, ux * uy * k, -uy * s, ux * uy * k, c + uy * uy * k, ux * s, uy * s, -ux * s, c];
  const q = [px - r[0] * px - r[3] * py, py - r[1] * px - r[4] * py, -r[2] * px - r[5] * py];
  const o = new Array(12) as Pose;
  for (let j = 0; j < 4; j++) {
    const [a, b, d] = j < 3 ? [r[3 * j], r[3 * j + 1], r[3 * j + 2]] : q;
    for (let i = 0; i < 3; i++) o[3 * j + i] = m[i] * a + m[3 + i] * b + m[6 + i] * d + (j === 3 ? m[9 + i] : 0);
  }
  return o;
}

/** Where fold `s` (measured at mid height) crosses the page at height `v` (0 top, 1 bottom). They fan out from the spine. */
export const linea = (s: number, sesgo: number, v: number): number => s * (1 + sesgo * (0.5 - v));
/** The folds needed to reach the farthest corner, evenly spread. */
export const pliegues = (f: Forma, w: number): number[] => Array.from({ length: f.n + 1 }, (_, i) => ((i / f.n) * w) / (1 - Math.abs(f.sesgo) / 2));

const angulo = (g: Gesto, u: number, rigida: boolean): number => {
  if (rigida) return Math.PI * g.t;
  const k = (g.arco + 1) / 2;
  return Math.PI * (k * giroEn(g.t, u) + (1 - k) * (1 - giroEn(1 - g.t, u)));
};

/** Pose of every strip, folding one after another from the spine. */
export function doblar(g: Gesto, f: Forma, v: Vista): Pose[] {
  const s = pliegues(f, v.w);
  const poses: Pose[] = [];
  let m = NADA;
  let antes = 0;
  for (let i = 0; i < f.n; i++) {
    const a = angulo(g, (i + 0.5) / f.n, f.rigida);
    const [x0, x1] = [linea(s[i], f.sesgo, 0), linea(s[i], f.sesgo, 1)];
    const l = Math.hypot(x0 - x1, v.h);
    m = plegar(m, x0, 0, (x0 - x1) / l, -v.h / l, a - antes);
    antes = a;
    poses.push(m);
  }
  return poses;
}

/** CSS matrix of a strip seen from the eye. `x0` is where its box starts; on the back, x runs the other way. */
export function matriz(m: Pose, v: Vista, x0: number, dorso = false): number[] {
  const k1 = dorso ? -1 : 1;
  const [kx, ky, k] = [v.cx / v.ojo, v.h / 2 / v.ojo, 1 / v.ojo];
  const ver = (x: number, y: number, z: number, w: number) => [x - kx * z, y - ky * z, 0, w - k * z];
  return [...ver(m[0] * k1, m[1] * k1, m[2] * k1, 0), ...ver(m[3], m[4], m[5], 0), 0, 0, 1, 0, ...ver(...punto(m, dorso ? v.w - x0 : x0, 0), 1)];
}

export const enPantalla = ([x, y, z]: [number, number, number], v: Vista): [number, number] => {
  const k = v.ojo / (v.ojo - z);
  return [v.cx + (x - v.cx) * k, v.h / 2 + (y - v.h / 2) * k];
};

/** Is the front of this strip facing the eye? */
export function deFrente(m: Pose, v: Vista, x: number, y: number): boolean {
  const p = punto(m, x, y);
  return m[6] * (v.cx - p[0]) + m[7] * (v.h / 2 - p[1]) + m[8] * (v.ojo - p[2]) >= 0;
}

/** How dark a face is, from 0 (as flat on the desk) to 0.5. Light comes from above, slightly from the top left. */
export function penumbra(nx: number, ny: number, nz: number): number {
  const l = Math.max(0, -0.3 * nx - 0.16 * ny + 0.94 * nz) / 0.94;
  return Math.min(0.5, Math.max(0, 0.54 * (1 - l)));
}

/** Where the free edge falls on the screen, measured from the spine, at height `fil` (0 top, 1 bottom). */
export function borde(g: Gesto, f: Forma, fil: number, v: Vista): number {
  const s = pliegues(f, v.w);
  const aqui = v.w / (1 + f.sesgo * (0.5 - fil));
  let i = 0;
  while (i < f.n - 1 && s[i + 1] < aqui) i++;
  return enPantalla(punto(doblar(g, f, v)[i], v.w, fil * v.h), v)[0];
}

/** Turn progress that puts the free edge at `x`: this is how the paper sticks to the finger. */
export function avanceDeBorde(x: number, arco: number, f: Forma, fil: number, v: Vista): number {
  let [a, b] = [0, 1];
  for (let i = 0; i < 14; i++) {
    const t = (a + b) / 2;
    if (borde({ t, arco }, f, fil, v) > x) a = t; else b = t;
  }
  return (a + b) / 2;
}

/** Outline of strip `i` on the flat page. Its far side goes 2 px under the next strip, so no seam shows. */
export function contorno(i: number, f: Forma, v: Vista): [number, number][] {
  const s = pliegues(f, v.w);
  const [a0, a1, b0, b1] = [linea(s[i], f.sesgo, 0), linea(s[i], f.sesgo, 1), linea(s[i + 1], f.sesgo, 0) + 2, linea(s[i + 1], f.sesgo, 1) + 2];
  const p: [number, number][] = [[a0, 0], [b0, 0], [b1, v.h], [a1, v.h]];
  const r: [number, number][] = [];
  p.forEach((q, k) => {
    const z = p[(k + 1) % 4];
    if (q[0] <= v.w) r.push(q);
    if (q[0] <= v.w !== z[0] <= v.w) r.push([v.w, q[1] + ((z[1] - q[1]) * (v.w - q[0])) / (z[0] - q[0])]);
  });
  return r;
}

/** Moves from `a` to `b` leaving with speed `v` (per unit of k) and arriving at rest. */
export const llegar = (a: number, v: number, b: number, k: number): number => {
  const c = 1 - k;
  return a * (1 + 2 * k) * c * c + v * k * c * c + b * k * k * (3 - 2 * k);
};
