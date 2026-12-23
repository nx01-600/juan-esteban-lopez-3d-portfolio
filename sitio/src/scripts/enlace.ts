// Links that leave the page. Browsers that cannot show a PDF (many Android ones) get our own viewer instead of a download.
const destino = (href: string) => (/\.pdf$/i.test(href) && !navigator.pdfViewerEnabled ? '/hoja-de-vida/' : href);

export function abrir(href: string) {
  if (href.startsWith('mailto:')) { location.href = href; return; }
  const v = open(destino(href), '_blank');
  if (v) v.opener = null;
  else location.href = destino(href); // new tab blocked: same tab
}
for (const a of document.querySelectorAll<HTMLAnchorElement>('a[href$=".pdf"]:not([download])')) a.href = destino(a.getAttribute('href')!);
