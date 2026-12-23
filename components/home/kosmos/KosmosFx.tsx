'use client';

import { useEffect } from 'react';
import { initHome } from './kosmos-fx';

// Arranca las animaciones de la home (lienzo de la historia, pasos entre secciones, hero, pie y textos).
export function KosmosFx() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.ks');
    if (!root) return;
    return initHome(root);
  }, []);
  return null;
}
