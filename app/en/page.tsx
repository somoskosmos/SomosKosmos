import type { Metadata } from 'next';
import { HomeKosmos } from '@/components/home/kosmos/HomeKosmos';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema } from '@/lib/schema';
import { absoluteUrl, pathFor, hreflangFor } from '@/lib/urls';
import { SITE } from '@/lib/site';
import { KOSMOS_HOME } from '@/content/home-kosmos';

const LOCALE = 'en' as const;
const PATH: string[] = [];
const CANONICAL = pathFor(LOCALE, PATH);
const C = KOSMOS_HOME[LOCALE];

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
    locale: SITE.ogLocale.en,
    alternateLocale: [SITE.ogLocale.es],
    type: 'website',
  },
};

export default function HomeEN() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Somos Kosmos', path: CANONICAL }])} />
      <HomeKosmos c={C} />
    </>
  );
}
