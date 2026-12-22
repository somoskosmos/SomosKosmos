import './kosmos.css';
import Link from 'next/link';
import { SITE } from '@/lib/site';
import { pathFor } from '@/lib/urls';
import type { KosmosHomeContent } from '@/content/home-kosmos';
import { kosmosDisplay, kosmosMono } from './fonts';
import { PixelStage } from './PixelStage';
import { KosmosFx } from './KosmosFx';

// Home "Del caos a Kosmos", lenguaje visual editorial: fondo claro, títulos condensados en mayúsculas,
// todo lo demás en mono, y la historia en una grilla oscura de celdas con caracteres que titilan.
// Server component: todo el texto sale en el HTML exportado. Cliente: el lienzo de píxeles y efectos chicos.
// Las mayúsculas son de CSS (text-transform): en el HTML el texto queda en minúscula normal.

const BUILD = process.env.NEXT_PUBLIC_BUILD_ID ?? 'dev';

/** Parte un texto en palabras envueltas, para el relleno palabra por palabra (.ks-fill). */
function Words({ text }: { text: string }) {
  const parts = text.split(' ');
  return (
    <>
      {parts.map((w, i) => (
        <span key={i} className="w">
          {w}
          {i < parts.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  );
}

function Square() {
  return <span className="ks-sq" aria-hidden="true" />;
}

function KosmosHeader({ c }: { c: KosmosHomeContent }) {
  const other = c.locale === 'es' ? 'en' : 'es';
  return (
    <header className="ks-hdr">
      <Link href="#top" aria-label={c.header.homeAria} className="ks-logo">
        <span className="ks-logo-mark" aria-hidden="true">
          <i /><i /><i /><i />
        </span>
        kosmos
      </Link>
      <div className="ks-hdr-r">
        <Link href={pathFor(other)} hrefLang={other} aria-label={c.header.switchAria} className="ks-hlink">
          {c.header.switchLang}
        </Link>
        <a href={pathFor(c.locale, ['brief'])} data-cta="header" data-event="brief_click" className="ks-hcta">
          <Square />
          <span className="ks-only-sm">{c.header.ctaShort}</span>
          <span className="ks-only-lg">{c.header.cta}</span>
        </a>
      </div>
    </header>
  );
}

function Ctas({ locale, start, call, light = false }: { locale: KosmosHomeContent['locale']; start: string; call: string; light?: boolean }) {
  return (
    <div className="ks-ctas">
      <a href={pathFor(locale, ['brief'])} data-cta="brief" data-event="brief_click" className={`ks-btn${light ? ' ks-btn-light' : ''}`}>
        {start} <span aria-hidden="true">→</span>
      </a>
      <a
        href={SITE.calendlyUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-cta="calendly"
        data-event="calendly_click"
        className="ks-tlink"
      >
        {call} <span aria-hidden="true">↗</span>
      </a>
    </div>
  );
}

export function HomeKosmos({ c }: { c: KosmosHomeContent }) {
  const [, chaos, links, identity, expansion] = c.scenes;
  return (
    <div id="top" className={`ks ${kosmosDisplay.variable} ${kosmosMono.variable}`}>
      <KosmosHeader c={c} />
      <KosmosFx />

      <main>
        {/* ——— Hero claro ——— */}
        <section className="ks-hero" aria-labelledby="ks-h1">
          <h1 id="ks-h1" className="ks-hero-title">
            {c.hero.lines.map((l, i) => (
              <span key={l} className="ks-line">
                <span style={{ animationDelay: `${0.1 + i * 0.12}s` }}>{l}</span>
              </span>
            ))}
          </h1>
          <div className="ks-hero-copy">
            <p data-scramble="">{c.hero.intro}</p>
            <p>
              {c.hero.meta.map((m) => (
                <span key={m} className="block">{m}</span>
              ))}
            </p>
          </div>
          <div className="ks-bar">
            <a href={`#${c.ids.story}`}>{c.hero.bar[0]}</a>
            <span>{c.hero.bar[1]}</span>
            <span>{c.hero.bar[2]}</span>
          </div>
        </section>

        {/* ——— Historia en la grilla oscura ——— */}
        <section
          id={c.ids.story}
          className="ks-story"
          data-dark=""
          aria-label={c.locale === 'es' ? 'Del caos a Kosmos' : 'From chaos to Kosmos'}
        >
          <PixelStage />

          <div className="ks-scene ks-scene-origin" data-scene="0">
            <div className="ks-scene-in">
              <p className="ks-hint" aria-hidden="true">
                <Square />
                {c.scrollHint} ↓
              </p>
            </div>
          </div>

          {[chaos!, links!].map((sc, i) => (
            <div key={sc.num} className="ks-scene" data-scene={i + 1}>
              <div className="ks-scene-in">
                <div className="ks-win">
                  <p className="ks-num"><Square />{sc.num} / 05</p>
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
                <div className={`ks-win${i === 0 ? ' ks-win-low' : ''}`}>
                  <p className="ks-num"><Square />{sc.num} / 05</p>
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
              <div className="ks-win ks-win-wide">
                <p className="ks-statement">{c.closing.statement}</p>
                <Ctas locale={c.locale} start={c.closing.cta} call={c.closing.call} light />
              </div>
            </div>
          </div>
        </section>

        {/* ——— Servicios ——— */}
        <section id={c.ids.services} className="ks-sec" aria-labelledby="ks-services-h">
          <span id={c.ids.plans} className="ks-anchor" aria-hidden="true" />
          <div className="ks-grid">
            <h2 className="ks-label" id="ks-services-h"><Square />{c.services.label}</h2>
            <ul className="ks-svc">
              {c.services.items.map((s) => (
                <li key={s.num}>
                  <a href={s.href}>
                    <span className="ks-svc-num">{s.num}</span>
                    <span className="ks-svc-name">{s.title}</span>
                    <span className="ks-svc-meta">
                      <span>{s.text}</span>
                      {s.price ? <span className="ks-svc-price">{s.price}</span> : null}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ——— Franja que corre ——— */}
        <div className="ks-marquee" aria-hidden="true">
          <div className="ks-marquee-track">
            {[0, 1].map((k) => (
              <span key={k}>
                {c.marquee} <span className="ks-mq-sq" /> {c.marquee} <span className="ks-mq-sq" />{' '}
              </span>
            ))}
          </div>
        </div>

        {/* ——— Proyectos ——— */}
        <section id={c.ids.work} className="ks-sec" aria-labelledby="ks-work-h">
          <div className="ks-sec-top">
            <h2 id="ks-work-h" className="ks-label"><Square />{c.work.label}</h2>
            <Link href={c.work.allHref} className="ks-tlink">{c.work.all} →</Link>
          </div>
          <ul className="ks-work">
            {c.work.items.map((p) => (
              <li key={p.slug}>
                <Link href={pathFor(c.locale, ['project', p.slug])} className="ks-case">
                  <span className="ks-case-name">{p.name}</span>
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

        {/* ——— Nosotros ——— */}
        <section id={c.ids.about} className="ks-sec" aria-labelledby="ks-about-h">
          <p className="ks-label ks-label-solo"><Square />{c.about.label}</p>
          <h2 id="ks-about-h" className="ks-fill"><Words text={c.about.h2} /></h2>
          <div className="ks-cols">
            <p className="ks-mono-p">{c.about.text}</p>
            <div>
              <p className="ks-mono-p ks-muted">{c.process.label}</p>
              <ol className="ks-steps">
                {c.process.steps.map((s) => (
                  <li key={s.label}>
                    <span>{s.label}</span>
                    <span>{s.title}</span>
                  </li>
                ))}
              </ol>
              <a href={pathFor(c.locale, ['brief'])} data-cta="brief" data-event="brief_click" className="ks-tlink">
                {c.about.more} →
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ——— Contacto + pie ——— */}
      <footer id={c.ids.contact} className="ks-foot">
        <div className="ks-sec-top">
          <p className="ks-label"><Square />{c.footer.nav}</p>
          <p className="ks-label">{c.contact.label}</p>
        </div>
        <h2 className="ks-foot-big">{c.contact.h2}</h2>
        <div className="ks-foot-grid">
          <div className="ks-foot-col">
            <p className="ks-mono-p">{c.contact.text}</p>
            <Ctas locale={c.locale} start={c.contact.cta} call={c.contact.call} />
          </div>
          <div className="ks-foot-col ks-mono-p">
            <p>{c.footer.talk}</p>
            <p>
              <a href={`mailto:${SITE.email}`} data-cta="email" data-event="email_click">{SITE.email}</a>
            </p>
          </div>
          <nav aria-label={c.locale === 'es' ? 'Enlaces del pie' : 'Footer links'} className="ks-foot-col ks-mono-p ks-foot-nav">
            <a href={`#${c.ids.services}`}>{c.footer.services}</a>
            <a href={`#${c.ids.work}`}>{c.footer.work}</a>
            <Link href={pathFor(c.locale, ['privacidad'])}>{c.footer.privacy}</Link>
          </nav>
        </div>
        <p className="ks-mono-p ks-muted ks-build">
          © {new Date().getFullYear()} Somos Kosmos · {c.footer.build} <span data-build-id={BUILD}>{BUILD}</span>
        </p>
        <a href="#top" className="ks-totop">
          <span aria-hidden="true">↑</span>
          <span>{c.footer.top}</span>
        </a>
      </footer>
    </div>
  );
}
