'use client';

import { useEffect, useRef } from 'react';
import { subscribe, motionOn, clamp } from '@/lib/motion/ticker';

// Texto del manifiesto que "se pinta" letra por letra al scrollear (v4 #mtext .ch).
// El HTML trae palabras enteras (.wd); acá se parten en <span class="ch"> por letra.
// Sin JS el texto se ve completo en su color final (el gris solo aplica con html.motion).
export function ManifestoPaint({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const p = ref.current;
    if (!p || !motionOn()) return;
    // Partir cada palabra en letras (solo en el navegador; el HTML exportado tiene palabras enteras).
    const words = [...p.querySelectorAll<HTMLElement>('.wd')];
    const original = words.map((w) => w.textContent || '');
    words.forEach((w, i) => {
      const hl = w.classList.contains('hl');
      w.textContent = '';
      for (const ch of original[i]!) {
        const s = document.createElement('span');
        s.className = hl ? 'ch hl' : 'ch';
        s.textContent = ch;
        w.appendChild(s);
      }
    });
    const chars = [...p.querySelectorAll<HTMLElement>('.ch')];
    let lit = -1;
    let near = false;
    const io = new IntersectionObserver(([e]) => { near = !!e?.isIntersecting; }, { rootMargin: '50% 0px 50% 0px' });
    io.observe(p);
    const unsub = subscribe(() => {
      if (!near) return;
      const r = p.getBoundingClientRect();
      const n = Math.round(chars.length * clamp((innerHeight * .62 - r.top) / Math.max(1, r.height), 0, 1));
      if (n === lit) return;
      chars.forEach((c, k) => { c.classList.toggle('lit', k < n); });
      lit = n;
    });
    return () => {
      unsub(); io.disconnect();
      words.forEach((w, i) => { w.textContent = original[i]!; });
    };
  }, []);
  return (
    <p ref={ref} id="mtext" className={className}>
      {children}
    </p>
  );
}
