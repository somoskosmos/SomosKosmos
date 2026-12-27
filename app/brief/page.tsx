import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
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
      <Header locale={LOCALE} />
      <main>
        <section className="relative" data-hero>
          <div className="container grid gap-10 py-12 md:grid-cols-[1fr_1.1fr] md:items-start md:py-20">
            <div className="flex flex-col gap-6">
              <span className="eyebrow">Iniciar un proyecto</span>
              <h1 className="font-display text-5xl md:text-7xl leading-[0.95]">
                Contanos qué estás necesitando.
              </h1>
              <p className="text-fg-muted text-lg md:text-xl max-w-xl">
                Con tu nombre, tu email y qué plan te interesa alcanza. Te escribimos y te mandamos el link
                para una llamada de 20 minutos.
              </p>
              <p className="text-sm text-fg-muted">
                ¿Preferís escribir directo?{' '}
                <a href={`mailto:${SITE.email}`} className="link" data-event="email_click">{SITE.email}</a>
              </p>
            </div>
            <div className="rounded-2xl bg-accent p-6 md:p-10">
              <BriefForm locale={LOCALE} idPrefix="brief" />
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-start">
            <div>
              <span className="eyebrow block mb-3">Qué conviene traer</span>
              <h2 className="text-3xl md:text-5xl">Nos ayuda arrancar con esto resuelto.</h2>
              <p className="text-fg-muted mt-4">
                No es obligatorio. Si no tenés las respuestas, lo resolvemos juntos en la llamada.
                Si ya las tenés, sumalas en &quot;Contanos un poco&quot; y vamos directo al alcance.
              </p>
            </div>
            <ol className="space-y-4">
              {QUESTIONS.map((q, i) => (
                <li key={q} className="flex items-start gap-4 border-t border-line pt-4">
                  <span className="font-body font-bold text-fg-muted text-sm tracking-widest">0{i + 1}</span>
                  <span className="text-lg leading-snug">{q}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

      </main>
      <Footer locale={LOCALE} />
    </>
  );
}
