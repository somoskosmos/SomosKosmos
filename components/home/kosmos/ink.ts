// Estela de color del cursor, compartida entre el texto (initInk) y las ilustraciones (drawFrame).
// Puntos en coordenadas de pantalla (clientX/Y) con su hora; viven LIFE ms.
export const INK_LIFE = 900;
export const inkPts: { x: number; y: number; t: number }[] = [];
const T0 = typeof performance !== 'undefined' ? performance.now() : 0;

/** Tono de la estela: arranca en violeta y recorre el círculo cada 6 s. */
export function inkHue(now: number): number {
  return (((now - T0) / 6000) * 360 + 250) % 360;
}

/** Quita los puntos viejos; devuelve una muestra de hasta n puntos (del más viejo al más nuevo). */
export function inkSample(now: number, n = 9): { x: number; y: number; t: number }[] {
  while (inkPts.length && now - inkPts[0]!.t > INK_LIFE) inkPts.shift();
  if (inkPts.length > 48) inkPts.splice(0, inkPts.length - 48);
  const step = Math.max(1, Math.ceil(inkPts.length / n));
  return inkPts.filter((_, i) => i % step === 0 || i === inkPts.length - 1);
}

/**
 * Color de la estela en un punto de la pantalla, o null si no la toca.
 * Toma la muestra más fuerte (más cerca y más nueva).
 */
export function inkColorAt(x: number, y: number, now: number, sample: { x: number; y: number; t: number }[]): string | null {
  let best = 0, bh = 0;
  const hue = inkHue(now);
  for (const p of sample) {
    const k = 1 - (now - p.t) / INK_LIFE;
    if (k <= 0) continue;
    const rad = 36 + 74 * k;
    const d = Math.hypot(x - p.x, y - p.y);
    if (d >= rad) continue;
    const f = d / rad;
    const w = k * (f < 0.45 ? 1 : 1 - (f - 0.45) / 0.55);
    if (w > best) { best = w; bh = (hue - (1 - k) * 90 + 360) % 360; }
  }
  if (best < 0.04) return null;
  // mezcla con el blanco del píxel según la fuerza de la estela
  const m = Math.min(1, best * 1.05);
  const [r, g, b] = hsl(bh, 0.92, 0.6);
  const mix = (c: number, base: number) => Math.round(base + (c - base) * m);
  return `rgb(${mix(r, 242)},${mix(g, 242)},${mix(b, 240)})`;
}

function hsl(h: number, s: number, l: number): [number, number, number] {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}
