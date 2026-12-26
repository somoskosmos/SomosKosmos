import { rects, W, H } from './logo';

/** Logo Kosmos (opción 15, dic 2026): la palabra en píxeles cuadrados que cierra con un píxel lleno. */
export function Wordmark({ px = 3, className }: { px?: number; className?: string }) {
  return (
    <svg className={className} width={W * px} height={H * px} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {rects.map(([cx, cy, s], i) => <rect key={i} x={cx} y={cy} width={s} height={s} fill="currentColor" />)}
    </svg>
  );
}
