'use client';

import { useEffect } from 'react';
import { subscribe, motionOn } from '@/lib/motion/ticker';

// Loop de scroll de la v4. Al final de la página hay una copia decorativa del hero (#loop):
// cuando su borde superior llega al tope de la pantalla, saltamos al principio (el hero real,
// idéntico) y la página "empalma" con ella misma.
// Regla de Fede (PLAN §6): en la primera visita, subir estando arriba de todo no hace nada;
// después de la primera vuelta (flag en sessionStorage), subir arriba de todo lleva al final.
// Con prefers-reduced-motion (o sin JS) no se monta y el scroll nunca se mueve solo.
const KEY = 'kosmos:lap';

function lapped(): boolean {
  try { return window.sessionStorage.getItem(KEY) === '1'; } catch { return false; }
}
function markLap() {
  try { window.sessionStorage.setItem(KEY, '1'); } catch { /* sin storage: el loop sigue andando hacia abajo */ }
}
function jumpTo(y: number) {
  // 'instant' ignora un scroll-behavior:smooth heredado; algunos Safari viejos no lo conocen → 'auto'.
  try { window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior }); } catch { window.scrollTo(0, y); }
}

export function ScrollLoop() {
  useEffect(() => {
    if (!motionOn()) return;
    const loopEl = document.getElementById('loop');
    if (!loopEl) return;
    let lap = lapped();

    const toEnd = () => {
      if (!lap || window.scrollY > 2) return;
      jumpTo(loopEl.getBoundingClientRect().top + window.scrollY - 1);
    };
    const onWheel = (e: WheelEvent) => { if (e.deltaY < 0) toEnd(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowUp' || e.key === 'PageUp') toEnd(); };
    let ty0 = 0;
    const onTs = (e: TouchEvent) => { ty0 = e.touches[0]?.clientY ?? 0; };
    const onTm = (e: TouchEvent) => { if ((e.touches[0]?.clientY ?? 0) - ty0 > 8) toEnd(); };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTs, { passive: true });
    window.addEventListener('touchmove', onTm, { passive: true });

    let lastY = -1;
    const unsub = subscribe(() => {
      if (window.scrollY === lastY) return;
      lastY = window.scrollY;
      const lt = loopEl.getBoundingClientRect().top;
      if (lt <= 0) {
        jumpTo(-lt);
        if (!lap) { lap = true; markLap(); }
      }
    });
    return () => {
      unsub();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onTs);
      window.removeEventListener('touchmove', onTm);
    };
  }, []);
  return null;
}
