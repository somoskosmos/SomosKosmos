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
  /** caja del título del inicio: lo rodea un marco de selección de vector */
  title?: Rect;
  /** variante del cierre en escritorio */
  close?: CloseStyle;
  /** cómo se dibuja la escena 03 */
  net?: NetStyle;
  /** zonas donde la red de la escena 03 se vuelve rala (donde va su texto), en px */
  quiet?: Rect[];
  /** otros marcos de selección del inicio (objetos que el equipo está editando) */
  frames?: Rect[];
  /** KOSMOS en dos líneas (KOS / MOS): celular y pantallas angostas o verticales */
  wordTwoLines?: boolean;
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
  /** punta del cursor del cierre, en celdas (de ahí salen los clics) */
  tip: { c: number; r: number; k: number };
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
/** marca de los píxeles punteados del marco de selección (0.5 se guarda exacto en Float32) */
const DASH = 0.5;
/** marca de las líneas de los marcos secundarios (más tenues) */
const DASH2 = 0.25;

/** Variantes de la palabra: bloques llenos, puntos tipo led, solo contorno, trazo fino, o nodos unidos como la red. */
export type WordStyle = 'bloque' | 'puntos' | 'contorno' | 'trazo' | 'red';
export const WORD_STYLES: WordStyle[] = ['bloque', 'puntos', 'contorno', 'trazo', 'red'];

/** Variantes de la escena 03: circuito (red suelta), tres nodos (ideas, propósito, objetivos), un solo trazo, puentes entre grupos. */
/** Cómo se pasa de una escena a la otra: en profundidad, los píxeles se reordenan, se dispersan y rearman, o un barrido celda por celda. */
export type TransStyle = 'profundidad' | 'reordenar' | 'dispersar' | 'barrido';
export const TRANS_STYLES: TransStyle[] = ['profundidad', 'reordenar', 'dispersar', 'barrido'];

export type NetStyle = 'circuito' | 'nodos' | 'trazo' | 'puentes';
export const NET_STYLES: NetStyle[] = ['circuito', 'nodos', 'trazo', 'puentes'];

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
const LETTER_Z = [0, 0, 0, 0, 0, 0];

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
let EDGE = 1; // grosor de los bordes en celdas
function rectIn(pts: Pt[], zn: Zone, x: number, y: number, w: number, h: number, fill: 'none' | 'check' | 'solid', a = 1, z = 0) {
  const X0 = zn.c0 + Math.round(x * zn.fc);
  const Y0 = zn.r0 + Math.round(y * zn.fr);
  const X1 = zn.c0 + Math.round((x + w) * zn.fc) - 1;
  const Y1 = zn.r0 + Math.round((y + h) * zn.fr) - 1;
  for (let r = Y0; r <= Y1; r++) {
    for (let c = X0; c <= X1; c++) {
      const edge = r - Y0 < EDGE || Y1 - r < EDGE || c - X0 < EDGE || X1 - c < EDGE;
      if (edge) pts.push({ c, r, a, z });
      else if (fill === 'solid') pts.push({ c, r, a: 0.85 * a, z });
      else if (fill === 'check' && (r + c) % 2 === 0) pts.push({ c, r, a: 0.4 * a, z });
    }
  }
}

/** La marca en cada lugar: una web, un celular, un posteo, una tarjeta y un ícono. */
function piecesCells(zn: Zone, small: boolean): Pt[] {
  const pts: Pt[] = [];
  EDGE = small ? 1 : 2;
  if (!small) {
    // escritorio: las piezas ocupan toda la pantalla y salen al corte (el texto va a la izquierda)
    rectIn(pts, zn, 0.44, -0.08, 0.64, 0.56, 'none');
    rectIn(pts, zn, 0.44, -0.08, 0.64, 0.12, 'none', 0.6);
    rectIn(pts, zn, 0.48, 0.1, 0.22, 0.06, 'solid');
    rectIn(pts, zn, 0.48, 0.2, 0.16, 0.03, 'solid', 0.6);
    rectIn(pts, zn, 0.48, 0.25, 0.19, 0.03, 'solid', 0.6);
    rectIn(pts, zn, 0.48, 0.34, 0.08, 0.05, 'solid');
    rectIn(pts, zn, 0.74, 0.08, 0.3, 0.36, 'check');
    rectIn(pts, zn, 0.8, 0.54, 0.17, 0.56, 'none');
    rectIn(pts, zn, 0.86, 0.57, 0.05, 0.015, 'solid', 0.6);
    rectIn(pts, zn, 0.82, 0.62, 0.13, 0.17, 'check');
    rectIn(pts, zn, 0.82, 0.83, 0.1, 0.03, 'solid', 0.7);
    rectIn(pts, zn, 0.82, 0.88, 0.07, 0.03, 'solid', 0.5);
    rectIn(pts, zn, 0.44, 0.6, 0.2, 0.48, 'check');
    rectIn(pts, zn, 0.66, 0.58, 0.12, 0.14, 'none');
    rectIn(pts, zn, 0.675, 0.61, 0.02, 0.03, 'solid');
    rectIn(pts, zn, 0.675, 0.67, 0.07, 0.015, 'solid', 0.6);
    rectIn(pts, zn, -0.02, 0.8, 0.08, 0.13, 'solid', 0.9);
    rectIn(pts, zn, 0.66, 0.8, 0.1, 0.3, 'none', 0.8);
    return pts;
  }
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

// Marcas de las piezas del cierre (van en z, que en las transiciones planas no se usa como profundidad)
const CUR = 1, BTN = 2, BAR = 3, CARD = 4, GHOST = 5;

// Cursor de píxel (flecha clásica): X borde, o relleno.
const CURSOR = [
  'X...........', 'XX..........', 'XoX.........', 'XooX........', 'XoooX.......', 'XooooX......', 'XoooooX.....',
  'XooooooX....', 'XoooooooX...', 'XooooooooX..', 'XoooooooooX.', 'XooooooXXXXX', 'XoooXooX....', 'XooXXooX....',
  'XoX..XooX...', 'XX...XooX...', 'X.....XooX..', '......XooX..', '.......XX...',
];

/** Cierre en escritorio: el cursor hace clic en un botón grande y alrededor se ve que la web trabaja —
 *  consultas que llegan (tarjetas arriba) y un gráfico de barras que sube (abajo). */
function closingCells(zn: Zone, style: CloseStyle = 'botones'): { pts: Pt[]; tip: { c: number; r: number; k: number } } {
  if (style !== 'botones') return closingAlt(zn, style);
  const sub = (x: number, y: number, w: number, h: number): Zone => ({
    c0: zn.c0 + Math.round(x * zn.fc), r0: zn.r0 + Math.round(y * zn.fr), fc: Math.round(w * zn.fc), fr: Math.round(h * zn.fr),
  });
  const cur = cursorCells(sub(0.14, 0.12, 0.52, 0.88));
  const pts = cur.pts;
  const t = cur.tip;
  // botón: a la izquierda y arriba de la punta (no se pisa con el cuerpo del cursor)
  const bx0 = Math.max(zn.c0, t.c - Math.round(zn.fc * 0.26) + 3); // nunca a la izquierda de su zona (ahí va el texto)
  const bw = t.c + 3 - bx0, bh = Math.max(9, Math.round(t.k * 3.2));
  const by0 = t.r - bh + 3;
  for (let r = by0; r <= by0 + bh; r++) {
    for (let c = bx0; c <= bx0 + bw; c++) {
      const edge = r - by0 < 2 || by0 + bh - r < 2 || c - bx0 < 2 || bx0 + bw - c < 2;
      if (edge) pts.push({ c, r, a: 0.95, z: BTN });
      else if ((c + r) % 2 === 0) pts.push({ c, r, a: 0.22, z: BTN });
    }
  }
  const midR = by0 + Math.round(bh / 2);
  for (let c = bx0 + 5; c < bx0 + Math.round(bw * 0.62); c++) { pts.push({ c, r: midR, a: 0.85, z: BTN }); pts.push({ c, r: midR + 1, a: 0.85, z: BTN }); }
  // consultas que llegan: tres tarjetas apiladas arriba a la derecha
  const cards = sub(0.66, 0.02, 0.34, 0.36);
  for (let i = 0; i < 3; i++) {
    const h = Math.round(cards.fr / 3.4), y0 = cards.r0 + i * Math.round(cards.fr / 3), x0 = cards.c0 + i * 2, x1 = cards.c0 + cards.fc - (2 - i) * 2;
    for (let r = y0; r <= y0 + h; r++) for (let c = x0; c <= x1; c++) {
      const edge = r === y0 || r === y0 + h || c === x0 || c === x1;
      if (edge) pts.push({ c, r, a: 0.7, z: CARD + i * 10 });
    }
    for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) pts.push({ c: x0 + 3 + dx, r: y0 + 3 + dy, a: 0.95, z: CARD + i * 10 });
    for (let c = x0 + 9; c < x0 + Math.round((x1 - x0) * 0.75); c++) pts.push({ c, r: y0 + 3, a: 0.6, z: CARD + i * 10 });
    for (let c = x0 + 9; c < x0 + Math.round((x1 - x0) * 0.5); c++) pts.push({ c, r: y0 + 5, a: 0.35, z: CARD + i * 10 });
  }
  // gráfico que sube: barras abajo a la derecha, cada una más alta que la anterior
  const ch = sub(0.68, 0.6, 0.32, 0.38);
  const n = 6, gap = 2, bwid = Math.max(3, Math.floor((ch.fc - gap * (n - 1)) / n));
  for (let i = 0; i < n; i++) {
    const hh = Math.round(ch.fr * (0.25 + (0.75 * i) / (n - 1)));
    const x0 = ch.c0 + i * (bwid + gap);
    for (let r = ch.r0 + ch.fr - hh; r < ch.r0 + ch.fr; r++) for (let c = x0; c < x0 + bwid; c++) {
      const edge = c === x0 || c === x0 + bwid - 1 || r === ch.r0 + ch.fr - hh;
      if (edge || (c + r) % 2 === 0) pts.push({ c, r, a: edge ? 0.9 : 0.3, z: BAR + i * 10 });
    }
  }
  for (let c = ch.c0 - 2; c < ch.c0 + ch.fc + 2; c++) pts.push({ c, r: ch.r0 + ch.fr + 1, a: 0.5, z: BAR });
  return { pts, tip: t };
}

/** Variantes del cierre en escritorio (para elegir). */
export type CloseStyle = 'botones' | 'gigante' | 'estela' | 'equipo' | 'ventana';
export const CLOSE_STYLES: CloseStyle[] = ['botones', 'gigante', 'estela', 'equipo', 'ventana'];

function closingAlt(zn: Zone, style: CloseStyle): { pts: Pt[]; tip: { c: number; r: number; k: number } } {
  const sub = (x: number, y: number, w: number, h: number): Zone => ({
    c0: zn.c0 + Math.round(x * zn.fc), r0: zn.r0 + Math.round(y * zn.fr), fc: Math.round(w * zn.fc), fr: Math.round(h * zn.fr),
  });
  if (style === 'gigante') {
    // el cursor ocupa toda la mitad derecha y sale al corte abajo
    return cursorCells(sub(0.06, 0.02, 1.0, 1.32));
  }
  if (style === 'estela') {
    // el cursor deja una estela de copias que se desvanecen: se siente el movimiento hacia el clic
    const main = cursorCells(sub(0.3, 0.14, 0.62, 0.86));
    const pts: Pt[] = [];
    const step = Math.round(main.tip.k * 3.2);
    [3, 2, 1].forEach((i) => {
      for (const q of main.pts) pts.push({ c: q.c + i * step, r: q.r + i * step, a: q.a * (0.42 - i * 0.11), z: GHOST });
    });
    pts.push(...main.pts);
    return { pts, tip: main.tip };
  }
  if (style === 'equipo') {
    // el cursor grande y otros más chicos que llegan al mismo lugar (el equipo trabajando junto, como en el inicio)
    const main = cursorCells(sub(0.24, 0.16, 0.56, 0.8));
    const pts: Pt[] = [...main.pts];
    const t = main.tip;
    const small: [number, number, number][] = [[0.0, 0.02, 0.16], [0.74, 0.0, 0.2], [0.78, 0.62, 0.18], [0.02, 0.66, 0.14]];
    small.forEach(([x, y, s], i) => {
      const cz = cursorCells(sub(x, y, s, s * 1.9));
      for (const q of cz.pts) pts.push({ ...q, a: q.a * 0.55, z: GHOST + 10 * (i + 1) });
      // línea punteada desde cada cursor chico hasta la punta del grande
      const n = Math.max(Math.abs(cz.tip.c - t.c), Math.abs(cz.tip.r - t.r));
      for (let j = 4; j < n - 3; j += 3) pts.push({ c: Math.round(cz.tip.c + ((t.c - cz.tip.c) * j) / n), r: Math.round(cz.tip.r + ((t.r - cz.tip.r) * j) / n), a: 0.3, z: GHOST });
    });
    return { pts, tip: t };
  }
  // ventana: una web grande que sale al corte a la derecha y abajo; el cursor hace clic en su botón principal
  const main = cursorCells(sub(0.36, 0.36, 0.42, 0.64));
  const own = new Set(main.pts.map((q) => `${q.c},${q.r}`));
  const free = (c: number, r: number) => !own.has(`${c},${r}`) && !own.has(`${c + 1},${r}`) && !own.has(`${c - 1},${r}`) && !own.has(`${c},${r + 1}`) && !own.has(`${c},${r - 1}`);
  const pts: Pt[] = [];
  const W = sub(0.16, 0.06, 1.1, 1.1);
  const x1 = W.c0 + W.fc, y1 = W.r0 + W.fr;
  const put = (c: number, r: number, a: number) => { if (free(c, r)) pts.push({ c, r, a, z: BTN }); };
  for (let c = W.c0; c <= x1; c++) { put(c, W.r0, 0.9); put(c, W.r0 + 1, 0.9); put(c, W.r0 + 8, 0.5); }
  for (let r = W.r0; r <= y1; r++) { put(W.c0, r, 0.9); put(W.c0 + 1, r, 0.9); }
  for (let i = 0; i < 3; i++) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) put(W.c0 + 4 + i * 4 + dx, W.r0 + 4 + dy, 0.7);
  // titular y líneas de texto
  for (let r = W.r0 + 16; r < W.r0 + 22; r++) for (let c = W.c0 + 8; c < W.c0 + Math.round(W.fc * 0.42); c++) if ((c + r) % 2 === 0 || r < W.r0 + 18) put(c, r, 0.75);
  for (const [dr, wf] of [[27, 0.36], [30, 0.3]] as const) for (let c = W.c0 + 8; c < W.c0 + Math.round(W.fc * wf); c++) put(c, W.r0 + dr, 0.4);
  // botón principal bajo la punta del cursor
  const t = main.tip;
  const bx0 = W.c0 + 8, by0 = t.r - 5, bx1 = t.c + 6, by1 = t.r + 5;
  for (let r = by0; r <= by1; r++) for (let c = bx0; c <= bx1; c++) {
    const edge = r - by0 < 2 || by1 - r < 2 || c - bx0 < 2 || bx1 - c < 2;
    if (edge) put(c, r, 0.95); else if ((c + r) % 2 === 0) put(c, r, 0.25);
  }
  // imagen a la derecha (sale al corte)
  for (let r = W.r0 + 14; r < y1; r++) for (let c = W.c0 + Math.round(W.fc * 0.55); c < x1; c++) if ((c + r) % 3 === 0) put(c, r, 0.28);
  return { pts: [...pts, ...main.pts], tip: t };
}

/** Cierre: un cursor gigante de píxeles, listo para hacer clic. Devuelve también la punta. */
function cursorCells(zn: Zone): { pts: Pt[]; tip: { c: number; r: number; k: number } } {
  let k = 1;
  while ((k + 1) * 12 <= zn.fc && (k + 1) * 19 <= zn.fr) k++;
  const left = zn.c0 + Math.floor((zn.fc - 12 * k) / 2);
  const top = zn.r0 + Math.floor((zn.fr - 19 * k) / 2);
  const pts: Pt[] = [];
  CURSOR.forEach((row, ry) => {
    [...row].forEach((v, rx) => {
      if (v === '.') return;
      for (let dy = 0; dy < k; dy++) {
        for (let dx = 0; dx < k; dx++) {
          const c = left + rx * k + dx;
          const r = top + ry * k + dy;
          if (v === 'X') { if (k < 3 || (dx % 2 === 0 && dy % 2 === 0)) pts.push({ c, r, a: 1, z: CUR }); }
          else if ((c + r) % 2 === 0) pts.push({ c, r, a: 0.3, z: CUR });
        }
      }
    });
  });
  return { pts, tip: { c: left, r: top, k } };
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
  // 01: la idea es un píxel, y el título queda tomado como un objeto seleccionado en un programa de diseño:
  // marco punteado con nodos cuadrados en las esquinas y una línea hasta el píxel (como el control de rotación)
  const L0: Pt[] = [];
  if (layout.title) {
    const t = layout.title;
    const m = small ? 2 : 4;
    const H = 3; // nodos impares: la línea pasa justo por el centro de cada esquina
    const x0 = Math.floor(t.x / cell) - m, x1 = Math.ceil((t.x + t.w) / cell) + m;
    const y0 = Math.floor(t.y / cell) - m, y1 = Math.ceil((t.y + t.h) / cell) + m;
    // marco fino y quieto, como la selección de Figma
    for (let x = x0 + 2; x <= x1 - 2; x++) { L0.push({ c: x, r: y0, a: DASH }, { c: x, r: y1, a: DASH }); }
    for (let y = y0 + 2; y <= y1 - 2; y++) { L0.push({ c: x0, r: y, a: DASH }, { c: x1, r: y, a: DASH }); }
    for (const [hx, hy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]] as const) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) L0.push({ c: hx + dx, r: hy + dy, a: 0.85 });
    }
    const mid = Math.round((x0 + x1) / 2);
    const top = y0 - (small ? 9 : 14);
    for (let y = top + 3; y <= y0 - 1; y++) L0.push({ c: mid, r: y, a: DASH });
    for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) L0.push({ c: mid - 1 + dx, r: top + dy, a: 1 });
  } else {
    L0.push({ c: Math.floor(cols / 2), r: Math.floor(rows / 2) - (small ? 10 : 6), a: 1 });
  }
  // marcos chicos: un objeto "imagen" (relleno en damero) y uno "texto" (dos barras), tenues
  (layout.frames ?? []).forEach((f, fi) => {
    const x0 = Math.round(f.x / cell), x1 = Math.round((f.x + f.w) / cell);
    const y0 = Math.round(f.y / cell), y1 = Math.round((f.y + f.h) / cell);
    for (let x = x0 + 2; x <= x1 - 2; x++) { L0.push({ c: x, r: y0, a: DASH2 }, { c: x, r: y1, a: DASH2 }); }
    for (let y = y0 + 2; y <= y1 - 2; y++) { L0.push({ c: x0, r: y, a: DASH2 }, { c: x1, r: y, a: DASH2 }); }
    for (const [hx, hy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]] as const) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) L0.push({ c: hx + dx, r: hy + dy, a: 0.16 });
    }
    if (fi % 2 === 0) {
      for (let y = y0 + 3; y <= y1 - 3; y++) for (let x = x0 + 3; x <= x1 - 3; x++) if ((x + y) % 2 === 0) L0.push({ c: x, r: y, a: 0.1 });
    } else {
      const mid = Math.round((y0 + y1) / 2);
      for (let x = x0 + 3; x <= x1 - 3; x++) L0.push({ c: x, r: mid - 1, a: 0.22 });
      for (let x = x0 + 3; x <= x0 + Math.round((x1 - x0) * 0.6); x++) L0.push({ c: x, r: mid + 1, a: 0.15 });
    }
  });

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

  // 03: red suelta que ocupa toda la pantalla y sale al corte: nodos de tamaños distintos repartidos sin grilla,
  // cada uno unido a sus vecinos más cercanos con trazos en ángulo recto. Más rala donde va el texto.
  const { c0, r0, fc, fr } = fNet;
  const L2: Pt[] = [];
  const quiet = layout.quiet ?? [];
  const minD = small ? 9 : 13;
  const nodes: { c: number; r: number; s: number }[] = [];
  const tries = Math.round(((fc * fr) / (minD * minD)) * 3);
  for (let t = 0; t < tries; t++) {
    const nc = c0 + Math.floor(rand() * fc);
    const nr = r0 + Math.floor(rand() * fr);
    const inQuiet = quiet.some((q) => nc * cell >= q.x && nc * cell <= q.x + q.w && nr * cell >= q.y && nr * cell <= q.y + q.h);
    if (inQuiet && rand() > 0.12) continue;
    if (nodes.some((n) => Math.abs(n.c - nc) < minD && Math.abs(n.r - nr) < minD)) continue;
    const b = rand();
    nodes.push({ c: nc, r: nr, s: b < 0.55 ? 2 : b < 0.85 ? 3 : 4 });
  }
  for (const n of nodes) for (let dy = 0; dy < n.s; dy++) for (let dx = 0; dx < n.s; dx++) L2.push({ c: n.c + dx, r: n.r + dy, a: 1 });
  const seen = new Set<string>();
  type Node = { c: number; r: number; s: number };
  const route = (A: Node, B: Node) => {
    const ax = A.c + (A.s >> 1), ay = A.r + (A.s >> 1), bx = B.c + (B.s >> 1), by = B.r + (B.s >> 1);
    const hFirst = rand() < 0.5;
    const mx = hFirst ? bx : ax, my = hFirst ? ay : by; // esquina del trazo
    const seg = (x0: number, y0: number, x1: number, y1: number) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + ((x1 - x0) * i) / Math.max(1, n));
        const y = Math.round(y0 + ((y1 - y0) * i) / Math.max(1, n));
        const inA = x >= A.c && x < A.c + A.s && y >= A.r && y < A.r + A.s;
        const inB = x >= B.c && x < B.c + B.s && y >= B.r && y < B.r + B.s;
        if (!inA && !inB) L2.push({ c: x, r: y, a: 0.5 });
      }
    };
    seg(ax, ay, mx, my);
    seg(mx, my, bx, by);
  };
  nodes.forEach((n, i) => {
    const near = nodes
      .map((m, j) => ({ j, d: Math.abs(m.c - n.c) + Math.abs(m.r - n.r) }))
      .filter((x) => x.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, rand() < 0.3 ? 1 : 2);
    for (const { j, d } of near) {
      if (d > minD * 4) continue;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      route(n, nodes[j]!);
    }
  });

  // variantes de la 03 (reemplazan al circuito)
  const netStyle = layout.net ?? 'circuito';
  if (netStyle !== 'circuito') {
    L2.length = 0;
    const W = layout.vw, Hh = layout.vh;
    const P = (fx: number, fy: number) => ({ c: Math.round((fx * W) / cell), r: Math.round((fy * Hh) / cell) });
    const block = (cc: number, rr: number, s: number, a = 1) => {
      for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) L2.push({ c: cc - (s >> 1) + dx, r: rr - (s >> 1) + dy, a });
    };
    const line = (x0: number, y0: number, x1: number, y1: number, a: number, step = 1, thick = 1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i += step) {
        const x = Math.round(x0 + ((x1 - x0) * i) / Math.max(1, n));
        const y = Math.round(y0 + ((y1 - y0) * i) / Math.max(1, n));
        for (let t = 0; t < thick; t++) L2.push({ c: x + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? t : 0), r: y + (Math.abs(y1 - y0) > Math.abs(x1 - x0) ? 0 : t), a });
      }
    };
    const quietAt = (cc: number, rr: number) => quiet.some((q) => cc * cell >= q.x && cc * cell <= q.x + q.w && rr * cell >= q.y && rr * cell <= q.y + q.h);
    if (netStyle === 'nodos') {
      // tres nodos grandes (ideas, propósito, objetivos) unidos entre sí; cada uno junta sus propias piezas
      const hubs = small ? [P(0.2, 0.2), P(0.8, 0.3), P(0.45, 0.5)] : [P(0.16, 0.26), P(0.44, 0.7), P(0.5, 0.2)];
      const HS = small ? 6 : 9;
      hubs.forEach((h, i) => {
        const g = hubs[(i + 1) % 3]!;
        line(h.c, h.r, g.c, g.r, 0.7, 1, 2);
        for (let s = 0; s < (small ? 7 : 12); s++) {
          const ang = rand() * Math.PI * 2;
          const dist = (small ? 10 : 16) + rand() * (small ? 26 : 60);
          const sc = Math.round(h.c + Math.cos(ang) * dist * 1.3), sr = Math.round(h.r + Math.sin(ang) * dist);
          if (quietAt(sc, sr)) continue;
          line(h.c, h.r, sc, sr, 0.35, 2);
          block(sc, sr, rand() < 0.3 ? 3 : 2, 0.9);
        }
      });
      hubs.forEach((h) => block(h.c, h.r, HS, 1));
    } else if (netStyle === 'trazo') {
      // un solo trazo continuo que pasa por todos los puntos sueltos, de borde a borde
      const pts: { c: number; r: number }[] = [];
      for (let t = 0; t < 400 && pts.length < (small ? 18 : 34); t++) {
        const q = { c: c0 + Math.floor(rand() * fc), r: r0 + Math.floor(rand() * fr) };
        if (quietAt(q.c, q.r)) continue;
        if (pts.some((p) => Math.abs(p.c - q.c) + Math.abs(p.r - q.r) < (small ? 14 : 24))) continue;
        pts.push(q);
      }
      // recorrido por el vecino más cercano, empezando por el que está más a la izquierda
      pts.sort((a, b) => a.c - b.c);
      const tour = [pts.shift()!];
      while (pts.length) {
        const last = tour[tour.length - 1]!;
        let bi = 0, bd = Infinity;
        pts.forEach((p, i) => { const d = Math.hypot(p.c - last.c, p.r - last.r); if (d < bd) { bd = d; bi = i; } });
        tour.push(pts.splice(bi, 1)[0]!);
      }
      for (let i = 1; i < tour.length; i++) line(tour[i - 1]!.c, tour[i - 1]!.r, tour[i]!.c, tour[i]!.r, 0.6);
      tour.forEach((p, i) => block(p.c, p.r, i % 5 === 0 ? 5 : 3, 1));
    } else {
      // puentes: grupos densos de píxeles en los bordes, unidos por bandas de líneas paralelas
      // el texto va a la izquierda: los grupos se apoyan a la derecha y salen al corte
      const groups = small ? [P(0.08, 0.2), P(0.9, 0.42), P(0.3, 0.55)] : [P(0.96, 0.18), P(0.66, 0.86), P(0.46, 0.1), P(0.98, 0.72), P(0.54, 0.6)];
      const R = small ? 10 : 18;
      groups.forEach((g) => {
        for (let dy = -R; dy <= R; dy++) for (let dx = -R * 1.4; dx <= R * 1.4; dx++) {
          const d = Math.hypot(dx / 1.4, dy) / R;
          if (d < 1 && rand() < Math.pow(1 - d, 1.3) * 0.9) L2.push({ c: g.c + Math.round(dx), r: g.r + dy, a: 0.4 + 0.6 * (1 - d) });
        }
      });
      const pairs = small ? [[0, 2], [2, 1]] : [[0, 2], [0, 1], [3, 1], [3, 0], [4, 1]];
      if (!small && W >= 1100) pairs.push([2, 4]); // en tablet ese puente cruzaría el texto
      for (const [a, b] of pairs) {
        const A = groups[a!]!, B = groups[b!]!;
        for (let k = -2; k <= 2; k++) line(A.c, A.r + k * 3, B.c, B.r + k * 3, k === 0 ? 0.65 : 0.3, k === 0 ? 1 : 2);
      }
    }
  }

  // 04: KOSMOS
  const L3 = wordCells(fWord.c0, fWord.r0, fWord.fc, fWord.fr, layout.wordTwoLines ?? small, layout.word ?? 'puntos');
  let wc0 = Infinity, wc1 = -Infinity, wr0 = Infinity, wr1 = -Infinity;
  for (const q of L3) { wc0 = Math.min(wc0, q.c); wc1 = Math.max(wc1, q.c); wr0 = Math.min(wr0, q.r); wr1 = Math.max(wr1, q.r); }
  const wordBox = { x: wc0 * cell, y: wr0 * cell, w: (wc1 - wc0 + 1) * cell, h: (wr1 - wr0 + 1) * cell };

  // 05: la marca en cada pieza · cierre: halo
  const L4 = piecesCells(fSys, small);
  const cur = small ? cursorCells(fClose) : closingCells(fClose, layout.close ?? 'botones');

  return { cols, rows, cell, vw, vh, layers: [L0, L1, L2, L3, L4, cur.pts].map((p) => toLayer(p, rand)), wordBox, tip: cur.tip };
}

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

/** Cámara en órbita: `pos` es la escena al frente (con decimales mientras gira); x, y es el leve corrimiento del mouse. */
export interface Camera { pos: number; x: number; y: number }

/** Órbita ovalada: cada capa ocupa un lugar en el óvalo; la del frente se ve en tamaño real, la siguiente espera
 *  atrás y a un costado, y al girar viene adelante mientras la anterior se va hacia el otro lado y hacia atrás. */
export const ORBIT_STEP = 0.9; // radianes entre capas
/** Paso entre escenas sin órbita: todo queda en el centro. La escena que se va avanza apenas hacia la cámara y se
 *  desvanece; la que llega aparece desde un poco más atrás. (Mantiene el nombre por compatibilidad.) */
export function orbitPlace(k: number, pos: number, _vw: number, _vh: number) {
  const d = k - pos;
  return {
    th: d * ORBIT_STEP,
    x: 0,
    y: 0,
    z: d > 0 ? d * 700 : d * 320,
    fade: Math.pow(clamp(1 - Math.abs(d) * 1.8), 1.2),
  };
}

/** Zonas de texto a esquivar: los píxeles que caen cerca se corren apenas hacia afuera y bajan su brillo. */
export interface Avoid { x: number; y: number; w: number; h: number; k: number }

/** Dibuja el fondo de caracteres y cada capa proyectada en perspectiva desde su lugar en la órbita. */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  sc: Scenes,
  bd: Backdrop,
  cam: Camera,
  time: number,
  dpr: number,
  reduced: boolean,
  avoid: Avoid[] = [],
  trans: TransStyle = 'profundidad',
  tint?: (x: number, y: number) => string | null, // color de la estela del cursor en (x, y), o null
): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const bx = Math.round(-cam.x * 0.04 * dpr) - Math.round(sc.cell * dpr * 0.5);
  const by = Math.round(-cam.y * 0.04 * dpr) - Math.round(sc.cell * dpr * 0.5);
  ctx.drawImage(bd.canvas, bx, by);
  const cx = sc.vw / 2;
  const cy = sc.vh / 2;
  const T = reduced ? 0 : time;
  const M = 28; // margen alrededor del texto
  ctx.fillStyle = '#f2f2f0';
  const click = reduced ? 0 : Math.max(0, Math.sin(((T % 1800) / 1800) * Math.PI * 2)) ** 6; // el cursor "hace clic"
  const put = (c: number, r: number, z: number, a: number, o: ReturnType<typeof orbitPlace>, fixed = false) => {
    const d = FOCAL + o.z + z;
    if (d < 60) return;
    const s = FOCAL / d;
    let sx = cx + ((c + 0.5) * sc.cell - cx + o.x - cam.x) * s;
    let sy = cy + ((r + 0.5) * sc.cell - cy + o.y - cam.y) * s;
    // el marco del inicio abraza su texto: no se aparta (si no, los nodos se deforman)
    if (!fixed) for (const v of avoid) {
      const qx = sx < v.x ? v.x : sx > v.x + v.w ? v.x + v.w : sx;
      const qy = sy < v.y ? v.y : sy > v.y + v.h ? v.y + v.h : sy;
      let dx = sx - qx, dy = sy - qy;
      let dist = Math.hypot(dx, dy);
      if (dist === 0) { dx = sx - (v.x + v.w / 2); dy = sy - (v.y + v.h / 2); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; }
      else { dx /= dist; dy /= dist; }
      if (dist < M) {
        const push = (1 - dist / M) * 16 * v.k;
        sx += dx * push; sy += dy * push;
        a *= 1 - 0.5 * (1 - dist / M) * v.k;
      }
    }
    const size = sc.cell * s;
    const sq = Math.max(1, size * 0.68 * dpr);
    if (sx < -size || sy < -size || sx > sc.vw + size || sy > sc.vh + size) return;
    ctx.globalAlpha = Math.min(1, a);
    const col = tint ? tint(sx, sy) : null;
    if (col) ctx.fillStyle = col;
    ctx.fillRect(Math.round(sx * dpr - sq / 2), Math.round(sy * dpr - sq / 2), Math.round(sq), Math.round(sq));
    if (col) ctx.fillStyle = '#f2f2f0';
  };
  // animación propia de cada capa (sin transición): posición y brillo de un píxel
  const anim = (L: PixelLayer, k: number, i: number, fade: number): [number, number, number] => {
    let c = L.c[i]!;
    let r = L.r[i]!;
    const ph = L.ph[i]!;
    let a = L.a[i]! * fade;
    if (!reduced) {
      if (k === 1) {
        c += Math.sin(T * 0.0011 + ph * 6.1) * 1.4;
        r += Math.cos(T * 0.0009 + ph * 4.7) * 1.4;
        a *= 1 - 0.45 * Math.pow(0.5 + 0.5 * Math.sin(T * 0.002 + ph * 9.3), 6);
      } else if (k === 0) {
        // el marco queda quieto y tenue; solo el píxel de la idea respira
        if (L.a[i] === DASH) a = fade * 0.32;
        else if (L.a[i] === DASH2) a = fade * 0.13;
        else if (L.a[i]! > 0.9) a *= 0.72 + 0.28 * Math.sin(T * 0.003);
      } else if (k === 2) a *= 0.7 + 0.6 * Math.pow(Math.max(0, Math.sin(T * 0.0032 - (c + r) * 0.32)), 10);
      else if (k === 3) a *= 0.78 + 0.22 * Math.sin(T * 0.0024 - c * 0.22);
      else if (k === 4) {
        const scan = ((T * 0.012) % (sc.rows + 30)) - 15;
        const dist = Math.abs(r - scan);
        a *= 0.72 + (dist < 3 ? 0.28 * (1 - dist / 3) : 0) + 0.08 * Math.sin(T * 0.004 + c * 0.5);
      } else if (k === 5) {
        const tag = L.z[i]! % 10, idx = Math.floor(L.z[i]! / 10);
        if (tag === CUR || L.z[i] === 0) { c -= click * sc.tip.k * 0.6; r -= click * sc.tip.k * 0.6; }
        else if (tag === GHOST && idx > 0) { const d = Math.sin(T * 0.0012 + idx * 1.7) * 1.5; c += d; r += d; }
        else if (tag === BTN) a = Math.min(1, a * (1 + click * 0.8));
        else if (tag === BAR) a *= 0.75 + 0.35 * Math.max(0, Math.sin(T * 0.0025 - idx * 0.6));
        else if (tag === CARD) a *= 0.55 + 0.45 * Math.max(0, Math.sin(T * 0.0016 - idx * 1.3));
      }
    }
    return [c, r, a];
  };
  const rings = (o: ReturnType<typeof orbitPlace>) => {
    // clics del cursor: anillos cuadrados que salen de la punta
    if (reduced) return;
    const ph = (T % 1800) / 1800;
    for (let ring = 0; ring < 2; ring++) {
      const p = (ph + ring * 0.5) % 1;
      const R = Math.round(2 + p * 16);
      const aR = (1 - p) * 0.7 * o.fade;
      if (aR < 0.03) continue;
      for (let j = -R; j <= R; j += 2) {
        put(sc.tip.c + j, sc.tip.r - R, 0, aR, o); put(sc.tip.c + j, sc.tip.r + R, 0, aR, o);
        put(sc.tip.c - R, sc.tip.r + j, 0, aR, o); put(sc.tip.c + R, sc.tip.r + j, 0, aR, o);
      }
    }
  };

  if (trans === 'profundidad') {
    sc.layers.forEach((L, k) => {
      const o = orbitPlace(k, cam.pos, sc.vw, sc.vh);
      if (o.fade < 0.02) return;
      for (let i = 0; i < L.n; i++) {
        const [c, r, a] = anim(L, k, i, o.fade);
        if (a < 0.02) continue;
        put(c, r, L.z[i]!, a, o, k === 0);
      }
      if (k === 5) rings(o);
    });
    ctx.globalAlpha = 1;
    return;
  }

  // transiciones en el plano (sin profundidad): los mismos píxeles pasan de una escena a la otra
  const flat = { th: 0, x: 0, y: 0, z: 0, fade: 1 };
  const i0 = Math.min(sc.layers.length - 1, Math.floor(cam.pos));
  const m = cam.pos - i0;
  const drawLayer = (k: number, mul: number) => {
    const L = sc.layers[k]!;
    for (let i = 0; i < L.n; i++) {
      const [c, r, a] = anim(L, k, i, mul);
      if (a >= 0.02) put(c, r, 0, a, flat, k === 0);
    }
    if (k === 5) rings({ ...flat, fade: mul });
  };
  if (m < 0.001 || i0 >= sc.layers.length - 1) { drawLayer(i0, 1); ctx.globalAlpha = 1; return; }
  const A = sc.layers[i0]!, B = sc.layers[i0 + 1]!;
  const hash = (x: number, y: number) => { const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return h - Math.floor(h); };
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  if (trans === 'reordenar') {
    // cada píxel de la escena que se va viaja a su lugar en la siguiente (con un leve escalonado)
    for (let j = 0; j < B.n; j++) {
      const [ca, ra, aa] = anim(A, i0, j % A.n, 1);
      const [cb, rb, ab] = anim(B, i0 + 1, j, 1);
      const t = ease(clamp((m - (B.ph[j]! / 1000) * 0.35) / 0.65));
      put(ca + (cb - ca) * t, ra + (rb - ra) * t, 0, aa + (ab - aa) * t, flat);
    }
    for (let i = B.n; i < A.n; i++) { const [c, r, a] = anim(A, i0, i, 1 - ease(m)); if (a >= 0.02) put(c, r, 0, a, flat); }
  } else if (trans === 'dispersar') {
    // la escena se desarma en caos y del caos se arma la siguiente
    const scat = (ph: number): [number, number] => [Math.floor(((ph * 7919) % 1000) / 1000 * sc.cols), Math.floor(((ph * 104729) % 1000) / 1000 * sc.rows)];
    if (m < 0.5) {
      const t = ease(m * 2);
      for (let i = 0; i < A.n; i++) {
        const [c, r, a] = anim(A, i0, i, 1);
        const [sx, sy] = scat(A.ph[i]!);
        put(c + (sx - c) * t, r + (sy - r) * t, 0, a * (1 - 0.5 * t), flat);
      }
    } else {
      const t = ease((m - 0.5) * 2);
      for (let j = 0; j < B.n; j++) {
        const [c, r, a] = anim(B, i0 + 1, j, 1);
        const [sx, sy] = scat(B.ph[j]!);
        put(sx + (c - sx) * t, sy + (r - sy) * t, 0, a * (0.5 + 0.5 * t), flat);
      }
    }
  } else {
    // barrido: celda por celda, como un dithering que avanza de izquierda a derecha
    const n = (c: number, r: number) => 0.6 * hash(Math.round(c), Math.round(r)) + 0.4 * (c / sc.cols);
    const edge = 0.05;
    for (let i = 0; i < A.n; i++) {
      const [c, r, a] = anim(A, i0, i, 1);
      const v = n(c, r);
      if (v > m + edge) put(c, r, 0, a, flat, i0 === 0);
      else if (v > m) put(c, r, 0, 1, flat);
    }
    for (let j = 0; j < B.n; j++) {
      const [c, r, a] = anim(B, i0 + 1, j, 1);
      const v = n(c, r);
      if (v < m - edge) put(c, r, 0, a, flat);
      else if (v < m) put(c, r, 0, Math.min(1, a + 0.5), flat);
    }
  }
  ctx.globalAlpha = 1;
}
