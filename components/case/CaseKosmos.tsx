import './case-kosmos.css';
import '@/components/home/kosmos/kosmos.css';
import type React from 'react';
import Link from 'next/link';
import type { Locale } from '@/lib/site';
import { pathFor } from '@/lib/urls';
import type { ProjectCase } from '@/content/projects';
import { projects } from '@/content/projects';
import type { CaseText } from '@/content/case-studies';
import { caseText } from '@/content/case-studies';
import { KOSMOS_HOME } from '@/content/home-kosmos';
import { kosmosSans, kosmosMono } from '@/components/home/kosmos/fonts';
import { LangAuto } from '@/components/home/kosmos/LangAuto';
import { KosmosFx } from '@/components/home/kosmos/KosmosFx';
import { Band, Chars, KosmosFooter, KosmosHeader, Square } from '@/components/home/kosmos/HomeKosmos';
import { SUCCESS, projectName } from './CaseStudy';
import { CASE_MEDIA, type CaseImage } from './case-media';
import { CaseWeb } from './CaseWeb';
import { CaseLoader } from './CaseLoader';

// Caso de estudio con el lenguaje de la home nueva: grilla oscura de caracteres, marco de selección tipo Figma,
// textos que aparecen con el scroll, galería desestructurada y pasos de píxel entre bloques.
// Server component: todo el texto está en el HTML; las animaciones son decorativas (kosmos-fx).
// Solo usa los textos que ya tiene cada caso (content/case-studies.ts); no hay métricas inventadas.

const T = {
  es: {
    caseOf: 'caso', success: 'caso de éxito', project: 'proyecto', did: 'qué hicimos', web: 'web', visit: 'visitar web',
    task: 'la tarea', idea: 'la idea', gallery: 'el trabajo', solution: 'la solución', result: 'el resultado',
    next: 'siguiente caso', all: 'todos los casos', image: 'imagen', cover: 'portada', sections: 'Secciones del caso',
    site: 'la web', siteAlt: 'recorrido por la web', play: 'reproducir', pause: 'pausar',
  },
  en: {
    caseOf: 'case', success: 'success story', project: 'project', did: 'what we did', web: 'website', visit: 'visit website',
    task: 'the brief', idea: 'the idea', gallery: 'the work', solution: 'the solution', result: 'the result',
    next: 'next case', all: 'all work', image: 'image', cover: 'cover', sections: 'Case sections',
    site: 'the website', siteAlt: 'a walk through the website', play: 'play', pause: 'pause',
  },
} as const;

/** Casos que no se muestran como "siguiente" (fuera de la selección de la home). */
const HIDDEN_NEXT = new Set(['orbita', 'security-alliance']);

/** Siguiente caso: primero los casos de éxito, después el resto, en orden circular. */
function nextCase(slug: string): ProjectCase | undefined {
  const withText = projects.filter((p) => caseText(p.slug, 'es') && (p.slug === slug || !HIDDEN_NEXT.has(p.slug)));
  const i = withText.findIndex((p) => p.slug === slug);
  const rest = [...withText.slice(i + 1), ...withText.slice(0, i)];
  return rest.find((p) => SUCCESS.has(p.slug)) ?? rest[0];
}

/** Bloque de texto: etiqueta a la izquierda, texto grande a la derecha (en celu, uno abajo del otro). */
function Block({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <section id={id} className="kc-block" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="ks-label" data-reveal=""><Square />{label}</h2>
      <div className="kc-block-body">{children}</div>
    </section>
  );
}

export function CaseKosmos({ project, text, locale }: { project: ProjectCase; text: CaseText; locale: Locale }) {
  const t = T[locale];
  const c = KOSMOS_HOME[locale];
  const home = pathFor(locale);
  const name = projectName(project, locale);
  const media = CASE_MEDIA[project.slug];
  const cover = media?.cover ?? project.image;
  const gallery: CaseImage[] = media?.gallery ?? (project.gallery ?? []).map((src) => ({ src }));
  const web = (locale === 'en' ? media?.webEN : undefined) ?? media?.web;
  const next = nextCase(project.slug);
  const nextText = next ? caseText(next.slug, locale) : undefined;
  const nextImage = next ? CASE_MEDIA[next.slug]?.next ?? next.image : undefined;
  const ids = locale === 'es'
    ? { task: 'tarea', idea: 'idea', did: 'que-hicimos', gallery: 'trabajo', site: 'web', solution: 'solucion', result: 'resultado' }
    : { task: 'brief', idea: 'idea', did: 'what-we-did', gallery: 'work', site: 'website', solution: 'solution', result: 'result' };
  const nav = [
    [ids.task, t.task], [ids.idea, t.idea], [ids.did, t.did],
    ...(gallery.length ? [[ids.gallery, t.gallery]] : []),
    ...(web ? [[ids.site, t.site]] : []),
    [ids.solution, t.solution], [ids.result, t.result],
  ] as [string, string][];

  return (
    <div id="top" className={`ks kc ${kosmosSans.variable} ${kosmosMono.variable}`}>
      <KosmosHeader c={c} home={home} alt={pathFor(locale === 'es' ? 'en' : 'es', ['project', project.slug])} />
      <LangAuto />
      <CaseLoader slug={project.slug} />
      <KosmosFx />

      <main>
        {/* ——— Hero oscuro: el nombre del proyecto tomado como un objeto seleccionado ——— */}
        <section className="kc-hero" data-dark="" data-grid="">
          <canvas className="ks-foot-canvas" aria-hidden="true" />
          <p className="ks-label kc-kicker">
            <Square />
            <Link href={`${home}#${c.ids.work}`}>{t.all}</Link>
            <span aria-hidden="true">/</span>
            {SUCCESS.has(project.slug) ? t.success : t.project}
          </p>
          <div className="kc-sel">
            {/* --len = letras de la palabra más larga: el tamaño baja para que el nombre entre siempre en el ancho */}
            <h1 className="kc-name" data-reveal="" style={{ '--len': Math.max(...name.split(' ').map((w) => w.length)) } as React.CSSProperties}><Chars text={name} /></h1>
            <span className="kc-node kc-n1" aria-hidden="true" />
            <span className="kc-node kc-n2" aria-hidden="true" />
            <span className="kc-node kc-n3" aria-hidden="true" />
            <span className="kc-node kc-n4" aria-hidden="true" />
          </div>
          <p className="kc-lead" data-reveal="">{text.lead}</p>
          <dl className="kc-meta" data-reveal="" style={{ '--d': 1 } as React.CSSProperties}>
            <div>
              <dt>{t.did}</dt>
              <dd>{text.kind}</dd>
            </div>
            {project.externalUrl ? (
              <div>
                <dt>{t.web}</dt>
                <dd>
                  <a href={project.externalUrl} target="_blank" rel="noopener noreferrer" data-event="case_visit" className="kc-visit">
                    {t.visit} <span aria-hidden="true">↗</span>
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </section>

        <Band from="#0e0e0e" to="#f7f7f7" />

        {/* ——— Portada a todo el ancho ——— */}
        {cover ? (
          <figure className="kc-cover" data-reveal="">
            <picture>
              {media?.coverMobile ? <source media="(max-width: 767px)" srcSet={media.coverMobile} /> : null}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover} alt={`${name}, ${t.cover}`} fetchPriority="high" decoding="async" />
            </picture>
          </figure>
        ) : null}

        {/* ——— Cuerpo del caso: el índice queda pegado arriba solo mientras se lee esta parte ——— */}
        <div className="kc-body">
        <nav className="kc-nav" aria-label={t.sections}>
          {nav.map(([id, label], i) => (
            <a key={id} href={`#${id}`}><span className="kc-nav-n">{String(i + 1).padStart(2, '0')}</span>{label}</a>
          ))}
        </nav>

        <Block id={ids.task} label={t.task}><p className="kc-big" data-reveal="">{text.task}</p></Block>
        <Block id={ids.idea} label={t.idea}><p className="kc-big" data-reveal="">{text.idea}</p></Block>
        <Block id={ids.did} label={t.did}>
          {/* cada disciplina como un objeto seleccionado */}
          <ul className="kc-tags">
            {text.tags.map((x, i) => (
              <li key={x} className="kc-tag" data-reveal="" style={{ '--d': i } as React.CSSProperties}>
                {x}
                <span className="kc-node kc-n1" aria-hidden="true" />
                <span className="kc-node kc-n4" aria-hidden="true" />
              </li>
            ))}
          </ul>
        </Block>

        {gallery.length ? (
          // con pocas imágenes (suelen ser mosaicos largos) se muestran enteras, sin recortar
          <section id={ids.gallery} className={`kc-gal${gallery.length <= 2 ? ' kc-gal-full' : ''}`} aria-label={`${name}: ${t.gallery}`}>
            {gallery.map(({ src, mobile, place, ratio, alt }, i) => (
              <figure key={src} className={`kc-gi${mobile ? ' kc-gi-alt' : ''}${place ? ` kc-gi-own kc-gi-${place}` : ''}`} data-reveal="" style={{ '--d': place === 'wide' ? 0 : i % 3, '--ar': ratio } as React.CSSProperties}>
                <div className="kc-gi-img" data-speed={place ? 0 : [0, 0.06, -0.04, 0.05, -0.03, 0.04][i % 6]}>
                  <picture>
                    {mobile ? <source media="(max-width: 767px)" srcSet={mobile} /> : null}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`${name}, ${alt?.[locale] ?? `${t.image} ${i + 1}`}`} loading="lazy" decoding="async" />
                  </picture>
                </div>
              </figure>
            ))}
          </section>
        ) : null}

        {/* ——— La web, recorriéndose sola ——— */}
        {web ? (
          <section id={ids.site} className="kc-web" aria-labelledby={`${ids.site}-h`}>
            <div className="kc-web-top">
              <h2 id={`${ids.site}-h`} className="ks-label" data-reveal=""><Square />{t.site}</h2>
              {project.externalUrl ? (
                <a href={project.externalUrl} target="_blank" rel="noopener noreferrer" data-event="case_visit" className="ks-tlink" data-reveal="">
                  {t.visit} <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
            <CaseWeb web={web} alt={`${name}, ${t.siteAlt}`} play={t.play} pause={t.pause} />
          </section>
        ) : null}

        <Block id={ids.solution} label={t.solution}>
          <p className="kc-big" data-reveal="">{text.solution}</p>
          {text.solutionItems?.length ? (
            <ol className="kc-items">
              {text.solutionItems.map((it, i) => (
                <li key={it.title} data-reveal="" style={{ '--d': i } as React.CSSProperties}>
                  <span className="kc-items-n">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{it.title}</h3>
                  <p>{it.text}</p>
                </li>
              ))}
            </ol>
          ) : null}
        </Block>

        <div className="kc-gap" aria-hidden="true" />
        </div>

        {/* ——— Resultado en la grilla oscura ——— */}
        <Band from="#f7f7f7" to="#0e0e0e" />
        <section id={ids.result} className="kc-result" data-dark="" data-grid="" aria-labelledby={`${ids.result}-h`}>
          <canvas className="ks-foot-canvas" aria-hidden="true" />
          <h2 id={`${ids.result}-h`} className="ks-label" data-reveal=""><Square />{t.result}</h2>
          <p className="kc-result-text" data-reveal="">{text.result}</p>
        </section>
        <Band from="#0e0e0e" to="#f7f7f7" />

        {/* ——— Siguiente caso ——— */}
        {next ? (
          <section className="kc-next" aria-label={t.next}>
            <Link href={pathFor(locale, ['project', next.slug])} className="kc-next-link">
              <span className="ks-label"><Square />{t.next}</span>
              <span className="kc-next-name">{projectName(next, locale)} <span aria-hidden="true">→</span></span>
              {nextText ? <span className="kc-next-lead">{nextText.lead}</span> : null}
              {nextImage ? (
                <span className="kc-next-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={nextImage} alt="" loading="lazy" decoding="async" />
                </span>
              ) : null}
            </Link>
          </section>
        ) : null}
      </main>

      <Band from="#f7f7f7" to="#0e0e0e" />
      <KosmosFooter c={c} home={home} />
    </div>
  );
}
