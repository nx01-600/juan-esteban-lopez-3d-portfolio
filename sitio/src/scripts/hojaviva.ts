// One sheet of the reader while it turns: the real pages cloned into thin strips that follow the bent paper.
import { contorno, deFrente, doblar, linea, matriz, penumbra, pliegues, type Forma, type Gesto, type Vista } from './curva';

/** One side of a strip: its piece of page and two shades that fade towards each other, so light changes smoothly along the paper. */
interface Cara { el: HTMLElement; s1: HTMLElement; s2: HTMLElement; x: number; visto: boolean }
interface Tira { frente: Cara; dorso: Cara; medio: number; vacia: boolean }

const div = (clase: string) => { const d = document.createElement('div'); d.className = clase; return d; };

/** Copy of a page without anything that could repeat or load late. */
function copiar(p: HTMLElement) {
  const c = p.cloneNode(true) as HTMLElement;
  c.removeAttribute('id');
  c.removeAttribute('style');
  const originales = p.querySelectorAll('img');
  c.querySelectorAll('img').forEach((img, i) => {
    const o = originales[i];
    if (o.currentSrc) { img.removeAttribute('srcset'); img.removeAttribute('sizes'); img.src = o.currentSrc; }
    img.loading = 'eager';
    img.decoding = 'sync';
  });
  return c;
}

export class HojaViva {
  readonly el = div('viva');
  private tiras: Tira[] = [];

  /** `dorso` null: plain paper, for one-page view. */
  constructor(frente: HTMLElement, dorso: HTMLElement | null, private v: Vista, readonly f: Forma) {
    this.el.inert = true;
    this.el.setAttribute('aria-hidden', 'true');
    const [cf, cd] = [copiar(frente), dorso && copiar(dorso)];
    const cara = (clon: HTMLElement | null): Cara => {
      const el = div('tira');
      el.style.height = `${v.h}px`;
      const [s1, s2] = [div('luz'), div('luz')];
      el.append(clon ? clon.cloneNode(true) : div('papel'), s1, s2);
      this.el.append(el);
      return { el, s1, s2, x: 0, visto: false };
    };
    for (let i = 0; i < f.n; i++) this.tiras.push({ dorso: cara(cd), frente: cara(cf), medio: 0, vacia: false });
    this.sesgar(f.sesgo);
  }

  /** Cuts the strips along the folds. Only when the slant changes: in the air, nothing but transform and opacity moves. */
  sesgar(sesgo: number) {
    const { f, v } = this;
    f.sesgo = f.rigida ? 0 : sesgo;
    const s = pliegues(f, v.w);
    this.tiras.forEach((t, i) => {
      const p = contorno(i, f, v);
      t.vacia = p.length < 3;
      for (const c of [t.frente, t.dorso]) { this.ver(c, false); c.el.style.display = t.vacia ? 'none' : ''; }
      if (t.vacia) return;
      const xs = p.map((q) => q[0]);
      const [a, b] = [Math.floor(Math.min(...xs)), Math.ceil(Math.max(...xs))];
      const ancho = b - a;
      t.medio = Math.min(v.w, linea((s[i] + s[i + 1]) / 2, f.sesgo, 0.5));
      // The gradient runs across the strip, following its slant
      const giro = Math.atan2(linea(s[i], f.sesgo, 0) - linea(s[i], f.sesgo, 1), v.h);
      const largo = ancho * Math.cos(giro) + v.h * Math.abs(Math.sin(giro));
      const en = (k: number) => (linea(s[k], f.sesgo, 0.5) - a - ancho / 2) * Math.cos(giro) + largo / 2;
      // On the back everything runs the other way: x becomes w - x
      for (const [c, k] of [[t.frente, 1], [t.dorso, -1]] as const) {
        c.x = k > 0 ? a : v.w - b;
        c.el.style.width = `${ancho}px`;
        c.el.style.clipPath = `polygon(${p.map(([x, y]) => `${(k > 0 ? x - a : b - x).toFixed(2)}px ${y.toFixed(2)}px`).join()})`;
        (c.el.firstElementChild as HTMLElement).style.left = `${-c.x}px`;
        const grad = (x: string, y: string) => `linear-gradient(${(k * (90 + (giro * 180) / Math.PI)).toFixed(3)}deg, ${x} ${en(i).toFixed(2)}px, ${y} ${en(i + 1).toFixed(2)}px)`;
        c.s1.style.background = grad('rgb(34 20 12)', 'rgb(34 20 12 / 0)');
        c.s2.style.background = grad('rgb(34 20 12 / 0)', 'rgb(34 20 12)');
      }
    });
  }

  /** Places the sheet. Within it, strips farther from the spine are always higher, as in the document order. `orden` stacks several sheets: a lower one is on top at the right, and under at the left. */
  poner(g: Gesto, orden: number) {
    const { v, f } = this;
    const poses = doblar(g, f, v);
    this.apilar(g.t < 0.5 ? 100 - orden : 100 + orden);
    const normal = (i: number) => { const m = poses[Math.min(f.n - 1, Math.max(0, i))]; return [m[6], m[7], m[8]]; };
    this.tiras.forEach((t, i) => {
      if (t.vacia) return;
      const de = deFrente(poses[i], v, t.medio, v.h / 2);
      const [c, otra] = de ? [t.frente, t.dorso] : [t.dorso, t.frente];
      const k = de ? 0.5 : -0.5;
      const luz = (p: number[], q: number[]) => penumbra((p[0] + q[0]) * k, (p[1] + q[1]) * k, (p[2] + q[2]) * k).toFixed(3);
      this.mover(c, poses[i], !de);
      c.s1.style.opacity = luz(normal(i - 1), normal(i));
      c.s2.style.opacity = luz(normal(i), normal(i + 1));
      this.ver(c, true);
      this.ver(otra, false);
    });
  }

  /** Lies under the open pages, already painted, waiting for its turn. Each side only where a page covers it. */
  calentar(frente: boolean, dorso: boolean) {
    this.apilar(0);
    const [a, b] = [0, 1].map((t) => doblar({ t, arco: 1 }, this.f, this.v));
    this.tiras.forEach((t, i) => {
      if (t.vacia) return;
      this.mover(t.frente, a[i], false);
      this.mover(t.dorso, b[i], true);
      for (const c of [t.frente, t.dorso]) c.s1.style.opacity = c.s2.style.opacity = '0';
      this.ver(t.frente, frente);
      this.ver(t.dorso, dorso);
    });
  }

  private apilar(z: number) { const s = String(z); if (this.el.style.zIndex !== s) this.el.style.zIndex = s; }
  private mover(c: Cara, m: Parameters<typeof matriz>[0], dorso: boolean) { c.el.style.transform = `matrix3d(${matriz(m, this.v, c.x, dorso).map((n) => +n.toFixed(9)).join()})`; }
  private ver(c: Cara, si: boolean) { if (c.visto !== si) { c.visto = si; c.el.style.visibility = si ? 'visible' : 'hidden'; } }

  guardar() { for (const t of this.tiras) { this.ver(t.frente, false); this.ver(t.dorso, false); } }

  /** Resolves when every picture can be painted without waiting. */
  async lista() {
    await Promise.all([...this.el.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
  }
}
