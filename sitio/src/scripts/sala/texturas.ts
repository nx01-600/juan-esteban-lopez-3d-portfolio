import { LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace, Texture, type WebGLRenderer } from 'three';

/** Loads and releases pages as they get closer or farther. Images are decoded off the main thread. */
export class Paginas {
  private cache = new Map<string, Promise<Texture | null>>();
  constructor(private render: WebGLRenderer, private ancho: number) {}

  pedir(url: string): Promise<Texture | null> {
    let p = this.cache.get(url);
    if (!p) {
      p = this.traer(url).catch(() => { this.cache.delete(url); return null; });
      this.cache.set(url, p);
    }
    return p;
  }

  private async traer(url: string): Promise<Texture> {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    const mapa = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', resizeWidth: this.ancho, resizeQuality: 'high' });
    const t = new Texture(mapa);
    t.flipY = false;
    t.colorSpace = SRGBColorSpace;
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = Math.min(8, this.render.capabilities.getMaxAnisotropy());
    t.needsUpdate = true;
    this.render.initTexture(t);
    return t;
  }

  /** Releases everything not in `vigentes`. */
  soltar(vigentes: Set<string>) {
    for (const [url, p] of this.cache) {
      if (vigentes.has(url)) continue;
      this.cache.delete(url);
      p.then((t) => { if (t) { (t.image as ImageBitmap).close?.(); t.dispose(); } });
    }
  }
}
