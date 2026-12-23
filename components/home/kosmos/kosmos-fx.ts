// Animaciones de la home, en funciones sueltas (sin React) para poder usarlas también en vistas previas.
// Todo es decorativo: el texto ya está completo en el HTML y se lee sin JS y con movimiento reducido.
// Los píxeles siempre son cuadrados (fillRect).
import {
  buildScenes, drawFrame, flicker, makeBackdrop, rng, STATE_COUNT, WORD_STYLES, wordCells,
  type Backdrop, type Rect, type Scenes, type WordStyle,
} from './pixel-engine';

type Cleanup = () => void;
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const reducedNow = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cssPx = (el: Element, name: string, fallback: number) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || fallback;

/** Variante de la palabra (elegida por Coti: puntos): ?k=puntos en la dirección (para comparar) o data-word en la sección. */
function wordStyle(el: HTMLElement): WordStyle {
  let q: string | null = null;
  try { q = new URLSearchParams(window.location.search).get('k'); } catch { /* sin dirección */ }
  const v = (q || el.dataset.word || 'puntos') as WordStyle;
  return WORD_STYLES.includes(v) ? v : 'puntos';
}

/* ————— Historia: lienzo sticky con las cinco escenas ————— */

export function initStage(story: HTMLElement): Cleanup {
  const canvas = story.querySelector<HTMLCanvasElement>('.ks-stage canvas');
  const fieldEl = story.querySelector<HTMLElement>('.ks-field');
  const mono = story.querySelector<HTMLElement>('.ks-probe-mono');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !fieldEl || !mono || !ctx) return () => {};

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = mq.matches;
  let scenes: Scenes | null = null;
  let backdrop: Backdrop | null = null;
  let tops: number[] = [];
  let heights: number[] = [];
  let dpr = 1;
  let raf = 0;
  let visible = false;
  let lastS = -1;
  let smoothS = 0;
  let moving = false;
  let lastFlicker = 0;
  const rand = rng(99);
  const hint = story.querySelector<HTMLElement>('.ks-hint');

  let wins: { el: HTMLElement; i: number; enter: string; kids: HTMLElement[] }[] = [];
  const measureScenes = () => {
    const els = Array.from(story.querySelectorAll<HTMLElement>('[data-scene]'));
    tops = els.map((el) => el.getBoundingClientRect().top + window.scrollY);
    heights = els.map((el) => el.offsetHeight);
    wins = els.flatMap((el, i) => {
      const w = el.querySelector<HTMLElement>('.ks-win');
      return w ? [{ el: w, i, enter: w.dataset.enter || 'up', kids: Array.from(w.children) as HTMLElement[] }] : [];
    });
  };

  // cada ventana entra a su manera (desde un lado, de abajo, como cortina o desde un píxel)
  // y sus líneas aparecen una detrás de otra; se va con un fundido antes de que cambien los píxeles
  const fadeWins = () => {
    const y = window.scrollY;
    if (hint) hint.classList.toggle('is-gone', y > (tops[0] ?? 0) + 24);
    for (const { el, i, enter, kids } of wins) {
      if (reduced) {
        el.style.opacity = ''; el.style.transform = ''; el.style.clipPath = '';
        kids.forEach((k) => { k.style.opacity = ''; k.style.transform = ''; });
        continue;
      }
      const f = (y - tops[i]!) / Math.max(1, heights[i]!);
      const inP = easeOut(clamp((f + 0.08) / 0.2));
      const outP = clamp((f - 0.3) / 0.12);
      const rest = 100 * (1 - inP);
      let tr = '';
      let clip = '';
      if (enter === 'left') { tr = `translateX(${(-(1 - inP) * 56 - outP * 24).toFixed(1)}px)`; clip = `inset(0 ${rest.toFixed(1)}% 0 0)`; }
      else if (enter === 'right') { tr = `translateX(${((1 - inP) * 56 + outP * 24).toFixed(1)}px)`; clip = `inset(0 0 0 ${rest.toFixed(1)}%)`; }
      else if (enter === 'wipe') { tr = `translateY(${(-outP * 20).toFixed(1)}px)`; clip = `inset(0 0 ${rest.toFixed(1)}% 0)`; }
      else if (enter === 'pixel') { const h = (rest / 2).toFixed(1); tr = `scale(${(1 - outP * 0.04).toFixed(3)})`; clip = `inset(${h}% ${h}% ${h}% ${h}%)`; }
      else { tr = `translateY(${((1 - inP) * 48 - outP * 24).toFixed(1)}px)`; clip = `inset(${rest.toFixed(1)}% 0 0 0)`; }
      el.style.opacity = (1 - outP).toFixed(3);
      el.style.transform = tr;
      el.style.clipPath = clip;
      kids.forEach((k, j) => {
        const p = easeOut(clamp((inP - 0.25 - j * 0.12) / 0.45));
        k.style.opacity = p.toFixed(3);
        k.style.transform = `translateY(${((1 - p) * 14).toFixed(1)}px)`;
      });
    }
  };

  const progress = () => {
    const y = window.scrollY;
    if (!tops.length || y <= tops[0]!) return 0;
    for (let i = tops.length - 1; i >= 0; i--) {
      if (y >= tops[i]!) return Math.min(STATE_COUNT - 1 + 0.999, i + (y - tops[i]!) / Math.max(1, heights[i]!));
    }
    return 0;
  };

  // zona de cada escena: el caos ocupa toda la pantalla, la red va a la izquierda, la palabra al centro
  // y la web a la derecha (en mobile, todo arriba y el texto abajo)
  const fieldsFor = (vw: number, vh: number, small: boolean, f: Rect): [Rect, Rect, Rect, Rect] => {
    const hdr = cssPx(story, '--hdr', 64);
    const u = cssPx(story, '--u', 10);
    if (small) return [{ x: 2 * u, y: hdr + u, w: vw - 4 * u, h: vh * 0.6 - hdr }, f, f, f];
    return [
      { x: vw * 0.03, y: hdr + u, w: vw * 0.94, h: vh - hdr - 3 * u },
      { x: vw * 0.04, y: vh * 0.15, w: vw * 0.48, h: vh * 0.72 },
      { x: vw * 0.11, y: vh * 0.1, w: vw * 0.78, h: vh * 0.8 },
      { x: vw * 0.49, y: vh * 0.15, w: vw * 0.46, h: vh * 0.72 },
    ];
  };

  const build = () => {
    const rect = canvas.getBoundingClientRect();
    const vw = rect.width;
    const vh = rect.height;
    if (!vw || !vh) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    const cell = cssPx(story, '--cell', 6);
    const f = fieldEl.getBoundingClientRect();
    const field = { x: f.left - rect.left, y: f.top - rect.top, w: f.width, h: f.height };
    const small = vw < 768;
    backdrop = makeBackdrop(vw, vh, cell, dpr, getComputedStyle(mono).fontFamily);
    scenes = buildScenes({ vw, vh, cell, fields: fieldsFor(vw, vh, small, field), small, fontFamily: '', word: wordStyle(story) });
    measureScenes();
    lastS = -1;
  };

  const frame = (time: number) => {
    raf = 0;
    if (!scenes || !backdrop) return;
    // el lienzo sigue al scroll con un poco de inercia: los cambios se ven continuos aunque la rueda salte
    const target = progress();
    if (lastS < 0 || reduced) smoothS = target;
    else smoothS += (target - smoothS) * 0.12;
    if (Math.abs(target - smoothS) < 0.0005) smoothS = target;
    const s = smoothS;
    let dirty = s !== lastS || moving || s !== target;
    if (!reduced && time - lastFlicker > 90) {
      flicker(backdrop, 0.012, rand);
      lastFlicker = time;
      dirty = true;
    }
    fadeWins();
    if (dirty) {
      moving = drawFrame(ctx, scenes, backdrop, s, time, dpr, reduced);
      lastS = s;
    }
    if (visible && !document.hidden && (!reduced || s !== target)) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  build();
  visible = true;
  kick();
  document.fonts?.ready.then(() => { build(); kick(); }).catch(() => {});

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible) kick();
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  });
  io.observe(story);

  let resizeTimer = 0;
  let lastW = window.innerWidth;
  const onResize = () => {
    // en mobile la barra del navegador cambia el alto al scrollear: solo se rearma si cambia el ancho
    if (window.innerWidth === lastW && window.innerWidth < 768) { measureScenes(); return; }
    lastW = window.innerWidth;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => { build(); kick(); }, 120);
  };
  const onScroll = () => kick();
  const onMotion = () => { reduced = mq.matches; lastS = -1; kick(); };
  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onScroll);
  mq.addEventListener?.('change', onMotion);
  const ro = new ResizeObserver(() => measureScenes());
  ro.observe(story);

  return () => {
    if (raf) cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    window.clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onScroll);
    mq.removeEventListener?.('change', onMotion);
  };
}

/* ————— Pasos entre secciones: bloques que van ganando terreno con el scroll ————— */

export function initBands(root: ParentNode = document): Cleanup {
  const bands = Array.from(root.querySelectorAll<HTMLElement>('.ks-band'));
  const items = bands.flatMap((band) => {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    band.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) return [];
    band.classList.add('is-live');
    return [{ band, canvas, ctx, noise: new Float32Array(0), cols: 0, rows: 0, size: 18, dpr: 1, p: -1, shown: -1 }];
  });
  if (!items.length) return () => {};
  const reduced = reducedNow();
  let raf = 0;

  const build = () => {
    for (const it of items) {
      const r = it.band.getBoundingClientRect();
      it.dpr = Math.min(2, window.devicePixelRatio || 1);
      it.size = cssPx(it.band, '--cell', 6) * 3;
      it.cols = Math.ceil(r.width / it.size);
      it.rows = Math.max(2, Math.round(r.height / it.size));
      it.canvas.width = Math.round(r.width * it.dpr);
      it.canvas.height = Math.round(r.height * it.dpr);
      const rand = rng(it.cols * 31 + it.rows);
      it.noise = new Float32Array(it.cols * it.rows);
      for (let i = 0; i < it.noise.length; i++) it.noise[i] = rand();
      it.shown = -1;
    }
  };

  const draw = (it: (typeof items)[number]) => {
    const { ctx, canvas, cols, rows, size, dpr } = it;
    const from = it.band.dataset.from || '#f7f7f7';
    const to = it.band.dataset.to || '#0e0e0e';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = from;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = to;
    // cada bloque se enciende cuando el umbral (que baja con el scroll) pasa por debajo de su altura + ruido
    const T = 1.08 - it.p * 1.1;
    const s = size * dpr;
    for (let r = 0; r < rows; r++) {
      const rf = (r + 1) / rows;
      for (let c = 0; c < cols; c++) {
        if (rf + (it.noise[r * cols + c]! - 0.5) * 0.7 > T) {
          ctx.fillRect(Math.round(c * s), Math.round(r * s), Math.ceil(s), Math.ceil(s));
        }
      }
    }
    // la última fila siempre llena: empalma sin corte con la sección siguiente
    ctx.fillRect(0, Math.round((rows - 1) * s), canvas.width, canvas.height);
    it.shown = it.p;
  };

  const frame = () => {
    raf = 0;
    const vh = window.innerHeight;
    let again = false;
    for (const it of items) {
      const r = it.band.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) continue;
      const target = reduced ? 0.55 : clamp((vh - r.top) / (vh + r.height) * 1.25 - 0.1);
      it.p = it.p < 0 || reduced ? target : it.p + (target - it.p) * 0.18;
      if (Math.abs(target - it.p) > 0.001) again = true;
      else it.p = target;
      if (Math.abs(it.p - it.shown) > 0.0005) draw(it);
    }
    if (again) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const onResize = () => { build(); kick(); };
  build();
  kick();
  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', onResize);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    window.removeEventListener('scroll', kick);
    window.removeEventListener('resize', onResize);
  };
}

/* ————— Hero: píxeles sueltos que flotan, siguen un poco al mouse y caen hacia la grilla al bajar ————— */

export function initHeroPixels(hero: HTMLElement): Cleanup {
  if (reducedNow()) return () => {};
  const canvas = document.createElement('canvas');
  canvas.className = 'ks-hero-px';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const rand = rng(7);
  let W = 0, H = 0, dpr = 1, cell = 6, raf = 0, visible = true;
  let mx = 0.5, my = 0.5, tmx = 0.5, tmy = 0.5;
  type P = { x: number; y: number; s: number; z: number; ph: number; fall: number; a: number };
  let ps: P[] = [];

  const build = () => {
    const r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cell = cssPx(hero, '--cell', 6);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const small = W < 768;
    const n = small ? 46 : 110;
    ps = Array.from({ length: n }, () => {
      // más densos a la derecha y abajo, donde no está el título
      const x = small ? rand() : Math.pow(rand(), 0.55);
      const y = small ? 0.45 + rand() * 0.5 : 0.15 + Math.pow(rand(), 0.7) * 0.8;
      const big = rand();
      return {
        x: x * W, y: y * H,
        s: big < 0.7 ? 1 : big < 0.93 ? 2 : 3,
        z: 0.3 + rand() * 0.9, ph: rand() * 100, fall: 0.5 + rand() * 0.9, a: 0.35 + rand() * 0.65,
      };
    });
  };

  const frame = (t: number) => {
    raf = 0;
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    const p = clamp(window.scrollY / Math.max(1, H));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const q of ps) {
      const x = q.x + Math.sin(t * 0.00035 + q.ph) * 10 * q.z + (mx - 0.5) * -40 * q.z;
      const y = q.y + Math.cos(t * 0.0003 + q.ph * 1.3) * 8 * q.z + (my - 0.5) * -24 * q.z + p * p * H * 0.9 * q.fall;
      const s = cell * q.s;
      // ajusta a la grilla para que siempre se lean como píxeles de la misma trama
      const X = Math.round(x / cell) * cell;
      const Y = Math.round(y / cell) * cell;
      ctx.fillStyle = `rgba(13,13,13,${(q.a * (0.55 + 0.45 * Math.sin(t * 0.0012 + q.ph))).toFixed(3)})`;
      ctx.fillRect(X * dpr, Y * dpr, (s - 1) * dpr, (s - 1) * dpr);
    }
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
  const onMove = (e: PointerEvent) => { tmx = e.clientX / window.innerWidth; tmy = e.clientY / window.innerHeight; };
  const io = new IntersectionObserver((en) => {
    visible = en.some((e) => e.isIntersecting);
    if (visible) kick(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  });
  io.observe(hero);
  build();
  kick();
  const onResize = () => build();
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', kick);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    io.disconnect();
    canvas.remove();
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', kick);
  };
}

/* ————— Pie: grilla oscura con rastro del mouse y la palabra KOSMOS que se arma al llegar ————— */

export function initFootGrid(foot: HTMLElement): Cleanup {
  const canvas = foot.querySelector<HTMLCanvasElement>('.ks-foot-canvas');
  const wordEl = foot.querySelector<HTMLElement>('.ks-foot-word');
  const mono = document.querySelector<HTMLElement>('.ks-probe-mono');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !wordEl || !ctx) return () => {};
  const reduced = reducedNow();
  const rand = rng(31);
  let bd: Backdrop | null = null;
  let trail = new Float32Array(0);
  let cols = 0, rows = 0, cell = 6, dpr = 1, raf = 0, visible = false, lastFlicker = 0;
  let pts: { c: number; r: number; sc: number; sr: number; d: number }[] = [];
  let p = 0;

  const build = () => {
    const r = foot.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cell = cssPx(foot, '--cell', 6);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    cols = Math.ceil(r.width / cell);
    rows = Math.ceil(r.height / cell);
    bd = makeBackdrop(r.width, r.height, cell, dpr, mono ? getComputedStyle(mono).fontFamily : 'monospace');
    trail = new Float32Array(cols * rows);
    const w = wordEl.getBoundingClientRect();
    const c0 = Math.ceil((w.left - r.left) / cell);
    const r0 = Math.ceil((w.top - r.top) / cell);
    const fc = Math.floor(w.width / cell);
    const fr = Math.floor(w.height / cell);
    const word = wordCells(c0, r0, fc, fr, false, wordStyle(foot));
    // cada píxel de la palabra sale de un lugar al azar del pie
    pts = word.map((q) => ({ c: q.c, r: q.r, sc: Math.floor(rand() * cols), sr: Math.floor(rand() * rows * 0.7), d: rand() }));
  };

  const draw = (t: number) => {
    if (!bd) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bd.canvas, 0, 0);
    const s = cell * dpr;
    const inset = Math.max(1, Math.round(dpr));
    const size = Math.round(s) - inset * 2;
    // rastro del mouse
    for (let i = 0; i < trail.length; i++) {
      const a = trail[i]!;
      if (a < 0.02) continue;
      ctx.fillStyle = `rgba(242,242,240,${(a * 0.85).toFixed(3)})`;
      ctx.fillRect(Math.round((i % cols) * s) + inset, Math.round(Math.floor(i / cols) * s) + inset, size, size);
      trail[i] = a * 0.93;
    }
    // la palabra se arma con el scroll (y respira apenas cuando está armada)
    for (const q of pts) {
      const k = reduced ? 1 : easeOut(clamp((p - q.d * 0.35) / 0.65));
      const c = q.sc + (q.c - q.sc) * k;
      const r = q.sr + (q.r - q.sr) * k;
      const a = (0.25 + 0.75 * k) * (reduced ? 1 : 0.86 + 0.14 * Math.sin(t * 0.002 - q.c * 0.15));
      ctx.fillStyle = `rgba(242,242,240,${a.toFixed(3)})`;
      ctx.fillRect(Math.round(c * s) + inset, Math.round(r * s) + inset, size, size);
    }
  };

  const frame = (t: number) => {
    raf = 0;
    const r = foot.getBoundingClientRect();
    const vh = window.innerHeight;
    const target = clamp((vh - r.top) / Math.min(r.height, vh * 1.1));
    p += (target - p) * 0.08;
    if (bd && !reduced && t - lastFlicker > 90) { flicker(bd, 0.012, rand); lastFlicker = t; }
    draw(t);
    if (visible && !document.hidden && !reduced) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
  const onMove = (e: PointerEvent) => {
    if (reduced || !cols) return;
    const r = foot.getBoundingClientRect();
    const c = Math.floor((e.clientX - r.left) / cell);
    const rr = Math.floor((e.clientY - r.top) / cell);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const cc = c + dx, ry = rr + dy;
        if (cc < 0 || ry < 0 || cc >= cols || ry >= rows || dx * dx + dy * dy > 5) continue;
        const i = ry * cols + cc;
        trail[i] = Math.max(trail[i]!, 1 - (dx * dx + dy * dy) / 7);
      }
    }
    kick();
  };
  const io = new IntersectionObserver((en) => {
    visible = en.some((e) => e.isIntersecting);
    if (visible) { if (reduced) { p = 1; draw(0); } else kick(); }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  });
  build();
  io.observe(foot);
  document.fonts?.ready.then(() => { build(); if (reduced) draw(0); }).catch(() => {});
  let rt = 0;
  const onResize = () => { window.clearTimeout(rt); rt = window.setTimeout(() => { build(); kick(); if (reduced) draw(0); }, 150); };
  foot.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('resize', onResize);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    io.disconnect();
    foot.removeEventListener('pointermove', onMove);
    window.removeEventListener('resize', onResize);
  };
}

/* ————— Efectos de texto y página ————— */

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@*+=?!';
function scramble(el: HTMLElement) {
  const original = el.dataset.text ?? el.textContent ?? '';
  el.dataset.text = original;
  const start = performance.now();
  const step = (now: number) => {
    const p = Math.min(1, (now - start) / 650);
    const reveal = Math.floor(original.length * p);
    let out = '';
    for (let i = 0; i < original.length; i++) {
      const ch = original[i]!;
      out += i < reveal || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = original;
  };
  requestAnimationFrame(step);
}

export function initPageFx(root: HTMLElement): Cleanup {
  const motion = !reducedNow();
  const header = root.querySelector<HTMLElement>('.ks-hdr');
  const darks = Array.from(root.querySelectorAll<HTMLElement>('[data-dark]'));
  const fills = Array.from(root.querySelectorAll<HTMLElement>('.ks-fill'));
  const words = fills.map((f) => Array.from(f.querySelectorAll<HTMLElement>('.w')));
  const heroHint = root.querySelector<HTMLElement>('.ks-bar a');
  const marquee = root.querySelector<HTMLElement>('.ks-marquee-move');

  // textos que aparecen al entrar en pantalla (solo si hay movimiento; sin JS se ven siempre)
  let rio: IntersectionObserver | null = null;
  if (motion) {
    root.classList.add('ks-rv');
    rio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); rio?.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    root.querySelectorAll('[data-reveal]').forEach((el) => rio!.observe(el));
  }

  let raf = 0;
  const update = () => {
    raf = 0;
    const y = window.scrollY;
    if (header) {
      const probe = header.offsetHeight / 2;
      const dark = darks.some((d) => {
        const r = d.getBoundingClientRect();
        return r.top <= probe && r.bottom >= probe;
      });
      header.classList.toggle('is-dark', dark);
    }
    heroHint?.classList.toggle('is-gone', y > 30);
    const vh = window.innerHeight;
    fills.forEach((f, k) => {
      const r = f.getBoundingClientRect();
      const p = motion ? clamp((vh * 0.95 - r.top) / (vh * 0.6 + r.height * 0.5)) : 1;
      const list = words[k]!;
      const on = Math.round(list.length * p);
      list.forEach((w, i) => w.classList.toggle('on', i < on));
    });
    // la franja que corre se empuja con el scroll
    if (marquee && motion) {
      const half = marquee.scrollWidth / 3;
      marquee.style.transform = `translateX(${(-((y * 0.35) % half)).toFixed(1)}px)`;
    }
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  let sio: IntersectionObserver | null = null;
  if (motion) {
    sio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { scramble(e.target as HTMLElement); sio?.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    root.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => sio!.observe(el));
  }

  let caseIo: IntersectionObserver | null = null;
  if (window.matchMedia('(hover: none)').matches) {
    caseIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('in-view', e.isIntersecting));
    }, { rootMargin: '-35% 0px -35% 0px' });
    root.querySelectorAll('.ks-case').forEach((el) => caseIo!.observe(el));
  }

  return () => {
    if (raf) cancelAnimationFrame(raf);
    rio?.disconnect();
    sio?.disconnect();
    caseIo?.disconnect();
    root.classList.remove('ks-rv');
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
}

/** Arranca todo lo de la home sobre la raíz .ks. */
export function initHome(root: HTMLElement): Cleanup {
  const offs: Cleanup[] = [initPageFx(root), initBands(root)];
  const story = root.querySelector<HTMLElement>('.ks-story');
  const hero = root.querySelector<HTMLElement>('.ks-hero');
  const foot = root.querySelector<HTMLElement>('.ks-foot');
  if (story) offs.push(initStage(story));
  if (hero) offs.push(initHeroPixels(hero));
  if (foot) offs.push(initFootGrid(foot));
  return () => offs.forEach((f) => f());
}
