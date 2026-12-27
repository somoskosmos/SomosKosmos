// Cierre del loader (Loader.tsx): espera las fuentes, la ilustración dibujada y que el logo termine de armarse;
// después la pantalla se abre en bloques cuadrados, como los pasos entre secciones.

declare global {
  interface Window { __ksLoaderCap?: number }
}

const LOGO_MS = 140; // el logo se apaga primero, así no se pisa con el título que aparece debajo
const OPEN_MS = 520;
const raf = () => new Promise<number>((r) => { requestAnimationFrame(r); });

/** Fuentes de la home. La mono solo la usa el lienzo, así que hay que pedirla. */
async function fontsReady(root: HTMLElement) {
  const fams = [root, root.querySelector('.ks-probe-mono')].flatMap((el) => (el ? [getComputedStyle(el).fontFamily] : []));
  await Promise.allSettled(fams.map((f) => document.fonts.load(`400 16px ${f}`)));
  await document.fonts.ready; // acá initStage vuelve a armar la ilustración con la fuente puesta
}

interface EndOptions {
  /** algo más que esperar además de las fuentes y el logo (ej. las imágenes de un caso) */
  wait?: Promise<unknown>;
  /** dónde se anota que ya se vio en esta visita */
  seenKey?: string;
  /** justo cuando la pantalla empieza a abrirse */
  onOpen?: () => void;
}

export async function endLoader(root: HTMLElement, { wait, seenKey = 'ks-loaded', onOpen }: EndOptions = {}): Promise<void> {
  const html = document.documentElement;
  const el = root.querySelector<HTMLElement>('.ks-loader');
  const active = () => html.classList.contains('ks-loading');
  if (!el || !active()) return;

  const logo = el.getAnimations({ subtree: true }).filter((a) => a.effect?.getComputedTiming().iterations === 1);
  await Promise.allSettled([fontsReady(root), wait, ...logo.map((a) => a.finished)]);
  await raf();
  await raf();
  if (!el.isConnected || !active() || el.classList.contains('is-out')) return; // ya lo quitó el tope o se cambió de página

  window.clearTimeout(window.__ksLoaderCap);
  const done = () => {
    html.classList.remove('ks-loading');
    try { sessionStorage.setItem(seenKey, '1'); } catch { /* sin almacenamiento */ }
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (reduced || !ctx) { onOpen?.(); done(); return; }

  const w = window.innerWidth, h = window.innerHeight;
  const size = w < 768 ? 30 : 48;
  const cols = Math.ceil(w / size), rows = Math.ceil(h / size);
  canvas.width = w;
  canvas.height = h;
  ctx.fillStyle = getComputedStyle(el).backgroundColor;
  ctx.fillRect(0, 0, w, h);
  el.prepend(canvas);
  el.classList.add('is-out');

  // se abre desde el centro, con algo de azar para que el borde quede roto
  const far = Math.hypot(cols / 2, rows / 2);
  const cells = Array.from({ length: cols * rows }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    return { c, r, t: (Math.hypot(c + 0.5 - cols / 2, r + 0.5 - rows / 2) / far) * 0.6 + Math.random() * 0.4 };
  }).sort((a, b) => a.t - b.t);
  let k = 0;
  window.setTimeout(() => onOpen?.(), LOGO_MS);
  const t0 = performance.now() + LOGO_MS;
  // si la pestaña queda oculta, requestAnimationFrame se frena: esto lo cierra igual
  const guard = window.setTimeout(done, LOGO_MS + OPEN_MS + 1000);
  const step = (now: number) => {
    const p = (now - t0) / OPEN_MS;
    while (k < cells.length && cells[k]!.t <= p) {
      const q = cells[k++]!;
      ctx.clearRect(q.c * size, q.r * size, size, size);
    }
    if (p < 1) { requestAnimationFrame(step); return; }
    window.clearTimeout(guard);
    done();
  };
  requestAnimationFrame(step);
}
