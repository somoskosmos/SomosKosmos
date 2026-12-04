import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';
import { absoluteUrl, pathFor } from '@/lib/urls';
import { projects } from '@/content/projects';

export const dynamic = 'force-static';

const LAST = '2026-10-26';
const V51 = '2026-12-04'; // muro de casos, casos en EN y plantilla nueva (v5.1)

export default function sitemap(): MetadataRoute.Sitemap {
  const esRoutes: { path: string[]; priority?: number }[] = [
    { path: [], priority: 1 },
    { path: ['services', 'websites'], priority: 0.9 },
    { path: ['services', 'branding'], priority: 0.9 },
    { path: ['services', 'systems-automation'], priority: 0.9 },
    { path: ['services', 'content-motion'], priority: 0.9 },
    { path: ['project'], priority: 0.7 },
    { path: ['brief'], priority: 0.7 },
    { path: ['privacidad'], priority: 0.3 },
  ];
  const enRoutes: { path: string[]; priority?: number }[] = [
    { path: [], priority: 0.9 },
    { path: ['services', 'websites'], priority: 0.8 },
    { path: ['services', 'branding'], priority: 0.8 },
    { path: ['services', 'systems-automation'], priority: 0.8 },
    { path: ['services', 'content-motion'], priority: 0.8 },
    { path: ['project'], priority: 0.6 },
  ];

  const es = esRoutes.map(({ path, priority }) => ({
    url: absoluteUrl(pathFor('es', path)),
    lastModified: LAST,
    changeFrequency: 'monthly' as const,
    priority,
  }));
  const en = enRoutes.map(({ path, priority }) => ({
    url: absoluteUrl(pathFor('en', path)),
    lastModified: LAST,
    changeFrequency: 'monthly' as const,
    priority,
  }));
  const casos = projects
    .filter((p) => !p.hiddenFromSitemap)
    .flatMap((p) => (['es', 'en'] as const).map((l) => ({
      url: absoluteUrl(pathFor(l, ['project', p.slug])),
      lastModified: V51,
      changeFrequency: 'yearly' as const,
      priority: l === 'es' ? 0.6 : 0.5,
    })));

  // Mantiene referencia a SITE.url para evitar imports huérfanos
  void SITE;

  return [...es, ...en, ...casos];
}
