// Un solo requestAnimationFrame para toda la página. Cada animación se suscribe y devuelve
// su función de baja. El loop se detiene solo cuando no queda ningún suscriptor (y el navegador
// lo pausa con la pestaña oculta).
type TickFn = (t: number) => void;

const subs = new Set<TickFn>();
let raf = 0;

function loop(t: number) {
  subs.forEach((fn) => {
    try {
      fn(t);
    } catch (err) {
      subs.delete(fn);
      console.warn('kosmos motion', err);
    }
  });
  raf = subs.size ? requestAnimationFrame(loop) : 0;
}

export function subscribe(fn: TickFn): () => void {
  subs.add(fn);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => {
    subs.delete(fn);
    if (!subs.size && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}

/** true si hay JS y no se pidió reducir el movimiento (clase que pone el script del <head>). */
export function motionOn(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('motion');
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** cubic-bezier(x1,y1,x2,y2) como en CSS (Newton + bisección). */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const e = sx(t) - x;
      const d = dx(t);
      if (Math.abs(e) < 1e-5) return sy(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    let lo = 0, hi = 1;
    t = x;
    for (let i = 0; i < 20; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-5) break;
      if (v < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}
