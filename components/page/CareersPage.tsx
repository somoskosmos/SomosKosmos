import '@/components/home/kosmos/kosmos.css';
import '@/components/case/case-kosmos.css';
import '@/components/service/service.css';
import './careers.css';
import type React from 'react';
import { SITE, type Locale } from '@/lib/site';
import { applyHref, CAREERS, openHref } from '@/content/careers';
import { Band, Chars, Square } from '@/components/home/kosmos/HomeKosmos';
import { ServiceArt } from '@/components/service/ServiceArt';
import { KosmosPage } from './KosmosPage';

// Careers: portada con ilustración (como los servicios), el rol abierto, qué hace, qué buscamos,
// cómo postularse y la postulación abierta.
// Server component: todo el texto está en el HTML.

function Block({ id, label, className = '', children }: { id: string; label: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`kc-block ${className}`} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="ks-label" data-reveal=""><Square />{label}</h2>
      <div className="kc-block-body">{children}</div>
    </section>
  );
}

export function CareersPage({ locale }: { locale: Locale }) {
  const c = CAREERS[locale];
  return (
    <KosmosPage locale={locale} path={['careers']} contact={false}>
      <main className="sv cr">
        <section className="kc-hero sv-hero" data-dark="" data-grid="">
          <canvas className="ks-foot-canvas" aria-hidden="true" />
          <div className="sv-hero-text">
            {/* el nombre corto es visual; el título de la página (h1) es la frase de abajo */}
            <p className="kc-name sv-name" data-reveal="" style={{ '--len': c.name.length } as React.CSSProperties}><Chars text={c.name} /></p>
            <h1 className="sv-h1" data-reveal="">{c.h1}</h1>
            <div className="ks-ctas">
              <a href="#role" className="ks-btn ks-btn-light">{c.see} <span aria-hidden="true">↓</span></a>
              <a href={openHref(locale)} data-cta="careers-open" data-event="careers_apply_click" className="ks-tlink">{c.open.cta} <span aria-hidden="true">→</span></a>
            </div>
          </div>
          <ServiceArt slug="careers" />
        </section>
        <Band from="#0e0e0e" to="#f7f7f7" />

        <Block id="role" label={c.role.label} className="sv-first">
          <h3 className="cr-title" data-reveal="">{c.role.title}</h3>
          <p className="kc-big cr-text" data-reveal="">{c.role.text}</p>
          <dl className="cr-facts" data-reveal="">
            {c.role.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </Block>

        <Block id="tasks" label={c.tasks.label}>
          <ul className="kc-items sv-items">
            {c.tasks.items.map((it, i) => (
              <li key={it.title} data-reveal="" style={{ '--d': i % 3 } as React.CSSProperties}>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block id="profile" label={c.profile.label}>
          <ul className="cr-list">
            {c.profile.items.map((it) => <li key={it} data-reveal="">{it}</li>)}
          </ul>
          <h3 className="cr-plus" data-reveal="">{c.profile.plusTitle}</h3>
          <ul className="cr-list">
            {c.profile.plus.map((it) => <li key={it} data-reveal="">{it}</li>)}
          </ul>
        </Block>

        <Block id="apply" label={c.how.label}>
          <p className="kc-big" data-reveal="">{c.how.title}</p>
          <p className="cr-how" data-reveal="">{c.how.text}</p>
          <div className="ks-ctas cr-cta" data-reveal="">
            <a href={applyHref(locale)} data-cta="careers" data-event="careers_apply_click" className="ks-btn">{c.apply} <span aria-hidden="true">→</span></a>
            <p className="cr-direct">{c.how.direct} <a href={applyHref(locale)} data-event="careers_apply_click">{SITE.email}</a></p>
          </div>
        </Block>

        <Block id="open" label={c.open.label}>
          <p className="kc-big" data-reveal="">{c.open.title}</p>
          <p className="cr-how" data-reveal="">{c.open.text}</p>
          <div className="ks-ctas cr-cta" data-reveal="">
            <a href={openHref(locale)} data-cta="careers-open" data-event="careers_apply_click" className="ks-btn">{c.open.button} <span aria-hidden="true">→</span></a>
          </div>
        </Block>
        <div className="kc-gap" aria-hidden="true" />
      </main>
    </KosmosPage>
  );
}
