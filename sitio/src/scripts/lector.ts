import { avanceDeBorde, borde, llegar, type Vista } from './curva';
import { HojaViva } from './hojaviva';
import { paginaDeHash, paginasDePliego, pliegoDePagina, totalPliegos } from './libro';
import { ampliar, visor } from './visor';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const limitar = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const raiz = document.documentElement;
const libro = $('#libro');
const escena = $('.escena');
const paginas = [...libro.querySelectorAll<HTMLElement>('.pagina')];
const [antes, despues] = [$<HTMLButtonElement>('#antes'), $<HTMLButtonElement>('#despues')];
const cuenta = $('#cuenta');
const pestanas = [...document.querySelectorAll<HTMLAnchorElement>('[data-etapa]')];
const total = paginas.length;
const ancho = matchMedia('(min-width: 900px) and (min-height: 480px)');
const quieto = matchMedia('(prefers-reduced-motion: reduce)');

const [luzIzq, luzDer] = ['izq', 'der'].map((l) => { const d = document.createElement('div'); d.className = `caida ${l}`; d.append(document.createElement('i')); libro.append(d); return d.firstElementChild as HTMLElement; });
// The shadow of the book belongs to the desk, so no page darkens its neighbor
const suelos = ['izq', 'der'].map((l) => { const d = document.createElement('div'); d.className = `suelo ${l}`; libro.prepend(d); return d; });
const vuelo = document.createElement('div');
vuelo.className = 'vuelo';
libro.append(vuelo);

/*
 * A "view" is what is open: a spread on wide screens, a single page on phones.
 * Going from view a to view b > a turns one sheet: its front is the right page of a, its back the left page of b.
 */
let doble = ancho.matches;
let vista: Vista = { w: 0, h: 0, ojo: 1, cx: 0 };
let pos = 0;
const ultima = () => (doble ? totalPliegos(total) - 1 : total - 1);
const caras = (v: number): [number | null, number | null] => (doble ? paginasDePliego(v, total) : [null, v]);
/** On phones the spine is at the screen edge: past this point the sheet is already out of sight. */
const FIN = () => (doble ? 1 : 0.8);

interface Vuelo { a: number; b: number; hoja: HojaViva; t: number; v: number; arco: number; desde: number; hasta: number; vel: number; reloj: number; dura: number; mano: boolean; meta: number; quedan: number }
let vuelos: Vuelo[] = [];
let antesT = 0;
let vivo = false;

/** Turned with a button, the bottom corner goes first. */
const SESGO = 0.3;

// ---------- Sheets are prepared ahead, so turning starts at once
const hojas = new Map<string, HojaViva>();
const clave = (a: number, b: number) => `${a}-${b}`;
function hojaDe(a: number, b: number) {
  const k = clave(a, b);
  let h = hojas.get(k);
  if (!h) {
    const [f, d] = [caras(a)[1]!, doble ? caras(b)[0] : null];
    const rigida = f === 0 || (doble ? d === total - 1 : f === total - 1); // covers are board, not paper
    h = new HojaViva(paginas[f], d === null ? null : paginas[d], vista, { sesgo: SESGO, n: rigida ? 1 : Math.round(limitar(vista.w / 28, 14, 24)), rigida });
    vuelo.append(h.el);
  }
  hojas.delete(k);
  hojas.set(k, h);
  for (const [viejo, x] of hojas) {
    if (hojas.size <= 5) break;
    if (vuelos.some((f) => f.hoja === x) || x === h) continue;
    x.el.remove();
    hojas.delete(viejo);
  }
  return h;
}
/** Loads and decodes the pictures of some pages. */
const traer = (cuales: number[]) => Promise.all(cuales.flatMap((i) => [...paginas[i].querySelectorAll('img')]).map((im) => { im.loading = 'eager'; return im.decode().catch(() => {}); }));
let turno = 0;
async function preparar() {
  const yo = ++turno;
  // Pictures around the open pages load and decode before they are needed
  const cerca = [-2, -1, 0, 1, 2].flatMap((d) => (pos + d >= 0 && pos + d <= ultima() ? caras(pos + d) : [])).filter((i) => i !== null) as number[];
  paginas.forEach((p, i) => { p.style.display = cerca.includes(i) || visibles.has(i) ? '' : 'none'; });
  await traer(cerca);
  if (quieto.matches) return;
  for (const [a, b] of [[pos, pos + 1], [pos - 1, pos]]) {
    await new Promise<void>((r) => ('requestIdleCallback' in window ? requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 60)));
    if (yo !== turno || vuelos.length) return;
    if (a < 0 || b > ultima()) continue;
    const h = hojaDe(a, b);
    await h.lista();
    if (yo !== turno || vuelos.length) return;
    const [i, d] = caras(pos);
    h.calentar(d !== null, doble && i !== null);
  }
}

// ---------- Drawing
let visibles = new Set<number>();
function pintar() {
  const enAire = vuelos.filter((f) => f.quedan < 0);
  const lo = enAire.length ? enAire[0].a : pos;
  const hi = enAire.length ? enAire[enAire.length - 1].b : pos;
  const quietas = new Set([caras(lo)[0], caras(hi)[1]].filter((i) => i !== null) as number[]);
  // What was visible stays under the landing sheet until it leaves
  const debajo = vuelos.length > enAire.length ? visibles : new Set<number>();
  // The pages that come next wait painted under the open ones, only where these cover them
  const [izq, der] = [caras(lo)[0], caras(hi)[1]];
  const listas = new Set([izq !== null && lo > 0 ? caras(lo - 1)[0] : null, der !== null && hi < ultima() ? caras(hi + 1)[1] : null].filter((i) => i !== null) as number[]);
  paginas.forEach((p, i) => {
    const z = quietas.has(i) ? '2' : debajo.has(i) || listas.has(i) ? '1' : '';
    if (z) { if (p.style.display) p.style.display = ''; if (p.style.zIndex !== z) p.style.zIndex = z; }
    const v = z ? 'visible' : 'hidden';
    if (p.style.visibility !== v) p.style.visibility = v;
    if (p.inert !== !quietas.has(i)) p.inert = !quietas.has(i);
  });
  suelos[0].style.opacity = izq === null ? '0' : '1';
  suelos[1].style.opacity = der === null ? '0' : '1';
  visibles = new Set([...quietas, ...debajo]);
  for (const f of vuelos) f.hoja.poner(f, f.a % 50);

  // Shadow that the sheets cast on the resting pages
  const sombra = (el: HTMLElement, f: Vuelo | undefined, lado: 1 | -1) => {
    if (!f || (!doble && lado < 0)) { el.style.opacity = '0'; return; }
    // It starts under the edge, follows its slant and spreads as the sheet rises
    const [arriba, abajo] = [borde(f, f.hoja.f, 0, vista) * lado, borde(f, f.hoja.f, 1, vista) * lado];
    const x = (arriba + abajo) / 2;
    const alto = Math.sin(Math.PI * limitar(f.t, 0, 1));
    const giro = x > 0 ? (Math.atan((arriba - abajo) / vista.h) * -lado) : 0;
    el.style.opacity = (0.7 * Math.sqrt(alto) * limitar(1.1 + x / vista.w, 0, 1)).toFixed(3);
    el.style.transform = `translateX(${((Math.max(x, 0) - 6) * lado).toFixed(1)}px) skewX(${giro.toFixed(4)}rad) scaleX(${(0.05 + 0.5 * alto).toFixed(3)})`;
  };
  sombra(luzDer, enAire[enAire.length - 1], 1);
  sombra(luzIzq, enAire[0], -1);

  if (doble) {
    // Closed, the book is centered on its cover; it slides as it opens
    const abre = lo > 0 ? 1 : enAire.length ? limitar(enAire[0].t, 0, 1) : 0;
    const cierra = hi < ultima() ? 0 : enAire.length ? limitar(enAire[enAire.length - 1].t, 0, 1) : 1;
    libro.style.transform = `translateX(${(((cierra - (1 - abre)) * vista.w) / 2).toFixed(2)}px)`;
  } else libro.style.transform = '';
}

function cuadro(ahora: number) {
  const dt = Math.min(0.04, (ahora - antesT) / 1000 || 0.016);
  antesT = ahora;
  let sigue = false;
  for (const f of vuelos) {
    if (f.quedan >= 0) { f.quedan--; sigue = true; continue; }
    const t0 = f.t;
    if (f.mano) f.t += (f.meta - f.t) * (1 - Math.exp(-dt * 30));
    else {
      f.reloj = Math.min(f.dura, f.reloj + dt);
      f.t = limitar(llegar(f.desde, f.vel * f.dura, f.hasta, f.reloj / f.dura), 0, 1);
    }
    f.v = 0.55 * f.v + 0.45 * ((f.t - t0) / dt);
    // The paper trails behind the hand; if the hand turns back, it takes a moment to swing over
    if (Math.abs(f.v) > 0.08) f.arco += (Math.sign(f.v) - f.arco) * (1 - Math.exp(-dt * 7));
    sigue = true;
  }
  // A sheet that landed is removed two frames after its page is already painted below
  const enAire = vuelos.filter((f) => f.quedan < 0);
  const [prim, ult] = [enAire[0], enAire[enAire.length - 1]];
  const llego = (f: Vuelo | undefined, fin: number) => f && !f.mano && f.reloj >= f.dura && f.hasta === fin;
  if (llego(prim, FIN())) prim.quedan = 2;
  else if (llego(ult, 0)) ult.quedan = 2;
  for (const f of vuelos) if (f.quedan === 0) f.hoja.guardar();
  const quedan = vuelos.filter((f) => f.quedan !== 0);
  const cambio = quedan.length !== vuelos.length;
  vuelos = quedan;
  pintar();
  if (sigue && vuelos.length) requestAnimationFrame(cuadro);
  else { vivo = false; if (cambio) preparar(); }
}
const pedir = () => { if (!vivo) { vivo = true; antesT = performance.now(); requestAnimationFrame(cuadro); } };

function lanzar(f: Vuelo, hasta: number, dura: number) {
  f.mano = false;
  f.desde = f.t;
  f.vel = f.v;
  f.hasta = hasta;
  f.reloj = 0;
  f.dura = dura;
  pedir();
}
function crear(a: number, b: number, t: number, sesgo = SESGO): Vuelo {
  const f: Vuelo = { a, b, hoja: hojaDe(a, b), t, v: 0, arco: t < 0.5 ? 1 : -1, desde: t, hasta: t, vel: 0, reloj: 0, dura: 1, mano: false, meta: t, quedan: -1 };
  if (f.hoja.f.sesgo !== sesgo) f.hoja.sesgar(sesgo);
  // Opening or closing the book uncovers the desk: nothing may be waiting there
  if (a === 0 || b === ultima()) for (const h of hojas.values()) if (h !== f.hoja && !vuelos.some((x) => x.hoja === h)) h.guardar();
  vuelos.push(f);
  vuelos.sort((x, y) => x.a - y.a);
  return f;
}
const DURA = () => (doble ? 1.05 : 0.8);

// ---------- Going somewhere
function rotulos() {
  const [i, d] = caras(pos);
  const vista = [i, d].filter((n) => n !== null) as number[];
  const desde = vista[0];
  const hasta = vista[vista.length - 1];
  cuenta.textContent = hasta === 0 ? 'Tapa' : desde === total - 1 ? 'Fin' : desde === hasta ? `${desde} de ${total - 2}` : `${desde}-${hasta} de ${total - 2}`;
  antes.disabled = pos === 0;
  despues.disabled = pos === ultima();
  const etapa = desde > 0 && desde < total - 1 ? pestanas.filter((a) => Number(a.dataset.etapa) <= hasta).pop() : undefined;
  pestanas.forEach((a) => (a === etapa ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  history.replaceState(null, '', desde ? `#p${desde}` : location.pathname + location.search);
}

function ir(v: number, animar = true) {
  v = limitar(v, 0, ultima());
  if (v === pos) return;
  if (!animar || quieto.matches) {
    vuelos.forEach((f) => f.hoja.guardar());
    vuelos = [];
    pos = v;
    pintar();
    rotulos();
    preparar();
    return;
  }
  // Turning back a sheet that is still in the air reverses it; otherwise a new one takes off
  for (let i = 0; i < 6 && pos !== v; i++) {
    const adelante = v > pos;
    const f = vuelos.find((x) => x.quedan < 0 && (adelante ? x.a : x.b) === pos);
    if (f) { lanzar(f, adelante ? FIN() : 0, DURA() * 0.8); pos = adelante ? f.b : f.a; continue; }
    if (vuelos.length > 3) break;
    lanzar(crear(Math.min(pos, v), Math.max(pos, v), adelante ? 0 : FIN()), adelante ? FIN() : 0, DURA());
    pos = v;
  }
  if (!doble) escena.scrollTo({ top: 0, behavior: 'smooth' });
  rotulos();
}
const mover = (d: 1 | -1) => ir(pos + d);
const irPagina = (i: number, animar = true) => ir(doble ? pliegoDePagina(i) : i, animar);

antes.addEventListener('click', () => mover(-1));
despues.addEventListener('click', () => mover(1));
addEventListener('keydown', (e) => {
  if (visor.open || e.altKey || e.ctrlKey || e.metaKey) return;
  const accion = { ArrowRight: () => mover(1), PageDown: () => mover(1), ArrowLeft: () => mover(-1), PageUp: () => mover(-1), Home: () => ir(0), End: () => ir(ultima()) }[e.key];
  if (accion) { e.preventDefault(); accion(); }
});
// A jump lands on pages that may not be here yet: they start coming when the tab is pointed at, and the sheet waits a little for them
for (const a of pestanas) {
  const i = Number(a.dataset.etapa);
  const venir = () => traer(caras(doble ? pliegoDePagina(i) : i).filter((n) => n !== null) as number[]);
  a.addEventListener('pointerenter', venir);
  a.addEventListener('focus', venir);
  a.addEventListener('click', async (e) => { e.preventDefault(); await Promise.race([venir(), new Promise((r) => setTimeout(r, 600))]); irPagina(i); });
}
addEventListener('hashchange', () => irPagina(paginaDeHash(location.hash, total)));

// ---------- The finger or the mouse holds the paper
let agarre: { id: number; x: number; y: number; fil: number; f: Vuelo | null; x0: number; dir: 1 | -1 } | null = null;
let ignorarClic = false;
libro.addEventListener('pointerdown', (e) => {
  ignorarClic = false;
  if (e.button !== 0 || !e.isPrimary || quieto.matches || (visualViewport?.scale ?? 1) > 1.05) return;
  const caja = libro.getBoundingClientRect();
  agarre = { id: e.pointerId, x: e.clientX, y: e.clientY, fil: limitar((e.clientY - caja.top) / vista.h, 0, 1), f: null, x0: 0, dir: 1 };
});
addEventListener('pointermove', (e) => {
  const g = agarre;
  if (!g || e.pointerId !== g.id) return;
  const [dx, dy] = [e.clientX - g.x, e.clientY - g.y];
  if (!g.f) {
    if (Math.abs(dx) < 7) return;
    if (Math.abs(dy) > Math.abs(dx) * 1.4 && e.pointerType !== 'mouse') { agarre = null; return; }
    g.dir = dx < 0 ? 1 : -1;
    const [a, b] = g.dir > 0 ? [pos, pos + 1] : [pos - 1, pos];
    if (a < 0 || b > ultima() || vuelos.length > 3) { agarre = null; return; }
    g.f = vuelos.find((x) => x.quedan < 0 && x.a === a && x.b === b) ?? crear(a, b, g.dir > 0 ? 0 : FIN(), limitar((g.fil - 0.5) * 0.9, -0.38, 0.38));
    g.f.mano = true;
    g.f.meta = g.f.t;
    g.x0 = borde(g.f, g.f.hoja.f, g.fil, vista);
    g.x = e.clientX;
    libro.setPointerCapture(e.pointerId);
    libro.classList.add('arrastra');
    return;
  }
  const f = g.f;
  // On phones, bringing a sheet back has to cover its hidden travel too
  const gana = doble ? 1.12 : g.dir > 0 ? 1.1 : (vista.w - g.x0) / (vista.w * 0.8);
  f.meta = Math.min(FIN(), avanceDeBorde(g.x0 + dx * gana, f.arco, f.hoja.f, g.fil, vista));
  pedir();
});
function soltar(e: PointerEvent) {
  const g = agarre;
  if (!g || e.pointerId !== g.id) return;
  agarre = null;
  libro.classList.remove('arrastra');
  const f = g.f;
  if (!f) return;
  ignorarClic = true;
  const sigue = Math.abs(f.v) > 0.45 ? f.v > 0 : f.t / FIN() > (g.dir > 0 ? 0.3 : 0.7);
  const hasta = sigue ? FIN() : 0;
  f.v = limitar(f.v, -4, 4);
  pos = sigue ? f.b : f.a;
  lanzar(f, hasta, limitar(0.32 + 0.6 * Math.abs(hasta - f.t), 0.35, 0.85));
  rotulos();
}
addEventListener('pointerup', soltar);
addEventListener('pointercancel', soltar);
// Pinched pages pan freely; at normal size a sideways swipe turns the sheet
visualViewport?.addEventListener('resize', () => { libro.style.touchAction = visualViewport!.scale > 1.05 ? 'auto' : ''; });

libro.addEventListener('click', (e) => {
  if (ignorarClic) { ignorarClic = false; e.preventDefault(); e.stopPropagation(); return; }
  const el = e.target as HTMLElement;
  if (el.closest('a')) return;
  const boton = el.closest<HTMLElement>('.ampliar');
  if (boton) {
    ampliar(boton.dataset.grande!, boton.dataset.alt!, boton.closest('figure')?.querySelector('figcaption')?.textContent ?? '');
    return;
  }
  if ((visualViewport?.scale ?? 1) > 1.05) return;
  const caja = escena.getBoundingClientRect();
  const x = (e.clientX - caja.left) / caja.width;
  if (doble) mover(x > 0.5 ? 1 : -1);
  else if (x > 0.7) mover(1);
  else if (x < 0.3) mover(-1);
}, true);

// ---------- Size: whole pixels, so the resting page and the sheet match exactly
function medir() {
  const pagina = caras(pos).find((n) => n !== null) ?? 0;
  const cambia = doble !== ancho.matches;
  doble = ancho.matches;
  raiz.classList.toggle('hojear', doble);
  raiz.classList.toggle('deslizar', !doble);
  const [cw, ch] = [escena.clientWidth, escena.clientHeight];
  const w = doble ? Math.floor(Math.min(ch - 16, (cw - 120) / 2)) : cw;
  const h = doble ? w : Math.max(ch, innerHeight < 500 ? Math.round(cw * 0.92) : 0);
  if (!cambia && w === vista.w && h === vista.h) return;
  vuelos = [];
  hojas.forEach((x) => x.el.remove());
  hojas.clear();
  vista = { w, h, ojo: w * (doble ? 4.6 : 5.2), cx: doble ? 0 : w / 2 };
  if (cambia) pos = doble ? pliegoDePagina(pagina) : pagina;
  libro.style.setProperty('--w', `${w}px`);
  libro.style.setProperty('--h', `${h}px`);
  libro.style.left = doble ? `${Math.floor((cw - 2 * w) / 2)}px` : '0';
  libro.style.top = doble ? `${Math.floor((ch - h) / 2)}px` : '0';
  pintar();
  rotulos();
  preparar();
}
addEventListener('resize', medir);
for (const im of libro.querySelectorAll('img')) im.decoding = 'sync';

const pedida = paginaDeHash(location.hash, total);
pos = doble ? pliegoDePagina(pedida) : pedida;
medir();
if (new URLSearchParams(location.search).has('prueba')) Object.assign(window, { __lector: { ir, get pos() { return pos; }, get vuelos() { return vuelos; }, hojas, pintar, hojaDe, preparar, get vista() { return vista; }, fijar(a: number, b: number, t: number, arco: number) { vuelos.forEach((f) => f.hoja.guardar()); vuelos = []; crear(a, b, t).arco = arco; pintar(); }, quitar() { vuelos.forEach((f) => f.hoja.guardar()); vuelos = []; pintar(); } } });
