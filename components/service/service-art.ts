// Ilustraciones de los servicios, sobre la misma grilla de la portada de la home: celdas de --cell (6 px, 5 en celular)
// con píxeles cuadrados del mismo ancho. Cada dibujo se arma en celdas según el tamaño de su zona, así el píxel nunca
// se agranda: si hay más lugar, hay más dibujo. Las piezas salen al corte, como en las escenas de la home.
import type { ServiceSlug } from '@/content/services';
import { CURSOR } from '@/components/home/kosmos/pixel-engine';
import { inkColorAt, inkSample } from '@/components/home/kosmos/ink';
import { rects } from '@/components/home/kosmos/logo';

/** Los cuatro servicios y la página de Careers. */
export type ArtSlug = ServiceSlug | 'careers';

/** Lo que ocupa un píxel dentro de su celda (igual que en drawFrame, la historia de la home). */
const DOT = 0.68;
const STEP = 50; // ms entre cuadros: el movimiento va a saltos de celda

type Fill = 'none' | 'check' | 'solid';
const { round, floor, min, max, sin, PI } = Math;
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Avance 0–1 de un tramo [a, b] dentro de un ciclo. */
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const hash = (x: number, y: number) => { const h = sin(x * 12.9898 + y * 78.233) * 43758.5453; return h - floor(h); };

/** Hoja de celdas: lo que se dibuja después tapa lo anterior. */
class Sheet {
  a: Float32Array;
  constructor(public w: number, public h: number, public small: boolean) { this.a = new Float32Array(w * h); }
  set(x: number, y: number, a: number) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = a; }
  /** Rectángulo opaco con borde; `pad` deja aire alrededor para despegarlo de lo que tiene atrás. */
  box(x: number, y: number, w: number, h: number, fill: Fill = 'none', a = 1, edge = this.small ? 1 : 2, pad = 0) {
    x = round(x); y = round(y); w = round(w); h = round(h);
    for (let r = max(0, y - pad); r < min(this.h, y + h + pad); r++) for (let c = max(0, x - pad); c < min(this.w, x + w + pad); c++) {
      const i = c - x, j = r - y;
      const out = i < 0 || j < 0 || i >= w || j >= h;
      const border = !out && (i < edge || j < edge || w - 1 - i < edge || h - 1 - j < edge);
      this.set(c, r, out ? 0 : border ? a : fill === 'solid' ? a * 0.85 : fill === 'check' && (r + c) % 2 === 0 ? a * 0.4 : 0);
    }
  }
  bar(x: number, y: number, w: number, h: number, a = 1) {
    for (let r = round(y); r < round(y) + max(1, round(h)); r++) for (let c = round(x); c < round(x) + round(w); c++) this.set(c, r, a);
  }
  /** Paisaje con sol: la imagen de un posteo o de una web. */
  photo(x: number, y: number, w: number, h: number, seed: number, a = 1) {
    x = round(x); y = round(y); w = round(w); h = round(h);
    const s = max(3, round(min(w, h) * 0.18));
    this.bar(x + w * (seed % 2 ? 0.66 : 0.14), y + h * 0.16, s, s, a);
    for (let c = 0; c < w; c++) {
      const u = c / w;
      const top = h * (0.62 - 0.26 * Math.max(0, 1 - Math.abs(u - 0.32 - (seed % 3) * 0.12) * 3.4) - 0.36 * Math.max(0, 1 - Math.abs(u - 0.72 + (seed % 2) * 0.1) * 2.6)) + h * 0.12;
      for (let r = round(top); r < h; r++) {
        const edge = r - round(top) < 2;
        if (edge || (x + c + y + r) % 2 === 0) this.set(x + c, y + r, edge ? a * 0.9 : a * 0.4);
      }
    }
  }
  /** Dibujo a mano en módulos de k celdas. */
  map(rows: string[], x: number, y: number, k: number, a = 1) {
    rows.forEach((row, r) => [...row].forEach((v, c) => { if (v !== '.') this.bar(round(x) + c * k, round(y) + r * k, k, k, a); }));
  }
  /** El cursor de la home, con contorno negro para recortarse de lo que tiene atrás. */
  cursor(x: number, y: number, k: number) {
    x = round(x); y = round(y);
    const has = (c: number, r: number) => (CURSOR[r]?.[c] ?? '.') !== '.';
    for (let r = -1; r <= CURSOR.length; r++) for (let c = -1; c <= 12; c++) {
      if (!has(c, r) && (has(c - 1, r) || has(c + 1, r) || has(c, r - 1) || has(c, r + 1))) this.bar(x + c * k, y + r * k, k, k, 0);
    }
    CURSOR.forEach((row, r) => [...row].forEach((v, c) => {
      if (v === '.') return;
      for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) this.set(x + c * k + i, y + r * k + j, v === 'X' ? 1 : (c * k + i + r * k + j) % 2 ? 0 : 0.35);
    }));
  }
  /** Clic: anillos cuadrados que salen de la punta. */
  click(x: number, y: number, p: number) {
    if (p <= 0 || p >= 1) return;
    const R = round(2 + p * (this.small ? 8 : 14));
    for (let j = -R; j <= R; j += 2) for (const [c, r] of [[j, -R], [j, R], [-R, j], [R, j]] as const) this.set(round(x) + c, round(y) + r, (1 - p) * 0.8);
  }
}

type Scene = (g: Sheet, t: number) => void;

/** Una web que se escribe y se recorre: ventana al corte, título, botón, imagen y tarjetas. */
const web: Scene = (g, t) => {
  const { w: W, h: H, small } = g;
  const T = (t / 9000) % 1;
  const m = small ? 3 : 6;
  const x0 = round(W * 0.05), y0 = round(H * (small ? 0.1 : 0.13));
  const w = W - x0 + 4, h = H - y0 + 4;
  g.box(x0, y0, w, h);
  const bar = small ? 6 : 10;
  g.bar(x0, y0 + bar, w, 1, 0.6);
  for (let i = 0; i < 3; i++) g.bar(x0 + m + i * (small ? 3 : 5), y0 + (small ? 3 : 4), small ? 1 : 3, small ? 1 : 3, 0.9);
  g.bar(x0 + w * 0.3, y0 + (small ? 3 : 5), w * 0.4, small ? 1 : 2, 0.35);
  const ix = x0 + m + 2, iy = y0 + bar + m + 2, iw = W - ix;
  const body = H - iy;
  const colW = iw * 0.46;
  // título que se escribe, con su cursor de texto
  const typed = seg(T, 0, 0.18);
  const lh = max(2, round(body * 0.05));
  const l1 = colW, l2 = colW * 0.7;
  const n = typed * (l1 + l2);
  g.bar(ix, iy, min(n, l1), lh);
  if (n > l1) g.bar(ix, iy + lh * 1.7, n - l1, lh);
  if (floor(t / 400) % 2 === 0 && typed < 1) g.bar(ix + (n > l1 ? n - l1 : n) + 2, iy + (n > l1 ? lh * 1.7 : 0) - 1, 1, lh + 2);
  g.bar(ix, iy + lh * 4.2, colW * 0.95, small ? 1 : 2, 0.5);
  g.bar(ix, iy + lh * 5.1, colW * 0.8, small ? 1 : 2, 0.5);
  const bx = ix, by = round(iy + lh * 6.6), bw = round(colW * 0.52), bh = max(5, round(body * 0.095));
  const press = seg(T, 0.42, 0.5);
  g.box(bx, by, bw, bh, press > 0 && press < 1 ? 'solid' : 'check');
  g.bar(bx + bw * 0.2, by + bh / 2 - (small ? 0 : 1), bw * 0.6, small ? 1 : 2, press > 0 && press < 1 ? 0.2 : 1);
  // imagen que sale al corte
  const px = round(ix + iw * 0.54), ph = round(by + bh - iy);
  g.box(px, iy, W - px + 4, ph);
  g.photo(px + (small ? 2 : 4), iy + (small ? 2 : 4), W - px, ph - (small ? 3 : 6), 1);
  // tarjetas de abajo, también al corte
  const cy = round(by + bh + m + 2), cw = round((iw - m) / 2.35);
  for (let i = 0; i < 3; i++) {
    const cx = ix + i * (cw + m), on = seg(T, 0.2 + i * 0.05, 0.3 + i * 0.05);
    const th = round((H - cy) * 0.62);
    g.box(cx, cy, cw, H - cy + 6, 'none', 0.35 + 0.55 * on);
    g.box(cx + (small ? 2 : 4), cy + (small ? 2 : 4), cw - (small ? 4 : 8), th * on, 'check', 0.8, 1);
    g.bar(cx + (small ? 2 : 4), cy + th + (small ? 4 : 8), (cw - 8) * 0.8 * on, small ? 1 : 3, 0.8);
    g.bar(cx + (small ? 2 : 4), cy + th + (small ? 6 : 14), (cw - 8) * 0.55 * on, small ? 1 : 2, 0.45);
  }
  // cursor: del costado al botón, clic, y a la imagen
  const k = max(1, floor(min(W / 50, H / 60)));
  const A = [W * 0.6, H * 0.62], B = [bx + bw * 0.72, by + bh * 0.55], C = [W * 0.7, iy + ph * 0.5];
  const p1 = ease(seg(T, 0.28, 0.42)), p2 = ease(seg(T, 0.55, 0.7)), p3 = ease(seg(T, 0.88, 1));
  const at = (i: 0 | 1) => A[i]! + (B[i]! - A[i]!) * p1 + (C[i]! - B[i]!) * p2 + (A[i]! - C[i]!) * p3;
  g.click(B[0]!, B[1]!, seg(T, 0.42, 0.55));
  g.cursor(at(0), at(1), k);
};

/** La marca como sistema: la k del logo tomada como un objeto que se escala, y abajo su paleta y su tipografía. */
const brand: Scene = (g, t) => {
  const { w: W, h: H, small } = g;
  const T = (t / 7000) % 1;
  const top = round(H * (small ? 0.12 : 0.14));
  const m = max(3, floor(min((W * 0.88) / 10, (H * 0.58) / 9)));
  const grow = round((ease(seg(T, 0.15, 0.4)) - ease(seg(T, 0.65, 0.9))) * m);
  const fx = round(W * 0.06), fw = m * 10 + grow, fh = m * 8 + round(grow * 0.8);
  // retícula de construcción, al corte
  for (let c = fx % m; c < W; c += m) for (let r = 0; r < H * 0.7; r += 3) g.set(c, r, 0.16);
  for (let r = top % m; r < top + fh + m; r += m) for (let c = 0; c < W; c += 3) g.set(c, r, 0.16);
  // la k y el píxel final
  const kx = fx + m, ky = top + round(m * 0.6) + round(grow * 0.4), scan = ((t * 0.03) % (W + H)) - 10;
  const mod = (x: number, y: number, s: number) => {
    for (let r = 0; r < s - 1; r++) for (let c = 0; c < s - 1; c++) g.set(x + c, y + r, Math.abs(x + c + y + r - top - scan) < 5 ? 1 : 0.78);
  };
  for (const [x, y] of rects) if (x < 5) mod(kx + x * m, ky + y * m, m);
  mod(kx + 6 * m, ky + 5 * m, m * 2);
  // marco de selección, como en la primera pantalla
  for (let c = 0; c <= fw; c++) { g.set(fx + c, top, 0.5); g.set(fx + c, top + fh, 0.5); }
  for (let r = 0; r <= fh; r++) { g.set(fx, top + r, 0.5); g.set(fx + fw, top + r, 0.5); }
  const nd = small ? 3 : 5, hn = nd >> 1;
  for (const [x, y] of [[fx, top], [fx + fw, top], [fx, top + fh], [fx + fw, top + fh]] as const) { g.box(x - hn, y - hn, nd, nd, 'solid', 1, 1, 1); }
  // paleta y tipografía, a todo el ancho y al corte
  const py = top + m * 9 + (small ? 4 : 8), ph = H - py;
  const n = 5, gap = small ? 2 : 4, sw = round((W - fx) / 4.4);
  const sh = round(ph * 0.46), sel = floor(T * n);
  const dens = [1, 0.7, 0.45, 0.28, 0.16];
  for (let i = 0; i < n; i++) {
    const lift = i === sel ? (small ? 1 : 3) : 0;
    g.bar(fx + i * (sw + gap), py - lift, sw, sh, dens[i]);
  }
  const ty = py + sh + (small ? 4 : 9), rest = H - ty;
  g.bar(fx, ty, W * (0.45 + 0.1 * sin(T * PI * 2)), max(2, rest * 0.26), 1);
  g.bar(fx, ty + rest * 0.42, W * 0.7, max(1, rest * 0.12), 0.6);
  g.bar(fx, ty + rest * 0.68, W, max(1, rest * 0.06), 0.4);
  g.cursor(fx + fw + 1, top + fh + 1, max(1, floor(min(W / 60, H / 60))));
};

/** Un feed que no para: columnas de piezas en todos los formatos, a distintos ritmos y al corte. */
const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
const PLAY = ['X....', 'XXX..', 'XXXXX', 'XXX..', 'X....'];
const content: Scene = (g, t) => {
  const { w: W, h: H, small } = g;
  const gap = small ? 3 : 6, n = 3, x0 = round(W * 0.04);
  const cw = round((W - x0 + W * 0.1 - gap * 2) / n);
  const kinds = [['photo', 1.25], ['text', 0.72], ['video', 1.75], ['photo', 1], ['like', 0.9], ['text', 0.6]] as const;
  for (let i = 0; i < n; i++) {
    const list = kinds.map((_, j) => kinds[(j + i * 2) % kinds.length]!);
    const hs = list.map(([, r]) => round(cw * r));
    const total = hs.reduce((a, b) => a + b + gap, 0);
    const off = floor((t * 0.006 * [1, 0.7, 1.2][i]!) % total);
    let y = (i % 2 ? off : -off) - (i % 2 ? total : 0) + round(H * 0.05 * i);
    const x = x0 + i * (cw + gap);
    for (let j = 0; y < H; j++) {
      const [kind] = list[j % list.length]!, h = hs[j % list.length]!;
      if (y + h > 0) {
        const p = small ? 2 : 5, iw = cw - p * 2;
        g.box(x, y, cw, h, 'none', kind === 'text' ? 0.6 : 0.95);
        if (kind === 'photo') {
          const f = round(h * 0.16);
          g.photo(x + (small ? 1 : 2), y + (small ? 1 : 2), cw - (small ? 2 : 4), h - f - 2, i + j);
          g.bar(x + p, y + h - f + 1, iw * 0.55, small ? 1 : 2, 0.8);
          g.bar(x + p, y + h - f + (small ? 3 : 6), iw * 0.35, small ? 1 : 2, 0.4);
        } else if (kind === 'text') {
          g.bar(x + p, y + p, small ? 3 : 6, small ? 3 : 6, 0.95);
          g.bar(x + p + (small ? 5 : 10), y + p + (small ? 1 : 2), iw * 0.4, small ? 1 : 2, 0.6);
          for (let l = 0; p + (small ? 6 : 13) + l * (small ? 3 : 6) < h - p; l++) g.bar(x + p, y + p + (small ? 6 : 13) + l * (small ? 3 : 6), iw * [1, 0.85, 0.95, 0.5][l % 4]!, small ? 1 : 3, 0.75);
        } else if (kind === 'video') {
          const k = max(1, floor(cw / 13));
          for (let r = 3; r < h - 3; r++) for (let c = 3; c < cw - 3; c++) if ((r + c) % 3 === 0) g.set(x + c, y + r, 0.22);
          g.box(x + cw / 2 - k * 4.5, y + h * 0.44 - k * 4.5, k * 9, k * 9, 'none', 0.9, small ? 1 : 2);
          g.map(PLAY, x + cw / 2 - k * 2, y + h * 0.44 - k * 2.5, k);
          g.bar(x + p, y + h - p - 1, iw, 1, 0.35);
          g.bar(x + p, y + h - p - 2, iw * ((t / 5000) % 1), small ? 2 : 3, 1);
        } else {
          const beat = floor(t / 500) % 3 === 0 ? 1 : 0, k = max(1, floor(cw / 11));
          g.map(HEART, x + (cw - 7 * k) / 2, y + (h - 6 * k) / 2 - beat, k, beat ? 1 : 0.85);
        }
      }
      y += h + gap;
    }
  }
};

/** Un chat que contesta solo y reparte cada dato a su lugar: agenda, planilla y ventas. */
const flow: Scene = (g, t) => {
  const { w: W, h: H, small } = g;
  const e = small ? 1 : 2, p = small ? 2 : 5;
  const x0 = round(W * 0.05), y0 = round(H * (small ? 0.12 : 0.14));
  const cw = round(W * 0.43), rx = round(W * 0.64), rw = W - rx + 6;
  // tres destinos, al corte
  const gap = small ? 4 : 9, bh = round((H - y0 - gap * 2) / 2.75);
  const ys = [y0 - round(bh * 0.12), y0 + bh + gap - round(bh * 0.12), y0 + (bh + gap) * 2 - round(bh * 0.12)];
  const C = 4200, turn = floor(t / C), tp = (t % C) / C, hot = turn % 3;
  const trunk = round(W * 0.56), my = round(y0 + (H - y0) * 0.42);
  // cables: tres hilos en paralelo, como los puentes de la home
  const mids = ys.map((y) => round(min(H - 4, y + bh / 2)));
  const wire = (pts: [number, number][], a: number, dot: number | null) => {
    let len = 0;
    const cells: [number, number][] = [];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1]!, [bx, by] = pts[i]!, k = max(Math.abs(bx - ax), Math.abs(by - ay));
      for (let j = 0; j < k; j++) cells.push([round(ax + ((bx - ax) * j) / k), round(ay + ((by - ay) * j) / k)]);
      len += k;
    }
    cells.forEach(([c, r], i) => { if (a > 0.5 || i % 2 === 0) g.set(c, r, a); });
    if (dot !== null) { const q = cells[min(len - 1, floor(dot * len))]; if (q) g.box(q[0] - e, q[1] - e, e * 2 + 1, e * 2 + 1, 'solid', 1, 1, 1); }
  };
  const go = ease(seg(tp, 0.45, 0.75));
  mids.forEach((y, i) => { if (i !== hot) wire([[x0 + cw, my], [trunk, my], [trunk, y], [rx, y]], 0.4, null); });
  wire([[x0 + cw, my], [trunk, my], [trunk, mids[hot]!], [rx, mids[hot]!]], 0.9, tp > 0.45 && tp < 0.76 ? go : null);
  const done = seg(tp, 0.75, 0.85);
  ys.forEach((y, i) => {
    const on = i === hot ? done : 0;
    g.box(rx, y, rw, bh, 'none', 0.55 + 0.45 * on, e, 1);
    const ix = rx + e + p, iy = y + e + p, ih = bh - (e + p) * 2, iw = W - ix;
    if (i === 0) {
      // agenda: cada vuelta suma un turno
      g.bar(rx, y + e, rw, max(2, ih * 0.14), 0.7);
      const s = max(2, round(ih / 7)), sp = s + max(1, round(s * 0.6)), cols = max(3, floor(iw / sp) + 1);
      const booked = floor(turn / 3) + (hot === 0 && done > 0 ? 1 : 0);
      for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) {
        const k = r * cols + c, full = (k * 7) % (cols * 4) < 3 + (booked % (cols * 2));
        g.bar(ix + c * sp, iy + ih * 0.24 + r * sp, s, s, full ? 1 : 0.28);
      }
    } else if (i === 1) {
      // planilla: se completa la fila que llega
      const rows = 5, rh = ih / rows;
      for (let r = 0; r < rows; r++) {
        const last = r === rows - 1, f = last ? (hot === 1 ? done : hot === 2 ? 1 : 0) : 1;
        g.bar(ix, iy + r * rh, max(2, rh * 0.45), rh * 0.45, last ? f : 0.95);
        g.bar(ix + rh * 0.9, iy + r * rh, iw * [0.5, 0.36, 0.46, 0.3, 0.42][r]! * f, rh * 0.45, 0.7);
        for (let c = ix; c < W; c += 2) g.set(c, round(iy + r * rh + rh * 0.72), 0.3);
      }
    } else {
      // ventas: barras que suben, al corte
      const n = 5, bw = max(2, floor(iw / n) - (small ? 1 : 3)), base = min(H, y + bh - e - 1);
      for (let b = 0; b < n; b++) {
        const hh = (base - iy) * (0.3 + 0.14 * b + (b === n - 1 ? 0.12 * (hot === 2 ? done : 0) : 0));
        g.box(ix + b * (bw + (small ? 1 : 3)), base - hh, bw, hh + 8, 'check', 0.95, 1);
      }
    }
  });
  // chat al corte: entra una consulta, se escribe la respuesta y sale
  g.box(x0, y0, cw, H - y0 + 6, 'none', 1, e, 1);
  const hd = small ? 7 : 16;
  g.box(x0 + p + e, y0 + e + (small ? 1 : 4), small ? 4 : 8, small ? 4 : 8, 'solid', 1, 1);
  g.bar(x0 + p + e + (small ? 6 : 12), y0 + e + (small ? 2 : 5), cw * 0.35, small ? 1 : 2, 0.9);
  g.bar(x0 + p + e + (small ? 6 : 12), y0 + e + (small ? 4 : 9), cw * 0.2, small ? 1 : 2, 0.4);
  g.bar(x0, y0 + hd + e, cw, 1, 0.6);
  const area = H - (y0 + hd + e + 1), mh = max(small ? 7 : 14, round(area / 5.4)), sp = small ? 2 : 6, pitch = mh + sp;
  const inner = cw - (p + e) * 2, bw = round(inner * 0.78), base = H - p - mh;
  const slide = ease(seg(tp, 0, 0.1)) + ease(seg(tp, 0.3, 0.4));
  for (let k = -1; k < 7; k++) {
    // k = 0 es el último mensaje; pares y nones se alternan entre consulta y respuesta
    const id = turn * 2 + 1 - k, mine = ((id % 2) + 2) % 2 === 1;
    const y = round(base - (k + slide - 2) * pitch);
    if (y < y0 + hd + e + 3 || y > H) continue;
    const x = mine ? x0 + cw - e - p - bw : x0 + e + p;
    if (mine) { g.bar(x, y, bw, mh, 0.9); g.bar(x + p, y + mh * 0.3, bw * 0.65, small ? 1 : 2, 0.05); g.bar(x + p, y + mh * 0.6, bw * 0.45, small ? 1 : 2, 0.05); }
    else { g.box(x, y, bw, mh, 'none', 0.7, 1); g.bar(x + p, y + mh * 0.3, bw * 0.6, small ? 1 : 2, 0.8); g.bar(x + p, y + mh * 0.6, bw * 0.38, small ? 1 : 2, 0.5); }
  }
};

/** Un equipo con un lugar vacío: el cursor lo elige y la persona que faltaba aparece. Los retratos salen al corte. */
const FACES = [
  ['...XXXXXX...', '..XXXXXXXX..', '..XXoooooX..', '..XooooooX..', '..oXooooXo..', '..oooooooo..', '...ooXXoo...', '....oooo....', '...XXooXX...', '.XXXXXXXXXX.', 'XXXXXXXXXXXX', 'XXXXXXXXXXXX'],
  ['....XXXX....', '..XXXXXXXX..', '.XXXooooXXX.', '.XXooooooXX.', '.XXXooooXXX.', '.XXooooooXX.', '.XXooXXooXX.', '.XXXooooXXX.', '.XX.oooo.XX.', '..oooooooo..', '.oooooooooo.', 'oooooooooooo'],
  ['.....XX.....', '....XXXX....', '...XXXXXX...', '..XooooooX..', '..oXooooXo..', '..oooooooo..', '...ooXXoo...', '....oooo....', '..XXXooXXX..', '.XX.XXXX.XX.', 'XX.XXXXXX.XX', 'X.XXXXXXXX.X'],
  ['..XX.XX.XX..', '.XXXXXXXXXX.', '.XXooooooXX.', '..XooooooX..', '.XXXXooXXXX.', '..XXXooXXX..', '...oooooo...', '....oXXo....', '...oooooo...', '.oooXXXXooo.', 'ooooXXXXoooo', 'ooooXXXXoooo'],
];
const team: Scene = (g, t) => {
  const { w: W, h: H, small } = g;
  const T = (t / 6500) % 1;
  const gap = small ? 3 : 6, k = max(2, floor((W * 0.36) / 14)), s = k * 14;
  const x0 = round(W * 0.05), y0 = round(H * (small ? 0.14 : 0.13)), pitch = s + gap;
  const seat = { c: 1, r: H > pitch * 2 ? 1 : 0 };
  const sx = x0 + seat.c * pitch, sy = y0 + seat.r * pitch;
  const on = seg(T, 0.36, 0.52) * (1 - seg(T, 0.92, 1));
  const face = (n: number, x: number, y: number, show: number, blink: boolean) => FACES[n]!.forEach((row, r) => [...row].forEach((v, c) => {
    if (v === '.' || (show < 1 && hash(c + n, r) > show)) return;
    const eye = r === 4 && v === 'X' && (c === 3 || c === 8);
    for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) {
      const px = x + k + c * k + i, py = y + k * 2 + r * k + j;
      g.set(px, py, v === 'X' && !(eye && blink) ? 0.95 : (px + py) % 2 === 0 ? 0.42 : 0);
    }
  }));
  for (let r = 0; y0 + r * pitch < H; r++) for (let c = 0; x0 + c * pitch < W; c++) {
    if (c === seat.c && r === seat.r) continue;
    const x = x0 + c * pitch, y = y0 + r * pitch;
    g.box(x, y, s, s, 'none', 0.5, 1);
    face((c + r * 3) % 4, x, y, 1, floor(t / 160 + c * 7 + r * 11) % 26 === 0);
  }
  // el lugar libre: borde punteado que corre y un "+", hasta que alguien lo ocupa
  const run = floor(t / 120), edge = small ? 1 : 2, dash = small ? 3 : 5;
  for (let i = 0; i < s; i++) if (on > 0.5 || floor((i + run) / dash) % 2 === 0) for (let e = 0; e < edge; e++) {
    g.set(sx + i, sy + e, 1); g.set(sx + s - 1 - i, sy + s - 1 - e, 1); g.set(sx + e, sy + s - 1 - i, 1); g.set(sx + s - 1 - e, sy + i, 1);
  }
  if (on > 0) face(2, sx, sy, on, false);
  else {
    const m = sx + (s >> 1), n = sy + (s >> 1), a = max(3, k * 2), b = max(1, k >> 1);
    g.bar(m - a, n - b, a * 2, b * 2, 1); g.bar(m - b, n - a, b * 2, a * 2, 1);
  }
  const p1 = ease(seg(T, 0.08, 0.3)), p2 = ease(seg(T, 0.6, 0.85));
  const A = [W * 0.88, H * 0.86], B = [sx + s * 0.62, sy + s * 0.62], C = [sx + s + 1, sy + s + 1];
  const at = (i: 0 | 1) => A[i]! + (B[i]! - A[i]!) * p1 + (C[i]! - B[i]!) * ease(seg(T, 0.36, 0.46)) + (A[i]! - C[i]!) * p2;
  g.click(B[0]!, B[1]!, seg(T, 0.3, 0.42));
  g.cursor(at(0), at(1), max(1, floor(min(W / 50, H / 60))));
};

const SCENES: Record<ArtSlug, Scene> = { websites: web, branding: brand, 'content-motion': content, 'systems-automation': flow, careers: team };
/** Momento de cada dibujo que se ve quieto con movimiento reducido. */
const STILL: Record<ArtSlug, number> = { websites: 4600, branding: 3500, 'content-motion': 9000, 'systems-automation': 3700, careers: 1000 };

export function initServiceArt(canvas: HTMLCanvasElement, slug: ArtSlug): () => void {
  const zone = canvas.parentElement;
  const hero = canvas.closest<HTMLElement>('.sv-hero');
  const ctx = canvas.getContext('2d');
  if (!zone || !hero || !ctx) return () => {};
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const touch = window.matchMedia('(hover: none)').matches;
  let sheet: Sheet | null = null;
  let cell = 6, dpr = 1, ox = 0, oy = 0, raf = 0, visible = false, last = -STEP;
  const t0 = performance.now();

  const draw = (now: number) => {
    if (!sheet) return;
    const g = sheet, still = mq.matches;
    g.a.fill(0);
    SCENES[slug](g, still ? STILL[slug] : now - t0 + 1200);
    const show = still ? 1 : clamp((now - t0) / 900); // al entrar, los píxeles se encienden de a poco
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const s = cell * dpr, sq = round(s * DOT), inset = (s - sq) / 2;
    const ink = still || touch ? [] : inkSample(now);
    const rc = ink.length ? canvas.getBoundingClientRect() : null;
    ctx.fillStyle = '#f2f2f0';
    for (let i = 0; i < g.a.length; i++) {
      const a = g.a[i]!;
      if (a < 0.02) continue;
      const c = i % g.w, r = floor(i / g.w);
      if (show < 1 && hash(c, r) > show) continue;
      const col = rc ? inkColorAt(rc.left + ox + (c + 0.5) * cell, rc.top + oy + (r + 0.5) * cell, now, ink) : null;
      ctx.globalAlpha = a;
      if (col) ctx.fillStyle = col;
      ctx.fillRect(round((ox + c * cell) * dpr + inset), round((oy + r * cell) * dpr + inset), sq, sq);
      if (col) ctx.fillStyle = '#f2f2f0';
    }
    ctx.globalAlpha = 1;
  };
  const build = () => {
    const z = zone.getBoundingClientRect(), h = hero.getBoundingClientRect();
    if (!z.width || !z.height) return;
    cell = parseFloat(getComputedStyle(hero).getPropertyValue('--cell')) || 6;
    dpr = min(2, window.devicePixelRatio || 1);
    canvas.width = round(z.width * dpr);
    canvas.height = round(z.height * dpr);
    // las celdas caen justo sobre las de la trama de caracteres del fondo
    ox = -((z.left - h.left) % cell);
    oy = -((z.top - h.top) % cell);
    sheet = new Sheet(Math.ceil((z.width - ox) / cell), Math.ceil((z.height - oy) / cell), window.innerWidth < 768);
    draw(performance.now());
  };
  const frame = (now: number) => {
    raf = 0;
    if (now - last >= STEP) { last = now; draw(now); }
    if (visible && !document.hidden && !mq.matches) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  const io = new IntersectionObserver((en) => { visible = en.some((e) => e.isIntersecting); kick(); });
  const ro = new ResizeObserver(build);
  const onMotion = () => { draw(performance.now()); kick(); };
  build();
  io.observe(zone);
  ro.observe(zone);
  document.addEventListener('visibilitychange', kick);
  mq.addEventListener?.('change', onMotion);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    document.removeEventListener('visibilitychange', kick);
    mq.removeEventListener?.('change', onMotion);
  };
}
