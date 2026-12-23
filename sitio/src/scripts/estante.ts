// Shelf of the non-3D version: a hovered book leaves the row, shows its cover and changes the backdrop.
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
      // On wide touch screens, the first tap pulls it out and the second opens it
      if (ancho.matches && !l.classList.contains('activo')) { ev.preventDefault(); abrir(i); return; }
      // The cover morphs into the reader's cover (cross-page view transition)
      l.querySelector<HTMLElement>('.tapa')!.style.viewTransitionName = 'cuaderno';
    });
  });

  // Phone: the notebook in front decides the backdrop
  const fila = e.querySelector<HTMLElement>('.libros')!;
  const alFrente = () => {
    if (ancho.matches) return;
    const fin = fila.scrollLeft >= fila.scrollWidth - fila.clientWidth - 4;
    const paso = libros[1].offsetLeft - libros[0].offsetLeft;
    const i = fin ? libros.length - 1 : Math.round(fila.scrollLeft / paso);
    if (!libros[i].classList.contains('activo')) abrir(i);
  };
  fila.addEventListener('scroll', alFrente, { passive: true });
  alFrente();

  new IntersectionObserver(([v], o) => {
    if (!v.isIntersecting) return;
    o.disconnect();
    e.classList.add('llegando', 'puesto');
    setTimeout(() => e.classList.remove('llegando'), 1500);
  }, { threshold: 0.35 }).observe(e);
}
// When coming back with the back button, no cover should stay tagged
addEventListener('pageshow', () => document.querySelectorAll<HTMLElement>('.tapa').forEach((t) => { t.style.viewTransitionName = ''; }));
