'use client';

import { useEffect, useRef } from 'react';
import { initServiceArt, type ArtSlug } from './service-art';

/** Ilustración de píxeles de cada servicio y de Careers (decorativa). Ocupa toda su zona y sale al corte; la dibuja service-art.ts. */
export function ServiceArt({ slug }: { slug: ArtSlug }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? initServiceArt(ref.current, slug) : undefined), [slug]);
  return <div className="sv-art" aria-hidden="true"><canvas ref={ref} /></div>;
}
