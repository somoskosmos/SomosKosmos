'use client';

import { useEffect } from 'react';
import { subscribe, motionOn, clamp, cubicBezier } from '@/lib/motion/ticker';

// Motor de animaciones de scroll. Reemplaza `animation-timeline: view()/scroll()` de la v4
// (que solo anda en Chrome) con el mismo cálculo en JS, así se ve igual en Chrome, Safari y Firefox:
// - lee los elementos con [data-fx] dentro de `root` (selector),
// - calcula su progreso con los mismos rangos de CSS (entry / cover / exit / contain, en %),
// - aplica los mismos keyframes y curvas con `translate` / `rotate` / `scale` / `opacity`,
// - solo procesa los que están cerca de la pantalla (IntersectionObserver).
// Sin JS o con prefers-reduced-motion no corre: el contenido queda completo y quieto.

type Fx = 'up' | 'rise' | 'rise2' | 'zoom' | 'slide' | 'arr' | 'lt' | 'bowl' | 'hs' | 'spr';
type RangePart = { name: string; pct: number };
interface Item {
  el: HTMLElement;
  fx: Fx;
  r1: [RangePart, RangePart];
  r2?: [RangePart, RangePart];
  s: [number, number];
  s2?: [number, number];
  track?: HTMLElement | null;
  active: boolean;
  last: string;
}

const DEFAULT_RANGE: Record<Fx, string> = {
  up: 'entry 0% cover 30%',
  rise: 'entry 0% entry 90%',
  rise2: 'entry 0% entry 100%',
  zoom: 'entry 0% cover 45%',
  slide: 'entry 0% exit 100%',
  arr: 'entry 20% cover 40%',
  lt: 'entry 5% cover 28%',
  bowl: 'entry 0% entry 100%',
  hs: 'contain 0% contain 100%',
  spr: 'scroll 0% scroll 100%',
};

const easeRise2 = cubicBezier(0.2, 0.7, 0.2, 1);
const easeLtIn = cubicBezier(0.2, 0.8, 0.2, 1);
const easeLtOut = cubicBezier(0.6, 0, 0.8, 0.4);

function parseRange(str: string): [RangePart, RangePart] {
  const t = str.trim().split(/\s+/);
  const part = (i: number): RangePart => ({ name: t[i] ?? 'cover', pct: parseFloat(t[i + 1] ?? '0') / 100 });
  return [part(0), part(2)];
}

/** Posición de layout (sin transforms) del borde superior del elemento en el documento. */
function docTop(el: HTMLElement): number {
  let y = 0;
  let n: HTMLElement | null = el;
  while (n) {
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return y;
}

/** Offset de scroll para un punto de un rango de view-timeline (spec CSS scroll-animations). */
function rangeOffset(p: RangePart, A: number, H: number, V: number): number {
  const m = Math.min(H, V);
  let s0: number, s1: number;
  switch (p.name) {
    case 'entry': s0 = A - V; s1 = A - V + m; break;
    case 'exit': s0 = A + H - m; s1 = A + H; break;
    case 'contain': s0 = A - V + m; s1 = A + H - m; break;
    case 'scroll': s0 = 0; s1 = 1000; break; // scroll(): rango 0–1000px de la v4 (.spr)
    default: s0 = A - V; s1 = A + H; // cover
  }
  return s0 + p.pct * (s1 - s0);
}

const ARR = [
  { o: 0, s: 0, r: -200, y: 80 },
  { o: 0.6, s: 1.3, r: 14, y: -30 },
  { o: 0.8, s: 0.92, r: -6, y: -15 },
  { o: 1, s: 1, r: 0, y: 0 },
];

function apply(it: Item, y: number) {
  const prog = (s: [number, number]) => clamp((y - s[0]) / Math.max(1, s[1] - s[0]), 0, 1);
  const p = prog(it.s);
  const st = it.el.style;
  const key = it.fx + p.toFixed(4) + (it.s2 ? prog(it.s2).toFixed(4) : '');
  if (key === it.last) return;
  it.last = key;
  switch (it.fx) {
    case 'up':
      st.opacity = p.toFixed(3);
      st.translate = `0 ${(70 * (1 - p)).toFixed(2)}px`;
      break;
    case 'rise':
      st.opacity = p.toFixed(3);
      st.translate = `0 ${(220 * (1 - p)).toFixed(2)}px`;
      st.rotate = `${(9 * (1 - p)).toFixed(3)}deg`;
      break;
    case 'rise2': {
      const e = easeRise2(p);
      st.opacity = e.toFixed(3);
      st.translate = `0 ${(180 * (1 - e)).toFixed(2)}px`;
      st.rotate = `${(6 * (1 - e)).toFixed(3)}deg`;
      st.scale = (0.92 + 0.08 * e).toFixed(4);
      break;
    }
    case 'zoom':
      st.scale = (0.82 + 0.18 * p).toFixed(4);
      st.opacity = (0.3 + 0.7 * p).toFixed(3);
      break;
    case 'slide':
      st.translate = `${(-30 * (1 - p)).toFixed(3)}% 0`;
      break;
    case 'arr': {
      let k = 0;
      while (k < ARR.length - 2 && p > ARR[k + 1]!.o) k++;
      const a = ARR[k]!, b = ARR[k + 1]!;
      const f = clamp((p - a.o) / (b.o - a.o), 0, 1);
      st.scale = (a.s + (b.s - a.s) * f).toFixed(4);
      st.rotate = `${(a.r + (b.r - a.r) * f).toFixed(2)}deg`;
      st.translate = `0 ${(a.y + (b.y - a.y) * f).toFixed(2)}px`;
      break;
    }
    case 'lt': {
      const e = easeLtIn(p);
      st.translate = `0 ${(105 * (1 - e)).toFixed(2)}%`;
      st.rotate = `${(8 * (1 - e)).toFixed(3)}deg`;
      if (it.s2) {
        const o = easeLtOut(prog(it.s2));
        st.transform = o > 0 ? `translateY(${(-105 * o).toFixed(2)}%) rotate(${(-6 * o).toFixed(3)}deg)` : '';
      }
      break;
    }
    case 'bowl':
      st.setProperty('--bowl', (1 - p).toFixed(4));
      break;
    case 'hs':
      if (it.track) {
        const dist = Math.max(0, it.track.scrollWidth - document.documentElement.clientWidth);
        it.track.style.translate = `${(-dist * p).toFixed(1)}px 0`;
      }
      break;
    case 'spr':
      st.translate = `calc(var(--tx, 0px) * ${p.toFixed(4)}) calc(var(--ty, 0px) * ${p.toFixed(4)})`;
      st.rotate = `calc(var(--r, 0deg) * ${p.toFixed(4)})`;
      break;
  }
}

export function ScrollFx({ root }: { root: string }) {
  useEffect(() => {
    if (!motionOn()) return;
    const scope = document.querySelector<HTMLElement>(root);
    if (!scope) return;
    const desktop = window.matchMedia('(min-width: 768px)');

    const items: Item[] = [...scope.querySelectorAll<HTMLElement>('[data-fx]')].map((el) => {
      const fx = el.dataset.fx as Fx;
      return {
        el,
        fx,
        r1: parseRange(el.dataset.range || DEFAULT_RANGE[fx]),
        r2: el.dataset.range2 ? parseRange(el.dataset.range2) : undefined,
        s: [0, 1],
        track: fx === 'hs' ? el.querySelector<HTMLElement>('[data-htrack]') : undefined,
        active: false,
        last: '',
      };
    });
    const byEl = new Map(items.map((it) => [it.el, it]));
    const pending = new Set<Item>();

    // El track horizontal y el "bowl" son solo de escritorio (en mobile: scroll horizontal nativo).
    const enabled = (it: Item) => (it.fx === 'hs' ? desktop.matches : true);

    const measure = () => {
      const V = document.documentElement.clientHeight;
      for (const it of items) {
        const A = docTop(it.el);
        const H = it.el.offsetHeight;
        it.s = [rangeOffset(it.r1[0], A, H, V), rangeOffset(it.r1[1], A, H, V)];
        if (it.r2) it.s2 = [rangeOffset(it.r2[0], A, H, V), rangeOffset(it.r2[1], A, H, V)];
        it.last = '';
        if (!enabled(it)) {
          if (it.track) it.track.style.translate = '';
        }
      }
      all = true;
    };

    let all = true;
    let lastY = -1;
    let dirty = false;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const it = byEl.get(e.target as HTMLElement);
          if (!it) continue;
          it.active = e.isIntersecting;
          pending.add(it); // una pasada más al entrar o salir, para dejar el estado final
        }
      },
      { rootMargin: '35% 0px 35% 0px' },
    );
    items.forEach((it) => io.observe(it.el));

    measure();
    const ro = new ResizeObserver(() => { dirty = true; });
    ro.observe(document.body);
    const onResize = () => { dirty = true; };
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(() => { dirty = true; }).catch(() => {});

    const unsub = subscribe(() => {
      if (dirty) { dirty = false; measure(); }
      const y = window.scrollY;
      const jump = Math.abs(y - lastY) > window.innerHeight;
      if (y === lastY && !all && !pending.size) return;
      for (const it of items) {
        if (!enabled(it)) continue;
        if (all || jump || it.active || pending.has(it)) apply(it, y);
      }
      pending.clear();
      all = false;
      lastY = y;
    });

    return () => {
      unsub();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('resize', onResize);
      for (const it of items) {
        const st = it.el.style;
        st.opacity = st.translate = st.rotate = st.scale = st.transform = '';
        st.removeProperty('--bowl');
        if (it.track) it.track.style.translate = '';
      }
    };
  }, [root]);
  return null;
}
