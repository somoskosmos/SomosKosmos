'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { LoaderLogo } from '@/components/home/kosmos/Loader';
import { endLoader } from '@/components/home/kosmos/loader-exit';

// Loader de entrada de cada caso: el logo de la home, más corto, mientras se cargan la portada y la galería.
// - Entrando directo a la dirección lo prende el script (primer pintado); navegando dentro de la web, el componente.
// - Una vez por caso y por visita (y al recargar): después las imágenes ya están en el navegador.
// - A los 4 s se abre igual y las imágenes siguen cargando. Cada una espera a estar lista para aparecer (data-wait).
// - Sin JS no existe: las imágenes quedan con su carga normal.
const MAX_WAIT = 4000;
const HARD_CAP = 6000; // si algo falla, se quita igual

declare global {
  interface Window { __kcDirect?: string }
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const keyOf = (slug: string) => `kc-seen-${slug}`;

const script = (slug: string) => `(function(){try{
window.__kcDirect='${slug}';
var r=document.documentElement,n=(performance.getEntriesByType('navigation')[0]||{}).type,seen=null;
try{seen=sessionStorage.getItem('${keyOf(slug)}');}catch(e){}
if(location.hash||(seen&&n!=='reload'))return;
r.classList.add('ks-loading','kc-hold');
window.__ksLoaderCap=setTimeout(function(){r.classList.remove('ks-loading','kc-hold');},${HARD_CAP});
}catch(e){}})();`;

const wasSeen = (slug: string) => {
  try { return sessionStorage.getItem(keyOf(slug)) !== null; } catch { return false; }
};

/** Pide ya todas las imágenes del caso (sin esperar al scroll) y avisa cuando están listas para mostrarse. */
function loadImages(root: HTMLElement): Promise<unknown> {
  const imgs = Array.from(root.querySelectorAll<HTMLImageElement>('.kc-cover img, .kc-gi img, .kc-web-win img'));
  return Promise.allSettled(imgs.map((img) => {
    if (!img.complete || !img.naturalWidth) img.dataset.wait = '';
    img.loading = 'eager';
    return img.decode().finally(() => { delete img.dataset.wait; });
  }));
}

export function CaseLoader({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const direct = useRef<boolean | null>(null);

  // antes del primer pintado, así no se llega a ver la página a medio cargar
  useIsoLayoutEffect(() => {
    const root = ref.current?.closest<HTMLElement>('.ks');
    if (!root) return;
    const html = document.documentElement;
    if (direct.current === null) direct.current = window.__kcDirect === slug;
    window.__kcDirect = undefined;

    const release = () => html.classList.remove('kc-hold');
    if (!direct.current && !location.hash && !wasSeen(slug)) {
      html.classList.add('ks-loading', 'kc-hold');
      window.__ksLoaderCap = window.setTimeout(() => html.classList.remove('ks-loading', 'kc-hold'), HARD_CAP);
    }

    let limit = 0;
    const images = loadImages(root);
    const wait = Promise.race([images, new Promise((r) => { limit = window.setTimeout(r, MAX_WAIT); })]);
    void endLoader(root, { wait, seenKey: keyOf(slug), onOpen: release });

    return () => {
      window.clearTimeout(limit);
      window.clearTimeout(window.__ksLoaderCap);
      html.classList.remove('ks-loading', 'kc-hold');
    };
  }, [slug]);

  return (
    <>
      <script id="kc-loader-js" dangerouslySetInnerHTML={{ __html: script(slug) }} />
      <div ref={ref} className="ks-loader" aria-hidden="true"><LoaderLogo /></div>
    </>
  );
}
