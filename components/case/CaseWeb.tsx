'use client';

import { useEffect, useRef, useState } from 'react';
import type { CaseMedia } from './case-media';

// La web del cliente recorriéndose sola, en loop y sin sonido, sobre un color de su marca.
// El video se pide recién cuando el bloque está por entrar en pantalla y se frena al salir.
// Con movimiento reducido (o sin JS) queda la imagen fija y el video solo arranca si la persona lo pide.
export function CaseWeb({ web, alt, play, pause }: { web: NonNullable<CaseMedia['web']>; alt: string; play: string; pause: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const wanted = useRef(true);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);

  const start = () => {
    const v = ref.current;
    if (!v) return;
    if (!v.src) v.src = matchMedia('(max-width: 767px)').matches ? web.mobile.video : web.desktop.video;
    // el navegador puede no dejarlo arrancar solo (ej. ahorro de batería): queda la imagen fija
    v.play().catch(() => undefined);
  };

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    setReady(true);
    wanted.current = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => {
      if (e!.isIntersecting && wanted.current) start();
      else v.pause();
    }, { rootMargin: '200px 0px' });
    io.observe(v);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="kc-web-stage" style={{ background: web.color }}>
      <div className="kc-web-win">
        <picture>
          <source media="(max-width: 767px)" srcSet={web.mobile.poster} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={web.desktop.poster} alt={alt} loading="lazy" decoding="async" />
        </picture>
        <video
          ref={ref} className={started ? 'on' : undefined} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
          onPlaying={() => { setPlaying(true); setStarted(true); }} onPause={() => setPlaying(false)}
        />
      </div>
      {ready ? (
        <button type="button" className="kc-web-btn" onClick={() => { wanted.current = !playing; if (playing) ref.current?.pause(); else start(); }}>
          {playing ? pause : play}
        </button>
      ) : null}
    </div>
  );
}
