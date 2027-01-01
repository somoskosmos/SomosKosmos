'use client';

import { useEffect } from 'react';
import { startAnalytics, track } from '@/lib/analytics';
import { carryOrigin, getOrigin } from '@/lib/origin';

// No dibuja nada. Lleva el origen de la visita de página en página y mide los clics de los enlaces con data-event.
export function Analytics() {
  useEffect(() => {
    getOrigin();
    const stopCarry = carryOrigin();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.<HTMLElement>('[data-event]');
      if (a?.dataset.event) track(a.dataset.event, { cta: a.dataset.cta, page: window.location.pathname });
    };
    document.addEventListener('click', onClick, true);
    // Después de que la página cargó, para no demorarla.
    const start = () => { void startAnalytics(); };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      stopCarry();
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('load', start);
    };
  }, []);
  return null;
}
