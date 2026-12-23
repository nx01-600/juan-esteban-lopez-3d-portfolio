import { giroDeHoja, paginaDeHash, paginasDePliego, pliegoDePagina, totalPliegos } from './libro';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const libro = $('#libro');
const paginas = [...libro.querySelectorAll<HTMLElement>('.pagina')];
const [antes, despues] = [$<HTMLButtonElement>('#antes'), $<HTMLButtonElement>('#despues')];
const cuenta = $('#cuenta');
const pestanas = [...document.querySelectorAll<HTMLAnchorElement>('[data-etapa]')];
const visor = $<HTMLDialogElement>('#visor');
const total = paginas.length;
const ultimo = totalPliegos(total) - 1;
const ancho = matchMedia('(min-width: 900px) and (min-height: 480px)');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

let actual = paginaDeHash(location.hash, total);
let avance = pliegoDePagina(actual);
let animacion = 0;
const hojear = () => ancho.matches;

/* Pinta el libro con las hojas en la posición `avance` (puede ser fraccionaria). */
function pintar() {
  paginas.forEach((el, i) => {
    const derecha = i % 2 === 0;
    const hoja = derecha ? i / 2 : (i - 1) / 2;
    const giro = giroDeHoja(hoja, avance);
    const moviendo = giro > 0 && giro < 1;
    const visible = moviendo || (derecha ? hoja === Math.ceil(avance) : hoja === Math.floor(avance) - 1);
    const cerca = Math.abs(hoja + (derecha ? 0 : 1) - avance) <= 2;
    el.style.display = cerca ? '' : 'none';
    el.style.visibility = visible ? 'visible' : 'hidden';
    el.style.transform = moviendo ? `rotateY(${derecha ? -180 * giro : 180 - 180 * giro}deg)` : 'none';
    el.style.zIndex = String((moviendo ? 100 : 0) + (derecha ? total - hoja : hoja));
    el.style.setProperty('--sombra', moviendo ? String(0.22 * Math.sin(giro * Math.PI)) : '0');
  });
  const x = Math.max(0, avance - (ultimo - 1)) * 25 - (1 - Math.min(1, avance)) * 25;
  libro.style.transform = `translateX(${x}%)`;
}

function rotulos() {
  const [i, d] = hojear() ? paginasDePliego(pliegoDePagina(actual), total) : [actual, null];
  const vista = [i, d].filter((n) => n !== null) as number[];
  const desde = vista[0];
  const hasta = vista[vista.length - 1];
  cuenta.textContent = hasta === 0 ? 'Tapa' : desde === total - 1 ? 'Fin' : desde === hasta ? `${desde} de ${total - 2}` : `${desde}-${hasta} de ${total - 2}`;
  antes.disabled = desde === 0;
  despues.disabled = hasta === total - 1;
  const enEtapas = desde > 0 && desde < total - 1;
  const etapa = enEtapas ? pestanas.filter((a) => Number(a.dataset.etapa) <= hasta).pop() : undefined;
  pestanas.forEach((a) => (a === etapa ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  history.replaceState(null, '', actual ? `#p${actual}` : location.pathname);
}

function animarHasta(meta: number) {
  cancelAnimationFrame(animacion);
  if (quieto.matches) { avance = meta; pintar(); return; }
  const inicio = avance;
  const dura = Math.min(1500, 620 + 130 * Math.abs(meta - inicio));
  let t0 = 0;
  const paso = (t: number) => {
    t0 ||= t;
    const k = Math.min(1, (t - t0) / dura);
    avance = k === 1 ? meta : inicio + (meta - inicio) * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
    pintar();
    if (k < 1) animacion = requestAnimationFrame(paso);
  };
  animacion = requestAnimationFrame(paso);
}

function ir(i: number, animar = true) {
  actual = Math.min(total - 1, Math.max(0, i));
  if (hojear()) {
    if (animar) animarHasta(pliegoDePagina(actual));
    else { cancelAnimationFrame(animacion); avance = pliegoDePagina(actual); pintar(); }
  } else {
    libro.scrollTo({ left: actual * libro.clientWidth, behavior: animar && !quieto.matches ? 'smooth' : 'instant' });
  }
  rotulos();
}

function mover(d: 1 | -1) {
  if (!hojear()) return ir(actual + d);
  const p = Math.min(ultimo, Math.max(0, pliegoDePagina(actual) + d));
  ir(paginasDePliego(p, total).find((n) => n !== null)!);
}

/* Cambia entre libro y deslizar sin perder la página. */
function acomodar() {
  document.documentElement.classList.toggle('hojear', hojear());
  document.documentElement.classList.toggle('deslizar', !hojear());
  if (!hojear()) {
    cancelAnimationFrame(animacion);
    libro.style.transform = '';
    paginas.forEach((el) => el.removeAttribute('style'));
  }
  ir(actual, false);
}

antes.addEventListener('click', () => mover(-1));
despues.addEventListener('click', () => mover(1));
addEventListener('keydown', (e) => {
  if (visor.open || e.altKey || e.ctrlKey || e.metaKey) return;
  const accion = { ArrowRight: () => mover(1), PageDown: () => mover(1), ArrowLeft: () => mover(-1), PageUp: () => mover(-1), Home: () => ir(0), End: () => ir(total - 1) }[e.key];
  if (accion) { e.preventDefault(); accion(); }
});
pestanas.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); ir(Number(a.dataset.etapa)); }));
addEventListener('hashchange', () => ir(paginaDeHash(location.hash, total)));
addEventListener('resize', () => acomodar());

/* Deslizar: la página actual es la que quedó en pantalla. */
let espera = 0;
libro.addEventListener('scroll', () => {
  if (hojear()) return;
  clearTimeout(espera);
  espera = window.setTimeout(() => {
    if (hojear()) return;
    const i = Math.round(libro.scrollLeft / libro.clientWidth);
    if (i !== actual) { actual = i; rotulos(); }
  }, 90);
});

/* Arrastrar la hoja, o clic en el papel para pasarla. */
let agarre: { x: number; desde: number; id: number; movio: boolean } | null = null;
let ignorarClic = false;
libro.addEventListener('pointerdown', (e) => {
  ignorarClic = false;
  if (!hojear() || e.button !== 0) return;
  agarre = { x: e.clientX, desde: pliegoDePagina(actual), id: e.pointerId, movio: false };
});
libro.addEventListener('pointermove', (e) => {
  if (!agarre || e.pointerId !== agarre.id) return;
  const dx = e.clientX - agarre.x;
  if (!agarre.movio) {
    if (Math.abs(dx) < 8) return;
    agarre.movio = true;
    libro.setPointerCapture(e.pointerId);
    libro.classList.add('arrastra');
    cancelAnimationFrame(animacion);
  }
  const d = Math.max(-1, Math.min(1, -dx / (libro.clientWidth * 0.8)));
  avance = Math.max(0, Math.min(ultimo, agarre.desde + d));
  pintar();
});
function soltar(e: PointerEvent) {
  if (!agarre || e.pointerId !== agarre.id) return;
  const { desde, movio } = agarre;
  agarre = null;
  libro.classList.remove('arrastra');
  if (!movio) return;
  ignorarClic = true;
  const d = avance - desde;
  if (Math.abs(d) > 0.18) mover(d > 0 ? 1 : -1);
  else animarHasta(desde);
}
libro.addEventListener('pointerup', soltar);
libro.addEventListener('pointercancel', soltar);

const lienzo = visor.querySelector<HTMLElement>('.lienzo')!;
const grande = visor.querySelector<HTMLImageElement>('img')!;
libro.addEventListener('click', (e) => {
  if (ignorarClic) { ignorarClic = false; e.preventDefault(); return; }
  const el = e.target as HTMLElement;
  if (el.closest('a')) return;
  const boton = el.closest<HTMLElement>('.ampliar');
  if (boton) {
    grande.src = boton.dataset.grande!;
    grande.alt = boton.dataset.alt!;
    visor.querySelector('p')!.textContent = boton.closest('figure')?.querySelector('figcaption')?.textContent ?? '';
    acercar(false);
    visor.showModal();
    return;
  }
  if (!hojear()) return;
  const caja = libro.getBoundingClientRect();
  mover(e.clientX > caja.left + caja.width / 2 ? 1 : -1);
}, true);

function acercar(si: boolean, fx = 0.5, fy = 0.5) {
  visor.classList.toggle('cerca', si);
  $('#acercar').textContent = si ? 'Alejar' : 'Acercar';
  if (si) lienzo.scrollTo(fx * grande.offsetWidth - lienzo.clientWidth / 2, fy * grande.offsetHeight - lienzo.clientHeight / 2);
}
$('#acercar').addEventListener('click', () => acercar(!visor.classList.contains('cerca')));
grande.addEventListener('click', (e) => acercar(!visor.classList.contains('cerca'), e.offsetX / grande.offsetWidth, e.offsetY / grande.offsetHeight));
$('#cerrar').addEventListener('click', () => visor.close());
visor.addEventListener('close', () => grande.removeAttribute('src'));

acomodar();
