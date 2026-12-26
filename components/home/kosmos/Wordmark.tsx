/** Logo Kosmos (opción 15, dic 2026): la palabra en píxeles cuadrados que cierra con un píxel lleno. */
const G: Record<string, string[]> = {
  k: ['10000', '10000', '10010', '10100', '11000', '10100', '10010'],
  o: ['00000', '00000', '01110', '10001', '10001', '10001', '01110'],
  s: ['00000', '00000', '01111', '10000', '01110', '00001', '11110'],
  m: ['00000', '00000', '11110', '10101', '10101', '10101', '10101'],
};
const LETTER_GAP = 2;
/** Píxeles del logo en módulos: [x, y, lado]. El último es el píxel final. */
export const rects: [number, number, number][] = [];
let x = 0;
for (const l of 'kosmos') {
  (G[l] ?? []).forEach((row, r) => row.split('').forEach((v, c) => { if (v === '1') rects.push([x + c, r, 1]); }));
  x += 5 + LETTER_GAP;
}
x -= LETTER_GAP;
rects.push([x + 1, 5, 2]); // el píxel final, apoyado en la línea de base
export const W = x + 3, H = 7;

export function Wordmark({ px = 3, className }: { px?: number; className?: string }) {
  return (
    <svg className={className} width={W * px} height={H * px} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      {rects.map(([cx, cy, s], i) => <rect key={i} x={cx} y={cy} width={s} height={s} fill="currentColor" />)}
    </svg>
  );
}
