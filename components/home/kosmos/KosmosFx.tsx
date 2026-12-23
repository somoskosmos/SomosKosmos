'use client';

import { useEffect } from 'react';

// Efectos chicos de la home, todos decorativos (el texto ya está completo en el HTML):
// 1. el header se invierte (texto claro) cuando pasa por encima de una sección oscura [data-dark];
// 2. los títulos .ks-fill se "rellenan" palabra por palabra de gris a tinta según el scroll;
// 3. los textos [data-scramble] se barajan un instante al entrar en pantalla (solo con movimiento);
// 4. en pantallas táctiles (sin hover) cada proyecto toma color cuando llega al centro de la pantalla.
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@*+=?!';

function scramble(el: HTMLElement) {
  const original = el.dataset.text ?? el.textContent ?? '';
  el.dataset.text = original;
  const start = performance.now();
  const dur = 650;
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / dur);
    const reveal = Math.floor(original.length * p);
    let out = '';
    for (let i = 0; i < original.length; i++) {
      const ch = original[i]!;
      out += i < reveal || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = original;
  };
  requestAnimationFrame(step);
}

export function KosmosFx() {
  useEffect(() => {
    const motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const header = document.querySelector<HTMLElement>('.ks-hdr');
    const darks = Array.from(document.querySelectorAll<HTMLElement>('[data-dark]'));
    const fills = Array.from(document.querySelectorAll<HTMLElement>('.ks-fill'));
    const words = fills.map((f) => Array.from(f.querySelectorAll<HTMLElement>('.w')));

    let raf = 0;
    const update = () => {
      raf = 0;
      if (header) {
        const probe = header.offsetHeight / 2;
        const dark = darks.some((d) => {
          const r = d.getBoundingClientRect();
          return r.top <= probe && r.bottom >= probe;
        });
        header.classList.toggle('is-dark', dark);
      }
      const vh = window.innerHeight;
      fills.forEach((f, k) => {
        const r = f.getBoundingClientRect();
        // empieza a rellenarse cuando entra por abajo y termina cuando llega al 35 % de la pantalla
        const p = motion ? Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.6 + r.height * 0.5))) : 1;
        const list = words[k]!;
        const on = Math.round(list.length * p);
        list.forEach((w, i) => w.classList.toggle('on', i < on));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    let io: IntersectionObserver | null = null;
    if (motion) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            scramble(e.target as HTMLElement);
            io?.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px -12% 0px' });
      document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => io!.observe(el));
    }

    let caseIo: IntersectionObserver | null = null;
    if (window.matchMedia('(hover: none)').matches) {
      caseIo = new IntersectionObserver((entries) => {
        entries.forEach((e) => e.target.classList.toggle('in-view', e.isIntersecting));
      }, { rootMargin: '-35% 0px -35% 0px' });
      document.querySelectorAll('.ks-case').forEach((el) => caseIo!.observe(el));
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      caseIo?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      io?.disconnect();
    };
  }, []);
  return null;
}
