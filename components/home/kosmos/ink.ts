// Estela de color del cursor (o del dedo, en pantallas táctiles), compartida entre el texto (initInk) y las ilustraciones (drawFrame).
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

// ——— contraste: la estela nunca baja de 4.5:1 (WCAG AA para texto normal) ———
const lin = (c: number) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
export function luminance(r: number, g: number, b: number): number {
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
export const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const MIN = 4.6; // un poco más de 4.5 para tener margen con el redondeo y las mezclas
const cache = new Map<string, [number, number, number]>();

/**
 * Color de la estela para el tono h que contrasta al menos 4.6:1 con una referencia de luminancia ref:
 * el fondo (si la estela pinta letras) o el texto (si pinta el fondo de un botón).
 * Arranca en un tono vivo (L 60 %) y lo oscurece o aclara lo justo.
 */
export function accessibleRGB(h: number, ref: number): [number, number, number] {
  const hh = Math.round(h) % 360;
  const key = `${hh}|${ref.toFixed(3)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const darker = ref > 0.18; // referencia clara: el color tiene que ser oscuro, y al revés
  let L = 0.6, rgb = hsl(hh, 0.92, L);
  for (let i = 0; i < 60 && contrast(luminance(...rgb), ref) < MIN; i++) {
    L += darker ? -0.01 : 0.01;
    rgb = hsl(hh, 0.92, Math.max(0, Math.min(1, L)));
  }
  cache.set(key, rgb);
  return rgb;
}

/** Luminancia de un color CSS rgb()/rgba() ya calculado por el navegador. */
export function cssLum(c: string): number | null {
  const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c);
  if (!m) return null;
  if (m[4] !== undefined && Number(m[4]) < 0.5) return null; // casi transparente: no cuenta como fondo
  return luminance(Number(m[1]), Number(m[2]), Number(m[3]));
}
