import './case.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema } from '@/lib/schema';
import { absoluteUrl, pathFor, hreflangFor } from '@/lib/urls';
import { SITE, type Locale } from '@/lib/site';
import { projects } from '@/content/projects';
import { caseText } from '@/content/case-studies';
import { small, smallSrcSet } from '@/lib/images';
import { CasesWall, type WallItem } from './CasesWall';
import { CaseFooter } from './CaseFooter';
import { SUCCESS, projectName } from './CaseStudy';

// Muro de casos (/project/ y /en/project/, nuevas en la v5.1). Diseño: design/coti-v5/Casos-standalone.html.
// El HTML trae el H1 y la lista de todos los casos con enlace (lo leen buscadores, IAs, lectores de pantalla
// y quien no tiene JS). Con JS + movimiento + WebGL, CasesWall monta la esfera de Coti a pantalla completa
// y la lista queda solo para lectores de pantalla y teclado (se muestra al enfocarla).

const T = {
  es: {
    title: 'Casos de éxito y proyectos de diseño web y branding',
    h1: 'Casos de éxito',
    description: 'Webs, marcas y proyectos de Somos Kosmos: MareBoats, Nude, Calmo, The Red Guild, Security Alliance y más. Mirá qué hicimos en cada uno.',
    hintL: 'arrastrá o scrolleá para explorar', success: 'caso de éxito', project: 'proyecto',
    count: (s: number, p: number) => `${s} casos de éxito · ${p} proyectos`,
    did: 'Qué hicimos:', open: 'Ver caso completo →', close: 'Cerrar', listLabel: 'Todos los casos',
  },
  en: {
    title: 'Success stories and web design and branding projects',
    h1: 'Our work',
    description: 'Websites, brands and projects by Somos Kosmos: MareBoats, Nude, Calmo, The Red Guild, Security Alliance and more. See what we did for each one.',
    hintL: 'drag or scroll to explore', success: 'success story', project: 'project',
    count: (s: number, p: number) => `${s} success stories · ${p} projects`,
    did: 'What we did:', open: 'See the full case →', close: 'Close', listLabel: 'All work',
  },
} as const;

// Color de fondo por caso (los de la mesa de Coti; los que no estaban, de la paleta).
const COLOR: Record<string, string> = {
  mareboats: '#6BAAF8', calmo: '#95E84B', ethperience: '#ED7BF5', nude: '#ED7BF5', orbita: '#EF7652', pancito: '#EF7652',
  'the-red-guild': '#EF7652', 'security-alliance': '#6BAAF8', deltarowling: '#6BAAF8', 'fede-garcia': '#95E84B', skyshot: '#ED7BF5',
};
// Tarjetas extra con emoji de la mesa (MareBoats ⛵ y Nude 🌿).
const EMOJI: [string, string, string][] = [['mareboats', '⛵', '#6BAAF8'], ['nude', '🌿', '#95E84B']];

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
  const item = (slug: string): WallItem => {
    const p = list.find((x) => x.slug === slug)!;
    const s = SUCCESS.has(slug);
    return { n: projectName(p, locale), k: s ? t.success : t.project, success: s, img: p.image ? small(p.image) : undefined, c: COLOR[slug] ?? '#95E84B', href: pathFor(locale, ['project', slug]), tags: caseText(slug, locale)!.tags };
  };
  const items: WallItem[] = [
    ...list.map((p) => item(p.slug)),
    ...EMOJI.map(([slug, e, c]) => ({ ...item(slug), img: undefined, e, c })),
  ];
  const nSuccess = list.filter((p) => SUCCESS.has(p.slug)).length;
  const canonical = pathFor(locale, ['project']);
  return (
    <div className="cs wall">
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
      <Header locale={locale} variant="overlay" active="cases" />
      <main>
        <CasesWall items={items} copy={{ did: t.did, open: t.open, close: t.close, success: t.success }} />
        <p className="wall-hint wall-hl" aria-hidden="true">{t.hintL}</p>
        <p className="wall-hint wall-hr">{t.count(nSuccess, list.length - nSuccess)}</p>
        <div className="wall-list">
          <h1>{t.h1}</h1>
          <ul aria-label={t.listLabel}>
            {list.map((p) => {
              const tx = caseText(p.slug, locale)!;
              return (
                <li key={p.slug}>
                  <Link href={pathFor(locale, ['project', p.slug])} className="cs-mc wall-li">
                    {p.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} srcSet={smallSrcSet(p.image)} sizes="(min-width: 1100px) 33vw, (min-width: 700px) 50vw, 100vw" alt="" loading="lazy" decoding="async" />
                    ) : null}
                    <span>{projectName(p, locale)} <i>{SUCCESS.has(p.slug) ? t.success : t.project}</i></span>
                  </Link>
                  <p className="wall-lead">{tx.lead}</p>
                </li>
              );
            })}
          </ul>
          <CaseFooter locale={locale} />
        </div>
      </main>
    </div>
  );
}
