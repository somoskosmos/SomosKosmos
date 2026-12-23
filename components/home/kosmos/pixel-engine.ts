// Motor de la historia "Del caos a Kosmos" sobre una grilla oscura de celdas cuadradas.
// Fondo: cada celda tiene un carácter mono gris, un bloque gris o nada, y cambian de a poco (titilan).
// Historia en capas: cada escena es una capa de píxeles a otra profundidad y el scroll mueve una cámara hacia adentro,
// así las capas se acercan, crecen y pasan de largo. Los píxeles son siempre cuadrados (fillRect); nunca arc(), ellipse()
// ni sprites redondos.

export interface Rect { x: number; y: number; w: number; h: number }

export interface Layout {
  vw: number;
  vh: number;
  cell: number;
  /** zona de los píxeles en cada escena (caos, red, palabra, piezas, cierre), en px: cada escena usa un lugar distinto.
   *  La del cierre es la ventana del texto final: los píxeles la rodean como un halo. */
  fields: [Rect, Rect, Rect, Rect, Rect];
  small: boolean;
  /** cómo se dibuja la palabra KOSMOS */
  word?: WordStyle;
  fontFamily: string;
}

/** Una capa: píxeles en celdas (c, r) de la pantalla tal como se ve al detenerse en esa escena, con su profundidad z. */
export interface PixelLayer {
  n: number;
  c: Float32Array;
  r: Float32Array;
  a: Float32Array;
  z: Float32Array;
  ph: Float32Array;
}

export interface Scenes {
  cols: number;
  rows: number;
  cell: number;
  vw: number;
  vh: number;
  layers: PixelLayer[];
  /** caja de la palabra KOSMOS en px (para alinear su texto con la palabra) */
  wordBox: Rect;
}

/** Distancia entre capas y distancia focal de la cámara (unidades de mundo; a distancia F una capa se ve en tamaño real). */
export const GAP = 1000;
export const FOCAL = 900;

export const STATE_COUNT = 6;
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@*+=?!<>/';

export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = { c: number; r: number; a: number; z?: number };

/** Variantes de la palabra: bloques llenos, puntos tipo led, solo contorno, trazo fino, o nodos unidos como la red. */
export type WordStyle = 'bloque' | 'puntos' | 'contorno' | 'trazo' | 'red';
export const WORD_STYLES: WordStyle[] = ['bloque', 'puntos', 'contorno', 'trazo', 'red'];

/* ————— Fondo ASCII ————— */

export interface Backdrop {
  canvas: HTMLCanvasElement;
  cols: number;
  rows: number;
  cell: number;
  dpr: number;
  kind: Uint8Array; // 0 carácter, 1 bloque, 2 vacío
  ch: Uint8Array;
  font: string;
}

const BG = '#0e0e0e';
const CHAR_COLOR = '#353535';
const BLOCK = '#191919';

function paintCell(b: Backdrop, ctx: CanvasRenderingContext2D, i: number) {
  const { cols, cell, dpr } = b;
  const x = Math.round((i % cols) * cell * dpr);
  const y = Math.round(Math.floor(i / cols) * cell * dpr);
  const s = Math.round(cell * dpr);
  ctx.fillStyle = BG;
  ctx.fillRect(x, y, s, s);
  const k = b.kind[i];
  if (k === 1) {
    const inset = Math.max(1, Math.round(dpr));
    ctx.fillStyle = BLOCK;
    ctx.fillRect(x + inset, y + inset, s - inset * 2, s - inset * 2);
  } else if (k === 0) {
    ctx.fillStyle = CHAR_COLOR;
    ctx.fillText(CHARS[b.ch[i]!]!, x + s / 2, y + s / 2 + dpr * 0.5);
  }
}

function pick(rand: () => number): number {
  const v = rand();
  return v < 0.46 ? 0 : v < 0.56 ? 1 : 2;
}

export function makeBackdrop(vw: number, vh: number, cell: number, dpr: number, monoFamily: string): Backdrop {
  const cols = Math.ceil(vw / cell) + 1;
  const rows = Math.ceil(vh / cell) + 1;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(cols * cell * dpr);
  canvas.height = Math.round(rows * cell * dpr);
  const rand = rng(7);
  const b: Backdrop = {
    canvas, cols, rows, cell, dpr,
    kind: new Uint8Array(cols * rows),
    ch: new Uint8Array(cols * rows),
    font: `400 ${Math.round(cell * 0.66 * dpr)}px ${monoFamily}`,
  };
  for (let i = 0; i < cols * rows; i++) {
    b.kind[i] = pick(rand);
    b.ch[i] = Math.floor(rand() * CHARS.length);
  }
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.font = b.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < cols * rows; i++) paintCell(b, ctx, i);
  }
  return b;
}

/** Cambia algunas celdas al azar (el titileo). */
export function flicker(b: Backdrop, amount: number, rand: () => number) {
  const ctx = b.canvas.getContext('2d');
  if (!ctx) return;
  ctx.font = b.font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const total = b.cols * b.rows;
  const k = Math.max(1, Math.round(total * amount));
  for (let j = 0; j < k; j++) {
    const i = Math.floor(rand() * total);
    b.kind[i] = pick(rand);
    b.ch[i] = Math.floor(rand() * CHARS.length);
    paintCell(b, ctx, i);
  }
}

/* ————— Capas de la historia ————— */

function toLayer(pts: Pt[], rand: () => number): PixelLayer {
  const n = pts.length;
  const L: PixelLayer = { n, c: new Float32Array(n), r: new Float32Array(n), a: new Float32Array(n), z: new Float32Array(n), ph: new Float32Array(n) };
  pts.forEach((p, i) => { L.c[i] = p.c; L.r[i] = p.r; L.a[i] = p.a; L.z[i] = p.z ?? 0; L.ph[i] = rand() * 1000; });
  return L;
}

// Letras de píxel (5 × 7) dibujadas a mano: se leen nítidas a cualquier escala entera.
const GLYPHS: Record<string, string[]> = {
  K: ['1...1', '1..1.', '1.1..', '11...', '1.1..', '1..1.', '1...1'],
  O: ['.111.', '1...1', '1...1', '1...1', '1...1', '1...1', '.111.'],
  S: ['.1111', '1....', '1....', '.111.', '....1', '....1', '1111.'],
  M: ['1...1', '11.11', '1.1.1', '1.1.1', '1...1', '1...1', '1...1'],
};
// cada letra a una profundidad apenas distinta: con el mouse se nota que están en capas
const LETTER_Z = [-60, 30, -25, 55, -45, 20];

/** La palabra KOSMOS en celdas, centrada en su zona (a lo ancho y a lo alto). Mobile: dos líneas (KOS / MOS). */
export function wordCells(c0: number, r0: number, fc: number, fr: number, small: boolean, style: WordStyle): Pt[] {
  const lines = small ? ['KOS', 'MOS'] : ['KOSMOS'];
  const maxLen = Math.max(...lines.map((l) => l.length));
  const gapC = (k: number) => Math.max(1, Math.round(k * 0.9));
  const gapR = (k: number) => Math.max(2, k * 2);
  const W = (k: number) => 5 * k * maxLen + (maxLen - 1) * gapC(k);
  const H = (k: number) => 7 * k * lines.length + (lines.length - 1) * gapR(k);
  let k = 1;
  while (W(k + 1) <= fc && H(k + 1) <= fr) k++;
  const left = c0 + Math.floor((fc - W(k)) / 2);
  const top = r0 + Math.floor((fr - H(k)) / 2);
  const pts: Pt[] = [];
  const on = (g: string[], x: number, y: number) => y >= 0 && y < 7 && x >= 0 && x < 5 && g[y]![x] === '1';
  let li3 = 0;
  lines.forEach((line, li) => {
    [...line].forEach((ch, gi) => {
      const g = GLYPHS[ch]!;
      const z = LETTER_Z[li3++ % LETTER_Z.length]!;
      const gx = left + gi * (5 * k + gapC(k));
      const gy = top + li * (7 * k + gapR(k));
      const mid = Math.floor(k / 2);
      for (let ry = 0; ry < 7; ry++) {
        for (let rx = 0; rx < 5; rx++) {
          if (!on(g, rx, ry)) continue;
          const bx = gx + rx * k;
          const by = gy + ry * k;
          if (style === 'trazo' || style === 'red') {
            const cx = bx + mid;
            const cy = by + mid;
            if (style === 'red') {
              for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) pts.push({ c: cx + dx, r: cy + dy, a: 1, z });
            } else pts.push({ c: cx, r: cy, a: 1, z });
            for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]] as const) {
              if (!on(g, rx + dx, ry + dy)) continue;
              if (dx !== 0 && dy !== 0 && (on(g, rx + dx, ry) || on(g, rx, ry + dy))) continue;
              for (let s = style === 'red' ? 2 : 1; s < k; s++) pts.push({ c: cx + dx * s, r: cy + dy * s, a: style === 'red' ? 0.45 : 1, z });
            }
            continue;
          }
          for (let dy = 0; dy < k; dy++) {
            for (let dx = 0; dx < k; dx++) {
              if (style === 'puntos' && (dx % 2 || dy % 2)) continue;
              if (style === 'contorno') {
                const edge =
                  (dx === 0 && !on(g, rx - 1, ry)) || (dx === k - 1 && !on(g, rx + 1, ry)) ||
                  (dy === 0 && !on(g, rx, ry - 1)) || (dy === k - 1 && !on(g, rx, ry + 1));
                if (!edge) continue;
              }
              pts.push({ c: bx + dx, r: by + dy, a: 1, z });
            }
          }
        }
      }
    });
  });
  return pts;
}

type Zone = { c0: number; r0: number; fc: number; fr: number };

/** Rectángulo en celdas dentro de una zona (x, y, w, h en fracciones de la zona), a la profundidad z. */
function rectIn(pts: Pt[], zn: Zone, x: number, y: number, w: number, h: number, fill: 'none' | 'check' | 'solid', a = 1, z = 0) {
  const X0 = zn.c0 + Math.round(x * zn.fc);
  const Y0 = zn.r0 + Math.round(y * zn.fr);
  const X1 = zn.c0 + Math.round((x + w) * zn.fc) - 1;
  const Y1 = zn.r0 + Math.round((y + h) * zn.fr) - 1;
  for (let r = Y0; r <= Y1; r++) {
    for (let c = X0; c <= X1; c++) {
      const edge = r === Y0 || r === Y1 || c === X0 || c === X1;
      if (edge) pts.push({ c, r, a, z });
      else if (fill === 'solid') pts.push({ c, r, a: 0.85 * a, z });
      else if (fill === 'check' && (r + c) % 2 === 0) pts.push({ c, r, a: 0.4 * a, z });
    }
  }
}

/** La marca en cada lugar: una web, un celular, un posteo, una tarjeta y un ícono, cada pieza a otra profundidad. */
function piecesCells(zn: Zone): Pt[] {
  const pts: Pt[] = [];
  const web = 40, phone = -140, post = 110, card = -60, icon = -200;
  rectIn(pts, zn, 0, 0.04, 0.66, 0.54, 'none', 1, web);
  rectIn(pts, zn, 0, 0.04, 0.66, 0.07, 'none', 0.6, web);
  rectIn(pts, zn, 0.04, 0.18, 0.28, 0.06, 'solid', 1, web);
  rectIn(pts, zn, 0.04, 0.28, 0.2, 0.035, 'solid', 0.6, web);
  rectIn(pts, zn, 0.04, 0.33, 0.24, 0.035, 'solid', 0.6, web);
  rectIn(pts, zn, 0.04, 0.43, 0.1, 0.06, 'solid', 1, web);
  rectIn(pts, zn, 0.37, 0.16, 0.25, 0.36, 'check', 1, web);
  rectIn(pts, zn, 0.73, 0, 0.27, 0.64, 'none', 1, phone);
  rectIn(pts, zn, 0.82, 0.03, 0.09, 0.02, 'solid', 0.6, phone);
  rectIn(pts, zn, 0.76, 0.08, 0.21, 0.2, 'check', 1, phone);
  rectIn(pts, zn, 0.76, 0.32, 0.17, 0.035, 'solid', 0.7, phone);
  rectIn(pts, zn, 0.76, 0.37, 0.13, 0.035, 'solid', 0.5, phone);
  rectIn(pts, zn, 0.76, 0.5, 0.21, 0.07, 'solid', 1, phone);
  rectIn(pts, zn, 0, 0.66, 0.3, 0.34, 'check', 1, post);
  rectIn(pts, zn, 0.36, 0.7, 0.3, 0.2, 'none', 1, card);
  rectIn(pts, zn, 0.39, 0.74, 0.04, 0.045, 'solid', 1, card);
  rectIn(pts, zn, 0.39, 0.83, 0.15, 0.025, 'solid', 0.6, card);
  rectIn(pts, zn, 0.77, 0.74, 0.16, 0.18, 'solid', 0.9, icon);
  return pts;
}

/** Cierre: halo de píxeles alrededor del texto final, en volumen (cada píxel a otra profundidad). */
function haloCells(zn: Zone, cols: number, rows: number, rand: () => number): Pt[] {
  const pts: Pt[] = [];
  const D = 16;
  const x0 = zn.c0, y0 = zn.r0, x1 = zn.c0 + zn.fc, y1 = zn.r0 + zn.fr;
  for (let r = Math.max(0, y0 - D); r < Math.min(rows, y1 + D); r++) {
    for (let c = Math.max(0, x0 - D); c < Math.min(cols, x1 + D); c++) {
      const dx = c < x0 ? x0 - c : c >= x1 ? c - x1 + 1 : 0;
      const dy = r < y0 ? y0 - r : r >= y1 ? r - y1 + 1 : 0;
      const d = Math.max(dx, dy);
      if (d === 0) continue;
      const k = 1 - d / D;
      if (k > 0 && rand() < Math.pow(k, 1.7) * 0.8) pts.push({ c, r, a: 0.25 + 0.75 * k, z: (rand() - 0.5) * 260 * (1 - k) });
    }
  }
  return pts;
}

export function buildScenes(layout: Layout): Scenes {
  const { vw, vh, cell, small } = layout;
  const cols = Math.ceil(vw / cell);
  const rows = Math.ceil(vh / cell);
  const zone = (f: Rect): Zone => {
    const c0 = Math.ceil(f.x / cell);
    const r0 = Math.ceil(f.y / cell);
    return { c0, r0, fc: Math.max(8, Math.floor((f.x + f.w) / cell) - c0), fr: Math.max(6, Math.floor((f.y + f.h) / cell) - r0) };
  };
  const [fChaos, fNet, fWord, fSys, fClose] = layout.fields.map(zone) as [Zone, Zone, Zone, Zone, Zone];
  const rand = rng(20261222);

  // 01: un píxel en el centro
  const L0: Pt[] = [{ c: Math.floor(cols / 2), r: Math.floor(rows / 2) - (small ? 10 : 6), a: 1, z: -380 }];

  // 02: caos en volumen (los píxeles más cerca se ven más grandes y se mueven más)
  const L1: Pt[] = [];
  const nChaos = small ? 520 : 1500;
  const clusters = Array.from({ length: small ? 4 : 7 }, () => ({
    c: fChaos.c0 + fChaos.fc * (0.08 + rand() * 0.84), r: fChaos.r0 + fChaos.fr * (0.1 + rand() * 0.8),
    w: fChaos.fc * (0.1 + rand() * 0.16), h: fChaos.fr * (0.1 + rand() * 0.18),
  }));
  for (let i = 0; i < nChaos; i++) {
    let c: number, r: number;
    if (rand() < 0.72) { c = fChaos.c0 + Math.floor(rand() * fChaos.fc); r = fChaos.r0 + Math.floor(rand() * fChaos.fr); }
    else { const k = clusters[Math.floor(rand() * clusters.length)]!; c = Math.round(k.c + (rand() - 0.5) * k.w); r = Math.round(k.r + (rand() - 0.5) * k.h); }
    L1.push({ c, r, a: rand() < 0.22 ? 1 : 0.25 + rand() * 0.5, z: (rand() - 0.5) * 600 });
  }

  // 03: red de nodos (2 × 2) unidos por líneas tenues; los nodos un poco por delante de las líneas
  const { c0, r0, fc, fr } = fNet;
  const Lg = small ? 5 : 6;
  const gc = Math.floor((fc - 2) / Lg);
  const gr = Math.floor((fr - 2) / Lg);
  const on: boolean[][] = [];
  const L2: Pt[] = [];
  for (let y = 0; y <= gr; y++) {
    on.push([]);
    for (let x = 0; x <= gc; x++) {
      const v = rand() < 0.42;
      on[y]!.push(v);
      if (v) {
        const nc = c0 + x * Lg, nr = r0 + y * Lg, z = -40 + (rand() - 0.5) * 120;
        L2.push({ c: nc, r: nr, a: 1, z }, { c: nc + 1, r: nr, a: 1, z }, { c: nc, r: nr + 1, a: 1, z }, { c: nc + 1, r: nr + 1, a: 1, z });
      }
    }
  }
  for (let y = 0; y <= gr; y++) {
    for (let x = 0; x <= gc; x++) {
      if (!on[y]![x]) continue;
      for (let d = 1; d <= 2 && x + d <= gc; d++) {
        if (on[y]![x + d]) { for (let c = c0 + x * Lg + 2; c < c0 + (x + d) * Lg; c++) L2.push({ c, r: r0 + y * Lg, a: 0.4, z: 30 }); break; }
      }
      for (let d = 1; d <= 2 && y + d <= gr; d++) {
        if (on[y + d]![x]) { for (let r = r0 + y * Lg + 2; r < r0 + (y + d) * Lg; r++) L2.push({ c: c0 + x * Lg, r, a: 0.4, z: 30 }); break; }
      }
    }
  }

  // 04: KOSMOS
  const L3 = wordCells(fWord.c0, fWord.r0, fWord.fc, fWord.fr, small, layout.word ?? 'puntos');
  let wc0 = Infinity, wc1 = -Infinity, wr0 = Infinity, wr1 = -Infinity;
  for (const q of L3) { wc0 = Math.min(wc0, q.c); wc1 = Math.max(wc1, q.c); wr0 = Math.min(wr0, q.r); wr1 = Math.max(wr1, q.r); }
  const wordBox = { x: wc0 * cell, y: wr0 * cell, w: (wc1 - wc0 + 1) * cell, h: (wr1 - wr0 + 1) * cell };

  // 05: la marca en cada pieza · cierre: halo
  const L4 = piecesCells(fSys);
  const L5 = haloCells(fClose, cols, rows, rand);

  return { cols, rows, cell, vw, vh, layers: [L0, L1, L2, L3, L4, L5].map((p) => toLayer(p, rand)), wordBox };
}

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

export interface Camera { z: number; x: number; y: number }

/**
 * Dibuja el cuadro: el fondo de caracteres y, encima, cada capa proyectada en perspectiva desde la cámara.
 * La capa k está a profundidad k·GAP; se ve en tamaño real cuando la cámara está a FOCAL de ella.
 * Cerca de la cámara los píxeles se desvanecen (pasan de largo) y a lo lejos se pierden en la niebla.
 */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  sc: Scenes,
  bd: Backdrop,
  cam: Camera,
  time: number,
  dpr: number,
  reduced: boolean,
): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // el fondo se corre apenas con el mouse: es la capa más lejana
  const bx = Math.round(-cam.x * 0.04 * dpr) - Math.round(sc.cell * dpr * 0.5);
  const by = Math.round(-cam.y * 0.04 * dpr) - Math.round(sc.cell * dpr * 0.5);
  ctx.drawImage(bd.canvas, bx, by);
  const cx = sc.vw / 2;
  const cy = sc.vh / 2;
  const T = reduced ? 0 : time;
  ctx.fillStyle = '#f2f2f0';
  sc.layers.forEach((L, k) => {
    const Z = k * GAP;
    if (Z + 700 < cam.z + 40 || Z - 700 - cam.z > GAP * 2.4) return;
    for (let i = 0; i < L.n; i++) {
      let c = L.c[i]!;
      let r = L.r[i]!;
      const ph = L.ph[i]!;
      let a = L.a[i]!;
      if (k === 1 && !reduced) {
        c += Math.sin(T * 0.0011 + ph * 6.1) * 1.4;
        r += Math.cos(T * 0.0009 + ph * 4.7) * 1.4;
        a *= 1 - 0.45 * Math.pow(0.5 + 0.5 * Math.sin(T * 0.002 + ph * 9.3), 6);
      } else if (!reduced) {
        if (k === 0) a *= 0.72 + 0.28 * Math.sin(T * 0.003);
        else if (k === 2) a *= 0.7 + 0.6 * Math.pow(Math.max(0, Math.sin(T * 0.0032 - (c + r) * 0.32)), 10);
        else if (k === 3) a *= 0.78 + 0.22 * Math.sin(T * 0.0024 - c * 0.22);
        else if (k === 4) {
          const scan = ((T * 0.012) % (sc.rows + 30)) - 15;
          const dist = Math.abs(r - scan);
          a *= 0.72 + (dist < 3 ? 0.28 * (1 - dist / 3) : 0) + 0.08 * Math.sin(T * 0.004 + c * 0.5);
        } else if (k === 5) a *= 0.75 + 0.25 * Math.sin(T * 0.003 - (c + r) * 0.08);
      }
      const d = Z + L.z[i]! - cam.z;
      if (d < 30) continue;
      const far = clamp(1 - (d - FOCAL) / (GAP * 0.9));
      const near = clamp((d - 120) / (FOCAL * 0.45));
      a *= far * near;
      if (a < 0.02) continue;
      const s = FOCAL / d;
      const X = (c + 0.5) * sc.cell - cx;
      const Y = (r + 0.5) * sc.cell - cy;
      const sx = cx + (X - cam.x) * s;
      const sy = cy + (Y - cam.y) * s;
      const size = sc.cell * s;
      const sq = Math.max(1, size * 0.68 * dpr);
      if (sx < -size || sy < -size || sx > sc.vw + size || sy > sc.vh + size) continue;
      ctx.globalAlpha = Math.min(1, a);
      ctx.fillRect(Math.round(sx * dpr - sq / 2), Math.round(sy * dpr - sq / 2), Math.round(sq), Math.round(sq));
    }
  });
  ctx.globalAlpha = 1;
}
