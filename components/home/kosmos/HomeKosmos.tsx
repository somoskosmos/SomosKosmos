import './kosmos.css';
import Link from 'next/link';
import { kosmosSans, kosmosMono } from './fonts';

import { SITE } from '@/lib/site';
import { pathFor } from '@/lib/urls';
import type { KosmosHomeContent } from '@/content/home-kosmos';
import { PixelStage } from './PixelStage';

// Home "Del caos a Kosmos": scrollytelling en 5 escenas + servicios, proyectos, nosotros y contacto.
// Server component: todo el texto sale en el HTML exportado. Lo único cliente es el lienzo de píxeles.
// Paleta: crema + tinta (tokens --color-bg / --color-ink de globals.css). Acento: --ks-accent, definido y sin usar.

const BUILD = process.env.NEXT_PUBLIC_BUILD_ID ?? 'dev';

function KosmosHeader({ c }: { c: KosmosHomeContent }) {
  const other = c.locale === 'es' ? 'en' : 'es';
  return (
    <header className="ks-hdr">
      <Link href="#top" aria-label={c.header.homeAria} className="ks-logo">
        kosmos<span className="ks-logo-px" aria-hidden="true" />
      </Link>
      <h1 className="ks-h1">{c.header.h1}</h1>
      <div className="ks-hdr-r">
        <Link href={pathFor(other)} hrefLang={other} aria-label={c.header.switchAria} className="ks-lang">
          {c.header.switchLang}
        </Link>
        <a href={pathFor(c.locale, ['brief'])} data-cta="header" data-event="brief_click" className="ks-btn ks-btn-sm">
          <span className="ks-only-sm">{c.header.ctaShort}</span>
          <span className="ks-only-lg">{c.header.cta}</span>
        </a>
      </div>
    </header>
  );
}

function Ctas({ locale, start, call }: { locale: KosmosHomeContent['locale']; start: string; call: string }) {
  return (
    <div className="ks-ctas">
      <a href={pathFor(locale, ['brief'])} data-cta="brief" data-event="brief_click" className="ks-btn">
        {start}
      </a>
      <a
        href={SITE.calendlyUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-cta="calendly"
        data-event="calendly_click"
        className="ks-btn ks-btn-ghost"
      >
        {call}
      </a>
    </div>
  );
}

export function HomeKosmos({ c }: { c: KosmosHomeContent }) {
  const [origin, chaos, links, identity, expansion] = c.scenes;
  return (
    <div id="top" className={`ks ${kosmosSans.variable} ${kosmosMono.variable}`}>
      <KosmosHeader c={c} />

      <main>
        <section id={c.ids.story} className="ks-story" aria-label={c.locale === 'es' ? 'Del caos a Kosmos' : 'From chaos to Kosmos'}>
          <PixelStage />

          <div className="ks-scene ks-scene-origin" data-scene="0">
            <div className="ks-scene-in">
              <p className="ks-hint" aria-hidden="true">
                <span className="ks-sq" />
                {c.scrollHint} ↓
              </p>
              <span className="sr-only">{origin!.num}</span>
            </div>
          </div>

          {[chaos!, links!].map((sc, i) => (
            <div key={sc.num} className="ks-scene" data-scene={i + 1}>
              <div className="ks-scene-in">
                <div className="ks-copy">
                  <p className="ks-num">{sc.num}</p>
                  <h2 className="ks-lead">{sc.lines[0]}</h2>
                  {sc.lines.slice(1).map((l) => (
                    <p key={l} className="ks-body">{l}</p>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {[identity!, expansion!].map((sc, i) => (
            <div key={sc.num} className="ks-scene" data-scene={i + 3}>
              <div className="ks-scene-in">
                <div className="ks-copy">
                  <p className="ks-num">{sc.num}</p>
                  {i === 0 ? <p className="sr-only">{c.wordmarkSr}</p> : null}
                  <h2 className="ks-lead">{sc.title}</h2>
                  {sc.lines.map((l) => (
                    <p key={l} className="ks-body">{l}</p>
                  ))}
                </div>
              </div>
            </div>
          ))}

          <div className="ks-scene ks-closing">
            <div className="ks-scene-in">
              <div className="ks-copy">
                <p className="ks-statement">{c.closing.statement}</p>
                <Ctas locale={c.locale} start={c.closing.cta} call={c.closing.call} />
              </div>
            </div>
          </div>
        </section>

        <section id={c.ids.services} className="ks-sec" aria-labelledby="ks-services-h">
          <span id={c.ids.plans} className="ks-anchor" aria-hidden="true" />
          <div className="ks-sec-head">
            <p className="ks-label">{c.services.label}</p>
            <h2 id="ks-services-h" className="ks-h2">{c.services.h2}</h2>
          </div>
          <ul className="ks-services">
            {c.services.items.map((s) => (
              <li key={s.num}>
                <a href={s.href} className="ks-service">
                  <span className="ks-num">{s.num}</span>
                  <h3 className="ks-h3">{s.title}</h3>
                  <p className="ks-text">{s.text}</p>
                  {s.price ? <p className="ks-price">{s.price}</p> : null}
                  <span className="ks-arrow" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id={c.ids.work} className="ks-sec" aria-labelledby="ks-work-h">
          <div className="ks-sec-head">
            <p className="ks-label">{c.work.label}</p>
            <h2 id="ks-work-h" className="ks-h2">{c.work.h2}</h2>
          </div>
          <ul className="ks-work">
            {c.work.items.map((p, i) => (
              <li key={p.slug} className={i < 2 ? 'ks-work-big' : undefined}>
                <Link href={pathFor(c.locale, ['project', p.slug])} className="ks-case">
                  <span className="ks-case-img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.alt} loading="lazy" decoding="async" width={1200} height={900} />
                  </span>
                  <span className="ks-case-meta">
                    <span className="ks-h3">{p.name}</span>
                    <span className="ks-mono">{p.kind}</span>
                  </span>
                  {p.line ? <span className="ks-text">{p.line}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
          <p className="ks-more">
            <Link href={c.work.allHref} className="ks-link">{c.work.all} →</Link>
          </p>
        </section>

        <section id={c.ids.about} className="ks-sec ks-about" aria-labelledby="ks-about-h">
          <div className="ks-sec-head">
            <p className="ks-label">{c.about.label}</p>
            <h2 id="ks-about-h" className="ks-h2">{c.about.h2}</h2>
          </div>
          <p className="ks-about-text">{c.about.text}</p>
        </section>

        <section id={c.ids.contact} className="ks-sec ks-contact" aria-labelledby="ks-contact-h">
          <p className="ks-label">{c.contact.label}</p>
          <h2 id="ks-contact-h" className="ks-display">{c.contact.h2}</h2>
          <p className="ks-about-text">{c.contact.text}</p>
          <Ctas locale={c.locale} start={c.contact.cta} call={c.contact.call} />
          <p className="ks-text">
            {c.contact.emailPrefix}{' '}
            <a href={`mailto:${SITE.email}`} data-cta="email" data-event="email_click" className="ks-link">
              {SITE.email}
            </a>
          </p>
        </section>
      </main>

      <footer className="ks-foot">
        <p className="ks-logo">
          kosmos<span className="ks-logo-px" aria-hidden="true" />
        </p>
        <nav aria-label={c.locale === 'es' ? 'Enlaces del pie' : 'Footer links'} className="ks-foot-nav">
          <a href={`#${c.ids.services}`}>{c.footer.services}</a>
          <a href={`#${c.ids.work}`}>{c.footer.work}</a>
          <Link href={pathFor(c.locale, ['privacidad'])}>{c.footer.privacy}</Link>
          <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        </nav>
        <p className="ks-mono ks-build">
          © {new Date().getFullYear()} Somos Kosmos · {c.footer.build} <span data-build-id={BUILD}>{BUILD}</span>
        </p>
      </footer>
    </div>
  );
}
