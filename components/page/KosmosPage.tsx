import '@/components/home/kosmos/kosmos.css';
import '@/components/case/case-kosmos.css';
import './page.css';
import type React from 'react';
import type { Locale } from '@/lib/site';
import { pathFor } from '@/lib/urls';
import { KOSMOS_HOME } from '@/content/home-kosmos';
import { SERVICE_CONTACT } from '@/content/services-kosmos';
import { kosmosSans, kosmosMono } from '@/components/home/kosmos/fonts';
import { LangAuto } from '@/components/home/kosmos/LangAuto';
import { KosmosFx } from '@/components/home/kosmos/KosmosFx';
import { Band, KosmosFooter, KosmosHeader, Square } from '@/components/home/kosmos/HomeKosmos';

// Armazón de las páginas sueltas (formulario, todos los proyectos, privacidad y 404) con el lenguaje de la home:
// header y pie de la home, portada oscura con la grilla y cuerpo claro en 12 columnas.
// Server component: el texto está en el HTML; las animaciones son decorativas.

export function KosmosPage({ locale, path, auto = true, contact = true, children }: {
  locale: Locale;
  /** ruta de la página, para el botón ES/EN; sin ruta (página en un solo idioma), el botón lleva a la home */
  path?: string[];
  /** elegir idioma solo, como la home; false si la página existe en un solo idioma */
  auto?: boolean;
  /** pie con el bloque grande de contacto; false en el formulario, que ya es el contacto */
  contact?: boolean;
  children: React.ReactNode;
}) {
  const base = KOSMOS_HOME[locale];
  const c = { ...base, contact: { ...base.contact, ...SERVICE_CONTACT[locale] } };
  const home = pathFor(locale);
  return (
    <div id="top" className={`ks kc kp${contact ? '' : ' kp-slim'} ${kosmosSans.variable} ${kosmosMono.variable}`}>
      <KosmosHeader c={c} home={home} alt={pathFor(locale === 'es' ? 'en' : 'es', path)} />
      {auto ? <LangAuto /> : null}
      <KosmosFx />
      {children}
      <Band from="#f7f7f7" to="#0e0e0e" />
      <KosmosFooter c={c} home={home} contact={contact} />
    </div>
  );
}

/** Portada oscura con la grilla de caracteres. `title` es el único H1 de la página. */
export function PageHero({ label, title, children, aside }: { label: string; title: string; children?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <>
      <section className={`kp-hero${aside ? ' kp-split' : ''}`} data-dark="" data-grid="">
        <canvas className="ks-foot-canvas" aria-hidden="true" />
        <div className="kp-hero-text">
          <p className="ks-label kc-kicker"><Square />{label}</p>
          <h1 className="kp-title" data-reveal="">{title}</h1>
          {children}
        </div>
        {aside}
      </section>
      <Band from="#0e0e0e" to="#f7f7f7" />
    </>
  );
}
