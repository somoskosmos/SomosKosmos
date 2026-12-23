// Motor de la historia "Del caos a Kosmos" sobre una grilla oscura de celdas cuadradas.
// Fondo: cada celda tiene un carácter mono gris, un bloque gris o nada, y cambian de a poco (titilan).
// Historia: N píxeles que siempre ocupan una celda entera (cuadrados, fillRect). Nunca arc(), ellipse() ni sprites redondos.
// Los estados son posiciones objetivo en coordenadas de celda; el scroll decide entre qué dos estados interpolar.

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

export interface PixelState {
  c: Float32Array; // columna
  r: Float32Array; // fila
  a: Float32Array; // brillo 0..1
}

export interface Scenes {
  n: number;
  cols: number;
  rows: number;
  cell: number;
  states: PixelState[];
  delay: Float32Array;
  phase: Float32Array;
  /** caja de la palabra KOSMOS en px (para alinear su ventana de texto con la palabra) */
  wordBox: Rect;
}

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

type Pt = { c: number; r: number; a: number };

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

/* ————— Estados de la historia ————— */

function make(n: number): PixelState {
  return { c: new Float32Array(n), r: new Float32Array(n), a: new Float32Array(n) };
}

/** Asigna puntos a píxeles barriendo de izquierda a derecha en los dos lados, para que el movimiento se lea ordenado. */
function assign(prev: PixelState, pts: Pt[], n: number, rand: () => number): PixelState {
  const st = make(n);
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => prev.c[a]! - prev.c[b]! || prev.r[a]! - prev.r[b]!);
  const list = pts.slice(0, n);
  while (list.length < n) list.push({ ...pts[Math.floor(rand() * pts.length)]! });
  list.sort((a, b) => a.c - b.c || a.r - b.r);
  for (let j = 0; j < n; j++) {
    const i = order[j]!;
    const p = list[j]!;
    st.c[i] = p.c;
    st.r[i] = p.r;
    st.a[i] = p.a;
  }
  return st;
}

// Letras de píxel (5 × 7) dibujadas a mano: se leen nítidas a cualquier escala entera.
const GLYPHS: Record<string, string[]> = {
  K: ['1...1', '1..1.', '1.1..', '11...', '1.1..', '1..1.', '1...1'],
  O: ['.111.', '1...1', '1...1', '1...1', '1...1', '1...1', '.111.'],
  S: ['.1111', '1....', '1....', '.111.', '....1', '....1', '1111.'],
  M: ['1...1', '11.11', '1.1.1', '1.1.1', '1...1', '1...1', '1...1'],
};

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
  lines.forEach((line, li) => {
    [...line].forEach((ch, gi) => {
      const g = GLYPHS[ch]!;
      const gx = left + gi * (5 * k + gapC(k));
      const gy = top + li * (7 * k + gapR(k));
      const mid = Math.floor(k / 2);
      for (let ry = 0; ry < 7; ry++) {
        for (let rx = 0; rx < 5; rx++) {
          if (!on(g, rx, ry)) continue;
          const bx = gx + rx * k;
          const by = gy + ry * k;
          if (style === 'trazo' || style === 'red') {
            // centro del bloque y líneas hacia los vecinos encendidos (también en diagonal)
            const cx = bx + mid;
            const cy = by + mid;
            if (style === 'red') {
              for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) pts.push({ c: cx + dx, r: cy + dy, a: 1 });
            } else pts.push({ c: cx, r: cy, a: 1 });
            for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]] as const) {
              if (!on(g, rx + dx, ry + dy)) continue;
              if (dx !== 0 && dy !== 0 && (on(g, rx + dx, ry) || on(g, rx, ry + dy))) continue;
              for (let s = 1; s < k; s++) {
                const a = style === 'red' ? 0.45 : 1;
                if (style === 'red' && s < 2) continue;
                pts.push({ c: cx + dx * s, r: cy + dy * s, a });
              }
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
              pts.push({ c: bx + dx, r: by + dy, a: 1 });
            }
          }
        }
      }
    });
  });
  return pts;
}

/** Rectángulo en celdas dentro de una zona (x, y, w, h en fracciones de la zona). */
function rectIn(pts: Pt[], z: Zone, x: number, y: number, w: number, h: number, fill: 'none' | 'check' | 'solid', a = 1) {
  const X0 = z.c0 + Math.round(x * z.fc);
  const Y0 = z.r0 + Math.round(y * z.fr);
  const X1 = z.c0 + Math.round((x + w) * z.fc) - 1;
  const Y1 = z.r0 + Math.round((y + h) * z.fr) - 1;
  for (let r = Y0; r <= Y1; r++) {
    for (let c = X0; c <= X1; c++) {
      const edge = r === Y0 || r === Y1 || c === X0 || c === X1;
      if (edge) pts.push({ c, r, a });
      else if (fill === 'solid') pts.push({ c, r, a: 0.85 * a });
      else if (fill === 'check' && (r + c) % 2 === 0) pts.push({ c, r, a: 0.4 * a });
    }
  }
}

/** La marca en cada lugar: una web, un celular, un posteo, una tarjeta y un ícono, armados con la misma trama. */
function piecesCells(z: Zone): Pt[] {
  const pts: Pt[] = [];
  // web
  rectIn(pts, z, 0, 0.04, 0.66, 0.54, 'none');
  rectIn(pts, z, 0, 0.04, 0.66, 0.07, 'none', 0.6);
  rectIn(pts, z, 0.04, 0.18, 0.28, 0.06, 'solid');
  rectIn(pts, z, 0.04, 0.28, 0.2, 0.035, 'solid', 0.6);
  rectIn(pts, z, 0.04, 0.33, 0.24, 0.035, 'solid', 0.6);
  rectIn(pts, z, 0.04, 0.43, 0.1, 0.06, 'solid');
  rectIn(pts, z, 0.37, 0.16, 0.25, 0.36, 'check');
  // celular
  rectIn(pts, z, 0.73, 0, 0.27, 0.64, 'none');
  rectIn(pts, z, 0.82, 0.03, 0.09, 0.02, 'solid', 0.6);
  rectIn(pts, z, 0.76, 0.08, 0.21, 0.2, 'check');
  rectIn(pts, z, 0.76, 0.32, 0.17, 0.035, 'solid', 0.7);
  rectIn(pts, z, 0.76, 0.37, 0.13, 0.035, 'solid', 0.5);
  rectIn(pts, z, 0.76, 0.5, 0.21, 0.07, 'solid');
  // posteo
  rectIn(pts, z, 0, 0.66, 0.3, 0.34, 'check');
  // tarjeta
  rectIn(pts, z, 0.36, 0.7, 0.3, 0.2, 'none');
  rectIn(pts, z, 0.39, 0.74, 0.04, 0.045, 'solid');
  rectIn(pts, z, 0.39, 0.83, 0.15, 0.025, 'solid', 0.6);
  // ícono
  rectIn(pts, z, 0.77, 0.74, 0.16, 0.18, 'solid', 0.9);
  return pts;
}

/** Cierre: halo de píxeles alrededor de la ventana final, más denso pegado al borde y más suelto hacia afuera. */
function haloCells(z: Zone, cols: number, rows: number, rand: () => number): Pt[] {
  const pts: Pt[] = [];
  const D = 14;
  const x0 = z.c0, y0 = z.r0, x1 = z.c0 + z.fc, y1 = z.r0 + z.fr;
  for (let r = Math.max(0, y0 - D); r < Math.min(rows, y1 + D); r++) {
    for (let c = Math.max(0, x0 - D); c < Math.min(cols, x1 + D); c++) {
      const dx = c < x0 ? x0 - c : c >= x1 ? c - x1 + 1 : 0;
      const dy = r < y0 ? y0 - r : r >= y1 ? r - y1 + 1 : 0;
      const d = Math.max(dx, dy);
      if (d === 0) continue;
      const k = 1 - d / D;
      if (k > 0 && rand() < Math.pow(k, 1.7)) pts.push({ c, r, a: 0.25 + 0.75 * k });
    }
  }
  return pts;
}

type Zone = { c0: number; r0: number; fc: number; fr: number };

export function buildScenes(layout: Layout): Scenes {
  const { vw, vh, cell, small } = layout;
  const cols = Math.ceil(vw / cell);
  const rows = Math.ceil(vh / cell);
  const zone = (f: Rect) => {
    const c0 = Math.ceil(f.x / cell);
    const r0 = Math.ceil(f.y / cell);
    return { c0, r0, fc: Math.max(8, Math.floor((f.x + f.w) / cell) - c0), fr: Math.max(6, Math.floor((f.y + f.h) / cell) - r0) };
  };
  const zChaos = zone(layout.fields[0]);
  const zWord = zone(layout.fields[2]);
  const zSys = zone(layout.fields[3]);
  const zClose = zone(layout.fields[4]);
  const { c0, r0, fc, fr } = zone(layout.fields[1]);
  const rand = rng(20261222);

  // destinos de las escenas 2 a 4 primero: N sale del más grande
  const L = small ? 5 : 6;
  const nodes: { c: number; r: number }[] = [];
  const gc = Math.floor((fc - 2) / L);
  const gr = Math.floor((fr - 2) / L);
  const on: boolean[][] = [];
  for (let y = 0; y <= gr; y++) {
    on.push([]);
    for (let x = 0; x <= gc; x++) {
      const v = rand() < 0.42;
      on[y]!.push(v);
      if (v) nodes.push({ c: c0 + x * L, r: r0 + y * L });
    }
  }
  const nodePts: Pt[] = [];
  for (const nd of nodes) {
    // nodo = bloque de 2 × 2 celdas
    nodePts.push({ c: nd.c, r: nd.r, a: 1 }, { c: nd.c + 1, r: nd.r, a: 1 }, { c: nd.c, r: nd.r + 1, a: 1 }, { c: nd.c + 1, r: nd.r + 1, a: 1 });
  }
  const links: Pt[] = [];
  for (let y = 0; y <= gr; y++) {
    for (let x = 0; x <= gc; x++) {
      if (!on[y]![x]) continue;
      for (let d = 1; d <= 2 && x + d <= gc; d++) {
        if (on[y]![x + d]) {
          for (let c = c0 + x * L + 2; c < c0 + (x + d) * L; c++) links.push({ c, r: r0 + y * L, a: 0.4 });
          break;
        }
      }
      for (let d = 1; d <= 2 && y + d <= gr; d++) {
        if (on[y + d]![x]) {
          for (let r = r0 + y * L + 2; r < r0 + (y + d) * L; r++) links.push({ c: c0 + x * L, r, a: 0.4 });
          break;
        }
      }
    }
  }
  const pts2 = [...nodePts, ...links];
  const word = wordCells(zWord.c0, zWord.r0, zWord.fc, zWord.fr, small, layout.word ?? 'bloque');
  const pts3 = word.length ? word : nodePts;
  const pts4 = piecesCells(zSys);
  const pts5 = haloCells(zClose, cols, rows, rand);
  const n = Math.min(small ? 2200 : 4200, Math.max(pts2.length, pts3.length, pts4.length, pts5.length, small ? 160 : 320));

  const s0 = make(n);
  const cc = Math.floor(cols / 2);
  const cr = Math.floor(rows / 2);
  for (let i = 0; i < n; i++) {
    s0.c[i] = cc;
    s0.r[i] = cr;
    s0.a[i] = i === 0 ? 1 : 0;
  }

  // caos: disperso por toda la pantalla, con algunos racimos sueltos
  const s1 = make(n);
  const Z = zChaos;
  const clusters = Array.from({ length: small ? 4 : 7 }, () => ({
    c: Z.c0 + Z.fc * (0.08 + rand() * 0.84), r: Z.r0 + Z.fr * (0.1 + rand() * 0.8),
    w: Z.fc * (0.1 + rand() * 0.16), h: Z.fr * (0.1 + rand() * 0.18),
  }));
  for (let i = 0; i < n; i++) {
    if (rand() < 0.72) {
      s1.c[i] = Z.c0 + Math.floor(rand() * Z.fc);
      s1.r[i] = Z.r0 + Math.floor(rand() * Z.fr);
    } else {
      const k = clusters[Math.floor(rand() * clusters.length)]!;
      s1.c[i] = Math.round(k.c + (rand() - 0.5) * k.w);
      s1.r[i] = Math.round(k.r + (rand() - 0.5) * k.h);
    }
    s1.a[i] = rand() < 0.22 ? 1 : 0.18 + rand() * 0.5;
  }

  const s2 = assign(s1, pts2, n, rand);
  const s3 = assign(s2, pts3, n, rand);
  const s4 = assign(s3, pts4, n, rand);
  const s5 = assign(s4, pts5.length ? pts5 : pts4, n, rand);
  let wc0 = Infinity, wc1 = -Infinity, wr0 = Infinity, wr1 = -Infinity;
  for (const q of word) { wc0 = Math.min(wc0, q.c); wc1 = Math.max(wc1, q.c); wr0 = Math.min(wr0, q.r); wr1 = Math.max(wr1, q.r); }
  const wordBox = { x: wc0 * cell, y: wr0 * cell, w: (wc1 - wc0 + 1) * cell, h: (wr1 - wr0 + 1) * cell };

  const delay = new Float32Array(n);
  const phase = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    delay[i] = rand();
    phase[i] = rand() * 1000;
  }
  return { n, cols, rows, cell, states: [s0, s1, s2, s3, s4, s5], delay, phase, wordBox };
}

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Dibuja el cuadro: fondo ASCII + píxeles de la historia en la posición `s` (0 origen … 4 sistema; la parte decimal
 * es cuánto se avanzó en la escena). Cada escena se sostiene la primera parte y después se transforma en la siguiente.
 * Devuelve true si hay algo que sigue moviéndose solo (el caos).
 */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  sc: Scenes,
  bd: Backdrop,
  s: number,
  time: number,
  dpr: number,
  reduced: boolean,
): boolean {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(bd.canvas, 0, 0);
  const last = STATE_COUNT - 1;
  const i0 = Math.max(0, Math.min(last, Math.floor(s)));
  const f = clamp(s - i0);
  let t = i0 >= last ? 0 : clamp((f - 0.42) / 0.58);
  if (reduced) t = t < 0.5 ? 0 : 1;
  const A = sc.states[i0]!;
  const B = sc.states[Math.min(last, i0 + 1)]!;
  const first = i0 === 0;
  const span = first ? 0.75 : 0.5;
  const cellPx = sc.cell * dpr;
  const inset = Math.max(1, Math.round(dpr));
  const size = Math.round(cellPx) - inset * 2;
  let moving = false;
  const T = reduced ? 0 : time;

  for (let i = 0; i < sc.n; i++) {
    const d = (first ? i / sc.n : sc.delay[i]!) * span;
    const ti = reduced ? t : ease(clamp((t - d) / (1 - span)));
    let c = A.c[i]! + (B.c[i]! - A.c[i]!) * ti;
    let r = A.r[i]! + (B.r[i]! - A.r[i]!) * ti;
    let a = A.a[i]! + (B.a[i]! - A.a[i]!) * ti;
    const chaos = i0 === 1 ? 1 - ti : i0 === 0 ? ti : 0;
    if (chaos > 0.02 && !reduced) {
      // en el caos los píxeles flotan suave alrededor de su lugar y titilan despacio
      const ph = sc.phase[i]!;
      c += Math.sin(T * 0.0011 + ph * 6.1) * 1.6 * chaos;
      r += Math.cos(T * 0.0009 + ph * 4.7) * 1.6 * chaos;
      a *= 1 - 0.45 * chaos * Math.pow(0.5 + 0.5 * Math.sin(T * 0.002 + ph * 9.3), 6);
      moving = true;
    }
    if (!reduced) {
      // movimiento sutil de cada ilustración mientras se muestra (peso = cuánto está presente ese estado)
      const wA = 1 - ti;
      const wB = ti;
      const idle = (k: number) => {
        if (k === 0) return i === 0 ? 0.72 + 0.28 * Math.sin(T * 0.003) : 1; // el origen respira
        if (k === 2) {
          // pulsos que viajan por la red
          const p = Math.sin(T * 0.0032 - (c + r) * 0.32);
          return 0.7 + 0.6 * Math.pow(Math.max(0, p), 10);
        }
        if (k === 3) return 0.78 + 0.22 * Math.sin(T * 0.0024 - c * 0.22); // brillo que recorre la palabra
        if (k === 4) {
          // una línea de lectura que baja por la web
          const scan = ((T * 0.012) % (sc.rows + 30)) - 15;
          const dist = Math.abs(r - scan);
          return 0.72 + (dist < 3 ? 0.28 * (1 - dist / 3) : 0) + 0.08 * Math.sin(T * 0.004 + c * 0.5);
        }
        if (k === 5) return 0.75 + 0.25 * Math.sin(T * 0.003 - (c + r) * 0.08);
        return 1;
      };
      a *= idle(i0) * wA + idle(Math.min(last, i0 + 1)) * wB;
      moving = true;
    }
    if (a <= 0.02) continue;
    const X = Math.round(c * cellPx) + inset;
    const Y = Math.round(r * cellPx) + inset;
    ctx.fillStyle = `rgba(242,242,240,${Math.min(1, a).toFixed(3)})`;
    ctx.fillRect(X, Y, size, size);
  }
  return moving;
}
