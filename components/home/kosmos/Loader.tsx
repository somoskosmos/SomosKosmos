import type React from 'react';
import { rects, W, H } from './logo';
import { rng } from './pixel-engine';

// Loader de entrada: un píxel se multiplica, se desordena y arma el logo; el píxel final queda titilando si falta cargar.
// Va en el HTML y se anima solo con CSS, así aparece en el primer pintado. Lo cierra endLoader (loader-exit.ts).
// - Solo existe con la clase html.ks-loading, que pone este script: sin JS (o al navegar dentro de la web) no aparece.
// - Una vez por visita (y al recargar). No aparece si se entra directo a una sección (#servicios).
// - Tope de 4,5 s: si algo falla o la conexión es muy lenta, se quita igual.
const SCRIPT = `(function(){try{
var r=document.documentElement,n=(performance.getEntriesByType('navigation')[0]||{}).type,seen=null;
try{seen=sessionStorage.getItem('ks-loaded');}catch(e){}
if(location.hash||(seen&&n!=='reload'))return;
r.classList.add('ks-loading');
window.__ksLoaderCap=setTimeout(function(){r.classList.remove('ks-loading');try{sessionStorage.setItem('ks-loaded','1');}catch(e){}},4500);
}catch(e){}})();`;

const rand = rng(43);
const pixels = rects.map(([x, y, s], i) => {
  // del centro del logo a un punto suelto alrededor, y de ahí a su lugar
  const cx = W / 2 - s / 2 - x, cy = H / 2 - s / 2 - y;
  return {
    last: i === rects.length - 1,
    style: {
      '--x': x, '--y': y, '--s': s,
      '--cx': cx, '--cy': cy,
      '--dx': Math.round(cx + (rand() - 0.5) * 56), '--dy': Math.round(cy + (rand() - 0.5) * 44),
      '--in': `${Math.round((x / W) * 260 + rand() * 60)}ms`,
      '--out': `${Math.round(rand() * 150)}ms`,
    } as React.CSSProperties,
  };
});

/** El logo que se arma con los píxeles (también en el loader de los casos). */
export function LoaderLogo() {
  return (
    <div className="ks-ld-logo" style={{ '--w': W, '--h': H } as React.CSSProperties}>
      {pixels.map((p, i) => <i key={i} className={p.last ? 'is-dot' : undefined} style={p.style} />)}
    </div>
  );
}

export function Loader() {
  return (
    <>
      <script id="ks-loader-js" dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div className="ks-loader" aria-hidden="true">
        <LoaderLogo />
      </div>
    </>
  );
}
