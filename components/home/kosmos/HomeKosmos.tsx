import './kosmos.css';
import type React from 'react';
import Link from 'next/link';
import { SITE } from '@/lib/site';
import { pathFor } from '@/lib/urls';
import type { KosmosHomeContent } from '@/content/home-kosmos';
import { kosmosSans, kosmosMono } from './fonts';
import { PixelStage } from './PixelStage';
import { KosmosFx } from './KosmosFx';

// Home "Del caos a Kosmos", lenguaje visual editorial: fondo claro, Google Sans Flex en minúscula,
// y la historia en una grilla oscura de celdas chicas con caracteres que titilan.
// Server component: todo el texto sale en el HTML exportado. Cliente: el lienzo de píxeles y efectos chicos.

const BUILD = process.env.NEXT_PUBLIC_BUILD_ID ?? 'dev';

/** Parte un texto en palabras envueltas (relleno palabra por palabra y aparición escalonada). */
function Words({ text }: { text: string }) {
  const parts = text.split(' ');
  return (
    <>
      {parts.map((w, i) => (
        <span key={i}>
          <span className="w" style={{ '--i': i } as React.CSSProperties}>{w}</span>
          {i < parts.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  );
}

/** Letra por letra, para el título grande del pie. Las palabras no se cortan. */
function Chars({ text }: { text: string }) {
  let n = 0;
  return (
    <>
      {text.split(' ').map((w, wi, all) => (
        <span key={wi}>
          <span className="ks-word">
            {[...w].map((ch, ci) => (
              <span key={ci} className="ch" style={{ '--i': n++ } as React.CSSProperties}>{ch}</span>
            ))}
          </span>
          {wi < all.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  );
}

/** Paso entre secciones: bloques de píxel que van tapando con el color siguiente al bajar. */
function Band({ from, to }: { from: string; to: string }) {
  return <div className="ks-band" data-from={from} data-to={to} aria-hidden="true" style={{ background: `linear-gradient(${from} 50%, ${to} 50%)` }} />;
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
  const [origin, chaos, links, identity, expansion] = c.scenes;
  return (
    <div id="top" className={`ks ${kosmosSans.variable} ${kosmosMono.variable}`}>
      <KosmosHeader c={c} />
      <KosmosFx />

      <main>
        {/* ——— Historia en la grilla oscura ——— */}
        <section
          id={c.ids.story}
          className="ks-story"
          data-dark=""
          aria-label={c.locale === 'es' ? 'Del caos a Kosmos' : 'From chaos to Kosmos'}
        >
          <PixelStage />

          {/* 01: un solo píxel en el centro y la primera frase (con el h1 de la página) */}
          <div className="ks-scene ks-scene-origin" data-scene="0">
            <div className="ks-scene-in">
              <div className="ks-win ks-win-c0" data-enter="pixel">
                <p className="ks-num"><Square />{origin!.num} / 05</p>
                <h1 className="ks-kicker">{c.hero.lines.join(' ')}</h1>
                <p className="ks-lead ks-lead-xl">{origin!.lines[0]}</p>
              </div>
              <p className="ks-hint" aria-hidden="true">
                <Square />
                {c.scrollHint} ↓
              </p>
            </div>
          </div>

          {/* 02: los píxeles se dispersan por toda la pantalla */}
          <div className="ks-scene" data-scene="1">
            <div className="ks-scene-in">
              <div className="ks-win ks-win-tl" data-enter="left">
                <p className="ks-num"><Square />{chaos!.num} / 05</p>
                <h2 className="ks-lead">{chaos!.lines[0]}</h2>
                {chaos!.lines.slice(1).map((l) => <p key={l} className="ks-body">{l}</p>)}
              </div>
            </div>
          </div>

          {/* 03: se conectan en una red (a la izquierda) */}
          <div className="ks-scene" data-scene="2">
            <div className="ks-scene-in">
              <div className="ks-win ks-win-r" data-enter="right">
                <p className="ks-num"><Square />{links!.num} / 05</p>
                <h2 className="ks-lead">{links!.lines[0]}</h2>
                {links!.lines.slice(1).map((l) => <p key={l} className="ks-body">{l}</p>)}
              </div>
            </div>
          </div>

          {/* 04: KOSMOS al centro y el texto debajo, del ancho de la palabra */}
          <div className="ks-scene" data-scene="3">
            <div className="ks-scene-in">
              <div className="ks-win ks-win-under" data-enter="wipe">
                <div className="ks-win-col">
                  <p className="ks-num"><Square />{identity!.num} / 05</p>
                  <p className="sr-only">{c.wordmarkSr}</p>
                  <h2 className="ks-lead">{identity!.title}</h2>
                </div>
                <div className="ks-win-col ks-win-col-b">
                  {identity!.lines.map((l) => <p key={l} className="ks-body">{l}</p>)}
                </div>
              </div>
            </div>
          </div>

          {/* 05: la marca en cada lugar (web, celular, posteo, tarjeta, ícono) a la derecha */}
          <div className="ks-scene" data-scene="4">
            <div className="ks-scene-in">
              <div className="ks-win ks-win-l" data-enter="up">
                <p className="ks-num"><Square />{expansion!.num} / 05</p>
                <h2 className="ks-lead">{expansion!.title}</h2>
                {expansion!.lines.map((l) => <p key={l} className="ks-body">{l}</p>)}
              </div>
            </div>
          </div>

          {/* cierre: la ventana al centro, rodeada por un halo de píxeles */}
          <div className="ks-scene ks-closing" data-scene="5">
            <div className="ks-scene-in">
              <div className="ks-win ks-win-c" data-enter="pixel">
                <p className="ks-statement">{c.closing.statement}</p>
                <Ctas locale={c.locale} start={c.closing.cta} call={c.closing.call} light />
              </div>
            </div>
          </div>
        </section>

        <Band from="#0e0e0e" to="#f7f7f7" />

        {/* ——— Servicios ——— */}
        <section id={c.ids.services} className="ks-sec" aria-labelledby="ks-services-h">
          <span id={c.ids.plans} className="ks-anchor" aria-hidden="true" />
          <div className="ks-grid">
            <h2 className="ks-label" id="ks-services-h" data-reveal=""><Square />{c.services.label}</h2>
            <ul className="ks-svc">
              {c.services.items.map((s, i) => (
                <li key={s.num} data-reveal="" style={{ '--d': i } as React.CSSProperties}>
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
          <div className="ks-marquee-move">
          <div className="ks-marquee-track">
            {[0, 1, 2].map((k) => (
              <span key={k}>
                {c.marquee} <span className="ks-mq-sq" /> {c.marquee} <span className="ks-mq-sq" />{' '}
              </span>
            ))}
          </div>
          </div>
        </div>

        {/* ——— Proyectos ——— */}
        <section id={c.ids.work} className="ks-sec" aria-labelledby="ks-work-h">
          <div className="ks-sec-top">
            <h2 id="ks-work-h" className="ks-label" data-reveal=""><Square />{c.work.label}</h2>
            <Link href={c.work.allHref} className="ks-tlink" data-reveal="">{c.work.all} →</Link>
          </div>
          <ul className="ks-work">
            {c.work.items.map((p, i) => (
              <li key={p.slug} data-reveal="" className="ks-rv-case" style={{ '--d': i % 3 } as React.CSSProperties}>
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
          <p className="ks-label ks-label-solo" data-reveal=""><Square />{c.about.label}</p>
          <h2 id="ks-about-h" className="ks-fill"><Words text={c.about.h2} /></h2>
          <div className="ks-cols">
            <p className="ks-mono-p" data-reveal="">{c.about.text}</p>
            <div data-reveal="" style={{ '--d': 2 } as React.CSSProperties}>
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

      <Band from="#f7f7f7" to="#0e0e0e" />

      {/* ——— Contacto + pie (oscuro, con la grilla y la palabra que se arma) ——— */}
      <footer id={c.ids.contact} className="ks-foot" data-dark="">
        <canvas className="ks-foot-canvas" aria-hidden="true" />
        <div className="ks-sec-top">
          <p className="ks-label" data-reveal=""><Square />{c.footer.nav}</p>
          <p className="ks-label" data-reveal="">{c.contact.label}</p>
        </div>
        <h2 className="ks-foot-big" data-reveal=""><Chars text={c.contact.h2} /></h2>
        <div className="ks-foot-grid">
          <div className="ks-foot-col" data-reveal="">
            <p className="ks-mono-p">{c.contact.text}</p>
            <Ctas locale={c.locale} start={c.contact.cta} call={c.contact.call} light />
          </div>
          <div className="ks-foot-col ks-mono-p" data-reveal="" style={{ '--d': 1 } as React.CSSProperties}>
            <p>{c.footer.talk}</p>
            <p>
              <a href={`mailto:${SITE.email}`} data-cta="email" data-event="email_click">{SITE.email}</a>
            </p>
          </div>
          <nav aria-label={c.locale === 'es' ? 'Enlaces del pie' : 'Footer links'} className="ks-foot-col ks-mono-p ks-foot-nav" data-reveal="" style={{ '--d': 2 } as React.CSSProperties}>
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
