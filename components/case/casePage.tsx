import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema, creativeWorkSchema } from '@/lib/schema';
import { absoluteUrl, pathFor, hreflangFor } from '@/lib/urls';
import { SITE, type Locale } from '@/lib/site';
import { projects, getProject } from '@/content/projects';
import { caseText } from '@/content/case-studies';
import { projectName } from './CaseStudy';
import { CaseKosmos } from './CaseKosmos';

// Páginas de caso en ES (/project/<slug>/, URLs existentes) y EN (/en/project/<slug>/, nuevas en la v5.1).
// Misma plantilla y mismos datos; el EN usa los textos en inglés del sitio anterior.
// Diseño: CaseKosmos (lenguaje de la home nueva, dic 2026). La plantilla anterior (CaseStudy) se conserva.

const L = {
  es: { title: (n: string) => `${n}: caso de estudio`, home: 'Somos Kosmos', wall: 'Casos de éxito' },
  en: { title: (n: string) => `${n}: case study`, home: 'Somos Kosmos', wall: 'Work' },
} as const;

export const caseParams = () => projects.filter((p) => caseText(p.slug, 'es')).map((p) => ({ slug: p.slug }));

export function caseMetadata(slug: string, locale: Locale): Metadata {
  const project = getProject(slug);
  const text = caseText(slug, locale);
  if (!project || !text) return {};
  const path = ['project', project.slug];
  const canonical = pathFor(locale, path);
  const name = projectName(project, locale);
  const title = L[locale].title(name);
  const description = locale === 'en' ? project.summaryEN ?? project.summary : project.summary;
  return {
    title,
    description,
    alternates: { canonical, languages: hreflangFor(path, true) },
    openGraph: {
      title: `${title} — Somos Kosmos`,
      description: text.lead,
      url: absoluteUrl(canonical),
      locale: SITE.ogLocale[locale],
      type: 'article',
      images: project.image ? [{ url: project.image, alt: name }] : [{ url: SITE.ogImage }],
    },
  };
}

export function CasePage({ slug, locale }: { slug: string; locale: Locale }) {
  const project = getProject(slug);
  const text = caseText(slug, locale);
  if (!project || !text) notFound();
  const canonical = pathFor(locale, ['project', project.slug]);
  const name = projectName(project, locale);
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: L[locale].home, path: pathFor(locale) },
          { name: L[locale].wall, path: pathFor(locale, ['project']) },
          { name, path: canonical },
        ])}
      />
      <JsonLd
        data={creativeWorkSchema({
          name,
          description: locale === 'en' ? project.summaryEN ?? project.summary : project.summary,
          url: canonical,
          image: project.image,
        })}
      />
      <CaseKosmos project={project} text={text} locale={locale} />
    </>
  );
}
