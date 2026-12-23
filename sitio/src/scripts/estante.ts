// Estante de la versión sin 3D: al señalar un libro sale de la fila, muestra su tapa y cambia el fondo.
const ancho = matchMedia('(min-width: 900px)');

for (const e of document.querySelectorAll<HTMLElement>('.estante')) {
  const libros = [...e.querySelectorAll<HTMLElement>('.libros li')];
  const [fondos, fichas] = ['.fondos img', '.fichas > div'].map((s) => [...e.querySelectorAll<HTMLElement>(s)]);
  libros.forEach((l, i) => l.style.setProperty('--i', String(i)));

  const abrir = (i: number) => {
    for (const grupo of [libros, fondos, fichas]) grupo.forEach((x, k) => x.classList.toggle('activo', k === i));
  };
  libros.forEach((l, i) => {
    const a = l.querySelector('a')!;
    a.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse') abrir(i); });
    a.addEventListener('focus', () => abrir(i));
    a.addEventListener('click', (ev) => {
      // En pantalla táctil ancha, el primer toque lo saca y el segundo lo abre
      if (ancho.matches && !l.classList.contains('activo')) { ev.preventDefault(); abrir(i); return; }
      // La tapa se convierte en la del lector (transición entre páginas)
      l.querySelector<HTMLElement>('.tapa')!.style.viewTransitionName = 'cuaderno';
    });
  });

  new IntersectionObserver(([v], o) => {
    if (!v.isIntersecting) return;
    o.disconnect();
    e.classList.add('llegando', 'puesto');
    setTimeout(() => e.classList.remove('llegando'), 1500);
  }, { threshold: 0.35 }).observe(e);
}
// Al volver con el botón atrás no debe quedar ninguna tapa marcada
addEventListener('pageshow', () => document.querySelectorAll<HTMLElement>('.tapa').forEach((t) => { t.style.viewTransitionName = ''; }));
