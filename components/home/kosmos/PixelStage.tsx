'use client';

import { useEffect, useRef } from 'react';
import { buildScenes, drawFrame, flicker, makeBackdrop, rng, STATE_COUNT, type Backdrop, type Scenes } from './pixel-engine';

// Lienzo fijo (sticky) detrás de la historia: grilla oscura de celdas con caracteres que titilan + los píxeles.
// Decorativo: todo el texto vive en el HTML. Lee la zona de píxeles de .ks-field (CSS), el tamaño de celda de
// --cell y las escenas de [data-scene]. El progreso sale del scroll nativo; no se toca el scroll.
export function PixelStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);
  const monoRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const fieldEl = fieldRef.current;
    const probe = probeRef.current;
    const mono = monoRef.current;
    const story = canvas?.closest('.ks-story') as HTMLElement | null;
    if (!canvas || !fieldEl || !probe || !mono || !story) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = mq.matches;
    let scenes: Scenes | null = null;
    let backdrop: Backdrop | null = null;
    let tops: number[] = [];
    let heights: number[] = [];
    let dpr = 1;
    let raf = 0;
    let visible = false;
    let lastS = -1;
    let smoothS = 0;
    let moving = false;
    let lastFlicker = 0;
    const rand = rng(99);

    let wins: { el: HTMLElement; i: number }[] = [];
    const measureScenes = () => {
      const els = Array.from(story.querySelectorAll<HTMLElement>('[data-scene]'));
      tops = els.map((el) => el.getBoundingClientRect().top + window.scrollY);
      heights = els.map((el) => el.offsetHeight);
      wins = els.flatMap((el, i) => {
        const w = el.querySelector<HTMLElement>('.ks-win');
        return w ? [{ el: w, i }] : [];
      });
    };

    // cambio suave entre escenas: la ventana de texto aparece al llegar y se va (con un leve desplazamiento)
    // antes de que los píxeles empiecen a transformarse en la escena siguiente
    const fadeWins = () => {
      const y = window.scrollY;
      for (const { el, i } of wins) {
        if (reduced) { el.style.opacity = ''; el.style.transform = ''; continue; }
        const f = (y - tops[i]!) / Math.max(1, heights[i]!);
        const inP = Math.min(1, Math.max(0, (f + 0.06) / 0.16));
        const outP = Math.min(1, Math.max(0, (f - 0.28) / 0.12));
        const o = Math.min(inP, 1 - outP);
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translateY(${((1 - inP) * 16 - outP * 16).toFixed(1)}px)`;
      }
    };

    const progress = () => {
      const y = window.scrollY;
      if (!tops.length || y <= tops[0]!) return 0;
      for (let i = tops.length - 1; i >= 0; i--) {
        if (y >= tops[i]!) return Math.min(STATE_COUNT - 1 + 0.999, i + (y - tops[i]!) / Math.max(1, heights[i]!));
      }
      return 0;
    };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      const vw = rect.width;
      const vh = rect.height;
      if (!vw || !vh) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      const cell = parseFloat(getComputedStyle(story).getPropertyValue('--cell')) || 18;
      const f = fieldEl.getBoundingClientRect();
      const field = { x: f.left - rect.left, y: f.top - rect.top, w: f.width, h: f.height };
      backdrop = makeBackdrop(vw, vh, cell, dpr, getComputedStyle(mono).fontFamily);
      scenes = buildScenes({ vw, vh, cell, field, small: vw < 768, fontFamily: getComputedStyle(probe).fontFamily });
      measureScenes();
      lastS = -1;
    };

    const frame = (time: number) => {
      raf = 0;
      if (!scenes || !backdrop) return;
      // el lienzo sigue al scroll con un poco de inercia: los cambios se ven continuos aunque la rueda salte
      const target = progress();
      if (lastS < 0 || reduced) smoothS = target;
      else smoothS += (target - smoothS) * 0.12;
      if (Math.abs(target - smoothS) < 0.0005) smoothS = target;
      const s = smoothS;
      let dirty = s !== lastS || moving || s !== target;
      if (!reduced && time - lastFlicker > 90) {
        flicker(backdrop, 0.012, rand);
        lastFlicker = time;
        dirty = true;
      }
      if (s !== lastS || target !== s) fadeWins();
      if (dirty) {
        moving = drawFrame(ctx, scenes, backdrop, s, time, dpr, reduced);
        lastS = s;
      }
      if (visible && !document.hidden && (!reduced || s !== target)) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    build();
    kick();

    // la palabra usa la tipografía de títulos y el fondo la mono: se rearma cuando terminan de cargar
    document.fonts?.ready.then(() => { build(); kick(); }).catch(() => {});

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) kick();
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    io.observe(story);

    let resizeTimer = 0;
    let lastW = window.innerWidth;
    const onResize = () => {
      // en mobile la barra del navegador cambia el alto al scrollear: solo se rearma si cambia el ancho
      if (window.innerWidth === lastW && window.innerWidth < 768) { measureScenes(); return; }
      lastW = window.innerWidth;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => { build(); kick(); }, 120);
    };
    const onScroll = () => kick();
    const onVis = () => kick();
    const onMotion = () => { reduced = mq.matches; lastS = -1; kick(); };

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    mq.addEventListener?.('change', onMotion);
    const ro = new ResizeObserver(() => measureScenes());
    ro.observe(story);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
      mq.removeEventListener?.('change', onMotion);
    };
  }, []);

  return (
    <div className="ks-stage" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div ref={fieldRef} className="ks-field" />
      <span ref={probeRef} className="ks-probe">K</span>
      <span ref={monoRef} className="ks-probe ks-probe-mono">K</span>
    </div>
  );
}
