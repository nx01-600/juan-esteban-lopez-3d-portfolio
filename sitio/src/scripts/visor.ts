// Imagen ampliada: más y menos, rueda, clic para acercar, arrastrar para recorrer y clic afuera para salir.
export const visor = document.querySelector<HTMLDialogElement>('#visor')!;
const lienzo = visor.querySelector<HTMLElement>('.lienzo')!;
const img = visor.querySelector('img')!;
const [menos, mas] = visor.querySelectorAll<HTMLButtonElement>('[data-zoom]');
const PASO = 1.6;

let zoom = 1;
let base = 0; // ancho con la imagen completa a la vista
let cuadro = 0;
const tope = () => Math.max(3, img.naturalWidth / base);

/** Cambia el tamaño dejando quieto el punto (x, y) de la pantalla. */
function poner(z: number, x: number, y: number) {
  if (zoom === 1) base = img.offsetWidth;
  if (!base) return; // la imagen todavía no carga
  const a = img.getBoundingClientRect();
  const [fx, fy] = [(x - a.left) / a.width, (y - a.top) / a.height];
  zoom = Math.min(tope(), Math.max(1, z));
  if (zoom < 1.01) zoom = 1;
  visor.classList.toggle('cerca', zoom > 1);
  img.style.width = zoom > 1 ? `${base * zoom}px` : '';
  const b = img.getBoundingClientRect();
  lienzo.scrollBy(b.left + fx * b.width - x, b.top + fy * b.height - y);
  menos.disabled = zoom === 1;
  mas.disabled = zoom >= tope() - 0.01;
}

function llevar(z: number, x?: number, y?: number) {
  cancelAnimationFrame(cuadro);
  const c = lienzo.getBoundingClientRect();
  const [px, py] = [x ?? c.left + c.width / 2, y ?? c.top + c.height / 2];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { poner(z, px, py); return; }
  const [desde, t0] = [zoom, performance.now()];
  const paso = (t: number) => {
    const k = Math.min(1, Math.max(0, (t - t0) / 200));
    poner(desde + (z - desde) * (1 - (1 - k) ** 3), px, py);
    if (k < 1) cuadro = requestAnimationFrame(paso);
  };
  cuadro = requestAnimationFrame(paso);
}

export function ampliar(src: string, alt: string, titulo: string) {
  img.src = src;
  img.alt = alt;
  visor.querySelector('p')!.textContent = titulo;
  menos.disabled = true;
  mas.disabled = false;
  visor.showModal();
  lienzo.focus(); // si no, el navegador marca el botón "más" al abrir
}

let agarre: { x: number; y: number } | null = null;
let arrastro = false;
lienzo.addEventListener('pointerdown', (e) => {
  arrastro = false;
  if (e.pointerType === 'mouse' && e.button === 0 && zoom > 1) agarre = { x: e.clientX, y: e.clientY };
});
lienzo.addEventListener('pointermove', (e) => {
  if (!agarre || (!arrastro && Math.hypot(e.clientX - agarre.x, e.clientY - agarre.y) < 5)) return;
  if (!arrastro) { arrastro = true; lienzo.setPointerCapture(e.pointerId); visor.classList.add('arrastra'); }
  lienzo.scrollBy(agarre.x - e.clientX, agarre.y - e.clientY);
  agarre = { x: e.clientX, y: e.clientY };
});
for (const fin of ['pointerup', 'pointercancel']) lienzo.addEventListener(fin, () => { agarre = null; visor.classList.remove('arrastra'); });

visor.addEventListener('click', (e) => {
  if (arrastro) { arrastro = false; return; } // soltar después de arrastrar no es un clic
  const el = e.target as Element;
  const boton = el.closest<HTMLElement>('[data-zoom]');
  if (boton) llevar(boton.dataset.zoom === '1' ? zoom * PASO : zoom / PASO);
  else if (el === img) llevar(zoom > 1 ? 1 : PASO ** 2, e.clientX, e.clientY);
  else if (!el.closest('.zoom')) visor.close();
});
lienzo.addEventListener('wheel', (e) => {
  e.preventDefault();
  cancelAnimationFrame(cuadro);
  poner(zoom * Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.002), e.clientX, e.clientY);
}, { passive: false });
visor.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey) return;
  if (e.key === '+' || e.key === '=') llevar(zoom * PASO);
  if (e.key === '-') llevar(zoom / PASO);
});
const reiniciar = () => { cancelAnimationFrame(cuadro); zoom = 1; img.style.width = ''; visor.classList.remove('cerca', 'arrastra'); menos.disabled = true; mas.disabled = false; };
addEventListener('resize', reiniciar);
visor.addEventListener('close', () => { reiniciar(); agarre = null; arrastro = false; img.removeAttribute('src'); });
