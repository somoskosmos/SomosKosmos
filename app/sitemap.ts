import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
import { absoluteUrl, pathFor } from '@/lib/urls';
import { projects } from '@/content/projects';

export const dynamic = 'force-static';

const LAST = '2026-10-26';
const KOSMOS = '2026-12-26'; // home y casos "Del caos a Kosmos", /en/brief/ y FAQ de diseño web

const SERVICIOS = '2026-12-27'; // páginas de servicio con el estilo de la home nueva

const CAREERS = '2026-12-30';

/** Páginas que cambiaron con la home nueva (ES y EN). */
const UPDATED = new Set(['', 'brief']);

export default function sitemap(): MetadataRoute.Sitemap {
  const esRoutes: { path: string[]; priority?: number }[] = [
    { path: [], priority: 1 },
    { path: ['services', 'websites'], priority: 0.9 },
    { path: ['services', 'branding'], priority: 0.9 },
    { path: ['services', 'systems-automation'], priority: 0.9 },
    { path: ['services', 'content-motion'], priority: 0.9 },
    { path: ['brief'], priority: 0.7 },
    { path: ['careers'], priority: 0.5 },
  ];
  const enRoutes: { path: string[]; priority?: number }[] = [
    { path: [], priority: 0.9 },
    { path: ['services', 'websites'], priority: 0.8 },
    { path: ['services', 'branding'], priority: 0.8 },
    { path: ['services', 'systems-automation'], priority: 0.8 },
    { path: ['services', 'content-motion'], priority: 0.8 },
    { path: ['brief'], priority: 0.6 },
    { path: ['careers'], priority: 0.5 },
  ];

  const lastModified = (path: string[]) => (path[0] === 'services' ? SERVICIOS : path[0] === 'careers' ? CAREERS : UPDATED.has(path.join('/')) ? KOSMOS : LAST);
  const es = esRoutes.map(({ path, priority }) => ({
    url: absoluteUrl(pathFor('es', path)),
    lastModified: lastModified(path),
    changeFrequency: 'monthly' as const,
    priority,
  }));
  const en = enRoutes.map(({ path, priority }) => ({
    url: absoluteUrl(pathFor('en', path)),
    lastModified: lastModified(path),
    changeFrequency: 'monthly' as const,
    priority,
  }));
  const casos = projects
    .filter((p) => !p.hiddenFromSitemap)
    .flatMap((p) => (['es', 'en'] as const).map((l) => ({
      url: absoluteUrl(pathFor(l, ['project', p.slug])),
      lastModified: KOSMOS,
      changeFrequency: 'yearly' as const,
      priority: l === 'es' ? 0.6 : 0.5,
    })));

  // Mantiene referencia a SITE.url para evitar imports huérfanos
  void SITE;

  return [...es, ...en, ...casos];
}
