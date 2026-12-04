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
    // v5.1: después del salto de empalme, 900 ms sin rueda ni arrastre (v5: 350). Evita que la inercia del
    // trackpad (o del dedo) siga empujando y, arriba de todo, dispare el salto inverso al final.
    let lockUntil = 0;
    const locked = () => performance.now() < lockUntil;
    const onLock = (e: Event) => { if (locked() && e.cancelable) e.preventDefault(); };

    // El salto al final no cuenta como "bajar": sin esto, el avance al empalme (v5.1) lo llevaría de vuelta arriba.
    let lastY = window.scrollY;
    let down = false;
    let noNudgeUntil = 0;
    const toEnd = () => {
      if (!lap || window.scrollY > 2 || locked()) return;
      jumpTo(loopEl.getBoundingClientRect().top + window.scrollY - 1);
      lastY = window.scrollY; down = false; noNudgeUntil = performance.now() + 900;
    };
    const onWheel = (e: WheelEvent) => { if (e.deltaY < 0) toEnd(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowUp' || e.key === 'PageUp') toEnd(); };
    let ty0 = 0;
    const onTs = (e: TouchEvent) => { ty0 = e.touches[0]?.clientY ?? 0; };
    const onTm = (e: TouchEvent) => { if ((e.touches[0]?.clientY ?? 0) - ty0 > 8) toEnd(); };
    window.addEventListener('wheel', onLock, { passive: false });
    window.addEventListener('touchmove', onLock, { passive: false });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTs, { passive: true });
    window.addEventListener('touchmove', onTm, { passive: true });

    // v5.1: bajando, cuando el hero repetido pasa el 25 % de la pantalla, la página avanza sola
    // (10 % de lo que falta por cuadro) hasta el empalme. Si el usuario sube, se corta.
    const unsub = subscribe(() => {
      const y = window.scrollY;
      if (y !== lastY) down = y > lastY;
      lastY = y;
      const lt = loopEl.getBoundingClientRect().top;
      if (lt <= 0) {
        jumpTo(-lt);
        lastY = window.scrollY; down = false;
        lockUntil = performance.now() + 900;
        if (!lap) { lap = true; markLap(); }
      } else if (down && lt < innerHeight * .25 && performance.now() > noNudgeUntil) {
        jumpTo(y + Math.max(1.5, lt * .1));
        lastY = window.scrollY;
      }
    });
    return () => {
      unsub();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('wheel', onLock);
      window.removeEventListener('touchmove', onLock);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onTs);
      window.removeEventListener('touchmove', onTm);
    };
  }, []);
  return null;
}
