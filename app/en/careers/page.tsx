import type { Metadata } from 'next';
import { CareersPage } from '@/components/page/CareersPage';
import { JsonLd } from '@/components/JsonLd';
import { CAREERS } from '@/content/careers';
import { breadcrumbSchema } from '@/lib/schema';
import { absoluteUrl, hreflangFor, pathFor } from '@/lib/urls';
import { SITE } from '@/lib/site';

const LOCALE = 'en' as const;
const PATH = ['careers'];
const CANONICAL = pathFor(LOCALE, PATH);
const { meta, name } = CAREERS[LOCALE];

export const metadata: Metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: CANONICAL, languages: hreflangFor(PATH, true) },
  openGraph: {
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: 'Somos Kosmos' }],
    title: meta.ogTitle,
    description: meta.ogDescription,
    url: absoluteUrl(CANONICAL),
    locale: SITE.ogLocale.en,
    type: 'website',
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Somos Kosmos', path: pathFor(LOCALE, []) },
          { name, path: CANONICAL },
        ])}
      />
      <CareersPage locale={LOCALE} />
    </>
  );
}
