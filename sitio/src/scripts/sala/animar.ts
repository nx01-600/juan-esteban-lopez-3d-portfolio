// Animaciones por cuadro. `paso` devuelve si queda algo en movimiento.
interface Curso { t: number; dura: number; fn: (k: number) => void; fin: () => void }
const cursos = new Set<Curso>();
let despertar = () => {};
/** La escena se dibuja solo cuando algo cambia: toda animación nueva tiene que despertarla. */
export const alAnimar = (fn: () => void) => { despertar = fn; };
export const quieto = matchMedia('(prefers-reduced-motion: reduce)');

export const suave = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
export const frena = (k: number) => 1 - (1 - k) ** 3;

/** Llama a `fn` con 0..1 durante `dura` segundos. */
export function animar(dura: number, fn: (k: number) => void, curva = suave): Promise<void> {
  if (quieto.matches || dura <= 0) { fn(1); despertar(); return Promise.resolve(); }
  return new Promise((fin) => { cursos.add({ t: 0, dura, fn: (k) => fn(curva(k)), fin }); despertar(); });
}

export function paso(dt: number): boolean {
  for (const c of [...cursos]) {
    c.t += dt;
    const k = Math.min(1, c.t / c.dura);
    c.fn(k);
    if (k === 1) { cursos.delete(c); c.fin(); }
  }
  return cursos.size > 0;
}
