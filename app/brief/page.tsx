import type { Metadata } from 'next';
import { KosmosPage, PageHero } from '@/components/page/KosmosPage';
import { Square } from '@/components/home/kosmos/HomeKosmos';
import { BriefForm } from '@/components/BriefForm';
import { JsonLd } from '@/components/JsonLd';
import { breadcrumbSchema } from '@/lib/schema';
import { absoluteUrl, pathFor, hreflangFor } from '@/lib/urls';
import { SITE } from '@/lib/site';

const LOCALE = 'es' as const;
const PATH = ['brief'];
const CANONICAL = pathFor(LOCALE, PATH);

export const metadata: Metadata = {
  title: 'Iniciar un proyecto',
  description:
    'Mandanos tu brief: nombre, email y qué necesitás. Te escribimos y te pasamos el link para una llamada de 20 minutos. Diseño web, branding, SEO y contenido.',
  alternates: {
    canonical: CANONICAL,
    languages: hreflangFor(PATH, true),
  },
  openGraph: {
    images: [{ url: SITE.ogImage, width: 1200, height: 630, alt: 'Somos Kosmos' }],
    title: 'Iniciar un proyecto — Somos Kosmos',
    description: 'Contanos qué necesitás y te escribimos con el link para una llamada de 20 minutos.',
    url: absoluteUrl(CANONICAL),
    locale: SITE.ogLocale.es,
    type: 'website',
  },
};

const QUESTIONS = [
  '¿Qué necesitás? (marca, web, contenido, automatización — o combinación)',
  '¿Para qué negocio o proyecto? (rubro, ciudad y lo que ya existe)',
  '¿Para cuándo lo necesitás? (tenés fecha o es flexible)',
  '¿Hay referencias que te gustan? (links o nombres de marcas)',
  '¿Rango de presupuesto estimado? (nos ayuda a proponerte el alcance correcto)',
];

export default function BriefPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Somos Kosmos', path: pathFor('es', []) },
          { name: 'Iniciar un proyecto', path: CANONICAL },
        ])}
      />
      <KosmosPage locale={LOCALE} path={PATH} contact={false}>
        <main>
          <PageHero
            label="Iniciar un proyecto"
            title="Contanos qué estás necesitando."
            aside={<div className="kp-form"><BriefForm locale={LOCALE} idPrefix="brief" /></div>}
          >
            <p className="kc-lead" data-reveal="">
              Con tu nombre, tu email y qué plan te interesa alcanza. Te escribimos y te mandamos el link
                para una llamada de 20 minutos.
            </p>
            <p className="kp-direct" data-reveal="">
              ¿Preferís escribir directo?{' '}
              <a href={`mailto:${SITE.email}`} data-event="email_click">{SITE.email}</a>
            </p>
          </PageHero>

          <section className="kc-block kp-first" aria-labelledby="traer-h">
            <p className="ks-label" data-reveal=""><Square />Qué conviene traer</p>
            <div className="kc-block-body">
              <h2 id="traer-h" className="kc-big" data-reveal="">Nos ayuda arrancar con esto resuelto.</h2>
              <p className="kp-note" data-reveal="">
                No es obligatorio. Si no tenés las respuestas, lo resolvemos juntos en la llamada.
                Si ya las tenés, tocá cada pregunta para contestarla en el formulario y vamos directo al alcance.
              </p>
              <ol className="kp-list">
                {QUESTIONS.map((q, i) => (
                  <li key={q} data-reveal="">
                    {/* la primera lleva al selector del formulario; las demás se suman al mensaje (BriefForm) */}
                    <a href={i === 0 ? '#brief-plan' : '#brief-message'} data-ask={i === 0 ? undefined : q.split(' (')[0]}>
                      <span>0{i + 1}</span>
                      <span>{q}</span>
                      <span aria-hidden="true">↑</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </section>
          <div className="kc-gap" aria-hidden="true" />
        </main>
      </KosmosPage>
    </>
  );
}
