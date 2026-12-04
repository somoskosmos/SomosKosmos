import './home.css';
import type { CSSProperties, ReactNode } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { BriefForm } from '@/components/BriefForm';
import { SITE } from '@/lib/site';
import type { HomeContent } from '@/content/home';
import { getPlans, showPrices } from '@/content/plans';
import { testimonials } from '@/content/testimonials';
import { EmojiField } from './motion/EmojiField';
import { ManifestoPaint } from './motion/ManifestoPaint';
import { PlanStack } from './motion/PlanStack';
import { ScrollFx } from './motion/ScrollFx';
import { ScrollLoop } from './motion/ScrollLoop';
import { PlanMock } from './PlanMock';
import { Orbit } from './Orbit';

// Home de Coti (v4 + ajustes v5: design/coti-v5/Home-v4.dc.html) en server components: todo el texto queda en el
// HTML exportado. Las animaciones son componentes cliente chicos (./motion) que envuelven contenido
// ya renderizado. Orden de secciones: PLAN §5.

type Vars = CSSProperties & Record<`--${string}`, string | number>;

// srcSet con la versión de 640 px (public/projects/<caso>/*-640.webp) y la original.
const srcSet = (src: string, w: number) => `${src.replace(/\.(webp|png|jpg)$/, '-640.webp')} 640w, ${src} ${w}w`;

// Posiciones de los 8 emojis. Escritorio (v5.1): x relativo al centro; top = 90 px + f × --sp, donde
// --sp es lo que la pantalla tiene de alto por encima de 830 px. Mobile = dos filas arriba del wordmark
// (decisión de mobile, ver seo/ESTADO.md).
const EMOJI_POS: { x: number; f: number; mx: number; my: number }[] = [
  { x: -490, f: .45, mx: -126, my: 84 },
  { x: -350, f: .95, mx: -42, my: 124 },
  { x: -210, f: .15, mx: 42, my: 72 },
  { x: -70, f: .7, mx: 126, my: 112 },
  { x: 70, f: 1, mx: -126, my: 204 },
  { x: 210, f: .25, mx: -42, my: 244 },
  { x: 350, f: .85, mx: 42, my: 192 },
  { x: 490, f: 0, mx: 126, my: 234 },
];

const CURSOR_COLORS = ['#ED7BF5', '#6BAAF8', '#EF7652'];
const CURSOR_DELAYS = ['-5s', '0s', '-10s'];
const STAR_COLORS = ['#95E84B', '#ED7BF5', '#6BAAF8', '#EF7652'];

// Comentarios de cursor del hero: decorativos (aria-hidden) y fuera de los fragmentos que muestran
// buscadores e IAs (data-nosnippet). v5.1: en c1 y c2 el nombre pasa a roles que rotan cada 15/n s.
// Coti lo hace animando `content`, que Firefox no anima: acá los roles van apilados en la misma celda
// y una animación de opacidad (steps) muestra uno por vez.
function Cursors({ items }: { items: HomeContent['hero']['cursors'] }) {
  return (
    <>
      {items.map((c, i) => (
        <div key={i} className={`cur c${i + 1}`} aria-hidden="true" data-nosnippet="">
          <svg width="20" height="22" viewBox="0 0 20 22">
            <path d="M2 2l15 8-7 2-3 7z" fill={CURSOR_COLORS[i]} stroke="#212121" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <div className="bub-wrap">
            <span className={`nm nmc${c.roles ? ` roles r${c.roles.length}` : ''}`} style={{ animationDelay: CURSOR_DELAYS[i], background: CURSOR_COLORS[i] }}>
              {c.roles
                ? c.roles.map((r, k) => <span key={r} style={{ animationDelay: `${(-k * 15) / c.roles!.length}s` }}>{r}</span>)
                : c.name}
            </span>
            <span className="bub chc" style={{ animationDelay: CURSOR_DELAYS[i], background: CURSOR_COLORS[i] }}>{c.text}</span>
          </div>
        </div>
      ))}
    </>
  );
}

const KL_COLORS = ['#ED7BF5', '#6BAAF8', '#EF7652', '#95E84B'];

/** Wordmark "somos kosmos." de la v5.1, letra por letra (.kl). Decorativo: el texto accesible va aparte. */
function Wordmark({ c }: { c: HomeContent }) {
  const [w1, w2] = c.hero.wordmark;
  const letters = (w: string, from: number) =>
    [...w].map((ch, j) => (
      <span key={j} className="kl" style={{ '--i': from + j, '--kc': KL_COLORS[(from + j) % 4] } as Vars}>{ch}</span>
    ));
  const dot = w1.length + w2.length;
  return (
    <p className="wmk">
      <span className="sr-only">{c.hero.wordmarkSr}</span>
      <span aria-hidden="true">
        <span className="kw">{letters(w1, 0)}</span>{' '}
        <span className="kw">
          {letters(w2, w1.length)}
          <span className="kl kdot" style={{ '--i': dot, '--kc': KL_COLORS[dot % 4] } as Vars}>.</span>
        </span>
      </span>
    </p>
  );
}

/** Fila de abajo del hero: H1 (en el loop, una copia en <p>) · "scrolleá ↓" · etiquetas. */
function HeroRow({ c, copy = false }: { c: HomeContent; copy?: boolean }) {
  return (
    <div className={`hrow${copy ? '' : ' in'}`} style={copy ? undefined : { animationDelay: '.6s' }}>
      {copy ? <p className="lbl hero-h1">{c.hero.h1}</p> : <h1 id="h1" className="lbl hero-h1">{c.hero.h1}</h1>}
      <p className="lbl hr-c" aria-hidden="true">{c.hero.scroll}</p>
      <p className="lbl hr-r">{c.hero.tags}</p>
    </div>
  );
}

function Marquee({ c, hidden = false }: { c: HomeContent; hidden?: boolean }) {
  const set = (ariaHidden: boolean) => (
    <ul aria-hidden={ariaHidden || undefined}>
      {c.brands.items.map((b, i) => (
        <li key={b}>
          <span>{b}</span>
          <span aria-hidden="true" style={{ color: STAR_COLORS[i % 4] }}>✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <section className="marquee" aria-label={hidden ? undefined : c.brands.label} aria-hidden={hidden || undefined}>
      <div className="mq">
        {set(hidden)}
        {set(true)}
      </div>
    </section>
  );
}

/** Texto del manifiesto: palabras enteras en el HTML (lectura limpia para buscadores, IA y lectores
 *  de pantalla). ManifestoPaint las parte en letras en el navegador para pintarlas al scrollear. */
function Words({ text, highlight }: { text: string; highlight: string }) {
  const words = text.split(' ');
  const hl = highlight.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <span key={i}><span className="wd">{w}</span>{' '}</span>
      ))}
      {/* v5.1: el cierre en verde ("hechas por personas.") no se corta entre líneas */}
      <span className="hl-group">
        {hl.map((w, i) => (
          <span key={i}><span className="wd hl">{w}</span>{i < hl.length - 1 ? ' ' : ''}</span>
        ))}
      </span>
    </>
  );
}

function XVisual({ kind, msgs }: { kind: 'branding' | 'social' | 'automation'; msgs: { a: string; b: string } }) {
  if (kind === 'branding') {
    return (
      <div className="xv-brand" aria-hidden="true">
        <div className="orb">
          <span style={{ left: 0, top: 0, width: 90, height: 90, borderRadius: 999, background: '#ED7BF5' }} />
          <span style={{ right: 0, top: 40, width: 80, height: 80, borderRadius: 20, background: '#6BAAF8' }} />
          <span style={{ left: 100, bottom: 0, width: 90, height: 90, borderRadius: '999px 999px 0 0', background: '#EF7652' }} />
        </div>
        <span className="kk swap">k</span>
      </div>
    );
  }
  if (kind === 'social') {
    const cols = ['#95E84B', '#EF7652', '#6BAAF8', '#212121', '#ED7BF5', '#212121'];
    return (
      <div className="xv-social" aria-hidden="true">
        <div className="phone">
          <div className="vfeed">
            {[...cols, ...cols].map((c, i) => <span key={i} style={{ background: c }} />)}
          </div>
        </div>
        <span className="heart pop">❤️</span>
      </div>
    );
  }
  // Automatizaciones (reemplaza a Drone): un mensaje entra, la rueda procesa y sale la respuesta.
  return (
    <div className="xv-auto" aria-hidden="true" data-nosnippet="">
      <span className="msg b2">{msgs.a}</span>
      <div className="flow">
        <span className="line" />
        <span className="node n1">💬</span>
        <span className="node n2"><span className="sp">⚙️</span></span>
        <span className="node n3"><span className="pop" style={{ display: 'inline-block' }}>✅</span></span>
        <span className="zap run">⚡</span>
      </div>
      <span className="msg msg2 pop" style={{ animationDelay: '-4s' }}>{msgs.b}</span>
    </div>
  );
}

function Chip({ children, dark = false, as = 'span' }: { children: ReactNode; dark?: boolean; as?: 'span' | 'p' }) {
  const Tag = as;
  return <Tag className={`chip${dark ? ' chip-dk' : ''}`}>{children}</Tag>;
}

export function HomeV4({ c }: { c: HomeContent }) {
  const plans = getPlans(c.locale);
  const hasTesti = testimonials.length > 0;
  const autoMsgs = c.locale === 'en'
    ? { a: 'hi! any spots tomorrow?', b: 'booked ✔' }
    : { a: 'hola! ¿tienen lugar mañana?', b: 'reservado ✔' };

  return (
    <>
      <Header locale={c.locale} variant="home" />
      <div className={`h4 h4-${c.locale}`} id="h4-root">
        {/* <main>: de la primera sección después del header hasta antes del footer (landmark para
            lectores de pantalla). Sin estilos propios: no cambia el layout ni los sticky. */}
        <main>
        <div className="h4-top">
          <EmojiField emojis={c.hero.emojis} maniId={c.ids.manifesto} plansId={c.ids.plans} contactId={c.ids.contact} heroId={c.ids.top} footerId="pie" />
          {/* Las posiciones de los emojis van como variables CSS en un <style> para no inflar el componente cliente. */}
          <style
            dangerouslySetInnerHTML={{
              __html: EMOJI_POS.map(
                (p, i) => `.h4 .obj[data-i="${i}"]{--x:${p.x};--y:calc(90 * var(--u) + ${p.f} * var(--sp));--mx:${p.mx};--my:${p.my}px}`,
              ).join('') + '@media (max-width:767px){.h4 .obj{top:var(--my)}}',
            }}
          />
          <section id={c.ids.top} className="hero hero-main dots" aria-labelledby="h1">
            {/* v5.1: el círculo de color al pasar por un emoji pinta solo el fondo del hero */}
            <div className="wipe" aria-hidden="true" />
            <Cursors items={c.hero.cursors} />
            <div className="hero-bottom">
              <Wordmark c={c} />
              <HeroRow c={c} />
            </div>
          </section>

          <Marquee c={c} />

          <section id={c.ids.manifesto} className="mani" aria-labelledby="mani-h2">
            <p className="chip mani-chip">{c.manifesto.chip}</p>
            <h2 id="mani-h2" className="lbl mani-pre">
              {c.manifesto.pre}
              <br />
              <strong>{c.manifesto.strong}</strong>
            </h2>
            <ManifestoPaint>
              <Words text={c.manifesto.text} highlight={c.manifesto.highlight} />
            </ManifestoPaint>
            <div className="pillars">
              {c.manifesto.pillars.map((p, i) => (
                <div key={p.title} className="pillar" data-fx="up">
                  <h3 style={{ color: ['#95E84B', '#ED7BF5', '#6BAAF8', '#EF7652'][i] }}>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <PlanStack id={c.ids.plans} className="plans">
          <h2 className="sr-only">{c.plans.h2}</h2>
          <div className="pgT" aria-hidden="true" />
          <div className="ptrack">
          <div className="pstk">
            <p className="plans-chip"><span className="chip">{c.plans.chip}</span></p>
            {plans.map((p, k) => (
              <article key={p.id} className="pcard" data-k={k} style={{ background: p.color, zIndex: k + 1, '--k': k } as Vars}>
                <div className="pc-l">
                  <p className="pc-top"><span>{p.num}</span><span>{p.top}</span></p>
                  <div className="pc-bot">
                    <h3>{p.name}</h3>
                    <div className="pc-txt">
                      <p className="pc-lead">{p.lead}</p>
                      <p>{p.details.join(' · ').replace(/ €/g, '\u00a0€')}</p>
                      {/* A medida no tiene precio: "Cotizamos por alcance" se ve aunque showPrices sea false */}
                      {showPrices || !p.priced ? <p className="pc-price">{p.price}</p> : null}
                      {/* Todos los CTA (también "Ver el plan mensual →") llevan al formulario con el plan elegido */}
                      <a href={`#${c.ids.contact}`} data-plan={p.id} data-cta={`plan-${p.id}`}>{p.cta}</a>
                    </div>
                  </div>
                </div>
                {/* v5.1: mockup animado de Coti en vez de captura de cliente (decorativo) */}
                <div className="pc-m" aria-hidden="true" data-nosnippet="">
                  <div className="pc-bar"><i /><i /><i /></div>
                  <PlanMock id={p.id} locale={c.locale} />
                </div>
              </article>
            ))}
          </div>
          </div>
          <div className="pgB" aria-hidden="true" />
        </PlanStack>

        <section id={c.ids.services} className="hs" data-fx="hs" aria-labelledby="extras-h2">
          <div className="hsin">
            <div className="hs-head">
              <div>
                <Chip>{c.extras.chip}</Chip>
                <h2 id="extras-h2">{c.extras.h2[0]}<br />{c.extras.h2[1]}</h2>
              </div>
              <p className="lbl">
                <span className="hint-d">{c.extras.hint}</span>
                <span className="hint-m">{c.extras.hintMobile}</span>
              </p>
            </div>
            <div className="htrack" data-htrack="">
              {c.extras.items.map((x, i) => (
                <a key={x.title} href={x.href} className="xcard" style={{ background: x.color, rotate: ['-1deg', '1deg', '-.8deg'][i] }}>
                  <div className="xl">
                    <p className="xtop"><span>{x.num}</span><span>{x.top}</span></p>
                    <div className="xbot">
                      <h3 className={x.title.length > 12 ? 'long' : undefined}>{x.title}</h3>
                      <p className="xtext">
                        {x.text}
                        <span className="xgo" aria-hidden="true">→</span>
                      </p>
                    </div>
                  </div>
                  <div className="xv">
                    <XVisual kind={x.visual} msgs={autoMsgs} />
                  </div>
                </a>
              ))}
              <div className="xmore" style={{ rotate: '1.5deg' }}>
                <p>{c.extras.more.num} &nbsp; {c.locale === 'en' ? 'something else' : 'otra cosa'}</p>
                <h3>{c.extras.more.title}</h3>
                <a href={`#${c.ids.contact}`} data-plan="no-se">{c.extras.more.cta}</a>
              </div>
            </div>
          </div>
        </section>

        <section id={c.ids.cases} className="cases" aria-labelledby="cases-h2">
          <div className="wrap">
            <div className="sec-head">
              <div>
                <Chip>{c.cases.chip}</Chip>
                <h2 id="cases-h2" data-fx="up">{c.cases.h2[0]}<br />{c.cases.h2[1]}</h2>
              </div>
              <p className="lbl">{c.cases.lead}</p>
            </div>
            <div className="feat">
              {c.cases.featured.map((f, i) => (
                <a key={f.slug} href={`/project/${f.slug}/`} className="fcard" data-fx="zoom" style={{ background: f.color }}>
                  <div className="frame fl" style={{ rotate: i ? '2deg' : '-2deg', animationDelay: i ? '-2s' : '0s' }}>
                    <div className="fbar" aria-hidden="true">
                      <span style={{ background: '#EF7652' }} /><span style={{ background: '#95E84B' }} /><span style={{ background: '#6BAAF8' }} />
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.image} srcSet={srcSet(f.image, f.image.endsWith('.webp') ? 1280 : 1440)} sizes="(min-width: 768px) 40vw, 90vw" alt={f.alt} width={1280} height={800} loading="lazy" decoding="async" />
                  </div>
                  <div className="fbubble pop" style={i ? { left: 32, animationDelay: '-3s' } : { right: 32 }}>
                    <span className="k" aria-hidden="true">K</span>
                    <span className="t">{f.line}</span>
                  </div>
                  <div className="fname">
                    <p className="n">{f.name}</p>
                    <p className="lbl">{f.kind}</p>
                  </div>
                </a>
              ))}
            </div>
            <p className="lbl more-lbl">{c.cases.moreLabel}</p>
            <div className="tiles">
              {c.cases.more.map((t, i) => (
                <a key={t.slug} href={`/project/${t.slug}/`} className="tile" data-fx="up" style={{ rotate: ['-2deg', '1.5deg', '-1deg', '2deg'][i] }}>
                  <div className="tb fl" style={{ background: t.color, animationDelay: ['0s', '-1.5s', '-3s', '-2s'][i] }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.image} srcSet={srcSet(t.image, 1440)} sizes="(min-width: 768px) 24vw, 90vw" alt={t.alt} width={1440} height={810} loading="lazy" decoding="async" />
                  </div>
                  <p className="tn"><span className="n">{t.name}</span><span className="lbl">{t.kind}</span></p>
                </a>
              ))}
            </div>
            <a href={c.cases.allHref} className="all">{c.cases.all}</a>
          </div>
        </section>

        <section id={c.ids.about} className="about bowl" data-fx="bowl" style={{ '--prev': '#212121' } as Vars} aria-labelledby="about-h2">
          <div className="wrap">
            <Chip dark as="p">{c.about.chip}</Chip>
            <div className="about-in">
              <div className="about-l">
                <h2 id="about-h2" data-fx="up">{c.about.h2}</h2>
                <p>{c.about.text}</p>
              </div>
              {/* v5.1: diagrama orbital (entra con zoom al scrollear) en vez de las tarjetas de Coti y Fede */}
              <div className="about-r" data-fx="zoom">
                <Orbit {...c.about.orbit} />
              </div>
            </div>
          </div>
        </section>

        <section id={c.ids.process} className="process" aria-labelledby="process-h2">
          <div className="wrap">
            <Chip dark as="p">{c.process.chip}</Chip>
            <h2 id="process-h2" data-fx="up">{c.process.h2}</h2>
            <ol className="steps">
              {c.process.steps.map((s, i) => (
                <li
                  key={s.title}
                  className={`step${i === c.process.steps.length - 1 ? ' last' : ''}`}
                  data-fx="rise"
                  data-range={['entry 0% entry 90%', 'entry 10% entry 100%', 'entry 20% entry 110%', 'entry 30% entry 120%'][i]}
                >
                  <p className="lbl">{s.label}</p>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {hasTesti ? (
          <section className="testi bowl bowl-dots" data-fx="bowl" style={{ '--prev': '#F7F6F3' } as Vars}>
            <div className="wrap" data-fx="up" style={{ maxWidth: 1000 }}>
              <p style={{ margin: '0 0 40px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <span className="chip chip-dk">{c.testimonials.chip}</span>
                <span className="lbl">1 {c.testimonials.of} {testimonials.length}</span>
              </p>
              <blockquote>{testimonials[0]!.quote[c.locale]}</blockquote>
              <p style={{ margin: 0 }}>{testimonials[0]!.name}, {testimonials[0]!.role[c.locale]}, {testimonials[0]!.company}</p>
            </div>
          </section>
        ) : null}

        <section
          id={c.ids.faq}
          className={hasTesti ? 'faq bowl' : 'faq'}
          data-fx={hasTesti ? 'bowl' : undefined}
          style={hasTesti ? ({ '--prev': '#ED7BF5' } as Vars) : undefined}
          aria-labelledby="faq-h2"
        >
          <div className="wrap faq-in">
            <div className="faq-l">
              <Chip dark>{c.faq.chip}</Chip>
              <h2 id="faq-h2" data-fx="up">{c.faq.h2}</h2>
            </div>
            <div className="faq-r">
              {c.faq.items.map((it, i) => (
                <details key={it.q} open={i === 0}>
                  <summary>
                    <span>{it.q}</span>
                    <span className="ic" aria-hidden="true" />
                  </summary>
                  <p>{it.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id={c.ids.contact} className="contact" aria-labelledby="contact-h2">
          <div className="contact-in" data-fx="zoom">
            <div className="contact-l">
              <div>
                <Chip dark>{c.contact.chip}</Chip>
                <h2 id="contact-h2">{c.contact.h2}</h2>
              </div>
              <div>
                <p className="contact-text">{c.contact.text}</p>
                <p className="lbl">{c.contact.sign}</p>
                <a href={SITE.calendlyUrl} target="_blank" rel="noopener noreferrer" className="call" data-event="calendly_click">{c.contact.call}</a>
              </div>
            </div>
            <div className="contact-r">
              <BriefForm locale={c.locale} idPrefix="home" sendLabel={c.contact.send} />
            </div>
          </div>
        </section>
        </main>

        <Footer locale={c.locale} home line={c.footerLine} />

        {/* Loop (PLAN §5.11): copia decorativa del hero que empalma con el principio.
            Fuera del árbol de accesibilidad, sin H1, sin enlaces enfocables y sin snippet. */}
        <div className="loop-tail" aria-hidden="true" data-nosnippet="" {...({ inert: '' } as unknown as { inert: boolean })}>
          <section id="loop" className="hero dots">
            <Cursors items={c.hero.cursors} />
            <div className="hero-bottom">
              <Wordmark c={c} />
              <HeroRow c={c} copy />
            </div>
          </section>
          <Marquee c={c} hidden />
          <div className="loop-dark" />
        </div>
      </div>
      <ScrollFx root="#h4-root" />
      <ScrollLoop />
    </>
  );
}
