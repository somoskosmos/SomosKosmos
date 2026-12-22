'use client';

import { useEffect, useRef } from 'react';
import { buildScenes, drawFrame, STATE_COUNT, type Scenes } from './pixel-engine';

// Lienzo fijo (sticky) detrás de la historia. Decorativo: todo el texto vive en el HTML.
// Lee la zona de píxeles de .ks-field (CSS) y las escenas de [data-scene] dentro de .ks-story.
// El progreso sale del scroll nativo; no se toca la velocidad ni el comportamiento del scroll.
export function PixelStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const probeRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const fieldEl = fieldRef.current;
    const probe = probeRef.current;
    const story = canvas?.closest('.ks-story') as HTMLElement | null;
    if (!canvas || !fieldEl || !probe || !story) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = mq.matches;
    let scenes: Scenes | null = null;
    let tops: number[] = [];
    let heights: number[] = [];
    let dpr = 1;
    let ink = '#212121';
    let raf = 0;
    let visible = false;
    let lastS = -1;
    let moving = false;

    const measureScenes = () => {
      const els = Array.from(story.querySelectorAll<HTMLElement>('[data-scene]'));
      tops = els.map((el) => el.getBoundingClientRect().top + window.scrollY);
      heights = els.map((el) => el.offsetHeight);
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
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      const f = fieldEl.getBoundingClientRect();
      const field = { x: f.left - rect.left, y: f.top - rect.top, w: f.width, h: f.height };
      ink = getComputedStyle(story).getPropertyValue('--color-ink').trim() || ink;
      scenes = buildScenes({ vw, vh, field, small: vw < 768 }, getComputedStyle(probe).fontFamily);
      measureScenes();
      lastS = -1;
    };

    const frame = (time: number) => {
      raf = 0;
      if (!scenes) return;
      const s = progress();
      if (s !== lastS || moving) {
        moving = drawFrame(ctx, scenes, s, time, dpr, ink, reduced);
        lastS = s;
      }
      if (visible && !document.hidden && (moving || !reduced)) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    build();
    kick();

    // la palabra usa la tipografía de la home: se rearma cuando termina de cargar
    const family = getComputedStyle(probe).fontFamily;
    document.fonts?.load(`700 100px ${family}`).then(() => { build(); kick(); }).catch(() => {});

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) kick();
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    io.observe(story);

    let resizeTimer = 0;
    const onResize = () => {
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
      <div className="ks-band" />
      <canvas ref={canvasRef} />
      <div ref={fieldRef} className="ks-field" />
      <span ref={probeRef} className="ks-probe">K</span>
    </div>
  );
}
