// Prints the board papers: notas.json + persona.ts -> notas/*.png, plus the link zones for the site.
// Usage: node capturar.mjs <path to playwright-core>   (uses the installed Chrome)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { persona as d } from '../../sitio/src/data/persona.ts';
const AQUI = dirname(fileURLToPath(import.meta.url));
const { chromium } = await import(pathToFileURL(join(process.argv[2], 'index.mjs')).href);
const PX = 4000; // pixels per meter
const papeles = JSON.parse(readFileSync(join(AQUI, 'notas.json'), 'utf8'));
delete papeles._;
const papel = `data:image/png;base64,${readFileSync(join(AQUI, '..', 'acabados', 'papel.png')).toString('base64')}`;
const via = (v) => `<li><small>${v.nombre}</small><a data-href="${v.href}">${v.texto}</a></li>`;
const cuerpo = {
  hoja: `<h1>${d.nombre}</h1><hr><p>${d.presentacion}</p>`,
  foto: `<div class="copia"></div><p>${d.ciudad}</p>`,
  contacto: `<h2>Contacto</h2><ul>${d.vias.map(via).join('')}</ul>`,
  hago: `<h2>Lo que hago</h2><ul>${d.hace.map((h) => `<li>${h}</li>`).join('')}</ul>`,
  cv: `<i></i><h2>${d.cv ? `<a data-href="${d.cv}">Hoja de vida</a>` : 'Hoja de vida'}</h2><p>${d.cv ? `<a data-href="${d.cv}">Abrir el PDF</a>` : 'Muy pronto'}</p>`,
};
const html = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=El+Messiri:wght@500;600;700&display=block">
<svg width="0" height="0" style="position:absolute"><filter id="tinta" x="-2%" y="-2%" width="104%" height="104%">
  <!-- Ink bleeds a little into the fiber and does not cover evenly -->
  <feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="3" seed="4" result="borde"/>
  <feDisplacementMap in="SourceGraphic" in2="borde" scale="2.6" result="corrida"/>
  <feTurbulence type="fractalNoise" baseFrequency=".02 .024" numOctaves="4" seed="9"/>
  <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.5" result="carga"/>
  <feComposite in="corrida" in2="carga" operator="in" result="a"/>
  <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="2"/>
  <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 2.05" result="poros"/>
  <feComposite in="a" in2="poros" operator="in"/></filter></svg>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; } body { background: #777; font: 600 88px/1.34 'El Messiri'; color: #2a1d16; }
  section { position: relative; overflow: hidden; margin: 60px; } section > * { position: relative; }
  section::after { content: ''; position: absolute; inset: 0; background: url(${papel}) 0 0 / 1100px; mix-blend-mode: soft-light; opacity: .95; }
  .t { height: 100%; } .t > :not(.copia) { filter: url(#tinta); } ul { list-style: none; } h1, h2 { font-weight: 700; letter-spacing: -.015em; }
  #hoja { background: #efe7d8; } #hoja .t { padding: 150px 130px; }
  #hoja h1 { font-size: 262px; line-height: .92; color: #9a3f20; } #hoja hr { width: 100%; height: 7px; border: 0; background: #2a1d16; margin: 74px 0 66px; } #hoja p { font-size: 89px; }
  #foto { background: #f4f0ea; } #foto .copia { position: absolute; inset: 62px 62px 208px; background: radial-gradient(120% 100% at 30% 18%, #c9b8a6, #97806c 60%, #6b5647); } #foto p { position: absolute; left: 66px; bottom: 52px; font-size: 76px; }
  #contacto::after { opacity: .5; }
  #contacto { background: #98492e; color: #fbeee4; } #contacto .t { padding: 128px 130px 0; } #contacto h2 { font-size: 196px; line-height: 1.05; margin-bottom: 34px; }
  #contacto li { height: 262px; } #contacto small { display: block; font-size: 66px; line-height: 1.1; } #contacto a { font-size: 124px; line-height: 1.12; font-weight: 700; border-bottom: 6px solid; }
  #hago { background: #f1eee4; } #hago::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(#8fb0b84d 0 3px, transparent 3px 40px), repeating-linear-gradient(90deg, #8fb0b84d 0 3px, transparent 3px 40px), repeating-linear-gradient(#7da2ac80 0 4px, transparent 4px 200px), repeating-linear-gradient(90deg, #7da2ac80 0 4px, transparent 4px 200px); }
  #hago .t { padding: 138px 82px 0; } #hago h2 { font-size: 142px; line-height: 1.1; color: #9a3f20; margin-bottom: 26px; } #hago li { font-size: 73px; line-height: 1.32; font-weight: 700; }
  #cv { background: #c2a27c; } #cv .t { padding: 86px 60px 0 210px; } #cv i { position: absolute; left: 82px; top: 50%; width: 62px; height: 62px; margin-top: -31px; border-radius: 50%; background: #35261c; box-shadow: 0 0 0 22px #a98660; } #cv h2 { font-size: 122px; line-height: 1.1; } #cv p { font-size: 72px; }
</style>${Object.entries(papeles).map(([k, p]) => `<section id="${k}" style="width:${p.w * PX}px;height:${p.h * PX}px"><div class="t">${cuerpo[k]}</div></section>`).join('')}`;
const b = await chromium.launch({ channel: 'chrome', headless: true });
const pag = await b.newPage({ viewport: { width: 2000, height: 1600 } });
await pag.setContent(html, { waitUntil: 'networkidle' });
await pag.evaluate(() => document.fonts.ready);
const zonas = {};
for (const [k, p] of Object.entries(papeles)) {
  await pag.locator(`#${k}`).screenshot({ path: join(AQUI, `${k}.png`) });
  const r = await pag.evaluate((id) => { const s = document.getElementById(id); const c = s.getBoundingClientRect(); const t = s.querySelector('.t'); if (t.scrollHeight > c.height + 1 || t.scrollWidth > c.width + 1) console.log('overflows', id); return { sobra: Math.round(c.height - t.scrollHeight), enlaces: [...s.querySelectorAll('[data-href]')].map((a) => { const q = a.getBoundingClientRect(); return { x: (q.x - c.x - 24) / c.width, y: (q.y - c.y - 20) / c.height, w: (q.width + 48) / c.width, h: (q.height + 40) / c.height, href: a.dataset.href }; }) }; }, k);
  zonas[k] = { ...p, enlaces: r.enlaces };
  console.log(k, 'spare', r.sobra, 'links', r.enlaces.length);
}
writeFileSync(join(AQUI, '..', '..', 'sitio', 'src', 'data', 'pizarron.json'), JSON.stringify(zonas, null, 1));
await b.close();
