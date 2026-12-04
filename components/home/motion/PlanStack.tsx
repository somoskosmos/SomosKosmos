'use client';

import { useEffect, useRef } from 'react';
import { subscribe, motionOn, clamp } from '@/lib/motion/ticker';

// Tarjetas de planes apiladas (v4 #planes .pcard): mientras se scrollea la sección, cada tarjeta
// entra desde un costado (alternando) y tapa a la anterior, que se achica y oscurece.
// Solo en escritorio con movimiento. En mobile, sin JS o con reduced-motion, las tarjetas quedan
// en columna con `position: sticky` (CSS puro, ver home.css).
export function PlanStack({ children, id, className }: { children: React.ReactNode; id: string; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const sec = ref.current;
    if (!sec || !motionOn()) return;
    const desktop = window.matchMedia('(min-width: 768px)');
    const cards = [...sec.querySelectorAll<HTMLElement>('.pcard')];
    const stk = sec.querySelector<HTMLElement>('.pstk');
    const gT = sec.querySelector<HTMLElement>('.pgT');
    const gB = sec.querySelector<HTMLElement>('.pgB');
    if (!stk || !gT || !gB) return;
    let near = false;
    const io = new IntersectionObserver(([e]) => { near = !!e?.isIntersecting; }, { rootMargin: '30% 0px 30% 0px' });
    io.observe(sec);
    const ein = (x: number) => 1 - Math.pow(1 - x, 3);
    const reset = () => cards.forEach((c) => { c.style.transform = ''; c.style.filter = ''; });
    let lastKey = '';
    const unsub = subscribe(() => {
      if (!desktop.matches) { if (lastKey) { reset(); lastKey = ''; } return; }
      if (!near && lastKey) return;
      // v5: el avance se mide por cuánto se corrió la pila sticky dentro de su pista
      // (entre el aire de arriba .pgT y el de abajo .pgB), no por el top de la sección.
      const pr = sec.getBoundingClientRect();
      const sr = stk!.getBoundingClientRect();
      const minO = gT!.getBoundingClientRect().height;
      const maxO = pr.height - gB!.getBoundingClientRect().height - sr.height;
      const tt = clamp((sr.top - pr.top - minO) / Math.max(1, maxO - minO), 0, 1) * (cards.length - 1);
      const key = tt.toFixed(4);
      if (key === lastKey) return;
      lastKey = key;
      cards.forEach((c, k) => {
        const pin = k ? ein(clamp(tt - (k - 1), 0, 1)) : 1;
        const cov = clamp(tt - k, 0, 1);
        const dir = k % 2 ? 1 : -1;
        const out = (1 - pin) * dir;
        const sc = 1 - .045 * cov;
        c.style.transform = `translate(calc(-50% + ${(out * 112).toFixed(3)}vw), calc(-50% + ${(Math.abs(out) * 80).toFixed(1)}px)) rotate(${(out * 9).toFixed(3)}deg) scale(${sc.toFixed(4)})`;
        c.style.filter = cov > .001 ? `brightness(${(1 - .28 * cov).toFixed(3)})` : '';
      });
    });
    return () => { unsub(); io.disconnect(); reset(); };
  }, []);
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}
