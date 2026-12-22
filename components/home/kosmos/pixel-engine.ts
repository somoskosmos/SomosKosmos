// Motor de píxeles de la home "Del caos a Kosmos".
// Regla de marca: cada píxel es un CUADRADO (fillRect). Nunca arc(), ellipse() ni sprites redondos.
// Escenas declarativas: cada estado es un conjunto de posiciones objetivo (centro, lado, opacidad) para los
// mismos N píxeles. El scroll elige entre qué dos estados interpolar y cuánto.

export interface Rect { x: number; y: number; w: number; h: number }

export interface Layout {
  vw: number;
  vh: number;
  /** zona donde viven los píxeles (la define CSS con .ks-field) */
  field: Rect;
  small: boolean;
}

export interface PixelState {
  x: Float32Array;
  y: Float32Array;
  s: Float32Array;
  a: Float32Array;
}

export interface Scenes {
  n: number;
  states: PixelState[];
  /** pares de índices de píxel unidos por una línea en la constelación */
  edges: Uint16Array;
  /** desfase por píxel para que las transiciones no sean en bloque */
  delay: Float32Array;
  phase: Float32Array;
  speed: Float32Array;
}

export const STATE_COUNT = 5;

function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function makeState(n: number): PixelState {
  return { x: new Float32Array(n), y: new Float32Array(n), s: new Float32Array(n), a: new Float32Array(n) };
}

type Pt = { x: number; y: number; s: number; a?: number };

/** Asigna puntos a píxeles barriendo de izquierda a derecha en ambos lados, para que el movimiento sea ordenado.
 *  Si faltan puntos, los píxeles sobrantes se apilan sobre puntos existentes (quedan tapados). */
function assign(prev: PixelState, pts: Pt[], n: number, rand: () => number): { state: PixelState; owner: Int32Array } {
  const st = makeState(n);
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => prev.x[a]! - prev.x[b]! || prev.y[a]! - prev.y[b]!);
  const list = pts.slice(0, n);
  while (list.length < n) list.push({ ...pts[Math.floor(rand() * pts.length)]! });
  const sorted = list.map((p, k) => ({ p, k })).sort((a, b) => a.p.x - b.p.x || a.p.y - b.p.y);
  const owner = new Int32Array(pts.length).fill(-1);
  for (let j = 0; j < n; j++) {
    const i = order[j]!;
    const { p, k } = sorted[j]!;
    st.x[i] = p.x;
    st.y[i] = p.y;
    st.s[i] = p.s;
    st.a[i] = p.a ?? 1;
    if (k < pts.length && owner[k] === -1) owner[k] = i;
  }
  return { state: st, owner };
}

/** Muestrea una palabra en una grilla: devuelve los centros de las celdas cubiertas por la letra. */
function wordPoints(word: string, field: Rect, fontFamily: string, target: number): { pts: Pt[]; step: number } {
  const w = Math.max(1, Math.floor(field.w));
  const h = Math.max(1, Math.floor(field.h));
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { pts: [], step: 8 };
  ctx.font = `700 100px ${fontFamily}`;
  const m = ctx.measureText(word);
  const size = Math.min((w * 0.96 * 100) / Math.max(1, m.width), h * 0.9);
  ctx.font = `700 ${size}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#000';
  ctx.fillText(word, w / 2, h / 2);
  const data = ctx.getImageData(0, 0, w, h).data;
  let best: Pt[] = [];
  let bestStep = 8;
  for (let step = 3; step <= 40; step += 0.5) {
    const pts: Pt[] = [];
    for (let y = step / 2; y < h; y += step) {
      for (let x = step / 2; x < w; x += step) {
        const idx = (Math.floor(y) * w + Math.floor(x)) * 4 + 3;
        if (data[idx]! > 128) pts.push({ x: field.x + x, y: field.y + y, s: Math.max(2, Math.round(step * 0.78)) });
      }
    }
    best = pts;
    bestStep = step;
    if (pts.length <= target) break;
  }
  return { pts: best, step: bestStep };
}

/** Esquema de una página web dibujado con píxeles: barra, bloque de texto, imagen, botón, tres tarjetas y pie. */
function systemPoints(field: Rect, target: number): Pt[] {
  const blocks: { r: [number, number, number, number]; fill: boolean }[] = [
    { r: [0, 0, 1, 0.07], fill: false },
    { r: [0, 0.14, 0.52, 0.36], fill: false },
    { r: [0.04, 0.2, 0.36, 0.04], fill: true },
    { r: [0.04, 0.28, 0.28, 0.04], fill: true },
    { r: [0.04, 0.39, 0.16, 0.06], fill: true },
    { r: [0.58, 0.14, 0.42, 0.36], fill: true },
    { r: [0, 0.58, 0.3, 0.26], fill: false },
    { r: [0.35, 0.58, 0.3, 0.26], fill: false },
    { r: [0.7, 0.58, 0.3, 0.26], fill: false },
    { r: [0, 0.92, 1, 0.08], fill: false },
  ];
  let result: Pt[] = [];
  for (let step = 4; step <= 40; step += 0.5) {
    const pts: Pt[] = [];
    for (const b of blocks) {
      const x0 = field.x + b.r[0] * field.w;
      const y0 = field.y + b.r[1] * field.h;
      const bw = b.r[2] * field.w;
      const bh = b.r[3] * field.h;
      const cols = Math.max(1, Math.round(bw / step));
      const rows = Math.max(1, Math.round(bh / step));
      const sx = bw / cols;
      const sy = bh / rows;
      const sz = Math.max(2, Math.round(step * (b.fill ? 0.5 : 0.58)));
      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const edge = r === 0 || r === rows || c === 0 || c === cols;
          if (!b.fill && !edge) continue;
          // los bloques llenos van con trama abierta (una de cada dos) para que se lean como imagen o texto
          if (b.fill && !edge && (r + c) % 2 === 1) continue;
          pts.push({ x: x0 + c * sx, y: y0 + r * sy, s: sz, a: b.fill && !edge ? 0.55 : 1 });
        }
      }
    }
    result = pts;
    if (pts.length <= target) break;
  }
  return result;
}

export function buildScenes(layout: Layout, fontFamily: string): Scenes {
  const { vw, vh, field, small } = layout;
  const n = small ? 380 : 720;
  const rand = rng(20261222);
  const unit = small ? 0.8 : 1;

  // 0 · origen: un solo cuadrado en el centro exacto de la pantalla
  const s0 = makeState(n);
  for (let i = 0; i < n; i++) {
    s0.x[i] = vw / 2;
    s0.y[i] = vh / 2;
    s0.s[i] = Math.round(10 * unit);
    s0.a[i] = i === 0 ? 1 : 0;
  }

  // 1 · caos: cuadrados de varios tamaños que flotan y se superponen dentro de la zona
  const s1 = makeState(n);
  const sizes = [3, 4, 4, 5, 5, 6, 6, 8, 10, 14, 18];
  // sin forma redonda: parte uniforme en todo el rectángulo y parte en racimos rectangulares que se superponen
  const clusters = Array.from({ length: small ? 4 : 6 }, () => ({
    x: field.x + field.w * (0.12 + rand() * 0.76),
    y: field.y + field.h * (0.12 + rand() * 0.76),
    w: field.w * (0.12 + rand() * 0.18),
    h: field.h * (0.1 + rand() * 0.18),
  }));
  for (let i = 0; i < n; i++) {
    if (rand() < 0.55) {
      s1.x[i] = field.x + rand() * field.w;
      s1.y[i] = field.y + rand() * field.h;
    } else {
      const c = clusters[Math.floor(rand() * clusters.length)]!;
      s1.x[i] = c.x + (rand() - 0.5) * c.w;
      s1.y[i] = c.y + (rand() - 0.5) * c.h;
    }
    s1.s[i] = Math.max(2, Math.round(sizes[Math.floor(rand() * sizes.length)]! * unit));
    s1.a[i] = 0.35 + rand() * 0.65;
  }

  // 2 · conexiones: nodos en una retícula, cada uno con un racimo de cuadrados chicos alrededor
  const cell = small ? 40 : 56;
  const cols = Math.max(2, Math.floor(field.w / cell));
  const rows = Math.max(2, Math.floor(field.h / cell));
  const offX = field.x + (field.w - (cols - 1) * cell) / 2;
  const offY = field.y + (field.h - (rows - 1) * cell) / 2;
  const grid: number[][] = [];
  const nodes: { x: number; y: number; c: number; r: number }[] = [];
  for (let r = 0; r < rows; r++) {
    grid.push([]);
    for (let c = 0; c < cols; c++) {
      const on = rand() < 0.42;
      grid[r]!.push(on ? nodes.length : -1);
      if (on) nodes.push({ x: offX + c * cell, y: offY + r * cell, c, r });
    }
  }
  const nodeSize = Math.round(6 * unit);
  const sat = Math.round(4 * unit);
  const g = Math.round(6 * unit);
  // racimo cuadrado: primero el bloque de 3 × 3 alrededor del nodo, después las esquinas y lados del de 5 × 5
  const ring: [number, number][] = [
    [-1, -1], [1, 1], [1, -1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0],
    [-2, -2], [2, 2], [2, -2], [-2, 2], [0, -2], [0, 2], [-2, 0], [2, 0],
  ];
  const pts2: Pt[] = nodes.map((nd) => ({ x: nd.x, y: nd.y, s: nodeSize }));
  let k = 0;
  while (pts2.length < n && nodes.length > 0) {
    const nd = nodes[k % nodes.length]!;
    const o = ring[Math.floor(k / nodes.length) % ring.length]!;
    pts2.push({ x: nd.x + o[0] * g, y: nd.y + o[1] * g, s: sat });
    k++;
  }
  const a2 = assign(s1, pts2, n, rand);
  const edgeList: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = grid[r]![c]!;
      if (id < 0) continue;
      for (let dc = 1; dc <= 2 && c + dc < cols; dc++) {
        const j = grid[r]![c + dc]!;
        if (j >= 0) { edgeList.push(id, j); break; }
      }
      for (let dr = 1; dr <= 2 && r + dr < rows; dr++) {
        const j = grid[r + dr]![c]!;
        if (j >= 0) { edgeList.push(id, j); break; }
      }
    }
  }
  const edges = new Uint16Array(edgeList.length);
  for (let i = 0; i < edgeList.length; i++) edges[i] = Math.max(0, a2.owner[edgeList[i]!]!);

  // 3 · identidad: la palabra KOSMOS armada con los mismos cuadrados
  const word = wordPoints('KOSMOS', field, fontFamily, Math.round(n * 0.92));
  const a3 = assign(a2.state, word.pts.length ? word.pts : pts2, n, rand);

  // 4 · expansión: un sistema más grande, el esquema de una web
  const big: Rect = small
    ? field
    : { x: field.x - field.w * 0.04, y: field.y - field.h * 0.04, w: field.w * 1.08, h: field.h * 1.08 };
  const a4 = assign(a3.state, systemPoints(big, n), n, rand);

  const delay = new Float32Array(n);
  const phase = new Float32Array(n);
  const speed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    delay[i] = rand();
    phase[i] = rand() * Math.PI * 2;
    speed[i] = 0.4 + rand() * 0.9;
  }

  return { n, states: [s0, s1, a2.state, a3.state, a4.state], edges, delay, phase, speed };
}

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Dibuja el cuadro para una posición de historia `s` (0 = origen … 4 = expansión; la parte decimal es cuánto
 * se avanzó dentro de la escena). Cada escena se sostiene la primera parte y se transforma en la siguiente después.
 */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  sc: Scenes,
  s: number,
  time: number,
  dpr: number,
  ink: string,
  reduced: boolean,
): boolean {
  const cv = ctx.canvas;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  const last = STATE_COUNT - 1;
  const i0 = Math.max(0, Math.min(last, Math.floor(s)));
  const f = clamp(s - i0);
  let t = i0 >= last ? 0 : clamp((f - 0.42) / 0.58);
  if (reduced) t = t < 0.5 ? 0 : 1;
  const A = sc.states[i0]!;
  const B = sc.states[Math.min(last, i0 + 1)]!;
  const first = i0 === 0;
  const span = first ? 0.75 : 0.3;
  const chaosFrom = i0 === 1 ? 1 : 0;
  const chaosTo = i0 === 0 ? 1 : 0;
  let moving = false;

  ctx.fillStyle = ink;
  const px = sc.states[0]!.x; // reutilizado solo para el tamaño
  const cx = new Float32Array(px.length);
  const cy = new Float32Array(px.length);
  for (let i = 0; i < sc.n; i++) {
    const d = (first ? i / sc.n : sc.delay[i]!) * span;
    const ti = reduced ? t : ease(clamp((t - d) / (1 - span)));
    let x = A.x[i]! + (B.x[i]! - A.x[i]!) * ti;
    let y = A.y[i]! + (B.y[i]! - A.y[i]!) * ti;
    const size = A.s[i]! + (B.s[i]! - A.s[i]!) * ti;
    const alpha = A.a[i]! + (B.a[i]! - A.a[i]!) * ti;
    const chaos = chaosFrom * (1 - ti) + chaosTo * ti;
    if (chaos > 0.001 && !reduced) {
      const amp = 9 * chaos;
      x += Math.sin(time * 0.0007 * sc.speed[i]! + sc.phase[i]!) * amp;
      y += Math.cos(time * 0.0006 * sc.speed[i]! + sc.phase[i]! * 1.3) * amp;
      moving = true;
    }
    cx[i] = x;
    cy[i] = y;
    if (alpha <= 0.01 || size <= 0) continue;
    const S = Math.max(1, Math.round(size * dpr));
    const X = Math.round(x * dpr - S / 2);
    const Y = Math.round(y * dpr - S / 2);
    ctx.globalAlpha = alpha;
    ctx.fillRect(X, Y, S, S);
  }

  // líneas finas y rectas de la constelación (solo mientras la escena 2 está presente)
  const w2 = i0 === 2 ? 1 - t : i0 === 1 ? t : 0;
  if (w2 > 0.01 && sc.edges.length) {
    ctx.globalAlpha = 0.28 * w2;
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1, Math.round(dpr));
    ctx.beginPath();
    const off = ctx.lineWidth % 2 ? 0.5 : 0;
    for (let e = 0; e < sc.edges.length; e += 2) {
      const a = sc.edges[e]!;
      const b = sc.edges[e + 1]!;
      ctx.moveTo(Math.round(cx[a]! * dpr) + off, Math.round(cy[a]! * dpr) + off);
      ctx.lineTo(Math.round(cx[b]! * dpr) + off, Math.round(cy[b]! * dpr) + off);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return moving;
}
