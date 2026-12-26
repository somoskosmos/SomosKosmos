'use client';

import { useEffect } from 'react';
import { initHome } from './kosmos-fx';
import { endLoader } from './loader-exit';

// Arranca las animaciones de la home (lienzo de la historia, pasos entre secciones, hero, pie y textos).
export function KosmosFx() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.ks');
    if (!root) return;
    const off = initHome(root);
    void endLoader(root);
    return off;
  }, []);
  return null;
}
