import '@/components/home/kosmos/kosmos.css';
import '@/components/case/case-kosmos.css';
import './service.css';
import type React from 'react';
import Link from 'next/link';
import type { Locale } from '@/lib/site';
import { pathFor } from '@/lib/urls';
import type { ServiceSlug } from '@/content/services';
import { projects } from '@/content/projects';
import { getPlans, showPrices } from '@/content/plans';
import { SERVICE_CONTACT, SERVICE_PAGES } from '@/content/services-kosmos';
import { KOSMOS_HOME } from '@/content/home-kosmos';
import { kosmosSans, kosmosMono } from '@/components/home/kosmos/fonts';
import { LangAuto } from '@/components/home/kosmos/LangAuto';
import { KosmosFx } from '@/components/home/kosmos/KosmosFx';
import { Band, Chars, Ctas, KosmosFooter, KosmosHeader, Square } from '@/components/home/kosmos/HomeKosmos';
import { ServiceArt } from './ServiceArt';

// Página de servicio con el lenguaje de la home nueva: qué es, cómo trabajamos, preguntas y contacto (el mismo en todas).
// Server component: todo el texto está en el HTML; las animaciones son decorativas (kosmos-fx y CSS).

const T = {
  es: { services: 'Servicios', about: 'El servicio', includes: 'Qué incluye', how: 'Cómo trabajamos', faq: 'Preguntas frecuentes', work: 'Proyectos', all: 'Ver todos los proyectos', plans: 'Planes', quote: 'Cotizamos cada proyecto por alcance. Te pasamos el número en la primera llamada.' },
  en: { services: 'Services', about: 'The service', includes: 'What’s included', how: 'How we work', faq: 'FAQs', work: 'Projects', all: 'See all projects', plans: 'Plans', quote: 'We quote every project by scope. You get the number on the first call.' },
} as const;

function Block({ id, label, className = '', children }: { id: string; label: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`kc-block ${className}`} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="ks-label" data-reveal=""><Square />{label}</h2>
      <div className="kc-block-body">{children}</div>
    </section>
  );
}

export function ServiceKosmos({ slug, locale }: { slug: ServiceSlug; locale: Locale }) {
  const t = T[locale];
  const s = SERVICE_PAGES[locale][slug];
  const home = pathFor(locale);
  const work = (s.work ?? []).flatMap((w) => projects.find((p) => p.slug === w) ?? []);
  const plans = s.plans ? getPlans(locale) : [];
  const base = KOSMOS_HOME[locale];
  const c = { ...base, contact: { ...base.contact, ...SERVICE_CONTACT[locale] } };

  return (
    <div id="top" className={`ks kc sv ${kosmosSans.variable} ${kosmosMono.variable}`}>
      <KosmosHeader c={c} home={home} alt={pathFor(locale === 'es' ? 'en' : 'es', ['services', slug])} />
      <LangAuto />
      <KosmosFx />

      <main>
        <section className="kc-hero sv-hero" data-dark="" data-grid="">
          <canvas className="ks-foot-canvas" aria-hidden="true" />
          <div className="sv-hero-text">
            <p className="ks-label kc-kicker">
              <Square />
              <Link href={`${home}#${c.ids.services}`}>{t.services}</Link>
            </p>
            {/* el nombre corto es visual; el título de la página (h1) es la frase de abajo */}
            <p className="kc-name sv-name" data-reveal="" style={{ '--len': Math.max(...s.name.split(' ').map((w) => w.length)) } as React.CSSProperties}><Chars text={s.name} /></p>
            <h1 className="sv-h1" data-reveal="">{s.h1}</h1>
            <Ctas locale={locale} start={c.contact.cta} call={c.contact.call} light />
          </div>
          <ServiceArt slug={slug} />
        </section>

        <Band from="#0e0e0e" to="#f7f7f7" />

        <Block id="about" label={t.about} className="sv-first"><p className="kc-big" data-reveal="">{s.intro}</p></Block>
        <Block id="includes" label={t.includes}>
          <ul className="kc-items sv-items">
            {s.items.map((it, i) => (
              <li key={it.title} data-reveal="" style={{ '--d': i % 3 } as React.CSSProperties}>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </li>
            ))}
          </ul>
          {s.note ? <p className="sv-note" data-reveal="">{s.note}</p> : null}
        </Block>
        {work.length ? (
          <Block id="work" label={t.work}>
            <ul className="sv-rows">
              {work.map((p) => (
                <li key={p.slug} data-reveal="">
                  <Link href={pathFor(locale, ['project', p.slug])}>
                    <h3>{locale === 'es' ? p.name : (p.nameEN ?? p.name)}</h3>
                    <p>{locale === 'es' ? p.oneLine : (p.oneLineEN ?? p.oneLine)}</p>
                    <span className="sv-row-end" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={pathFor(locale, ['project'])} className="ks-tlink sv-all" data-reveal="">{t.all} →</Link>
          </Block>
        ) : null}
        {s.extra ? <Block id={s.extra.id} label={s.extra.label}><p className="kc-big" data-reveal="">{s.extra.text}</p></Block> : null}
        {plans.length ? (
          <Block id="planes" label={t.plans}>
            <ul className="sv-rows sv-plans">
              {plans.map((p) => (
                <li key={p.id} data-reveal="">
                  <Link href={`${pathFor(locale, ['brief'])}?plan=${p.id}`} data-cta={`plan-${p.id}`} data-event="brief_click">
                    <h3>{p.name}</h3>
                    <p>
                      {p.lead}
                      <span className="sv-inc">{p.details.join(' · ')}</span>
                    </p>
                    {showPrices ? <span className="sv-row-end">{p.price}</span> : <span className="sv-row-end" aria-hidden="true">→</span>}
                  </Link>
                </li>
              ))}
            </ul>
            {showPrices ? null : <p className="sv-note" data-reveal="">{t.quote}</p>}
          </Block>
        ) : null}
        <div className="kc-gap" aria-hidden="true" />

        <Band from="#f7f7f7" to="#0e0e0e" />
        <section id="how" className="sv-how" data-dark="" data-grid="" aria-labelledby="how-h">
          <canvas className="ks-foot-canvas" aria-hidden="true" />
          <h2 id="how-h" className="ks-label" data-reveal=""><Square />{t.how}</h2>
          <p className="kc-big sv-how-lead" data-reveal="">{s.stepsNote}</p>
          <ol className="sv-steps">
            {s.steps.map((st, i) => (
              <li key={st.title} data-reveal="" style={{ '--d': i } as React.CSSProperties}>
                <span className="sv-prog" aria-hidden="true">{s.steps.map((x, k) => <i key={x.title} className={k <= i ? 'on' : undefined} />)}</span>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </li>
            ))}
          </ol>
        </section>
        <Band from="#0e0e0e" to="#f7f7f7" />

        <Block id="faq" label={t.faq} className="sv-first">
          <div className="sv-faq">
            {s.faq.map((f, i) => (
              <details key={f.q} open={i === 0} data-reveal="">
                <summary><h3>{f.q}</h3><span className="sv-plus" aria-hidden="true" /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </Block>
        <div className="kc-gap" aria-hidden="true" />
      </main>

      <Band from="#f7f7f7" to="#0e0e0e" />
      <KosmosFooter c={c} home={home} />
    </div>
  );
}
