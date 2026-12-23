// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  devToolbar: { enabled: false },
  site: 'https://portafolio-juan-esteban-lopez-arquitecto.vercel.app',
  fonts: [
    { provider: fontProviders.google(), name: 'Archivo', cssVariable: '--letra', weights: ['400 800'], styles: ['normal'], subsets: ['latin'], fallbacks: ['Arial', 'sans-serif'] },
    { provider: fontProviders.google(), name: 'El Messiri', cssVariable: '--titular', weights: ['400 700'], styles: ['normal'], subsets: ['latin'], fallbacks: ['Trebuchet MS', 'sans-serif'] },
    { provider: fontProviders.google(), name: 'IBM Plex Mono', cssVariable: '--mono', weights: [400, 500], styles: ['normal'], subsets: ['latin'], fallbacks: ['ui-monospace', 'monospace'] },
  ],
});
