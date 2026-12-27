import '@/components/service/service.css';
import type React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { KosmosPage, PageHero } from '@/components/page/KosmosPage';
import { Square } from '@/components/home/kosmos/HomeKosmos';
import { KOSMOS_HOME } from '@/content/home-kosmos';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema } from '@/lib/schema';
import { absoluteUrl, pathFor, hreflangFor } from '@/lib/urls';
import { SITE, type Locale } from '@/lib/site';
import { projects } from '@/content/projects';
import { caseText } from '@/content/case-studies';
import { SUCCESS, projectName } from './CaseStudy';

// Todos los proyectos (/project/ y /en/project/) con el lenguaje de la home: arriba, los que ya tienen imágenes nuevas
// (la misma selección de la home); abajo, el resto en una lista. Todos con enlace a su caso.

const T = {
  es: {
    title: 'Casos de éxito y proyectos de diseño web y branding',
    h1: 'Casos de éxito',
    description: 'Webs, marcas y proyectos de Somos Kosmos: MareBoats, Nude, Calmo, The Red Guild, Security Alliance y más. Mirá qué hicimos en cada uno.',
    label: 'Proyectos', selected: 'Destacados', more: 'Más proyectos',
  },
  en: {
    title: 'Success stories and web design and branding projects',
    h1: 'Our work',
    description: 'Websites, brands and projects by Somos Kosmos: MareBoats, Nude, Calmo, The Red Guild, Security Alliance and more. See what we did for each one.',
    label: 'Projects', selected: 'Featured', more: 'More projects',
  },
} as const;

export function wallMetadata(locale: Locale): Metadata {
  const t = T[locale];
  const canonical = pathFor(locale, ['project']);
  return {
    title: t.title,
    description: t.description,
    alternates: { canonical, languages: hreflangFor(['project'], true) },
    openGraph: { title: `${t.title} — Somos Kosmos`, description: t.description, url: absoluteUrl(canonical), locale: SITE.ogLocale[locale], type: 'website', images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: 'Somos Kosmos' }] },
  };
}

export function CasesWallPage({ locale }: { locale: Locale }) {
  const t = T[locale];
  const list = [...projects.filter((p) => SUCCESS.has(p.slug)), ...projects.filter((p) => !SUCCESS.has(p.slug))].filter((p) => caseText(p.slug, locale));
  const featured = KOSMOS_HOME[locale].work.items;
  const more = list.filter((p) => !featured.some((f) => f.slug === p.slug));
  const canonical = pathFor(locale, ['project']);
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'Somos Kosmos', path: pathFor(locale) }, { name: t.h1, path: canonical }])} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: t.h1,
          description: t.description,
          url: absoluteUrl(canonical),
          inLanguage: locale,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: projectName(p, locale), url: absoluteUrl(pathFor(locale, ['project', p.slug])) })),
          },
        }}
      />
      <KosmosPage locale={locale} path={['project']}>
        <main>
          <PageHero label={t.label} title={t.h1} />

          <section className="ks-sec" aria-labelledby="sel-h">
            <h2 id="sel-h" className="ks-label kp-label" data-reveal=""><Square />{t.selected}</h2>
            <ul className="ks-work">
              {featured.map((p, i) => (
                <li key={p.slug} data-reveal="" className="ks-rv-case" style={{ '--d': i % 3 } as React.CSSProperties}>
                  <Link href={pathFor(locale, ['project', p.slug])} className="ks-case">
                    <h3 className="ks-case-name">{p.name}</h3>
                    <span className="ks-case-img">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt={p.alt} loading="lazy" decoding="async" width={1200} height={900} />
                    </span>
                    <span className="ks-case-meta">
                      <span>{p.kind}</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="kc-block kp-more" aria-labelledby="more-h">
            <h2 id="more-h" className="ks-label" data-reveal=""><Square />{t.more}</h2>
            <div className="kc-block-body">
              <ul className="sv-rows">
                {more.map((p) => (
                  <li key={p.slug} data-reveal="">
                    <Link href={pathFor(locale, ['project', p.slug])}>
                      <h3>{projectName(p, locale)}</h3>
                      <p>{caseText(p.slug, locale)!.lead}</p>
                      <span className="sv-row-end" aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <div className="kc-gap" aria-hidden="true" />
        </main>
      </KosmosPage>
    </>
  );
}
