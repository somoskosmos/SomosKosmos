'use client';

import { useEffect } from 'react';
import { subscribe, motionOn, clamp } from '@/lib/motion/ticker';

// Animaciones de scroll de la plantilla de caso (Caso-Nude de Coti), en JS para que anden igual en
// Chrome, Safari y Firefox (Coti usa animation-timeline: view(), que Firefox no tiene):
// - .cs-rv: el párrafo se "enciende" palabra por palabra (gris → crema) al pasar por la pantalla.
// - [data-cfx=grow]: la portada crece de .86 a 1 y redondea menos (entry 0% → cover 45%).
// - [data-cfx=rise]: cada imagen de la galería sube 120 px, endereza 2° y gana opacidad (entry 0% → 80%).
// Sin JS o con reduced-motion (sin html.motion) no corre: todo queda en su estado final.
export function CaseFx() {
  useEffect(() => {
    if (!motionOn()) return;
    const paras = [...document.querySelectorAll<HTMLElement>('.cs-rv')];
    const original = paras.map((p) => p.textContent || '');
    paras.forEach((p, k) => {
      p.textContent = '';
      original[k]!.split(' ').forEach((w, i, all) => {
        const s = document.createElement('span');
        s.className = 'wd'; s.textContent = w; p.appendChild(s);
        if (i < all.length - 1) p.appendChild(document.createTextNode(' '));
      });
    });
    const words = paras.map((p) => [...p.querySelectorAll<HTMLElement>('.wd')]);
    const lit = paras.map(() => -1);
    const grow = [...document.querySelectorAll<HTMLElement>('[data-cfx="grow"]')];
    const rise = [...document.querySelectorAll<HTMLElement>('[data-cfx="rise"]')];
    let lastY = -1, lastH = -1;
    const unsub = subscribe(() => {
      const vh = innerHeight;
      if (scrollY === lastY && vh === lastH) return;
      lastY = scrollY; lastH = vh;
      paras.forEach((p, k) => {
        const r = p.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;
        const ws = words[k]!;
        const n = Math.round(ws.length * clamp((vh * .85 - r.top) / (r.height + vh * .25), 0, 1));
        if (n === lit[k]) return;
        ws.forEach((w, i) => w.classList.toggle('on', i < n));
        lit[k] = n;
      });
      grow.forEach((el) => {
        const r = el.getBoundingClientRect();
        const t = clamp((vh - r.top) / ((vh + r.height) * .45), 0, 1);
        el.style.scale = (0.86 + 0.14 * t).toFixed(4);
        el.style.borderRadius = `${(60 - 32 * t).toFixed(1)}px`;
      });
      rise.forEach((el) => {
        const r = el.getBoundingClientRect();
        const t = clamp((vh - r.top) / (r.height * .8), 0, 1);
        el.style.translate = `0 ${(120 * (1 - t)).toFixed(1)}px`;
        el.style.rotate = `${(2 * (1 - t)).toFixed(3)}deg`;
        el.style.opacity = (0.4 + 0.6 * t).toFixed(3);
      });
    });
    return () => {
      unsub();
      paras.forEach((p, k) => { p.textContent = original[k]!; });
    };
  }, []);
  return null;
}
