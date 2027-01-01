// Animaciones de la home, en funciones sueltas (sin React) para poder usarlas también en vistas previas.
// Todo es decorativo: el texto ya está completo en el HTML y se lee sin JS y con movimiento reducido.
// Los píxeles siempre son cuadrados (fillRect).
import { INK_LIFE, accessibleRGB, cssLum, inkColorAt, inkHue, inkPts, inkSample } from './ink';
import {
  buildScenes, drawFrame, flicker, makeBackdrop, orbitPlace, rng, CLOSE_STYLES, FOCAL, NET_STYLES, STATE_COUNT, TRANS_STYLES,
  type Avoid, type Backdrop, type Camera, type CloseStyle, type NetStyle, type Rect, type TransStyle, type Scenes,
} from './pixel-engine';

type Cleanup = () => void;
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const reducedNow = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cssPx = (el: Element, name: string, fallback: number) => parseFloat(getComputedStyle(el).getPropertyValue(name)) || fallback;

/** Variante de la escena 03 (elegida por Coti: puentes); ?n=circuito|nodos|trazo en la dirección para comparar. */
function netStyle(): NetStyle {
  let q: string | null = null;
  try { q = new URLSearchParams(window.location.search).get('n'); } catch { /* sin dirección */ }
  return NET_STYLES.includes(q as NetStyle) ? (q as NetStyle) : 'puentes';
}

/** Variante del cierre en escritorio: ?c=gigante|estela|equipo|ventana para comparar. */
function closeStyle(): CloseStyle {
  let q: string | null = null;
  try { q = new URLSearchParams(window.location.search).get('c'); } catch { /* sin dirección */ }
  return CLOSE_STYLES.includes(q as CloseStyle) ? (q as CloseStyle) : 'ventana';
}

/** Transición entre escenas (elegida por Coti: cada escena se dispersa en caos y se rearma en la siguiente); ?t= para comparar. */
function transFromUrl(): TransStyle {
  let q: string | null = null;
  try { q = new URLSearchParams(window.location.search).get('t'); } catch { /* sin dirección */ }
  return TRANS_STYLES.includes(q as TransStyle) ? (q as TransStyle) : 'dispersar';
}
const transStyle = typeof window === 'undefined' ? 'dispersar' : transFromUrl();

/* ————— Historia: capas a distintas profundidades y una cámara que avanza con el scroll ————— */

export function initStage(story: HTMLElement): Cleanup {
  const canvas = story.querySelector<HTMLCanvasElement>('.ks-canvas canvas');
  const fieldEl = story.querySelector<HTMLElement>('.ks-field');
  const mono = story.querySelector<HTMLElement>('.ks-probe-mono');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !fieldEl || !mono || !ctx) return () => {};
  story.classList.add('is-3d');

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = mq.matches;
  let scenes: Scenes | null = null;
  let backdrop: Backdrop | null = null;
  let tops: number[] = [];
  let heights: number[] = [];
  let dpr = 1;
  let raf = 0;
  let visible = false;
  let smoothS = -1;
  let lastFlicker = 0;
  const rand = rng(99);
  const hint = story.querySelector<HTMLElement>('.ks-hint');
  // saltar intro: va directo a la parte clara, sin recorrer la historia
  // (está en la historia en escritorio y en el header en celular)
  const skips = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-skip]'));
  const onSkip = (e: MouseEvent) => {
    const id = (e.currentTarget as HTMLAnchorElement | null)?.getAttribute('href')?.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    const hdr = cssPx(story, '--hdr', 64);
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - hdr, behavior: 'instant' as ScrollBehavior });
    target.focus?.({ preventScroll: true });
    skips.forEach((s) => s.classList.add('is-gone'));
  };
  skips.forEach((s) => s.addEventListener('click', onSkip));
  const texts = Array.from(story.querySelectorAll<HTMLElement>('.ks-t')).map((el) => ({
    el, k: Number(el.dataset.layer || 0), ox: 0, oy: 0,
  }));
  const cam: Camera = { pos: 0, x: 0, y: 0 };
  let tmx = 0, tmy = 0, mx = 0, my = 0;

  const measure = () => {
    const els = Array.from(story.querySelectorAll<HTMLElement>('[data-scene]'));
    tops = els.map((el) => el.getBoundingClientRect().top + window.scrollY);
    heights = els.map((el) => el.offsetHeight);
    // cada texto escala alrededor del centro de la pantalla (el punto de fuga)
    const vw = window.innerWidth;
    const vh = canvas.getBoundingClientRect().height || window.innerHeight;
    for (const t of texts) {
      t.ox = vw / 2 - t.el.offsetLeft;
      t.oy = vh / 2 - t.el.offsetTop;
      t.el.style.transformOrigin = `${t.ox}px ${t.oy}px`;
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

  // zonas de cada capa (cómo se ve al detenerse): caos en toda la pantalla, red a la izquierda, el logo centrado con su
  // texto debajo, piezas a la derecha y el cursor del cierre a la derecha del texto final
  const wordText = story.querySelector<HTMLElement>('.ks-t-under');
  const fieldsFor = (vw: number, vh: number, small: boolean, f: Rect): [Rect, Rect, Rect, Rect, Rect] => {
    const hdr = cssPx(story, '--hdr', 64);
    const u = cssPx(story, '--u', 10);
    // celular: la red y el caos van de borde a borde en la parte de arriba (el texto queda abajo)
    if (small) {
      // celular: cada escena es un bloque (ilustración arriba, texto abajo) centrado en la pantalla, que entra
      // completo en cualquier alto ("saltar intro" está en el header)
      const res = 24;
      const avail = vh - hdr - 12 - res;
      const gap = 22;
      const zones: Rect[] = [];
      for (let k = 1; k <= 5; k++) {
        const el = story.querySelector<HTMLElement>(`.ks-t[data-layer="${k}"]:not(.ks-collab)`);
        const h = el ? el.offsetHeight : 160;
        const ih = Math.max(110, Math.min(avail - gap - h, vw * (k === 3 ? 0.64 : 1.05)));
        const y0 = hdr + 12 + Math.max(0, (avail - (ih + gap + h)) / 2);
        if (el) { el.style.setProperty('--mt', `${Math.round(y0 + ih + gap)}px`); el.style.setProperty('--mb', 'auto'); }
        const bleed = k === 1 || k === 2;
        zones.push(bleed ? { x: -vw * 0.04, y: y0, w: vw * 1.08, h: ih } : { x: 2 * u, y: y0, w: vw - 4 * u, h: ih });
      }
      return zones as [Rect, Rect, Rect, Rect, Rect];
    }
    story.querySelectorAll<HTMLElement>('.ks-t').forEach((el) => { el.style.removeProperty('--mt'); el.style.removeProperty('--mb'); });
    // el logo + su texto forman un bloque centrado en la pantalla
    const textH = wordText ? wordText.offsetHeight : 160;
    const wordH = Math.min(vh * 0.34, vw * 0.78 * (7 / 43));
    const blockTop = (vh - (wordH + 5 * u + textH)) / 2;
    return [
      { x: vw * 0.03, y: hdr + u, w: vw * 0.94, h: vh - hdr - 3 * u },
      { x: -vw * 0.04, y: -vh * 0.06, w: vw * 1.08, h: vh * 1.12 }, // la red ocupa toda la pantalla y sale al corte
      { x: vw * 0.11, y: Math.max(hdr + u, blockTop), w: vw * 0.78, h: wordH },
      { x: 0, y: 0, w: vw, h: vh }, // las piezas usan toda la pantalla y salen al corte
      { x: vw * 0.46, y: vh * 0.14, w: vw * 0.5, h: vh * 0.74 }, // cierre: cursor, botón, consultas y gráfico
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
    measure();
    backdrop = makeBackdrop(vw + 40, vh + 40, cell, dpr, getComputedStyle(mono).fontFamily);
    const t0 = story.querySelector<HTMLElement>('.ks-t-c0');
    const title = t0 ? { x: t0.offsetLeft, y: t0.offsetTop, w: t0.offsetWidth, h: t0.offsetHeight } : undefined;
    // dos marcos más en el inicio: un objeto "imagen" y uno "texto" que el equipo está editando
    const hdr = cssPx(story, '--hdr', 64);
    const frames = small
      ? (title
        ? [
            { x: vw * 0.07, y: Math.max(hdr + 16, title.y - 150), w: vw * 0.3, h: 64 },
            { x: vw * 0.58, y: Math.min(vh - 140, title.y + title.h + 64), w: vw * 0.34, h: 44 },
          ]
        : [])
      : [
          { x: vw * 0.1, y: vh * 0.6, w: vw * 0.1, h: vh * 0.15 },
          { x: vw * 0.74, y: vh * 0.2, w: vw * 0.13, h: vh * 0.07 },
          { x: vw * 0.7, y: vh * 0.66, w: vw * 0.08, h: vh * 0.12 },
          { x: vw * 0.12, y: vh * 0.24, w: vw * 0.11, h: vh * 0.05 },
        ];
    // la red se abre donde está su texto
    const t2 = story.querySelector<HTMLElement>('.ks-t[data-layer="2"]');
    const quiet = t2 ? [{ x: t2.offsetLeft - 40, y: t2.offsetTop - 40, w: t2.offsetWidth + 80, h: t2.offsetHeight + 80 }] : [];
    scenes = buildScenes({ vw, vh, cell, fields: fieldsFor(vw, vh, small, field), small, fontFamily: '', title, frames, quiet, net: netStyle(), close: closeStyle() });
    if (title) collabPaths(title, frames, vw, vh, small);
    measure();
    // el texto del logo va centrado justo debajo
    if (wordText && !small) {
      const b = scenes.wordBox;
      const u = cssPx(story, '--u', 10);
      wordText.style.setProperty('--wt', `${b.y + b.h + 5 * u}px`);
      measure();
    }
  };

  const TZ = 220; // los textos flotan por delante de su capa: con el movimiento se separan de los píxeles
  let avoid: Avoid[] = [];
  const placeTexts = (pos: number) => {
    avoid = [];
    const vw = scenes ? scenes.vw : window.innerWidth;
    const vh = scenes ? scenes.vh : window.innerHeight;
    const front = Math.round(pos);
    for (const t of texts) {
      const st = t.el.style;
      if (reduced) {
        const on = t.k === front;
        st.transform = ''; st.opacity = on ? '1' : '0'; st.visibility = on ? '' : 'hidden';
        if (on && t.el.dataset.noavoid === undefined) avoid.push({ ...rectOf(t.el), k: 1 });
        continue;
      }
      const o = orbitPlace(t.k, pos, vw, vh);
      // el texto solo se lee cuando su capa está al frente; gira con ella y se desvanece antes que los píxeles
      const op = Math.pow(clamp(1 - Math.abs(o.th) / (0.9 * 0.55)), 1.4);
      if (op < 0.01) { st.opacity = '0'; st.visibility = 'hidden'; continue; }
      // el texto del inicio va pegado a su capa (su marco de selección lo rodea siempre exacto)
      const tz = t.k === 0 ? 0 : TZ;
      const dNow = FOCAL - tz + o.z;
      const sc = (FOCAL - tz) / dNow;
      const sw = FOCAL / dNow;
      st.visibility = '';
      st.opacity = op.toFixed(3);
      st.transform = `translate3d(${((o.x - cam.x) * sw).toFixed(1)}px, ${((o.y - cam.y) * sw).toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      st.pointerEvents = op > 0.6 ? '' : 'none';
      if (op > 0.15 && t.el.dataset.noavoid === undefined) avoid.push({ ...rectOf(t.el), k: op });
    }
    if (hint) hint.classList.toggle('is-gone', pos > 0.04);
    skips.forEach((s) => s.classList.toggle('is-gone', pos > 4.6 || window.scrollY > tops[tops.length - 1]! + heights[heights.length - 1]! * 0.6));
  };
  const rectOf = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const top = canvas.getBoundingClientRect().top;
    return { x: r.left, y: r.top - top, w: r.width, h: r.height };
  };

  /* cursores con nombre: recorren el título y los marcos; uno arrastra una selección */
  const collabEl = story.querySelector<HTMLElement>('.ks-collab');
  const curs = collabEl ? Array.from(collabEl.querySelectorAll<HTMLElement>('.ks-cur')) : [];
  const marq = collabEl?.querySelector<HTMLElement>('.ks-marq') ?? null;
  type WP = { x: number; y: number; drag?: boolean; press?: boolean };
  let paths: WP[][] = [];
  const MOVE = 1700, WAIT = 1300;
  const collabPaths = (T: Rect, F: Rect[], vw: number, vh: number, small: boolean) => {
    const hdr = cssPx(story, '--hdr', 64);
    const cl = (p: WP): WP => {
      const q = { ...p, x: clamp(p.x, 8, vw - (small ? 130 : 150)), y: clamp(p.y, hdr + 30, vh - 70) }; // que la etiqueta no se corte
      // en celular los cursores nunca pasan por encima de la frase: si caen adentro, van justo debajo del marco
      if (small && q.x > T.x - 10 && q.x < T.x + T.w + 10 && q.y > T.y - 40 && q.y < T.y + T.h + 10) q.y = T.y + T.h + 28;
      return q;
    };
    const [F1, F2] = F as [Rect, Rect];
    paths = [
      [
        { x: T.x + T.w + 40, y: T.y + 10 },
        { x: T.x + T.w + 2, y: T.y + T.h + 4, press: true },
        { x: F2.x + F2.w * 0.7, y: F2.y + F2.h * 0.6 },
        { x: T.x + T.w + 70, y: T.y - 36 },
      ],
      [
        { x: T.x - 90, y: T.y + T.h + 50 },
        { x: F1.x - 6, y: F1.y - 6, press: true },
        { x: F1.x + F1.w + 6, y: F1.y + F1.h + 6, drag: true },
        { x: T.x - 30, y: T.y + T.h * 0.45 },
        { x: T.x + T.w * 0.25, y: T.y + T.h + 44 },
      ],
      [
        { x: T.x + T.w * 0.6, y: T.y - 60 },
        { x: T.x + T.w * 0.78, y: T.y + T.h * 0.55 },
        { x: T.x + T.w * 0.42, y: T.y + T.h + 70 },
        { x: T.x + T.w * 0.9, y: T.y - 24 },
      ],
    ].map((p) => p.map(cl));
    if (small) paths[0] = paths[0]!.map((p, i) => (i === 2 ? cl({ x: F2.x + F2.w * 0.5, y: F2.y + F2.h * 0.5 }) : p));
  };
  const updateCollab = (time: number) => {
    if (!collabEl || !paths.length) return;
    collabEl.classList.add('on');
    let marqOn = false;
    paths.forEach((P, k) => {
      const el = curs[k];
      if (!el || !P.length) return;
      if (reduced) { el.style.transform = `translate3d(${P[0]!.x}px, ${P[0]!.y}px, 0)`; return; }
      const seg = MOVE + WAIT;
      const t = (time + k * 1900) % (seg * P.length);
      const i = Math.floor(t / seg);
      const f = t - i * seg;
      const A = P[(i + P.length - 1) % P.length]!;
      const B = P[i]!;
      let x: number, y: number;
      if (f < MOVE) {
        const e = easeInOut(f / MOVE);
        // trayectoria apenas curva, como la mano de una persona
        const bend = Math.sin(e * Math.PI) * 18 * (k % 2 ? 1 : -1);
        x = A.x + (B.x - A.x) * e - (B.y - A.y) * 0.08 * Math.sin(e * Math.PI) + bend * 0.2;
        y = A.y + (B.y - A.y) * e + (B.x - A.x) * 0.08 * Math.sin(e * Math.PI);
      } else {
        x = B.x + Math.sin(time * 0.003 + k) * 1.5;
        y = B.y + Math.cos(time * 0.0027 + k) * 1.5;
      }
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.classList.toggle('is-down', (B.press || B.drag) === true && f >= MOVE && f < MOVE + 260 || (B.drag === true && f < MOVE));
      if (B.drag && marq) {
        const hold = f < MOVE + WAIT * 0.7;
        if (hold) {
          marqOn = true;
          const x0 = Math.min(A.x, x), y0 = Math.min(A.y, y);
          marq.style.transform = `translate3d(${x0.toFixed(1)}px, ${y0.toFixed(1)}px, 0)`;
          marq.style.width = `${Math.abs(x - A.x).toFixed(1)}px`;
          marq.style.height = `${Math.abs(y - A.y).toFixed(1)}px`;
        }
      }
    });
    if (marq) marq.style.opacity = marqOn ? '1' : '0';
  };

  const frame = (time: number) => {
    raf = 0;
    if (!scenes || !backdrop) return;
    // inercia: la cámara sigue al scroll con suavidad aunque la rueda salte
    const target = progress();
    if (smoothS < 0 || reduced) smoothS = target;
    else smoothS += (target - smoothS) * 0.09;
    if (Math.abs(target - smoothS) < 0.0004) smoothS = target;
    const s = smoothS;
    const i0 = Math.min(STATE_COUNT - 1, Math.floor(s));
    const f = s - i0;
    // en cada escena la cámara se queda (avanza apenas) y después viaja hasta la capa siguiente
    const move = reduced ? 0 : i0 >= STATE_COUNT - 1 ? 0 : easeInOut(clamp((f - 0.42) / 0.58));
    cam.pos = i0 + move;
    // mouse (o una deriva suave en pantallas táctiles): las capas cercanas se corren más que las lejanas
    if (!reduced) {
      const sm = scenes.vw < 768;
      const drift = touch ? Math.sin(time * 0.0004) * (sm ? 7 : 20) : 0;
      mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
      cam.x = mx * (sm ? 16 : 70) + drift;
      cam.y = my * (sm ? 10 : 40) + (touch ? Math.cos(time * 0.0003) * (sm ? 5 : 12) : 0);
    } else { cam.x = 0; cam.y = 0; }
    if (!reduced && time - lastFlicker > 90) { flicker(backdrop, 0.012, rand); lastFlicker = time; }
    placeTexts(cam.pos);
    if (cam.pos < 1.05) updateCollab(time);
    // la estela de color del cursor (o del dedo) también tiñe los píxeles de la ilustración
    let tint: ((x: number, y: number) => string | null) | undefined;
    if (!reduced) {
      const now = performance.now();
      const ink = inkSample(now);
      if (ink.length) {
        const rc = canvas.getBoundingClientRect();
        tint = (x, y) => inkColorAt(rc.left + x, rc.top + y, now, ink);
      }
    }
    drawFrame(ctx, scenes, backdrop, cam, time, dpr, reduced, avoid, transStyle, tint);
    if (visible && !document.hidden && (!reduced || s !== target)) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
  const touch = window.matchMedia('(hover: none)').matches;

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
    if (window.innerWidth === lastW && window.innerWidth < 768) { measure(); return; }
    lastW = window.innerWidth;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => { build(); kick(); }, 120);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    tmx = e.clientX / window.innerWidth - 0.5;
    tmy = e.clientY / window.innerHeight - 0.5;
  };
  const onScroll = () => kick();
  const onMotion = () => { reduced = mq.matches; smoothS = -1; kick(); };
  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('visibilitychange', onScroll);
  mq.addEventListener?.('change', onMotion);
  const ro = new ResizeObserver(() => measure());
  ro.observe(story);

  return () => {
    if (raf) cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    story.classList.remove('is-3d');
    skips.forEach((s) => s.removeEventListener('click', onSkip));
    window.clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('pointermove', onMove);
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
    return [{ band, canvas, ctx, noise: new Float32Array(0), cols: 0, rows: 0, size: 18, dpr: 1, p: -1, shown: -1, bd: null as Backdrop | null }];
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
      // la parte oscura lleva la misma trama de caracteres que la grilla
      const mono = document.querySelector<HTMLElement>('.ks-probe-mono');
      it.bd = makeBackdrop(r.width, r.height, it.size / 3, it.dpr, mono ? getComputedStyle(mono).fontFamily : 'monospace');
    }
  };
  const isDark = (hex: string) => {
    const v = parseInt(hex.replace('#', ''), 16);
    return ((v >> 16) & 255) + ((v >> 8) & 255) + (v & 255) < 200;
  };

  const draw = (it: (typeof items)[number]) => {
    const { ctx, canvas, cols, rows, size, dpr } = it;
    const from = it.band.dataset.from || '#f7f7f7';
    const to = it.band.dataset.to || '#0e0e0e';
    const bd = it.bd;
    const toDark = isDark(to) && bd;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (isDark(from) && bd) ctx.drawImage(bd.canvas, 0, 0);
    else { ctx.fillStyle = from; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    ctx.fillStyle = to;
    const block = (x: number, y: number, w: number, h: number) => {
      if (toDark && bd) ctx.drawImage(bd.canvas, x, y, w, h, x, y, w, h);
      else ctx.fillRect(x, y, w, h);
    };
    // cada bloque se enciende cuando el umbral (que baja con el scroll) pasa por debajo de su altura + ruido
    const T = 1.08 - it.p * 1.1;
    const s = size * dpr;
    for (let r = 0; r < rows; r++) {
      const rf = (r + 1) / rows;
      for (let c = 0; c < cols; c++) {
        if (rf + (it.noise[r * cols + c]! - 0.5) * 0.7 > T) {
          block(Math.round(c * s), Math.round(r * s), Math.ceil(s), Math.ceil(s));
        }
      }
    }
    // la última fila siempre llena: empalma sin corte con la sección siguiente
    const lastY = Math.round((rows - 1) * s);
    block(0, lastY, canvas.width, canvas.height - lastY);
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

/* ————— Cursor: rastro de píxeles en toda la web. Blanco en modo diferencia: tinta sobre claro, claro sobre oscuro ————— */

export function initCursor(root: HTMLElement): Cleanup {
  if (reducedNow() || window.matchMedia('(hover: none)').matches) return () => {};
  const canvas = document.createElement('canvas');
  canvas.className = 'ks-cursor';
  canvas.setAttribute('aria-hidden', 'true');
  root.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  let cols = 0, rows = 0, cell = 6, dpr = 1, raf = 0;
  let trail = new Float32Array(0);
  let live = 0;
  const build = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cell = cssPx(root, '--cell', 6);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    cols = Math.ceil(window.innerWidth / cell);
    rows = Math.ceil(window.innerHeight / cell);
    trail = new Float32Array(cols * rows);
  };
  const frame = () => {
    raf = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const s = cell * dpr;
    const inset = Math.max(1, Math.round(dpr));
    const size = Math.round(s) - inset * 2;
    live = 0;
    for (let i = 0; i < trail.length; i++) {
      const a = trail[i]!;
      if (a < 0.02) { trail[i] = 0; continue; }
      live++;
      ctx.fillStyle = `rgba(255,255,255,${(a * 0.9).toFixed(3)})`;
      ctx.fillRect(Math.round((i % cols) * s) + inset, Math.round(Math.floor(i / cols) * s) + inset, size, size);
      trail[i] = a * 0.92;
    }
    if (live) raf = requestAnimationFrame(frame);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || !cols) return;
    const c = Math.floor(e.clientX / cell);
    const r = Math.floor(e.clientY / cell);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const cc = c + dx, rr = r + dy;
        if (cc < 0 || rr < 0 || cc >= cols || rr >= rows || dx * dx + dy * dy > 5) continue;
        const i = rr * cols + cc;
        trail[i] = Math.max(trail[i]!, 1 - (dx * dx + dy * dy) / 7);
      }
    }
    if (!raf) raf = requestAnimationFrame(frame);
  };
  build();
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('resize', build);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    canvas.remove();
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('resize', build);
  };
}

/* ————— Pie: la misma grilla oscura de caracteres que titilan ————— */

export function initFootGrid(foot: HTMLElement): Cleanup {
  const canvas = foot.querySelector<HTMLCanvasElement>('.ks-foot-canvas');
  const mono = document.querySelector<HTMLElement>('.ks-probe-mono');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return () => {};
  const reduced = reducedNow();
  const rand = rng(31);
  let bd: Backdrop | null = null;
  let raf = 0, visible = false, lastFlicker = 0;
  const build = () => {
    const r = foot.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    bd = makeBackdrop(r.width, r.height, cssPx(foot, '--cell', 6), dpr, mono ? getComputedStyle(mono).fontFamily : 'monospace');
    draw();
  };
  const draw = () => { if (bd) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bd.canvas, 0, 0); } };
  const frame = (t: number) => {
    raf = 0;
    if (bd && t - lastFlicker > 90) { flicker(bd, 0.012, rand); lastFlicker = t; draw(); }
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver((en) => {
    visible = en.some((e) => e.isIntersecting);
    if (visible && !reduced && !raf) raf = requestAnimationFrame(frame);
    else if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; }
  });
  build();
  io.observe(foot);
  document.fonts?.ready.then(build).catch(() => {});
  let rt = 0;
  const onResize = () => { window.clearTimeout(rt); rt = window.setTimeout(build, 150); };
  window.addEventListener('resize', onResize);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    io.disconnect();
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
  const marquee = root.querySelector<HTMLElement>('.ks-marquee-move');
  const speeds = Array.from(root.querySelectorAll<HTMLElement>('[data-speed]'));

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

  // menú del celular: se cierra al elegir una opción, al tocar otro enlace del header (logo, saltar intro, idioma) o con Escape
  const menu = root.querySelector<HTMLDetailsElement>('.ks-menu');
  const closeMenu = () => { if (menu) menu.open = false; };
  root.querySelectorAll('.ks-hdr a').forEach((a) => a.addEventListener('click', closeMenu));
  // desplegable de servicios: Escape lo cierra; vuelve a abrirse al salir y entrar de nuevo
  const drop = root.querySelector<HTMLElement>('.ks-nav-drop');
  const reopen = () => drop?.classList.remove('is-shut');
  drop?.addEventListener('mouseleave', reopen);
  drop?.addEventListener('focusout', (e) => { if (!drop.contains(e.relatedTarget as Node | null)) reopen(); });
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    closeMenu();
    if (drop?.querySelector('.ks-nav-sub')?.contains(document.activeElement)) drop.querySelector<HTMLElement>('.ks-nav-a')?.focus();
    if (drop?.matches(':hover, :focus-within')) drop.classList.add('is-shut');
  };
  window.addEventListener('keydown', onKey);
  menu?.addEventListener('toggle', () => onScroll());
  // la sección que se está viendo queda marcada en la navegación
  const navLinks = Array.from(root.querySelectorAll<HTMLAnchorElement>('.ks-nav-a'))
    .map((a) => ({ a, el: document.getElementById(a.hash.slice(1)) }))
    .filter((x) => x.el && a_inPage(x.a));

  let raf = 0;
  const update = () => {
    raf = 0;
    const y = window.scrollY;
    const mid = window.innerHeight * 0.4;
    navLinks.forEach(({ a, el }) => {
      const r = el!.getBoundingClientRect();
      a.classList.toggle('is-on', r.top <= mid && r.bottom > mid);
    });
    if (header) {
      const probe = header.offsetHeight / 2;
      const dark = darks.some((d) => {
        const r = d.getBoundingClientRect();
        return r.top <= probe && r.bottom >= probe;
      });
      header.classList.toggle('is-dark', dark);
    }
    const vh = window.innerHeight;
    fills.forEach((f, k) => {
      const r = f.getBoundingClientRect();
      const p = motion ? clamp((vh * 0.95 - r.top) / (vh * 0.6 + r.height * 0.5)) : 1;
      const list = words[k]!;
      const on = Math.round(list.length * p);
      list.forEach((w, i) => w.classList.toggle('on', i < on));
    });
    // parallax de los casos: cada uno se corre según su distancia al centro de la pantalla
    if (motion && window.innerWidth >= 768) {
      for (const el of speeds) {
        const k = Number(el.dataset.speed || 0);
        if (!k) continue;
        const r = el.parentElement!.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * -k).toFixed(1)}px, 0)`;
      }
    }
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
    root.querySelectorAll('.ks-case, .kc-next-link').forEach((el) => caseIo!.observe(el));
  }

  return () => {
    if (raf) cancelAnimationFrame(raf);
    rio?.disconnect();
    sio?.disconnect();
    caseIo?.disconnect();
    root.classList.remove('ks-rv');
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    window.removeEventListener('keydown', onKey);
  };
}

/** El enlace apunta a una sección de esta misma página. */
function a_inPage(a: HTMLAnchorElement) {
  return a.pathname === window.location.pathname;
}

/** Arranca todo lo de la home sobre la raíz .ks. */

/**
 * Tinta de color: el cursor deja una estela de color que solo se ve a través del texto
 * (intro, navbar, botones y links). Implementación propia: cada texto pinta su fondo con
 * gradientes en la posición de la estela y lo recorta a las letras (background-clip: text).
 * En pantallas táctiles la estela sale del dedo y, al soltar, sigue mientras la página se desliza;
 * ahí los botones no toman color al pasar, solo si se los presiona (pedido de Coti).
 * Solo sin movimiento reducido; sin JS el texto queda igual que siempre.
 */
const INK_SEL = [
  '.ks-hdr .ks-nav-a', '.ks-nav-sub a', '.ks-hdr .ks-hlink', '.ks-hdr .ks-hcta', '.ks-hdr .ks-hskip', '.ks-menu-btn',
  '.ks-btn', '.ks-tlink', '.ks-skip', '.ks-totop', '.ks-foot-nav a', '.ks-foot-col a',
  '.ks-story .ks-kicker', '.ks-story .ks-lead', '.ks-story .ks-body', '.ks-story .ks-statement',
  '.kc-hero h1', '.kc-hero p',
  // fuera de la intro: secciones claras, casos y pie
  '.ks-label', '.ks-svc-num', '.ks-svc-name', '.ks-svc-meta > span', '.ks-case-name', '.ks-case-meta',
  '.ks-fill .w', '.ks-steps li > span', '.ks-mono-p', '.ks-marquee-track', '.ks-foot-big', '.ks-foot-col > p',
  '.kc-lead', '.kc-big', '.kc-body p', '.kc-block-body p', '.kc-items li', '.kc-meta', '.kc-tag', '.kc-result-text',
  '.kc-next-lead', '.kc-next-name', '.kc-visit', '.kc-nav a',
].join(',');
/** Botones (y links que funcionan como botón): en pantallas táctiles solo se tiñen al presionarlos. */
const PRESS_SEL = '.ks-btn, .ks-totop, .ks-tlink, .ks-skip, .ks-menu-btn, .ks-hdr .ks-hlink, .ks-hdr .ks-hcta, .ks-hdr .ks-hskip';
export function initInk(root: HTMLElement): Cleanup {
  if (reducedNow()) return () => {};
  const els = Array.from(root.querySelectorAll<HTMLElement>(INK_SEL));
  if (!els.length) return () => {};
  const pts = inkPts;
  const isFill = (el: HTMLElement) => el.matches('.ks-btn, .ks-totop');
  // contra qué tiene que contrastar la estela: el fondo real detrás de las letras, o el texto del botón
  const refs = new Map<HTMLElement, number>();
  const refOf = (el: HTMLElement): number => {
    if (isFill(el)) return cssLum(getComputedStyle(el).color) ?? 0;
    for (let n: HTMLElement | null = el; n; n = n.parentElement) {
      const l = cssLum(getComputedStyle(n).backgroundColor);
      if (l !== null) return l;
    }
    return cssLum(getComputedStyle(document.body).backgroundColor) ?? 0.93;
  };
  const visible = new Set<HTMLElement>();
  const painted = new Set<HTMLElement>();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const el = e.target as HTMLElement;
    if (e.isIntersecting) visible.add(el); else { visible.delete(el); clear(el); }
  }));
  els.forEach((el) => io.observe(el));
  let raf = 0, hx = -1e4, hy = -1e4;
  const clear = (el: HTMLElement) => {
    if (!painted.has(el)) return;
    painted.delete(el);
    refs.delete(el);
    el.classList.remove('ks-ink', 'ks-ink-fill');
    el.style.removeProperty('background-image');
  };
  const add = (x: number, y: number) => {
    hx = x; hy = y;
    const now = performance.now();
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(last.x - hx, last.y - hy) > 6 || now - last.t > 40) pts.push({ x: hx, y: hy, t: now });
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const onMove = (e: PointerEvent) => { if (e.pointerType === 'mouse') { byTouch = false; add(e.clientX, e.clientY); } };
  // dedo: con touchmove (al scrollear, el navegador corta los pointermove)
  let glide = 0; // hora del último movimiento por inercia; 0 = no se está deslizando
  let byTouch = false, held = false, sx = 0, sy = 0;
  let pressed: Element | null = null; // botón presionado; si el dedo se corre, era un scroll y se suelta
  const onTouch = (e: TouchEvent) => {
    glide = 0;
    byTouch = true;
    const t = e.touches[0];
    if (!t || e.touches.length !== 1) { pressed = null; return; }
    if (e.type === 'touchstart') {
      sx = t.clientX; sy = t.clientY;
      pressed = e.target instanceof Element ? e.target.closest(PRESS_SEL) : null;
      held = !!pressed;
    } else if (Math.hypot(t.clientX - sx, t.clientY - sy) > 10) pressed = null;
    add(t.clientX, t.clientY);
  };
  const onTouchEnd = (e: TouchEvent) => { if (!e.touches.length) { held = false; glide = performance.now(); } };
  // al soltar, la página sigue sola: la estela va al centro ondulando y pinta lo que pasa por ahí
  const onGlide = () => {
    if (!glide) return;
    const now = performance.now();
    if (now - glide > 200) { glide = 0; return; }
    glide = now;
    pressed = null;
    const tx = window.innerWidth * (0.5 + 0.28 * Math.sin(window.scrollY / 160));
    add(hx + (tx - hx) * 0.12, hy + (window.innerHeight * 0.5 - hy) * 0.08);
  };
  const frame = () => {
    raf = 0;
    if (held && pressed) add(hx, hy); // mientras se mantiene apretado, el botón sigue con color
    const now = performance.now();
    const sample = inkSample(now); // hasta 9 muestras, de la más vieja a la más nueva
    const hue = inkHue(now);
    // lecturas primero, escrituras después
    const jobs: [HTMLElement, string | null][] = [];
    visible.forEach((el) => {
      if (byTouch && el !== pressed && el.matches(PRESS_SEL)) { jobs.push([el, null]); return; }
      const r = el.getBoundingClientRect();
      const near = sample.some((p) => p.x > r.left - 140 && p.x < r.right + 140 && p.y > r.top - 140 && p.y < r.bottom + 140);
      if (!near) { jobs.push([el, null]); return; }
      let ref = refs.get(el);
      if (ref === undefined) { ref = refOf(el); refs.set(el, ref); }
      const g = sample.map((p) => {
        const k = 1 - (now - p.t) / INK_LIFE; // 1 recién pasado, 0 a punto de irse
        const rad = Math.round(36 + 74 * k);
        const [cr, cg, cb] = accessibleRGB((hue - (1 - k) * 90 + 360) % 360, ref!);
        const rgb = `${cr},${cg},${cb}`;
        return `radial-gradient(circle ${rad}px at ${Math.round(p.x - r.left)}px ${Math.round(p.y - r.top)}px, rgba(${rgb},${(0.95 * k).toFixed(2)}) 0%, rgba(${rgb},${(0.75 * k).toFixed(2)}) 45%, rgba(${rgb},0) 100%)`;
      }).reverse();
      // botones con fondo: la estela tiñe el fondo (que no desaparezca); el resto: tiñe las letras
      jobs.push([el, isFill(el) ? g.join(',') : g.join(',') + ',linear-gradient(currentColor,currentColor)']);
    });
    jobs.forEach(([el, bg]) => {
      if (bg === null) { clear(el); return; }
      el.style.backgroundImage = bg;
      if (!painted.has(el)) { painted.add(el); el.classList.add(isFill(el) ? 'ks-ink-fill' : 'ks-ink'); }
    });
    if (pts.length) { if (!raf) raf = requestAnimationFrame(frame); } // add() ya pudo pedir el cuadro
    else painted.forEach(clear);
  };
  const passive = { passive: true };
  window.addEventListener('pointermove', onMove, passive);
  window.addEventListener('touchstart', onTouch, passive);
  window.addEventListener('touchmove', onTouch, passive);
  window.addEventListener('touchend', onTouchEnd, passive);
  window.addEventListener('touchcancel', onTouchEnd, passive);
  window.addEventListener('scroll', onGlide, passive);
  return () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('touchstart', onTouch);
    window.removeEventListener('touchmove', onTouch);
    window.removeEventListener('touchend', onTouchEnd);
    window.removeEventListener('touchcancel', onTouchEnd);
    window.removeEventListener('scroll', onGlide);
    cancelAnimationFrame(raf);
    io.disconnect();
    Array.from(painted).forEach(clear);
  };
}

export function initHome(root: HTMLElement): Cleanup {
  const offs: Cleanup[] = [initPageFx(root), initBands(root)];
  const story = root.querySelector<HTMLElement>('.ks-story');
  if (story) offs.push(initStage(story));
  offs.push(initCursor(root));
  offs.push(initInk(root));
  // grilla de caracteres en todo bloque oscuro que la pida (pie, hero y resultado de los casos)
  root.querySelectorAll<HTMLElement>('[data-grid]').forEach((el) => offs.push(initFootGrid(el)));
  return () => offs.forEach((f) => f());
}
