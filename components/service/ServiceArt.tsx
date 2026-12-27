'use client';

import { useEffect, useRef } from 'react';
import type { ServiceSlug } from '@/content/services';
import { initServiceArt } from './service-art';

/** Ilustración de píxeles de cada servicio (decorativa). Ocupa toda su zona y sale al corte; la dibuja service-art.ts. */
export function ServiceArt({ slug }: { slug: ServiceSlug }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? initServiceArt(ref.current, slug) : undefined), [slug]);
  return <div className="sv-art" aria-hidden="true"><canvas ref={ref} /></div>;
}
