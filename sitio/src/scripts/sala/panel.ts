// Bottom sheets for phones: a handle that is tapped or dragged, with the 3D room free above.
const movil = matchMedia('(max-width: 800px)');
const paneles = [...document.querySelectorAll<HTMLElement>('.panel')].map((p) => ({ p, asa: p.querySelector<HTMLButtonElement>('.asa')!, cuerpo: p.querySelector<HTMLElement>('.cuerpo')! }));

function poner({ p, asa, cuerpo }: (typeof paneles)[number], abierto: boolean) {
  p.classList.toggle('abierto', abierto);
  asa.setAttribute('aria-expanded', String(abierto));
  cuerpo.inert = movil.matches && !abierto; // folded text is not reachable by keyboard or screen reader until opened
  if (!abierto) cuerpo.scrollTop = 0;
}
export const plegar = () => paneles.forEach((x) => poner(x, false));

for (const x of paneles) {
  const { p, asa } = x;
  let g: { y: number; desde: number; tope: number; ult: number; t: number; v: number; movio: boolean } | null = null;
  let arrastro = false;
  asa.addEventListener('pointerdown', (e) => {
    const tope = p.offsetHeight - asa.offsetHeight;
    arrastro = false;
    g = { y: e.clientY, desde: p.classList.contains('abierto') ? 0 : tope, tope, ult: e.clientY, t: e.timeStamp, v: 0, movio: false };
    asa.setPointerCapture(e.pointerId);
  });
  asa.addEventListener('pointermove', (e) => {
    if (!g || (!g.movio && Math.abs(e.clientY - g.y) < 6)) return;
    g.movio = true;
    g.v = 0.6 * g.v + 0.4 * ((e.clientY - g.ult) / Math.max(1, e.timeStamp - g.t));
    [g.ult, g.t] = [e.clientY, e.timeStamp];
    p.style.transition = 'none';
    p.style.transform = `translateY(${Math.min(g.tope, Math.max(0, g.desde + e.clientY - g.y))}px)`;
  });
  const soltar = (e: PointerEvent) => {
    if (!g) return;
    const { movio, v, desde, tope, y } = g;
    g = null;
    if (!movio) return;
    arrastro = true;
    p.style.transition = p.style.transform = '';
    poner(x, Math.abs(v) > 0.35 ? v < 0 : desde + e.clientY - y < tope / 2);
  };
  asa.addEventListener('pointerup', soltar);
  asa.addEventListener('pointercancel', soltar);
  asa.addEventListener('click', () => { if (arrastro) arrastro = false; else poner(x, !p.classList.contains('abierto')); });
}
movil.addEventListener('change', plegar);
plegar();
