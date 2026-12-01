import type { Metadata } from 'next';
import { HomeV4 } from '@/components/home/HomeV4';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema, faqSchema } from '@/lib/schema';
import { absoluteUrl, pathFor, hreflangFor } from '@/lib/urls';
import { SITE } from '@/lib/site';
import { HOME } from '@/content/home';

const LOCALE = 'es' as const;
const PATH: string[] = [];
const CANONICAL = pathFor(LOCALE, PATH);
const C = HOME[LOCALE];

export const metadata: Metadata = {
  title: { absolute: C.meta.title },
  description: C.meta.description,
  alternates: {
    canonical: CANONICAL,
    languages: hreflangFor(PATH, true),
  },
  openGraph: {
    title: C.meta.ogTitle,
    description: C.meta.ogDescription,
    url: absoluteUrl(CANONICAL),
    locale: SITE.ogLocale.es,
    alternateLocale: [SITE.ogLocale.en],
    type: 'website',
  },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Somos Kosmos', path: CANONICAL }])} />
      <JsonLd data={faqSchema(C.faq.items, 'es')} />
      <HomeV4 c={C} />
    </>
  );
}
