import './kosmos.css';
import type React from 'react';
import Link from 'next/link';
import { Wordmark } from './Wordmark';
import { SITE } from '@/lib/site';
import { pathFor } from '@/lib/urls';
import { KOSMOS_HOME, type KosmosHomeContent } from '@/content/home-kosmos';
import { kosmosSans, kosmosMono } from './fonts';
import { PixelStage } from './PixelStage';
import { LangAuto } from './LangAuto';
import { Loader } from './Loader';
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
export function Chars({ text }: { text: string }) {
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
export function Band({ from, to }: { from: string; to: string }) {
  return <div className="ks-band" data-from={from} data-to={to} aria-hidden="true" style={{ background: `linear-gradient(${from} 50%, ${to} 50%)` }} />;
}

// Cursor de píxel (la misma flecha del cierre), dibujado con cuadrados de 2 px. X borde, o relleno.
const CURSOR = [
  'X.........', 'XX........', 'XoX.......', 'XooX......', 'XoooX.....', 'XooooX....', 'XoooooX...',
  'XooooooX..', 'XoooooooX.', 'XooooXXXXX', 'XooXoX....', 'XoX.XoX...', 'XX..XoX...', 'X....XoX..', '.....XX...',
];
function PixelCursor() {
  return (
    <svg className="ks-cur-arrow" width={20} height={30} viewBox="0 0 10 15" shapeRendering="crispEdges" aria-hidden="true">
      {CURSOR.flatMap((row, y) =>
        [...row].map((v, x) => (v === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} className={v === 'X' ? 'b' : 'f'} />)),
      )}
    </svg>
  );
}

/** Cursores con nombre en el inicio, como si el equipo estuviera editando la página en vivo (decorativo). */
function Collab({ roles }: { roles: string[] }) {
  return (
    <div className="ks-t ks-collab" data-layer="0" data-noavoid="" aria-hidden="true">
      <div className="ks-marq" />
      {roles.map((n, i) => (
        <div key={n} className={`ks-cur ks-cur-${i}`} data-cur={i}>
          <PixelCursor />
          <span className="ks-cur-tag">{n}</span>
        </div>
      ))}
    </div>
  );
}

export function Square() {
  return <span className="ks-sq" aria-hidden="true" />;
}

// Cruz de píxeles para cerrar el menú del celular: 7 × 7 cuadrados.
function PixelClose() {
  return (
    <svg width={21} height={21} viewBox="0 0 7 7" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6].flatMap((i) => (i === 3 ? [i] : [i, 6 - i]).map((x) => <rect key={`${x}-${i}`} x={x} y={i} width={1} height={1} />))}
    </svg>
  );
}

const briefHref = (locale: 'es' | 'en') => pathFor(locale, ['brief']);

export function KosmosHeader({ c, home = '#top', alt, skip = false }: { c: KosmosHomeContent; home?: string; alt?: string; skip?: boolean }) {
  const other = c.locale === 'es' ? 'en' : 'es';
  // en la home los enlaces son anclas; en otras páginas llevan a la home y a la sección
  const base = home === '#top' ? '' : home;
  const links = [
    [c.ids.services, c.header.nav.services],
    [c.ids.work, c.header.nav.work],
    [c.ids.about, c.header.nav.about],
    [c.ids.contact, c.header.nav.contact],
  ] as const;
  return (
    <>
    <header className="ks-hdr">
      <Link href={home} aria-label={c.header.homeAria} className="ks-logo">
        <Wordmark />
      </Link>
      <nav aria-label={c.header.navAria} className="ks-nav">
        {links.map(([id, label]) => (
          id === c.ids.services ? (
            // el enlace lleva a la sección; con el mouse o el teclado se despliegan los cuatro servicios (sin JS)
            <div key={id} className="ks-nav-drop">
              <a href={`${base}#${id}`} className="ks-nav-a">{label}</a>
              <ul className="ks-nav-sub">
                {c.footer.serviceLinks.map((s) => (
                  <li key={s.href}><Link href={s.href}>{s.label}</Link></li>
                ))}
              </ul>
            </div>
          ) : (
            <a key={id} href={`${base}#${id}`} className="ks-nav-a">{label}</a>
          )
        ))}
      </nav>
      <div className="ks-hdr-r">
        {/* celular: "saltar intro" vive en el header mientras dura la historia */}
        {skip ? (
          <a href={`#${c.ids.services}`} className="ks-hskip" data-skip="">
            {c.skipIntro} <span aria-hidden="true">↓</span>
          </a>
        ) : null}
        <Link href={alt ?? pathFor(other)} hrefLang={other} aria-label={c.header.switchAria} className="ks-hlink">
          {c.header.switchLang}
        </Link>
        <a href={briefHref(c.locale)} data-cta="header" data-event="brief_click" className="ks-hcta">
          <Square />
          <span className="ks-only-sm">{c.header.ctaShort}</span>
          <span className="ks-only-lg">{c.header.cta}</span>
        </a>
        {/* celular: menú desplegable (funciona sin JS) */}
        <details className="ks-menu">
          <summary className="ks-menu-btn">
            <span className="ks-menu-label">{c.header.menu}</span>
            <span className="ks-menu-x">
              <PixelClose />
              <span className="sr-only">{c.locale === 'es' ? 'Cerrar menú' : 'Close menu'}</span>
            </span>
          </summary>
          <nav aria-label={c.header.navAria} className="ks-menu-panel">
            {links.map(([id, label], i) => (
              <div key={id} className="ks-menu-item">
                <a href={`${base}#${id}`} data-menu-link="">
                  <span className="ks-menu-n">{String(i + 1).padStart(2, '0')}</span>
                  {label}
                </a>
                {id === c.ids.services ? (
                  <ul className="ks-menu-sub">
                    {c.footer.serviceLinks.map((s) => (
                      <li key={s.href}><Link href={s.href} data-menu-link="">{s.label}</Link></li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
            <a href={briefHref(c.locale)} data-cta="menu" data-event="brief_click" className="ks-btn ks-btn-light ks-menu-cta" data-menu-link="">
              {c.header.cta} <span aria-hidden="true">→</span>
            </a>
          </nav>
        </details>
      </div>
    </header>
    </>
  );
}

export function Ctas({ locale, start, call, light = false }: { locale: KosmosHomeContent['locale']; start: string; call: string; light?: boolean }) {
  return (
    <div className="ks-ctas">
      <a href={briefHref(locale)} data-cta="brief" data-event="brief_click" className={`ks-btn${light ? ' ks-btn-light' : ''}`}>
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
      <LangAuto />
      <Loader />
      <KosmosHeader c={c} skip />
      <KosmosFx />

      <main>
        {/* ——— Historia en la grilla oscura ——— */}
        <section
          id={c.ids.story}
          className="ks-story"
          data-dark=""
          aria-label={c.locale === 'es' ? 'Del caos a Kosmos' : 'From chaos to Kosmos'}
        >
          {/* escenario sticky: lienzo de capas + textos flotando cada uno a su profundidad (sin JS: texto corrido) */}
          <div className="ks-stage">
            <PixelStage />
            <a href={`#${c.ids.services}`} className="ks-skip" data-skip="">
              <Square />
              {c.skipIntro} <span aria-hidden="true">↓</span>
            </a>
            <div className="ks-layers">
              <Collab roles={c.collabRoles} />
              <div className="ks-t ks-t-c0" data-layer="0">
                <p className="ks-num"><Square />{origin!.num} / 05</p>
                <h1 className="ks-kicker">{c.hero.lines.join(' ')}</h1>
                <p className="ks-lead ks-lead-xl">{origin!.lines[0]}</p>
              </div>

              <div className="ks-t ks-t-tl" data-layer="1">
                <p className="ks-num"><Square />{chaos!.num} / 05</p>
                <h2 className="ks-lead">{chaos!.lines[0]}</h2>
                {chaos!.lines.slice(1).map((l) => <p key={l} className="ks-body">{l}</p>)}
              </div>

              <div className="ks-t ks-t-l" data-layer="2">
                <p className="ks-num"><Square />{links!.num} / 05</p>
                <h2 className="ks-lead">{links!.lines[0]}</h2>
                {links!.lines.slice(1).map((l) => <p key={l} className="ks-body">{l}</p>)}
              </div>

              <div className="ks-t ks-t-under" data-layer="3">
                <div className="ks-t-col">
                  <p className="ks-num"><Square />{identity!.num} / 05</p>
                  <p className="sr-only">{c.wordmarkSr}</p>
                  <h2 className="ks-lead">
                    {(identity!.title ?? '').split(/(?<=\.)\s+/).map((l) => <span key={l} className="ks-ln">{l} </span>)}
                  </h2>
                </div>
                <div className="ks-t-col ks-t-col-b">
                  {identity!.lines.map((l) => <p key={l} className="ks-body">{l}</p>)}
                </div>
              </div>

              <div className="ks-t ks-t-l" data-layer="4">
                <p className="ks-num"><Square />{expansion!.num} / 05</p>
                <h2 className="ks-lead">{expansion!.title}</h2>
                {expansion!.lines.map((l) => <p key={l} className="ks-body">{l}</p>)}
              </div>

              <div className="ks-t ks-t-c" data-layer="5">
                <p className="ks-statement">{c.closing.statement}</p>
                <Ctas locale={c.locale} start={c.closing.cta} call={c.closing.call} light />
              </div>

              <p className="ks-hint" aria-hidden="true">
                <Square />
                {c.scrollHint} ↓
              </p>
            </div>
          </div>

          {/* recorrido: cada escena es un tramo de scroll */}
          <div className="ks-track" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="ks-scene" data-scene={i} />
            ))}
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
                    <h3 className="ks-svc-name">{s.title}</h3>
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
          {/* ancla del otro idioma: si LangAuto cambia de idioma, /#casos y /en/#work llegan igual a esta sección */}
          <span id={KOSMOS_HOME[c.locale === 'es' ? 'en' : 'es'].ids.work} className="ks-anchor" aria-hidden="true" />
          <div className="ks-sec-top">
            <h2 id="ks-work-h" className="ks-label" data-reveal=""><Square />{c.work.label}</h2>
          </div>
          <ul className="ks-work">
            {c.work.items.map((p, i) => (
              <li key={p.slug} data-reveal="" className="ks-rv-case" style={{ '--d': i % 3 } as React.CSSProperties}>
                <Link href={pathFor(c.locale, ['project', p.slug])} className="ks-case" data-speed={[0, 0.08, -0.05, 0.06, -0.04, 0.05][i % 6]}>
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

        {/* ——— Nosotros ——— */}
        <section id={c.ids.about} className="ks-sec" aria-labelledby="ks-about-h">
          <p className="ks-label ks-label-solo" data-reveal=""><Square />{c.about.label}</p>
          <h2 id="ks-about-h" className="ks-fill"><Words text={c.about.h2} /></h2>
          <div className="ks-cols">
            <p className="ks-mono-p" data-reveal="">{c.about.text}</p>
            <div data-reveal="" style={{ '--d': 2 } as React.CSSProperties}>
              <p className="ks-mono-p ks-muted">{c.process.label}</p>
              <ol className="ks-steps">
                {c.process.steps.map((s, i) => {
                  // "04 · lanzamiento": el número va solo en su columna y la fase acompaña al nombre
                  const [num, ...rest] = s.label.split(' · ');
                  return (
                    <li key={s.label}>
                      {/* el brief lleva al formulario; los demás pasos, a "Cómo trabajamos" de diseño web */}
                      <a href={i === 0 ? briefHref(c.locale) : `${pathFor(c.locale, ['services', 'websites'])}#how`}>
                        <span>{num}</span>
                        <span>
                          {s.title}
                          {rest.length ? <span className="ks-muted"> · {rest.join(' · ')}</span> : null}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>
              <a href={briefHref(c.locale)} data-cta="brief" data-event="brief_click" className="ks-tlink">
                {c.about.more} →
              </a>
            </div>
          </div>
        </section>
      </main>

      <Band from="#f7f7f7" to="#0e0e0e" />

      {/* ——— Contacto + pie (oscuro, con la grilla y la palabra que se arma) ——— */}
      <KosmosFooter c={c} />
    </div>
  );
}

/** Contacto + pie oscuro (con la grilla de caracteres). En otras páginas, `home` lleva los enlaces a la home.
    `contact={false}` deja solo el pie, sin el título grande ni los botones (para el formulario, que ya es el contacto). */
export function KosmosFooter({ c, home = '', top = '#top', contact = true }: { c: KosmosHomeContent; home?: string; top?: string; contact?: boolean }) {
  return (
  <footer id={c.ids.contact} className="ks-foot" data-dark="" data-grid="">
    <canvas className="ks-foot-canvas" aria-hidden="true" />
    <div className="ks-sec-top">
      <p className="ks-label" data-reveal=""><Square />{c.footer.nav}</p>
      {contact ? <p className="ks-label" data-reveal="">{c.contact.label}</p> : null}
    </div>
    {contact ? <h2 className="ks-foot-big" data-reveal=""><Chars text={c.contact.h2} /></h2> : null}
    <div className="ks-foot-grid">
      <div className="ks-foot-col" data-reveal="">
        {contact ? (
          <>
            <p className="ks-mono-p">{c.contact.text}</p>
            <Ctas locale={c.locale} start={c.contact.cta} call={c.contact.call} light />
          </>
        ) : <Wordmark />}
      </div>
      <div className="ks-foot-col ks-mono-p" data-reveal="" style={{ '--d': 1 } as React.CSSProperties}>
        {/* "Hablemos" y la dirección son un solo enlace de correo */}
        <a href={`mailto:${SITE.email}`} data-cta="email" data-event="email_click" className="ks-foot-mail">
          <span>{c.footer.talk}</span>{' '}
          <span>{SITE.email}</span>
        </a>
      </div>
      <nav aria-label={c.locale === 'es' ? 'Enlaces del pie' : 'Footer links'} className="ks-foot-col ks-mono-p ks-foot-nav" data-reveal="" style={{ '--d': 2 } as React.CSSProperties}>
        {c.footer.serviceLinks.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        <a href={`${home}#${c.ids.work}`}>{c.footer.work}</a>
        <Link href={pathFor(c.locale, ['careers'])}>{c.footer.careers}</Link>
        <Link href={pathFor(c.locale, ['privacidad'])}>{c.footer.privacy}</Link>
        <a href={SITE.instagramUrl} target="_blank" rel="noopener" data-event="instagram_click">Instagram</a>
      </nav>
    </div>
    <p className="ks-mono-p ks-muted ks-build">
      © {new Date().getFullYear()} Somos Kosmos · {c.footer.build} <span data-build-id={BUILD}>{BUILD}</span>
    </p>
    <a href={top} className="ks-totop">
      <span aria-hidden="true">↑</span>
      <span>{c.footer.top}</span>
    </a>
  </footer>
  );
}
