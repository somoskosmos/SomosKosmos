'use client';

import { useEffect, useRef } from 'react';
import type { HeroEmoji } from '@/content/home';
import { subscribe, motionOn, clamp, lerp } from '@/lib/motion/ticker';

// Los 8 emojis del hero (v4 .vlayer/.obj) con la física de la v4 portada tal cual:
// resorte + amortiguación, repulsión entre emojis y del cursor, flotación en reposo, se abren hacia
// los costados mientras se pinta el manifiesto, salen de pantalla y vuelven a su lugar en el footer
// para empalmar con el hero repetido del loop. También el badge que sigue al cursor y el wipe de color.
// Cada emoji es un <a> real (o un <span role="img"> si falta la URL).
// Sin JS / con reduced-motion: quedan quietos en su lugar del hero (capa absoluta, ver home.css).
// En mobile no hay física de mouse: solo flotan (no hay puntero) y siguen al scroll.

// Parámetros de la v4 (CFG), uno por emoji.
const CFG = [
  { d: .56, ax: -.55, ay: .9, spin: -5, rot: -8.2, c: '#ED7BF5', sc: [0.10, 0.24], f: { side: -1, ex: .06, ey: .40, ox: -.25, oy: .40, lift: 48, shove: 20, rl: 30, shrink: .26, tb: 1.2 } },
  { d: 1.05, ax: -1, ay: .55, spin: -4, rot: -4.8, c: '#6BAAF8', sc: [0.24, 0.84], f: { side: -1, ex: .06, ey: .85, ox: -.25, oy: .85, lift: 42, shove: 26, rl: 30, shrink: .26, tb: 1.05 } },
  { d: .72, ax: .35, ay: -1.15, spin: 7, rot: 12, c: '#95E84B', sc: [0.07, 0.58], f: { side: -1, ex: .12, ey: .63, ox: -.25, oy: .63, lift: 56, shove: 18, rl: 30, shrink: .26, tb: 1.14 } },
  { d: .38, ax: .75, ay: -.45, spin: 3, rot: -6.1, c: '#6BAAF8', sc: [0.55, 0.86], f: { side: -1, ex: .12, ey: .17, ox: -.25, oy: .17, lift: 48, shove: 20, rl: 30, shrink: .26, tb: 1.34 } },
  { d: .64, ax: 1.1, ay: .35, spin: 5, rot: 8.5, c: '#ED7BF5', sc: [0.88, 0.74], f: { side: 1, ex: .94, ey: .85, ox: 1.25, oy: .85, lift: 44, shove: 24, rl: 30, shrink: .26, tb: 1.2 } },
  { d: 1.18, ax: -.3, ay: 1.2, spin: -9, rot: -11.3, c: '#EF7652', sc: [0.93, 0.34], f: { side: 1, ex: .88, ey: .63, ox: 1.25, oy: .63, lift: 40, shove: 22, rl: 30, shrink: .26, tb: 1.1 } },
  { d: .48, ax: -.8, ay: .38, spin: -3, rot: 6.4, c: '#6BAAF8', sc: [0.74, 0.16], f: { side: 1, ex: .94, ey: .40, ox: 1.25, oy: .40, lift: 68, shove: 18, rl: 30, shrink: .26, tb: 1.58 } },
  { d: .92, ax: 1, ay: -.25, spin: -8, rot: -16, c: '#95E84B', sc: [0.42, 0.14], f: { side: 1, ex: .88, ey: .17, ox: 1.25, oy: .17, lift: 60, shove: 20, rl: 30, shrink: .26, tb: 1.5 } },
] as const;

const easeInOut = (t: number) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export function EmojiField({
  emojis,
  maniId,
  plansId,
  contactId,
  heroId,
  footerId,
}: {
  emojis: HeroEmoji[];
  maniId: string;
  plansId: string;
  contactId: string;
  heroId: string;
  footerId: string;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const badge = badgeRef.current;
    // v5.1: el wipe vive adentro del hero (#top .wipe), detrás del contenido.
    const wipe = document.querySelector<HTMLElement>(`#${heroId} .wipe`);
    if (!layer || !badge || !wipe || !motionOn()) return;

    const els = [...layer.querySelectorAll<HTMLElement>('[data-obj]')];
    const items = els.map((el, i) => {
      const cfg = CFG[i % CFG.length]!;
      const rot = el.querySelector<HTMLElement>('.rot');
      if (rot) rot.style.transform = `rotate(${cfg.rot}deg)`;
      return {
        el, i, cfg, x: 0, y: 0, vx: 0, vy: 0, rz: 0, vrz: 0, fl: 0, sx: 0, sy: 0, ss: 1, idle: 1,
        phase: i * .8, spring: .06, damping: .86, mass: 1, tag: 0,
        tagEl: el.querySelector<HTMLElement>('.otag'),
      };
    });

    const mani = document.getElementById(maniId);
    const plans = document.getElementById(plansId);
    const mtx = document.getElementById('mtext');
    const contact = document.getElementById(contactId);
    const hero = document.getElementById(heroId);
    const footer = document.getElementById(footerId);
    const loopEl = document.getElementById('loop');

    const P = { x: 0, y: 0, vx: 0, vy: 0, cx: -999, cy: -999, active: false };
    const bd = { x: 0, y: 0, s: .65, ts: .65, o: 0, to: 0, r: 0 };
    let hovered: (typeof items)[number] | null = null;
    let sHero = 1, last = performance.now(), prog = 0;

    // Pausa: la física solo corre si el hero/manifiesto o el footer/loop están cerca de la pantalla.
    let nearTop = true, nearFoot = false;
    const inView = (n: HTMLElement | null) => {
      if (!n) return false;
      const r = n.getBoundingClientRect(), vh = innerHeight;
      return r.bottom > -vh * .5 && r.top < vh * 1.5;
    };
    const io = new IntersectionObserver(() => {
      nearTop = inView(hero) || inView(mani);
      nearFoot = inView(contact) || inView(footer) || inView(loopEl);
    }, { rootMargin: '50% 0px 50% 0px' });
    [mani, hero, footer, loopEl, contact].forEach((n) => n && io.observe(n));

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return; // en touch no hay física de cursor
      const nx = e.clientX / innerWidth * 2 - 1, ny = e.clientY / innerHeight * 2 - 1;
      P.vx = nx - P.x; P.vy = ny - P.y; P.x = nx; P.y = ny; P.cx = e.clientX; P.cy = e.clientY; P.active = true;
    };
    const onLeave = () => { P.active = false; };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    const offs: (() => void)[] = [];
    items.forEach((it) => {
      const enter = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        hovered = it; it.el.classList.add('is-h');
        badge.textContent = it.el.dataset.label || ''; bd.ts = 1; bd.to = 1;
        if (prog < .12) {
          const r = it.el.getBoundingClientRect();
          wipe.classList.remove('off');
          wipe.style.setProperty('--wc', it.cfg.c);
          wipe.style.setProperty('--wx', `${r.left + r.width / 2}px`);
          wipe.style.setProperty('--wy', `${r.top + r.height / 2}px`);
          wipe.classList.remove('on'); void wipe.offsetWidth; wipe.classList.add('on');
        }
      };
      const leave = () => {
        if (hovered === it) hovered = null;
        it.el.classList.remove('is-h'); bd.ts = .65; bd.to = 0;
        wipe.classList.add('off');
        window.setTimeout(() => { if (!hovered) wipe.classList.remove('on'); }, 320);
      };
      // Anclas internas: scroll suave como en la v4 (sin cambiar la URL de golpe).
      const click = (e: MouseEvent) => {
        const href = it.el.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        const t = document.querySelector(href);
        if (!t) return;
        e.preventDefault();
        t.scrollIntoView({ behavior: 'smooth' });
        history.replaceState(null, '', href);
      };
      it.el.addEventListener('pointerenter', enter);
      it.el.addEventListener('pointerleave', leave);
      it.el.addEventListener('click', click);
      offs.push(() => {
        it.el.removeEventListener('pointerenter', enter);
        it.el.removeEventListener('pointerleave', leave);
        it.el.removeEventListener('click', click);
      });
    });

    let paused = false;
    const step = (t: number) => {
      const delta = clamp((t - last) / 16.67, .2, 3); last = t;
      if (!nearTop && !nearFoot) {
        if (!paused) { paused = true; layer.style.visibility = 'hidden'; }
        return;
      }
      if (paused) { paused = false; layer.style.visibility = ''; }
      const sec = t / 1000;
      const vw = innerWidth, vh = Math.min(innerHeight, 1100);
      if (mani) { const r = mani.getBoundingClientRect(); prog = clamp((vh - r.top) / Math.max(1, r.height + vh * .24), 0, 1); }
      let fp = prog;
      let foot = false, kk = 0, loopT = 0;
      if (contact) {
        // v5.1: el modo footer empieza apenas el contacto sale por arriba de 100vh − 40 px.
        foot = innerHeight - 40 > contact.getBoundingClientRect().bottom;
        if (foot) { fp = 0; if (loopEl) { loopT = loopEl.getBoundingClientRect().top; kk = 1; } }
      }
      prog = fp;
      if (prog > .05 && wipe.classList.contains('on') && !wipe.classList.contains('off')) {
        wipe.classList.add('off'); window.setTimeout(() => wipe.classList.remove('on'), 320);
      }
      // v5: se abren a los costados apenas el texto del manifiesto se acerca a la línea de pintado
      // (pre), y salen de pantalla cuando llegan los planes (no por el avance del manifiesto).
      const H = innerHeight, line = H * .62;
      const mTop = mtx ? mtx.getBoundingClientRect().top : 1e9;
      const pre = clamp((line - mTop + H * .5) / (H * .5), 0, 1);
      const plTop = plans ? plans.getBoundingClientRect().top : 1e9;
      const pressure = easeInOut(clamp((fp - .02) / .28, 0, 1));
      const sideBase = easeInOut(Math.max(clamp((fp - .11) / .63, 0, 1), pre));
      // En mobile el manifiesto es mucho más largo que la pantalla: además salen con el avance del
      // manifiesto (regla v4) para no quedar encima de los pilares. Decisión de mobile, ver ESTADO.md.
      const exitPl = clamp((H * .7 - plTop) / (H * .4), 0, 1);
      const exitT = easeOutCubic(innerWidth < 768 ? Math.max(exitPl, clamp((fp - .70) / .30, 0, 1)) : exitPl);
      const readL = easeOutCubic(clamp((fp - .22) / .18, 0, 1));
      sHero += (clamp(1 - fp / .08, 0, 1) - sHero) * .14 * delta;

      for (const it of items) {
        const f = it.cfg.f, h = it.el.offsetWidth / 2;
        const bx = it.el.offsetLeft + h, by = it.el.offsetTop + h;
        const side = clamp(sideBase * f.tb, 0, 1);
        const lx = bx + f.side * f.shove * pressure, ly = by - f.lift * pressure;
        const tx = lerp(lx, vw * f.ex, side), ty = lerp(ly, vh * f.ey, side);
        const fx = lerp(tx, vw * f.ox, exitT), fy = lerp(ty, vh * f.oy, exitT) - f.rl * readL * (1 - exitT * .35);
        const ds = (1 - exitT * .8) * (.15 + side * .85);
        const dx = Math.sin(t / 760 + it.phase + fp * 6.4) * (4 + it.cfg.d * 2.2) * ds;
        const dy = Math.cos(t / 930 + it.phase * .9 + fp * 4.8) * (2.4 + it.cfg.d * 1.6) * ds;
        let tsx = fx - bx + dx, tsy = fy - by + dy;
        let tss = 1 - pressure * .012 - side * f.shrink * .72 - exitT * f.shrink * .28;
        if (foot) {
          // v5.1: bajan pegados al hero repetido del loop; si eso los dejaría fuera de pantalla, quedan
          // "estacionados" abajo (escala .8, balanceo leve) hasta que el loop sube y los acomoda.
          const lt = Math.max(loopT, 0), park = Math.max(lt + 220, vh - 120) + (by - 280) * .25;
          const cy = Math.min(by + lt, park), parked = by + lt > park;
          tsx = Math.sin(t / 700 + it.phase) * (parked ? 8 : 0);
          tsy = cy - by + Math.cos(t / 820 + it.phase) * (parked ? 6 : 0);
          tss = parked ? .8 : 1;
        }
        const sm = foot ? .16 : .075;
        it.sx += (tsx - it.sx) * sm * delta; it.sy += (tsy - it.sy) * sm * delta; it.ss += (tss - it.ss) * .07 * delta;
      }
      for (const it of items) {
        const h = it.el.offsetWidth / 2;
        const active = P.active && prog < .3, strength = 13 * it.cfg.d;
        const orbit = active ? Math.sin(sec * (.75 + it.cfg.d * .18) + it.phase) : 0;
        const drift = active ? Math.cos(sec * (.62 + it.cfg.d * .12) + it.phase) : 0;
        let rx = 0, ry = 0;
        const cx = it.el.offsetLeft + h + it.x + it.sx, cy = it.el.offsetTop + h + it.y + it.sy;
        for (const o of items) {
          if (o === it) continue;
          const oh = o.el.offsetWidth / 2;
          const ox = o.el.offsetLeft + oh + o.x + o.sx, oy = o.el.offsetTop + oh + o.y + o.sy;
          const ddx = cx - ox, ddy = cy - oy, dist = Math.hypot(ddx, ddy) || 1, lim = (h * it.ss + oh * o.ss) * .62;
          if (lim > dist) { const fo = ((lim - dist) / lim) ** 2; rx += ddx / dist * fo * 1.8; ry += ddy / dist * fo * 1.8; }
        }
        if (active) {
          const ddx = cx - P.cx, ddy = cy - P.cy, dist = Math.hypot(ddx, ddy) || 1;
          const fo = clamp(1 - dist / 320, 0, 1) ** 1.75; rx += ddx / dist * fo * 18 * it.cfg.d; ry += ddy / dist * fo * 18 * it.cfg.d;
        }
        const tX = active ? P.x * strength * it.cfg.ax + orbit * it.cfg.d * 1.6 + P.vx * it.cfg.ay * 38 + rx : rx;
        const tY = active ? P.y * strength * it.cfg.ay + drift * it.cfg.d * 2 - P.vy * it.cfg.ax * 38 + ry : ry;
        it.vx = (it.vx + (tX - it.x) * it.spring / it.mass) * it.damping;
        it.vy = (it.vy + (tY - it.y) * it.spring / it.mass) * it.damping;
        it.x += it.vx * delta; it.y += it.vy * delta;
        const rT = (P.x - P.y) * it.cfg.spin * .42 * (active ? 1 : 0) + (it.vx - it.vy) * .045 + P.vx * it.cfg.spin * 1.8;
        it.vrz = (it.vrz + (rT - it.rz) * .035) * .84; it.rz += it.vrz * delta;
        it.fl += ((active ? Math.sin(sec * 1.3 + it.phase) * it.cfg.d * 1.1 : 0) - it.fl) * .08;
        it.idle += ((active ? 0 : 1) - it.idle) * .06 * delta;
        const m = it.idle * sHero, reach = Math.max(it.cfg.d, .8);
        const ix = Math.sin(sec * (.9 + it.cfg.d * .2) + it.phase) * 9 * reach * m;
        const iy = Math.cos(sec * (.82 + it.cfg.d * .16) + it.phase) * 11 * reach * m;
        const irz = Math.sin(sec * .7 + it.phase) * it.cfg.spin * .32 * m;
        const st = it.el.style;
        st.setProperty('--tx', `${(it.x + ix).toFixed(2)}px`); st.setProperty('--ty', `${(it.y + iy).toFixed(2)}px`);
        st.setProperty('--sx', `${it.sx.toFixed(2)}px`); st.setProperty('--sy', `${it.sy.toFixed(2)}px`);
        st.setProperty('--ss', it.ss.toFixed(4)); st.setProperty('--rz', `${(it.rz + irz).toFixed(3)}deg`);
        st.setProperty('--fl', `${it.fl.toFixed(2)}px`);
        const tgT = foot ? 1 - kk * 1.5 : 0;
        it.tag += (clamp(tgT, 0, 1) - it.tag) * .12 * delta;
        st.setProperty('--tag', it.tag.toFixed(3));
      }
      P.vx *= .9; P.vy *= .9;
      if (bd.o > .002 || bd.to > 0) {
        bd.x += (P.cx + 18 - bd.x) * .18 * delta; bd.y += (P.cy + 22 - bd.y) * .18 * delta;
        bd.s += (bd.ts - bd.s) * .16 * delta; bd.o += (bd.to - bd.o) * .2 * delta; bd.r += ((P.vx * 120) - bd.r) * .1 * delta;
        badge.style.transform = `translate3d(${bd.x.toFixed(1)}px,${bd.y.toFixed(1)}px,0) scale(${bd.s.toFixed(3)}) rotate(${clamp(bd.r, -12, 12).toFixed(2)}deg)`;
        badge.style.opacity = bd.o.toFixed(3);
      }
    };
    const unsub = subscribe(step);
    return () => {
      unsub(); io.disconnect(); offs.forEach((f) => f());
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [maniId, plansId, contactId, heroId, footerId]);

  return (
    <>
      <div ref={layerRef} className="vlayer">
        {emojis.map((e, i) => {
          const inner = (
            <>
              <span className="rot">
                <span className="spr2">
                  <span className="em" role="img" aria-label={e.name}>{e.char}</span>
                </span>
              </span>
              {e.href ? <span className="otag" aria-hidden="true">{e.tag}</span> : null}
            </>
          );
          return e.href ? (
            <a key={i} href={e.href} className="obj" data-obj="" data-i={i} data-label={e.badge} aria-label={e.linkLabel}>
              {inner}
            </a>
          ) : (
            <span key={i} className="obj" data-obj="" data-i={i} data-label={e.badge}>
              {inner}
            </span>
          );
        })}
      </div>
      <div ref={badgeRef} className="badge" aria-hidden="true" />
    </>
  );
}
