// Cuentas del libro. La página 0 es la tapa; las pares van a la derecha.

export const pliegoDePagina = (i: number): number => Math.ceil(i / 2);

export const totalPliegos = (total: number): number => total / 2 + 1;

export function paginasDePliego(p: number, total: number): [number | null, number | null] {
  const izq = 2 * p - 1;
  const der = 2 * p;
  return [izq > 0 ? izq : null, der < total ? der : null];
}

export function paginaDeHash(hash: string, total: number): number {
  const m = /^#p(\d+)$/.exec(hash);
  const n = m ? Number(m[1]) : 0;
  return n < total ? n : 0;
}

/** Avance de la hoja h (0 = quieta a la derecha, 1 = ya volteada). */
export const giroDeHoja = (h: number, avance: number): number => Math.min(1, Math.max(0, avance - h));
