import type { Metadata } from 'next';
import { SITE, type Locale } from './site';
import { absoluteUrl, hreflangFor, pathFor } from './urls';
import { breadcrumbSchema, faqSchema, serviceSchema } from './schema';
import type { ServiceSlug } from '@/content/services';
import { SERVICE_PAGES } from '@/content/services-kosmos';

// Metadata y datos estructurados de las páginas de servicio (ES y EN). Los textos están en content/services-kosmos.ts.

export function serviceMetadata(slug: ServiceSlug, locale: Locale): Metadata {
  const { meta } = SERVICE_PAGES[locale][slug];
  const path = ['services', slug];
  const canonical = pathFor(locale, path);
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical, languages: hreflangFor(path, true) },
    openGraph: {
      images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: 'Somos Kosmos' }],
      title: meta.ogTitle,
      description: meta.ogDescription,
      url: absoluteUrl(canonical),
      locale: SITE.ogLocale[locale],
      type: 'website',
    },
  };
}

export function serviceSchemas(slug: ServiceSlug, locale: Locale) {
  const c = SERVICE_PAGES[locale][slug];
  const url = pathFor(locale, ['services', slug]);
  return [
    breadcrumbSchema([
      { name: 'Somos Kosmos', path: pathFor(locale) },
      { name: locale === 'es' ? 'Servicios' : 'Services', path: pathFor(locale, ['services', 'websites']) },
      { name: c.schema.breadcrumb, path: url },
    ]),
    serviceSchema({ slug, name: c.schema.name, description: c.schema.description, url }),
    faqSchema(c.faq),
  ];
}
