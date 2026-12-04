import './case.css';
import Link from 'next/link';
import { Header } from '@/components/Header';
import type { Locale } from '@/lib/site';
import { pathFor } from '@/lib/urls';
import type { ProjectCase } from '@/content/projects';
import { projects } from '@/content/projects';
import type { CaseText } from '@/content/case-studies';
import { CaseFx } from './CaseFx';
import { smallSrcSet } from '@/lib/images';
import { CaseFooter } from './CaseFooter';

// Plantilla de caso de Coti (design/coti-v5/Caso-Nude-standalone.html; con otro cliente:
// Caso-MareBoats-standalone.html). Server component: todo el texto en el HTML exportado.
// Secciones: hero (chip, nombre, bajada, "Visitar web") · portada · la tarea · la idea · qué hicimos ·
// galería · la solución · el resultado · más casos · CTA. Sin métricas (no hay confirmadas): el bloque
// de 3 métricas del diseño no se renderiza. CaseFx agrega las animaciones al scrollear (JS, con
// html.motion); sin JS o con reduced-motion todo se ve completo y quieto.

// Casos de éxito (mesa "Casos" de Coti); el resto son "proyecto".
export const SUCCESS = new Set(['mareboats', 'nude']);

const T = {
  es: {
    visit: 'Visitar web ↗', task: 'la tarea', idea: 'la idea', did: 'qué hicimos', solution: 'la solución', result: 'el resultado',
    more: 'Más casos', success: 'caso de éxito', project: 'proyecto', cta: '¿Hacemos el tuyo?', start: 'Iniciar un proyecto →',
    cover: 'portada', image: 'imagen',
  },
  en: {
    visit: 'Visit website ↗', task: 'the brief', idea: 'the idea', did: 'what we did', solution: 'the solution', result: 'the result',
    more: 'More work', success: 'success story', project: 'project', cta: 'Shall we make yours?', start: 'Start a project →',
    cover: 'cover', image: 'image',
  },
} as const;

/** Nombre mostrado según idioma (en EN, nameEN si existe). */
export const projectName = (p: ProjectCase, locale: Locale) => (locale === 'en' ? p.nameEN ?? p.name : p.name);

/** Otros 5 casos para "Más casos": primero los casos de éxito, después los siguientes en orden. */
function moreCases(slug: string): ProjectCase[] {
  const i = projects.findIndex((p) => p.slug === slug);
  const rest = [...projects.slice(i + 1), ...projects.slice(0, i)];
  return [...rest.filter((p) => SUCCESS.has(p.slug)), ...rest.filter((p) => !SUCCESS.has(p.slug))].slice(0, 5);
}

/** Destino del CTA: en ES el brief; en EN el formulario de la home en inglés (/brief/ solo existe en ES). */
export const startHref = (locale: Locale) => (locale === 'en' ? `${pathFor('en')}#contact` : pathFor('es', ['brief']));

function Sec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="cs-sec">
      <h2 className="cs-lab"><span className="chip cs-chip">{label}</span></h2>
      {children}
    </section>
  );
}

export function CaseStudy({ project, text, locale }: { project: ProjectCase; text: CaseText; locale: Locale }) {
  const t = T[locale];
  const name = projectName(project, locale);
  const gallery = project.gallery ?? [];
  return (
    <div className="cs">
      <Header locale={locale} variant="overlay" active="cases" />
      <main>
        <section className="cs-hero">
          <span className="chip cs-chip cs-up">{text.kind}</span>
          {/* --len = letras de la palabra más larga: el tamaño baja si no entra en el ancho (ej. "MareBoats" a 360 px) */}
          <h1 className="cs-up" style={{ animationDelay: '.08s', '--len': Math.max(...name.split(' ').map((w) => w.length)) } as React.CSSProperties}>{name}</h1>
          <p className="cs-in2 cs-up" style={{ animationDelay: '.16s' }}>{text.lead}</p>
          {project.externalUrl ? (
            <a className="cs-visit cs-up" style={{ animationDelay: '.24s' }} href={project.externalUrl} target="_blank" rel="noopener noreferrer" data-event="case_visit">
              {t.visit}
            </a>
          ) : null}
        </section>

        {project.image ? (
          <div className="cs-cover" data-cfx="grow">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.image} alt={`${name}, ${t.cover}`} fetchPriority="high" decoding="async" />
          </div>
        ) : null}

        <Sec label={t.task}><p className="cs-big cs-rv">{text.task}</p></Sec>
        <Sec label={t.idea}><p className="cs-big cs-rv">{text.idea}</p></Sec>
        <Sec label={t.did}>
          <ul className="cs-tags">
            {text.tags.map((x) => <li key={x} className="cs-tag">{x}</li>)}
          </ul>
        </Sec>

        {gallery.length ? (
          <section className="cs-gal" aria-label={name}>
            {gallery.map((src, i) => (
              <figure key={src} className="cs-gi" data-cfx="rise">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`${name}, ${t.image} ${i + 1}`} loading="lazy" decoding="async" />
              </figure>
            ))}
          </section>
        ) : null}

        <Sec label={t.solution}>
          <p className="cs-big cs-rv">{text.solution}</p>
          {text.solutionItems?.length ? (
            <ul className="cs-items">
              {text.solutionItems.map((it) => (
                <li key={it.title}><h3>{it.title}</h3><p>{it.text}</p></li>
              ))}
            </ul>
          ) : null}
        </Sec>
        <Sec label={t.result}><p className="cs-big cs-rv">{text.result}</p></Sec>

        <section className="cs-more" aria-labelledby="cs-more-h2">
          <h2 id="cs-more-h2">{t.more}</h2>
          <div className="cs-strip">
            {moreCases(project.slug).map((p) => (
              <Link key={p.slug} className="cs-mc" href={pathFor(locale, ['project', p.slug])}>
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} srcSet={smallSrcSet(p.image)} sizes="(min-width: 700px) 520px, 80vw" alt="" loading="lazy" decoding="async" />
                ) : null}
                <span>{projectName(p, locale)} <i>{SUCCESS.has(p.slug) ? t.success : t.project}</i></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="cs-cta">
          <h2>{t.cta}</h2>
          <a href={startHref(locale)} data-cta="case" data-event="brief_click">{t.start}</a>
        </section>
      </main>
      <CaseFooter locale={locale} />
      <CaseFx />
    </div>
  );
}

